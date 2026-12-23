-- The world's rules (20261223150000_world_facts.sql): anyone may read what stands and nothing else; only the server takes
-- a job; a run is counted from its start, and a day's budget stops the next one. Ends by raising TEST_RESULTS.
do $test$
declare
  res jsonb := '{}'::jsonb; ok boolean; n int; j record; k record;
begin
  res := res || jsonb_build_object('the facts read by hand are there', (select count(*) from public.world_facts) >= 100);
  res := res || jsonb_build_object('every country has its eight topics', (select bool_and(c = 8) and count(*) > 200 from (select count(*) c from public.world_jobs group by cc) t));
  res := res || jsonb_build_object('no country under a full embargo is looked at', not exists (select 1 from public.world_jobs where cc in ('RU', 'BY', 'IR', 'KP', 'SY', 'CU')));

  -- what stands is public, a country at a time; what is gone, or not seen for 60 days, is not
  select count(*) into n from public.world_facts where cc = 'GH';
  update public.world_facts set gone_at = now() where id = (select min(id) from public.world_facts where cc = 'GH');
  update public.world_facts set read_at = now() - interval '61 days' where id = (select max(id) from public.world_facts where cc = 'GH');
  execute 'set local role anon';
  res := res || jsonb_build_object('a visitor reads a country''s standing facts, and only those', n > 3 and (select count(*) = n - 2 and bool_and(cc = 'GH') from public.world_says('GH')));
  res := res || jsonb_build_object('a country nobody has read about answers with nothing', (select count(*) = 0 from public.world_says('ZZ')));
  begin perform 1 from public.world_facts limit 1; ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a visitor doesn''t read the table itself', ok);
  begin insert into public.world_facts (cc, topic, say_en, say_zh, quote, url, agency_en, agency_zh) values ('US', 'tax', 'Pay nothing at all', '不用缴税啊', 'Pay nothing at all', 'https://x.test', 'x', 'x'); ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a visitor can''t write one', ok);
  begin perform 1 from public.world_jobs limit 1; ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a visitor can''t read the jobs', ok);
  begin perform 1 from public.world_runs limit 1; ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a visitor can''t read the runs', ok);
  begin perform public.world_next(1); ok := false; exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('a visitor can''t take a job', ok);
  execute 'reset role';

  -- a job is taken once, and its run is counted before it has done anything
  select * into j from public.world_next(1);
  select * into k from public.world_next(1);
  res := res || jsonb_build_object('two calls take two different jobs', (j.cc, j.topic) is distinct from (k.cc, k.topic) and j.run <> k.run);
  res := res || jsonb_build_object('a run that has only started already counts', (select sum(usd) > 0 and count(*) = 2 from public.world_runs where outcome = 'started'));
  res := res || jsonb_build_object('one cut short waits a day', (select next_at > now() + interval '23 hours' and last_at is not null from public.world_jobs where cc = j.cc and topic = j.topic));
  select * into k from public.world_next(1, 'GH', 'visit');
  res := res || jsonb_build_object('one asked for by name is the one taken', k.cc = 'GH' and k.topic = 'visit');
  res := res || jsonb_build_object('a first look may ask its models', j.ask and k.ask);
  -- asked about lately: the next look only reads its pages again, and costs nothing from the start
  update public.world_jobs set asked_at = now() - interval '14 days', last_at = now() - interval '14 days', next_at = now() - interval '1 minute', priority = 0 where cc = 'ZM' and topic = 'tax';
  update public.world_jobs set last_at = coalesce(last_at, now()) where not (cc = 'ZM' and topic = 'tax');
  select * into k from public.world_next(1);
  res := res || jsonb_build_object('one asked about lately asks nothing', k.cc = 'ZM' and k.topic = 'tax' and not k.ask and (select usd = 0 from public.world_runs where id = k.run));
  update public.world_jobs set asked_at = now() - interval '61 days', next_at = now() - interval '1 minute' where cc = 'ZM' and topic = 'tax';
  select * into k from public.world_next(1);
  res := res || jsonb_build_object('after 60 days it may ask again', k.cc = 'ZM' and k.topic = 'tax' and k.ask);
  update public.world_jobs set asked_at = now(), next_at = now() + interval '9 days' where cc = 'ZM' and topic = 'tax';
  select * into k from public.world_next(1, 'ZM', 'tax');
  res := res || jsonb_build_object('one asked for by hand may always ask', k.ask);
  update public.world_jobs set last_at = null where cc <> 'ZM';
  res := res || jsonb_build_object('there is work to do', public.world_due());
  perform public.world_asked('TV');
  select * into k from public.world_next(1);
  res := res || jsonb_build_object('a country a customer asked about is read next', k.cc = 'TV');
  begin execute 'set local role anon'; perform public.world_asked('TV'); ok := false; exception when insufficient_privilege then ok := true; end;
  execute 'reset role';
  res := res || jsonb_build_object('a visitor can''t move the line', ok);
  update public.world_runs set usd = 1.5 where id = j.run;
  res := res || jsonb_build_object('past the day''s budget nothing is taken', not exists (select 1 from public.world_next(1)));
  res := res || jsonb_build_object('a higher budget goes on', exists (select 1 from public.world_next(2)));
  update public.world_runs set usd = 21 where id = j.run;
  res := res || jsonb_build_object('past twenty dollars the clock stops asking', not public.world_due());
  update public.world_runs set at = now() - interval '1 day' where usd > 1;
  res := res || jsonb_build_object('and a new day starts again', public.world_due());

  raise exception 'TEST_RESULTS %', res;
end
$test$;
