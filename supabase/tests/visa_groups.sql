-- One link for a group chat (20261225010000_visa_groups.sql): everyone adds their own passport, nobody is shown another
-- person's key, only people on the trip change it and only what is theirs, and a robot can't fill it. Run with
-- scripts/test-db.sh (ends by raising TEST_RESULTS).
do $test$
declare
  res jsonb := '{}'::jsonb; ok boolean; m jsonb; n int; i int; e text;
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid(); x uuid := gen_random_uuid();
  g text := 'abcdefgh23';
begin
  delete from public.rate_hits;
  m := public.visa_group(g, a, 'see');
  res := res || jsonb_build_object('a link nobody made is empty, and looking doesn''t make it', m = '{"people": []}' and not exists (select 1 from public.visa_groups));
  m := public.visa_group(g, x, 'join', '{"cc": "US"}');
  res := res || jsonb_build_object('nor does joining it', m = '{"people": []}' and not exists (select 1 from public.visa_groups));
  m := public.visa_group(g, a, 'start', '{"cc": "US", "with": ["CN", "IN", "nope!", "GB"], "wants": ["JP", "th", "<b>"]}');
  res := res || jsonb_build_object('made with the friends already added, and what isn''t a country is left out', jsonb_array_length(m -> 'people') = 4
    and m -> 'people' -> 0 = '{"cc": "US", "us": false, "has": "", "mine": true, "seat": 1, "taken": true, "wants": ["JP", "TH"]}'::jsonb and m -> 'people' -> 1 ->> 'cc' = 'CN' and (m -> 'people' -> 1 ->> 'taken') = 'false');
  res := res || jsonb_build_object('nobody is ever shown a key', m::text !~ a::text and public.visa_group(g, null, 'see')::text !~ a::text);
  m := public.visa_group(g, null, 'see');
  res := res || jsonb_build_object('whoever has the link sees who is on it, and is nobody on it', jsonb_array_length(m -> 'people') = 4 and not (m::text ~ '"mine": true'));
  m := public.visa_group(g, b, 'join', '{"cc": "IN"}');
  res := res || jsonb_build_object('a friend already added takes that seat, and isn''t there twice', jsonb_array_length(m -> 'people') = 4 and (select count(*) = 1 from jsonb_array_elements(m -> 'people') p where p ->> 'mine' = 'true' and p ->> 'cc' = 'IN'));
  m := public.visa_group(g, c, 'join', '{"cc": "IN"}');
  res := res || jsonb_build_object('another with the same passport has a seat of their own', jsonb_array_length(m -> 'people') = 5 and (select count(*) = 1 from jsonb_array_elements(m -> 'people') p where p ->> 'mine' = 'true'));
  m := public.visa_group(g, b, 'join', '{"cc": "FR"}');
  res := res || jsonb_build_object('joining again changes one''s own passport', jsonb_array_length(m -> 'people') = 5 and (select p ->> 'cc' = 'FR' from jsonb_array_elements(m -> 'people') p where p ->> 'mine' = 'true'));
  m := public.visa_group(g, b, 'want', '{"wants": ["TH", "TH", "VN"]}');
  res := res || jsonb_build_object('places marked are one''s own, each once', (select p -> 'wants' = '["TH", "VN"]'::jsonb from jsonb_array_elements(m -> 'people') p where p ->> 'mine' = 'true') and m -> 'people' -> 0 -> 'wants' = '["JP", "TH"]'::jsonb);

  -- a stranger with the link who hasn't joined changes nothing
  perform public.visa_group(g, x, 'want', '{"wants": ["FR"]}'); perform public.visa_group(g, x, 'add', '{"cc": "BR"}'); perform public.visa_group(g, x, 'drop', '{"seat": 2}'); perform public.visa_group(g, x, 'me', '{"cc": "BR"}');
  m := public.visa_group(g, a, 'see');
  res := res || jsonb_build_object('somebody who hasn''t joined changes nothing', jsonb_array_length(m -> 'people') = 5 and m::text !~ 'BR');
  m := public.visa_group(g, b, 'drop', '{"seat": 1}');
  res := res || jsonb_build_object('nobody removes a person who has joined', jsonb_array_length(m -> 'people') = 5);
  m := public.visa_group(g, b, 'drop', '{"seat": 2}');
  res := res || jsonb_build_object('a seat nobody has taken can go', jsonb_array_length(m -> 'people') = 4 and m::text !~ 'CN');
  m := public.visa_group(g, c, 'drop', jsonb_build_object('seat', (select seat from public.visa_group_people where group_id = g and me = c)));
  res := res || jsonb_build_object('and so can oneself', jsonb_array_length(m -> 'people') = 3 and not (m::text ~ '"mine": true'));

  for i in 1..20 loop perform public.visa_group(g, a, 'add', '{"cc": "DE"}'); end loop;
  m := public.visa_group(g, x, 'join', '{"cc": "BR"}');
  res := res || jsonb_build_object('twelve people at most', jsonb_array_length(m -> 'people') = 12 and m::text !~ 'BR');
  perform public.visa_group(g, a, 'start', '{"cc": "US", "with": ["ZA"]}'); m := public.visa_group(g, a, 'see');
  res := res || jsonb_build_object('starting it twice doesn''t add the friends twice', m::text !~ 'ZA' and jsonb_array_length(m -> 'people') = 12);

  -- a trip the server lost, begun again from its own link by two friends at once: the second takes the seat with their passport
  perform public.visa_group('mnpqrstuvw', a, 'start', '{"cc": "IN", "with": ["US", "CN"]}'); m := public.visa_group('mnpqrstuvw', x, 'start', '{"cc": "CN", "with": ["US", "IN"]}');
  res := res || jsonb_build_object('begun by two at once, a trip has everyone once', jsonb_array_length(m -> 'people') = 3 and (select string_agg(p ->> 'cc' || (p ->> 'taken') || (p ->> 'mine'), ',' order by p ->> 'cc') from jsonb_array_elements(m -> 'people') p) = 'CNtruetrue,INtruefalse,USfalsefalse');

  -- a United States visa: said for oneself and for a friend who hasn't come, kept when they do, never by somebody else, never for an American
  perform public.visa_group('usvisa2345', a, 'start', '{"cc": "US", "us": true, "with": ["CN+", "IN", "US+"]}'); m := public.visa_group('usvisa2345', a, 'us', '{"seat": 3, "on": true}');
  ok := (select string_agg(p ->> 'cc' || (p ->> 'us'), ',' order by (p ->> 'seat')::int) from jsonb_array_elements(m -> 'people') p) = 'USfalse,CNtrue,INtrue,USfalse';
  m := public.visa_group('usvisa2345', x, 'join', '{"cc": "CN", "us": false}'); perform public.visa_group('usvisa2345', a, 'us', '{"seat": 2, "on": true}'); m := public.visa_group('usvisa2345', x, 'see');
  ok := ok and (select p ->> 'us' from jsonb_array_elements(m -> 'people') p where (p ->> 'mine')::boolean) = 'false';
  m := public.visa_group('usvisa2345', x, 'us', '{"on": true}'); ok := ok and (select p ->> 'us' from jsonb_array_elements(m -> 'people') p where (p ->> 'mine')::boolean) = 'true';
  m := public.visa_group('usvisa2345', x, 'me', '{"cc": "US"}'); ok := ok and (select p ->> 'us' from jsonb_array_elements(m -> 'people') p where (p ->> 'mine')::boolean) = 'false';
  res := res || jsonb_build_object('a US visa is said for oneself or for a friend who hasn''t come, and never for an American', ok);

  -- which visas are in a passport: in one order, only kinds there are, never the passport's own country's; a friend's until they come and say it themselves
  perform public.visa_group('hasvisa234', a, 'start', '{"cc": "US", "has": "-US-SCH", "with": ["CN-SCH-US", "GB-GB-US", "IN-XX-JP", "BR-<b>", "FR+"]}'); m := public.visa_group('hasvisa234', a, 'see');
  ok := (select string_agg(p ->> 'cc' || (p ->> 'has'), ',' order by (p ->> 'seat')::int) from jsonb_array_elements(m -> 'people') p) = 'US-SCH,CN-US-SCH,GB-US,IN-JP,FR-US';
  m := public.visa_group('hasvisa234', x, 'join', '{"cc": "CN", "has": "CA-SCH"}'); ok := ok and (select p ->> 'has' from jsonb_array_elements(m -> 'people') p where (p ->> 'mine')::boolean) = '-SCH-CA' and jsonb_array_length(m -> 'people') = 5;
  perform public.visa_group('hasvisa234', a, 'has', '{"seat": 2, "has": "-US"}'); m := public.visa_group('hasvisa234', a, 'has', '{"seat": 4, "has": ""}');
  ok := ok and (select string_agg(p ->> 'cc' || (p ->> 'has'), ',' order by (p ->> 'seat')::int) from jsonb_array_elements(m -> 'people') p) = 'US-SCH,CN-SCH-CA,GB-US,IN,FR-US';
  m := public.visa_group('hasvisa234', x, 'me', '{"cc": "CA"}'); ok := ok and (select p ->> 'has' from jsonb_array_elements(m -> 'people') p where (p ->> 'mine')::boolean) = '-SCH';
  res := res || jsonb_build_object('the visas in each passport: said by whoever holds it, in one order, never its own country''s', ok);

  m := public.visa_group('withhas234', a, 'start', '{"cc": "US", "has": "", "us": false, "with": ["CN", "IN", "CN"], "with_has": ["-US-SCH", "", "-XX-GB"]}');
  res := res || jsonb_build_object('the friends'' visas come beside their passports, in the same order', (select string_agg(p ->> 'cc' || (p ->> 'has'), ',' order by (p ->> 'seat')::int) from jsonb_array_elements(m -> 'people') p) = 'US,CN-US-SCH,IN,CN-GB');

  -- what isn't a link, a passport or an act
  ok := public.visa_group('../x', a, 'start', '{"cc": "US"}') = '{"people": []}' and public.visa_group(null, a, 'see') = '{"people": []}';
  begin perform public.visa_group('bcdefgh234', a, 'start', '{"cc": "United States"}'); ok := false; exception when others then null; end;
  begin perform public.visa_group(g, a, 'delete', '{}'); ok := false; exception when others then null; end;
  begin perform public.visa_group(g, null, 'add', '{"cc": "US"}'); ok := false; exception when others then null; end;
  ok := ok and public.visa_group(g, a, 'want', jsonb_build_object('wants', (select jsonb_agg(repeat('x', 100)) from generate_series(1, 200)))) is not null;
  res := res || jsonb_build_object('what isn''t a link, a passport or something to do is refused', ok and not exists (select 1 from public.visa_groups where id = 'bcdefgh234'));

  -- a robot: 40 new links an hour from one address, 240 changes an hour on one
  delete from public.rate_hits; n := 0;
  for i in 1..45 loop begin perform public.visa_group('zz' || lpad(translate(i::text, '01', 'ab'), 8, 'k'), a, 'start', '{"cc": "US"}'); n := n + 1; exception when others then e := sqlerrm; end; end loop;
  res := res || jsonb_build_object('one address makes forty links an hour', n = 40 and e like 'Too many new trips%');
  delete from public.rate_hits; insert into public.rate_hits (key) select 'visa_group:' || g from generate_series(1, 240); ok := false;
  begin perform public.visa_group(g, a, 'want', '{"wants": []}'); exception when others then ok := sqlerrm like 'Too many changes%'; end;
  res := res || jsonb_build_object('one link takes 240 changes an hour, and can still be seen', ok and jsonb_array_length(public.visa_group(g, a, 'see') -> 'people') = 12);

  -- the website's visitor goes through the door and nowhere else
  execute 'set local role anon';
  ok := jsonb_array_length(public.visa_group(g, a, 'see') -> 'people') = 12;
  begin perform 1 from public.visa_group_people; ok := false; exception when insufficient_privilege then null; end;
  begin perform 1 from public.visa_groups; ok := false; exception when insufficient_privilege then null; end;
  execute 'reset role';
  res := res || jsonb_build_object('a visitor reads the trip they have the link to, never the tables', ok);
  delete from public.visa_groups where id = g;
  res := res || jsonb_build_object('a link that is deleted takes its people with it', not exists (select 1 from public.visa_group_people where group_id = g));
  raise exception 'TEST_RESULTS %', res;
end $test$;
