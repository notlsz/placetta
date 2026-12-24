-- The words portals ask for an approved line in, proven by filings an agency confirmed (worker/filer/src/mold.ts sight;
-- docs/SELF-IMPROVEMENT.md, molds): on a page nobody has filed, a box asked in words that earlier filings anywhere showed
-- to mean "Legal name" is filled by code, and the model is asked only about the rest. It grows with every filing.
--
--   filer_lexicon()   from the recorded skills shared by every workspace (switched on, not waiting for review): each
--                     question's words and the name of the approved line that answered it. A question that ever meant two
--                     different lines comes back with no line, so it's never used. Never a value, a selector, a heading, a
--                     part of a date or number, or which filing taught it; a question with a business's own words in it
--                     was never recorded (mold.ts forEveryone).
-- Read only. The filer's own role and the server may call it; nobody signed in may. Safe to run twice.

create or replace function public.filer_lexicon()
returns table (question text, line text)
language sql stable security definer set search_path = '' as $$
  select x.q, case when count(distinct x.f) = 1 then min(x.f) end
    from (select left(s ->> 'q', 160) as q, left(s ->> 'field', 200) as f
            from public.agent_skills k,
                 lateral jsonb_array_elements(case when jsonb_typeof(k.body -> 'steps') = 'array' then k.body -> 'steps' else '[]'::jsonb end) s
           where k.workspace_id is null and k.kind = 'portal' and k.enabled and cardinality(k.review_why) = 0
             and jsonb_typeof(s) = 'object' and s ->> 'action' in ('fill', 'select', 'check')
             and length(coalesce(s ->> 'q', '')) > 1 and coalesce(s ->> 'field', '') <> '' and not (s ? 'part')) x
   group by x.q
   order by count(*) desc
   limit 5000
$$;

revoke execute on function public.filer_lexicon() from public, anon, authenticated;
grant execute on function public.filer_lexicon() to service_role;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'placetta_filer') then
    execute 'grant execute on function public.filer_lexicon() to placetta_filer';
  end if;
end $$;
