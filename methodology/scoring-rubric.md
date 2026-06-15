# Scoring Rubric

*Ported from the Notion ground-truth pages "Methodology & Scoring Guide" and "Product Brief — AI Impact Gap Map", reconciled against the live "AI Impact: Theories of Change" database. This file is the canonical definition of every scoring dimension. Do not invent values — every select dimension below lists its complete, allowed option set.*

---

## Framework

The tool maps **causal chains** (theories of change) showing how AI creates societal benefit or harm. The data model has two layers:

- **Theory of Change (ToC) summary** — one row per causal chain. This is what funders interact with: a complete impact pathway assessed on impact scale, evidence strength, and investment level.
- **Causal claims** — one row per step in a chain. Each claim is a single testable link, scored independently. This is the evidence backbone underneath the summary.

The chain is only as strong as its weakest link. A single `None` or `Speculative` step means the full chain's impact is unproven, regardless of how strong the other links are.

### Three ledgers

Every domain contains three types of claims.

| Type | Definition | Example |
|---|---|---|
| Benefit | AI produces positive societal impact through a specific causal mechanism | "AI diagnostic tools detect cancers earlier, increasing survival rates" |
| Harm | AI produces negative societal impact, either established or projected | "AI proctoring tools disproportionately flag students of color" |
| Mitigation | A specific intervention reduces or prevents an AI harm | "Bias audit requirements catch discriminatory systems before deployment" |

### Two-tier harm and mitigation structure

Not all harms or mitigations need causal chains.

- **Tier 1 — Established (standalone claims, no ToC).** Harms or mitigations with clear existing evidence that they occur. The open question is *scale and severity*, not *whether it happens*. These are standalone entries with an evidence level and impact estimate but no Theory of Change and `step = 0`.
- **Tier 2 — Projected impact (causal chains).** When an established harm could compound or scale over time, build a causal chain showing the projected pathway. Mitigations whose effectiveness is unproven get their own chains, to surface whether they actually work or are performative.

---

## Scoring dimensions

### Evidence Level

Four named values only. **There is no numeric scale.** Inspired by Social Programs That Work, GiveWell, and Cochrane GRADE.

| Level | Definition | Equivalent | What qualifies |
|---|---|---|---|
| Strong | Replicated RCTs, large-scale empirical studies, or regulatory-grade data. Multiple independent sources confirm. | GRADE "High"; SPTW "Top Tier" | FDA-approved AI devices with clinical data; replicated RCTs with consistent results; large observational studies with robust controls |
| Moderate | Single well-designed study, observational data with controls, or expert consensus backed by data. Plausible but not yet replicated. | GRADE "Moderate"; SPTW "Near Top Tier" | One strong RCT without replication; well-controlled observational studies; systematic reviews with limited primary data |
| Speculative | Expert opinion, theoretical modeling, anecdotal reports, or corporate claims without independent verification. | GRADE "Low/Very Low"; SPTW "Suggestive Tier" | Vendor white papers; expert predictions; analogy from adjacent fields; small pilots without controls |
| None | No evidence found for this specific claim. The link in the causal chain is assumed, not tested. | — | No studies, no data, no expert assessment specific to this claim |

**Calibration rule:** No claim should be rated more than one level off from what a reasonable independent reviewer would assign. When in doubt, rate *down* — it is better to understate confidence and be corrected than to overstate it.

### Impact Scale

Applied at the **chain level** — all steps in the same ToC share the same Impact Scale.

| Level | Definition | Rough threshold |
|---|---|---|
| Transformational | Could fundamentally change outcomes for hundreds of millions or more, or reshape an entire sector | 100M+ lives affected or sector-level restructuring |
| Large | Could meaningfully improve outcomes for tens of millions or redirect billions in investment | 10M–100M lives affected or $1B+ in redirected resources |
| Moderate | Meaningful impact on millions or significant efficiency gains | 1M–10M lives affected or significant but bounded gains |
| Small | Niche or incremental impact | <1M lives affected or marginal improvements |

Do not discount for probability — that is what Evidence Level captures. Do consider the addressable population and the magnitude of change per person.

### Impact Estimate

A brief **quantitative estimate** with units, applied at the chain level. The goal is a rough order of magnitude, not precision. Cite the source of the underlying number (e.g., WHO global disease burden data) and make the calculation transparent.

