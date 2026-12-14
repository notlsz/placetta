-- A lesson in another script is its own lesson (docs/LESSONS.md, 2026-12-13).
-- lesson_add found "the same lesson" by md5 of its text with everything but a to z and 0 to 9 removed, so a lesson's
-- Japanese, Chinese, Korean, Arabic or Cyrillic letters counted for nothing: two businesses' different sentences from
-- one Shinjuku or Taipei agency page (a registry proposal carries the page's own sentence) were one lesson, the second
-- business was counted as confirming a sentence it never read, and that sentence went live on two businesses.
-- Now only ASCII punctuation and spaces are dropped. A lesson whose text is all ASCII keeps the fingerprint it had,
-- so nothing stored changes; a lesson stored before this under its old fingerprint is still found by its own text.

create or replace function public.lesson_fp(p_text text) returns text
language sql immutable set search_path = '' as $$
  select md5(regexp_replace(lower(coalesce(p_text, '')), '[\x01-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f[:space:]]+', '', 'g'))
$$;
revoke execute on function public.lesson_fp(text) from public, anon, authenticated;

create or replace function public.lesson_add(p_ws uuid, p_kind text, p_key text, p_en text, p_zh text, p_url text, p_official boolean)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; fp text := public.lesson_fp(p_en); old_fp text := md5(regexp_replace(lower(p_en), '[^a-z0-9]+', '', 'g'));
begin
  if (select count(*) from public.odelia_lesson_votes where workspace_id = p_ws and at > now() - interval '1 day') >= 30 then
    return null;
  end if;
  -- a lesson that reads like instructions, or carries a link or an address, never enters the network
  if not public.lesson_text_ok(p_en) or not public.lesson_text_ok(p_zh) then
    return null;
  end if;
  -- the same text stored before this migration, under the fingerprint that dropped its other letters
  if fp <> old_fp then
    select id into v_id from public.odelia_lessons where key = p_key and fingerprint = old_fp and public.lesson_fp(text_en) = fp limit 1;
  end if;
  if v_id is null then
    insert into public.odelia_lessons (kind, key, text_en, text_zh, source_url, official, fingerprint)
    values (p_kind, p_key, p_en, coalesce(nullif(p_zh, ''), p_en), p_url, coalesce(p_official, false), fp)
    on conflict (key, fingerprint) do update set
      source_url = coalesce(public.odelia_lessons.source_url, excluded.source_url),
      official = public.odelia_lessons.official or excluded.official
    returning id into v_id;
  else
    update public.odelia_lessons set source_url = coalesce(source_url, p_url), official = official or coalesce(p_official, false) where id = v_id;
  end if;
  perform public.lesson_vote(v_id, p_ws, 1::smallint);
  return v_id;
end $$;
revoke execute on function public.lesson_add(uuid, text, text, text, text, text, boolean) from public, anon, authenticated;
