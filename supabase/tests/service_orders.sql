-- A one-click service order (20261223130000_service_orders.sql): recorded once however often Stripe says so, one task for
-- the team, the facilities once, nothing the page can read about the buyer, and nobody signed in may call any of it but
-- staff's own status change. Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  res jsonb := '{}'::jsonb; ok boolean; m jsonb; f text;
  u uuid := gen_random_uuid(); inst uuid := '00000000-0000-0000-0000-000000000000';
begin
  m := public.service_order_record('cs_a', 'PS-AAAA-BBBB', 9900, 'fda-food-renewal', 1, 'a@b.test', 'en', '2027-01-01T04:59:00Z', 'FDA renewal: 1 facility');
  res := res || jsonb_build_object('a paid order is made', (m ->> 'created')::boolean and m ->> 'ref' = 'PS-AAAA-BBBB');
  m := public.service_order_record('cs_a', 'PS-CCCC-DDDD', 9900, 'fda-food-renewal', 1, 'a@b.test', 'en', '2027-01-01T04:59:00Z', 'FDA renewal: 1 facility');
  res := res || jsonb_build_object('the same payment again: the same order', not (m ->> 'created')::boolean and m ->> 'ref' = 'PS-AAAA-BBBB');
  res := res || jsonb_build_object('one task for the team', (select count(*) = 1 from public.team_tasks where kind = 'service_order' and detail ->> 'ref' = 'PS-AAAA-BBBB'));
  m := public.service_order_by_session('cs_a');
  res := res || jsonb_build_object('the page reads no email and no details', not (m ? 'email') and (m ->> 'details')::boolean = false and m ->> 'status' = 'paid');
  res := res || jsonb_build_object('an unknown session reads nothing', public.service_order_by_session('cs_nope') is null);

  m := public.service_order_details('cs_a', '{"contact":"Ada","facilities":[{"name":"A"}]}');
  res := res || jsonb_build_object('the facilities go in, and the order is being prepared', (m ->> 'saved')::boolean and (select status = 'preparing' from public.service_orders where ref = 'PS-AAAA-BBBB'));
  m := public.service_order_details('cs_a', '{"contact":"Mallory","facilities":[]}');
  res := res || jsonb_build_object('a second send changes nothing', not (m ->> 'saved')::boolean and (select details ->> 'contact' = 'Ada' from public.service_orders where ref = 'PS-AAAA-BBBB'));
  perform public.service_order_record('cs_r', 'PS-EEEE-FFFF', 9900, 'fda-food-renewal', 1, null, 'zh', '2027-01-01T04:59:00Z', 'FDA renewal');
  update public.service_orders set status = 'refunded' where ref = 'PS-EEEE-FFFF';
  res := res || jsonb_build_object('a refunded order takes no facilities', public.service_order_details('cs_r', '{"contact":"A"}') is null);

  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    values (inst, u, 'authenticated', 'authenticated', 'someone@service.test', now(), now(), now(), '{}', '{}');
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  ok := true;
  foreach f in array array['select public.service_order_by_session(''cs_a'')', 'select public.service_order_details(''cs_a'', ''{}'')',
    'select public.service_order_record(''cs_z'', ''PS-GGGG-HHHH'', 1, ''fda-food-renewal'', 1, null, ''en'', now(), ''x'')'] loop
    begin execute f; ok := false; exception when others then ok := ok and sqlerrm ~ 'permission denied'; end;
  end loop;
  res := res || jsonb_build_object('a signed-in user can''t record or read one', ok);
  begin perform public.service_order_set('PS-AAAA-BBBB', 'done', null); ok := false; exception when others then ok := sqlerrm ~ 'Staff only'; end;
  res := res || jsonb_build_object('only staff move an order', ok);
  res := res || jsonb_build_object('nor see the table', (select count(*) = 0 from public.service_orders));
  execute 'reset role';

  raise exception 'TEST_RESULTS %', res;
end
$test$;
