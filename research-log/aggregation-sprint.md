# Aggregation Research Sprint: rolling evidence-rated causal chains into comparable expected-impact metrics

**Date:** 2026-06-10
**Author:** research sub-agent (literature/methodology sprint)
**Status:** evidence base + recommendation. NOT a final design decision — lead agent owns that.
**Scope:** how to aggregate (a) per-chain delivery probability, (b) expected-impact index, (c) map-level trajectory, with all outputs as low/central/high ranges from Monte Carlo over per-step distributions.

---

## 1. GRADE evidence roll-ups

- GRADE rates a *body* of evidence as High / Moderate / Low / Very Low per outcome, starting from study design and downgrading for risk of bias, inconsistency, indirectness, imprecision, and publication bias. It is an ordinal *confidence* construct, not a probability. ([GRADE Guidelines 3, PubMed](https://pubmed.ncbi.nlm.nih.gov/21208779/))
- For an overall rating across multiple outcomes, GRADE uses an explicit **weakest-link rule restricted to *critical* outcomes**: overall certainty is generally the lowest certainty among critical outcomes, which sets an upper limit on confidence in the net effect. ([ACIP GRADE Handbook ch.10, CDC](https://www.cdc.gov/acip-grade-handbook/hcp/chapter-10-overall-certainty-of-evidence/index.html))
- GRADE-CERQual is the parallel framework for *qualitative* evidence (methodological limitations, coherence, adequacy, relevance), producing the same four-level confidence — relevant because our claims are qualitatively rated, not RCT meta-analyses. ([Mayo Evidence Synthesis Guide](https://libraryguides.mayo.edu/c.php?g=1136733&p=8514645))
- The GRADE Working Group has explicitly clarified that "certainty" is *confidence that the true effect lies on one side of a threshold* — a deliberately modest claim, not a calibrated probability the effect is real. Borrowing GRADE tiers for our purpose means we are *re-purposing* an ordinal scale into a probability, which the framework's own authors would caution against doing naively. ([GRADE Working Group clarification, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6542664/))
- **Transferable lesson:** the weakest-link-among-critical-links idea is well-established and defensible, but GRADE applies it to *confidence ratings*, not to *chained causal probabilities*. A chain is conjunctive (every link must hold), which is a different structure than "rate the worst outcome." We should treat weakest-link as a *bound/diagnostic*, and multiplicative as the *base*, not pick one dogmatically. ([Cochrane Handbook ch.14](https://training.cochrane.org/handbook/current/chapter-14))

## 2. Bayesian networks over DAGs

- Standard BN practice splits into a *qualitative* stage (structure: nodes, states, edges) and a *quantitative* stage (populate conditional probability tables, CPTs). The quantitative stage is by far the most burdensome and error-prone, especially the high-order interaction probabilities. ([Barons et al. 2022, Risk Analysis](https://onlinelibrary.wiley.com/doi/full/10.1111/risa.13772))
- When CPTs must come from experts rather than data, the literature recommends **probability scales with verbal+numeric anchors, frequency framings ("1 in 10"), and elicitation of low/most-likely/high extremes** — exactly the inputs a Monte Carlo wants. ([Issues in Probability Elicitation, IntechOpen](https://www.intechopen.com/chapters/64149))
- To avoid exponential CPT blow-up with multiple parents, practitioners use **canonical "independence of causal influence" models (e.g. noisy-OR / noisy-AND)** and AHP-style pairwise single-parent elicitation, so experts only judge one-parent-at-a-time. This is the principled way to encode a "confounder gates the chain" relationship without a full joint table. ([Surjective Independence of Causal Influences, arXiv](https://arxiv.org/pdf/2509.24759))
- BNs come with mature **sensitivity-analysis theory** (one-way and n-way perturbation of CPT entries, sensitivity functions) — a point in favor of *some* BN machinery if we want defensible sensitivity output. ([Sensitivity Analysis for Probability Assessments in BNs, arXiv](https://arxiv.org/pdf/1303.1470))
- **Complexity judgment for n=10–50 chains of 3–6 serial steps:** a full BN is overkill. Our DAGs are mostly *serial chains* (A→B→C), not richly-connected graphs with shared latent parents across chains. For a pure serial chain with conditional independence assumed, the BN joint *reduces exactly to serial multiplication* of per-step conditional probabilities. The only reason to reach for a real BN is if we want explicit shared confounder nodes feeding multiple links — which can instead be modeled as a multiplicative *penalty factor* far more cheaply and transparently. ([BN inference with qualitative expert knowledge](https://www.academia.edu/77519771/Bayesian_network_inference_with_qualitative_expert_knowledge_for_group_decision_making))

## 3. GiveWell-style expected value

- GiveWell builds spreadsheet cost-effectiveness models with explicit, separately-listed inputs, and deliberately **keeps them spreadsheet-legible** for transparency rather than maximizing sophistication. ([How GiveWell uses CEAs, blog](https://blog.givewell.org/2017/06/01/how-givewell-uses-cost-effectiveness-analyses/))
- For uncertain inputs they **specify subjective 25th/75th percentiles** (not statistical CIs), because "statistical uncertainty alone is too restrictive" — it can't capture doubts about identification strategy or mechanism. This directly justifies our plan to put subjective ranges on per-step probabilities. ([Approach to Uncertainty / Optimizer's Curse, GiveWell](https://www.givewell.org/how-we-work/our-criteria/cost-effectiveness/uncertainty-optimizers-curse))
- GiveWell applies a **replicability adjustment** (e.g. discounting a deworming RCT's long-run consumption effect) to pull point estimates toward what they consider *a priori plausible* — an explicit, defensible "haircut" parameter. Our chain-negating-confounder penalty is the structural analogue. ([Deworming replication, Happier Lives Institute](https://www.happierlivesinstitute.org/report/deworming-and-decay/))
- On the **optimizer's curse**: ranking many uncertain options promotes those with lucky high draws. GiveWell's first-line defense is *skeptical adjustment of inputs before they enter the model*, not optimizing on lower bounds; they have since added Monte Carlo + sensitivity analysis selectively for top charities (Dec 2023). For a *ranked gap map*, this curse is a live risk — we must report ranges and never rank on the central point alone. ([Quantifying Uncertainty in GiveWell CEAs, EA Forum](https://forum.effectivealtruism.org/posts/Nb2HnrqG4nkjCqmRg/quantifying-uncertainty-in-givewell-cost-effectiveness))
- GiveWell explicitly gives cost-effectiveness point estimates **limited weight** in final decisions, treating them as one input among several — a posture we should mirror in funder-facing copy. ([How GiveWell uses CEAs](https://blog.givewell.org/2017/06/01/how-givewell-uses-cost-effectiveness-analyses/))

## 4. Climate IAM failure lessons (what NOT to do)

- Pindyck argues IAMs "have crucial flaws that make them close to useless as tools for policy analysis" and create "a perception of knowledge and precision that is illusory" — the core warning against single-number, scientific-looking outputs from weakly-grounded models. ([Pindyck 2017, MIT PDF](https://web.mit.edu/rpindyck/www/Papers/MisuseClimateModelsREEP2017.pdf))
- He specifically rebuts the "just attach probability distributions and run Monte Carlo" defense: doing so "would buy us nothing" if the underlying parameter structure is arbitrary — **Monte Carlo does not launder bad structural assumptions into knowledge.** This is the most important caution for us: our ranges are only as good as the evidence-tier mapping behind them. ([Pindyck, REEP via Oxford Academic](https://academic.oup.com/reep/article/11/1/100/3066301))
- The damage-function critique: IAM damage functions are essentially **arbitrary functional forms with little empirical basis**, yet drive headline results — a lesson to never bury a load-bearing normative choice (here: our tier→probability and Impact→index maps) inside the machinery. ([Pindyck, NBER w21097](https://www.nber.org/papers/w21097))
- **Anti-patterns to design against:** (1) spurious precision (reporting p=0.4127); (2) buried normative assumptions; (3) single-number outputs with no range; (4) false aggregation across non-comparable units. Our mitigations: round outputs, surface every mapping as an editable explicit parameter, always show low/central/high, and keep probability and impact-scale axes separate until the final index. ([Equitable Growth summary of Pindyck](https://equitablegrowth.org/must-read-robert-pindyck-use-misuse-models-climate-policy/))

## 5. Forecasting calibration (verbal → numeric)

- **IPCC AR5 calibrated likelihood scale** (the canonical, peer-reviewed verbal→numeric anchor set): Virtually certain ≥0.99; Extremely likely ≥0.95; Very likely ≥0.90; Likely ≥0.66; About as likely as not 0.33–0.66; Unlikely ≤0.33; Very unlikely ≤0.10; Exceptionally unlikely ≤0.01. Separately, *confidence* is a 2-D function of evidence (limited/medium/robust) × agreement (low/medium/high). ([IPCC AR5 Uncertainty Guidance Note](https://www.ipcc.ch/site/assets/uploads/2017/08/AR5_Uncertainty_Guidance_Note.pdf); [GreenFacts summary](https://www.greenfacts.org/en/climate-change-ar5-science-basis/l-3/1-likelihood.htm))
- **Sherman Kent's "Words of Estimative Probability"**: the founding cautionary tale — analysts who agreed to the phrase "serious possibility" privately meant anything from 20% to 80%. Verbal-only confidence is dangerously ambiguous; pin numbers to words. ([Kent, WOEP, PhilArchive](https://philarchive.org/rec/KENWOE))
- **Tetlock / Superforecasting**: better forecasters use *granular numeric* probabilities and track calibration; but Tetlock also notes ordinary cognition naturally has only ~3 settings (yes/no/maybe), so over-fine granularity from weak evidence is false precision. Implication: a *range per tier* (not a single number) honestly represents both the signal and our uncertainty about it. ([Superforecasting notes, Rufus Pollock](https://rufuspollock.com/2017/12/10/tetlock-gardner-2015-superforecasting-the-art-and-science-of-prediction/))
- **Multiple-stage fallacy**: multiplying many serial conditional probabilities, each slightly under-estimated, drives the product to a spuriously tiny number; and the product gives P(x1∧x2∧…), which ignores *disjunctive/alternative routes* to the outcome. Two design consequences: (i) keep chains short (our 3–6 step cap helps), (ii) where a step can succeed via multiple mechanisms, model it as one step with a higher probability rather than splitting into many low-probability sub-steps. ([Multiple Stage Fallacy, LessWrong](https://www.lesswrong.com/posts/kmZkCmz6AiJntjWDG/multiple-stages-of-fallacy-justifications-and-non); [Jeff Kaufman](https://www.jefftk.com/p/multiple-stage-fallacy))
- **Distribution shape for Monte Carlo from low/central/high**: standard practice is the **triangular or beta-PERT distribution** parameterized by (min, most-likely, max). PERT is smoother and weights the central value more; triangular is simpler and more conservative in the tails. Either is defensible; report which we use. ([Triangular vs PERT, Lumivero](https://lumivero.com/resources/blog/cost-estimating-triangular-vs-pert/); [beta-PERT, RiskAMP](https://www.riskamp.com/beta-pert/))

---

## Comparison of three candidate aggregation designs

| Criterion | **A. Serial multiplication** (per-step p sampled from tier ranges; ×confounder penalty; validity-modifier gating) | **B. Weakest-link only** (chain p = min step p) | **C. Full Bayesian network** (explicit confounder nodes, CPTs) |
|---|---|---|---|
| **Defensibility** | High. Matches conjunctive structure of a causal chain; mirrors GiveWell input-discounting and IPCC tier anchors. Main risk: multiple-stage fallacy if chains are long/over-split. | Medium. Defensible as a *conservative bound* and aligns with GRADE's critical-outcome rule, but understates risk: a chain with 5 weak-ish links is riskier than its single weakest link implies. | High *in principle*, but defensibility undermined by Pindyck-style spurious-precision risk — CPTs invented from thin evidence look more rigorous than they are. |
| **Transparency to funders** | High. "Each link has a probability range from its evidence rating; we multiply, with an explicit penalty for confounders" is one sentence. | Highest. "The chain is as strong as its weakest link." Trivially explainable. | Low. CPTs and noisy-AND nodes are not funder-legible; explanation requires a methods appendix. |
| **Implementable client-side** | Yes. Pure arithmetic + RNG; runs in-browser per chain trivially (n=10–50 is nothing). | Yes. Trivial. | Hard. Needs an inference engine / sampling over a graph; heavier dependency, more failure surface. |
| **Sensitivity-analysis support** | Good. One-at-a-time tier perturbation, tornado charts, and Monte Carlo percentiles all straightforward per parameter. | Poor. Output depends discontinuously on which step is the min; small input changes flip the binding link, making sensitivity jumpy. | Best in theory (mature BN sensitivity functions) but overkill to wire up for serial chains. |
| **Failure modes** | Multiple-stage fallacy (over-pessimism from over-splitting / ignored disjunctive routes); garbage-in if tier ranges are mis-anchored. | Ignores accumulation of risk across links; insensitive to chain length; can rank a long fragile chain equal to a short robust one. | Spurious precision, buried normative CPTs, elicitation burden, hard to audit — the exact Pindyck failure set. |

**Recommendation among the three: A, with B computed alongside as a sanity bound.** Use serial multiplication as the headline, and *also* report the weakest-link probability as a transparency check — if A and B diverge wildly, that flags a long or fragile chain for human review. Reserve C only for the rare ToC where a single confounder genuinely feeds several links and the penalty-factor shortcut is inadequate.

---

## Proposed evidence-tier → probability-range mappings

Anchored to the IPCC calibrated scale and the principle that ranges (not points) honestly encode our uncertainty about the tier itself. Each row is an explicit, editable parameter; sample inside the range with a triangular/PERT distribution.

| Evidence Level | p(step holds): [low, central, high] | IPCC anchor / justification |
|---|---|---|
| **Strong** | [0.70, 0.82, 0.92] | Between IPCC "likely" (≥0.66) and "very likely" (≥0.90). Strong evidence ≠ certainty; cap below 0.95 to respect Pindyck's anti-overconfidence warning. |
| **Moderate** | [0.45, 0.60, 0.75] | Straddles "about as likely as not"→"likely". Wide, reflecting genuine doubt. |
| **Speculative** | [0.15, 0.30, 0.50] | "Unlikely"→lower "about as likely as not". Plausible mechanism, little support. |
| **None** | [0.05, 0.25, 0.60] | **Deliberately the WIDEST band, NOT zero.** Absence of evidence is not evidence of absence; "None" means *we don't know*, so the distribution must be near-uniform/diffuse, not a confident 0. Collapsing None→0 would zero out whole chains and is the single biggest correctness trap. |

Rationale for ranges over points: Sherman Kent + Tetlock show single verbal-to-number maps hide disagreement; a band sampled in Monte Carlo propagates that disagreement into the output ranges, which is the whole point of the exercise.

## Proposed handling of structural features

- **Chain-negating confounders** (a factor that could break the whole chain regardless of individual links): model as a single multiplicative **survival factor** `s ∈ (0,1]` applied to the chain product, sampled from its own range (e.g. a strong negating confounder → s ~ [0.3, 0.5, 0.7]). This is GiveWell's replicability-adjustment pattern: an explicit, named haircut rather than a buried tweak. Keep it as one visible parameter, not smeared across step probabilities.
- **Validity modifiers (gating steps)** — steps that, if they fail, void the chain: these are simply *included as normal multiplicative links*, but flagged so the UI can show "this is a gate." Because the chain is already a conjunction, a gate is mathematically just another factor; the flag is for communication, not math. If a step is a *necessary precondition shared by reality* (e.g. "regulatory approval exists"), give it its own probability and let multiplication do the work.
- **Impact Scale → numeric index (log/orders-of-magnitude, people-affected anchors):** use the geometric center of each band from the Methodology & Scoring Guide thresholds, on a log10 scale, so the index reflects *orders of magnitude* not false linear precision (the IAM lesson):
  - Transformational (100M+): anchor 10^8.5 ≈ 3.2×10^8 (open-topped; sample 100M–1B)
  - Large (10M–100M): geo-mean ≈ 3.2×10^7
  - Moderate (1M–10M): geo-mean ≈ 3.2×10^6
  - Small (<1M): anchor ≈ 3×10^5 (sample e.g. 10k–1M)
  Sample within each band (log-uniform or triangular in log space) so the impact axis also yields a range.
- **Expected-impact index per chain:** `EI = chain_probability × impact_people`, computed *inside* the Monte Carlo (sample p-chain and impact jointly each draw), then report EI as low/central/high percentiles (e.g. P10/P50/P90). Never multiply the two central points and call it the answer — that discards the covariance and the range.
- **Investment-level → dollar-band conversion** (for a leverage / under-investment view; geometric centers, log-scale, from the Guide thresholds):
  - Heavy ($1B+): anchor ~10^9.3 ≈ $2B (open-topped)
  - Moderate ($100M–$1B): geo-mean ≈ $3.2×10^8
  - Light ($10M–$100M): geo-mean ≈ $3.2×10^7
  - Minimal (<$10M): anchor ≈ $3×10^6
  A "leverage" metric (expected impact per dollar, or expected-impact-rank vs investment-rank) surfaces under-invested high-leverage chains — but report it as a range and pair it with the optimizer's-curse caveat: do not auto-rank on the central point alone.

---

## Bottom-line recommendation

Adopt **Design A — serial multiplication of per-step probabilities sampled (triangular/PERT) from explicit, IPCC-anchored evidence-tier ranges, with chain-negating confounders modeled as a single visible multiplicative survival factor and validity-gates handled as flagged ordinary links** — run as a client-side Monte Carlo (trivial at n=10–50) that jointly samples chain probability and a log-scale impact-people index to produce P10/P50/P90 ranges for per-chain probability, expected-impact index, and map-level roll-ups, with every normative mapping exposed as an editable parameter and the weakest-link probability (Design B) reported alongside as a transparency bound and divergence flag. This maximizes funder transparency and implementability while honoring the hard-won cautions from GiveWell (skeptical input adjustment, optimizer's curse, ranges not points), the calibration literature (ranges not single numbers; None ≠ 0), and Pindyck (no spurious precision, no buried assumptions, Monte Carlo cannot rescue bad structure). The strongest runner-up is **Design B (weakest-link only)** — keep it as a computed companion metric for its unbeatable explainability and GRADE pedigree, but not as the headline, because it ignores risk accumulation across links and produces discontinuous, hard-to-sensitivity-analyze rankings. A full Bayesian network (Design C) is not warranted at this scale and imports exactly the spurious-precision failure mode this project must avoid.
