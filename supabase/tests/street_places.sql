-- The kept streets (20261223160000_street_places.sql): only the server reads or writes them, and a key is a fingerprint,
-- never an address. Ends by raising TEST_RESULTS.
do $test$
declare res jsonb := '{}'::jsonb; ok boolean; k text := repeat('ab', 32);
begin
  execute 'set local role service_role';
  insert into public.street_places (key, place) values (k, '{"v":1}'), (repeat('cd', 32), null);
  update public.street_places set made_at = now() where key = k;
  res := res || jsonb_build_object('the server keeps a street, and that there is none', (select count(*) = 2 from public.street_places where key in (k, repeat('cd', 32))));
  execute 'reset role';
  begin insert into public.street_places (key) values ('41-28 Main St, Flushing'); ok := false; exception when check_violation then ok := true; end;
  res := res || jsonb_build_object('an address is never a key', ok);
  begin insert into public.street_places (key, place) values (repeat('ef', 32), '[1]'); ok := false; exception when check_violation then ok := true; end;
  res := res || jsonb_build_object('a street is an object or nothing', ok);
  execute 'set local role anon';
  begin perform 1 from public.street_places limit 1; ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a visitor can''t read them', ok);
  execute 'reset role'; execute 'set local role authenticated';
  begin perform 1 from public.street_places limit 1; ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a signed-in person can''t read them', ok);
  begin insert into public.street_places (key) values (repeat('01', 32)); ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('or write one', ok);
  execute 'reset role';
  raise exception 'TEST_RESULTS %', res;
end $test$;
