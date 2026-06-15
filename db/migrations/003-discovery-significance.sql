-- 003: David review 2026-06-12 — science-intrinsic value scale for the
-- AI for Science map (methodology/science-value-framework.md).
ALTER TABLE theories_of_change ADD COLUMN discovery_significance TEXT
    CHECK (discovery_significance IN ('Foundational', 'Major', 'Incremental', 'Instrumental'));
