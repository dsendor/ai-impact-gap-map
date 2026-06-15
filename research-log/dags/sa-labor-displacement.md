# Causal DAG — AI Labor Displacement (Mining, Call Centers, Financial Services) → Job Losses → Deepened Unemployment

*Map: South Africa. HARM chain. Built as Check 6 of the skeptical review. For a harm chain, node "value" = severity-if-we-stop-here, and confounders are read as **dampers** that prevent the harm from materializing, not as risks to a benefit.*

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["S1: AI/automation actively<br>deployed across mining,<br>BPO, financial services"]
        S2["S2: Automation displaces /<br>forecloses low-skill entry jobs<br>(operators, tellers, agents)"]
        S3["S3: Displacement concentrated<br>in most-vulnerable demographics<br>(low-skill, Black, youth)"]
        S4["S4: Net losses NOT offset by<br>new AI-augmented / higher-skill<br>roles (skills mismatch)"]
        S5["S5: Aggregate measurably<br>deepens national<br>structural unemployment"]
    end

    subgraph Confounders
        C1["C1: Adoption-lag /<br>cheap-labour offset<br>(capital cost, skills,<br>unions, load-shedding)"]
        C2["C2: BPO NET job creation<br>(~20.5k in 2024, hybrid<br>AI+human; AI UPGRADES<br>entry roles)"]
        C3["C3: Attribution to<br>low growth / commodity<br>cycle / branch-rationalisation,<br>not AI"]
        C4["C4: Automatability ≠ job loss<br>(Frey-Osborne method<br>overstates 3-5x;<br>OECD task-based 9-14%)"]
        C5["C5: Redeployment framing<br>(operators → control-room;<br>partly industry self-serving)"]
    end

    S1 ==>|"MODERATE ⚠️"| S2
    S2 ==>|"SPECULATIVE ❓"| S3
    S3 ==>|"MODERATE ⚠️"| S4
    S4 ==>|"SPECULATIVE ❓"| S5

    C1 -.->|"damps"| S1
    C1 -.->|"damps"| S2
    C2 -.->|"negates"| S2
    C2 -.->|"negates"| S4
    C3 -.->|"severs attribution"| S2
    C3 -.->|"severs attribution"| S5
    C4 -.->|"inflates"| S3
    C4 -.->|"inflates"| S2
    C5 -.->|"reframes"| S2

    style S1 fill:#c9a227,color:#fff
    style S2 fill:#d4652a,color:#fff
    style S3 fill:#c9a227,color:#fff
    style S4 fill:#d4652a,color:#fff
    style S5 fill:#c0392b,color:#fff
