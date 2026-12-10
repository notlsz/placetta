-- Placetta's check of a form's first self-filings (the two-key period, FILER_TWO_KEY, 10 by default) ends sooner once the
-- team's last three checks of that form passed as they were: approved (two_key_ok) with no take-over. The founder,
-- 2026-12-10: "cut it as ruthlessly as elon musk ... without breaking anything". The machine's own check (the agency's
-- review page against what the owner approved, the read-back of a filled PDF) still runs on every filing, and a
-- take-over among the last three keeps the form in the check. The TypeScript twin is reviewDue in
-- supabase/functions/file/logic.ts; the filing worker calls this one (worker/filer/src/store.ts reviewDue).
create or replace function public.filer_review_due(p_official text, p_cap int) returns boolean
language sql stable security definer set search_path = '' as $$
  with checked as (
    select f.agent_log from public.filings f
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
        where not exists (select 1 from jsonb_array_elements(c.agent_log) e where e ->> 'kind' = 'two_key_ok')
           or exists (select 1 from jsonb_array_elements(c.agent_log) e where e ->> 'kind' = 'take_over'))
      then false
    else true
  end
$$;

revoke execute on function public.filer_review_due(text, int) from public, anon, authenticated;
grant execute on function public.filer_review_due(text, int) to placetta_filer, service_role;
