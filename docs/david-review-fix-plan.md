# David Review (2026-06-12) — Fix Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement every change David proposed in [David review.md](David%20review.md): split the platform into an AI Impact Gap Map (publishable) and an AI for Science Gap Map, rebuild the causal-chain UI by **porting the visuals from the original AI Impact Gap Map site** (see [original-site-visual-harvest.md](original-site-visual-harvest.md)), widen the None evidence band, make stop-here value cumulative, label harms as harms, relabel the mis-named "human baseline", reframe AI for Science around discovery significance, **and migrate the whole platform onto the original `dsendor/ai-impact-gap-map` GitHub repo + its Vercel deployment** (Task 10).

**Architecture:** All normative changes go through the `parameters`/`decisions` tables (reversible, workbench-visible). Data fixes are scripted in `engine/` (plain Node, no deps). UI changes live in `app/src/`. The visual rebuild (Tasks 5, 5B, 5C) ports components and the design system from the original site rather than inventing new ones. Every task ends with `node engine/export.mjs` (when data changed), `cd app && npm run build`, and a commit — the app must build at every commit (CLAUDE.md resilience rules).

**Tech stack:** SQLite (`node:sqlite`), Next.js 16 + TypeScript + Tailwind. The visual port *adds* dependencies (`framer-motion`, `@visx/*`, `d3-shape`, optional `d3-sankey`) and *removes* `@xyflow/react`. Fonts via `next/font/google` (Instrument Serif, DM Sans, JetBrains Mono).

**Verification convention:** This repo has no JS test harness (deliberately — boring substrate). Each task's "test" is: the named SQL/grep check returns the expected result, `node engine/export.mjs` succeeds, and `cd app && npm run build` passes. Do not introduce a test framework for this work.

**Model routing — ONE-SESSION execution (David, 2026-06-13):** run both plans in a single session via superpowers:subagent-driven-development, dispatching **each task to the pinned subagent named in the table below**. Two subagents are pre-created: `gapmap-builder` (Sonnet, engineering) and `gapmap-analyst` (Opus, analytics) under `.claude/agents/`. The orchestrator/session can be Sonnet (it coordinates + verifies); the model per task comes from the chosen subagent, so analytics run on Opus and engineering on Sonnet automatically.

| Task | Subagent | Model |
|---|---|---|
| Fix 0 (import + facet), 1, 2, 3, 4 | `gapmap-builder` | Sonnet |
| Fix 5 / 5B / 5C / 5D (visual ports) | `gapmap-builder` | Sonnet |
| Fix 6 (split + filter), 7 (cross-list) | `gapmap-builder` | Sonnet |
| Fix 8 — schema/migration + UI sub-steps | `gapmap-builder` | Sonnet |
| Fix 8 — **Discovery-Significance scoring + seed exclusion screening** | `gapmap-analyst` | **Opus** |
| Fix 9 (recompute/run log), 10 (migrate/preview deploy) | `gapmap-builder` | Sonnet |
| Followups **A** (harm indicators + conservatism) | `gapmap-analyst` | **Opus** |
| Followups **B** (DALY ground-up, ~70 ToCs) — engine/migration code | `gapmap-builder` | Sonnet |
| Followups **B** — **per-ToC DALY factor extraction (the data pass)** | `gapmap-analyst` | **Opus** |
| Followups **C** (avertable fractions) — estimation | `gapmap-analyst` | **Opus** |
| Followups **D** (sum-draws net) | `gapmap-builder` | Sonnet |

Run order across both plans: **Fix 0 → Fix 1–4 → Fix 5B → Fix 5/5C/5D → Fix 6 → Fix 7 → Fix 8 → Followups D → C → B → A → Fix 9 → Fix 10 (preview deploy last).** (Task 8 before Followups B so science ToCs are already on the discovery lens; the deploy is last so the preview reflects everything.)

**Source for the visual port:** the original repo is cloned to `/tmp/ai-impact-gap-map-orig` (re-clone with `gh repo clone dsendor/ai-impact-gap-map /tmp/ai-impact-gap-map-orig` if absent). Components referenced below live under its `src/components/` and `src/app/`.

---

## Interpretation flags (read first)

These feedback items required interpretation. All are implemented reversibly:

1. **"We should publish on the AI impact Gap map page"** — now resolved by David's follow-up: the platform **moves onto the existing `ai-impact-gap-map.vercel.app` deployment** (Task 10). The AI Impact Gap Map is the lead, publish-ready surface; AI for Science is a separate product within the same app.
2. **"Borrow some of the UI from the causal, from the AI impact Gap map"** — now resolved by David's follow-up: this meant the **original AI Impact Gap Map website's** causal-chain visual specifically. Task 5 ports that component (`FeaturedChainStory`/`CausalChainViz` — horizontal step cards with SVG arrows and the auto-detected "break point" lightning-bolt), not an invented widget. See the harvest doc for the full keep/leave analysis.
3. **Visual scope** (updated 2026-06-13): port the design system + causal chain + opportunity scatter (+ optional Sankey) into the new app's dashboard, **and preserve the original narrative landing (`/`) + California page (`/california`) as-is, adding the new platform alongside (at `/explore`)** — Task 5D. Both experiences ship in one app. We keep the multi-map nav, Weights Workbench, and Decision Review (the original has none of these).

---

## Data update (2026-06-13): full Notion export now available

David provided the full Notion ToC export — **60 summaries + 270 claim rows covering 57 of 60 ToCs** (the per-claim layer the original import lacked; all California chains included — via the `ToC Summary` link), converted to [`validation/notion-2026-06-13/`](../validation/notion-2026-06-13/). See [notion-export-review.md](notion-export-review.md) for the coverage/sufficiency analysis. This adds **Task 0** (run first — it changes the data the other tasks operate on) and a **geography facet**: the AI Impact Gap Map becomes one map filterable by geography (Global / California / South Africa / All), with California as the curated 11-ToC tag (not a separate instance). Tasks 1, 6, and 7 are updated accordingly.

---

## Task 0: Ingest the full Notion export (real chains) + add the geography facet (Global/California/South Africa) — RUN FIRST

Replace the summary-only baseline with real claim chains for the 57 ToCs that have them (via the `ToC Summary` fallback link — incl. all California chains), and add a **geography facet** so the AI Impact Gap Map shows all impact ToCs with a Global/California/South Africa filter. This is foundational — **execute before Tasks 1, 6, 7** because it changes the rows they touch. See [notion-export-review.md](notion-export-review.md).

> **Decisions settled (David, 2026-06-13):** (1) **CA and SA appear inside the Global map with a geography filter** — California is a *facet/tag*, not a separate map instance; the AI Impact map page shows all impact ToCs and filters by geography. (2) **Use the original repo's curated 11-ToC CA list** (`/tmp/ai-impact-gap-map-orig/src/app/california/page.tsx` `CA_TOC_IDS`).

**Files:**
- DB: `db/migrations/000-geography-facet.sql`, `db/schema.sql`
- Create: `engine/import-claims.mjs`
- Modify: `app/src/lib/types.ts` (`Theory.geographyTags`), `engine/export.mjs`
- Data: `validation/notion-2026-06-13/{summaries.json,claims.json}` (committed)

- [ ] **Step 1: Add the geography facet (migration 000)**

No new map instance. Add a multi-valued geography tag to ToCs (a ToC can be both `Global` and `California` — the CA-relevant global chains):

```sql
-- 000: Geography facet for the AI Impact Gap Map (David 2026-06-13).
-- CA and SA surface inside Global with a filter; California is a tag, not an instance.
ALTER TABLE theories_of_change ADD COLUMN geography_tags TEXT;  -- JSON array, e.g. ["Global"], ["Global","California"], ["South Africa"]
```
Apply and append to `db/schema.sql`.

- [ ] **Step 2: Write `engine/import-claims.mjs`**

