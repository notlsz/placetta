-- A store's days, for its forecast (src/run/forecast.ts, the app's Run, docs/RUN.md).
--   run_days   one a store, a day and a kind. 'sales': what the till says, as how many guests, orders or how much money
--              (unit; cur is how the file writes that money), by the hour where the till says when, and how many of each thing. 'door': who walked in, from a phone
--              over the door, by the hour. source: where it came from. No guest, no card, no name and no member of a crew is
--              in any of it.
-- Whoever may see the workspace reads its own; whoever works in it writes, through run_days_keep, which checks every row.
create table if not exists public.run_days (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  store_id text not null check (length(store_id) between 1 and 80),
  day date not null,
  kind text not null check (kind in ('sales', 'door')),
  n numeric(12, 2) not null check (n >= 0),
  unit text not null check (unit in ('guests', 'orders', 'sales')),
  hours integer[] check (hours is null or (cardinality(hours) = 24 and 0 <= all (hours))),
  items jsonb not null default '{}'::jsonb check (jsonb_typeof(items) = 'object' and pg_column_size(items) < 6000),
  source text not null check (source in ('file', 'square', 'toast', 'door', 'hand')),
  cur text check (cur is null or length(cur) between 1 and 4),
  updated_at timestamptz not null default now(),
  primary key (workspace_id, store_id, day, kind)
);
alter table public.run_days enable row level security;
revoke all on public.run_days from public, anon, authenticated;
grant select on public.run_days to authenticated;
grant select, insert, update, delete on public.run_days to service_role;
drop policy if exists run_days_read on public.run_days;
create policy run_days_read on public.run_days for select to authenticated using (public.can_view(workspace_id));

-- Keeps up to 1,200 days of one store at once. A day already there is written over; a day that isn't one is left out, and
-- how many were kept is answered. Three years and a bit are all a forecast learns from, so older ones go.
create or replace function public.run_days_keep(p_ws uuid, p_store text, p_kind text, p_source text, p_rows jsonb) returns integer
language plpgsql security definer set search_path = '' as $$
declare kept integer;
begin
  if public.is_member(p_ws) is not true then raise exception 'not allowed' using errcode = '42501'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 1200 or pg_column_size(p_rows) > 4000000 then raise exception 'too many days' using errcode = '22023'; end if;
  insert into public.run_days as d (workspace_id, store_id, day, kind, n, unit, hours, items, source, cur)
  select distinct on ((r ->> 'day')::date) p_ws, p_store, (r ->> 'day')::date, p_kind, (r ->> 'n')::numeric, coalesce(r ->> 'unit', 'orders'),
         case when jsonb_typeof(r -> 'hours') = 'array' and jsonb_array_length(r -> 'hours') = 24 then (select array_agg(greatest(0, round(h::numeric))::integer order by o) from jsonb_array_elements_text(r -> 'hours') with ordinality as x (h, o)) end,
         case when jsonb_typeof(r -> 'items') = 'object' and pg_column_size(r -> 'items') < 5900 then r -> 'items' else '{}'::jsonb end, p_source, nullif(left(btrim(r ->> 'cur'), 4), '')
  from jsonb_array_elements(p_rows) as r
  where r ->> 'day' ~ '^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$' and r ->> 'n' ~ '^\d{1,9}(\.\d{1,4})?$' and (r ->> 'day')::date between current_date - 1200 and current_date + 1
  on conflict (workspace_id, store_id, day, kind) do update set n = excluded.n, unit = excluded.unit, hours = excluded.hours, items = excluded.items, source = excluded.source, cur = excluded.cur, updated_at = now();
  get diagnostics kept = row_count;
  delete from public.run_days d where d.workspace_id = p_ws and d.store_id = p_store and d.day < current_date - 1200;
  return kept;
end $$;
revoke all on function public.run_days_keep(uuid, text, text, text, jsonb) from public, anon;
grant execute on function public.run_days_keep(uuid, text, text, text, jsonb) to authenticated, service_role;

-- All of one store's days, gone.
create or replace function public.run_days_forget(p_ws uuid, p_store text) returns integer
language plpgsql security definer set search_path = '' as $$
declare gone integer;
begin
  if public.is_member(p_ws) is not true then raise exception 'not allowed' using errcode = '42501'; end if;
  delete from public.run_days d where d.workspace_id = p_ws and d.store_id = p_store; get diagnostics gone = row_count; return gone;
end $$;
revoke all on function public.run_days_forget(uuid, text) from public, anon;
grant execute on function public.run_days_forget(uuid, text) to authenticated, service_role;
