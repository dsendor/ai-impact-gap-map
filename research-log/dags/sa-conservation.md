# Causal DAG: AI Conservation Monitoring → Anti-Poaching Effectiveness → Biodiversity Preservation

*Map instance: south-africa. Built as Check 6 of the skeptical review. Reviewer: skeptic-subagent (claude-fable-5).*

The load-bearing external evidence is Kuiper et al., *Science* 2025 (DOI 10.1126/science.ado7490): across 11 Greater Kruger reserves over 2017–2023, ~US$74M of reactive law enforcement and detection technology (rangers, dogs, helicopters, **cameras**, access control) producing 700+ arrests showed **no statistically significant effect on poaching**, while dehorning cut poaching ~78% using **1.2% of budget**. AI detection rides on the enforcement arm whose marginal effect is statistically indistinguishable from zero.

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["Step 1: AI tools detect<br>intrusions/gunshots in<br>SA reserves (Welgevonden<br>86.1%, fenced 1,200ha pilot)"]
        S2["Step 2: Detection →<br>faster, better-targeted<br>ranger interception"]
        S3["Step 3: Interception →<br>fewer successful poaching<br>incidents (beyond<br>dehorning/patrols)"]
        S4["Step 4: Fewer incidents →<br>rhino/elephant populations<br>stabilise / recover"]
        S5["Step 5: Gains are DURABLE<br>(detection helps dismantle<br>the poaching economy)"]
    end

    subgraph Confounders
        C1["Enforcement-effectiveness<br>gap (Science 2025:<br>$74M, no effect)"]
        C2["Dehorning — the<br>non-AI lever that<br>did the work (78%)"]
        C3["Socioeconomic /<br>syndicate / demand<br>drivers"]
        C4["Prosecution &<br>judicial failure<br>(bail, no convictions)"]
        C5["Co-deployment &<br>vendor conflict<br>(no counterfactual)"]
    end

    S1 ==>|"MODERATE ⚠️"| S2
    S2 ==>|"SPECULATIVE ❓"| S3
    S3 ==>|"SPECULATIVE ❓"| S4
    S4 ==>|"SPECULATIVE ❓"| S5

    C1 -.->|"confounder"| S2
    C1 -.->|"confounder"| S3
    C2 -.->|"confounder"| S3
    C2 -.->|"confounder"| S4
    C3 -.->|"confounder"| S3
    C3 -.->|"confounder"| S5
    C4 -.->|"confounder"| S3
    C4 -.->|"confounder"| S5
    C5 -.->|"confounder"| S2
    C5 -.->|"confounder"| S3

    style S1 fill:#c9a227,color:#fff
    style S2 fill:#d4652a,color:#fff
    style S3 fill:#d4652a,color:#fff
    style S4 fill:#d4652a,color:#fff
    style S5 fill:#c0392b,color:#fff
