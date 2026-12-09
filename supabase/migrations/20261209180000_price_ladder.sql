-- The price ladder (the founder, 2026-12-09: "we cant just say all complex licenses are 999. some licenses cost
-- thousands, some even more"). Licenses are priced by how hard they are (src/pricing.ts LADDER_TIERS):
--   license   $149    most licenses, charged on the agency's decision (outcome pricing, unchanged)
--   complex   $999    an import permit, a health plan check, a federal registration, charged the same way (unchanged)
--   major     $2,500  alcohol, a building permit, a licensed trade: paid when the owner approves the filing ('upfront'),
--                     refunded in full if it's rejected through Placetta's fault (license_outcome_filing already turns
--                     a paid, used charge into refund_due then)
--   care      $5,000  a health or care license (a pharmacy, child care, a care home or clinic, DEA): the same as major
--   regulated         quoted by the team, from $10,000 a state: never charged online, so it has no tier here
--
-- With 10 or more stores on the plan, the $149 and $999 licenses and every renewal are included; a major or care
-- license is still charged. So the chain no longer files without a charge: the billing function records an included
-- ($0) charge for what the chain includes, as it does for a renewal Odelia files on her own, and can_file_app loses
-- its chain bypass. A comped workspace still files everything.
--
-- Safe to run twice.

/* ------------------------------ 1. the tiers and the amounts ------------------------------ */

alter table public.license_charges drop constraint if exists license_charges_tier_check;
alter table public.license_charges add constraint license_charges_tier_check
  check (tier in ('license', 'complex', 'major', 'care', 'renewal', 'free', 'included'));
-- up to $20,000: the $5,000 tier with room for a price the founder raises later; anything above is quoted by the team
alter table public.license_charges drop constraint if exists license_charges_cents_check;
alter table public.license_charges add constraint license_charges_cents_check check (cents between 0 and 2000000);

/* ------------------------------ 2. opening a charge ------------------------------ */

-- As 20261023120000_simple_pricing.sql defines it, with the two upfront tiers and the higher ceiling. On the outcome
-- tiers ($149 and $999) the billing function uses license_outcome_open instead, which stays as it is.
create or replace function public.license_charge_open(p_ws uuid, p_ref text, p_tier text, p_cents int, p_user uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare had public.license_charges; nid uuid;
begin
  if p_tier not in ('license', 'complex', 'major', 'care', 'renewal', 'free', 'included') then return jsonb_build_object('ok', false, 'code', 'bad_tier'); end if;
  if p_cents is null or p_cents < 0 or p_cents > 2000000 or (p_tier in ('free', 'included')) <> (p_cents = 0) then return jsonb_build_object('ok', false, 'code', 'bad_price'); end if;
  perform 1 from public.billing where workspace_id = p_ws for update;
  select * into had from public.license_charges where workspace_id = p_ws and ref = p_ref and status = 'paid';
  if had.id is not null then return jsonb_build_object('ok', true, 'id', had.id, 'paid', true, 'again', true); end if;
  update public.license_charges set status = 'void' where workspace_id = p_ws and ref = p_ref and status = 'pending';
  insert into public.license_charges (workspace_id, ref, tier, cents, status, approved_by, paid_at)
    values (p_ws, p_ref, p_tier, p_cents, case when p_cents = 0 then 'paid' else 'pending' end, p_user, case when p_cents = 0 then now() end)
    returning id into nid;
  return jsonb_build_object('ok', true, 'id', nid, 'paid', p_cents = 0, 'again', false);
end $$;
revoke execute on function public.license_charge_open(uuid, text, text, int, uuid) from public, anon, authenticated;
grant execute on function public.license_charge_open(uuid, text, text, int, uuid) to service_role;

/* ------------------------------ 3. who may file ------------------------------ */

-- As 20261204150000_paid_only.sql defines it, without the chain bypass: every filing on the simple model needs its own
-- charge (paid, included at $0, or with the card saved for the agency's decision). A comp still files everything.
create or replace function public.can_file_app(ws uuid, p_app text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when not public.payments_on() or coalesce((select b.price_model from public.billing b where b.workspace_id = ws), 'legacy') <> 'simple' then public.can_file(ws)
    else exists (select 1 from public.workspaces w where w.id = ws and w.authorized_at is not null) and public.plan_paid(ws) and (
      exists (select 1 from public.billing b where b.workspace_id = ws and b.comped)
      or exists (select 1 from public.license_charges c where c.workspace_id = ws and c.ref = p_app and c.status = 'paid')
      or exists (select 1 from public.license_charges c where c.workspace_id = ws and c.ref = p_app and c.collect = 'on_approval'
                   and c.status = 'authorized' and c.filing_id is null))
  end;
$$;
revoke execute on function public.can_file_app(uuid, text) from public, anon;
grant execute on function public.can_file_app(uuid, text) to authenticated, service_role;

/* ------------------------------ 4. the team's budget for each tier ------------------------------ */

-- As 20261025090000_margin_guard.sql defines it, with the team minutes for the two new tiers (src/economics.ts
-- ASSUME.teamMinutes says the same).
create or replace function public.margin_rules() returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_build_object(
    'ai_share_alert', 0.10,          -- FOUNDER TO CONFIRM: AI cost past 10% of the month's revenue alerts staff
    'ai_no_revenue_alert_usd', 5,    -- FOUNDER TO CONFIRM: no revenue this month (comped, free): alert past $5 of AI
    'team_over_budget_factor', 1.5,  -- FOUNDER TO CONFIRM: a filing past 1.5x its team-minute budget alerts staff
    -- FOUNDER TO CONFIRM: team minutes a filing is budgeted, by what was charged for it (docs/PRICING.md estimates):
    -- a major license about ten hours, a health or care license about fifteen
    'team_minutes', jsonb_build_object('license', 45, 'complex', 300, 'major', 600, 'care', 900, 'renewal', 30, 'included', 30, 'free', 15)
  )
$$;
revoke execute on function public.margin_rules() from public, anon;
grant execute on function public.margin_rules() to authenticated, service_role;
