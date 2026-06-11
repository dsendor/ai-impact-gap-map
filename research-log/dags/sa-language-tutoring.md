# Causal DAG — AI Low-Resource-Language Tutoring → Learning Outcomes → Reduced Inequality (South Africa)

*Skeptical review Check 6. Map instance: south-africa. ToC id 12. Reviewer: skeptic-subagent (claude-fable-5).*

Two evidence cliffs, not one. Step 1 (generic AI-tutoring efficacy) is reclassified **distant** for the SA need — it was evidenced in English-medium *math* (Ghana Rori) and Global-North English literacy, neither of which bears on isiZulu/isiXhosa/Sepedi early-grade reading. So the chain has **no usable evidence at either end of the mechanism it actually depends on**: Step 2 (in-language NLP) is None, and the Step 1 evidence that was supposed to carry the front of the chain does not transfer.

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["S1: AI tutoring improves<br>learning outcomes<br>(English math/literacy,<br>Ghana/India/Global-North)"]
        S2["S2: AI can teach IN<br>isiZulu/isiXhosa/Sepedi<br>(low-resource-language<br>NLP adequate)"]
        S3["S3: Under-served learners<br>can access + use the tool<br>(devices, connectivity)"]
        S4["S4: At scale in SA classrooms<br>AI mother-tongue tutoring<br>produces real gains<br>(teacher integration holds)"]
        S5["S5: Learner gains reduce<br>SYSTEMIC educational<br>inequality in SA"]
    end

    subgraph Confounders
        C1["C1: Low-resource-language<br>NLP data scarcity<br>(morphology, no corpora)"]
        C2["C2: Device + connectivity<br>divide (rural q1-3)"]
        C3["C3: Teacher capacity<br>weakest in target schools"]
        C4["C4: Structural inequality<br>drivers (poverty, quintile<br>funding, infrastructure)"]
        C5["C5: Language/construct<br>mismatch of source evidence<br>(math+English ≠ MT literacy)"]
    end

    S1 -.->|"DISTANT ❌ — does not transfer"| S2
    S2 ==>|"NONE ❌"| S3
    S3 ==>|"SPECULATIVE ❓"| S4
    S4 ==>|"SPECULATIVE ❓"| S5

    C5 -.->|"validity modifier"| S1
    C5 -.->|"validity modifier"| S4
    C1 -.->|"confounder"| S2
    C2 -.->|"confounder"| S3
    C2 -.->|"widens gap"| S5
    C3 -.->|"confounder"| S4
    C4 -.->|"confounder"| S5
    C4 -.->|"confounder"| S4

    style S1 fill:#c0392b,color:#fff
    style S2 fill:#c0392b,color:#fff
    style S3 fill:#d4652a,color:#fff
    style S4 fill:#d4652a,color:#fff
    style S5 fill:#c0392b,color:#fff
