-- "Where can we all go?" (placetta.com/together, docs/VISAS.md): one link for a group chat. Everyone who opens it adds the
-- passport they hold and marks the places they want, and everyone sees the same globe.
--   visa_groups         a link: ten letters, made on the traveler's own device, and when it was last used.
--   visa_group_people   the people on it: a seat, the passport's country code, the places marked, and the key the person's own
--                       browser keeps (nobody else is ever shown it). A seat with no key is a friend somebody added who hasn't
--                       opened the link yet: whoever joins with that passport takes it. No name, no email, no address.
--   visa_group(...)     the one door, open to the website's visitors: start, see, join, add, me (change my passport), want, drop.
--                       Whoever has the link can see it and join it, as with any invitation; only a person on it can change
--                       anything, and only what is theirs or a seat nobody has taken.
-- Twelve people at most, 240 changes an hour on one link, 40 new links an hour from one address and 4,000 a day in all, so a
-- robot can't fill the table. A link nobody has used for 180 days is deleted. Safe to run twice.

create table if not exists public.visa_groups (
  id text primary key check (id ~ '^[a-z2-9]{10}$'),
  made_at timestamptz not null default now(),
  used_at timestamptz not null default now()
);
create table if not exists public.visa_group_people (
  group_id text not null references public.visa_groups (id) on delete cascade,
  seat smallint not null check (seat between 1 and 999),
  cc text not null check (cc ~ '^[A-Z]{2,3}$'),
  me uuid,
  wants text[] not null default '{}' check (cardinality(wants) <= 24),
  primary key (group_id, seat)
);
create unique index if not exists visa_group_people_me on public.visa_group_people (group_id, me) where me is not null;
create index if not exists visa_groups_used on public.visa_groups (used_at);
alter table public.visa_groups enable row level security;
alter table public.visa_group_people enable row level security;
revoke all on public.visa_groups, public.visa_group_people from public, anon, authenticated;
drop policy if exists "staff read visa groups" on public.visa_groups;
create policy "staff read visa groups" on public.visa_groups for select to authenticated using (public.is_staff());
grant select on public.visa_groups to authenticated;

create or replace function public.visa_group(p_id text, p_me uuid default null, p_act text default 'see', p_arg jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare mine smallint; n int; next smallint; c text; w text[]; there boolean;
begin
  if coalesce(p_id, '') !~ '^[a-z2-9]{10}$' then return '{"people": []}'::jsonb; end if;
  if p_arg is null or jsonb_typeof(p_arg) <> 'object' or length(p_arg::text) > 2000 then p_arg := '{}'::jsonb; end if;
  if p_act <> 'see' then
    if p_me is null or p_act not in ('start', 'join', 'add', 'me', 'want', 'drop') then raise exception 'Nothing to do.'; end if;
    perform pg_advisory_xact_lock(hashtextextended('visa_group:' || p_id, 0));
    select exists (select 1 from public.visa_groups g where g.id = p_id) into there;
    if not there then
      if p_act <> 'start' then return '{"people": []}'::jsonb; end if;
      if not public.rate_hit('visa_group:from:' || public.trust_caller(), 40, 3600) or not public.rate_hit('visa_group:new', 4000, 86400) then raise exception 'Too many new trips at once. Try again in an hour.'; end if;
      insert into public.visa_groups (id) values (p_id);
    elsif not public.rate_hit('visa_group:' || p_id, 240, 3600) then raise exception 'Too many changes at once. Try again in a moment.'; end if;
    select p.seat into mine from public.visa_group_people p where p.group_id = p_id and p.me = p_me;
    c := upper(coalesce(p_arg ->> 'cc', ''));
    select count(*), coalesce(max(p.seat), 0) + 1 into n, next from public.visa_group_people p where p.group_id = p_id;
    if p_act in ('start', 'join') and mine is null then
      if c !~ '^[A-Z]{2,3}$' then raise exception 'Choose a passport.'; end if;
      -- a friend already added them: theirs is the seat with their passport that nobody has taken. So for a trip begun a second
      -- time from its own link, by two people at once
      if there then
        update public.visa_group_people p set me = p_me where p.group_id = p_id and p.seat = (select q.seat from public.visa_group_people q where q.group_id = p_id and q.me is null and q.cc = c order by q.seat limit 1) returning p.seat into mine;
      end if;
      if mine is null and n < 12 then
        insert into public.visa_group_people (group_id, seat, cc, me) values (p_id, next, c, p_me) returning seat into mine; n := n + 1; next := next + 1;
      end if;
    elsif p_act in ('join', 'me') and mine is not null and c ~ '^[A-Z]{2,3}$' then
      update public.visa_group_people p set cc = c where p.group_id = p_id and p.seat = mine;
    end if;
    -- the friends it was made with, once, when it is made
    if p_act = 'start' and not there and jsonb_typeof(p_arg -> 'with') = 'array' then
      insert into public.visa_group_people (group_id, seat, cc)
        select p_id, (next - 1 + x.i)::smallint, upper(x.v) from jsonb_array_elements_text(p_arg -> 'with') with ordinality x (v, i) where x.i <= 11 and upper(x.v) ~ '^[A-Z]{2,3}$';
    end if;
    if p_act = 'add' and mine is not null and n < 12 and c ~ '^[A-Z]{2,3}$' then insert into public.visa_group_people (group_id, seat, cc) values (p_id, next, c); end if;
    if p_act = 'drop' and mine is not null and coalesce(p_arg ->> 'seat', '') ~ '^[0-9]{1,3}$' then
      delete from public.visa_group_people p where p.group_id = p_id and p.seat = (p_arg ->> 'seat')::smallint and (p.me is null or p.me = p_me);
    end if;
    if p_act in ('start', 'want') and mine is not null and jsonb_typeof(p_arg -> 'wants') = 'array' then
      select coalesce(array_agg(distinct upper(v)), '{}') into w from (select v from jsonb_array_elements_text(p_arg -> 'wants') v where upper(v) ~ '^[A-Z]{2,3}$' limit 24) x;
      update public.visa_group_people p set wants = w where p.group_id = p_id and p.seat = mine;
    end if;
    update public.visa_groups set used_at = now() where id = p_id;
  end if;
  return jsonb_build_object('people', coalesce((select jsonb_agg(jsonb_build_object('seat', p.seat, 'cc', p.cc, 'mine', p_me is not null and p.me is not distinct from p_me, 'taken', p.me is not null, 'wants', to_jsonb(p.wants)) order by p.seat)
    from public.visa_group_people p where p.group_id = p_id), '[]'::jsonb));
end $$;
revoke all on function public.visa_group(text, uuid, text, jsonb) from public;
grant execute on function public.visa_group(text, uuid, text, jsonb) to anon, authenticated, service_role;

do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('visa_groups_180d', '51 4 * * *', $c$delete from public.visa_groups where used_at < now() - interval '180 days'$c$);
  end if;
end $$;
