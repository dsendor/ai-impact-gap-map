# Answers to David's Review Questions (2026-06-12)

Numbered to match the questions in [David review.md](David%20review.md) (your #2 was left blank there). Every answer is grounded in the current code and database; file references are clickable. Where a question exposes a real design weakness, that's said plainly and listed as a candidate follow-up — the directive feedback items are handled separately in [david-review-fix-plan.md](david-review-fix-plan.md).

---

## Q1 — Did it copy the AI for Good Global map from Notion, or run it itself?

**It copied it.** Your read is exactly right. [import-baseline.mjs](../engine/import-baseline.mjs) read the saved Notion query (`validation/notion-export.json`) and inserted 60 ToC **summary rows** into the `ai-for-good-global` map instance — no re-research, no per-claim layer (those rows have zero claims), no skeptical review. The deferral is logged as decision #17: per-claim re-research and the divergence diff were explicitly capacity-limited.

And your correction is accepted: the rows were labeled `model_used = 'human-baseline'` and the UI banner says "imported from David's existing human-reviewed map," which overstates the human provenance — those ToCs were AI-generated in the original Notion run and then human-reviewed. **Task 1 of the fix plan relabels them everywhere** to "imported baseline (AI-generated, human-reviewed in Notion)."

One mechanical detail worth knowing: because these rows have no claims, the aggregation engine synthesizes a single pseudo-step from each chain's weakest evidence level so the map renders something ([aggregation.ts:177-209](../app/src/lib/aggregation.ts)). A one-step chain at the weakest tier is an *optimistic* stand-in for a real multi-step chain (one factor instead of five multiplied together), so the AI for Good Global net figure runs hot relative to the two researched maps. See Q8, item 7.

## Q3 — How is "net expected impact" computed? Defaults only, or the analysis itself? QALYs?

**Defaults only, and no QALYs.** The pipeline ([aggregation.ts](../app/src/lib/aggregation.ts), mirrored in [aggregate.mjs](../engine/aggregate.mjs)) is:

1. **Per ToC**, run a 10,000-draw Monte Carlo. Each step's success probability is drawn from a triangular range set by its evidence tier (Strong 0.75–0.86–0.94, Moderate 0.55–0.70–0.83, Speculative 0.25–0.45–0.66, None 0.05–0.25–0.60 — the None band is being widened per your feedback). Transferability multiplies the affected step (direct ×1.0, adjacent ×0.8, distant ×0.55). Chain success = the product of all steps, times a confounder survival factor (0.55–0.72–0.88) if the ToC names uncontrolled chain-negating confounders.
2. **Expected impact per draw** = type sign × domain weight × chain success × an impact draw. The impact draw comes from a triangular range keyed **only by the categorical impact scale**: Transformational 100M–300M–1B, Large 10M–30M–100M, Moderate 1M–3M–10M, Small 0.1M–0.3M–1M "people-equivalents."
3. **Per ToC**, report the P10/P50/P90 of those draws. **Per map**, "net expected impact" is the **sum of every ToC's P10/P50/P90** ([aggregate.mjs:116-125](../engine/aggregate.mjs), [compute.ts:41-48](../app/src/lib/compute.ts)).

So: the rich quantitative analysis in each ToC's `impact_estimate` field (the SARB load-shedding numbers, the WHO TB mortality figures, the PIRLS reading data) is **context only — none of it enters the math**. The only thing the analysis contributes numerically is the *choice of categorical bucket* (Large vs Moderate). "People-equivalent" means "people meaningfully affected per year," not QALYs, not DALYs, not deaths averted — there is no severity weighting at all.

Two honest caveats: (a) summing per-ToC quantiles is not a true distributional sum — the real P10/P90 of a portfolio is narrower than the sum of individual P10/P90s; (b) ignoring the per-ToC quantitative anchors is the single biggest disconnect between the research and the numbers (your Q7 is the perfect example). **Candidate follow-up:** derive per-ToC impact ranges from each `impact_estimate` (as a parameter, with the categorical default as fallback), and sum draws rather than quantiles. Not in the fix plan because you asked about it rather than directed it.

## Q4 — Type sign weights: what does Mitigation = 0.5 mean?

In the net aggregation, each ToC's expected impact is multiplied by a sign/weight by type: **Benefit +1, Harm −1, Mitigation +0.5** (decision #8, [parameters rows 11-13](../db/gap_map.sqlite), defaults in [aggregation.ts:54](../app/src/lib/aggregation.ts)).

The intended meaning: a Mitigation ToC's `impact_scale` is sized by the **harm it addresses**, and 0.5 is a crude assumption that a successful mitigation averts about **half of that harm** rather than all of it (mitigations rarely eliminate the harm; they blunt it). So a mitigation of a Large harm contributes +0.5 × chain-success × Large-weight to the net.

Your skepticism is warranted — this conflates several distinct things into one constant: the avertable fraction of the harm, partial adoption, and timing. A more defensible structure would rate the avertable fraction **per ToC** during research (a claim-level judgment with evidence behind it) and keep the type sign at ±1. For now it is deliberately a live Workbench parameter (slider range −2 to +2), labeled AI-set pending your review, with confidence recorded as *medium*. If 0.5 doesn't survive your review, changing it is a one-row update — and that's by design. **Candidate follow-up:** replace the global 0.5 with a per-ToC "avertable fraction" field.

## Q5 — How does chain success probability work?

It's Design A from decision #6, chosen over a weakest-link-only model (which is still computed alongside as a transparency bound):

1. Each step gets a probability **range** from its evidence tier (the IPCC-anchored bands in Q3).
2. Each Monte Carlo draw samples every step's probability from its triangular range and **multiplies them** — a chain is a serial system; every link must hold.
3. If evidence is transferred across geographies, the affected step is multiplied by the transferability factor (Q9).
4. If the ToC names uncontrolled chain-negating confounders, one shared survival factor (0.55–0.72–0.88) multiplies the whole chain once.
5. 10,000 draws → report P10/P50/P90. The UI also shows the weakest-link bound ("which single step caps this chain").

Worked example, SA TOC 13 (TB/HIV diagnostics), central values: Strong 0.86 × Moderate 0.70 × **None 0.25** × Moderate 0.70 × (Speculative 0.45 × adjacent 0.8) ≈ 0.038, × confounder 0.72 ≈ **0.027**. The Monte Carlo median in the DB is **2.97%** (P10 1.5%, P90 5.3%) — the same number with sampling noise. Note the structural assumption: steps are treated as **independent**, which for correlated steps (same health system, same funder) tends to understate joint success — see Q8, item 3.

## Q6 — Skeptical review of harms: how do we use it to identify what the risk is?

What the skeptic actually did on SA labor displacement (TOC 16): the pre-mortem **inverts for harm chains** — instead of attacking "will this benefit materialize," it attacks "will this harm materialize," from a hostile-domain-expert prior. The verdict was *conditional*, and the strongest finding directly contradicts the chain's most-exposed-sector step: the BPO/GBS sector — named by the chain as prime displacement territory — **net-added ~20,500 jobs in 2024** (90% youth) under a government-incentivized hybrid AI+human model, with AI documented as upgrading entry roles to oversight/QA rather than deleting them.

How to use it: read the harm's skeptical review as a **map of which steps of the harm chain are load-bearing and unevidenced** — those are your risk indicators. For TOC 16 that means the risk is not "AI exists, therefore mass displacement"; it's contingent on specific observable inflections: BPO net hiring turning negative, bank headcount cuts accelerating past the ~7,000/5yr trend, mining mechanization reaching labor-intensive deep-level operations. The harm is real but *projected, not measured* (hence Large impact scale, Moderate achievable, evidence None at the weakest step).

What's missing — and worth adding when you're ready: the review records what would falsify the harm, but there's no structured field for **early-warning indicators** (what to monitor, threshold, data source), which is what would make harm rows operationally useful for a funder deciding when to fund mitigations. **Candidate follow-up:** add an `early_warning_indicators` output section to `methodology/skeptical-review.md` for Harm ToCs, surfaced on the ToC page and tracked in `timeseries` by the living map.

## Q7 — How did SA TOC 13 get to ~1M expected impact when the analysis shows ~80,000 deaths/year?

Because **the deaths number never enters the calculation.** The stored analysis ([TOC 13's impact_estimate](../db/gap_map.sqlite)) cites ~54,000 TB deaths in 2024 (~29,000 among people with HIV) plus ~250,000 incident cases — but per Q3, that text is context only. The actual arithmetic:

- `impact_scale = 'Large'` → impact draw from triangular(**10M, 30M, 100M**) people-equivalents (median draw ≈ 40M);
- chain success ≈ **3%** (the five-step product from Q5);
- expected impact = 3% × ~40M ≈ **1.0–1.3M people-equivalents/year**. The DB row: P10 0.50M, **P50 1.26M**, P90 2.77M.

So the "1 million" is *"a ~3% chance of meaningfully affecting the ~30M-scale population the Large bucket represents"* — it is **not** 1M deaths averted, and it's in a different unit from the 54–80K mortality figure (people affected, not deaths; no severity weighting). The number is internally consistent but anchored to the categorical bucket, not to this ToC's own epidemiology. If you anchored on the analysis instead — say, AI-attributable mortality reduction of a few percent of ~54K deaths, times chain success — you'd get **hundreds to low thousands of deaths averted/year**, a far more decision-useful number for this chain. That's the Q3 candidate follow-up (per-ToC quantitative anchors), and it's the main reason the current figures should be read as *ranking indices*, not absolute forecasts.

## Q8 — Most important design decisions to validate, prioritized

Ranked by how much each moves the headline numbers, times how shaky it is. The first two you've already started correcting.

1. **Impact-scale weights — and the choice to ignore per-ToC quantitative estimates** (decision #8). Every headline number is `probability × categorical bucket`; your Q7 shows the bucket can be orders of magnitude away from the ToC's own analysis. *Validate:* pick 3 ToCs, compute bottom-up estimates from their `impact_estimate` text, compare against the bucket range.
2. **Evidence-tier → probability bands** (decision #7). These drive every chain probability. You've already redirected the None band (fix-plan Task 2); the Speculative band (0.25–0.45–0.66) deserves the same scrutiny — it's arguably generous for "about as likely as not, skewed low."
3. **Step independence in the serial product** (decision #6). Multiplying step probabilities assumes independent failures; real chain steps share funders, infrastructure, and politics. Correlated steps mean the product *understates* joint success for long chains — this systematically penalizes 5-step chains vs 3-step chains and may explain why nothing in SA cleared investment-ready. *Validate:* compare rankings under the weakest-link bound (already computed) vs the product; if they diverge materially, the structure matters more than the parameters.
4. **Type sign weights** (decision #8) — your Q4. Mitigation 0.5 is the weakest constant in the system; Harm −1 vs the harm-weighted preset's −2 is a values call that changes net signs.
5. **Transferability factors** (decision #9 — explicitly recorded at *low* confidence, and [transferability.md](../methodology/transferability.md) itself flags these as "the #1 ledger item to review"). The skeptic's reclassifications (decision #15) moved several SA claims from adjacent to distant; each one cut the affected step by ~30% and capped it at Speculative. *Validate:* spot-check 2–3 of those reclassification calls.
6. **Net = sum of per-ToC quantiles** ([aggregate.mjs:116-125](../engine/aggregate.mjs)). Quantiles aren't additive; the map-level ranges are distorted (sum of P10s is too pessimistic, sum of P90s too optimistic, for independent ToCs). *Fix:* sum draws across ToCs, then take quantiles — cheap to implement.
7. **The baseline pseudo-step** for the 60 imported ToCs (decision #17, [aggregation.ts:177-209](../app/src/lib/aggregation.ts)). One weakest-link step instead of a full chain product inflates the AI for Good Global net relative to the researched maps — worth either a visible discount or a louder caveat until the re-research pass.

## Q9 — What are "transferability probability factors"?

The mechanism that lets a geography-scoped map (South Africa) use evidence generated elsewhere without either pretending it's local or throwing it away ([methodology/transferability.md](../methodology/transferability.md)). Every cited source gets an evidence-geography tag and one of three named classes, judged on **mechanism-critical conditions** (the infrastructure, institutions, workforce, epidemiology, and economic structure the causal step actually depends on — not geographic proximity):

| Class | Meaning | Evidence-level cap | Probability factor |
|---|---|---|---|
| **direct** | Evidence from the target geography | none | ×1.0 |
| **adjacent** | Context matches on the mechanism-critical conditions | capped at Moderate | ×0.8 |
| **distant** | Context differs on ≥1 mechanism-critical condition | capped at Speculative | ×0.55 |

The factor multiplies the affected step's probability in the Monte Carlo ([aggregation.ts:241-242](../app/src/lib/aggregation.ts)). Investment levels are never transferred — global VC totals don't count as local capital. Concrete example from the skeptical reviews (decision #15): Ghana/India AI-tutoring RCTs (English math gains) were reclassified *distant* for SA's mother-tongue early-grade reading chain — the mechanism-critical condition (language of instruction and what's being taught) doesn't match, so the step is capped at Speculative and multiplied by 0.55. These defaults are deliberately conservative and carry the ledger's lowest confidence rating — see Q8, item 5.

## Q10 — SQLite or JSON?

**Both, with a strict one-way flow** — this is the "boring substrate" architecture working as intended:

- **SQLite is the system of record** ([db/gap_map.sqlite](../db/gap_map.sqlite), committed to git). All research writes, enum CHECK constraints, the skeptical-review DB trigger, the decision ledger, and parameters live there.
- **JSON is a build artifact.** `node engine/export.mjs` flattens the DB into [app/src/data/gapmap.json](../app/src/data/gapmap.json) at build time; the Next.js app imports that file statically and **never touches SQLite at runtime** — no backend, nothing to fall over on the preview deployment.
- The Weights Workbench feels live because the aggregation module is pure TypeScript that runs in the browser: it re-runs the same 10k-draw Monte Carlo client-side from the parameter rows shipped *inside* the JSON. Change a slider and everything recomputes without any server.

So: edit data → SQLite; the JSON is regenerated, never hand-edited.

---

## Candidate follow-ups surfaced by these questions

**Promoted to a plan (David, 2026-06-13):** items 1–5 below are now directed and specced in [methodology-followups-plan.md](methodology-followups-plan.md) — ground-up impact piloted on SA + 3 global use cases (Task B), per-ToC avertable fraction (Task C), early-warning indicators + additional conservative-harm measures (Task A), sum-draws + correlation sensitivity (Task D), and a re-research analysis of the imported baseline (§Re-research, with a 3-ToC pilot).

1. **Per-ToC quantitative impact anchors** from `impact_estimate`, replacing categorical-bucket-only weights (Q3/Q7) — the highest-leverage modeling change available. → Task B.
2. **Per-ToC avertable fraction for mitigations**, retiring the global 0.5 (Q4). → Task C.
3. **Early-warning indicator fields** in the skeptical review of Harm ToCs, tracked by the living map (Q6). → Task A.
4. **Sum draws, not quantiles** for map-level net impact (Q8.6), and a step-correlation sensitivity check (Q8.3). → Task D.
5. **Discount or re-research the imported-baseline pseudo-step** so the AI Impact Gap Map's net figure isn't structurally inflated (Q8.7). → §Re-research + Task B Step 9.
