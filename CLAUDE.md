# Gap Map Platform

## What this project is

A multi-map, interactive web platform for AI theories of change (ToCs). Claude Code
does the research, populates the SQLite database, aggregates evidence and investment
into trajectory metrics, and presents everything through funder-grade dashboards.
Goal: identify where AI applications are genuinely high-leverage and under-invested.

**Three map instances, strict priority order:**
1. **AI for Science** (deep — the proving wedge)
2. **South Africa** (geography-scoped — tests "any country, any funder")
3. **AI for Good Global** (refresh of ~42 human-reviewed ToCs — capacity permitting)

The repo name (`ai-science-gap-map`) is historical; it hosts all three maps.

## Architecture: boring substrate, ambitious surface

- **Engine (boring):** SQLite system of record, markdown methodology, `Task`
  sub-agents, plain Node scripts in `engine/`. No orchestration frameworks. If
  orchestration code appears in this repo, that is a smell — flag it and delete it.
- **Product (ambitious):** Next.js + TypeScript app in `app/`, deployed to Vercel
  **preview only**. Data flows SQLite → `engine/export.mjs` → `app/src/data/gapmap.json`
  → typed data layer (`app/src/lib/`). The app never reads SQLite at runtime and
  never depends on a live backend to render.

## Repo layout

```
CLAUDE.md                  # You are here
methodology/               # Ported protocol docs + exclusions.md + transferability.md
maps/<id>/config.yaml      # Map-instance configs (scope, seeds, sources)
maps/<id>/state.json       # Resumable run state per map
engine/                    # export.mjs (SQLite→JSON), validate-citations.mjs
db/schema.sql              # DDL (v3 multi-map); gap_map.sqlite committed (WAL/SHM ignored)
db/migrations/             # Schema history
agents/                    # Sub-agent briefs: researcher, skeptic, designer, reporter
app/                       # Next.js platform (dashboards, review UI, workbench)
reports/                   # Generated funder briefs + State of the Gap reports
research-log/              # One .md per run; research-log/sources/ gitignored
validation/                # notion-export.json for the AI for Good Global baseline diff
evaluation/                # Benchmark harness (Phase 1.5 history)
```

## Database schema (v3)

Two-layer model plus supporting tables, all keyed by `map_instance`:

| Table | Purpose |
|---|---|
| `map_instances` | The three maps, priority-ordered |
| `theories_of_change` | ToC summary layer — one row per causal chain, with provenance (model_used, refusal_count) and exclusion tagging |
| `claims` | Causal-claim layer — one row per chain step (14 Methodology fields + who_benefits, key_bottleneck, ai_changes_this, transferability) |
| `data_sources` | Every source cited (doi / arxiv_id for validation) |
| `citation_validations` | Automated arXiv/Semantic Scholar/Crossref checks per source |
| `claims_qc` | Skeptical review records — **a ToC cannot be `investment-ready` without a passing row (DB trigger)** |
| `decisions` | The decision ledger: decision, rationale, runner_up, confidence, reversal_condition, review_status |
| `parameters` | Weights Workbench: every normative input as a live parameter, labeled "AI-set, pending review" |
| `aggregates` | Computed ranges per ToC/map — low/central/high, never a single naked number |
| `timeseries` | Trajectory metrics over time (the living map appends monthly) |
| `research_runs` | Audit log of every agent pass |

Scoring uses **named values only — no numeric scales.** Evidence Level:
Strong / Moderate / Speculative / None. Gap Type: the canonical 8-option set.
Enum inventions are rejected by CHECK constraints.

Re-initialize (destructive):
```bash
rm -f db/gap_map.sqlite db/gap_map.sqlite-wal db/gap_map.sqlite-shm
sqlite3 db/gap_map.sqlite < db/schema.sql
```

## Non-negotiable gates

1. **Skeptical review gate:** no ToC is `investment-ready` without a passing
   `claims_qc` row (`methodology/skeptical-review.md`, run via a separate sub-agent
   for context isolation). This is the load-bearing piece.
2. **Exclusion screen:** every candidate ToC is screened against
   `methodology/exclusions.md` (no offensive-cyber, no bio/chem-weapons research)
   at title + one-line level, before any deep research. Excluded → status
   `EXCLUDED-RISK` with a reason; never silently deleted. A refusal during
   screening IS the screen result — tag, log, move on, never retry.
3. **Citation validation:** `node engine/validate-citations.mjs` after every
   research batch; failures are flagged in the review UI.
4. **Ranges everywhere:** aggregation outputs are low/central/high with
   sensitivity analysis. Every normative input lives in `parameters`.

## Autonomous Decision Protocol

Whenever a decision would previously have gone to David: (1) decide per the
methodology docs, (2) write a `decisions` row (decision, rationale, runner_up,
confidence, reversal_condition), (3) proceed immediately, (4) prefer the
reversible, parameterized implementation. Never stall. Never silently hard-code.

## Resilience rules

- Commit after every completed ToC; the app must build at every commit.
- `maps/<id>/state.json` tracks per-ToC progress; on restart, resume from state.
- Safety-classifier refusal mid-research: log, set refusal_flag, flag provenance,
  continue. During screening: the refusal is the result (EXCLUDED-RISK).
- Blocked ToCs → status `BLOCKED`, continue with the rest.

## Common commands

```bash
node engine/export.mjs                  # SQLite → app/src/data/gapmap.json
node engine/validate-citations.mjs      # validate all unvalidated citations
cd app && npm run build                 # must pass before any commit touching app/ or data
cd app && npx vercel deploy --target=preview   # preview deploy (NEVER --prod)
```

## Deployment target

- GitHub: `dsendor/ai-impact-gap-map` (the platform lives here; `ai-science-gap-map` is the working/research branch)
- Vercel project: `ai-impact-gap-map` (Root Directory = `app/`)
- Production: `ai-impact-gap-map.vercel.app` — **David's manual promotion step only**
- Preview: `cd app && vercel deploy` (never `--prod`)

## Research tools

`WebSearch` / `WebFetch` primary; `Task` sub-agents for parallel ToC research
(briefs in `agents/`); Brave Search MCP (`.mcp.json`) as backstop.

## What this project deliberately does NOT do

- No offensive-cyber or bio/chem-weapons research — excluded, tagged, reversible only by David
- Does not rewrite the methodology — ports and references it
- No Notion write-back; Notion is read-once context
- No external publication, no emails — preview URL only; those are David's
- No user accounts or auth
- No orchestration frameworks, skill harnesses, or headless infrastructure
