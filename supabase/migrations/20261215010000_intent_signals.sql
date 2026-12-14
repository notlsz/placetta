-- Website intent (supabase/functions/_shared/intent.ts): one row per signal from placetta.com. No IP address is kept,
-- only the company a lookup names for it (never a home, mobile or cloud network), and an email only when the visitor
-- gave it (a plan request) or is signed in to the app on this site. Read by the service role only; kept 90 days.
create table if not exists public.intent_signals (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  session text not null,
  sig text not null,
  path text,
  ref text,
  company text,
  domain text,
  country text,
  email text
);
create index if not exists intent_signals_session_at on public.intent_signals (session, at desc);
create index if not exists intent_signals_domain_at on public.intent_signals (domain, at desc) where domain is not null;
alter table public.intent_signals enable row level security;
create table if not exists public.intent_alerts (
  key text primary key,          -- the company's domain, the email, or the session
  at timestamptz not null default now(),
  score int not null,
  draft jsonb
);
alter table public.intent_alerts enable row level security;
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('intent_signals_90d', '17 4 * * *', $c$delete from public.intent_signals where at < now() - interval '90 days'$c$);
  end if;
end $$;
