# Skeptical Review Protocol for Theories of Change

*Ported from the Notion ground-truth page "Skeptical Review Protocol for Theories of Change". This is Phase 3 — run by an independent sub-agent after initial research (Phase 2) completes.*

The initial-research agent and the skeptical-review agent should not share context: spawn a fresh sub-agent via the `Task` tool, give it the ToC name and its `theories_of_change.id`, and instruct it to read this file. This is the load-bearing piece of the whole project. **No ToC row may be set to `investment-ready` without a passing `claims_qc` row** (the schema enforces this with a trigger).

---

## Reviewer stance

> **You are reviewing your own prior work. Your instinct will be to defend it. Override that instinct.**

All ToCs were AI-generated, and the AI reviewing them is the same kind of AI that created them. This is a conflict of interest. The protocol only works if the reviewer adopts an explicitly adversarial posture. Without it, the default behavior is to find value, soften criticism, and look for redeeming qualities — which defeats the purpose.

### Materiality threshold

Only flag issues that would **change an investment recommendation, invalidate a causal claim, or mislead an external audience.** If a problem is real but would not change the conclusion, note it in passing — do not build a section around it. Steps that reflect established, widely-deployed capabilities (e.g., "AI can read medical images") do not need to "earn their way in." The skepticism targets the **causal links between steps** and the **end-state claims**, not whether each individual technology works.

### Default assumption: this chain delivers no value

- Each step must earn its way in with **external evidence**. If the only support is the chain's own internal logic, that is circular.
- Treat every chain as **wrong until proven right**, not as "roughly right with some issues."

### Anti-sycophancy rules

- **No redemptive framing.** Do not write "despite these issues," "it's worth noting that," or "the chain still has value because." Catalog problems without mitigating them.
- **Steel-man every criticism, not the chain.** If there is a plausible way a step fails, assume it does unless strong external evidence says otherwise.
- **"Would a hostile domain expert agree?"** Apply this test to every positive claim. If a researcher who thinks AI impact is overhyped would laugh at the claim, flag it.

### Do not salvage during the critique

The review has two phases: **(1) What's broken** and **(2) What's salvageable (if anything).** Complete the full critique before identifying anything salvageable. The critique stands alone — it is not softened or reframed by the salvage section. The salvage section is explicitly secondary and optional.

### Output structure

Every skeptical review must produce two clearly labeled sections (written to `research-log/` and summarized in the `claims_qc` row):

1. **Skeptical Review: What's Broken** — pure critique, no hedging, no "on the other hand."
2. **Skeptical Review: What's Salvageable (if anything)** — only after the critique is complete.

For **Harm ToCs** (`type='Harm'`), a third section is **required** — see "Early-warning indicators" below.

---

### Early-warning indicators (Harm ToCs — required)

A skeptical review of a **Harm** chain is incomplete without this section. The
critique of a harm typically ends at "the terminal link is unevidenced" — but
thin evidence does **not** exonerate a harm. The conservative posture is *"this
could materialise; here is what we would watch to catch it early,"* never
*"insufficient evidence to conclude harm, therefore no harm."*

For each Harm chain, list **2–4 leading indicators** derived from the
load-bearing **unevidenced** steps identified in "What's Broken." Each indicator
answers: *what real-world signal would confirm this harm is beginning to
materialise, and where would we read it?* Each is an object:

```json
{ "indicator": "<what to watch>",
  "threshold": "<trigger condition that should escalate review>",
  "data_source": "<specific org / publication / dataset that tracks it>",
  "current_status": "<current known value or state, as of review>" }
```

Stored as a JSON array in `claims_qc.early_warning_indicators`. These are
deliberately the *forward* counterpart of the *backward*-looking critique: the
critique says the harm is not yet demonstrated; the indicators say what
demonstration would look like, so a thin-evidence harm is monitored rather than
dismissed.

---

## Three failure modes found

### 1. All-or-nothing chain construction

The chain is built as if every step must succeed for *any* value to be delivered. A 5-step chain rated Speculative at step 5 gets treated as entirely speculative, even if steps 1–2 alone deliver Large impact for a large population. Investors do not think in all-or-nothing terms: a shorter chain with high confidence is often more investable than a long chain with speculative endpoints.

### 2. "Fund a study" as the default investable insight

