-- The proposal room (20261229090000_rfp_room.sql): only an account proven to hold an @placetta.com address reads a row or
-- gets a code, whatever its email says. New accounts here are confirmed without a mail (as the live project is set), so
-- every impostor below has a "confirmed" email. Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  inst uuid := '00000000-0000-0000-0000-000000000000'; res jsonb := '{}'::jsonb; ok boolean; t text; n int; q text; who record; leaks text[] := '{}';
  adm uuid := '97793ae9-ccce-48b2-9c8c-83e2cd600992'; jim uuid := gen_random_uuid(); eve uuid := gen_random_uuid(); imp uuid := gen_random_uuid(); b uuid := gen_random_uuid();
  bad text[] := array['eve@gmail.test', 'jim@placetta.com.evil.test', 'jim@placetta.co', 'jim@xplacetta.com', 'jim@sub.placetta.com', 'jim@placett' || chr(1072) || '.com', 'jim@evil.test@placetta.com', 'jim@placetta.com ', '"jim@evil.test"@placetta.com', 'j' || chr(1110) || 'm@placetta.com'];
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, adm, 'authenticated', 'authenticated', 'admin@placetta.com', now(), now(), now(), '{}', '{}'),
    (inst, jim, 'authenticated', 'authenticated', 'jim.lau@placetta.com', now(), now(), now(), '{}', '{}'),
    (inst, imp, 'authenticated', 'authenticated', 'ceo@placetta.com', now(), now(), now(), '{}', '{}'),
    (inst, eve, 'authenticated', 'authenticated', 'eve@gmail.test', now(), now(), now(), '{}', '{}');
  -- what the migration does for the founder's account on the live project
  insert into public.rfp_people (user_id, email, how) values (adm, 'admin@placetta.com', 'named by the founder');
  insert into public.rfp_bids (id, title, stage) values (b, 'Permit services', 'read');
  insert into public.rfp_docs (bid_id, letter, name, pages) values (b, 'A', 'rfp.pdf', '["one"]');
  insert into public.rfp_items (bid_id, letter, page, quote, say, kind) values (b, 'A', 1, 'one', 'one', 'submit');
  insert into public.rfp_parts (bid_id, n, heading) values (b, 1, 'Cover letter');
  insert into public.rfp_facts (kind, say, source) values ('company', 'A fact about Placetta', 'test');
  insert into public.rfp_calls (bid_id, stage) values (b, 'read');

  res := res || jsonb_build_object('the real domain fits', public.rfp_address('jim.lau@placetta.com') and public.rfp_address('ADMIN@Placetta.com'));
  select bool_and(not public.rfp_address(x)) into ok from unnest(bad) x;
  res := res || jsonb_build_object('no look-alike address fits', ok);
  res := res || jsonb_build_object('standing: the founder''s account is in', public.rfp_standing(adm, 'aal1') = 'in');
  res := res || jsonb_build_object('a confirmed placetta.com address nobody proved is asked for proof, not let in', public.rfp_standing(imp, 'aal1') = 'prove');
  res := res || jsonb_build_object('an outside account is told no', public.rfp_standing(eve, 'aal1') = 'no');
  res := res || jsonb_build_object('no account is told no', public.rfp_standing(gen_random_uuid(), 'aal2') = 'no' and public.rfp_standing(null, null) = 'no');

  -- codes: only for a placetta.com address; five tries; the newest one; once
  res := res || jsonb_build_object('an outside account gets no code', public.rfp_code_new(eve, 'aal1', 'h') is null);
  res := res || jsonb_build_object('the code goes to the account''s own address', public.rfp_code_new(imp, 'aal1', 'right') = 'ceo@placetta.com');
  for i in 1..5 loop ok := public.rfp_code_check(imp, 'aal1', 'wrong' || i); end loop;
  res := res || jsonb_build_object('after five wrong tries the right code is refused too', not ok and not public.rfp_code_check(imp, 'aal1', 'right') and public.rfp_standing(imp, 'aal1') = 'prove');
  perform public.rfp_code_new(imp, 'aal1', 'two'); perform public.rfp_code_new(imp, 'aal1', 'three');
  res := res || jsonb_build_object('three codes an hour', public.rfp_code_new(imp, 'aal1', 'four') is null);
  res := res || jsonb_build_object('only the newest code counts', not public.rfp_code_check(imp, 'aal1', 'two'));
  update public.rfp_codes set made_at = made_at - interval '11 minutes' where user_id = imp;
  res := res || jsonb_build_object('a code lasts ten minutes', not public.rfp_code_check(imp, 'aal1', 'three'));
  perform public.rfp_code_new(jim, 'aal1', 'mine');
  res := res || jsonb_build_object('another account can''t use it', not public.rfp_code_check(imp, 'aal1', 'mine'));
  ok := public.rfp_code_check(jim, 'aal1', 'mine');
  res := res || jsonb_build_object('the right code lets the account in', ok and public.rfp_standing(jim, 'aal1') = 'in');
  res := res || jsonb_build_object('and works once', not public.rfp_code_check(jim, 'aal1', 'mine'));

  -- an account that changes its email is out at once, and one that changes to a placetta.com address isn't in
  update auth.users set email = 'jim@gmail.test' where id = jim;
  res := res || jsonb_build_object('an account that leaves the address is out', public.rfp_standing(jim, 'aal1') = 'no');
  update auth.users set email = 'admin2@placetta.com' where id = eve;
  res := res || jsonb_build_object('an account that takes a placetta.com address is not in', public.rfp_standing(eve, 'aal1') = 'prove');
  update auth.users set email = 'eve@gmail.test' where id = eve; update auth.users set email = 'jim.lau@placetta.com' where id = jim;
  update public.rfp_people set removed_at = now() where user_id = jim;
  res := res || jsonb_build_object('someone taken off stays off', public.rfp_standing(jim, 'aal1') = 'no' and public.rfp_code_new(jim, 'aal1', 'x') is null);
  insert into auth.mfa_factors (id, user_id, status, factor_type, created_at, updated_at) values (gen_random_uuid(), adm, 'verified', 'totp', now(), now());
  res := res || jsonb_build_object('with two-step on, a session without it waits', public.rfp_standing(adm, 'aal1') = 'two_step' and public.rfp_standing(adm, 'aal2') = 'in');
  delete from auth.mfa_factors where user_id = adm;

  -- what each reads: the room's people everything, everyone else nothing, and nobody writes
  for who in select * from (values (adm, 'authenticated', 1), (imp, 'authenticated', 0), (eve, 'authenticated', 0), (jim, 'authenticated', 0), (null::uuid, 'anon', 0)) v(id, role, want) loop
    perform set_config('request.jwt.claims', jsonb_strip_nulls(jsonb_build_object('sub', who.id, 'role', who.role, 'aal', 'aal1', 'email', 'admin@placetta.com'))::text, true);
    execute format('set local role %I', who.role);
    foreach t in array array['rfp_facts', 'rfp_bids', 'rfp_docs', 'rfp_items', 'rfp_parts', 'rfp_calls'] loop
      begin execute format('select count(*) from public.%I', t) into n; exception when insufficient_privilege then n := 0; end;
      if (n > 0) <> (who.want = 1) then leaks := leaks || format('%s reads %s of %s', coalesce(who.id::text, 'anon'), n, t); end if;
    end loop;
    foreach q in array array['select * from public.rfp_people', 'select * from public.rfp_codes', 'insert into public.rfp_people (user_id, email, how) values (''' || eve || ''', ''eve@gmail.test'', ''mailed code'')',
        'update public.rfp_bids set title = ''x''', 'delete from public.rfp_bids', 'insert into public.rfp_facts (kind, say) values (''client'', ''made up'')', 'update public.rfp_facts set state = ''confirmed''',
        'select public.rfp_standing(''' || adm || ''', ''aal1'')', 'select public.rfp_code_new(''' || imp || ''', ''aal1'', ''x'')', 'select public.rfp_code_check(''' || imp || ''', ''aal1'', ''x'')', 'select public.rfp_kick(''' || b || ''')', 'select * from public.rfp_take(''' || b || ''')', 'select public.rfp_sweep()'] loop
      begin execute q; leaks := leaks || format('%s ran: %s', coalesce(who.id::text, 'anon'), left(q, 50)); exception when insufficient_privilege then null; end;
    end loop;
    reset role;
  end loop;
  if array_length(leaks, 1) > 0 then raise notice 'leaks: %', leaks; end if;
  res := res || jsonb_build_object('only the room''s people read it, and nobody writes to it or lets anybody in', coalesce(array_length(leaks, 1), 0) = 0);

  -- one step at a time
  select count(*) into n from public.rfp_take(b);
  res := res || jsonb_build_object('a step is taken once', n = 1 and not exists (select 1 from public.rfp_take(b)));
  begin insert into public.rfp_facts (kind, say, state) values ('client', 'We serve everybody', 'confirmed'); ok := false; exception when check_violation then ok := true; end;
  res := res || jsonb_build_object('a fact is confirmed by somebody, or it isn''t', ok);
  raise exception 'TEST_RESULTS %', res;
end
$test$;
