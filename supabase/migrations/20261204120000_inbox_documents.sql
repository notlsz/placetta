-- Government documents from the customer's own inbox (2026-12-04, the founder: "after incorporation make it super
-- efficient and accurate odelia saves every document from the government direct from user's email/inbox directly to
-- placetta").
--
-- inbox_sweeps: one row per connected mailbox whose owner turned the sweep on (integrations inbox_docs). The sweep reads
-- that mailbox a window at a time from cursor_at, two years back at first, then every half hour; it saves only files
-- from a government's domain that the domain itself signed (DKIM), and never reads any other mail's text.
-- inbox_docs: each government message it looked at, once (unique per mailbox and message), with what came of it.
-- documents.sha256: the same file twice (the agency sent it again, or it came by Odelia's address too) is saved once.

create table if not exists public.inbox_sweeps (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  integration_id uuid not null unique references public.integrations(id) on delete cascade,
  enabled_by uuid references auth.users(id) on delete set null,
  enabled_at timestamptz not null default now(),
  off_at timestamptz,
  cursor_at timestamptz not null,
  backfill_done_at timestamptz,
  last_run_at timestamptz,
  last_error text check (last_error is null or length(last_error) <= 300),
  saved int not null default 0,
  unverified int not null default 0
);
create index if not exists inbox_sweeps_due on public.inbox_sweeps(last_run_at) where off_at is null;
alter table public.inbox_sweeps enable row level security;
drop policy if exists inbox_sweeps_read on public.inbox_sweeps;
create policy inbox_sweeps_read on public.inbox_sweeps for select using (public.is_member(workspace_id));
comment on table public.inbox_sweeps is 'Connected mailboxes swept for government documents (integrations inbox_sweep). Service role writes; members read.';

create table if not exists public.inbox_docs (
  id bigint generated always as identity primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  integration_id uuid not null references public.integrations(id) on delete cascade,
  message_key text not null check (length(message_key) between 1 and 400),
  from_addr text check (from_addr is null or length(from_addr) <= 320),
  subject text check (subject is null or length(subject) <= 300),
  received_at timestamptz,
  outcome text not null check (outcome in ('saved', 'nothing', 'unverified', 'held', 'duplicate', 'error')),
  files int not null default 0,
  kinds text[] not null default '{}',
  filing_id uuid references public.filings(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (integration_id, message_key)
);
create index if not exists inbox_docs_ws on public.inbox_docs(workspace_id, created_at desc);
alter table public.inbox_docs enable row level security;
drop policy if exists inbox_docs_read on public.inbox_docs;
create policy inbox_docs_read on public.inbox_docs for select using (public.is_member(workspace_id));

alter table public.documents add column if not exists sha256 text check (sha256 is null or sha256 ~ '^[0-9a-f]{64}$');
alter table public.documents add column if not exists kind text check (kind is null or kind in ('formation', 'ein', 'license', 'tax', 'report', 'notice', 'receipt', 'other'));
create unique index if not exists documents_ws_sha on public.documents(workspace_id, sha256) where sha256 is not null;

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
end $$;
revoke execute on function public.tick() from public, anon, authenticated;
