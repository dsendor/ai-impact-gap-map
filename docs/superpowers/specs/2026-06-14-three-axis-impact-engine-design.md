# Design — Three-Axis Impact Engine (Potential / Achievable / Expected) + Lever Primitive

**Date:** 2026-06-14
**Status:** Spec for sub-project #1 of 4. Approved in shape; pending written review.
**Author:** Claude + David (brainstorm session 2026-06-14)
**Sub-project:** 1 of 4 — *Engine & three-axis methodology* (the foundation layer).

---

## 1. Why we're doing this

A sense-check of the 60-outcome global map ([reports/global-map-expected-impact-review.md](../../../reports/global-map-expected-impact-review.md)) found that the headline metric — *Net expected impact (P50)* — is **structurally biased low** and the ranking is dominated by a method artifact. Three intertwined problems:

1. **Median-collapse (presentation artifact).** Expected impact is a product of ~5 skewed impact factors × a product of ~N step-probabilities. The *median of a product of skewed variables is far below the product of medians*, worsening with each term. We report P50. Result: an outcome addressing 4.5M people (wildfire warning) shows a P50 of **11**. The mean of that same distribution is far larger.
2. **Multiple-stage fallacy (modeling error).** Chain steps are multiplied as if independent: 5 "Speculative" steps → 0.45⁵ ≈ 1.8%. Real causal steps are positively correlated; independence systematically punishes longer chains and crushes probability toward zero.
3. **Absence-of-evidence ≠ evidence-of-absence (epistemic error).** Nearly everything is "Speculative/None" because AI deployments are 2–3 years old and RCTs don't exist yet. Mapping "unmeasured" onto "low probability of working" is what makes the map read as *"AI has no impact."*

All three push the headline number in the same direction: **down.** The map isn't reporting that AI lacks impact — it's reporting its own most pessimistic statistic.

**The reframe** (the worldview David wants): stop compressing everything into one probability-weighted number. Show a **funnel** — *Potential → Achievable → Expected* — where the top is the billions-scale vision and the **gaps between stages are the blockers**. Then surface **levers**: costed, named actions that close a specific gap, ranked by the impact they unlock. This converts the output from a *scorecard of uncertainty* ("unproven, needs evidence") into a *decision tool* ("fund this $8M trial; it unlocks 200K DALY/yr"). We don't just measure uncertainty — we **price** it, and the price names the lever.

---

## 2. Locked decisions (this session)

| # | Decision | Choice | Runner-up |
|---|---|---|---|
| D1 | Primary ranked unit | **Two co-equal linked views**: Outcomes (3-axis funnel) + Levers (action queue), cross-linked | Levers-first |
| D2 | Ceiling definition | **All three axes explicitly** (Potential → Achievable → Expected funnel; gaps = blockers) | Theoretical-ceiling-only |
| D3 | Lever sourcing | **Hybrid**: engine derives skeleton from weakest-link + gap_type; research fills action/actor/cost/probability-shift | Fully researched |
| D4 | Expected bias correction | **Report the mean + model step correlation** (correlation strength = Workbench parameter) | Mean-only, keep independence |
| D5 | Potential aggressiveness | **High-end of researched ranges** (P90 of the success-conditional impact; tethered to sourced ranges) | Theoretical maximum |
| D6 | Build order | **Engine first** (this spec), then levers data model → research pass → app views | — |

These should be written to the `decisions` ledger during implementation (decision, rationale, runner_up, confidence, reversal_condition).

---

## 3. Goal & non-goals (sub-project #1)

**Goal:** Extend the pure aggregation engine (`app/src/lib/aggregation.ts`) so that, for every theory of change, it computes three impact axes plus a lever-evaluation primitive — and produces a less-biased Expected number. Then re-run over all 60 global ToCs and validate the funnel against intuition **before** any schema, research, or UI work.

