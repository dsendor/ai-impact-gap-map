# Causal DAG: AI Agricultural Advisory → Smallholder Yields → Food Security (South Africa)

*Skeptical-review Check 6 artifact. Map instance: south-africa. Reviewer: skeptic-subagent (claude-fable-5).*

This chain breaks twice — at access (Step 2) and at the yield→food-security translation (Step 5) — and a third, quieter break sits inside the foreign-RCT evidence the chain leans on for Steps 3–4. The DAG makes visible that the two named breaks share a single root cause (the dual agricultural economy / target-population mismatch) and that the chain's transformational ambition lives entirely in a step AI does not touch.

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["S1: AI advisory tools<br>work technically<br>(disease ID, weather, satellite)"]
        S2["S2: Smallholders can<br>ACCESS & use the tools<br>(connectivity, data, literacy)"]
        S3["S3: Access → adoption of<br>recommended inputs<br>(fertilizer, seed, timing)"]
        S4["S4: Input adoption →<br>higher yield & income"]
        S5["S5: Higher yield/income →<br>household FOOD SECURITY"]
    end

    subgraph Confounders
        C1["C1: Dual agricultural<br>economy / target-population<br>mismatch (within-country<br>transferability)"]
        C2["C2: Credit & input<br>affordability<br>(net-buyer cash constraint)"]
        C3["C3: Net-food-buyer status<br>(~90% of food purchased;<br>market access & prices)"]
        C4["C4: Drought / rain-fed<br>water constraint"]
        C5["C5: Foreign-RCT recruitment<br>bias (market-participating<br>farmers, not subsistence)"]
    end

    S1 ==>|"MODERATE ⚠️"| S2
    S2 ==>|"SPECULATIVE ❓"| S3
    S3 ==>|"SPECULATIVE ❓"| S4
    S4 ==>|"SPECULATIVE ❓"| S5

    C1 -.->|"confounder"| S1
    C1 -.->|"confounder"| S2
    C1 -.->|"confounder"| S3
    C2 -.->|"confounder"| S3
    C2 -.->|"confounder"| S4
    C3 -.->|"confounder"| S5
    C4 -.->|"confounder"| S4
    C5 -.->|"confounder"| S3
    C5 -.->|"confounder"| S4

    style S1 fill:#c9a227,color:#fff
    style S2 fill:#d4652a,color:#fff
    style S3 fill:#d4652a,color:#fff
    style S4 fill:#d4652a,color:#fff
    style S5 fill:#d4652a,color:#fff
