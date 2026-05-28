# Initial Research Protocol for Theories of Change

*Ported from the Notion ground-truth page "Initial Research Protocol for Theories of Change". This is the Phase 2 (research and evidence gathering) protocol. Phase 3 (skeptical review) is a separate process run by an independent sub-agent using `skeptical-review.md`.*

A repeatable process for conducting deep research on a Theory of Change and producing a fully populated ToC entry in the gap map (the `theories_of_change` summary row plus one `claims` row per step in `db/gap_map.sqlite`).

---

## Purpose

Given a ToC hypothesis (a causal chain claiming AI will produce a benefit or harm), this protocol produces:

1. A fully defined causal chain (3–6 steps)
2. Per-step evidence assessment with cited sources
3. Per-step investment level assessment with capital sources
4. Gap type classification per step and for the overall chain
5. A chain narrative summarizing the story
6. An impact estimate with population sizing
7. Key confounders (step-level and chain-negating)
8. An investable insight and recommended action
9. A summary chain table
10. Individual claim rows for each step in the chain

The initial research should be thorough and honest. The explicit adversarial posture is reserved for Phase 3.

---

## Inputs

Before starting, you need:

- **ToC hypothesis** — a short description of the causal chain (e.g., "AI Tutoring → Personalized Learning → Better Outcomes")
- **Domain** — which domain this falls under (see the canonical domain list in `db/schema.sql`)
- **Type** — Benefit, Harm, or Mitigation
- **Geographic scope** — Global or other
- **Any seed context** — initial notes, key questions, or known data points

---

## Step-by-step process

### Step 1: Define the causal chain

Break the ToC into 3–6 discrete causal steps. Each step should be a **testable claim** (not a vague aspiration), **causally connected** to the next step (if step N fails, step N+1 cannot happen), and **specific enough to evaluate** with evidence.

Guidelines:
- Start with the AI capability (what the technology does) and end with the societal outcome (what changes for people).
- Each intermediate step should represent a meaningful causal link, not a restatement.
- Benefit chains end with a measurable positive outcome; harm chains with a measurable negative outcome; mitigation chains with a reduction of a specific harm.

**Quality check:** Read the chain backwards. Does each step *require* the previous step? If step 3 could happen without step 2, the chain is poorly constructed.

### Step 2: Research evidence for each step

For each step, conduct deep research across academic studies (peer-reviewed and preprints), government/institutional reports, industry data, investigative journalism, and existing meta-analyses or systematic reviews (strongest evidence).

For each piece of evidence, record: source name and URL, key finding (one sentence), study type (RCT, observational, case study, expert opinion, etc.), sample size and population, date published, and limitations or caveats. Store these as `data_sources` rows linked to the claim.

Important rules:
- Prioritize evidence that tests the *causal link* between steps, not just evidence that each step exists independently.
- Look for evidence *against* the claim, not just in favor.
- Note the comparison group: is this compared to nothing, to the status quo, or to the best alternative?

### Step 3: Rate evidence strength per step

Assign one of the four named Evidence Levels — **Strong, Moderate, Speculative, None** — defined in `scoring-rubric.md`. There is no numeric scale.

Common pitfalls:
- Do not rate a step Strong just because the technology works. The question is whether the *causal link to the next step* is supported.
- Vendor-sponsored research counts toward Investment Level but should be flagged for conflict of interest when assessing Evidence Level.
- "Widely believed" is not evidence. If everyone assumes it but no one has tested it, the level is Speculative or None.

### Step 4: Assess investment level per step

Assign one of the Investment Levels — **Heavy, Moderate, Light, Minimal/None, Unknown** — defined in `scoring-rubric.md`.

**Count ALL capital sources.** For each step, explicitly identify private industry R&D, VC/startup funding, federal/government programs, philanthropy, and international bodies. If a rating reflects only one category (e.g., AI-native VC), it is probably wrong. In domains like pharma or energy, incumbent industry R&D is often the dominant capital flow.

Record capital sources in parenthetical form in `investment_notes`: `Heavy ($X industry R&D + $Y AI VC)` or `Light (AI-native VC only; industry R&D not counted)`.

### Step 5: Classify gap type

For each step, and for the chain overall, assign a **Gap Type** from the canonical eight-option set defined in `scoring-rubric.md`: Needs Evidence, Needs Capital, Needs Time, Needs Evidence + Time, Needs Evidence + Capital, Needs Capital + Time, Needs Evidence + Capital + Time, Not a Gap.

Set the `gap` boolean to 1 for any step that is a genuine evidence or implementation gap. The **primary gap type** for the chain is determined by the weakest link — the step with the most critical gap.

### Step 6: Identify key confounders

List confounders at two levels:

- **Step-level confounders** — variables that could weaken a specific step's causal link.
- **Chain-negating confounders** — variables that could invalidate the entire chain. These are the most important. Look specifically for:
  - Does the technology itself create a countervailing problem? (e.g., AI energy demand vs. AI grid savings)
  - Does the chain assume institutional/regulatory conditions that do not exist?
  - Does the chain assume the target population will behave as modeled?
  - Is there a competing ToC in this map (benefit vs. harm) that directly conflicts?

For each confounder, note which step(s) it affects, the mechanism (how it breaks the chain), and whether it is controlled for in existing evidence.

### Step 7: Write the chain narrative

