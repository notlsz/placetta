-- "Book a call" on the site saves a day, a part of it and the visitor's own time zone (2026-12-30, site/call.js; a row of plan_requests with
-- source 'call'). Whoever is told that somebody is waiting (scripts/waiting.mjs) sees which of them is a call, and by which day it is due.
-- What a visitor's browser sent is shown only where it is one of the words the sheet offers, or a date. The rest of the function is as it was
-- (20261224070000_visa_reads.sql).
create or replace function public.people_waiting() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(x order by x ->> 'since'), '[]'::jsonb) from (
    select jsonb_build_object('id', 'v' || left(md5(o.id::text), 10), 'what', 'Paid visa order, ' || o.from_code || ' passport to ' || o.to_code, 'since', o.created_at, 'due', o.due, 'where', 'visa_orders',
        'do', case when o.route_id = 'check' and o.checked_at is null then 'Odelia couldn''t confirm the rule: read the government''s page and write to the traveler'
                   when o.details is null then 'No trip details after a day: write to the traveler' else 'Prepared with something open: finish it, then set its status to ready' end) as x
      from public.visa_orders o where o.status in ('paid', 'preparing')
        and ((o.route_id = 'check' and o.checked_at is null and o.checks >= 3 and o.check_at < now() - interval '6 minutes')
          or (o.details is null and o.created_at < now() - interval '24 hours')
          or (o.prepared_at is not null and o.prepared_at < now() - interval '10 minutes'))
    union all
    select jsonb_build_object('id', 's' || left(md5(s.id::text), 10), 'what', 'Paid service order, ' || s.service, 'since', s.created_at, 'due', s.due::date, 'where', 'service_orders', 'do', 'Do it, then set its status to done')
      from public.service_orders s where s.status in ('paid', 'preparing')
    union all
    select jsonb_build_object('id', 'p' || left(md5(s.id::text), 10), 'what', 'Store plan paid and never opened, ' || s.stores || case when s.stores = 1 then ' store' else ' stores' end, 'since', s.paid_at, 'due', null, 'where', 'store_starts', 'do', 'Write to the buyer with the way in')
      from public.store_starts s where s.paid_at < now() - interval '2 hours' and s.claimed_at is null and s.ended_at is null
    union all
    select jsonb_build_object('id', 'q' || left(md5(p.id::text), 10),
        'what', case p.source when 'visas' then 'A visa question from /visas' when 'call' then 'A call to confirm' || case when p.answers ->> 'part' in ('morning', 'afternoon', 'evening') then ', in the ' || (p.answers ->> 'part') || ' where they are' else '' end else 'Someone asked for a plan' end,
        'since', p.created_at, 'due', case when p.source = 'call' and p.answers ->> 'day' ~ '^20\d\d-[01]\d-[0-3]\d$' then p.answers ->> 'day' end, 'where', 'plan_requests',
        'do', case p.source when 'call' then 'Write to them with the hour, and ask for the number to call' else 'Write back' end)
      from public.plan_requests p where p.created_at > now() - interval '7 days' and coalesce(p.email, p.wechat, '') <> ''
  ) w;
$$;
revoke all on function public.people_waiting() from public, anon, authenticated;
grant execute on function public.people_waiting() to service_role;
