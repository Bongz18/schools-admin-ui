-- SchoolSpot Zimbabwe: uniform and requirements ("what to bring"), shown as a
-- "Uniform and what to bring" section on school profiles.
-- Applied to the live "Zimbabwe - Schools" project. Safe to run more than once.
--
-- requirements: [ { "title": "School uniform", "note": "Basic uniform combo: US$277",
--                   "parts": [ { "heading": "Forms 1–4", "items": ["2 white blouses with logo", ...] } ] } ]
--   heading may be null for a single plain list.

alter table public.schools add column if not exists requirements jsonb not null default '[]'::jsonb;
