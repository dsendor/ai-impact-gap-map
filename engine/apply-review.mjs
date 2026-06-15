#!/usr/bin/env node
// Apply a skeptical-review JSON to the database: insert the claims_qc row, apply
// any rating downgrades to claims and the ToC, set the DAG page, and set the ToC
// status. The skeptical-review gate (DB trigger) enforces that 'investment-ready'
// requires verdict='pass'. Skeptic sub-agents write these files; the lead agent
// applies them serially.
//
// Usage: node engine/apply-review.mjs research-log/reviews/<slug>.json
//
// Contract (see agents/skeptic.md):
// {
//   "map_instance":"ai-for-science",
//   "theory_of_change":"AI Materials Discovery → ...",
//   "verdict":"pass" | "conditional" | "fail",
//   "reviewer":"skeptic-subagent", "model_used":"claude-fable-5",
//   "pre_mortem":"...", "tiered_impact":"...", "who_benefits":"...",
//   "confounder_completeness":"...", "investable_insight_stress_test":"...",
//   "adjacent_investment_check":"...", "investment_level_sanity":"...",
//   "investment_level_verification":"...", "capital_sources_annotation":"...",
//   "end_state_feasibility":"...", "dag_built":1, "dag_page":"research-log/dags/...md",
//   "whats_broken":"...", "whats_salvageable":"...",
//   "evidence_level_before":"Speculative", "evidence_level_after":"None",
//   "review_notes":"...",
//   "toc_updates": { "weakest_evidence_level":"None", "achievable_impact_scale":"Large",
//                    "primary_gap_type":"Needs Evidence", "investable_insight":"...",
//                    "investment_case":"...", "investment_level":"Moderate",
//                    "status":"investment-ready" },
//   "claim_updates": [ { "step":3, "evidence_level":"Speculative",
//                        "value_if_we_stop_here":"Low", "who_benefits":"...",
//                        "key_bottleneck":"...", "ai_changes_this":"No",
//                        "gap":1, "gap_type":"Needs Evidence",
//                        "investment_level":"Light", "investment_notes":"..." } ]
// }

import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

const DB_PATH = new URL('../db/gap_map.sqlite', import.meta.url).pathname;
const file = process.argv[2];
if (!file) { console.error('usage: node engine/apply-review.mjs <file.json>'); process.exit(1); }
const r = JSON.parse(readFileSync(file, 'utf8'));
const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON');

