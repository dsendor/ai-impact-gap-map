# Causal DAG: AI-Generated Research Fraud → Polluted Literature → Eroded Scientific Trust

*Skeptical-review Check 6 artifact. Reviewer: skeptic-subagent (claude-fable-5). HARM chain — node colors track evidence that the harm step is real; confounders here are forces that **dampen or negate** the harm, plus an attribution confounder that severs the terminal link.*

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["Step 1: LLMs drive cost of<br>fake papers/data/reviews<br>toward zero (industrial fraud)"]
        S2["Step 2: AI-generated/assisted<br>fraud measurably enters<br>the published literature"]
        S3["Step 3: Polluted literature<br>corrupts downstream science<br>(meta-analyses, resources)"]
        S4["Step 4: Accumulating pollution<br>measurably erodes public/<br>professional trust in science"]
    end

    subgraph Confounders
        C1["Scientific self-correction<br>(peer review, retraction,<br>STM Integrity Hub, detectors)"]
        C2["Trust-attribution problem<br>(decline driven by<br>politicization + COVID)"]
        C3["Detection arms race<br>(same LLMs power<br>defense — net sign unknown)"]
        C4["Legitimate AI assistance<br>over-counts harm<br>(13.5% is mostly polishing)"]
        C5["Better-detection artifact<br>(retraction surge = more<br>looking, not more fraud)"]
    end

    S1 ==>|"STRONG ✅"| S2
    S2 ==>|"STRONG ✅"| S3
    S3 ==>|"MODERATE ⚠️"| S4

    C1 -.->|"negates"| S2
    C1 -.->|"negates"| S3
    C1 -.->|"negates"| S4
    C2 -.->|"severs link"| S4
    C3 -.->|"confounder"| S2
    C3 -.->|"confounder"| S3
    C4 -.->|"over-counts"| S2
    C5 -.->|"over-counts"| S2

    style S1 fill:#2d8a4e,color:#fff
    style S2 fill:#2d8a4e,color:#fff
    style S3 fill:#c9a227,color:#fff
    style S4 fill:#d4652a,color:#fff
```

## What the DAG reveals

**The trust-attribution confounder (C2) does not weaken the terminal step — it severs it.** Step 4 is the claim that AI fraud *erodes trust*. But the only measured trust decline (Pew: 87% in 2020 → 73% in 2023, recovering slightly to ~76% by 2024) is attributed by Pew, PNAS, and the post-COVID trust literature to political polarization and the pandemic, with Republicans showing both the steepest drop and the fastest recovery. No study isolates an AI-fraud-specific contribution. In a linear chain S4 reads as "the harm culminates in lost trust"; the DAG shows C2 cutting the S3→S4 arrow entirely. The harm that is *measured* (literature contamination) and the harm that is *feared* (trust collapse) are not connected by any evidence — they are connected by assertion. This is the chain's true endpoint failure: the back of the chain is not merely Speculative, it is **counter-attributed**.

**Self-correction (C1) is a shared, chain-spanning damper — and it is where the fundable action lives.** C1 conditions S2 (intercept at submission), S3 (retract/quarantine before propagation), and S4 (visible self-correction can *raise* rather than lower trust — "the system caught it"). One mechanism touches three steps. The STM Integrity Hub already screens ~125,000 papers/month across ~40 publishers via 15 tools and intercepts ~1,000 suspected paper-mill submissions/month. The investable implication is singular: strengthening pre-publication screening attacks the harm at S2, S3, and S4 simultaneously. But C1 is currently unvalidated — detectors correctly flag fewer than half of retracted papers — so the same confounder that could negate the harm is itself an evidence gap. **Investable insight:** fund universal-adoption pre-publication provenance/screening infrastructure plus an independent randomized evaluation of its real-world catch rate. That is the action that most *reduces* the harm, which for a harm map is the investable insight.

**The front of the chain is over-counted by two confounders (C4, C5), shrinking the AI-attributable fraction.** S2's headline numbers conflate three populations: AI-fabricated fraud, legitimate AI language-polishing (the 13.5%-of-abstracts figure is mostly this), and pre-LLM paper-mill output now caught by better detection (C5 — the retraction surge partly reflects more looking, not more fraud). The contamination is real and well-evidenced as a phenomenon, but the *AI-fraud-attributable slice* is not cleanly isolated. This is why S2 keeps gap=1 despite Strong evidence: the evidence is Strong that the literature is polluted, not that AI fraud is the measured cause of a specified fraction.

## Key confounders table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| Scientific self-correction (peer review, retraction, STM Integrity Hub, detector industry) | S2, S3, S4 | If the integrity apparatus quarantines fraud faster than it accumulates, polluted literature need not propagate or erode trust — and visible correction can reinforce trust. This is the candidate chain-negating damper. | Partially. The apparatus is documented (STM Hub ~125k papers/mo, ~1k intercepts/mo), but its real catch rate is unvalidated — detectors flag <50% of retracted papers, so its sufficiency is unproven in both directions. |
| Trust-attribution problem (politicization + COVID) | S4 (S3→S4) | The measured trust decline is attributed to political polarization and the pandemic, not AI fraud. This severs the chain's terminal causal link rather than weakening it. | No. No survey isolates AI-fraud's contribution; Pew/PNAS analyses attribute the decline to confounders. The AI-fraud→trust effect is unmeasured and possibly negligible. |
| Detection arms race (LLMs power both fraud and defense) | S2, S3 | The same models that cheapen fraud also power image forensics, tortured-phrase screeners, and provenance tools. Net effect on contamination is indeterminate and could be negative (cleaner literature) if defenders win. | No. No study nets fraud-production against detection-improvement; the sign of the net effect is unestablished. |
| Legitimate AI assistance over-counts harm | S2 | The 13.5%-of-2024-abstracts excess-vocabulary signal is mostly legitimate language polishing by honest (often non-native-English) authors, not fabrication. Using it as a fraud proxy inflates the harm. | No. Kobak et al. explicitly detect AI assistance generally, not fraud; the method cannot separate polishing from fabrication. |
| Better-detection artifact | S2 | Part of the retraction surge reflects improved detection and back-catalog cleanup (e.g., Hindawi's bulk action), i.e., more *looking*, not necessarily more *fraud*. Rising retractions over-count the trend. | Partially. Some analyses note detection improvements, but no decomposition separates "more fraud" from "more detection" in the retraction counts. |

## Design flags

- **C2 (attribution) is the terminal-link killer; C1 (self-correction) is the chain-negating damper.** They are distinct failure modes: C2 says the harm doesn't reach trust; C1 says the harm may be absorbed before it propagates. Both must hold for the feared end-state to materialize, and neither is currently evidenced to hold.
- The chain is best modeled as **front-loaded**: S1→S2→S3 is a well-evidenced *contamination* story (achievable severity = Large), while S3→S4 is an unevidenced, counter-attributed *trust-collapse* story. The investable insight attaches to the front (mitigate contamination), not the back (which is unmeasured).
- C1 (self-correction) is a cross-ToC confounder shared with any "AI literature pollution / synthesis-fabrication" harm chain — the question "does the integrity apparatus scale faster than the fraud?" recurs and is the single highest-value measurement gap across these harm ToCs.
