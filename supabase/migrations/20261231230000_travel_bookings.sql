-- Hotels and flights booked from placetta.com/trip/ and from a store's page (supabase/functions/travel).
--   travel_bookings   one row a booking, written before anyone can pay for it. code: what its guest keeps. token_hash: the
--                     browser that made it holds the token. hotel: the hotel, or the flight with its times. people: names,
--                     as the hotel or the airline needs them; a flight's birthdays and phone number are wiped the moment it
--                     is ticketed or refused. Nothing of a card is ever here: a hotel's supplier charges it in its own form,
--                     a flight's is held and charged on Stripe's page (tx is that page's id).
-- Only the server reads or writes it. A hold nobody paid for is gone after a week, a flight's after a day.
create table if not exists public.travel_bookings (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'hotel' check (kind in ('hotel', 'flight')),
  code text not null unique check (code ~ '^[A-Z2-9]{8}$'),
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  state text not null default 'held' check (state in ('held', 'booking', 'booked', 'failed', 'cancelled')),
  live boolean not null default false,
  hotel jsonb not null check (jsonb_typeof(hotel) = 'object'),
  stay jsonb not null check (jsonb_typeof(stay) = 'object'),
  people jsonb not null check (jsonb_typeof(people) = 'object'),
  price jsonb not null check (jsonb_typeof(price) = 'object'),
  email text not null check (length(email) between 5 and 120),
  prebook text not null,
  tx text not null,
  booking_id text,
  hotel_code text,
  note text,
  lang text not null default 'en',
  user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (state not in ('booked', 'cancelled') or booking_id is not null)
);
create index if not exists travel_bookings_user on public.travel_bookings (user_id, created_at desc) where user_id is not null;
create index if not exists travel_bookings_open on public.travel_bookings (updated_at) where state in ('held', 'booking');
create index if not exists travel_bookings_owed on public.travel_bookings (updated_at) where note = 'uncharged' or note like 'refund due%';
alter table public.travel_bookings enable row level security;
revoke all on public.travel_bookings from public, anon, authenticated;
grant select, insert, update, delete on public.travel_bookings to service_role;

-- Whoever paid and closed the page is booked too, and a charge or a refund the card company didn't answer is asked for again:
-- the function is called only while there is one.
create or replace function public.travel_tick() returns void
language plpgsql security definer set search_path = '' as $$
declare key text;
begin
  if not exists (select 1 from public.travel_bookings where state in ('held', 'booking') and updated_at < now() - interval '15 minutes' and created_at > now() - interval '1 day'
    and (note is null or (note = 'unpaid' and created_at > now() - interval '2 hours')))
    and not exists (select 1 from public.travel_bookings where (note = 'uncharged' or note like 'refund due%') and updated_at < now() - interval '5 minutes') then return; end if;
  key := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  if key is null then return; end if;
  perform net.http_post(url := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/travel', headers := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key),
    body := jsonb_build_object('do', 'sweep'), timeout_milliseconds := 60000);
end $$;
revoke all on function public.travel_tick() from public, anon, authenticated;
grant execute on function public.travel_tick() to service_role;

-- tick() as in 20261224030000_watchdog_sooner, with that look in it: anything more often than hourly goes in here, never as a pg_cron job of its own
-- (docs/LESSONS.md, 2026-10-31)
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

  -- every run: a job whose instance went quiet (90 seconds without a word, STALE_MS in agent-run), one waiting its turn,
  -- one whose stores' bots are done. Three looks at small partial indexes, and no call when there is nothing.
  if   exists (select 1 from public.agent_runs where status = 'running' and heartbeat_at < now() - interval '90 seconds')
    or exists (select 1 from public.agent_runs where status = 'queued' and created_at < now() - interval '2 minutes')
    or exists (select 1 from public.agent_runs p where p.status = 'waiting' and p.updated_at < now() - interval '1 minute'
                 and not exists (select 1 from public.agent_runs c where c.parent_run = p.id and c.status in ('running', 'queued'))) then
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

  -- the world's rules (research): one country and one topic at a time, six times an hour, at minutes nothing above uses
  if m in (3, 12, 21, 33, 42, 51) and public.world_due() then
    perform net.http_post(url := base || 'research', headers := h, body := '{}'::jsonb, timeout_milliseconds := 20000);
  end if;

  -- rooms paid for by somebody who closed the page before they were booked (travel): one indexed read when there is none
  if m % 9 = 3 then perform public.travel_tick(); end if;
end $$;
revoke execute on function public.tick() from public, anon, authenticated;

do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('travel_holds_7d', '37 4 * * *', $c$delete from public.travel_bookings where state in ('held', 'failed') and created_at < now() - case when kind = 'flight' and state = 'held' then interval '1 day' else interval '7 days' end$c$);
  end if;
end $$;
