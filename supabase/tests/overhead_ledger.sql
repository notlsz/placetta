-- The overhead ledger (20261207090000_overhead_ledger.sql): team time measured to the second, one ledger row per filing
-- that outlives the filing, and the report staff read. Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  a uuid := gen_random_uuid(); s uuid := gen_random_uuid();
  w uuid := gen_random_uuid(); wp uuid := gen_random_uuid();
  f1 uuid; f2 uuid; f3 uuid; fp uuid; hc uuid; i int;
  res jsonb := '{}'::jsonb; ok boolean; m jsonb; r jsonb; x jsonb; l record;
  inst uuid := '00000000-0000-0000-0000-000000000000';
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, a, 'authenticated', 'authenticated', 'owner@ledger.test', now(), now(), now(), '{}', '{}'),
    (inst, s, 'authenticated', 'authenticated', 'staff@ledger.test', now(), now(), now(), '{}', '{}');
  insert into auth.identities (user_id, provider) values (a, 'email'), (s, 'email');
  insert into public.staff_emails (email) values ('staff@ledger.test') on conflict do nothing;
  insert into public.workspaces (id, name, authorized_at, authorized_by, created_by) values (w, 'Ledger Tea House', now(), a, a), (wp, 'Probe', now(), a, a);
  update public.workspaces set synthetic = true where id = wp;
  insert into public.workspace_members (workspace_id, user_id, role) values (w, a, 'owner'), (wp, a, 'owner');

  alter table public.filings disable trigger filings_guard;
  -- f1: a seller's permit, approved first try with no person involved; f2: one the team worked; f3: rejected once
  insert into public.filings (workspace_id, app_id, title, agency, payload, approved_by, status, channel, requirements_checked, created_at, submitted_at, decided_at)
    values (w, 'sp', '{"en":"Seller''s permit","zh":"销售许可"}', '{"en":"CDTFA","zh":"CDTFA"}', '{"official":"cdtfa-400"}', a, 'accepted', 'portal', true, now() - interval '9 days', now() - interval '8 days', now() - interval '3 days')
    returning id into f1;
  insert into public.filings (workspace_id, app_id, title, agency, payload, approved_by, status, channel, requirements_checked, submitted_at)
    values (w, 'soi', '{"en":"Statement of Information","zh":"信息声明"}', '{"en":"California Secretary of State","zh":"加州州务卿"}', '{"official":"ca-llc-12"}', a, 'submitted', 'portal', true, now() - interval '1 day')
    returning id into f2;
  insert into public.filings (workspace_id, app_id, title, agency, payload, approved_by, status, channel, requirements_checked, submitted_at, decided_at)
    values (w, 'hp', '{"en":"Health permit","zh":"卫生许可"}', '{"en":"County DEH","zh":"县环境卫生"}', '{"official":"deh-1"}', a, 'rejected', 'team', true, now() - interval '5 days', now() - interval '2 days')
    returning id into f3;
  insert into public.filings (workspace_id, app_id, title, payload, approved_by, status, submitted_at) values (wp, 'probe', '{"en":"Probe","zh":"x"}', '{"official":"cdtfa-400"}', a, 'submitted', now()) returning id into fp;
  update public.filings set created_at = now() - interval '9 days' where id = f1;

  -- a row appears with the filing, without anyone asking
  res := res || jsonb_build_object('a filing gets its ledger row as it is made', (select count(*) from public.filing_ledger where filing_id in (f1, f2, f3, fp)) = 4,
    'a probe''s row is marked', (select synthetic from public.filing_ledger where filing_id = fp));

  -- f1 paid $149, an AI run of 4 cents over 6 minutes with 12 replayed steps
  insert into public.license_charges (workspace_id, ref, tier, cents, status, filing_id, paid_at, used_at) values (w, 'sp', 'license', 14900, 'used', f1, now(), now());
  insert into public.filer_runs (token_hash, filing_id, issued_at, expires_at, ended_at, provider, ai_usd, ai_calls, replayed_steps)
    values (repeat('c', 64), f1, now() - interval '6 minutes', now() + interval '1 hour', now(), 'browserbase', 0.04, 5, 12);

  -- 1. team time: staff only, to the second, the filing's minutes moving as seconds pass a minute
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  begin perform public.team_time_add(f2, 30); ok := false; exception when others then ok := sqlerrm ~ 'team only'; end;
  res := res || jsonb_build_object('only staff time a filing', ok);
  begin perform public.overhead_report(); ok := false; exception when others then ok := sqlerrm ~ 'team only'; end;
  res := res || jsonb_build_object('only staff read the overhead report', ok);
  begin perform public.overhead_export(); ok := false; exception when others then ok := sqlerrm ~ 'team only'; end;
  res := res || jsonb_build_object('only staff export the ledger', ok);
  begin perform 1 from public.filing_ledger; ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a customer can''t read the ledger', ok);
  begin perform 1 from public.team_time_log; ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('nor the team''s time log', ok);
  -- the owner can't write the team's minutes on their own filing
  execute 'reset role';
  alter table public.filings enable trigger filings_guard;
  execute 'set local role authenticated';
  begin update public.filings set team_minutes = 0 where id = f2; ok := true; exception when others then ok := true; end;
  begin update public.filings set team_minutes = 900 where id = f2; ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('a customer can''t set team minutes', ok and (select team_minutes from public.filings where id = f2) = 0);
  execute 'reset role';
  alter table public.filings disable trigger filings_guard;
  execute 'set local role authenticated';

  perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  m := public.team_time_add(f2, 40);
  res := res || jsonb_build_object('40 seconds is the first minute', (m ->> 'minutes')::int = 1 and (m ->> 'measured_seconds')::int = 40);
  m := public.team_time_add(f2, 15);
  res := res || jsonb_build_object('15 more stays inside it', (m ->> 'minutes')::int = 1 and (m ->> 'measured_seconds')::int = 55);
  m := public.team_time_add(f2, 70);
  res := res || jsonb_build_object('70 more makes three', (m ->> 'minutes')::int = 3 and (m ->> 'measured_seconds')::int = 125);
  begin perform public.team_time_add(f2, 0); ok := false; exception when others then ok := sqlerrm ~ 'between 1 and 3600'; end;
  res := res || jsonb_build_object('a stretch is 1 second to an hour', ok);
  begin perform public.team_time_add(f2, 4000); ok := false; exception when others then ok := sqlerrm ~ 'between 1 and 3600'; end;
  res := res || jsonb_build_object('never more than an hour at once', ok);
  begin perform public.team_time_add(gen_random_uuid(), 10); ok := false; exception when others then ok := sqlerrm ~ 'No such filing'; end;
  res := res || jsonb_build_object('a filing that isn''t there is refused', ok);
  -- typed minutes still add, and leave their line
  m := public.filing_add_team_minutes(f2, 10);
  res := res || jsonb_build_object('typed minutes add to measured ones', (m ->> 'minutes')::int = 13);
  execute 'reset role';
  res := res || jsonb_build_object('every stretch has its line', (select count(*) = 4 and sum(seconds) = 725 and count(*) filter (where source = 'manual') = 1 from public.team_time_log where filing_id = f2));

  -- a human check counts from its opening to its close, 30 minutes at most
  insert into public.human_checks (filing_id, workspace_id, live_url, escalate_at, hold_until, opened_by, opened_at)
    values (f3, w, 'https://filer.placetta.test/live/' || repeat('a', 32), now() + interval '15 minutes', now() + interval '30 minutes', s, now() - interval '4 minutes') returning id into hc;
  update public.human_checks set state = 'solved', closed_at = now() where id = hc;
  res := res || jsonb_build_object('a solved human check logs its four minutes', (select team_minutes from public.filings where id = f3) = 4
    and (select kind = 'human_check' and source = 'system' and seconds between 239 and 241 and staff = s from public.team_time_log where filing_id = f3));

  -- the owner finishing a check the team had opened still closes the team's stretch
  insert into public.human_checks (filing_id, workspace_id, live_url, escalate_at, hold_until, opened_by, opened_at)
    values (f3, w, 'https://filer.placetta.test/live/' || repeat('b', 32), now() + interval '15 minutes', now() + interval '30 minutes', s, now() - interval '2 hours') returning id into hc;
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  execute 'reset role';
  update public.human_checks set state = 'to_owner', closed_at = now() where id = hc;
  perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  res := res || jsonb_build_object('a check left open two hours counts 30 minutes, whoever closes it', (select team_minutes from public.filings where id = f3) = 34);
  update public.filings set team_minutes = 4 where id = f3;
  delete from public.team_time_log where filing_id = f3 and seconds = 1800;

  -- 2. the ledger follows the filing
  perform public.filing_ledger_sync();
  select * into l from public.filing_ledger where filing_id = f1;
  res := res || jsonb_build_object(
    'the row has the price and each cost', l.price_usd = 149 and l.ai_usd = 0.04 and l.browser_usd = 0.01 and l.stripe_usd = 4.62 and l.team_usd = 0 and l.cost_usd = 4.67,
    'Odelia''s own minutes and replayed steps', l.odelia_minutes = 6.0 and l.runs = 1 and l.ai_calls = 5 and l.replayed_steps = 12,
    'approved first try with no person', l.first_try and l.human_free and l.days_to_submit = 1.00 and l.days_to_approval = 5.00,
    'the workspace is a short one-way key', l.workspace_key = left(md5(w::text), 10) and l.workspace_key !~ 'Ledger');
  select * into l from public.filing_ledger where filing_id = f2;
  res := res || jsonb_build_object('team minutes and their measured share', l.team_minutes = 13 and l.team_seconds_measured = 125 and l.team_usd = 13 and not l.human_free and l.first_try is null);
  select * into l from public.filing_ledger where filing_id = f3;
  res := res || jsonb_build_object('a rejected filing is not a first try', l.first_try = false and l.team_minutes = 4);

  -- 3. the report: real filings only
  execute 'set local role authenticated';
  r := public.overhead_report(12);
  x := public.overhead_export();
  execute 'reset role';
  res := res || jsonb_build_object(
    'the report counts real filings only', (r ->> 'filings')::int = 3 and (r ->> 'filed')::int = 3,
    'it carries the targets', (r -> 'rules' ->> 'baseline_cost_usd')::int = 73 and (r -> 'rules' ->> 'target_six_month_usd')::int = 13 and (r -> 'rules' ->> 'target_end_usd')::int = 1,
    'cost per filing, mean', (r -> 'cost' ->> 'mean')::numeric = round((4.67 + 13 + 4) / 3, 2),
    'contribution on paid filings', (r -> 'contribution' ->> 'n')::int = 1 and (r -> 'contribution' ->> 'pct')::numeric = round(100.0 * (149 - 4.67) / 149, 1),
    'accuracy: first try of those decided', (r -> 'accuracy' ->> 'n')::int = 2 and (r -> 'accuracy' ->> 'first_try_pct')::numeric = 50.0,
    'speed: days from start to submission', (r -> 'speed' ->> 'median_days_to_submit') is not null,
    'competence: filings no person touched', (r -> 'competence' ->> 'human_free_pct')::numeric = 33.3 and (r -> 'competence' ->> 'forms_end_to_end')::int = 1,
    'by month and by form', jsonb_array_length(r -> 'by_month') >= 1 and jsonb_array_length(r -> 'by_form') = 3,
    'the dearest filings lead', (r -> 'dearest' -> 0 ->> 'cost_usd')::numeric = 13,
    'the export has a row per real filing and no business name', jsonb_array_length(x) = 3 and x::text not like '%Ledger Tea%' and x::text not like '%' || f1::text || '%');

  -- 4. the numbers outlive the filing, without its id or its workspace
  delete from public.filings where id = f1;
  res := res || jsonb_build_object('a deleted filing leaves its row', (select count(*) = 1 from public.filing_ledger where filing_id is null and gone_at is not null and workspace_key is null and cost_usd = 4.67 and form = 'cdtfa-400'));
  delete from public.workspaces where id = w;
  res := res || jsonb_build_object('a deleted workspace leaves all three', (select count(*) = 3 from public.filing_ledger where not synthetic and gone_at is not null and filing_id is null and workspace_key is null),
    'and the report still counts them', ((public.overhead_report_data(12)) ->> 'filed')::int = 3);

  raise exception 'TEST_RESULTS %', res;
end
$test$;
