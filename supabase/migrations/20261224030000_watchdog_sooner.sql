-- A job whose server instance died is taken up again within a few minutes, not nine. Supabase stops an instance at 2
-- seconds of processor time, in the middle of whatever it is doing (production's logs, December 14, 16 and 23).
-- Since this change an instance passes its jobs on when it is warned (agent-run, "beforeunload"); this is for the one that
-- couldn't. Until now the look for quiet jobs came on every second run of the tick (every 6 minutes) and only for jobs
-- quiet for 3 minutes, so a customer watched "working" for up to nine (docs/LESSONS.md, 2026-12-24).

-- tick() as in 20261223150000_world_facts, with that look on every run of it (every 3 minutes, 20261109090000_one_tick) and
-- for jobs quiet for 90 seconds: anything more often than hourly goes in here, never as a pg_cron job of its own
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
end $$;
revoke execute on function public.tick() from public, anon, authenticated;
