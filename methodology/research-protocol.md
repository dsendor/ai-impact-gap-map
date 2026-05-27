# Research Protocol for Theories of Change

*Source: Initial Research Protocol for Theories of Change (Notion). Do not rewrite — reference.*

This is Phase 2 (research and evidence gathering). Phase 3 (skeptical review) is a separate process run by an independent sub-agent using `methodology/skeptical-review.md`.

---

## Purpose

Given a Theory of Change hypothesis, this protocol produces:

1. A fully defined causal chain (3–6 steps)
2. Per-step evidence assessment with cited sources
3. Per-step investment level assessment with capital sources
4. Gap type classification per step and for the overall chain
5. A chain narrative summarizing the story
6. An impact estimate with population sizing
7. Key confounders (step-level and chain-negating)
8. An investable insight and recommended action
9. A summary chain table
10. Rows written to `db/gap_map.sqlite`

---

## Inputs

Before starting a ToC research pass, confirm:

- **ToC hypothesis** — short description of the causal chain (e.g., "AI-assisted literature synthesis → faster research cycles")
- **Domain** — for this project: `ai-for-science`
- **Type** — Benefit, Harm, or Mitigation
- **Geographic scope** — default: global
- **Seed context** — initial notes, key questions, known data points

---

## Step-by-Step Process

### Step 1: Define the causal chain

Break the ToC into 3–6 discrete causal steps. Each step must be:

- A **testable claim** (not a vague aspiration)
- **Causally connected** to the next step (if Step N fails, Step N+1 cannot happen)
- **Specific enough to evaluate** with evidence

Guidelines:
- Start with the AI capability (what the technology does)
- End with the societal outcome (what changes for people)
- For Benefit chains: end with a measurable positive outcome
- For Harm chains: end with a measurable negative outcome
- For Mitigation chains: end with a reduction of a specific harm

**Quality check:** Read the chain backwards. Does each step *require* the previous step?

---

### Step 2: Research evidence for each step

For each step, search for:
- Academic studies (peer-reviewed, preprints via arXiv, Semantic Scholar)
- Government/institutional reports (WHO, OECD, NSF, NIH, etc.)
- Industry data (market reports, company disclosures)
- Investigative journalism (for emerging or under-studied areas)
- Existing meta-analyses or systematic reviews (strongest evidence)

Use `WebSearch` for broad lookups, `WebFetch` for specific papers and pages. Brave Search MCP (`.mcp.json`) is available as a backstop.

For each piece of evidence, record:
- Source name and URL
- Key finding (one sentence)
- Study type (RCT, observational, case study, expert opinion, etc.)
- Sample size and population
- Date published
- Limitations or caveats

**Rules:**
- Prioritize evidence that tests the *causal link* between steps, not just evidence that each step exists independently
- Look for evidence *against* the claim, not just in favor
- Note the comparison group: compared to nothing, the status quo, or the best alternative?

---

### Step 3: Rate evidence strength per step

Use the `evidence_strength` field (1–5 scale) per `methodology/scoring-rubric.md`:

| Rating | Label |
|---|---|
| 5 | Strong — replicated, regulatory-grade, or large-scale empirical |
| 4 | Moderate — single well-designed study or expert consensus with data |
| 3 | Speculative — expert opinion, theory, anecdote, vendor claims |
| 2 | Weak — preliminary signals only |
| 1 | None — no evidence specific to this claim exists |

**Common pitfalls:**
- Don't rate Strong just because the technology works. The question is whether the *causal link* to the next step is supported.
- Vendor-sponsored research flags for conflict of interest in evidence level.
- "Widely believed" is not evidence.

---

### Step 4: Assess investment level per step

Count ALL capital sources: private industry R&D, VC/startup funding, federal/government programs, philanthropy, international bodies.

Use `Heavy / Moderate / Light / Minimal-None` per `methodology/scoring-rubric.md`. Record capital sources in parenthetical format: `Heavy ($X industry R&D + $Y AI VC)`.

---

### Step 5: Classify gap type

For each step and the overall chain, assign `gap_classification` per `methodology/scoring-rubric.md`:

- **Needs Evidence** — commission research
- **Needs Capital** — fund deployment
- **Needs Evidence + Capital** — fund pilots with built-in measurement
- **Needs Evidence + Time** — start measurement infrastructure now
- **Harm Unmeasured** — mandate monitoring
- **No Gap** — monitor, no action needed

The primary gap type for the chain is determined by the weakest link.

---

### Step 6: Identify key confounders

List confounders at two levels:

