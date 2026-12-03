-- Signing records (20261203090000_signing_records.sql): signing Autopilot writes a sealed record in the same call; so
-- does turning it off; nobody can change or delete one; it outlives the workspace; a changed row no longer matches its
-- seal; receipts are owed to the signer and every owner. Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  inst uuid := '00000000-0000-0000-0000-000000000000';
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); m uuid := gen_random_uuid(); eve uuid := gen_random_uuid();
  w uuid := gen_random_uuid(); w2 uuid := gen_random_uuid();
  res jsonb := '{}'::jsonb; ok boolean; n int; v jsonb; mirror jsonb; r public.signing_records; r2 public.signing_records; rid uuid; e text;
  scope jsonb := '{"stores":["s1"],"agencies":["City of San José"],"forms":["sj-sign"]}';
  ver text := public.current_terms_version();
  ev jsonb := '{"lang":"zh-CN","opened_at":"2026-12-03T05:00:01.000Z","box_ticked_at":"2026-12-03T05:01:10.000Z","pressed_at":"2026-12-03T05:01:30.000Z","pressed_by_person":true,"box_changes":1,"time_zone":"America/New_York","stores":["Moonleaf, San José"],"junk":"<script>","statement_shown":"我已阅读并同意《申报授权书》中的“自动驾驶”部分，并有权代表本企业签署。"}';
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, a, 'authenticated', 'authenticated', 'Mei@Moonleaf.test', now() - interval '9 days', now() - interval '9 days', now(), now() - interval '1 hour', '{}', '{}'),
    (inst, b, 'authenticated', 'authenticated', 'jun@moonleaf.test', now(), now(), now(), now(), '{}', '{}'),
    (inst, m, 'authenticated', 'authenticated', 'staff@moonleaf.test', now(), now(), now(), now(), '{}', '{}'),
    (inst, eve, 'authenticated', 'authenticated', 'eve@other.test', now(), now(), now(), now(), '{}', '{}');
  insert into auth.identities (user_id, provider) values (a, 'email'), (b, 'email'), (m, 'email'), (eve, 'email');
  insert into public.workspaces (id, name, authorized_at, authorized_by, created_by, state) values
    (w, 'Moonleaf Tea', now(), a, a, '{"apps":[],"controls":{"autonomy":"usual"}}'), (w2, 'Eve Co', now(), eve, eve, '{}');
  insert into public.workspace_members (workspace_id, user_id, role) values (w, a, 'owner'), (w, b, 'owner'), (w, m, 'member'), (w2, eve, 'owner');
  insert into public.billing (workspace_id, comped) values (w, true), (w2, true);

  execute 'set local role authenticated';
  perform set_config('request.headers', '{"x-forwarded-for": "198.51.100.7, 10.0.0.1", "user-agent": "Safari test"}', true);

  /* ------------------------------ signing writes the record ------------------------------ */
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated', 'aal', 'aal1', 'session_id', 'sess-1',
    'amr', json_build_array(json_build_object('method', 'otp', 'timestamp', 1764738000)))::text, true);
  -- a refused signing leaves nothing behind
  begin perform public.autopilot_grant(w, 'Mei Lin', 'Managing Member', false, ver, scope, 100, 500, 'typed', null, ev); ok := false; exception when others then ok := true; end;
  reset role; select count(*) into n from public.signing_records where workspace_id = w; execute 'set local role authenticated';
  res := res || jsonb_build_object('an unticked box signs nothing and records nothing', ok and n = 0);

  mirror := public.autopilot_grant(w, 'Mei Lin', 'Managing Member', true, ver, scope, 100, 500, 'typed', null, ev);
  res := res || jsonb_build_object('the grant comes back with its record and seal', (mirror ->> 'record') is not null and (mirror ->> 'seal') ~ '^[0-9a-f]{64}$');
  rid := (mirror ->> 'record')::uuid;
  select * into r from public.signing_records where id = rid;
  res := res || jsonb_build_object('the signer reads their own record', r.id = rid);
  res := res || jsonb_build_object('who: the account, its email and that the email was verified', r.user_id = a and r.email = 'mei@moonleaf.test' and r.email_verified_at is not null);
  res := res || jsonb_build_object('who: owner, the session, how they signed in', r.account ->> 'role' = 'owner' and r.account ->> 'session' = 'sess-1' and r.account -> 'signed_in_by' -> 0 ->> 'method' = 'otp' and (r.account ->> 'last_sign_in_at') is not null);
  res := res || jsonb_build_object('the name and title they typed', r.signer_name = 'Mei Lin' and r.signer_title = 'Managing Member');
  res := res || jsonb_build_object('when, by the database clock in UTC', r.at ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$');
  res := res || jsonb_build_object('from where: the IP and the browser', r.ip = '198.51.100.7' and r.user_agent = 'Safari test');
  res := res || jsonb_build_object('what: the document, its version and the sentence in the language read', r.version = ver and r.document like '%Autopilot%' and r.statement = public.autopilot_statement('zh') and r.terms ->> 'authorization' = public.autopilot_authorization_text('zh'));
  res := res || jsonb_build_object('what they authorized: scope, caps, expiry', r.terms -> 'scope' -> 'forms' ->> 0 = 'sj-sign' and (r.terms ->> 'cap_per_filing')::numeric = 100 and (r.terms ->> 'cap_monthly')::numeric = 500 and (r.terms ->> 'expires_at') is not null and (r.terms -> 'box_ticked')::boolean);
  res := res || jsonb_build_object('a hash of the signature, never the signature', r.signature ->> 'kind' = 'typed' and r.signature ->> 'sha256' = encode(sha256(convert_to('Mei Lin', 'UTF8')), 'hex'));
  res := res || jsonb_build_object('each step the screen reported', r.client ->> 'box_ticked_at' = '2026-12-03T05:01:10.000Z' and r.client ->> 'pressed_at' = '2026-12-03T05:01:30.000Z' and (r.client -> 'pressed_by_person')::boolean and r.client -> 'stores' ->> 0 = 'Moonleaf, San José');
  res := res || jsonb_build_object('nothing the app doesn''t send is kept', not (r.client ? 'junk'));
  res := res || jsonb_build_object('the grant and the record point at each other', r.grant_id = (mirror ->> 'id')::uuid and r.kind = 'autopilot_signed');
  select state -> 'controls' -> 'autopilot' into v from public.workspaces where id = w;
  res := res || jsonb_build_object('the workspace''s copy carries the record', v ->> 'record' = rid::text and v ->> 'seal' = r.seal);
  v := public.signing_record_verify(rid);
  res := res || jsonb_build_object('the record matches its seal and its place in the chain', (v -> 'intact')::boolean and (v -> 'chained')::boolean);

  /* ------------------------------ who may read it ------------------------------ */
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  select count(*) into n from public.signing_records where id = rid;
  res := res || jsonb_build_object('another owner of the business reads it', n = 1);
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated')::text, true);
  select count(*) into n from public.signing_records where id = rid;
  res := res || jsonb_build_object('a member who isn''t an owner doesn''t', n = 0);
  perform set_config('request.jwt.claims', json_build_object('sub', eve, 'role', 'authenticated')::text, true);
  select count(*) into n from public.signing_records where workspace_id = w;
  begin perform public.signing_record_verify(rid); ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('another business reads nothing and can''t check it', n = 0 and ok);

  /* ------------------------------ nobody changes or deletes one ------------------------------ */
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  begin update public.signing_records set signer_name = 'Someone Else' where id = rid; ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('the signer can''t edit it', ok);
  begin delete from public.signing_records where id = rid; ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('the signer can''t delete it', ok);
  begin insert into public.signing_records (id, kind, workspace_id, at, seal) values (gen_random_uuid(), 'autopilot_signed', w, 'x', repeat('0', 64)); ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('the signer can''t write one', ok);
  reset role; execute 'set local role service_role';
  begin update public.signing_records set signer_name = 'Someone Else' where id = rid; ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('Placetta''s server can''t edit it', ok);
  begin delete from public.signing_records where id = rid; ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('Placetta''s server can''t delete it', ok);
  begin insert into public.signing_records (id, kind, workspace_id, at, seal) values (gen_random_uuid(), 'autopilot_signed', w, 'x', repeat('0', 64)); ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('Placetta''s server can''t write one by hand', ok);
  reset role;
  begin update public.signing_records set signer_name = 'Someone Else' where id = rid; ok := false; exception when others then get stacked diagnostics e = message_text; ok := e like '%append-only%'; end;
  res := res || jsonb_build_object('the database owner is refused too', ok);
  begin truncate public.signing_records; ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('it can''t be truncated', ok);

  /* ------------------------------ a changed row no longer matches ------------------------------ */
  -- what tampering underneath the trigger would look like: the same row with one field changed
  r2 := r; r2.signer_name := 'Someone Else';
  res := res || jsonb_build_object('change the name and the seal no longer matches', public.signing_seal(r2.prev_seal, r2) <> r.seal);
  r2 := r; r2.at := '2026-01-01T00:00:00.000000Z';
  res := res || jsonb_build_object('change the time and the seal no longer matches', public.signing_seal(r2.prev_seal, r2) <> r.seal);
  r2 := r; r2.terms := jsonb_set(r.terms, '{cap_monthly}', '50000');
  res := res || jsonb_build_object('change the cap and the seal no longer matches', public.signing_seal(r2.prev_seal, r2) <> r.seal);
  set local timezone = 'Asia/Shanghai';
  res := res || jsonb_build_object('the seal reads the same in any time zone', public.signing_seal(r.prev_seal, r) = r.seal);
  set local timezone = 'UTC';

  /* ------------------------------ receipts ------------------------------ */
  select count(*) into n from public.signing_receipts_due(w);
  res := res || jsonb_build_object('a receipt is owed to the signer and the other owner, not the member', n = 2
    and exists (select 1 from public.signing_receipts_due(w) d where d.to_email = 'mei@moonleaf.test') and exists (select 1 from public.signing_receipts_due(w) d where d.to_email = 'jun@moonleaf.test'));
  perform public.signing_receipt(rid, 'mei@moonleaf.test', true, 'resend msg_1');
  perform public.signing_receipt(rid, 'jun@moonleaf.test', false, '500');
  select count(*) into n from public.signing_receipts_due(w);
  res := res || jsonb_build_object('a delivered receipt is done; a failed one is tried again', n = 1 and exists (select 1 from public.signing_receipts_due(w) d where d.to_email = 'jun@moonleaf.test'));
  perform public.signing_receipt(rid, 'jun@moonleaf.test', false, '500'); perform public.signing_receipt(rid, 'jun@moonleaf.test', false, '500');
  select count(*) into n from public.signing_receipts_due(w);
  res := res || jsonb_build_object('three failures and it is left', n = 0);
  select * into r2 from public.signing_records where kind = 'receipt_sent' and ref = rid and email = 'mei@moonleaf.test';
  res := res || jsonb_build_object('the receipt is itself a sealed record naming the seal it sent', r2.terms ->> 'of_seal' = r.seal and (r2.terms -> 'delivered')::boolean and r2.prev_seal is not null);
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  begin perform public.signing_receipt(rid, 'x@y.test', true, null); ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('a customer can''t write a receipt', ok);
  begin perform public.signing_chain_check(); ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('a customer can''t walk everyone''s chain', ok);

  /* ------------------------------ turning it off ------------------------------ */
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated', 'session_id', 'sess-2')::text, true);
  perform set_config('request.headers', '{"x-forwarded-for": "203.0.113.9", "user-agent": "Chrome test"}', true);
  perform public.autopilot_revoke(w, 'revoked in Settings');
  reset role;
  select * into r2 from public.signing_records where workspace_id = w and kind = 'autopilot_revoked';
  res := res || jsonb_build_object('turning it off is recorded: who, from where, which grant', r2.user_id = b and r2.email = 'jun@moonleaf.test' and r2.ip = '203.0.113.9' and r2.grant_id = r.grant_id and r2.terms ->> 'why' = 'revoked in Settings');
  select state -> 'controls' -> 'autopilot' into v from public.workspaces where id = w;
  res := res || jsonb_build_object('the workspace''s copy keeps the signing record after it is off', v ->> 'record' = rid::text and (v ->> 'revokedAt') is not null);

  /* ------------------------------ it outlives the workspace and the account ------------------------------ */
  perform set_config('request.jwt.claims', '', true);   -- the database itself, no person
  v := public.signing_chain_check();
  res := res || jsonb_build_object('the whole chain checks out', jsonb_array_length(v -> 'broken') = 0 and (v ->> 'records')::int >= 6);
  delete from public.workspaces where id = w;
  select count(*) into n from public.autopilot_grants where workspace_id = w;
  res := res || jsonb_build_object('deleting the workspace takes the grant with it', n = 0);
  select * into r2 from public.signing_records where id = rid;
  res := res || jsonb_build_object('the signing record stays, with the business''s name', r2.id = rid and r2.business = 'Moonleaf Tea' and r2.seal = r.seal);
  delete from auth.users where id = a;
  select count(*) into n from public.signing_records where id = rid and email = 'mei@moonleaf.test';
  res := res || jsonb_build_object('and stays after the account is deleted', n = 1);
  v := public.signing_chain_check();
  res := res || jsonb_build_object('and the chain still checks out', jsonb_array_length(v -> 'broken') = 0);

  /* ------------------------------ the old ten-argument call ------------------------------ */
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', eve, 'role', 'authenticated')::text, true);
  mirror := public.autopilot_grant(w2, 'Eve Park', null, true, ver, scope, 100, 500, 'typed', null);
  reset role;
  select * into r2 from public.signing_records where id = (mirror ->> 'record')::uuid;
  res := res || jsonb_build_object('a page loaded before the change still signs and gets a record', r2.kind = 'autopilot_signed' and r2.statement = public.autopilot_statement('en') and r2.client = '{}'::jsonb);
  select count(*) into n from pg_proc where proname = 'autopilot_grant';
  res := res || jsonb_build_object('there is one autopilot_grant, not two', n = 1);

  raise exception 'TEST_RESULTS %', res;
end
$test$;
