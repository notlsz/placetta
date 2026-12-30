-- The visas already in a traveler's passport, on a trip (docs/VISAS.md, "Visas already held"). Yesterday's yes or no about a United
-- States visa becomes which of seven kinds: a Schengen visa opens 29 countries by itself, and nine more places take it instead of
-- their own. Kept as the kinds beside the passport's country: never a number, a date or an entry.
--
--   visa_holds(cc, said)         "US-SCH" or "-US-SCH" as a list, in one order, only kinds there are, never the passport's own country's
--   visa_group_people.holds      that list, in place of the column `us`
--   visa_group(...)              start, join, add and me take "has"; start's friends are in "with" and their visas, in the same order, in
--                                "with_has" (or both in one, "CN-US-SCH"); 'has' {seat, has} changes it.
--                                A page opened before this one still says "us", "CN+" and 'us' {seat, on}, and still reads `us`
--
-- Safe to run twice.

create or replace function public.visa_holds(p_cc text, p_said text) returns text[]
language sql immutable set search_path = '' as $$
  select coalesce(array_agg(k.v order by k.i), '{}') from unnest(array['US', 'SCH', 'GB', 'CA', 'JP', 'AU', 'IE']) with ordinality k (v, i)
    where k.v <> coalesce(p_cc, '') and k.v = any (string_to_array(upper(left(coalesce(p_said, ''), 64)), '-'));
$$;
revoke all on function public.visa_holds(text, text) from public, anon, authenticated;

alter table public.visa_group_people add column if not exists holds text[] not null default '{}' check (holds <@ array['US', 'SCH', 'GB', 'CA', 'JP', 'AU', 'IE']);
do $$ begin
  if exists (select 1 from information_schema.columns c where c.table_schema = 'public' and c.table_name = 'visa_group_people' and c.column_name = 'us') then
    execute 'update public.visa_group_people set holds = array[''US''] where us and holds = ''{}''';
    alter table public.visa_group_people drop column us;
  end if;
end $$;

