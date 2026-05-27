# Skeptical Review Protocol

*Source: Skeptical Review Protocol for Theories of Change (Notion). Do not rewrite — reference.*

This is Phase 3 — run by an independent sub-agent after initial research completes (Phase 2). The initial research agent and the skeptical review agent should not share context: spawn a fresh sub-agent via the `Task` tool, give it the ToC name and its DB row ID, and instruct it to read this file.

---

## Reviewer Stance

> **You are reviewing someone else's research. Your instinct will be to find value. Override that instinct.**

All initial research was AI-generated. The skeptical reviewer is the same type of AI that created it — a conflict of interest. This protocol only works with an explicitly adversarial posture.

**Default assumption: this chain delivers no value.** Each step must earn its way in with external evidence. If the only support is the chain's own internal logic, that's circular reasoning.

**Materiality threshold:** Only flag issues that would change an investment recommendation, invalidate a causal claim, or mislead an external audience. Steps that reflect established, widely-deployed capabilities don't need to "earn their way in" — skepticism targets the *causal links between steps* and the *end-state claims*.

### Anti-sycophancy rules

- No redemptive framing. Do not write "despite these issues," "the chain still has value because," or "it's worth noting that."
- Steel-man every criticism, not the chain.
- Apply this test to every positive claim: "Would a hostile domain expert who thinks AI impact is overhyped agree?" If not, flag it.
- Do not soften or reframe criticism because salvageable elements exist.

---

## Three Failure Modes to Watch For

### 1. All-or-nothing chain construction
The chain is built as if every step must succeed for *any* value to be delivered. A 5-step chain rated Speculative at Step 5 gets treated as entirely speculative, even if Steps 1–2 alone deliver Large impact.

**The fix:** Identify the longest high-confidence sub-chain and what it delivers on its own.

### 2. "Fund a study" as default investable insight
Many chains break at institutional, regulatory, or infrastructure barriers — not evidence gaps. Proposing a study when the real blocker is policy or incentive alignment produces an investable insight that sounds actionable but isn't.

### 3. Missing or incomplete confounders
The confounders listed are plausible-sounding but miss the ones that could negate the entire chain. A chain-negating confounder is fundamentally different from one that weakens a step.

---

## The Review Checklist

Apply Check 0 first, then Checks 1–6 in order. Do not skip or reorder.

---

### ✅ Check 0: Pre-mortem

> *Assume this chain completely fails to deliver any measurable impact. Write 3–5 sentences explaining why it failed.*

Do this **before** reading the chain narrative or running any other checks. Write from the perspective of a hostile domain expert explaining — after the fact — why this chain was always doomed. Do not hedge. Do not include "but it could still work if…"

The pre-mortem becomes the hypothesis. The five checks test whether it's correct.

---

### ✅ Check 1: Tiered impact check

> *Does a shorter subset of the chain deliver significant impact on its own — and for whom?*

- Identify the longest **high-confidence sub-chain** (steps with Strong or Moderate evidence).
- Ask: what impact does this sub-chain deliver, and **for whom?** Name the beneficiary population explicitly.
- If the sub-chain delivers Large impact on its own, note this. The Transformational full-chain claim may be speculative, but the shorter sub-chain may be the real investable story.

**In the summary table:** For each step, note "Value if we stop here" — what impact is delivered if the chain stops at this step and nothing downstream works? Make the beneficiary population explicit: e.g., `**Large for pharma + wealthy-country patients** — more approvals, but only for commercially viable diseases.`

This makes equity breaks visually obvious: the step where "who benefits" shifts from privileged to underserved populations is where the chain's real ambition lives — and usually where it breaks.

---

### ✅ Check 2: Confounder completeness check

> *Are there confounders that could negate the entire chain, not just weaken individual steps?*

Review each listed confounder: does it weaken a step, or could it negate the whole chain?

Search for **missing chain-negating confounders** — especially:
- Does the technology itself create a countervailing problem? (e.g., AI energy demand vs. AI grid savings)
- Does the chain assume institutional/regulatory conditions that don't exist?
- Does the chain assume the target population will behave as modeled? (adoption, dropout, access)
- Is there a competing ToC in this map (benefit vs. harm) that directly conflicts?

If a chain-negating confounder is found, **flag it prominently and reassess the entire chain.**

---

### ✅ Check 3: Investable insight stress test

> *Does the proposed investable action actually address the specific confounders that break the chain?*

- Map the investable insight to the confounders: which ones does it address?
- If the insight doesn't address the primary blockers, rewrite it.
- Check feasibility: is the proposed action (study, funding, pilot) actually possible given the domain's regulatory/institutional structure?
- If the real blockers are policy, infrastructure, or incentive alignment, say so — don't default to "fund a study."

---

### ✅ Check 3a: Adjacent investment reality check

> *Before claiming an opportunity is underinvested or novel, search for commercial/VC/government investment addressing the same bottleneck — even through different framing.*

