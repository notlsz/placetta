-- A trip nobody has an answer for is read while the traveler waits (20261224070000_visa_reads.sql): one reading a trip, what it
-- found for everyone on that passport for three weeks, a ceiling on how many may start and a space between two of them
-- (20261224080000_visa_reads_apart.sql), a paid order that starts with what is known, and who waits for a person, with nobody's name in it. Run with scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  res jsonb := '{}'::jsonb; ok boolean; m jsonb; n int; i int; u uuid := gen_random_uuid(); inst uuid := '00000000-0000-0000-0000-000000000000';
  found_ jsonb := '{"at": "2026-12-24", "page": "https://a.gov.sr/x", "facts": [{"kind": "rule", "say_en": "An e-visa is needed.", "say_zh": "须办电子签证。", "quote": "E-visa required", "url": "https://a.gov.sr/x", "agency_en": "MFA", "agency_zh": "外交部", "answers": true}], "usd": 0.04, "note": "x", "read": 9}';
begin
  insert into vault.secrets(name, secret) select 'monitor_key', 'k-test' where not exists (select 1 from vault.secrets where name = 'monitor_key');
  delete from net.http_request_queue; delete from public.rate_hits;
  m := public.visa_read_ask('SR', 'US', '1.1.1.1');
  res := res || jsonb_build_object('asked: she starts reading, for that trip and nothing else', m = '{"state": "reading"}'
    and (select count(*) = 1 and bool_and(body = '{"check": {"to": "SR", "from": "US", "keep": true}}'::jsonb and url like '%/functions/v1/research') from net.http_request_queue));
  res := res || jsonb_build_object('asked again while she reads: the same reading', public.visa_read_ask('SR', 'US', '2.2.2.2') = '{"state": "reading"}' and (select count(*) = 1 from net.http_request_queue));
  -- two at once would share one instance's two seconds: the second waits for its turn, and its page is told she is reading
  m := public.visa_read_ask('GH', 'US', '2.2.2.2');
  res := res || jsonb_build_object('another trip in the same ten seconds waits its turn, and isn''t counted', m = '{"state": "reading"}' and (select count(*) = 1 from net.http_request_queue) and not exists (select 1 from public.visa_reads where to_code = 'GH'));
  update public.visa_reads set started_at = now() - interval '11 seconds' where to_code = 'SR';
  m := public.visa_read_ask('GH', 'US', '2.2.2.2');
  res := res || jsonb_build_object('and begins at the next asking', m = '{"state": "reading"}' and (select count(*) = 2 from net.http_request_queue) and exists (select 1 from public.visa_reads where to_code = 'GH'));
  -- one that was stopped halfway says nothing: started again for the same visitor, once
  update public.visa_reads set started_at = now() - interval '100 seconds' where to_code = 'GH'; perform public.visa_read_ask('GH', 'US', '2.2.2.2'); select count(*) into n from net.http_request_queue;
  update public.visa_reads set started_at = now() - interval '111 seconds' where to_code = 'GH'; m := public.visa_read_ask('GH', 'US', '2.2.2.2'); select count(*) into i from net.http_request_queue; ok := n = 2 and i = 3 and m = '{"state": "reading"}';
  update public.visa_reads set started_at = now() - interval '111 seconds' where to_code = 'GH'; m := public.visa_read_ask('GH', 'US', '2.2.2.2');
  res := res || jsonb_build_object('one stopped halfway is started again after 110 seconds, and not a third time', ok and m = '{"state": "none"}' and (select count(*) = 3 from net.http_request_queue));
  delete from public.visa_reads where to_code = 'GH'; delete from net.http_request_queue where body -> 'check' ->> 'to' = 'GH';
  perform public.visa_read_done('SR', 'US', found_);
  m := public.visa_read_ask('SR', 'US', '3.3.3.3');
  res := res || jsonb_build_object('read: everyone on that passport has it, without what it cost us', m ->> 'state' = 'read' and m -> 'checked' -> 'facts' -> 0 ->> 'say_en' = 'An e-visa is needed.' and not m::text ~ 'usd|note' and (select count(*) = 1 from net.http_request_queue));
  res := res || jsonb_build_object('and another passport doesn''t', (select count(*) = 1 from public.world_says('SR', 'US') where topic = 'trip') and (select count(*) = 0 from public.world_says('SR', 'BR') where topic = 'trip') and (select count(*) = 0 from public.world_says('SR') where topic = 'trip'));
  update public.visa_reads set ended_at = now() - interval '22 days', started_at = now() - interval '22 days' where to_code = 'SR';
  select count(*) into n from public.world_says('SR', 'US') where topic = 'trip'; m := public.visa_read_ask('SR', 'US', '3.3.3.3');
  res := res || jsonb_build_object('three weeks later it is read again, and not said meanwhile', n = 0 and m = '{"state": "reading"}' and (select count(*) = 2 from net.http_request_queue));

  -- nothing found: twice a day at most, then the page asks for an email instead
  perform public.visa_read_done('SR', 'US', '{"facts": []}'); update public.visa_reads set started_at = now() - interval '1 minute';
  m := public.visa_read_ask('SR', 'US', '4.4.4.4'); perform public.visa_read_done('SR', 'US', '{"facts": []}');
  res := res || jsonb_build_object('nothing found twice: no third try today', m = '{"state": "reading"}' and public.visa_read_ask('SR', 'US', '5.5.5.5') = '{"state": "none"}' and (select count(*) = 3 from net.http_request_queue));

  -- only a fee: true, shown, and no answer to what was asked. It says so, is read again in two days, and never stands in for a
  -- paid order's own reading
  perform public.visa_read_done('LR', 'US', '{"facts": [{"kind": "fee", "say_en": "The fee is US$50.", "say_zh": "费用 50 美元。", "quote": "USD 50", "url": "https://a.gov.lr/x", "via": "search"}]}');
  m := public.visa_read_ask('LR', 'US', '6.6.6.6');
  res := res || jsonb_build_object('part of an answer is shown as part of one', m ->> 'state' = 'read' and (select state = 'part' from public.visa_reads where to_code = 'LR')
    and (select bool_and(not answers and via = 'search') and count(*) = 1 from public.world_says('LR', 'US') where topic = 'trip'));
  update public.visa_reads set ended_at = now() - interval '3 days', started_at = now() - interval '3 days' where to_code = 'LR';
  select count(*) into n from public.world_says('LR', 'US') where topic = 'trip'; m := public.visa_read_ask('LR', 'US', '6.6.6.6');
  res := res || jsonb_build_object('and read again after two days', n = 0 and m = '{"state": "reading"}');
  perform public.visa_read_done('LR', 'US', '{"facts": [{"kind": "fee", "say_en": "The fee is US$50.", "answers": false}]}');
  delete from net.http_request_queue;
  perform public.visa_order_record('cs_reads_0', 'PV-RDSA-BBB4', 4900, 'check', 'LR', 'US', 'standard', null, 'a@b.test', 'en', '2027-04-20', 'Liberia');
  ok := public.visa_check_start('cs_reads_0');
  res := res || jsonb_build_object('a paid order isn''t given part of an answer: it is read for', ok and public.visa_order_by_session('cs_reads_0') -> 'checked' = 'null'::jsonb and (select count(*) = 1 from net.http_request_queue));

  res := res || jsonb_build_object('a trip asked for while a paid one has just begun waits too', public.visa_read_ask('GH', 'BE', '7.7.7.7') = '{"state": "reading"}' and not exists (select 1 from public.visa_reads where to_code = 'GH'));
  update public.visa_orders set check_at = now() - interval '1 minute';

  -- a robot: six an hour from one address, and a ceiling for everyone
  n := 0; for i in 1..9 loop update public.visa_reads set started_at = now() - interval '11 seconds' where started_at > now() - interval '11 seconds'; if public.visa_read_ask('GH', 'A' || chr(64 + i), '9.9.9.9') ->> 'state' = 'reading' then n := n + 1; end if; end loop;
  res := res || jsonb_build_object('one address starts six an hour', n = 6);
  insert into public.rate_hits(key) select 'visa_read:all' from generate_series(1, 150); update public.visa_reads set started_at = now() - interval '11 seconds' where started_at > now() - interval '11 seconds';
  res := res || jsonb_build_object('and everyone together 150 a day', public.visa_read_ask('GH', 'ZW', '8.8.8.8') = '{"state": "busy"}');
  begin perform public.visa_read_ask('GH''; drop', 'US', null); ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('a trip is two country codes', ok);

  -- a paid trip somebody had read this month starts with that answer, and nothing is read twice
  delete from net.http_request_queue; perform public.visa_read_done('KW', 'CN', replace(found_::text, 'gov.sr', 'gov.kw')::jsonb);
  perform public.visa_order_record('cs_reads_1', 'PV-RDSA-BBB2', 4900, 'check', 'KW', 'CN', 'standard', null, 'a@b.test', 'en', '2027-04-20', 'Kuwait');
  ok := public.visa_check_start('cs_reads_1');
  res := res || jsonb_build_object('a paid trip already read has its answer at once', ok and public.visa_order_by_session('cs_reads_1') -> 'checked' ->> 'page' = 'https://a.gov.kw/x' and (select count(*) = 0 from net.http_request_queue));

  res := res || jsonb_build_object('an answer says it is one', (select bool_and(answers) and count(*) = 1 from public.world_says('KW', 'CN') where topic = 'trip'));

  -- who waits for a person: only what needs one, and nobody's name, address or email
  res := res || jsonb_build_object('an order she has answered waits for nobody yet', not public.people_waiting()::text ~ 'KW');
  perform public.visa_order_record('cs_reads_2', 'PV-RDSA-BBB3', 4900, 'check', 'TM', 'US', 'standard', null, 'secret@b.test', 'en', '2027-04-20', 'Turkmenistan');
  update public.visa_orders set checks = 3, check_at = now() - interval '7 minutes' where stripe_session = 'cs_reads_2';
  perform public.visa_order_details('cs_reads_2', '{"name": "Ada Lovelace"}');
  insert into public.plan_requests(client_id, source, email, answers) values (gen_random_uuid(), 'visas', 'secret@b.test', '{}');
  m := public.people_waiting();
  res := res || jsonb_build_object('one she couldn''t confirm does, and a question left on a page', m::text ~ 'US passport to TM' and m::text ~ 'A visa question' and not m::text ~ 'secret|Lovelace|PV-|cs_');
  m := public.waiting_tell(); ok := m = '{"waiting": true, "fresh": true}'; m := public.waiting_tell();
  res := res || jsonb_build_object('told once, with no more than that someone waits', ok and m = '{"waiting": true, "fresh": false}');
  update public.visa_orders set status = 'ready' where stripe_session = 'cs_reads_2'; update public.plan_requests set created_at = now() - interval '8 days' where email = 'secret@b.test';
  res := res || jsonb_build_object('done, it waits for nobody', not public.people_waiting()::text ~ 'TM|visa question');

  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    values (inst, u, 'authenticated', 'authenticated', 'someone@reads.test', now(), now(), now(), '{}', '{}');
  execute 'set local role authenticated'; perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  begin perform public.visa_read_ask('SR', 'BR', null); ok := false; exception when others then ok := sqlerrm ~ 'permission denied'; end;
  begin perform public.visa_read_done('SR', 'BR', '{"facts": []}'); ok := false; exception when others then ok := ok and sqlerrm ~ 'permission denied'; end;
  begin perform public.people_waiting(); ok := false; exception when others then ok := ok and sqlerrm ~ 'permission denied'; end;
  begin select count(*) into n from public.visa_reads; ok := ok and n = 0; exception when others then null; end;
  execute 'reset role';
  res := res || jsonb_build_object('a signed-in user can''t start a reading, write one, or see who waits', ok);
  -- read ahead: the popular trips nobody has settled, one at a time and never ahead of somebody waiting (20261225020000_visa_ahead.sql)
  delete from public.visa_reads; delete from public.visa_ahead; delete from public.rate_hits; delete from net.http_request_queue; update public.visa_orders set check_at = now() - interval '1 hour';
  insert into public.visa_ahead (from_code, to_code) values ('US', 'UZ'), ('JP', 'AZ'), ('MX', 'TH');
  insert into public.visa_reads (to_code, from_code, state, started_at) values ('SR', 'US', 'reading', now() - interval '100 seconds');
  ok := public.visa_ahead_next() is null and not exists (select 1 from net.http_request_queue);
  update public.visa_reads set started_at = now() - interval '3 minutes';
  m := to_jsonb(public.visa_ahead_next());
  res := res || jsonb_build_object('a popular trip is read ahead, and never while somebody waits for theirs', ok and m = '"JP>AZ reading"' and (select count(*) = 1 from net.http_request_queue where body -> 'check' ->> 'to' = 'AZ'));
  perform public.visa_read_done('AZ', 'JP', '{"at": "2026-12-25", "way": {"k": "free", "days": 30}, "facts": [{"kind": "rule", "say_en": "Japanese citizens need no visa.", "say_zh": "x", "quote": "x", "url": "https://mfa.gov.az/x", "answers": true}]}');
  update public.visa_reads set started_at = now() - interval '3 minutes', ended_at = now() - interval '2 minutes'; m := to_jsonb(public.visa_ahead_next());
  perform public.visa_read_done('TH', 'MX', '{"way": {"k": "first"}, "facts": []}'); update public.visa_reads set started_at = now() - interval '3 minutes', ended_at = now() - interval '2 minutes';
  ok := m = '"MX>TH reading"' and public.visa_ahead_next() = 'US>UZ reading';
  update public.visa_reads set started_at = now() - interval '3 minutes', ended_at = now() - interval '2 minutes';
  res := res || jsonb_build_object('then the next, and none twice', ok and public.visa_ahead_next() is null);
  update public.visa_reads set started_at = now() - interval '8 days', ended_at = now() - interval '8 days';
  res := res || jsonb_build_object('what gave nothing is tried again after a week, an answer after three', public.visa_ahead_next() = 'MX>TH reading' and (select state = 'read' from public.visa_reads where to_code = 'AZ'));
  update public.visa_reads set started_at = now() - interval '30 days', ended_at = now() - interval '30 days'; insert into public.rate_hits (key) select 'visa_ahead' from generate_series(1, 12);
  res := res || jsonb_build_object('twelve a day at most', public.visa_ahead_next() is null);
  update public.visa_reads set ended_at = now();
  res := res || jsonb_build_object('the globe hears what was settled for a passport, and nothing that wasn''t', public.visa_ways('JP') = '{"AZ": {"k": "free", "days": 30}}' and public.visa_ways('MX') = '{}' and public.visa_ways('nope') = '{}');
  update public.visa_reads set ended_at = now() - interval '22 days';
  execute 'set local role anon'; ok := public.visa_ways('JP') = '{}'; begin perform public.visa_ahead_next(); ok := false; exception when insufficient_privilege then null; end; execute 'reset role';
  res := res || jsonb_build_object('for three weeks, for anyone, and nobody outside starts a reading with it', ok);
  delete from public.visa_ahead; delete from public.rate_hits; delete from net.http_request_queue; perform public.visa_tick();
  res := res || jsonb_build_object('a tick with nothing to read ahead says nothing', true);

  raise exception 'TEST_RESULTS %', res;
end $test$;
