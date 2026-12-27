-- Templates of agencies' PDFs, learned from the copies businesses approve (20261226210000_form_molds.sql). Run with
-- scripts/test-db.sh (ends by raising TEST_RESULTS, so nothing is kept). The merge cases are scripts/fixtures/mold-merge.json,
-- which npm run test:molds holds the reader's own merge to: the database and the app merge the same way.
\set cases `cat scripts/fixtures/mold-merge.json`
select set_config('test.molds', :'cases', false) \g /dev/null
do $test$
declare res jsonb := '{}'::jsonb; c jsonb; w uuid := gen_random_uuid(); w2 uuid := gen_random_uuid(); a uuid := gen_random_uuid(); fp text := repeat('a', 64); fp2 text := repeat('b', 64); fp3 text := repeat('c', 64); found jsonb;
  copy jsonb := '{"name":"Food permit","url":"https://x.gov/f.pdf","official":true,"by":"h1","boxes":{"Name":{"by":["h1"],"l":"Legal name","m":["legal_name|","dba|"]},"City":{"by":["h1"],"l":"City","h":"MAILING ADDRESS","m":["mailing|city"]}},"phrases":[["legal name","legal_name|"],["mailing address > city","mailing|city"]]}';
begin
  for c in select * from jsonb_array_elements(current_setting('test.molds')::jsonb) loop
    res := res || jsonb_build_object('merge: ' || (c ->> 'says'), public.form_mold_merge(c -> 'had', c -> 'now') = c -> 'want');
  end loop;
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    values ('00000000-0000-0000-0000-000000000000', a, 'authenticated', 'authenticated', 'o@molds.test', now(), now(), now(), '{}', '{}');
  insert into public.workspaces (id, name, authorized_at, authorized_by, created_by) values (w, 'Molds', now(), a, a), (w2, 'Molds two', now(), a, a);
  perform public.form_mold_learn(fp, copy);
  res := res || jsonb_build_object(
    'one copy makes a template', (select cardinality(taught_by) = 1 and boxes ? 'Name' and 'City' = any(names) from public.form_molds where fingerprint = fp),
    'and it is found by the form''s fingerprint', public.form_mold_find(fp, array['Name', 'City'], null) -> 'same' ->> 'copies' = '1',
    'its words are kept for other forms', (select holds = 'mailing|city' and forms = 1 from public.form_phrases_say(array['mailing address > city'], null)),
    'but never told to itself', not exists (select 1 from public.form_phrases_say(array['mailing address > city'], fp)));
  perform public.form_mold_learn(fp, jsonb_set(jsonb_set(jsonb_set(copy, '{by}', '"h2"'), '{boxes,Name,by}', '["h2"]'), '{boxes,Name,m}', '["legal_name|"]'));
  res := res || jsonb_build_object('a second copy settles what one left open', (select boxes -> 'Name' = '{"by":["h1","h2"],"l":"Legal name","m":["legal_name|"]}'::jsonb and cardinality(taught_by) = 2 from public.form_molds where fingerprint = fp));
  -- a new edition: other fingerprint, the same address or mostly the same boxes
  found := public.form_mold_find(fp2, array['Name', 'City', 'Extra'], null);
  res := res || jsonb_build_object('a new edition finds the old one by its boxes', found -> 'same' = 'null'::jsonb and jsonb_array_length(found -> 'near') = 1,
    'or by the agency''s address', jsonb_array_length(public.form_mold_find(fp2, array['Other'], 'https://x.gov/f.pdf') -> 'near') = 1,
    'a form with nothing in common finds none', jsonb_array_length(public.form_mold_find(fp2, array['Other', 'Else'], 'https://y.gov/g.pdf') -> 'near') = 0);
  -- held until the filing is approved
  perform public.form_mold_hold(w, 'app-1', fp2, copy || '{"by":"h3"}');
  res := res || jsonb_build_object('a filled copy waits for its filing''s approval', not exists (select 1 from public.form_molds where fingerprint = fp2) and (select count(*) = 1 from public.form_mold_drafts where workspace_id = w));
  insert into public.filings (workspace_id, app_id, title, agency, payload, status, approved_by, approved_at) values (w, 'app-1', '{"en":"T","zh":"T"}', '{"en":"A","zh":"A"}', '{}', 'requested', a, now());
  res := res || jsonb_build_object('approved, its copy is the next business''s template', exists (select 1 from public.form_molds where fingerprint = fp2) and not exists (select 1 from public.form_mold_drafts where workspace_id = w));
  -- a private document's words are never shared
  perform public.form_mold_learn(fp3, (copy - 'official' - 'url') || '{"by":"h4","phrases":[["our own lease line","address|"]]}');
  res := res || jsonb_build_object('a private document''s words aren''t kept for other forms', not exists (select 1 from public.form_phrases where phrase = 'our own lease line'),
    'nor is it offered as an edition of anything', jsonb_array_length(public.form_mold_find(repeat('d', 64), array['Name', 'City'], null) -> 'near') = 2);
  -- somebody's upload of the same form never changes what the agency's own file taught; the agency's takes over an upload's
  perform public.form_mold_learn(fp, (copy - 'official') || '{"by":"h5","boxes":{"Name":{"by":["h5"],"m":["agent|"]}}}');
  res := res || jsonb_build_object('an uploaded copy never changes an agency form''s template', (select boxes -> 'Name' -> 'm' = '["legal_name|"]'::jsonb and not boxes -> 'Name' ? 'no' and cardinality(taught_by) = 2 from public.form_molds where fingerprint = fp));
  perform public.form_mold_learn(fp3, copy || '{"by":"h6","boxes":{"Name":{"by":["h6"],"m":["dba|"]}}}');
  res := res || jsonb_build_object('and the agency''s own file takes over an upload''s', (select official and boxes = '{"Name":{"by":["h6"],"m":["dba|"]}}'::jsonb and taught_by = '{h6}' from public.form_molds where fingerprint = fp3));
  perform public.form_mold_hold(w2, 'app-9', fp, copy);
  delete from public.workspaces where id = w2;
  res := res || jsonb_build_object('a deleted workspace''s held copies go with it', not exists (select 1 from public.form_mold_drafts where workspace_id = w2),
    'nothing malformed is kept', public.form_mold_learn('zz', copy) = 0 and public.form_mold_learn(repeat('e', 64), '{"by":"x","boxes":[]}') = 0,
    'nobody signed in may read or teach', not has_table_privilege('authenticated', 'public.form_molds', 'select') and not has_table_privilege('anon', 'public.form_mold_drafts', 'select') and not has_function_privilege('authenticated', 'public.form_mold_learn(text, jsonb)', 'execute') and not has_function_privilege('anon', 'public.form_mold_find(text, text[], text)', 'execute'));
  raise exception 'TEST_RESULTS %', res;
end
$test$;