```

## What the DAG reveals

**One confounder drives both named breaks: the dual agricultural economy (C1) is a validity modifier, not a downstream step.** SA's agricultural sector splits into ~40,000 commercial operations (which receive the agritech capital, precision tools, and the Aerobotics-class capability) and ~2.3–2.5M subsistence/emerging smallholders (the food-insecure target population). C1 is drawn into S1, S2, and S3 because it conditions all three: "SA has the capability" (S1) is true only for the commercial tier; access (S2) fails specifically for the subsistence tier; and adoption (S3) assumes liquidity the subsistence tier lacks. This is a *within-country* transferability problem — the same logic the transferability doc applies across borders applies here across the commercial/smallholder line. The linear chain hides this by treating "SA has agritech" as evidence the chain works for smallholders; the DAG shows the capability and the need sit on opposite sides of C1.

**The evidence bottleneck is not the model — it is the absence of any SA causal evidence plus a chain-negating end-state confounder.** Steps 1 (Moderate) is the only link with non-speculative support, and that support is degraded (Nuru field accuracy collapses to 13–37% on mild/early symptoms, the stage where action matters). Steps 3–4 rest entirely on foreign RCTs (Kenya/India/Uganda/Ghana/Ethiopia/Nigeria) showing a modest +6% yield. Step 5 is where the chain dies: C3 (net-buyer status — food-insecure smallholders purchase up to ~90% of their food and spend 60–80% of income on food) means own-farm yield barely moves household food security. A +6% yield on a household that eats most of its own modest output, or sells a thin surplus into a market where price and access dominate, does not register as a food-security change. **Investable insight:** the high-leverage, genuinely under-invested action is (a) a single SA-specific RCT/quasi-experiment of an AI-advisory bundle for *subsistence* emerging farmers — the foreign evidence does not transfer across C1/C5 — explicitly measuring the yield→food-security link, not just yield; and (b) bundling advisory with the binding constraints (input/credit access per C2, drought-resilient guidance per C4, and integration into the <3,000-officer DALRRD extension system). Not another app, and not a yield-only trial.

**Foreign-RCT recruitment bias (C5) makes the Steps 3–4 evidence distant, not adjacent, for the food-insecure target.** The Kenya/India/Ethiopia trials recruit *market-participating* smallholders — farmers who already buy inputs and sell surplus. That is the mechanism-critical condition for a yield/income response. SA's food-insecure subsistence households differ on exactly that condition (economic structure: subsistence orientation, no input liquidity, net-buyer status). C5 is drawn into S3 and S4 because it conditions whether the observed foreign adoption-and-yield response can occur in the SA target population at all. The researcher classed Steps 3–4 as *adjacent*; resolved below as **distant** for the subsistence target.

## Transferability resolution (within- and cross-country)

The transferability doc requires judging similarity on the *mechanism-critical conditions the step depends on*, not income label or proximity. Per-step:

| Step | Evidence geography | Mechanism-critical condition the step depends on | Match? | Researcher call → Resolved call |
|---|---|---|---|---|
| S1 | East Africa (cassava) + SA commercial | Crop/variety + symptom-stage fit of training data | Partial (SA maize/veg ≠ East-African cassava; mild-symptom failure) | adjacent → **adjacent** (kept; cap Moderate, already there) |
| S3 | Kenya/India/Uganda/Ghana/Ethiopia/Nigeria | Farmer has cash/credit to buy advised inputs (recruited from market-participating farmers) | **No** — SA target is subsistence, net-buyer, no input liquidity | adjacent → **distant** (cap Speculative) |
| S4 | Sub-Saharan Africa + South Asia | Complementary inputs + reliable water; market to sell surplus | **No** — SA rain-fed/drought-capped, subsistence, thin market participation | adjacent → **distant** (cap Speculative) |
| S2, S5 | South Africa | n/a (SA evidence) | direct | direct → **direct** (kept) |

**Defensibility:** the adjacent→distant downgrade on S3/S4 is the correct call. "Adjacent" requires matching on the conditions the *causal step* depends on. The advisory→adoption→yield mechanism depends on the farmer being able and incentivised to purchase recommended inputs and market a surplus — precisely the condition the foreign trials select for (C5) and the SA food-insecure target fails (C1). Geographic income-band similarity ("both developing-country smallholders") is not the mechanism-critical axis. The caps already in place (Speculative) survive regardless, because S2's break makes the realised SA evidence None for the target population end-to-end; the discount factor formalises why the foreign +6% should not be read at face value for SA's poorest. This is a decision-ledger candidate (`decision_type='transferability'`): *adjacent→distant on S3/S4 for the subsistence target; reversal condition — an SA trial recruiting subsistence/emerging farmers shows a comparable adoption/yield response.*

## Key Confounders Table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| C1 — Dual agricultural economy / target-population mismatch | S1, S2, S3 (validity modifier) | SA agritech capital and precision capability serve ~40,000 commercial farms, not the ~2.3M subsistence smallholders the chain targets. "SA has the capability" is true on the wrong side of the line. | No. No cited source measures the AI-advisory mechanism on the SA subsistence tier specifically. |
| C2 — Credit & input affordability | S3, S4 | Advice changes knowledge, not the budget constraint. Subsistence net-buyers lack cash/credit to buy advised (expensive) inputs, so adoption stalls regardless of advisory quality. | Partially. Foreign RCTs observe adoption among farmers who can buy inputs; SA-specific sources flag the affordability barrier but do not test the bundled fix. |
| C3 — Net-food-buyer status (chain-negating at S5) | S5 | Food-insecure smallholders buy up to ~90% of food and spend 60–80% of income on it; household food security tracks income/market access/prices, not own-farm yield. A yield bump need not move the hunger outcome. | No. No SA study isolates whether advisory-driven yield gains translate to measured household food-security improvement. |
| C4 — Drought / rain-fed water constraint | S4 | SA's recurrent droughts cap rain-fed smallholder yields regardless of advice; the yield response is bounded by water, a non-AI factor, likely pushing SA toward the bottom of the +2–9% CI. | No. The foreign meta-analysis does not condition on SA drought exposure; SA productivity studies confirm the cap but not the advisory interaction. |
| C5 — Foreign-RCT recruitment bias | S3, S4 | The Kenya/India/Ethiopia trials recruit market-participating smallholders — the population for whom an adoption/yield response is plausible. This is the recruitment selection that makes the +6% non-transferable to SA's subsistence target. | No. The meta-analysis (Beach et al. 2025) contains zero SA studies and does not stratify by subsistence vs market orientation. |

## Design flags

- **C1 is a within-country transferability confounder** — the same construct the transferability doc applies across geographies. Worth tracking as a cross-ToC pattern for the SA map: every chain that assumes "SA has the AI capability" should test whether that capability sits in the commercial tier while the equity target sits in the subsistence tier.
- **S5 is the chain-negating link** (highlighted bottleneck). The chain should arguably *branch* at S4: a yield/income gain has standalone value for the minority of emerging farmers who market a surplus (Large at S4 for that sub-population), but the food-security terminal does not follow for the food-insecure net-buyer majority the ToC names.
- **Transferability discount (S3/S4 distant, factor 0.55)** is a decision-ledger row and a #1 review item per the v3 risk table.
