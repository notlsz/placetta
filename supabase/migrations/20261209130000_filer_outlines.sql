-- Outlines for portals Odelia has no steps for (worker/filer/src/nearest.ts; docs/SELF-IMPROVEMENT.md, gap 4): every
-- form she has filed on a live portal or been taught there, given to the worker as its kinds of step only, so a new
-- city's or country's portal starts from how the same kind of filing went elsewhere, and that grows with every filing.
--
--   filer_outlines()   the recorded skills shared by every workspace (agent_skills with no workspace, switched on, not
--                      waiting for review) and the taught playbooks the team approved (portal_playbooks). For a skill:
--                      each step's action and whether it was the login, the fee card, a send, or a box ticked where the
--                      control's name asks to agree or declare. For a taught playbook: each step's kind. Never a
--                      selector, a page's words, a heading, a value or which filing taught it.
-- Read only. The filer's own role and the server may call it; nobody signed in may. Safe to run twice.

create or replace function public.filer_outlines()
returns table (host text, official text, name text, source text, verified boolean, uses int, steps jsonb)
language sql stable security definer set search_path = '' as $$
  (select p.host, p.official, left(p.name, 300), 'taught', true, p.successes,
          coalesce((select jsonb_agg(s ->> 'do')
                      from jsonb_array_elements(case when jsonb_typeof(p.body -> 'playbook' -> 'forms' -> p.official -> 'steps') = 'array'
                                                     then p.body -> 'playbook' -> 'forms' -> p.official -> 'steps' else '[]'::jsonb end) s
                     where jsonb_typeof(s) = 'object' and s ? 'do'), '[]'::jsonb)
     from public.portal_playbooks p
    where p.status = 'approved'
    order by p.successes desc
    limit 1000)
  union all
  (select split_part(k.key, ':', 2), substr(k.key, length(split_part(k.key, ':', 2)) + 9), left(k.name, 300), 'recorded', true, k.uses,
          coalesce((select jsonb_agg(jsonb_build_object(
                             'a', s ->> 'action',
                             'login', s ? 'login',
                             'card', s ? 'card',
                             'submit', coalesce(s ->> 'submit', '') = 'true',
                             'agree', coalesce(s ->> 'selector', '') ~* '(agree|declar|certif|attest|consent|terms)'))
                      from jsonb_array_elements(case when jsonb_typeof(k.body -> 'steps') = 'array' then k.body -> 'steps' else '[]'::jsonb end) s
                     where jsonb_typeof(s) = 'object'), '[]'::jsonb)
     from public.agent_skills k
    where k.workspace_id is null and k.kind = 'portal' and k.enabled and cardinality(k.review_why) = 0
      and k.key ~ '^portal:[a-z0-9.-]+:.+$'
    order by k.uses desc
    limit 2000)
$$;

revoke execute on function public.filer_outlines() from public, anon, authenticated;
grant execute on function public.filer_outlines() to service_role;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'placetta_filer') then
    execute 'grant execute on function public.filer_outlines() to placetta_filer';
  end if;
end $$;