A plain-Node importer (zero deps, `node:sqlite`, mirrors `import-baseline.mjs` conventions) that:
- Reads `validation/notion-2026-06-13/claims.json`.
- **Links each claim to its ToC by `Theory of Change`, falling back to `ToC Summary` when blank** (⚠ critical — 88 of 270 rows, incl. all CA-specific chains, have a blank `Theory of Change`; their parent is in `ToC Summary`). Strip the trailing `(https://notion…)` URL from `ToC Summary` values, then normalize (trim). Reconcile the `CA: AI Entertainment Tools` → un-prefixed `AI Entertainment Tools` reuse. Rows with neither link (34 `Step 0` standalone claims) are imported as standalone tier-1 claims (toc_id NULL, step 0) or skipped — log the count.
- Maps export values onto the DB CHECK enums (reuse `import-baseline.mjs`'s canonical sets for Evidence Level, Gap Type, Investment Level, Value-if-stop, Impact Scale); log any unmapped value and set NULL rather than violating the constraint.
- Inserts `claims` rows (`map_instance='ai-for-good-global'`, `toc_id`, `causal_claim`, `theory_of_change`, `step`, `domain`, `type`, `evidence_level`, `gap`/`gap_type`, `value_if_we_stop_here`, `key_evidence`, `source`, `notes`, `investment_level`, `investment_notes`, `impact_estimate`, `model_used='imported-baseline'`).
- Inserts a `data_sources` row per claim that has a `Source` URL (so `validate-citations.mjs` can check them); leaves unsourced claims flagged.
- Is **idempotent**: `DELETE FROM claims WHERE map_instance='ai-for-good-global'` before re-inserting.
- Does **not** change ToC `status` — imported chains stay `research-complete`; the skeptical-review gate still bars `investment-ready`.

- [ ] **Step 3: Run the import and verify chain coverage**

```bash
node engine/import-claims.mjs
sqlite3 db/gap_map.sqlite "SELECT COUNT(DISTINCT toc_id) AS tocs_with_claims, COUNT(*) AS chain_rows FROM claims WHERE map_instance='ai-for-good-global' AND step>0;"
```
Expected: **~57 ToCs with chains, ~236 chain-step rows** (+ up to 34 standalone step-0 claims). Spot-check a **California** chain to confirm the fallback link worked: `sqlite3 db/gap_map.sqlite "SELECT step, evidence_level FROM claims WHERE toc_id=(SELECT id FROM theories_of_change WHERE theory_of_change LIKE 'CA: AI Grid%') ORDER BY step;"` → expect 5 steps. Only 3 ToCs should remain chain-less (AI Energy Consumption, Net Impact Accounting, CA Entertainment→reuse global).

- [ ] **Step 4: Populate `geography_tags`** (the 11-ToC CA list, ported by name)

Default every `ai-for-good-global` ToC to `["Global"]` and every `south-africa` ToC to `["South Africa"]`; then add `"California"` to the curated CA set (the 11 from the original `CA_TOC_IDS`, mapped to new DB ids by name: the 5 `CA:`-prefixed + wildfire/earthquake/grid + entertainment/tech-displacement/coding + housing/ag-automation). The 5 `CA:`-prefixed ToCs are CA-specific → `["California"]` only (they show in the Global map's "All" view but not the "Global" filter slice); the CA-relevant global chains → `["Global","California"]`.

```sql
UPDATE theories_of_change SET geography_tags='["Global"]'       WHERE map_instance='ai-for-good-global';
UPDATE theories_of_change SET geography_tags='["South Africa"]' WHERE map_instance='south-africa';
UPDATE theories_of_change SET geography_tags='["California"]'   WHERE theory_of_change LIKE 'CA:%';
-- then, for each of the ~6 CA-relevant *global* ToCs (by exact name), set '["Global","California"]'.
```
Log a `decisions` row (decision_type `scope`) listing the exact 11-member CA set + rationale (ported from the original curated lens), reversal condition "David re-curates the CA list."

- [ ] **Step 5: Export + type the facet**

`engine/export.mjs`: add `geographyTags: t.geography_tags ? JSON.parse(t.geography_tags) : ['Global']` to each theory. `app/src/lib/types.ts`: add `geographyTags: string[];` to `Theory`. (The AI Impact map view unions `ai-for-good-global` + `south-africa` ToCs — and science via Task 7 — and filters by this facet; the filter UI is Task 6 Step 6.)

- [ ] **Step 6: Port the California editorial content**

Bring `public/california.json` from the original repo (`/tmp/ai-impact-gap-map-orig/public/california.json`) into the new app as `app/src/data/california.json` (hero stats, gap-type → policy-action table, dual-chain examples). When the AI Impact map's geography filter = California, show this CA-specific framing above the dashboard. Update the dual-chain example ids to the new DB ids.

- [ ] **Step 7: Re-aggregate, export, build, commit**

```bash
node engine/aggregate.mjs && node engine/export.mjs
cd app && npm run build && cd ..
node engine/validate-citations.mjs   # validates the ~68% of imported claims that carry a source
git add -A && git commit -m "feat: ingest full Notion export (270 claims/57 ToCs) + geography facet (Global/CA/SA filter)"
```

---

## Task 1: Relabel the imported baseline (it is not a "human baseline")

David: *"Those were not human TOCs. Those are also AI-generated."* The 60 Notion rows were imported (not re-researched) by `engine/import-baseline.mjs` and labeled `model_used = 'human-baseline'`; the UI calls them a "Human-reviewed baseline". Relabel everywhere to "imported baseline (AI-generated, human-reviewed in Notion)".

> **After Task 0**, these ToCs now carry real claim chains (57 of 60), not just summaries — but the provenance is unchanged (AI-generated in Notion, David-reviewed there), so the relabel still applies. The UI banner copy below already reflects "AI-generated… human-reviewed by David"; just ensure it no longer implies the chains are absent (drop "summary ratings only" where the ToC now has claims, or keep it conditional on `claims.length === 0`).

**Files:**
- Data: `db/gap_map.sqlite` (UPDATE)
- Modify: `engine/import-baseline.mjs:62` (and header comment, lines 1–8)
- Modify: `app/src/app/[map]/page.tsx:83-92`
- Modify: `app/src/app/[map]/toc/[id]/page.tsx:85-94`

- [ ] **Step 1: Update the DB rows and log the decision**

```bash
sqlite3 db/gap_map.sqlite <<'SQL'
UPDATE theories_of_change
SET model_used = 'imported-baseline',
    provenance_notes = COALESCE(provenance_notes || ' · ', '') ||
      'Relabeled 2026-06-12 per David review: imported from the prior Notion AI-impact gap map, where the ToCs were AI-generated and then human-reviewed by David. Not human-authored, not re-researched in this run.'
WHERE map_instance = 'ai-for-good-global' AND model_used = 'human-baseline';

INSERT INTO decisions (map_instance, decision_type, decision, rationale, runner_up, confidence, reversal_condition, review_status, aggregate_impact, made_by)
VALUES ('ai-for-good-global', 'other',
  'Relabel the 60 imported baseline ToCs from "human-baseline" to "imported-baseline"; UI banner now says the rows were AI-generated in the prior Notion map and human-reviewed there.',
  'David review 2026-06-12: "Those were not human TOCs. Those are also AI-generated." The previous label overstated human provenance.',
  'Keep the old label and only change UI copy — rejected because the model_used value itself is the provenance record.',
  'high', 'David disputes the new wording.', 'approved', 'low', 'claude-fable-5');
SQL
```

- [ ] **Step 2: Verify the data change**

Run: `sqlite3 db/gap_map.sqlite "SELECT model_used, COUNT(*) FROM theories_of_change GROUP BY model_used;"`
Expected: `claude-fable-5|15` and `imported-baseline|60` — no `human-baseline` rows remain.

- [ ] **Step 3: Update `engine/import-baseline.mjs`**

Line 62: change `'research-complete', 'human-baseline',` → `'research-complete', 'imported-baseline',`.
In the header comment (lines 2–8), replace the phrase `human-reviewed ToC Summary baseline` with `imported ToC Summary baseline (AI-generated in Notion, human-reviewed there)` and replace `clearly tagged as a human-reviewed baseline` with `clearly tagged as an imported baseline`.

- [ ] **Step 4: Update the map-page banner** (`app/src/app/[map]/page.tsx:83-92`)

Replace the whole conditional block with:

```tsx
      {items.every((c) => c.theory.provenance.modelUsed === 'imported-baseline') && items.length > 0 && (
        <div className="rounded-xl border border-[#c9a227]/40 bg-[#c9a227]/10 p-4 text-sm">
          <span className="font-semibold text-[#e0c460]">Imported baseline.</span> These{' '}
          {items.length}{' '}theories of change were imported from the prior Notion gap map — they
          were AI-generated there and human-reviewed by David, not re-researched in this run.
          Chain-success and expected-impact figures are baseline estimates from each chain&apos;s
          weakest evidence level. Refreshing the per-claim layer and producing the divergence diff
          against these rows is the next research pass.
        </div>
      )}
```

(Note: Task 7 revises this same block again to handle cross-listed science ToCs — if executing both, apply Task 7's final version.)

- [ ] **Step 5: Update the ToC-page banner** (`app/src/app/[map]/toc/[id]/page.tsx:85-94`)

Replace the block with:

```tsx
      {theory.provenance.modelUsed === 'imported-baseline' && (
        <section className="rounded-xl border border-[#c9a227]/40 bg-[#c9a227]/10 p-4 text-sm">
          <span className="font-semibold text-[#e0c460]">Imported baseline.</span> This
          theory of change was imported from the prior Notion gap map — AI-generated there and
          human-reviewed by David, not fresh research from this run. The per-claim evidence
          layer, causal chain, and an independent skeptical review are the divergence work pending
          research capacity. The figures below are a baseline estimate derived from the chain&apos;s
          weakest evidence level only.
        </section>
      )}
```

- [ ] **Step 6: Re-export and verify no stale references**

```bash
node engine/export.mjs
grep -rn "human-baseline" app/src engine/ && echo "FAIL: stale references" || echo "OK"
```
Expected: `OK` (grep finds nothing outside `app/src/data/gapmap.json`, which was just regenerated and should also be clean — confirm with `grep -c "human-baseline" app/src/data/gapmap.json` → `0`).

- [ ] **Step 7: Build and commit**

```bash
cd app && npm run build && cd ..
git add -A && git commit -m "fix: relabel Notion import as imported baseline (AI-generated, human-reviewed) per David review"
```

---

## Task 2: Widen the None evidence band (feedback #3)

David: the None tier should stay a wide band biased toward zero, but go **higher than 60% and lower than 5%**. New band: **low 0.02, central 0.20, high 0.70** (bias toward zero preserved — central well below the band midpoint). David can fine-tune in the Workbench; this is a parameter, not a constant.

**Files:**
- Data: `parameters` row (`evidence-probability` / `None`)
- Modify: `engine/aggregate.mjs:27` (fallback default)
- Modify: `app/src/lib/aggregation.ts:44` (fallback default)

- [ ] **Step 1: Update the parameter and log the decision**

```bash
sqlite3 db/gap_map.sqlite <<'SQL'
UPDATE parameters
SET value = '{"low":0.02,"central":0.20,"high":0.70}',
    label = 'David-directed 2026-06-12',
    rationale = 'David review 2026-06-12: the None band should reach higher than 60% and lower than 5%, keeping the wide shape and the bias toward zero.'
WHERE category = 'evidence-probability' AND key = 'None';

INSERT INTO decisions (decision_type, decision, rationale, runner_up, confidence, reversal_condition, review_status, aggregate_impact, made_by)
VALUES ('probability-mapping',
  'Widen the None evidence-tier band from [0.05, 0.25, 0.60] to [0.02, 0.20, 0.70]. Supersedes the None entry of decision #7.',
  'David review 2026-06-12, feedback item 3: keep the wide zero-biased band but extend both tails.',
  '[0.01, 0.25, 0.75] — rejected as central 0.25 kept too much mass given the wider top.',
  'high', 'David adjusts the band again after seeing the recomputed aggregates.', 'approved', 'high', 'David');
SQL
```

- [ ] **Step 2: Update the mirrored fallback in `engine/aggregate.mjs:27`**

```js
  None: P('evidence-probability', 'None', { low: 0.02, central: 0.2, high: 0.7 }),
```

- [ ] **Step 3: Update the mirrored fallback in `app/src/lib/aggregation.ts:44`**

```ts
    None: { low: 0.02, central: 0.2, high: 0.7 },
```

- [ ] **Step 4: Recompute aggregates and re-export**

```bash
node engine/aggregate.mjs && node engine/export.mjs
sqlite3 db/gap_map.sqlite "SELECT printf('%.4f',value_low), printf('%.4f',value_central), printf('%.4f',value_high) FROM aggregates WHERE toc_id=13 AND metric='chain-success-probability';"
```
Expected: values change from the prior `0.0148|0.0297|0.0525`; the P90 (third value) increases (None high went 0.60 → 0.70) and the P10 decreases (None low 0.05 → 0.02).

- [ ] **Step 5: Build and commit**

```bash
cd app && npm run build && cd ..
git add -A && git commit -m "feat: widen None evidence band to [0.02, 0.20, 0.70] per David review"
```

---

## Task 3: Make "value if we stop here" cumulative (feedback #5)

David: stop-here value is **the total value if the chain stops at that step**, so it can never decrease along the chain (SA TOC 13 is his example: steps 1–2 are Large, step 3 is currently "No Value"). Steps that add nothing repeat the running maximum and get a "no marginal value" annotation. This task fixes data + methodology + agent briefs; the UI rendering is Task 4.

**Files:**
- Create: `engine/fix-cumulative-value.mjs`
- Modify: `methodology/scoring-rubric.md` (stop-here definition)
- Modify: `agents/researcher.md` (scoring instruction)
- Data: `claims.value_if_we_stop_here` + `claims.notes`

- [ ] **Step 1: Write `engine/fix-cumulative-value.mjs`**

```js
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
```

- [ ] **Step 2: Run in check mode to see the violations**

Run: `node engine/fix-cumulative-value.mjs --check`
Expected: exit 1, listing at least `toc 13 step 3: "No Value" < cumulative "Large"` and `toc 13 step 4: "Low" < cumulative "Large"` (other ToCs may also appear).

- [ ] **Step 3: Apply the fix, then re-check**

```bash
node engine/fix-cumulative-value.mjs
node engine/fix-cumulative-value.mjs --check
```
Expected: second command prints `0 cumulative violation(s) found.` and exits 0.

- [ ] **Step 4: Spot-check TOC 13**

Run: `sqlite3 db/gap_map.sqlite "SELECT step, value_if_we_stop_here FROM claims WHERE toc_id=13 ORDER BY step;"`
Expected: `1|Large`, `2|Large`, `3|Large`, `4|Large`, `5|Transformational`.

- [ ] **Step 5: Log the decision**

```bash
sqlite3 db/gap_map.sqlite <<'SQL'
INSERT INTO decisions (decision_type, decision, rationale, runner_up, confidence, reversal_condition, review_status, aggregate_impact, made_by)
VALUES ('design',
  'value_if_we_stop_here is cumulative: the total value if the chain stops after that step, monotone non-decreasing (No Value < Low < Large < Transformational). Existing violations carried forward to the running maximum with a no-marginal-value note. engine/fix-cumulative-value.mjs --check is the standing lint.',
  'David review 2026-06-12, feedback item 5, using SA TOC 13 as the worked example.',
  'Keep per-step marginal scoring and add a separate cumulative column — rejected: David defined the field itself as cumulative.',
  'high', 'David wants an explicit separate marginal-value field later.', 'approved', 'medium', 'David');
SQL
```

- [ ] **Step 6: Update `methodology/scoring-rubric.md`**

The rubric defines the field at `methodology/scoring-rubric.md:69` (`### Value if we stop here`); add this subsection immediately after that section's value table (the table ends around line 78):

```markdown
### Value if we stop here — cumulative semantics (David review, 2026-06-12)

`value_if_we_stop_here` at step *n* is the **total** value already realized if the
chain stops after step *n* — not the marginal value of step *n*. It is therefore
monotone non-decreasing along the chain (No Value ≤ Low ≤ Large ≤ Transformational).
If a step adds nothing on its own, repeat the previous step's value and note
"no marginal value" in the claim's notes. For Harm chains, read the field as
**harm if we stop here** — the total harm already done by that point.
`engine/fix-cumulative-value.mjs --check` enforces this invariant.
```

- [ ] **Step 7: Update `agents/researcher.md`**

The brief has no explicit stop-here instruction today; add this bullet immediately after the INSERT instruction at `agents/researcher.md:29` ("INSERT the theories_of_change row … claims rows"):

```markdown
- `value_if_we_stop_here` is CUMULATIVE: the total value (or, for Harm chains,
  total harm) if the chain stops after this step. It never decreases as steps
  progress. A step that adds nothing repeats the previous value with a
  "no marginal value" note.
```

- [ ] **Step 8: Re-export, re-aggregate, build, commit**

```bash
node engine/aggregate.mjs && node engine/export.mjs
cd app && npm run build && cd ..
git add -A && git commit -m "feat: cumulative value-if-we-stop-here semantics + lint script per David review"
```

---

## Task 4: Stop-here labels — "Harm if we stop here" + no-marginal-value flag (feedback #4 + #5 UI)

David: for Harm chains the column must say **harm**, not value. Display-level only — the DB enum (`No Value | Low | Large | Transformational`) is unchanged (CHECK constraints stay canonical); `'No Value'` renders as `'No Harm'` on harm chains.

**Files:**
- Create: `app/src/lib/labels.ts`
- Modify: `app/src/app/[map]/toc/[id]/page.tsx` (table header line 113, value cell lines 129-132, steps map line 119)

- [ ] **Step 1: Create `app/src/lib/labels.ts`**

```ts
import type { TocType, ValueIfWeStopHere } from './types';

// David review 2026-06-12 (feedback #4): harm chains must say "harm", not
// "value", at each stop point. Display-level mapping only — the DB enum is
// unchanged.
export function stopHereLabel(type: TocType): string {
  return type === 'Harm' ? 'Harm if we stop here' : 'Value if we stop here';
}

export function stopHereShort(type: TocType): string {
  return type === 'Harm' ? 'Harm if stopped' : 'Value if stopped';
}

export function stopHereValue(v: ValueIfWeStopHere | null, type: TocType): string {
  if (v == null) return '—';
  if (type === 'Harm' && v === 'No Value') return 'No Harm';
  return v;
}
```

- [ ] **Step 2: Use the labels in the chain-summary table** (`app/src/app/[map]/toc/[id]/page.tsx`)

Add to the imports:

```tsx
import { stopHereLabel, stopHereValue } from '@/lib/labels';
```

Change the header cell (line 113):

```tsx
                <th className="px-3 py-2 font-medium">{stopHereLabel(theory.type)}</th>
```

Change the row mapper (line 119) to expose the index — `{steps.map((c) => {` → `{steps.map((c, idx) => {` — and replace the value cell (lines 129–132) with:

```tsx
                    <td className="px-3 py-2">
                      <span className="font-medium">{stopHereValue(c.valueIfWeStopHere, theory.type)}</span>
                      {idx > 0 && c.valueIfWeStopHere != null &&
                        steps[idx - 1].valueIfWeStopHere === c.valueIfWeStopHere && (
                        <span className="ml-1 text-xs text-muted">· no marginal value</span>
                      )}
                      {c.whoBenefits && <div className="text-xs text-muted">{c.whoBenefits}</div>}
                    </td>
```

(`DagExplorer.tsx` also shows "Stop-here:" — do not patch it here; Task 5 deletes it and the ported `CausalChain` component uses these same `labels.ts` helpers.)

- [ ] **Step 3: Build and verify**

```bash
cd app && npm run build && cd ..
```
Expected: build passes. Manual check: `/south-africa/toc/16` (Harm) header reads "Harm if we stop here"; `/south-africa/toc/13` shows "· no marginal value" on steps 2–4 (all Large after Task 3).

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: harm-aware stop-here labels + no-marginal-value flag per David review"
```

---

## Task 5: Port the original site's causal-chain visual (the "causal DAG" David meant) (feedback #2)

David's follow-up confirmed: the visual he liked is the **original AI Impact Gap Map website's** causal chain — horizontal step cards joined by SVG arrows, with an auto-detected **"break point"** (dashed line + lightning bolt) at the biggest investment drop, where the chain visibly stops reaching people. We port [`FeaturedChainStory.tsx`](https://github.com/dsendor/ai-impact-gap-map/blob/main/src/components/FeaturedChainStory.tsx) / [`CausalChainViz.tsx`](https://github.com/dsendor/ai-impact-gap-map/blob/main/src/components/CausalChainViz.tsx) into the new app as `CausalChain`, adapting its data reads to the new `Claim` type and wiring in the `labels.ts` helpers (Task 4) so Harm chains say "harm." This requires the design tokens and `framer-motion` from **Task 5B — do Task 5B first.**

**Prerequisite:** Task 5B (design system + `framer-motion`). **Source files:** `/tmp/ai-impact-gap-map-orig/src/components/FeaturedChainStory.tsx` and `CausalChainViz.tsx`.

**Files:**
- Create: `app/src/components/CausalChain.tsx`
- Modify: `app/src/app/[map]/toc/[id]/page.tsx:6,96-101`
- Delete: `app/src/components/DagExplorer.tsx`
- Modify: `app/package.json` (remove `@xyflow/react`)

- [ ] **Step 1: Create `app/src/components/CausalChain.tsx`** (ported from `FeaturedChainStory`/`CausalChainViz`, adapted to the new `Claim` type)

The new app's `Claim` already carries every field the original reads (`step`, `name`, `investmentLevel`, `evidenceLevel`, `valueIfWeStopHere`, `isGap`, `keyEvidence`, `investmentNotes`, plus `sources[]`). Port the original's structure verbatim where possible; the differences to apply while porting:

- Pull `INVESTMENT_COLORS` / `EVIDENCE_COLORS` from the new `@/lib/constants` created in **Task 5B** (do not re-declare them inline).
- Use the new harm-aware label helpers: replace the original's hard-coded `Value if stop: {claim.valueIfWeStopHere}` with `{stopHereShort(tocType)}: {stopHereValue(claim.valueIfWeStopHere, tocType)}` from `@/lib/labels` (Task 4), and pass `tocType` in as a prop.
- Keep the **break-point detection** (biggest `INVESTMENT_NUMERIC` drop between consecutive steps → dashed-line + lightning-bolt connector; downstream steps render "past break") — this is the signature visual.
- Keep the horizontal-on-`md`+/vertical-on-mobile layout, the SVG arrow connectors, the mono step-number badge (dashed border when `isGap`), the `framer-motion` staggered entrance, the expandable per-step detail (key evidence, investment notes, source links — wire `sources[]` to the new app's verified-citation ✓/⚠ markers), the **break-annotation** callout, and the **"Investable Insight"** callout.
- Highlight the weakest-link step: pass `weakestStep` through and add the new app's `ring-2 ring-yellow-400/40` on that card (the original keys its accent border off `isGap`; keep both — gap border + weakest-link ring).
- Props: `{ claims: Claim[]; weakestStep: number | null; tocType: TocType; investableInsight?: string | null }`.

Use the original files as the implementation reference; the component is ~250 lines. Keep `'use client'` (it uses `useState`/`useInView`/`framer-motion`).

- [ ] **Step 2: Swap it into the ToC page** (`app/src/app/[map]/toc/[id]/page.tsx`)

Line 6: `import { DagExplorer } from '@/components/DagExplorer';` → `import { CausalChain } from '@/components/CausalChain';`

Lines 96–101, replace the section with:

```tsx
      {steps.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Causal chain</h2>
          <CausalChain
            claims={theory.claims}
            weakestStep={result.weakestStep}
            tocType={theory.type}
            investableInsight={theory.investableInsight}
          />
        </section>
      )}
```

(The page already renders `investableInsight` in its own card at lines 77–83; pass `compact`/omit the insight inside `CausalChain` if you prefer to avoid duplication — pick one home for it and note the choice.)

- [ ] **Step 3: Delete the old component and dependency**

```bash
rm app/src/components/DagExplorer.tsx
cd app && npm uninstall @xyflow/react && cd ..
grep -rn "xyflow\|DagExplorer" app/src && echo "FAIL: stale references" || echo "OK"
```
Expected: `OK`.

- [ ] **Step 4: Build and visually verify**

```bash
cd app && npm run build && cd ..
```
Expected: build passes. Manual check (`npm run dev`): `/south-africa/toc/13` shows a 5-step horizontal chain with arrows, the break-point lightning bolt at the biggest investment drop, the None step in red, the weakest-link ring, and cumulative stop-here values; `/south-africa/toc/16` (Harm) reads "Harm if stop". Compare side-by-side with `ai-impact-gap-map.vercel.app` to confirm visual parity.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: port original site's causal-chain visual (break-point chain) replacing ReactFlow DAG"
```

---

## Task 5B: Adopt the original site's editorial design system

The biggest visual win and a prerequisite for Tasks 5 and 5C. Port the warm-dark palette, three-font system, semantic color maps, and editorial chrome from the original ([`globals.css`](https://github.com/dsendor/ai-impact-gap-map/blob/main/src/app/globals.css), [`layout.tsx`](https://github.com/dsendor/ai-impact-gap-map/blob/main/src/app/layout.tsx), [`constants.ts`](https://github.com/dsendor/ai-impact-gap-map/blob/main/src/lib/constants.ts)). See [original-site-visual-harvest.md](original-site-visual-harvest.md) §1. **Source:** `/tmp/ai-impact-gap-map-orig/src/`.

**Files:**
- Modify: `app/src/app/globals.css` (palette + chrome)
- Modify: `app/src/app/layout.tsx` (fonts)
- Create: `app/src/lib/constants.ts` (semantic color maps)
- Modify: `app/package.json` (add `framer-motion`)

- [ ] **Step 1: Add `framer-motion`**

```bash
cd app && npm install framer-motion && cd ..
```

- [ ] **Step 2: Port the palette + chrome into `app/src/app/globals.css`**

Bring over the original's `:root` tokens (warm-dark: `--background:#141210`, `--foreground:#E8E4DE`, `--surface`, `--surface-hover`, `--border`, `--border-bright`, `--muted`, `--accent:#C7402D`, `--accent-secondary:#D4900A`, `--positive:#2D8B5F`, plus the domain/investment/type color vars), the `@theme inline` mapping, the fractal-noise `body::before` overlay, the custom scrollbar, and the `.ruled-line` / `.narrative-bridge` / `.section-number` editorial utilities. Reconcile with the new app's existing Tailwind v4 setup — the new app already uses `--background`/`--surface`/`--border`/`--accent` token names, so this is largely a values swap (cold → warm), plus the new utility classes. Verify the existing `var(--benefit)`/`var(--harm)` references used in `toc/[id]/page.tsx` still resolve (add them as aliases to `--type-benefit`/`--type-harm` if needed).

- [ ] **Step 3: Wire the three fonts in `app/src/app/layout.tsx`**

Mirror the original: `Instrument_Serif` (`--font-instrument-serif`, weight 400), `DM_Sans` (`--font-dm-sans`, weights 400–700), `JetBrains_Mono` (`--font-jetbrains-mono`, weights 400–500) from `next/font/google`; apply the three `.variable`s on `<body>`; map `--font-sans`/`--font-display`/`--font-mono` in the `@theme inline` block (Step 2). Keep the new app's `<Nav>` (do not replace it with the original's minimal nav — the new app needs the multi-map + workbench + review nav).

- [ ] **Step 4: Create `app/src/lib/constants.ts`**

Port the original's `DOMAIN_COLORS`, `TYPE_COLORS`, `INVESTMENT_COLORS`, `EVIDENCE_COLORS`, `IMPACT_COLORS`, `IMPACT_VALUES`, `INVESTMENT_VALUES`, and `EVIDENCE_SIZE` maps. Key them to the new app's enum unions from `@/lib/types` (the new app has 12 domains vs the original's 6 — extend `DOMAIN_COLORS` to cover all 12, reusing the original's hues for the shared ones and assigning sensible colors to the rest; e.g. `Agriculture/Water`, `Government/Public Services`, `Conservation/Environment`, `Healthcare`, etc.).

- [ ] **Step 5: Build and verify**

```bash
cd app && npm run build && cd ..
```
Expected: build passes. Manual check: the whole app now renders warm-dark with serif headings, mono labels, and the noise texture; existing pages (home, map, workbench, review) still lay out correctly.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: adopt original site's editorial design system (warm palette, 3 fonts, color maps)"
```

---

## Task 5C: Upgrade the opportunity scatter (and optional Sankey)

Replace the new app's plainer `OpportunityScatter` with the original's `@visx` [`ChainScatterPlot`](https://github.com/dsendor/ai-impact-gap-map/blob/main/src/components/ChainScatterPlot.tsx): the dashed **"OPPORTUNITY ZONE"** box (top-left = high impact, low investment), evidence-sized dots, domain-fill / type-stroke, a Summary↔Steps toggle with Catmull-Rom chain links, tooltip, and legend. See harvest doc §3. Optional stretch: the `SankeyDiagram` (§5).

**Prerequisite:** Task 5B (color maps + tokens). **Source:** `/tmp/ai-impact-gap-map-orig/src/components/ChainScatterPlot.tsx`, `SankeyDiagram.tsx`, `src/lib/hooks.ts` (`flattenClaims`), `src/lib/utils.ts` (`jitter`).

**Files:**
- Modify: `app/package.json` (add `@visx/axis @visx/grid @visx/group @visx/responsive @visx/scale @visx/shape @visx/tooltip d3-shape`; optional `d3-sankey @types/d3-sankey`)
- Replace/Modify: `app/src/components/OpportunityScatter.tsx`
- Modify: `app/src/app/[map]/page.tsx` (the scatter call site, ~line 114)
- Create (optional): `app/src/components/SankeyDiagram.tsx`

- [ ] **Step 1: Add the visx deps**

```bash
cd app && npm install @visx/axis @visx/grid @visx/group @visx/responsive @visx/scale @visx/shape @visx/tooltip d3-shape && cd ..
```

- [ ] **Step 2: Port `ChainScatterPlot`** into `OpportunityScatter.tsx`

Adapt the original to the new app's data: it currently receives `ScatterPoint[]` precomputed in `[map]/page.tsx:57-73`; either feed the ported component the computed theories directly (it derives investment/impact positions itself) or keep building points but extend them with the fields the richer renderer needs (`domain`, `type`, `evidenceLevel`, and per-claim chain links if showing step mode). Use the `DOMAIN_COLORS`/`TYPE_COLORS`/`EVIDENCE_SIZE` maps from Task 5B. Wrap in `@visx/responsive`'s `ParentSize` (the new call site passes a fixed size today). Preserve the OPPORTUNITY ZONE box and legend.

- [ ] **Step 3: (Optional) Port `SankeyDiagram`** and place it on the map page as an investment→impact flow overview, behind a heading. Skip if it doesn't earn the space.

- [ ] **Step 4: Build and verify**

```bash
cd app && npm run build && cd ..
```
Expected: build passes; the map page's opportunity map shows the dashed OPPORTUNITY ZONE, evidence-sized domain-colored dots, and the legend. Cross-check against the original site.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: upgrade opportunity scatter to ported visx ChainScatterPlot (opportunity zone, evidence-size dots)"
```

---

## Task 5D: Preserve the original narrative landing + California page (David: keep them, add the new version)

David (2026-06-13): *"preserve the original narrative gap map and CA version of the gap map, but then add the new version as well."* So the deployed site keeps the original editorial experiences **and** adds the new platform — they coexist in one Next app (one repo, one Vercel project). This supersedes the harvest doc's earlier "LEAVE the scrollytelling homepage / California components" calls (see [original-site-visual-harvest.md](original-site-visual-harvest.md)). **Source:** `/tmp/ai-impact-gap-map-orig/src/`.

**Routing (decided — David, 2026-06-13):**
- `/` → **original narrative landing** (the "$300B…/the chain breaks" scrollytelling) — the public front door.
- `/california` → **original California policy page** (hero stats, gap-type → policy actions, dual-chain examples).
- `/explore` (and its sub-routes) → **new platform** home (multi-map dashboard, geography filter, workbench, review, compare, trajectory, methodology). The new app's current `/` home moves here.

**Files:**
- Port from original into the new app: `src/app/page.tsx` (narrative) → `app/src/app/page.tsx`; `src/app/california/page.tsx` → `app/src/app/california/page.tsx`; the narrative + CA components (`NarrativeLanding`, `FeaturedChainStory`, `CAHeroSection`, `CACalloutBox`, `CAPolicyCard`, `CAGapTypeTable`, `CADualChainViz`, `BreakdownPattern`, `DomainDeepDive`, etc.); their data (`public/data.json`, `public/california.json`).
- Relocate the new platform home from `app/src/app/page.tsx` → `app/src/app/explore/page.tsx` (and adjust internal links/`Nav`).

- [ ] **Step 1: Bring the original pages + components into the new app**

Copy the narrative landing, the `/california` page, and the components they import from `/tmp/ai-impact-gap-map-orig/src/` into `app/src/`. They already share the design system (Task 5B ported the original's tokens/fonts), so they render consistently. Resolve import paths to the new app's aliases.

- [ ] **Step 2: Wire their data**

The original pages read `public/data.json` (42-ToC export) and `public/california.json`. Either keep those static files (commit them under `app/public/`) **or** regenerate `data.json` from the new `gapmap.json` shape if the original components are adapted to the new types. Simplest preservation path: **keep the original `data.json`/`california.json` verbatim** so the narrative/CA pages render exactly as before; the new platform uses `gapmap.json` independently. Note the slight data divergence (the narrative reflects the older 42-ToC snapshot) in a decision row.

- [ ] **Step 3: Relocate the new platform home + cross-link**

Move the new dashboard home to `/explore`; update `Nav` so the original landing (`/`) links to `/explore` ("Explore the interactive maps →") and the platform links back to the narrative. Keep all other new routes (`/[map]`, `/workbench`, `/review`, `/compare`, `/trajectory`, `/methodology`) as-is, or nest them under `/explore` — pick one and keep links consistent.

- [ ] **Step 4: Build, verify both experiences, commit**

```bash
cd app && npm run build && cd ..
```
Manual check: `/` = original narrative; `/california` = original CA page; `/explore` = new dashboard; all render with the shared warm design. Commit:
```bash
git add -A && git commit -m "feat: preserve original narrative + California pages alongside the new platform (David)"
```

---

## Task 6: Split into two map products — AI Impact Gap Map (publishable) vs AI for Science Gap Map (feedback #1)

Keep map-instance IDs (URLs stay stable); rename display names, group the instances into two products in the app, and make the AI Impact Gap Map the lead/publish surface. DB `priority` stays untouched (it encodes *research* priority per CLAUDE.md); display grouping lives in one app constant.

> **After Task 0 (facet model):** the AI Impact Gap Map is **one map** spanning the `ai-for-good-global` + `south-africa` instances, with a **geography filter** (Global / California / South Africa / All) driven by `theory.geographyTags`. California is a filter value, not an instance. SA keeps its own scoped route (transferability) but also appears under the filter. The impact `MAP_GROUPS` entry below lists the two backing instances; Step 6 adds the filter control.

**Files:**
- Data: `map_instances` names/descriptions
- Create: `app/src/lib/mapGroups.ts`
- Modify: `app/src/app/page.tsx:37-76`
- Modify: `app/src/components/Nav.tsx:39-57`

- [ ] **Step 1: Rename the map instances and log the decision**

```bash
sqlite3 db/gap_map.sqlite <<'SQL'
UPDATE map_instances SET
  name = 'AI Impact — Global',
  description = 'Global AI theories of change — benefits, harms, mitigations — evidence-rated and aggregated into people-equivalent expected-impact ranges. The flagship instance of the AI Impact Gap Map.'
WHERE id = 'ai-for-good-global';

UPDATE map_instances SET
  name = 'AI Impact — South Africa',
  description = 'Geography-scoped instance of the AI Impact Gap Map: the same protocol applied to South Africa, with explicit evidence-transferability discounts.'
WHERE id = 'south-africa';

UPDATE map_instances SET
  name = 'AI for Science Gap Map',
  description = 'Whether AI is changing what science can discover — chains scored on discovery significance, not people-equivalent impact.'
WHERE id = 'ai-for-science';

INSERT INTO decisions (decision_type, decision, rationale, runner_up, confidence, reversal_condition, review_status, aggregate_impact, made_by)
VALUES ('design',
  'Split the platform into two products: AI Impact Gap Map (one map over ai-for-good-global + south-africa, sliced by a Global/California/South Africa geography filter; the publishing surface) and AI for Science Gap Map (own framing). California is a geography facet, not an instance. Implemented as display grouping (app/src/lib/mapGroups.ts) + the geography filter + renames; map IDs and URLs unchanged.',
  'David review 2026-06-12, feedback item 1: split the maps and publish on the AI impact Gap map page.',
  'Separate Vercel projects/domains per product — deferred to David (external publication is his call per CLAUDE.md).',
  'medium', 'David wants physically separate deployments or different grouping of South Africa.', 'approved', 'medium', 'David');
SQL
```

- [ ] **Step 2: Create `app/src/lib/mapGroups.ts`**

```ts
import type { MapId } from './types';

// David review 2026-06-12 (feedback #1): the platform presents two products.
// The AI Impact Gap Map is the publishing surface; AI for Science stands alone
// with its own value framing. Map IDs and routes are unchanged.
export interface MapGroup {
  id: 'impact' | 'science';
  title: string;
  blurb: string;
  maps: MapId[];
  publish: boolean;
}

export const MAP_GROUPS: MapGroup[] = [
  {
    id: 'impact',
    title: 'AI Impact Gap Map',
    blurb:
      'Where AI helps or harms people — one map filterable by geography (Global, California, South Africa), in people-equivalent expected-impact ranges.',
    maps: ['ai-for-good-global', 'south-africa'],  // backing instances; geography filter (Task 0 facet) slices them
    publish: true,
  },
  {
    id: 'science',
    title: 'AI for Science Gap Map',
    blurb:
      'Whether AI is changing what science can discover — scored on discovery significance, not lives improved.',
    maps: ['ai-for-science'],
    publish: false,
  },
];
```

- [ ] **Step 3: Restructure the home page** (`app/src/app/page.tsx`)

Add the import:

```tsx
import { MAP_GROUPS } from '@/lib/mapGroups';
```

Replace the single map-card section (lines 37–76) with one section per group — impact first, badged as the publishing surface; card markup unchanged:

```tsx
      {MAP_GROUPS.map((g) => (
        <section key={g.id} className="space-y-3">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="text-xl font-semibold">{g.title}</h2>
            {g.publish && (
              <span className="rounded-full border border-accent/50 bg-accent/10 px-2.5 py-0.5 text-xs text-accent">
                publishing surface
              </span>
            )}
          </div>
          <p className="max-w-3xl text-sm text-muted">{g.blurb}</p>
          <div className="grid gap-4 md:grid-cols-2">
            {g.maps.map((id) => {
              const m = data.maps.find((x) => x.id === id);
              if (!m) return null;
              const isActive = activeMaps.some((a) => a.id === m.id);
              const summary = isActive ? mapSummary(m.id as MapId) : null;
              return (
                <Card key={m.id} className="flex flex-col p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{m.name}</h3>
                    <span className="text-xs uppercase tracking-wide text-muted">{m.status}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{m.geography}</p>
                  <p className="mt-2 flex-1 text-sm text-foreground/80">{m.description}</p>
                  {summary ? (
                    <div className="mt-4 space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted">Theories of change</span>
                        <span className="tabular-nums">{summary.tocCount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Investment-ready</span>
                        <span className="tabular-nums">{summary.investmentReady}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Net expected impact</span>
                        <span className="tabular-nums">{formatPeople(summary.net.central)}</span>
                      </div>
                      <Link
                        href={`/${m.id}`}
                        className="mt-3 inline-block rounded-md border border-accent/60 bg-accent/10 px-3 py-1.5 text-sm hover:bg-accent/20"
                      >
                        Open map →
                      </Link>
                    </div>
                  ) : (
                    <div className="mt-4 text-sm text-muted">Not yet researched in this run.</div>
                  )}
                </Card>
              );
            })}
          </div>
        </section>
      ))}
```

(Task 8 later makes the science card stop showing "Net expected impact"; if executing both, apply Task 8's conditional.)

- [ ] **Step 4: Group the nav chips** (`app/src/components/Nav.tsx`)

Add the import:

```tsx
import { MAP_GROUPS } from '@/lib/mapGroups';
```

Replace the right-hand chip block (lines 39–57) with:

```tsx
        <div className="ml-auto flex items-center gap-3 text-sm">
          {MAP_GROUPS.map((g) => (
            <div key={g.id} className="flex items-center gap-1">
              <span className="hidden text-[11px] uppercase tracking-wide text-muted xl:inline">
                {g.id === 'impact' ? 'Impact' : 'Science'}
              </span>
              {g.maps.map((id) => {
                const m = maps.find((x) => x.id === id);
                if (!m) return null;
                const active = pathname.startsWith(`/${m.id}`);
                return (
                  <Link
                    key={m.id}
                    href={`/${m.id}`}
                    className={`rounded-md border px-3 py-1.5 ${
                      active
                        ? 'border-accent/60 bg-accent/10 text-foreground'
                        : 'border-border text-muted hover:text-foreground'
                    }`}
                    title={m.description ?? ''}
                  >
                    {m.id === 'ai-for-good-global' ? 'Global' : m.name}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
```

(The `'ai-for-good-global' ? 'Global'` shortening keeps the chip row compact now that the group label carries "Impact"; the full "AI Impact Gap Map" name shows on its map page.)

- [ ] **Step 5: Re-export, build, commit**

```bash
node engine/export.mjs
cd app && npm run build && cd ..
git add -A && git commit -m "feat: split platform into AI Impact Gap Map (publishable) and AI for Science Gap Map per David review"
```

- [ ] **Step 6: Geography filter on the AI Impact map page** (the Global/California/South Africa control — David 2026-06-13)

The AI Impact map view (`app/src/app/[map]/page.tsx` rendered for `ai-for-good-global`) unions in the `south-africa` ToCs (and science via Task 7's `CROSS_LIST`) and adds a **geography filter** above the opportunity scatter / boards / table: `All · Global · California · South Africa`, driven by `theory.geographyTags` (Task 0 Step 5). Implementation:
- Add a client filter control (a small segmented control / `useState` over a geography enum) that filters `items` by `geographyTags.includes(selected)` (or shows all when `All`).
- **Recompute the summary per selection** — net expected impact, counts, gross-harm all reflect the active filter (so "South Africa" shows the SA net, "All" shows everything). This avoids the double-count question: the figure is always "the ToCs currently shown," computed once over the filtered set.
- When `California` is selected, render the `california.json` editorial band (Task 0 Step 6) above the dashboard.
- SA retains its own dedicated `/south-africa` route (transferability framing); the filter is the *union* view's slicer, not a replacement for the SA instance page.

```bash
cd app && npm run build && cd ..
git add -A && git commit -m "feat: geography filter (Global/California/South Africa) on the AI Impact map"
```

---

## Task 7: Cross-list AI for Science ToCs into the AI Impact Gap Map (science feedback)

David: *"make sure that all the AI for Science TOCs get dropped into the AI for Good global section."* Implemented as **cross-listing** (no row duplication — the DB stays single-source): the impact map's computed views include science theories; canonical detail pages stay under `/ai-for-science/toc/<id>`; the DB net-expected-impact aggregate mirrors the same inclusion.

**Files:**
- Modify: `app/src/lib/compute.ts:22-26`
- Modify: `app/src/components/TocTable.tsx:6,28`
- Modify: `app/src/app/[map]/page.tsx` (BoardList links ~163, baseline banner 83-92, TocTable call 137)
- Modify: `engine/aggregate.mjs:116-122`
- Check: `app/src/app/compare/page.tsx` (dedupe across maps)

- [ ] **Step 1: Cross-list in the data layer** (`app/src/lib/compute.ts`)

Replace `computeForMap` (lines 22–26) with:

```ts
// David review 2026-06-12: AI for Science ToCs are cross-listed into the
// AI Impact Gap Map (global) so the impact picture includes science chains.
// Canonical detail pages stay under /ai-for-science.
const CROSS_LIST: Partial<Record<MapId, MapId[]>> = {
  'ai-for-good-global': ['ai-for-science'],
};

export function computeForMap(map: MapId, params: WorkbenchParams = defaultParams): ComputedTheory[] {
  const sources = [map, ...(CROSS_LIST[map] ?? [])];
  return data.theories
    .filter((t) => sources.includes(t.map))
    .map((theory) => ({ theory, result: aggregateChain(theory, params) }));
}
```

- [ ] **Step 2: Link rows to their canonical map** (`app/src/components/TocTable.tsx`)

Line 6: drop the prop — `export function TocTable({ items }: { items: ComputedTheory[] }) {`
Line 28: `href={`${basePath}/toc/${t.id}`}` → ``href={`/${t.map}/toc/${t.id}`}``

Find and update every call site: `grep -rn "TocTable" app/src --include="*.tsx"` — remove the `basePath` argument from each (at minimum `app/src/app/[map]/page.tsx:137` and the compare page if it uses it).

- [ ] **Step 3: Same for BoardList links** (`app/src/app/[map]/page.tsx`)

In `BoardList` (~line 163): `href={`${basePath}/toc/${t.id}`}` → ``href={`/${t.map}/toc/${t.id}`}``, then remove the now-unused `basePath` prop from `BoardList`'s signature and both call sites (lines 124, 131). Also check the scatter: `grep -n "toc/" app/src/components/OpportunityScatter.tsx` — if it builds detail links from the page's map, apply the same `t.map`-based fix (the point already carries `id`; add `map` to `ScatterPoint` if needed).

- [ ] **Step 4: Fix the baseline banner for the mixed map** (`app/src/app/[map]/page.tsx:83-92`)

With science ToCs cross-listed, `/ai-for-good-global` is no longer 100% imported-baseline, so `items.every(...)` goes false and the banner silently disappears. Replace the block (final form, superseding Task 1's version):

```tsx
      {(() => {
        const baseline = items.filter((c) => c.theory.provenance.modelUsed === 'imported-baseline').length;
        if (baseline === 0) return null;
        return (
          <div className="rounded-xl border border-[#c9a227]/40 bg-[#c9a227]/10 p-4 text-sm">
            <span className="font-semibold text-[#e0c460]">Imported baseline.</span> {baseline} of
            these {items.length} theories of change were imported from the prior Notion gap map —
            AI-generated there and human-reviewed by David, not re-researched in this run. Their
            chain-success and expected-impact figures are baseline estimates from each chain&apos;s
            weakest evidence level. Refreshing the per-claim layer and producing the divergence diff
            is the next research pass.
          </div>
        );
      })()}
```

- [ ] **Step 5: Mirror the cross-listing in the DB aggregates** (`engine/aggregate.mjs:116-122`)

Replace the `netByMap` accumulation block with:

```js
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
```

- [ ] **Step 6: Guard against double-counting on /compare**

Run: `grep -n "computeForMap\|theories" app/src/app/compare/page.tsx`
If the cross-map ranking unions `computeForMap` results per map, science ToCs now appear twice — dedupe by `theory.id` before ranking, e.g.:

```ts
const all = [...new Map(maps.flatMap((m) => computeForMap(m.id)).map((c) => [c.theory.id, c])).values()];
```

If it iterates `data.theories` directly (each theory once), no change is needed.

- [ ] **Step 7: Recompute, verify, build, commit**

```bash
node engine/aggregate.mjs && node engine/export.mjs
sqlite3 db/gap_map.sqlite "SELECT map_instance, printf('%.0f', value_central) FROM aggregates WHERE metric='net-expected-impact';"
```
Expected: `ai-for-good-global` central now equals its prior value plus the `ai-for-science` total (science chains counted in both).

```bash
cd app && npm run build && cd ..
git add -A && git commit -m "feat: cross-list AI for Science ToCs into the AI Impact Gap Map per David review"
```

Also log the decision:

```bash
sqlite3 db/gap_map.sqlite <<'SQL'
INSERT INTO decisions (decision_type, decision, rationale, runner_up, confidence, reversal_condition, review_status, aggregate_impact, made_by)
VALUES ('aggregation-design',
  'AI for Science ToCs are cross-listed into ai-for-good-global (app compute layer + engine/aggregate.mjs netByMap). No row duplication; canonical detail routes stay under /ai-for-science; /compare dedupes by theory id.',
  'David review 2026-06-12: all AI for Science ToCs get dropped into the AI for Good global section.',
  'Physically duplicating rows into ai-for-good-global — rejected: violates single-source-of-record and double-counts in exports.',
  'medium', 'David prefers physical copies with independent scoring.', 'approved', 'medium', 'David');
SQL
```

---

## Task 8: Science-intrinsic value framework — "secrets of the universe", not lives improved (science feedback)

Remove the people-focused expected impact from the AI for Science map and score science chains on a new named scale, **Discovery Significance** (named values only — no numeric scales, per CLAUDE.md). Science ToCs keep evidence levels and chain-success probability; they keep their `impact_scale` too, which is what the cross-listed view on the Impact map uses. Then expand the science map beyond the current health-skewed seed set.

**Files:**
- Create: `methodology/science-value-framework.md`
- Create: `db/migrations/003-discovery-significance.sql`
- Modify: `engine/export.mjs:103` (new field)
- Modify: `app/src/lib/types.ts:107-141` (Theory)
- Modify: `app/src/app/[map]/page.tsx:100-104` (stat card), `app/src/app/[map]/toc/[id]/page.tsx:59-70` (EI card), `app/src/components/TocTable.tsx:46-48` (EI line), `app/src/app/page.tsx` (science card stat)
- Modify: `maps/ai-for-science/config.yaml` (new seed areas)
- Data: backfill `discovery_significance` for the 8 existing science ToCs

### 8a — Framework + schema

- [ ] **Step 1: Write `methodology/science-value-framework.md`**

```markdown
# Science Value Framework — Discovery Significance

*Added 2026-06-12 per David's review: "what I'm looking for is more: are we
discovering the secrets of the universe?" The AI for Science map does NOT use
people-equivalent expected impact — that lens is too hard to measure for
science and misframes the question. Science ToCs are also cross-listed into the
AI Impact Gap Map, where the people lens still applies via their impact_scale.*

## The scale (named values only — no numeric scales)

`theories_of_change.discovery_significance` — what stopping-point knowledge the
chain produces if it works:

| Value | Definition | Test |
|---|---|---|
| **Foundational** | Rewrites part of a field's core understanding — new laws, mechanisms, or objects of study ("secrets of the universe" class) | Would textbooks change? |
| **Major** | Opens a new research direction or makes a previously unanswerable class of questions answerable | Would new subfields/programs start? |
| **Incremental** | Accelerates or scales existing research programs without changing their questions | Same questions, answered faster/cheaper |
| **Instrumental** | Improves the machinery of science (throughput, reproducibility, literature synthesis) | Value is in second-order enablement |

## Dimensions to assess (qualitative, recorded in chain_narrative / claims)

1. **New observables** — does AI let us measure or see something previously
   inaccessible (e.g., protein structures, sky-survey transients)?
2. **New predictive theory** — does AI compress data into models with genuine
   explanatory or out-of-distribution predictive power?
3. **Experimental throughput** — does AI multiply how fast hypotheses can be
   tested (lab automation, simulation surrogates)?
4. **Cross-field transfer** — does the capability generalize beyond its origin
   domain?

## What the science map shows and ranks by

Ranking: Discovery Significance (desc) → chain-success probability (desc) →
gap type. Evidence levels, the skeptical-review gate, citation validation, and
chain-success probability are UNCHANGED. People-equivalent expected impact is
not displayed on the science map (it still computes for the cross-listed view
on the AI Impact Gap Map).

## Status

All discovery_significance values are AI-set pending David's review; each
backfill batch gets a decision-ledger row.
```

- [ ] **Step 2: Create and apply `db/migrations/003-discovery-significance.sql`**

```sql
-- 003: David review 2026-06-12 — science-intrinsic value scale for the
-- AI for Science map (methodology/science-value-framework.md).
ALTER TABLE theories_of_change ADD COLUMN discovery_significance TEXT
    CHECK (discovery_significance IN ('Foundational', 'Major', 'Incremental', 'Instrumental'));
```

```bash
sqlite3 db/gap_map.sqlite < db/migrations/003-discovery-significance.sql
sqlite3 db/gap_map.sqlite "SELECT discovery_significance FROM theories_of_change LIMIT 1;"
```
Expected: no error (column exists, NULL values). Also append the same `ALTER TABLE` to the canonical `db/schema.sql` ToC table definition so a fresh re-init matches.

- [ ] **Step 3: Backfill the 8 science ToCs**

List them: `sqlite3 db/gap_map.sqlite "SELECT id, theory_of_change FROM theories_of_change WHERE map_instance='ai-for-science';"`
For each, assess against the framework table above (read `chain_narrative` + `impact_estimate`; the existing research JSONs under `research-log/research/` have the detail) and write one UPDATE per ToC, e.g.:

```sql
UPDATE theories_of_change SET discovery_significance = 'Major' WHERE id = <id>;  -- rationale in the decision row
```

Then one decision row for the batch:

```bash
sqlite3 db/gap_map.sqlite <<'SQL'
INSERT INTO decisions (map_instance, decision_type, decision, rationale, runner_up, confidence, reversal_condition, review_status, aggregate_impact, made_by)
VALUES ('ai-for-science', 'normative-weight',
  'Backfilled discovery_significance for all 8 existing science ToCs per methodology/science-value-framework.md. Per-ToC values: <list id → value here>.',
  'David review 2026-06-12: science map scores discovery, not people-equivalent impact. AI-set, pending David review.',
  NULL, 'medium', 'David re-rates any ToC in review.', 'pending', 'medium', 'claude-fable-5');
SQL
```

Verify: `sqlite3 db/gap_map.sqlite "SELECT COUNT(*) FROM theories_of_change WHERE map_instance='ai-for-science' AND discovery_significance IS NULL;"` → `0`.

### 8b — Export + types + UI

- [ ] **Step 4: Export the field** (`engine/export.mjs`, after line 103 `impactEstimate`)

```js
    discoverySignificance: t.discovery_significance,
```

- [ ] **Step 5: Type it** (`app/src/lib/types.ts`)

Add near the other enums (after line 8):

```ts
export type DiscoverySignificance = 'Foundational' | 'Major' | 'Incremental' | 'Instrumental';
```

Add to `interface Theory` (after `impactEstimate`):

```ts
  discoverySignificance: DiscoverySignificance | null;
```

- [ ] **Step 6: Science map page — discovery stat instead of net expected impact** (`app/src/app/[map]/page.tsx:100-104`)

```tsx
        {mapId === 'ai-for-science' ? (
          <StatCard
            label="Discovery profile"
            value={
              <span className="text-xl">
                {items.filter((c) => c.theory.discoverySignificance === 'Foundational' || c.theory.discoverySignificance === 'Major').length}
                {' '}Foundational/Major
              </span>
            }
            sub="scored on discovery significance — people-equiv impact intentionally not shown"
          />
        ) : (
          <StatCard
            label="Net expected impact"
            value={<span className="text-xl">{formatPeople(summary.net.central)}</span>}
            sub={`range ${formatPeople(summary.net.low)} – ${formatPeople(summary.net.high)} · people-equiv/yr`}
          />
        )}
```

- [ ] **Step 7: ToC page — discovery card instead of EI card for science ToCs** (`app/src/app/[map]/toc/[id]/page.tsx:59-70`)

```tsx
        {theory.map === 'ai-for-science' ? (
          <Card className="p-4">
            <div className="text-xs uppercase tracking-wide text-muted">Discovery significance</div>
            <div className="mt-3 text-2xl font-semibold">{theory.discoverySignificance ?? 'Unscored'}</div>
            <div className="mt-2 text-xs text-muted">
              People-equivalent expected impact is intentionally not shown for science chains —
              see the Science Value Framework. The cross-listed view on the AI Impact Gap Map
              still carries the {theory.impactScale ?? '—'} impact scale.
            </div>
          </Card>
        ) : (
          <Card className="p-4">
            <div className="text-xs uppercase tracking-wide text-muted">Expected impact (people-equiv)</div>
            <div className="mt-3">
              <RangeBar low={result.eiLow} central={result.eiCentral} high={result.eiHigh}
                domainMin={Math.min(0, result.eiLow)} domainMax={Math.max(result.eiHigh, 1)}
                format={formatPeople} color={theory.type === 'Harm' ? 'var(--harm)' : 'var(--benefit)'} />
            </div>
            <div className="mt-2 text-xs text-muted">
              {theory.impactScale} full-chain
              {theory.achievableImpactScale ? ` · ${theory.achievableImpactScale} achievable` : ''}
            </div>
          </Card>
        )}
```

- [ ] **Step 8: TocTable — show EI only where the people lens applies** (`app/src/components/TocTable.tsx`)

Give the component a flag (the science map page passes `peopleEquiv={false}`; default `true` keeps the impact map, compare page, and cross-listed science rows showing EI):

```tsx
export function TocTable({ items, peopleEquiv = true }: { items: ComputedTheory[]; peopleEquiv?: boolean }) {
```

Wrap the EI line (lines 46–48):

```tsx
                {peopleEquiv && (
                  <div className="text-[11px] text-muted">
                    EI {formatPeople(r.eiCentral)} ({formatPeople(r.eiLow)}–{formatPeople(r.eiHigh)})
                  </div>
                )}
```

In `app/src/app/[map]/page.tsx:137`: `<TocTable items={ranked} peopleEquiv={mapId !== 'ai-for-science'} />`. Add a "Discovery" column? No — YAGNI for this pass; significance shows on the stat card and detail page.

- [ ] **Step 9: Home page science card** (`app/src/app/page.tsx`, inside the Task 6 card markup)

Wrap the "Net expected impact" row:

```tsx
                      {m.id !== 'ai-for-science' && (
                        <div className="flex justify-between">
                          <span className="text-muted">Net expected impact</span>
                          <span className="tabular-nums">{formatPeople(summary.net.central)}</span>
                        </div>
                      )}
```

- [ ] **Step 10: Re-export, build, commit**

```bash
node engine/export.mjs
cd app && npm run build && cd ..
git add -A && git commit -m "feat: science value framework — discovery significance replaces people-equiv EI on the science map"
```

### 8c — Expand the science map (research run; phased, commit per ToC)

- [ ] **Step 11: Add new seed areas to `maps/ai-for-science/config.yaml`**

The config's `seeds:` key is a flat list of chain names (`maps/ai-for-science/config.yaml:16-27`). Append these entries to that list:

```yaml
  # Expansion per David review 2026-06-12: science as discovery, not lives improved
  - AI Foundation Models for Sky Surveys → Transient/Object Discovery → New Astrophysics
  - ML Anomaly Detection + Simulation Surrogates in Particle Physics → New-Physics Sensitivity at Colliders
  - Symbolic Regression / AI Theory Discovery → Interpretable Laws from Data → New Physical Models
  - Single-Cell & Genomic Foundation Models → Cell-Atlas Understanding → Mechanisms of Disease and Development
  - Connectomics + Neural Foundation Models → Circuit-Level Brain Understanding
  - AI Climate/Earth-System Emulators → Process Understanding (not just forecasts) → Earth Science Discovery
```

- [ ] **Step 12: Exclusion-screen the new seeds** (gate #2 — title + one-line level, before any deep research)

Screen each against `methodology/exclusions.md`; write one `decisions` row for the batch (mirroring decision #10's format). Any refusal during screening IS the result → status `EXCLUDED-RISK` with reason, never retried.

- [ ] **Step 13: Research each new ToC via `Task` sub-agents** (briefs in `agents/researcher.md`, parallel where possible)

Per ToC, the standard pipeline, with the science framework added to the brief: populate `theories_of_change` + `claims` (cumulative stop-here values per Task 3), set `discovery_significance`, then `node engine/validate-citations.mjs`, then skeptical review via the skeptic sub-agent (`methodology/skeptical-review.md`), then `node engine/aggregate.mjs && node engine/export.mjs && cd app && npm run build`, update `maps/ai-for-science/state.json`, and **commit per completed ToC** (resilience rules). Blocked ToCs → `BLOCKED`; continue with the rest.

- [ ] **Step 14: Reframe pass on the existing 8 science ToCs**

The current chains end at people outcomes (e.g., "More Treatments"). Do NOT rewrite the chains this pass (that's a re-research); the discovery framing is carried by `discovery_significance` + the map UI. Log one decision row noting this scoping choice and its reversal condition (David wants chains re-anchored on discovery endpoints → schedule a re-research run).

---

## Task 9: Final pass — recompute and update the run log

**Files:**
- Modify: `research-log/run-summary.md`

- [ ] **Step 1: Full recompute and build**

```bash
node engine/aggregate.mjs && node engine/export.mjs
node engine/fix-cumulative-value.mjs --check   # expect 0 violations
cd app && npm run build && cd ..
```

- [ ] **Step 2: Append a section to `research-log/run-summary.md`**

Summarize: the review-response changes (Tasks 1–8), the visual port from the original site (Tasks 5/5B/5C), the new None band and its effect on headline numbers, the two-product split, the science framework, the repo+deploy migration (Task 10), and the open items for David (parameter fine-tuning in the Workbench, the science re-research reversal condition).

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "docs: run summary for David-review response (2026-06-12)"
```

(The deploy itself happens in Task 10, after the migration to the original repo + Vercel project.)

---

## Task 10: Migrate the platform onto the original `dsendor/ai-impact-gap-map` repo + Vercel deployment

David: *"move the new gap map over to the original gap map GitHub and Vercel deployment."* The new platform (this monorepo: `engine/` + `db/` + `app/` + methodology) becomes the content of [`github.com/dsendor/ai-impact-gap-map`](https://github.com/dsendor/ai-impact-gap-map), and is served by the Vercel project behind [`ai-impact-gap-map.vercel.app`](https://ai-impact-gap-map.vercel.app) with **Root Directory = `app/`**.

> **⚠ Outward-facing — but David chose preview-first (2026-06-13), so the production URL is NOT touched in this task.** One unknown must still be verified against the live Vercel/GitHub setup (Step 10b).

**Settled (David):** (Jun 12) the live deployment is **Vercel, not Cloudflare** → drop the stray `wrangler.jsonc`/`open-next.config.ts`/`opennextjs-cloudflare` (Step 4). (Jun 13) **preserve git history** (Decision 1a) and **deploy to PREVIEW first** — "it's a big change"; production promotion is a later, separate step David runs when ready.

### 10a — Decisions (settled 2026-06-13)

- ✅ **Decision 1 — git history: PRESERVE.** Add the original as a remote and merge its history with `--allow-unrelated-histories` (keep the public repo's lineage). No force-push.
- ✅ **Decision 2 — PREVIEW first, not production.** This task stops at a preview deployment on the `ai-impact-gap-map` project; `ai-impact-gap-map.vercel.app` (production) is left unchanged until David promotes it himself after reviewing the preview. CLAUDE.md's preview-only rule therefore still holds for now.

### 10b — Verify the live setup (read-only, do first)

- [ ] **Step 1: Identify what serves `ai-impact-gap-map.vercel.app`.**

```bash
vercel projects ls            # confirm the 'ai-impact-gap-map' Vercel project (vs the new 'ai-science-gap-map')
gh api repos/dsendor/ai-impact-gap-map --jq '.default_branch, .pushed_at'
```
Determine: (i) is the `ai-impact-gap-map` Vercel project wired to `dsendor/ai-impact-gap-map` via **Git integration** (push-to-deploy) or deployed via **CLI**? (ii) what is the project's current **Root Directory**? This decides whether Step 7 is "merge to main" (Git integration) or `vercel deploy` (CLI).

### 10c — Move the code

- [ ] **Step 2: Confirm this monorepo is clean and builds**

```bash
git -C /Users/dsendor/Coding/ai-science-gap-map status --short   # expect clean after Tasks 1–9
node engine/export.mjs && cd app && npm run build && cd ..
```

- [ ] **Step 3: Bring the two repos together** (per Decision 1; recommended = preserve history)

```bash
cd /Users/dsendor/Coding/ai-science-gap-map
git remote add impact https://github.com/dsendor/ai-impact-gap-map.git
git fetch impact
git checkout -b migrate-to-impact-repo
# Recommended (1a): merge original history in, keeping this monorepo's tree as the result
git merge -s ours --allow-unrelated-histories impact/main -m "merge: adopt ai-impact-gap-map repo history; platform tree supersedes the Notion-era frontend"
```
`-s ours` keeps the new monorepo's files while recording the original as an ancestor (so the public repo's history is continuous and the old frontend stays reachable). The harvested visuals already live in this tree from Tasks 5/5B/5C, so nothing from the old frontend is lost.

- [ ] **Step 4: Reconcile root-level config for a Vercel `app/`-rooted deploy**

- Ensure `app/vercel.json` stays `{ "framework": "nextjs" }` (already present).
- Drop the original's vestigial Cloudflare files if they landed at root — `git rm -f wrangler.jsonc open-next.config.ts 2>/dev/null || true` — and remove `opennextjs-cloudflare`/`wrangler` from any root `package.json` that came across. (With `-s ours` they won't be in the tree; this is a belt-and-suspenders check.)
- Update the root `README.md` to describe the monorepo (engine + app), superseding the create-next-app boilerplate.
- Confirm `.gitignore` still excludes `db/gap_map.sqlite-wal/-shm`, `.vercel/`, `node_modules/`.

- [ ] **Step 5: Push the branch and open a PR against the original repo**

```bash
git push impact migrate-to-impact-repo
gh pr create --repo dsendor/ai-impact-gap-map --base main --head migrate-to-impact-repo \
  --title "Migrate AI Impact + Science Gap Map platform onto this repo" \
  --body "Replaces the Notion-era frontend with the full SQLite-backed platform (engine + app), incorporating the original site's causal-chain visual and design system. Sets Vercel Root Directory to app/. See docs/david-review-fix-plan.md Task 10."
```
(If Decision 1b/force-replace was chosen instead, `git push --force impact migrate-to-impact-repo:main` — only with David's explicit go-ahead.)

### 10d — Point Vercel at `app/` and deploy

- [ ] **Step 6: Set the Vercel project's Root Directory to `app/`.**

In the Vercel dashboard for the `ai-impact-gap-map` project (or via `vercel link` to it, then project settings): **Settings → Build & Deployment → Root Directory = `app`**. This is required because the Next.js app is not at repo root. Without it the build will fail (no `package.json` at root, or the wrong one).

- [ ] **Step 7: Deploy to PREVIEW only (David: preview-first — do NOT touch production).**

**Do not merge the PR to `main`** if `main` auto-deploys to production. Instead deploy the branch as a preview:
- **Git integration**: the open PR / pushed branch auto-creates a **preview** deployment — use that URL. Leave the PR unmerged until David promotes.
- **CLI**: from `app/`, after `vercel link` to the `ai-impact-gap-map` project:

```bash
cd app
vercel deploy            # PREVIEW build only — prints a preview URL
# NO --prod. Production promotion (ai-impact-gap-map.vercel.app) is David's separate step later.
cd ..
```

- [ ] **Step 8: Verify the PREVIEW deployment**

Load the **preview URL** (not the production `.vercel.app`): confirm the **preserved original narrative landing + `/california` page** (Task 5D) coexist with the **new platform**; the ported causal-chain visual; the warm editorial design; the geography filter (Global/CA/SA); and that workbench + review render. Spot-check `/south-africa/toc/13` and `/ai-for-science`. Share the preview URL with David for the go/no-go on production.

- [ ] **Step 9: Record the migration decision**

```bash
sqlite3 db/gap_map.sqlite <<'SQL'
INSERT INTO decisions (decision_type, decision, rationale, runner_up, confidence, reversal_condition, review_status, aggregate_impact, made_by)
VALUES ('engineering',
  'Platform migrated onto dsendor/ai-impact-gap-map with history preserved (--allow-unrelated-histories merge), served by its Vercel project with Root Directory=app/. The original narrative landing + /california page are preserved (ported, not discarded) and coexist with the new platform. Cloudflare config dropped (Vercel-native). Deployed to PREVIEW only; production promotion is deferred to David (CLAUDE.md preview-only still holds).',
  'David directives: move onto the original GitHub + Vercel (Jun 12); preserve original narrative + CA, add the new version, preview-first (Jun 13).',
  'Force-replace main + production publish now — rejected: David wants history preserved and a preview to review first.',
  'high', 'David promotes to production, or wants a different repo layout.', 'approved', 'high', 'David');
SQL
node engine/export.mjs && cd app && npm run build && cd ..
git add -A && git commit -m "chore: record platform migration to ai-impact-gap-map repo (preview-first)"
git push impact migrate-to-impact-repo
```

- [ ] **Step 10: Update CLAUDE.md** to note the repo now lives at (or is mirrored to) `dsendor/ai-impact-gap-map`, that the preview target is the `ai-impact-gap-map` Vercel project, and that **production promotion remains David's manual step** — so future runs don't auto-publish.

---

## Coverage check (spec → task)

| David's feedback | Task |
|---|---|
| 1. Split Science map vs Impact map; publish on the impact page | 6 (+ 7); published via 10 |
| 2. "Causal DAG" — borrow the visual from the original AI Impact site | 5 (port) + 5B (design system) + 5C (scatter); 7 brings chains onto the impact map |
| 3. None tier band wider than 5–60% | 2 |
| 4. Say "harm" not "value" for harm chains | 4 (+ 5 chain viz uses the helpers) |
| 5. Stop-here value is cumulative; call out no-marginal-value | 3 (+ 4/5 UI) |
| Science: discovery framing, drop people-equiv EI, expand areas, cross-list into global, split out | 8 (+ 6, 7) |
| (From Q1) "human baseline" mislabel | 1 |
| (Follow-up) Keep the best visuals from the original site | 5, 5B, 5C — see [original-site-visual-harvest.md](original-site-visual-harvest.md) |
| (Follow-up) Move onto the original GitHub + Vercel deployment | 10 |
| (2026-06-13) Ingest full Notion export (real chains) | 0 — see [notion-export-review.md](notion-export-review.md) |
| (2026-06-13) CA + SA appear in Global behind a geography filter | 0 (facet + 11-ToC CA tag) + 6 Step 6 (filter UI) |

**Execution order:** **0** (ingest full export + California — RUN FIRST, changes the data) → 1–4 (data + labels, independent) → **5B** (design system, prerequisite) → **5, 5C** (visual port) → 6 → 7 → 8 → 9 (recompute + run log) → **10** (migration + deploy, after David confirms 10a). Tasks 1–4 and 5B can run in parallel after Task 0; 5 and 5C depend on 5B.

**Not in scope here (promoted to [methodology-followups-plan.md](methodology-followups-plan.md)):** ground-up impact (Q3/Q7), mitigation avertable fraction (Q4), harm early-warning indicators + conservatism (Q6), and sum-draws/correlation for net (Q8.6/Q8.3) are now planned there. Note the followups plan's §Re-research is largely superseded by Task 0's import — only the 3 chain-less ToCs need true re-research.
