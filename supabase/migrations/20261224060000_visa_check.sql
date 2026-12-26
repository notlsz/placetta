-- A trip Odelia checks first is read by her, not left waiting for a person (docs/VISAS.md, "A trip Odelia checks, read by
-- herself"). "Odelia checks and prepares it" is sold where a passport needs a visa and the library holds no route for it
-- (8,890 trips); until now such an order was a team task and an email, and nothing read anything.
--   visa_orders.checked      what that government's own pages say for this passport (src/visas/checked.ts): each sentence
--                            with its quote and its page, kept by the world researcher. Nothing about the traveler.
--   visa_check_start(s)      starts the reading (supabase/functions/research, "check"): at most three tries, six minutes
--                            apart, whoever asks. The visa function calls it when the traveler lands; visa_tick() calls it
--                            for any order nobody came back to.
--   visa_order_checked(s, c) puts it on the order and on the team's task. With nothing found it changes nothing, so the
--                            next try goes on, and after the third the order is the team's, as it was before.
--   visa_order_wait(s)       the application is made and no mail can go out yet: that is not a failed try, so the order is
--                            looked at again in an hour instead of using up its twelve.
--   world_jobs               what each government says about visiting moves up the researcher's line, behind a country a
--                            customer asks about: 209 of 211 had never been looked at, and /visas and Odelia say it beside
--                            every answer that rests on the record.
-- Service role only. Safe to run twice.

update public.world_jobs set priority = 6 where topic = 'visit' and asked_at is null and priority > 6;

alter table public.visa_orders add column if not exists checked jsonb check (checked is null or (jsonb_typeof(checked) = 'object' and length(checked::text) <= 16000));
alter table public.visa_orders add column if not exists checked_at timestamptz;
alter table public.visa_orders add column if not exists checks smallint not null default 0;
alter table public.visa_orders add column if not exists check_at timestamptz;
create index if not exists visa_orders_check on public.visa_orders(created_at) where route_id = 'check' and checked_at is null;

create or replace function public.visa_check_start(p_session text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare o record; key text;
begin
  key := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  if key is null then return false; end if;
  update public.visa_orders v set checks = v.checks + 1, check_at = now()
    where v.stripe_session = p_session and v.route_id = 'check' and v.checked_at is null and v.status in ('paid', 'preparing') and v.checks < 3
      and (v.check_at is null or v.check_at < now() - interval '6 minutes')
    returning v.to_code, v.from_code into o;
  if not found then return false; end if;
  perform net.http_post(url := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/research', headers := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key),
    body := jsonb_build_object('check', jsonb_build_object('session', p_session, 'to', o.to_code, 'from', o.from_code)), timeout_milliseconds := 30000);
  return true;
end $$;

create or replace function public.visa_order_checked(p_session text, p_checked jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
declare r text;
begin
  if jsonb_typeof(p_checked) <> 'object' or length(p_checked::text) > 16000 then raise exception 'Bad answer.'; end if;
  if jsonb_typeof(p_checked -> 'facts') is distinct from 'array' or jsonb_array_length(p_checked -> 'facts') = 0 then return false; end if;
  -- read once: a second reading that ends later changes nothing the traveler has seen. The order is due at once (swept_at)
  update public.visa_orders set checked = p_checked, checked_at = now(), swept_at = null, updated_at = now()
    where stripe_session = p_session and route_id = 'check' and checked_at is null and status <> 'refunded' returning ref into r;
  if r is null then return false; end if;
  update public.team_tasks set detail = detail || jsonb_build_object('read', p_checked) where kind = 'visa_order' and detail->>'ref' = r;
  return true;
end $$;

create or replace function public.visa_order_wait(p_session text) returns void
language sql security definer set search_path = '' as $$
  update public.visa_orders set sweeps = greatest(0, sweeps - 1), swept_at = now() + interval '55 minutes' where stripe_session = p_session and mailed_at is null;
$$;

-- the thank-you page's read, by the session id Stripe gave the buyer: what was read, and whether it is being read now.
-- Never the traveler's own details, nor what the reading cost us or why it stopped: those stay with the team's task
create or replace function public.visa_order_by_session(p_session text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('ref', ref, 'route', route_id, 'to', to_code, 'from', from_code, 'tier', tier, 'cents', cents, 'due', due, 'status', status)
      || case when route_id <> 'check' then '{}'::jsonb else jsonb_build_object('checked', checked - 'usd' - 'note' - 'read',
           'checking', checked_at is null and status in ('paid', 'preparing') and (checks < 3 or check_at > now() - interval '6 minutes')) end
    from public.visa_orders where stripe_session = p_session;
$$;

create or replace function public.visa_order_kind(o public.visa_orders) returns text
language sql stable set search_path = '' as $$
  select case
    when o.status = 'refunded' or o.mailed_at is not null or o.sweeps >= 12 or o.swept_at > now() - interval '5 minutes' then null
    -- a trip Odelia checks first has an application to send once she has read the rule (checked_at); before that, and when
    -- she found nothing, it is the team's
    when o.details is not null and (o.route_id <> 'check' or o.checked_at is not null) and o.details_at < now() - interval '2 minutes' then 'prepare'
    when o.details is null and o.status = 'paid' and o.email is not null
      and ((o.nudges = 0 and o.created_at < now() - interval '1 hour') or (o.nudges = 1 and o.created_at < now() - interval '24 hours'))
      and o.created_at > now() - interval '14 days' then 'nudge'
  end;
$$;

create or replace function public.visa_orders_due(p_limit int default 25) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare out jsonb;
begin
  with due as (
    select o.id, public.visa_order_kind(o) as kind from public.visa_orders o
      where o.mailed_at is null and o.status <> 'refunded' and public.visa_order_kind(o) is not null
      order by o.due, o.created_at limit greatest(1, least(p_limit, 100)) for update skip locked
  ), took as (
    update public.visa_orders o set swept_at = now(), sweeps = o.sweeps + 1 from due where o.id = due.id
      returning o.*, due.kind
  )
  select coalesce(jsonb_agg(jsonb_build_object('kind', kind, 'session', stripe_session, 'ref', ref, 'route', route_id, 'to', to_code, 'from', from_code,
    'email', email, 'lang', lang, 'details', details, 'prepared', prepared_at is not null, 'checked', checked, 'due', due)), '[]'::jsonb) into out from took;
  return out;
end $$;

create or replace function public.visa_tick() returns void
language plpgsql security definer set search_path = '' as $$
declare hourly boolean := extract(minute from now())::int < 3; key text; s text;
begin
  -- trips to read, a few at a time: one indexed read when there is none
  for s in select o.stripe_session from public.visa_orders o where o.route_id = 'check' and o.checked_at is null and o.status in ('paid', 'preparing') and o.checks < 3
             and (o.check_at is null or o.check_at < now() - interval '6 minutes') order by o.created_at limit 4 loop
    perform public.visa_check_start(s);
  end loop;
  if not hourly and not exists (select 1 from public.visa_orders o where o.mailed_at is null and o.status <> 'refunded' and public.visa_order_kind(o) is not null) then return; end if;
  key := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  if key is null then return; end if;
  perform net.http_post(url := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/visa', headers := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key),
    body := jsonb_build_object('action', 'sweep', 'reconcile', hourly), timeout_milliseconds := 60000);
end $$;

revoke all on function public.visa_check_start(text), public.visa_order_checked(text, jsonb), public.visa_order_wait(text), public.visa_order_by_session(text), public.visa_order_kind(public.visa_orders), public.visa_orders_due(int), public.visa_tick() from public, anon, authenticated;
grant execute on function public.visa_check_start(text), public.visa_order_checked(text, jsonb), public.visa_order_wait(text), public.visa_order_by_session(text), public.visa_orders_due(int) to service_role;
