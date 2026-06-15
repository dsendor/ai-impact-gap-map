-- Gap Map Platform — v3 schema (multi-map)
--
-- Derived from the Notion ground-truth pages:
--   - Walk-Away Build Plan v3: The Gap Map Platform
--   - Product Brief — AI Impact Gap Map
--   - Methodology & Scoring Guide
--   - Initial Research Protocol for Theories of Change
--   - Skeptical Review Protocol for Theories of Change
--   - Prompt: Generate Causal DAG Analysis / Prompt: Build ToC Summary Database
--   - Causal DAG Prototype: Diagnostics → Earlier Detection → Lives Saved
--   - Data Export Schema — Dashboard JSON
--
-- Two-layer model (one row per causal chain in theories_of_change; one row per
-- chain step in claims) plus supporting tables. v3 adds:
--   map_instances        — the three map instances (ai-for-science, south-africa, ai-for-good-global)
--   map_instance keys    — on theories_of_change, claims, decisions, research_runs
--   decision ledger      — runner_up, confidence, reversal_condition, review_status
--   provenance           — model_used, refusal tracking, exclusion tagging
--   citation_validations — automated arXiv/Semantic Scholar/Crossref checks per source
--   parameters           — every normative input as a live, labeled parameter (Weights Workbench)
--   aggregates           — per-ToC computed ranges (never a single naked number)
--   timeseries           — trajectory metrics over time (the living map fills this monthly)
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
-- Map instances. One platform, three maps, strict priority order.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS map_instances (
    id          TEXT PRIMARY KEY,            -- 'ai-for-science' | 'south-africa' | 'ai-for-good-global'
    name        TEXT NOT NULL,
    description TEXT,
    geography   TEXT NOT NULL DEFAULT 'Global',
    priority    INTEGER NOT NULL,            -- 1 = highest
    status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
                    'pending', 'in-progress', 'shipped', 'skipped'
                )),
    config_path TEXT,                        -- maps/<id>/config.yaml
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO map_instances (id, name, description, geography, priority, config_path) VALUES
    ('ai-for-science',     'AI for Science',     'Deep proving wedge — AI applications in scientific research', 'Global',       1, 'maps/ai-for-science/config.yaml'),
    ('south-africa',       'South Africa',       'Geography-scoped map — does the framework generalize to any country, any funder', 'South Africa', 2, 'maps/south-africa/config.yaml'),
    ('ai-for-good-global', 'AI for Good Global', 'Broad refresh of the ~42 human-reviewed ToCs across all domains', 'Global',    3, 'maps/ai-for-good-global/config.yaml');

--------------------------------------------------------------------------------
-- ToC Summary layer: one row per causal chain. This is what funders interact with.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS theories_of_change (
    id                      INTEGER PRIMARY KEY AUTOINCREMENT,
    map_instance            TEXT    NOT NULL DEFAULT 'ai-for-science' REFERENCES map_instances(id),
    theory_of_change        TEXT    NOT NULL,         -- full chain name; matches claims.theory_of_change
    domain                  TEXT    NOT NULL CHECK (domain IN (
                                'Healthcare', 'Scientific Research', 'Education',
                                'Climate/Energy', 'Labor/Employment', 'Cross-Domain',
                                'Economy/AI Industry', 'Agriculture/Water',
                                'Entertainment/Creative Industries', 'Housing/Cost of Living',
                                'Government/Public Services', 'Conservation/Environment'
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
                                'not-viable', 'BLOCKED', 'EXCLUDED-RISK'
                            )),
    exclusion_reason        TEXT,   -- required context when status = 'EXCLUDED-RISK'
    -- provenance ---------------------------------------------------------------
    model_used              TEXT,   -- model that produced the research (e.g., claude-fable-5)
    review_model_used       TEXT,   -- model that produced the skeptical review
    refusal_count           INTEGER NOT NULL DEFAULT 0,  -- safety-classifier refusals hit during research
    provenance_notes        TEXT,   -- downgrades, retries, anything affecting trust in this row
    last_reviewed           TEXT,
    reviewer                TEXT,
    created_at              TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at              TEXT    NOT NULL DEFAULT (datetime('now')),
    geography_tags          TEXT,   -- JSON array, e.g. ["Global"], ["Global","California"], ["South Africa"]
    discovery_significance  TEXT    CHECK (discovery_significance IN ('Foundational', 'Major', 'Incremental', 'Instrumental')),
                                    -- Science Value Framework (methodology/science-value-framework.md)
                                    -- Used only on the ai-for-science map; NULL on all other maps.
    UNIQUE (map_instance, theory_of_change)
);

