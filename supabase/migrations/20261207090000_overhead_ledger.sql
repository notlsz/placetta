-- Overhead, logged on every filing (2026-12-07, the founder: "log all filing cost and minutes done thru odelia in the
-- future for us to easily be able to track and monitor our overhead across thousands hundreds of filings").
--
-- What was there: filing_outcomes, a view that works each filing's cost out live from the tables behind it. Three things
-- were missing for watching overhead over thousands of filings:
--   1. Team minutes were typed in by hand, or not at all. Now they are measured: the team console times the minutes a
--      person has a filing open and is working (team_time_add), and a human check counts from when it was opened to
--      when it closed. Typed minutes still add. Every line is in team_time_log, so the total can be traced.
--   2. The numbers died with the filing. A workspace that leaves takes its filings with it, and its cost history went
--      too. filing_ledger keeps one row per filing: what it cost (team, AI, browser, calls and fax, card fee), the
--      minutes (the team's and Odelia's own), and how it went. When the filing is deleted the row stays with its
--      filing id and workspace key cleared: a form, an agency, dates and costs, nothing that names a business.
--   3. No one place to read it. overhead_report() gives the cost of a filing by month and by form against the targets,
--      and the one number each for accuracy (approved on the first try), speed (days from start to submission) and
--      competence (filings no person touched). Staff and the server only.
-- Also closed here: an owner could change team_minutes on their own filing in the same update as a permitted change
-- (filings_guard didn't list the column). The minutes are Placetta's own record, so a customer can't write them.
-- RLS is on for both new tables, with no policy: the server and the staff functions only. Safe to run twice.

/* ------------------------------ 1. measured team time ------------------------------ */

create table if not exists public.team_time_log (
  id bigint generated always as identity primary key,
  filing_id uuid not null references public.filings(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  staff uuid references auth.users(id) on delete set null,
  kind text not null default 'filing' check (kind in ('filing', 'human_check', 'review', 'takeover', 'call', 'other')),
  source text not null check (source in ('timer', 'manual', 'system')),
  seconds int not null check (seconds between 1 and 86400),
  created_at timestamptz not null default now()
);
comment on table public.team_time_log is 'Each stretch of time a person on Placetta''s team spent on a filing: timed by the team console (timer), counted from a human check''s opening to its close (system), or typed in (manual). filings.team_minutes is its total. Server and staff functions only.';
create index if not exists team_time_log_filing on public.team_time_log (filing_id);
alter table public.team_time_log enable row level security;
revoke all on public.team_time_log from public, anon, authenticated;

-- The total moves, and the over-budget alert is raised: what filing_add_team_minutes did, without its staff check.
create or replace function public.filing_team_minutes_bump(p_id uuid, p_minutes int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r jsonb := public.margin_rules(); total int; tier text; budget int; f public.filings; over boolean;
begin
  -- this is the one door to the column: the guard below lets this write through whoever's request it runs in (an
  -- owner finishing a human check the team had opened still closes the team's stretch)
  perform set_config('placetta.team_minutes_ok', '1', true);
  update public.filings set team_minutes = least(team_minutes + p_minutes, 100000) where id = p_id returning * into f;
  perform set_config('placetta.team_minutes_ok', '', true);
  if not found then raise exception 'No such filing.'; end if;
  total := f.team_minutes;
  tier := public.filing_tier(p_id);
  budget := coalesce((r->'team_minutes'->>tier)::int, (r->'team_minutes'->>'license')::int);
  over := total > budget * (r->>'team_over_budget_factor')::numeric;
  if over then
    insert into public.team_tasks (kind, filing_id, workspace_id, title, detail, dedupe)
      values ('team_time', p_id, f.workspace_id, format('Team time: %s minutes on %s (budget %s)', total, coalesce(f.title->>'en', 'a filing'), budget),
        jsonb_build_object('minutes', total, 'budget', budget, 'tier', tier, 'factor', r->>'team_over_budget_factor'),
        format('team_time:%s', p_id))
      on conflict (dedupe) do update set detail = excluded.detail, title = excluded.title;
  end if;
  return jsonb_build_object('minutes', total, 'budget', budget, 'tier', tier, 'over', over);
end $$;
revoke execute on function public.filing_team_minutes_bump(uuid, int) from public, anon, authenticated;
grant execute on function public.filing_team_minutes_bump(uuid, int) to service_role;

-- One measured stretch: the line is kept to the second, and the filing's minutes move when the seconds pass a minute.
create or replace function public.team_time_record(p_filing uuid, p_staff uuid, p_kind text, p_source text, p_seconds int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare ws uuid; before bigint; after bigint; delta int; out jsonb;
begin
  select workspace_id into ws from public.filings where id = p_filing;
  if ws is null then raise exception 'No such filing.'; end if;
  select coalesce(sum(seconds), 0) into before from public.team_time_log where filing_id = p_filing and source <> 'manual';
  insert into public.team_time_log (filing_id, workspace_id, staff, kind, source, seconds) values (p_filing, ws, p_staff, p_kind, p_source, p_seconds);
  after := before + p_seconds;
  delta := (ceil(after / 60.0) - ceil(before / 60.0))::int;
  if delta > 0 then out := public.filing_team_minutes_bump(p_filing, delta);
  else out := jsonb_build_object('minutes', (select team_minutes from public.filings where id = p_filing)); end if;
  return out || jsonb_build_object('measured_seconds', after);
end $$;
revoke execute on function public.team_time_record(uuid, uuid, text, text, int) from public, anon, authenticated;
grant execute on function public.team_time_record(uuid, uuid, text, text, int) to service_role;

-- The team console's timer: the seconds since its last report, while a person has the filing open and is working.
create or replace function public.team_time_add(p_filing uuid, p_seconds int, p_kind text default 'filing') returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Placetta team only.'; end if;
  if p_seconds is null or p_seconds < 1 or p_seconds > 3600 then raise exception 'Seconds must be between 1 and 3600.'; end if;
  if p_kind not in ('filing', 'review', 'takeover', 'call', 'other') then raise exception 'Unknown kind of work.'; end if;
  return public.team_time_record(p_filing, auth.uid(), p_kind, 'timer', p_seconds);
end $$;
revoke execute on function public.team_time_add(uuid, int, text) from public, anon;
grant execute on function public.team_time_add(uuid, int, text) to authenticated;

-- Typed minutes, as before, now with their line in the log.
create or replace function public.filing_add_team_minutes(p_id uuid, p_minutes int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare ws uuid;
begin
  if not public.is_staff() then raise exception 'Placetta team only.'; end if;
  if p_minutes is null or p_minutes < 1 or p_minutes > 1440 then raise exception 'Minutes must be between 1 and 1440.'; end if;
  select workspace_id into ws from public.filings where id = p_id;
  if ws is null then raise exception 'No such filing.'; end if;
  insert into public.team_time_log (filing_id, workspace_id, staff, kind, source, seconds) values (p_id, ws, auth.uid(), 'filing', 'manual', p_minutes * 60);
  return public.filing_team_minutes_bump(p_id, p_minutes);
end $$;
revoke execute on function public.filing_add_team_minutes(uuid, int) from public, anon;
grant execute on function public.filing_add_team_minutes(uuid, int) to authenticated;

-- A human check, from the moment a person opened it to its close: at most 30 minutes each (a tab left open isn't work).
create or replace function public.human_checks_time() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.closed_at is not null and old.closed_at is null and new.opened_at is not null and new.closed_at > new.opened_at then
    begin
      perform public.team_time_record(new.filing_id, new.opened_by, 'human_check', 'system',
        greatest(1, least(1800, round(extract(epoch from new.closed_at - new.opened_at))::int)));
    exception when others then raise warning 'human check time not logged: %', sqlerrm;
    end;
  end if;
  return null;
end $$;
drop trigger if exists human_checks_time on public.human_checks;
create trigger human_checks_time after update of closed_at on public.human_checks for each row execute function public.human_checks_time();

-- The minutes are Placetta's record: a customer's own write to a filing can't set them.
create or replace function public.filings_team_minutes_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or public.is_staff() or coalesce(current_setting('placetta.team_minutes_ok', true), '') = '1' then return new; end if;
  if tg_op = 'INSERT' then new.team_minutes := 0;
  elsif new.team_minutes is distinct from old.team_minutes then raise exception 'Only the Placetta team records team time.';
  end if;
  return new;
end $$;
drop trigger if exists filings_team_minutes_guard on public.filings;
create trigger filings_team_minutes_guard before insert or update of team_minutes on public.filings for each row execute function public.filings_team_minutes_guard();

/* ------------------------------ 2. the ledger ------------------------------ */

create table if not exists public.filing_ledger (
  id bigint generated always as identity primary key,
  filing_id uuid unique,
  workspace_key text,
  synthetic boolean not null default false,
  form text,
  agency_name text,
  tier text,
  channel text,
  status text not null,
  created_at timestamptz not null,
  approved_at timestamptz,
  submitted_at timestamptz,
  decided_at timestamptz,
  month date not null,
  days_to_submit numeric(8, 2),
  days_to_approval numeric(8, 2),
  form_seq bigint,
  attempt_no int,
  owner_touches int not null default 0,
  owner_hours numeric(8, 2) not null default 0,
  team_minutes int not null default 0,
  team_seconds_measured int not null default 0,
  odelia_minutes numeric(10, 1) not null default 0,
  runs int not null default 0,
  ai_calls bigint not null default 0,
  replayed_steps bigint not null default 0,
  human_free boolean not null default false,
  standing_approval boolean not null default false,
  first_try boolean,
  rejections int not null default 0,
  returns int not null default 0,
  resubmissions int not null default 0,
  price_usd numeric(12, 2),
  agency_fee_usd numeric(12, 2),
  ai_usd numeric(12, 4) not null default 0,
  browser_usd numeric(12, 4) not null default 0,
  telephony_usd numeric(12, 4) not null default 0,
  stripe_usd numeric(12, 2) not null default 0,
  team_usd numeric(12, 2) not null default 0,
  cost_usd numeric(12, 4) not null default 0,
  synced_at timestamptz not null default now(),
  gone_at timestamptz
);
comment on table public.filing_ledger is 'One row per filing: what it cost Placetta (team, AI, browser, calls and fax, card fee), the minutes (the team''s and Odelia''s own), and how it went. Written from filing_outcomes whenever the filing changes and every hour. When the filing is deleted the row stays with its filing id and workspace key cleared, so the cost history outlives the business''s data. Server and staff functions only.';
comment on column public.filing_ledger.workspace_key is 'A short one-way key for the workspace, the same one outcome_export gives. Cleared when the filing is deleted.';
comment on column public.filing_ledger.first_try is 'Approved with no rejection, no return and no second submission. Null until the agency decides.';
comment on column public.filing_ledger.odelia_minutes is 'Minutes Odelia''s own portal runs took, every browser (at most an hour a run).';
create index if not exists filing_ledger_month on public.filing_ledger (month);
create index if not exists filing_ledger_form on public.filing_ledger (form);
alter table public.filing_ledger enable row level security;
revoke all on public.filing_ledger from public, anon, authenticated;

-- One filing (p_filing), or every filing that is still moving, changed in the last three days or isn't in the ledger yet.
create or replace function public.filing_ledger_sync(p_filing uuid default null) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  insert into public.filing_ledger as l (filing_id, workspace_key, synthetic, form, agency_name, tier, channel, status, created_at, approved_at,
      submitted_at, decided_at, month, days_to_submit, days_to_approval, form_seq, attempt_no, owner_touches, owner_hours, team_minutes,
      team_seconds_measured, odelia_minutes, runs, ai_calls, replayed_steps, human_free, standing_approval, first_try, rejections, returns,
      resubmissions, price_usd, agency_fee_usd, ai_usd, browser_usd, telephony_usd, stripe_usd, team_usd, cost_usd, synced_at)
  select o.filing_id, left(md5(o.workspace_id::text), 10), o.synthetic, o.form, o.agency_name, o.tier, o.channel, o.status, o.created_at, o.approved_at,
      o.submitted_at, o.decided_at, date_trunc('month', coalesce(o.submitted_at, o.created_at))::date,
      case when o.submitted_at >= o.created_at then round((extract(epoch from o.submitted_at - o.created_at) / 86400)::numeric, 2) end,
      o.days_to_approval, o.form_seq, o.attempt_no, o.owner_touches, o.owner_hours, o.team_minutes,
      coalesce((select sum(t.seconds) from public.team_time_log t where t.filing_id = o.filing_id and t.source <> 'manual'), 0)::int,
      coalesce(fr.minutes, 0), coalesce(fr.runs, 0), coalesce(fr.calls, 0), coalesce(fr.replayed, 0),
      o.human_free, o.standing_approval,
      case when o.status = 'accepted' then o.rejections = 0 and o.returns = 0 and o.resubmissions = 0 when o.status = 'rejected' then false end,
      o.rejections, o.returns, o.resubmissions, o.price_usd, o.agency_fee_usd, o.ai_usd, o.browser_usd, o.telephony_usd, o.stripe_usd, o.team_usd,
      o.ai_usd + o.browser_usd + o.telephony_usd + o.stripe_usd + o.team_usd, now()
  from public.filing_outcomes o
  left join lateral (
    select round(sum(least(extract(epoch from coalesce(r.ended_at, r.expires_at) - r.issued_at) / 60, 60))::numeric, 1) as minutes,
           count(*)::int as runs, sum(r.ai_calls) as calls, sum(r.replayed_steps) as replayed
    from public.filer_runs r where r.filing_id = o.filing_id) fr on true
  where (p_filing is not null and o.filing_id = p_filing)
     or (p_filing is null and (o.status not in ('accepted', 'rejected', 'canceled')
          or exists (select 1 from public.filings f where f.id = o.filing_id and f.updated_at > now() - interval '3 days')
          or not exists (select 1 from public.filing_ledger x where x.filing_id = o.filing_id)))
  on conflict (filing_id) do update set
    workspace_key = excluded.workspace_key, synthetic = excluded.synthetic, form = excluded.form, agency_name = excluded.agency_name, tier = excluded.tier,
    channel = excluded.channel, status = excluded.status, approved_at = excluded.approved_at, submitted_at = excluded.submitted_at,
    decided_at = excluded.decided_at, month = excluded.month, days_to_submit = excluded.days_to_submit, days_to_approval = excluded.days_to_approval,
    form_seq = excluded.form_seq, attempt_no = excluded.attempt_no, owner_touches = excluded.owner_touches, owner_hours = excluded.owner_hours,
    team_minutes = excluded.team_minutes, team_seconds_measured = excluded.team_seconds_measured, odelia_minutes = excluded.odelia_minutes,
    runs = excluded.runs, ai_calls = excluded.ai_calls, replayed_steps = excluded.replayed_steps, human_free = excluded.human_free,
    standing_approval = excluded.standing_approval, first_try = excluded.first_try, rejections = excluded.rejections, returns = excluded.returns,
    resubmissions = excluded.resubmissions, price_usd = excluded.price_usd, agency_fee_usd = excluded.agency_fee_usd, ai_usd = excluded.ai_usd,
    browser_usd = excluded.browser_usd, telephony_usd = excluded.telephony_usd, stripe_usd = excluded.stripe_usd, team_usd = excluded.team_usd,
    cost_usd = excluded.cost_usd, synced_at = excluded.synced_at;
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.filing_ledger_sync(uuid) from public, anon, authenticated;
grant execute on function public.filing_ledger_sync(uuid) to service_role;

-- A filing's row follows it: when it starts, moves on, is decided, or its minutes or fee change. A ledger that can't be
-- written never stops a filing.
create or replace function public.filings_ledger_touch() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  begin perform public.filing_ledger_sync(new.id);
  exception when others then raise warning 'filing ledger not written: %', sqlerrm;
  end;
  return null;
end $$;
drop trigger if exists filings_ledger on public.filings;
create trigger filings_ledger after insert or update of status, team_minutes, submitted_at, decided_at, channel, fee_paid on public.filings
  for each row execute function public.filings_ledger_touch();

-- A deleted filing leaves its row: the numbers as they last stood, the filing id and workspace key cleared.
create or replace function public.filings_ledger_gone() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  begin
    perform public.filing_ledger_sync(old.id);
    update public.filing_ledger set gone_at = now(), filing_id = null, workspace_key = null where filing_id = old.id;
  exception when others then raise warning 'filing ledger not closed: %', sqlerrm;
  end;
  return old;
end $$;
drop trigger if exists filings_ledger_gone on public.filings;
create trigger filings_ledger_gone before delete on public.filings for each row execute function public.filings_ledger_gone();

-- trigger functions are never called by a client
revoke execute on function public.human_checks_time(), public.filings_team_minutes_guard(), public.filings_ledger_touch(), public.filings_ledger_gone() from public, anon, authenticated;

/* ------------------------------ 3. reading it ------------------------------ */

-- The founder's numbers, 2026-12-07: a licence sells for $149; delivering one costs about $73 today on the conservative
-- count; about $13 is the six-month target; about $1 is the end state; 80% is the contribution target.
create or replace function public.overhead_rules() returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_build_object('price_usd', 149, 'baseline_cost_usd', 73, 'target_six_month_usd', 13, 'target_end_usd', 1, 'contribution_target_pct', 80)
$$;
revoke execute on function public.overhead_rules() from public, anon;
grant execute on function public.overhead_rules() to authenticated, service_role;

create or replace function public.overhead_report_data(p_months int default 12) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare out jsonb; since date := (date_trunc('month', now()) - make_interval(months => greatest(least(coalesce(p_months, 12), 60), 1) - 1))::date;
begin
  with l as (select * from public.filing_ledger where not synthetic),
  filed as (select * from l where submitted_at is not null and status <> 'canceled'),
  done as (select * from l where status in ('accepted', 'rejected')),
  paid as (select * from filed where price_usd is not null and price_usd > 0)
  select jsonb_build_object(
    'rules', public.overhead_rules(),
    'as_of', now(),
    'filings', (select count(*) from l),
    'filed', (select count(*) from filed),
    'synced_at', (select max(synced_at) from l),
    'cost', jsonb_build_object('n', (select count(*) from filed),
      'mean', (select round(avg(cost_usd), 2) from filed), 'median', (select round(public.outcome_median(array_agg(cost_usd)), 2) from filed),
      'total', (select round(coalesce(sum(cost_usd), 0), 2) from filed),
      'team', (select round(avg(team_usd), 2) from filed), 'ai', (select round(avg(ai_usd), 4) from filed),
      'browser', (select round(avg(browser_usd), 4) from filed), 'telephony', (select round(avg(telephony_usd), 4) from filed),
      'stripe', (select round(avg(stripe_usd), 2) from filed)),
    'team_minutes', jsonb_build_object('n', (select count(*) from filed), 'mean', (select round(avg(team_minutes), 1) from filed),
      'median', (select public.outcome_median(array_agg(team_minutes::numeric)) from filed), 'total', (select coalesce(sum(team_minutes), 0) from filed),
      'measured_pct', (select round(100.0 * sum(team_seconds_measured) / 60 / nullif(sum(team_minutes), 0))::int from filed)),
    'odelia_minutes', jsonb_build_object('n', (select count(*) from filed where runs > 0), 'mean', (select round(avg(odelia_minutes), 1) from filed where runs > 0),
      'replayed_steps', (select coalesce(sum(replayed_steps), 0) from filed), 'ai_calls', (select coalesce(sum(ai_calls), 0) from filed)),
    'contribution', jsonb_build_object('n', (select count(*) from paid), 'revenue', (select round(coalesce(sum(price_usd), 0), 2) from paid),
      'cost', (select round(coalesce(sum(cost_usd), 0), 2) from paid),
      'pct', (select round(100.0 * (sum(price_usd) - sum(cost_usd)) / nullif(sum(price_usd), 0), 1) from paid)),
    'accuracy', jsonb_build_object('n', (select count(*) from done), 'first_try_pct', (select round(100.0 * count(*) filter (where first_try) / nullif(count(*), 0), 1) from done)),
    'speed', jsonb_build_object('n', (select count(*) from filed where days_to_submit is not null),
      'median_days_to_submit', (select public.outcome_median(array_agg(days_to_submit)) from filed where days_to_submit is not null)),
    'competence', jsonb_build_object('n', (select count(*) from filed),
      'human_free_pct', (select round(100.0 * count(*) filter (where human_free) / nullif(count(*), 0), 1) from filed),
      'forms_end_to_end', (select count(distinct form) from filed where human_free and status = 'accepted' and form is not null)),
    'by_month', coalesce((select jsonb_agg(x order by x.month) from (
        select month, count(*)::int as filed, count(*) filter (where status = 'accepted')::int as approved,
          round(avg(cost_usd), 2) as cost_mean, round(avg(team_usd), 2) as team, round(avg(ai_usd), 4) as ai, round(avg(browser_usd), 4) as browser,
          round(avg(telephony_usd), 4) as telephony, round(avg(stripe_usd), 2) as stripe, round(avg(team_minutes), 1) as team_minutes,
          round(coalesce(sum(price_usd), 0), 2) as revenue, round(sum(cost_usd), 2) as cost,
          round(100.0 * (sum(price_usd) - sum(cost_usd) filter (where price_usd is not null)) / nullif(sum(price_usd), 0), 1) as contribution_pct,
          round(100.0 * count(*) filter (where human_free) / count(*), 1) as human_free_pct,
          round(100.0 * count(*) filter (where first_try) / nullif(count(*) filter (where first_try is not null), 0), 1) as first_try_pct,
          public.outcome_median(array_agg(days_to_submit) filter (where days_to_submit is not null)) as median_days_to_submit
        from filed where month >= since group by month) x), '[]'::jsonb),
    'by_form', coalesce((select jsonb_agg(x order by x.filed desc, x.form) from (
        select form, max(agency_name) as agency, count(*)::int as filed, round(avg(cost_usd), 2) as cost_mean, round(avg(team_minutes), 1) as team_minutes,
          round(100.0 * count(*) filter (where human_free) / count(*), 1) as human_free_pct,
          round(100.0 * count(*) filter (where first_try) / nullif(count(*) filter (where first_try is not null), 0), 1) as first_try_pct,
          public.outcome_median(array_agg(days_to_approval) filter (where days_to_approval is not null)) as median_days_to_approval
        from filed where form is not null group by form order by count(*) desc, form limit 30) x), '[]'::jsonb),
    'dearest', coalesce((select jsonb_agg(x order by x.cost_usd desc) from (
        select id, form, agency_name as agency, status, month, round(cost_usd, 2) as cost_usd, team_minutes, round(ai_usd, 4) as ai_usd
        from filed order by cost_usd desc, id limit 10) x), '[]'::jsonb)
  ) into out;
  return out;
end $$;
revoke execute on function public.overhead_report_data(int) from public, anon, authenticated;
grant execute on function public.overhead_report_data(int) to service_role;

create or replace function public.overhead_report(p_months int default 12) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Placetta team only.'; end if;
  return public.overhead_report_data(p_months);
end $$;

-- Every real filing's row for a spreadsheet: no business name, no filing id.
create or replace function public.overhead_export() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Placetta team only.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
      'row', l.id, 'workspace', l.workspace_key, 'form', l.form, 'agency', l.agency_name, 'tier', l.tier, 'channel', l.channel, 'status', l.status,
      'month', l.month, 'created_at', l.created_at, 'submitted_at', l.submitted_at, 'decided_at', l.decided_at,
      'days_to_submit', l.days_to_submit, 'days_to_approval', l.days_to_approval, 'owner_touches', l.owner_touches,
      'team_minutes', l.team_minutes, 'team_minutes_measured', round(l.team_seconds_measured / 60.0, 1), 'odelia_minutes', l.odelia_minutes,
      'runs', l.runs, 'ai_calls', l.ai_calls, 'replayed_steps', l.replayed_steps, 'human_free', l.human_free, 'first_try', l.first_try,
      'rejections', l.rejections, 'resubmissions', l.resubmissions, 'price_usd', l.price_usd, 'agency_fee_usd', l.agency_fee_usd,
      'team_usd', l.team_usd, 'ai_usd', l.ai_usd, 'browser_usd', l.browser_usd, 'telephony_usd', l.telephony_usd, 'stripe_usd', l.stripe_usd,
      'cost_usd', round(l.cost_usd, 2), 'deleted', l.gone_at is not null) order by l.id)
    from public.filing_ledger l where not l.synthetic), '[]'::jsonb);
end $$;
revoke execute on function public.overhead_report(int), public.overhead_export() from public, anon;
grant execute on function public.overhead_report(int), public.overhead_export() to authenticated;

-- Every hour, the rows that could have moved without their filing changing (a run's cost, a call, a letter).
do $$
begin
  perform public.filing_ledger_sync();
  if not exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    raise notice 'pg_cron is not available; run select public.filing_ledger_sync() from the monitor instead.';
    return;
  end if;
  execute 'create extension if not exists pg_cron with schema pg_catalog';
  perform cron.unschedule(j.jobid) from cron.job j where j.jobname = 'placetta-ledger';
  perform cron.schedule('placetta-ledger', '7 * * * *', 'select public.filing_ledger_sync()');
end $$;
