#!/usr/bin/env node
// Enforce cumulative semantics for claims.value_if_we_stop_here (David review
// 2026-06-12): the value at step n is the TOTAL value if the chain stops after
// step n, so it can never decrease along the chain. Order: No Value < Low <
// Large < Transformational. Steps that add nothing carry the running maximum
// forward and get a "no marginal value" annotation in notes.
//
// Usage: node engine/fix-cumulative-value.mjs [--check]
//   --check  report violations and exit 1 if any; do not modify the DB.

import { DatabaseSync } from 'node:sqlite';

const DB_PATH = new URL('../db/gap_map.sqlite', import.meta.url).pathname;
const db = new DatabaseSync(DB_PATH);
const checkOnly = process.argv.includes('--check');

const RANK = { 'No Value': 0, Low: 1, Large: 2, Transformational: 3 };
const NAME = Object.fromEntries(Object.entries(RANK).map(([k, v]) => [v, k]));

const rows = db.prepare(
  `SELECT id, toc_id, step, value_if_we_stop_here AS v, notes
   FROM claims WHERE toc_id IS NOT NULL AND step > 0 ORDER BY toc_id, step`
).all();

const update = db.prepare('UPDATE claims SET value_if_we_stop_here = ?, notes = ? WHERE id = ?');
let violations = 0;
let currentToc = null;
let maxRank = -1;
for (const r of rows) {
  if (r.toc_id !== currentToc) { currentToc = r.toc_id; maxRank = -1; }
  if (r.v == null) continue;            // unscored steps are untouched
  const rank = RANK[r.v];
  if (rank >= maxRank) { maxRank = rank; continue; }
  violations++;
  console.log(`toc ${r.toc_id} step ${r.step}: "${r.v}" < cumulative "${NAME[maxRank]}"`);
  if (!checkOnly) {
    const note = `Cumulative stop-here value: raised from "${r.v}" 2026-06-12 — no marginal value is added at this step; the figure is the total value if the chain stops here.`;
    update.run(NAME[maxRank], r.notes ? `${r.notes} ${note}` : note, r.id);
  }
}
console.log(checkOnly
  ? `${violations} cumulative violation(s) found.`
  : `${violations} cumulative violation(s) fixed.`);
process.exit(checkOnly && violations > 0 ? 1 : 0);