Write a 3–5 sentence narrative that states the chain's core claim, identifies where evidence is strongest, identifies where the chain weakens or breaks, and notes the key tension or insight.

> Example (AI Tutoring): This chain claims AI tutoring can democratize personalized instruction for ~1.6B students, addressing Bloom's 2-sigma problem at near-zero marginal cost. Evidence is strongest at the endpoints: AI tutors deliver measurable learning gains (0.2–0.6 SD in meta-analyses) and education quality reliably predicts life outcomes. The chain weakens in the middle: no longitudinal evidence that gains persist or transfer, and most evidence is concentrated in math/reading for K–12.

### Step 8: Define the impact estimate

Quantify the potential impact: the **population affected** (be specific — name the population), the **Impact Scale** (Transformational / Large / Moderate / Small), a **key statistic** that sizes the opportunity or threat, and the **market/investment context**.

> Example: ~1.6B students in primary/secondary education globally. Bloom's 2-sigma problem (1984) showed 1-on-1 tutoring produces a 2 SD improvement; AI could democratize this at near-zero marginal cost. Market projected at $6B+ by 2030, but societal value is orders of magnitude larger.

### Step 9: Define the investable insight and investment case

The **investable insight** answers: if a funder wanted to act on this ToC, what specifically should they do?

Rules:
- Be specific. "Fund more research" is not an investable insight. "Fund longitudinal tracking infrastructure embedded in existing platforms with millions of users" is.
- Map the action to the specific gap type and the specific step where the chain breaks.
- Check feasibility given the domain's regulatory and institutional structure.
- Estimate a dollar range if possible.

The **investment case** is a 2–3 sentence version a non-expert could understand — the elevator pitch for the ToC.

### Step 10: Build the summary chain table

Create a table with these seven columns:

| Step | What it claims | Evidence Level | Value if we stop here | Investment Level | Key Bottleneck | AI changes this? |
|---|---|---|---|---|---|---|

- **Value if we stop here** — bold the impact level and name the beneficiary population.
- **Investment Level** — with a parenthetical noting key funders or dollar amounts.
- **Key Bottleneck** — the primary barrier blocking this step.
- **AI changes this?** — Yes / Partially / Unknown / No, with a short explanation. This distinguishes steps where AI is the solution from steps where AI is irrelevant to the actual bottleneck.

Highlight the bottleneck row (the weakest link). After the table, add a one-to-three-sentence structural insight: the single most important finding.

### Step 11: Create the investment opportunity summary

Capture a short investment-opportunity framing for the ToC: a one-sentence statement of the gap, the specific dollar range and what it funds, why it is not already being done, and the investment type (philanthropy / government / private sector / mix).

### Step 12: Write the claim rows

For each step in the chain, write a row to the `claims` table in `db/gap_map.sqlite` with: `causal_claim`, `theory_of_change`, `step`, `domain`, `type`, `evidence_level`, `gap`, `gap_type`, `impact_scale`, `impact_estimate`, `time_horizon`, `key_evidence`, `source`, `notes`, `value_if_we_stop_here`, `investment_level`, `investment_notes`, and the `toc_id` linking back to the summary row. Attach `data_sources` rows for every cited source (URLs required). The Diagnostics chain in `causal-dag-template.md` is the worked reference for the level of depth expected.

### Step 13: Populate the ToC summary row

Write or update the `theories_of_change` row with: `theory_of_change` (name), `domain`, `type`, `impact_scale`, `impact_estimate`, `weakest_evidence_level` (the weakest link across all steps), `investment_level` (weakest link across all steps), `primary_gap_type`, `chain_narrative`, `investable_insight`, `investment_case`, `key_confounders`, `num_steps`, `num_gaps`, and `time_horizon`. Set `status` to `research-complete` (it cannot become `investment-ready` until Phase 3 produces a passing `claims_qc` row).

---

## Output checklist

Before marking a ToC research-complete:

- [ ] Causal chain defined (3–6 steps, each testable)
- [ ] Evidence researched and cited for every step (with URLs)
- [ ] Evidence Level rated per step (named values only)
- [ ] Investment Level rated per step with capital sources
- [ ] Gap Type classified per step and overall (canonical eight-option set)
- [ ] Key confounders listed (step-level and chain-negating)
- [ ] Chain narrative written (3–5 sentences)
- [ ] Impact estimate quantified with population and scale
- [ ] Investable insight defined (specific, actionable, feasible)
- [ ] Summary chain table created (7 columns, bottleneck highlighted)
- [ ] Claim rows written to the `claims` table
- [ ] ToC summary row populated, `status = research-complete`
- [ ] All sources have URLs

---

## What this protocol does NOT cover

The following are handled by `skeptical-review.md` (Phase 3, run by an independent sub-agent):

- Pre-mortem analysis
- Adversarial challenge of evidence ratings
- Confounder completeness check
- Investable insight stress test
- Adjacent investment reality check
- Investment level verification (Checks 4a / 4b)
- Feasibility of the end state
- Causal DAG construction (see `causal-dag-template.md`)
- The "What's Broken" and "What's Salvageable" sections

---

## Reference files

- Scoring definitions: `scoring-rubric.md`
- Skeptical review (Phase 3): `skeptical-review.md`
- Causal DAG construction: `causal-dag-template.md`
- Worked example (gold standard): the Diagnostics chain in `causal-dag-template.md`
- Schema and canonical option sets: `db/schema.sql`
