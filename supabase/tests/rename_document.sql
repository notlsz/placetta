-- rename_document: a member renames their own upload in any language; nothing else about the row can change, and
-- nobody outside the workspace can. Run with scripts/test-db.sh.
do $test$
declare
  a uuid := gen_random_uuid(); m uuid := gen_random_uuid(); v uuid := gen_random_uuid(); x uuid := gen_random_uuid(); w uuid := gen_random_uuid();
  mine uuid := gen_random_uuid(); hers uuid := gen_random_uuid(); bare uuid := gen_random_uuid();
  res jsonb := '{}'::jsonb; got text; ok boolean; n int; was public.documents; now_ public.documents;
  inst uuid := '00000000-0000-0000-0000-000000000000';
begin
  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values
    (inst, a, 'authenticated', 'authenticated', 'owner@rename.test', now(), now(), now(), '{}', '{}'),
    (inst, m, 'authenticated', 'authenticated', 'member@rename.test', now(), now(), now(), '{}', '{}'),
    (inst, v, 'authenticated', 'authenticated', 'viewer@rename.test', now(), now(), now(), '{}', '{}'),
    (inst, x, 'authenticated', 'authenticated', 'stranger@rename.test', now(), now(), now(), '{}', '{}');
  insert into public.workspaces (id, name, authorized_at, authorized_by, created_by) values (w, 'Rename Tea', now(), a, a);
  insert into public.workspace_members (workspace_id, user_id, role) values (w, a, 'owner'), (w, m, 'member'), (w, v, 'viewer');
  insert into public.billing (workspace_id, comped) values (w, true);
  insert into public.documents (id, workspace_id, name, path, size, mime, source, uploaded_by) values
    (mine, w, 'IMG_4471.PDF', w::text || '/' || gen_random_uuid()::text || '/IMG_4471.PDF', 10, 'application/pdf', 'customer', a),
    (hers, w, 'DE 1, filled, version 1.pdf', w::text || '/' || gen_random_uuid()::text || '/de1.pdf', 10, 'application/pdf', 'agent', a),
    (bare, w, 'notes', w::text || '/' || gen_random_uuid()::text || '/notes', 10, null, 'customer', a);
  select * into was from public.documents where id = mine;

  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', m, 'role', 'authenticated', 'aal', 'aal1')::text, true);

  got := public.rename_document(mine, '营业执照');
  res := res || jsonb_build_object('Chinese, and the extension is kept as it was', got = '营业执照.pdf');
  got := public.rename_document(mine, 'عقد الإيجار.pdf');
  res := res || jsonb_build_object('Arabic', got = 'عقد الإيجار.pdf');
  got := public.rename_document(mine, '賃貸契約書 2026 🍵.pdf');
  res := res || jsonb_build_object('Japanese with an emoji', got = '賃貸契約書 2026 🍵.pdf');
  got := public.rename_document(mine, E'  Bail \n commercial\t (signé)  ');
  res := res || jsonb_build_object('line breaks and tabs become one space, ends trimmed', got = 'Bail commercial (signé).pdf');
  got := public.rename_document(mine, 'lease.png');
  res := res || jsonb_build_object('a PDF cannot be relabeled as a photo', got = 'lease.png.pdf');
  got := public.rename_document(bare, 'Заметки');
  res := res || jsonb_build_object('a file with no extension takes any name', got = 'Заметки');

  begin perform public.rename_document(mine, '../other/lease'); ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('a slash is refused', ok);
  begin perform public.rename_document(mine, E' \n '); ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('an empty name is refused', ok);
  begin perform public.rename_document(mine, repeat('长', 201)); ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('over 200 characters is refused', ok);
  begin perform public.rename_document(hers, 'mine now.pdf'); ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('what Odelia prepared keeps its name', ok);
  begin update public.documents set name = 'direct.pdf' where id = mine; get diagnostics n = row_count; ok := n = 0; exception when others then ok := true; end;
  res := res || jsonb_build_object('a direct update is still refused', ok);

  perform set_config('request.jwt.claims', json_build_object('sub', v, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.rename_document(mine, 'viewer.pdf'); ok := false; exception when others then ok := true; end;
  res := res || jsonb_build_object('a viewer cannot rename', ok);
  perform set_config('request.jwt.claims', json_build_object('sub', x, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  begin perform public.rename_document(mine, 'stranger.pdf'); ok := false; exception when sqlstate 'P0002' then ok := true; when others then ok := false; end;
  res := res || jsonb_build_object('someone outside gets not found', ok);
  begin perform public.rename_document(gen_random_uuid(), 'nothing.pdf'); ok := false; exception when sqlstate 'P0002' then ok := true; when others then ok := false; end;
  res := res || jsonb_build_object('an id that is not there reads the same', ok);

  execute 'reset role'; perform set_config('request.jwt.claims', '', true);
  select * into now_ from public.documents where id = mine;
  res := res || jsonb_build_object('only the name changed: path, size, type, source and uploader are as they were',
    now_.name = 'lease.png.pdf' and now_.path = was.path and now_.size = was.size and now_.mime = was.mime and now_.source = was.source and now_.uploaded_by = was.uploaded_by and now_.created_at = was.created_at);
  select count(*) into n from public.audit_log where workspace_id = w and action->>'en' = 'Renamed a document';
  res := res || jsonb_build_object('each rename left a line in the audit trail, with the old name', n = 6
    and exists (select 1 from public.audit_log where workspace_id = w and object->>'en' = '营业执照.pdf' and detail->>'en' = 'Was IMG_4471.PDF' and actor_id = m));
  raise exception 'TEST_RESULTS %', res;
end $test$;
