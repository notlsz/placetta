-- The store plan's way from a visit to a payment, day by day (docs/PRICING.md, "Paying before an account"): who saw their
-- plan on the website, opened the pay page, agreed to the renewal terms, pressed Pay, and paid; and beside it the same
-- for the app's own pay screen. People, not page views: one browser counts once a day in each column. Read with
--   select * from public.site_store_funnel_daily order by day desc;
-- The events are the pages' own (site/landing.js, site/start.js, src/cloud/Paywall.tsx), a purchase is the payment
-- webhook's. Read by the service role and the founder's own SQL only, as the views before it.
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
  coalesce(sum((data->>'usd')::numeric) filter (where name = 'purchase' and label in ('store_start', 'plan')), 0) as paid_usd
from public.site_events group by 1;
revoke all on public.site_store_funnel_daily from anon, authenticated;
