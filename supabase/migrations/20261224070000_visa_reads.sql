-- The trips the record can't settle are read by Odelia while the traveler waits (docs/VISAS.md, "Read while you wait"). For
-- 10,831 trips /visas says "Odelia reads this one first, free", and then asked for an email that nobody could answer with the
-- mail off. Now one press has the world researcher read that government's own pages for that passport, and the page shows what
-- they say about a minute later.
--   visa_reads               one row a trip (place and passport): being read, read (with the sentences, their quotes and
--                            pages: src/visas/checked.ts), read in part (sentences that hold, none of which says whether this
--                            passport needs a visa) or nothing found. Nothing about who asked.
--   visa_read_ask(to, from, ip)   what stands for a trip, starting a reading when there is none: an answer holds 21 days, a
--                            part of one 2; a trip is tried twice a day at most, one address starts 6 an hour, and everyone together 150 a day
--                            (about $5 of reading), so a robot can't run up the bill.
--   visa_read_done(to, from, checked)   the researcher's answer.
--   world_says(cc, from)     what anyone may read, now with what was found for that passport.
--   visa_check_start(s)      a paid trip somebody already had read this month starts with that answer; and what a paid trip's
--                            reading finds is there for the next traveler.
-- Service role only. Safe to run twice.

create table if not exists public.visa_reads (
  to_code text not null check (to_code ~ '^[A-Z]{2,3}$'),
  from_code text not null check (from_code ~ '^[A-Z]{2,3}$'),
  state text not null default 'reading' check (state in ('reading', 'read', 'part', 'none')),
  checked jsonb check (checked is null or (jsonb_typeof(checked) = 'object' and length(checked::text) <= 16000)),
  tries smallint not null default 1,
  asks int not null default 1,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  primary key (to_code, from_code)
);
alter table public.visa_reads enable row level security;
revoke all on public.visa_reads from public, anon, authenticated;
drop policy if exists "staff read visa reads" on public.visa_reads;
create policy "staff read visa reads" on public.visa_reads for select to authenticated using (public.is_staff());
grant select on public.visa_reads to authenticated;

