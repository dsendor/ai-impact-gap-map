# Notion Export Review — full ToC data (2026-06-13)

*David dropped two Notion exports (`Theory of change summaries.zip`, `Theories of change.zip`). This reviews what they contain, whether it's the information we need, and how it changes the plans. The exports are converted (lossless) and committed to [`validation/notion-2026-06-13/`](../validation/notion-2026-06-13/) as `summaries.json` (60 ToCs) and `claims.json` (270 claim rows).*

## What's in them

| Export | Rows | What it is |
|---|---|---|
| **Theories of Change Summary** | **60 ToCs** | The summary layer — same shape as the original `validation/notion-export.json` (Domain, Type, Impact Scale, Investable Insight, Chain Narrative, Key Confounders, **David review**, etc.). |
| **AI Impact Theories of Change** | **270 claim rows across 57 of 60 ToCs** | The **per-claim layer that was missing** — one row per chain step, with Causal Claim, Evidence Level, Investment Level, Gap Type, **Value if we stop here**, Key Evidence, Source, Impact Estimate, Investment Notes, Step, ToC. |

**This is materially more than the JSON I used.** The original import (`engine/import-baseline.mjs` ← `validation/notion-export.json`) had **summaries only** — which is exactly why the 60 baseline ToCs render as a single synthesized weakest-link pseudo-step today (answers doc Q8.7). The full export gives real multi-step chains for **57 of the 60 ToCs**, including every California chain.

> **⚠ Linkage gotcha (corrected 2026-06-13):** Notion exported the `Theory of Change` relation as **blank on 88 of the 270 claim rows** — including all the `CA:`-specific chains. The real parent link for those rows is the **`ToC Summary`** column (with a trailing `(https://notion…)` URL to strip). Matching on `Theory of Change` alone finds only 48 ToCs and falsely reports the CA chains as missing; using `Theory of Change` **OR** `ToC Summary` finds **57/60**. The importer MUST use this fallback (Task 0 Step 2) or it silently drops ~10 ToCs (incl. CA Grid, CA Tutoring, CA Coding, CA Tech-Worker). 34 rows are `Step 0` standalone claims with no parent at all — investigate separately (likely tier-1 standalone claims).

## Field coverage (full claim export, 270 rows)

| Field | Filled | Note |
|---|---|---|
| Causal Claim, Evidence Level, Key Evidence, Impact Estimate, Step, Gap Type | **100%** | Complete — enough to build real chains. |
| Investment Level | 93% | |
| Investment Notes | 84% | |
| Source | **68%** | ~1/3 of claims have no source URL → citation validation will flag these. |
| Value if we stop here | **49%** | About half blank → the cumulative-value fix ([david-review-fix-plan.md](david-review-fix-plan.md) Task 3) backfills/forward-fills. |

## Does it have the necessary information? — verdict by use

1. **Replace the imported-baseline pseudo-step (Q8.7, §Re-research): YES, for 57 ToCs.** The chains, evidence levels, gaps, key evidence, and most sources are present (via the `ToC Summary` fallback link). This turns "re-research from scratch" into **import + validate + skeptically review** — far cheaper. Only **3** chain-less ToCs (below) stay summary-only or get true re-research.
2. **Ground-up impact model (Task B): PARTIAL.** Each claim carries Impact Estimate *text* and (mostly) a Source, but **not** the structured factors the model needs (addressable population, baseline burden rate, attributable fraction, severity). Those still have to be extracted/modeled per `methodology/impact-estimation.md` — but now from richer per-step sourced text, not just the ToC summary.
3. **California geography split: NOT in the data — it's a curation.** Neither export has a region/geography column. In the original frontend, California was a **curated lens**: a hardcoded list of ~11 CA-relevant ToC IDs (Climate/Energy wildfire + Labor/Employment + the 5 `CA:`-prefixed ToCs) plus bespoke editorial content in `public/california.json` (hero stats, gap-type → policy-action framing, dual-chain examples). So we have enough to *define* the CA lens, but it's a curation decision, not a field.
4. **Citations: 68% sourced.** Run `engine/validate-citations.mjs` after import; the 32% unsourced claims surface as flagged in the review UI — honest and expected.

## The 3 ToCs with no claim chain (corrected — all California chains ARE present)

With the `ToC Summary` fallback link, only **3 of 60** lack a chain — and one of those effectively shares a global chain:

- `AI Energy Consumption → Grid Strain → Higher Costs / Environmental Impact` (global)
- `Net Impact Accounting → AI Infrastructure Transparency → Informed Climate Policy` (mitigation)
- `CA: AI Entertainment Tools → Creative Industry Evolution` — its chain is the un-prefixed `AI Entertainment Tools → Creative Industry Evolution` (5 steps), so reuse that.

**All other California chains are present** (5 steps each): `CA: AI Grid Optimization`, `CA: AI Tutoring → Closing CA Achievement Gaps`, `CA: AI Coding Tools`, `CA: AI Automation → Tech Worker Displacement`, plus `AI Earthquake Early Warning` and `AI Traffic/Transit Optimization`. So the **ground-up impact model can run on essentially the whole corpus**, not a pilot.

## Data-hygiene notes for the importer

- **Match by ToC name** — the full export's `Theory of Change` matches the summary `Theory of Change` and the DB `theories_of_change.theory_of_change` (all came from the same Notion DB). Normalize first: trim whitespace, and reconcile the one known mismatch — the chain export has `AI Entertainment Tools → Creative Industry Evolution` while the summary has it `CA:`-prefixed. One claims row has a blank ToC name → skip.
- **Provenance unchanged:** imported claims are AI-generated + David-reviewed (in Notion) → `model_used = 'imported-baseline'` (per fix-plan Task 1), with a provenance note. **Importing chains does NOT make a ToC investment-ready** — the skeptical-review DB gate still requires a passing `claims_qc` row, which these imports don't have. They land as `research-complete`.
- **Enum reconciliation:** map the export's values onto the DB CHECK enums (Evidence Level, Gap Type, Investment Level, Value-if-stop, Impact Scale). The original `import-baseline.mjs` already has the canonical sets — reuse them and log any value that doesn't match.

## What changes in the plans (summary — details in the plan files)

- **New [fix-plan Task 0](david-review-fix-plan.md)** — *Ingest the full Notion export (real chains) + add a geography facet.* Run **first**; it changes the data the other tasks operate on.
- **fix-plan Task 6** (product split) → the **AI Impact Gap Map is one map filterable by geography** (Global / California / South Africa / All). Per David (2026-06-13): CA and SA appear inside Global behind a filter — California is a *tag* (the curated 11-ToC list), not a separate instance; SA keeps its own scoped route too.
- **fix-plan Task 1** (relabel baseline) → still relabels provenance, but the baseline now carries real chains for 57 ToCs, not just summaries.
- **[followups §Re-research + Task B](methodology-followups-plan.md)** → "import-first": re-research is now only needed for the **3** chain-less ToCs; **Task B's ground-up DALY model runs on the whole corpus** (David: "do it for everything"), using imported chains.
