# Causal DAG: AI Materials Discovery → Clean Energy Deployment → Emissions Reduction

*Built as Check 6 of the skeptical review. Reviewer: skeptic-subagent (claude-fable-5).*

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["S1: AI generates candidate<br>stable materials<br>(GNoME + MLIPs)"]
        S2["S2: A meaningful fraction is<br>novel + synthesizable<br>+ useful for clean energy"]
        S3["S3: Autonomous labs scale<br>synthesis + characterization"]
        S4["S4: Validated materials are<br>commercialized into<br>clean-energy products"]
        S5["S5: Deployed products displace<br>fossil generation and<br>cut CO2 emissions"]
    end

    subgraph Confounders
        C1["Synthesizability gap<br>(predicted-stable ≠ makeable<br>or novel)"]
        C2["Lab-to-grid lag<br>(10-20+ yr) vs.<br>2030 emissions clock"]
        C3["Deployment system<br>(interconnection,<br>permitting, transmission)"]
        C4["Adjacent capital flood<br>(>$1.3B VC into the<br>discovery/synthesis layer)"]
        C5["AI's own energy demand<br>(load growth offsets<br>grid decarbonization)"]
    end

    S1 ==>|"STRONG ✅"| S2
    S2 ==>|"SPECULATIVE ❓"| S3
    S3 ==>|"MODERATE ⚠️"| S4
    S4 ==>|"NONE ❌"| S5

    C1 -.->|"confounder"| S2
    C1 -.->|"confounder"| S3
    C2 -.->|"confounder"| S4
    C2 -.->|"confounder"| S5
    C3 -.->|"confounder"| S5
    C4 -.->|"confounder"| S2
    C4 -.->|"confounder"| S3
    C5 -.->|"confounder"| S5

    style S1 fill:#2d8a4e,color:#fff
    style S2 fill:#d4652a,color:#fff
    style S3 fill:#c9a227,color:#fff
    style S4 fill:#c0392b,color:#fff
    style S5 fill:#c9a227,color:#fff
```

Note on Step 5 color: the node is shaded Moderate (yellow) to match the *generic* deployment→emissions link the database records, but the **arrow into it (S4→S5) is NONE ❌** — the chain-relevant edge is unattributed. See "What the DAG reveals," anomaly 3.

## What the DAG reveals

**1. The chain is front-loaded with evidence and back-loaded with the actual mechanism.** The only Strong edge is S1→S2 (AI generates candidates — genuinely transformed). Every edge after that degrades: S2→S3 is Speculative (the novel+synthesizable+useful trifecta is disputed by Cheetham & Seshadri 2024 and the A-Lab re-analysis), S3→S4 is Moderate but narrow, and S4→S5 is NONE — no AI-discovered material has ever been commercialized into a clean-energy product. The chain's rhetorical weight ("emissions reduction") sits on its weakest links. Public attention and capital cluster at S1 (the strong link); the breakage is at S2 and S4.

**2. Two shared confounders are chain-negating, not step-weakening.** *Synthesizability gap (C1)* hits both S2 and S3: if predicted-stable structures are largely trivial variants of known compounds (the published independent critique), then S1's output does not actually feed the downstream chain — the front of the chain disconnects from the back. *Lab-to-grid lag (C2)* hits both S4 and S5: first synthesis takes ~1+ year, gigafactory qualification 3-4 years, full lab-to-market historically 10-20 years (some sources 20-50). The emissions clock (IEA: 43% cut by 2030) is structurally shorter than the materials clock. **One intervention payoff implication is inverted here:** a single confounder (C2) negates the contribution of the entire AI discovery effort to the 2030 emissions target, because no material discovered now can be deployed in time to move it.

**3. The investable insight survives only by abandoning the headline.** The discovery/synthesis layer (S1-S3) is *not underinvested* — confounder C4 documents >$1.3B of VC (Periodic Labs $300M seed; Lila Sciences $550M total, independently confirmed) plus DOE/MGI autonomous-experimentation programs. Per Check 3a, an opportunity addressed by >$100M is not a fundable gap. The only thin spot is the synthesizability + characterization + qualification *commons* — shared open benchmarks and public make-test-qualify infrastructure that VC skips because the payback horizon is too long. **Investable insight:** a $50-200M philanthropic/government program for a "make-test-qualify" commons (open synthesizability benchmarks + public characterization + accelerated battery/solar qualification testbeds), targeting the S2→S4 evidence-and-time gap. This is a *Promising — longer road* signal, not Ready to Fund: the gap is partly evidence (Needs Evidence + Capital at S2) and partly long-horizon infrastructure (Needs Capital + Time), and the emissions endpoint remains unattributable to AI.

**Structural anomaly — Step 5 is a generic link, not a chain step.** Deployment→emissions is real and Transformational *in the abstract*, but its dependence on the upstream AI steps is near-zero: the binding constraint is the deployment system (C3: interconnection queues — 112 GW withdrew in 2024 — transmission, permitting; Third Way attributes up to ~16 Gt to permitting reform, not new materials). Step 5 should be read as a validity modifier the AI chain does not actuate, not as a downstream payoff the chain earns. Confounder C5 (AI's own load growth) further muddies any net-emissions attribution.

## Key Confounders Table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| Synthesizability gap | S2, S3 | Predicted-stable ≠ makeable/novel/useful. If GNoME outputs are trivial variants (Cheetham & Seshadri 2024) and A-Lab products largely not new, S1's output never feeds the downstream chain. | No. This is the active scientific dispute; the chain assumes the bridge holds. |
| Lab-to-grid lag (10-20+ yr) | S4, S5 | The materials clock (synthesis + 3-4 yr qualification + scale-up) is far longer than the 2030 emissions clock; discoveries made now cannot move near-term emissions. | No. No AI-discovery study addresses deployment timing; the chain ignores the clock mismatch. |
| Deployment system (interconnection/permitting/transmission) | S5 | The emissions lever is grid/permitting (112 GW withdrew from queues in 2024; ~16 Gt attributable to permitting reform), which better materials neither unblock nor require. | N/A — a structural gap outside the chain; AI materials discovery does not touch it. |
| Adjacent capital flood (>$1.3B VC) | S2, S3 | The discovery/synthesis layer is already heavily funded (Periodic $300M, Lila $550M, DOE/MGI). Calling it a fundable gap would be wrong; only the qualification commons is thin. | Yes, partially — the researcher's adjacent-investment check caught this; independently confirmed. |
| AI's own energy demand | S5 | Training/serving these models plus AI load growth adds electricity demand that can offset grid decarbonization gains, confounding any net-emissions attribution. | No. Not accounted for anywhere in the chain. |

## Design flags

- **S5 is a validity modifier, not a terminal payoff.** Its Moderate rating reflects the generic deployment→emissions link, but the S4→S5 edge within *this* chain is NONE. The DAG colors the node Moderate to match the DB but marks the incoming edge NONE to keep the distinction honest.
- **Cross-ToC overlap:** confounder C5 (AI energy demand offsetting grid savings) is the same chain-negating confounder flagged on the Grid Optimization ToC — a shared structural risk across the AI-for-climate cluster.
- **Open question resolved:** "Does Step 5 Moderate overstate the chain's emissions contribution?" — Yes. The Moderate rating is defensible only for the abstract deployment→emissions link; the AI-attributable emissions contribution of this chain is unmeasurable and, given C2, plausibly zero on the policy-relevant 2030 horizon. weakest_evidence_level stays None (driven by S4).