create or replace function public.visa_read_ask(p_to text, p_from text, p_ip text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.visa_reads; key text;
begin
  if p_to !~ '^[A-Z]{2,3}$' or p_from !~ '^[A-Z]{2,3}$' then raise exception 'Name the trip.'; end if;
  perform pg_advisory_xact_lock(hashtextextended('visa_read:' || p_to || '>' || p_from, 0));
  select * into r from public.visa_reads where to_code = p_to and from_code = p_from;
  if (r.state = 'read' and r.ended_at > now() - interval '21 days') or (r.state = 'part' and r.ended_at > now() - interval '2 days') then
    update public.visa_reads set asks = asks + 1 where to_code = p_to and from_code = p_from;
    return jsonb_build_object('state', 'read', 'checked', r.checked - 'usd' - 'note' - 'read');
  end if;
  if r.state = 'reading' and r.started_at > now() - interval '4 minutes' then return jsonb_build_object('state', 'reading'); end if;
  if r.state in ('none', 'reading') and r.tries >= 2 and r.started_at > now() - interval '20 hours' then return jsonb_build_object('state', 'none'); end if;
  key := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  if key is null then return jsonb_build_object('state', 'none'); end if;
  if not public.rate_hit('visa_read:' || coalesce(nullif(p_ip, ''), 'unknown'), 6, 3600) or not public.rate_hit('visa_read:all', 150, 86400) then return jsonb_build_object('state', 'busy'); end if;
  insert into public.visa_reads as v (to_code, from_code) values (p_to, p_from)
    on conflict (to_code, from_code) do update set state = 'reading', asks = v.asks + 1, started_at = now(),
      tries = case when v.started_at > now() - interval '20 hours' and v.state not in ('read', 'part') then v.tries + 1 else 1 end;
  perform net.http_post(url := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/research', headers := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key),
    body := jsonb_build_object('check', jsonb_build_object('to', p_to, 'from', p_from, 'keep', true)), timeout_milliseconds := 30000);
  return jsonb_build_object('state', 'reading');
end $$;

create or replace function public.visa_read_done(p_to text, p_from text, p_checked jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare got text;
begin
  if jsonb_typeof(p_checked) <> 'object' or length(p_checked::text) > 16000 then raise exception 'Bad answer.'; end if;
  -- read means answered: a sentence that says whether this passport needs a visa, or which one. A fee alone is part of one
  select case when count(*) = 0 then 'none' when bool_or(x -> 'answers' = 'true'::jsonb) then 'read' else 'part' end into got
    from jsonb_array_elements(case when jsonb_typeof(p_checked -> 'facts') = 'array' then p_checked -> 'facts' else '[]'::jsonb end) x;
  insert into public.visa_reads as v (to_code, from_code, state, checked, ended_at, asks) values (p_to, p_from, coalesce(got, 'part'), case when got <> 'none' then p_checked end, now(), 0)
    on conflict (to_code, from_code) do update set state = excluded.state, checked = coalesce(excluded.checked, v.checked), ended_at = now();
end $$;

create or replace function public.visa_check_start(p_session text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare o record; key text; had jsonb;
begin
  key := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  if key is null then return false; end if;
  update public.visa_orders v set checks = v.checks + 1, check_at = now()
    where v.stripe_session = p_session and v.route_id = 'check' and v.checked_at is null and v.status in ('paid', 'preparing') and v.checks < 3
      and (v.check_at is null or v.check_at < now() - interval '6 minutes')
    returning v.to_code, v.from_code into o;
  if not found then return false; end if;
  -- read this month already, for this passport: the traveler has it at once
  select r.checked into had from public.visa_reads r where r.to_code = o.to_code and r.from_code = o.from_code and r.state = 'read' and r.ended_at > now() - interval '21 days';
  if had is not null then return public.visa_order_checked(p_session, had); end if;
  perform net.http_post(url := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/research', headers := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key),
    body := jsonb_build_object('check', jsonb_build_object('session', p_session, 'to', o.to_code, 'from', o.from_code)), timeout_milliseconds := 30000);
  return true;
end $$;

-- What anyone may read of a country, as before (20261223150000_world_facts.sql), and for a passport what was found when a
-- traveler on it asked about this place in the last three weeks: topic "trip", first. `via` search: the words are a search
-- engine's copy of the page; `answers`: the sentence says whether that passport needs a visa
drop function if exists public.world_says(text);
create or replace function public.world_says(p_cc text, p_from text default null)
returns table (cc text, topic text, kind text, say_en text, say_zh text, quote text, url text, agency_en text, agency_zh text, read_at timestamptz, via text, answers boolean)
language sql stable security definer set search_path = '' as $$
  select r.to_code, 'trip', x ->> 'kind', x ->> 'say_en', x ->> 'say_zh', x ->> 'quote', x ->> 'url', x ->> 'agency_en', x ->> 'agency_zh', r.ended_at, x ->> 'via', coalesce(x -> 'answers' = 'true'::jsonb, false)
    from public.visa_reads r cross join lateral jsonb_array_elements(r.checked -> 'facts') x
   where p_from is not null and r.to_code = p_cc and r.from_code = p_from and ((r.state = 'read' and r.ended_at > now() - interval '21 days') or (r.state = 'part' and r.ended_at > now() - interval '2 days'))
  union all
  (select f.cc, f.topic, f.kind, f.say_en, f.say_zh, f.quote, f.url, f.agency_en, f.agency_zh, f.read_at, null::text, null::boolean from public.world_facts f
    where f.cc = p_cc and f.gone_at is null and f.read_at > now() - interval '60 days' order by f.read_at desc, f.id limit 60);
$$;
revoke execute on function public.world_says(text, text) from public;
grant execute on function public.world_says(text, text) to anon, authenticated, service_role;

-- One Chinese sentence in three was kept with an English comma or bracket between its characters. New ones are set as print
-- sets them (research/logic.ts zhMarks); these are put right where they stand. A comma inside a number stays
do $$ declare m text[]; begin
  foreach m slice 1 in array array[[',', '，'], [';', '；'], [':', '：'], ['\?', '？'], ['!', '！']] loop
    update public.world_facts set say_zh = regexp_replace(regexp_replace(say_zh, '([一-龥）”」])\s*' || m[1] || '\s*', '\1' || m[2], 'g'), '\s*' || m[1] || '\s*([一-龥（“「])', m[2] || '\1', 'g')
      where say_zh ~ ('[一-龥）”」]\s*' || m[1] || '|' || m[1] || '\s*[一-龥（“「]');
  end loop;
  update public.world_facts set say_zh = regexp_replace(say_zh, '\s*\(([^()]*[一-龥][^()]*)\)\s*', '（\1）', 'g') where say_zh ~ '\([^()]*[一-龥][^()]*\)';
end $$;

-- Who waits for a person, for the GitHub issue that says so (.github/workflows/waiting.yml): with the mail off nobody heard of
-- a paid order she couldn't finish, a buyer who never opened what they paid for, or a question left on a page. What it is,
-- since when, by when, what to do, and the table that holds the rest (Supabase, Table Editor). The repository is public, so
-- the issue says only that someone is waiting and how to see who: not how many, nor for what (waiting_tell).
create or replace function public.people_waiting() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(x order by x ->> 'since'), '[]'::jsonb) from (
    select jsonb_build_object('id', 'v' || left(md5(o.id::text), 10), 'what', 'Paid visa order, ' || o.from_code || ' passport to ' || o.to_code, 'since', o.created_at, 'due', o.due, 'where', 'visa_orders',
        'do', case when o.route_id = 'check' and o.checked_at is null then 'Odelia couldn''t confirm the rule: read the government''s page and write to the traveler'
                   when o.details is null then 'No trip details after a day: write to the traveler' else 'Prepared with something open: finish it, then set its status to ready' end) as x
      from public.visa_orders o where o.status in ('paid', 'preparing')
        and ((o.route_id = 'check' and o.checked_at is null and o.checks >= 3 and o.check_at < now() - interval '6 minutes')
          or (o.details is null and o.created_at < now() - interval '24 hours')
          or (o.prepared_at is not null and o.prepared_at < now() - interval '10 minutes'))
    union all
    select jsonb_build_object('id', 's' || left(md5(s.id::text), 10), 'what', 'Paid service order, ' || s.service, 'since', s.created_at, 'due', s.due::date, 'where', 'service_orders', 'do', 'Do it, then set its status to done')
      from public.service_orders s where s.status in ('paid', 'preparing')
    union all
    select jsonb_build_object('id', 'p' || left(md5(s.id::text), 10), 'what', 'Store plan paid and never opened, ' || s.stores || case when s.stores = 1 then ' store' else ' stores' end, 'since', s.paid_at, 'due', null, 'where', 'store_starts', 'do', 'Write to the buyer with the way in')
      from public.store_starts s where s.paid_at < now() - interval '2 hours' and s.claimed_at is null and s.ended_at is null
    union all
    select jsonb_build_object('id', 'q' || left(md5(p.id::text), 10), 'what', case p.source when 'visas' then 'A visa question from /visas' else 'Someone asked for a plan' end, 'since', p.created_at, 'due', null, 'where', 'plan_requests', 'do', 'Write back')
      from public.plan_requests p where p.created_at > now() - interval '7 days' and coalesce(p.email, p.wechat, '') <> ''
  ) w;
$$;

-- what the workflow asks, every half hour: is anyone waiting, and is anyone new. The rows already told are kept here, so the
-- public repository holds nothing about them, not even how many
create table if not exists public.waiting_told (id text primary key, at timestamptz not null default now());
alter table public.waiting_told enable row level security;
revoke all on public.waiting_told from public, anon, authenticated;
create or replace function public.waiting_tell() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare ids text[]; fresh int;
begin
  select coalesce(array_agg(x ->> 'id'), '{}') into ids from jsonb_array_elements(public.people_waiting()) x;
  delete from public.waiting_told t where not (t.id = any(ids));
  insert into public.waiting_told(id) select unnest(ids) on conflict do nothing;
  get diagnostics fresh = row_count;
  return jsonb_build_object('waiting', cardinality(ids) > 0, 'fresh', fresh > 0);
end $$;

revoke all on function public.visa_read_ask(text, text, text), public.visa_read_done(text, text, jsonb), public.visa_check_start(text), public.people_waiting(), public.waiting_tell() from public, anon, authenticated;
grant execute on function public.visa_read_ask(text, text, text), public.visa_read_done(text, text, jsonb), public.visa_check_start(text), public.people_waiting(), public.waiting_tell() to service_role;
