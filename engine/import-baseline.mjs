#!/usr/bin/env node
// Import the imported ToC Summary baseline (AI-generated in Notion, human-reviewed there)
// (the existing AI-for-Good / California map) from a saved Notion query JSON into the
// ai-for-good-global map instance. Summary-level only — the per-claim layer is NOT imported
// (it lives in a separate Notion DB; re-researching it is the divergence work that needs
// research capacity). These rows are clearly tagged as an imported baseline,
// imported not re-researched, so the platform can show the third map
// and the divergence framing without claiming fresh research.
//
// Usage: node engine/import-baseline.mjs <notion-query.json>

import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

const DB_PATH = new URL('../db/gap_map.sqlite', import.meta.url).pathname;
const file = process.argv[2];
if (!file) { console.error('usage: node engine/import-baseline.mjs <file.json>'); process.exit(1); }
const rows = JSON.parse(readFileSync(file, 'utf8')).results ?? [];
const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON');

const MAP = 'ai-for-good-global';
const DOMAINS = new Set(['Healthcare','Scientific Research','Education','Climate/Energy','Labor/Employment','Cross-Domain','Economy/AI Industry','Agriculture/Water','Entertainment/Creative Industries','Housing/Cost of Living','Government/Public Services','Conservation/Environment']);
const EVID = new Set(['Strong','Moderate','Speculative','None']);
const IMPACT = new Set(['Transformational','Large','Moderate','Small']);
const INVEST = new Set(['Heavy','Moderate','Light','Minimal/None','Unknown']);
const GAP = new Set(['Needs Evidence','Needs Capital','Needs Time','Needs Evidence + Time','Needs Evidence + Capital','Needs Evidence + Capital + Time','Needs Capital + Time','Not a Gap']);
const HORIZON = new Set(['Established','Near-term','Medium-term','Long-term']);
const TYPE = new Set(['Benefit','Harm','Mitigation']);
const pick = (v, set) => (set.has(v) ? v : null);
const num = (v) => (v == null || v === '' ? null : Math.round(Number(v)));

db.exec('DELETE FROM theories_of_change WHERE map_instance = ?'.replace('?', `'${MAP}'`));

const stmt = db.prepare(`
  INSERT INTO theories_of_change
    (map_instance, theory_of_change, domain, type, impact_scale, achievable_impact_scale,
     impact_estimate, time_horizon, num_steps, weakest_evidence_level, num_gaps,
     primary_gap_type, investment_level, chain_narrative, investable_insight,
     investment_case, key_confounders, dag_page, status, model_used, provenance_notes)
  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);

let n = 0, skipped = 0;
const seen = new Set();
for (const r of rows) {
  const name = r['Theory of Change'];
  if (!name || seen.has(name)) { skipped++; continue; }
  seen.add(name);
  const domain = pick(r.Domain, DOMAINS) ?? 'Cross-Domain';
  const type = pick(r.Type, TYPE) ?? 'Benefit';
  const review = r['David review '] ?? r['David review'] ?? '';
  try {
    stmt.run(
      MAP, name, domain, type,
      pick(r['Impact Scale'], IMPACT), pick(r['Achievable Impact Scale'], IMPACT),
      r['Impact Estimate'] ?? null, pick(r['Time Horizon'], HORIZON),
      num(r['Number of Steps']), pick(r['Weakest Evidence Level'], EVID),
      num(r['Number of Gaps']), pick(r['Primary Gap Type'], GAP),
      pick(r['Investment Level'], INVEST), r['Chain Narrative'] ?? null,
      r['Investable Insight'] ?? null, r['Investment Case'] ?? null,
      r['Key Confounders'] ?? null, r['DAG Page'] ?? null,
      'research-complete', 'imported-baseline',
      `Human-reviewed Notion baseline (David review: ${review || 'n/a'}); imported summary-only, not re-researched this run. Per-claim layer and fresh divergence diff pending research capacity.`
    );
    n++;
  } catch (e) {
    console.error(`  skip "${name}": ${e.message}`);
    skipped++;
  }
}
console.log(`Imported ${n} baseline ToCs into ${MAP} (${skipped} skipped).`);
