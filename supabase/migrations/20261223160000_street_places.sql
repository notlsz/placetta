-- The streets around stores' addresses, read once from the open map (supabase/functions/street, src/road/place.ts).
--   street_places   key: the address's fingerprint (SHA-256 of it in small letters). place: the shapes of the buildings
--                   and streets within about 400 m, as src/road/place.ts writes them; null when the map has no street
--                   there. Public map data (© OpenStreetMap contributors, OpenMapTiles) and nothing else: no address, no
--                   customer and no store is in it. Only the server reads or writes it.
-- Safe to run twice.
create table if not exists public.street_places (
  key text primary key check (key ~ '^[0-9a-f]{64}$'),
  place jsonb check (place is null or (jsonb_typeof(place) = 'object' and pg_column_size(place) < 1000000)),
  made_at timestamptz not null default now()
);
alter table public.street_places enable row level security;
revoke all on public.street_places from anon, authenticated;
grant select, insert, update, delete on public.street_places to service_role;
