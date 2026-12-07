-- The nightly security posture check (20261207110000_security_posture.sql): the migrations leave nothing open, and each
-- kind of slip is caught. Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare p jsonb; n int; res jsonb := '{}'::jsonb;
begin
  p := public.security_posture();
  res := res || jsonb_build_object(
    'every table has row-level security', p -> 'tables_without_rls' = '[]'::jsonb,
    'every definer function pins its search path', p -> 'definer_functions_without_search_path' = '[]'::jsonb,
    'the public calls only the listed functions', p -> 'public_definer_functions_not_listed' = '[]'::jsonb,
    'the public touches only the website''s form', p -> 'public_table_grants_not_listed' = '[]'::jsonb,
    'no policy is written for the public but that form''s', p -> 'public_policies_not_listed' = '[]'::jsonb,
    'no view lends its owner''s rights to a person', p -> 'definer_views_people_can_read' = '[]'::jsonb,
    'a clean database raises no task', public.security_posture_watch() = 0 and not exists (select 1 from public.team_tasks where kind = 'security'));

  -- each slip, made and caught
  create table public.zz_open (id int);
  grant select on public.zz_open to anon;
  create table public.zz_policy (id int);
  alter table public.zz_policy enable row level security;
  create policy "zz anyone" on public.zz_policy for select to anon using (true);
  create function public.zz_loose() returns int language sql security definer as 'select 1';
  create function public.zz_public() returns int language sql security definer set search_path = '' as 'select 1';
  grant execute on function public.zz_public() to anon;
  create view public.zz_view as select 1 as one;
  grant select on public.zz_view to authenticated;
  p := public.security_posture();
  res := res || jsonb_build_object(
    'a table without RLS is named', p -> 'tables_without_rls' ? 'zz_open',
    'a public grant is named', p -> 'public_table_grants_not_listed' ? 'zz_open:SELECT',
    'a policy for the public is named', (p -> 'public_policies_not_listed')::text ~ 'zz_policy',
    'a definer function with no search path is named', p -> 'definer_functions_without_search_path' ? 'zz_loose',
    'a definer function the public may call is named', p -> 'public_definer_functions_not_listed' ? 'zz_public',
    'a definer view a person can read is named', p -> 'definer_views_people_can_read' ? 'zz_view');
  n := public.security_posture_watch();
  res := res || jsonb_build_object('the slips become one task for the team', n >= 6 and (select count(*) = 1 and bool_and(detail -> 'tables_without_rls' ? 'zz_open') from public.team_tasks where kind = 'security'),
    'a second run the same day updates it', public.security_posture_watch() >= 6 and (select count(*) from public.team_tasks where kind = 'security') = 1,
    'only the server reads the posture', not has_function_privilege('anon', 'public.security_posture()', 'execute') and not has_function_privilege('authenticated', 'public.security_posture()', 'execute'),
    'anon holds nothing on autopilot', to_regclass('public.autopilot') is null or not has_table_privilege('anon', to_regclass('public.autopilot'), 'select'));

  raise exception 'TEST_RESULTS %', res;
end
$test$;
