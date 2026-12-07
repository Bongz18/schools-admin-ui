-- SchoolSpot Zimbabwe: removed the old Prisma tables (7 Dec 2026).
-- Applied to the live "Zimbabwe - Schools" project. They were not used by the app.
-- Contents when dropped: School 0, Applications 0, Program 0, Review 0 rows;
-- User 2 sample rows (admin@example.com, parent@example.com); _prisma_migrations 3 rows.
drop table if exists public."Review";
drop table if exists public."Program";
drop table if exists public."Applications";
drop table if exists public."School";
drop table if exists public."User";
drop table if exists public._prisma_migrations;
