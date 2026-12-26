-- The website's event log, made for decisions (the founder, 2026-12-21: "data and trackers for everything, like the best
-- tracked platforms"). Each event carries the visitor (an anonymous id for the browser) and the source that first brought
-- them, and paid checkouts arrive from the payment webhook as "purchase" events with their revenue, so every number below
-- can be read by channel. Read by the service role and the founder's own SQL only.
alter table public.site_events add column if not exists visitor text, add column if not exists first_source text;
create index if not exists site_events_visitor on public.site_events (visitor, at);
create index if not exists site_events_name_at on public.site_events (name, at desc);

-- Each day: visitors, sessions, new visitors, page views, buyers, revenue and the share of visitors who bought.
create or replace view public.site_kpi_daily with (security_invoker = true) as
with e as (select *, coalesce(visitor, session) as who from public.site_events),
firsts as (select who, min(at)::date as first_day from e group by who)
select d.day,
  count(distinct e.who) filter (where e.name <> 'purchase') as visitors,
  count(distinct e.session) filter (where e.name <> 'purchase') as sessions,
  count(distinct e.who) filter (where f.first_day = d.day and e.name <> 'purchase') as new_visitors,
  count(*) filter (where e.name = 'view') as page_views,
  count(*) filter (where e.name = 'purchase') as purchases,
  coalesce(sum((e.data->>'usd')::numeric) filter (where e.name = 'purchase'), 0) as revenue_usd,
  round(100.0 * count(distinct e.who) filter (where e.name = 'purchase') / nullif(count(distinct e.who) filter (where e.name <> 'purchase'), 0), 2) as buyer_rate_pct
from (select distinct at::date as day from public.site_events) d
join e on e.at::date = d.day
left join firsts f on f.who = e.who
group by d.day;

-- Each source, last 30 days: who came, how far they got, and what they paid.
create or replace view public.site_sources_30d with (security_invoker = true) as
select coalesce(first_source, 'unknown') as source,
  count(distinct coalesce(visitor, session)) filter (where name = 'view') as visitors,
  count(distinct session) filter (where name = 'view') as sessions,
  count(distinct coalesce(visitor, session)) filter (where name in ('visa_pick', 'form_open', 'price_plan_click')) as started,
  count(distinct coalesce(visitor, session)) filter (where name in ('visa_checkout', 'plan_request_submitted', 'starter_submit')) as asked_or_paying,
  count(*) filter (where name = 'purchase') as purchases,
  coalesce(sum((data->>'usd')::numeric) filter (where name = 'purchase'), 0) as revenue_usd
from public.site_events where at > now() - interval '30 days'
group by 1;

-- Each page, last 30 days: visitors, how many read most of it, clicked, left from it, and the median time on it.
create or replace view public.site_pages_30d with (security_invoker = true) as
select path,
  count(distinct session) filter (where name = 'view') as visits,
  count(distinct session) filter (where name = 'scroll' and (data->>'pct')::int >= 75) as read_most,
  count(distinct session) filter (where name in ('click', 'click_out')) as clicked,
  count(distinct session) filter (where name = 'leave') as left_here,
  percentile_cont(0.5) within group (order by (data->>'secs')::int) filter (where name = 'leave') as median_secs
from public.site_events where at > now() - interval '30 days' and path not like '/paid/%'
group by 1;

-- What gets clicked, last 30 days, by page.
create or replace view public.site_clicks_30d with (security_invoker = true) as
select path, label, count(*) as clicks, count(distinct session) as sessions
from public.site_events where name in ('click', 'click_out') and at > now() - interval '30 days'
group by 1, 2;

-- What is broken or frustrating, last 7 days: page errors and rage clicks.
create or replace view public.site_problems_7d with (security_invoker = true) as
select name as kind, path, label as what, count(*) as times, count(distinct session) as sessions, max(at) as last_seen
from public.site_events where name in ('js_error', 'rage_click') and at > now() - interval '7 days'
group by 1, 2, 3;

-- How fast each page feels, last 30 days (the 75th percentile, as Google judges Core Web Vitals).
create or replace view public.site_speed_30d with (security_invoker = true) as
select path, count(*) as samples,
  percentile_cont(0.75) within group (order by (data->>'lcp')::int) as lcp_ms_p75,
  percentile_cont(0.75) within group (order by (data->>'inp')::int) as inp_ms_p75,
  percentile_cont(0.75) within group (order by (data->>'cls')::int) / 1000.0 as cls_p75
from public.site_events where name = 'vitals' and at > now() - interval '30 days'
group by 1;

revoke all on public.site_kpi_daily, public.site_sources_30d, public.site_pages_30d, public.site_clicks_30d,
  public.site_problems_7d, public.site_speed_30d from anon, authenticated;

-- The two funnels, day by day. Visas: visited /visas, picked a trip, pressed pay, paid. Plans: opened the plan form,
-- finished a step, sent the request.
create or replace view public.site_funnels_daily with (security_invoker = true) as
select at::date as day,
  count(distinct coalesce(visitor, session)) filter (where name = 'view' and path like '/visas%') as visa_visited,
  count(distinct coalesce(visitor, session)) filter (where name = 'visa_pick') as visa_picked,
  count(distinct coalesce(visitor, session)) filter (where name = 'visa_checkout') as visa_pressed_pay,
  count(*) filter (where name = 'purchase' and label = 'visa') as visa_paid,
  count(distinct coalesce(visitor, session)) filter (where name = 'view' and path in ('/', '/zh', '/zh-hant', '/index.html')) as plan_home,
  count(distinct coalesce(visitor, session)) filter (where name = 'form_open') as plan_form_opened,
  count(distinct coalesce(visitor, session)) filter (where name = 'form_step_complete') as plan_step_done,
  count(distinct coalesce(visitor, session)) filter (where name in ('plan_request_submitted', 'starter_submit')) as plan_sent
from public.site_events group by 1;
revoke all on public.site_funnels_daily from anon, authenticated;
