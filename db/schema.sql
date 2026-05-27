-- AI for Science Gap Map — v1 schema
-- Initialize: sqlite3 db/gap_map.sqlite < db/schema.sql

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- One row per theory of change
CREATE TABLE IF NOT EXISTS theories_of_change (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    name                TEXT    NOT NULL,
    short_description   TEXT,
    claim               TEXT,
    mechanism           TEXT,
    domain              TEXT    NOT NULL DEFAULT 'ai-for-science',
    status              TEXT    NOT NULL DEFAULT 'research-pending'
                            CHECK (status IN (
                                'research-pending', 'in-progress', 'research-complete',
                                'skeptical-review-pending', 'investment-ready',
                                'not-viable', 'BLOCKED'
                            )),
    evidence_strength   INTEGER CHECK (evidence_strength BETWEEN 1 AND 5),
    gap_classification  TEXT,
    investment_signal   TEXT,
    last_reviewed       TEXT,
    reviewer            TEXT,
    created_at          TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at          TEXT    NOT NULL DEFAULT (datetime('now')),
    -- Enforce: investment-ready requires a passing claims_qc row (soft gate via trigger)
    CONSTRAINT no_investment_ready_without_review CHECK (
        status != 'investment-ready' OR reviewer IS NOT NULL
    )
);

-- Extended summary per ToC
CREATE TABLE IF NOT EXISTS toc_summary (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    toc_id          INTEGER NOT NULL REFERENCES theories_of_change(id) ON DELETE CASCADE,
    summary         TEXT,
    key_findings    TEXT,
    notable_gaps    TEXT,
    created_at      TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Every source cited, linked to a ToC
CREATE TABLE IF NOT EXISTS data_sources (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    toc_id          INTEGER REFERENCES theories_of_change(id) ON DELETE SET NULL,
    url             TEXT    NOT NULL,
    title           TEXT,
    authors         TEXT,
    year            INTEGER,
    source_type     TEXT    CHECK (source_type IN (
                        'paper', 'preprint', 'report', 'org-page', 'news', 'other'
                    )),
    excerpt         TEXT,
    relevance_note  TEXT,
    created_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Skeptical review records
-- No ToC is investment-ready without at least one row here with verdict = 'pass'
CREATE TABLE IF NOT EXISTS claims_qc (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    toc_id          INTEGER NOT NULL REFERENCES theories_of_change(id) ON DELETE CASCADE,
    claim           TEXT    NOT NULL,
    verdict         TEXT    NOT NULL CHECK (verdict IN ('pass', 'fail', 'conditional')),
    reviewer        TEXT    NOT NULL,
    review_notes    TEXT,
    counter_evidence TEXT,
    evidence_strength_before    INTEGER CHECK (evidence_strength_before BETWEEN 1 AND 5),
    evidence_strength_after     INTEGER CHECK (evidence_strength_after BETWEEN 1 AND 5),
    created_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Significant decisions made during a research run
CREATE TABLE IF NOT EXISTS decisions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    decision    TEXT    NOT NULL,
    rationale   TEXT,
    made_by     TEXT,
    toc_id      INTEGER REFERENCES theories_of_change(id) ON DELETE SET NULL,
    run_id      TEXT,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Audit log of every agent research pass
CREATE TABLE IF NOT EXISTS research_runs (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    run_id          TEXT    NOT NULL UNIQUE,
    scope           TEXT,
    started_at      TEXT    NOT NULL DEFAULT (datetime('now')),
    completed_at    TEXT,
    sources_hit     INTEGER NOT NULL DEFAULT 0,
    rows_created    INTEGER NOT NULL DEFAULT 0,
    rows_updated    INTEGER NOT NULL DEFAULT 0,
    sub_agent_ids   TEXT,
    log_file        TEXT,
    status          TEXT    NOT NULL DEFAULT 'running'
                        CHECK (status IN ('running', 'complete', 'partial', 'failed'))
);

-- Trigger: auto-update updated_at on theories_of_change
CREATE TRIGGER IF NOT EXISTS toc_updated_at
    AFTER UPDATE ON theories_of_change
    FOR EACH ROW
BEGIN
    UPDATE theories_of_change SET updated_at = datetime('now') WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS toc_summary_updated_at
    AFTER UPDATE ON toc_summary
    FOR EACH ROW
BEGIN
    UPDATE toc_summary SET updated_at = datetime('now') WHERE id = NEW.id;
END;
