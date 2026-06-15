# Phase 1 Dry-Run v2: Protocol Verification

**Date:** 2026-05-27
**Purpose:** Re-run the research protocol and skeptical review end-to-end against the cleaned Phase 1 methodology, before the AI-for-Science batch.
**Test case:** "Diagnostics → Earlier Detection → Lives Saved" — the prototype ToC, used as a known-good reference.
**Source:** Causal DAG Prototype page in Notion (canonical reference, not re-researched here).

**What changed from v1:** Evidence Level is now named-only (no numeric scale); `Value if we stop here` uses only the canonical four-option enum (No Value / Low / Large / Transformational); Gap Type uses only the canonical eight-option set; Checks 1a, 4a, 4b and Check 6 now run explicitly.

---

## Phase 2 — Research Protocol output

### Step 1: Chain definition (5 steps)

| Step | Claim |
|---|---|
| 1 | AI reads medical images with clinician-level accuracy |
| 2 | AI-detected anomalies lead to earlier diagnosis |
| 3 | Earlier diagnosis leads to earlier treatment initiation |
| 4 | Earlier treatment improves survival and quality of life |
| 5 | AI diagnostics work at scale across diverse populations |

### Steps 3–9: Per-step ratings

| Step | Evidence Level | Gap? | Gap Type | Time Horizon | Investment Level | Value if we stop here |
|---|---|---|---|---|---|---|
| 1 | Strong | No | Not a Gap | Established | Heavy | Low |
| 2 | Moderate | Yes | Needs Evidence | Near-term | Moderate | Large |
| 3 | Moderate | Yes | Needs Capital | Medium-term | Light | Large |
| 4 | Strong | No | Not a Gap | Established | Heavy | Large |
| 5 | Speculative | Yes | Needs Evidence + Capital | Long-term | Minimal/None | Transformational |

All Evidence Level values are drawn from {Strong, Moderate, Speculative, None}. All Gap Type values are drawn from the canonical eight-option set. All `Value if we stop here` values are drawn from {No Value, Low, Large, Transformational}.

**Weakest-link rollup (for the ToC summary):**
- Weakest Evidence Level: **Speculative** (Step 5)
- Investment Level (weakest link): **Minimal/None** (Step 5)
- Primary Gap Type: **Needs Evidence + Capital** (Step 5, the validity modifier and the most critical underfunding)
- Impact Scale (full chain): **Transformational**
- Achievable Impact Scale (high-confidence sub-chain, Steps 1–4 in well-resourced settings): **Large**
- Time Horizon (latest across chain): **Long-term**

### Step 6: Key confounders

1. **Clinical workflow integration** (Steps 1 → 2) — AI accuracy in the lab is not AI usefulness in practice. Clinicians may ignore or override AI flags. Not controlled in existing evidence (most studies are lab benchmarks, not workflow studies).
2. **Health system capacity** (Steps 2 → 3) — Earlier detection is useless if follow-up appointments take months. No AI diagnostic study measures downstream system-capacity effects.
3. **Insurance and patient access** (Steps 2 → 3, 3 → 4) — Uninsured patients may not act on early detection. The Strong Step 4 evidence assumes access.
4. **Population diversity in training data** (Steps 1, 5) — Known performance gaps on underrepresented groups. FDA approval does not require real-world diversity testing.
5. **Regulatory standards** (Steps 1, 5) — The FDA 510(k) pathway does not require clinical-outcome evidence, only accuracy benchmarks.

### Step 7: Chain narrative

> AI diagnostics are one of the best-evidenced AI applications in healthcare: 223+ FDA-authorized devices demonstrate clinician-level accuracy at Step 1, and the survival benefit of earlier treatment (Step 4) is established oncology science. The chain weakens at Steps 2–3, where evidence that AI flags actually reach patients faster is limited, and both steps are gated by confounders — clinical workflow integration and health system capacity — that AI accuracy improvements cannot fix. Step 5 (scalability across diverse populations) is a validity modifier on the whole chain and remains Speculative with Minimal/None investment: the most critical underfunding in the chain.

### Step 8: Impact estimate

~2M cancer deaths/year potentially addressable through earlier detection (WHO: ~10M cancer deaths/year globally). 223+ FDA-authorized AI diagnostic devices. Stage I vs. Stage IV 5-year survival differs sharply for most cancers. Transformational scale *if* Steps 3–5 hold; Large for the addressable population today.

