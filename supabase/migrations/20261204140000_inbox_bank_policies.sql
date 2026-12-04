-- The inbox sweep's and the business account's read policies, for signed-in people only (20261204120000 and
-- 20261204130000 gave them to every role; the database tests hold that no policy lets anon read a table).
drop policy if exists inbox_sweeps_read on public.inbox_sweeps;
create policy inbox_sweeps_read on public.inbox_sweeps for select to authenticated using (public.is_member(workspace_id));
drop policy if exists inbox_docs_read on public.inbox_docs;
create policy inbox_docs_read on public.inbox_docs for select to authenticated using (public.is_member(workspace_id));
drop policy if exists bank_applications_read on public.bank_applications;
create policy bank_applications_read on public.bank_applications for select to authenticated using (public.is_member(workspace_id));
