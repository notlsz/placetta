-- Templates of agencies' PDFs, made by filling them (src/forms/formMold.ts; docs/NEW-FORMS.md "Templates"). Every copy a
-- business approves says what each box of that form is for, so the next business starts from it.
--   form_molds           one row per edition of a form (its fingerprint: its box names and where they sit; for a PDF with
--                        no boxes, the file's own hash): for each box, what it means ("the mailing address's city"), or
--                        that only this form asks it, or that it was left empty; and the words printed beside it. Never
--                        anyone's answer. Who taught it is a hash, not a workspace.
--   form_mold_drafts     what a filled copy taught, held until its filing is approved (or its owner says yes)
--   form_phrases         what a box's words meant, by form: for forms nobody has filed. Agencies' own PDFs only.
--   form_mold_merge(...) a new copy into the template: what both allow stays; what a copy contradicts gives way once as
--                        many copies are against it as for it. The same rule as merge() in formMold.ts
--   form_mold_find(...)  this form's template, or those of forms with the same boxes or address (an older edition)
--   form_mold_learn(...) one approved copy learned
--   form_mold_hold(...)  one filled copy held for its filing
-- form_maps (20261218090000) kept only boxes her reader had already read and is no longer read; it never held a row.
-- Service role only. Safe to run twice.

create table if not exists public.form_molds (
  fingerprint text primary key check (fingerprint ~ '^[0-9a-f]{64}$'),
  name text not null check (length(name) <= 200),
  url text check (length(url) <= 600),
  official boolean not null default false,
  boxes jsonb not null default '{}'::jsonb check (jsonb_typeof(boxes) = 'object'),
  names text[] not null default '{}',
  taught_by text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists form_molds_names on public.form_molds using gin (names);
create index if not exists form_molds_url on public.form_molds (url) where url is not null;

create table if not exists public.form_mold_drafts (
  id bigint generated always as identity primary key,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  app_id text not null check (length(app_id) <= 200),
  fingerprint text not null check (fingerprint ~ '^[0-9a-f]{64}$'),
  copy jsonb not null check (jsonb_typeof(copy) = 'object'),
  created_at timestamptz not null default now(),
  unique (workspace_id, app_id, fingerprint)
);

create table if not exists public.form_phrases (
  phrase text not null check (length(phrase) <= 200),
  holds text not null check (length(holds) <= 60),
  fingerprint text not null references public.form_molds(fingerprint) on delete cascade,
  primary key (phrase, fingerprint)
);

alter table public.form_molds enable row level security;
alter table public.form_mold_drafts enable row level security;
alter table public.form_phrases enable row level security;
revoke all on public.form_molds, public.form_mold_drafts, public.form_phrases from anon, authenticated;

-- one box: h what the template says, n what this copy says (merge() in src/forms/formMold.ts, box by box)
create or replace function public.form_mold_box(h jsonb, n jsonb) returns jsonb
language plpgsql immutable set search_path = '' as $$
declare t int; e int; keep jsonb; who jsonb; agreed jsonb; no int;
begin
  if h is null then return n; end if;
  if n is null then return h; end if;
  -- the only business that taught this box, filing it again: its newer copy is its correction
  if jsonb_array_length(h -> 'by') = 1 and h -> 'by' = n -> 'by' then
    if n ? 'm' or n ? 'q' or n ? 't' or not (h ? 'm' or h ? 'q' or h ? 't') then
      return n || jsonb_strip_nulls(jsonb_build_object('l', coalesce(n -> 'l', h -> 'l'), 'h', coalesce(n -> 'h', h -> 'h')));
    end if;
    return h;
  end if;
  t := coalesce((h ->> 't')::int, 0) + coalesce((n ->> 't')::int, 0);
  e := coalesce((h ->> 'e')::int, 0) + coalesce((n ->> 'e')::int, 0);
  keep := jsonb_strip_nulls(jsonb_build_object('l', coalesce(h -> 'l', n -> 'l'), 'h', coalesce(h -> 'h', n -> 'h'), 'f', coalesce(h -> 'f', n -> 'f'),
    't', case when t > 0 then t end, 'e', case when e > 0 then e end));
  who := (h -> 'by') || coalesce((select jsonb_agg(x) from jsonb_array_elements(n -> 'by') x where not (h -> 'by') @> jsonb_build_array(x)), '[]'::jsonb);
  -- left empty on this copy: nothing learned about what it holds
  if not (n ? 'm' or n ? 'q') then return h || keep || case when h ? 'm' or h ? 'q' then '{}'::jsonb else jsonb_build_object('by', who) end; end if;
  if not (h ? 'm' or h ? 'q') then return n || keep; end if;
  if h ? 'm' and n ? 'm' then
    select jsonb_agg(x.v order by x.i) into agreed from jsonb_array_elements(h -> 'm') with ordinality x(v, i) where (n -> 'm') @> jsonb_build_array(x.v);
  end if;
  if agreed is not null then return keep || jsonb_build_object('m', agreed, 'by', who) || case when h ? 'no' then jsonb_build_object('no', h -> 'no') else '{}'::jsonb end; end if;
  if h ? 'q' and n ? 'q' then return keep || jsonb_build_object('q', true, 'by', who) || case when h ? 'no' then jsonb_build_object('no', h -> 'no') else '{}'::jsonb end; end if;
  if h ? 'q' and n ? 'm' then return keep || jsonb_build_object('m', n -> 'm', 'by', n -> 'by'); end if;
  no := coalesce((h ->> 'no')::int, 0) + 1;
  if no >= jsonb_array_length(h -> 'by') and n ? 'm' then return keep || jsonb_build_object('m', n -> 'm', 'by', n -> 'by'); end if;
  return h || keep || jsonb_build_object('no', no);
end $$;

create or replace function public.form_mold_merge(p_had jsonb, p_now jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(coalesce(a.key, b.key), public.form_mold_box(a.value, b.value)), '{}'::jsonb)
    from jsonb_each(coalesce(p_had, '{}'::jsonb)) a full join jsonb_each(coalesce(p_now, '{}'::jsonb)) b on a.key = b.key
$$;

-- p_copy: { name, url, official, by, boxes: { "<box>": { m, q, l, h, f, by, t, e } }, phrases: [["words", "meaning"], ...] }
create or replace function public.form_mold_learn(p_fingerprint text, p_copy jsonb) returns integer
language plpgsql security definer set search_path = '' as $$
declare cur public.form_molds; who text := left(p_copy ->> 'by', 40); kept jsonb;
begin
  if p_fingerprint !~ '^[0-9a-f]{64}$' or jsonb_typeof(p_copy -> 'boxes') is distinct from 'object' or coalesce(who, '') = '' then return 0; end if;
  -- the shapes the reader understands, and nothing longer than it writes
  select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) into kept from (
    select k, v from jsonb_each(p_copy -> 'boxes') x(k, v)
     where length(k) <= 300 and jsonb_typeof(v) = 'object' and jsonb_typeof(v -> 'by') = 'array' and length(coalesce(v ->> 'l', '')) <= 160 and length(coalesce(v ->> 'h', '')) <= 90
       and (not v ? 'm' or (jsonb_typeof(v -> 'm') = 'array' and jsonb_array_length(v -> 'm') between 1 and 12)) limit 1500) z;
  insert into public.form_molds(fingerprint, name, url, official) values (p_fingerprint, left(coalesce(p_copy ->> 'name', 'form'), 200), left(p_copy ->> 'url', 600), coalesce((p_copy ->> 'official')::boolean, false)) on conflict (fingerprint) do nothing;
  select * into cur from public.form_molds where fingerprint = p_fingerprint for update;
  -- a copy of the agency's own file teaches its template; one somebody uploaded never changes it, and gives way to it
  if cur.official and not coalesce((p_copy ->> 'official')::boolean, false) then return cardinality(cur.taught_by); end if;
  if not cur.official and coalesce((p_copy ->> 'official')::boolean, false) then cur.boxes := '{}'::jsonb; cur.taught_by := '{}'; end if;
  kept := public.form_mold_merge(cur.boxes, kept);
  update public.form_molds set boxes = kept, names = (select coalesce(array_agg(k), '{}') from (select jsonb_object_keys(kept) k limit 1500) z),
    official = cur.official or coalesce((p_copy ->> 'official')::boolean, false), url = coalesce(left(p_copy ->> 'url', 600), cur.url),
    taught_by = case when who = any(cur.taught_by) then cur.taught_by else cur.taught_by || who end, updated_at = now()
   where fingerprint = p_fingerprint;
  -- its words, for forms nobody has filed: from an agency's own PDF only, so no private document's words are ever shared
  if coalesce((p_copy ->> 'official')::boolean, false) and jsonb_typeof(p_copy -> 'phrases') = 'array' then
    insert into public.form_phrases(phrase, holds, fingerprint)
      select distinct on (x ->> 0) left(x ->> 0, 200), left(x ->> 1, 60), p_fingerprint from jsonb_array_elements(p_copy -> 'phrases') x where jsonb_typeof(x) = 'array' and length(coalesce(x ->> 0, '')) between 3 and 200 and length(coalesce(x ->> 1, '')) between 2 and 60
      on conflict (phrase, fingerprint) do update set holds = excluded.holds;
  end if;
  return cardinality((select taught_by from public.form_molds where fingerprint = p_fingerprint));
end $$;

create or replace function public.form_mold_hold(p_workspace uuid, p_app text, p_fingerprint text, p_copy jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_fingerprint !~ '^[0-9a-f]{64}$' or jsonb_typeof(p_copy -> 'boxes') is distinct from 'object' or coalesce(p_app, '') = '' then return; end if;
  delete from public.form_mold_drafts where created_at < now() - interval '120 days';
  insert into public.form_mold_drafts(workspace_id, app_id, fingerprint, copy) values (p_workspace, left(p_app, 200), p_fingerprint, p_copy)
    on conflict (workspace_id, app_id, fingerprint) do update set copy = excluded.copy, created_at = now();
end $$;

-- this form's template; and, when nobody has filed this edition, up to four of the forms most like it (the same address,
-- or half their boxes' names in common): the reader keeps only the boxes whose words are still the same (carry)
create or replace function public.form_mold_find(p_fingerprint text, p_names text[], p_url text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'same', (select jsonb_build_object('name', name, 'copies', cardinality(taught_by), 'boxes', boxes) from public.form_molds where fingerprint = p_fingerprint),
    'near', case when exists (select 1 from public.form_molds where fingerprint = p_fingerprint) then '[]'::jsonb else coalesce((
      select jsonb_agg(jsonb_build_object('name', z.name, 'copies', cardinality(z.taught_by), 'boxes', z.boxes)) from (
        select m.name, m.taught_by, m.boxes from public.form_molds m,
          lateral (select count(*) as n from unnest(m.names) x where x = any(p_names)) c
         where m.official and ((p_url is not null and m.url = p_url) or (m.names && p_names and c.n * 2 >= least(cardinality(m.names), cardinality(p_names))))
         order by (p_url is not null and m.url = p_url) desc, c.n desc, m.updated_at desc limit 4) z), '[]'::jsonb) end)
$$;

create or replace function public.form_phrases_say(p_phrases text[], p_not text) returns table (phrase text, holds text, forms bigint)
language sql stable security definer set search_path = '' as $$
  select f.phrase, f.holds, count(*) from public.form_phrases f where f.phrase = any(p_phrases[1:600]) and f.fingerprint <> coalesce(p_not, '') group by 1, 2
$$;

-- the owner approved the filing: what its copy taught is learned, then the held copy goes
create or replace function public.form_molds_on_filing() returns trigger
language plpgsql security definer set search_path = '' as $$
declare d public.form_mold_drafts;
begin
  if new.approved_at is null or new.status not in ('requested', 'in_progress', 'submitted', 'accepted') then return new; end if;
  for d in select * from public.form_mold_drafts where workspace_id = new.workspace_id and app_id = new.app_id loop
    begin
      perform public.form_mold_learn(d.fingerprint, d.copy);
      delete from public.form_mold_drafts where id = d.id;
    exception when others then null;  -- a lesson that can't be read never holds up a filing
    end;
  end loop;
  return new;
end $$;
drop trigger if exists form_molds_on_filing on public.filings;
create trigger form_molds_on_filing after insert or update of status, approved_at on public.filings for each row execute function public.form_molds_on_filing();

revoke all on function public.form_mold_box(jsonb, jsonb), public.form_mold_merge(jsonb, jsonb), public.form_mold_learn(text, jsonb), public.form_mold_hold(uuid, text, text, jsonb),
  public.form_mold_find(text, text[], text), public.form_phrases_say(text[], text), public.form_molds_on_filing() from public, anon, authenticated;
grant execute on function public.form_mold_learn(text, jsonb), public.form_mold_hold(uuid, text, text, jsonb), public.form_mold_find(text, text[], text), public.form_phrases_say(text[], text) to service_role;
