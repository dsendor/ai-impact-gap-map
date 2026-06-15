# Global Gap Map — Expected-Impact Sense-Check

**Map:** `ai-for-good-global` (AI Impact — Global) · 60 outcomes (33 Benefit, 18 Harm, 9 Mitigation)
**Metric reviewed:** *Net expected impact (P50)* — the people-equivalent index the app ranks outcomes by, computed by `aggregateChain()` (chain success probability × impact magnitude × type sign × domain weight, 10k-draw Monte Carlo).
**Date:** 2026-06-13 · computed from the committed DB export (`app/src/data/gapmap.json`).

> Expected impact is a *signed people-equivalent* (DALY-equivalent) index, not a literal headcount. P50 is the Monte Carlo median; the range is P10..P90.

---

## Headline finding

**The ranking is dominated by a methodological artifact, not by real-world impact.** The three highest-magnitude outcomes on the entire map are the only three computed with the *categorical* fallback method; every one of the other 57 outcomes uses the *ground-up* (factored DALY) method. The two methods produce numbers on **completely different scales**, so putting them in one ranked list is comparing apples to elephants.

| Method | Count | Magnitude range (\|P50\|) |
|---|---|---|
| Categorical fallback | 3 | 2.5M – 13.9M |
| Ground-up (factored) | 57 | 9 – 541K |

The categorical outcomes sit **25×–90× above** the largest ground-up outcome purely because they lack an `impact_model` and fall back to the flat "Large" people-weight (central 3×10⁷) instead of being built up from population × burden × attributable fraction × adoption × DALYs. This is the single most important thing to fix before the map's ranking can be trusted.

---

## Verdict summary

| Verdict | Count | Meaning |
|---|---|---|
| ✅ Coherent | 41 | Sign correct, magnitude plausible relative to peers |
| ⚠️ Inflated (method artifact) | 3 | Categorical fallback; ranks far above true peers |
| 🟡 Near-zero | 9 | Ground-up P50 between ~100 and ~1,000 — barely registers |
| 🔴 Collapses to ≈0 | 7 | Ground-up P50 < 100 people-equiv despite large headline populations |

**Sign correctness: 100%.** Every Harm is negative, every Benefit positive, every Mitigation positive. No sign errors anywhere — the directional logic of the map is sound.

---

## 1. The three inflated outcomes (do **not** make sense as ranked)

| # | Outcome | Type | P50 | Why it's wrong |
|---|---|---|---|---|
| 21 | AI Energy Consumption → Grid Strain → Higher Costs (California) | Harm | **−13.9M** | Tagged "Global" but the evidence is entirely Californian (~39M CA residents, CA data-center load). Categorical "Large" weight makes a *Speculative* grid-cost harm the **single largest impact on the map** — larger than AI misdiagnosis disparity (−541K) by 26× and AI job displacement (−147K) by 94×. Not plausible. |
| 36 | Net Impact Accounting → AI Infrastructure Transparency → Climate Policy | Mitigation | **+4.3M** | An *accounting / transparency* intervention scored as the largest positive outcome on the map — beating AI diagnostics saving lives (189K) by 23×. It has **no impact_estimate text at all** and `None` evidence. This is instrumental plumbing, not a 4-million-person benefit. |
| 27 | CA: AI Entertainment Tools → Creative Industry Evolution | Benefit | **+2.5M** | A California-scoped, 6%-probability entertainment-tooling benefit outranks global health diagnostics, drug discovery, and tutoring by 10–25×. The categorical weight ignores both its narrow scope and its low success probability. |

**Root cause:** these three have no `impact_models` rows, so `aggregateChain()` takes the `categorical` branch and multiplies the flat 3×10⁷ "Large" weight by chain probability. The ground-up branch instead multiplies 5–6 sub-unity, right-skewed factors, whose product median is 1–3 orders of magnitude smaller. **Mixing the two in one ranking is invalid.**

**Fix (either is reversible):** (a) build ground-up `impact_models` for #21, #27, #36 so they sit on the same scale as their peers; or (b) until then, exclude categorical-method outcomes from the headline ranking and badge them "magnitude not comparable." Option (a) is preferred — it's the same treatment the other 57 already received.

---

## 2. The coherent core (41 outcomes — these make sense)

The ground-up outcomes rank in a defensible order. The top of the credible list reads exactly how a funder would expect:

