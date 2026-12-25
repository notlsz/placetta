-- The popular trips nobody has settled are read before anyone asks, and what a reading settles colors the globe for everyone on
-- that passport (docs/VISAS.md, "Read ahead"). Of 6,016 trips (the 64 passports that travel most, to the 96 places they go most)
-- 77 have no settled answer on 2026-12-25: the rule moved between the two readings of the record. A traveler could press
-- "Read it now" and wait a minute; now most find it read.
--   visa_ahead          those trips. Printed by `node scripts/visa-ahead.mjs`; a trip the record settles since costs nothing more
--                       than one reading every three weeks.
--   visa_ahead_next()   one of them, the one waiting longest: twelve a day at most (about $1.20), never while somebody's own
--                       reading runs, a trip that gave nothing again after a week. Called by visa_tick.
--   visa_ways(from)     for one passport, what its readings came to in a word (src/visas/checked.ts Way): the globe asks once.
-- Safe to run twice.

create table if not exists public.visa_ahead (
  from_code text not null check (from_code ~ '^[A-Z]{2,3}$'),
  to_code text not null check (to_code ~ '^[A-Z]{2,3}$'),
  primary key (from_code, to_code)
);
alter table public.visa_ahead enable row level security;
revoke all on public.visa_ahead from public, anon, authenticated;
insert into public.visa_ahead (from_code, to_code) select split_part(x, '>', 1), split_part(x, '>', 2) from unnest(string_to_array(
  'US>UZ IN>MY GB>SA JP>AZ KR>AZ MX>TH ID>AL TH>AL NG>KE RU>SA RU>JO RU>OM RU>ME TR>OM TR>ME TR>ZM ZA>KE ZA>GH EG>KE EG>GH SA>AM SA>AZ AE>UG SG>KE SG>AZ SG>GH MY>KE MY>AZ HK>AZ HK>LA HK>UG TW>PH UA>TN UA>ZM CH>ZM IL>ZM AR>ZM CO>TH CO>MN PE>ID KE>GH GH>KE GH>ZM MA>TH MA>KE MA>KZ MA>GH MA>ZM LK>TH KZ>ID KZ>MA UZ>TH UZ>CN RO>ZA QA>PE QA>IL QA>RS QA>ME QA>UY KW>RS KW>ME KW>AZ JO>AZ JO>UZ DZ>KE DZ>GH TN>KE TN>GH VE>RS EC>TH DO>TH DO>TN DO>KZ DO>MN DO>JM DO>PA DO>ZM', ' ')) x
  on conflict do nothing;

create or replace function public.visa_ahead_next() returns text
language plpgsql security definer set search_path = '' as $$
declare a record; s text;
begin
  -- somebody waiting comes first: nothing begins within two minutes of a reading of theirs
  if exists (select 1 from public.visa_reads r where r.state = 'reading' and r.started_at > now() - interval '2 minutes')
    or exists (select 1 from public.visa_orders o where o.check_at > now() - interval '2 minutes') then return null; end if;
  select v.to_code, v.from_code into a from public.visa_ahead v left join public.visa_reads r on r.to_code = v.to_code and r.from_code = v.from_code
    where r.to_code is null or coalesce(r.ended_at, r.started_at) < now() - case when r.state = 'read' then interval '21 days' else interval '7 days' end
    order by coalesce(r.ended_at, r.started_at) nulls first, v.from_code, v.to_code limit 1;
  if not found or not public.rate_hit('visa_ahead', 12, 86400) then return null; end if;
  s := public.visa_read_ask(a.to_code, a.from_code, 'ahead') ->> 'state';
  return a.from_code || '>' || a.to_code || ' ' || s;
end $$;

create or replace function public.visa_ways(p_from text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(r.to_code, r.checked -> 'way'), '{}'::jsonb) from public.visa_reads r
    where r.from_code = p_from and r.state = 'read' and r.ended_at > now() - interval '21 days' and jsonb_typeof(r.checked -> 'way') = 'object';
$$;

