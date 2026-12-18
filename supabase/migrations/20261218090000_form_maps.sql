-- Maps of agency forms Placetta never mapped by hand, learned from filings owners confirmed (src/forms/newForm.ts;
-- docs/NEW-FORMS.md "Learned maps").
--   form_maps              one row per agency PDF (its fingerprint: the hash of its box names): what each box means
--                          (the business's legal name, the mailing address's ZIP), never anyone's answer. Which
--                          workspaces confirmed it, so a meaning one business confirmed is shown to confirm and one two
--                          businesses confirmed is written.
--   form_map_save(...)     a workspace's confirmed meanings merged in, once per workspace. Service role only.
-- Safe to run twice.

create table if not exists public.form_maps (
  fingerprint text primary key check (fingerprint ~ '^[0-9a-f]{64}$'),
  name text not null check (length(name) <= 200),
  boxes jsonb not null default '{}'::jsonb check (jsonb_typeof(boxes) = 'object'),
  workspaces text[] not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.form_maps enable row level security;
revoke all on public.form_maps from anon, authenticated;

-- boxes: { "<box name>": { "c": "<concept>", "p": "<part>", "by": ["<workspace>", ...] } }
create or replace function public.form_map_save(p_fingerprint text, p_name text, p_workspace text, p_boxes jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare k text; v jsonb; had jsonb; cur jsonb;
begin
  if p_fingerprint !~ '^[0-9a-f]{64}$' or jsonb_typeof(p_boxes) <> 'object' or length(p_workspace) > 80 then return; end if;
  insert into form_maps(fingerprint, name) values (p_fingerprint, left(p_name, 200)) on conflict (fingerprint) do nothing;
  select boxes into cur from form_maps where fingerprint = p_fingerprint for update;
  for k, v in select * from jsonb_each(p_boxes) loop
    exit when (select count(*) from jsonb_object_keys(cur)) > 600;
    continue when length(k) > 300 or jsonb_typeof(v->'c') <> 'string' or length(v->>'c') > 40 or length(coalesce(v->>'p', '')) > 20;
    had := cur->k;
    if had is null or had->>'c' <> v->>'c' or coalesce(had->>'p', '') <> coalesce(v->>'p', '') then
      -- a new meaning, or a different one: this workspace's confirmation starts it over
      cur := jsonb_set(cur, array[k], jsonb_build_object('c', v->>'c', 'p', coalesce(v->>'p', ''), 'by', jsonb_build_array(p_workspace)));
    elsif not (had->'by') ? p_workspace then
      cur := jsonb_set(cur, array[k, 'by'], (had->'by') || to_jsonb(p_workspace));
    end if;
  end loop;
  update form_maps set boxes = cur, workspaces = case when p_workspace = any(workspaces) then workspaces else (workspaces || p_workspace)[greatest(1, cardinality(workspaces) - 48):] end, updated_at = now()
    where fingerprint = p_fingerprint;
end $$;
revoke all on function public.form_map_save(text, text, text, jsonb) from public, anon, authenticated;