### Step 9: Investable insight and investment case

**Investable insight:** Fund real-world deployment studies (not lab benchmarks) measuring whether AI-flagged findings actually accelerate diagnosis and treatment initiation in clinical workflows, specifically in community and lower-resource health settings where capacity and access constraints bind hardest (Steps 2–3). Pair this with funding diverse-population validation for Step 5. Estimated gap: ~$50–100M in implementation-science and validation funding.

**Investment case:** AI can already read scans as well as clinicians, and we know earlier treatment saves lives — but nobody has funded the studies proving AI flags actually get patients treated faster in ordinary clinics, and nobody is validating that these tools work across all populations. That is the gap a funder can close now.

### Step 10: Summary chain table

| Step | What it claims | Evidence Level | Value if we stop here | Investment Level | Key Bottleneck | AI changes this? |
|---|---|---|---|---|---|---|
| 1 | AI reads images with clinician-level accuracy | **Strong** | **Low for device vendors + radiology departments** — capability demonstrated, little direct patient benefit alone | Heavy ($B+ imaging-AI VC + incumbent device-maker R&D: GE, Siemens, Philips) | Training-data diversity | ✅ Yes — core AI capability |
| 2 | AI-detected anomalies lead to earlier diagnosis | **Moderate** | **Large for patients in well-resourced settings** | Moderate (screening-AI startups + health-system pilots; deployment-outcome studies underfunded) | Clinical workflow integration; clinicians must act on AI flags | ⚠️ Partially — workflow is a human/institutional problem |
| **3** ⚠️ | Earlier diagnosis leads to earlier treatment initiation | **Moderate** | **Large for insured patients with timely access** | Light (AI-specific workflow/deployment investment only — general health-system capacity funding not counted) | Health system capacity; insurance/patient access | ❌ No — AI does not solve capacity or access |
| 4 | Earlier treatment improves survival | **Strong** | **Large for patients who reach treatment** | Heavy (oncology treatment R&D + care delivery; pharma + health systems, pre-AI) | Assumes Steps 2–3 hold | ✅ Partially — enables earlier intervention |
| 5 | Works at scale across diverse populations | **Speculative** | **Transformational if generalization holds** — currently unproven | Minimal/None (diverse-data collection and cross-population validation largely unfunded) | Diversity gaps in training data; FDA does not require this | ❓ Unknown — active research area |

**Structural insight:** Steps 1 and 4 are heavily funded and working. Steps 2–3 are where the impact lives but are lightly funded, and AI does not solve their primary bottlenecks (workflow, capacity, access). The Transformational estimate is gated on Step 5, which is Speculative and essentially unfunded.

### Step 13: ToC summary row (DB-ready)

```
theory_of_change        = "Diagnostics → Earlier Detection → Lives Saved"
domain                  = "Healthcare"
type                    = "Benefit"
impact_scale            = "Transformational"
achievable_impact_scale = "Large"
weakest_evidence_level  = "Speculative"
primary_gap_type        = "Needs Evidence + Capital"
investment_level        = "Minimal/None"
num_steps               = 5
num_gaps                = 3
time_horizon            = "Long-term"
status                  = "research-complete"   (cannot be investment-ready until Phase 3 passes)
```

---

## Phase 3 — Skeptical Review output

### Check 0: Pre-mortem

> This chain fails to deliver population-level impact because AI diagnostic accuracy does not translate into faster treatment for most patients. Clinical workflows are not redesigned around AI flags — clinicians keep existing review processes, with AI as an optional overlay that adds alerts but does not change scheduling, referral timelines, or access to care. The populations most likely to benefit from earlier detection (low-income, uninsured, rural) are the least likely to have AI-equipped imaging or rapid follow-up. Step 5 was never validated: performance on underrepresented populations degrades, so the Transformational estimate applies to a far smaller addressable population than claimed.

### Check 1: Tiered impact check

The longest high-confidence sub-chain is Steps 1–4 (Strong, Moderate, Moderate, Strong) **for patients in well-resourced settings**: this delivers Large impact and is fundable today. The full-chain Transformational claim requires Step 5 (diverse-population validation), which is Speculative. Accordingly, `achievable_impact_scale = Large` while full-chain `impact_scale = Transformational` — the gap between them is the non-AI work (access, capacity, validation).

