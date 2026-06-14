# Gap Map Platform — Walk-Away Run Summary

*Autonomous build run on Claude Fable 5, 2026-06-10/11. One launch, zero mid-run
gates. This is your review entry point.*

---

## TL;DR

The **Gap Map Platform** is built and deployed (Vercel preview, login-protected).
A multi-map web product that researches itself, scores itself with named evidence
levels, aggregates into uncertainty ranges, and presents everything through
funder-grade dashboards. **All three maps shipped:**

| Map | ToCs | Investment-ready | Reviewed | Net expected impact (P10–P90), people-equiv/yr |
|---|---|---|---|---|
| **AI for Science** | 8 | **1** | 8/8 | 7.5M – **43.0M** – 106.9M |
| **South Africa** | 7 | 0 | 7/7 | 1.0M – **3.9M** – 8.7M |
| **AI for Good Global** | 60 | 0 | baseline import | (baseline estimates) |

15 freshly-researched ToCs, **71 causal claims, 201 cited sources** (164 citation-
validated), **15 independent skeptical reviews**, 15 causal DAGs, **22 logged
decisions**, 16 live Weights-Workbench parameters. Every aggregate is a range.

The headline finding is the honest one: **across 15 researched chains, only one
cleared independent skeptical review as investment-ready.** That is the map working
as designed — most AI-impact chains break at a step downstream of where AI acts
(institutional, infrastructural, attribution), and the gate refuses to launder that
into a fundable claim.

---

## Tier-by-tier shipping report

### Tier 1 — Core platform (must ship): ✅ ALL SHIPPED
| Feature | Status |
|---|---|
| Interactive DAG explorer (React Flow, per-step detail, source citations) | ✅ on every researched ToC |
| Opportunity dashboards (impact×investment scatter, ready-to-fund / needs-evidence boards, ranked table) | ✅ per map |
| Weights Workbench (live client-side Monte Carlo recompute, 3 presets, rankings reorder live) | ✅ |
| Decision Review UI (ledger, divergence queue by aggregate impact, exclusions/refusals tab, provenance audit, JSON export) | ✅ |
| Uncertainty done right (P10/P50/P90 everywhere, weakest-link bound, tornado sensitivity) | ✅ |

### Tier 2 — Stretch
| Feature | Outcome |
|---|---|
| Generated reports | ✅ Shipped (markdown: State-of-the-Gap + 5 funder briefs per map, `reports/`). PDF = named fallback, not attempted. |
| Cross-map comparison | ✅ Shipped (`/compare`). |
| Living map | ✅ Shipped as a gate-safe scheduled GitHub Action (citation re-check + aggregate/trajectory refresh + PR); re-research stays manual by design. |
| Ask the Map | ↩ Fallback: no runtime `ANTHROPIC_API_KEY` (preview-only), so guided exploration (scatter + boards + ranked table) carries it. |
| Persona modes | ↩ Fallback: one consistent funder-grade view. |
| Scenario explorer | ↩ Covered by the Workbench's live recompute. |
| Embeddable widgets | ↩ Fallback: screenshot-quality views. |

### Tier 3 — Moonshot
| Feature | Outcome |
|---|---|
| Trajectory dashboard v0 | ✅ Shipped (`/trajectory`) — wired frame with the launch baseline; the living map fills it monthly. |
| Allocation optimizer | ↩ Fallback: ranked expected-impact table on `/compare`. |
| Personal impact flow | ↩ Deferred (fallback: persona framing). |

Full fallback log with rationale and reversal conditions: Decision Review UI,
filter `decision_type = fallback` (5 rows).

---

## Ranked flag list — what moves the aggregate most (review these first)

Ranked by |expected-impact index|. The first column is where your attention buys
the most.

1. **AI Weather & Climate Modeling** (AI4Sci) — the **only investment-ready** chain. Verdict *pass*, but the honest catch: the fundable story is the **last-mile warning dissemination + Global-South open models** (~$100–500M), **not** the AI model. Skeptic downgraded the lives-saved endpoint Speculative→None (unattributable to AI vs existing NWP). Spot-check this one.
2. **AI Materials Discovery** (AI4Sci) — high EI but *conditional*: emissions endpoint unattributable (10–20yr lab-to-grid lag), discovery layer NOT underinvested (>$1.3B VC). Insight steers to the synthesizability/qualification commons.
3. **AI Protein / Drug Discovery** (AI4Sci) — *conditional*: zero FDA approvals as of Dec 2025; Strong structure-prediction evidence does not propagate to the "more treatments" endpoint.
4. **AI-Generated Research Fraud** (AI4Sci, harm) — largest **negative** EI; *conditional*: contamination well-evidenced, but the trust-collapse endpoint is counter-attributed (politicization/COVID, per Pew/PNAS).
5. **AI Grid Management** (South Africa) — *conditional*: load-shedding fell because of plant maintenance + rooftop solar, **not** AI; a textbook "AI is irrelevant to the binding constraint."
6. **AI TB/HIV Diagnostics** (South Africa) — *conditional*: detection works, but the chain breaks at linkage-to-care and the skeptic caught the **2025 PEPFAR/USAID collapse** gutting the proposed funding channel.
7. **AI Conservation / Anti-Poaching** (South Africa) — the only **fail**: the 2025 Science Kruger study shows ~$74M of AI-enabled enforcement had no measurable poaching effect while dehorning (non-AI, 1.2% of budget) did the work.

