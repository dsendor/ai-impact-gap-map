# Methodology Follow-ups Plan (Q8 + candidates) — 2026-06-13

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Implement the modeling upgrades David promoted from "candidate follow-ups" in [david-review-answers.md](david-review-answers.md): conservative harm treatment (Task A), a ground-up **DALY** impact model across the **whole corpus** (Task B — David: "do it for everything, we have all the data" + "use DALY"), per-ToC avertable fraction for mitigations (Task C), and a correct map-level net (sum draws, not quantiles) with a step/ToC-correlation sensitivity band (Task D). Plus an analysis of the 3 remaining chain-less ToCs (§Re-research).

**Architecture:** Same boring substrate — SQLite system of record, plain-Node `engine/` scripts (`node:sqlite`, no deps), pure TS aggregation mirrored between `engine/aggregate.mjs` and `app/src/lib/aggregation.ts`. Every normative quantity is a sourced range (low/central/high) living in the DB, labeled "AI-set, pending review"; every autonomous call is a `decisions` row. No single naked numbers.

**Dependency on the other plan:** [david-review-fix-plan.md](david-review-fix-plan.md) owns migration `003-discovery-significance.sql`. This plan uses migrations **004–006**. Tasks here are largely independent of that plan, but Task B's ground-up impact and Task D's net both feed the same `expected-impact-index` aggregate — if both plans run, do the David-review plan's Task 8 (science → discovery significance) first so science ToCs are already exempt from the people-equivalent lens.

**Verification convention (unchanged):** no JS test harness. Each task's "test" = the named SQL/grep check returns the expected value, `node engine/aggregate.mjs && node engine/export.mjs` succeed, and `cd app && npm run build` passes.

**Model routing — one-session execution:** this plan runs in the same session as the fix plan; dispatch each task to the pinned subagent per the **routing table in [david-review-fix-plan.md](david-review-fix-plan.md)** (engineering → `gapmap-builder`/Sonnet; the analytic data passes → `gapmap-analyst`/Opus). In short: Tasks **A, C, and B's per-ToC DALY extraction → Opus**; **B's migration/engine code and Task D → Sonnet**.

**Task B scope (David, 2026-06-13): the whole corpus, not a pilot.** With Task 0 importing chains for 57/60 impact ToCs (+ 7 SA + 8 science), the ground-up DALY model is populated for **all ~70 chained ToCs**, batched by domain. The 3 chain-less ToCs keep the categorical fallback.

---

## Task A: Conservative harm treatment — early-warning indicators + precautionary options (Q6)

David: *"add an `early_warning_indicators` output section to all harms"* and *"how else can we be conservative with respect to harms while acknowledging the uncertainty?"* This task adds the indicators field and implements the strongest of the additional conservative measures (analysed below), all as reversible parameters.

### How else to be conservative with harms (the design menu)

The current engine treats Benefit and Harm chains symmetrically: a thin-evidence harm gets the same low None-band probability as a thin-evidence benefit, so **uncertain harms are quietly under-counted** — the opposite of precaution. Six measures, in priority order; this task ships 1–3, parameterises 4, and documents 5–6:

