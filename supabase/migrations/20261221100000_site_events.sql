-- What visitors do on placetta.com (site/track.js, supabase/functions/events): one row per event. No IP address and no
-- form contents: a random id for the tab's session, the page, the event and a few plain fields. Read by the service role
-- only; kept 180 days.
create table if not exists public.site_events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  session text not null,
  path text not null,
  name text not null,
  label text,
  ms int,
  data jsonb,
  country text,
  device text
);
create index if not exists site_events_at on public.site_events (at desc);
create index if not exists site_events_session on public.site_events (session, at);
create index if not exists site_events_path_name on public.site_events (path, name, at desc);
alter table public.site_events enable row level security;

-- The funnel, day by day: sessions that viewed each page, clicked, read to the end, and where they left from.
create or replace view public.site_page_daily with (security_invoker = true) as
select date_trunc('day', at)::date as day, path,
  count(distinct session) filter (where name = 'view') as visits,
  count(distinct session) filter (where name in ('click', 'click_out')) as clicked,
  count(distinct session) filter (where name = 'scroll' and (data->>'pct')::int >= 75) as read_75,
  count(distinct session) filter (where name in ('leave', 'hidden')) as left_here,
  percentile_cont(0.5) within group (order by (data->>'secs')::int) filter (where name = 'leave') as median_secs
from public.site_events group by 1, 2;

-- The visa funnel: from choosing a trip to paying (the page's own events, site/visas.js).
create or replace view public.site_visa_funnel with (security_invoker = true) as
select date_trunc('day', at)::date as day,
  count(distinct session) filter (where path like '/visas%' and name = 'view') as visited,
  count(distinct session) filter (where name = 'visa_pick') as picked,
  count(distinct session) filter (where name = 'visa_checkout') as pressed_pay,
  count(distinct session) filter (where path like '/visas-thanks%' and name = 'view') as paid
from public.site_events group by 1;

-- What people did last before leaving each page.
create or replace view public.site_exits with (security_invoker = true) as
select path, label as last_action, count(*) as times
from public.site_events where name = 'leave' and at > now() - interval '30 days'
group by 1, 2 order by 3 desc;

revoke all on public.site_page_daily, public.site_visa_funnel, public.site_exits from anon, authenticated;

do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('site_events_180d', '23 4 * * *', $c$delete from public.site_events where at < now() - interval '180 days'$c$);
  end if;
end $$;
