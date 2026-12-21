-- A visa order Odelia prepared in full is ready the moment it is prepared (the founder, 2026-12-20: "make the flow
-- super automated and make it high accuracy, super fast"; docs/VISAS.md "Ready on its own").
--   visa_order_prepared(...)  by the Checkout session id, right after the trip details are in: when Odelia answered every
--                             line of the government's own online form and nothing needs fixing first, the order goes
--                             from preparing to ready and its team task becomes a spot check; otherwise it stays
--                             preparing and the task says what to finish. Never moves a refunded or already ready
--                             order. Service role only.
-- Safe to run twice.

alter table public.visa_orders add column if not exists prepared_at timestamptz;

create or replace function public.visa_order_prepared(p_session text, p_ready boolean, p_note text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r text; st text;
begin
  select ref, status into r, st from public.visa_orders where stripe_session = p_session;
  if r is null then return null; end if;
  if st <> 'preparing' then return jsonb_build_object('ref', r, 'status', st); end if;
  update public.visa_orders set prepared_at = now(), updated_at = now(), note = coalesce(left(p_note, 1000), note),
    status = case when p_ready then 'ready' else status end
    where stripe_session = p_session;
  update public.team_tasks set detail = detail || jsonb_build_object('prepared', true, 'check', case when p_ready then 'spot check' else 'finish' end)
    where kind = 'visa_order' and detail->>'ref' = r;
  return jsonb_build_object('ref', r, 'status', case when p_ready then 'ready' else st end);
end $$;
revoke all on function public.visa_order_prepared(text, boolean, text) from public, anon, authenticated;