```

## What the DAG reveals

**The chain is severed at the S2→S3 transition by two shared confounders that the linear chain hides as a single "needs evidence" gap.** The enforcement-effectiveness gap (C1) and dehorning (C2) both load onto Step 3, and they are not independent — they are the two halves of the *same* finding. C1 says the arm AI sits on (detection + reactive enforcement) moved the outcome by a statistically insignificant amount; C2 says the outcome that *did* move was moved by a cheaper non-AI intervention. Drawn together, they show that Step 3 is not "under-evidenced" — it is **evidenced against**. The most rigorous SA study available is a direct-geography refutation of the detection→fewer-incidents link at population scale, not an absence of evidence. This is the structural difference a DAG surfaces: the linear chain rates Step 3 "Speculative / Needs Evidence," but the confounder graph shows the evidence exists and points the wrong way.

**The evidence bottleneck is S2→S3 (interception → fewer incidents), and public/vendor attention is misallocated to S1 (detection capability).** Almost all marketing and most pilot funding sits on Step 1, where AI genuinely is the mechanism — but Step 1 is the strongest link, not the binding one. The vendor headline figures (ShotSpotter ~60%, Connected Conservation ~96%) are uncontrolled single-site claims (C5) with no counterfactual and no isolation from concurrent dehorning. **Investable insight:** do *not* fund another detection pilot. The single most valuable missing evidence is a controlled evaluation (~US$1–3M) that isolates the marginal poaching-reduction effect of AI detection deployed *alongside* dehorning and patrols — a difference-in-differences design layered on the existing Greater Kruger panel. The higher-leverage *capital* action is the detection-to-prosecution pipeline (C4): ~US$5–20M on case-file management, syndicate-network analysis, and judicial capacity does more than any sensor network, because arrests that do not convict do not deter.

**Step 5 is a validity modifier on the whole chain, not a downstream link — and it is rated None.** "Durability" depends on demand reduction, livelihoods, anti-corruption and prosecution (C3, C4) — none of which AI detection touches. The chain is drawn linearly to Step 5, but durability conditions every prior step: even a real, attributable poaching reduction at Steps 3–4 is reversible if the poaching economy regenerates faster than arrests suppress it (syndicates replace caught poachers; repeat offenders out on bail). Step 5 has *no* AI-specific evidence (None), and it governs whether any upstream gain persists. The displacement caveat in Science 2025 sharpens this: reserve-level success can mask landscape-level failure, so even attributable local gains may not be net biodiversity preservation.

## Key Confounders Table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| Enforcement-effectiveness gap (Science 2025) | S2→S3, S3 | ~US$74M of reactive enforcement + detection (cameras included) + 700+ arrests produced **no statistically significant** poaching reduction across 11 reserves / 7 years. The arm AI rides on has a marginal effect indistinguishable from zero. | Yes — directly. Kuiper et al. is a direct-geography multi-reserve quasi-experimental study; it controls for this and the result is null. |
| Dehorning (the non-AI lever) | S3, S4 | The ~78% poaching reduction came from dehorning at 1.2% of budget — a non-AI intervention. AI detection's effect cannot be separated from (and is dwarfed by) this co-deployed lever. | Yes. Science 2025 attributes the reduction to dehorning, treated/control + before/after. |
| Socioeconomic / syndicate / demand drivers | S3, S5 | Poaching is driven by rural poverty (~3 years' wages per rhino), transnational syndicates, corruption, and ~US$20,000/kg Asian horn demand. Detection removes none of these incentives. | No. The biodiversity-conservation criminology literature documents the drivers; detection studies do not control for them. |
| Prosecution & judicial failure | S3, S5 | 700+ arrests did not deter; repeat offenders released on bail. Better detection produces arrests that do not become convictions, so the deterrence link is broken. | Partially. Documented qualitatively (Science 2025; Mongabay 2026); not modelled as a controlled variable in detection evaluations. |
| Co-deployment & vendor conflict of interest | S2→S3 | Detection tech is always deployed alongside dehorning, more patrols and policy change, so the AI-specific effect is unidentifiable. Headline reduction figures are uncontrolled single-site vendor marketing. | No. Vendor figures (ShotSpotter, Connected Conservation) have no counterfactual and no AI-component isolation. |

## Design flags

- **S2→S3 is the true break.** S1 (detection) is real but is the strong link; the chain is presented as "needs more evidence at Step 3," but the honest framing is "the available rigorous evidence refutes the population-scale link." This is a *Needs Evidence (refuted)* posture, not a clean evidence gap.
- **Step 1 downgraded Strong → Moderate.** The direct SA evidence is a fenced 1,200ha staged-intrusion pilot; the strongest patrol-routing evidence (PAWS) is distant (Uganda/Cambodia). The *capability* generalises in principle, but "useful accuracy and timeliness across SA reserves" (Kruger ~2,000,000ha) is not demonstrated at operational scale, and false-positive rates at scale are an open caveat. Per transferability rules, distant PAWS evidence caps at Speculative and cannot lift the SA claim; the direct pilot is genuine but small. Moderate is the defensible ceiling.
- **Cross-ToC confounder overlap:** the "capability is real but unattributable to the outcome, and a cheaper non-AI intervention does the binding work" structure mirrors the weather-climate map's last-mile break. Worth tagging as a recurring AI-for-Science failure pattern: AI solves the measurement/detection layer while the binding constraint is institutional.