The investable insight defaults to "fund an RCT" without checking whether a study actually addresses the confounders that break the chain. Many chains break at institutional, regulatory, or infrastructure barriers — not evidence gaps. Proposing a study when the real blocker is policy or incentive alignment produces an insight that sounds actionable but is not.

### 3. Missing or incomplete confounders

The confounders listed are plausible-sounding but miss the ones that could negate the entire chain. A chain-negating confounder is fundamentally different from one that merely weakens a step. (Example: Grid Optimization missed that AI's own energy demand may offset or exceed the emissions savings it enables.)

---

## The review checklist

Apply Check 0 first, then Checks 1–6 in order. Do not skip or reorder. Sub-checks (1a, 4a, 4b) are mandatory, not optional.

---

### ✅ Check 0: Pre-mortem

> *Assume this chain completely fails to deliver any measurable impact. Write 3–5 sentences explaining why it failed.*

Do this **before** reading the chain narrative or running any other check. Write from the perspective of a hostile domain expert explaining — after the fact — why this chain was always doomed. Do not hedge. Do not include "but it could still work if…" The pre-mortem becomes the hypothesis; the checks below test whether it is right.

---

### ✅ Check 1: Tiered impact check

> *Does a shorter subset of the chain deliver significant impact on its own — and for whom?*

- Identify the longest **high-confidence sub-chain** (steps with Strong or Moderate evidence).
- Ask what impact that sub-chain delivers, and **for whom** — name the beneficiary population explicitly.
- If the sub-chain alone delivers Large impact, note this. The full chain's Transformational claim may be speculative, but the shorter chain may be the real investable story.
- **Set `theories_of_change.achievable_impact_scale`** to the impact level of the high-confidence sub-chain, and compare it against the full-chain `impact_scale`. A ToC where both are Large is more investable than one where Achievable = Large but Full-Chain = Transformational (because the transformational part requires solving non-AI problems).
- **Set `claims.value_if_we_stop_here`** on each claim in the chain. Options: No Value / Low / Large / Transformational. This captures the same tiered-impact insight at the per-claim level.

#### ✅ Check 1a: "Who benefits" annotation in the chain summary table

> *Make the beneficiary population visible at every step.*

- In the **"Value if we stop here" column** of the chain summary table, name the population that benefits at each step — not just the impact level.
- Format: `**Large for pharma + wealthy-country patients** — more approvals, but only for commercially viable diseases.`
- This makes the equity break visually obvious: the step where "who benefits" shifts from incumbent/privileged populations to underserved populations is where the chain's real ambition lives — and usually where it breaks.
- Record the per-step beneficiary analysis in `claims_qc.who_benefits`.

---

### ✅ Check 2: Confounder completeness check

> *Are there confounders that could negate the entire chain, not just weaken individual steps?*

- Review each listed confounder: does it weaken a step, or could it negate the whole chain?
- Search for **missing chain-negating confounders** — especially:
  - Does the technology itself create a countervailing problem? (e.g., AI energy demand vs. AI grid savings)
  - Does the chain assume institutional/regulatory conditions that do not exist?
  - Does the chain assume the target population will behave as modeled? (adoption, dropout, access)
- If a chain-negating confounder is found, **flag it prominently and reassess the entire chain.**

---

### ✅ Check 3: Investable insight stress test

> *Does the proposed action actually address the specific confounders that break the chain?*

- Map the investable insight to the confounders: which ones does it address?
- If the insight does not address the primary blockers, rewrite it.
- Check feasibility: is the proposed action (study, funding, pilot) actually possible given the domain's regulatory/institutional structure?
- If the real blockers are policy, infrastructure, or incentive alignment, say so — do not default to "fund a study."

---

### ✅ Check 3a: Adjacent investment reality check

> *Before claiming an opportunity is underinvested or novel, search for commercial/VC/government investment addressing the same bottleneck — even through different framing.*

A chain can correctly identify a real structural bottleneck AND correctly identify what would solve it, while missing that the market is already solving it with massive investment. This happens when adjacent investment uses different framing (e.g., "autonomous lab platforms" vs. "clean energy materials synthesis"). (On Materials Discovery, the review missed $850M+ in VC building general-purpose autonomous synthesis infrastructure that addressed the same bottleneck.)

The check, before presenting an investable insight as novel or underinvested:
1. Search for **startups and VC investment** addressing the same structural bottleneck — even if framed as commercial R&D.
2. Search for **government programs** beyond the obvious agencies — DOE, ARPA-E, NSF, CHIPS, international bodies.
3. Search for **adjacent market investment** that addresses the bottleneck through broader scope.
4. If total investment addressing the bottleneck exceeds $100M, the opportunity is **not underinvested** — reframe the insight from "fund this" to "the framework validates what informed capital already sees."

Apply especially to Needs Capital gaps, where commercial returns may attract VC without any philanthropic framing.

---

### ✅ Check 4: Investment level sanity check

> *When the weakest-link rollup produces a surprising result, investigate the chain — the surprise is a signal.*

When the rollup produces "Minimal/None" for a space that is obviously heavily funded, the signal is that the chain contains a step whose story does not hold up. Investigate *why* the weakest step has low investment:
- Is the step poorly defined and does not represent a real investable action?
- Does the step conflate different types of investment (technology vs. measurement vs. policy)?
- Is the step actually a systemic/institutional barrier, not a funding gap?

Use the surprise to improve the chain, not to override the rollup.

#### ✅ Check 4a: Investment Level Verification

> *For each per-step Investment Level rating, are we counting all capital flows — or only a subset?*

- Before accepting any Investment Level rating, explicitly identify which capital sources were considered: **private industry R&D, VC/startup funding, federal/government programs, philanthropy, and international bodies.**
- If the rating reflects only one category (e.g., AI-native VC or federal grants only), flag it. In domains like pharma, industry's own R&D spend is the dominant capital flow and must be counted.
- **Common error:** rating a step "Light" or "Minimal/None" because AI-specific or government-only funding is small, while ignoring that incumbent industry spends orders of magnitude more on that exact activity through traditional (non-AI) channels.
- **Vendor-sponsored research gray zone:** vendor-sponsored research counts toward **Investment Level** (capital is flowing) but may not count toward **Evidence Level** (conflict of interest). Flag cases where Investment Level is higher than Evidence Level would suggest, and note the conflict-of-interest limitation.
- Ask: *"Would a domain expert find this Investment Level rating credible, given what they know about total spending in this space?"* If not, fix it before trusting the rollup.
- Record the verification in `claims_qc.investment_level_verification`.

#### ✅ Check 4b: Capital Sources Annotation

> *Make the scope of each Investment Level rating visible and auditable.*

- In the **chain summary table**, add a parenthetical to each Investment Level cell noting the capital sources considered.
- Format: `Heavy ($X industry R&D + $Y AI VC)` or `Light (AI-native VC only — industry R&D not counted)`.
- This makes it immediately visible when a rating is based on incomplete data. A parenthetical that says "AI-native only" or "federal only" is itself a flag to verify against total domain spending.
- Mirror these annotations into `claims.investment_notes` and summarize in `claims_qc.capital_sources_annotation`.

---

### ✅ Check 5: Feasibility of the chain's end state

> *Is the terminal step actually measurable and attributable?*

- Many chains end with a claim like "measurably reduces X at national/global scale."
- Ask: can this outcome be attributed to AI specifically, given all the other factors in play?
- If attribution is extremely difficult (e.g., isolating AI's emissions contribution from renewable buildout, coal retirement, weather, economic cycles), note this as a structural limitation of the chain.

---

### ✅ Check 6: Build the causal DAG

> *Formalize the chain's causal structure, confounders, and structural insights into a DAG.*

See `causal-dag-template.md` for the full construction process. The DAG builds directly on Checks 0–5: confounders from Checks 1–2, the evidence bottleneck and investable insight from Checks 3/3a/4, and structural anomalies and validity modifiers from Check 5. Set `claims_qc.dag_built = 1` once the DAG artifact exists, and link it from `theories_of_change.dag_page`.

---

## Summary of chain table

After completing the checks, create a summary-of-chain table on the ToC's research-log entry. This is the primary human-readable deliverable. Seven columns:

| Step | What it claims | Evidence Level | Value if we stop here | Investment Level | Key Bottleneck | AI changes this? |
|---|---|---|---|---|---|---|

- **Value if we stop here** is the most important column — it surfaces the tiered-impact insight and, per Check 1a, names the beneficiary population.
- **Investment Level** carries the Check 4b capital-sources parenthetical.
- **Key Bottleneck** explains *why* the chain breaks, naming the specific institutional, regulatory, infrastructure, or evidence barrier.
- **AI changes this?** — Yes / Partially / Unknown / No. Be honest: most chains have steps where AI is irrelevant to the actual bottleneck.

Highlight the bottleneck row (the weakest link). Follow the table with a one-to-three-sentence structural insight: why the chain breaks, or what the investment imbalance reveals.

---

## Database writes

After completing the review, write to `db/gap_map.sqlite`. Record one `claims_qc` row capturing the verdict and the per-check findings, then update the `theories_of_change` row.

```sql
-- Skeptical review record (one row per review)
INSERT INTO claims_qc (
    toc_id, verdict, reviewer,
    pre_mortem, tiered_impact, who_benefits,
    confounder_completeness, investable_insight_stress_test, adjacent_investment_check,
    investment_level_sanity, investment_level_verification, capital_sources_annotation,
    end_state_feasibility, dag_built,
    whats_broken, early_warning_indicators, whats_salvageable,
    evidence_level_before, evidence_level_after, review_notes
) VALUES (
    ?, ?, ?,            -- toc_id, verdict ('pass'|'conditional'|'fail'), reviewer
    ?, ?, ?,            -- Check 0, 1, 1a
    ?, ?, ?,            -- Check 2, 3, 3a
    ?, ?, ?,            -- Check 4, 4a, 4b
    ?, ?,              -- Check 5, Check 6 (dag_built 0/1)
    ?, ?, ?,           -- What's Broken, Early-warning indicators (JSON; Harm ToCs), What's Salvageable
    ?, ?, ?            -- evidence_level_before/after (named values), notes
);

-- Update the ToC summary (status to 'investment-ready' only succeeds once a
-- passing claims_qc row exists — the gate trigger enforces this).
UPDATE theories_of_change
SET status                  = ?,    -- 'investment-ready' | 'research-complete' | 'not-viable'
    weakest_evidence_level  = ?,    -- may be downgraded from initial research (named value)
    achievable_impact_scale = ?,    -- from Check 1
    primary_gap_type        = ?,
    investment_level        = ?,
    investable_insight      = ?,    -- rewritten if Check 3 demanded it
    key_confounders         = ?,
    last_reviewed           = datetime('now'),
    reviewer                = ?
WHERE id = ?;
```

**Verdicts:**
- `pass` — chain survives review; the investable insight is defensible.
- `conditional` — chain has merit but the investable insight needs revision; ToC stays `research-complete` pending the fix.
- `fail` — chain does not deliver investable guidance; ToC → `not-viable`.

**A ToC may only become `investment-ready` when:**
1. A `claims_qc` row exists with `verdict = 'pass'` (enforced by the schema trigger).
2. All six checks (including 1a, 4a, 4b) have been completed.
3. The investable insight survived Check 3 without being rewritten down to "monitor" or "needs policy change."

---

## Tiered investment signal for output

Use this tiering when summarizing the investment readiness of a reviewed ToC.

| Signal | Criteria |
|---|---|
| Ready to fund | Tight chain (≤1 serious gap), defensible investable action specific to the bottleneck, total adjacent investment in the specific gap < $100M (Check 3a) |
| Promising — longer road | Real signal, but multiple breaks or a long time horizon; investable with more patient capital |
| Promising thesis, weak chain | Direction is right but evidence is too thin to call investable; needs evidence-gathering first |
| Not viable | Chain breaks at a non-solvable confounder, or the investable action is infeasible given domain constraints |

Do not call anything "Ready to fund" if the primary gap is policy, incentive alignment, or institutional change — those are "Promising — longer road" at best.

---

## How to use this protocol

1. Open a ToC marked `research-complete` (or `skeptical-review-pending`).
2. Read the chain narrative and key confounders; read each claim's evidence, investment notes, and sources.
3. Run Check 0, then Checks 1–6 in order (including 1a, 4a, 4b).
4. Build the summary-of-chain table and the causal DAG (Check 6).
5. Set `claims.value_if_we_stop_here` on each claim.
6. Write the `claims_qc` row and update the `theories_of_change` row.
7. Record the "What's Broken" / "What's Salvageable" sections and findings in `research-log/`.
8. Mark the ToC `investment-ready` only after all six checks pass, the table is complete, and the DAG exists.
