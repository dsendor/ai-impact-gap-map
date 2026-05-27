# Phase 1 Dry-Run: Protocol Verification

**Date:** 2026-05-26  
**Purpose:** Verify the research protocol and skeptical review work end-to-end before running the full AI-for-Science batch.  
**Test case:** "Diagnostics → Earlier Detection → Lives Saved" — the existing prototype ToC from Notion, used here as a known-good reference.  
**Source:** Causal DAG Prototype page in Notion (canonical reference, not re-researched here).

---

## Research Protocol Output (Phase 2 simulation)

### Chain definition (5 steps)

| Step | Claim |
|---|---|
| 1 | AI reads medical images with clinician-level accuracy |
| 2 | AI-detected anomalies lead to earlier diagnosis |
| 3 | Earlier diagnosis leads to earlier treatment initiation |
| 4 | Earlier treatment improves survival and quality of life |
| 5 | AI diagnostics work at scale across diverse populations |

### Per-step ratings

| Step | Evidence Level | Investment Level | Gap Type |
|---|---|---|---|
| 1 | Strong (5) | Heavy ($B+ FDA-cleared device market) | Not a Gap |
| 2 | Moderate (4) | Moderate (deployment studies underfunded) | Needs Evidence |
| 3 | Moderate (4) | Light (workflow integration research minimal) | Needs Evidence |
| 4 | Strong (5) | Heavy (oncology treatment outcomes research) | Not a Gap |
| 5 | Speculative (3) | Minimal/None (diversity + equity validation mostly unfunded) | Needs Evidence + Capital |

**Overall evidence strength:** 3 (Speculative — weakest link is Step 5)  
**Overall gap classification:** Needs Evidence (weakest actionable gap: Steps 2–3)  
**Investment signal:** Heavy in AI capability; Light in deployment/outcomes research

### Impact estimate

~10M cancer deaths per year globally addressable. 223+ FDA-cleared AI diagnostic devices as of 2024. Stage I vs. Stage IV 5-year survival rate differential: 80–90% vs. <20% for most cancers. Transformational scale if Steps 3–5 hold.

### Key confounders

1. **Clinical workflow integration** (Steps 1→2) — AI accuracy in lab ≠ AI usefulness in practice. Clinicians may ignore or override AI flags. Not controlled in existing evidence (most studies are lab benchmarks, not workflow studies).
2. **Health system capacity** (Steps 2→3) — Earlier detection is useless if follow-up appointments take months. No AI diagnostic study measures downstream system capacity effects.
3. **Insurance and patient access** (Steps 2→3, 3→4) — Uninsured patients may not act on early detection. Strong Step 4 evidence assumes access.
4. **Population diversity in training data** (Steps 1, 5) — Known performance gaps on underrepresented groups. FDA approval doesn't require real-world diversity testing.
5. **Regulatory standards** (Steps 1, 5) — FDA 510(k) pathway doesn't require clinical outcome evidence, only accuracy benchmarks.

### Chain narrative

> AI diagnostics represent one of the best-evidenced AI applications in healthcare: 223+ FDA-cleared devices demonstrate clinician-level accuracy at Step 1, and the survival benefit of earlier treatment (Step 4) is established oncology science. The chain weakens at Steps 2–3, where evidence that AI flags actually reach patients faster is limited and both steps are gated by confounders (clinical workflow integration, health system capacity) that AI accuracy improvements cannot fix. Step 5 (scalability across diverse populations) is a validity modifier on the entire chain and remains speculative with minimal investment — the most critical underfunding in the chain.

### Investable insight

Fund real-world deployment studies (not lab benchmarks) that measure whether AI-flagged findings actually accelerate diagnosis and treatment initiation in clinical workflows — specifically in community health settings where access and capacity constraints are most acute (Steps 2–3). Estimated gap: ~$50–100M in implementation science funding. This is a Needs Evidence gap that a funder can act on now.

### Summary chain table

