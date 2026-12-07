-- The 30-day human-check arrangement (20261207100000_captcha_standing.sql): an owner asks Placetta's team to do every
-- agency site's human check for 30 days. Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  a uuid := gen_random_uuid(); mbr uuid := gen_random_uuid(); x uuid := gen_random_uuid();
  w uuid := gen_random_uuid(); w2 uuid := gen_random_uuid(); f uuid; f2 uuid; t text;
  res jsonb := '{}'::jsonb; ok boolean; m jsonb;
  inst uuid := '00000000-0000-0000-0000-000000000000';
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, a, 'authenticated', 'authenticated', 'owner@standing.test', now(), now(), now(), '{}', '{}'),
    (inst, mbr, 'authenticated', 'authenticated', 'member@standing.test', now(), now(), now(), '{}', '{}'),
    (inst, x, 'authenticated', 'authenticated', 'stranger@standing.test', now(), now(), now(), '{}', '{}');
  insert into auth.identities (user_id, provider) values (a, 'email'), (mbr, 'email'), (x, 'email');
  insert into public.workspaces (id, name, authorized_at, authorized_by, created_by) values (w, 'Tea One', now(), a, a), (w2, 'Tea Two', now(), x, x);
  insert into public.workspace_members (workspace_id, user_id, role) values (w, a, 'owner'), (w, mbr, 'member'), (w2, x, 'owner');
  insert into public.filings (workspace_id, app_id, title, agency, payload, status, requirements_checked, channel, agent_state)
    values (w, 'llc', '{"en":"LLC","zh":"LLC"}', '{"en":"SOS","zh":"SOS"}', '{"official":"ca-llc"}', 'in_progress', true, 'portal', 'running') returning id into f;
  insert into public.filings (workspace_id, app_id, title, agency, payload, status, requirements_checked, channel, agent_state)
    values (w2, 'llc', '{"en":"LLC","zh":"LLC"}', '{"en":"SOS","zh":"SOS"}', '{"official":"ca-llc"}', 'in_progress', true, 'portal', 'running') returning id into f2;

  -- who may turn it on
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', mbr, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  begin perform public.captcha_standing_set(w, true); ok := false; exception when others then ok := sqlerrm ~ 'Only an owner'; end;
  res := res || jsonb_build_object('a member can''t turn it on', ok);
  perform set_config('request.jwt.claims', json_build_object('sub', x, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  begin perform public.captcha_standing_set(w, true); ok := false; exception when others then ok := sqlerrm ~ 'Only an owner'; end;
  res := res || jsonb_build_object('nor an owner of another workspace', ok,
    'who can''t see it either', (select count(*) from public.captcha_standing where workspace_id = w) = 0);
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  m := public.captcha_standing_set(w, true);
  res := res || jsonb_build_object('an owner turns it on for 30 days', (m ->> 'on')::boolean and (m ->> 'until')::timestamptz between now() + interval '29 days 23 hours' and now() + interval '30 days 1 minute',
    'members see it', (select count(*) from public.captcha_standing where workspace_id = w) = 1,
    'it is in the audit trail', exists (select 1 from public.audit_log where workspace_id = w and actor_id = a and action ->> 'en' ~ 'every human check for 30 days'));
  begin insert into public.captcha_standing (workspace_id, until) values (w2, now() + interval '1 year'); ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('nobody writes the table directly', ok);
  execute 'reset role';
  begin update public.captcha_standing set until = set_at + interval '90 days' where workspace_id = w; ok := false; exception when check_violation then ok := true; end;
  res := res || jsonb_build_object('never longer than a month, even by the server', ok);

  -- what the portal worker reads
  t := public.filer_begin_run(f, 30);
  perform set_config('request.headers', json_build_object('x-filer-run', t)::text, true);
  res := res || jsonb_build_object('a site with no answer of its own goes to the team', public.filer_captcha_choice(f, 'bizfileonline.sos.ca.gov') = 'team');
  insert into public.captcha_preferences (workspace_id, host, choice, set_by) values (w, 'onlineservices.cdtfa.ca.gov', 'me', a), (w, 'www.sanjoseca.gov', 'ask', a), (w, 'portal.example.gov', 'route', a);
  res := res || jsonb_build_object(
    'a site the owner keeps for themselves stays theirs', public.filer_captcha_choice(f, 'onlineservices.cdtfa.ca.gov') = 'me',
    'so does one sent another way', public.filer_captcha_choice(f, 'portal.example.gov') = 'route',
    'ask each time gives way to the standing answer', public.filer_captcha_choice(f, 'www.sanjoseca.gov') = 'team');
  perform set_config('request.headers', '{}', true);
  t := public.filer_begin_run(f2, 30);
  perform set_config('request.headers', json_build_object('x-filer-run', t)::text, true);
  res := res || jsonb_build_object('another workspace is untouched', public.filer_captcha_choice(f2, 'bizfileonline.sos.ca.gov') is null);
  perform set_config('request.headers', '{}', true);

  -- it ends by itself, and sooner when the owner says
  update public.captcha_standing set set_at = now() - interval '31 days', until = now() - interval '1 day' where workspace_id = w;
  t := public.filer_begin_run(f, 30);
  perform set_config('request.headers', json_build_object('x-filer-run', t)::text, true);
  res := res || jsonb_build_object('after 30 days it is over', public.filer_captcha_choice(f, 'bizfileonline.sos.ca.gov') is null and public.filer_captcha_choice(f, 'www.sanjoseca.gov') = 'ask');
  perform set_config('request.headers', '{}', true);
  execute 'set local role authenticated';
  m := public.captcha_standing_set(w, true);
  m := public.captcha_standing_set(w, false);
  execute 'reset role';
  res := res || jsonb_build_object('the owner can stop it', not (m ->> 'on')::boolean and public.captcha_standing_now(w) is null
    and exists (select 1 from public.audit_log where workspace_id = w and action ->> 'en' ~ 'Stopped the 30-day'));
  res := res || jsonb_build_object('the standing answer is only ever the team: a person', (select pg_get_constraintdef(oid) ~ '''team''' and pg_get_constraintdef(oid) !~ 'auto|solver|odelia'
    from pg_constraint where conrelid = 'public.captcha_standing'::regclass and contype = 'c' and pg_get_constraintdef(oid) ~ 'choice'));

  raise exception 'TEST_RESULTS %', res;
end
$test$;