```

## What the DAG reveals

**The chain is gated by two confounders that each, alone, can negate it — and both currently point the wrong way for the harm.** C2 (BPO net job creation) attacks *both* S2 (displacement happens) and S4 (no offset). The single strongest, most directly-on-mechanism source in the entire dossier — the most-exposed sector net-ADDING ~20,500 jobs in 2024 under a government-incentivised hybrid AI+human model, with AI documented as *upgrading* entry roles to oversight/QA work rather than deleting them — is a counter-example sitting precisely where the chain claims its harm is sharpest. In a linear chain this looks like one inconvenient data point at S4; the DAG shows it severs two steps at once. C3 (attribution) attacks both S2 and S5: the visible job losses (bank cuts, mining headcount) are dominated by weak GDP, commodity cycles, and branch-rationalisation, so the AI-specific signal cannot be isolated at either the sector or the national level. For the feared end-state to materialize, C1, C2, C3 AND C4 must all fail to hold — and not one of them is currently evidenced to fail.

**The evidence bottleneck is the entire back half (S2 → S5), and public alarm is misallocated to the front.** S1 (deployment, Moderate) is real and well-documented, and that is where the attention and the "5.7M jobs at risk" headlines sit. But the chain's load-bearing claims — that deployment *nets out* to displacement (S2), that displacement *fails to be offset* (S4), and that the aggregate *moves the national rate* (S5) — have no SA-specific causal measurement. S5 is the terminal step and it is **None**: no study attributes any portion of SA's 31.4% unemployment to AI/automation. The harm is asserted from global automatability methods (C4), not measured locally. **Investable insight (harm-reduction framing):** the highest-leverage fundable action is NOT to slow automation but to fund (a) longitudinal, occupation-level net create-vs-destroy tracking inside mining/BPO/banking (Stats SA / HSRC panel) so the displacement question is actually answered, paired with (b) targeted reskilling into the AI-augmented roles that survive. This is the rare case where the measurement gap and the mitigation are the same lever: you cannot size or target the harm without the panel data.

**Step 5 is a measurement claim masquerading as a causal endpoint; Step 3 is a severity-amplifier, not a displacement step.** S5 ("measurably deepens national unemployment") cannot be attributed to AI given the dominant confounders (C3) — it is structurally the same unattributable-endpoint pattern seen in other harm chains. S3 is not really a "next step" in displacement; it is a *validity modifier on severity* — SA's catastrophic 43.8% youth unemployment baseline means that **wherever displacement does occur, the harm is amplified** (a displaced low-skill worker in SA has near-zero re-absorption probability). The baseline does not make the displacement more *likely* (that is S2/S4), but it makes any realized displacement far more *severe*. That is the one place the SA context strengthens rather than weakens the harm.

## Key Confounders Table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| C1 — Adoption-lag / cheap-labour offset | S1, S2 | SA's abundant cheap low-skill labour, high capital cost, scarce technical skills, militant unions and chronic load-shedding all *slow* automation; World Bank argues innovation far from the frontier tends to generate rather than destroy jobs. The displacement may never reach scale. | No. No SA study models the deployment-speed brake against the displacement claim. |
| C2 — BPO net job creation (hybrid AI+human) | S2, S4 | The most-exposed sector net-added ~20,500 jobs in 2024 (90% youth) and AI is *upgrading* entry roles to hybrid oversight/QA work. This is a direct-geography counter-example that negates both the displacement and the no-offset premises where the chain is loudest. | No. The chain asserts displacement; this evidence shows net creation in the very sector cited. |
| C3 — Attribution to non-AI drivers | S2, S5 | Bank cuts and mining headcount declines are driven by weak GDP, commodity cycles, branch-rationalisation and cost-cutting. No method isolates an AI-specific share at sector or national level. | No. Net headcount figures are confounded; no causal decomposition exists. |
| C4 — Automatability ≠ realized job loss | S2, S3 | The 35% / 5.7M "at risk" anchor is a Frey-Osborne-style technical-automatability estimate. OECD task-based methods cut such figures from ~47% to 9-14%; SA-specific studies (apparel, Southern Africa) find the net unemployment effect "negligible." Exposure is not a forecast. | No. The anchor measures task-automatability, not displacement; it is taken at face value in the chain. |
| C5 — Redeployment framing | S2 | Mining "automation" is framed by industry (Minerals Council / Anglo) as redeployment to control-room/maintenance roles, not net loss — partly self-serving, but it further muddies whether S2 is loss or reshaping. | Partially. Industry sources acknowledge it but cannot quantify net effect; conflict-of-interest flag. |

## Design flags

- **S5 (None) sets the chain's weakest_evidence_level.** The end-state is an asserted, unattributable extension; the chain credibly terminates at S2 (deployment-driven reshaping) at best, not at a measured national-unemployment increment.
- **S3 should be read as a validity/severity modifier, not a linear displacement step** — it conditions how *severe* realized displacement is, drawn into the severity of S2/S4 rather than as a causal successor. This is the one node where the SA baseline *amplifies* the harm.
- **Researcher open question — resolved firmly:** Given that the single strongest direct-geography source (C2) cuts against the chain and S5 is None, this should NOT be presented as a projected 5-step causal chain to a measured national-unemployment harm. It is a **Tier-1 established displacement *risk/exposure*** (deployment is real, SA's structure is unusually exposed, and any realized displacement is severely amplified by the 43.8% youth baseline) whose *realization* is unmeasured and currently counter-indicated in the most-exposed sector. Reframe as exposure-plus-measurement-gap, not as a demonstrated harm.
