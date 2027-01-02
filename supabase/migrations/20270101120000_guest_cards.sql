-- A guest's card (placetta.com/card, supabase/functions/card; docs/CARDS.md): a scarf with one line a visit.
--   card_brands   one a workspace, once its owner hands out cards: what anyone with the code may see of it, and a secret nobody does
--   card_shops    one a store: the code by its register
--   card_guests   one a phone. Not a name, an email or a number to call: who is the hash of a word only that phone holds, mixed with
--                 the brand, so a phone can't be followed from one brand to another
--   card_lines    what they had, on which of the store's own days, in which of its stores
--   card_gifts    what was handed over, once each
-- Owners write through card_keep and read counts through card_mine: no guest is ever listed to anybody. A guest only reaches the
-- function, which is limited by address. Something is handed over by whoever is behind the counter: they know today's animal.
create table if not exists public.card_brands (
  workspace_id uuid primary key references public.workspaces (id) on delete cascade,
  name text not null check (length(name) between 1 and 60),
  name_zh text not null default '' check (length(name_zh) <= 60),
  wall text not null default '#F5A3B7' check (wall ~ '^#[0-9A-Fa-f]{6}$'),
  stripe jsonb not null default '[]' check (jsonb_typeof(stripe) = 'array' and length(stripe::text) < 4000),
  wares jsonb not null default '[]' check (jsonb_typeof(wares) = 'array' and length(wares::text) < 6000),
  plan jsonb not null check (jsonb_typeof(plan) = 'object' and length(plan::text) < 2000),
  gold smallint not null default 12 check (gold between 0 and 200),
  secret text not null default encode(extensions.gen_random_bytes(16), 'hex'),
  total integer not null default 0 check (total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.card_shops (
  code text primary key check (code ~ '^[a-hjkmnp-z2-9]{7}$'),
  workspace_id uuid not null references public.card_brands (workspace_id) on delete cascade,
  store_id text not null check (length(store_id) between 1 and 80),
  place text not null default '' check (length(place) <= 60),
  tz text not null default 'UTC' check (length(tz) <= 60),
  shut boolean not null default false,
  created_at timestamptz not null default now(),
  unique (workspace_id, store_id)
);
create table if not exists public.card_guests (
  id bigint generated always as identity primary key,
  workspace_id uuid not null references public.card_brands (workspace_id) on delete cascade,
  n integer not null check (n > 0),
  who text not null check (who ~ '^[0-9a-f]{64}$'),
  brought_by integer,
  tries smallint not null default 0,
  tried date,
  at timestamptz not null default now(),
  unique (workspace_id, who),
  unique (workspace_id, n)
);
create table if not exists public.card_lines (
  guest bigint not null references public.card_guests (id) on delete cascade,
  i integer not null check (i > 0),
  kind text not null check (kind in ('had', 'gold', 'white')),
  ware text check (ware ~ '^[A-Za-z0-9_-]{1,40}$'),
  code text not null,
  day date not null,
  at timestamptz not null default now(),
  primary key (guest, i)
);
create index if not exists card_lines_shop on public.card_lines (code, day);
create table if not exists public.card_gifts (
  guest bigint not null references public.card_guests (id) on delete cascade,
  key text not null check (key ~ '^[a-z0-9-]{1,16}$'),
  code text not null,
  day date not null,
  at timestamptz not null default now(),
  primary key (guest, key)
);
create index if not exists card_gifts_shop on public.card_gifts (code, day);
alter table public.card_brands enable row level security;
alter table public.card_shops enable row level security;
alter table public.card_guests enable row level security;
alter table public.card_lines enable row level security;
alter table public.card_gifts enable row level security;
revoke all on public.card_brands, public.card_shops, public.card_guests, public.card_lines, public.card_gifts from public, anon, authenticated;
grant select, insert, update, delete on public.card_brands, public.card_shops, public.card_guests, public.card_lines, public.card_gifts to service_role;

-- The word behind the counter on one day: one of the ten animals, from a secret of the brand's own, so it can be printed for a month
-- and can't be worked out from outside.
create or replace function public.card_animal(p_secret text, p_day date) returns integer
language sql immutable set search_path = '' as $$ select (('x' || substr(encode(sha256(convert_to(p_secret || ':' || p_day::text, 'utf8')), 'hex'), 1, 7))::bit(28)::integer) % 10 $$;
revoke all on function public.card_animal(text, date) from public, anon, authenticated;

-- One card, and the store it is held up to. Null where there is no such store.
create or replace function public.card_see(p_code text, p_who text default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('brand', jsonb_build_object('name', b.name, 'name_zh', b.name_zh, 'wall', b.wall, 'stripe', b.stripe, 'wares', b.wares, 'plan', b.plan, 'gold', b.gold > 0),
    'place', s.place, 'shut', s.shut, 'today', (now() at time zone s.tz)::date, 'shops', (select count(*) from public.card_shops o where o.workspace_id = b.workspace_id),
    'me', (select jsonb_build_object('n', g.n, 'brought', g.brought_by is not null,
        'lines', coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('k', l.kind, 'w', l.ware, 'd', l.day, 's', case when l.code <> s.code then coalesce((select o.place from public.card_shops o where o.code = l.code), '') end)) order by l.i) from public.card_lines l where l.guest = g.id), '[]'::jsonb),
        'given', coalesce((select jsonb_agg(f.key) from public.card_gifts f where f.guest = g.id), '[]'::jsonb),
        'wait', (select greatest(0, ceil(150 - extract(epoch from now() - max(l.at)) / 60))::integer from public.card_lines l where l.guest = g.id and l.kind = 'had'),
        'todays', (select count(*) from public.card_lines l where l.guest = g.id and l.kind = 'had' and l.day = (now() at time zone s.tz)::date))
      from public.card_guests g where g.workspace_id = b.workspace_id and g.who = p_who))
  from public.card_shops s join public.card_brands b on b.workspace_id = s.workspace_id where s.code = p_code $$;
