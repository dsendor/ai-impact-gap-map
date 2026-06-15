# Causal DAG — AI TB/HIV Diagnostics in Public Clinics → Earlier Treatment → Reduced Mortality

*Map instance: south-africa. Built as Check 6 of the skeptical review. Reviewer: skeptic-subagent (claude-fable-5).*

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["S1: AI-CAD reads CXR<br>at WHO targets,<br>validated IN South Africa"]
        S2["S2: CAD active case-finding<br>raises TB yield vs<br>symptom-only screening"]
        S3["S3: Detected cases linked<br>to care & started on<br>TB/HIV treatment"]
        S4["S4: Shorter diagnosis-to-<br>treatment interval,<br>less time infectious"]
        S5["S5: Population-level<br>TB/HIV mortality<br>falls (AI-attributable)"]
    end

    subgraph Confounders
        C1["C1: Pre-treatment loss<br>to follow-up<br>(11-50% in SA)"]
        C2["C2: Radiology-triage paradox<br>(CXR-suggested link 75%<br>vs confirmed 98%)"]
        C3["C3: PEPFAR/USAID 2025<br>funding collapse<br>(~$420M cut)"]
        C4["C4: CAD threshold<br>non-transferability +<br>subgroup misses"]
        C5["C5: Co-intervention<br>mortality attribution<br>(ART, GeneXpert, recovery plans)"]
    end

    S1 ==>|"STRONG ✅"| S2
    S2 ==>|"MODERATE ⚠️"| S3
    S3 ==>|"SPECULATIVE ❓"| S4
    S4 ==>|"MODERATE ⚠️"| S5

    C1 -.->|"confounder"| S3
    C1 -.->|"confounder"| S5
    C2 -.->|"confounder"| S3
    C2 -.->|"confounder"| S2
    C3 -.->|"confounder"| S3
    C3 -.->|"confounder"| S4
    C4 -.->|"confounder"| S1
    C4 -.->|"confounder"| S2
    C5 -.->|"confounder"| S5

    style S1 fill:#2d8a4e,color:#fff
    style S2 fill:#c9a227,color:#fff
    style S3 fill:#d4652a,color:#fff
    style S4 fill:#c9a227,color:#fff
    style S5 fill:#d4652a,color:#fff
```

## What the DAG reveals

**The chain breaks at S3, and AI sits entirely upstream of the break.** The two strongest, best-evidenced links (S1 detection, S2 yield) are both *upstream* of the only step where the chain actually fails. AI-CAD improves the supply of suspected cases; the bottleneck is the system's inability to convert a suspected case into a treated patient. The DAG makes the cruel structure visible: AI does its job perfectly and the chain still delivers no mortality reduction, because S3 is governed by confounders (C1, C2, C3) that no improvement in CAD accuracy can touch. `ai_changes_this` at S3 is **No** — this is not a hedge, it is the central finding.

**Two confounders make S3 worse *specifically because* CAD works.** The radiology-triage paradox (C2) is the sharpest finding in the whole chain: the cases CAD generates — radiologically-suggested, often microbiologically-unconfirmed — link to care at 75% versus 98% for confirmed cases. A tool that finds *more* X-ray-suspicious people therefore feeds a larger cohort into the part of the pipeline that fails most. C2 affects both S2 (more flagged cases) and S3 (worse linkage for exactly those cases), so scaling detection without fixing linkage can *widen* the gap between diagnosed and treated, not narrow it. This is a shared confounder with a negative, not positive, investable implication.

**The evidence bottleneck and the financing bottleneck are now the same place — and the financing pillar just collapsed.** S3 is the evidence bottleneck (Speculative; the SA data actively contradict the linkage assumption for CAD-triaged cases). The original investable insight correctly relocates capital to linkage. But C3 — the 2025 PEPFAR/USAID withdrawal (~$420M cut to SA's HIV/TB response, 90% of USAID PEPFAR projects terminated, an estimated 35,000 fewer people receiving TB treatment in 2025) — guts precisely the community case-management, tracing, and linkage layer the insight names as its funding source ("PEPFAR-in-SA via Aurum/CDC"). The insight as written proposes to fund the linkage step *through a financing channel that has been largely dismantled*. The shared confounder here is fiscal, not clinical: C3 hits S3 and S4 simultaneously. One intervention — restoring/replacing domestically-financed linkage capacity — addresses both, but it is now a fiscal-sustainability and government-financing problem, which downgrades the insight from "Ready to fund" to "Promising — longer road."

## Key Confounders Table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| C1: Pre-treatment loss to follow-up (11–50% in SA) | S3, and S5 via S3 | 11–50% of people with a positive result never start treatment; 17% of those lost die (69.7% within 30 days). Diagnosis ≠ treatment ≠ survival. | No. CAD accuracy studies stop at detection; they do not measure treatment initiation. |
| C2: Radiology-triage paradox | S2, S3 | CXR-suggested cases — exactly what CAD produces — link at 75% vs 98% for confirmed cases. More CAD flags feed the worst-linking cohort. | Partially. The 75%/98% split is directly measured (BMC Global Public Health 2024), but no study tests it for AI-CAD-flagged cases at programmatic scale. |
| C3: 2025 PEPFAR/USAID funding collapse | S3, S4 | ~$420M cut to SA's HIV/TB response, 90% of USAID PEPFAR projects terminated, ~35,000 fewer TB treatments in 2025. Removes the community-linkage/case-management layer the insight relies on. | No. Not present in the research JSON at all; post-dates most cited sources. Chain-negating for the financing of the proposed action. |
| C4: CAD threshold non-transferability + subgroup misses | S1, S2 | Operating thresholds do not transfer to SA populations; accuracy drops in older patients and those with prior TB (high-risk SA groups). Mis-set thresholds drive over/under-referral. | Partially. SA prevalence-survey validation documents it; routine re-calibration is not funded or standardised. |
| C5: Co-intervention mortality attribution | S5 | TB/HIV mortality fell alongside ART scale-up, GeneXpert rollout, and TB Recovery Plans. Isolating AI-CAD's causal share is not done in any SA study. | No. The strongest mortality evidence is ecological, region-wide, and confounded; cannot attribute to AI. |

## Design flags

- **S5 attribution is structurally unresolvable in the near term.** Even a perfect linkage fix would leave AI-CAD's *specific* mortality contribution entangled with ART/GeneXpert/programme effects (C5). The endpoint is an inference, not a measurable AI-attributable outcome — a permanent Speculative cap on S5 absent a dedicated cluster-randomised design.
- **C2 could justify branching the chain.** "Confirmed" vs "radiology-suggested-only" cases behave so differently at S3 that the chain arguably should branch at S2 into two linkage pathways with different probabilities, rather than chaining linearly.
- **C3 is a live, fast-moving fiscal confounder** and should be revisited if SA domestic financing (NDoH/Treasury) replaces the withdrawn PEPFAR linkage capacity. Reversal condition for the downgrade: verified domestic or replacement financing of community TB linkage at or above pre-2025 PEPFAR levels.
```
