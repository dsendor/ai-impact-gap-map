# Causal DAG Template

*Ported from the Notion ground-truth pages "Prompt: Generate Causal DAG Analysis for a Theory of Change" and "Causal DAG Prototype: Diagnostics → Earlier Detection → Lives Saved".*

A DAG (directed acyclic graph) adds rigor to a linear theory of change by making **confounders** visible — external variables that affect one or more steps but are not controlled for in the cited evidence. This surfaces hidden dependencies, conditional assumptions, and structural anomalies that a linear chain obscures.

Build a DAG as Check 6 of the skeptical review (see `skeptical-review.md`), or standalone for any ToC. Save the artifact as a markdown file in `research-log/` and link it from `theories_of_change.dag_page`.

---

## Inputs

Pull all `claims` rows for the ToC, ordered by `step`. From the skeptical review you should already have: the confounders (Check 2), the evidence bottleneck and investable insight (Checks 3, 3a, 4), and any validity modifiers (Check 5).

Identify **3–5 key confounders** — external variables, not weak links already in the chain. Exhaustive identification is a later concern; for now, 3–5 is right.

---

## Section 1: Mermaid DAG diagram

Draw a `graph LR` Mermaid diagram with:

- A **Main Causal Chain** subgraph: nodes `S1`–`SN`, one per step, labeled with a short version of the claim.
- Thick arrows (`==>`) between steps, labeled with the evidence level plus emoji: `STRONG ✅`, `MODERATE ⚠️`, `SPECULATIVE ❓`, `NONE ❌`.
- A **Confounders** subgraph: nodes `C1`–`C5`, one per confounder.
- Dashed arrows (`-.->`) from confounders to the steps they affect, labeled `"confounder"`.
- If a step is a **validity modifier** (it modifies the whole chain rather than sitting downstream — see Check 5), draw it with dashed arrows into all the steps it conditions, rather than as a terminal link.
- Node colors by evidence level:
  - Strong: `fill:#2d8a4e,color:#fff`
  - Moderate: `fill:#c9a227,color:#fff`
  - Speculative: `fill:#d4652a,color:#fff`
  - None: `fill:#c0392b,color:#fff`

## Section 2: "What the DAG reveals"

Write 2–3 subsections analyzing what the graph structure exposes that the linear chain does not:

- **Shared confounders** — where one variable affects multiple steps. Explain the investable implication: one intervention, multiple payoffs.
- **The evidence bottleneck** — where the chain's weakest links actually are, and whether public attention is misallocated to stronger links. State the **investable insight** clearly: what specific study or program would a funder fund to strengthen the weakest link?
- **Structural anomalies** — steps that function differently than they appear: validity conditions, mediators that are actually colliders, steps that should branch rather than chain linearly.

## Section 3: Key Confounders Table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| name | which steps or transitions | one sentence on the mechanism | No / Partially / Yes, with brief explanation |

## Section 4: Design flags (optional)

Note structural decisions or open questions: steps that might be validity modifiers, cross-ToC confounder overlaps, or points where the chain should branch.

---

## Style

- Direct and analytical. No filler. Frame insights for funders and reviewers — what would they learn from the DAG that the linear chain hides?
- Use "investable insight" when identifying where funding could make a difference.
- 3–5 confounders maximum. Confounders must be *external variables*, not weak links already in the chain.

---

## Quality checklist

- [ ] Every step in the chain has a node in the DAG
- [ ] Evidence-level colors match the database ratings
- [ ] At least 3 confounders identified, each with a clear mechanism
- [ ] At least one shared confounder (affects 2+ steps) with its investable implication explained
- [ ] The investable insight is specific and actionable, not generic
- [ ] No confounder merely restates a gap already in the chain
- [ ] Structural anomalies / validity modifiers flagged if present

---

## Worked example: Diagnostics → Earlier Detection → Lives Saved

