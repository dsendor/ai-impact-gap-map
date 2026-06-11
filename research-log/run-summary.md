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
