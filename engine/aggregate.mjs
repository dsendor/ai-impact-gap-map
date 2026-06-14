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

// Q6 conservative-harm preset (David 2026-06-13). OFF by default — the system-of-
// record snapshot stays on the symmetric bands so reports are not silently
// inflated. Enable with HARM_PRECAUTION=1 (or --harm-precaution). When ON, Harm
// chains use wider precautionary bands for thin-evidence steps (None/Speculative)
// and take no downward transferability discount (multiplier clamped to >= floor).
const HARM_PRECAUTION_DEFAULT = false;
const harmPrecaution =
  process.env.HARM_PRECAUTION === '1' || args.includes('--harm-precaution') || HARM_PRECAUTION_DEFAULT;
const harmBand = {
  None: P('other', 'harm-precaution.None', { low: 0.2, central: 0.45, high: 0.8 }),
  Speculative: P('other', 'harm-precaution.Speculative', { low: 0.35, central: 0.55, high: 0.85 }),
};
const harmDiscountFloor = P('other', 'harm-precaution.discount_floor', { value: 1.0 }).value ?? 1.0;
if (harmPrecaution) {
  console.warn('[aggregate] HARM PRECAUTION ENABLED — Harm chains use wider thin-evidence bands and no downward transferability discount (Q6).');
}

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

// Load ground-up impact model rows grouped by toc_id
const impactModelRows = db.prepare(`SELECT toc_id, factor, value_low, value_central, value_high FROM impact_models`).all();
const impactModels = {};
for (const r of impactModelRows) {
  if (!impactModels[r.toc_id]) impactModels[r.toc_id] = {};
  impactModels[r.toc_id][r.factor] = { low: r.value_low, central: r.value_central, high: r.value_high };
}
const GROUND_UP_FACTORS = ['addressable_population', 'baseline_burden_rate', 'ai_attributable_fraction', 'adoption_fraction', 'dalys_per_event'];

db.exec('BEGIN');
db.exec('DELETE FROM aggregates');
db.exec(`DELETE FROM timeseries WHERE snapshot_date = '${snapshotDate}'`);
const insAgg = db.prepare(`INSERT INTO aggregates (map_instance, toc_id, metric, value_low, value_central, value_high, unit, method, params_hash, sensitivity) VALUES (?,?,?,?,?,?,?,?,?,?)`);
const insTs = db.prepare(`INSERT INTO timeseries (map_instance, metric, snapshot_date, value_low, value_central, value_high, unit) VALUES (?,?,?,?,?,?,?)`);

