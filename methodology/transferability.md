# Transferability Rules — When Evidence Travels Across Geographies

*New methodology doc required by the v3 plan. Governs geography-scoped maps
(currently: South Africa). Decides when evidence generated elsewhere counts for a
claim scoped to a specific country, and at what discount.*

## The problem

A geography-scoped map will find almost no local RCTs for most chains. Without a
transferability rule, every claim collapses to Evidence Level "None" (useless) or
silently inherits global evidence at face value (wrong). The rule makes the
discount explicit, auditable, and parameterized.

## Classification: every cited source gets an evidence-geography tag

Set `claims.evidence_geography` to where the evidence was generated (e.g., "South
Africa", "Kenya", "US", "Global meta-analysis") and
`claims.transferability_discount` to one of three named classes:

| Class | Definition | Evidence Level treatment |
|---|---|---|
| **direct** | Evidence from the target geography, or a multi-country study that includes it with disaggregated results | No discount — rate as-is |
| **adjacent** | Evidence from a context that matches on the *mechanism-critical* conditions (see below) | Cap at **Moderate**. Strong elsewhere → Moderate here |
| **distant** | Evidence from a context that differs on one or more mechanism-critical conditions | Cap at **Speculative**. Note what would have to hold for it to transfer |

If no evidence exists in any class, the level is **None** — distant evidence does
not rescue a claim from None unless it actually bears on the local mechanism.

## Mechanism-critical conditions (what makes a context "adjacent")

Judge similarity on the conditions the causal step actually depends on — not
geographic proximity or income label. For each claim, name which conditions
matter and whether they match:

1. **Infrastructure the step assumes** (connectivity, electricity reliability,
   device penetration, lab/clinic capacity)
2. **Institutional/regulatory structure** (who would deploy this; does an
   equivalent institution exist locally)
3. **Workforce and skills base** (specialists, technicians, digital literacy)
4. **Population and epidemiological profile** (disease mix, language, demographic
   fit of training data)
5. **Economic structure** (labor-market composition, informality, funding flows)

Example: a Kenyan mobile-health RCT is *adjacent* for a South African
public-clinic chain if the step depends on smartphone penetration and nurse-led
triage (both comparable), but *distant* for a chain step that depends on SA's
specific lab-referral network.

## Investment Level is NOT transferable

Investment levels measure actual capital flowing toward the step **in the target
geography**. Global VC totals never substitute for local investment assessment.
Foreign capital counts only when verifiably deployed in-country (note the source
in `investment_notes`).

## Quantitative discounts (aggregation layer)

The aggregation pipeline multiplies the step's evidence-tier probability range by
a transferability factor — a live parameter in the Weights Workbench
(`category = 'transferability-discount'`, labeled "AI-set, pending review"):

| Class | Default factor on the probability range |
|---|---|
| direct | 1.0 |
| adjacent | 0.8 |
| distant | 0.55 |

These defaults are deliberately conservative and are the **#1 ledger item to
review** for the South Africa map (per the v3 plan's risk table).

## Logging

Every non-obvious transferability call (especially distant→adjacent upgrades or
any departure from the caps) is a decision-ledger row with
`decision_type = 'transferability'`, rationale, and reversal condition.
