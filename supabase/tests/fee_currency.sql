-- A fee in another currency is never held to a cap in dollars (20261207130000_fee_currency.sql): Autopilot and a text
-- approval leave it to the app, a business rule's "fee over" counts it as over, and a fee in dollars or a free filing
-- goes on as before. Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  inst uuid := '00000000-0000-0000-0000-000000000000';
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid();
  w uuid := gen_random_uuid(); w2 uuid := gen_random_uuid();
  res jsonb := '{}'::jsonb; ok boolean; n int; r jsonb; g uuid; f uuid;
  scope jsonb := '{"stores":["s1"],"agencies":["City of San José"],"forms":["sj-sign"]}';
  ver text := public.current_terms_version();
  pay jsonb := '{"official":"sj-sign","fields":[{"id":"l1","label":{"en":"Business name","zh":"名称"},"value":"Moonleaf Tea LLC"}],"checklist":[]}';
  ttl jsonb := '{"en":"File the sign permit","zh":"提交招牌许可"}';
  agy jsonb := '{"en":"City of San José","zh":"圣何塞市"}';
  apps jsonb := '[{"id":"uk","currency":"GBP"},{"id":"hk","currency":" hkd "},{"id":"us"},{"id":"us2","currency":"usd"},{"id":"us3","currency":""},
    {"id":"us4"},{"id":"us5"},{"id":"free","currency":"EUR"},{"id":"eu-null","currency":"EUR"},{"id":"txt-uk","currency":"GBP"},{"id":"txt-us"},
    {"id":"own-uk","currency":"GBP"},{"id":"own-us"},"not an app"]';
  fee_over jsonb := '[{"id":"br","when":{"event":"fee_over","amount":500},"then":{"action":"second_owner"}}]';
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, a, 'authenticated', 'authenticated', 'mei@moonleaf.test', now(), now(), now(), '{}', '{}'),
    (inst, b, 'authenticated', 'authenticated', 'jun@moonleaf.test', now(), now(), now(), '{}', '{}');
  insert into auth.identities (user_id, provider) values (a, 'email'), (b, 'email');
  insert into public.workspaces (id, name, authorized_at, authorized_by, created_by, state) values
    (w, 'Moonleaf', now(), a, a, jsonb_build_object('apps', apps, 'controls', '{"autonomy":"usual"}'::jsonb)),
    (w2, 'Other', now(), b, b, '{"apps":[{"id":"uk"}]}');
  insert into public.workspace_members (workspace_id, user_id, role) values (w, a, 'owner'), (w, b, 'owner'), (w2, b, 'owner');
  insert into public.billing (workspace_id, comped) values (w, true), (w2, true);
  insert into public.terms_acceptances (user_id, workspace_id, doc, version) values (a, null, 'terms', ver), (a, null, 'privacy', ver);

  /* ------------------------------ which currency ------------------------------ */
  res := res || jsonb_build_object('the stored application''s currency', public.fee_currency(w, 'uk', null) = 'GBP');
  res := res || jsonb_build_object('written any way', public.fee_currency(w, 'hk', null) = 'HKD');
  res := res || jsonb_build_object('none, empty or usd: dollars', public.fee_currency(w, 'us', null) = 'USD' and public.fee_currency(w, 'us2', null) = 'USD' and public.fee_currency(w, 'us3', null) = 'USD');
  res := res || jsonb_build_object('the payload''s currency is enough', public.fee_currency(w, 'us', '{"currency":"eur"}') = 'EUR' and public.fee_currency(w, 'nowhere', '{"currency":"CHF"}') = 'CHF');
  res := res || jsonb_build_object('a payload in dollars doesn''t clear the stored one', public.fee_currency(w, 'uk', '{"currency":"USD"}') = 'GBP');
  res := res || jsonb_build_object('another workspace''s application is its own', public.fee_currency(w2, 'uk', null) = 'USD');
  res := res || jsonb_build_object('a payload that isn''t an object: dollars', public.fee_currency(w, 'us', '[1]') = 'USD' and public.fee_currency(w, 'us', '"GBP"') = 'USD');
  res := res || jsonb_build_object('the browser can''t call it', not has_function_privilege('authenticated', 'public.fee_currency(uuid, text, jsonb)', 'execute')
    and not has_function_privilege('anon', 'public.fee_currency(uuid, text, jsonb)', 'execute')
    and not has_function_privilege('authenticated', 'public.needs_two_owners(uuid, numeric, text)', 'execute'));

  /* ------------------------------ a business rule's "fee over $500" ------------------------------ */
  update public.workspaces set state = jsonb_set(state, '{controls,business}', fee_over) where id = w;
  res := res || jsonb_build_object('£450 is over "fee over $500"', public.needs_two_owners(w, 450, 'GBP'));
  res := res || jsonb_build_object('so is an unknown fee in pounds', public.needs_two_owners(w, null, 'GBP'));
  res := res || jsonb_build_object('£0 isn''t', not public.needs_two_owners(w, 0, 'GBP'));
  res := res || jsonb_build_object('$450 isn''t, however it''s written', not public.needs_two_owners(w, 450, 'USD') and not public.needs_two_owners(w, 450, 'usd')
    and not public.needs_two_owners(w, 450, '') and not public.needs_two_owners(w, 450, null) and not public.needs_two_owners(w, 450));
  res := res || jsonb_build_object('$600 is, both ways', public.needs_two_owners(w, 600, 'USD') and public.needs_two_owners(w, 600));
  update public.workspaces set state = state #- '{controls,business}' where id = w;
  res := res || jsonb_build_object('no rule: no second owner, in any currency', not public.needs_two_owners(w, 450, 'GBP'));

  /* ------------------------------ Autopilot ------------------------------ */
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  g := (public.autopilot_grant(w, 'Mei Lin', null, true, ver, scope, 500, 2000, 'typed', null) ->> 'id')::uuid;
  reset role;
  perform set_config('request.jwt.claims', '', true);
  begin perform public.autopilot_file(w, g, 'uk', ttl, agy, null, 450, pay, 's1', 'sj-sign'); ok := false; exception when others then ok := sqlerrm like 'autopilot_cap: the fee is in GBP, and the Autopilot caps are in US dollars%'; end;
  res := res || jsonb_build_object('Autopilot: £450 isn''t held to a $500 cap', ok);
  begin perform public.autopilot_file(w, g, 'hk', ttl, agy, null, 1, pay, 's1', 'sj-sign'); ok := false; exception when others then ok := sqlerrm like 'autopilot_cap%HKD%'; end;
  res := res || jsonb_build_object('Autopilot: nor HK$1', ok);
  update public.app_settings set issuing_on = true where id;
  begin perform public.autopilot_file(w, g, 'eu-null', ttl, agy, null, null, pay, 's1', 'sj-sign'); ok := false; exception when others then ok := sqlerrm like 'autopilot_cap%EUR%'; end;
  res := res || jsonb_build_object('Autopilot: an unknown fee in euros gets no dollar card', ok);
  update public.app_settings set issuing_on = false where id;
  begin perform public.autopilot_file(w, g, 'us', ttl, agy, null, 450, pay || '{"currency":"EUR"}', 's1', 'sj-sign'); ok := false; exception when others then ok := sqlerrm like 'autopilot_cap%EUR%'; end;
  res := res || jsonb_build_object('Autopilot: a payload in euros is refused too', ok);
  select count(*) into n from public.filings where workspace_id = w;
  res := res || jsonb_build_object('and none of them went in', n = 0);
  f := public.autopilot_file(w, g, 'us', ttl, agy, null, 450, pay, 's1', 'sj-sign');
  res := res || jsonb_build_object('Autopilot: $450 under a $500 cap goes in, as before', f is not null);
  f := public.autopilot_file(w, g, 'us2', ttl, agy, null, 40, pay || '{"currency":"usd"}', 's1', 'sj-sign');
  res := res || jsonb_build_object('Autopilot: "usd" is dollars', f is not null);
  f := public.autopilot_file(w, g, 'free', ttl, agy, null, 0, pay, 's1', 'sj-sign');
  res := res || jsonb_build_object('Autopilot: a free filing abroad goes in', f is not null);
  begin perform public.autopilot_file(w, g, 'us4', ttl, agy, null, 501, pay, 's1', 'sj-sign'); ok := false; exception when others then ok := sqlerrm like 'autopilot_cap%per-filing%'; end;
  res := res || jsonb_build_object('Autopilot: $501 is still over the cap', ok);
  update public.workspaces set state = jsonb_set(state, '{controls,business}', fee_over) where id = w;
  f := public.autopilot_file(w, g, 'us5', ttl, agy, null, 450, pay, 's1', 'sj-sign');
  res := res || jsonb_build_object('Autopilot: $450 under "fee over $500" needs no second owner', f is not null);
  update public.workspaces set state = state #- '{controls,business}' where id = w;
  update public.autopilot_grants set revoked_at = now() where id = g;

  /* ------------------------------ approving by text ------------------------------ */
  r := public.text_approve_file(w, a, 'ap-uk', 'txt-uk', ttl, agy, null, 100, pay, 250);
  res := res || jsonb_build_object('by text: £100 under a $250 text cap goes to the app', r ->> 'result' = 'refused' and r ->> 'why' like 'text_cap: the fee is in GBP%approve it in the app');
  r := public.text_approve_file(w, a, 'ap-us', 'txt-us', ttl, agy, null, 100, pay || '{"currency":"SGD"}', 250);
  res := res || jsonb_build_object('by text: a payload in Singapore dollars too', r ->> 'result' = 'refused' and r ->> 'why' like 'text_cap%SGD%');
  r := public.text_approve_file(w, a, 'ap-us', 'txt-us', ttl, agy, null, 100, pay, 250);
  res := res || jsonb_build_object('by text: $100 under it is filed, as before', r ->> 'result' = 'filed');
  select count(*) into n from public.filings where workspace_id = w and app_id = 'txt-uk';
  res := res || jsonb_build_object('by text: nothing in pounds went in', n = 0);

  /* ------------------------------ an owner's own approval ------------------------------ */
  update public.workspaces set state = jsonb_set(state, '{controls,business}', fee_over) where id = w;
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin insert into public.filings (workspace_id, app_id, title, payload, approved_by, fee_estimate) values (w, 'own-uk', ttl, pay, a, 450); ok := false;
  exception when others then ok := sqlerrm like 'second_owner%'; end;
  res := res || jsonb_build_object('one owner''s approval of £450 waits for a second owner under "fee over $500"', ok);
  insert into public.filings (workspace_id, app_id, title, payload, approved_by, fee_estimate) values (w, 'own-us', ttl, pay, a, 450) returning id into f;
  res := res || jsonb_build_object('$450 doesn''t', f is not null);
  reset role;

  raise exception 'TEST_RESULTS %', res;
end
$test$;
