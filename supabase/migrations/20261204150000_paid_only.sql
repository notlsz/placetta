-- Paid customers only (the founder, 2026-12-04: "we only offer our service to paid customers").
--
-- On the simple model, a workspace without the store plan had $5 of Odelia a month (simple_month) and could file one
-- license at a time, paying when the agency approved it. From now on Odelia, filings and the team's work need a paid
-- plan: the store plan (a subscription that is active or trialing) or a comp. The plan preview stays free, as the site
-- and the terms say: it is built from Placetta's registry with no model call (src/plan/start.ts), at sign-up or by text,
-- and the paywall shows it in full (src/cloud/Paywall.tsx).
--
-- Notice, not a cut-off: a workspace that already existed when this ran keeps the old allowance and the old way of
-- filing until 2026-12-19, and the app says so. Legacy workspaces (from before the simple model) keep their own plans.
-- Safe to run twice: the cut-off is the moment it first ran, kept in paywall_since.

create table if not exists public.paywall_since (only_row boolean primary key default true check (only_row), at timestamptz not null default now());
insert into public.paywall_since (only_row) values (true) on conflict do nothing;
alter table public.paywall_since enable row level security;
revoke all on public.paywall_since from public, anon, authenticated;

/* A workspace from before the paywall, still inside its notice (until 2026-12-19, 00:00 New York). */
create or replace function public.paywall_grace(ws uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select now() < timestamptz '2026-12-19 05:00:00+00'
     and exists (select 1 from public.workspaces w, public.paywall_since p where w.id = ws and w.created_at < p.at);
$$;
revoke execute on function public.paywall_grace(uuid) from public, anon;
grant execute on function public.paywall_grace(uuid) to authenticated, service_role;

/* Placetta's own team works from a workspace of its own (src/cloud/Root.tsx makes "Placetta team" for a staff address
   with none): one owned by someone on the staff list, with a proven email, is never behind the paywall. */
create or replace function public.staff_workspace(ws uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.workspace_members m join auth.users u on u.id = m.user_id join public.staff_emails s on s.email = lower(u.email)
                 where m.workspace_id = ws and m.role = 'owner' and public.email_proven(u.id));
$$;
revoke execute on function public.staff_workspace(uuid) from public, anon, authenticated;
grant execute on function public.staff_workspace(uuid) to service_role;

/* Whether the workspace may use Placetta beyond its plan preview: payments off (everything open), a legacy workspace
   (its own plans decide, as before), a comp, the store plan active or trialing, the notice above, or the team's own. The app reads it
   to show the paywall; the gates below enforce it. */
create or replace function public.plan_paid(ws uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select not public.payments_on()
      or coalesce((select b.price_model from public.billing b where b.workspace_id = ws), 'legacy') <> 'simple'
      or exists (select 1 from public.billing b where b.workspace_id = ws and (b.comped or b.subscription_status in ('active', 'trialing')))
      or public.paywall_grace(ws) or public.staff_workspace(ws);
$$;
revoke execute on function public.plan_paid(uuid) from public, anon;
grant execute on function public.plan_paid(uuid) to authenticated, service_role;

/* What the app needs for the paywall, for a member of the workspace: paid or not, and the notice's end when one runs. */
create or replace function public.paywall_status(ws uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  -- anyone on the workspace, viewers included (two-step, SSO and the age check satisfied: public.can_view)
  if not public.can_view(ws) then raise exception 'not a member' using errcode = '42501'; end if;
  return jsonb_build_object('paid', public.plan_paid(ws),
    'grace_until', case when public.paywall_grace(ws) and not exists (select 1 from public.billing b where b.workspace_id = ws and (b.comped or b.subscription_status in ('active', 'trialing')))
                        then '2026-12-19' end);
end $$;
revoke execute on function public.paywall_status(uuid) from public, anon;
grant execute on function public.paywall_status(uuid) to authenticated;

/* The allowance, as 20261025090000_margin_guard.sql defines it, with one change: on the simple model without the store
   plan there is no allowance (plan 'none', so ai_gate answers plan_required), except inside the notice. */
create or replace function public.ai_budget(ws uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  r jsonb := public.ai_rules();
  b public.billing;
  plan text; budget numeric := 0; soft numeric; p_start timestamptz; p_end timestamptz;
  used numeric := 0; credited numeric := 0; credit numeric := 0; opening int := 0; paid int := 0; stores int;
begin
  select * into b from public.billing where workspace_id = ws;
  credit := coalesce(b.ai_credit_usd, 0);
  p_start := date_trunc('month', now()); p_end := p_start + interval '1 month';
  if coalesce(b.comped, false) then
    plan := 'comped'; budget := (r->>'comped_month')::numeric;
  elsif b.subscription_status in ('active', 'trialing') then
    plan := 'monthly';
    select count(*) into opening
      from public.workspaces w, jsonb_array_elements(case when jsonb_typeof(w.state->'stores') = 'array' then w.state->'stores' else '[]'::jsonb end) s
      where w.id = ws and s->>'stage' = 'opening' and s->>'id' = any (coalesce(b.charged_store_ids, '{}'));
    stores := greatest(1, coalesce(b.paid_locations, 0));
    if b.price_model = 'simple' then
      budget := (r->>'store_plan_month')::numeric * stores;
      soft := (r->>'store_plan_soft')::numeric * stores;
    else
      budget := (r->>(case when b.subscription_plan = 'pro' then 'per_location_month_pro' else 'per_location_month' end))::numeric * stores
        + (r->>'opening_store_month')::numeric * opening;
    end if;
  elsif b.price_model = 'simple' and (public.paywall_grace(ws) or public.staff_workspace(ws)) then
    -- a workspace from before the paywall, inside its notice, or the team's own: the allowance it had
    plan := 'simple';
    select count(*) into paid from public.license_charges c
      where c.workspace_id = ws and c.status in ('paid', 'used') and c.cents > 0 and c.paid_at >= now() - interval '30 days';
    budget := (r->>'simple_month')::numeric + (r->>'simple_per_license')::numeric * paid;
  elsif b.price_model = 'simple' then
    -- paid customers only: no allowance and no packs without the store plan
    plan := 'none'; budget := 0; credit := 0;
  elsif coalesce(b.entry_markets, 0) > 0 and b.entry_paid_at is not null then
    p_start := b.entry_paid_at; p_end := b.entry_paid_at + make_interval(days => (r->>'entry_days')::int);
    if now() < p_end then plan := 'entry'; budget := (r->>'entry_per_market')::numeric * b.entry_markets;
    else plan := 'entry_ended'; budget := 0; end if;
  else
    -- no paid plan: no allowance, and packs don't apply either
    plan := 'none'; budget := 0; credit := 0;
  end if;
  select coalesce(sum(cost_usd), 0), coalesce(sum(from_credit), 0) into used, credited
    from public.ai_events where workspace_id = ws and at >= p_start and at < p_end and refunded_at is null;
  return jsonb_build_object(
    'plan', plan, 'budget_usd', budget, 'credit_usd', credit,
    'limit_usd', case when plan = 'none' then 0 else budget + credit + credited end, 'used_usd', round(used, 4),
    -- saver mode from here: the store plan's own line (a pack's credit moves it up as much), else 60% of the limit
    'soft_usd', case when plan = 'none' then 0 when soft is not null then soft + credit + credited
                     else (r->>'reduced_at')::numeric * (budget + credit + credited) end,
    'period_start', p_start, 'period_end', p_end,
    -- which plans the workspace is on, so the refusal names the right one (supabase/functions/_shared/ai_gate.ts)
    'price_model', coalesce(b.price_model, 'legacy'));
end $$;
revoke execute on function public.ai_budget(uuid) from public, anon, authenticated;
grant execute on function public.ai_budget(uuid) to service_role;

/* A filing, as 20261105091200_outcome_pricing.sql defines it, with one change: on the simple model it also needs a paid
   plan (plan_paid: the store plan, a comp, or the notice). Each new license still needs its own charge, paid or with
   the card saved for the agency's decision; the chain plan (10 or more stores) includes them. */
create or replace function public.can_file_app(ws uuid, p_app text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when not public.payments_on() or coalesce((select b.price_model from public.billing b where b.workspace_id = ws), 'legacy') <> 'simple' then public.can_file(ws)
    else exists (select 1 from public.workspaces w where w.id = ws and w.authorized_at is not null) and public.plan_paid(ws) and (
      exists (select 1 from public.billing b where b.workspace_id = ws and (b.comped
        or (b.subscription_status in ('active', 'trialing') and coalesce(b.paid_locations, 0) >= 10)))
      or exists (select 1 from public.license_charges c where c.workspace_id = ws and c.ref = p_app and c.status = 'paid')
      or exists (select 1 from public.license_charges c where c.workspace_id = ws and c.ref = p_app and c.collect = 'on_approval'
                   and c.status = 'authorized' and c.filing_id is null))
  end;
$$;
revoke execute on function public.can_file_app(uuid, text) from public, anon;
grant execute on function public.can_file_app(uuid, text) to authenticated, service_role;
