-- AI Impact Gap Map — v1 schema
--
-- Regenerated from the Notion ground-truth pages:
--   - Product Brief — AI Impact Gap Map
--   - Methodology & Scoring Guide
--   - Initial Research Protocol for Theories of Change
--   - Skeptical Review Protocol for Theories of Change
--   - Prompt: Generate Causal DAG Analysis / Prompt: Build ToC Summary Database
--   - Causal DAG Prototype: Diagnostics → Earlier Detection → Lives Saved
--   - Live database: "AI Impact: Theories of Change" (canonical select options)
--
-- The data model has two layers, mirroring the live Notion databases:
--   theories_of_change  — the ToC Summary layer (one row per causal chain; the product)
--   claims              — the causal-claim layer (one row per chain step; the evidence backbone)
-- plus supporting tables for sources, the skeptical-review gate, decisions, and run audit.
--
-- Canonical taxonomies (do not invent values; these match the live Notion database):
--   evidence_level         Strong | Moderate | Speculative | None        (named only — no numeric scale)
--   gap_type               Needs Evidence | Needs Capital | Needs Time
--                          | Needs Evidence + Time | Needs Evidence + Capital
--                          | Needs Evidence + Capital + Time | Needs Capital + Time | Not a Gap
--   impact_scale           Transformational | Large | Moderate | Small
--   value_if_we_stop_here  No Value | Low | Large | Transformational
--   investment_level       Heavy | Moderate | Light | Minimal/None | Unknown
--   time_horizon           Established | Near-term | Medium-term | Long-term
--   type                   Benefit | Harm | Mitigation
--
-- Initialize / re-initialize (destructive — rebuilds the file):
--   rm -f db/gap_map.sqlite db/gap_map.sqlite-wal db/gap_map.sqlite-shm
--   sqlite3 db/gap_map.sqlite < db/schema.sql

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

--------------------------------------------------------------------------------
-- ToC Summary layer: one row per causal chain. This is what funders interact with.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS theories_of_change (
    id                      INTEGER PRIMARY KEY AUTOINCREMENT,
    theory_of_change        TEXT    NOT NULL UNIQUE,  -- full chain name; matches claims.theory_of_change
    domain                  TEXT    NOT NULL CHECK (domain IN (
                                'Healthcare', 'Scientific Research', 'Education',
                                'Climate/Energy', 'Labor/Employment', 'Cross-Domain',
                                'Economy/AI Industry', 'Agriculture/Water',
                                'Entertainment/Creative Industries', 'Housing/Cost of Living'
                            )),
    type                    TEXT    NOT NULL CHECK (type IN ('Benefit', 'Harm', 'Mitigation')),
    impact_scale            TEXT    CHECK (impact_scale IN ('Transformational', 'Large', 'Moderate', 'Small')),
    achievable_impact_scale TEXT    CHECK (achievable_impact_scale IN ('Transformational', 'Large', 'Moderate', 'Small')),
    impact_estimate         TEXT,
    time_horizon            TEXT    CHECK (time_horizon IN ('Established', 'Near-term', 'Medium-term', 'Long-term')),
    num_steps               INTEGER,
    weakest_evidence_level  TEXT    CHECK (weakest_evidence_level IN ('Strong', 'Moderate', 'Speculative', 'None')),
    num_gaps                INTEGER,
    primary_gap_type        TEXT    CHECK (primary_gap_type IN (
                                'Needs Evidence', 'Needs Capital', 'Needs Time',
                                'Needs Evidence + Time', 'Needs Evidence + Capital',
                                'Needs Evidence + Capital + Time', 'Needs Capital + Time', 'Not a Gap'
                            )),
    investment_level        TEXT    CHECK (investment_level IN ('Heavy', 'Moderate', 'Light', 'Minimal/None', 'Unknown')),
    chain_narrative         TEXT,
    investable_insight      TEXT,
    investment_case         TEXT,
    key_confounders         TEXT,
    dag_page                TEXT,   -- path or URL to the causal DAG artifact
    status                  TEXT    NOT NULL DEFAULT 'research-pending' CHECK (status IN (
                                'research-pending', 'in-progress', 'research-complete',
                                'skeptical-review-pending', 'investment-ready',
                                'not-viable', 'BLOCKED'
                            )),
    last_reviewed           TEXT,
    reviewer                TEXT,
    created_at              TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at              TEXT    NOT NULL DEFAULT (datetime('now'))
);