1. **Early-warning indicators (directed).** For every Harm ToC, the skeptical review records *what to watch* — named leading indicators, a threshold, and a data source — so a thin-evidence harm becomes monitorable rather than dismissed. Surfaced on the ToC page and tracked by the living map.
2. **Gross-harm accounting alongside net.** Report **total harm exposure** (sum of harm ToCs' impact) next to the net figure, so benefits can't silently cancel harms in one number. (Pairs with Task D's net.)
3. **Tail view for harms (P90, not P50).** A harm's headline is its **P90** (bad-case) impact, not the median — low-probability/high-severity harms shouldn't read as "small."
4. **Precautionary probability floor for harms (parameter).** A harm-only probability band that does *not* collapse toward zero on thin evidence (e.g. a `None`-tier floor higher for harms than benefits), plus **no downward transferability discount on harm probabilities** (discounting a harm makes it smaller — anti-conservative). Shipped as a labeled, default-off preset so David can switch the whole map to a precautionary stance.
5. **Mandatory reversal condition + named mitigation** for any harm before it can be marked anything other than open-risk (documented in methodology; enforced like the skeptical-review gate later).
6. **Confidence-widening, not narrowing, for harms** — when evidence is thin, widen the harm band upward rather than tightening it.

**Files:**
- DB: `db/migrations/004-harm-conservatism.sql`, `db/schema.sql`
- Modify: `methodology/skeptical-review.md`, `agents/skeptic.md`
- Modify: `engine/export.mjs`, `engine/aggregate.mjs`
- Modify: `app/src/lib/types.ts`, `app/src/lib/aggregation.ts`, `app/src/app/[map]/toc/[id]/page.tsx`, `app/src/lib/compute.ts`, `app/src/app/[map]/page.tsx`
- Data: populate `early_warning_indicators` for all Harm ToCs; add harm-precaution parameters

- [ ] **Step 1: Migration 004 — indicators column + precaution parameters**

```sql
-- 004: Conservative harm treatment (Q6, David 2026-06-13).
ALTER TABLE claims_qc ADD COLUMN early_warning_indicators TEXT;  -- JSON array: [{indicator, threshold, data_source, current_status}]

-- Harm-only precautionary probability band (measure 4), default OFF via preset.
INSERT INTO parameters (category, key, value, label, description) VALUES
 ('harm-precaution', 'None',        '{"low":0.20,"central":0.45,"high":0.80}', 'AI-set, pending review', 'Precautionary None band for HARM chains: thin evidence does not exonerate a harm.'),
 ('harm-precaution', 'Speculative', '{"low":0.35,"central":0.55,"high":0.85}', 'AI-set, pending review', 'Precautionary Speculative band for HARM chains.'),
 ('harm-precaution', 'discount_floor', '{"value":1.0}', 'AI-set, pending review', 'Transferability multiplier floor for HARM probabilities (1.0 = harms are never discounted downward).');
```

Apply and append the `ALTER TABLE` to `db/schema.sql`:
```bash
sqlite3 db/gap_map.sqlite < db/migrations/004-harm-conservatism.sql
sqlite3 db/gap_map.sqlite "SELECT count(*) FROM pragma_table_info('claims_qc') WHERE name='early_warning_indicators';"  # → 1
```

- [ ] **Step 2: Require indicators for harms in the methodology + skeptic brief**

In `methodology/skeptical-review.md`, add an **"Early-warning indicators (Harm ToCs — required)"** output section: for each Harm chain, list 2–4 leading indicators, each with `{indicator, threshold, data_source, current_status}`, derived from the load-bearing unevidenced steps the review already identifies in `whats_broken`. In `agents/skeptic.md`, add the matching instruction: a Harm review is incomplete without this section; bias judgement toward "could materialise" when evidence is thin (measure 6).

- [ ] **Step 3: Populate `early_warning_indicators` for every Harm ToC**

Harm ToCs: `sqlite3 db/gap_map.sqlite "SELECT id, theory_of_change FROM theories_of_change WHERE type='Harm';"` (SA #16 labor displacement + the imported-baseline harms). For each, dispatch the skeptic sub-agent (or derive from the existing `whats_broken`) to author the JSON array, then `UPDATE claims_qc SET early_warning_indicators = '<json>' WHERE toc_id=<id>;` on the latest review row. Worked example for SA #16 (from its existing review — BPO net-hiring contradiction):

```json
[
 {"indicator":"BPO/GBS sector net employment (BPESA quarterly)","threshold":"net jobs turn negative YoY","data_source":"BPESA / dtic","current_status":"+20,500 in 2024 (contradicts the harm)"},
 {"indicator":"Big-Four bank headcount","threshold":">7,000 net cut over any 5yr","data_source":"BusinessTech / annual reports","current_status":"~7,000 over 2019–24 (baseline)"},
 {"indicator":"Mining mechanisation depth","threshold":"automation reaches labour-intensive deep-level ops","data_source":"Minerals Council SA","current_status":"limited (baseline)"}
]
```

- [ ] **Step 4: Export + type the field**

`engine/export.mjs` (in the `skepticalReview` block, ~line 142): add `earlyWarningIndicators: review.early_warning_indicators ? JSON.parse(review.early_warning_indicators) : null,`. In `app/src/lib/types.ts`, add to `SkepticalReview`: `earlyWarningIndicators: { indicator: string; threshold: string; dataSource: string; currentStatus: string }[] | null;` (map snake→camel in export, or keep keys as-authored and type accordingly).

- [ ] **Step 5: Surface on the ToC page**

In `app/src/app/[map]/toc/[id]/page.tsx`, inside the skeptical-review section, render an "Early-warning indicators" table when `review.earlyWarningIndicators` is present (always for harms). Columns: indicator · threshold · data source · current status.

- [ ] **Step 6: Gross-harm + tail (measures 2–3) in the summaries**

In `app/src/lib/compute.ts` `mapSummary`, add `grossHarm` = sum over `type==='Harm'` of `result.eiHigh` (P90 magnitude — measure 3 applied to the harm rollup), and expose it. In `app/src/app/[map]/page.tsx` add a stat card **"Total harm exposure (P90)"** next to net. (Net itself is corrected in Task D.)

- [ ] **Step 7: Precautionary preset (measure 4) — engine + app**

Add a `harm-precaution` preset to both aggregation modules: when active, Harm chains sample step probability from the `harm-precaution` bands instead of `evidence-probability`, and clamp the transferability multiplier to ≥ `discount_floor` (1.0). In `app/src/lib/aggregation.ts` add it to `PRESETS` and branch in `aggregateChain` on `theory.type==='Harm' && params.harmPrecaution`. Mirror in `engine/aggregate.mjs`. Default OFF (the global-default preset leaves it off); expose a toggle in the Weights Workbench. Log a decision row.

- [ ] **Step 8: Recompute, build, commit**

```bash
node engine/aggregate.mjs && node engine/export.mjs && cd app && npm run build && cd ..
sqlite3 db/gap_map.sqlite "SELECT count(*) FROM claims_qc WHERE early_warning_indicators IS NOT NULL;"  # = number of Harm ToCs reviewed
git add -A && git commit -m "feat: conservative harm treatment — early-warning indicators, gross-harm/P90, precautionary preset (Q6)"
```

---

## Task B: Ground-up impact model — compute real impact for EVERY ToC, in DALYs (Q7/Q3)

David (2026-06-13): *"can you now do it for everything? we have all the data."* + *"use DALY."* Today, expected impact = `chain_probability × a categorical bucket` (Large → triangular(10M,30M,100M)); the ToC's own analysis never enters the math (SA #13's ~54k TB deaths are ignored). This task adds a **bottom-up impact model in DALYs** and populates it for **all ToCs with chains** (57 imported global + 7 SA + 8 science = ~70 after Task 0), not a pilot. The categorical bucket remains the fallback only for the 3 chain-less ToCs.

**Scope note:** "we have all the data" is true for the **chains** (Task 0 imports them) and the per-ToC/per-step **Impact Estimate text + sources** (present for 100% of claims). The DALY **factors** below still have to be *extracted/modelled per ToC* from that text — so this is a comprehensive analytic pass (≈70 ToCs), not an automatic computation. Do it in batches by domain, commit per batch.

**The model (named, sourced ranges) — DALY-denominated:**

```
impact_DALYs_per_year = addressable_population
                      × baseline_burden_rate        (events per person per year, e.g. TB deaths / pop)
                      × ai_attributable_fraction     (share of the burden AI plausibly moves)
                      × adoption_fraction            (realistic deployment reach)
                      × dalys_per_event              (DALYs averted/incurred per event — GBD-style;
                                                      e.g. a TB death ≈ years of life lost by age;
                                                      a year of unemployment, a privacy harm, etc.)
```

Per David: the severity factor is **DALYs per event** (GBD/IHME-style disability-adjusted life-years), not plain people-affected. The headline unit becomes **DALYs averted (benefit) or incurred (harm) per year**. Each factor is a low/central/high range with a source. The expected-impact draw becomes `sign × chain_success × Π(factor draws)`. Keep a `people_equivalent` view too (DALYs ÷ a per-capita-DALY constant) for the existing "people-equiv" cards, as a parameter — so both lenses are available and the Workbench can toggle the displayed unit.

**Files:**
- DB: `db/migrations/005-impact-models.sql`, `db/schema.sql`
- Create: `methodology/impact-estimation.md`
- Modify: `engine/aggregate.mjs`, `app/src/lib/aggregation.ts`, `engine/export.mjs`, `app/src/lib/types.ts`
- Modify: `app/src/app/[map]/toc/[id]/page.tsx` (show the model + provenance + DALY/people toggle)
- Data: populate impact models for **all ~70 chained ToCs** (batched by domain)

- [ ] **Step 1: Migration 005 — `impact_models` table (long format, ranges + sources)**

```sql
-- 005: Ground-up impact model (Q7/Q3, David 2026-06-13). One row per (toc, factor).
CREATE TABLE impact_models (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  toc_id      INTEGER NOT NULL REFERENCES theories_of_change(id) ON DELETE CASCADE,
  factor      TEXT NOT NULL CHECK (factor IN (
                'addressable_population','baseline_burden_rate','ai_attributable_fraction',
                'adoption_fraction','dalys_per_event','avertable_fraction')),  -- DALY severity; avertable_fraction used by Task C
  value_low   REAL, value_central REAL, value_high REAL,
  unit        TEXT,
  source      TEXT,                 -- citation / data_sources reference
  rationale   TEXT,
  model_used  TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (toc_id, factor)
);
CREATE INDEX idx_impact_models_toc ON impact_models(toc_id);
```
Apply + append to `db/schema.sql`; verify the table exists.

- [ ] **Step 2: Write `methodology/impact-estimation.md`**

Document the formula above, each factor's definition and unit, the **DALY** convention (`dalys_per_event` — GBD/IHME disability-adjusted life-years; cite the DALY source class), the optional DALY→people-equivalent conversion constant (a parameter, for the existing people-equiv cards), the low/central/high sourcing requirement, and the rule: **the categorical `impact_scale` bucket is the fallback only when no `impact_models` rows exist** for a ToC. State that the bottom-up estimate must reconcile with the ToC's `impact_estimate` text and cite the same sources. Cross-link [[transferability]] and the scoring rubric.

- [ ] **Step 3: Aggregation — use the model when present (engine + app, mirrored)**

In `app/src/lib/aggregation.ts` `aggregateChain`: if the theory has impact-model factors, compute the impact draw as the product of `sampleTriangular` over each factor range (population × burden × attributable × adoption × severity) instead of `sampleTriangular(impactWeight[impactScale])`. Thread the factors in via a new `theory.impactModel` field (export it in Step 5). Keep the categorical path as the `else`. Mirror exactly in `engine/aggregate.mjs`. Record per-ToC which path was used (add `impactMethod: 'ground-up' | 'categorical'` to `ChainResult`).

- [ ] **Step 4: Populate ALL chained ToCs in DALYs** (batched by domain; ~70 ToCs)

For each ToC with a chain (all but the 3 chain-less), extract factors from its `impact_estimate` + per-step sources into `impact_models`, denominated in DALYs. Worked example, SA #13 (TB/HIV diagnostics):

```sql
INSERT INTO impact_models (toc_id, factor, value_low, value_central, value_high, unit, source, rationale, model_used) VALUES
 (13,'addressable_population', 200000, 250000, 300000, 'incident TB cases/yr', 'WHO Global TB Report 2025', '~249k developed TB in 2024', 'claude-fable-5'),
 (13,'baseline_burden_rate', 0.069, 0.085, 0.10, 'deaths per case', 'WHO/NICD', 'TB case-fatality ~6.9–10%', 'claude-fable-5'),
 (13,'ai_attributable_fraction', 0.02, 0.06, 0.12, 'share of deaths avertable by AI-CAD earlier detection', 'lit synthesis', 'modest absolute CFR reduction', 'claude-fable-5'),
 (13,'adoption_fraction', 0.10, 0.30, 0.55, 'public-clinic deployment reach', 'NDoH', 'partial rollout', 'claude-fable-5'),
 (13,'dalys_per_event', 25, 30, 35, 'DALYs per averted TB death', 'GBD 2021 (TB, SA age structure)', 'YLL-dominated; TB deaths skew working-age', 'claude-fable-5');
```
Central ≈ 250k × 0.085 × 0.06 × 0.30 × 30 ≈ **~11,500 DALYs/yr averted** (× chain success) — anchored to the actual epidemiology, not the 30M bucket. Process the corpus in **domain batches** (Healthcare, Education, Climate, Labor, …), one decision row per batch noting the DALY sourcing, commit per batch. For Harm ToCs, `dalys_per_event` is DALYs *incurred*; for the 3 chain-less ToCs, leave the categorical fallback (flagged).

- [ ] **Step 5: Export + type the model**

`engine/export.mjs`: attach `impactModel` to each theory (group `impact_models` rows by toc_id into `{factor: {low,central,high,unit,source}}`). `app/src/lib/types.ts`: add `impactModel: Record<string, {low:number; central:number; high:number; unit:string|null; source:string|null}> | null;` to `Theory`, and `impactMethod` to `ChainResult`.

- [ ] **Step 6: ToC page — show the ground-up build-up + DALY/people toggle**

In `app/src/app/[map]/toc/[id]/page.tsx`, when `theory.impactModel` exists, render a "How this number is built" table (factor · range · unit · source) under the Expected-impact card, badge it `ground-up` vs `categorical`, and show the headline in **DALYs/yr** with a toggle to people-equivalent (via the DALY→people parameter). This makes Q7 auditable on the page.

- [ ] **Step 7: Comprehensive coverage check**

Confirm every chained ToC has a model: `sqlite3 db/gap_map.sqlite "SELECT t.map_instance, COUNT(DISTINCT t.id) FILTER (WHERE im.toc_id IS NOT NULL) AS modelled, COUNT(DISTINCT t.id) AS total FROM theories_of_change t LEFT JOIN impact_models im ON im.toc_id=t.id WHERE t.status NOT IN ('EXCLUDED-RISK','BLOCKED') GROUP BY t.map_instance;"` — modelled should equal total minus the 3 chain-less (and minus science ToCs if they use discovery significance instead; see david-review-fix-plan Task 8).

- [ ] **Step 8: Recompute, verify, build, commit**

```bash
node engine/aggregate.mjs && node engine/export.mjs
cd app && npm run build && cd ..
git add -A && git commit -m "feat: ground-up DALY impact model across the full corpus (Q7/Q3)"
```

---

## Task C: Per-ToC avertable fraction for mitigations (replaces the flat 0.5)

David: *"do per-ToC avertable fraction for mitigations."* The global `type.Mitigation = 0.5` conflates avertable-fraction, adoption, and timing into one constant (answers doc Q4). Replace it with a per-ToC `avertable_fraction` (the share of the addressed harm a successful mitigation actually averts), stored in the `impact_models` table from Task B; keep 0.5 as the fallback only when unset.

**Files:** `engine/aggregate.mjs`, `app/src/lib/aggregation.ts`, `methodology/scoring-rubric.md`, data.

- [ ] **Step 1: Aggregation — use per-ToC avertable fraction (engine + app)**

In both modules, for `theory.type === 'Mitigation'`: set `sign = +1` and multiply the impact draw by the ToC's `avertable_fraction` factor (from `impact_models`) when present; else fall back to the existing `typeSign.Mitigation` (0.5). Keep the parameter as the documented fallback.

- [ ] **Step 2: Document in `methodology/scoring-rubric.md`**

Add: a Mitigation ToC's impact is sized by the harm it addresses; `avertable_fraction` (low/central/high, sourced) is the share that harm a successful mitigation removes. The old global 0.5 is a fallback prior, not a claim about any specific mitigation.

- [ ] **Step 3: Populate for researched mitigations**

Set `avertable_fraction` for any claim-level mitigation (e.g. the AI-for-Science "Provenance Standards → Detectable Fraud → Preserved Trust" mitigation, and any SA mitigations). Leave the imported-baseline mitigations on the 0.5 fallback until re-research. Example:
```sql
INSERT INTO impact_models (toc_id, factor, value_low, value_central, value_high, unit, source, rationale, model_used)
VALUES (<mitigation_toc_id>,'avertable_fraction', 0.15, 0.35, 0.6, 'share of harm averted', '<source>', '<why>', 'claude-fable-5');
```
Log a decision row.

- [ ] **Step 4: Recompute, build, commit**

```bash
node engine/aggregate.mjs && node engine/export.mjs && cd app && npm run build && cd ..
git add -A && git commit -m "feat: per-ToC avertable fraction for mitigations, retiring the flat 0.5 (Q4)"
```

---

## Task D: Map-level net — sum draws, not quantiles + correlation sensitivity (Q8.6 / Q8.3)

David: *"do sum draws, not quantiles for map-level net impact, and a step-correlation sensitivity check."* Today net = sum of each ToC's P10/P50/P90 (`engine/aggregate.mjs:116-129`, `app/src/lib/compute.ts:41-48`) — but quantiles aren't additive, so the map band is wrong (too wide). Fix: sum the **draw arrays** elementwise, then take quantiles. Add a correlation band by reporting the independent sum (correct central) against a comonotonic (perfectly-correlated) upper bound, so the cost of the independence assumption is visible.

**Files:** `engine/aggregate.mjs`, `app/src/lib/aggregation.ts`, `app/src/lib/compute.ts`, `app/src/app/[map]/page.tsx`, `app/src/app/page.tsx`.

- [ ] **Step 1: Engine — accumulate net draw arrays (`engine/aggregate.mjs`)**

Replace the `netByMap` quantile-sum with two length-`draws` accumulators per map: `netIndep[map][i] += ei[i]` (unsorted ei → independent sum) and, after sorting each ToC's `ei`, `netComon[map][i] += eiSorted[i]` (comonotonic upper bound). After the ToC loop, write the `net-expected-impact` aggregate from `quantile(netIndep,·)` (P10/P50/P90) and add a second aggregate `net-expected-impact-comonotonic` from `quantile(netComon,·)`. Use **common random numbers** across ToCs so the sums are coherent (seed each ToC `mulberry32(BASE ^ tocId)` as today; independence holds because seeds differ — that's the correct independent sum).

- [ ] **Step 2: App — expose net from summed draws (`app/src/lib/aggregation.ts` + `compute.ts`)**

Have `aggregateChain` optionally return the raw `eiSamples` array (add `eiSamples?: number[]` to `ChainResult`, populated when an opt flag is set, to avoid bloating every call). In `compute.ts` add `mapNet(map, params)`: run `aggregateChain` with the flag for each non-excluded ToC, sum `eiSamples` elementwise into `netIndep`, sum sorted copies into `netComon`, return `{ indep:{low,central,high}, comonotonic:{low,central,high} }`. Replace `mapSummary`'s `net` (the sum-of-quantiles reduce) with `mapNet(...).indep`.

- [ ] **Step 3: Show the corrected band + correlation note**

In `app/src/app/[map]/page.tsx` and `app/src/app/page.tsx`, the "Net expected impact" card uses `mapNet().indep` and adds a sub-line: *"P10–P90 under independence; comonotonic upper bound {formatPeople(comonotonic.high)}"* — so the independence assumption (Q8.3) is explicit on the page.

- [ ] **Step 4: Verify the fix changes the band (not just the central)**

```bash
node engine/aggregate.mjs && node engine/export.mjs
sqlite3 db/gap_map.sqlite "SELECT metric, printf('%.0f',value_low), printf('%.0f',value_central), printf('%.0f',value_high) FROM aggregates WHERE metric LIKE 'net-expected-impact%';"
```
Expected: the independent `net-expected-impact` central is ~unchanged vs before (sums of medians ≈ median of sums for the centre), but the **band narrows** (independent P10–P90 is tighter than the old sum-of-P10/P90); the comonotonic row's band is wider (≈ the old sum-of-quantiles). Confirm both rows present.

- [ ] **Step 5: Build, commit**

```bash
cd app && npm run build && cd ..
git add -A && git commit -m "fix: map-level net sums draws not quantiles + comonotonic correlation band (Q8.6/Q8.3)"
```

---

## Re-research: what it would take to re-research the imported-baseline pseudo-step

> **UPDATE 2026-06-13 — answered by data, not research.** David's full Notion export ([notion-export-review.md](notion-export-review.md)) contains real claim chains for **57 of the 60** baseline ToCs (using the `ToC Summary` fallback link — all California chains included). The David-review plan's **Task 0** *imports* those chains, so the pseudo-step problem (Q8.7) is almost entirely resolved by **ingestion, not re-research**. True from-scratch re-research is needed for only **3 chain-less ToCs** (AI Energy Consumption, Net Impact Accounting, CA Entertainment→reuse global). For the 57 imported, the remaining work is lighter: **validate citations + run the skeptical-review gate + add a ground-up impact model** (chains, evidence, ~68% of sources already exist).

**What exists after Task 0.** 57 ToCs have imported chains but **no skeptical review** — so they stay `research-complete`, not investment-ready. 3 ToCs remain summary-only (pseudo-step).

**What "re-research one (chain-less ToC)" means** — the full standard pipeline, identical to an original ToC (`agents/researcher.md` → `methodology/skeptical-review.md`):

1. **Decompose** the ToC into 3–6 causal-claim steps.
2. **Research each step**: WebSearch/WebFetch (+ Brave backstop) for evidence; set `evidence_level`, `value_if_we_stop_here` (cumulative — see the David-review plan Task 3), `investment_level`, `who_benefits`, `key_bottleneck`, `ai_changes_this`, and `transferability_discount` where geography-scoped.
3. **Cite + validate**: insert `data_sources` with doi/arxiv_id, run `node engine/validate-citations.mjs`.
4. **Build the DAG** (`methodology/causal-dag-template.md`).
5. **Independent skeptical review** in a separate sub-agent (the load-bearing gate) → a `claims_qc` row; harms also get early-warning indicators (Task A).
6. **Ground-up impact model** (Task B) from the now-researched anchors.
7. **Aggregate + export + commit** (one commit per ToC, resilience rule).

**Cost & bottlenecks.** For a chain-less ToC: roughly one researcher sub-agent pass + one skeptic pass + citation validation — the same unit cost as an original. Bottlenecks are research wall-time, safety-classifier refusals (log + flag + continue; a refusal during screening IS the result), and the skeptical-review gate (can't be parallel-collapsed without losing context isolation). For the **57 imported** ToCs there's no research pass — just validate + skeptically review.

**Recommended scope:** (a) the **3 chain-less ToCs** are the only true re-research queue (tiny); (b) the **57 imported** ToCs need a skeptical-review pass to become trustworthy/promotable — a domain-batched lighter pass producing the divergence diff vs David's summary ratings (the deferred decision-#17 deliverable).

- [ ] **(Optional) Step — skeptical-review pass over the imported corpus + the 3 chain-less**

For the 3 chain-less ToCs: full pipeline (research → claims → citations → skeptical review → DALY model). For the 57 imported: `engine/validate-citations.mjs`, then an independent skeptical review (`methodology/skeptical-review.md`) → a `claims_qc` row (with early-warning indicators for any harm, Task A), keeping the Task-B DALY model. Emit a **divergence diff** per ToC: where the AI chain's weakest-evidence / impact / gap-type differs from David's imported summary rating. Batch by domain, commit per batch. Log a decision row with the go/no-go criterion for promoting reviewed ToCs toward `investment-ready`.

---

## Coverage check (ask → task)

| David's ask (from review-answers Q8 + follow-ups) | Task |
|---|---|
| Add `early_warning_indicators` to all harms | A (steps 1–5) |
| How else to be conservative with harms (acknowledging uncertainty) | A (gross-harm/P90 + precautionary preset + measures 5–6 documented) |
| Build ground-up impact process; **do it for everything, in DALYs** | B (whole corpus, ~70 ToCs) |
| What would re-researching the imported baseline take? | §Re-research (+ optional Task B Step 9) |
| Per-ToC avertable fraction for mitigations | C |
| Sum draws not quantiles (Q8.6) + step-correlation sensitivity (Q8.3) | D |

**Suggested order:** D (pure refactor, immediate correctness) → C (small, shares Task B's table) → B (methodology + table + whole-corpus DALY population) → A (harms; uses Task D's net for gross-harm). Tasks are otherwise independent; D and A can run in parallel with B/C. Run the David-review plan's Task 8 (science → discovery significance) before Task B if both are in flight, so science ToCs are exempt from the people/DALY lens.

**Still deferred (not in this plan):** the domain-batched skeptical-review pass over the 57 imported ToCs (toward promoting them past `research-complete`); enforcing harm measures A-5/A-6 as DB triggers (documented first, enforced later).
