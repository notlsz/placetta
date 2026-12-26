-- Three small things around paying for the store plan on /start (20261224010000_store_starts.sql, docs/PRICING.md "Paying
-- before an account"):
--   store_start_admit(s)       while early access is on (20261205030000), someone who paid is let in without a code: the
--                              checkout they came back with is the code. A waitlist after a payment is a refund.
--   site_kpi_daily             two more columns: "people", the sessions with a click, a scroll or a field in them, because
--                              about a thousand guide pages a day are read by crawlers that run the page's script; and
--                              "checkouts_left", the Stripe pages nobody paid before they ran out ("checkout_left",
--                              stripe-webhook), which is an event about a visitor and never a visit
--   site_store_funnel_daily    two more columns: who saw their plan in the app before an account, and who left Stripe unpaid
-- Safe to run twice.

create or replace function public.store_start_admit(p_session text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return false; end if;
  if not exists (select 1 from public.store_starts s where s.stripe_session = p_session and s.claimed_at is null and s.ended_at is null) then return false; end if;
  insert into public.access_grants(user_id) values (auth.uid()) on conflict (user_id) do nothing;
  return true;
end $$;
revoke all on function public.store_start_admit(text) from public, anon;
grant execute on function public.store_start_admit(text) to authenticated;

create or replace view public.site_kpi_daily with (security_invoker = true) as
with e as (select *, coalesce(visitor, session) as who from public.site_events),
firsts as (select who, min(at)::date as first_day from e group by who)
select d.day,
  count(distinct e.who) filter (where e.name not in ('purchase', 'checkout_left')) as visitors,
  count(distinct e.session) filter (where e.name not in ('purchase', 'checkout_left')) as sessions,
  count(distinct e.who) filter (where f.first_day = d.day and e.name not in ('purchase', 'checkout_left')) as new_visitors,
  count(*) filter (where e.name = 'view') as page_views,
  count(*) filter (where e.name = 'purchase') as purchases,
  coalesce(sum((e.data->>'usd')::numeric) filter (where e.name = 'purchase'), 0) as revenue_usd,
  round(100.0 * count(distinct e.who) filter (where e.name = 'purchase') / nullif(count(distinct e.who) filter (where e.name not in ('purchase', 'checkout_left')), 0), 2) as buyer_rate_pct,
  count(distinct e.session) filter (where e.name in ('click', 'click_out', 'scroll', 'field')) as people,
  count(*) filter (where e.name = 'checkout_left') as checkouts_left
from (select distinct at::date as day from public.site_events) d
join e on e.at::date = d.day
left join firsts f on f.who = e.who
group by d.day;

create or replace view public.site_store_funnel_daily with (security_invoker = true) as
select at::date as day,
  count(distinct coalesce(visitor, session)) filter (where name = 'page_plan_shown') as saw_their_plan,
  count(distinct coalesce(visitor, session)) filter (where name = 'start_view') as opened_pay_page,
  count(distinct coalesce(visitor, session)) filter (where name = 'start_unticked') as pressed_before_agreeing,
  count(distinct coalesce(visitor, session)) filter (where name = 'start_agreed') as agreed_to_terms,
  count(distinct coalesce(visitor, session)) filter (where name = 'start_pay') as pressed_pay,
  count(distinct coalesce(visitor, session)) filter (where name = 'start_error') as payment_did_not_open,
  count(distinct coalesce(visitor, session)) filter (where name = 'pay_view') as app_pay_screen,
  count(distinct coalesce(visitor, session)) filter (where name = 'pay_reached') as app_saw_the_button,
  count(distinct coalesce(visitor, session)) filter (where name = 'pay_start') as app_pressed_start,
  count(*) filter (where name = 'purchase' and label in ('store_start', 'plan')) as paid,
  coalesce(sum((data->>'usd')::numeric) filter (where name = 'purchase' and label in ('store_start', 'plan')), 0) as paid_usd,
  count(distinct coalesce(visitor, session)) filter (where name = 'plan_shown') as saw_plan_in_app,
  count(*) filter (where name = 'checkout_left' and label in ('store_start', 'plan')) as left_stripe_unpaid
from public.site_events group by 1;
revoke all on public.site_kpi_daily, public.site_store_funnel_daily from anon, authenticated;