| # | Outcome | Type | P50 |
|---|---|---|---|
| 72 | Algorithmic Bias → Misdiagnosis Disparity → Health Inequality | Harm | −541K |
| 74 | Diagnostics → Earlier Detection → Lives Saved | Benefit | +189K |
| 46 | AI Automation → Job Displacement → Economic Inequality | Harm | −147K |
| 49 | AI Automation → New Industries → Job Creation | Benefit | +144K |
| 63 | AI Tutoring → Personalized Learning → Better Outcomes | Benefit | +140K |
| 71 | Bias Audit Requirement → Vendor Testing (mitigation) | Mitigation | +110K |
| 70 | Global Health → Extended Care → Reduced Inequality | Benefit | +107K |

Healthcare diagnostics, labor-market displacement (both directions), education, and global health cluster at the top with five- to six-figure people-equivalents. The misdiagnosis-disparity harm (−541K) correctly outweighs the diagnostics benefit (+189K) — a genuinely useful, non-obvious signal that AI medical deployment is **net-negative in expectation** at current evidence. This is the kind of insight the map exists to surface, and here it is coherent.

---

## 3. The near-zero / collapse cluster (16 outcomes — magnitudes don't make sense)

Sixteen ground-up outcomes return P50 values between **9 and ~1,000 people-equivalent**, despite headline addressable populations in the millions. Examples:

| # | Outcome | Headline population (from estimate) | P50 |
|---|---|---|---|
| 34 | AI Wildfire Prediction → Lives & Property Saved | 4.5M Californians in WUI zones, $40B losses | **11** |
| 32 | CA: AI Grid Optimization → Renewable Integration | ~30M people on CAISO grid | **9** |
| 23 | AI Agricultural Automation → Farmworker Displacement | 800–900K CA farmworkers | **−19** |
| 19 | AI Autonomous Vehicles → Gig Economy Disruption | 800K+ CA rideshare drivers | **−41** |
| 33 | AI Agriculture → Precision Farming → Water Conservation | 38K farms, 7.8M acres | **56** |

**Why this happens — and why it's a real problem:** the ground-up method multiplies `addressable_population × baseline_burden_rate × ai_attributable_fraction × adoption_fraction × dalys_per_event`, then multiplies again by a chain success probability that is itself a product of per-step probabilities. With every factor a right-skewed triangular and most centrals well below 1, the **median of the product collapses far below the product of the medians.** A headline population of 4.5M can legitimately reduce to 11 people-equivalent — but at that point the "addressable population" input is cosmetic and the ranking is being driven almost entirely by the most pessimistic factor.

Two consequences worth flagging to David:
- These outcomes are **functionally invisible** in any net or ranked view — wildfire early warning (#34) and grid optimization (#32) effectively contribute nothing, which understates plausibly real value.
- The collapse cluster is **heavily California-scoped** (#19, #20, #22, #23, #32, #33, #34 are CA-specific). 13 of the 60 "global" outcomes carry a California tag. California content belongs in the South-Africa-style geography-scoped treatment, not diluted into the global aggregate at global weights.

**Recommendation:** report ground-up impact as a **range with the P50 *and* the mean** (the mean is far less collapse-prone for skewed products), or surface the product-of-centrals alongside the Monte Carlo median so a near-zero P50 doesn't silently bury a large-population outcome. Either is a parameterized, reversible presentation change — no re-research required.

---

## 4. Evidence quality caveat (applies to the whole map)

Of 60 outcomes, **58 are `Speculative` or `None`** weakest-evidence; only #60 (AI Assessment → Faster Feedback) reaches `Moderate`, and nothing reaches `Strong`. Chain success probabilities are correspondingly low (2%–32%). This is **honest, not a defect** — the map is faithfully reporting that AI-for-good theories of change are evidence-thin. But it means *no* outcome here clears the skeptical-review gate to `investment-ready` on evidence alone, and the entire ranking is a prioritization of *where to build evidence*, not *where to deploy capital today*. The UI should keep that framing front and center.

---

## Bottom line

| Question | Answer |
|---|---|
| Do the **signs** make sense? | Yes — 60/60 correct. |
| Does the **relative ranking** make sense? | Only within the ground-up cohort (41 outcomes). The top 3 are artifacts and must be excluded or re-modeled. |
| Do the **absolute magnitudes** make sense? | Mostly for the top ~25; the bottom 16 collapse implausibly close to zero. |
| Single highest-priority fix | Build `impact_models` for #21, #27, #36 (or quarantine categorical-method outcomes from the ranking) so the map stops being topped by a measurement artifact. |
| Second fix | Separate California-scoped outcomes from the global aggregate; report ground-up impact as mean-and-median so large-population, skew-collapsed outcomes don't vanish. |

*All figures regenerated from `app/src/lib/aggregation.ts` over the committed export under the `global-default` preset. Re-run to refresh after any DB change.*
