# Causal DAG Template

*Source: Prompt: Generate Causal DAG Analysis + DAG Prototype: Diagnostics → Earlier Detection → Lives Saved (Notion). Do not rewrite — reference.*

---

## Purpose

A Mermaid DAG adds rigor to a theory of change by making confounders visible — external variables that affect one or more steps but aren't controlled for in the existing evidence. This surfaces hidden dependencies, conditional assumptions, and structural anomalies that a linear chain obscures.

DAGs reveal three things that matter for investment decisions:
1. **Shared bottlenecks** — one investment that unblocks multiple impact pathways simultaneously
2. **Hidden binding constraints** — where the real bottleneck isn't where you'd expect
3. **Conditional evidence** — where "Strong" evidence at one step assumes conditions that haven't been tested

---

## When to Build a DAG

Build a DAG for every ToC after skeptical review completes. The DAG formalizes findings from `methodology/skeptical-review.md` Checks 0–5 and is saved to `research-log/dag-[toc-name].md`.

---

## DAG Construction Steps

### Step 1: Pull the chain

Retrieve the ToC from `db/gap_map.sqlite`:

```sql
SELECT t.name, t.evidence_strength, t.mechanism, t.claim,
       s.summary, s.key_findings, s.notable_gaps
FROM theories_of_change t
LEFT JOIN toc_summary s ON s.toc_id = t.id
WHERE t.name = ?;

SELECT url, title, excerpt, relevance_note
FROM data_sources
WHERE toc_id = ?;
```

Order steps by the causal chain defined in the research log.

### Step 2: Identify 3–5 confounders

Confounders must be:
- **External variables** — not weak links already in the chain
- **Mechanically specific** — name the actual causal path (not just "policy barriers")
- **Testable** — something that could in principle be measured or controlled for

Find: shared confounders (affect 2+ steps), validity modifiers (affect the whole chain rather than sitting downstream), and chain-negating confounders.

### Step 3: Build the Mermaid diagram

```mermaid
graph LR
    subgraph Main Causal Chain
        S1["Step 1: [short claim]"]
        S2["Step 2: [short claim]"]
        S3["Step 3: [short claim]"]
        S4["Step 4: [short claim]"]
        S5["Step 5: [short claim]"]
    end

    subgraph Confounders
        C1["[Confounder name]"]
        C2["[Confounder name]"]
        C3["[Confounder name]"]
    end

    S1 ==>|"STRONG ✅"| S2
    S2 ==>|"MODERATE ⚠️"| S3
    S3 ==>|"SPECULATIVE ❓"| S4
    S4 ==>|"MODERATE ⚠️"| S5

    C1 -.->|"confounder"| S2
    C2 -.->|"confounder"| S3
    C3 -.->|"confounder"| S4

    style S1 fill:#2d8a4e,color:#fff
    style S2 fill:#c9a227,color:#fff
    style S3 fill:#d4652a,color:#fff
    style S4 fill:#c9a227,color:#fff
    style S5 fill:#2d8a4e,color:#fff
```

**Evidence level colors:**
- Strong: `fill:#2d8a4e,color:#fff`
- Moderate: `fill:#c9a227,color:#fff`
- Speculative: `fill:#d4652a,color:#fff`
- None: `fill:#c0392b,color:#fff`

**Arrow labels:** `STRONG ✅` / `MODERATE ⚠️` / `SPECULATIVE ❓` / `NONE ❌`

**Validity modifiers** — if a step modifies the whole chain rather than sitting downstream, put it in a separate subgraph and draw dashed arrows into all affected steps:

```mermaid
    subgraph Validity Modifier
        VM1["[Condition that applies to all steps]"]
    end
    VM1 -.->|"validity modifier"| S1
    VM1 -.->|"validity modifier"| S2
    VM1 -.->|"validity modifier"| S3
```

---

## DAG Output Format

Save to `research-log/dag-[toc-slug].md` with this structure:

```markdown
# Causal DAG: [ToC Name]

## The DAG

[mermaid diagram here]

## What the DAG reveals

### Shared confounders
[One variable that affects 2+ steps. Explain the investable implication:
one intervention, multiple payoffs.]

### The evidence bottleneck
[Where the chain's weakest links actually are, and whether public attention
is misallocated to stronger links. State the investable insight clearly:
what specific study or program would a funder fund to strengthen the weakest link?]

### Structural anomalies (if any)
[Steps that function differently than they appear: validity conditions,
mediators that are actually colliders, steps that should branch rather than chain linearly.]

## Key Confounders Table

| Confounder | Affects Steps | Why it matters | Controlled in existing evidence? |
|---|---|---|---|
| [name] | [steps] | [one sentence] | No / Partially / Yes — [explanation] |

## Design flags (optional)
[Any structural decisions or open questions specific to this ToC.]
```

---

## Worked Example

The Diagnostics → Earlier Detection → Lives Saved DAG (from Notion) demonstrates the pattern:

**What it revealed:**
- Shared confounder: "Population diversity in training data" affects both Step 1 (accuracy) and Step 5 (scalability) — a single investment in diverse training datasets addresses two gaps simultaneously.
- Evidence bottleneck: Steps 2–3 (clinical workflow, health system capacity) are the weakest links, not Step 1 (AI accuracy). Most public attention focuses on Step 1, but no amount of accuracy improvement can fix workflow or capacity constraints.
- Validity modifier: Step 5 ("works at scale across diverse populations") isn't downstream of Step 4 — it's a validity condition that modifies the entire chain. If AI doesn't generalize to diverse populations, the entire chain's impact estimate shrinks.

**Investable insight from the DAG:**
> The highest-leverage gap is not better AI models. It's funding real-world deployment studies that measure whether AI-flagged findings actually accelerate diagnosis and treatment in clinical workflows (Steps 2–3). This is a Needs Investment gap.

---

## Quality Checklist

After building the DAG:

- [ ] Every step in the chain has a node in the diagram
- [ ] Evidence level colors match the DB ratings
- [ ] At least 3 confounders identified, each with a clear mechanism
- [ ] At least one shared confounder (affects 2+ steps) with its investable implication explained
- [ ] The investable insight is specific and actionable, not generic
- [ ] No confounder is just restating a gap already in the chain
- [ ] Validity modifiers drawn as modifiers (into all steps), not as downstream nodes
- [ ] Structural anomalies flagged if present
- [ ] DAG saved to `research-log/dag-[toc-slug].md`
