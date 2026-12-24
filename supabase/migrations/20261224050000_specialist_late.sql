-- A filing Odelia can't send herself is filed by a Placetta specialist when the owner's card said Placetta files it
-- (supabase/functions/file/logic.ts weSaidWeFile), and nothing waits on a specialist without end (docs/LESSONS.md,
-- 2026-12-24). Safe to run twice.
--
-- 1. specialist_reviews.late_at: when Odelia told the owner that a question she had put to a specialist wasn't answered by
--    the time she gave, and went on without it (monitor/index.ts, monitor/initiative.ts specialistLate). Once each.
-- 2. one_business_day skips federal holidays: on Christmas Eve the owner was told a specialist answers on Christmas Day.
--    us_holiday is the database's copy of src/holidays.ts.
-- 3. team_waiting: the count beside Queue in the app, for a member of the team.
-- 4. filing_reroute_due: true while any filing waits for the file function's sweep. Two changes since 20261101090000: a
-- filing the Placetta team has (a specialist's white glove, a send as the business's agent) no longer counts, which had
-- called the function every few minutes for as long as one waited; and a specialist's filing nobody has started a day
-- after it was handed over does, so its owner hears so (the function itself counts business days and holidays: gloveLate).

alter table public.specialist_reviews add column if not exists late_at timestamptz;

-- The federal holidays most agencies close for: each on its own day, a Saturday's on the Friday before too and a Sunday's
-- on the Monday after (5 U.S.C. 6103).
create or replace function public.us_holiday(d date) returns boolean
language sql immutable set search_path = '' as $$
  select exists (select 1 from (values ('01-01'), ('06-19'), ('07-04'), ('11-11'), ('12-25')) h(day)
      where to_char(d, 'MM-DD') = h.day
         or (extract(isodow from d) = 5 and to_char(d + 1, 'MM-DD') = h.day)
         or (extract(isodow from d) = 1 and to_char(d - 1, 'MM-DD') = h.day))
    or (extract(isodow from d) = 1 and (
         (extract(month from d) in (1, 2) and extract(day from d) between 15 and 21)   -- Martin Luther King's and Washington's birthdays
      or (extract(month from d) = 5 and extract(day from d) >= 25)                     -- Memorial Day
      or (extract(month from d) = 9 and extract(day from d) <= 7)))                    -- Labor Day
    or (extract(isodow from d) = 4 and extract(month from d) = 11 and extract(day from d) between 22 and 28)   -- Thanksgiving
$$;
revoke execute on function public.us_holiday(date) from public, anon;
grant execute on function public.us_holiday(date) to authenticated, service_role;

-- One business day after a moment, in New York time: the same time on the next business day, or 6pm on it when asked on a
-- weekend or a holiday (src/escalate.ts oneBusinessDay).
create or replace function public.one_business_day(t timestamptz) returns timestamptz
language plpgsql stable set search_path = '' as $$
declare l timestamp := t at time zone 'America/New_York'; d date := l::date;
  away boolean := extract(isodow from l) in (6, 7) or public.us_holiday(l::date);
begin
  loop
    d := d + 1;
    exit when extract(isodow from d) not in (6, 7) and not public.us_holiday(d);
  end loop;
  return (d + case when away then time '18:00' else l::time end) at time zone 'America/New_York';
end $$;
revoke execute on function public.one_business_day(timestamptz) from public, anon;
grant execute on function public.one_business_day(timestamptz) to authenticated, service_role;

create or replace function public.filing_reroute_due()
returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.filings f
    where f.agent_state = 'handoff'
      and f.status not in ('canceled', 'submitted', 'accepted', 'rejected')
      and jsonb_typeof(f.agent_log) = 'array' and jsonb_array_length(f.agent_log) > 0
      and (
        (f.channel = 'team' and coalesce(f.agent_log->-1->>'kind', '') not in ('take_over', 'review_wait', 'review_page', 'white_glove', 'as_agent'))
        or (f.agent_log->-1->>'kind' in ('review_wait', 'review_page') and f.submit_clicked_at is null
            and (f.agent_log->-1->>'at') is not null and (f.agent_log->-1->>'at')::timestamptz <= now() - interval '24 hours')
        or (f.agent_log->-1->>'kind' = 'white_glove' and f.status = 'requested'
            and (f.agent_log->-1->>'at') is not null and (f.agent_log->-1->>'at')::timestamptz <= now() - interval '24 hours')
      )
  );
$$;
comment on function public.filing_reroute_due() is 'True when a filing waits on Placetta for something the file function''s sweep settles: another way after the agency''s site failed, a specialist or the business''s packet, a check of a form''s first filings that ran past a day, or a specialist nobody has heard from for a day.';
revoke execute on function public.filing_reroute_due() from public, anon, authenticated;
grant execute on function public.filing_reroute_due() to service_role;

-- How much waits on the Placetta team, for the count beside Queue in the app. Until the email provider is on, that count is
-- the only word a member of the team gets of a customer's filing. A number and nothing else, so it shows before two-step
-- sign-in, which the queue itself still needs (team_tasks_open).
create or replace function public.team_waiting() returns int
language sql stable security definer set search_path = '' as $$
  select case when public.is_staff_email() then (select count(*)::int from public.team_tasks where done_at is null) else 0 end;
$$;
revoke execute on function public.team_waiting() from public, anon;
grant execute on function public.team_waiting() to authenticated;
