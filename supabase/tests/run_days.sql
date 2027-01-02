-- A store's days for its forecast (20270101090000_run_days.sql): a member keeps and reads them, a viewer only reads, another
-- workspace sees nothing, and a row that isn't a day is left out. Ends by raising TEST_RESULTS.
do $test$
declare res jsonb := '{}'::jsonb; ok boolean; inst uuid := '00000000-0000-0000-0000-000000000000'; o uuid := gen_random_uuid(); vw uuid := gen_random_uuid(); eve uuid := gen_random_uuid(); w uuid := gen_random_uuid(); w2 uuid := gen_random_uuid();
  pw jsonb := jsonb_build_object('amr', jsonb_build_array(jsonb_build_object('method', 'password', 'timestamp', 1))); n integer; r public.run_days; d text := (current_date - 1)::text; d2 text := (current_date - 2)::text;
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, o, 'authenticated', 'authenticated', 'owner@run.test', now(), now(), now(), '{}', '{}'), (inst, vw, 'authenticated', 'authenticated', 'viewer@run.test', now(), now(), now(), '{}', '{}'), (inst, eve, 'authenticated', 'authenticated', 'eve@run.test', now(), now(), now(), '{}', '{}');
  insert into auth.identities (user_id, provider) values (o, 'email'), (vw, 'email'), (eve, 'email');
  insert into public.workspaces (id, name, authorized_at, authorized_by, created_by, state) values (w, 'Run Tea', now(), o, o, '{}'), (w2, 'Other', now(), eve, eve, '{}');
  insert into public.workspace_members (workspace_id, user_id, role) values (w, o, 'owner'), (w, vw, 'viewer'), (w2, eve, 'owner');
  insert into public.billing (workspace_id, comped) values (w, true), (w2, true);

  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', (jsonb_build_object('sub', o, 'role', 'authenticated', 'aal', 'aal1') || pw)::text, true);
  n := public.run_days_keep(w, 's1', 'sales', 'file', jsonb_build_array(jsonb_build_object('day', d, 'n', 412, 'unit', 'guests', 'hours', to_jsonb(array_fill(2, array[24])), 'items', jsonb_build_object('Roll', 80)), jsonb_build_object('day', d, 'n', 9), jsonb_build_object('day', '2026-13-40', 'n', 1), jsonb_build_object('day', d2, 'n', '-4'), jsonb_build_object('day', d2, 'n', 300.5, 'hours', jsonb_build_array(1, 2), 'items', '[]'::jsonb), jsonb_build_object('day', '2019-01-01', 'n', 5)));
  select * into r from public.run_days x where x.workspace_id = w and x.day = d2::date;
  res := res || jsonb_build_object('two days are kept of six rows', n = 2, 'hours that aren''t a day''s are left out', r.hours is null and r.items = '{}'::jsonb and r.n = 300.5 and r.unit = 'orders');
  n := public.run_days_keep(w, 's1', 'sales', 'square', jsonb_build_array(jsonb_build_object('day', d, 'n', 430))); select * into r from public.run_days x where x.workspace_id = w and x.day = d::date;
  res := res || jsonb_build_object('a day is written over, not twice', n = 1 and r.n = 430 and r.source = 'square' and (select count(*) from public.run_days x where x.workspace_id = w) = 2);
  perform public.run_days_keep(w, 's1', 'door', 'door', jsonb_build_array(jsonb_build_object('day', d, 'n', 501, 'unit', 'guests'))); res := res || jsonb_build_object('who walked in stands beside what was sold', (select count(*) from public.run_days x where x.workspace_id = w and x.day = d::date) = 2);
  begin perform public.run_days_keep(w, 's1', 'sales', 'guess', jsonb_build_array(jsonb_build_object('day', d, 'n', 1))); ok := false; exception when check_violation then ok := true; end; res := res || jsonb_build_object('only from where it says it can come', ok);
  begin perform public.run_days_keep(w, 's1', 'sales', 'file', '{"day":"x"}'); ok := false; exception when others then ok := sqlstate = '22023'; end; res := res || jsonb_build_object('and only a list', ok);
  begin insert into public.run_days (workspace_id, store_id, day, kind, n, unit, source) values (w, 's1', d2::date, 'door', 1, 'guests', 'door'); ok := false; exception when insufficient_privilege then ok := true; end; res := res || jsonb_build_object('nobody writes past the check', ok);

  perform set_config('request.jwt.claims', (jsonb_build_object('sub', vw, 'role', 'authenticated', 'aal', 'aal1') || pw)::text, true);
  begin perform public.run_days_keep(w, 's1', 'sales', 'file', '[]'); ok := false; exception when insufficient_privilege then ok := true; end; res := res || jsonb_build_object('a viewer reads and doesn''t write', ok and (select count(*) from public.run_days) = 3);
  perform set_config('request.jwt.claims', (jsonb_build_object('sub', eve, 'role', 'authenticated', 'aal', 'aal1') || pw)::text, true);
  begin perform public.run_days_keep(w, 's1', 'sales', 'file', '[]'); ok := false; exception when insufficient_privilege then ok := true; end; res := res || jsonb_build_object('another workspace sees and writes nothing', ok and (select count(*) from public.run_days) = 0);
  begin perform public.run_days_forget(w, 's1'); ok := false; exception when insufficient_privilege then ok := true; end; res := res || jsonb_build_object('nor deletes', ok);
  perform set_config('request.jwt.claims', (jsonb_build_object('sub', o, 'role', 'authenticated', 'aal', 'aal1') || pw)::text, true); n := public.run_days_forget(w, 's1'); res := res || jsonb_build_object('an owner can have them all gone', n = 3 and (select count(*) from public.run_days) = 0);
  execute 'reset role'; raise exception 'TEST_RESULTS %', res;
end $test$;
