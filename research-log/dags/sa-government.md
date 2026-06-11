# Causal DAG: AI Government Service Delivery → Reduced Queues & Leakage → Citizen Trust

*Skeptical-review Check 6 artifact. Map: south-africa. Reviewer: skeptic-subagent (claude-fable-5). BENEFIT chain — node colors track evidence that each causal link delivers. The chain is gated by a chain-spanning institutional validity modifier (state-IT capacity, S4) and severed at the terminal link (S5) by a structural-corruption confounder. Two of the five steps carry the worst possible color.*

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["Step 1: SARS ML/AI risk &<br>fraud-detection models lift<br>compliance revenue / cut outflows"]
        S2["Step 2: SASSA biometric +<br>credit-bureau checks cut<br>grant leakage w/o over-exclusion"]
        S3["Step 3: Home Affairs automation<br>+ booking (BABS) cuts<br>queues & turnaround at scale"]
        S4["Step 4: SA state has IT /<br>procurement capacity to run<br>these reliably at scale"]
        S5["Step 5: Faster, cleaner, lower-<br>leakage delivery rebuilds<br>citizen trust in the state"]
    end

    subgraph Confounders
        C1["Structural corruption /<br>state capture<br>(trust gated by grand graft)"]
        C2["State-IT & procurement<br>collapse (SITA systemic risk,<br>41/72 ICT projects failed)"]
        C3["Agency self-reporting /<br>no independent counterfactual<br>(SARS, SASSA, DHA mark own work)"]
        C4["Identity-verification &<br>data-quality layer<br>(SRD flaw was non-AI)"]
        C5["Digital exclusion<br>(connectivity, devices,<br>literacy gap)"]
    end

    S1 ==>|"MODERATE ⚠️"| S2
    S2 ==>|"SPECULATIVE ❓"| S3
    S3 ==>|"SPECULATIVE ❓"| S5
    S4 -.->|"NONE ❌ (gates all)"| S1
    S4 -.->|"NONE ❌"| S2
    S4 -.->|"NONE ❌"| S3

    C1 -.->|"severs link"| S5
    C2 -.->|"gates deployment"| S1
    C2 -.->|"gates deployment"| S2
    C2 -.->|"gates deployment"| S3
    C3 -.->|"inflates"| S1
    C3 -.->|"inflates"| S2
    C3 -.->|"inflates"| S3
    C4 -.->|"is the real fix"| S2
    C5 -.->|"shifts who benefits"| S3
    C5 -.->|"shifts who benefits"| S5

    style S1 fill:#c9a227,color:#fff
    style S2 fill:#d4652a,color:#fff
    style S3 fill:#d4652a,color:#fff
    style S4 fill:#c0392b,color:#fff
    style S5 fill:#c0392b,color:#fff
