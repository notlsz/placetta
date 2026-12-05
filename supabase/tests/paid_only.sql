-- Paid customers only (migration 20261204150000_paid_only): who is paid (the store plan, a comp, a legacy plan, the
-- team's own workspace, a workspace from before inside its notice), what an unpaid one gets (no Odelia, no filing),
-- and who may read it (the workspace's own people only). Run with scripts/test-db.sh.
do $test$
declare
  o uuid := gen_random_uuid(); s uuid := gen_random_uuid(); x uuid := gen_random_uuid();
  w uuid := gen_random_uuid(); wo uuid := gen_random_uuid(); wt uuid := gen_random_uuid(); wc uuid := gen_random_uuid();
  wl uuid := gen_random_uuid(); wp uuid := gen_random_uuid();
  res jsonb := '{}'::jsonb; ok boolean; st jsonb; cid uuid;
  inst uuid := '00000000-0000-0000-0000-000000000000';
  -- the notice ends 2026-12-19 (00:00 New York): after it, a workspace from before is treated as any other
  in_notice boolean := now() < timestamptz '2026-12-19 05:00:00+00';
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, o, 'authenticated', 'authenticated', 'owner@paid.test', now(), now(), now(), '{}', '{}'),
    (inst, s, 'authenticated', 'authenticated', 'ops@paid-team.test', now(), now(), now(), '{}', '{}'),
    (inst, x, 'authenticated', 'authenticated', 'stranger@paid.test', now(), now(), now(), '{}', '{}');
  insert into auth.identities (user_id, provider) values (o, 'email'), (s, 'email'), (x, 'email');
  insert into public.staff_emails (email) values ('ops@paid-team.test') on conflict do nothing;
  insert into public.workspaces (id, name, authorized_at, authorized_by, created_by) values
    (w, 'New', now(), o, o), (wo, 'From before', now(), o, o), (wt, 'Placetta team', now(), s, s),
    (wc, 'Comped', now(), o, o), (wl, 'Legacy', now(), o, o), (wp, 'Store plan', now(), o, o);
  update public.workspaces set created_at = (select at from public.paywall_since) - interval '1 day' where id = wo;
  insert into public.workspace_members (workspace_id, user_id, role) values (w, o, 'owner'), (wo, o, 'owner'), (wt, s, 'owner'), (wc, o, 'owner'), (wl, o, 'owner'), (wp, o, 'owner');
  insert into public.billing (workspace_id) values (w), (wo), (wt);
  insert into public.billing (workspace_id, comped) values (wc, true);
  insert into public.billing (workspace_id, price_model, subscription_status, subscription_plan, paid_locations) values (wl, 'legacy', 'active', 'essentials', 1);
  insert into public.billing (workspace_id, subscription_status, subscription_plan, paid_locations) values (wp, 'active', 'store', 1);
  update public.app_settings set payments_on = true;

  res := res || jsonb_build_object(
    'a new workspace without the store plan is not paid', not public.plan_paid(w),
    'it has no Odelia: the gate answers plan_required', (public.ai_gate(w, o, 'task', 100)->>'code') = 'plan_required',
    'and it files nothing', not public.can_file_app(w, 'any'),
    'the store plan is paid, with its allowance', public.plan_paid(wp) and (public.ai_budget(wp)->>'plan') = 'monthly',
    'a comp is paid', public.plan_paid(wc) and (public.ai_budget(wc)->>'plan') = 'comped',
    'a legacy workspace keeps its own plans', public.plan_paid(wl),
    'the team''s own workspace is never behind it', public.plan_paid(wt) and (public.ai_budget(wt)->>'plan') = 'simple',
    'a workspace from before keeps its allowance until its notice ends, then the same rule',
      case when in_notice then public.plan_paid(wo) and (public.ai_budget(wo)->>'plan') = 'simple'
           else not public.plan_paid(wo) and (public.ai_budget(wo)->>'plan') = 'none' end,
    'the refusal names the plans the workspace is on', public.ai_budget(w)->>'price_model' = 'simple' and public.ai_budget(wl)->>'price_model' = 'legacy');

  -- a license paid for in a workspace without the store plan still doesn't go in; with the plan it does
  cid := (public.license_charge_open(w, 'app-x', 'license', 14900, o)->>'id')::uuid;
  perform public.license_charge_settle(cid, true, 'cs_paid_only');
  res := res || jsonb_build_object('a paid license waits for the store plan', not public.can_file_app(w, 'app-x'));
  update public.billing set subscription_status = 'active', subscription_plan = 'store', paid_locations = 1 where workspace_id = w;
  res := res || jsonb_build_object('with the plan, it may go in', public.plan_paid(w) and public.can_file_app(w, 'app-x'));
  update public.billing set subscription_status = 'past_due' where workspace_id = w;
  res := res || jsonb_build_object('a payment that failed pauses it, as the dunning notice says', not public.plan_paid(w) and (public.ai_budget(w)->>'plan') = 'none');
  update public.billing set subscription_status = null where workspace_id = w;

  -- payments off (a server without Stripe): everything open, as before
  update public.app_settings set payments_on = false;
  res := res || jsonb_build_object('with payments off, nothing is behind it', public.plan_paid(w));
  update public.app_settings set payments_on = true;

  -- who may read it: the workspace's own people, through the app's call
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', o, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  st := public.paywall_status(w);
  res := res || jsonb_build_object('the owner reads it: not paid, no notice', (st->>'paid')::boolean = false and st->'grace_until' = 'null'::jsonb);
  st := public.paywall_status(wo);
  res := res || jsonb_build_object('from before: the notice''s end, while it runs',
    case when in_notice then (st->>'paid')::boolean and st->>'grace_until' = '2026-12-19' else (st->>'paid')::boolean = false and st->'grace_until' = 'null'::jsonb end);
  st := public.paywall_status(wp);
  res := res || jsonb_build_object('a paying workspace reads paid, with no notice', (st->>'paid')::boolean and st->'grace_until' = 'null'::jsonb);
  begin perform public.staff_workspace(w); ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('people can''t run the team check themselves', ok);
  begin perform public.ai_budget(w); ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('nor read the allowance directly', ok);
  perform set_config('request.jwt.claims', json_build_object('sub', x, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.paywall_status(w); ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('someone outside the workspace reads nothing', ok);
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);

  raise exception 'TEST_RESULTS %', res;
end $test$;