This is the prototype to match for format, tone, and depth.

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["Step 1: AI reads images<br>with clinician-level accuracy"]
        S2["Step 2: AI-detected anomalies<br>lead to earlier diagnosis"]
        S3["Step 3: Earlier diagnosis leads<br>to earlier treatment initiation"]
        S4["Step 4: Earlier treatment improves<br>survival and quality of life"]
        S5["Step 5: AI diagnostics work<br>at scale across diverse populations"]
    end

    subgraph Confounders
        C1["Clinical workflow<br>integration"]
        C2["Health system<br>capacity"]
        C3["Insurance and<br>patient access"]
        C4["Population<br>diversity in<br>training data"]
        C5["Regulatory<br>standards"]
    end

    S1 ==>|"STRONG ✅"| S2
    S2 ==>|"MODERATE ⚠️"| S3
    S3 ==>|"MODERATE ⚠️"| S4
    S5 -.->|"SPECULATIVE ❓"| S1
    S5 -.->|"SPECULATIVE ❓"| S2
    S5 -.->|"SPECULATIVE ❓"| S3
    S5 -.->|"SPECULATIVE ❓"| S4

    C1 -.->|"confounder"| S2
    C2 -.->|"confounder"| S3
    C3 -.->|"confounder"| S3
    C3 -.->|"confounder"| S4
    C4 -.->|"confounder"| S1
    C4 -.->|"confounder"| S5
    C5 -.->|"confounder"| S1
    C5 -.->|"confounder"| S5

    style S1 fill:#2d8a4e,color:#fff
    style S4 fill:#2d8a4e,color:#fff
    style S2 fill:#c9a227,color:#fff
    style S3 fill:#c9a227,color:#fff
    style S5 fill:#d4652a,color:#fff
```

### What the DAG reveals

**Shared confounders create hidden dependencies.** Population diversity in training data (C4) affects *both* Step 1 (accuracy) and Step 5 (scalability). In a linear chain these look like separate problems; the DAG shows they share a root cause, so a single investment in diverse training datasets addresses two gaps at once — one intervention, two payoffs. Insurance and patient access (C3) affects *both* Step 3 and Step 4, which means the Strong evidence at Step 4 is *conditional*: it assumes access exists.

**The evidence bottleneck is Steps 2–3, not Step 1.** Step 1 has Strong evidence and 223+ FDA-authorized devices, and most public attention focuses there. But the chain's weakest links are Steps 2 and 3 (both Moderate), gated by confounders — clinical workflow integration and health system capacity — that no amount of AI accuracy improvement can fix. **Investable insight:** the highest-leverage gap is not better AI models; it is funding real-world deployment studies measuring whether AI-flagged findings actually accelerate diagnosis and treatment in clinical workflows.

**Step 5 is a validity modifier on the whole chain.** Scalability across populations is not downstream of Step 4 — it is a validity condition that modifies the entire chain (drawn with arrows into Steps 1–4). Rated Speculative with Minimal/None investment, it is the most critical underfunding in the chain.

### Key confounders table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| Clinical workflow integration | 1 → 2 | AI accuracy in the lab is not AI usefulness in practice. Clinicians may ignore or override AI flags. | No. Most studies are lab benchmarks, not workflow studies. |
| Health system capacity | 2 → 3 | Earlier detection is useless if follow-up appointments take months. Capacity bottlenecks negate speed gains. | No. No AI diagnostic study measures downstream system-capacity effects. |
| Insurance and patient access | 2 → 3, 3 → 4 | Uninsured patients may not act on early detection. Strong Step 4 evidence assumes access. | Partially. Oncology survival data controls for treatment receipt, but not access barriers. |
| Population diversity in training data | 1, 5 | Known performance gaps on underrepresented groups. Accuracy claims may not generalize. | No. FDA approval does not require real-world diversity testing. |
| Regulatory standards | 1, 5 | The FDA 510(k) pathway does not require clinical-outcome evidence, only accuracy benchmarks. | N/A — this is a gap in the regulatory framework itself. |
