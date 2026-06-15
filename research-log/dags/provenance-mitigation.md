# Causal DAG: Provenance Standards for AI Science → Detectable Fraud → Preserved Trust

*Skeptical-review Check 6 artifact. Reviewer: skeptic-subagent (claude-fable-5). MITIGATION chain — central question is efficacy, not existence: does the mitigation actually preserve trust, or is it performative? Built after Checks 0–5.*

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["S1: Provenance/integrity<br>infrastructure can be<br>specified & deployed<br>(C2PA, RRs, DAS, ORCID)"]
        S2["S2: Preregistration /<br>registered reports<br>constrain QRPs &<br>false-positive findings"]
        S3["S3: Automated screening<br>detects AI/manipulated/<br>papermill content at<br>submission"]
        S4["S4: Mandates are actually<br>ENFORCED across the<br>literature, not just<br>declared"]
        S5["S5: Detectable fraud<br>PRESERVES trust in<br>the literature"]
    end

    subgraph Confounders
        C1["C1: Detection / watermark<br>ARMS RACE — diffusion editing<br>removes robust watermarks;<br>detectors lag generators"]
        C2["C2: ENFORCEMENT GAP —<br>mitigation exists on paper,<br>not in practice (~20% DAS<br>hit a repo; most journals<br>screen nothing)"]
        C3["C3: Performativity —<br>signaling trustworthiness<br>substitutes for real<br>integrity (false credibility)"]
        C4["C4: Trust is socially<br>determined — more visible<br>retractions can ERODE<br>trust ('science is rife<br>with fraud')"]
        C5["C5: Adjacent solution already<br>at scale — STM Integrity Hub:<br>40 publishers, 125k papers/mo,<br>~1k papermills/mo intercepted"]
    end

    S1 ==>|"MODERATE ⚠️"| S2
    S2 ==>|"MODERATE ⚠️"| S3
    S3 ==>|"SPECULATIVE ❓"| S4
    S4 ==>|"NONE ❌"| S5

    C1 -.->|"confounder"| S3
    C1 -.->|"confounder"| S4
    C2 -.->|"confounder"| S4
    C2 -.->|"confounder"| S5
    C3 -.->|"confounder"| S2
    C3 -.->|"confounder"| S5
    C4 -.->|"confounder"| S5
    C5 -.->|"confounder"| S4

    style S1 fill:#2d8a4e,color:#fff
    style S2 fill:#c9a227,color:#fff
    style S3 fill:#d4652a,color:#fff
    style S4 fill:#d4652a,color:#fff
    style S5 fill:#c0392b,color:#fff
