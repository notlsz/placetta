-- What earlier runs of a form on a portal ran into, read by the next run of that form there (worker/filer/src/cases.ts
-- knownLines; docs/SELF-IMPROVEMENT.md, gap 2): Reflexion's loop, an agent that reads why its last tries failed, on top
-- of the cases 20261209120000_filer_cases.sql keeps.
--
--   filer_cases_known   the open cases of one portal and form, most seen first, at most five: the reason, the page's
--                       title, how many times, and how many times it came back after the form was filed there. Only for
--                       the run that holds the filing's run token, for a filing given to the agent. Never the step, the
--                       path, which filing it was, or anything a business typed.
-- Read only. The filer's own role and the server may call it; nobody signed in may. Safe to run twice.

create or replace function public.filer_cases_known(p_filing uuid, p_host text, p_official text)
returns table (reason text, heading text, seen int, regressions int)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.filings where id = p_filing and agent_state is not null) then raise exception 'filing_not_given_to_agent'; end if;
  if not public.filer_run_ok(p_filing) then raise exception 'run_token_invalid'; end if;
  return query
    select c.reason, c.heading, c.seen, c.regressions from public.filer_cases c
     where c.host = lower(p_host) and c.official = p_official and c.closed_at is null
     order by c.regressions desc, c.seen desc, c.last_at desc
     limit 5;
end $$;

revoke execute on function public.filer_cases_known(uuid, text, text) from public, anon, authenticated;
grant execute on function public.filer_cases_known(uuid, text, text) to service_role;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'placetta_filer') then
    execute 'grant execute on function public.filer_cases_known(uuid, text, text) to placetta_filer';
  end if;
end $$;