### Check 1a: "Who benefits" annotation

Beneficiary population, step by step:
- Step 1 — device vendors and radiology departments (capability, not patient outcome).
- Step 2 — patients in well-resourced settings with functioning imaging-to-clinic pathways.
- Step 3 — insured patients with timely follow-up access. **This is where "who benefits" narrows sharply**: uninsured and low-capacity-system patients drop out here.
- Step 4 — patients who actually reach treatment.
- Step 5 — the underserved and demographically diverse populations the chain claims to reach — and the step that is unproven and unfunded.

The equity break is at Step 3: benefit shifts from privileged/insured populations to underserved populations exactly where the chain loses evidence and funding.

### Check 2: Confounder completeness

The five confounders (workflow integration, health system capacity, insurance access, training-data diversity, regulatory standards) are complete. No additional chain-negating confounder was found — the technology does not create a countervailing problem here (unlike, e.g., AI energy demand in grid ToCs). The chain is not invalidated, but it is heavily conditioned by capacity, access, and generalization.

### Check 3: Investable insight stress test

The insight (fund deployment studies in community settings for Steps 2–3, plus diverse-population validation for Step 5) maps directly to the primary confounders: workflow integration, access, and generalization. It does **not** default to a generic accuracy RCT. Feasibility: deployment studies are standard health-services-research methodology; no regulatory barrier; ~$50–100M is within range for major health funders. The insight **survives** Check 3.

### Check 3a: Adjacent investment reality check

Searching for investment addressing the specific bottleneck (deployment outcomes in community/low-resource settings, and diverse-population validation):
- FDA's Digital Health Center of Excellence focuses on approval, not post-deployment outcomes.
- NIH implementation-science funding for AI diagnostics is limited.
- Most health-system AI investment concentrates in high-resource academic medical centers.

The broad AI-diagnostics market is heavily funded, but that capital is **not** addressing this specific gap. Dedicated funding for the community-deployment and diverse-validation bottleneck is well under $100M, so the opportunity is genuinely underinvested — the insight stands as "Ready to fund" for that narrow gap.

### Check 4: Investment level sanity check

The weakest-link rollup returns Minimal/None (Step 5). This is not a surprising-but-spurious result: it reflects a real, specific underfunding (diverse-population validation), confirmed by Check 3a. The rollup is used to improve the chain (it points the investable insight at Step 5), not overridden.

### Check 4a: Investment Level Verification

Capital sources considered for each step: private industry R&D, VC/startup, federal/government, philanthropy, international bodies.
- Step 1 Heavy is credible only once incumbent device-maker R&D (GE, Siemens, Philips) is counted alongside AI-native VC — not AI VC alone.
- **Step 3 is the flagged case:** the AI-specific workflow/deployment investment is genuinely Light, but the underlying bottleneck (health-system capacity and access) draws large *non-AI* public-health and payer funding. Rating the step Light is correct **only** with the explicit scope annotation below; the step is not "starved of all capital," it is starved of *AI-directed* capital while the bottleneck itself is a non-AI institutional problem.
- Step 5 Minimal/None holds across all five capital categories — no major source funds diverse-population validation.
- Vendor-sponsored research note: device-maker efficacy studies count toward Investment Level but are discounted for Evidence Level (conflict of interest); no step here has Investment Level inflated above its Evidence Level on the strength of vendor studies alone.

### Check 4b: Capital Sources Annotation

Each Investment Level cell in the summary table carries its scope parenthetical, e.g. Step 1 "Heavy ($B+ imaging-AI VC + incumbent device-maker R&D)" and Step 3 "Light (AI-specific workflow/deployment investment only — general health-system capacity funding not counted)". The Step 3 parenthetical is the audit flag: it makes visible that the rating measures AI-directed capital, not total capital touching that link.

### Check 5: Feasibility of the chain's end state

The end state ("AI diagnostics work at scale across diverse populations") is hard to attribute to AI specifically: population-level survival gains are driven by screening rates, treatment advances, and access expansion simultaneously. This is a structural limitation, not a chain-negating finding. Any deployment study funded under the investable insight must build in attribution controls.