```

*(Note: S1's underlying "can be deployed" claim is Strong, but the S1→S2 transition is drawn at the chain's effective evidence — the chain only delivers value via efficacy links, all of which are Moderate or weaker. The colors above grade the mitigation's working efficacy, per the MITIGATION review stance, not the existence of standards.)*

## What the DAG reveals

**Two confounders, not downstream steps, are the load-bearing failure — and they are structural, not fixable by more detection R&D.** C1 (arms race) and C2 (enforcement gap) are external variables that feed the back half of the chain (S3→S4→S5) and negate it. C1 is chain-negating because the mitigation decays at the same rate as the threat: diffusion-based editing (arXiv:2510.05978) removes robust invisible watermarks while preserving visual quality, and AI text/image detectors have poor positive predictive value (arXiv:2407.10308). A defense that the offense can strip on demand cannot durably preserve trust — at best it raises the cost of fabrication temporarily. C2 is chain-negating in a different way: the mitigation exists on paper but does not bite. Only ~20% of PLOS data-availability statements point to a real repository despite a mandate (Federer 2018), and ecology journals adopting deposit policies asked *no* reviewer or editor to check the data (arXiv:1810.13040). "Detectable in principle" (S3) and "detected in practice" (S4) are separated by an institutional/financial-will gap that AI does not close. The linear chain hides this by listing S4 as just another step; the DAG shows S4 is gated by a confounder that also independently undermines S5.

**The terminal link S4→S5 is None, and it is the headline promise of the entire mitigation.** No study tests whether detecting more fraud preserves trust. C4 supplies a fully plausible *opposite* mechanism: a literature visibly riddled with retractions (~10,000 in 2023, ~the 2020–2022 total combined) may signal "science is rife with fraud" and *erode* public confidence rather than preserve it — and retractions "rarely receive as much publicity as the initial claims." C3 compounds this: Vazire & Holcombe (PNAS 2020) argue signaling trustworthiness can *substitute* for genuine integrity, and a registered report on preregistration (PMC7211853) found it may confer a "false sense of credibility" without quality gains. So the mitigation's success metric (more detection) is not evidenced to produce its claimed outcome (preserved trust) and may produce the inverse. **This is performativity risk made structural: the chain optimizes a visible signal that is decoupled from — and possibly anticorrelated with — the social outcome it claims.**

**C5 is the chain-killer for the investable insight: the proposed intervention already exists at industry scale.** The research JSON proposes funding "a shared screening-and-audit infrastructure analogous to Crossref/Retraction Watch as a public good" with a $20–50M pool. But the STM Integrity Hub is exactly that and is already live: 40 publishers screen ~125,000 papers/month and intercept ~1,000 suspected paper-mill submissions/month, with a fee-based sustainability model from 2025 and tool donations from Springer Nature. The enforcement gap the insight targets is real at the *long tail* (small/non-STM journals), but the headline "build the shared utility" is solved for the bulk of mainstream STM volume. **Investable insight, corrected:** do not build a new screening utility; the funding-shaped gap is (a) extending existing Hub-style screening to the non-STM long tail and predatory/regional journals that will never opt in, and (b) the genuinely unfunded measurement question at S5 — does detection preserve or erode trust? — which no amount of screening infrastructure answers. The first is an institutional-incentive problem (Promising — longer road), not a capital gap; the second is Needs Evidence + Time.

## Key Confounders Table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| C1: Detection / watermark arms race | S3, S4 | The same generative/diffusion models that produce fraud strip robust watermarks and rewrite tortured phrases; any detector edge is temporary. A mitigation that decays as fast as the threat cannot durably preserve trust. | No. Watermark-removal (arXiv:2510.05978) and poor-PPV detector studies (arXiv:2407.10308) show the edge is adversarial and fragile; no durability evidence exists. |
| C2: Enforcement gap (paper vs. practice) | S4, S5 | Mandates and screening exist but are unevenly applied; "detectable in principle" is not "detected in practice." This is the binding constraint and it is institutional/financial, not technical. | No. Direct evidence shows the opposite of enforcement: ~20% DAS-to-repository compliance (Federer 2018); no reviewer scrutiny of deposited data (arXiv:1810.13040). |
| C3: Performativity / false credibility | S2, S5 | Visible integrity signals can substitute for genuine integrity; preregistration may confer a "false sense of credibility" without quality gains. The mitigation may optimize the signal, not the substance. | No. Vazire & Holcombe (PNAS 2020) and the trust registered report (PMC7211853) raise this directly; the chain does not control for it. |
| C4: Trust is socially determined (detection can erode it) | S5 | More visible fraud detection may signal "science is full of fraud" and reduce confidence — the opposite of the claimed outcome. The sign of the S4→S5 effect is unknown and possibly negative. | No. No causal study links detection/retraction rates to trust; commentary notes retractions get less publicity than the original claims. |
| C5: Adjacent solution already at scale (STM Integrity Hub) | S4 (and the investable insight) | The proposed "build a shared screening utility" already exists: 40 publishers, ~125k papers/mo, ~1k papermills/mo intercepted. The funding gap is the long tail and the S5 measurement question, not the core utility. | N/A — this is an investment-landscape fact (Check 3a), not a controlled variable. It reframes the insight from "fund this" to "the framework validates what industry already built." |

## Design flags

- **S5 is unmeasurable-by-construction and possibly wrong-signed.** The terminal claim ("detection preserves trust") has no data and a plausible negative mechanism (C4). Even with perfect enforcement, the outcome is not attributable to AI-detection specifically — trust in science moves with politics, media, and prior scandals far more than with retraction counts. End-state feasibility is structurally limited, not merely immature.
- **S1's Strong rating is a misleading anchor.** "Standards can be deployed" is true and load-bearing for nothing — existence is not efficacy. For a MITIGATION chain the relevant question is whether the deployed standard *works against an adaptive adversary*, and there S1 is silent. Do not read S1's Strong as evidence the chain works.
- **C1 (arms race) and C3 (performativity) recur across any AI-safety/mitigation ToC** that relies on detection or disclosure against an adaptive generator (deepfake detection, AI-text watermarking, synthetic-media provenance). Cross-ToC confounder overlap worth tracking — these are generic failure modes of detection-based mitigations.