revoke all on function public.card_see(text, text) from public, anon, authenticated;
grant execute on function public.card_see(text, text) to service_role;

-- One more line. 'soon' is a second tap and not a second visit. A first line makes the card; where a friend sent them, both of them
-- have a white one for it, and nobody has more than five of those a day.
create or replace function public.card_knit(p_code text, p_who text, p_ware text, p_by integer default null) returns text
language plpgsql security definer set search_path = '' as $$
declare s public.card_shops; g public.card_guests; f public.card_guests; d date; c integer; fresh boolean := false;
begin
  select * into s from public.card_shops x where x.code = p_code; if not found then return 'none'; end if; if s.shut then return 'shut'; end if; d := (now() at time zone s.tz)::date;
  if p_ware is not null and not exists (select 1 from public.card_brands b, jsonb_array_elements(b.wares) w where b.workspace_id = s.workspace_id and w ->> 'id' = p_ware) then return 'ware'; end if;
  select * into g from public.card_guests x where x.workspace_id = s.workspace_id and x.who = p_who for update;
  if not found then
    update public.card_brands b set total = b.total + 1 where b.workspace_id = s.workspace_id returning b.total into c;   -- and the row is ours until this is over, so two phones are never one number
    insert into public.card_guests (workspace_id, n, who) values (s.workspace_id, c, p_who) on conflict (workspace_id, who) do nothing returning * into g;
    if g.id is null then return 'soon'; end if; fresh := true;   -- the same phone, pressed twice at once
  end if;
  if exists (select 1 from public.card_lines l where l.guest = g.id and l.kind = 'had' and l.at > now() - interval '150 minutes') or (select count(*) from public.card_lines l where l.guest = g.id and l.kind = 'had' and l.day = d) >= 3 then return 'soon'; end if;
  select coalesce(max(l.i), 0) into c from public.card_lines l where l.guest = g.id; insert into public.card_lines (guest, i, kind, ware, code, day) values (g.id, c + 1, 'had', p_ware, p_code, d);
  if fresh and p_by is not null and p_by <> g.n then
    select * into f from public.card_guests x where x.workspace_id = s.workspace_id and x.n = p_by for update;
    if found and (select count(*) from public.card_lines l where l.guest = f.id and l.kind = 'white' and l.at > now() - interval '1 day') < 5 then
      update public.card_guests x set brought_by = p_by where x.id = g.id; insert into public.card_lines (guest, i, kind, code, day) values (g.id, c + 2, 'white', p_code, d);
      select coalesce(max(l.i), 0) into c from public.card_lines l where l.guest = f.id; insert into public.card_lines (guest, i, kind, code, day) values (f.id, c + 1, 'white', p_code, d);
    end if;
  end if;
  return 'ok';
end $$;
revoke all on function public.card_knit(text, text, text, integer) from public, anon, authenticated;
grant execute on function public.card_knit(text, text, text, integer) to service_role;

