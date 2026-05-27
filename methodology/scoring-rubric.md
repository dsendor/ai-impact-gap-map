# Scoring Rubric

*Source: Methodology & Scoring Guide (Notion). Do not rewrite — reference.*

---

## Framework

This tool maps causal chains (theories of change) showing how AI creates societal benefit or harm. Each row in `theories_of_change` is one ToC assessed across multiple dimensions.

### Three ledger types

| Type | Definition | Example |
|---|---|---|
| Benefit | AI produces positive societal impact through a specific causal mechanism | "AI diagnostic tools detect cancers earlier, increasing survival rates" |
| Harm | AI produces negative societal impact, established or projected | "AI proctoring tools disproportionately flag students of color" |
| Mitigation | A specific intervention reduces or prevents an AI harm | "Bias audit requirements catch discriminatory systems before deployment" |

---

## Evidence Strength (1–5 scale in DB)

Inspired by GiveWell, Social Programs That Work, and Cochrane GRADE.

| DB value | Label | Definition | What qualifies |
|---|---|---|---|
| 5 | Strong | Replicated RCTs, large-scale empirical studies, or regulatory-grade data. Multiple independent sources confirm. | FDA-approved AI devices with clinical data; replicated RCTs with consistent results; large observational studies with robust controls |
| 4 | Moderate | Single well-designed study, observational data with controls, or expert consensus backed by data. Plausible but not yet replicated. | One strong RCT without replication; well-controlled observational studies; systematic reviews with limited primary data |
| 3 | Speculative | Expert opinion, theoretical modeling, anecdotal reports, or corporate claims without independent verification. | Vendor white papers; expert predictions; analogy from adjacent fields; small pilots without controls |
| 2 | Weak | Preliminary signals: single case study, conference paper, or analogy with significant differences | Early-stage pilots; editorials; extrapolation from unrelated domains |
| 1 | None | No evidence found for this specific claim. The link is assumed, not tested. | No studies, no data, no expert assessment specific to this claim |

**Calibration rule:** When in doubt, rate *down*. It is better to understate confidence and be corrected than to overstate it.

**Common mistakes:**
- Don't rate a step Strong because the technology works. The question is whether the *causal link to the next step* is supported.
- "Widely discussed" is not evidence. Media coverage ≠ evidence.
- Vendor-sponsored research should be flagged for conflict of interest.
- "Widely believed" is not evidence. If everyone assumes it but no one has tested it, the evidence level is Speculative or None.

---

## Impact Scale

Applied at the chain level — the ToC as a whole shares one Impact Scale.

| Level | Definition | Rough threshold |
|---|---|---|
| Transformational | Could fundamentally change outcomes for hundreds of millions or more, or reshape an entire sector | 100M+ lives affected or sector-level restructuring |
| Large | Could meaningfully improve outcomes for tens of millions or redirect billions in investment | 10M–100M lives affected or $1B+ in redirected resources |
| Moderate | Meaningful impact on millions or significant efficiency gains | 1M–10M lives affected or significant but bounded gains |
| Small | Niche or incremental impact | <1M lives affected or marginal improvements |

Don't discount for probability — that's what Evidence Strength captures. Do consider addressable population and magnitude of change per person.

---

## Gap Classification

The `gap_classification` field in `theories_of_change` answers: *what would it take to fill the gap?*

| Gap Classification | What it means | Funder implication |
|---|---|---|
| Needs Evidence | We don't know if this works | Commission independent research, require reporting |
| Needs Capital | We know it works but no one is funding deployment | Direct funding, create incentives |
| Needs Evidence + Capital | Both evidence generation and deployment investment are missing | Fund pilot programs with built-in measurement |
| Needs Evidence + Time | Evidence requires longitudinal tracking | Start measurement infrastructure now; results take years |
| Needs Capital + Time | Deployment capital needed but impact won't manifest for years | Fund deployment now; expect slow impact |
| Needs Evidence + Capital + Time | All three gaps present | Fund evidence and implementation; plan for long horizon |
| Not a Gap | Sufficient evidence and implementation exist | Monitor; no action needed |
| Harm Unmeasured | A harm exists but nobody is quantifying it | Mandate independent monitoring |
| Mitigation Failing | A mitigation exists but isn't working | Restrict or pause until viable mitigation exists |

**Highest-value finding:** A ToC with Transformational impact + Strong or Moderate early evidence + Needs Capital gap type. That combination means the causal chain is plausible, the potential impact is huge, and a funder can act now.

---

## Investment Signal

The `investment_signal` field in `theories_of_change` answers: *how much capital is currently flowing?*

| Level | Definition | Typical indicators |
|---|---|---|
| Heavy | Billions in combined investment | Major VC rounds, large government programs, multiple Fortune 500 companies investing |
| Moderate | Hundreds of millions | Some dedicated VC, government grants, research funding |
| Light | Tens of millions or less | A few startups, small grants, early-stage research programs |
| Minimal/None | Essentially no dedicated investment | No one is funding this specific activity |

**Count ALL capital sources.** Explicitly identify private industry R&D, VC/startup funding, federal/government programs, philanthropy, and international bodies. Rating only AI-native VC while ignoring incumbent industry R&D is a common and significant error.

---

## Time Horizon

| Level | Definition | Example |
|---|---|---|
| Established | Impact already proven and observable today | AI diagnostic tools already detecting cancer in clinical settings |
| Near-term | Impact expected within 1–2 years | AI drug candidates entering Phase III trials |
| Medium-term | Impact expected within 3–10 years | AI-driven climate modeling improving policy decisions |
| Long-term | Impact projected beyond 10 years; inherently more speculative | AGI-assisted scientific breakthroughs |

---

## The Chain Structure

A ToC is a causal chain of 3–6 steps connecting an AI capability to a societal outcome. The chain is only as strong as its weakest link. A single None or Speculative step means the full chain's impact is unproven, regardless of how strong other links are.

**Example (AI Tutoring):**
- Step 1: AI tutoring systems deliver personalized instruction *(Moderate)*
- Step 2: Personalized instruction improves learning outcomes *(Moderate)*
- Step 3: Learning gains persist over time *(None)*
- Step 4: Better education leads to better life outcomes *(Strong)*

The chain is rated None overall — Step 3 is the weakest link regardless of Steps 2 and 4.

**Quality check for chain construction:** Read the chain backwards. Does each step *require* the previous step? If Step 3 could happen without Step 2, the chain is poorly constructed.
