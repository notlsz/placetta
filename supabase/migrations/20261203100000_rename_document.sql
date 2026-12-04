-- A person can rename a file they uploaded, in any language.
--
-- Until now a document's name was the name of the file on the phone it came from ("IMG_4471.jpg", "scan0003.pdf"),
-- for good: nobody may update public.documents (20261007193000_tighten_grants.sql), and that stays true. This is the
-- one narrow door, the way Google Drive and Dropbox rename: the name people read changes; the stored file, its path
-- and its type do not.
--
-- rename_document(p_id, p_name):
--   who     a member of the document's workspace (the same people who may add one), or the Placetta team
--   what    a document the business uploaded itself (source 'customer'). What Odelia prepared, what an agency sent
--           and a filing's receipt keep their names: the app and the audit trail refer to those by name.
--   name    any script. Line breaks, tabs and other control characters become a space; a slash or backslash is
--           refused (a name is not a path); 1 to 200 characters after trimming; the extension stays what it was, so a
--           PDF cannot be relabeled as a photo.
--   trail   one audit line with the old and the new name, written in the same transaction.
-- It returns the name as saved. Anyone else, and any id that isn't there, gets the same "not found".
-- Safe to run twice.
create or replace function public.rename_document(p_id uuid, p_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  d public.documents;
  n text := btrim(regexp_replace(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]', ' ', 'g'), '\s+', ' ', 'g'));
  ext_was text; ext_now text;
begin
  select * into d from public.documents where id = p_id;
  if not found or not (public.is_member(d.workspace_id) or public.is_staff()) then
    raise exception 'not found' using errcode = 'P0002';
  end if;
  if d.source <> 'customer' then
    raise exception 'only a file you uploaded can be renamed' using errcode = '42501';
  end if;
  if length(n) < 1 or length(n) > 200 or n ~ '[/\\]' then
    raise exception 'a name is 1 to 200 characters, with no slash' using errcode = '22023';
  end if;
  ext_was := lower(substring(d.name from '\.([A-Za-z0-9]{1,10})$'));
  ext_now := lower(substring(n from '\.([A-Za-z0-9]{1,10})$'));
  if ext_was is not null and ext_now is distinct from ext_was then
    if length(n) + length(ext_was) + 1 > 200 then
      raise exception 'a name is 1 to 200 characters, with no slash' using errcode = '22023';
    end if;
    n := n || '.' || ext_was;
  end if;
  if n = d.name then return n; end if;
  update public.documents set name = n where id = p_id;
  insert into public.audit_log (workspace_id, actor, actor_id, action, object, detail)
  values (d.workspace_id, case when public.is_member(d.workspace_id) then 'you' else 'team' end, auth.uid(),
          '{"en": "Renamed a document", "zh": "重命名了文件"}'::jsonb,
          jsonb_build_object('en', n, 'zh', n), jsonb_build_object('en', 'Was ' || d.name, 'zh', '原名 ' || d.name));
  return n;
end $$;
revoke execute on function public.rename_document(uuid, text) from public, anon;
grant execute on function public.rename_document(uuid, text) to authenticated;
