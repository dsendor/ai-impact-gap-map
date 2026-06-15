# Causal DAG: AI Math & Proof Assistance → Verified Mathematics → Stronger Foundations for Science

*Skeptical-review Check 6 artifact. Reviewer: skeptic-subagent (claude-fable-5). Reviewed June 2026.*

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["S1: AI achieves elite<br>competition-grade math<br>(IMO gold, Lean-verified)"]
        S2["S2: AI proof assistants<br>verify/formalize math<br>dramatically faster"]
        S3["S3: Capability transfers to<br>OPEN research-level math<br>(well-posed problems)"]
        S4["S4: Larger verified body<br>improves rigor &<br>reproducibility"]
        S5["S5: 'Stronger foundations<br>for science' — measurable,<br>attributable end state"]
    end

    subgraph Confounders
        C1["C1: Benchmark math ≠<br>open theory-building<br>(autonomous research)"]
        C2["C2: Lab-reported /<br>non-public tools &<br>contested results"]
        C3["C3: Proof-assistant<br>adoption bottleneck<br>(most mathematicians<br>don't use Lean/Coq)"]
        C4["C4: Verification ≠<br>discovery (rigor on<br>KNOWN results ≠ new math)"]
        C5["C5: Multi-causal,<br>multi-decade lag in<br>science (compute, funding,<br>instruments, theory)"]
    end

    S1 ==>|"STRONG ✅"| S2
    S2 ==>|"MODERATE ⚠️"| S3
    S3 ==>|"MODERATE ⚠️"| S4
    S4 ==>|"SPECULATIVE ❓"| S5

    %% S5 is also a validity modifier: its unattributability conditions the whole chain's claim to "matter"
    S5 -.->|"NONE ❌ (validity modifier)"| S1
    S5 -.->|"NONE ❌ (validity modifier)"| S2
    S5 -.->|"NONE ❌ (validity modifier)"| S3
    S5 -.->|"NONE ❌ (validity modifier)"| S4

    C1 -.->|"confounder"| S3
    C1 -.->|"confounder"| S4
    C2 -.->|"confounder"| S1
    C2 -.->|"confounder"| S3
    C3 -.->|"confounder"| S2
    C3 -.->|"confounder"| S4
    C4 -.->|"confounder"| S4
    C4 -.->|"confounder"| S5
    C5 -.->|"confounder"| S5

    style S1 fill:#2d8a4e,color:#fff
    style S2 fill:#c9a227,color:#fff
    style S3 fill:#c9a227,color:#fff
    style S4 fill:#d4652a,color:#fff
    style S5 fill:#c0392b,color:#fff
