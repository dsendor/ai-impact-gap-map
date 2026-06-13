-- 000: Geography facet for the AI Impact Gap Map (David 2026-06-13).
-- CA and SA surface inside Global with a filter; California is a tag, not an instance.
ALTER TABLE theories_of_change ADD COLUMN geography_tags TEXT;  -- JSON array, e.g. ["Global"], ["Global","California"], ["South Africa"]
