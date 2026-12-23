-- Odelia Network (20261222100000_odelia_network.sql): only an owner shares a link or connects; the token is kept as a
-- hash and works once; a connected Odelia reads the other's plan cut to names, stages and dates, never numbers, fees or
-- people, and nothing once sharing is off or the two are disconnected; anything else is an ask that only the other
-- side's owner answers; nobody reads the tables. Run with scripts/test-db.sh.
do $test$
declare
  inst uuid := '00000000-0000-0000-0000-000000000000';
  o uuid := gen_random_uuid(); m uuid := gen_random_uuid(); v uuid := gen_random_uuid(); o2 uuid := gen_random_uuid(); eve uuid := gen_random_uuid(); o3 uuid := gen_random_uuid();
  w uuid := gen_random_uuid(); w2 uuid := gen_random_uuid(); w3 uuid := gen_random_uuid();
  res jsonb := '{}'::jsonb; ok boolean; j jsonb; tok text; tok2 text; lid uuid; aid uuid; aid2 uuid;
  plan jsonb := jsonb_build_object('stores', jsonb_build_array(jsonb_build_object(
    'business', jsonb_build_object('en', 'Moon Tea', 'zh', '月茶'), 'store', jsonb_build_object('en', 'Valley Fair', 'zh', '谷博'),
    'address', '2855 Stevens Creek Blvd, Santa Clara, CA', 'stage', 'opening', 'as_of', '2026-12-22', 'owner', 'Olivia Secret', 'ein', '12-3456789',
    'rows', jsonb_build_array(
      jsonb_build_object('id', 'hp', 'name', jsonb_build_object('en', 'Health permit', 'zh', '卫生许可证'), 'agency', jsonb_build_object('en', 'Santa Clara County', 'zh', '圣克拉拉县'),
        'status', 'review', 'expires', '2027-12-31', 'number', 'HP-9', 'fee', '$1,200', 'proof', true, 'fields', jsonb_build_object('ssn', '123-45-6789'))))));
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, o, 'authenticated', 'authenticated', 'olivia@net.test', now(), now(), now(), '{}', '{}'),
    (inst, m, 'authenticated', 'authenticated', 'mo@net.test', now(), now(), now(), '{}', '{}'),
    (inst, v, 'authenticated', 'authenticated', 'vi@net.test', now(), now(), now(), '{}', '{}'),
    (inst, o2, 'authenticated', 'authenticated', 'franchisor@net.test', now(), now(), now(), '{}', '{}'),
    (inst, eve, 'authenticated', 'authenticated', 'eve@net.test', now(), now(), now(), '{}', '{}'),
    (inst, o3, 'authenticated', 'authenticated', 'third@net.test', now(), now(), now(), '{}', '{}');
  insert into auth.identities (user_id, provider) values (o, 'email'), (m, 'email'), (v, 'email'), (o2, 'email'), (eve, 'email'), (o3, 'email');
  insert into public.workspaces (id, name, authorized_at, authorized_by, created_by, state) values
    (w, 'Moon Tea', now(), o, o, '{}'), (w2, 'Moon Tea HQ', now(), o2, o2, '{}'), (w3, 'Third Co', now(), o3, o3, '{}');
  insert into public.workspace_members (workspace_id, user_id, role) values (w, o, 'owner'), (w, m, 'member'), (w, v, 'viewer'), (w2, o2, 'owner'), (w3, o3, 'owner');

  execute 'set local role authenticated';
  perform set_config('request.headers', '{"x-forwarded-for": "198.51.100.9"}', true);

  -- a member can't share a link; an owner can, and gets the token once
  perform set_config('request.jwt.claims', jsonb_build_object('sub', m, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.odelia_net_invite(w); ok := false; exception when others then ok := sqlstate = '42501'; end;
  res := res || jsonb_build_object('a member can''t share a link to connect', ok);
  perform set_config('request.jwt.claims', jsonb_build_object('sub', o, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  j := public.odelia_net_invite(w); tok := j ->> 'token';
  res := res || jsonb_build_object('an owner gets a 48-character token', tok ~ '^[0-9a-f]{48}$');
  begin perform count(*) from public.odelia_invites; ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('nobody reads the invites table', ok);
  begin perform count(*) from public.odelia_plans; ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('nobody reads the plans table', ok);
  begin perform public.odelia_net_accept(w, tok); ok := false; exception when others then ok := sqlstate = '22023'; end;
  res := res || jsonb_build_object('a business can''t connect with itself', ok);
  -- the team publishes its plan; it's kept cut down
  perform public.odelia_net_publish(w, plan);

  -- eve, in no workspace, can't use the token for one she doesn't own
  perform set_config('request.jwt.claims', jsonb_build_object('sub', eve, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.odelia_net_accept(w2, tok); ok := false; exception when others then ok := sqlstate = '42501'; end;
  res := res || jsonb_build_object('only an owner of the opening workspace connects it', ok);
  begin perform public.odelia_net_list(w); ok := false; exception when others then ok := sqlstate = '42501'; end;
  res := res || jsonb_build_object('a stranger can''t list a workspace''s connections', ok);

  -- the franchisor's owner opens it
  perform set_config('request.jwt.claims', jsonb_build_object('sub', o2, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.odelia_net_accept(w2, repeat('a', 48)); ok := false; exception when others then ok := sqlstate = 'P0002'; end;
  res := res || jsonb_build_object('a made-up token doesn''t work', ok);
  res := res || jsonb_build_object('before connecting, the link names who shared it', public.odelia_net_peek(tok) ->> 'name' = 'Moon Tea');
  res := res || jsonb_build_object('a made-up link names nobody', public.odelia_net_peek(repeat('b', 48)) ->> 'status' = 'gone' and public.odelia_net_peek('x') ->> 'status' = 'gone');
  j := public.odelia_net_accept(w2, tok); lid := (j ->> 'link_id')::uuid;
  res := res || jsonb_build_object('opening the link connects the two', lid is not null and j ->> 'name' = 'Moon Tea');
  begin perform public.odelia_net_accept(w3, tok); ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('a used link doesn''t work twice', ok);
  res := res || jsonb_build_object('a used link names nobody', public.odelia_net_peek(tok) ->> 'status' = 'gone');

  j := public.odelia_net_list(w2);
  res := res || jsonb_build_object('the other side sees the plan: the store and its permit',
    j -> 'peers' -> 0 -> 'plan' -> 'stores' -> 0 -> 'store' ->> 'en' = 'Valley Fair' and j -> 'peers' -> 0 -> 'plan' -> 'stores' -> 0 -> 'rows' -> 0 ->> 'status' = 'review');
  res := res || jsonb_build_object('never a license number, fee, owner, EIN or form answer',
    (j -> 'peers' -> 0 -> 'plan')::text !~ '(HP-9|1,200|Olivia Secret|12-3456789|123-45-6789|proof)');

  -- the franchisor's team asks for something not in the plan
  j := public.odelia_net_ask(w2, lid, 'Please send the certificate of insurance naming Moon Tea HQ for Valley Fair.'); aid := (j ->> 'id')::uuid;
  execute 'reset role';
  res := res || jsonb_build_object('an ask lands in the other workspace''s Updates', exists (select 1 from public.updates where workspace_id = w and dedupe = 'odelia-ask:' || aid));
  execute 'set local role authenticated';

  -- in Moon Tea: a member sees the ask, but only the owner answers it
  perform set_config('request.jwt.claims', jsonb_build_object('sub', m, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  res := res || jsonb_build_object('the team sees the ask', public.odelia_net_list(w) -> 'peers' -> 0 -> 'asks_in' -> 0 ->> 'status' = 'open');
  begin perform public.odelia_net_answer(aid, 'shared', 'Sent'); ok := false; exception when others then ok := sqlstate = '42501'; end;
  res := res || jsonb_build_object('a member can''t answer for the business', ok);
  perform set_config('request.jwt.claims', jsonb_build_object('sub', v, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.odelia_net_ask(w, lid, 'hi'); ok := false; exception when others then ok := sqlstate = '42501'; end;
  res := res || jsonb_build_object('a viewer can''t ask', ok);
  perform set_config('request.jwt.claims', jsonb_build_object('sub', o2, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.odelia_net_answer(aid, 'shared', 'Sure'); ok := false; exception when others then ok := sqlstate = '42501'; end;
  res := res || jsonb_build_object('the side that asked can''t answer its own ask', ok);
  perform set_config('request.jwt.claims', jsonb_build_object('sub', o, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.odelia_net_answer(aid, 'shared', ''); ok := false; exception when others then ok := sqlstate = '22023'; end;
  res := res || jsonb_build_object('sharing needs an answer', ok);
  perform public.odelia_net_answer(aid, 'shared', 'The COI is with our broker; it names Moon Tea HQ and goes out Friday.');
  perform set_config('request.jwt.claims', jsonb_build_object('sub', o2, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  j := public.odelia_net_list(w2);
  res := res || jsonb_build_object('the answer comes back to the side that asked', j -> 'peers' -> 0 -> 'asked' -> 0 ->> 'status' = 'shared' and j -> 'peers' -> 0 -> 'asked' -> 0 ->> 'reply' like 'The COI%');
  aid2 := (public.odelia_net_ask(w2, lid, 'What did you pay for the health permit?') ->> 'id')::uuid;
  perform set_config('request.jwt.claims', jsonb_build_object('sub', o, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  perform public.odelia_net_answer(aid2, 'declined', 'We keep fees private');
  execute 'reset role';
  res := res || jsonb_build_object('a declined ask shares nothing, not even the reply', (select reply from public.odelia_asks where id = aid2) = '');
  execute 'set local role authenticated';

  -- sharing off: the plan is gone at once
  perform set_config('request.jwt.claims', jsonb_build_object('sub', m, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.odelia_net_settings(w, false); ok := false; exception when others then ok := sqlstate = '42501'; end;
  res := res || jsonb_build_object('only an owner turns sharing off', ok);
  perform set_config('request.jwt.claims', jsonb_build_object('sub', o, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  perform public.odelia_net_settings(w, false);
  perform public.odelia_net_publish(w, plan);
  perform set_config('request.jwt.claims', jsonb_build_object('sub', o2, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  j := public.odelia_net_list(w2);
  res := res || jsonb_build_object('with sharing off the other side reads no plan', j -> 'peers' -> 0 -> 'plan' = 'null'::jsonb and j -> 'peers' -> 0 ->> 'sharing' = 'false');

  -- a stranger owner can't disconnect them; either owner can
  perform set_config('request.jwt.claims', jsonb_build_object('sub', o3, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.odelia_net_disconnect(lid); ok := false; exception when others then ok := sqlstate = '42501'; end;
  res := res || jsonb_build_object('a third business can''t disconnect them', ok);
  begin perform public.odelia_net_ask(w3, lid, 'hello'); ok := false; exception when others then ok := sqlstate = 'P0002'; end;
  res := res || jsonb_build_object('a third business can''t ask on their link', ok);
  perform set_config('request.jwt.claims', jsonb_build_object('sub', o2, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  res := res || jsonb_build_object('an owner disconnects in one call', public.odelia_net_disconnect(lid));
  res := res || jsonb_build_object('disconnected, neither side lists the other', jsonb_array_length(public.odelia_net_list(w2) -> 'peers') = 0);
  begin perform public.odelia_net_ask(w2, lid, 'still there?'); ok := false; exception when others then ok := sqlstate = 'P0002'; end;
  res := res || jsonb_build_object('disconnected, no more asks', ok);

  -- an expired link doesn't work
  perform set_config('request.jwt.claims', jsonb_build_object('sub', o, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  tok2 := public.odelia_net_invite(w) ->> 'token';
  execute 'reset role';
  update public.odelia_invites set expires_at = now() - interval '1 minute' where token_hash = encode(extensions.digest(tok2, 'sha256'), 'hex');
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', jsonb_build_object('sub', o3, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.odelia_net_accept(w3, tok2); ok := false; exception when others then ok := sqlstate = 'P0002'; end;
  res := res || jsonb_build_object('an expired link gets the same answer as a made-up one', ok);
  execute 'reset role';

  res := res || jsonb_build_object('only the token''s hash is kept', not exists (select 1 from public.odelia_invites where token_hash in (tok, tok2) or prefix = tok));
  res := res || jsonb_build_object('connecting and disconnecting are in both audit trails',
    (select count(*) from public.audit_log where workspace_id in (w, w2) and action ->> 'en' in ('Connected Odelia', 'Disconnected Odelia')) = 4);
  res := res || jsonb_build_object('the server''s Odelia can read peers, the app can''t call it',
    has_function_privilege('service_role', 'public.agent_odelia_peers(uuid)', 'execute') and not has_function_privilege('authenticated', 'public.agent_odelia_peers(uuid)', 'execute'));
  delete from public.workspaces where id = w;
  res := res || jsonb_build_object('a deleted workspace takes its links, asks and plan with it',
    not exists (select 1 from public.odelia_links where w in (a_ws, b_ws)) and not exists (select 1 from public.odelia_plans where workspace_id = w) and not exists (select 1 from public.odelia_asks where from_ws = w or to_ws = w));
  raise exception 'TEST_RESULTS %', res;
end $test$;
