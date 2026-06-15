# Data Export Schema — Dashboard JSON (port, extended)

*Ported from the Notion page "Data Export Schema — Dashboard JSON" and extended
for the v3 multi-map platform, as the plan permits ("baseline for the app's data
layer; Fable may extend it"). Implementation: `engine/export.mjs` →
`app/src/data/gapmap.json`; types in `app/src/lib/types.ts`.*

## Baseline (from the Notion page)

- Top-level `meta` (exportedAt, counts), `domains` array, `theories[]` with
  nested `claims[]` sorted by step
- ToC fields: id, name, domain, type, impactScale, impactEstimate,
  weakestEvidenceLevel, investmentLevel, investmentCase, achievableImpactScale,
  primaryGapType, investableInsight, chainNarrative, keyConfounders, timeHorizon,
  numberOfSteps, numberOfGaps, dagPage
- Claim fields: id, step, name, evidenceLevel, investmentLevel, impactScale,
  valueIfWeStopHere, gapType, isGap (computed: gapType set and ≠ "Not a Gap"),
  timeHorizon, keyEvidence, investmentNotes, source, notes
- Design decisions preserved: claims nested (no client-side joins), isGap
  computed at export, plain strings, meta block for sanity checks

## v3 extensions

| Addition | Why |
|---|---|
| `maps[]` + per-theory `map` key | One app serves three map instances |
| `theories[].status`, `exclusionReason` | EXCLUDED-RISK and BLOCKED are visible, never hidden |
| `theories[].provenance` (modelUsed, reviewModelUsed, refusalCount, notes) | Per-row trust audit |
| `theories[].skepticalReview` (verdict, pre-mortem, what's broken/salvageable, all checks incl. 1a/3a/4a/4b) | The review gate is part of the product, not a hidden process |
| `claims[].whoBenefits, keyBottleneck, aiChangesThis` | Skeptical-review outputs (chain summary table columns) |
| `claims[].evidenceGeography, transferabilityDiscount` | Geography-scoped maps |
| `claims[].sources[]` with `citationVerified` | Automated citation validation surfaced per source |
| `decisions[]` | Decision Review UI (ledger with review_status) |
| `parameters[]` | Weights Workbench live controls ("AI-set, pending review") |
| `theories[].aggregates[]`, `mapAggregates[]` | Ranges (low/central/high) + sensitivity; never a naked number |
| `timeseries[]` | Trajectory dashboard seed |

The exporter is the single source of truth for shape; this doc records intent.