```

Node colors: S1 red — the global efficacy evidence is rated None *for this need* once the distant-transfer cap and construct mismatch are applied (it remains real evidence for English math tutoring, just not for SA mother-tongue literacy). S2 red (None), S3/S4 orange (Speculative), S5 red (None).

## What the DAG reveals

**The chain has no load-bearing evidence anywhere on its critical path.** The linear narrative reads as "strong front (S1) → weak middle (S2) → recoverable end." The DAG dissolves that comfort. C5 (language + construct mismatch) is a *validity modifier* that reaches back into S1 and forward into S4: the Ghana/India/UK evidence was generated on a *different construct* (procedural math, English-medium) than the SA target (mother-tongue early-grade reading). Once C5 is drawn, S1 stops being a green anchor and becomes red for the purpose of this ToC. The chain is not "strong-then-weak"; it is **weak-at-both-ends with a None in the middle.** There is no high-confidence sub-chain to retreat to — the standard tiered-impact escape hatch is closed here.

**The bottleneck is a two-front capability + access gap, and C2 can invert the chain's own goal.** C1 (no isiZulu/isiXhosa corpora, agglutinative morphology) gates S2; C2 (10% rural vs 66% urban connectivity) gates S3. C2 is not merely a weakening confounder — it is **sign-flipping**: an effective tool delivered over the existing device/connectivity gradient reaches already-advantaged learners first, so a working tool can *increase* the inequality the ToC exists to reduce (dashed "widens gap" arrow C2→S5). The endpoint the chain promises is the outcome its own access structure most threatens.

**Investable insight — fund the foundation, not the deployment.** Two interventions clear two confounders each. Funding open isiZulu/isiXhosa/Sepedi corpora, speech, and tutoring-grade models (attacking C1) is the only thing that can ever lift S2 off None — and it is a precondition for any later S4 evaluation having something real to evaluate. A local Funda-Wande-style RCT of an in-language AI literacy tool (attacking the S4 evidence void and testing C3/C5) is the only artifact that converts S4 from Speculative to measured. **Do not fund tutor deployment now**: with S2 at None, deployment capital buys an English-trained tool failing in isiZulu and an access gradient that widens the gap. The defensible action is SA-language NLP/data infrastructure (SADiLaR-adjacent) plus one rigorous in-language efficacy trial — roughly $5–20M in-country, against ~$0 currently spent proving AI tutoring works in any SA language. This is a Promising-thesis / weak-chain signal, not Ready-to-fund.

## Key Confounders Table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| C1 — Low-resource-language NLP data scarcity | S2 | No tutoring-grade isiZulu/isiXhosa/Sepedi corpora; agglutinative morphology + scarce data mean models can't reliably read/generate/assess in-language. Gates the whole mechanism. | No. SADiLaR + UCT 2026 LLM effort are building it; tutoring-grade capability does not yet exist. |
| C2 — Device + connectivity divide | S3, S5 | 10% rural vs 66% urban internet; poorest q1-3 are smartphone-only or device-less. Sign-flipping: a working tool reaches advantaged learners first and can *widen* inequality. | No. No SA AI-tutoring study measures differential access effects on the inequality endpoint. |
| C3 — Teacher capacity weakest in target schools | S4 | AI gains are largest when complementing competent teaching (Funda Wande: coaching is the active ingredient); SA's weakest schools have the weakest teachers, so the complement is absent where need is highest. | Partially. Funda Wande shows coaching drives gains, but no AI-tutor variant has been tested. |
| C4 — Structural inequality drivers | S4, S5 | Inequality is bimodal/structural (poverty, quintile funding, infrastructure) and persists despite pro-poor spending; learner-level gains need not aggregate into a narrowed systemic gap. | No. The S5 attribution is unestablished; structural drivers are uncontrolled by any tutoring intervention. |
| C5 — Language/construct mismatch of source evidence (validity modifier) | S1, S4 | The carried-in efficacy (Rori = English *math*; Mindspark = English/math; UK = English literacy) is a different construct from SA mother-tongue *reading*. Invalidates the assumption that S1 evidence transfers. | No. This is the transferability error the chain originally made by tagging S1 "adjacent." |

## Design flags

- **S1 is not on the high-confidence backbone for this ToC.** It is real evidence for a *different* claim (English math tutoring works). Under the transferability rule it is **distant** for SA mother-tongue literacy and capped at Speculative — and given the construct mismatch (math, not reading) it carries effectively None for the literacy mechanism. The DAG draws S1→S2 as a distant dashed edge, not a thick chain link, to make this explicit.
- **No tiered-impact retreat exists.** Unlike most chains where Steps 1–2 deliver Large for someone, here the only honestly-evidenced node is "AI math tutoring works in English elsewhere," which delivers nothing to the SA mother-tongue-literacy beneficiary. achievable_impact_scale should be **Small**, not Moderate.
- **C2 is a cross-cutting equity confounder** likely shared with every SA edtech/digital-delivery ToC on this map — a candidate map-level confounder.
