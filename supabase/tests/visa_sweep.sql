-- Paid visa orders are finished with nobody looking (20261223120000_visa_sweep.sql): what is due, claimed by one sweep at
-- a time, done when the application is mailed; the reminders; never a refunded order; service role only.
-- Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  res jsonb := '{}'::jsonb; ok boolean; m jsonb; i int; u uuid := gen_random_uuid(); inst uuid := '00000000-0000-0000-0000-000000000000';
begin
  delete from public.visa_ahead;   -- the ticks here are about paid trips; reading ahead has its own checks (visa_reads.sql)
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
  res := res || jsonb_build_object('a trip with no application sent is due, a check order waits until its rule is read',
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

  -- a trip Odelia checks first (20261224060000_visa_check.sql): read by her at once, three tries two and a half minutes apart
  delete from net.http_request_queue;
  insert into vault.secrets(name, secret) select 'monitor_key', 'k-test' where not exists (select 1 from vault.secrets where name = 'monitor_key');
  m := public.visa_order_by_session('cs_sweep_5');
  res := res || jsonb_build_object('the page is told she is about to read', (m ->> 'checking')::boolean and m -> 'checked' = 'null'::jsonb and public.visa_order_by_session('cs_sweep_1') ? 'checked' = false);
  ok := public.visa_check_start('cs_sweep_5');
  res := res || jsonb_build_object('the reading starts, with the trip and nothing of the traveler', ok and not public.visa_check_start('cs_sweep_5') and not public.visa_check_start('cs_sweep_1')
    and (select count(*) = 1 and bool_and(url like '%/functions/v1/research' and body = '{"check": {"to": "VN", "from": "US", "session": "cs_sweep_5"}}'::jsonb) from net.http_request_queue));
  res := res || jsonb_build_object('nothing found: nothing changes, and she tries again', not public.visa_order_checked('cs_sweep_5', '{"facts": []}') and (select checked_at is null from public.visa_orders where stripe_session = 'cs_sweep_5'));
  for i in 1..4 loop update public.visa_orders set check_at = now() - interval '151 seconds' where stripe_session = 'cs_sweep_5'; perform public.visa_tick(); end loop;
  res := res || jsonb_build_object('three tries, then it is the team''s, and the page says so', (select checks = 3 from public.visa_orders where stripe_session = 'cs_sweep_5')
    and (select count(*) = 3 from net.http_request_queue where url like '%/research') and not (public.visa_order_by_session('cs_sweep_5') ->> 'checking')::boolean);
  ok := public.visa_order_checked('cs_sweep_5', '{"at": "2026-12-24", "page": "https://a.gov.vn/x", "facts": [{"say_en": "A visa is needed."}], "usd": 0.04, "note": "not agreed: x"}');
  m := public.visa_orders_due(25);
  res := res || jsonb_build_object('read: on the order and the team''s task, and the application is due at once', ok and not public.visa_order_checked('cs_sweep_5', '{"facts": [{"say_en": "Another"}]}')
    and jsonb_array_length(m) = 1 and m -> 0 ->> 'session' = 'cs_sweep_5' and m -> 0 -> 'checked' -> 'facts' -> 0 ->> 'say_en' = 'A visa is needed.'
    and public.visa_order_by_session('cs_sweep_5') -> 'checked' ->> 'page' = 'https://a.gov.vn/x'
    and (select detail -> 'read' ->> 'page' = 'https://a.gov.vn/x' from public.team_tasks where dedupe = 'visa:cs_sweep_5'));
  res := res || jsonb_build_object('the page''s read never carries the traveler''s details, nor what the reading cost', not public.visa_order_by_session('cs_sweep_5')::text ~ 'Lovelace|usd|not agreed'
    and (select detail -> 'read' ->> 'note' = 'not agreed: x' from public.team_tasks where dedupe = 'visa:cs_sweep_5'));
  -- no mail can go out yet: not a failed try, and looked at again in an hour
  update public.visa_orders set sweeps = 3 where stripe_session = 'cs_sweep_5'; perform public.visa_order_wait('cs_sweep_5');
  res := res || jsonb_build_object('waiting for the mail uses up no try', (select sweeps = 2 and swept_at > now() + interval '50 minutes' from public.visa_orders where stripe_session = 'cs_sweep_5') and jsonb_array_length(public.visa_orders_due(25)) = 0);
  update public.visa_orders set swept_at = now() - interval '6 minutes' where stripe_session = 'cs_sweep_5';
  res := res || jsonb_build_object('an hour later it is due again', jsonb_array_length(public.visa_orders_due(25)) = 1);
  perform public.visa_order_mailed('cs_sweep_5');

  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    values (inst, u, 'authenticated', 'authenticated', 'someone@sweep.test', now(), now(), now(), '{}', '{}');
  execute 'set local role authenticated';
  begin perform public.visa_orders_due(1); ok := false; exception when others then ok := sqlerrm ~ 'permission denied'; end;
  begin perform public.visa_check_start('cs_sweep_5'); ok := false; exception when others then ok := ok and sqlerrm ~ 'permission denied'; end;
  begin perform public.visa_order_checked('cs_sweep_5', '{"facts": []}'); ok := false; exception when others then ok := ok and sqlerrm ~ 'permission denied'; end;
  begin perform public.visa_order_by_session('cs_sweep_5'); ok := false; exception when others then ok := ok and sqlerrm ~ 'permission denied'; end;
  execute 'reset role';
  res := res || jsonb_build_object('a signed-in user can''t read what is due, start a reading or write one', ok);
  raise exception 'TEST_RESULTS %', res;
end $test$;
