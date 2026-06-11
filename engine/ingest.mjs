#!/usr/bin/env node
// Ingest a research-output JSON file into the SQLite system of record.
// One file = one ToC (summary row + claims + sources). Idempotent on
// (map_instance, theory_of_change): re-ingesting replaces the ToC and its
// children. Researcher sub-agents write these files; the lead agent ingests
// them serially to avoid write contention.
//
// Usage: node engine/ingest.mjs research-log/research/<slug>.json
//
// Contract (see agents/researcher.md):
// {
//   "map_instance": "ai-for-science",
//   "theory_of_change": "AI Materials Discovery → Clean Energy → Emissions Reduction",
//   "domain": "Scientific Research", "type": "Benefit",
//   "impact_scale": "Large", "impact_estimate": "...",
//   "time_horizon": "Medium-term",
//   "chain_narrative": "...", "investable_insight": "...",
//   "investment_case": "...", "key_confounders": "c1; c2; c3",
//   "model_used": "claude-fable-5",
//   "claims": [
//     { "step": 1, "causal_claim": "...", "evidence_level": "Strong",
//       "gap": 0, "gap_type": "Not a Gap", "investment_level": "Heavy",
//       "value_if_we_stop_here": "Large", "who_benefits": "...",
//       "key_bottleneck": "...", "ai_changes_this": "Yes",
//       "time_horizon": "Established", "key_evidence": "...",
//       "investment_notes": "Heavy ($X industry R&D + $Y VC)", "notes": "...",
//       "evidence_geography": "Global", "transferability_discount": null,
//       "sources": [ { "url": "...", "doi": null, "arxiv_id": "2310.01234",
//                      "title": "...", "authors": "...", "year": 2023,
//                      "source_type": "paper", "key_finding": "...",
//                      "study_type": "RCT", "sample_size": "...",
//                      "population": "...", "date_published": "2023-10",
//                      "limitations": "..." } ] }
//   ]
// }
// Rollups (num_steps, weakest_evidence_level, num_gaps, primary_gap_type,
// investment_level) are computed here from the claims, per methodology/toc-summary-spec.md.

import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

const DB_PATH = new URL('../db/gap_map.sqlite', import.meta.url).pathname;
const file = process.argv[2];
if (!file) {
  console.error('usage: node engine/ingest.mjs <file.json>');
  process.exit(1);
}
const toc = JSON.parse(readFileSync(file, 'utf8'));
const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON');

const SOURCE_TYPES = new Set([
  'meta-analysis', 'rct', 'observational', 'systematic-review', 'report',
  'preprint', 'paper', 'org-page', 'news', 'vendor', 'other',
]);
const coerceSourceType = (t) => {
  if (!t) return null;
  const v = String(t).toLowerCase().trim();
  if (SOURCE_TYPES.has(v)) return v;
  const alias = {
    journal: 'paper', 'journal-article': 'paper', article: 'paper', study: 'paper',
    'peer-reviewed': 'paper', 'review-article': 'systematic-review', review: 'systematic-review',
    benchmark: 'paper', dataset: 'other', database: 'org-page', blog: 'news',
    'press-release': 'news', government: 'report', whitepaper: 'vendor',
    'white-paper': 'vendor', industry: 'vendor', conference: 'paper', book: 'other',
  };
  return alias[v] ?? 'other';
};

// Coerce a value to an allowed enum set; unknown → fallback (default null).
const enumCoerce = (allowed, aliases = {}) => (v, fallback = null) => {
  if (v == null) return fallback;
  const s = String(v).trim();
  if (allowed.includes(s)) return s;
  const low = s.toLowerCase();
  if (aliases[low]) return aliases[low];
  // first-word salvage (e.g. "No, AI is irrelevant" → "No")
  const head = s.split(/[\s,—-]/)[0];
  if (allowed.includes(head)) return head;
  return fallback;
};
const coerceAiChanges = enumCoerce(['Yes', 'Partially', 'Unknown', 'No'], {
  'partial': 'Partially', 'mostly no': 'No', 'mostly yes': 'Yes', 'n/a': 'Unknown',
});
const coerceEvidence = enumCoerce(['Strong', 'Moderate', 'Speculative', 'None']);
const coerceValue = enumCoerce(['No Value', 'Low', 'Large', 'Transformational'], {
  'moderate': 'Low', 'none': 'No Value', 'no': 'No Value',
});
const coerceInvest = enumCoerce(['Heavy', 'Moderate', 'Light', 'Minimal/None', 'Unknown'], {
  'minimal': 'Minimal/None', 'none': 'Minimal/None', 'minimal/none': 'Minimal/None',
});
const coerceGapType = enumCoerce([
  'Needs Evidence', 'Needs Capital', 'Needs Time', 'Needs Evidence + Time',
  'Needs Evidence + Capital', 'Needs Evidence + Capital + Time', 'Needs Capital + Time', 'Not a Gap',
], { 'needs investment': 'Needs Capital', 'needs both': 'Needs Evidence + Capital' });
const coerceHorizon = enumCoerce(['Established', 'Near-term', 'Medium-term', 'Long-term']);
const coerceImpact = enumCoerce(['Transformational', 'Large', 'Moderate', 'Small']);

const EVIDENCE_ORDER = { None: 0, Speculative: 1, Moderate: 2, Strong: 3 };
const INVEST_ORDER = { 'Minimal/None': 0, Light: 1, Moderate: 2, Heavy: 3, Unknown: 99 };
const HORIZON_ORDER = { Established: 0, 'Near-term': 1, 'Medium-term': 2, 'Long-term': 3 };

const claims = toc.claims ?? [];
const realSteps = claims.filter((c) => (c.step ?? 0) > 0);

