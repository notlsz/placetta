-- No paid visa order waits on luck (docs/VISAS.md, "The sweep"). Until now an order was prepared only while the
-- traveler's own request to the visa function was running: a failed email, or a function that stopped half way, left it
-- "preparing" with nobody told; a traveler who paid and closed the page was never asked for the trip again; and a webhook
-- that never came was a payment with no order.
--   visa_orders_due(n)     claims the orders with something to do, each for five minutes, so two sweeps never take one
--                          twice: 'prepare' (the trip is in, and the application isn't made or its email didn't go) and
--                          'nudge' (paid, no trip yet: once after an hour, once after a day).
--   visa_order_mailed(s)   the application reached the traveler's inbox (or there is no address to send it to).
--   visa_order_nudged(s)   a reminder went.
--   visa_tick()            from tick(), every three minutes: calls the visa function only when an order is due, and once an hour to
--                          compare Stripe's paid visa checkouts with ours. With nothing due it is one indexed read.
-- Service role only. Safe to run twice.

alter table public.visa_orders add column if not exists mailed_at timestamptz;
alter table public.visa_orders add column if not exists nudges smallint not null default 0;
alter table public.visa_orders add column if not exists swept_at timestamptz;
alter table public.visa_orders add column if not exists sweeps smallint not null default 0;
-- what was finished before this ran stays finished
update public.visa_orders set mailed_at = prepared_at where prepared_at is not null and mailed_at is null and swept_at is null;
create index if not exists visa_orders_sweep on public.visa_orders(created_at) where mailed_at is null and status <> 'refunded';

create or replace function public.visa_order_kind(o public.visa_orders) returns text
language sql stable set search_path = '' as $$
  select case
    when o.status = 'refunded' or o.mailed_at is not null or o.sweeps >= 12 or o.swept_at > now() - interval '5 minutes' then null
    -- a trip Odelia checks first is the team's (route 'check'): there is no application to make yet
    when o.details is not null and o.route_id <> 'check' and o.details_at < now() - interval '2 minutes' then 'prepare'
    when o.details is null and o.status = 'paid' and o.email is not null
      and ((o.nudges = 0 and o.created_at < now() - interval '1 hour') or (o.nudges = 1 and o.created_at < now() - interval '24 hours'))
      and o.created_at > now() - interval '14 days' then 'nudge'
  end;
$$;

create or replace function public.visa_orders_due(p_limit int default 25) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare out jsonb;
begin
  with due as (
    select o.id, public.visa_order_kind(o) as kind from public.visa_orders o
      where o.mailed_at is null and o.status <> 'refunded' and public.visa_order_kind(o) is not null
      order by o.due, o.created_at limit greatest(1, least(p_limit, 100)) for update skip locked
  ), took as (
    update public.visa_orders o set swept_at = now(), sweeps = o.sweeps + 1 from due where o.id = due.id
      returning o.*, due.kind
  )
  select coalesce(jsonb_agg(jsonb_build_object('kind', kind, 'session', stripe_session, 'ref', ref, 'route', route_id, 'to', to_code, 'from', from_code,
    'email', email, 'lang', lang, 'details', details, 'prepared', prepared_at is not null, 'due', due)), '[]'::jsonb) into out from took;
  return out;
end $$;

create or replace function public.visa_order_mailed(p_session text) returns void
language sql security definer set search_path = '' as $$
  update public.visa_orders set mailed_at = now(), updated_at = now() where stripe_session = p_session and mailed_at is null;
$$;

create or replace function public.visa_order_nudged(p_session text) returns void
language sql security definer set search_path = '' as $$
  -- a reminder is not a failed try: the order keeps its twelve for the application
  update public.visa_orders set nudges = nudges + 1, sweeps = 0, updated_at = now() where stripe_session = p_session;
$$;

create or replace function public.visa_tick() returns void
language plpgsql security definer set search_path = '' as $$
declare hourly boolean := extract(minute from now())::int < 3; key text;
begin
  if not hourly and not exists (select 1 from public.visa_orders o where o.mailed_at is null and o.status <> 'refunded' and public.visa_order_kind(o) is not null) then return; end if;
  key := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  if key is null then return; end if;
  perform net.http_post(url := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/visa', headers := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key),
    body := jsonb_build_object('action', 'sweep', 'reconcile', hourly), timeout_milliseconds := 60000);
