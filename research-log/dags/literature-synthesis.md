# Causal DAG: AI Literature Synthesis → Faster Research Cycles → Accelerated Discovery

*Skeptical-review Check 6 artifact. Reviewer: skeptic-subagent (claude-fable-5).*

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["Step 1: AI screens/synthesizes<br>literature fast at<br>human-comparable accuracy"]
        S2["Step 2: AI synthesis compresses<br>the review/synthesis phase,<br>saving researcher time"]
        S3["Step 3: Compressing review<br>shortens the whole research<br>cycle / raises throughput"]
        S4["Step 4: Faster cycles<br>accelerate validated<br>scientific discovery"]
    end

    subgraph Confounders
        C1["Citation/synthesis<br>fabrication<br>(30-69% hallucinated refs)"]
        C2["Amdahl ceiling:<br>review is a minority<br>of cycle time"]
        C3["Adoption / trust /<br>domain-variable accuracy"]
        C4["Output volume is<br>not discovery<br>(novelty flattening)"]
        C5["Verification overhead<br>(checking AI output)"]
    end

    S1 ==>|"STRONG ✅"| S2
    S2 ==>|"MODERATE ⚠️"| S3
    S3 ==>|"SPECULATIVE ❓"| S4

    C1 -.->|"confounder"| S1
    C1 -.->|"confounder"| S4
    C2 -.->|"confounder"| S3
    C3 -.->|"confounder"| S2
    C3 -.->|"confounder"| S1
    C4 -.->|"confounder"| S4
    C5 -.->|"confounder"| S2

    style S1 fill:#2d8a4e,color:#fff
    style S2 fill:#c9a227,color:#fff
    style S3 fill:#d4652a,color:#fff
    style S4 fill:#d4652a,color:#fff
```

## What the DAG reveals

**Citation fabrication (C1) is a shared, chain-spanning confounder — and it points the opposite direction from the chain's value.** It conditions Step 1 (the very tool that screens fast also fabricates references) and Step 4 (fabricated citations injected at scale lower, not raise, validated-discovery quality). In the linear narrative these read as separate caveats; the DAG shows a single mechanism that can flip the sign of the whole chain. The audited 12-fold rise in fabricated references (1 in 277 PMC papers by early 2026) coinciding with AI-tool adoption is the empirical face of this. One intervention — open synthesis-faithfulness benchmarks plus mandatory citation verification — addresses the risk at both ends of the chain; the same intervention is what would make any speed gain safe to bank.

**The evidence bottleneck is the S2→S3→S4 transitions, not the technology.** Public attention and capital concentrate on Step 1 (frontier-model R&D, a whole synthesis-tool VC layer), which is Strong and already Heavy. The chain actually breaks at two structural walls no amount of model improvement touches: Amdahl's-law ceiling (C2 — literature review is a small slice of empirical research-cycle time, so even a 10x review speedup barely moves end-to-end throughput) and the volume-is-not-discovery gap (C4). **Investable insight:** fund a pre-registered, controlled evaluation program ($3-8M / 3 yr) that measures the *full* causal chain — time-motion across the whole cycle (tests C2/S3) and longitudinal tracking of validated findings vs. mere output incl. retraction/error rates (tests C4/S4) — paired with open faithfulness/citation-verification benchmarks (tests C1). This is a measurement gap, not a capability gap.

**Structural anomaly — Step 1's Strong evidence is scope-restricted and must not propagate.** Step 1 is Strong *only* for screening/speed at human-comparable recall; it is simultaneously the source of the fabrication risk. Reading Step 1 as "AI synthesis is reliable" is a category error the linear chain invites. The Strong rating does not transfer downstream: each later transition is gated by an external confounder (C2, C4) that AI accuracy cannot fix. The chain is best understood as a Strong capability bolted to two unproven causal leaps.

## Key confounders table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| Citation/synthesis fabrication | S1, S4 (1→4) | The screening tool also hallucinates references at 30-69% in biomedicine; at scale this injects error into the discovery pipeline, plausibly flipping the chain's sign from acceleration to contamination. | No. Screening benchmarks measure recall, not downstream fabrication; the PMC audit shows the rise but attribution to AI is correlational. |
| Amdahl ceiling (review is a minority of cycle time) | S2→S3 | Experiments, recruitment, instrument time, replication and peer review dominate the research cycle; compressing review cannot move throughput more than review's small share allows. | No. No study isolates the synthesis→whole-cycle-throughput effect; the link rests on extrapolation. |
| Volume is not discovery (novelty flattening) | S3→S4 | More/faster output can flatten genuine novelty and raise low-value or non-replicable papers rather than yield validated discovery. | No. The one RCT claiming a discovery speedup (Toner-Rodgers 2024) was disavowed by MIT in 2025 and excluded; nothing credible remains. |
| Adoption / trust / domain-variable accuracy | S1, S2 | Researchers may distrust or not adopt AI synthesis, and accuracy swings by domain, capping real-world time savings below benchmark figures. | Partially. Benchmarks note domain variance; real-world adoption and trust effects are largely unmeasured. |
| Verification overhead | S2 | Time saved on screening is partly clawed back by checking AI output for fabricated/incorrect content, shrinking the net time gain. | Partially. Some studies net out screening time; few account for full verification cost. |

## Design flags

- C1 (fabrication) is the candidate chain-negating confounder: it does not merely weaken a step, it can reverse the chain's net effect on validated discovery. Treat it as primary.
- This ToC's S4 (output vs. validated discovery) is a likely shared confounder with any "AI scientist / autonomous discovery" ToC — the novelty-flattening question recurs wherever throughput is used as a discovery proxy.
- S3 and S4 could be modeled as a branch rather than a clean chain: faster synthesis plausibly raises *output* (one branch) while leaving *validated discovery* (the other branch) unmoved or worsened. The linear chain hides this fork.