-- Something handed over, by whoever knows today's animal: what the card has earned (p_key, which the function has checked is theirs), or
-- a gold line (p_key null), of which a store's crew has so many a day. Two wrong animals in one day and the card waits for tomorrow.
create or replace function public.card_give(p_code text, p_who text, p_key text, p_animal integer) returns text
language plpgsql security definer set search_path = '' as $$
declare s public.card_shops; b public.card_brands; g public.card_guests; d date; c integer;
begin
  select * into s from public.card_shops x where x.code = p_code; if not found then return 'none'; end if; if s.shut then return 'shut'; end if; select * into b from public.card_brands x where x.workspace_id = s.workspace_id; d := (now() at time zone s.tz)::date;
  select * into g from public.card_guests x where x.workspace_id = s.workspace_id and x.who = p_who for update; if not found then return 'none'; end if;
  if g.tried = d and g.tries >= 2 then return 'locked'; end if;
  if p_animal is distinct from public.card_animal(b.secret, d) then update public.card_guests x set tries = case when x.tried = d then x.tries + 1 else 1 end, tried = d where x.id = g.id returning x.tries into c; return case when c >= 2 then 'locked' else 'animal' end; end if;
  if p_key is null then
    perform 1 from public.card_shops x where x.code = p_code for update;   -- two of the crew at once are still counted one by one
    if exists (select 1 from public.card_lines l where l.guest = g.id and l.kind = 'gold' and l.day = d) then return 'had'; end if; if (select count(*) from public.card_lines l where l.code = p_code and l.kind = 'gold' and l.day = d) >= b.gold then return 'gold'; end if;
    select coalesce(max(l.i), 0) into c from public.card_lines l where l.guest = g.id; insert into public.card_lines (guest, i, kind, code, day) values (g.id, c + 1, 'gold', p_code, d);
  else insert into public.card_gifts (guest, key, code, day) values (g.id, p_key, p_code, d) on conflict do nothing; if not found then return 'had'; end if; end if;
  return 'ok';
end $$;
revoke all on function public.card_give(text, text, text, integer) from public, anon, authenticated;
grant execute on function public.card_give(text, text, text, integer) to service_role;

-- A card its guest doesn't want any more, and every line of it.
create or replace function public.card_forget(p_code text, p_who text) returns boolean
language sql security definer set search_path = '' as $$ with gone as (delete from public.card_guests g using public.card_shops s where s.code = p_code and g.workspace_id = s.workspace_id and g.who = p_who returning 1) select exists (select 1 from gone) $$;
revoke all on function public.card_forget(text, text) from public, anon, authenticated;
grant execute on function public.card_forget(text, text) to service_role;

