-- Basic listings (Dec 2026): a third school status, "listed".
-- A listed school is shown to parents with directory facts only (name, area, type, levels,
-- highlights, contacts). The website hides fees, notices, awards, subjects and uniform lists
-- for listed schools, and exam results stay hidden here because their read rule still
-- requires status = 'published'.

alter table public.schools drop constraint if exists schools_status_check;
alter table public.schools
  add constraint schools_status_check check (status in ('draft', 'listed', 'published'));

drop policy if exists "public reads published schools" on public.schools;
create policy "public reads published schools" on public.schools
  for select to anon, authenticated
  using (status in ('published', 'listed'));

-- Undo:
--   update public.schools set status = 'draft' where status = 'listed';
--   then restore the check to ('draft', 'published') and the policy to status = 'published'.