--------------------------------------------------------------------------------
-- Causal-claim layer: one row per step in a chain (Step = 0 for Tier 1 standalone
-- harms/mitigations with no ToC). Carries the 14 Methodology & Scoring Guide fields
-- plus value_if_we_stop_here, investment_level, investment_notes, last_reviewed, reviewer.
-- The column names and option sets derive from the live "AI Impact: Theories of Change"
-- database and the Methodology & Scoring Guide.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS claims (
    id                      INTEGER PRIMARY KEY AUTOINCREMENT,
    toc_id                  INTEGER REFERENCES theories_of_change(id) ON DELETE CASCADE,
    -- 14 fields from Methodology & Scoring Guide -------------------------------
    causal_claim            TEXT    NOT NULL,                       -- the assertion at this step
    theory_of_change        TEXT,                                   -- chain name (NULL for Tier 1 standalone)
    step                    INTEGER,                                -- position in chain; 0 for standalone
    domain                  TEXT    NOT NULL CHECK (domain IN (
                                'Healthcare', 'Scientific Research', 'Education',
                                'Climate/Energy', 'Labor/Employment', 'Cross-Domain',
                                'Economy/AI Industry', 'Agriculture/Water',
                                'Entertainment/Creative Industries', 'Housing/Cost of Living'
                            )),
    type                    TEXT    NOT NULL CHECK (type IN ('Benefit', 'Harm', 'Mitigation')),
    evidence_level          TEXT    CHECK (evidence_level IN ('Strong', 'Moderate', 'Speculative', 'None')),
    gap                     INTEGER NOT NULL DEFAULT 0 CHECK (gap IN (0, 1)),  -- "Gap?" — is this an evidence/implementation gap
    gap_type                TEXT    CHECK (gap_type IN (
                                'Needs Evidence', 'Needs Capital', 'Needs Time',
                                'Needs Evidence + Time', 'Needs Evidence + Capital',
                                'Needs Evidence + Capital + Time', 'Needs Capital + Time', 'Not a Gap'
                            )),
    impact_scale            TEXT    CHECK (impact_scale IN ('Transformational', 'Large', 'Moderate', 'Small')),
    impact_estimate         TEXT,
    time_horizon            TEXT    CHECK (time_horizon IN ('Established', 'Near-term', 'Medium-term', 'Long-term')),
    key_evidence            TEXT,
    source                  TEXT,
    notes                   TEXT,
    -- plus five additional fields ---------------------------------------------
    value_if_we_stop_here   TEXT    CHECK (value_if_we_stop_here IN ('No Value', 'Low', 'Large', 'Transformational')),
    investment_level        TEXT    CHECK (investment_level IN ('Heavy', 'Moderate', 'Light', 'Minimal/None', 'Unknown')),
    investment_notes        TEXT,
    last_reviewed           TEXT,
    reviewer                TEXT,
    created_at              TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at              TEXT    NOT NULL DEFAULT (datetime('now'))
);

--------------------------------------------------------------------------------
-- Every source cited, linked to a ToC and (optionally) a specific claim.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS data_sources (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    toc_id          INTEGER REFERENCES theories_of_change(id) ON DELETE SET NULL,
    claim_id        INTEGER REFERENCES claims(id) ON DELETE SET NULL,
    url             TEXT    NOT NULL,
    title           TEXT,
    authors         TEXT,
    year            INTEGER,
    source_type     TEXT    CHECK (source_type IN (
                        'meta-analysis', 'rct', 'observational', 'systematic-review',
                        'report', 'preprint', 'paper', 'org-page', 'news', 'vendor', 'other'
                    )),
    key_finding     TEXT,                  -- one-sentence finding
    study_type      TEXT,                  -- RCT, observational, case study, expert opinion, etc.
    sample_size     TEXT,
    population       TEXT,
    date_published  TEXT,
    limitations     TEXT,                  -- caveats / conflicts of interest
    relevance_note  TEXT,
    created_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);