### Check 6: Causal DAG

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["Step 1: AI reads images<br>with clinician-level accuracy"]
        S2["Step 2: AI-detected anomalies<br>lead to earlier diagnosis"]
        S3["Step 3: Earlier diagnosis leads<br>to earlier treatment initiation"]
        S4["Step 4: Earlier treatment improves<br>survival and quality of life"]
    end

    subgraph Validity Modifier
        VM1["Step 5: Works at scale<br>across diverse populations"]
    end

    subgraph Confounders
        C1["Clinical workflow<br>integration"]
        C2["Health system<br>capacity"]
        C3["Insurance and<br>patient access"]
        C4["Population diversity<br>in training data"]
        C5["Regulatory<br>standards"]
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

**What the DAG reveals:** Training-data diversity (C4) feeds both Step 1 and Step 5 — one investment, two payoffs. Step 5 is a validity modifier on the whole chain, not a downstream link, so its Speculative rating discounts every upstream impact estimate. The evidence bottleneck sits at Steps 2–3, gated by workflow, capacity, and access — none of which better AI models fix.

### Skeptical Review: What's Broken

1. The Transformational impact claim overstates reach. Step 5 is Speculative with Minimal/None investment, so the realized impact today is Large for a demographically narrow, well-resourced population — not Transformational.
2. Steps 2–3 are the load-bearing links and they break on non-AI problems (workflow, capacity, access). AI improves Step 1, which is already solved; it does little for the steps that actually gate patient benefit.
3. Step 3's Investment Level is meaningful only with its scope annotation. Stated as a bare "Light" it would mislead — the bottleneck draws heavy non-AI funding while AI-directed capital is thin.

### Skeptical Review: What's Salvageable (if anything)

Only the Steps 1–2 sub-chain, restricted to well-resourced settings, is a defensible AI investment, and even that delivers Large (not Transformational) impact. Everything downstream of Step 2 — treatment access (Step 3), the survival endpoint's dependence on that access (Step 4), and cross-population generalization (Step 5) — turns on capacity, insurance, and validation that AI does not change. The investable action is narrow and specific: deployment studies and diverse-population validation. There is no broader AI investment story here, and the chain should not be presented as one.

### claims_qc record (DB write)

```
toc_id                          = <Diagnostics ToC id>
verdict                         = "conditional"
reviewer                        = "skeptical-review (dry-run v2)"
pre_mortem                      = (Check 0 above)
tiered_impact                   = (Check 1)
who_benefits                    = (Check 1a — equity break at Step 3)
confounder_completeness         = (Check 2 — complete, no chain-negating miss)
investable_insight_stress_test  = (Check 3 — survives)
adjacent_investment_check       = (Check 3a — gap under $100M, genuinely underinvested)
investment_level_sanity         = (Check 4 — rollup is real, not spurious)
investment_level_verification   = (Check 4a — Step 3 flagged; all 5 capital categories considered)
capital_sources_annotation      = (Check 4b — scope parentheticals on every Investment Level cell)
end_state_feasibility           = (Check 5 — attribution limitation noted)
dag_built                       = 1
whats_broken                    = (3 items above)
whats_salvageable               = (Steps 1–2 only, Large not Transformational)
evidence_level_before           = "Speculative"
evidence_level_after            = "Speculative"
```

### Verdict: conditional

The chain passes review with one required revision: set `achievable_impact_scale = Large` and treat Transformational as gated on Step 5 evidence. The investable insight is defensible and specific. ToC stays `research-complete`; it does not become `investment-ready` (no `verdict = 'pass'` row, so the schema gate trigger would block the promotion anyway).

---

## Protocol verification result

**Status: PASS**

- Evidence Level uses only {Strong, Moderate, Speculative, None} — no numeric scale anywhere.
- Every Gap Type used (Not a Gap, Needs Evidence, Needs Capital, Needs Evidence + Capital) is one of the canonical eight options.
- Every `Value if we stop here` used (Low, Large, Transformational) is one of the canonical four options.
- All six main skeptical-review checks (0–5 plus the DAG, Check 6) ran, and sub-checks 1a, 4a, and 4b ran explicitly.
- No invented enum values; no out-of-taxonomy labels.
- The salvage section is bounded and non-redemptive: it narrows the investable story rather than rescuing the chain.

Ready for Phase 2 (seed AI-for-Science ToC candidates).
