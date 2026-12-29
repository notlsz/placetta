-- A visa order's way from paid to ready with no person in it (20261217110000_visa_orders.sql, 20261218100000_visa_details.sql,
-- 20261220100000_visa_ready.sql): recorded once, the trip details once, then ready on its own when nothing in it
-- is left to settle; never a refunded order, never by a signed-in user. Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  res jsonb := '{}'::jsonb; ok boolean; m jsonb;
  u uuid := gen_random_uuid(); inst uuid := '00000000-0000-0000-0000-000000000000';
begin
  perform public.visa_order_record('cs_ready', 'PV-AAAA-BBBB', 4900, 'vn-evisa', 'VN', 'US', 'standard', '2027-05-01', 'a@b.test', 'en', '2027-04-20', 'Vietnam e-visa');
  perform public.visa_order_record('cs_open', 'PV-CCCC-DDDD', 4900, 'vn-evisa', 'VN', 'US', 'standard', '2027-05-01', 'c@d.test', 'en', '2027-04-20', 'Vietnam e-visa');
  perform public.visa_order_record('cs_refund', 'PV-EEEE-FFFF', 4900, 'vn-evisa', 'VN', 'US', 'standard', '2027-05-01', 'e@f.test', 'en', '2027-04-20', 'Vietnam e-visa');

  -- before the trip details, nothing is prepared
  m := public.visa_order_prepared('cs_ready', true, null);
  res := res || jsonb_build_object('a paid order without its trip stays paid', m ->> 'status' = 'paid');

  perform public.visa_order_details('cs_ready', '{"name":"Ada Lovelace"}');
  perform public.visa_order_details('cs_open', '{"name":"Ada Lovelace"}');
  m := public.visa_order_prepared('cs_ready', true, 'Prepared by Odelia: every line of the online form answered.');
  res := res || jsonb_build_object('every line prepared: ready on its own', m ->> 'status' = 'ready'
    and (select status = 'ready' and prepared_at is not null from public.visa_orders where ref = 'PV-AAAA-BBBB')
    and (select detail ->> 'check' = 'spot check' and done_at is not null from public.team_tasks where kind = 'visa_order' and detail ->> 'ref' = 'PV-AAAA-BBBB'));
  m := public.visa_order_prepared('cs_open', false, 'Prepared by Odelia: 1 line(s) open, 0 to check.');
  res := res || jsonb_build_object('something to settle: stays preparing, and the task says it waits for the traveler', m ->> 'status' = 'preparing'
    and (select detail ->> 'check' = 'waits for the traveler' and done_at is null from public.team_tasks where kind = 'visa_order' and detail ->> 'ref' = 'PV-CCCC-DDDD'));
  m := public.visa_order_prepared('cs_ready', false, null);
  res := res || jsonb_build_object('a ready order is never moved back', m ->> 'status' = 'ready');

  update public.visa_orders set status = 'refunded' where ref = 'PV-EEEE-FFFF';
  m := public.visa_order_prepared('cs_refund', true, null);
  res := res || jsonb_build_object('a refunded order is never made ready', m ->> 'status' = 'refunded');
  res := res || jsonb_build_object('an unknown session: nothing', public.visa_order_prepared('cs_nope', true, null) is null);

  -- nobody signed in can call it: only the visa function, with the service role
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    values (inst, u, 'authenticated', 'authenticated', 'someone@ready.test', now(), now(), now(), '{}', '{}');
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  begin perform public.visa_order_prepared('cs_open', true, null); ok := false; exception when others then ok := sqlerrm ~ 'permission denied'; end;
  execute 'reset role';
  res := res || jsonb_build_object('a signed-in user can''t call it', ok);

  raise exception 'TEST_RESULTS %', res;
end
$test$;
