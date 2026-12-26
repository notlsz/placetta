-- The words confirmed filings proved mean an approved line (20261223140000_filer_lexicon.sql). Run with scripts/test-db.sh
-- (ends by raising TEST_RESULTS, so nothing is kept).
do $test$
declare res jsonb := '{}'::jsonb; ok boolean; w uuid := gen_random_uuid(); a uuid := gen_random_uuid();
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
    values ('00000000-0000-0000-0000-000000000000', a, 'authenticated', 'authenticated', 'o@lexicon.test', now(), now(), now(), '{}', '{}');
  insert into public.workspaces (id, name, authorized_at, authorized_by, created_by) values (w, 'Lex', now(), a, a);
  delete from public.agent_skills where kind = 'portal';
  perform public.filer_save_skill('portal:a.gov:x', 'A', '{"version":1,"steps":[
    {"action":"fill","selector":"label:Entity name","field":"Legal name","q":"entity name","heading":"H","url":"https://a.gov"},
    {"action":"fill","selector":"label:Name","field":"Legal name","q":"name"},
    {"action":"fill","selector":"label:Month","field":"Formation date","part":"month","q":"month"},
    {"action":"check","selector":"choice:alcohol served","on":true,"field":"Sells alcohol","q":"alcohol served"},
    {"action":"check","selector":"label:I agree","on":true,"q":"i agree"},
    {"action":"click","selector":"button:Next","q":"next","field":"x"}]}', 3, 5, 5);
  perform public.filer_save_skill('portal:b.gov:y', 'B', '{"version":1,"steps":[
    {"action":"fill","selector":"label:Entity name","field":"Legal name","q":"entity name"},
    {"action":"fill","selector":"label:Name","field":"Owner name","q":"name"}]}', 1, 5, 5);
  perform public.filer_save_skill('portal:off.gov:z', 'Off', '{"version":1,"steps":[{"action":"fill","field":"City","q":"town"}]}', 1, 5, 5);
  update public.agent_skills set enabled = false where key = 'portal:off.gov:z';
  insert into public.agent_skills (workspace_id, key, kind, name, description, body, source, enabled)
    values (w, 'portal:own.gov:q', 'portal', 'Own', '', '{"steps":[{"action":"fill","field":"City","q":"our town"}]}', 'agent', true);
  res := res || jsonb_build_object(
    'words two portals agree on', (select line from public.filer_lexicon() where question = 'entity name') = 'Legal name',
    'words that meant two lines come back with none', (select count(*) = 1 and bool_and(line is null) from public.filer_lexicon() where question = 'name'),
    'a choice''s question counts', (select line from public.filer_lexicon() where question = 'alcohol served') = 'Sells alcohol',
    'never a part of a date, a press, or an answer no line gave', not exists (select 1 from public.filer_lexicon() where question in ('month', 'next', 'i agree')),
    'never a switched-off skill, nor a workspace''s own', not exists (select 1 from public.filer_lexicon() where question in ('town', 'our town')),
    'the worker may read it', has_function_privilege('placetta_filer', 'public.filer_lexicon()', 'execute'),
    'nobody signed in may', not has_function_privilege('authenticated', 'public.filer_lexicon()', 'execute') and not has_function_privilege('anon', 'public.filer_lexicon()', 'execute'));
  raise exception 'TEST_RESULTS %', res;
end
$test$;
