# AI for Science Gap Map — Claude Code Instructions

## Project goal
Build a queryable, reproducible gap map scoped to **AI for Science** theories of change.
Scope: one domain first (AI for Science), prove methodology end-to-end, then expand.

## Repository layout
```
db/
  gap_map.sqlite        -- working DB (all research output lives here)
  schema.sql            -- DDL + seed decisions
  migrations/           -- schema changes
skills/
  research-toc.md       -- run the ToC research loop (Phase 1)
  skeptical-review.md   -- apply skeptical protocol to a row (Phase 1)
  score-evidence.md     -- apply scoring rubric (Phase 1)
  causal-dag.md         -- causal DAG analysis (Phase 1)
prompts/               -- standalone prompt templates
research/
  runs/                 -- timestamped research run logs (one .md per run)
  sources/              -- cached fetched documents
exports/               -- static site build scripts
site/                  -- Astro static site source
validation/            -- Notion export for Phase 3.5 diff
.claude/
  skills/
    deep-research/      -- Weizhena's Deep-Research-skills (clone separately — see Setup)
```

## Methodology (do not rewrite — reference these Notion pages)
All scoring, skeptical review, and causal analysis protocols live in Notion.
Load as context before any research pass; never copy-paste into prompts.

- Scoring rubric: https://www.notion.so/84e943213738498bb6d62a1122b7980e
- Causal DAG protocol: https://www.notion.so/c667a98cce3c4725b8227f7c21a732d8
- Skeptical review: https://www.notion.so/2022e530f8bd438186f099e1d714528b
- Skeptical review (field): https://www.notion.so/f92fc13a28bd4e21976388619861b46f
- ToC evaluation framework: https://www.notion.so/6f2168214b454565b32a13247a5a08fc
- Investment signal definitions: https://www.notion.so/3f0761a5b076495dab9de42554a19841
- Gap classification guide: https://www.notion.so/ff33bb3fef6f408f9bd08bbb6261d599
- Evidence strength rubric: https://www.notion.so/9dcea78027fd45359105c0a46c42276f

Parent context:
- AI for Science scope: https://www.notion.so/620d0a230a764471ba98a9b5ec7f4063
- Existing ToC database (validation only): https://www.notion.so/251f980ca56a492d915b7314a40806e3

## Research stack
1. `WebSearch` — Anthropic-hosted web search (primary)
2. `WebFetch` — read specific papers, reports, org pages
3. **arXiv** — science literature (WebFetch recipes below)
4. **Semantic Scholar** — citation graphs and metadata (WebFetch recipes below)
5. **Brave Search MCP** — backstop when WebSearch coverage is weak (key in `.env`)
6. **Deep-Research-skills** — two-phase structured research with checkpoints (`.claude/skills/deep-research/`)
7. **Sub-agents** — parallelize across theories of change

## WebFetch recipes

### arXiv
```
# Search: fetch up to 25 results
WebFetch("https://export.arxiv.org/search/?searchtype=all&query=AI+protein+structure&max_results=25&sortBy=relevance")

# Fetch a specific paper abstract (replace ARXIV_ID)
WebFetch("https://arxiv.org/abs/ARXIV_ID")
```

### Semantic Scholar
```
# Search papers (replace query)
WebFetch("https://api.semanticscholar.org/graph/v1/paper/search?query=AI+drug+discovery&fields=title,authors,year,citationCount,tldr,externalIds&limit=10")

# Fetch a paper's citations
WebFetch("https://api.semanticscholar.org/graph/v1/paper/PAPER_ID/citations?fields=title,authors,year&limit=20")
```

## Database rules
- All research output goes to `db/gap_map.sqlite` — never to Notion directly.
- Every research pass must create a `research_runs` row (status=running on start, completed/failed on finish).
- **No `theories_of_change` row may be set to `investment-ready` without a passing `claims_qc` row** (causal_chain_valid=1, conflict_flagged=0).
- If `conflict_flagged=1`, surface it to David before proceeding. Do not auto-resolve.

## Human gates (David's decision points)
1. **Phase 2:** Approve the candidate ToC list before seeding rows.
2. **Skeptical review conflicts:** Any `claims_qc.conflict_flagged=1` — stop and surface.
3. **Phase 4:** Approve before any external publication or review email goes out.
Everything else runs autonomously.

## Research loop pattern (per ToC)
1. `research-toc` skill — search, fetch, extract, log sources
2. `causal-dag` skill — map the causal chain
3. `score-evidence` skill — assign evidence_strength and gap_classification
4. `skeptical-review` skill — adversarial review; try to break the chain
5. Write `theories_of_change` row + `toc_summary` + `data_sources` + `claims_qc`
6. If conflict flagged → pause and notify David

## Setup checklist (one-time)
- [ ] Clone Deep-Research-skills: `git clone https://github.com/Weizhena/Deep-Research-skills.git .claude/skills/deep-research`
- [ ] Copy `.env.example` to `.env` and fill in `BRAVE_API_KEY`
- [ ] Initialize SQLite DB: `sqlite3 db/gap_map.sqlite < db/schema.sql`
- [ ] Verify Brave MCP loads: restart Claude Code, check MCP server list

## Coding conventions
- SQLite only. No ORM. Raw SQL in scripts under `db/`.
- TypeScript for the site build (`exports/site-build.ts`).
- Skills are `.md` files in `skills/` — invokable, not imported.
- Research run IDs: `YYYYMMDD-HHMMSS-<6-char-random>`.
- All dates: ISO-8601 UTC strings.
