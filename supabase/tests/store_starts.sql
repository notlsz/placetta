-- The store plan paid before an account (20261224010000_store_starts.sql): kept once, opened once, only by an owner, only
-- in a workspace without a plan, never by a signed-in user directly. Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  res jsonb := '{}'::jsonb; ok boolean; m jsonb; w1 uuid; w2 uuid; w3 uuid;
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid(); inst uuid := '00000000-0000-0000-0000-000000000000';
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, a, 'authenticated', 'authenticated', 'owner@starts.test', now(), now(), now(), '{}', '{}'), (inst, b, 'authenticated', 'authenticated', 'other@starts.test', now(), now(), now(), '{}', '{}');
  insert into public.workspaces(name, state, authorized_at, authorized_by, created_by) values ('One', '{}', now(), a, a) returning id into w1;
  insert into public.workspaces(name, state, authorized_at, authorized_by, created_by) values ('Two', '{}', now(), b, b) returning id into w2;
  insert into public.workspaces(name, state, authorized_at, authorized_by, created_by) values ('Three', '{}', now(), a, a) returning id into w3;
  insert into public.workspace_members(workspace_id, user_id, role) values (w1, a, 'owner'), (w1, b, 'admin'), (w2, b, 'owner'), (w3, a, 'owner');
  insert into public.billing(workspace_id) values (w1), (w2), (w3) on conflict do nothing;

  m := public.store_start_record('cs_test_startone', 'sub_one', 'cus_one', 'Owner@Starts.test', 3, 'year', 'Milk tea shop in Los Angeles', 'en', 536400);
  res := res || jsonb_build_object('a paid plan is kept, with one task for the team', (m ->> 'created')::boolean
    and (select count(*) = 1 from public.team_tasks where dedupe = 'start:cs_test_startone' and done_at is null));
  m := public.store_start_record('cs_test_startone', 'sub_one', 'cus_one', 'owner@starts.test', 3, 'year', 'x', 'en', 536400);
  res := res || jsonb_build_object('told twice, kept once', not (m ->> 'created')::boolean and (select count(*) = 1 from public.store_starts where subscription_id = 'sub_one'));
  m := public.store_start_by_session('cs_test_startone');
  res := res || jsonb_build_object('its link says what was bought', m ->> 'state' = 'paid' and (m ->> 'stores')::int = 3 and m ->> 'line' = 'Milk tea shop in Los Angeles' and m ->> 'email' = 'owner@starts.test');
  res := res || jsonb_build_object('an unknown link: nothing', public.store_start_by_session('cs_test_nothing') is null and public.store_start_claim('cs_test_nothing', w1, a) ->> 'code' = 'unknown');

  res := res || jsonb_build_object('an admin of the workspace can''t open it there', public.store_start_claim('cs_test_startone', w1, b) ->> 'code' = 'not_owner');
  res := res || jsonb_build_object('nor someone outside it', public.store_start_claim('cs_test_startone', w2, a) ->> 'code' = 'not_owner');
  m := public.store_start_claim('cs_test_startone', w1, a);
  res := res || jsonb_build_object('the owner opens it', (m ->> 'ok')::boolean and m ->> 'subscription' = 'sub_one' and (select claimed_by = a and workspace_id = w1 from public.store_starts where subscription_id = 'sub_one'));
  res := res || jsonb_build_object('the stores paid for are kept on the bill', (select stores_bought = 3 from public.billing where workspace_id = w1));
  res := res || jsonb_build_object('the team''s task closes', (select done_at is not null from public.team_tasks where dedupe = 'start:cs_test_startone'));
  res := res || jsonb_build_object('asked again by the same workspace: the same answer', (public.store_start_claim('cs_test_startone', w1, a) ->> 'ok')::boolean);
  res := res || jsonb_build_object('no second workspace can have it', public.store_start_claim('cs_test_startone', w2, b) ->> 'code' = 'opened' and public.store_start_claim('cs_test_startone', w3, a) ->> 'code' = 'opened');
  -- its workspace is deleted: the plan isn't up for grabs again
  update public.store_starts set workspace_id = null where subscription_id = 'sub_one';
  res := res || jsonb_build_object('nor after that workspace is gone', public.store_start_claim('cs_test_startone', w3, a) ->> 'code' = 'opened');

  perform public.store_start_record('cs_test_starttwo', 'sub_two', 'cus_two', null, 1, 'month', '', 'zh', 17900);
  update public.billing set subscription_id = 'sub_other', subscription_status = 'active' where workspace_id = w2;
  res := res || jsonb_build_object('a workspace with a plan can''t take a second', public.store_start_claim('cs_test_starttwo', w2, b) ->> 'code' = 'already_subscribed');
  update public.billing set subscription_status = 'canceled' where workspace_id = w2;
  res := res || jsonb_build_object('one whose plan ended can', (public.store_start_claim('cs_test_starttwo', w2, b) ->> 'ok')::boolean);
  perform public.store_start_ended('sub_two');
  res := res || jsonb_build_object('an opened plan that ends later is its workspace''s to know', (select ended_at is null from public.store_starts where subscription_id = 'sub_two'));

  perform public.store_start_record('cs_test_startthree', 'sub_three', 'cus_three', 'c@starts.test', 1, 'year', '', 'en', 178800);
  perform public.store_start_ended('sub_three');
  res := res || jsonb_build_object('canceled before it was opened: it opens nothing', public.store_start_claim('cs_test_startthree', w3, a) ->> 'code' = 'ended' and public.store_start_by_session('cs_test_startthree') ->> 'state' = 'ended');

  -- the way to a payment, read from the website's own events: people, not presses (site_store_funnel_daily)
  insert into public.site_events(session, visitor, path, name, label, data) values
    ('funnel-s1', 'funnel-v1', '/', 'page_plan_shown', null, null), ('funnel-s1', 'funnel-v1', '/start', 'start_view', null, null), ('funnel-s2', 'funnel-v1', '/start', 'start_view', null, null),
    ('funnel-s1', 'funnel-v1', '/start', 'start_agreed', null, null), ('funnel-s1', 'funnel-v1', '/start', 'start_pay', null, null), ('funnel-s1', 'funnel-v1', '/start', 'start_pay', null, null),
    ('funnel-s3', null, '/start', 'start_view', null, null), ('funnel-s1', 'funnel-v1', '/paid/store_start', 'purchase', 'store_start', '{"usd": 1788}'), ('funnel-s4', null, '/paid/visa', 'purchase', 'visa', '{"usd": 49}');
  res := res || jsonb_build_object('the funnel counts people, and only store plans as paid', (select (saw_their_plan, opened_pay_page, agreed_to_terms, pressed_pay, paid, paid_usd) = (1::bigint, 2::bigint, 1::bigint, 1::bigint, 1::bigint, 1788::numeric)
    from public.site_store_funnel_daily where day = now()::date));

  -- two more columns (20261224040000_paid_is_let_in.sql): who saw their plan in the app, and who left Stripe unpaid
  insert into public.site_events(session, visitor, path, name, label, data) values ('funnel-s5', 'funnel-v5', '/app/', 'plan_shown', null, null), ('funnel-s5', 'funnel-v5', '/app/', 'plan_shown', null, null),
    ('funnel-s6', null, '/left/store_start', 'checkout_left', 'store_start', '{"usd": 1788}'), ('funnel-s7', null, '/left/visa', 'checkout_left', 'visa', '{"usd": 49}');
  res := res || jsonb_build_object('the funnel counts who saw their plan in the app, and the store plans left at Stripe', (select (saw_plan_in_app, left_stripe_unpaid) = (1::bigint, 1::bigint) from public.site_store_funnel_daily where day = now()::date));
  res := res || jsonb_build_object('someone who left Stripe is no visit of the website, and people are the sessions with a press in them', (select checkouts_left = 2 and people = 0 and sessions = (select count(distinct session) from public.site_events where at::date = now()::date and name not in ('purchase', 'checkout_left')) from public.site_kpi_daily where day = now()::date));

  -- early access is on: the checkout they paid is the code. A stranger, an unknown checkout, one that ended and one opened already are not
  update public.app_settings set early_access = true where id;
  perform public.store_start_record('cs_test_startfour', 'sub_four', 'cus_four', 'late@starts.test', 1, 'year', '', 'en', 178800);
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values (inst, c, 'authenticated', 'authenticated', 'late@starts.test', now(), now(), now(), '{}', '{}');
  execute 'set local role authenticated'; perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true);
  ok := not public.store_start_admit('cs_test_nothing') and not public.store_start_admit(null) and not public.store_start_admit('cs_test_startone') and not public.store_start_admit('cs_test_startthree') and not (public.access_status() ->> 'open')::boolean;
  ok := ok and public.store_start_admit('cs_test_startfour');
  ok := ok and (public.access_status() ->> 'open')::boolean;   -- its own statement: a status read beside the grant sees the moment before it
  execute 'reset role';
  res := res || jsonb_build_object('early access lets in someone who paid, by their own checkout, and nobody else', ok);
  execute 'set local role anon'; perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  begin perform public.store_start_admit('cs_test_startfour'); ok := false; exception when others then ok := sqlerrm ~ 'permission denied'; end;
  execute 'reset role';
  res := res || jsonb_build_object('nobody signed out can ask', ok);

  -- nobody signed in can read or call any of it: only the server's functions, with the service role
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  begin perform public.store_start_claim('cs_test_startone', w3, a); ok := false; exception when others then ok := sqlerrm ~ 'permission denied'; end;
  begin perform public.store_start_by_session('cs_test_startone'); ok := false; exception when others then ok := ok and sqlerrm ~ 'permission denied'; end;
  begin perform 1 from public.store_starts; ok := false; exception when others then ok := ok and sqlerrm ~ 'permission denied'; end;
  begin perform 1 from public.site_store_funnel_daily; ok := false; exception when others then ok := ok and sqlerrm ~ 'permission denied'; end;
  begin update public.billing set stores_bought = 9 where workspace_id = w3; ok := ok and not found; exception when others then null; end;
  execute 'reset role';
  res := res || jsonb_build_object('a signed-in user can''t read, call or change any of it', ok);

  raise exception 'TEST_RESULTS %', res;
end
$test$;
