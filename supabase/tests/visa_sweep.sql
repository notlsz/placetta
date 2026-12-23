-- Paid visa orders are finished with nobody looking (20261223120000_visa_sweep.sql): what is due, claimed by one sweep at
-- a time, done when the application is mailed; the reminders; never a refunded order; service role only.
-- Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  res jsonb := '{}'::jsonb; ok boolean; m jsonb; i int; u uuid := gen_random_uuid(); inst uuid := '00000000-0000-0000-0000-000000000000';
begin
  for i in 1..6 loop
    perform public.visa_order_record('cs_sweep_' || i, 'PV-SWPA-BBB' || (i + 1), 4900, case when i = 5 then 'check' else 'vn-evisa' end, 'VN', 'US', 'standard', null, 'a' || i || '@b.test', 'en', '2027-04-20', 'Vietnam e-visa');
  end loop;
  res := res || jsonb_build_object('just paid: nothing is due yet', jsonb_array_length(public.visa_orders_due(25)) = 0);

  perform public.visa_order_details('cs_sweep_1', '{"name":"Ada Lovelace"}');
  res := res || jsonb_build_object('the page''s own request has two minutes first', jsonb_array_length(public.visa_orders_due(25)) = 0);
  update public.visa_orders set details_at = now() - interval '3 minutes' where stripe_session = 'cs_sweep_1';
  perform public.visa_order_details('cs_sweep_5', '{"name":"Ada Lovelace"}');
  update public.visa_orders set details_at = now() - interval '3 minutes' where stripe_session = 'cs_sweep_5';
  m := public.visa_orders_due(25);
  res := res || jsonb_build_object('a trip with no application sent is due, a check order is the team''s',
    jsonb_array_length(m) = 1 and m -> 0 ->> 'kind' = 'prepare' and m -> 0 ->> 'session' = 'cs_sweep_1' and m -> 0 -> 'details' ->> 'name' = 'Ada Lovelace');
  res := res || jsonb_build_object('claimed: the next sweep doesn''t take it', jsonb_array_length(public.visa_orders_due(25)) = 0);
  update public.visa_orders set swept_at = now() - interval '6 minutes' where stripe_session = 'cs_sweep_1';
  perform public.visa_order_prepared('cs_sweep_1', true, null);
  m := public.visa_orders_due(25);
  res := res || jsonb_build_object('ready but its email failed: due again', jsonb_array_length(m) = 1 and (m -> 0 ->> 'prepared')::boolean);
  perform public.visa_order_mailed('cs_sweep_1');
  update public.visa_orders set swept_at = null where stripe_session = 'cs_sweep_1';
  res := res || jsonb_build_object('mailed: done for good', jsonb_array_length(public.visa_orders_due(25)) = 0);

  -- reminders: an hour after, a day after, then never
  update public.visa_orders set created_at = now() - interval '61 minutes' where stripe_session = 'cs_sweep_2';
  m := public.visa_orders_due(25); perform public.visa_order_nudged('cs_sweep_2');
  update public.visa_orders set swept_at = null where stripe_session = 'cs_sweep_2';
  res := res || jsonb_build_object('paid an hour ago with no trip: one reminder', jsonb_array_length(m) = 1 and m -> 0 ->> 'kind' = 'nudge' and jsonb_array_length(public.visa_orders_due(25)) = 0);
  update public.visa_orders set created_at = now() - interval '25 hours' where stripe_session = 'cs_sweep_2';
  m := public.visa_orders_due(25); perform public.visa_order_nudged('cs_sweep_2');
  update public.visa_orders set swept_at = null, created_at = now() - interval '5 days' where stripe_session = 'cs_sweep_2';
  res := res || jsonb_build_object('a day later, the last one', jsonb_array_length(m) = 1 and jsonb_array_length(public.visa_orders_due(25)) = 0);

  update public.visa_orders set status = 'refunded', created_at = now() - interval '2 hours' where stripe_session = 'cs_sweep_3';
  update public.visa_orders set sweeps = 12, created_at = now() - interval '2 hours' where stripe_session = 'cs_sweep_4';
  res := res || jsonb_build_object('never a refunded order, and never for ever', jsonb_array_length(public.visa_orders_due(25)) = 0);

  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    values (inst, u, 'authenticated', 'authenticated', 'someone@sweep.test', now(), now(), now(), '{}', '{}');
  execute 'set local role authenticated';
  begin perform public.visa_orders_due(1); ok := false; exception when others then ok := sqlerrm ~ 'permission denied'; end;
  execute 'reset role';
  res := res || jsonb_build_object('a signed-in user can''t read what is due', ok);
  raise exception 'TEST_RESULTS %', res;
end $test$;