// Weakest evidence level (min across steps).
let weakest = null;
for (const c of realSteps) {
  if (c.evidence_level == null) continue;
  if (weakest == null || EVIDENCE_ORDER[c.evidence_level] < EVIDENCE_ORDER[weakest]) {
    weakest = c.evidence_level;
  }
}
// Investment rollup (weakest link, ignoring Unknown).
let investRollup = null;
for (const c of realSteps) {
  if (c.investment_level == null || c.investment_level === 'Unknown') continue;
  if (investRollup == null || INVEST_ORDER[c.investment_level] < INVEST_ORDER[investRollup]) {
    investRollup = c.investment_level;
  }
}
// Latest time horizon.
let horizon = toc.time_horizon ?? null;
for (const c of realSteps) {
  if (c.time_horizon == null) continue;
  if (horizon == null || HORIZON_ORDER[c.time_horizon] > HORIZON_ORDER[horizon]) horizon = c.time_horizon;
}
// Gaps + primary gap type (most common among gap steps).
const gapSteps = realSteps.filter((c) => c.gap === 1 || (c.gap_type && c.gap_type !== 'Not a Gap'));
const gapCounts = {};
for (const c of gapSteps) if (c.gap_type) gapCounts[c.gap_type] = (gapCounts[c.gap_type] ?? 0) + 1;
let primaryGap = null, best = -1;
for (const [k, v] of Object.entries(gapCounts)) if (v > best) (best = v), (primaryGap = k);

const map = toc.map_instance ?? 'ai-for-science';

db.exec('BEGIN');
try {
  // Replace existing ToC of the same name in this map.
  const existing = db
    .prepare('SELECT id FROM theories_of_change WHERE map_instance = ? AND theory_of_change = ?')
    .get(map, toc.theory_of_change);
  if (existing) db.prepare('DELETE FROM theories_of_change WHERE id = ?').run(existing.id);

  const tocStmt = db.prepare(`
    INSERT INTO theories_of_change
      (map_instance, theory_of_change, domain, type, impact_scale, achievable_impact_scale,
       impact_estimate, time_horizon, num_steps, weakest_evidence_level, num_gaps,
       primary_gap_type, investment_level, chain_narrative, investable_insight,
       investment_case, key_confounders, status, model_used, refusal_count, provenance_notes)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  const info = tocStmt.run(
    map, toc.theory_of_change, toc.domain, toc.type,
    toc.impact_scale ?? null, toc.achievable_impact_scale ?? null,
    toc.impact_estimate ?? null, horizon, realSteps.length, weakest,
    gapSteps.length, primaryGap, investRollup,
    toc.chain_narrative ?? null, toc.investable_insight ?? null,
    toc.investment_case ?? null, toc.key_confounders ?? null,
    toc.status ?? 'research-complete', toc.model_used ?? null,
    toc.refusal_count ?? 0, toc.provenance_notes ?? null
  );
  const tocId = info.lastInsertRowid;

  const claimStmt = db.prepare(`
    INSERT INTO claims
      (map_instance, toc_id, causal_claim, theory_of_change, step, domain, type,
       evidence_level, gap, gap_type, impact_scale, impact_estimate, time_horizon,
       key_evidence, source, notes, value_if_we_stop_here, who_benefits,
       investment_level, investment_notes, key_bottleneck, ai_changes_this,
       evidence_geography, transferability_discount, model_used, refusal_flag)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  const srcStmt = db.prepare(`
    INSERT INTO data_sources
      (toc_id, claim_id, url, doi, arxiv_id, title, authors, year, source_type,
       key_finding, study_type, sample_size, population, date_published, limitations, relevance_note)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);

  let claimCount = 0, sourceCount = 0;
  for (const c of claims) {
    const firstSource = c.sources?.[0]?.url ?? null;
    const ci = claimStmt.run(
      map, tocId, c.causal_claim, c.step > 0 ? toc.theory_of_change : null, c.step ?? 0,
      c.domain ?? toc.domain, c.type ?? toc.type, coerceEvidence(c.evidence_level),
      c.gap ?? 0, coerceGapType(c.gap_type), coerceImpact(c.impact_scale ?? toc.impact_scale),
      c.impact_estimate ?? null, coerceHorizon(c.time_horizon), c.key_evidence ?? null,
      firstSource, c.notes ?? null, coerceValue(c.value_if_we_stop_here), c.who_benefits ?? null,
      coerceInvest(c.investment_level), c.investment_notes ?? null, c.key_bottleneck ?? null,
      coerceAiChanges(c.ai_changes_this), c.evidence_geography ?? null, c.transferability_discount ?? null,
      c.model_used ?? toc.model_used ?? null, c.refusal_flag ?? 0
    );
    claimCount++;
    for (const s of c.sources ?? []) {
      srcStmt.run(
        tocId, ci.lastInsertRowid, s.url, s.doi ?? null, s.arxiv_id ?? null, s.title ?? null,
        s.authors ?? null, s.year ?? null, coerceSourceType(s.source_type), s.key_finding ?? null,
        s.study_type ?? null, s.sample_size ?? null, s.population ?? null,
        s.date_published ?? null, s.limitations ?? null, s.relevance_note ?? null
      );
      sourceCount++;
    }
  }
  db.exec('COMMIT');
  console.log(`Ingested "${toc.theory_of_change}" [${map}]: ToC #${tocId}, ${claimCount} claims, ${sourceCount} sources. weakest=${weakest} invest=${investRollup} gaps=${gapSteps.length} primaryGap=${primaryGap}`);
} catch (e) {
  db.exec('ROLLBACK');
  console.error(`FAILED ingest of ${file}:`, e.message);
  process.exit(1);
}