```

## What the DAG reveals

**The chain has TWO break points, not one — and they are different in kind.** The linear narrative reads as one long ramp from IMO gold to "foundations for science." The DAG separates a *capability* question (Steps 1→3: can AI do research-grade math?) from an *attribution* question (Steps 4→5: does more verified math measurably strengthen science?). These do not share confounders and cannot be closed by the same investment. Steps 1→3 are an empirical question that money + benchmarks are now actively resolving. Step 5 is a measurement-impossibility, not a funding gap — no study closes it because there is no metric that isolates mathematics' (let alone AI-math's) marginal contribution to scientific progress across a multi-decade lag (C5). Conflating them is the original chain's core error.

**The evidence bottleneck moved between research-time and review-time — and that itself is the finding.** The researcher rated Step 3 Speculative on an "early 2026" snapshot: zero FrontierMath Open Problems solved, sub-17% on the broader benchmark, counter-signals (AlphaEvolve 23/67, Erdős claims) discounted as lab-reported/non-public. As of June 2026 that snapshot is stale: GPT-5.4 Pro scored 38% on FrontierMath Tier 4 (research-level), 42% of Tier 4 problems have been solved at least once, and Epoch AI **independently verified** an AI solution to a genuinely open problem unsolved since 2019. AlphaEvolve's 23/67 is now a peer-reviewed paper (arXiv 2511.02864) with Quanta coverage, co-authored by Tao and Gómez-Serrano — no longer "contested/non-public." This pulls the *transfer-to-well-posed-research-problems* link up to Moderate. **But it does not touch C1:** solving isolated, self-contained open problems is not autonomous theory-building, and the expert community is openly split (Tao sees collaboration; Hamkins calls AI usefulness "basically zero" for his research). The transfer to open-ended research mathematics — synthesizing a literature, forming new conjectures, building theory — remains unproven. Investable insight: a **longitudinal/RCT-style study of AI-assisted vs. unassisted research-math output** (a "FrontierMath for research workflows") is still the highest-leverage gap, because the benchmark wins measure problem-solving, not research productivity, and no funder is measuring the latter.

**Step 5 is a validity modifier, not a terminal node — and it is unattributable, so it removes itself from the investable story.** "Stronger foundations for science" is drawn with dashed NONE arrows into every upstream step because it is the implicit justification the whole chain leans on, yet it can never be cleanly measured or credited to AI math (C4 + C5). The honest move is to amputate Step 5 from the investment case entirely and anchor any funding to the Steps 2–3 sub-chain (verification + research-transfer measurement), whose value is real and bounded.

## Key Confounders Table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| C1: Benchmark/well-posed math ≠ open theory-building | 3, 4 | FrontierMath/contest problems are self-contained with known answers; research requires literature synthesis and new-conjecture formation. Tier 4 gains and a verified open-problem solve do NOT demonstrate autonomous theory-building, which expert consensus still calls out of reach. | No. Benchmarks deliberately use well-posed problems; no benchmark measures open-ended theory construction. |
| C2: Lab-reported / non-public tools, contested results | 1, 3 | Several headline results came from the labs that built them with best tools non-public, inviting Evidence-Level overstatement. **Partially neutralized at review-time:** AlphaEvolve is now peer-reviewed (2511.02864) and Epoch AI independently verified an open-problem solve — but Harmonic/Math Inc. flagship tools remain commercial/non-public. | Partially. Independent verification now exists for some results; commercial systems still opaque. |
| C3: Proof-assistant adoption bottleneck | 2, 4 | Most working mathematicians do not use Lean/Coq; the human/cultural cost of formalization is a bottleneck AI does not by itself remove. Caps how much "more verified math" actually reaches the literature. | No. Adoption is a sociological barrier outside the cited capability evidence. |
| C4: Verification ≠ discovery | 4, 5 | Formal verification raises rigor/reproducibility of KNOWN results; a more-rigorous proof of an existing theorem does not generate the NEW mathematics science needs. Breaks the "more verified math → better science" inference. | No. The rigor literature (Avigad/CACM) argues assurance, not downstream scientific output. |
| C5: Multi-causal, multi-decade lag in science | 5 | **Validity modifier / unattributable end state.** Scientific progress depends on instrumentation, compute, funding, talent, and theory simultaneously; the math→science feedback loop is decades long. No metric isolates mathematics', let alone AI-math's, marginal contribution. Step 5 can never be cleanly attributed to AI. | No — and structurally cannot be with current methods. This is a measurement impossibility, not a data gap. |

## Design flags

- **Step 5 flagged as validity modifier + unattributable end state** (per Check 5). It should be amputated from the investment case, not funded.
- **The chain should branch, not run linearly:** Steps 1→2→3 (capability/verification) and Step 4→5 (downstream scientific impact) are governed by disjoint confounder sets and should be assessed as two sub-theses.
- **Cross-ToC overlap:** C2 (lab-reported/non-public results) and the benchmark-vs-real-world gap (C1) recur across most AI-for-Science capability ToCs; the autoformalization-tooling investable insight may overlap with verification/reproducibility ToCs elsewhere in the map.
- **Time-sensitivity flag:** Step 3's evidence level is moving fast (Speculative→Moderate inside one review cycle). Any "Needs Evidence" rating here has a short half-life and should be re-checked each batch.