-- The owner's side. What a brand shows on the page is words, colors and numbers, and nothing else gets in.
create or replace function public.card_keep(p_ws uuid, p_store text, p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c text; tries integer := 0; v_wares jsonb; v_stripe jsonb; v_tz text := p ->> 'tz';
begin
  if public.is_member(p_ws) is not true then raise exception 'not allowed' using errcode = '42501'; end if;
  if v_tz is not null and not exists (select 1 from pg_catalog.pg_timezone_names z where z.name = v_tz) then v_tz := null; end if;
  if p ? 'wares' then select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', w ->> 'id', 'en', public.door_words(w ->> 'en', 40), 'zh', nullif(public.door_words(w ->> 'zh', 40), ''), 'c', upper(w ->> 'c'), 'p', case when w ->> 'p' ~ '^(run|3d)/[a-z]{1,16}$' then w ->> 'p' end)) order by o), '[]'::jsonb) into v_wares
    from (select w, o from jsonb_array_elements(case when jsonb_typeof(p -> 'wares') = 'array' then p -> 'wares' else '[]'::jsonb end) with ordinality x(w, o) where w ->> 'id' ~ '^[A-Za-z0-9_-]{1,40}$' and w ->> 'c' ~ '^#[0-9A-Fa-f]{6}$' and length(public.door_words(w ->> 'en', 40)) > 0 limit 12) k; end if;
  if p ? 'stripe' then select coalesce(jsonb_agg(jsonb_build_array(upper(t ->> 0), least(1, greatest(0, (t ->> 1)::numeric))) order by o), '[]'::jsonb) into v_stripe
    from (select t, o from jsonb_array_elements(case when jsonb_typeof(p -> 'stripe') = 'array' then p -> 'stripe' else '[]'::jsonb end) with ordinality x(t, o) where t ->> 0 ~ '^#[0-9A-Fa-f]{6}$' and t ->> 1 ~ '^[0-9]*\.?[0-9]{1,8}$' limit 48) k; end if;
  if not exists (select 1 from public.card_brands b where b.workspace_id = p_ws) then
    if coalesce((p ->> 'open')::boolean, false) is not true or jsonb_typeof(p -> 'plan') is distinct from 'object' then return null; end if;   -- only an owner's own tap starts them
    insert into public.card_brands (workspace_id, name, plan) values (p_ws, coalesce(nullif(public.door_words(p ->> 'name', 60), ''), 'A store'), p -> 'plan') on conflict do nothing;
  end if;
  if not exists (select 1 from public.card_shops s where s.workspace_id = p_ws and s.store_id = p_store) then
    if coalesce((p ->> 'open')::boolean, false) is not true then return public.card_mine(p_ws); end if;
    loop
      tries := tries + 1; select string_agg(substr('abcdefghjkmnpqrstuvwxyz23456789', 1 + get_byte(r.b, i) % 31, 1), '') into c from (select extensions.gen_random_bytes(7) as b) r, generate_series(0, 6) i;
      begin insert into public.card_shops (code, workspace_id, store_id) values (c, p_ws, p_store); exit;
      exception when unique_violation then exit when exists (select 1 from public.card_shops s where s.workspace_id = p_ws and s.store_id = p_store); if tries > 5 then raise; end if; end;
    end loop;
  end if;
  update public.card_brands b set name = coalesce(nullif(public.door_words(p ->> 'name', 60), ''), b.name), name_zh = case when p ? 'name_zh' then public.door_words(p ->> 'name_zh', 60) else b.name_zh end, wall = case when p ->> 'wall' ~ '^#[0-9A-Fa-f]{6}$' then upper(p ->> 'wall') else b.wall end,
    stripe = coalesce(v_stripe, b.stripe), wares = coalesce(v_wares, b.wares), plan = case when jsonb_typeof(p -> 'plan') = 'object' then p -> 'plan' else b.plan end, gold = case when p ->> 'gold' ~ '^\d{1,3}$' then least(200, (p ->> 'gold')::integer)::smallint else b.gold end, updated_at = now() where b.workspace_id = p_ws;
  update public.card_shops s set place = case when p ? 'place' then public.door_words(p ->> 'place', 60) else s.place end, tz = coalesce(v_tz, s.tz), shut = case when (p ->> 'open')::boolean then false else coalesce((p ->> 'shut')::boolean, s.shut) end where s.workspace_id = p_ws and s.store_id = p_store;
  return public.card_mine(p_ws);
end $$;

-- This workspace's cards: counts, and the animals of this month for whoever works there. Never a guest.
create or replace function public.card_mine(p_ws uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare b public.card_brands; crew boolean := public.is_member(p_ws) is true;
begin
  if public.can_view(p_ws) is not true then raise exception 'not allowed' using errcode = '42501'; end if; select * into b from public.card_brands x where x.workspace_id = p_ws; if not found then return null; end if;
  return jsonb_build_object('name', b.name, 'name_zh', b.name_zh, 'wall', b.wall, 'wares', b.wares, 'plan', b.plan, 'gold', b.gold, 'cards', (select count(*) from public.card_guests g where g.workspace_id = p_ws),
    -- who first came between two and eight weeks ago, and how many of them have been back: a share of people who had the time to
    'old', (select count(*) from public.card_guests g where g.workspace_id = p_ws and g.at between now() - interval '56 days' and now() - interval '14 days'),
    'back', (select count(*) from public.card_guests g where g.workspace_id = p_ws and g.at between now() - interval '56 days' and now() - interval '14 days' and (select count(distinct l.day) from public.card_lines l where l.guest = g.id and l.kind = 'had') > 1),
    'brought', (select count(*) from public.card_guests g where g.workspace_id = p_ws and g.brought_by is not null),
    'shops', (select coalesce(jsonb_agg(jsonb_build_object('code', s.code, 'store_id', s.store_id, 'place', s.place, 'shut', s.shut, 'today', t.d,
        'lines', (select count(*) from public.card_lines l where l.code = s.code and l.kind = 'had' and l.day = t.d), 'week', (select count(*) from public.card_lines l where l.code = s.code and l.kind = 'had' and l.day > t.d - 7),
        'gifts', (select count(*) from public.card_gifts f where f.code = s.code and f.day > t.d - 7), 'golds', (select count(*) from public.card_lines l where l.code = s.code and l.kind = 'gold' and l.day = t.d),
        'animals', case when crew then (select jsonb_agg(public.card_animal(b.secret, t.d + k) order by k) from generate_series(0, 30) k) end) order by s.created_at), '[]'::jsonb) from public.card_shops s, lateral (select (now() at time zone s.tz)::date as d) t where s.workspace_id = p_ws));
end $$;
revoke all on function public.card_keep(uuid, text, jsonb) from public, anon;
grant execute on function public.card_keep(uuid, text, jsonb) to authenticated;
revoke all on function public.card_mine(uuid) from public, anon;
grant execute on function public.card_mine(uuid) to authenticated;
