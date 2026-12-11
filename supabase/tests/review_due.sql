-- Placetta's check of a form's first self-filings ends after three clean checks in a row
-- (20261210120000_two_key_graduates.sql; the TypeScript twin is reviewDue in supabase/functions/file/logic.ts, whose
-- Deno test has the same cases). Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  a uuid := gen_random_uuid(); w uuid := gen_random_uuid();
  res jsonb := '{}'::jsonb;
  inst uuid := '00000000-0000-0000-0000-000000000000';
  ok_log jsonb := '[{"en":"","zh":"","kind":"two_key_ok"}]';
  took_log jsonb := '[{"en":"","zh":"","kind":"two_key_ok"},{"en":"","zh":"","kind":"take_over"}]';
  t0 timestamptz := now() - interval '10 days';
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, a, 'authenticated', 'authenticated', 'owner@review.test', now(), now(), now(), '{}', '{}');
  insert into auth.identities (user_id, provider) values (a, 'email');
  insert into public.workspaces (id, name, authorized_at, authorized_by, created_by) values (w, 'Tea One', now(), a, a);
  insert into public.workspace_members (workspace_id, user_id, role) values (w, a, 'owner');

  res := res || jsonb_build_object('a new form waits for the check', public.filer_review_due('rev-new', 10));

  -- two clean checks: still in the check
  insert into public.filings (workspace_id, app_id, title, agency, payload, status, requirements_checked, channel, agent_log, updated_at)
  select w, 'x' || k, '{"en":"X","zh":"X"}', '{"en":"A","zh":"A"}', '{"official":"rev-two"}', 'submitted', true, 'portal', ok_log, t0 + k * interval '1 day'
  from generate_series(1, 2) k;
  res := res || jsonb_build_object('two clean checks aren''t enough', public.filer_review_due('rev-two', 10));

  -- three clean checks, with a filing that was never checked in between: graduated
  insert into public.filings (workspace_id, app_id, title, agency, payload, status, requirements_checked, channel, agent_log, updated_at)
  select w, 'y' || k, '{"en":"X","zh":"X"}', '{"en":"A","zh":"A"}', '{"official":"rev-three"}', 'submitted', true, 'portal', ok_log, t0 + k * interval '1 day'
  from generate_series(1, 3) k;
  insert into public.filings (workspace_id, app_id, title, agency, payload, status, requirements_checked, channel, agent_log, updated_at)
    values (w, 'y9', '{"en":"X","zh":"X"}', '{"en":"A","zh":"A"}', '{"official":"rev-three"}', 'submitted', true, 'portal', '[]', t0 + interval '5 days');
  res := res || jsonb_build_object('three clean checks graduate the form', not public.filer_review_due('rev-three', 10));

  -- a take-over among the last three: still in the check
  insert into public.filings (workspace_id, app_id, title, agency, payload, status, requirements_checked, channel, agent_log, updated_at) values
    (w, 'z1', '{"en":"X","zh":"X"}', '{"en":"A","zh":"A"}', '{"official":"rev-took"}', 'submitted', true, 'portal', took_log, t0 + interval '1 day'),
    (w, 'z2', '{"en":"X","zh":"X"}', '{"en":"A","zh":"A"}', '{"official":"rev-took"}', 'submitted', true, 'portal', ok_log, t0 + interval '2 days'),
    (w, 'z3', '{"en":"X","zh":"X"}', '{"en":"A","zh":"A"}', '{"official":"rev-took"}', 'submitted', true, 'portal', ok_log, t0 + interval '3 days');
  res := res || jsonb_build_object('a take-over among the last three keeps the form in the check', public.filer_review_due('rev-took', 10));

  -- three approved checks, but the agency returned one of them: the check wasn't clean, so the form stays in it
  insert into public.filings (workspace_id, app_id, title, agency, payload, status, requirements_checked, channel, agent_log, updated_at) values
    (w, 'r1', '{"en":"X","zh":"X"}', '{"en":"A","zh":"A"}', '{"official":"rev-returned"}', 'rejected', true, 'portal', ok_log, t0 + interval '1 day'),
    (w, 'r2', '{"en":"X","zh":"X"}', '{"en":"A","zh":"A"}', '{"official":"rev-returned"}', 'submitted', true, 'portal', ok_log, t0 + interval '2 days'),
    (w, 'r3', '{"en":"X","zh":"X"}', '{"en":"A","zh":"A"}', '{"official":"rev-returned"}', 'accepted', true, 'portal', ok_log, t0 + interval '3 days');
  res := res || jsonb_build_object('an approved filing the agency rejected keeps the form in the check', public.filer_review_due('rev-returned', 10));
  insert into public.filings (workspace_id, app_id, title, agency, payload, status, requirements_checked, channel, agent_log, updated_at) values
    (w, 'n1', '{"en":"X","zh":"X"}', '{"en":"A","zh":"A"}', '{"official":"rev-asked"}', 'accepted', true, 'portal', ok_log, t0 + interval '1 day'),
    (w, 'n2', '{"en":"X","zh":"X"}', '{"en":"A","zh":"A"}', '{"official":"rev-asked"}', 'needs_info', true, 'portal', ok_log, t0 + interval '2 days'),
    (w, 'n3', '{"en":"X","zh":"X"}', '{"en":"A","zh":"A"}', '{"official":"rev-asked"}', 'submitted', true, 'portal', ok_log, t0 + interval '3 days');
  res := res || jsonb_build_object('an approved filing the agency asked more about keeps the form in the check', public.filer_review_due('rev-asked', 10));

  -- the cap still ends it, and a cap of 0 means no check
  res := res || jsonb_build_object('the cap ends it', not public.filer_review_due('rev-took', 3),
    'a cap of 0 means no check', not public.filer_review_due('rev-new', 0));

  -- only the worker and the server may ask
  res := res || jsonb_build_object('only the filer and the server can call it',
    has_function_privilege('placetta_filer', 'public.filer_review_due(text, int)', 'execute')
    and not has_function_privilege('anon', 'public.filer_review_due(text, int)', 'execute')
    and not has_function_privilege('authenticated', 'public.filer_review_due(text, int)', 'execute'));

  raise exception 'TEST_RESULTS %', res;
end
$test$;