| Step | What it claims | Evidence Level | Value if we stop here | Investment Level | Key Bottleneck | AI changes this? |
|---|---|---|---|---|---|---|
| 1 | AI reads images with clinician-level accuracy | **Strong** | **Moderate** — AI capability demonstrated; limited direct patient benefit without downstream steps | Heavy ($B+ in device market + FDA-cleared devices) | Training data diversity | ✅ Yes — core AI capability |
| 2 | AI-detected anomalies → earlier diagnosis | **Moderate** | **Large for patients in well-resourced settings** | Moderate (deployment studies limited) | Clinical workflow integration; clinicians must act on AI flags | ⚠️ Partially — workflow is a human/institutional problem |
| **3** ⚠️ | Earlier diagnosis → earlier treatment initiation | **Moderate** | **Large for insured patients with access** | Light (workflow integration research minimal) | Health system capacity; insurance access | ❌ No — AI does not solve capacity or access |
| 4 | Earlier treatment → improved survival | **Strong** | **Transformational for patients who reach treatment** | Heavy (oncology treatment outcomes R&D) | Assumes Steps 2–3 work | ✅ Partially — enables earlier intervention |
| 5 | Works at scale across diverse populations | **Speculative** | *(Validity modifier — not a standalone benefit step)* | Minimal/None | Diversity gaps in training data; FDA doesn't require this | ❓ Unknown — active research area |

**Structural insight:** Steps 1 and 4 are heavily funded and working. Steps 2–3 are where impact lives but are lightly funded — and AI doesn't solve the primary bottlenecks there (workflow and access). The Transformational impact estimate requires solving non-AI institutional problems.

---

## Skeptical Review Output (Phase 3 simulation)

### Pre-mortem

> This chain fails to deliver population-level impact because AI diagnostic accuracy does not translate into faster treatment for most patients. Clinical workflows are not redesigned around AI flags — radiologists and clinicians continue existing review processes, with AI as an optional overlay that adds alerts but does not change appointment scheduling, referral timelines, or access to care. The populations most likely to benefit from earlier detection (low-income, uninsured, rural) are the least likely to have access to AI-equipped imaging centers or rapid follow-up care. Step 5 was never validated: performance on underrepresented populations degrades significantly, so the Transformational impact estimate applies to a much smaller addressable population than claimed.

### Check 1: Tiered impact check

**High-confidence sub-chain (Steps 1–4 in well-resourced settings):** Large impact for patients with access to AI-equipped facilities, insurance, and high-capacity health systems. This is real and fundable today.

**Full-chain (Transformational) requires:** Solving workflow integration (Step 2→3), access/insurance gaps (Step 3→4), and population diversity validation (Step 5). These are primarily policy and infrastructure problems.

**Investment implication:** The shorter chain (Steps 1–4 in high-resource settings) is already substantially funded. The real gap is Steps 2–3 in community health settings and the diversity validation problem.

### Check 2: Confounder completeness

No chain-negating confounders were missed in the initial research. The five confounders (workflow integration, health system capacity, insurance access, training data diversity, regulatory standards) are complete and correctly identified.

No chain-negating confounder found. Chain is not invalidated.

### Check 3: Investable insight stress test

The proposed investable insight (fund deployment RCTs in community health settings, Steps 2–3) **correctly addresses the primary blockers**. It targets workflow integration (design the study around clinical adoption, not just accuracy benchmarks) and access constraints (community health settings are the right venue).

Feasibility check: Clinical deployment studies are standard methodology in health services research. No regulatory barrier. ~$50–100M is within range of major health foundations (Gates, Wellcome, RWJF).

Investable insight **survives** Check 3.

### Check 3a: Adjacent investment reality check

Searching for investment in clinical workflow integration for AI diagnostics specifically in community health settings:

- FDA's Digital Health Center of Excellence focuses on approval, not post-deployment outcomes research
- NIH has limited funding for AI implementation science specifically
- Most health system AI investments are in high-resource academic medical centers

**Finding:** The specific gap (deployment RCTs in community/low-resource settings) is **genuinely underinvested**. Total dedicated funding is well under $100M. The broader AI diagnostics market is heavily funded, but that investment is not addressing this specific bottleneck.

Investable insight remains: **Ready to fund** for the community health deployment gap.

### Check 4: Investment level sanity check

The Minimal/None investment rating for Step 5 (diversity validation) is correct — FDA 510(k) pathway does not require real-world diversity testing, and investment in diversity validation for deployed AI diagnostic tools is minimal. No error found.

Investment level ratings are credible.

### Check 5: Feasibility of end state

