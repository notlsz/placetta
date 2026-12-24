-- One-click services with a fixed price (src/services/sell.ts; supabase/functions/service), the first of them the FDA's
-- food facility registration renewal, due December 31, 2026. Built like visa_orders (20261217110000).
--   service_orders              one row per paid Checkout: what was bought, how many, due when, the facilities the buyer
--                               gave, and where it stands. Service role and staff only. No password or PIN, ever.
--   service_order_record(...)   once per Checkout session: the order and the team's task, in one step; says whether this
--                               call made it, so the buyer and the team are emailed once.
--   service_order_by_session    the thank-you page's read, by the session id Stripe gave the buyer: no email, no details.
--   service_order_details(...)  the buyer's facilities, once per order.
--   service_order_set(...)      staff: preparing, submitted, done, refunded, with a note.
-- Safe to run twice.

create table if not exists public.service_orders (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique check (ref ~ '^PS-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$'),
  stripe_session text not null unique,
  cents int not null check (cents > 0 and cents <= 1000000),
  service text not null check (service ~ '^[a-z0-9-]{3,60}$'),
  qty int not null check (qty between 1 and 50),
  email text check (email is null or length(email) <= 200),
  lang text not null default 'en' check (lang in ('en', 'zh')),
  due timestamptz not null,
  status text not null default 'paid' check (status in ('paid', 'preparing', 'submitted', 'done', 'refunded')),
  details jsonb check (details is null or (jsonb_typeof(details) = 'object' and length(details::text) <= 40000)),
  details_at timestamptz,
  note text check (note is null or length(note) <= 1000),
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists service_orders_open on public.service_orders(due) where status in ('paid', 'preparing');
alter table public.service_orders enable row level security;
revoke all on public.service_orders from public, anon, authenticated;
drop policy if exists "staff read service orders" on public.service_orders;
create policy "staff read service orders" on public.service_orders for select to authenticated using (public.is_staff());
grant select on public.service_orders to authenticated;

-- the team's queue takes a paid service as its own kind of task
do $$
declare d text;
begin
  select pg_get_constraintdef(c.oid) into d from pg_constraint c where c.conname = 'team_tasks_kind_check' and c.conrelid = 'public.team_tasks'::regclass;
  if d is not null and position('service_order' in d) = 0 then
    execute 'alter table public.team_tasks drop constraint team_tasks_kind_check';
    execute 'alter table public.team_tasks add constraint team_tasks_kind_check ' || replace(d, 'ARRAY[', 'ARRAY[''service_order''::text, ');
  end if;
end $$;

create or replace function public.service_order_record(p_session text, p_ref text, p_cents int, p_service text, p_qty int, p_email text, p_lang text, p_due timestamptz, p_title text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r text; n int;
begin
  insert into public.service_orders(ref, stripe_session, cents, service, qty, email, lang, due)
  values (p_ref, p_session, p_cents, p_service, p_qty, nullif(p_email, ''), coalesce(nullif(p_lang, ''), 'en'), p_due)
  on conflict (stripe_session) do nothing;
  get diagnostics n = row_count;
  select ref into r from public.service_orders where stripe_session = p_session;
  if n > 0 then
    insert into public.team_tasks(kind, title, detail, dedupe)
    values ('service_order', left(p_title, 200), jsonb_build_object('ref', r, 'service', p_service, 'qty', p_qty, 'due', p_due), 'service:' || p_session)
    on conflict (dedupe) do nothing;
  end if;
  return jsonb_build_object('ref', r, 'created', n > 0);
end $$;

create or replace function public.service_order_by_session(p_session text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('ref', ref, 'service', service, 'qty', qty, 'cents', cents, 'status', status, 'details', details is not null)
    from public.service_orders where stripe_session = p_session;
$$;

create or replace function public.service_order_details(p_session text, p_details jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r text; had timestamptz;
begin
  if jsonb_typeof(p_details) <> 'object' or length(p_details::text) > 40000 then raise exception 'Bad details.'; end if;
  select ref, details_at into r, had from public.service_orders where stripe_session = p_session and status <> 'refunded' for update;
  if r is null then return null; end if;
  -- given once: a second send (a refresh, a double tap) changes nothing and says so
  if had is not null then return jsonb_build_object('ref', r, 'saved', false); end if;
  update public.service_orders set details = p_details, details_at = now(), status = case when status = 'paid' then 'preparing' else status end, updated_at = now()
    where stripe_session = p_session;
  update public.team_tasks set detail = detail || jsonb_build_object('facilities', jsonb_array_length(coalesce(p_details->'facilities', '[]'::jsonb))) where kind = 'service_order' and detail->>'ref' = r;
  return jsonb_build_object('ref', r, 'saved', true);
end $$;

create or replace function public.service_order_set(p_ref text, p_status text, p_note text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Staff only.'; end if;
  if p_status not in ('paid', 'preparing', 'submitted', 'done', 'refunded') then raise exception 'Unknown status.'; end if;
  update public.service_orders set status = p_status, note = coalesce(left(p_note, 1000), note), updated_by = auth.uid(), updated_at = now() where ref = p_ref;
  if p_status in ('done', 'refunded') then
    update public.team_tasks set done_at = now(), done_by = auth.uid() where kind = 'service_order' and detail->>'ref' = p_ref and done_at is null;
  end if;
end $$;

revoke all on function public.service_order_record(text, text, int, text, int, text, text, timestamptz, text) from public, anon, authenticated;
revoke all on function public.service_order_by_session(text) from public, anon, authenticated;
revoke all on function public.service_order_details(text, jsonb) from public, anon, authenticated;
revoke all on function public.service_order_set(text, text, text) from public, anon;
grant execute on function public.service_order_record(text, text, int, text, int, text, text, timestamptz, text) to service_role;
grant execute on function public.service_order_by_session(text) to service_role;
grant execute on function public.service_order_details(text, jsonb) to service_role;
grant execute on function public.service_order_set(text, text, text) to authenticated;
