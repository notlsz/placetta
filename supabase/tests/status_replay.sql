-- A status check that finds the same page (20261207120000_status_replay.sql): the worker gets its last check's way only
-- with its own run token, and an unchanged check is recorded as one with no model. Run with scripts/test-db.sh.
do $test$
declare
  a uuid := gen_random_uuid(); x uuid := gen_random_uuid(); w uuid := gen_random_uuid(); w2 uuid := gen_random_uuid();
  f uuid; f2 uuid; j1 uuid; j2 uuid; j3 uuid; jo uuid; t text; p jsonb;
  res jsonb := '{}'::jsonb; ok boolean; filer boolean;
  inst uuid := '00000000-0000-0000-0000-000000000000';
  way jsonb := jsonb_build_object('v', 1, 'url', 'https://portal.sccgov.org/records', 'mark', repeat('a', 64),
    'trail', jsonb_build_array(jsonb_build_object('do', 'user', 'selector', '#user'), jsonb_build_object('do', 'pass', 'selector', '#pw'), jsonb_build_object('do', 'click', 'selector', 'button:Sign in', 'text', 'Sign in')));
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, a, 'authenticated', 'authenticated', 'owner@replay.test', now(), now(), now(), '{}', '{}'),
    (inst, x, 'authenticated', 'authenticated', 'stranger@replay.test', now(), now(), now(), '{}', '{}');
  insert into auth.identities (user_id, provider) values (a, 'email'), (x, 'email');
  insert into public.workspaces (id, name, authorized_at, authorized_by, created_by) values (w, 'Replay Tea', now(), a, a), (w2, 'Other', now(), x, x);
  insert into public.workspace_members (workspace_id, user_id, role) values (w, a, 'owner'), (w2, x, 'owner');
  insert into public.filings (workspace_id, app_id, title, agency, payload, status, requirements_checked, channel, agent_state, confirmation_number)
    values (w, 'hp', '{"en":"Health permit","zh":"卫生许可"}', '{"en":"County health","zh":"县卫生局"}', '{"official":"scc-health"}', 'submitted', true, 'portal', 'done', 'HP-123456') returning id into f;
  insert into public.filings (workspace_id, app_id, title, agency, payload, status, requirements_checked, channel, agent_state, confirmation_number)
    values (w2, 'hp', '{"en":"Health permit","zh":"卫生许可"}', '{"en":"County health","zh":"县卫生局"}', '{"official":"scc-health"}', 'submitted', true, 'portal', 'done', 'HP-999999') returning id into f2;

  -- the first check: read with the model, its way kept in the report
  insert into public.portal_status_jobs (workspace_id, filing_id, host) values (w, f, 'portal.sccgov.org') returning id into j1;
  perform 1 from public.filer_claim_status_job();
  t := public.filer_status_begin(j1);
  perform set_config('request.headers', json_build_object('x-filer-run', t)::text, true);
  res := res || jsonb_build_object('a first check has no way to follow', public.filer_status_prev(j1) is null);
  perform public.filer_status_report(j1, jsonb_build_object('state', 'in_review', 'status', 'In review', 'matched', true, 'confidence', 0.9, 'url', 'https://portal.sccgov.org/records', 'replay', way), null);
  perform public.filer_status_end(j1);
  res := res || jsonb_build_object('a read by the model is recorded as one', (select count(*) = 1 and bool_and(model_used and content_hash = repeat('a', 64)) from public.filing_checks where filing_id = f));
  perform set_config('request.headers', '{}', true);

  -- the next check gets that way, with its own run token only
  insert into public.portal_status_jobs (workspace_id, filing_id, host) values (w, f, 'portal.sccgov.org') returning id into j2;
  perform 1 from public.filer_claim_status_job();
  -- as the worker's own database role, where the run token is what opens anything (the server's own role needs none)
  filer := exists (select 1 from pg_roles where rolname = 'placetta_filer');
  if filer then
    execute 'set local role placetta_filer';
    begin perform public.filer_status_prev(j2); ok := false; exception when others then ok := sqlerrm like 'run_token_invalid%'; end;
    execute 'reset role';
  else ok := true; end if;
  res := res || jsonb_build_object('no run token, no way', ok);
  t := public.filer_status_begin(j2);
  perform set_config('request.headers', json_build_object('x-filer-run', t)::text, true);
  p := public.filer_status_prev(j2);
  res := res || jsonb_build_object('the next check is handed the way and the mark', p -> 'replay' = way and p ->> 'state' = 'in_review',
    'and nothing that signs in', p::text !~ 'password|pw-secret|owner1');
  -- another workspace's check never sees it, even on the same portal
  insert into public.portal_status_jobs (workspace_id, filing_id, host, status, claimed_at) values (w2, f2, 'portal.sccgov.org', 'running', now()) returning id into jo;
  if filer then
    execute 'set local role placetta_filer';
    begin perform public.filer_status_prev(jo); ok := false; exception when others then ok := sqlerrm like 'run_token_invalid%'; end;
    res := res || jsonb_build_object('the worker''s role reaches it for its own check', public.filer_status_prev(j2) -> 'replay' = way);
    execute 'reset role';
  else ok := true; end if;
  res := res || jsonb_build_object('a token for one filing opens no other filing''s way', ok);

  -- unchanged: no model
  perform public.filer_status_report(j2, jsonb_build_object('state', 'in_review', 'status', 'In review', 'matched', true, 'confidence', 0.9, 'url', 'https://portal.sccgov.org/records', 'replay', way, 'unchanged', true), null);
  perform public.filer_status_end(j2);
  res := res || jsonb_build_object('an unchanged check is recorded with no model', (select count(*) = 1 and bool_and(cost_usd = 0) from public.filing_checks where filing_id = f and not model_used)
    and (select count(*) = 2 from public.filing_checks where filing_id = f));
  perform set_config('request.headers', '{}', true);

  -- a way from another portal, an unmatched read, or one too old is not handed on; nor a report too large to be ours
  insert into public.portal_status_jobs (workspace_id, filing_id, host, status, claimed_at) values (w, f, 'other.example.gov', 'running', now()) returning id into j3;
  t := public.filer_status_begin(j3);
  perform set_config('request.headers', json_build_object('x-filer-run', t)::text, true);
  res := res || jsonb_build_object('another portal starts with no way', public.filer_status_prev(j3) is null);
  begin perform public.filer_status_report(j3, jsonb_build_object('state', 'unknown', 'status', repeat('x', 21000)), null); ok := false; exception when others then ok := sqlerrm like 'bad_result%'; end;
  res := res || jsonb_build_object('a report too large to be a check''s is refused', ok);
  perform public.filer_status_report(j3, null, 'not found');
  perform public.filer_status_end(j3);
  perform set_config('request.headers', '{}', true);
  update public.portal_status_jobs set finished_at = now() - interval '60 days' where id in (j1, j2);
  insert into public.portal_status_jobs (workspace_id, filing_id, host, status, claimed_at) values (w, f, 'portal.sccgov.org', 'running', now()) returning id into j3;
  t := public.filer_status_begin(j3);
  perform set_config('request.headers', json_build_object('x-filer-run', t)::text, true);
  res := res || jsonb_build_object('a way older than 45 days is not followed', public.filer_status_prev(j3) is null);
  perform set_config('request.headers', '{}', true);
  res := res || jsonb_build_object('no client calls it', not has_function_privilege('anon', 'public.filer_status_prev(uuid)', 'execute') and not has_function_privilege('authenticated', 'public.filer_status_prev(uuid)', 'execute'));

  raise exception 'TEST_RESULTS %', res;
end
$test$;