The failure mode this catches: a chain can correctly identify a real structural bottleneck AND correctly identify what would solve it, while missing that the market is already solving it with massive investment. This happens when adjacent investment uses different framing (e.g., "autonomous lab platforms" vs. "clean energy materials synthesis").

**The check:** Before presenting an investable insight as novel or underinvested:
1. Search for **startups and VC investment** addressing the same structural bottleneck — even if framed as commercial R&D, not impact/philanthropic.
2. Search for **government programs** beyond the obvious agencies — DOE, ARPA-E, NSF, CHIPS, international bodies.
3. Search for **adjacent market investment** that addresses the bottleneck through broader scope.
4. If total investment addressing the bottleneck exceeds $100M, the opportunity is **not underinvested** — reframe the insight from "fund this" to "the framework validates what informed capital already sees."

Apply especially to infrastructure and capital gaps (Needs Capital), where commercial returns may attract VC without philanthropic framing.

---

### ✅ Check 4: Investment level sanity check

> *When the weakest-link rollup produces a surprising result, investigate — the surprise is a signal.*

When the rollup produces "Minimal/None" for a space that is obviously heavily funded, the signal is that the chain contains a step whose story doesn't hold up.

Investigate *why* the weakest step has low investment:
- Is the step poorly defined and doesn't represent a real investable action?
- Does the step conflate different types of investment (technology vs. measurement vs. policy)?
- Is the step actually a systemic/institutional barrier, not a funding gap?

**Investment level verification:** For each per-step Investment Level rating, confirm all capital sources were considered: private industry R&D, VC/startup funding, federal/government programs, philanthropy, international bodies. If the rating only reflects one category, flag it.

**Vendor-sponsored research note:** Vendor-sponsored research counts toward Investment Level (capital is flowing) but not toward Evidence Level (conflict of interest). Flag cases where Investment Level is higher than Evidence Level would suggest.

---

### ✅ Check 5: Feasibility of the chain's end state

> *Is the terminal step actually measurable and attributable?*

- Many chains end with "measurably reduces X at national/global scale."
- Ask: can this outcome be attributed to AI specifically, given all other factors in play?
- If attribution is extremely difficult (e.g., isolating AI's emissions contribution from renewable buildout, coal retirement, weather, economic cycles), note this as a structural limitation.

---

### ✅ Check 6: Build causal DAG

See `methodology/causal-dag-template.md` for the full DAG construction process.

The DAG formalizes findings from Checks 0–5 into a visual, auditable artifact. Draw on:
- Checks 1–2 for confounders
- Checks 3, 3a, 4 for the evidence bottleneck and investable insight
- Check 5 for structural anomalies and validity modifiers

---

## Output Structure

Every skeptical review must produce two clearly labeled sections (written to `research-log/`):

**1. Skeptical Review: What's Broken** — pure critique, no hedging, no "on the other hand." Catalog problems without mitigating them.

**2. Skeptical Review: What's Salvageable (if anything)** — only after the critique is complete. This section is explicitly secondary and optional.

The critique stands alone. Do not soften or reframe the critique because salvageable elements exist.

---

## Database Writes

After completing the review, write to `db/gap_map.sqlite`:

```sql
-- QC record
INSERT INTO claims_qc (
    toc_id, claim, verdict, reviewer, review_notes, counter_evidence,
    evidence_strength_before, evidence_strength_after
) VALUES (?, ?, ?, ?, ?, ?, ?, ?);

-- Update ToC status
UPDATE theories_of_change
SET status = ?,       -- 'investment-ready', 'not-viable', or 'research-complete'
    evidence_strength = ?,   -- may be downgraded from initial research
    gap_classification = ?,
    investment_signal = ?,
    last_reviewed = datetime('now'),
    reviewer = ?
WHERE id = ?;
```

**Verdicts:**
- `pass` — chain survives review; investable insight is defensible
- `conditional` — chain has merit but investable insight needs revision; ToC → `research-complete` pending fix
- `fail` — chain does not deliver investable guidance; ToC → `not-viable`

**A ToC row can only be set to `investment-ready` when:**
1. A `claims_qc` row exists with `verdict = 'pass'`
2. The reviewer has completed all 6 checks
3. The investable insight survived Check 3 without being rewritten to "monitor" or "needs policy change"

---

## Tiered Investment Signal for Output

Based on Notion review findings, use this tiering when writing to `investment_signal`:

| Signal | Criteria |
|---|---|
| **Ready to fund** | Tight chain (≤1 serious gap), defensible investable action, specific to the bottleneck, total adjacent investment < $100M in the specific gap |
| **Promising — longer road** | Real signal but chain has multiple breaks or a long time horizon; investable but more patient capital required |
| **Promising thesis, weak chain** | Direction is right but evidence too thin to call investable; needs evidence-gathering first |
| **Not viable** | Chain breaks at a non-solvable confounder, or investable action is infeasible given domain constraints |

Do not call anything "Ready to fund" if the primary gap is policy, incentive alignment, or institutional change — those are "Promising — longer road" at best.