**In scope:**
- Conditional-success magnitudes: **Potential** and **Achievable**.
- **Expected** switched from P50 to the distribution **mean** (P50 retained as a secondary stat).
- **Step correlation** via a single-factor Gaussian copula, strength = a new Workbench parameter.
- An **`evaluateWithOverrides()` / `impactUnlocked()`** primitive (re-run a chain with a step's evidence tier or adoption fraction shifted, return ΔExpected).
- Same three axes for the **categorical fallback** path (outcomes lacking ground-up models), explicitly badged non-comparable in magnitude.
- A validation script (`engine/`-style) that prints the funnel for all 60 ToCs.

**Out of scope (later sub-projects):** the `levers` table and lever skeleton generation (#2); lever research + the three missing ground-up models for #21/#27/#36 (#3); the Outcomes/Levers UI (#4). **The cross-domain impact currency** (see §8) is a separate blocking decision — this engine is built unit-agnostic so it does not depend on resolving it.

**Non-goals:** No UI changes. No DB writes. No new dependencies. The module stays pure (runs at build time and live in the Workbench).

---

## 4. The three-axis model

All three axes are three reads of **one Monte Carlo simulation** over the same draws. Per draw `i` we already sample: a chain success probability `p_i` (product of per-step probabilities × optional confounder factor) and a success-conditional impact magnitude `m_i` (ground-up: product of impact factors; categorical: `impactWeight[scale]` sample). `domainW` and `sign` apply as today.

| Axis | Definition | Formula (per ToC) |
|---|---|---|
| **Potential** | Optimistic, success assumed. "If the AI revolution delivers." | `P90_i( domainW · sign · m_i )` — high-end of the success-conditional impact distribution (D5). |
| **Achievable** | Realistic, success assumed. "If the causal theory is right and it scales like things actually scale." | `mean_i( domainW · sign · m_i )` — the success-conditional impact mean (chain probability forced to 1). |
| **Expected** | Probability-weighted, proven-today. | `mean_i( domainW · sign · p_i · m_i )` — full simulation mean (D4). |

Key property — the **gaps map onto lever families**:

- **Potential → Achievable** = the *scaling gap* (adoption + attribution short of saturation). Closed by **capital / deployment / policy** levers.
- **Achievable → Expected** = the *does-it-work-at-all gap* = the chain-probability haircut ≈ `1 / E[p]`. This is the **evidence gap**. Closed by **de-risking** levers (the RCT).

This is why Expected being small is no longer a problem: it sits at the bottom of a funnel whose top is the honest ceiling, and each drop is a fixable, nameable thing.

Each axis is reported as a **range** (P10/P50/P90 of its relevant distribution) per the "ranges everywhere, no naked numbers" gate.

---

## 5. Engine changes (`aggregation.ts`)

### 5.1 Step correlation (single-factor Gaussian copula)
Add `stepCorrelation: number` (ρ ∈ [0,1)) to `WorkbenchParams`, sourced from a new `parameters` row (`category='simulation'`, `key='step_correlation'`). Default **ρ = 0.3** (record as a decision; reversal condition: empirical multi-step AI deployment data suggests otherwise).

Per draw, instead of an independent uniform per step, draw one common standard normal `Z0` and per-step `eps_s`, set `z_s = √ρ · Z0 + √(1−ρ) · eps_s`, then `u_s = Φ(z_s)`. Feed `u_s` into the existing `sampleTriangular` for each step. ρ=0 reproduces today's independent behavior exactly (regression guard). Needs a standard-normal sampler (Box–Muller) and a `Φ` approximation (Abramowitz–Stegun); both are a few lines, no dependency.

### 5.2 Conditional-success magnitude
In the per-draw loop, retain `impact_draw = domainW · sign · m_i` separately from the probability-weighted `ei_draw = p_i · impact_draw`. Collect both arrays. Achievable = mean of `impact_draw`; Potential = P90 of `impact_draw`; Expected = mean of `ei_draw`.

### 5.3 Expected = mean
Add `eiMean` to `ChainResult` and make it the headline "Expected". Keep `eiCentral`(P50) as `eiMedian` for transparency. Ranking (`rankByExpectedImpact`, `mapNet`, `mapSummary`) switches to the mean. **Caution:** the mean is unbounded-tail sensitive; cap or winsorize the impact factors' P99 if a single draw can dominate (validate in §7).

### 5.4 `ChainResult` additions
```
potential:  Range   // P10/P50/P90 of success-conditional impact, P90 = headline ceiling
achievable: Range   // mean-centered success-conditional impact
expected:   Range   // mean-centered full simulation  (replaces eiCentral as headline)
eiMedian:   number  // old P50, kept for transparency
scalingGap:  number // potential.central − achievable.central
evidenceGap: number // achievable.central − expected.central
```
Existing `pLow/pCentral/pHigh`, `weakestStep`, `sensitivity`, `impactMethod` stay.

### 5.5 Lever primitive
```
evaluateWithOverrides(theory, params, overrides): ChainResult
// overrides: { stepEvidence?: {step, tier}, adoptionScale?: number, confounderControlled?: boolean }
impactUnlocked(theory, params, lever): { dExpected: Range, perCostCentral?: number }
//   = expected(theory, lever-overrides) − expected(theory, baseline)
```
This is pure re-evaluation, no new math. Full lever *semantics* (which override a given gap_type implies) land in sub-project #2; #1 ships only the engine primitive + one worked example in the validation script.

### 5.6 Categorical fallback
Same three axes using `impactWeight`: Achievable = `impactWeight[achievableImpactScale ?? impactScale].central`; Potential = `impactWeight[impactScale].high`; Expected = `mean(p · impactWeight sample)`. Tag `impactMethod='categorical'` results so the UI (sub-project #4) can badge them **"magnitude not comparable — ground-up model pending."** Applies to #21/#27/#36 until sub-project #3.

---

## 6. Parameters added to the Weights Workbench
- `simulation.step_correlation` (ρ, default 0.3) — new normative/sim input, labeled "AI-set, pending review."
- Potential percentile (default P90) exposed as `simulation.potential_percentile` so D5 is reversible without code.

---

## 7. Validation plan (the payoff of going engine-first)
A node script (pattern of `engine/export.mjs`, importing `aggregation.ts` directly as in this session's scratch run) prints, for all 60 global ToCs: Potential / Achievable / Expected(mean) / Expected(old P50) / scaling gap / evidence gap / method. Acceptance checks:
1. **Funnel monotonicity:** Potential ≥ Achievable ≥ |Expected| for every ToC (sign-aware).
2. **De-collapse:** the 16 outcomes that previously collapsed to <1,000 now show a credible Achievable (e.g. wildfire's 4.5M-person exposure produces a five/six-figure Achievable, not 11).
3. **Mean ≥ median** everywhere (confirms the median-collapse diagnosis), and no single ToC's mean is dominated by one runaway draw (winsorization check).
4. **ρ sweep:** ρ ∈ {0, 0.3, 0.6} shows chain probabilities rising for long chains without inverting any ranking implausibly.
5. **Lever worked example:** for AI diagnostics (#74), an evidence lever (weakest step Speculative→Moderate) yields a positive, sensible `dExpected`.

**Unit tests** (lightweight, in-repo): ρ=0 reproduces legacy numbers; funnel monotonicity holds on a synthetic chain; `impactUnlocked` of a no-op override is ≈0.

---

## 8. ⛔ OPEN BLOCKING QUESTION — cross-domain impact currency (the planned pause)

**David flagged:** DALYs work for health but not for the other domains. Today the terminal factor `dalys_per_event` forces non-health outcomes through fudge conversions ("0.18 DALY-equiv per displaced-worker-yr", "WELLBY per unemployment loss"). This won't survive scrutiny in climate, education, labor, or economy chains, and it silently makes cross-domain comparison incoherent. **This must be resolved before the cross-domain ranking (net map, Levers queue across domains) can be trusted.**

The engine in this spec is deliberately **unit-agnostic** — the axis math, mean, correlation, and ΔExpected are identical whatever the terminal unit is — so sub-project #1 can be built and validated *within-domain* while this is open. But it is a hard prerequisite for sub-projects #2–#4's cross-domain claims.

Candidate currencies to weigh at the pause:
- **WELLBYs** (wellbeing-adjusted life-years) — most domain-general; health, income, education, social all map to subjective wellbeing. Growing academic backing (Happier Lives Institute / What Works Centre for Wellbeing).
- **Income-/consumption-equivalents** (GiveWell-style "doubling consumption for one person-year") — familiar to funders; awkward for non-economic harms.
- **Domain-native, no forced sum** — health=DALYs, education=LAYS, climate=tCO₂e, income=$; rank within domain, compare across domains only through an explicit, parameterized normative weighting layer (extends the existing `domainWeight`/`impactWeight` params). Avoids fake precision; honest about the normative step.
- **People-equivalent reached** — coarsest; counts meaningfully-affected people, ignores intensity. (The engine's categorical path already implies this unit, which is itself a latent inconsistency with the DALY path worth fixing.)

→ **Action: pause after sub-project #1 validation to make this decision** before building the levers data model. Likely outcome leans to WELLBYs or domain-native+weighting; to be brainstormed separately.

---

## 9. Full roadmap (documented so nothing is lost at the pause)

| # | Sub-project | Depends on | Status |
|---|---|---|---|
| **1** | **Engine & three-axis methodology** (this spec) | — | spec → plan → build |
| — | **PAUSE: cross-domain impact currency** (§8) | #1 validation | blocking decision |
| 2 | Levers data model: `levers` table + engine-derived skeletons from weakest-link + gap_type | #1, currency | not started |
| 3 | Lever research pass (fill skeletons) + build ground-up models for #21/#27/#36 | #2 | not started |
| 4 | The two views: Outcomes funnel + Levers action queue, cross-linked | #1–#3 | not started |

---

## 10. Risks & mitigations
- **Mean tail-sensitivity** — one fat-tailed draw dominates. *Mitigate:* winsorize factor draws at P99; validate in §7.3.
- **Correlation feels arbitrary** — ρ is a guess. *Mitigate:* it's a labeled Workbench parameter with a sensitivity sweep; ρ=0 is always available as the conservative baseline.
- **Potential looks like hype** — big numbers invite skepticism. *Mitigate:* D5 ties Potential to researched P90, not theoretical max; always shown beside Achievable and Expected, never alone.
- **Currency question leaks into #1** — *Mitigate:* engine is unit-agnostic by construction; §8 is firewalled as a separate decision.
