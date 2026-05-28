# AI for Science Gap Map

## What this project is

A queryable gap map for AI-for-Science theories of change (ToCs). Claude Code does the research and populates the SQLite database. Goal: identify where AI applications in science are genuinely high-leverage and under-invested.

**Scope:** AI for Science only (v1). Other domains (health, climate, education, labor) come after the methodology is proven end-to-end.

## Repo layout

```
ai-science-gap-map/
  CLAUDE.md                        # You are here
  methodology/                     # Research protocol as plain markdown (populated in Phase 1)
    research-protocol.md
    skeptical-review.md
    scoring-rubric.md
    causal-dag-template.md
  theories_of_change.md            # Candidate ToCs for the next batch (populated in Phase 2)
  db/
    schema.sql                     # DDL
    gap_map.sqlite                 # Working database (committed; WAL/SHM gitignored)
    migrations/
  research-log/                    # One .md file per run; research-log/sources/ is gitignored
  validation/                      # Phase 3.5 comparison data (notion-export.json goes here)
  exports/                         # Phase 4 site builder
  site/                            # Phase 4 static site (Astro)
```

## Database schema (v1)

Six tables — a two-layer model (mirroring the live Notion databases) plus supporting tables:

| Table | Purpose |
|---|---|
| `theories_of_change` | ToC summary layer — one row per causal chain. Carries status, impact_scale, weakest_evidence_level, primary_gap_type, investment_level, chain_narrative, investable_insight |
| `claims` | Causal-claim layer — one row per chain step. Carries the 14 Methodology fields (causal_claim, evidence_level, gap, gap_type, …) plus value_if_we_stop_here, investment_level, investment_notes, last_reviewed, reviewer |
| `data_sources` | Every source cited, linked to a ToC and (optionally) a specific claim |
| `claims_qc` | Skeptical review records; a ToC cannot be `investment-ready` without a passing row here (enforced by a trigger) |
| `decisions` | Significant research decisions made during a run |
| `research_runs` | Audit log of every agent pass: scope, sub-agent IDs, rows created/updated |

Scoring uses **named values only — no numeric scale.** Evidence Level is Strong / Moderate / Speculative / None. Gap Type is the canonical eight-option set (see `methodology/scoring-rubric.md`). The schema's column names and option sets derive from the live "AI Impact: Theories of Change" Notion database plus the Methodology & Scoring Guide — those pages are the source of truth, not any fixture file.

Initialize or re-initialize (destructive — the schema uses `CREATE TABLE IF NOT EXISTS`, so rebuild from a clean file to pick up structural changes):
```bash
rm -f db/gap_map.sqlite db/gap_map.sqlite-wal db/gap_map.sqlite-shm
sqlite3 db/gap_map.sqlite < db/schema.sql
```

## Skeptical review gate

**No ToC row is ever marked `investment-ready` without a passing `claims_qc` row.** After populating a ToC, always apply `methodology/skeptical-review.md` — typically via a separate sub-agent for context isolation. This is the load-bearing piece. If this step is skipped or rushed, the map has no credibility.

## How to run a research batch (walk-away mode)

Prerequisites: `methodology/` files exist (Phase 1 complete) and `theories_of_change.md` has approved ToCs with status `research-pending`.

1. Launch: `claude --dangerously-skip-permissions`
2. Paste this brief:

```
Research every ToC in theories_of_change.md with status research-pending.
For each: follow methodology/research-protocol.md, use the Task tool to spawn
sub-agents for parallel source-gathering, write rows to db/gap_map.sqlite, then
apply methodology/skeptical-review.md to each row via a separate sub-agent.
Log every run in research-log/. If a ToC blocks, mark it BLOCKED and continue.
When done, write research-log/batch-summary.md. Do not ask for approval mid-run.
```

3. Lock your laptop. Review `research-log/batch-summary.md` when done.

## Research tools available

- `WebSearch` — Anthropic-hosted web search (primary)
- `WebFetch` — parse any URL; use for arXiv, Semantic Scholar, org pages
- `Task` — spawn sub-agents for parallel ToC research in a single session
- **Brave Search MCP** — configured in `.mcp.json`, key in `.env` (2,000 queries/month backstop)

## Methodology source docs

Ported to `methodology/` in Phase 1. If a methodology file is missing or ambiguous, re-fetch from the Notion rebuild plan page:
https://www.notion.so/Rebuild-Plan-AI-for-Science-Gap-Map-in-Claude-Code-041d8d14d83c43539417f9176563a780

Section 4 lists the six source pages. Section 5 covers the skeptical review protocol in detail.

## What this project deliberately does NOT do

- Does not rewrite the methodology — references existing Notion docs
- Does not sync data back to Notion — publication is a separate static site (Phase 4)
- Does not use orchestration frameworks, skill harnesses, or headless infrastructure
- Does not expand beyond AI for Science in v1

If orchestration code appears in this repo, that is a smell — flag it and delete it.
