# Causal DAG: AI Protein Structure Prediction → Faster Drug Discovery → More Treatments

*Skeptical-review Check 6 artifact. Reviewer: skeptic-subagent (claude-fable-5). Built after Checks 0–5.*

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["S1: AI predicts protein<br>structures at near-<br>experimental accuracy"]
        S2["S2: Accurate folds improve<br>target ID / druggability /<br>structure-based design"]
        S3["S3: AI discovery shortens<br>time/cost to a clinical<br>candidate"]
        S4["S4: AI candidates match<br>conventional clinical<br>success rates"]
        S5["S5: MORE FDA-approved<br>treatments + better<br>patient outcomes"]
    end

    subgraph Confounders
        C1["C1: Structure ≠ function<br>(apo fold ≠ holo binding<br>pocket ≠ affinity)"]
        C2["C2: Clinical failure is<br>biology-limited, not<br>discovery-limited<br>(Phase II is the wall)"]
        C3["C3: Survivorship / sponsor<br>selection bias in the<br>AI-candidate cohort"]
        C4["C4: Incumbent pharma R&D<br>counterfactual<br>(~$288B/yr would ship<br>many drugs anyway)"]
        C5["C5: Trial capacity +<br>FDA review throughput<br>(unchanged by faster<br>discovery)"]
    end

    S1 ==>|"SPECULATIVE ❓"| S2
    S2 ==>|"MODERATE ⚠️"| S3
    S3 ==>|"SPECULATIVE ❓"| S4
    S4 ==>|"NONE ❌"| S5

    C1 -.->|"confounder"| S2
    C1 -.->|"confounder"| S4
    C2 -.->|"confounder"| S4
    C2 -.->|"confounder"| S5
    C3 -.->|"confounder"| S4
    C4 -.->|"confounder"| S5
    C4 -.->|"confounder"| S3
    C5 -.->|"confounder"| S5

    style S1 fill:#2d8a4e,color:#fff
    style S2 fill:#d4652a,color:#fff
    style S3 fill:#c9a227,color:#fff
    style S4 fill:#d4652a,color:#fff
    style S5 fill:#c0392b,color:#fff
```

## What the DAG reveals

**One confounder (C1: structure ≠ function) silently severs the chain's only Strong link from everything downstream.** Step 1 is genuinely Strong — AlphaFold2's CASP14 result is a solved problem with >200M released predictions. But C1 attacks the *first transition* (S1→S2): a predicted apo backbone is not a binding-competent holo pocket, and Karelina et al. (2023) show docking to AlphaFold models is no better than to homology models and far worse than to experimental holo structures. The DAG makes visible what the linear chain hides: **the Strong evidence at S1 does not propagate.** S1's strength is about a static fold; the moment the chain needs that fold to be drug-relevant, the evidence collapses to Speculative. The headline "AlphaFold solved structure prediction" is true and load-bearing for basic biology — and nearly irrelevant to the drug-approval endpoint this ToC actually claims.

**The evidence bottleneck is the terminal transition S4→S5 (None), gated by biology confounders that no discovery-speed gain can touch.** C2 (clinical failure is biology-limited) and C4 (incumbent R&D counterfactual) both feed S5. This is a shared-confounder structure: a single missing variable — independent, counterfactual outcome evidence on whether AI-attributable candidates clear Phase II/III at higher rates than matched conventional comparators — is what would unlock *both* the attribution question (C4) and the efficacy question (C2). That is the one intervention with two payoffs. Public and VC attention is massively misallocated to S1–S3 (structure prediction and molecule generation, both Heavy-funded, ~$3.8B/yr VC plus ~$288B/yr pharma R&D), while the measurement layer that would prove or kill S5 attracts almost nothing. **Investable insight:** fund an independent prospective registry — a "J-PAL for AI drug discovery" — that tracks AI-discovered candidates through Phase II/III efficacy endpoints against matched conventional controls. This is the only action that addresses C2, C3 (selection bias), and C4 (counterfactual) simultaneously. It is Needs Evidence + Time, not Needs Capital.

**C3 (survivorship bias) is a validity modifier on the entire Phase-success story, not a downstream step.** The encouraging ~80–90% Phase I rate (n=24) that makes S3→S4 look survivable is conditioned by sponsor selection — the cohort is tiny, recent, and self-selected. The Phase I uplift measures drug-like *chemistry* (ADMET/safety), which AI plausibly improves, not the *efficacy* that defines "more treatments," which reverts to the ~40% industry baseline at Phase II. Recursion's REC-994 (discontinued May 2025 after long-term data failed to confirm efficacy) is the empirical face of this: a confirmed break exactly where the DAG predicts, at the biology wall, not the chemistry step.

## Key Confounders Table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| C1: Structure ≠ function (apo ≠ holo ≠ affinity) | S1→S2, and S4 | A stable predicted fold is not a binding-competent active-site conformation; druggability depends on holo/transient states AlphaFold predicts poorly. Severs the only Strong link from the rest of the chain. | No. Headline accuracy benchmarks (CASP14) measure backbone RMSD on apo structures, never binding-mode or affinity. Karelina 2023 directly contradicts the drug-relevance claim. |
| C2: Clinical failure is biology-limited, not discovery-limited | S4, S5 | The rate-limiting cost of drug development is Phase II/III efficacy and translational failure — the part AI discovery does not touch. Faster discovery cannot move an endpoint gated by biology. | No. No AI-drug study isolates whether AI-attributable target/molecule choices improve efficacy vs. conventional. |
| C3: Survivorship / sponsor selection bias | S4 | The AI-candidate cohort that reached the clinic was hand-picked by sponsors; n=24 at Phase I, smaller at Phase II. The apparent Phase I uplift may be selection, not capability. | No. The BCG/Jayatunga analysis explicitly flags the small, recent, selection-biased cohort and immature late-stage data. |
| C4: Incumbent pharma R&D counterfactual (~$288B/yr) | S3, S5 | Pharma's existing ~$288B/yr R&D would have produced many of these drugs regardless. Attributing approvals to AI requires a counterfactual no current study provides. | No. No counterfactual or matched-comparator design exists; attribution is assumed. |
| C5: Trial capacity + FDA review throughput | S5 | Approvals are also gated by enrollment, trial capacity, and regulatory review — none of which faster discovery accelerates. A discovery speed-up can bottleneck downstream. | N/A — structural feature of the regulatory/clinical system, outside the chain's control. |

## Design flags

- **S5 endpoint is currently unmeasurable-by-construction:** with zero approvals (confirmed June 2026; first projected 2027–2028), the terminal claim has no data, and even the first approval will not be attributable to AI without the C4 counterfactual. End-state feasibility is structurally limited, not merely immature.
- **S1 is a misleading anchor:** its Strong rating is real but should not be read as evidence for the chain. Consider whether the ToC should be re-scoped to "AI accelerates the discovery *phase*" (a defensible, narrower claim) rather than "AI yields more approved treatments."
- **C1 and C4 recur across other AI-for-science therapeutic ToCs** (any chain that leans on AlphaFold for drug relevance, or any chain competing against a massive incumbent-R&D counterfactual). Cross-ToC confounder overlap worth tracking.