> Example: "~2M cancer deaths/year globally addressable" or "$100B+ redirectable if AI cuts drug development costs 50%".

### Avertable fraction (Mitigation ToCs)

`avertable_fraction` is the share of the addressed harm that a **successful**
mitigation actually averts. It is distinct from the chain-success probability
(which the aggregation engine already derives from per-step evidence levels):
`avertable_fraction` answers "*if* this intervention works as designed, how much
of the target harm is realistically neutralized?" — never 100%, because real
mitigations are partial (detection has false negatives, audits reduce but do not
eliminate disparate impact, retraining helps a minority of displaced workers,
provenance watermarks are removable by the same models that forge the content).

- **Where it lives:** stored in `impact_models` as a low/central/high range with a
  `source` and `rationale`, keyed by `(toc_id, factor='avertable_fraction')`.
- **How it is used:** for Mitigation ToCs the aggregation engine multiplies the
  ground-up DALY estimate by a triangular draw from this range
  (`engine/aggregate.mjs`).
- **Fallback prior:** when no `avertable_fraction` row exists, the engine falls
  back to the flat `normative-weight / type.Mitigation = 0.5` prior in the Weights
  Workbench. `0.5` is a deliberately uninformative midpoint; populating a per-ToC
  range supersedes it.
- **Calibration:** ground the range in the ToC's `chain_narrative` and
  `impact_estimate`, in published effect sizes for the intervention, or in
  analogues from similar interventions (e.g. replication-crisis fixes, data-sharing
  mandates, and image-forensics screening typically land in the **0.15–0.40**
  range on honest compliance; provenance and detection are never perfect).

See `methodology/impact-estimation.md` ("Mitigation modifier") for the formula and
the DALY model this factor modulates.

### Value if we stop here

A per-claim dimension capturing the **tiered impact** insight: what impact is delivered if the chain stops at this step and nothing downstream works? Shorter sub-chains often deliver significant impact even when the full chain is speculative.

| Value | Meaning |
|---|---|
| No Value | Stopping here delivers nothing of consequence |
| Low | Marginal or niche value if the chain stops here |
| Large | Meaningful standalone value for a real population if the chain stops here |
| Transformational | Stopping here still delivers sector- or population-scale value |

When recording this in a chain summary table, name the beneficiary population alongside the level (see `skeptical-review.md`, Check 1a).

### Value if we stop here — cumulative semantics (David review, 2026-06-12)

`value_if_we_stop_here` at step *n* is the **total** value already realized if the
chain stops after step *n* — not the marginal value of step *n*. It is therefore
monotone non-decreasing along the chain (No Value ≤ Low ≤ Large ≤ Transformational).
If a step adds nothing on its own, repeat the previous step's value and note
"no marginal value" in the claim's notes. For Harm chains, read the field as
**harm if we stop here** — the total harm already done by that point.
`engine/fix-cumulative-value.mjs --check` enforces this invariant.

### Time Horizon

| Level | Definition | Example |
|---|---|---|
| Established | Impact already proven and observable today. Deployed, measured, and confirmed. | AI diagnostic tools already detecting cancer in clinical settings |
| Near-term | Impact expected within 1–2 years based on current deployment trajectories. | AI drug candidates entering Phase III trials |
| Medium-term | Impact expected within 3–10 years based on current trajectories. | AI-driven climate modeling improving policy decisions |
| Long-term | Impact projected beyond 10 years; inherently more speculative. | AGI-assisted scientific breakthroughs |

### Investment Level

How much investment (for-profit plus philanthropic, combined) is currently flowing toward this step or chain?

| Level | Definition | Typical indicators |
|---|---|---|
| Heavy | Multiple major players, billions in combined investment | Major VC rounds, large government programs, multiple Fortune 500 companies investing |
| Moderate | Some significant players, hundreds of millions | Some dedicated VC, government grants, research funding |
| Light | A few early-stage efforts, tens of millions or less | A few startups, small grants, early-stage research programs |
| Minimal/None | No significant known investment | No one is funding this specific activity |
| Unknown | Not yet researched | Investment landscape has not been assessed |

