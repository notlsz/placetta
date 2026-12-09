-- Sentinel (docs/SENTINEL.md): a second check of every application, filled form, filing and store permit, for every
-- business, every 30 minutes. What it finds is kept here, one row per workspace and finding: seen again, its last_seen
-- moves; fixed, resolved_at is set; back again, it opens again. The business reads its own rows (each application shows
-- them, src/SentinelPanel.tsx), staff read all of them, and only the monitor (service role) writes. Nothing here files,
-- pays or sends anything. Safe to run twice.

create table if not exists public.sentinel_findings (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  finding_id text not null check (length(finding_id) between 1 and 300),
  item_kind text not null check (item_kind in ('app', 'store')),
  item_id text not null check (length(item_id) between 1 and 200),
  stage text not null check (stage in ('before', 'filled', 'pending', 'done', 'store')),
  severity text not null check (severity in ('error', 'warn')),
  kind text not null check (length(kind) between 1 and 80),
  title jsonb not null,
  note jsonb not null,
  fix jsonb,
  holds boolean not null default false,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  resolved_at timestamptz,
  primary key (workspace_id, finding_id)
);
comment on table public.sentinel_findings is 'Sentinel findings per workspace (src/sentinel.ts), written by the monitor every 30 minutes.';
create index if not exists sentinel_findings_open on public.sentinel_findings (severity, kind) where resolved_at is null;
alter table public.sentinel_findings enable row level security;
revoke all on public.sentinel_findings from public, anon, authenticated;
grant select on public.sentinel_findings to authenticated;
drop policy if exists sentinel_findings_read on public.sentinel_findings;
create policy sentinel_findings_read on public.sentinel_findings for select to authenticated using (public.is_member(workspace_id) or public.is_staff());

-- An upsert of a finding that had cleared opens it again from the time it came back.
create or replace function public.sentinel_reopen() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.resolved_at is not null and new.resolved_at is null then new.first_seen := now(); end if;
  return new;
end $$;
revoke execute on function public.sentinel_reopen() from public, anon, authenticated;
drop trigger if exists sentinel_reopen on public.sentinel_findings;
create trigger sentinel_reopen before update on public.sentinel_findings for each row execute function public.sentinel_reopen();

-- Staff's view across every business: what Sentinel finds most, open now.
create or replace function public.sentinel_summary() returns table (kind text, severity text, open bigint, workspaces bigint)
language sql stable security definer set search_path = '' as $$
  select f.kind, f.severity, count(*), count(distinct f.workspace_id) from public.sentinel_findings f
  where f.resolved_at is null and public.is_staff() group by 1, 2 order by 3 desc;
$$;
revoke execute on function public.sentinel_summary() from public, anon;
grant execute on function public.sentinel_summary() to authenticated;

-- tick() as in 20261204120000_inbox_documents, with Sentinel every 30 minutes.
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
