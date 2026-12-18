-- The traveler's trip details, given on the thank-you page right after paying (site/visas-thanks.js; supabase/functions
-- visa "details"), so Odelia starts at once instead of the team writing to ask (docs/VISAS.md "Trip details"). Never a
-- passport number: the traveler types it on the government's own site.
--   visa_orders.details        name as on the passport, date of birth, arrival and departure, purpose, where they stay,
--                              a phone; staff read it, nobody else.
--   visa_order_details(...)    once per order, by the Checkout session id Stripe gave the buyer; puts the details on the
--                              order and its team task, and marks the order preparing. Service role only.
-- Safe to run twice.

alter table public.visa_orders add column if not exists details jsonb check (details is null or (jsonb_typeof(details) = 'object' and length(details::text) <= 4000));
alter table public.visa_orders add column if not exists details_at timestamptz;

create or replace function public.visa_order_details(p_session text, p_details jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r text; had timestamptz;
begin
  if jsonb_typeof(p_details) <> 'object' or length(p_details::text) > 4000 then raise exception 'Bad details.'; end if;
  select ref, details_at into r, had from public.visa_orders where stripe_session = p_session and status <> 'refunded';
  if r is null then return null; end if;
  -- given once: a second send (a refresh, a double tap) changes nothing and says so
  if had is not null then return jsonb_build_object('ref', r, 'saved', false); end if;
  update public.visa_orders set details = p_details, details_at = now(), status = case when status = 'paid' then 'preparing' else status end, updated_at = now()
    where stripe_session = p_session;
  update public.team_tasks set detail = detail || jsonb_build_object('details', p_details) where kind = 'visa_order' and detail->>'ref' = r;
  return jsonb_build_object('ref', r, 'saved', true);
end $$;
revoke all on function public.visa_order_details(text, jsonb) from public, anon, authenticated;
