-- The popular trips nobody has settled are read before anyone asks, and what a reading settles colors the globe for everyone on
-- that passport (docs/VISAS.md, "Read ahead"). Of 6,016 trips (the 64 passports that travel most, to the 96 places they go most)
-- 77 have no settled answer on 2026-12-25: the rule moved between the two readings of the record. A traveler could press
-- "Read it now" and wait a minute; now most find it read.
--   visa_ahead          those trips. Printed by `node scripts/visa-ahead.mjs`; a trip the record settles since costs nothing more
--                       than one reading every three weeks.
--   visa_ahead_next()   one of them, the one waiting longest: twelve a day at most (about $1.20), never while somebody's own
--                       reading runs, a trip that gave nothing again after a week. Called by visa_tick.
--   visa_ways(from)     for one passport, what its readings came to in a word (src/visas/checked.ts Way): the globe asks once.
-- Safe to run twice.

create table if not exists public.visa_ahead (
  from_code text not null check (from_code ~ '^[A-Z]{2,3}$'),
  to_code text not null check (to_code ~ '^[A-Z]{2,3}$'),
  primary key (from_code, to_code)
);
alter table public.visa_ahead enable row level security;
revoke all on public.visa_ahead from public, anon, authenticated;
insert into public.visa_ahead (from_code, to_code) select split_part(x, '>', 1), split_part(x, '>', 2) from unnest(string_to_array(
  'US>UZ IN>MY GB>SA JP>AZ KR>AZ MX>TH ID>AL TH>AL NG>KE RU>SA RU>JO RU>OM RU>ME TR>OM TR>ME TR>ZM ZA>KE ZA>GH EG>KE EG>GH SA>AM SA>AZ AE>UG SG>KE SG>AZ SG>GH MY>KE MY>AZ HK>AZ HK>LA HK>UG TW>PH UA>TN UA>ZM CH>ZM IL>ZM AR>ZM CO>TH CO>MN PE>ID KE>GH GH>KE GH>ZM MA>TH MA>KE MA>KZ MA>GH MA>ZM LK>TH KZ>ID KZ>MA UZ>TH UZ>CN RO>ZA QA>PE QA>IL QA>RS QA>ME QA>UY KW>RS KW>ME KW>AZ JO>AZ JO>UZ DZ>KE DZ>GH TN>KE TN>GH VE>RS EC>TH DO>TH DO>TN DO>KZ DO>MN DO>JM DO>PA DO>ZM', ' ')) x
  on conflict do nothing;

create or replace function public.visa_ahead_next() returns text
language plpgsql security definer set search_path = '' as $$
declare a record; s text;
begin
  -- somebody waiting comes first: nothing begins within two minutes of a reading of theirs
  if exists (select 1 from public.visa_reads r where r.state = 'reading' and r.started_at > now() - interval '2 minutes')
    or exists (select 1 from public.visa_orders o where o.check_at > now() - interval '2 minutes') then return null; end if;
  select v.to_code, v.from_code into a from public.visa_ahead v left join public.visa_reads r on r.to_code = v.to_code and r.from_code = v.from_code
    where r.to_code is null or coalesce(r.ended_at, r.started_at) < now() - case when r.state = 'read' then interval '21 days' else interval '7 days' end
    order by coalesce(r.ended_at, r.started_at) nulls first, v.from_code, v.to_code limit 1;
  if not found or not public.rate_hit('visa_ahead', 12, 86400) then return null; end if;
  s := public.visa_read_ask(a.to_code, a.from_code, 'ahead') ->> 'state';
  return a.from_code || '>' || a.to_code || ' ' || s;
end $$;

create or replace function public.visa_ways(p_from text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(r.to_code, r.checked -> 'way'), '{}'::jsonb) from public.visa_reads r
    where r.from_code = p_from and r.state = 'read' and r.ended_at > now() - interval '21 days' and jsonb_typeof(r.checked -> 'way') = 'object';
$$;

create or replace function public.visa_tick() returns void
language plpgsql security definer set search_path = '' as $$
declare hourly boolean := extract(minute from now())::int < 3; key text; s text;
begin
  -- one trip a tick, the oldest that can begin: the order's own page starts its own meanwhile
  for s in select o.stripe_session from public.visa_orders o where o.route_id = 'check' and o.checked_at is null and o.status in ('paid', 'preparing') and o.checks < 3
             and (o.check_at is null or o.check_at < now() - interval '150 seconds') order by o.checks, o.created_at limit 4 loop
    perform public.visa_check_start(s);
  end loop;
  -- then a popular trip nobody has settled, when nobody is waiting for theirs. A tick that fails here still sends the mail
  begin perform public.visa_ahead_next(); exception when others then raise warning 'visa_ahead: %', sqlerrm; end;
  if not hourly and not exists (select 1 from public.visa_orders o where o.mailed_at is null and o.status <> 'refunded' and public.visa_order_kind(o) is not null) then return; end if;
  key := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  if key is null then return; end if;
  perform net.http_post(url := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/visa', headers := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key),
    body := jsonb_build_object('action', 'sweep', 'reconcile', hourly), timeout_milliseconds := 60000);
end $$;

revoke all on function public.visa_ahead_next(), public.visa_tick() from public, anon, authenticated;
grant execute on function public.visa_ahead_next() to service_role;
revoke all on function public.visa_ways(text) from public;
grant execute on function public.visa_ways(text) to anon, authenticated, service_role;
