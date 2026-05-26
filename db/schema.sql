-- AI for Science Gap Map — SQLite schema v1
-- Run: sqlite3 db/gap_map.sqlite < db/schema.sql

PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

-- ────────────────────────────────────────────────────────────
-- Core tables
-- ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS theories_of_change (
    id                  TEXT PRIMARY KEY,           -- slug, e.g. "ai-literature-synthesis"
    title               TEXT NOT NULL,
    domain              TEXT NOT NULL DEFAULT 'ai-for-science',
    claim               TEXT NOT NULL,              -- the causal claim being evaluated
    mechanism           TEXT,                       -- how the causal chain works
    status              TEXT NOT NULL DEFAULT 'research-pending'
                        CHECK (status IN ('research-pending','researching','skeptical-review',
                                          'review-conflict','investment-ready','rejected','archived')),
    evidence_strength   INTEGER CHECK (evidence_strength BETWEEN 1 AND 5),
    gap_classification  TEXT CHECK (gap_classification IN ('unproven','promising','validated',
                                                           'overhyped','harmful','insufficient-data')),
    investment_signal   TEXT CHECK (investment_signal IN ('strong','moderate','weak','negative','unclear')),
    last_reviewed       TEXT,                       -- ISO-8601 date
    reviewer            TEXT,                       -- agent run ID or "human:david"
    created_at          TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Human-readable summaries of each ToC (displayed on the site)
CREATE TABLE IF NOT EXISTS toc_summary (
    id                  TEXT PRIMARY KEY,
    toc_id              TEXT NOT NULL REFERENCES theories_of_change(id) ON DELETE CASCADE,
    summary_md          TEXT,                       -- markdown summary
    key_claims          TEXT,                       -- JSON array of strings
    key_gaps            TEXT,                       -- JSON array of strings
    updated_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Source documents supporting or contradicting a ToC
CREATE TABLE IF NOT EXISTS data_sources (
    id                  TEXT PRIMARY KEY,
    toc_id              TEXT NOT NULL REFERENCES theories_of_change(id) ON DELETE CASCADE,
    url                 TEXT NOT NULL,
    title               TEXT,
    authors             TEXT,
    year                INTEGER,
    source_type         TEXT CHECK (source_type IN ('paper','report','news','blog','preprint','dataset','other')),
    supports_claim      INTEGER NOT NULL DEFAULT 1  -- 1=supports, 0=contradicts, 2=neutral
                        CHECK (supports_claim IN (0, 1, 2)),
    excerpt             TEXT,
    fetched_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Skeptical-review QC output for each claim
CREATE TABLE IF NOT EXISTS claims_qc (
    id                  TEXT PRIMARY KEY,
    toc_id              TEXT NOT NULL REFERENCES theories_of_change(id) ON DELETE CASCADE,
    run_id              TEXT NOT NULL REFERENCES research_runs(id),
    causal_chain_valid  INTEGER NOT NULL DEFAULT 0  -- 1=passed, 0=failed/flagged
                        CHECK (causal_chain_valid IN (0, 1)),
    counter_evidence    TEXT,                       -- markdown: what breaks the chain
    original_strength   INTEGER,                    -- evidence_strength before review
    reviewed_strength   INTEGER,                    -- evidence_strength after review
    conflict_flagged    INTEGER NOT NULL DEFAULT 0  -- 1=needs human resolution
                        CHECK (conflict_flagged IN (0, 1)),
    conflict_notes      TEXT,
    reviewed_at         TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Methodology / architecture decisions log
CREATE TABLE IF NOT EXISTS decisions (
    id                  TEXT PRIMARY KEY,
    title               TEXT NOT NULL,
    decision            TEXT NOT NULL,
    rationale           TEXT,
    decided_at          TEXT NOT NULL DEFAULT (datetime('now')),
    decided_by          TEXT NOT NULL DEFAULT 'human:david'
);

-- Audit log of every agent research pass
CREATE TABLE IF NOT EXISTS research_runs (
    id                  TEXT PRIMARY KEY,           -- timestamp + short uuid, e.g. "20260526-abc123"
    scope               TEXT NOT NULL,              -- e.g. "ai-literature-synthesis" or "all"
    tocs_targeted       TEXT,                       -- JSON array of toc_ids
    sources_hit         INTEGER DEFAULT 0,
    rows_created        INTEGER DEFAULT 0,
    rows_updated        INTEGER DEFAULT 0,
    sub_agent_ids       TEXT,                       -- JSON array
    status              TEXT NOT NULL DEFAULT 'running'
                        CHECK (status IN ('running','completed','failed','partial')),
    notes               TEXT,
    started_at          TEXT NOT NULL DEFAULT (datetime('now')),
    finished_at         TEXT
);

-- ────────────────────────────────────────────────────────────
-- Triggers: keep updated_at current
-- ────────────────────────────────────────────────────────────

CREATE TRIGGER IF NOT EXISTS toc_updated_at
    AFTER UPDATE ON theories_of_change
    BEGIN UPDATE theories_of_change SET updated_at = datetime('now') WHERE id = NEW.id; END;

CREATE TRIGGER IF NOT EXISTS toc_summary_updated_at
    AFTER UPDATE ON toc_summary
    BEGIN UPDATE toc_summary SET updated_at = datetime('now') WHERE id = NEW.id; END;

-- ────────────────────────────────────────────────────────────
-- Seed: locked decisions from the rebuild plan (2026-05-26)
-- ────────────────────────────────────────────────────────────

INSERT OR IGNORE INTO decisions (id, title, decision, rationale, decided_at) VALUES
('d1', 'Research stack',
 'Claude Code native WebSearch/WebFetch + Deep-Research-skills + Brave MCP (free) + arXiv/Semantic Scholar via WebFetch. No Perplexity MCP.',
 'Perplexity API is metered separately; the stack above achieves the same coverage at $0.',
 '2026-05-26'),
('d2', 'Publication approach',
 'Separate static site built from SQLite. No Notion write-back.',
 'Notion is wrong tool for agentic writes; SQLite is version-controlled and fast.',
 '2026-05-26'),
('d3', 'Human-in-the-loop gates',
 'David gates on: (a) skeptical-review conflicts and (b) external publication. Everything else runs autonomously.',
 'Minimise David time to ~30 min total across the project.',
 '2026-05-26'),
('d4', 'Seed data',
 'Start fresh. Existing Notion ToCs are validation comparison in Phase 3.5, not seed data.',
 'Avoids importing stale ratings; fresh research pass is more reproducible.',
 '2026-05-26'),
('d5', 'Repo visibility',
 'Private GitHub repo from day 1.',
 'Work in progress until Phase 4 review.',
 '2026-05-26');
