# Causal DAG: AI Lab Automation → Reproducible Experiments → Trustworthy Science

*Built as Check 6 of the skeptical review. Reviewer: skeptic-subagent (claude-fable-5).*
*Verdict context: chain breaks at Step 3 (None). AI is irrelevant to the binding constraint.*

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["Step 1: Self-driving labs<br>raise experiment throughput"]
        S2["Step 2: Machine-logged execution<br>→ standardized protocols,<br>mechanical reproducibility"]
        S3["Step 3: Mechanical reproducibility<br>fixes the reproducibility CRISIS<br>in the literature"]
        S4["Step 4: More-reproducible automated<br>science → trustworthy science,<br>generalizes beyond chemistry"]
    end

    subgraph Confounders
        C1["Publish-or-perish<br>incentives:<br>selective reporting,<br>p-hacking, HARKing"]
        C2["Automation amplifies<br>confident error<br>(A-Lab XRD reanalysis)"]
        C3["Non-automatable fields<br>(psych, econ, much<br>preclinical bio)"]
        C4["Reproducible ≠ replicable<br>(same-lab repeat vs<br>independent confirmation)"]
        C5["Vendor / sponsor<br>conflict of interest<br>in cloud-lab claims"]
    end

    S1 ==>|"STRONG ✅"| S2
    S2 ==>|"MODERATE ⚠️"| S3
    S3 ==>|"NONE ❌"| S4

    C1 -.->|"negates"| S3
    C1 -.->|"negates"| S4
    C2 -.->|"negates"| S1
    C2 -.->|"negates"| S3
    C3 -.->|"limits"| S4
    C4 -.->|"confounder"| S2
    C4 -.->|"confounder"| S3
    C5 -.->|"confounder"| S2

    style S1 fill:#2d8a4e,color:#fff
    style S2 fill:#c9a227,color:#fff
    style S3 fill:#c0392b,color:#fff
    style S4 fill:#d4652a,color:#fff
```

## What the DAG reveals

**AI is irrelevant to the binding constraint.** The chain's terminal value depends entirely on Step 3 — converting mechanical reproducibility into a reduction of the literature's reproducibility crisis. Step 3 is rated **None**, and the DAG shows why: the dominant cause of irreproducibility (C1 — selective reporting at 66%, pressure to publish, p-hacking, HARKing; Baker 2016, n=1,576) is a *social/economic* incentive variable that enters the graph **downstream of all the automation**. No arrow runs from S1 or S2 into C1. Automation standardizes pipetting and logging (the S1→S2 link is genuinely Strong→Moderate), but pipetting variance is not the binding constraint. A funder pouring capital into S1 throughput buys zero leverage on the node that actually gates the end state. The Strong evidence at the front of the chain is real and also beside the point.

**A shared confounder makes automation actively dangerous to trust, not merely neutral.** C2 (automation amplifies confident error) attaches to *both* S1 and S3. The A-Lab reanalysis (Leeman/Palgrave/Schoop, ChemRxiv 2024) found ~0 of 41 "novel" compounds were genuinely new — automated XRD/Rietveld characterization was novice-level and mistook known disordered phases for new ordered ones. This is the chain-negating finding: automation can reproduce an error *faithfully and at scale*, manufacturing false trust. The same variable that is supposed to deliver the end state (Step 4 trustworthiness) is the variable that can degrade it. This is not a weak link; it inverts the sign of the chain's payoff in the failure mode.

**The evidence bottleneck is Step 3, and it is not an evidence gap that automation throughput can close.** Public and capital attention sit on S1 (the visible, fundable, Heavily-capitalized throughput layer, ~$1.8B→$9.6B market). The chain breaks one step later, at a link that is unfunded *as a tested hypothesis* but also structurally non-closable by more throughput. **Investable insight (reframed, post Check 3a):** the only salvageable bet is automation-native *replication* infrastructure — robotic re-execution of high-impact published results, with AI characterization/QC validated against expert ground truth (the exact A-Lab failure mode). But this is **not novel or unfunded**: Schmidt Futures' 2022 Bioautomation Challenge (FAS fiscal sponsor), DARPA's SD2 program (parallel independent-lab replication at Strateos), and Carnegie Mellon's institutional cloud-lab adoption already address it. Total identifiable capital is below $100M, so the gap is real — but the honest framing is "the framework validates what informed capital already sees," not "fund this neglected idea."

## Key confounders table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| Publish-or-perish incentives (selective reporting, p-hacking, HARKing) | Step 3, Step 4 | The dominant cause of irreproducibility (Baker 2016: 66% selective reporting). Social/economic, not procedural — automation cannot touch it. This is the chain-negating confounder. | No. No automation study addresses incentives; reform capital flows to open-science/preregistration (COS, Arnold Ventures) instead. |
| Automation amplifies confident error | Step 1, Step 3 | A-Lab reanalysis: ~0/41 "novel" compounds genuinely new; poor AI characterization reproduced error at scale. Automation can manufacture false trust. | No. The flagship demo itself was the failure case; QC-against-expert-ground-truth is not standard. |
| Non-automatable fields | Step 4 | Evidence base is concentrated in chemistry/materials/wet-lab assays. Fields with the deepest trust problems (psych 46% replication, econ, much preclinical bio) are statistical/conceptual and outside robotic reach. | No. Generalization beyond chemistry/materials is untested. |
| Reproducible ≠ replicable | Step 2, Step 3 | Mechanical reproducibility (same platform re-runs identically) is conflated with independent replication across labs. Step 2's gain is the former; the crisis needs the latter. | No. Cloud-lab claims (2017) are framed as "could ameliorate," never demonstrated at literature level. |
| Vendor / sponsor conflict of interest | Step 2 | Reproducibility claims for cloud labs/SDLs often originate from vendors. Counts toward Investment Level (capital flowing) but not Evidence Level (COI). | Partially. Roper et al. (2022) is independent; most platform claims are not. |

## Design flags

- **Step 4 is partly a validity modifier, not a clean terminal link.** "Generalizes beyond chemistry" conditions whether *any* of the chain's value reaches the broader research enterprise; it modifies the whole chain rather than sitting strictly downstream of Step 3. Drawn here as a terminal link for readability, but C3 enters it as a chain-wide limiter.
- **C2 is a collider-like hazard, not a simple confounder.** Automation (S1) and trust-degradation (via S3) are both downstream of the quality of AI characterization. Treating S1 as unconditionally good ignores that the same node feeds the failure mode.
- **Cross-ToC overlap:** C1 (publish-or-perish incentives) and C4 (reproducible vs replicable) recur in any AI-for-science "trustworthy science" ToC; worth flagging as a shared confounder across the map.