// Coerce claim-update enum fields to allowed sets (skeptics sometimes write
// descriptive variants like "No (institutional)" or "Minimal").
const enumCoerce = (allowed, aliases = {}) => (v) => {
  if (v == null) return v;
  const s = String(v).trim();
  if (allowed.includes(s)) return s;
  const low = s.toLowerCase();
  if (aliases[low]) return aliases[low];
  const head = s.split(/[\s,(—-]/)[0];
  return allowed.includes(head) ? head : v;
};
const COERCE = {
  ai_changes_this: enumCoerce(['Yes', 'Partially', 'Unknown', 'No'], { partial: 'Partially', 'n/a': 'Unknown' }),
  value_if_we_stop_here: enumCoerce(['No Value', 'Low', 'Large', 'Transformational'], { none: 'No Value', moderate: 'Low', no: 'No Value' }),
  evidence_level: enumCoerce(['Strong', 'Moderate', 'Speculative', 'None']),
  gap_type: enumCoerce(['Needs Evidence', 'Needs Capital', 'Needs Time', 'Needs Evidence + Time', 'Needs Evidence + Capital', 'Needs Evidence + Capital + Time', 'Needs Capital + Time', 'Not a Gap'], { 'needs investment': 'Needs Capital', 'needs both': 'Needs Evidence + Capital' }),
  investment_level: enumCoerce(['Heavy', 'Moderate', 'Light', 'Minimal/None', 'Unknown'], { minimal: 'Minimal/None', none: 'Minimal/None' }),
};

const map = r.map_instance ?? 'ai-for-science';
const toc = db
  .prepare('SELECT id FROM theories_of_change WHERE map_instance = ? AND theory_of_change = ?')
  .get(map, r.theory_of_change);
if (!toc) { console.error(`ToC not found: ${r.theory_of_change} [${map}]`); process.exit(1); }
const tocId = toc.id;

db.exec('BEGIN');
try {
  db.prepare(`
    INSERT INTO claims_qc
      (toc_id, verdict, reviewer, pre_mortem, tiered_impact, who_benefits,
       confounder_completeness, investable_insight_stress_test, adjacent_investment_check,
       investment_level_sanity, investment_level_verification, capital_sources_annotation,
       end_state_feasibility, dag_built, whats_broken, whats_salvageable,
       evidence_level_before, evidence_level_after, review_notes, model_used)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
    tocId, r.verdict, r.reviewer ?? 'skeptic-subagent', r.pre_mortem ?? null,
    r.tiered_impact ?? null, r.who_benefits ?? null, r.confounder_completeness ?? null,
    r.investable_insight_stress_test ?? null, r.adjacent_investment_check ?? null,
    r.investment_level_sanity ?? null, r.investment_level_verification ?? null,
    r.capital_sources_annotation ?? null, r.end_state_feasibility ?? null,
    r.dag_built ?? 0, r.whats_broken ?? null, r.whats_salvageable ?? null,
    r.evidence_level_before ?? null, r.evidence_level_after ?? null,
    r.review_notes ?? null, r.model_used ?? null
  );

  // Apply per-claim downgrades (match by step).
  for (const cu of r.claim_updates ?? []) {
    const sets = [];
    const vals = [];
    const allow = ['evidence_level', 'value_if_we_stop_here', 'who_benefits', 'key_bottleneck',
      'ai_changes_this', 'gap', 'gap_type', 'investment_level', 'investment_notes'];
    for (const k of allow) if (k in cu) { sets.push(`${k} = ?`); vals.push(COERCE[k] ? COERCE[k](cu[k]) : cu[k]); }
    if (!sets.length) continue;
    sets.push(`last_reviewed = datetime('now')`, `reviewer = ?`);
    vals.push(r.reviewer ?? 'skeptic-subagent', tocId, cu.step);
    db.prepare(`UPDATE claims SET ${sets.join(', ')} WHERE toc_id = ? AND step = ?`).run(...vals);
  }

  // Apply ToC-level updates. Status is applied LAST so the qc row already exists
  // when the investment-ready trigger fires.
  const tu = r.toc_updates ?? {};
  const tocFields = ['weakest_evidence_level', 'achievable_impact_scale', 'primary_gap_type',
    'investable_insight', 'investment_case', 'investment_level', 'chain_narrative',
    'key_confounders', 'num_gaps'];
  const sets = [];
  const vals = [];
  const TU_COERCE = {
    weakest_evidence_level: COERCE.evidence_level,
    achievable_impact_scale: enumCoerce(['Transformational', 'Large', 'Moderate', 'Small']),
    primary_gap_type: COERCE.gap_type,
    investment_level: COERCE.investment_level,
  };
  for (const k of tocFields) if (k in tu) { sets.push(`${k} = ?`); vals.push(TU_COERCE[k] ? TU_COERCE[k](tu[k]) : tu[k]); }
  sets.push(`dag_page = ?`, `review_model_used = ?`, `reviewer = ?`, `last_reviewed = datetime('now')`);
  vals.push(r.dag_page ?? null, r.model_used ?? null, r.reviewer ?? 'skeptic-subagent');
  vals.push(tocId);
  db.prepare(`UPDATE theories_of_change SET ${sets.join(', ')} WHERE id = ?`).run(...vals);

  if (tu.status) {
    db.prepare('UPDATE theories_of_change SET status = ? WHERE id = ?').run(tu.status, tocId);
  }

  db.exec('COMMIT');
  console.log(`Review applied: "${r.theory_of_change}" verdict=${r.verdict} status=${tu.status ?? '(unchanged)'} claim_updates=${(r.claim_updates ?? []).length}`);
} catch (e) {
  db.exec('ROLLBACK');
  console.error(`FAILED review of ${file}:`, e.message);
  process.exit(1);
}