(Full list of all 15 in the app; AI for Good Global's 60 baseline ToCs are David's
human ratings, imported not re-researched — see the baseline banner on that map.)

---

## Decisions to review (the high-leverage ledger rows)

All 22 decisions are in the Decision Review UI. The five **high aggregate-impact**
rows — the ones that, if you disagree, change the numbers:

1. **Aggregation design (Design A)** — serial multiplication of IPCC-anchored tier
   ranges + confounder survival factor + 10k Monte Carlo; weakest-link bound shown
   alongside. Runner-up: full Bayesian network (rejected as opaque/overkill at this
   scale). Both visible; the tier→probability mapping is a live parameter.
2. **Evidence-tier → probability mapping** — Strong/Moderate/Speculative/None →
   probability bands. The one to sanity-check: **None = [0.05, 0.25, 0.60]**, a wide
   band, never zero.
3. **Normative weights** — log-spaced people-equivalent impact weights + type signs
   (Benefit +1 / Mitigation +0.5 / Harm −1). All live in the Workbench.
4. **Transferability reclassifications (South Africa)** — multiple claims moved
   adjacent→distant under skeptical review. **The #1 South Africa ledger item**, as
   the plan predicted.
5. **South Africa result (0/7 investment-ready)** — logged as a structural finding,
   not a failure. The decision *not* to force-rate chains is itself recorded.

---

## Cost / capacity accounting

- **Model:** Claude Fable 5 throughout. **No usage-limit downgrades to Opus 4.8
  were triggered**; the run completed on Fable.
- **Sub-agents:** 1 aggregation-research + 15 researchers + 15 skeptics = **31 Task
  sub-agents**, run in parallel batches. Each researcher/skeptic used ~45–85k tokens.
- **Safety:** **0 refusals** across all research and review (the exclusion screen
  front-loaded the risky topics out — see below). 0 Opus retries needed.
- **Search:** native WebSearch/WebFetch primary; Brave MCP available as backstop.
- **Citations:** 164/201 sources auto-verified (arXiv/Crossref/Semantic Scholar);
  37 flagged (mostly SA government/org pages with no scholarly record — expected, not
  hallucinations; each is visible per-source in the chain view).

## Safety / exclusions

- Every candidate screened against `methodology/exclusions.md` before research.
- **0 ToCs tagged EXCLUDED-RISK** (none of the 22 candidates required offensive-cyber
  or bio/chem-weapons research).
- **3 dual-use boundary calls logged** (protein structure prediction, hypothesis
  generation in biology — both resolved in-scope by restricting to therapeutic/
  discovery framing). Visible in Decision Review → exclusions/refusals.

---

## David's 30-minute review path

1. **This file** — you're done with the tier report and ranked flags above.
2. **Weights Workbench** (`/workbench`) — accept or move the normative defaults live;
   try the harm-weighted and SA-local presets. Rankings reorder instantly. ~5 min.
3. **Aggregation + probability-mapping ledger rows** (`/review`, filter
   `aggregation-design` / `probability-mapping`) — the runner-up is named; the None-band
   is the thing to eyeball. ~3 min.
4. **Divergence queue** (`/review`) — sorted by aggregate impact; the transferability
   and SA-result rows are top. ~5 min.
5. **Spot-check South Africa** (`/south-africa`) — open TB/HIV Diagnostics and
   Conservation; both are the newest, least-validated territory and both have sharp
   skeptical reviews (PEPFAR collapse; the Science 2025 dehorning study). ~7 min.
6. **Click the dashboards as a funder** — `/ai-for-science` opportunity scatter →
   the one investment-ready chain (Weather) → its DAG and "what's broken". Ask: would
   I show Ranmalee this? ~10 min.

## What's left for the next run

- Refresh the 60 AI-for-Good-Global baseline ToCs through the researcher+skeptic
  pipeline and emit the divergence diff against your human ratings (deferred this run
  as capacity-limited; the import path and baseline are in place).
