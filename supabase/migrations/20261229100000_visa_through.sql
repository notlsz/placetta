-- A paid visa order runs from the payment to the decision with nobody in it (docs/VISAS.md, "From paid to decided"). Until
-- now: an order stopped at "prepared", most of them "for the team to finish" though nobody was there; the trip could be
-- given once and never put right; a refund the page promises was a person's to make; money returned or disputed in Stripe
-- changed nothing here; and nothing was kept of what happened after the traveler sent it.
--   status                  paid, preparing, ready, then submitted (the traveler sent it), approved or refused; or refunded.
--   visa_order_details      takes corrections until it is sent: the application is made and mailed again. The same answers
--                           sent twice (a double tap) change nothing.
--   visa_order_step(s,k,r)  what the traveler says happened: submitted (with the number the government's site gave, if any),
--                           approved, refused, undo, again (a refused one is put right and sent once more).
--   visa_refund_start/done/failed   one refund an order, asked for once and remembered until Stripe has made it. Never of an
--                           order that was sent, or that is disputed. The only refunds that start by themselves are the ones
--                           the page promises: she read that no visa is needed (at once), or couldn't confirm the rule, or
--                           couldn't prepare it, by its day.
--   visa_order_disputed(s)  a bank took it back: no more emails, no refund on top, and a person is told.
--   visa_order_unmatched    a payment that says it is a visa and matches no order: on the team's list, never dropped.
--   visa_orders_due         also hands out: refund, and the reminders (settle one thing; send it; is there a decision; before you fly).
--   people_waiting          only what really needs a person now.
-- Service role only. Safe to run twice.

alter table public.visa_orders add column if not exists submitted_at timestamptz;
alter table public.visa_orders add column if not exists gov_ref text check (gov_ref is null or length(gov_ref) <= 60);
alter table public.visa_orders add column if not exists decided_at timestamptz;
alter table public.visa_orders add column if not exists disputed_at timestamptz;
alter table public.visa_orders add column if not exists refund_state text check (refund_state is null or refund_state in ('asked', 'sent'));
alter table public.visa_orders add column if not exists refund_reason text check (refund_reason is null or refund_reason in ('unneeded', 'unconfirmed', 'unprepared', 'duplicate', 'purpose', 'team'));
alter table public.visa_orders add column if not exists refund_id text check (refund_id is null or length(refund_id) <= 80);
alter table public.visa_orders add column if not exists refund_tries smallint not null default 0;
alter table public.visa_orders add column if not exists refund_at timestamptz;
alter table public.visa_orders add column if not exists refund_mailed_at timestamptz;
alter table public.visa_orders add column if not exists edits smallint not null default 0;
alter table public.visa_orders add column if not exists reminds jsonb not null default '{}'::jsonb;
alter table public.visa_orders add column if not exists reminded_at timestamptz;

alter table public.visa_orders drop constraint if exists visa_orders_status_check;
alter table public.visa_orders add constraint visa_orders_status_check check (status in ('paid', 'preparing', 'ready', 'submitted', 'approved', 'refused', 'refunded'));
-- the sweep looks at every order that isn't over, not only those never mailed
drop index if exists public.visa_orders_sweep;
create index if not exists visa_orders_live on public.visa_orders(created_at) where status not in ('refused') and disputed_at is null;
create index if not exists visa_orders_twin on public.visa_orders(lower(email), to_code, from_code, created_at) where email is not null;

/* ---- the trip, and its corrections ---- */
create or replace function public.visa_order_details(p_session text, p_details jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare o public.visa_orders;
begin
  if jsonb_typeof(p_details) <> 'object' or length(p_details::text) > 4000 then raise exception 'Bad details.'; end if;
  select * into o from public.visa_orders where stripe_session = p_session for update;
  if o.id is null or o.status = 'refunded' or o.refund_state is not null then return null; end if;
  -- the same answers again (a refresh, a double tap), one already sent to the government, or thirty corrections: nothing changes
  if o.details = p_details or o.status in ('submitted', 'approved', 'refused') or o.edits >= 30 then return jsonb_build_object('ref', o.ref, 'saved', false); end if;
  update public.visa_orders set details = p_details, details_at = now(), status = 'preparing', updated_at = now(),
      edits = case when o.details is null then 0 else o.edits + 1 end,
      -- a corrected application is made again and goes out again; the sweep's twelve tries start over
      prepared_at = null, mailed_at = null, swept_at = null, sweeps = 0
    where id = o.id;
  update public.team_tasks set detail = detail || jsonb_build_object('details', p_details) where kind = 'visa_order' and detail->>'ref' = o.ref;
  return jsonb_build_object('ref', o.ref, 'saved', true, 'again', o.details is not null);
end $$;

/* Ready closes the team's task: there is nothing left for anyone but the traveler. */
create or replace function public.visa_order_prepared(p_session text, p_ready boolean, p_note text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r text; st text;
begin
  select ref, status into r, st from public.visa_orders where stripe_session = p_session for update;
  if r is null then return null; end if;
  if st <> 'preparing' then return jsonb_build_object('ref', r, 'status', st); end if;
  update public.visa_orders set prepared_at = now(), updated_at = now(), note = coalesce(left(p_note, 1000), note),
    status = case when p_ready then 'ready' else status end
    where stripe_session = p_session;
  update public.team_tasks set detail = detail || jsonb_build_object('prepared', true, 'check', case when p_ready then 'spot check' else 'waits for the traveler' end),
      done_at = case when p_ready then coalesce(done_at, now()) else done_at end
    where kind = 'visa_order' and detail->>'ref' = r;
  return jsonb_build_object('ref', r, 'status', case when p_ready then 'ready' else st end);
end $$;

/* ---- after it is sent ---- */
create or replace function public.visa_order_step(p_session text, p_step text, p_gov_ref text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare o public.visa_orders; next text;
begin
  select * into o from public.visa_orders where stripe_session = p_session for update;
  if o.id is null or o.refund_state is not null then return null; end if;
  next := case
    when p_step = 'submitted' and o.status in ('preparing', 'ready') and o.details is not null then 'submitted'
    when p_step in ('approved', 'refused') and o.status = 'submitted' then p_step
    when p_step = 'undo' and o.status = 'submitted' then 'ready'
    when p_step = 'undo' and o.status in ('approved', 'refused') then 'submitted'
    when p_step = 'again' and o.status = 'refused' then 'ready' end;
  if next is not null then
    update public.visa_orders set status = next, updated_at = now(),
        submitted_at = case when p_step = 'submitted' then now() when next = 'ready' then null else submitted_at end,
        gov_ref = case when p_step = 'submitted' then nullif(left(regexp_replace(coalesce(p_gov_ref, ''), '[^[:alnum:] ./_-]', '', 'g'), 60), '') when next = 'ready' then null else gov_ref end,
        decided_at = case when next in ('approved', 'refused') then now() else null end,
        reminds = case when next = 'ready' then '{}'::jsonb when p_step = 'undo' then reminds - 'before' else reminds end,
        reminded_at = now(), swept_at = null, sweeps = 0
      where id = o.id;
    if next = 'submitted' then update public.team_tasks set done_at = coalesce(done_at, now()) where kind = 'visa_order' and detail->>'ref' = o.ref; end if;
  end if;
  return public.visa_order_by_session(p_session);
end $$;

/* ---- money back ---- */
-- An earlier order for the same trip with the same email: two tabs, or Back and pay again. Only while this one has no trip:
-- a family paying for each other gives each traveler's own.
create or replace function public.visa_order_twin(o public.visa_orders) returns text
language sql stable security definer set search_path = '' as $$
  select e.ref from public.visa_orders e where o.details is null and o.status = 'paid' and o.email is not null and e.id <> o.id and lower(e.email) = lower(o.email)
    and e.to_code = o.to_code and e.from_code = o.from_code and e.created_at <= o.created_at and e.created_at > o.created_at - interval '7 days'
    and e.status <> 'refunded' and e.refund_state is null and (e.created_at, e.id) < (o.created_at, o.id) order by e.created_at desc limit 1;
$$;
-- The day it was promised for is over everywhere on earth.
create or replace function public.visa_order_late(o public.visa_orders) returns boolean
language sql stable set search_path = '' as $$ select now() > (o.due + 1)::timestamp at time zone 'UTC' + interval '12 hours'; $$;
-- No visa to apply for: her reading and today's public record both say this passport goes in without one, or is given one on
-- landing (src/visas/checked.ts wayOf, heldTo: no way is written where the two disagree), for a stay as long as this trip.
create or replace function public.visa_order_unneeded(o public.visa_orders) returns boolean
language sql stable set search_path = '' as $$
  select o.route_id = 'check' and coalesce(o.checked #>> '{way,k}' = 'free' or (o.checked #>> '{way,k}' = 'easy' and o.checked #>> '{way,by}' = 'arr'), false)
    and not coalesce(o.checked #>> '{way,days}' ~ '^\d{1,3}$' and o.details ->> 'leave' ~ '^\d{4}-\d{2}-\d{2}$' and o.details ->> 'arrive' ~ '^\d{4}-\d{2}-\d{2}$'
      and (o.details ->> 'leave')::date - (o.details ->> 'arrive')::date + 1 > (o.checked #>> '{way,days}')::int, false);
$$;
-- Why the fee goes back with nobody asking, or null. A rule read but not answering the question counts as not confirmed.
create or replace function public.visa_order_owed(o public.visa_orders) returns text
language sql stable set search_path = '' as $$
  select case
    when o.status not in ('paid', 'preparing') or o.disputed_at is not null then null
    when public.visa_order_unneeded(o) then 'unneeded'
    when not public.visa_order_late(o) then null
    when o.route_id = 'check' and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(o.checked -> 'facts') = 'array' then o.checked -> 'facts' else '[]'::jsonb end) f where f ->> 'answers' = 'true') then 'unconfirmed'
    -- a trip given late, or just corrected, has its own day first
    when o.details is not null and o.prepared_at is null and o.details_at < now() - interval '24 hours' then 'unprepared' end;
$$;

create or replace function public.visa_refund_start(p_session text, p_reason text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare o public.visa_orders;
begin
  select * into o from public.visa_orders where stripe_session = p_session for update;
  if o.id is null then return null; end if;
  if o.refund_state is not null then return jsonb_build_object('ok', o.refund_state = 'asked', 'state', o.refund_state, 'reason', o.refund_reason, 'ref', o.ref); end if;
  -- asked by the traveler: only a trip paid twice, or one whose reason for going this visa isn't known to cover
  if o.disputed_at is not null or o.status not in ('paid', 'preparing', 'ready')
     or not (case p_reason when 'duplicate' then public.visa_order_twin(o) is not null
                          when 'purpose' then o.status = 'preparing' and o.details ->> 'purpose' in ('business', 'transit', 'study')
                          when 'team' then true
                          else public.visa_order_owed(o) is not distinct from p_reason end)
  then return jsonb_build_object('ok', false, 'ref', o.ref); end if;
  update public.visa_orders set refund_state = 'asked', refund_reason = p_reason, updated_at = now() where id = o.id;
  return jsonb_build_object('ok', true, 'state', 'asked', 'reason', p_reason, 'ref', o.ref);
end $$;

-- Stripe made it, for whichever reason: ours, or someone's hand in Stripe (the webhook, charge.refunded).
create or replace function public.visa_refund_done(p_session text, p_refund text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare o public.visa_orders;
begin
  update public.visa_orders set status = 'refunded', refund_state = 'sent', refund_reason = coalesce(refund_reason, 'team'), refund_id = coalesce(refund_id, left(p_refund, 80)),
      -- the sweep writes about it in five minutes, unless whoever made the refund has by then: never twice
      refund_at = coalesce(refund_at, now()), swept_at = now(), sweeps = 0, updated_at = now()
    where stripe_session = p_session returning * into o;
  if o.id is null then return null; end if;
  update public.team_tasks set done_at = coalesce(done_at, now()) where kind = 'visa_order' and detail->>'ref' = o.ref;
  return jsonb_build_object('ref', o.ref, 'status', o.status);
end $$;
create or replace function public.visa_refund_failed(p_session text, p_why text default null) returns void
language sql security definer set search_path = '' as $$
  update public.visa_orders set refund_tries = refund_tries + 1, note = left('Refund: ' || coalesce(p_why, 'Stripe refused it'), 1000), updated_at = now() where stripe_session = p_session and refund_state = 'asked';
$$;
create or replace function public.visa_refund_mailed(p_session text) returns void
language sql security definer set search_path = '' as $$ update public.visa_orders set refund_mailed_at = now() where stripe_session = p_session; $$;

create or replace function public.visa_order_disputed(p_session text) returns text
language plpgsql security definer set search_path = '' as $$
declare r text;
begin
  update public.visa_orders set disputed_at = coalesce(disputed_at, now()), updated_at = now() where stripe_session = p_session returning ref into r;
  if r is null then return null; end if;
  insert into public.team_tasks(kind, title, detail, dedupe) values ('visa_order', 'A bank disputes visa order ' || r || ': answer it in Stripe', jsonb_build_object('ref', r, 'dispute', true, 'session', p_session), 'visa-dispute:' || p_session)
    on conflict (dedupe) do nothing;
  return r;
end $$;
create or replace function public.visa_order_unmatched(p_session text, p_detail jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into public.team_tasks(kind, title, detail, dedupe) values ('visa_order', 'A paid visa checkout matches no order: look at it in Stripe', jsonb_build_object('unmatched', true, 'session', p_session) || coalesce(p_detail, '{}'::jsonb), 'visa-unmatched:' || p_session)
    on conflict (dedupe) do nothing;
$$;

/* ---- what is due ---- */
create or replace function public.visa_order_kind(o public.visa_orders) returns text
language sql stable set search_path = '' as $$
  select case
    when o.disputed_at is not null or o.swept_at > now() - interval '5 minutes' then null
    -- money first, whatever else: asked for and not made yet, or owed because the day has passed. Twenty tries, then a person
    when o.refund_state = 'asked' or (o.refund_state is null and public.visa_order_owed(o) is not null) then case when o.refund_tries < 20 then 'refund' end
    when o.refund_state = 'sent' then case when o.refund_mailed_at is null and o.email is not null and o.sweeps < 12 and o.refund_at > now() - interval '7 days' then 'refunded' end
    when o.status = 'refunded' or o.sweeps >= 12 then null
    when o.mailed_at is null and o.status in ('preparing', 'ready') and o.details is not null and (o.route_id <> 'check' or o.checked_at is not null) and o.details_at < now() - interval '2 minutes' then 'prepare'
    when o.details is null and o.status = 'paid' and o.email is not null
      and ((o.nudges = 0 and o.created_at < now() - interval '1 hour') or (o.nudges = 1 and o.created_at < now() - interval '24 hours'))
      and o.created_at > now() - interval '14 days' then 'nudge'
    -- the reminders after it is prepared, none once the trip has begun
    when o.email is null or o.details is null or coalesce(o.details ->> 'arrive', '') !~ '^\d{4}-\d{2}-\d{2}$' or (o.details ->> 'arrive') < to_char(now(), 'YYYY-MM-DD') then null
    -- something only the traveler can settle (why they're going, a passport that ends too soon): asked for once
    when o.status = 'preparing' and o.prepared_at < now() - interval '1 day' and o.route_id <> 'check' and not o.reminds ? 'settle' then 'settle'
    when o.status = 'ready' and o.prepared_at is not null
      and ((coalesce((o.reminds ->> 'send')::int, 0) = 0 and o.prepared_at < now() - interval '2 days') or ((o.reminds ->> 'send')::int = 1 and o.reminded_at < now() - interval '5 days')) then 'send'
    when o.status = 'submitted'
      and ((coalesce((o.reminds ->> 'decision')::int, 0) = 0 and o.submitted_at < now() - interval '3 days') or ((o.reminds ->> 'decision')::int between 1 and 3 and o.reminded_at < now() - interval '7 days')) then 'decision'
    when o.status = 'approved' and not o.reminds ? 'before' and (o.details ->> 'arrive') <= to_char(now() + interval '3 days', 'YYYY-MM-DD') then 'before'
  end;
$$;

create or replace function public.visa_orders_due(p_limit int default 25) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare out jsonb;
begin
  with due as (
    select o.id, public.visa_order_kind(o) as kind from public.visa_orders o
      where o.status <> 'refused' and o.disputed_at is null and public.visa_order_kind(o) is not null
      order by (public.visa_order_kind(o) = 'refund') desc, o.due, o.created_at limit greatest(1, least(p_limit, 100)) for update skip locked
  ), took as (
    update public.visa_orders o set swept_at = now(), sweeps = o.sweeps + 1 from due where o.id = due.id
      returning o.*, due.kind, public.visa_order_owed(o) as owed
  )
  select coalesce(jsonb_agg(jsonb_build_object('kind', kind, 'session', stripe_session, 'ref', ref, 'route', route_id, 'to', to_code, 'from', from_code, 'cents', cents,
    'email', email, 'lang', lang, 'details', details, 'prepared', prepared_at is not null, 'checked', checked, 'due', due, 'reason', coalesce(refund_reason, owed))), '[]'::jsonb) into out from took;
  return out;
end $$;

create or replace function public.visa_order_reminded(p_session text, p_kind text) returns void
language sql security definer set search_path = '' as $$
  update public.visa_orders set reminds = reminds || jsonb_build_object(p_kind, coalesce((reminds ->> p_kind)::int, 0) + 1), reminded_at = now(), sweeps = 0, updated_at = now()
    where stripe_session = p_session and p_kind in ('settle', 'send', 'decision', 'before');
$$;
-- the mail is off: not a failed try, whichever email it was
create or replace function public.visa_order_wait(p_session text) returns void
language sql security definer set search_path = '' as $$
  update public.visa_orders set sweeps = greatest(0, sweeps - 1), swept_at = now() + interval '55 minutes' where stripe_session = p_session;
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
  if not hourly and not exists (select 1 from public.visa_orders o where o.status <> 'refused' and o.disputed_at is null and public.visa_order_kind(o) is not null) then return; end if;
  key := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  if key is null then return; end if;
  perform net.http_post(url := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/visa', headers := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key),
    body := jsonb_build_object('action', 'sweep', 'reconcile', hourly), timeout_milliseconds := 60000);
end $$;

/* ---- what the traveler's page reads: where it stands, never their details ---- */
create or replace function public.visa_order_by_session(p_session text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('ref', o.ref, 'route', o.route_id, 'to', o.to_code, 'from', o.from_code, 'tier', o.tier, 'cents', o.cents, 'due', o.due, 'status', o.status,
        'trip', o.details is not null, 'sent', to_char(o.submitted_at at time zone 'UTC', 'YYYY-MM-DD'), 'gov_ref', o.gov_ref, 'decided', to_char(o.decided_at at time zone 'UTC', 'YYYY-MM-DD'),
        'refund', case when o.refund_state is not null then jsonb_build_object('state', o.refund_state, 'reason', o.refund_reason) end, 'twin', public.visa_order_twin(o),
        'owed', case when o.refund_state is null then public.visa_order_owed(o) end))
      || case when o.route_id <> 'check' then '{}'::jsonb else jsonb_build_object('checked', o.checked - 'usd' - 'note' - 'read',
           'checking', o.checked_at is null and o.status in ('paid', 'preparing') and (o.checks < 3 or o.check_at > now() - interval '150 seconds')) end
    from public.visa_orders o where o.stripe_session = p_session;
$$;

-- the traveler's own answers and address, for the visa function alone: the application is drawn again on any device from them
create or replace function public.visa_order_own(p_session text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('details', details, 'email', email, 'lang', lang) from public.visa_orders where stripe_session = p_session;
$$;

create or replace function public.visa_order_set(p_ref text, p_status text, p_note text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Staff only.'; end if;
  if p_status not in ('paid', 'preparing', 'ready', 'submitted', 'approved', 'refused', 'refunded') then raise exception 'Unknown status.'; end if;
  update public.visa_orders set status = p_status, note = coalesce(left(p_note, 1000), note), updated_by = auth.uid(), updated_at = now(),
      refund_state = case when p_status = 'refunded' then 'sent' else refund_state end, refund_reason = case when p_status = 'refunded' then coalesce(refund_reason, 'team') else refund_reason end,
      refund_at = case when p_status = 'refunded' then coalesce(refund_at, now()) else refund_at end
    where ref = p_ref;
  if p_status in ('ready', 'refunded') then
    update public.team_tasks set done_at = now(), done_by = auth.uid() where kind = 'visa_order' and detail->>'ref' = p_ref and done_at is null;
  end if;
end $$;

create or replace function public.people_waiting() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(x order by x ->> 'since'), '[]'::jsonb) from (
    -- a visa order finishes or is refunded by itself: a person is asked for what neither can settle
    select jsonb_build_object('id', 'v' || left(md5(o.id::text || w.why), 10), 'what', 'Paid visa order, ' || o.from_code || ' passport to ' || o.to_code, 'since', o.created_at, 'due', o.due, 'where', 'visa_orders', 'do', w.why) as x
      from public.visa_orders o cross join lateral (select case
          when o.refund_state = 'asked' and o.refund_tries >= 3 then 'Stripe keeps refusing its refund: make it in Stripe'
          when o.refund_state is not null or o.status not in ('paid', 'preparing') then null
          when o.route_id = 'check' and o.checked_at is null and o.checks >= 3 and o.check_at < now() - interval '6 minutes' and not public.visa_order_late(o)
            then 'Odelia couldn''t confirm the rule: read the government''s page and write to the traveler by its day, or the fee goes back by itself'
          when o.details is null and o.created_at < now() - interval '24 hours' and o.created_at > now() - interval '14 days' and o.nudges < 2 then 'No trip details after a day and no reminder went: write to the traveler'
        end as why) w where w.why is not null and o.disputed_at is null
    union all
    select jsonb_build_object('id', 't' || left(md5(t.id::text), 10), 'what', t.title, 'since', t.created_at, 'due', null, 'where', 'team_tasks', 'do', 'Open the payment in Stripe, then mark the task done')
      from public.team_tasks t where t.kind = 'visa_order' and t.done_at is null and (t.detail ? 'dispute' or t.detail ? 'unmatched')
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

revoke all on function public.visa_order_details(text, jsonb), public.visa_order_prepared(text, boolean, text), public.visa_order_step(text, text, text), public.visa_order_twin(public.visa_orders), public.visa_order_late(public.visa_orders), public.visa_order_unneeded(public.visa_orders),
  public.visa_order_owed(public.visa_orders), public.visa_refund_start(text, text), public.visa_refund_done(text, text), public.visa_refund_failed(text, text), public.visa_refund_mailed(text), public.visa_order_disputed(text),
  public.visa_order_unmatched(text, jsonb), public.visa_order_kind(public.visa_orders), public.visa_orders_due(int), public.visa_order_reminded(text, text), public.visa_order_wait(text), public.visa_tick(), public.visa_order_by_session(text),
  public.visa_order_own(text), public.people_waiting() from public, anon, authenticated;
grant execute on function public.visa_order_details(text, jsonb), public.visa_order_prepared(text, boolean, text), public.visa_order_step(text, text, text), public.visa_refund_start(text, text), public.visa_refund_done(text, text),
  public.visa_refund_failed(text, text), public.visa_refund_mailed(text), public.visa_order_disputed(text), public.visa_order_unmatched(text, jsonb), public.visa_orders_due(int), public.visa_order_reminded(text, text),
  public.visa_order_wait(text), public.visa_order_by_session(text), public.visa_order_own(text) to service_role;
revoke all on function public.visa_order_set(text, text, text) from public, anon;
grant execute on function public.visa_order_set(text, text, text) to authenticated;