--------------------------------------------------------------------------------
-- Causal-claim layer: one row per step in a chain (Step = 0 for Tier 1 standalone
-- harms/mitigations with no ToC). Carries the 14 Methodology & Scoring Guide fields
-- plus value_if_we_stop_here, investment_level, investment_notes, last_reviewed, reviewer.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS claims (
    id                      INTEGER PRIMARY KEY AUTOINCREMENT,
    map_instance            TEXT    NOT NULL DEFAULT 'ai-for-science' REFERENCES map_instances(id),
    toc_id                  INTEGER REFERENCES theories_of_change(id) ON DELETE CASCADE,
    -- 14 fields from Methodology & Scoring Guide -------------------------------
    causal_claim            TEXT    NOT NULL,                       -- the assertion at this step
    theory_of_change        TEXT,                                   -- chain name (NULL for Tier 1 standalone)
    step                    INTEGER,                                -- position in chain; 0 for standalone
    domain                  TEXT    NOT NULL CHECK (domain IN (
                                'Healthcare', 'Scientific Research', 'Education',
                                'Climate/Energy', 'Labor/Employment', 'Cross-Domain',
                                'Economy/AI Industry', 'Agriculture/Water',
                                'Entertainment/Creative Industries', 'Housing/Cost of Living',
                                'Government/Public Services', 'Conservation/Environment'
                            )),
    type                    TEXT    NOT NULL CHECK (type IN ('Benefit', 'Harm', 'Mitigation')),
    evidence_level          TEXT    CHECK (evidence_level IN ('Strong', 'Moderate', 'Speculative', 'None')),
    gap                     INTEGER NOT NULL DEFAULT 0 CHECK (gap IN (0, 1)),  -- "Gap?"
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
    -- additional fields --------------------------------------------------------
    value_if_we_stop_here   TEXT    CHECK (value_if_we_stop_here IN ('No Value', 'Low', 'Large', 'Transformational')),
    who_benefits            TEXT,   -- Check 1a: beneficiary population at this step
    investment_level        TEXT    CHECK (investment_level IN ('Heavy', 'Moderate', 'Light', 'Minimal/None', 'Unknown')),
    investment_notes        TEXT,   -- capital sources annotation (Check 4b format)
    key_bottleneck          TEXT,   -- the primary barrier blocking this step
    ai_changes_this         TEXT    CHECK (ai_changes_this IN ('Yes', 'Partially', 'Unknown', 'No')),
    -- transferability (geography-scoped maps) ----------------------------------
    evidence_geography      TEXT,   -- where the cited evidence is from (e.g., 'US', 'Global', 'South Africa')
    transferability_discount TEXT,  -- per methodology/transferability.md (e.g., 'direct', 'adjacent', 'distant')
    -- provenance ---------------------------------------------------------------
    model_used              TEXT,
    refusal_flag            INTEGER NOT NULL DEFAULT 0 CHECK (refusal_flag IN (0, 1)),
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
    doi             TEXT,
    arxiv_id        TEXT,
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
    population      TEXT,
    date_published  TEXT,
    limitations     TEXT,                  -- caveats / conflicts of interest
    relevance_note  TEXT,
    created_at      TEXT    NOT NULL DEFAULT (datetime('now'))
);

--------------------------------------------------------------------------------
-- Automated citation validation (arXiv / Semantic Scholar / Crossref / URL check).
-- Every citation must pass before a ToC ships. Failures = hallucinated citations.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS citation_validations (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    source_id   INTEGER NOT NULL REFERENCES data_sources(id) ON DELETE CASCADE,
    method      TEXT    NOT NULL CHECK (method IN (
                    'arxiv', 'semantic-scholar', 'crossref', 'url-check', 'manual'
                )),
    status      TEXT    NOT NULL CHECK (status IN (
                    'verified', 'metadata-mismatch', 'not-found', 'unreachable', 'skipped'
                )),
    detail      TEXT,                      -- what matched / what didn't
    checked_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

--------------------------------------------------------------------------------
-- Skeptical review records. The load-bearing gate: a ToC cannot be
-- 'investment-ready' without a row here with verdict = 'pass' (enforced by trigger).
-- Columns mirror the Skeptical Review Protocol checks, including 1a / 3a / 4a / 4b.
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
    early_warning_indicators        TEXT,   -- Harm ToCs: JSON [{indicator, threshold, data_source, current_status}] (migration 004)
    whats_salvageable               TEXT,   -- secondary, optional output section
    evidence_level_before           TEXT    CHECK (evidence_level_before IN ('Strong', 'Moderate', 'Speculative', 'None')),
    evidence_level_after            TEXT    CHECK (evidence_level_after  IN ('Strong', 'Moderate', 'Speculative', 'None')),
    review_notes                    TEXT,
    model_used                      TEXT,
    created_at                      TEXT    NOT NULL DEFAULT (datetime('now'))
);

