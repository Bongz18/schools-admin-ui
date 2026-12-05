-- SchoolSpot Zimbabwe: subjects offered, shown as a "Subjects offered" section on school profiles.
-- Applied to the live "Zimbabwe - Schools" project. Safe to run more than once.
--
-- subjects: [ { "group": "Sciences", "subjects": ["Mathematics", "Biology", "Chemistry", "Physics"] }, ... ]
--   Groups are optional: use a single group with an empty name for a plain list.

alter table public.schools add column if not exists subjects jsonb not null default '[]'::jsonb;