create or replace function public.visa_tick() returns void
language plpgsql security definer set search_path = '' as $$
declare hourly boolean := extract(minute from now())::int < 3; key text; s text;
begin
  -- one trip a tick, the oldest that can begin: the order's own page starts its own meanwhile
  for s in select o.stripe_session from public.visa_orders o where o.route_id = 'check' and o.checked_at is null and o.status in ('paid', 'preparing') and o.checks < 3
             and (o.check_at is null or o.check_at < now() - interval '150 seconds') order by o.checks, o.created_at limit 4 loop
    perform public.visa_check_start(s);
  end loop;
  -- then a popular trip nobody has settled, when nobody is waiting for theirs. A tick that fails here still sends the mail
  begin perform public.visa_ahead_next(); exception when others then raise warning 'visa_ahead: %', sqlerrm; end;
  if not hourly and not exists (select 1 from public.visa_orders o where o.mailed_at is null and o.status <> 'refunded' and public.visa_order_kind(o) is not null) then return; end if;
  key := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  if key is null then return; end if;
  perform net.http_post(url := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/visa', headers := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key),
    body := jsonb_build_object('action', 'sweep', 'reconcile', hourly), timeout_milliseconds := 60000);
end $$;

revoke all on function public.visa_ahead_next(), public.visa_tick() from public, anon, authenticated;
grant execute on function public.visa_ahead_next() to service_role;
revoke all on function public.visa_ways(text) from public;
grant execute on function public.visa_ways(text) to anon, authenticated, service_role;

-- security_posture() as in 20261223150000_world_facts, with visa_group and visa_ways on the list of what the public may call
create or replace function public.security_posture() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb; buckets jsonb := '[]'::jsonb;
  -- the functions anyone may call without signing in, each on purpose: the public incident log, a guide's view count, a
  -- partner code's name, a proof page and a trust page by their unguessable tokens, the website's gated numbers,
  -- whether an email's domain signs in by SSO, a text-to-start link's preview, what a country's government says on its
  -- own public pages, a trip friends share by its link, and what readings of public pages settled for a passport
  ok_fns text[] := array['incident_log_public', 'page_hit', 'partner_lookup', 'proof_page', 'public_outcomes', 'sso_for_email', 'text_start_peek', 'trust_page', 'trust_request', 'visa_group', 'visa_ways', 'world_says'];
begin
  if to_regclass('storage.buckets') is not null then
    execute $q$select coalesce(jsonb_agg(id order by id), '[]'::jsonb) from storage.buckets where public and id <> 'official-forms'$q$ into buckets;
  end if;
  select jsonb_build_object(
    'tables_without_rls', coalesce((select jsonb_agg(c.relname order by c.relname) from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity), '[]'::jsonb),
    'definer_functions_without_search_path', coalesce((select jsonb_agg(p.proname order by p.proname) from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prosecdef and not coalesce(p.proconfig::text ~ 'search_path', false)), '[]'::jsonb),
    'public_definer_functions_not_listed', coalesce((select jsonb_agg(distinct p.proname) from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prosecdef and pg_catalog.has_function_privilege('anon', p.oid, 'execute') and p.proname <> all (ok_fns)), '[]'::jsonb),
    'public_table_grants_not_listed', coalesce((select jsonb_agg(c.relname || ':' || v.priv order by c.relname, v.priv)
        from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
        cross join (values ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE')) v(priv)
        where n.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm') and pg_catalog.has_table_privilege('anon', c.oid, v.priv)
          and not (c.relname = 'plan_requests' and v.priv = 'INSERT')), '[]'::jsonb),
    'public_policies_not_listed', coalesce((select jsonb_agg(p.tablename || ': ' || p.policyname order by p.tablename, p.policyname) from pg_catalog.pg_policies p
        where p.schemaname = 'public' and (p.roles && array['anon', 'public']::name[]) and not (p.tablename = 'plan_requests' and p.cmd = 'INSERT')), '[]'::jsonb),
    'public_buckets_not_listed', buckets,
    'definer_views_people_can_read', coalesce((select jsonb_agg(c.relname order by c.relname) from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind = 'v'
          and not coalesce((select o.option_value::boolean from pg_catalog.pg_options_to_table(c.reloptions) o where o.option_name = 'security_invoker'), false)
          and (pg_catalog.has_table_privilege('anon', c.oid, 'SELECT') or pg_catalog.has_table_privilege('authenticated', c.oid, 'SELECT'))), '[]'::jsonb)
  ) into out;
  return out;
end $$;
revoke execute on function public.security_posture() from public, anon, authenticated;
grant execute on function public.security_posture() to service_role;
