-- =============================================================================
-- Trip by Tor — Supabase schema
--
-- Run this once in the Supabase SQL editor (Dashboard → SQL → New query).
-- It creates the tables the app writes to and locks them down with Row Level
-- Security, so a traveller can only ever see their own rows even though the
-- browser talks to PostgREST directly with the anon key.
-- =============================================================================

-- ---------------------------------------------------------------- profiles
-- One row per auth user. Supabase owns auth.users; this holds our own fields.
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text,
  full_name    text,
  phone        text,
  tier         text        not null default 'blue',
  cash_balance numeric(10,2) not null default 0,
  -- Paid membership (Tor Plus): plan key, status, and when it renews.
  -- Written by the server after a successful subscription payment.
  membership   jsonb,
  settings     jsonb       not null default '{}'::jsonb,
  created_at   timestamptz not null default now()
);

-- Create the profile automatically whenever someone signs up, including via
-- Google, so the app never has to check whether one exists.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- bookings
create table if not exists public.bookings (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete set null,
  ref         text unique not null,
  kind        text not null,                        -- stay | flight | car | transfer | activity | cruise | package
  title       text not null,
  sub         text,
  start_date  date,
  end_date    date,
  total       numeric(10,2) not null default 0,
  currency    text not null default 'USD',
  status      text not null default 'pending',      -- pending | confirmed | cancelled
  paid        boolean not null default false,
  guest       jsonb,
  extras      jsonb  not null default '[]'::jsonb,
  lines       jsonb  not null default '[]'::jsonb,
  breakdown   jsonb  not null default '[]'::jsonb,
  payment     jsonb,                                -- provider, session id, amount
  created_at  timestamptz not null default now()
);

create index if not exists bookings_user_idx    on public.bookings(user_id, created_at desc);
create index if not exists bookings_ref_idx     on public.bookings(ref);

-- --------------------------------------------------------------- favourites
create table if not exists public.favorites (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  item_id    text not null,
  kind       text not null,
  name       text,
  sub        text,
  dest_id    text,
  created_at timestamptz not null default now(),
  unique (user_id, item_id)
);

-- ------------------------------------------------------------ price alerts
create table if not exists public.price_alerts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  alert_id      text not null,
  kind          text not null,                      -- stay | flight
  title         text,
  sub           text,
  href          text,
  tracked_price numeric(10,2),
  created_at    timestamptz not null default now(),
  unique (user_id, alert_id)
);

-- =============================================================================
-- Row Level Security
-- Every table is deny-by-default; these policies are the only way in.
-- The service-role key used by the server bypasses all of this, which is why
-- it must never be sent to the browser.
-- =============================================================================
alter table public.profiles     enable row level security;
alter table public.bookings     enable row level security;
alter table public.favorites    enable row level security;
alter table public.price_alerts enable row level security;

-- profiles: you may read and edit only your own
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- bookings: read and create your own. Deliberately no update/delete policy —
-- cancelling and settling go through the server, so a client cannot mark its
-- own booking paid.
drop policy if exists "read own bookings" on public.bookings;
create policy "read own bookings" on public.bookings
  for select using (auth.uid() = user_id);

drop policy if exists "create own bookings" on public.bookings;
create policy "create own bookings" on public.bookings
  for insert with check (auth.uid() = user_id);

-- favourites and alerts: full control over your own rows
drop policy if exists "own favorites" on public.favorites;
create policy "own favorites" on public.favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own alerts" on public.price_alerts;
create policy "own alerts" on public.price_alerts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
