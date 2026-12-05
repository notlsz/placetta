-- Early access (20261205030000): off, anyone starts a workspace; on, a new person needs a code or the waitlist, while
-- someone already on a workspace, someone invited and the staff are never asked; codes run out, expire, ignore case,
-- and stop being checked after ten wrong ones in an hour; only staff make codes and let people in.
-- Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  inst uuid := '00000000-0000-0000-0000-000000000000';
  newbie uuid := gen_random_uuid(); second uuid := gen_random_uuid(); owner uuid := gen_random_uuid(); invitee uuid := gen_random_uuid();
  st uuid := gen_random_uuid(); waiter uuid := gen_random_uuid(); guesser uuid := gen_random_uuid();
  res jsonb := '{}'::jsonb; ok boolean; r jsonb; ws uuid; code text; i int;
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, newbie, 'authenticated', 'authenticated', 'new@early.test', now(), now(), now(), '{}', '{}'),
    (inst, second, 'authenticated', 'authenticated', 'second@early.test', now(), now(), now(), '{}', '{}'),
    (inst, owner, 'authenticated', 'authenticated', 'owner@early.test', now(), now(), now(), '{}', '{}'),
    (inst, invitee, 'authenticated', 'authenticated', 'invited@early.test', now(), now(), now(), '{}', '{}'),
    (inst, st, 'authenticated', 'authenticated', 'staff@early.test', now(), now(), now(), '{}', '{}'),
    (inst, waiter, 'authenticated', 'authenticated', 'waiter@early.test', now(), now(), now(), '{}', '{}'),
    (inst, guesser, 'authenticated', 'authenticated', 'guess@early.test', now(), now(), now(), '{}', '{}');
  insert into auth.identities (user_id, provider) values (newbie, 'email'), (second, 'email'), (owner, 'email'), (invitee, 'email'), (st, 'email'), (waiter, 'email'), (guesser, 'email');
  insert into public.staff_emails (email) values ('staff@early.test') on conflict do nothing;

  -- off (the default): a new person starts a workspace
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', owner, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  res := res || jsonb_build_object('off: the status is open', (public.access_status()->>'open')::boolean);
  ws := public.create_workspace('Owner Tea', '{}'::jsonb, true);
  res := res || jsonb_build_object('off: anyone starts a workspace', ws is not null);
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);
  insert into public.workspace_invites (workspace_id, email, role, invited_by) values (ws, 'invited@early.test', 'member', owner);

  update public.app_settings set early_access = true where id;

  -- on: a new person is held, by the screen's status and by the database itself
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', newbie, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  res := res || jsonb_build_object('on: a new person is not open', not (public.access_status()->>'open')::boolean);
  begin perform public.create_workspace('Sneaky Tea', '{}'::jsonb, true); ok := false; exception when others then ok := sqlerrm like '%early access%'; end;
  res := res || jsonb_build_object('on: the database refuses a workspace without access', ok);
  -- a customer can't make codes or read them
  begin perform public.make_access_codes(1, 1, null); ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a customer cannot make codes', ok);
  begin perform 1 from public.access_codes; ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a customer cannot read codes', ok);
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);

  -- staff (two steps) make a code good for one sign-up
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', st, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  select c into code from public.make_access_codes(1, 1, 'test') c;
  res := res || jsonb_build_object('staff make a code', code ~ '^PLC-[A-Z0-9]{4}-[A-Z0-9]{4}$');
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);

  -- the new person redeems it, written their own way; then starts a workspace
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', newbie, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  r := public.redeem_access_code(' ' || lower(code) || ' ');
  res := res || jsonb_build_object('a code is redeemed whatever its case and spaces', (r->>'ok')::boolean);
  res := res || jsonb_build_object('redeeming again is fine', (public.redeem_access_code(code)->>'ok')::boolean);
  res := res || jsonb_build_object('then the status is open', (public.access_status()->>'open')::boolean);
  res := res || jsonb_build_object('then a workspace starts', public.create_workspace('New Tea', '{}'::jsonb, true) is not null);
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);

  -- the code was good for one: a second person is told it's not valid
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', second, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  r := public.redeem_access_code(code);
  res := res || jsonb_build_object('a used-up code is refused', not (r->>'ok')::boolean and r->>'reason' = 'invalid');
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);

  -- an expired code is refused
  insert into public.access_codes (code, max_uses, expires_at) values ('PLC-OLD1-OLD1', 5, now() - interval '1 day');
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', second, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  res := res || jsonb_build_object('an expired code is refused', not (public.redeem_access_code('PLC-OLD1-OLD1')->>'ok')::boolean);
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);

  -- ten wrong codes in an hour, then the right one isn't checked
  insert into public.access_codes (code, max_uses) values ('PLC-GOOD-CODE', 5);
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', guesser, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  for i in 1..10 loop perform public.redeem_access_code('PLC-NOPE-' || lpad(i::text, 4, '0')); end loop;
  r := public.redeem_access_code('PLC-GOOD-CODE');
  res := res || jsonb_build_object('after ten wrong codes in an hour, no more are checked', not (r->>'ok')::boolean and r->>'reason' = 'too_many');
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);

  -- the waitlist: join, keep your place, see who is ahead; a customer can't let themselves in
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', waiter, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  r := public.join_waitlist('Two tea shops in Flushing', 'zh');
  res := res || jsonb_build_object('joining the waitlist works', (r->>'ok')::boolean);
  res := res || jsonb_build_object('joining again keeps the place', (public.join_waitlist(null, 'zh')->>'ok')::boolean);
  res := res || jsonb_build_object('while waiting, the status says so and stays closed', (public.access_status()->>'waitlisted')::boolean and not (public.access_status()->>'open')::boolean);
  begin perform public.let_in('waiter@early.test'); ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a customer cannot let themselves in', ok);
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);
  res := res || jsonb_build_object('the waitlist keeps the note and the language', exists (select 1 from public.waitlist where user_id = waiter and note = 'Two tea shops in Flushing' and lang = 'zh'));

  -- staff let them in; then they start
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', st, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  res := res || jsonb_build_object('staff let someone in', public.let_in('Waiter@Early.test'));
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', waiter, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  res := res || jsonb_build_object('someone let in is open', (public.access_status()->>'open')::boolean);
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);

  -- never asked: someone already on a workspace, someone invited, the staff
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', owner, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  res := res || jsonb_build_object('someone on a workspace starts another', public.create_workspace('Owner Two', '{}'::jsonb, true) is not null);
  perform set_config('request.jwt.claims', json_build_object('sub', invitee, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  res := res || jsonb_build_object('someone with an open invite is open', (public.access_status()->>'open')::boolean);
  perform set_config('request.jwt.claims', json_build_object('sub', st, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  res := res || jsonb_build_object('the staff are open', (public.access_status()->>'open')::boolean);
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);

  -- anonymous: nothing
  execute 'set local role anon';
  begin perform public.access_status(); ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('anon cannot read the status', ok);
  begin perform 1 from public.waitlist; ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('anon cannot read the waitlist', ok);
  execute 'reset role';

  -- Ops: staff see where it stands and turn it on or off; a customer, or staff without two steps, can't (20261205060000)
  update public.app_settings set early_access = false where id;
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', waiter, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.set_early_access(true); ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a customer cannot turn early access on', ok);
  begin perform public.early_access_admin(); ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a customer cannot see the waitlist', ok);
  perform set_config('request.jwt.claims', json_build_object('sub', st, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.set_early_access(true); ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('staff without two steps cannot turn it on', ok);
  perform set_config('request.jwt.claims', json_build_object('sub', st, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  ok := public.set_early_access(true);   -- its own statement: early_access_on() is stable, so it reads the statement's snapshot
  res := res || jsonb_build_object('staff turn it on', ok and public.early_access_on());
  r := public.early_access_admin();
  res := res || jsonb_build_object('staff see it on, with the last change', (r->>'on')::boolean and (r->'changed'->>'on')::boolean,
    'staff see the codes and what was redeemed', (r->>'codes')::int >= 1 and (r->>'redeemed')::int >= 1,
    'staff see who was let in, and nobody let in still waiting', (r->>'let_in')::int >= 1 and not exists (select 1 from jsonb_array_elements(r->'waiting') x where x->>'email' = 'waiter@early.test'));
  ok := public.set_early_access(false);
  res := res || jsonb_build_object('staff turn it off', not ok and not public.early_access_on());
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);
  res := res || jsonb_build_object('each turn is kept with who did it', (select count(*) from public.early_access_changes where by = st) = 2);

  update public.app_settings set early_access = false where id;
  raise exception 'TEST_RESULTS %', res;
end $test$;
