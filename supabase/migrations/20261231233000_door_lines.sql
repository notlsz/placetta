-- The line outside a store that hasn't opened yet (placetta.com/line, supabase/functions/line).
--   door_lines    one a store, only once its owner has opened it: what anyone with the code may see, and nothing else of the
--                 store. opens: the month, or the day where the owner picked one. paper: how much of the paper is off the window,
--                 in percent of its licenses approved. gift: the owner's own words, for whoever waits.
--   door_places   one a phone. Not a name, an email or a number to call: who is the hash of a word only that phone holds.
-- The app's owners write theirs through door_line_keep and read them through door_lines_mine; a visitor only ever reaches the
-- function, which is limited by address.
create table if not exists public.door_lines (
  code text primary key check (code ~ '^[a-hjkmnp-z2-9]{7}$'),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  store_id text not null check (length(store_id) between 1 and 80),
  name text not null check (length(name) between 1 and 60),
  name_zh text not null default '' check (length(name_zh) <= 60),
  place text not null default '' check (length(place) <= 60),
  opens text not null default '' check (opens = '' or opens ~ '^20\d\d-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$'),
  opened boolean not null default false,
  way text not null default 'shop' check (way in ('cafe', 'shop', 'garage')),
  sign smallint not null default 1 check (sign between 0 and 5),
  paper smallint not null default 0 check (paper between 0 and 100),
  gift text not null default '' check (length(gift) <= 120),
  shut boolean not null default false,
  total integer not null default 0 check (total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, store_id)
);
create table if not exists public.door_places (
  code text not null references public.door_lines (code) on delete cascade,
  n integer not null check (n > 0),
  who text not null check (who ~ '^[0-9a-f]{64}$'),
  brought_by integer,
  at timestamptz not null default now(),
  primary key (code, n),
  unique (code, who)
);
create index if not exists door_places_at on public.door_places (code, at desc);
alter table public.door_lines enable row level security;
alter table public.door_places enable row level security;
revoke all on public.door_lines, public.door_places from public, anon, authenticated;
grant select, insert, update, delete on public.door_lines, public.door_places to service_role;

-- One more at the end of the line, or the place this phone has already. Null where there is no such line, or it isn't open.
create or replace function public.door_line_join(p_code text, p_who text, p_by integer default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare mine public.door_places; total_now integer;
begin
  select * into mine from public.door_places p where p.code = p_code and p.who = p_who;
  if found then return jsonb_build_object('n', mine.n, 'new', false); end if;
  update public.door_lines l set total = l.total + 1 where l.code = p_code and not l.shut and not l.opened returning l.total into total_now;   -- and the row is ours until this is over, so two phones are never one number
  if total_now is null then return null; end if;
  select * into mine from public.door_places p where p.code = p_code and p.who = p_who;   -- the same phone, pressed twice at once
  if found then update public.door_lines l set total = l.total - 1 where l.code = p_code; return jsonb_build_object('n', mine.n, 'new', false); end if;
  insert into public.door_places (code, n, who, brought_by) values (p_code, total_now, p_who, case when p_by between 1 and total_now - 1 then p_by end);
  return jsonb_build_object('n', total_now, 'new', true);
end $$;
revoke all on function public.door_line_join(text, text, integer) from public, anon, authenticated;
grant execute on function public.door_line_join(text, text, integer) to service_role;

-- The owner's side. What can't be read as a name or a sentence is taken out of both: these words show on our page.
create or replace function public.door_words(p text, p_most integer) returns text
language sql immutable set search_path = '' as $$
  select left(btrim(regexp_replace(regexp_replace(coalesce(p, ''), '[[:cntrl:]<>]|https?://|\mwww\.', ' ', 'gi'), '\s+', ' ', 'g')), p_most) $$;
revoke all on function public.door_words(text, integer) from public, anon;

create or replace function public.door_line_keep(p_ws uuid, p_store text, p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare l public.door_lines; c text; tries integer := 0;
begin
  if public.is_member(p_ws) is not true then raise exception 'not allowed' using errcode = '42501'; end if;
  select * into l from public.door_lines d where d.workspace_id = p_ws and d.store_id = p_store;
  if not found then
    if coalesce((p ->> 'open')::boolean, false) is not true then return null; end if;   -- only an owner's own tap opens one
    loop
      tries := tries + 1;
      select string_agg(substr('abcdefghjkmnpqrstuvwxyz23456789', 1 + get_byte(b, i) % 31, 1), '') into c from (select extensions.gen_random_bytes(7) as b) r, generate_series(0, 6) i;
      begin
        insert into public.door_lines (code, workspace_id, store_id, name) values (c, p_ws, p_store, coalesce(nullif(public.door_words(p ->> 'name', 60), ''), 'A new store')) returning * into l; exit;
      exception when unique_violation then
        select * into l from public.door_lines d where d.workspace_id = p_ws and d.store_id = p_store; exit when found; if tries > 5 then raise; end if;
      end;
    end loop;
  end if;
  update public.door_lines d set
    name = coalesce(nullif(public.door_words(p ->> 'name', 60), ''), d.name), name_zh = case when p ? 'name_zh' then public.door_words(p ->> 'name_zh', 60) else d.name_zh end,
    place = case when p ? 'place' then public.door_words(p ->> 'place', 60) else d.place end, gift = case when p ? 'gift' then public.door_words(p ->> 'gift', 120) else d.gift end,
    opens = case when p ->> 'opens' ~ '^(20\d\d-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$' then p ->> 'opens' else d.opens end,
    opened = coalesce((p ->> 'opened')::boolean, d.opened), shut = case when (p ->> 'open')::boolean then false else coalesce((p ->> 'shut')::boolean, d.shut) end,
    way = case when p ->> 'way' in ('cafe', 'shop', 'garage') then p ->> 'way' else d.way end, sign = case when p ->> 'sign' ~ '^[0-5]$' then (p ->> 'sign')::smallint else d.sign end,
    paper = case when p ->> 'paper' ~ '^\d{1,3}$' then least(100, (p ->> 'paper')::integer)::smallint else d.paper end, updated_at = now()
  where d.code = l.code returning * into l;
  return to_jsonb(l) - 'workspace_id';
end $$;
revoke all on function public.door_line_keep(uuid, text, jsonb) from public, anon;
grant execute on function public.door_line_keep(uuid, text, jsonb) to authenticated;

-- This workspace's lines, and how many got in since a moment: what Home's page for the day says.
create or replace function public.door_lines_mine(p_ws uuid, p_since timestamptz default now() - interval '1 day') returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.can_view(p_ws) is not true then raise exception 'not allowed' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg((to_jsonb(l) - 'workspace_id') || jsonb_build_object('since', (select count(*) from public.door_places p where p.code = l.code and p.at > p_since)) order by l.created_at), '[]'::jsonb)
    from public.door_lines l where l.workspace_id = p_ws);
end $$;
revoke all on function public.door_lines_mine(uuid, timestamptz) from public, anon;
grant execute on function public.door_lines_mine(uuid, timestamptz) to authenticated;
