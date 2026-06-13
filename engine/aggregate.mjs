#!/usr/bin/env node
// Compute default-parameter aggregate snapshots into the `aggregates` and
// `timeseries` tables (system-of-record copies for reports and the trajectory
// seed). The live app recomputes the same math client-side from the same
// parameter rows, so the mappings cannot drift — only the sampling code is
// mirrored here (kept faithful to app/src/lib/aggregation.ts).
//
// Usage: node engine/aggregate.mjs [--date YYYY-MM-DD]

import { DatabaseSync } from 'node:sqlite';

const DB_PATH = new URL('../db/gap_map.sqlite', import.meta.url).pathname;
const db = new DatabaseSync(DB_PATH);
const args = process.argv.slice(2);
const snapshotDate = args.includes('--date') ? args[args.indexOf('--date') + 1] : new Date().toISOString().slice(0, 10);

// --- load parameters (single source of truth shared with the app) ----------
const params = db.prepare('SELECT category, key, value FROM parameters').all();
const P = (cat, key, fallback) => {
  const row = params.find((p) => p.category === cat && p.key === key);
  return row ? JSON.parse(row.value) : fallback;
};
const evidenceProb = {
  Strong: P('evidence-probability', 'Strong', { low: 0.75, central: 0.86, high: 0.94 }),
  Moderate: P('evidence-probability', 'Moderate', { low: 0.55, central: 0.7, high: 0.83 }),
  Speculative: P('evidence-probability', 'Speculative', { low: 0.25, central: 0.45, high: 0.66 }),
  None: P('evidence-probability', 'None', { low: 0.02, central: 0.2, high: 0.7 }),
};
const confounderFactor = P('simulation', 'chain_negating_confounder_factor', { low: 0.55, central: 0.72, high: 0.88 });
const draws = P('simulation', 'monte_carlo_draws', { value: 10000 }).value ?? 10000;
const impactW = {
  Transformational: P('normative-weight', 'impact.Transformational', { low: 1e8, central: 3e8, high: 1e9 }),
  Large: P('normative-weight', 'impact.Large', { low: 1e7, central: 3e7, high: 1e8 }),
  Moderate: P('normative-weight', 'impact.Moderate', { low: 1e6, central: 3e6, high: 1e7 }),
  Small: P('normative-weight', 'impact.Small', { low: 1e5, central: 3e5, high: 1e6 }),
};
const typeSign = {
  Benefit: P('normative-weight', 'type.Benefit', { value: 1 }).value,
  Mitigation: P('normative-weight', 'type.Mitigation', { value: 0.5 }).value,
  Harm: P('normative-weight', 'type.Harm', { value: -1 }).value,
};
const transfer = {
  direct: P('transferability-discount', 'direct', { value: 1 }).value,
  adjacent: P('transferability-discount', 'adjacent', { value: 0.8 }).value,
  distant: P('transferability-discount', 'distant', { value: 0.55 }).value,
};