**Count ALL capital sources.** Explicitly identify private industry R&D, VC/startup funding, federal/government programs, philanthropy, and international bodies. Rating only AI-native VC while ignoring incumbent industry R&D is a common and material error. Annotate capital sources in parentheses, e.g. `Heavy ($X industry R&D + $Y AI VC)` or `Light (AI-native VC only — industry R&D not counted)`. See `skeptical-review.md`, Checks 4a and 4b.

---

## Gap Type — canonical taxonomy

The **Gap Type** answers: *what would it take to fill this gap?* This is the key insight for funders.

Two fields work together:

- **Gap?** (`gap`, boolean) — Is this a step where the causal chain breaks down or evidence/implementation is missing? This is the core output of the gap map.
- **Gap Type** (`gap_type`, select) — what is missing, and therefore what a funder should do.

The canonical Gap Type set is the **eight options from the live "AI Impact: Theories of Change" database**. These are the only allowed values. (This supersedes the smaller four-option set — "Needs Investment / Needs Time / Needs Both / Not a Gap" — that appears in earlier drafts of the Methodology guide. Do not use those legacy labels.)

| Gap Type | What it means | What a funder does |
|---|---|---|
| Needs Evidence | The opportunity looks promising but lacks rigorous evidence. Fund a study, RCT, audit, or evaluation to prove whether this causal link holds. | Fund research, evaluation, or data collection |
| Needs Capital | The evidence dimension may be established, but the implementation has not been built or scaled. Fund infrastructure, tools, programs, or deployment. | Fund implementation, pilots, or infrastructure |
| Needs Time | Evidence will come as things play out; neither measurement funding nor capital investment can meaningfully speed it up. | Monitor; plan for a longer timeline |
| Needs Evidence + Time | A study or evaluation is needed, but results will not be conclusive for years. Evidence generation with a long feedback loop. | Fund research now; expect slow results |
| Needs Evidence + Capital | Both evidence generation and deployment investment are needed. | Fund evidence first, then implementation |
| Needs Capital + Time | Deployment capital is needed, but impact will not manifest for years. Implementation with a long feedback loop. | Fund deployment now; expect slow impact |
| Needs Evidence + Capital + Time | All three gaps are present — evidence is missing, capital has not followed, and results will take years regardless. | Fund evidence and implementation; plan for a long horizon |
| Not a Gap | This step has sufficient evidence and implementation. | No action needed |

The **primary gap type** for the overall chain is determined by the weakest link: the step with the most critical gap.

> **The highest-value finding** is a chain with Transformational or Large impact + Strong or Moderate early evidence + a Needs Capital gap type. That combination means the causal chain is plausible, the potential impact is huge, and a funder can act right now to deploy.

---

## Reading the map

The insight emerges from **contrasts across dimensions**:

- A Transformational ToC with Strong evidence and Minimal/None investment is a screaming opportunity.
- A Large ToC with Speculative evidence and Heavy investment is hype.
- A chain whose Impact Scale is Transformational but whose *Achievable Impact Scale* (the high-confidence sub-chain) is only Large signals that the transformational part depends on solving non-AI problems.

---

## Common scoring mistakes

- **Inflating evidence for exciting claims.** A breakthrough AI result in a preprint is Speculative, not Strong, until replicated.
- **Confusing "widely discussed" with "well-evidenced."** Media coverage is not evidence.
- **Rating the technology instead of the claim.** A Strong AI capability does not make its downstream impact Strong. Each step is scored independently — the question is whether the *causal link to the next step* holds.
- **Defaulting to Moderate.** If unsure between Strong and Moderate, you mean Moderate. If unsure between Moderate and Speculative, you mean Speculative. Rate down.
- **Counting only one capital category.** Investment Level must reflect all sources, not just AI-native VC.

---

## Methodology influences

- **GiveWell** — cost-effectiveness analysis and the benchmark for causal rigor in charitable giving.
- **Social Programs That Work** — Top Tier / Near Top Tier / Suggestive Tier system that directly informs the evidence levels.
- **Cochrane GRADE** — international standard for rating healthcare evidence quality.
- **J-PAL** — RCT methodology for development economics; their Project AI Evidence initiative generates the first rigorous evaluations of AI-for-good programs. J-PAL *generates* primary evidence; this tool *synthesizes and maps* the landscape.
- **3ie Evidence Gap Maps** — visual methodology for showing where evidence exists and where gaps remain.
