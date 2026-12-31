-- A call asked for on the site (20261230070000_calls_waiting.sql): who is told that somebody waits sees that it is a call, its day and what to
-- do, never a word the visitor's browser made up; and it is told once. Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare res jsonb := '{}'::jsonb; ok boolean; m jsonb; x jsonb;
begin
  delete from public.plan_requests;
  insert into public.plan_requests(client_id, source, email, answers) values
    (gen_random_uuid(), 'call', 'mei@example.com', '{"day": "2027-01-04", "part": "afternoon", "zone": "America/New_York", "what": "Twelve tea shops in Austin"}'),
    (gen_random_uuid(), 'call', 'odd@example.com', '{"day": "<b>now</b>", "part": "drop table", "zone": "x"}'),
    (gen_random_uuid(), 'hero', 'plan@example.com', '{"day": "2027-01-04", "part": "morning"}');
  m := public.people_waiting();
  select e into x from jsonb_array_elements(m) e where e ->> 'what' = 'A call to confirm, in the afternoon where they are';
  res := res || jsonb_build_object('a call is told as a call, with its day and what to do', x ->> 'due' = '2027-01-04' and x ->> 'do' ~ 'number to call' and x ->> 'where' = 'plan_requests');
  select e into x from jsonb_array_elements(m) e where e ->> 'what' = 'A call to confirm';
  res := res || jsonb_build_object('one with a day that is none is a call with no day', x is not null and x -> 'due' = 'null'::jsonb and not m::text ~ 'drop table|<b>');
  res := res || jsonb_build_object('a plan asked for is told as it always was', exists (select 1 from jsonb_array_elements(m) e where e ->> 'what' = 'Someone asked for a plan' and e -> 'due' = 'null'::jsonb and e ->> 'do' = 'Write back'));
  res := res || jsonb_build_object('nobody is named, by address or by what they open', not m::text ~ 'example\.com|tea shops|New_York');
  m := public.waiting_tell(); ok := m = '{"waiting": true, "fresh": true}'; m := public.waiting_tell();
  res := res || jsonb_build_object('told once', ok and m = '{"waiting": true, "fresh": false}');
  execute 'set local role anon'; begin perform public.people_waiting(); ok := false; exception when others then ok := sqlerrm ~ 'permission denied'; end; execute 'reset role';
  res := res || jsonb_build_object('and not to the public', ok);
  raise exception 'TEST_RESULTS %', res;
end $test$;