// --- sampling (mirror of aggregation.ts) -----------------------------------
function tri(r, u) {
  const { low: a, central: c, high: b } = r;
  if (b <= a) return c;
  const fc = (c - a) / (b - a);
  return u < fc ? a + Math.sqrt(u * (b - a) * (c - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - c));
}
function mulberry32(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
function quantile(sorted, q) {
  if (!sorted.length) return 0;
  const idx = (sorted.length - 1) * q;
  const lo = Math.floor(idx), hi = Math.ceil(idx);
  return lo === hi ? sorted[lo] : sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

const tocs = db.prepare("SELECT * FROM theories_of_change WHERE status NOT IN ('EXCLUDED-RISK','BLOCKED')").all();
const claimsByToc = {};
for (const c of db.prepare('SELECT * FROM claims WHERE step > 0 ORDER BY step').all()) {
  (claimsByToc[c.toc_id] ??= []).push(c);
}

db.exec('BEGIN');
db.exec('DELETE FROM aggregates');
db.exec(`DELETE FROM timeseries WHERE snapshot_date = '${snapshotDate}'`);
const insAgg = db.prepare(`INSERT INTO aggregates (map_instance, toc_id, metric, value_low, value_central, value_high, unit, method, params_hash, sensitivity) VALUES (?,?,?,?,?,?,?,?,?,?)`);
const insTs = db.prepare(`INSERT INTO timeseries (map_instance, metric, snapshot_date, value_low, value_central, value_high, unit) VALUES (?,?,?,?,?,?,?)`);

const netByMap = {};
for (const t of tocs) {
  const steps = claimsByToc[t.id] ?? [];
  if (!steps.length) continue;
  const hasConfounder = Boolean(t.key_confounders && t.key_confounders.trim());
  const rand = mulberry32(0x9e3779b1 ^ t.id);
  const chain = new Array(draws), ei = new Array(draws);
  const stepArrs = steps.map(() => new Array(draws));
  const impact = t.impact_scale ? impactW[t.impact_scale] : { low: 0, central: 0, high: 0 };
  const sign = typeSign[t.type] ?? 1;
  for (let i = 0; i < draws; i++) {
    let p = 1;
    for (let s = 0; s < steps.length; s++) {
      let ps = tri(evidenceProb[steps[s].evidence_level ?? 'None'], rand());
      const d = steps[s].transferability_discount;
      if (d && transfer[d] != null) ps *= transfer[d];
      stepArrs[s][i] = ps;
      p *= ps;
    }
    if (hasConfounder) p *= tri(confounderFactor, rand());
    chain[i] = p;
    ei[i] = sign * p * tri(impact, rand());
  }
  chain.sort((a, b) => a - b);
  ei.sort((a, b) => a - b);
  const variances = stepArrs.map((arr) => {
    const m = arr.reduce((a, b) => a + b, 0) / arr.length;
    return arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length;
  });
  const totalVar = variances.reduce((a, b) => a + b, 0) || 1;
  const sensitivity = JSON.stringify(steps.map((s, i) => ({ step: s.step, varianceShare: variances[i] / totalVar })));
  insAgg.run(t.map_instance, t.id, 'chain-success-probability', quantile(chain, 0.1), quantile(chain, 0.5), quantile(chain, 0.9), 'probability', `monte-carlo-${draws}`, 'default', sensitivity);
  insAgg.run(t.map_instance, t.id, 'expected-impact-index', quantile(ei, 0.1), quantile(ei, 0.5), quantile(ei, 0.9), 'people-equiv', `monte-carlo-${draws}`, 'default', sensitivity);
  // Cross-listing (David review 2026-06-12): science ToCs also count toward the
  // AI Impact Gap Map (global) net figures, mirroring app/src/lib/compute.ts.
  const targets = t.map_instance === 'ai-for-science'
    ? [t.map_instance, 'ai-for-good-global']
    : [t.map_instance];
  for (const m of targets) {
    const net = (netByMap[m] ??= { low: 0, central: 0, high: 0, n: 0, ready: 0, evSum: 0 });
    net.low += quantile(ei, 0.1); net.central += quantile(ei, 0.5); net.high += quantile(ei, 0.9);
    net.n += 1;
    if (t.status === 'investment-ready') net.ready += 1;
    const evScore = { Strong: 3, Moderate: 2, Speculative: 1, None: 0 }[t.weakest_evidence_level] ?? 0;
    net.evSum += evScore;
  }
}

for (const [map, net] of Object.entries(netByMap)) {
  insAgg.run(map, null, 'net-expected-impact', net.low, net.central, net.high, 'people-equiv', 'sum', 'default', null);
  // Trajectory seed: one time point at launch (the living map fills monthly).
  insTs.run(map, 'pct-investment-ready', snapshotDate, net.ready / net.n, net.ready / net.n, net.ready / net.n, 'fraction');
  insTs.run(map, 'mean-weakest-evidence', snapshotDate, net.evSum / net.n, net.evSum / net.n, net.evSum / net.n, 'score-0-3');
  insTs.run(map, 'net-expected-impact', snapshotDate, net.low, net.central, net.high, 'people-equiv');
}
db.exec('COMMIT');
console.log(`Aggregates written for ${tocs.length} ToCs across ${Object.keys(netByMap).length} map(s); timeseries seeded @ ${snapshotDate}.`);
for (const [map, net] of Object.entries(netByMap)) {
  console.log(`  ${map}: net EI ${(net.central / 1e6).toFixed(1)}M people-equiv [${(net.low / 1e6).toFixed(1)}–${(net.high / 1e6).toFixed(1)}], ${net.ready}/${net.n} investment-ready`);
}
