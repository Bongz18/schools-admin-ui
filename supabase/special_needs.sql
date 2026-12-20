-- Special needs and inclusive schools (20 Dec 2026). Applied to the live database on 20 Dec 2026.
-- Flags schools for learners with special needs, and inclusive schools with special needs support,
-- so parents can find them with the "Learning support" filter on Find a school.
alter table public.schools add column if not exists special_needs boolean not null default false;
comment on column public.schools.special_needs is 'School for learners with special needs, or an inclusive school with special needs provision (shown in the Special needs and inclusive filter).';