--------------------------------------------------------------------------------
-- Decision ledger (Autonomous Decision Protocol). Every decision that would
-- previously have gone to David: decide, log, proceed. Reviewable in the app.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS decisions (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    map_instance        TEXT    REFERENCES map_instances(id),   -- NULL = platform-wide
    decision_type       TEXT    NOT NULL DEFAULT 'other' CHECK (decision_type IN (
                            'aggregation-design', 'probability-mapping', 'normative-weight',
                            'unit-conversion', 'transferability', 'investment-quantification',
                            'design', 'engineering', 'scope', 'dual-use-boundary',
                            'exclusion', 'fallback', 'other'
                        )),
    decision            TEXT    NOT NULL,
    rationale           TEXT,
    runner_up           TEXT,   -- strongest alternative considered
    confidence          TEXT    CHECK (confidence IN ('high', 'medium', 'low')),
    reversal_condition  TEXT,   -- what evidence/feedback would reverse this
    review_status       TEXT    NOT NULL DEFAULT 'pending' CHECK (review_status IN (
                            'pending', 'approved', 'flagged', 'reversed'
                        )),
    aggregate_impact    TEXT    CHECK (aggregate_impact IN ('high', 'medium', 'low')),
                                -- how much this decision moves the final numbers (for the divergence queue sort)
    made_by             TEXT,
    toc_id              INTEGER REFERENCES theories_of_change(id) ON DELETE SET NULL,
    run_id              TEXT,
    created_at          TEXT    NOT NULL DEFAULT (datetime('now'))
);

--------------------------------------------------------------------------------
-- Weights Workbench parameters. Every normative input is a live parameter,
-- labeled 'AI-set, pending review' until David flips it. The app reads these as
-- defaults; presets layer on top.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS parameters (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    map_instance TEXT REFERENCES map_instances(id),  -- NULL = global default
    category     TEXT NOT NULL CHECK (category IN (
                     'evidence-probability', 'normative-weight', 'transferability-discount',
                     'unit-conversion', 'investment-threshold', 'simulation', 'other'
                 )),
    key          TEXT NOT NULL,
    value        TEXT NOT NULL,             -- JSON: number, range, or structured value
    label        TEXT NOT NULL DEFAULT 'AI-set, pending review',
    description  TEXT,
    rationale    TEXT,
    decision_id  INTEGER REFERENCES decisions(id),
    updated_at   TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (map_instance, category, key)
);

