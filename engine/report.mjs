#!/usr/bin/env node
// Generate funder-facing reports from the system of record:
//   reports/<map>/state-of-the-gap.md   — one per map
//   reports/<map>/briefs/<slug>.md       — one-page brief per investment-ready /
//                                           top-ranked opportunity
// Markdown only (the Tier 2 "generated reports" fallback — no PDF). Every claim
// links to its evidence; aggregate figures are ranges; the skeptical review's
// "what's broken" is quoted honestly.
//
// Usage: node engine/report.mjs [map-id]

import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, writeFileSync } from 'node:fs';

const DB_PATH = new URL('../db/gap_map.sqlite', import.meta.url).pathname;
const REPORTS = new URL('../reports/', import.meta.url).pathname;
const db = new DatabaseSync(DB_PATH);
const only = process.argv[2];

const slug = (s) => s.toLowerCase().replace(/→/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
const pct = (n) => `${Math.round(n * 100)}%`;
const ppl = (n) => {
  const a = Math.abs(n), s = n < 0 ? '−' : '';
  if (a >= 1e9) return `${s}${(a / 1e9).toFixed(1)}B`;
  if (a >= 1e6) return `${s}${(a / 1e6).toFixed(1)}M`;
  if (a >= 1e3) return `${s}${(a / 1e3).toFixed(0)}K`;
  return `${s}${a.toFixed(0)}`;
};

const maps = db.prepare('SELECT * FROM map_instances WHERE status = ?').all('shipped')
  .filter((m) => !only || m.id === only);

for (const map of maps) {
  const tocs = db.prepare(
    "SELECT * FROM theories_of_change WHERE map_instance = ? AND status NOT IN ('EXCLUDED-RISK','BLOCKED') ORDER BY theory_of_change"
  ).all(map.id);
  if (!tocs.length) continue;

  const agg = (tocId, metric) =>
    db.prepare('SELECT * FROM aggregates WHERE toc_id = ? AND metric = ?').get(tocId, metric);
  const reviewOf = (tocId) =>
    db.prepare('SELECT * FROM claims_qc WHERE toc_id = ? ORDER BY created_at DESC LIMIT 1').get(tocId);

  const enriched = tocs.map((t) => ({
    t,
    prob: agg(t.id, 'chain-success-probability'),
    ei: agg(t.id, 'expected-impact-index'),
    review: reviewOf(t.id),
  }));
  enriched.sort((a, b) => Math.abs(b.ei?.value_central ?? 0) - Math.abs(a.ei?.value_central ?? 0));

  const net = db.prepare("SELECT * FROM aggregates WHERE map_instance = ? AND metric = 'net-expected-impact' AND toc_id IS NULL").get(map.id);
  const ready = enriched.filter((e) => e.t.status === 'investment-ready');

  // --- State of the Gap -----------------------------------------------------
  const L = [];
  L.push(`# State of the Gap — ${map.name}`);
  L.push('');
  L.push(`*Generated ${new Date().toISOString().slice(0, 10)} from the Gap Map Platform system of record. All aggregate figures are ranges (P10–P90) under AI-set weights pending review.*`);
  L.push('');
  L.push('## Executive summary');
  L.push('');
  L.push(`The ${map.name} map holds **${tocs.length} theories of change** (${tocs.filter((t) => t.type === 'Benefit').length} benefit, ${tocs.filter((t) => t.type === 'Harm').length} harm, ${tocs.filter((t) => t.type === 'Mitigation').length} mitigation). **${ready.length}** passed independent skeptical review to reach \`investment-ready\`; the rest are reviewed but held back — the honest majority, where a named step does not yet survive scrutiny.`);
  if (net) L.push('', `Net expected impact across the map: **${ppl(net.value_central)} people-equivalent/year** (range ${ppl(net.value_low)} – ${ppl(net.value_high)}).`);
  L.push('');
  L.push('## Opportunities, ranked by expected impact');
  L.push('');
  L.push('| # | Theory of change | Type | Weakest evidence | Chain success (P10–P90) | Expected impact | Status |');
  L.push('|---|---|---|---|---|---|---|');
  enriched.forEach((e, i) => {
    const p = e.prob ? `${pct(e.prob.value_central)} (${pct(e.prob.value_low)}–${pct(e.prob.value_high)})` : '—';
    const im = e.ei ? `${ppl(e.ei.value_central)} (${ppl(e.ei.value_low)}–${ppl(e.ei.value_high)})` : '—';
    L.push(`| ${i + 1} | ${e.t.theory_of_change} | ${e.t.type} | ${e.t.weakest_evidence_level ?? '—'} | ${p} | ${im} | ${e.t.status} |`);
  });
  L.push('');
  L.push('## What is ready to fund');
  L.push('');
  if (ready.length) {
    for (const e of ready) {
      L.push(`### ${e.t.theory_of_change}`);
      L.push('');
      if (e.t.investable_insight) L.push(`**Investable insight:** ${e.t.investable_insight}`, '');
      if (e.t.investment_case) L.push(e.t.investment_case, '');
    }
  } else {
    L.push('No chain in this map currently clears skeptical review as ready-to-fund without caveats. That is itself the finding: across these theories of change, the binding constraints are most often downstream (institutional, infrastructural, attribution) of where AI acts.');
    L.push('');
  }
  L.push('## Where the chains break');
  L.push('');
  for (const e of enriched) {
    if (!e.review?.whats_broken) continue;
    L.push(`**${e.t.theory_of_change}** — ${e.review.whats_broken.split('\n')[0]}`);
    L.push('');
  }
  L.push('## Methodology note');
  L.push('');
  L.push('Each chain is researched, then adversarially reviewed by an independent agent that assumes no value until each step earns it. Evidence levels are named (Strong/Moderate/Speculative/None), never numeric. Aggregation runs a 10,000-draw Monte Carlo over IPCC-anchored per-step probability ranges; outputs are always ranges with a weakest-link bound. Every normative weight is adjustable in the Weights Workbench.');
  if (map.geography !== 'Global') L.push('', `As a geography-scoped map, evidence from outside ${map.geography} carries a transferability discount (direct/adjacent/distant) and investment levels are assessed from in-country capital only.`);
  L.push('');

  const dir = `${REPORTS}${map.id}`;
  mkdirSync(`${dir}/briefs`, { recursive: true });
  writeFileSync(`${dir}/state-of-the-gap.md`, L.join('\n'));

  // --- Funder briefs (top 5 by expected impact) -----------------------------
  let briefCount = 0;
  for (const e of enriched.slice(0, 5)) {
    const claims = db.prepare('SELECT * FROM claims WHERE toc_id = ? AND step > 0 ORDER BY step').all(e.t.id);
    const B = [];
    B.push(`# Funder brief — ${e.t.theory_of_change}`);
    B.push('', `*${map.name} · ${e.t.domain} · ${e.t.type} · status: ${e.t.status}*`, '');
    if (e.prob) B.push(`**Chain-success probability:** ${pct(e.prob.value_central)} (P10–P90: ${pct(e.prob.value_low)}–${pct(e.prob.value_high)})`);
    if (e.ei) B.push(`**Expected impact:** ${ppl(e.ei.value_central)} people-equivalent/yr (${ppl(e.ei.value_low)} – ${ppl(e.ei.value_high)})`);
    B.push(`**Impact scale:** ${e.t.impact_scale ?? '—'}${e.t.achievable_impact_scale ? ` (achievable: ${e.t.achievable_impact_scale})` : ''}`);
    B.push(`**Weakest link:** ${e.t.weakest_evidence_level ?? '—'} · **Primary gap:** ${e.t.primary_gap_type ?? '—'}`, '');
    if (e.t.chain_narrative) B.push('## The chain', '', e.t.chain_narrative, '');
    B.push('## Steps', '');
    B.push('| Step | Claim | Evidence | Value if we stop here | AI changes this? |');
    B.push('|---|---|---|---|---|');
    for (const c of claims) {
      B.push(`| ${c.step} | ${c.causal_claim} | ${c.evidence_level ?? '—'} | ${c.value_if_we_stop_here ?? '—'}${c.who_benefits ? ` (${c.who_benefits})` : ''} | ${c.ai_changes_this ?? '—'} |`);
    }
    B.push('');
    if (e.t.investable_insight) B.push('## The ask', '', e.t.investable_insight, '');
    if (e.t.investment_case) B.push(e.t.investment_case, '');
    if (e.review?.whats_broken) B.push('## What the skeptical review found', '', '> ' + e.review.whats_broken.replace(/\n/g, '\n> '), '');
    const sources = db.prepare('SELECT DISTINCT url, title FROM data_sources WHERE toc_id = ? AND url IS NOT NULL LIMIT 20').all(e.t.id);
    if (sources.length) {
      B.push('## Sources', '');
      for (const s of sources) B.push(`- [${s.title ?? s.url}](${s.url})`);
      B.push('');
    }
    writeFileSync(`${dir}/briefs/${slug(e.t.theory_of_change)}.md`, B.join('\n'));
    briefCount++;
  }
  console.log(`${map.name}: state-of-the-gap.md + ${briefCount} funder briefs → reports/${map.id}/`);
}
