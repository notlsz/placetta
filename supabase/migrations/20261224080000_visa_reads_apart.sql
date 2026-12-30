-- One reading at a time in one place (docs/VISAS.md, "Read while you wait"). Supabase gives an instance of a function two
-- seconds of processor time, and requests that arrive together share one: of eight trips read at once as a test on 2026-12-24,
-- three were stopped halfway with nothing said, and a traveler would have waited three and a half minutes for "couldn't
-- confirm". The tick that starts paid trips started four at once. Now:
--   visa_reading_now()    whether a reading started in the last ten seconds, for a traveler or a paid order: by then it has an
--                         instance to itself.
--   visa_read_ask         waits its turn: the page asks again every six seconds and is told "reading" meanwhile. One that was
--                         stopped is started again after 110 seconds, not four minutes (a reading takes 45 to 75), so the
--                         second try still answers the same visitor.
--   visa_check_start      the same for a paid trip; an answer somebody had this month still comes at once. The next try comes
--                         after 150 seconds, not six minutes.
-- Service role only. Safe to run twice.

create or replace function public.visa_reading_now() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.visa_reads r where r.state = 'reading' and r.started_at > now() - interval '10 seconds')
      or exists (select 1 from public.visa_orders o where o.check_at > now() - interval '10 seconds');
$$;

create or replace function public.visa_read_ask(p_to text, p_from text, p_ip text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.visa_reads; key text;
begin
  if p_to !~ '^[A-Z]{2,3}$' or p_from !~ '^[A-Z]{2,3}$' then raise exception 'Name the trip.'; end if;
  perform pg_advisory_xact_lock(hashtextextended('visa_reading', 0));
  select * into r from public.visa_reads where to_code = p_to and from_code = p_from;
  if (r.state = 'read' and r.ended_at > now() - interval '21 days') or (r.state = 'part' and r.ended_at > now() - interval '2 days') then
    update public.visa_reads set asks = asks + 1 where to_code = p_to and from_code = p_from;
    return jsonb_build_object('state', 'read', 'checked', r.checked - 'usd' - 'note' - 'read');
  end if;
  if r.state = 'reading' and r.started_at > now() - interval '110 seconds' then return jsonb_build_object('state', 'reading'); end if;
  if r.state in ('none', 'reading') and r.tries >= 2 and r.started_at > now() - interval '20 hours' then return jsonb_build_object('state', 'none'); end if;
  key := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  if key is null then return jsonb_build_object('state', 'none'); end if;
  -- somebody's reading has just begun: this one begins when the page asks again
  if public.visa_reading_now() then return jsonb_build_object('state', 'reading'); end if;
  if not public.rate_hit('visa_read:' || coalesce(nullif(p_ip, ''), 'unknown'), 6, 3600) or not public.rate_hit('visa_read:all', 150, 86400) then return jsonb_build_object('state', 'busy'); end if;
  insert into public.visa_reads as v (to_code, from_code) values (p_to, p_from)
    on conflict (to_code, from_code) do update set state = 'reading', asks = v.asks + 1, started_at = now(),
      tries = case when v.started_at > now() - interval '20 hours' and v.state not in ('read', 'part') then v.tries + 1 else 1 end;
  perform net.http_post(url := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/research', headers := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key),
    body := jsonb_build_object('check', jsonb_build_object('to', p_to, 'from', p_from, 'keep', true)), timeout_milliseconds := 30000);
  return jsonb_build_object('state', 'reading');
end $$;

create or replace function public.visa_check_start(p_session text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare o record; key text; had jsonb;
begin
  key := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  if key is null then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended('visa_reading', 0));
  select v.id, v.to_code, v.from_code into o from public.visa_orders v
    where v.stripe_session = p_session and v.route_id = 'check' and v.checked_at is null and v.status in ('paid', 'preparing') and v.checks < 3
      and (v.check_at is null or v.check_at < now() - interval '150 seconds') for update;
  if not found then return false; end if;
  -- read this month already, for this passport: the traveler has it at once
  select r.checked into had from public.visa_reads r where r.to_code = o.to_code and r.from_code = o.from_code and r.state = 'read' and r.ended_at > now() - interval '21 days';
  if had is not null then return public.visa_order_checked(p_session, had); end if;
  if public.visa_reading_now() then return false; end if;
  update public.visa_orders v set checks = v.checks + 1, check_at = now() where v.id = o.id;
  perform net.http_post(url := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/research', headers := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key),
    body := jsonb_build_object('check', jsonb_build_object('session', p_session, 'to', o.to_code, 'from', o.from_code)), timeout_milliseconds := 30000);
  return true;
end $$;

create or replace function public.visa_order_by_session(p_session text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('ref', ref, 'route', route_id, 'to', to_code, 'from', from_code, 'tier', tier, 'cents', cents, 'due', due, 'status', status)
      || case when route_id <> 'check' then '{}'::jsonb else jsonb_build_object('checked', checked - 'usd' - 'note' - 'read',
           'checking', checked_at is null and status in ('paid', 'preparing') and (checks < 3 or check_at > now() - interval '150 seconds')) end
    from public.visa_orders where stripe_session = p_session;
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
  if not hourly and not exists (select 1 from public.visa_orders o where o.mailed_at is null and o.status <> 'refunded' and public.visa_order_kind(o) is not null) then return; end if;
  key := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  if key is null then return; end if;
  perform net.http_post(url := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/visa', headers := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key),
    body := jsonb_build_object('action', 'sweep', 'reconcile', hourly), timeout_milliseconds := 60000);
end $$;

revoke all on function public.visa_reading_now(), public.visa_read_ask(text, text, text), public.visa_check_start(text), public.visa_order_by_session(text), public.visa_tick() from public, anon, authenticated;
grant execute on function public.visa_reading_now(), public.visa_read_ask(text, text, text), public.visa_check_start(text), public.visa_order_by_session(text) to service_role;
