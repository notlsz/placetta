-- A status check that finds the same page costs no model call (2026-12-07, the founder: "status checks run in plain
-- code and only call the AI when the agency page changes").
--
-- The portal worker's check (worker/filer/src/status.ts) now keeps, in its report, the way it took to the status page
-- (which boxes took the login, which links it pressed: no login, no page text) and a mark of what the page said. The
-- next check asks for it here, walks it in code under the same guards, and when the page says the same thing reports it
-- as unchanged with no model asked. Two changes for that:
--   filer_status_prev     the filing's last check on the same portal that read and matched its status, within 45 days.
--                         The worker reaches it only with the run token of the check it is running, like its report.
--   filer_status_report   a check reported as unchanged is recorded as one where no model was used, so
--                         status_check_costs() counts it at no cost.
-- Safe to run twice.

create or replace function public.filer_status_prev(p_job uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare j public.portal_status_jobs; r jsonb;
begin
  select * into j from public.portal_status_jobs where id = p_job;
  if j.id is null or j.status <> 'running' then raise exception 'status_job_not_running'; end if;
  if not public.filer_run_ok(j.filing_id) then raise exception 'run_token_invalid'; end if;
  select p.result into r from public.portal_status_jobs p
   where p.filing_id = j.filing_id and p.host = j.host and p.status = 'done' and p.id <> j.id
     and p.result ? 'replay' and coalesce((p.result ->> 'matched')::boolean, false)
     and p.finished_at > now() - interval '45 days'
   order by p.finished_at desc limit 1;
  return r;
end $$;
revoke execute on function public.filer_status_prev(uuid) from public, anon, authenticated;
grant execute on function public.filer_status_prev(uuid) to service_role;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'placetta_filer') then
    execute 'grant execute on function public.filer_status_prev(uuid) to placetta_filer';
  end if;
end $$;

create or replace function public.filer_status_report(p_job uuid, p_result jsonb, p_error text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare j public.portal_status_jobs; st text := coalesce(p_result ->> 'state', 'unknown'); conf numeric;
  same boolean := coalesce((p_result ->> 'unchanged')::boolean, false);
begin
  select * into j from public.portal_status_jobs where id = p_job;
  if j.id is null or j.status <> 'running' then raise exception 'status_job_not_running'; end if;
  if not public.filer_run_ok(j.filing_id) then raise exception 'run_token_invalid'; end if;
  if p_result is not null and jsonb_typeof(p_result) <> 'object' then raise exception 'bad_result'; end if;
  -- the kept way is a few short steps: a report that carries more than that is not one of ours
  if p_result is not null and length(p_result::text) > 20000 then raise exception 'bad_result'; end if;
  conf := least(1, greatest(0, coalesce((p_result ->> 'confidence')::numeric, 0)));
  update public.portal_status_jobs set status = case when p_error is null then 'done' else 'failed' end, finished_at = now(),
    result = p_result, error = left(p_error, 300) where id = p_job;
  insert into public.filing_checks (workspace_id, filing_id, source, url, content_hash, status_seen, changed, confidence, model_used, run_id, cost_usd, error)
    values (j.workspace_id, j.filing_id, 'agency_page', case when (p_result ->> 'url') ~ '^https://' then left(p_result ->> 'url', 600) end,
            case when (p_result -> 'replay' ->> 'mark') ~ '^[0-9a-f]{64}$' then p_result -> 'replay' ->> 'mark' end,
            left(p_result ->> 'status', 120), false, case when p_error is null then conf end, not same, null, 0, left(p_error, 200));
  if p_error is null and st <> 'unknown' then
    insert into public.filing_events (workspace_id, filing_id, kind, status, title, source, confidence, url, dedupe)
    values (j.workspace_id, j.filing_id, 'agency', left(p_result ->> 'status', 120),
      jsonb_build_object('en', 'Signed in to the agency''s site: ' || coalesce(left(p_result ->> 'status', 120), st), 'zh', '登录机构网站查询：' || coalesce(left(p_result ->> 'status', 120), st)),
      'agency_page', conf, case when (p_result ->> 'url') ~ '^https://' then left(p_result ->> 'url', 600) end,
      left('portal:' || st || ':' || coalesce(p_result ->> 'status', '') || ':' || to_char(now(), 'YYYY-MM-DD'), 200))
    on conflict do nothing;
  end if;
end $$;
