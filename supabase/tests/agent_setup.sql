-- Agents set up an account (migration 20261219090000_agent_setup): an AI agent's plan waits as a pending start sent to
-- the owner's email, and only the person signed in with that email can claim it, with no phone linked. Run with
-- scripts/test-db.sh.
do $test$
declare
  owner uuid := gen_random_uuid(); other uuid := gen_random_uuid();
  res jsonb := '{}'::jsonb; ok boolean; j jsonb; wid uuid; k text := 'test-monitor-key';
  inst uuid := '00000000-0000-0000-0000-000000000000';
  exp7 bigint := floor(extract(epoch from now() + interval '7 days'));
  st jsonb := '{"business": {"en": "Lucky Leaf Tea", "zh": "Lucky Leaf Tea"}, "goal": {"en": "", "zh": ""}, "apps": [], "stores": [{"id": "flushing", "apps": [], "stage": "opening"}]}';
  tok text;
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, owner, 'authenticated', 'authenticated', 'Owner@LuckyLeaf.test', now(), now(), now(), '{}', '{}'),
    (inst, other, 'authenticated', 'authenticated', 'someone@else.test', now(), now(), now(), '{}', '{}');
  update vault.secrets set secret = k where name = 'monitor_key';
  tok := 'AgentSetup.' || exp7 || '.' || left(translate(rtrim(encode(extensions.hmac('text-start|AgentSetup|' || exp7, k, 'sha256'), 'base64'), '='), '+/', '-_'), 16);

  insert into public.text_starts (id, channel, handle, lang, tz, what, place, name, state, permits, agent, expires_at)
  values ('AgentSetup', 'agent', 'mail:owner@luckyleaf.test', 'en', 'America/New_York', 'Bubble tea shop', 'Flushing, NY', 'Lucky Leaf Tea', st, 9, 'Example agent', to_timestamp(exp7));

  begin
    insert into public.text_starts (id, channel, handle, lang, tz, what, place, name, state, expires_at)
    values ('AgentBadXx', 'agent', 'mail:not an email', 'en', 'America/New_York', 'Cafe', 'Austin, TX', 'Cafe', st, to_timestamp(exp7));
    ok := false;
  exception when check_violation then ok := true; end;
  res := res || jsonb_build_object('an agent start needs a real email as its handle', ok);
  begin
    insert into public.text_starts (id, channel, handle, lang, tz, what, place, name, state, expires_at)
    values ('SmsMailXxx', 'sms', 'mail:a@b.co', 'en', 'America/New_York', 'Cafe', 'Austin, TX', 'Cafe', st, to_timestamp(exp7));
    ok := false;
  exception when check_violation then ok := true; end;
  res := res || jsonb_build_object('only an agent start is sent to an email', ok);

  execute 'set local role anon';
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  j := public.text_start_peek(tok);
  res := res || jsonb_build_object('the link says an agent set it up and where it was sent, masked',
    j->>'status' = 'ok' and j->>'channel' = 'agent' and j->>'agent' = 'Example agent' and j->>'email_hint' = 'o•••@luckyleaf.test'
    and j->>'phone_last4' is null and not j::text like '%owner@%');
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);

  -- someone signed in with another email can't approve it, and it stays open for the owner
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', other, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.text_start_claim(tok, true); ok := false; exception when others then ok := sqlerrm like '%start_email%'; end;
  res := res || jsonb_build_object('another account can''t approve it', ok);
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);
  res := res || jsonb_build_object('it stays open for the owner', (select claimed_at is null from public.text_starts where id = 'AgentSetup')
    and not exists (select 1 from public.workspace_members where user_id = other));

  -- the owner, signed in with that email (any case), approves it
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', owner, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  j := public.text_start_claim(tok, true);
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);
  wid := (j->>'workspace_id')::uuid;
  res := res || jsonb_build_object('the owner''s approval makes it their workspace, with no phone linked',
    wid is not null and j->>'phone' = 'none' and not exists (select 1 from public.phone_links where user_id = owner)
    and exists (select 1 from public.workspace_members m where m.workspace_id = wid and m.user_id = owner and m.role = 'owner')
    and (select authorized_by = owner and authorized_at is not null from public.workspaces where id = wid));
  res := res || jsonb_build_object('the audit log says the owner approved what the agent set up',
    exists (select 1 from public.audit_log a where a.workspace_id = wid and a.action->>'en' = 'Approved the plan Example agent set up'));
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', owner, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.text_start_claim(tok, true); ok := false; exception when others then ok := sqlerrm like '%start_used%'; end;
  execute 'reset role'; perform set_config('request.jwt.claims', '', true);
  res := res || jsonb_build_object('it can be approved only once', ok);
  raise exception 'TEST_RESULTS %', res;
end $test$;
