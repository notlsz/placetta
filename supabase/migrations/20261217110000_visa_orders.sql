-- Paid visa orders from /visas (src/visas/sell.ts; supabase/functions/visa; docs/VISAS.md "Paid orders").
--   visa_orders              one row per paid Checkout: what was bought, for which trip, due when, and where it stands.
--                            Service role and staff only. No passport number, ever.
--   visa_order_record(...)   once per Checkout session: the order and the team's task, in one step; says whether this
--                            call made it, so the traveler and the team are emailed once.
--   visa_order_by_session    the thank-you page's read, by the session id Stripe gave the buyer.
--   visa_order_set(...)      staff: preparing, ready, refunded, with a note.
-- Safe to run twice.

create table if not exists public.visa_orders (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique check (ref ~ '^PV-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$'),
  stripe_session text not null unique,
  cents int not null check (cents > 0 and cents <= 100000),
  route_id text not null check (length(route_id) <= 80),
  to_code text not null check (to_code ~ '^[A-Z]{2,3}$'),
  from_code text not null check (from_code ~ '^[A-Z]{2,3}$'),
  tier text not null check (tier in ('standard', 'express')),
  travel_date date,
  email text check (email is null or length(email) <= 200),
  lang text not null default 'en' check (lang in ('en', 'zh')),
  due date not null,
  status text not null default 'paid' check (status in ('paid', 'preparing', 'ready', 'refunded')),
  note text check (note is null or length(note) <= 1000),
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists visa_orders_open on public.visa_orders(due) where status in ('paid', 'preparing');
alter table public.visa_orders enable row level security;
revoke all on public.visa_orders from public, anon, authenticated;
drop policy if exists "staff read visa orders" on public.visa_orders;
create policy "staff read visa orders" on public.visa_orders for select to authenticated using (public.is_staff());
grant select on public.visa_orders to authenticated;

-- the team's queue takes a paid visa order as its own kind of task
do $$
declare d text;
begin
  select pg_get_constraintdef(c.oid) into d from pg_constraint c where c.conname = 'team_tasks_kind_check' and c.conrelid = 'public.team_tasks'::regclass;
  if d is not null and position('visa_order' in d) = 0 then
    execute 'alter table public.team_tasks drop constraint team_tasks_kind_check';
    execute 'alter table public.team_tasks add constraint team_tasks_kind_check ' || replace(d, 'ARRAY[', 'ARRAY[''visa_order''::text, ');
  end if;
end $$;

create or replace function public.visa_order_record(p_session text, p_ref text, p_cents int, p_route text, p_to text, p_from text, p_tier text,
  p_travel date, p_email text, p_lang text, p_due date, p_title text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r text; n int;
begin
  insert into public.visa_orders(ref, stripe_session, cents, route_id, to_code, from_code, tier, travel_date, email, lang, due)
  values (p_ref, p_session, p_cents, p_route, p_to, p_from, p_tier, p_travel, nullif(p_email, ''), coalesce(nullif(p_lang, ''), 'en'), p_due)
  on conflict (stripe_session) do nothing;
  get diagnostics n = row_count;
  select ref into r from public.visa_orders where stripe_session = p_session;
  if n > 0 then
    insert into public.team_tasks(kind, title, detail, dedupe)
    values ('visa_order', left(p_title, 200), jsonb_build_object('ref', r, 'route', p_route, 'to', p_to, 'from', p_from, 'tier', p_tier, 'due', p_due, 'travel', p_travel, 'session', p_session), 'visa:' || p_session)
    on conflict (dedupe) do nothing;
  end if;
  return jsonb_build_object('ref', r, 'created', n > 0);
end $$;

create or replace function public.visa_order_by_session(p_session text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('ref', ref, 'route', route_id, 'to', to_code, 'from', from_code, 'tier', tier, 'cents', cents, 'due', due, 'status', status)
    from public.visa_orders where stripe_session = p_session;
$$;

create or replace function public.visa_order_set(p_ref text, p_status text, p_note text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Staff only.'; end if;
  if p_status not in ('paid', 'preparing', 'ready', 'refunded') then raise exception 'Unknown status.'; end if;
  update public.visa_orders set status = p_status, note = coalesce(left(p_note, 1000), note), updated_by = auth.uid(), updated_at = now() where ref = p_ref;
  if p_status in ('ready', 'refunded') then
    update public.team_tasks set done_at = now(), done_by = auth.uid() where kind = 'visa_order' and detail->>'ref' = p_ref and done_at is null;
  end if;
end $$;

revoke all on function public.visa_order_record(text, text, int, text, text, text, text, date, text, text, date, text), public.visa_order_by_session(text) from public, anon, authenticated;
revoke all on function public.visa_order_set(text, text, text) from public, anon;
grant execute on function public.visa_order_set(text, text, text) to authenticated;