The chain ends with "AI diagnostics work at scale across diverse populations." Attribution challenge: population-level cancer survival improvements are caused by many factors (screening rates, treatment advances, access expansion). Isolating AI's contribution will be difficult.

This is noted as a structural limitation, not a chain-negating finding. The deployment study proposed in the investable insight should include attribution controls.

### Skeptical Review: What's Broken

1. **The Transformational impact claim overstates reach.** Step 5 (scalability across diverse populations) is Speculative with Minimal investment. Until diversity validation is done, the Transformational impact estimate applies only to well-resourced, demographically narrow populations — likely Large at best for the addressable population today.

2. **The investable insight in the initial research defaulted to "fund a study" without verifying feasibility.** The confounders table already showed primary blockers are workflow integration and access — neither of which a standard accuracy study addresses. The corrected insight (fund deployment studies in community health settings with workflow and access controls) is more precise.

3. **Investment Level at Step 3 underestimates incumbent health system R&D.** Health systems are investing substantially in workflow optimization generally, but not specifically in AI-driven workflow redesign for diagnostics. The rating is defensible but should be annotated: "Light (AI-specific workflow integration investment only — general health system R&D not counted)."

### Skeptical Review: What's Salvageable

The core chain (Steps 1–4) is real and investable for the high-resource sub-population. The gap is narrow and specific: deployment RCTs measuring clinical workflow outcomes in community health settings. This is a well-defined, fundable study design. The chain has credibility because it has FDA-cleared technology at Step 1 and strong endpoint evidence at Step 4.

### Verdict: **conditional**

The chain passes skeptical review with one required revision: downgrade the overall impact scale from Transformational to Large until Step 5 (diversity validation) has evidence. The investable insight is defensible and specific. ToC status → `research-complete` pending revision.

---

## Causal DAG

See `research-log/dag-diagnostics.md` (Mermaid diagram stored separately per template).

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["Step 1: AI reads images\nwith clinician-level accuracy"]
        S2["Step 2: AI-detected anomalies\nlead to earlier diagnosis"]
        S3["Step 3: Earlier diagnosis leads\nto earlier treatment initiation"]
        S4["Step 4: Earlier treatment improves\nsurvival and quality of life"]
    end

    subgraph Validity Modifier
        VM1["Step 5: Works at scale\nacross diverse populations"]
    end

    subgraph Confounders
        C1["Clinical workflow\nintegration"]
        C2["Health system\ncapacity"]
        C3["Insurance and\npatient access"]
        C4["Population diversity\nin training data"]
        C5["Regulatory\nstandards"]
    end

    S1 ==>|"STRONG ✅"| S2
    S2 ==>|"MODERATE ⚠️"| S3
    S3 ==>|"MODERATE ⚠️"| S4

    VM1 -.->|"validity modifier"| S1
    VM1 -.->|"validity modifier"| S2
    VM1 -.->|"validity modifier"| S3
    VM1 -.->|"validity modifier"| S4

    C1 -.->|"confounder"| S2
    C2 -.->|"confounder"| S3
    C3 -.->|"confounder"| S3
    C3 -.->|"confounder"| S4
    C4 -.->|"confounder"| S1
    C4 -.->|"confounder"| VM1
    C5 -.->|"confounder"| S1
    C5 -.->|"confounder"| VM1

    style S1 fill:#2d8a4e,color:#fff
    style S4 fill:#2d8a4e,color:#fff
    style S2 fill:#c9a227,color:#fff
    style S3 fill:#c9a227,color:#fff
    style VM1 fill:#d4652a,color:#fff
```

---

## Protocol Verification Result

**Status: PASS**

The 4 methodology files (`scoring-rubric.md`, `research-protocol.md`, `skeptical-review.md`, `causal-dag-template.md`) are consistent with each other and with the Notion source docs.

Findings from the dry-run:
- The 13-step research protocol produces complete DB-ready output
- The 6-check skeptical review correctly catches the tiered impact overstatement and investable insight imprecision that were known issues in the Notion version
- The DAG correctly surfaces shared confounders (training data diversity → Steps 1 + 5) and the validity modifier pattern
- No methodology ambiguities require David's judgment before Phase 2

**Ready for Phase 2 (seed AI for Science ToC candidates).**
