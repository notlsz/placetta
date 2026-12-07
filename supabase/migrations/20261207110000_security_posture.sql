-- The database's security posture, checked every day (2026-12-07, the founder: "ensure we turned on rls in supabase ...
-- no vulnerabilities especially major ones that leaks user information").
--
-- The Dec 7 audit of the live project found row-level security on for all 148 tables, every security definer function
-- with its search path pinned, and nine functions the public may call, each one meant to be. That was true on the day.
-- A table added next month without RLS would be open to anyone holding the public key, and nothing would say so until
-- the next audit. So the audit's own questions now run nightly, and anything off becomes a task for the team:
--   a table without row-level security
--   a security definer function without a pinned search path (it could be made to run someone else's code)
--   a security definer function the public may call that isn't on the list below
--   a table the public may write or read that isn't on the list (plan_requests takes the website's form, insert only)
--   a policy written for the public that isn't on the list
--   a public storage bucket other than official-forms (blank government forms)
--   a view that runs with its owner's rights and that a signed-in person may read
-- Also here: anon held insert, update, delete and select on public.autopilot (granted when the table was made by hand
-- on the live project). No policy let anon use them, so nothing was exposed, and they are revoked now.
-- security_posture() is for the server only. Safe to run twice.

-- the table was made by hand on the live project and has no migration of its own (docs/MIGRATION_DRIFT.md)
do $$ begin if to_regclass('public.autopilot') is not null then execute 'revoke all on public.autopilot from anon'; end if; end $$;

alter table public.team_tasks drop constraint if exists team_tasks_kind_check;
alter table public.team_tasks add constraint team_tasks_kind_check
  check (kind in ('account', 'send_as_agent', 'handoff', 'check_agency', 'skill_broken', 'destination_stale', 'review', 'quote', 'line_health', 'ai_spend',
                  'ask_person', 'margin', 'team_time', 'selector_drift', 'playbook_review', 'billing', 'human_check', 'security'));

create or replace function public.security_posture() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb; buckets jsonb := '[]'::jsonb;
  -- the functions anyone may call without signing in, each on purpose: the public incident log, a guide's view count, a
  -- partner code's name, a proof page and a trust page by their unguessable tokens, the website's gated numbers,
  -- whether an email's domain signs in by SSO, and a text-to-start link's preview
  ok_fns text[] := array['incident_log_public', 'page_hit', 'partner_lookup', 'proof_page', 'public_outcomes', 'sso_for_email', 'text_start_peek', 'trust_page', 'trust_request'];
begin
  if to_regclass('storage.buckets') is not null then
    execute $q$select coalesce(jsonb_agg(id order by id), '[]'::jsonb) from storage.buckets where public and id <> 'official-forms'$q$ into buckets;
  end if;
  select jsonb_build_object(
    'tables_without_rls', coalesce((select jsonb_agg(c.relname order by c.relname) from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity), '[]'::jsonb),
    'definer_functions_without_search_path', coalesce((select jsonb_agg(p.proname order by p.proname) from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prosecdef and not coalesce(p.proconfig::text ~ 'search_path', false)), '[]'::jsonb),
    'public_definer_functions_not_listed', coalesce((select jsonb_agg(distinct p.proname) from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prosecdef and pg_catalog.has_function_privilege('anon', p.oid, 'execute') and p.proname <> all (ok_fns)), '[]'::jsonb),
    'public_table_grants_not_listed', coalesce((select jsonb_agg(c.relname || ':' || v.priv order by c.relname, v.priv)
        from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
        cross join (values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE')) v(priv)
        where n.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm') and pg_catalog.has_table_privilege('anon', c.oid, v.priv)
          and not (c.relname = 'plan_requests' and v.priv = 'INSERT')), '[]'::jsonb),
    'public_policies_not_listed', coalesce((select jsonb_agg(p.tablename || ': ' || p.policyname order by p.tablename, p.policyname) from pg_catalog.pg_policies p
        where p.schemaname = 'public' and (p.roles && array['anon', 'public']::name[]) and not (p.tablename = 'plan_requests' and p.cmd = 'INSERT')), '[]'::jsonb),
    'public_buckets_not_listed', buckets,
    'definer_views_people_can_read', coalesce((select jsonb_agg(c.relname order by c.relname) from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind = 'v'
          and not coalesce((select o.option_value::boolean from pg_catalog.pg_options_to_table(c.reloptions) o where o.option_name = 'security_invoker'), false)
          and (pg_catalog.has_table_privilege('anon', c.oid, 'SELECT') or pg_catalog.has_table_privilege('authenticated', c.oid, 'SELECT'))), '[]'::jsonb)
  ) into out;
  return out;
end $$;
revoke execute on function public.security_posture() from public, anon, authenticated;
grant execute on function public.security_posture() to service_role;

-- How many things are off; when any, one task for the team that day, with the list.
create or replace function public.security_posture_watch() returns int
language plpgsql security definer set search_path = '' as $$
declare p jsonb := public.security_posture(); n int;
begin
  select coalesce(sum(jsonb_array_length(e.value)), 0) into n from jsonb_each(p) e where jsonb_typeof(e.value) = 'array';
  if n > 0 then
    insert into public.team_tasks (kind, title, detail, dedupe)
      values ('security', format('Database security: %s thing%s to look at', n, case when n = 1 then '' else 's' end), p, 'security:' || current_date)
      on conflict (dedupe) do update set detail = excluded.detail, title = excluded.title;
  end if;
  return n;
end $$;
revoke execute on function public.security_posture_watch() from public, anon, authenticated;
grant execute on function public.security_posture_watch() to service_role;

do $$
begin
  if not exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    raise notice 'pg_cron is not available; run select public.security_posture_watch() from the monitor instead.';
    return;
  end if;
  execute 'create extension if not exists pg_cron with schema pg_catalog';
  perform cron.unschedule(j.jobid) from cron.job j where j.jobname = 'placetta-security-posture';
  perform cron.schedule('placetta-security-posture', '53 7 * * *', 'select public.security_posture_watch()');
end $$;