// netByMap accumulates draw arrays (not quantile sums) so map-level P10/P50/P90
// are taken from the elementwise-summed distribution rather than summing quantiles
// (which is only valid for independent normals, not in general).
//   netIndep: raw ei draws summed — correct under independence (different PRNG seeds per ToC)
//   netComon: sorted ei draws summed — comonotonic upper bound (worst-case correlation)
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
  const tocModel = impactModels[t.id] ?? null;
  const hasGroundUp = tocModel && GROUND_UP_FACTORS.every((f) => tocModel[f]);
  const impactMethod = hasGroundUp ? 'ground-up' : 'categorical';
  const precaution = harmPrecaution && t.type === 'Harm';
  for (let i = 0; i < draws; i++) {
    let p = 1;
    for (let s = 0; s < steps.length; s++) {
      const tier = steps[s].evidence_level ?? 'None';
      const band = precaution && (tier === 'None' || tier === 'Speculative') ? harmBand[tier] : evidenceProb[tier];
      let ps = tri(band, rand());
      const d = steps[s].transferability_discount;
      if (d && transfer[d] != null) {
        const m = precaution ? Math.max(transfer[d], harmDiscountFloor) : transfer[d];
        ps *= m;
      }
      stepArrs[s][i] = ps;
      p *= ps;
    }
    if (hasConfounder) p *= tri(confounderFactor, rand());
    chain[i] = p;
    let impactDraw;
    if (hasGroundUp) {
      impactDraw = tri(tocModel.addressable_population, rand())
        * tri(tocModel.baseline_burden_rate, rand())
        * tri(tocModel.ai_attributable_fraction, rand())
        * tri(tocModel.adoption_fraction, rand())
        * tri(tocModel.dalys_per_event, rand());
      // For Mitigation: multiply by avertable_fraction if present, else fall back to type sign
      if (t.type === 'Mitigation') {
        impactDraw *= tocModel.avertable_fraction
          ? tri(tocModel.avertable_fraction, rand())
          : typeSign['Mitigation'];
      } else {
        // Benefit: sign = 1 (positive), Harm: sign = -1 (negative DALYs = burden)
        impactDraw *= (typeSign[t.type] ?? 1);
      }
    } else {
      impactDraw = sign * tri(impact, rand());
    }
    ei[i] = p * impactDraw;
  }
  void impactMethod; // tracked per-ToC; analyst agent can query impact_models directly
  chain.sort((a, b) => a - b);
  // eiSorted: for comonotonic accumulator (perfectly correlated worst-case)
  const eiSorted = [...ei].sort((a, b) => a - b);
  // ei itself is NOT sorted here — keep raw draw order for the independence accumulator
  const variances = stepArrs.map((arr) => {
    const m = arr.reduce((a, b) => a + b, 0) / arr.length;
    return arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length;
  });
  const totalVar = variances.reduce((a, b) => a + b, 0) || 1;
  const sensitivity = JSON.stringify(steps.map((s, i) => ({ step: s.step, varianceShare: variances[i] / totalVar })));
  // Per-ToC aggregates use the sorted eiSorted for P10/P50/P90
  insAgg.run(t.map_instance, t.id, 'chain-success-probability', quantile(chain, 0.1), quantile(chain, 0.5), quantile(chain, 0.9), 'probability', `monte-carlo-${draws}`, 'default', sensitivity);
  insAgg.run(t.map_instance, t.id, 'expected-impact-index', quantile(eiSorted, 0.1), quantile(eiSorted, 0.5), quantile(eiSorted, 0.9), 'people-equiv', `monte-carlo-${draws}`, 'default', sensitivity);
  // Cross-listing (David review 2026-06-12): science ToCs also count toward the
  // AI Impact Gap Map (global) net figures, mirroring app/src/lib/compute.ts.
  const targets = t.map_instance === 'ai-for-science'
    ? [t.map_instance, 'ai-for-good-global']
    : [t.map_instance];
  for (const m of targets) {
    const net = (netByMap[m] ??= {
      netIndep: new Array(draws).fill(0),  // elementwise sum of raw ei draws
      netComon: new Array(draws).fill(0),  // elementwise sum of sorted ei draws
      n: 0, ready: 0, evSum: 0,
    });
    for (let i = 0; i < draws; i++) {
      net.netIndep[i] += ei[i];
      net.netComon[i] += eiSorted[i];
    }
    net.n += 1;
    if (t.status === 'investment-ready') net.ready += 1;
    const evScore = { Strong: 3, Moderate: 2, Speculative: 1, None: 0 }[t.weakest_evidence_level] ?? 0;
    net.evSum += evScore;
  }
}

for (const [map, net] of Object.entries(netByMap)) {
  // Sort the accumulated draw arrays before taking quantiles
  net.netIndep.sort((a, b) => a - b);
  net.netComon.sort((a, b) => a - b);
  const indepLow = quantile(net.netIndep, 0.1);
  const indepCentral = quantile(net.netIndep, 0.5);
  const indepHigh = quantile(net.netIndep, 0.9);
  const comonLow = quantile(net.netComon, 0.1);
  const comonCentral = quantile(net.netComon, 0.5);
  const comonHigh = quantile(net.netComon, 0.9);
  // Independent-draws net (correct under independence assumption)
  insAgg.run(map, null, 'net-expected-impact', indepLow, indepCentral, indepHigh, 'people-equiv', `draw-sum-${draws}`, 'default', null);
  // Comonotonic upper bound (assumes all ToCs move together — widest possible band)
  insAgg.run(map, null, 'net-expected-impact-comonotonic', comonLow, comonCentral, comonHigh, 'people-equiv', `draw-sum-comonotonic-${draws}`, 'default', null);
  // Trajectory seed: one time point at launch (the living map fills monthly).
  insTs.run(map, 'pct-investment-ready', snapshotDate, net.ready / net.n, net.ready / net.n, net.ready / net.n, 'fraction');
  insTs.run(map, 'mean-weakest-evidence', snapshotDate, net.evSum / net.n, net.evSum / net.n, net.evSum / net.n, 'score-0-3');
  insTs.run(map, 'net-expected-impact', snapshotDate, indepLow, indepCentral, indepHigh, 'people-equiv');
}
db.exec('COMMIT');
console.log(`Aggregates written for ${tocs.length} ToCs across ${Object.keys(netByMap).length} map(s); timeseries seeded @ ${snapshotDate}.`);
for (const [map, net] of Object.entries(netByMap)) {
  const indepCentral = quantile(net.netIndep, 0.5);
  const indepLow = quantile(net.netIndep, 0.1);
  const indepHigh = quantile(net.netIndep, 0.9);
  console.log(`  ${map}: net EI ${(indepCentral / 1e6).toFixed(1)}M people-equiv [${(indepLow / 1e6).toFixed(1)}–${(indepHigh / 1e6).toFixed(1)}], ${net.ready}/${net.n} investment-ready`);
}