--------------------------------------------------------------------------------
-- Skeptical review records (Phase 3). The load-bearing gate: a ToC cannot be
-- 'investment-ready' without a row here with verdict = 'pass' (enforced by trigger).
-- Columns mirror the Skeptical Review Protocol checks, including 1a / 4a / 4b.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS claims_qc (
    id                              INTEGER PRIMARY KEY AUTOINCREMENT,
    toc_id                          INTEGER NOT NULL REFERENCES theories_of_change(id) ON DELETE CASCADE,
    verdict                         TEXT    NOT NULL CHECK (verdict IN ('pass', 'conditional', 'fail')),
    reviewer                        TEXT    NOT NULL,
    pre_mortem                      TEXT,   -- Check 0
    tiered_impact                   TEXT,   -- Check 1
    who_benefits                    TEXT,   -- Check 1a (beneficiary population per step)
    confounder_completeness         TEXT,   -- Check 2
    investable_insight_stress_test  TEXT,   -- Check 3
    adjacent_investment_check       TEXT,   -- Check 3a
    investment_level_sanity         TEXT,   -- Check 4
    investment_level_verification   TEXT,   -- Check 4a (all capital sources counted?)
    capital_sources_annotation      TEXT,   -- Check 4b (auditable capital-source scope)
    end_state_feasibility           TEXT,   -- Check 5
    dag_built                       INTEGER NOT NULL DEFAULT 0 CHECK (dag_built IN (0, 1)),  -- Check 6
    whats_broken                    TEXT,   -- required output section
    whats_salvageable               TEXT,   -- secondary, optional output section
    evidence_level_before           TEXT    CHECK (evidence_level_before IN ('Strong', 'Moderate', 'Speculative', 'None')),
    evidence_level_after            TEXT    CHECK (evidence_level_after  IN ('Strong', 'Moderate', 'Speculative', 'None')),
    review_notes                    TEXT,
    created_at                      TEXT    NOT NULL DEFAULT (datetime('now'))
);

--------------------------------------------------------------------------------
-- Significant decisions made during a research run.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS decisions (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    decision    TEXT    NOT NULL,
    rationale   TEXT,
    made_by     TEXT,
    toc_id      INTEGER REFERENCES theories_of_change(id) ON DELETE SET NULL,
    run_id      TEXT,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

--------------------------------------------------------------------------------
-- Audit log of every agent research pass.
--------------------------------------------------------------------------------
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

--------------------------------------------------------------------------------
-- Indexes for the common join / filter paths.
--------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_claims_toc            ON claims(toc_id);
CREATE INDEX IF NOT EXISTS idx_claims_chain          ON claims(theory_of_change);
CREATE INDEX IF NOT EXISTS idx_claims_gap            ON claims(gap);
CREATE INDEX IF NOT EXISTS idx_data_sources_toc      ON data_sources(toc_id);
CREATE INDEX IF NOT EXISTS idx_data_sources_claim    ON data_sources(claim_id);
CREATE INDEX IF NOT EXISTS idx_claims_qc_toc         ON claims_qc(toc_id);

--------------------------------------------------------------------------------
-- Skeptical-review gate: a ToC may only become 'investment-ready' once a passing
-- claims_qc row exists for it. Enforced on both INSERT and UPDATE.
--------------------------------------------------------------------------------
CREATE TRIGGER IF NOT EXISTS trg_toc_investment_ready_guard_insert
    BEFORE INSERT ON theories_of_change
    FOR EACH ROW
    WHEN NEW.status = 'investment-ready'
        AND NOT EXISTS (SELECT 1 FROM claims_qc WHERE toc_id = NEW.id AND verdict = 'pass')
BEGIN
    SELECT RAISE(ABORT, 'investment-ready requires a passing claims_qc row (skeptical review gate)');
END;

CREATE TRIGGER IF NOT EXISTS trg_toc_investment_ready_guard_update
    BEFORE UPDATE OF status ON theories_of_change
    FOR EACH ROW
    WHEN NEW.status = 'investment-ready'
        AND NOT EXISTS (SELECT 1 FROM claims_qc WHERE toc_id = NEW.id AND verdict = 'pass')
BEGIN
    SELECT RAISE(ABORT, 'investment-ready requires a passing claims_qc row (skeptical review gate)');
END;

--------------------------------------------------------------------------------
-- Keep updated_at current.
--------------------------------------------------------------------------------
CREATE TRIGGER IF NOT EXISTS trg_toc_updated_at
    AFTER UPDATE ON theories_of_change
    FOR EACH ROW
BEGIN
    UPDATE theories_of_change SET updated_at = datetime('now') WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS trg_claims_updated_at
    AFTER UPDATE ON claims
    FOR EACH ROW
BEGIN
    UPDATE claims SET updated_at = datetime('now') WHERE id = NEW.id;
END;