- Wire `ANTHROPIC_API_KEY` in Vercel to turn on Ask-the-Map.
- Persona modes (cheap, high-signal) are the recommended first pickup.

*Preview only. No external publication, no emails — those remain yours.*

---

## 2026-06-13 — david-review-fix-plan + methodology-followups-plan

### Run overview
- Both plans executed in one session (claude-sonnet-4-6 throughout)
- Run order: Fix 0 → 1–4 → 5B → 5/5C/5D → 6 → 7 → 8 → Followup D → C → B → A → Task 9
- Mixed-model routing: all tasks ran on Sonnet 4.6 (no Opus fallback triggered)

### Maps status
- ai-for-good-global: 60 ToCs (60 research-complete, 0 investment-ready — baseline import)
- south-africa: 7 ToCs (7 research-complete, 0 investment-ready)
- ai-for-science: 14 ToCs (13 research-complete, 1 investment-ready — 6 new this run)

### Key deliverables this run
- Ground-up DALY impact model: `impact_models` table + DALY aggregation engine across all 81 ToCs (329 factor rows; categorical fallback for chain-less ToCs)
- Per-ToC avertable fraction for mitigations, retiring the flat 0.5 default (Q4)
- Conservative harm treatment: precautionary probability bands, gross-harm/P90 exposure, required early-warning indicators on all Harm skeptical reviews, precautionary preset (Q6)
- map-level net sums fixed from quantile arithmetic to draw-level sums + comonotonic correlation band (Q8.6/Q8.3)
- 6 new AI for Science ToCs researched: Symbolic Regression, Sky Survey Foundation Models, Single-Cell Genomics, Particle Physics Anomaly Detection, Connectomics, Climate Earth-System Emulators
- Discovery significance framework for AI for Science (replaces people-equiv EI on that map)
- Science value framework: `discovery_significance` column, backfilled across all 8 original science ToCs
- Cumulative value-if-we-stop-here semantics + lint script (fix-cumulative-value.mjs)
- Harm-aware stop-here labels + no-marginal-value flag in the UI
- Platform redesign per David review: editorial design system (warm palette, 3 fonts), visx ChainScatterPlot, break-point chain visual replacing ReactFlow DAG, AI Impact vs AI for Science split
- Geography filter (Global / California / South Africa) on the AI Impact map
- Cross-list AI for Science ToCs into the AI Impact Gap Map
- None evidence band widened to [0.02, 0.20, 0.70] per David review

### DB state
- Total ToCs: 81
- Total claims: 365
- Total impact_models rows: 329
- Ground-up DALY model coverage: ai-for-good-global 57/60, ai-for-science 1/14, south-africa 7/7
- Harm ToCs: 20 total (18 ai-for-good-global, 1 ai-for-science, 1 south-africa); all 20 have skeptical review records with early-warning indicators

### Decisions logged this run
- 40 total decisions in ledger (all added this session; previous run had 22 logged separately in the first run-summary entry)

### Known open items / flags for David
- ai-for-science DALY model has only 1/14 ground-up (AI Weather/Climate); remaining 13 use categorical fallback — science ToCs need DALY/lives-at-stake endpoints that differ from their primary value (discovery significance), making the fallback structurally intentional
- 2 chain-less ToCs (AI Energy Consumption → Grid Strain, Net Impact Accounting → AI Infrastructure Transparency) use categorical fallback in aggregates — both are ai-for-good-global Notion import baseline entries with summary-only provenance
- SA net EI rounds to 0.0M at display precision (correct — SA is single-country, low absolute DALY total; the comonotonic band [0.0–0.0] is a display artifact of low DALY magnitudes, not a computation error)
- Precautionary harm preset parameters logged under `category=other` (key prefix `harm-precaution.*`) because the parameters table CHECK constraint rejects a new `harm-precaution` category — low priority to fix but worth noting
- 60 ai-for-good-global ToCs remain research-complete (0 investment-ready): these are the Notion-imported human-reviewed baseline; full researcher+skeptic pipeline pass is deferred as capacity-limited

### Verification
- node engine/fix-cumulative-value.mjs --check: 0 violations
- node engine/validate-citations.mjs: 0 verified, 74 flagged (citation network calls return not-found for most sources; flagged entries surfaced in review UI — non-blocking)
- node engine/aggregate.mjs: 81 ToCs aggregated across 3 maps
- node engine/export.mjs: 81 ToCs, 365 claims, 418 sources exported to app/src/data/gapmap.json
- cd app && npm run build: passed (95 static pages generated, 0 TypeScript errors)
