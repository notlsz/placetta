-- AWS Marketplace (migration 20261212210000): a license linked once by an owner, its stores become the workspace's
-- paid stores, a Stripe plan is never overwritten, license charges billed as usage once per decision, undone before
-- they're sent or handed to the team after, and only the service role may call any of it. Run with scripts/test-db.sh.
do $test$
declare
  o uuid := gen_random_uuid(); m uuid := gen_random_uuid(); w uuid := gen_random_uuid(); w2 uuid := gen_random_uuid(); f uuid := gen_random_uuid();
  res jsonb := '{}'::jsonb; r jsonb; ok boolean; cid uuid; cid2 uuid; g jsonb;
  arn text := 'arn:aws:license-manager::123456789012:license:l-0123456789abcdef0123456789abcdef';
  arn2 text := 'arn:aws:license-manager::210987654321:license:l-fedcba9876543210fedcba9876543210';
  h text := repeat('a', 64); h2 text := repeat('b', 64);
  inst uuid := '00000000-0000-0000-0000-000000000000';
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    values (inst, o, 'authenticated', 'authenticated', 'aws-owner@t.test', now(), now(), now(), '{}', '{}'),
           (inst, m, 'authenticated', 'authenticated', 'aws-member@t.test', now(), now(), now(), '{}', '{}');
  insert into public.workspaces (id, name, authorized_at, authorized_by, created_by) values (w, 'AWS', now(), o, o), (w2, 'Card', now(), o, o);
  insert into public.workspace_members (workspace_id, user_id, role) values (w, o, 'owner'), (w, m, 'member'), (w2, o, 'owner');

  -- the fulfillment URL: the license is saved unlinked, with a one-time code
  r := public.aws_mp_upsert(arn, '123456789012', 'prodcode1234', 3, now() + interval '1 year');
  res := res || jsonb_build_object('a new license is saved, linked to nothing', r->>'workspace_id' is null and (select stores from public.aws_mp_licenses where license_arn = arn) = 3);
  begin perform public.aws_mp_upsert(arn, '999999999999', 'prodcode1234', 9, null); ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('another AWS account can''t take over a license', ok and (select account_id from public.aws_mp_licenses where license_arn = arn) = '123456789012');
  perform public.aws_mp_code(arn, h);

  -- linking: an owner, once, to one workspace
  r := public.aws_mp_link(h, m, w);
  res := res || jsonb_build_object('a member can''t link it', r->>'code' = 'not_owner' and (select used_at from public.aws_mp_link_codes where code_hash = h) is null);
  r := public.aws_mp_link(h, o, w);
  res := res || jsonb_build_object('the owner links it and the plan is on for its stores', (r->>'ok')::boolean
    and (select billing_source = 'aws' and subscription_status = 'active' and paid_locations = 3 and price_model = 'simple' from public.billing where workspace_id = w));
  r := public.aws_mp_link(h, o, w2);
  res := res || jsonb_build_object('the code works once', r->>'code' = 'expired');
  perform public.aws_mp_code(arn, h2);
  r := public.aws_mp_link(h2, o, w2);
  res := res || jsonb_build_object('a license links to one workspace only', r->>'code' = 'linked_elsewhere');
  insert into public.aws_mp_link_codes (code_hash, license_arn, expires_at) values (repeat('c', 64), arn, now() - interval '1 minute');
  res := res || jsonb_build_object('an expired code links nothing', public.aws_mp_link(repeat('c', 64), o, w)->>'code' = 'expired');

  -- a card plan is never overwritten: the team decides
  insert into public.billing (workspace_id, subscription_id, subscription_status, paid_locations) values (w2, 'sub_card', 'active', 1)
    on conflict (workspace_id) do update set subscription_id = 'sub_card', subscription_status = 'active', paid_locations = 1, billing_source = null;
  insert into public.aws_mp_licenses (license_arn, account_id, product_code, workspace_id, stores) values (arn2, '210987654321', 'prodcode1234', w2, 5);
  ok := public.aws_mp_apply(w2) = 'stripe_kept';
  res := res || jsonb_build_object('a Stripe plan stays, and the team gets a task', ok
    and (select paid_locations from public.billing where workspace_id = w2) = 1
    and exists (select 1 from public.team_tasks where dedupe = 'aws_and_stripe:' || w2));
  res := res || jsonb_build_object('that workspace''s charges aren''t billed through AWS', public.aws_mp_license_of(w2) is null,
    'the AWS workspace''s are', public.aws_mp_license_of(w) = arn);

  -- a new license on the AWS plan: authorized with no card, may go in, billed as usage on the agency's decision
  insert into public.filings (id, workspace_id, app_id, title, payload, approved_by) values (f, w, 'app1', '{"en":"Food permit","zh":"Food permit"}', '{"official":"cdtfa-400"}', o);
  r := public.license_outcome_open(w, 'app1', 'license', 14900, o); cid := (r->>'id')::uuid;
  update public.license_charges set filing_id = null where id = cid;
  ok := public.aws_mp_authorize(cid);
  res := res || jsonb_build_object('authorized through AWS, no card', ok and (select status = 'authorized' and pay_via = 'aws' and aws_license_arn = arn and payment_method is null from public.license_charges where id = cid));
  update public.license_charges set filing_id = f where id = cid;
  update public.license_charges set status = 'due', due_at = now(), outcome = 'approved' where id = cid;
  res := res || jsonb_build_object('the card sweep leaves it alone', jsonb_array_length(public.license_outcome_claim(20)) = 0);
  g := public.aws_mp_meter_claim(25);
  res := res || jsonb_build_object('decided: billed once as license_approved', jsonb_array_length(g) = 1 and g->0->>'dimension' = 'license_approved' and (g->0->>'quantity')::int = 1
    and (select status from public.license_charges where id = cid) = 'used');
  res := res || jsonb_build_object('nothing new is claimed while it waits for AWS', jsonb_array_length(public.aws_mp_meter_claim(25)) = 0);
  ok := public.aws_mp_meter_result((g->0->>'group')::uuid, 'Success', 'rec-1') = 'sent';
  res := res || jsonb_build_object('AWS''s Success marks it sent', ok
    and (select status = 'sent' and record_id = 'rec-1' from public.aws_meter_records where charge_id = cid));

  -- rejected through Placetta's fault after it was billed: the team asks AWS for the refund, the sweep doesn't loop
  update public.license_charges set status = 'refund_due', fault = 'placetta' where id = cid;
  perform public.aws_mp_meter_claim(25);
  res := res || jsonb_build_object('a billed charge to undo becomes a team task, once', exists (select 1 from public.team_tasks where dedupe = 'aws_refund:' || cid)
    and (select aws_refund_asked_at is not null and status = 'refund_due' from public.license_charges where id = cid));

  -- one to undo before it was sent: cancelled, nothing billed
  r := public.license_outcome_open(w, 'app2', 'complex', 99900, o); cid2 := (r->>'id')::uuid;
  perform public.aws_mp_authorize(cid2);
  update public.license_charges set status = 'due' where id = cid2;
  -- (the claim would send it; mark it decided and then undone in one step, as a quick rejection would)
  insert into public.aws_meter_records (charge_id, license_arn, account_id, dimension) values (cid2, arn, '123456789012', 'license_complex');
  update public.license_charges set status = 'refund_due', fault = 'placetta' where id = cid2;
  perform public.aws_mp_meter_claim(25);
  res := res || jsonb_build_object('undone before it was sent: cancelled, waived', (select status from public.aws_meter_records where charge_id = cid2) = 'cancelled'
    and (select status from public.license_charges where id = cid2) = 'waived');

  -- a renewal: paid now, queued as renewal_assisted; two in one hour go as one record
  r := public.license_charge_open(w, 'ren1', 'renewal', 9900, o); perform public.aws_mp_upfront((r->>'id')::uuid);
  r := public.license_charge_open(w, 'ren2', 'renewal', 9900, o); perform public.aws_mp_upfront((r->>'id')::uuid);
  res := res || jsonb_build_object('a renewal through AWS is paid at once', (select status = 'paid' and pay_via = 'aws' from public.license_charges where id = (r->>'id')::uuid));
  g := public.aws_mp_meter_claim(25);
  res := res || jsonb_build_object('two renewals go as one record of quantity 2', jsonb_array_length(g) = 1 and (g->0->>'quantity')::int = 2 and g->0->>'dimension' = 'renewal_assisted');
  perform public.aws_mp_meter_result((g->0->>'group')::uuid, 'retry');
  res := res || jsonb_build_object('a retry waits ten minutes', jsonb_array_length(public.aws_mp_meter_claim(25)) = 0);
  update public.aws_meter_records set claimed_at = now() - interval '11 minutes' where group_id = (g->0->>'group')::uuid;
  g := public.aws_mp_meter_claim(25);
  res := res || jsonb_build_object('a retry resends the same record, same time', jsonb_array_length(g) = 1 and (g->0->>'quantity')::int = 2
    and (g->0->>'at')::timestamptz = (select min(usage_at) from public.aws_meter_records where dimension = 'renewal_assisted'));
  res := res || jsonb_build_object('DuplicateRecord means it went through', public.aws_mp_meter_result((g->0->>'group')::uuid, 'DuplicateRecord') = 'sent');

  -- each sweep is woken only for its own charges
  update public.aws_mp_licenses set synced_at = now();
  res := res || jsonb_build_object('nothing left for the AWS sweep', not public.aws_mp_due(),
    'an AWS charge never wakes the card sweep', not exists (select 1 from public.license_charges c where c.pay_via is null and c.status in ('due', 'refund_due')) and not public.license_outcome_due());
  update public.aws_mp_licenses set synced_at = now() - interval '7 hours' where license_arn = arn;
  res := res || jsonb_build_object('a license unchecked for six hours wakes it', public.aws_mp_due());
  res := res || jsonb_build_object('and is handed out once, then left an hour', (select count(*) from public.aws_mp_stale(20)) = 1 and (select count(*) from public.aws_mp_stale(20)) = 0);

  -- the license ends: the plan goes off
  perform public.aws_mp_upsert(arn, '123456789012', 'prodcode1234', 0, null);
  res := res || jsonb_build_object('an ended license turns the AWS plan off', (select subscription_status = 'canceled' and paid_locations = 0 from public.billing where workspace_id = w)
    and public.aws_mp_license_of(w) is null);

  -- only the service role
  res := res || jsonb_build_object('no one but the service role may call them',
    not has_function_privilege('authenticated', 'public.aws_mp_link(text, uuid, uuid)', 'execute')
    and not has_function_privilege('anon', 'public.aws_mp_meter_claim(int)', 'execute')
    and not has_function_privilege('authenticated', 'public.aws_mp_upsert(text, text, text, int, timestamptz)', 'execute')
    and not has_table_privilege('authenticated', 'public.aws_mp_licenses', 'select'));

  -- rolled back, so nothing here is left for the tests after it
  raise exception 'TEST_RESULTS %', res;
end $test$;
