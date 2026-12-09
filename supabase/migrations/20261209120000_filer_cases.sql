-- Every filing run that stops short for a reason that is Odelia's to fix becomes a case (worker/filer/src/cases.ts;
-- docs/SELF-IMPROVEMENT.md, gap 2), so the same slip on the same page is counted, and coming back after the form was
-- filed there is caught as a regression (2026-12-09, the founder: "never make the same mistake twice").
--
--   filer_cases          one row per portal, form, reason and page heading. Never a customer's value, login or page
--                        text: the worker drops a case that would carry one, and this refuses anything past its sizes.
--   filer_case           the worker keeps a case for the run it is running (its run token). An open case counts once
--                        more; a closed one opens again and counts a regression, which the worker sends to the team.
--   filer_cases_passed   a run on the portal and form submitted: its open cases close.
--   filer_cases_open()   the team's view: open cases, most seen first, regressions on top.
-- Safe to run twice.

create table if not exists public.filer_cases (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (length(key) <= 400),
  host text not null check (length(host) <= 200),
  official text not null check (length(official) <= 120),
  kind text check (length(kind) <= 60),
  reason text not null check (length(reason) <= 80),
  heading text not null default '' check (length(heading) <= 120),
  path text not null default '' check (length(path) <= 200),
  step text not null default '' check (length(step) <= 200),
  seen int not null default 1,
  regressions int not null default 0,
  first_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  last_filing uuid references public.filings(id) on delete set null,
  closed_at timestamptz
);
create index if not exists filer_cases_open_idx on public.filer_cases (host, official) where closed_at is null;
alter table public.filer_cases enable row level security;
-- no policies: only the functions below read or write it
revoke all on table public.filer_cases from public, anon, authenticated;

create or replace function public.filer_case(p_filing uuid, p_case jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.filer_cases; was_closed boolean;
begin
  if not exists (select 1 from public.filings where id = p_filing and agent_state is not null) then raise exception 'filing_not_given_to_agent'; end if;
  if not public.filer_run_ok(p_filing) then raise exception 'run_token_invalid'; end if;
  if jsonb_typeof(p_case) <> 'object' or length(p_case::text) > 2000 then raise exception 'bad_case'; end if;
  select * into r from public.filer_cases where key = p_case ->> 'key' for update;
  if r.id is null then
    insert into public.filer_cases (key, host, official, kind, reason, heading, path, step, last_filing)
    values (p_case ->> 'key', p_case ->> 'host', p_case ->> 'official', p_case ->> 'kind', p_case ->> 'reason',
            coalesce(p_case ->> 'heading', ''), coalesce(p_case ->> 'path', ''), coalesce(p_case ->> 'step', ''), p_filing)
    returning * into r;
    return jsonb_build_object('seen', r.seen, 'regressed', false);
  end if;
  was_closed := r.closed_at is not null;
  update public.filer_cases set seen = seen + 1, last_at = now(), last_filing = p_filing, closed_at = null,
    regressions = regressions + case when was_closed then 1 else 0 end,
    step = coalesce(p_case ->> 'step', step), path = coalesce(p_case ->> 'path', path)
  where id = r.id returning * into r;
  return jsonb_build_object('seen', r.seen, 'regressed', was_closed);
end $$;

create or replace function public.filer_cases_passed(p_filing uuid, p_host text, p_official text) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if not exists (select 1 from public.filings where id = p_filing and agent_state is not null) then raise exception 'filing_not_given_to_agent'; end if;
  if not public.filer_run_ok(p_filing) then raise exception 'run_token_invalid'; end if;
  update public.filer_cases set closed_at = now() where host = p_host and official = p_official and closed_at is null;
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function public.filer_cases_open() returns setof public.filer_cases
language sql stable security definer set search_path = '' as $$
  select c.* from public.filer_cases c
   where c.closed_at is null and public.is_staff()
   order by c.regressions desc, c.seen desc, c.last_at desc limit 500;
$$;

revoke execute on function public.filer_case(uuid, jsonb), public.filer_cases_passed(uuid, text, text), public.filer_cases_open() from public, anon, authenticated;
grant execute on function public.filer_case(uuid, jsonb), public.filer_cases_passed(uuid, text, text) to service_role;
grant execute on function public.filer_cases_open() to authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'placetta_filer') then
    execute 'grant execute on function public.filer_case(uuid, jsonb), public.filer_cases_passed(uuid, text, text) to placetta_filer';
  end if;
end $$;
