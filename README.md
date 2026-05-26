# AI for Science Gap Map

A reproducible, agent-driven gap map evaluating theories of change for AI's impact on scientific research.

**Methodology and product context:** [Rebuild Plan in Notion](https://www.notion.so/041d8d14d83c43539417f9176563a780)

## Status
Phase 0 — repository setup complete. Phase 1 (skill authoring) next.

## Quick start (after setup)
```bash
# Initialize the database
sqlite3 db/gap_map.sqlite < db/schema.sql

# Set up environment
cp .env.example .env
# edit .env with your BRAVE_API_KEY

# Clone research skills
git clone https://github.com/Weizhena/Deep-Research-skills.git .claude/skills/deep-research
```

See `CLAUDE.md` for the full research workflow and Claude Code instructions.
