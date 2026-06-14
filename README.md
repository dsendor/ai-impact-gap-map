# AI Impact + Science Gap Map

Multi-map, interactive platform for AI theories of change (ToCs). Identifies where AI applications are genuinely high-leverage and under-invested.

**Three map instances:**
1. **AI Impact Gap Map** (global + California + South Africa) — `/explore`
2. **AI for Science Gap Map** — `/ai-for-science`

**Repo layout:**
- `engine/` — Node.js scripts (SQLite → JSON export, citation validation, aggregation)
- `db/` — SQLite schema + migrations + gap_map.sqlite (system of record)
- `app/` — Next.js platform (deployed with Root Directory = `app/`)
- `methodology/` — Research protocol docs

**Deploy:** Vercel, Root Directory = `app/`. Preview-only until David promotes.
