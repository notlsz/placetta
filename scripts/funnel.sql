-- The funnel, from the tables Placetta already keeps: no new tracker, no new table.
--
-- The founder's eight steps (2026-12-15): signed up, a location, documents, a packet, the owner's approval, submitted,
-- approved by the agency, opened. Each is already a fact in the database, so each is counted from it:
--
--   signed up            a workspace exists                              workspaces (synthetic load-test ones left out)
--   a location           it has a store, or a plan of applications       workspaces.state -> stores, apps
--   documents            someone uploaded a file                         documents.source = 'upload'
--   a packet             a filing was put up for the owner's approval    state -> approvals / closed (kind 'file'), or a filings row
--   owner approved       the owner approved a filing                     filings.approved_at
--   submitted            it reached the agency                           filings.submitted_at
--   agency approved      the agency said yes                             filings.status in ('approved', 'issued')
--   opened               a store is open                                 state -> stores (stage 'open')
--
-- Read-only. Counts only: no name, address or document leaves the database. Run it in the Supabase SQL editor once a
-- week, and act on three numbers: the biggest drop between two steps, the top reason an agency returned a filing (the
-- second query), and the days from a store's first packet to the agency's yes (the third).
-- What this cannot say: which screen people use, and for how long. Nothing records that today; see docs/BEACHHEAD.md,
-- "Tracking", for when it is worth adding.

-- 1. The funnel, every workspace and the last 28 days of sign-ups
with w as (
  select id, created_at,
    case when jsonb_typeof(state->'stores') = 'array' then jsonb_array_length(state->'stores') else 0 end as stores,
    case when jsonb_typeof(state->'apps') = 'array' then jsonb_array_length(state->'apps') else 0 end as apps,
    case when jsonb_typeof(state->'approvals') = 'array' then (select count(*) from jsonb_array_elements(state->'approvals') a where a->>'kind' = 'file') else 0 end
      + case when jsonb_typeof(state->'closed') = 'array' then (select count(*) from jsonb_array_elements(state->'closed') a where a->>'kind' = 'file') else 0 end as file_cards,
    case when jsonb_typeof(state->'stores') = 'array' then (select count(*) from jsonb_array_elements(state->'stores') s where s->>'stage' = 'open') else 0 end as open_stores
  from public.workspaces
  where not coalesce(synthetic, false)
), d as (
  select workspace_id, count(*) as n from public.documents where source = 'upload' group by 1
), f as (
  select workspace_id, count(*) as n, count(approved_at) as approved, count(submitted_at) as submitted,
    count(*) filter (where status in ('approved', 'issued')) as agency_yes
  from public.filings group by 1
), steps as (
  select w.id, w.created_at,
    true as signed_up,
    (w.stores > 0 or w.apps > 0) as has_location,
    coalesce(d.n, 0) > 0 as has_documents,
    (w.file_cards > 0 or coalesce(f.n, 0) > 0) as has_packet,
    coalesce(f.approved, 0) > 0 as owner_approved,
    coalesce(f.submitted, 0) > 0 as submitted,
    coalesce(f.agency_yes, 0) > 0 as agency_approved,
    w.open_stores > 0 as opened
  from w left join d on d.workspace_id = w.id left join f on f.workspace_id = w.id
)
select cohort,
  count(*) filter (where signed_up) as signed_up,
  count(*) filter (where has_location) as a_location,
  count(*) filter (where has_documents) as documents,
  count(*) filter (where has_packet) as a_packet,
  count(*) filter (where owner_approved) as owner_approved,
  count(*) filter (where submitted) as submitted,
  count(*) filter (where agency_approved) as agency_approved,
  count(*) filter (where opened) as opened
from (
  select 'all time' as cohort, s.* from steps s
  union all
  select 'signed up in the last 28 days', s.* from steps s where s.created_at > now() - interval '28 days'
) x
group by cohort
order by cohort;

-- 2. Why agencies returned filings, most common first (what to fix this week)
select coalesce(nullif(rejection_reason, ''), '(no reason recorded)') as reason, rejection_fault as whose, count(*) as filings
from public.filings f join public.workspaces w on w.id = f.workspace_id
where not coalesce(w.synthetic, false) and f.rejection_marked_at is not null
group by 1, 2
order by 3 desc
limit 10;

-- 3. The number the business is run on: days from a filing's approval by the owner to the agency's yes, and how many
--    needed more than one try. Per filing, never per person.
select count(*) as decided,
  round(avg(extract(epoch from (decided_at - approved_at)) / 86400)::numeric, 1) as avg_days_owner_yes_to_agency_yes,
  percentile_cont(0.5) within group (order by extract(epoch from (decided_at - approved_at)) / 86400) as median_days,
  count(*) filter (where coalesce(attempts, 1) <= 1) as passed_first_time
from public.filings f join public.workspaces w on w.id = f.workspace_id
where not coalesce(w.synthetic, false) and f.status in ('approved', 'issued') and f.decided_at is not null and f.approved_at is not null;
