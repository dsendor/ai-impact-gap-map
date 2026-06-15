-- 005: Ground-up impact model (Q7/Q3, David 2026-06-13). One row per (toc, factor).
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