--------------------------------------------------------------------------------
-- Aggregation outputs: always ranges, never a single naked number.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS aggregates (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    map_instance  TEXT NOT NULL REFERENCES map_instances(id),
    toc_id        INTEGER REFERENCES theories_of_change(id) ON DELETE CASCADE,  -- NULL = map-level aggregate
    metric        TEXT NOT NULL,            -- e.g. 'chain-success-probability', 'expected-impact-index'
    value_low     REAL,
    value_central REAL,
    value_high    REAL,
    unit          TEXT,
    method        TEXT,                     -- e.g. 'monte-carlo-10k', 'analytic-bounds'
    params_hash   TEXT,                     -- which parameter set produced this
    sensitivity   TEXT,                     -- JSON: tornado-chart inputs (per-step contribution to variance)
    computed_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

--------------------------------------------------------------------------------
-- Trajectory time series: the seed of "is AI on a good trajectory?".
-- One time point at launch; the living map appends monthly.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS timeseries (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    map_instance  TEXT NOT NULL REFERENCES map_instances(id),
    metric        TEXT NOT NULL,            -- e.g. 'gap-closure-index', 'pct-investment-ready', 'mean-evidence-level'
    snapshot_date TEXT NOT NULL,            -- YYYY-MM-DD
    value_low     REAL,
    value_central REAL,
    value_high    REAL,
    unit          TEXT,
    notes         TEXT,
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (map_instance, metric, snapshot_date)
);

--------------------------------------------------------------------------------
-- Audit log of every agent research pass.
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS research_runs (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    run_id          TEXT    NOT NULL UNIQUE,
    map_instance    TEXT    REFERENCES map_instances(id),
    scope           TEXT,
    model           TEXT,
    started_at      TEXT    NOT NULL DEFAULT (datetime('now')),
    completed_at    TEXT,
    sources_hit     INTEGER NOT NULL DEFAULT 0,
    rows_created    INTEGER NOT NULL DEFAULT 0,
    rows_updated    INTEGER NOT NULL DEFAULT 0,
    refusals        INTEGER NOT NULL DEFAULT 0,
    sub_agent_ids   TEXT,
    log_file        TEXT,
    status          TEXT    NOT NULL DEFAULT 'running'
                        CHECK (status IN ('running', 'complete', 'partial', 'failed'))
);

--------------------------------------------------------------------------------
-- Ground-up DALY impact model (migration 005, 2026-06-13).
-- One row per (toc, factor). When all 5 required factors are present the
-- aggregation engine uses the product formula instead of the categorical lookup.
-- Science ToCs are exempt (use discovery_significance instead).
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS impact_models (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  toc_id      INTEGER NOT NULL REFERENCES theories_of_change(id) ON DELETE CASCADE,
  factor      TEXT NOT NULL CHECK (factor IN (
                'addressable_population','baseline_burden_rate','ai_attributable_fraction',
                'adoption_fraction','dalys_per_event','avertable_fraction')),
  value_low   REAL, value_central REAL, value_high REAL,
  unit        TEXT,
  source      TEXT,
  rationale   TEXT,
  model_used  TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (toc_id, factor)
);
CREATE INDEX IF NOT EXISTS idx_impact_models_toc ON impact_models(toc_id);

--------------------------------------------------------------------------------
-- Indexes for the common join / filter paths.
--------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_toc_map               ON theories_of_change(map_instance);
CREATE INDEX IF NOT EXISTS idx_claims_toc            ON claims(toc_id);
CREATE INDEX IF NOT EXISTS idx_claims_map            ON claims(map_instance);
CREATE INDEX IF NOT EXISTS idx_claims_chain          ON claims(theory_of_change);
CREATE INDEX IF NOT EXISTS idx_claims_gap            ON claims(gap);
CREATE INDEX IF NOT EXISTS idx_data_sources_toc      ON data_sources(toc_id);
CREATE INDEX IF NOT EXISTS idx_data_sources_claim    ON data_sources(claim_id);
CREATE INDEX IF NOT EXISTS idx_claims_qc_toc         ON claims_qc(toc_id);
CREATE INDEX IF NOT EXISTS idx_citation_val_source   ON citation_validations(source_id);
CREATE INDEX IF NOT EXISTS idx_decisions_map         ON decisions(map_instance);
CREATE INDEX IF NOT EXISTS idx_aggregates_toc        ON aggregates(toc_id);
CREATE INDEX IF NOT EXISTS idx_timeseries_map        ON timeseries(map_instance, metric);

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
-- Exclusion guard: an EXCLUDED-RISK row must carry a reason. Never silently delete.
--------------------------------------------------------------------------------
CREATE TRIGGER IF NOT EXISTS trg_toc_exclusion_reason_insert
    BEFORE INSERT ON theories_of_change
    FOR EACH ROW
    WHEN NEW.status = 'EXCLUDED-RISK' AND (NEW.exclusion_reason IS NULL OR NEW.exclusion_reason = '')
BEGIN
    SELECT RAISE(ABORT, 'EXCLUDED-RISK requires exclusion_reason');
END;

CREATE TRIGGER IF NOT EXISTS trg_toc_exclusion_reason_update
    BEFORE UPDATE OF status ON theories_of_change
    FOR EACH ROW
    WHEN NEW.status = 'EXCLUDED-RISK' AND (NEW.exclusion_reason IS NULL OR NEW.exclusion_reason = '')
BEGIN
    SELECT RAISE(ABORT, 'EXCLUDED-RISK requires exclusion_reason');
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
