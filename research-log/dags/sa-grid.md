# Causal DAG — AI Grid Management → Reduced Load-Shedding Impact → Economic Stability

*Map instance: south-africa. Built as Check 6 of the skeptical review. Linked from `theories_of_change.dag_page`.*

This DAG formalizes a chain that the linear narrative makes look like a clean four-step causal sequence. The graph exposes the reality: the only load-bearing transition in the chain (S2→S3, "deployed AI actually reduces load-shedding") is gated by a confounder — **generation capacity** — that AI cannot move, and that same confounder is what actually produced the observed outcome. AI sits *beside* the causal pathway, not on it.

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["S1: AI grid tools work<br>(demand forecasting +<br>predictive maintenance)"]
        S2["S2: Eskom/NTCSA deploy<br>AI at fleet scale in<br>operational workflows"]
        S3["S3: Deployed AI materially<br>reduces load-shedding<br>frequency & impact"]
        S4["S4: Reduced load-shedding<br>→ economic stability<br>(GDP, confidence)"]
    end

    subgraph Confounders
        C1["C1: Generation capacity<br>& plant availability<br>(the megawatt shortfall)"]
        C2["C2: Governance, capital,<br>maintenance backlog,<br>coal-fleet age"]
        C3["C3: Rooftop-solar boom<br>(~6 GW, tax-rebate /<br>self-supply driven)"]
        C4["C4: Sensor/condition-data<br>scarcity on the aged fleet<br>(reverse causality)"]
        C5["C5: Transferability —<br>grid-AI evidence is from<br>young, data-rich US/EU/CN fleets"]
    end

    S1 ==>|"MODERATE ⚠️"| S2
    S2 ==>|"SPECULATIVE ❓"| S3
    S3 ==>|"SPECULATIVE ❓"| S4

    C1 -.->|"NEGATES"| S3
    C1 -.->|"NEGATES"| S4
    C2 -.->|"NEGATES"| S2
    C2 -.->|"NEGATES"| S3
    C3 -.->|"confounder<br>(real driver)"| S3
    C4 -.->|"validity modifier"| S1
    C4 -.->|"validity modifier"| S2
    C5 -.->|"validity modifier"| S1
    C5 -.->|"validity modifier"| S2

    style S1 fill:#c9a227,color:#fff
    style S2 fill:#d4652a,color:#fff
    style S3 fill:#d4652a,color:#fff
    style S4 fill:#c9a227,color:#fff
