-- A United States visa or green card on a trip (docs/VISAS.md, "With a US visa"): ten countries let its holder in without one of
-- their own, so two friends on one passport can need different things. Kept as one yes or no beside the passport's country:
-- never a number, a kind or a date. Everybody says it for themselves, and for a friend they added who hasn't come yet.
--
--   visa_group_people.us    whether that traveler has one; never for an American passport
--   visa_group(...)         start, join and add take "us", start's friends may be written "CN+", and 'us' {seat, on} changes it.
--
-- Safe to run twice.

alter table public.visa_group_people add column if not exists us boolean not null default false;

create or replace function public.visa_group(p_id text, p_me uuid default null, p_act text default 'see', p_arg jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare mine smallint; n int; next smallint; c text; w text[]; there boolean; u boolean; said boolean;
begin
  if coalesce(p_id, '') !~ '^[a-z2-9]{10}$' then return '{"people": []}'::jsonb; end if;
  if p_arg is null or jsonb_typeof(p_arg) <> 'object' or length(p_arg::text) > 2000 then p_arg := '{}'::jsonb; end if;
  if p_act <> 'see' then
    if p_me is null or p_act not in ('start', 'join', 'add', 'me', 'want', 'drop', 'us') then raise exception 'Nothing to do.'; end if;
    perform pg_advisory_xact_lock(hashtextextended('visa_group:' || p_id, 0));
    select exists (select 1 from public.visa_groups g where g.id = p_id) into there;
    if not there then
      if p_act <> 'start' then return '{"people": []}'::jsonb; end if;
      if not public.rate_hit('visa_group:from:' || public.trust_caller(), 40, 3600) or not public.rate_hit('visa_group:new', 4000, 86400) then raise exception 'Too many new trips at once. Try again in an hour.'; end if;
      insert into public.visa_groups (id) values (p_id);
    elsif not public.rate_hit('visa_group:' || p_id, 240, 3600) then raise exception 'Too many changes at once. Try again in a moment.'; end if;
    select p.seat into mine from public.visa_group_people p where p.group_id = p_id and p.me = p_me;
    c := upper(coalesce(p_arg ->> 'cc', ''));
    -- a United States visa or green card in that passport (never an American's): said, and true
    said := p_arg ? 'us'; u := c <> 'US' and coalesce(p_arg -> 'us' = 'true'::jsonb, false);
    select count(*), coalesce(max(p.seat), 0) + 1 into n, next from public.visa_group_people p where p.group_id = p_id;
    if p_act in ('start', 'join') and mine is null then
      if c !~ '^[A-Z]{2,3}$' then raise exception 'Choose a passport.'; end if;
      -- a friend already added them: theirs is the seat with their passport that nobody has taken. So for a trip begun a second
      -- time from its own link, by two people at once
      if there then
        update public.visa_group_people p set me = p_me, us = case when said then u else p.us end where p.group_id = p_id
          and p.seat = (select q.seat from public.visa_group_people q where q.group_id = p_id and q.me is null and q.cc = c order by q.us is distinct from u, q.seat limit 1) returning p.seat into mine;
      end if;
      if mine is null and n < 12 then
        insert into public.visa_group_people (group_id, seat, cc, me, us) values (p_id, next, c, p_me, u) returning seat into mine; n := n + 1; next := next + 1;
      end if;
    elsif p_act in ('join', 'me') and mine is not null and c ~ '^[A-Z]{2,3}$' then
      update public.visa_group_people p set cc = c, us = case when said then u else p.us and c <> 'US' end where p.group_id = p_id and p.seat = mine;
    end if;
    -- the friends it was made with, once, when it is made
    if p_act = 'start' and not there and jsonb_typeof(p_arg -> 'with') = 'array' then
      insert into public.visa_group_people (group_id, seat, cc, us)
        select p_id, (next - 1 + x.i)::smallint, rtrim(upper(x.v), '+'), right(x.v, 1) = '+' and upper(x.v) <> 'US+' from jsonb_array_elements_text(p_arg -> 'with') with ordinality x (v, i) where x.i <= 11 and upper(x.v) ~ '^[A-Z]{2,3}[+]?$';
    end if;
    if p_act = 'add' and mine is not null and n < 12 and c ~ '^[A-Z]{2,3}$' then insert into public.visa_group_people (group_id, seat, cc, us) values (p_id, next, c, u); end if;
    -- one's own, or a friend's who hasn't come yet
    if p_act = 'us' and mine is not null then
      update public.visa_group_people p set us = coalesce(p_arg -> 'on' = 'true'::jsonb, false) where p.group_id = p_id and p.cc <> 'US' and (p.me is null or p.me = p_me)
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
  return jsonb_build_object('people', coalesce((select jsonb_agg(jsonb_build_object('seat', p.seat, 'cc', p.cc, 'mine', p_me is not null and p.me is not distinct from p_me, 'taken', p.me is not null, 'us', p.us, 'wants', to_jsonb(p.wants)) order by p.seat)
    from public.visa_group_people p where p.group_id = p_id), '[]'::jsonb));
end $$;
revoke all on function public.visa_group(text, uuid, text, jsonb) from public;
grant execute on function public.visa_group(text, uuid, text, jsonb) to anon, authenticated, service_role;
