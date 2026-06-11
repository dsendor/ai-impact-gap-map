# Causal DAG: AI Weather & Climate Modeling → Better Forecasts → Disaster Resilience

*Skeptical-review Check 6 artifact. Reviewer: skeptic-subagent (claude-fable-5).*

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["Step 1: AI models match/beat<br>physics NWP at ~1000x lower cost"]
        S2["Step 2: AI improves extreme-event<br>forecasts (tracks, lead time)"]
        S3["Step 3: Met agencies adopt AI<br>forecasts into warning workflows"]
        S4["Step 4: Forecasts become warnings<br>that reach exposed people (last mile)"]
        S5["Step 5: Acted-on warnings cut<br>mortality/damage — attributable to AI"]
    end

    subgraph Confounders
        C1["Last-mile dissemination<br>+ warning governance<br>(non-AI, institutional)"]
        C2["AI–NWP attribution<br>(benefit delivered by<br>conventional NWP + governance)"]
        C3["Tail/extreme intensity<br>+ gray-swan generalization<br>(spectral bias)"]
        C4["ERA5/ECMWF training<br>circularity (skill inherited<br>from physics system)"]
        C5["Climate-change distribution<br>shift erodes training data"]
    end

    S1 ==>|"STRONG ✅"| S2
    S2 ==>|"MODERATE ⚠️"| S3
    S3 ==>|"MODERATE ⚠️"| S4
    S4 ==>|"SPECULATIVE ❓"| S5

    C1 -.->|"confounder"| S4
    C1 -.->|"confounder"| S5
    C2 -.->|"confounder"| S5
    C2 -.->|"confounder"| S2
    C3 -.->|"confounder"| S2
    C3 -.->|"confounder"| S5
    C4 -.->|"confounder"| S1
    C4 -.->|"confounder"| S2
    C5 -.->|"confounder"| S2
    C5 -.->|"confounder"| S5

    style S1 fill:#2d8a4e,color:#fff
    style S2 fill:#c9a227,color:#fff
    style S3 fill:#c9a227,color:#fff
    style S4 fill:#d4652a,color:#fff
    style S5 fill:#c0392b,color:#fff
```

## What the DAG reveals

**The chain has two distinct breaks, not one.** Linear narration hides that Steps 1–3 (AI forecast skill → adoption) and Steps 4–5 (warning → lives saved) are governed by entirely different causal regimes. Steps 1–3 are technical and AI-driven; Steps 4–5 are institutional and AI-irrelevant. Confounder C1 (last-mile dissemination + warning governance) sits squarely on the S4→S5 transition and is **chain-negating**: in the 2021 Luxembourg flood (NHESS 2026) and the Jan-2026 Southern Africa floods, accurate forecasts existed and were *not* converted into timely acted-on warnings. Better AI forecasts feeding a broken last mile produce zero marginal resilience. This is where the chain breaks, and AI is not the lever.

**The attribution confounder (C2) collapses the AI-specific end-state claim.** The ~6x mortality reduction and ~30% damage reduction from early-warning systems are real but are delivered by the *system as a whole* — conventional NWP plus dissemination plus governance. C2 affects both S2 and S5: no published evaluation isolates the marginal lives-saved attributable to AI models specifically, and governance/political-development independently predicts flood-mortality reductions (Nature Communications 2025). Step 5's claim "with the incremental gain attributable to AI" is therefore not merely weak evidence — it is **unmeasured and near-unmeasurable**, because the counterfactual (same warning system, physics-only forecasts) is not isolable in field outcomes. This downgrades Step 5 from Speculative to **None** on the AI-specific marginal-benefit claim.

**Shared confounder C3 (tail/extreme intensity) undercuts the value of the strongest links exactly where it matters.** AI's headline skill (Step 1, Strong) is averaged over 1,380 routine targets. C3 shows AI systematically underpredicts cyclone peak intensity and fails on out-of-distribution gray-swan storms (PNAS 2025) — and physics models still beat AI on record-breaking extremes (Science Advances 2025). The events that drive disaster losses are precisely the tails where AI's advantage is weakest or negative. **Investable insight:** the high-leverage gap is not another foundation model. It is (a) last-mile dissemination + response capacity for the ~2B uncovered people, predominantly Global-South flood- and cyclone-exposed populations (EW4All pillars 3–4, near-zero AI-native capital), and (b) a quasi-experimental evaluation isolating whether AI-forecast skill changes warning *outcomes* — the missing attribution evidence that would justify or refute every dollar spent upstream.

## Key Confounders Table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| Last-mile dissemination + warning governance | S4, S5 (S4→S5) | Forecasts only save lives if they reach people and trigger action. Documented disasters had accurate forecasts and still failed at the procedural/institutional warning step. Chain-negating. | No. The cited disaster outcome data is for warning systems broadly; no AI study addresses the dissemination layer. |
| AI–NWP attribution | S2, S5 | The mortality/damage benefits are delivered by conventional NWP + governance. AI's marginal contribution to *outcomes* is unmeasured and the counterfactual is not isolable in the field. | No. No evaluation isolates AI-specific lives-saved; governance independently predicts outcomes (Nat Commun 2025). |
| Tail/extreme intensity + gray-swan generalization | S2, S5 | AI underpredicts peak cyclone intensity and fails on out-of-distribution storms — the exact events driving disaster losses. Spectral bias + generalization error, not just data imbalance. | Partially. PNAS 2025 and Science Advances 2025 document the failure; operational bias-correction is early-stage. |
| ERA5/ECMWF training circularity | S1, S2 | AI models are trained on ECMWF ERA5 reanalysis and benchmarked against ECMWF systems, so their skill is partly inherited from the physics system. AI is not independent of NWP; it cannot replace the observation+assimilation backbone. | Partially. Acknowledged in the literature; reframes "AI beats NWP" as "AI distills NWP cheaply," which is still real value but not independence. |
| Climate-change distribution shift | S2, S5 | Warming shifts the hazard distribution, eroding the relevance of historical training data exactly for the future extremes the chain cares about. | No. Models are trained on historical reanalysis; out-of-distribution future extremes are unaddressed. |

## Design flags

- **S4 and S5 are arguably a single institutional sub-system, not two AI-conditioned chain steps.** The chain's real ambition (resilience for the uncovered Global South) lives entirely in this non-AI sub-system. The AI sub-chain (S1–S3) terminates in value for already-served, well-resourced met services.
- **C4 (circularity) is a validity modifier on Step 1's "Not a Gap" framing**, not a chain-breaker: it does not negate the cost/skill win, but it does mean Step 1 is "no remaining *gap*" only in the narrow medium-range-skill sense — AI has not removed dependence on the physics-based observation/assimilation system it is trained on.
- Cross-ToC overlap: the last-mile/governance confounder (C1) and the attribution confounder (C2) are likely shared with any "AI prediction → real-world protective action → lives saved" ToC (e.g. diagnostics, famine early warning).