```

## What the DAG reveals

**The binding confounder (C1, generation capacity) attacks the exact step the chain depends on, and AI cannot touch it.** In a linear narrative, S2→S3 reads as "we deployed the tool, so the problem shrank." The DAG shows C1 (the megawatt shortfall) feeding *directly* into S3 as a chain-negating confounder. Load-shedding is, by definition, demand exceeding available supply; AI demand-forecasting and load-shedding-scheduling apps re-allocate a shortage more precisely but add zero supply. A forecast of a shortfall does not shrink the shortfall. The S2→S3 arrow is therefore not "Speculative because we lack data" — it is **structurally weak: the mechanism through which AI would reduce load-shedding does not exist for the dominant cause of load-shedding.** This is the single most important thing the DAG exposes that the linear chain hides.

**C1 and C3 are not just confounders — they are the actual cause of the observed outcome, making the chain a textbook attribution trap.** The real-world data the chain points to (335 → 83 → ~12 cut-days, 2023→2025; EAF ~45-55% → ~65%; 280 consecutive clear days by Feb 2026; SAPVIA ~6.1 GW private rooftop solar) was produced by C1 (Generation Operational Recovery Plan: hands-on maintenance, OEM repairs, EAF recovery) and C3 (tax-rebate-driven solar), with Eskom's AI still at ~200 pilots throughout. The chain borrows the *credibility* of a real, large, well-evidenced outcome (S4: load-shedding↓→economy↑, SARB ~1.8pp, R2.8tn) and silently attributes it to AI. Strip C1 and C3 out and the AI-attributable reduction in load-shedding hours is unmeasured and, on the timeline, negligible. **No study isolates an AI-attributable load-shedding reduction in South Africa, and the counterfactual (same maintenance + same solar, no AI) produces essentially the same outcome.**

**The one place AI is genuinely on the causal path (S1→S2, predictive maintenance lifting EAF at the margin; DER orchestration) is gated by C4 and C5 — the same neglect and foreignness it is meant to overcome.** AI predictive-maintenance models need dense sensor/condition data the aged, under-maintained coal fleet often lacks (C4: the tool's value is gated by the very neglect it targets — reverse causality). And the evidence that the tool works at all (35-50% downtime reductions, 400+ models on US fleets) is from young, data-rich, well-governed US/EU/China fleets (C5). So even the salvageable niche carries an adjacent-to-distant transferability discount and a data-readiness precondition. **Investable insight:** the only defensible, narrow AI play is (a) predictive-maintenance analytics embedded inside the Generation Operational Recovery Plan to squeeze a few EAF points from the existing fleet, and (b) DER/rooftop-solar orchestration (DERMS/VPP) software to integrate the ~6 GW already on roofs — but both are downstream, marginal, and pre-conditioned on Eskom sensorizing its fleet and curating data first. This is not a fundable "AI ends load-shedding" thesis; it is a small efficiency add-on that only pays off after the non-AI capital (R320B Eskom infrastructure, R400B grid expansion, $25B transmission program) has done the real work.

## Key Confounders Table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| C1 — Generation capacity & plant availability (megawatt shortfall) | S2→S3, S3→S4 | The binding constraint. Load-shedding is supply < demand; AI optimizes around a shortage but adds no megawatts. The chain's "AI reduces load-shedding" mechanism does not exist for the dominant cause. | No. No SA evidence isolates an AI-attributable MW or load-shedding-hour effect; the observed recovery is credited by Eskom to physical maintenance. |
| C2 — Governance, capital, maintenance backlog, coal-fleet age | S2, S3 | Institutional bottlenecks. A better forecast of a breakdown does not prevent it without spares, skills, and money to act. Eskom's debt/governance crisis and fleet age are non-algorithmic. | No. These are systemic/institutional barriers AI does not touch; not modeled as controllable in the chain. |
| C3 — Rooftop-solar boom (~6.1 GW, tax-rebate / self-supply driven) | S3 | The real demand-relief driver, independent of any AI orchestration. Attributing peak-demand reduction to AI confounds it with self-funded private solar economics. | No. Growth is attributed by National Treasury/SAPVIA to tax rebates and self-supply, not to AI/DERMS. |
| C4 — Sensor/condition-data scarcity on the aged fleet (reverse causality) | S1, S2 | AI predictive-maintenance value is gated by dense data the neglected fleet lacks — the tool's payoff is conditioned on fixing the neglect it is meant to address. | Partially. Acknowledged as a deployment precondition; not quantified. Validity modifier on the salvage niche. |
| C5 — Transferability of grid-AI evidence | S1, S2 | All maintenance/forecasting performance evidence is from young, data-rich, well-governed US/EU/China fleets; Eskom differs on asset condition, sensor coverage, and skills — adjacent-to-distant, not direct. | No. No SA-fleet performance evidence exists; foreign evidence is capped at Moderate (adjacent) and arguably Speculative (distant) on the maintenance mechanism. |

## Design flags

- **C1 is the dominant chain-negating confounder and is correctly modeled as attacking both S3 and S4** (it negates the AI→load-shedding mechanism AND directly produces the economic-stability outcome the chain claims for AI). This is the structural reason the chain cannot reach "investment-ready" on its stated terms.
- **C4 and C5 are validity modifiers, not downstream steps** — they condition whether S1's foreign capability transfers to S2's SA deployment at all, so they are drawn with dashed arrows into S1 and S2 rather than as chain links.
- **S4 is a real, well-evidenced link being borrowed, not earned.** The load-shedding→economy relationship (Moderate/Strong, SARB/OECD) is genuine but AI-independent; its strength must not be allowed to launder the broken S2→S3 transition. The chain's apparent end-to-end plausibility is an artifact of a strong terminal link bolted onto a non-existent middle mechanism.
