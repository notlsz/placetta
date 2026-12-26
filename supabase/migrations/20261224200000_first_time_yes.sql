-- The number /why says Placetta should be judged on, published the way /stats publishes the rest (2026-12-24).
--   first_time_pct   of the filings an agency has decided, how many it approved as they first went in: never returned,
--                    never asked for more, never sent twice. Each license is counted once, by its first filing, whoever
--                    was at fault: a number that leaves out our excuses is the only one worth printing.
--   fda_renewals     food facilities whose renewal the FDA has confirmed (service_orders the team marked done, once the
--                    FDA's confirmation is with the buyer). Its own line: a renewal is a simpler thing than a license, and
--                    is never added to the licenses.
-- Both keep public_outcomes()' rule: nothing under outcome_rules()' public_min_n (20), and always with how many.
-- The rest of the function is 20261105091400_outcomes.sql's, word for word. Safe to run twice.

create or replace function public.public_outcomes() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare m int := (public.outcome_rules() ->> 'public_min_n')::int; out jsonb;
begin
  with o as (select * from public.filing_outcomes where not synthetic),
  lic as (select * from o where status = 'accepted'),
  filed as (select * from o where submitted_at is not null and status <> 'canceled'),
  -- a license's first filing, once the agency has answered it; a later try of the same license means the first one failed
  decided as (select status = 'accepted' and rejections = 0 and returns = 0 and resubmissions = 0 as clean
              from o where attempt_no = 1 and submitted_at is not null and status in ('accepted', 'rejected')),
  fda as (select coalesce(sum(qty), 0)::int as n from public.service_orders where service = 'fda-food-renewal' and status = 'done'),
  per_form as (select form, count(*)::int as n, public.outcome_median(array_agg(days_to_approval)) as days,
                      public.outcome_median(array_agg(owner_hours)) as owner_hours,
                      count(price_usd)::int as price_n, public.outcome_median(array_agg(price_usd)) as price
               from lic where form is not null group by form having count(*) >= m),
  cmp as (
    select p.form, 'days' as metric, p.days as placetta, p.n, a.kind, a.provider, a.days as baseline, a.days_unit as unit, a.source_url, a.read_on
      from per_form p join public.alternative_costs a on a.form = p.form where a.days is not null and p.days is not null
    union all
    select p.form, 'owner_hours', p.owner_hours, p.n, a.kind, a.provider, a.hours, null, a.source_url, a.read_on
      from per_form p join public.alternative_costs a on a.form = p.form where a.hours is not null and p.owner_hours is not null
    union all
    select p.form, 'price', p.price, p.price_n, a.kind, a.provider, a.price_usd, null, a.source_url, a.read_on
      from per_form p join public.alternative_costs a on a.form = p.form where a.price_usd is not null and p.price is not null and p.price_n >= m)
  select jsonb_build_object(
    'min_n', m,
    'filings', (select count(*) from filed),
    'first_time_pct', (select case when count(*) >= m then jsonb_build_object('n', count(*), 'value', floor(100.0 * count(*) filter (where clean) / count(*))::int) end from decided),
    'licenses_approved', case when (select count(*) from lic) >= m then jsonb_build_object('n', (select count(*) from lic), 'value', (select count(*) from lic)) end,
    'median_days', (select case when count(*) >= m then jsonb_build_object('n', count(*), 'value', public.outcome_median(array_agg(days_to_approval))) end
                    from lic where days_to_approval is not null),
    'human_free_pct', (select case when count(*) >= m then jsonb_build_object('n', count(*), 'value', round(100.0 * count(*) filter (where human_free) / count(*))::int) end from filed),
    'owner_touches', (select case when count(*) >= m then jsonb_build_object('n', count(*), 'value', round(avg(owner_touches), 1)) end from lic),
    'owner_hours', (select case when count(*) >= m then jsonb_build_object('n', count(*), 'value', round(avg(owner_hours), 2)) end from lic),
    'fda_renewals', (select case when n >= m then jsonb_build_object('n', n, 'value', n) end from fda),
    'comparisons', coalesce((select jsonb_agg(jsonb_build_object('form', form, 'metric', metric, 'placetta', placetta, 'n', n, 'kind', kind, 'provider', provider,
        'baseline', baseline, 'unit', unit, 'source_url', source_url, 'read_on', read_on,
        'ratio', case when placetta > 0 then round(baseline / placetta, 1) end) order by form, metric) from cmp), '[]'::jsonb)
  ) into out;
  return out;
end $$;
revoke execute on function public.public_outcomes() from public;
grant execute on function public.public_outcomes() to anon, authenticated;
