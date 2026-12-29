-- A paid visa order from the payment to the decision (20261229100000_visa_through.sql): corrected until it is sent, each
-- step only from the one before, a fee sent back only where the page promises it and only once, reminders that stop, and
-- none of it a signed-in user's to call. Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  res jsonb := '{}'::jsonb; ok boolean; m jsonb; i int; f text; u uuid := gen_random_uuid(); inst uuid := '00000000-0000-0000-0000-000000000000';
  trip jsonb := '{"name":"Ada Lovelace","purpose":"tourism","arrive":"2099-05-01"}';
begin
  delete from public.visa_ahead;
  for i in 1..8 loop
    perform public.visa_order_record('cs_thr_' || i, 'PV-THRA-BBB' || (i + 1), 4900, case when i in (5, 6) then 'check' else 'vn-evisa' end, 'VN', 'US', 'standard', null, 'a' || i || '@b.test', 'en', '2027-04-20', 'Vietnam e-visa');
  end loop;

  -- corrections
  m := public.visa_order_details('cs_thr_1', trip); perform public.visa_order_prepared('cs_thr_1', true, null); perform public.visa_order_mailed('cs_thr_1');
  res := res || jsonb_build_object('the same trip twice changes nothing', (m ->> 'saved')::boolean and not (public.visa_order_details('cs_thr_1', trip) ->> 'saved')::boolean and (select status = 'ready' and mailed_at is not null from public.visa_orders where stripe_session = 'cs_thr_1'));
  m := public.visa_order_details('cs_thr_1', trip || '{"stay":"Hanoi"}');
  res := res || jsonb_build_object('a correction is prepared and mailed again', (m ->> 'saved')::boolean and (m ->> 'again')::boolean and (select status = 'preparing' and mailed_at is null and prepared_at is null and edits = 1 from public.visa_orders where stripe_session = 'cs_thr_1'));

  -- the steps, each only from the one before
  res := res || jsonb_build_object('nothing is approved that was never sent', public.visa_order_step('cs_thr_1', 'approved') ->> 'status' = 'preparing');
  m := public.visa_order_step('cs_thr_1', 'submitted', E'E-12/<b>3\n'); 
  res := res || jsonb_build_object('sent, with the number kept clean', m ->> 'status' = 'submitted' and m ->> 'gov_ref' = 'E-12/b3' and m ->> 'sent' is not null);
  res := res || jsonb_build_object('what was sent can''t be rewritten', not (public.visa_order_details('cs_thr_1', trip) ->> 'saved')::boolean and (select status = 'submitted' from public.visa_orders where stripe_session = 'cs_thr_1'));
  res := res || jsonb_build_object('nor refunded', not (public.visa_refund_start('cs_thr_1', 'team') ->> 'ok')::boolean);
  ok := (public.visa_order_step('cs_thr_1', 'refused') ->> 'status' = 'refused' and public.visa_order_step('cs_thr_1', 'undo') ->> 'status' = 'submitted'
    and public.visa_order_step('cs_thr_1', 'refused') ->> 'status' = 'refused' and public.visa_order_step('cs_thr_1', 'again') ->> 'status' = 'ready');
  res := res || jsonb_build_object('refused, taken back, refused, sent again', ok and (select gov_ref is null and submitted_at is null from public.visa_orders where stripe_session = 'cs_thr_1'));
  res := res || jsonb_build_object('no trip, nothing sent; no order, nothing', public.visa_order_step('cs_thr_2', 'submitted') ->> 'status' = 'paid' and public.visa_order_step('cs_nope', 'submitted') is null);

  -- the reminders stop
  update public.visa_orders set mailed_at = now(), prepared_at = now() - interval '3 days' where stripe_session = 'cs_thr_1';
  for i in 1..5 loop
    m := public.visa_orders_due(25); if jsonb_array_length(m) > 0 then perform public.visa_order_reminded('cs_thr_1', m -> 0 ->> 'kind'); end if;
    update public.visa_orders set swept_at = null, reminded_at = now() - interval '9 days' where stripe_session = 'cs_thr_1';
  end loop;
  res := res || jsonb_build_object('ready and not sent: reminded twice, never a third time', (select reminds = '{"send": 2}' from public.visa_orders where stripe_session = 'cs_thr_1'));
  perform public.visa_order_step('cs_thr_1', 'submitted');
  for i in 1..8 loop
    update public.visa_orders set swept_at = null, submitted_at = now() - interval '60 days', reminded_at = now() - interval '9 days' where stripe_session = 'cs_thr_1';
    m := public.visa_orders_due(25); if jsonb_array_length(m) > 0 then perform public.visa_order_reminded('cs_thr_1', m -> 0 ->> 'kind'); end if;
  end loop;
  res := res || jsonb_build_object('sent: asked for the decision four times, no more', (select (reminds ->> 'decision')::int = 4 from public.visa_orders where stripe_session = 'cs_thr_1'));
  update public.visa_orders set details = details || '{"arrive":"2020-01-01"}', reminds = '{}' where stripe_session = 'cs_thr_1';
  res := res || jsonb_build_object('and never once the trip has begun', jsonb_array_length(public.visa_orders_due(25)) = 0);

  -- the fee back: only what is owed, and only once
  res := res || jsonb_build_object('not owed before its day, nor for the asking', not (public.visa_refund_start('cs_thr_3', 'unprepared') ->> 'ok')::boolean and not (public.visa_refund_start('cs_thr_3', 'duplicate') ->> 'ok')::boolean and not (public.visa_refund_start('cs_thr_3', 'purpose') ->> 'ok')::boolean);
  perform public.visa_order_details('cs_thr_3', trip); update public.visa_orders set due = current_date - 4, details_at = now() - interval '3 days', sweeps = 12 where stripe_session = 'cs_thr_3';
  update public.visa_orders set due = current_date - 4 where stripe_session in ('cs_thr_4', 'cs_thr_5', 'cs_thr_6');
  update public.visa_orders set checked = '{"facts":[{"answers":true}]}', checked_at = now() where stripe_session = 'cs_thr_6';
  m := public.visa_orders_due(25);
  res := res || jsonb_build_object('its day passed: owed where it was never prepared or never confirmed, and nowhere else', (select array_agg((x ->> 'session') || ' ' || (x ->> 'reason') order by x ->> 'session') = array['cs_thr_3 unprepared', 'cs_thr_5 unconfirmed'] from jsonb_array_elements(m) x where x ->> 'kind' = 'refund'));
  m := public.visa_refund_start('cs_thr_3', 'unprepared');
  res := res || jsonb_build_object('asked for once, remembered until it is made', (m ->> 'ok')::boolean and (public.visa_refund_start('cs_thr_3', 'team') ->> 'reason') = 'unprepared' and public.visa_order_details('cs_thr_3', trip || '{"stay":"x"}') is null);
  for i in 1..3 loop perform public.visa_refund_failed('cs_thr_3', 'Stripe said no'); end loop;
  res := res || jsonb_build_object('refused by Stripe three times: a person is asked', exists (select 1 from jsonb_array_elements(public.people_waiting()) x where x ->> 'do' like 'Stripe keeps refusing%'));
  perform public.visa_refund_done('cs_thr_3', 're_1'); perform public.visa_refund_done('cs_thr_3', 're_2');
  res := res || jsonb_build_object('made: closed, with the first refund''s number', (select status = 'refunded' and refund_state = 'sent' and refund_id = 're_1' from public.visa_orders where stripe_session = 'cs_thr_3') and not (public.visa_refund_start('cs_thr_3', 'team') ->> 'ok')::boolean
    and not exists (select 1 from jsonb_array_elements(public.people_waiting()) x where x ->> 'do' like 'Stripe keeps refusing%'));

  -- no visa needed after all: owed at once, for a trip that fits
  perform public.visa_order_record('cs_thr_30', 'PV-FREE-AAAA', 4900, 'check', 'KW', 'CN', 'standard', null, 'f@b.test', 'en', '2099-04-20', 'x');
  res := res || jsonb_build_object('nothing read: nothing owed', not public.visa_order_by_session('cs_thr_30') ? 'owed');
  update public.visa_orders set checked = '{"facts":[{"answers":true}],"way":{"k":"free","days":30}}', checked_at = now() where stripe_session = 'cs_thr_30';
  res := res || jsonb_build_object('no visa needed: owed the same minute', public.visa_order_by_session('cs_thr_30') ->> 'owed' = 'unneeded');
  update public.visa_orders set details = '{"arrive":"2099-05-01","leave":"2099-06-15"}' where stripe_session = 'cs_thr_30';
  res := res || jsonb_build_object('a longer trip than that: not', not public.visa_order_by_session('cs_thr_30') ? 'owed');
  update public.visa_orders set checked = '{"facts":[{"answers":true}],"way":{"k":"first"}}', details = null where stripe_session = 'cs_thr_30';
  res := res || jsonb_build_object('a visa needed: not', not public.visa_order_by_session('cs_thr_30') ? 'owed');

  -- the same trip paid for twice
  perform public.visa_order_record('cs_thr_20', 'PV-TWNA-AAAA', 4900, 'vn-evisa', 'VN', 'US', 'standard', null, 'Twin@b.test', 'en', '2027-04-20', 'x');
  perform public.visa_order_record('cs_thr_21', 'PV-TWNB-BBBB', 4900, 'vn-evisa', 'VN', 'US', 'standard', null, 'twin@b.test', 'en', '2027-04-20', 'x');
  update public.visa_orders set created_at = now() - interval '5 minutes' where stripe_session = 'cs_thr_20';
  res := res || jsonb_build_object('the second names the first, never the other way round', public.visa_order_by_session('cs_thr_21') ->> 'twin' = 'PV-TWNA-AAAA' and not public.visa_order_by_session('cs_thr_20') ? 'twin');
  perform public.visa_order_details('cs_thr_21', trip);
  res := res || jsonb_build_object('with a trip of its own it is another traveler''s', not public.visa_order_by_session('cs_thr_21') ? 'twin' and not (public.visa_refund_start('cs_thr_21', 'duplicate') ->> 'ok')::boolean);

  -- a bank's dispute
  update public.visa_orders set due = current_date - 30 where stripe_session = 'cs_thr_7'; perform public.visa_order_details('cs_thr_7', trip); update public.visa_orders set details_at = now() - interval '9 days' where stripe_session = 'cs_thr_7';
  perform public.visa_order_disputed('cs_thr_7');
  res := res || jsonb_build_object('disputed: nothing sent, nothing refunded, a person told', not exists (select 1 from jsonb_array_elements(public.visa_orders_due(100)) x where x ->> 'session' = 'cs_thr_7') and not (public.visa_refund_start('cs_thr_7', 'team') ->> 'ok')::boolean
    and exists (select 1 from jsonb_array_elements(public.people_waiting()) x where x ->> 'what' like 'A bank disputes%'));
  res := res || jsonb_build_object('the page''s read holds nothing of the traveler', not public.visa_order_by_session('cs_thr_1')::text ~ 'Lovelace|b\.test' and public.visa_order_own('cs_thr_1') ->> 'email' = 'a1@b.test');

  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    values (inst, u, 'authenticated', 'authenticated', 'someone@through.test', now(), now(), now(), '{}', '{}');
  execute 'set local role authenticated'; ok := true;
  foreach f in array array['visa_order_step(''cs_thr_1'', ''undo'')', 'visa_refund_start(''cs_thr_8'', ''team'')', 'visa_refund_done(''cs_thr_8'')', 'visa_order_own(''cs_thr_1'')', 'visa_order_disputed(''cs_thr_8'')', 'visa_order_details(''cs_thr_8'', ''{}'')', 'visa_order_unmatched(''x'', ''{}'')', 'visa_order_reminded(''cs_thr_1'', ''send'')'] loop
    begin execute 'select public.' || f; ok := false; exception when insufficient_privilege then null; end;
  end loop;
  execute 'reset role';
  res := res || jsonb_build_object('a signed-in user can call none of it', ok);
  raise exception 'TEST_RESULTS %', res;
end $test$;
