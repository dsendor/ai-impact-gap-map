-- 004: Conservative harm treatment (Q6, David 2026-06-13).
-- Adds an early-warning-indicators output column to the skeptical-review record
-- and registers precautionary probability bands for HARM chains.
--
-- NOTE: parameters.category is constrained by a CHECK to a fixed enum
-- (evidence-probability, normative-weight, transferability-discount,
--  unit-conversion, investment-threshold, simulation, other). The
-- precaution bands are therefore filed under category='other' with a
-- 'harm-precaution.' key prefix so they remain queryable as a group without
-- inventing a new (rejected) category value.

ALTER TABLE claims_qc ADD COLUMN early_warning_indicators TEXT;

INSERT OR IGNORE INTO parameters (category, key, value, label, description) VALUES
 ('other', 'harm-precaution.None',        '{"low":0.20,"central":0.45,"high":0.80}', 'AI-set, pending review', 'Precautionary None band for HARM chains: thin evidence does not exonerate a harm.'),
 ('other', 'harm-precaution.Speculative', '{"low":0.35,"central":0.55,"high":0.85}', 'AI-set, pending review', 'Precautionary Speculative band for HARM chains.'),
 ('other', 'harm-precaution.discount_floor', '{"value":1.0}', 'AI-set, pending review', 'Transferability multiplier floor for HARM probabilities (1.0 = harms are never discounted downward).');