end $$;

revoke all on function public.visa_order_kind(public.visa_orders), public.visa_orders_due(int), public.visa_order_mailed(text), public.visa_order_nudged(text), public.visa_tick() from public, anon, authenticated;
grant execute on function public.visa_orders_due(int), public.visa_order_mailed(text), public.visa_order_nudged(text) to service_role;

-- one job runs everything under an hour (20261109090000_one_tick.sql): the sweep is a line in it. The rest of tick() is
-- as 20261214070000_sentinel.sql left it.
create or replace function public.tick()
returns void
language plpgsql security definer set search_path = '' as $$
declare
  m int := extract(minute from now())::int;
  key text := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  base text := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/';
  h jsonb := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key);
  jwt text;
begin
  -- every run: what used to be the one-minute sweep
  perform public.minute_sweep();
  -- paid visa orders that still need something (visa_tick, 20261223120000): one indexed read when none does
  perform public.visa_tick();

  if m % 6 = 0 and (
       exists (select 1 from public.agent_runs where status = 'running' and heartbeat_at < now() - interval '3 minutes')
    or exists (select 1 from public.agent_runs where status = 'queued' and created_at < now() - interval '2 minutes')
    or exists (select 1 from public.agent_runs p where p.status = 'waiting' and p.updated_at < now() - interval '1 minute'
                 and not exists (select 1 from public.agent_runs c where c.parent_run = p.id and c.status in ('running', 'queued')))) then
    perform net.http_post(url := base || 'agent-run', headers := h, body := '{"action":"watchdog"}'::jsonb, timeout_milliseconds := 30000);
  end if;

  if m % 9 = 0 then
    perform public.requeue_stuck_filings();
    if exists (select 1 from public.odelia_outbox where sent_at is null and dropped_at is null)
       or exists (select 1 from public.text_starts where remind_at <= now() and reminded_at is null and claimed_at is null and expires_at > now()) then
      perform net.http_post(url := base || 'odelia-sms', headers := h, body := '{"action":"flush"}'::jsonb, timeout_milliseconds := 60000);
    end if;
    -- government documents in connected inboxes (integrations inbox_sweep): each sweep that is on and due
    if exists (select 1 from public.inbox_sweeps where off_at is null
                 and (last_run_at is null or backfill_done_at is null or last_run_at < now() - interval '30 minutes')) then
      jwt := (select decrypted_secret from vault.decrypted_secrets where name = 'gateway_anon_jwt' limit 1);
      perform net.http_post(url := base || 'integrations', headers := h || jsonb_build_object('Authorization', 'Bearer ' || coalesce(jwt, '')),
        body := '{"action":"inbox_sweep"}'::jsonb, timeout_milliseconds := 60000);
    end if;
    if exists (select 1 from public.mail_threads where closed_at is null) then
      jwt := (select decrypted_secret from vault.decrypted_secrets where name = 'gateway_anon_jwt' limit 1);
      perform net.http_post(url := base || 'integrations', headers := h || jsonb_build_object('Authorization', 'Bearer ' || coalesce(jwt, '')),
        body := '{"action":"mail_watch"}'::jsonb, timeout_milliseconds := 60000);
    end if;
  end if;

  if m % 15 = 0 then
    if exists (select 1 from public.learning_queue where done_at is null) then
      perform net.http_post(url := base || 'agent-run', headers := h, body := '{"action":"learn"}'::jsonb, timeout_milliseconds := 30000);
    end if;
    perform public.ai_throttle_sweep(null);
  end if;

  -- Sentinel (src/sentinel.ts, monitor action sentinel): every business's applications, filled forms, filings and
  -- permits checked again, on the hour and the half hour
  if m % 30 = 0 then
    perform net.http_post(url := base || 'monitor', headers := h, body := '{"action":"sentinel"}'::jsonb, timeout_milliseconds := 120000);
  end if;
end $$;
revoke execute on function public.tick() from public, anon, authenticated;