```

## What the DAG reveals

**Step 4 is not a downstream step — it is a validity modifier that conditions the entire chain, and it is rated None.** The linear chain lists "state has the IT capacity to run this reliably" as step 4, between Home Affairs and the trust endpoint, as though it were one more sequential link. It is not. State-IT capacity gates whether *any* upstream deployment (S1, S2, S3) actually runs at population scale — drawn here with dashed arrows back into S1–S3. And the evidence is not merely weak: the Auditor-General declared SITA a systemic risk after 41 of 72 ICT projects worth R12.1bn failed, with a 54% executive vacancy rate and no permanent CIO for three-plus years. This is the single most important structural anomaly the linear chain hides: the chain's most load-bearing condition (everything depends on it) carries its worst evidence score (None) and is a non-AI institutional/capital problem. SARS is the lone existence-proof that a *well-run* SA agency can deploy data/AI reliably — but SARS is the exception that proves the rule, not evidence that the backbone is sound.

**The terminal link (S5) is severed by structural corruption (C1), not weakened — and this is the chain's defining failure.** Every e-government→trust study the research cites (China, Indonesia, US/NJ, and the broader emerging-economy literature) routes the effect through a single mediator: *perceived integrity / reduced corruption*. That mediator is exactly what South African state capture destroys. 92% of South Africans say government handles corruption worst of 38 Afrobarometer countries; trust in Parliament, police and the ruling party is at record lows; the distrust is driven by grand corruption, ministerial graft and impunity — not by counter queues. C1 cuts the S3→S5 arrow entirely: a shorter Home Affairs queue does not touch the cause of the trust deficit. The harm that is *measurable* (efficiency) and the outcome that is *claimed* (trust) are connected by an imported mechanism that SA conditions sever. No SA study links service-delivery efficiency to institutional trust; the link is None, not Speculative.

**Agency self-reporting (C3) is a shared confounder that inflates the front of the chain — including the one "strong" link.** Every positive number in S1–S3 is marked by the deploying agency: SARS's R444bn "prevented outflows" and R304bn compliance revenue come from its own annual-report presentation to Parliament; SASSA's fraud-reduction and Home Affairs' "66.7% turnaround cut" are agency-reported with no independent before/after counterfactual. The same confounder touches three steps, which is why no single step earns better than Moderate. **Investable insight (singular, because C3 spans S1–S3):** the highest-leverage underfunded action is independent in-country measurement — a quasi-experimental evaluation (J-PAL Africa, Stellenbosch/UCT/Wits) that isolates (a) whether AI-driven detection and automation actually reduce leakage and waiting time versus status quo, and (b) whether any such gain moves trust given the corruption baseline — paired with hardening the identity-verification/data-quality layer (C4) that the SRD case exposed as the real, non-AI vulnerability. That specific gap is well under $100M and is essentially unfunded, while billions flow to deployment through SITA.

## Key confounders table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| Structural corruption / state capture | S5 (S3→S5) | Citizen trust is gated by grand corruption, accountability and impunity. The e-gov→trust mechanism runs through perceived integrity — precisely what state capture severs. This cuts the terminal link, it does not weaken it. | No. No SA study links service-delivery efficiency to institutional trust; Afrobarometer attributes the trust deficit to corruption, not counter efficiency. |
| State-IT & procurement collapse (SITA) | S1, S2, S3 (validity modifier) | Deployment reliability — not model quality — gates whether any upstream AI runs at scale. AG declared SITA a systemic risk; 41/72 ICT projects (R12.1bn) failed; 54% exec vacancy. A non-AI institutional/capital bottleneck better AI cannot fix. | No. The dysfunction is the documented current state; SARS is the only counter-example, and it is a self-contained, well-governed agency. |
| Agency self-reporting / no counterfactual | S1, S2, S3 | Every efficiency and leakage figure is reported by the deploying agency with no independent control group. SARS gains also reflect post-state-capture rebuilding and enforcement, not AI alone — the marginal AI effect is not isolated. | No. No independent evaluation isolates the AI contribution at any of the three agencies. This is the core Needs-Evidence gap. |
| Identity-verification & data-quality layer | S2 | The headline SRD fraud was exposed by two Stellenbosch students querying a public portal — the binding vulnerability was weak verification/data hygiene, not absence of AI. Biometrics may relocate, not eliminate, the fraud/exclusion trade-off. | No. The fix is a data/identity layer, not a model; biometric rollout's net effect on leakage (vs. wrongful exclusion of ~28M) is unevaluated. |
| Digital exclusion | S3, S5 | Online booking and digital-ID channels assume connectivity, devices and literacy many grant recipients lack, so efficiency gains accrue to the already-served and may worsen *perceived* fairness — pushing S5 the wrong way. | No. No equity-of-access evaluation; "who benefits" shifts to urban/banked/connected users. |

## Design flags

- **S4 is a validity modifier, not a sequential step** — modeled with dashed arrows into S1–S3 rather than as a terminal link. It is the chain's most load-bearing condition and carries its worst evidence (None). This is the structural anomaly the linear narrative obscures.
- **C1 (structural corruption) severs the terminal link; C2 (state-IT collapse) gates the operational middle.** Two distinct chain-negating failure modes: even if deployments worked (defeating C2), the trust endpoint still fails (C1); even if trust could follow efficiency (defeating C1), the deployments don't reliably run (C2). Both must be defeated for the full chain to deliver, and neither is currently evidenced to be.
- **C3 (self-reporting) is a cross-step confounder shared across all three deployment agencies** — the question "does an independent counterfactual exist?" recurs at S1, S2 and S3 and is the single highest-value measurement gap in the chain. It is also a likely cross-ToC confounder for any SA "AI in public-sector delivery" chain.
- Transferability: every S5 source is **distant** (e-gov→trust via perceived integrity, a mediator SA state capture severs). Estonia/India e-gov is *distant* for SA state capacity, not adjacent — see review JSON.
