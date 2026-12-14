-- A clean check is one the agency kept. 20261210120000_two_key_graduates.sql counted a filing as a clean check when the
-- team approved it as it was (two_key_ok, no take-over), whatever the agency did with it next. A filing the team approved
-- and the agency then returned (rejected) or asked more about (needs_info) was a check that missed something, yet it
-- counted toward the three that end Placetta's check of the form, so a form could leave the check on the strength of
-- a filing the agency refused. Now such a filing counts as a check that wasn't clean, the same as a take-over.
-- The TypeScript twin is reviewDue in supabase/functions/file/logic.ts.
create or replace function public.filer_review_due(p_official text, p_cap int) returns boolean
language sql stable security definer set search_path = '' as $$
  with checked as (
    select f.agent_log, f.status from public.filings f
    where f.payload ->> 'official' = p_official
      and exists (select 1 from jsonb_array_elements(f.agent_log) e where e ->> 'kind' in ('two_key_ok', 'take_over'))
    order by f.updated_at desc
    limit 3
  )
  select case
    when (select count(*) from public.filings
          where payload ->> 'official' = p_official and channel in ('email', 'fax', 'mail', 'portal') and status in ('submitted', 'accepted')) >= p_cap
      then false
    when (select count(*) from checked) = 3
      and not exists (select 1 from checked c
        where c.status in ('rejected', 'needs_info')
           or not exists (select 1 from jsonb_array_elements(c.agent_log) e where e ->> 'kind' = 'two_key_ok')
           or exists (select 1 from jsonb_array_elements(c.agent_log) e where e ->> 'kind' = 'take_over'))
      then false
    else true
  end
$$;

revoke execute on function public.filer_review_due(text, int) from public, anon, authenticated;
grant execute on function public.filer_review_due(text, int) to placetta_filer, service_role;