**Step-level confounders:** Variables that could weaken a specific step's causal link.

**Chain-negating confounders:** Variables that could invalidate the entire chain. Look specifically for:
- Does the technology itself create a countervailing problem?
- Does the chain assume institutional/regulatory conditions that don't exist?
- Does the chain assume the target population will behave as modeled?
- Is there a competing ToC in the same map (benefit vs. harm) that directly conflicts?

For each confounder, note: which step(s) it affects, the mechanism (how it breaks the chain), and whether it's controlled for in existing evidence.

---

### Step 7: Write the chain narrative

Write 3–5 sentences that:
- State the chain's core claim
- Identify where evidence is strongest
- Identify where the chain weakens or breaks
- Note the key tension or insight

**Example:**
> This chain claims AI-assisted literature synthesis can reduce the time for researchers to identify relevant prior work from weeks to hours, potentially accelerating research cycles across all science domains. Evidence is strongest at the capability level: large language models demonstrate strong performance on scientific question-answering benchmarks. The chain weakens at Steps 3–4: there is no longitudinal evidence that synthesis tool adoption measurably accelerates publication rates or discovery, and most evidence concentrates on accuracy benchmarks rather than downstream research productivity.

---

### Step 8: Define impact estimate

Quantify the potential impact:
- **Population affected** — how many researchers, patients, or others could this benefit/harm?
- **Impact scale** — Transformational / Large / Moderate / Small per rubric
- **Key statistic** — one anchor number that sizes the opportunity or threat
- **Market/investment context** — how much is flowing into this space?

---

### Step 9: Define investable insight

The investable insight answers: **"If a funder wanted to act on this ToC, what specifically should they do?"**

Rules:
- Be specific. "Fund more research" is not an investable insight.
- Map the action to the specific gap type and the specific step where the chain breaks.
- Check feasibility: is this action actually possible given the domain's regulatory structure?
- If the real blockers are policy or infrastructure, say so — don't default to "fund a study."
- Estimate a dollar range if possible.

---

### Step 10: Build the summary chain table

Create a 7-column table for the research log:

| Step | What it claims | Evidence Level | Value if we stop here | Investment Level | Key Bottleneck | AI changes this? |
|---|---|---|---|---|---|---|
| 1 | ... | Strong/Moderate/Speculative/None | **Impact level** for beneficiary pop | Heavy/Moderate/Light/Minimal (sources) | Primary barrier | ✅ Yes / ⚠️ Partially / ❓ Unknown / ❌ No |

Highlight the bottleneck row (weakest link). After the table, add a structural insight: the single most important finding from this chain.

---

### Step 11: Write rows to the database

Write results to `db/gap_map.sqlite`:

```sql
-- Main ToC row
INSERT INTO theories_of_change (
    name, short_description, claim, mechanism, domain, status,
    evidence_strength, gap_classification, investment_signal,
    last_reviewed, reviewer
) VALUES (?, ?, ?, ?, 'ai-for-science', 'skeptical-review-pending', ?, ?, ?, datetime('now'), ?);

-- Sources
INSERT INTO data_sources (toc_id, url, title, authors, year, source_type, excerpt, relevance_note)
VALUES (?, ?, ?, ?, ?, ?, ?, ?);

-- Summary
INSERT INTO toc_summary (toc_id, summary, key_findings, notable_gaps)
VALUES (?, ?, ?, ?);

-- Log decision
INSERT INTO decisions (decision, rationale, made_by, toc_id, run_id)
VALUES (?, ?, ?, ?, ?);
```

**Status after initial research:** Set `status = 'skeptical-review-pending'`. Do NOT set `investment-ready` — that requires a passing `claims_qc` row from the skeptical review.

---

## Output Checklist

Before handing off to skeptical review:

- [ ] Causal chain defined (3–6 steps, each testable)
- [ ] Evidence researched and cited for every step (URLs required)
- [ ] Evidence Strength rated per step
- [ ] Investment Level rated per step with capital sources
- [ ] Gap Type classified per step and overall
- [ ] Key confounders listed (step-level and chain-negating)
- [ ] Chain narrative written (3–5 sentences)
- [ ] Impact estimate quantified with population and scale
- [ ] Investable insight defined (specific, actionable, feasible)
- [ ] Summary chain table created (7 columns, bottleneck highlighted)
- [ ] Rows written to `db/gap_map.sqlite` (status = `skeptical-review-pending`)
- [ ] All sources have URLs in `data_sources` table
- [ ] Entry in `research_runs` updated with rows_created count