create or replace function public.visa_group(p_id text, p_me uuid default null, p_act text default 'see', p_arg jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare mine smallint; n int; next smallint; c text; w text[]; there boolean; h text[]; said boolean;
begin
  if coalesce(p_id, '') !~ '^[a-z2-9]{10}$' then return '{"people": []}'::jsonb; end if;
  if p_arg is null or jsonb_typeof(p_arg) <> 'object' or length(p_arg::text) > 2000 then p_arg := '{}'::jsonb; end if;
  if p_act <> 'see' then
    if p_me is null or p_act not in ('start', 'join', 'add', 'me', 'want', 'drop', 'has', 'us') then raise exception 'Nothing to do.'; end if;
    perform pg_advisory_xact_lock(hashtextextended('visa_group:' || p_id, 0));
    select exists (select 1 from public.visa_groups g where g.id = p_id) into there;
    if not there then
      if p_act <> 'start' then return '{"people": []}'::jsonb; end if;
      if not public.rate_hit('visa_group:from:' || public.trust_caller(), 40, 3600) or not public.rate_hit('visa_group:new', 4000, 86400) then raise exception 'Too many new trips at once. Try again in an hour.'; end if;
      insert into public.visa_groups (id) values (p_id);
    elsif not public.rate_hit('visa_group:' || p_id, 240, 3600) then raise exception 'Too many changes at once. Try again in a moment.'; end if;
    select p.seat into mine from public.visa_group_people p where p.group_id = p_id and p.me = p_me;
    c := upper(coalesce(p_arg ->> 'cc', ''));
    -- the visas already in that passport: whether anything was said of them, and which
    said := p_arg ?| array['has', 'us']; h := public.visa_holds(c, coalesce(p_arg ->> 'has', case when p_arg -> 'us' = 'true'::jsonb then 'US' end));
    select count(*), coalesce(max(p.seat), 0) + 1 into n, next from public.visa_group_people p where p.group_id = p_id;
    if p_act in ('start', 'join') and mine is null then
      if c !~ '^[A-Z]{2,3}$' then raise exception 'Choose a passport.'; end if;
      -- a friend already added them: theirs is the seat with their passport that nobody has taken. So for a trip begun a second
      -- time from its own link, by two people at once
      if there then
        update public.visa_group_people p set me = p_me, holds = case when said then h else p.holds end where p.group_id = p_id
          and p.seat = (select q.seat from public.visa_group_people q where q.group_id = p_id and q.me is null and q.cc = c order by q.holds is distinct from h, q.seat limit 1) returning p.seat into mine;
      end if;
      if mine is null and n < 12 then
        insert into public.visa_group_people (group_id, seat, cc, me, holds) values (p_id, next, c, p_me, h) returning seat into mine; n := n + 1; next := next + 1;
      end if;
    elsif p_act in ('join', 'me') and mine is not null and c ~ '^[A-Z]{2,3}$' then
      update public.visa_group_people p set cc = c, holds = case when said then h else public.visa_holds(c, array_to_string(p.holds, '-')) end where p.group_id = p_id and p.seat = mine;
    end if;
    -- the friends it was made with, once, when it is made
    if p_act = 'start' and not there and jsonb_typeof(p_arg -> 'with') = 'array' then
      insert into public.visa_group_people (group_id, seat, cc, holds)
        select p_id, (next - 1 + x.i)::smallint, split_part(y.v, '-', 1), public.visa_holds(split_part(y.v, '-', 1), y.v || '-' || coalesce(p_arg -> 'with_has' ->> (x.i - 1)::int, ''))
          from jsonb_array_elements_text(p_arg -> 'with') with ordinality x (v, i) cross join lateral (select upper(replace(x.v, '+', '-US')) as v) y where x.i <= 11 and y.v ~ '^[A-Z]{2,3}(-[A-Z]{2,3}){0,7}$';
    end if;
    if p_act = 'add' and mine is not null and n < 12 and c ~ '^[A-Z]{2,3}$' then insert into public.visa_group_people (group_id, seat, cc, holds) values (p_id, next, c, h); end if;
    -- one's own, or a friend's who hasn't come yet
    if p_act in ('has', 'us') and mine is not null then
      update public.visa_group_people p set holds = public.visa_holds(p.cc, case when p_act = 'has' then p_arg ->> 'has' when p_arg -> 'on' = 'true'::jsonb then 'US' end) where p.group_id = p_id and (p.me is null or p.me = p_me)
        and p.seat = case when coalesce(p_arg ->> 'seat', '') ~ '^[0-9]{1,3}$' then (p_arg ->> 'seat')::smallint else mine end;
    end if;
    if p_act = 'drop' and mine is not null and coalesce(p_arg ->> 'seat', '') ~ '^[0-9]{1,3}$' then
      delete from public.visa_group_people p where p.group_id = p_id and p.seat = (p_arg ->> 'seat')::smallint and (p.me is null or p.me = p_me);
    end if;
    if p_act in ('start', 'want') and mine is not null and jsonb_typeof(p_arg -> 'wants') = 'array' then
      select coalesce(array_agg(distinct upper(v)), '{}') into w from (select v from jsonb_array_elements_text(p_arg -> 'wants') v where upper(v) ~ '^[A-Z]{2,3}$' limit 24) x;
      update public.visa_group_people p set wants = w where p.group_id = p_id and p.seat = mine;
    end if;
    update public.visa_groups set used_at = now() where id = p_id;
  end if;
  return jsonb_build_object('people', coalesce((select jsonb_agg(jsonb_build_object('seat', p.seat, 'cc', p.cc, 'mine', p_me is not null and p.me is not distinct from p_me, 'taken', p.me is not null, 'has', case when p.holds = '{}' then '' else '-' || array_to_string(p.holds, '-') end, 'us', 'US' = any (p.holds), 'wants', to_jsonb(p.wants)) order by p.seat)
    from public.visa_group_people p where p.group_id = p_id), '[]'::jsonb));
end $$;
revoke all on function public.visa_group(text, uuid, text, jsonb) from public;
grant execute on function public.visa_group(text, uuid, text, jsonb) to anon, authenticated, service_role;
