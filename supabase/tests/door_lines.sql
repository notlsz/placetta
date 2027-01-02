-- The line outside a store before it opens (20261231233000_door_lines.sql): an owner opens one and keeps it; a phone has one place
-- and keeps it; numbers never repeat or skip; nobody reaches the tables. Ends by raising TEST_RESULTS.
do $test$
declare res jsonb := '{}'::jsonb; ok boolean; inst uuid := '00000000-0000-0000-0000-000000000000'; o uuid := gen_random_uuid(); vw uuid := gen_random_uuid(); eve uuid := gen_random_uuid(); w uuid := gen_random_uuid(); w2 uuid := gen_random_uuid();
  pw jsonb := jsonb_build_object('amr', jsonb_build_array(jsonb_build_object('method', 'password', 'timestamp', 1))); j jsonb; c text; h text; i integer;
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, o, 'authenticated', 'authenticated', 'owner@line.test', now(), now(), now(), '{}', '{}'), (inst, vw, 'authenticated', 'authenticated', 'viewer@line.test', now(), now(), now(), '{}', '{}'), (inst, eve, 'authenticated', 'authenticated', 'eve@line.test', now(), now(), now(), '{}', '{}');
  insert into auth.identities (user_id, provider) values (o, 'email'), (vw, 'email'), (eve, 'email');
  insert into public.workspaces (id, name, authorized_at, authorized_by, created_by, state) values (w, 'Line Tea', now(), o, o, '{}'), (w2, 'Other', now(), eve, eve, '{}');
  insert into public.workspace_members (workspace_id, user_id, role) values (w, o, 'owner'), (w, vw, 'viewer'), (w2, eve, 'owner');
  insert into public.billing (workspace_id, comped) values (w, true), (w2, true);

  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', (jsonb_build_object('sub', o, 'role', 'authenticated', 'aal', 'aal1') || pw)::text, true);
  res := res || jsonb_build_object('keeping one that was never opened makes nothing', public.door_line_keep(w, 's1', '{"name":"Line Tea"}') is null);
  j := public.door_line_keep(w, 's1', '{"open":true,"name":"Line   Tea <b>https://x.co","name_zh":"排队奶茶","place":"San Jose","opens":"2027-04","way":"cafe","sign":2,"paper":18,"gift":"A free topping for the first 50"}'); c := j ->> 'code';
  res := res || jsonb_build_object('an owner opens one', c ~ '^[a-hjkmnp-z2-9]{7}$' and (j ->> 'total')::int = 0 and not (j ? 'workspace_id'), 'a name is words, never markup or an address', j ->> 'name' = 'Line Tea b x.co', 'it has its month, its look and its paper', j ->> 'opens' = '2027-04' and j ->> 'way' = 'cafe' and (j ->> 'sign')::int = 2 and (j ->> 'paper')::int = 18);
  j := public.door_line_keep(w, 's1', '{"open":true,"name":"Line Tea","opens":"2027-04-17","paper":"900"}');
  res := res || jsonb_build_object('opened again it is the same one', j ->> 'code' = c, 'and what wasn''t said stays', j ->> 'gift' = 'A free topping for the first 50' and j ->> 'opens' = '2027-04-17' and (j ->> 'paper')::int = 100);
  j := public.door_line_keep(w, 's1', '{"opens":"soon","way":"castle","sign":"9","paper":"40"}'); res := res || jsonb_build_object('what can''t be read changes nothing', j ->> 'opens' = '2027-04-17' and j ->> 'way' = 'cafe' and (j ->> 'sign')::int = 2 and (j ->> 'paper')::int = 40);
  begin perform 1 from public.door_lines limit 1; ok := false; exception when insufficient_privilege then ok := true; end; res := res || jsonb_build_object('a signed-in person can''t read the table', ok);
  begin perform public.door_line_join(c, repeat('a', 64)); ok := false; exception when insufficient_privilege then ok := true; end; res := res || jsonb_build_object('or get in line past the server', ok);
  perform set_config('request.jwt.claims', (jsonb_build_object('sub', vw, 'role', 'authenticated', 'aal', 'aal1') || pw)::text, true);
  begin perform public.door_line_keep(w, 's1', '{"shut":true}'); ok := false; exception when insufficient_privilege then ok := true; end; res := res || jsonb_build_object('a viewer changes nothing', ok, 'but sees it', jsonb_array_length(public.door_lines_mine(w)) = 1);
  perform set_config('request.jwt.claims', (jsonb_build_object('sub', eve, 'role', 'authenticated', 'aal', 'aal1') || pw)::text, true);
  begin perform public.door_lines_mine(w); ok := false; exception when insufficient_privilege then ok := true; end; res := res || jsonb_build_object('another workspace doesn''t', ok);
  begin perform public.door_line_keep(w, 's1', '{"open":true}'); ok := false; exception when insufficient_privilege then ok := true; end; res := res || jsonb_build_object('and can''t open one here', ok);

  execute 'reset role'; execute 'set local role service_role';
  for i in 1..5 loop h := encode(sha256(convert_to('phone' || i, 'utf8')), 'hex'); j := public.door_line_join(c, h, case when i = 3 then 2 when i = 4 then 9 end); end loop;
  res := res || jsonb_build_object('five phones are one to five', (select array_agg(n order by n) from public.door_places where code = c) = array[1, 2, 3, 4, 5] and (select total from public.door_lines where code = c) = 5,
    'who brought whom is kept, only if it could be', (select brought_by from public.door_places where code = c and n = 3) = 2 and (select brought_by from public.door_places where code = c and n = 4) is null);
  j := public.door_line_join(c, encode(sha256(convert_to('phone2', 'utf8')), 'hex')); res := res || jsonb_build_object('a phone that comes back has the place it had', (j ->> 'n')::int = 2 and not (j ->> 'new')::boolean and (select total from public.door_lines where code = c) = 5);
  res := res || jsonb_build_object('no such line is nobody''s place', public.door_line_join('zzzzzzz', h) is null);
  begin insert into public.door_places (code, n, who) values (c, 9, 'the word itself'); ok := false; exception when check_violation then ok := true; end; res := res || jsonb_build_object('a phone''s word is never kept as it is', ok);

  execute 'reset role'; execute 'set local role authenticated'; perform set_config('request.jwt.claims', (jsonb_build_object('sub', o, 'role', 'authenticated', 'aal', 'aal1') || pw)::text, true);
  j := public.door_lines_mine(w, now() - interval '1 hour') -> 0; res := res || jsonb_build_object('the owner sees how many, and how many since', (j ->> 'total')::int = 5 and (j ->> 'since')::int = 5 and not (j ? 'workspace_id'));
  perform public.door_line_keep(w, 's1', '{"shut":true}'); execute 'reset role'; execute 'set local role service_role';
  res := res || jsonb_build_object('closed, nobody new gets in', public.door_line_join(c, repeat('b', 64)) is null, 'and who was in it still is', (public.door_line_join(c, h) ->> 'n')::int = 5);
  execute 'reset role'; execute 'set local role anon';
  begin perform public.door_lines_mine(w); ok := false; exception when insufficient_privilege then ok := true; end; res := res || jsonb_build_object('a visitor asks the database nothing', ok);
  execute 'reset role'; delete from public.workspaces where id = w; res := res || jsonb_build_object('it goes with its workspace', not exists (select 1 from public.door_lines where code = c) and not exists (select 1 from public.door_places where code = c));
  raise exception 'TEST_RESULTS %', res;
end $test$;
