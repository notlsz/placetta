-- Post No Fines: who got the yearly notices. Names and emergency contacts arrive already scrambled (site/lock.js), so nothing readable is kept here.
-- Only the function's own key gets in: row security is on and there is no policy.
create table if not exists public.pnf_crews (
  code text primary key check (code ~ '^[a-z2-9]{14}$'), shop text not null default '' check (length(shop) <= 80), l smallint not null default 0, city text not null default '' check (length(city) <= 40),
  a jsonb not null default '{}' check (length(a::text) <= 600), paid text check (paid ~ '^cs_(live|test)_[A-Za-z0-9]{10,200}$'), made timestamptz not null default now()
);
create index if not exists pnf_crews_free on public.pnf_crews (made) where paid is null;      -- a free list is erased after 60 days; a paid one stays
create table if not exists public.pnf_people (
  id uuid primary key default gen_random_uuid(), code text not null references public.pnf_crews(code) on delete cascade, n integer not null,
  who text not null check (length(who) <= 400), lang text, how text check (how in ('link', 'paper')), at timestamptz, what text check (length(what) <= 600), contact text check (length(contact) <= 900), gone boolean not null default false,
  made timestamptz not null default now(), unique (code, n)
);
create index if not exists pnf_people_code on public.pnf_people (code, n);
create index if not exists pnf_people_made on public.pnf_people (made);                       -- how many names came in the last hour (core.ts, swamped)
alter table public.pnf_crews enable row level security; alter table public.pnf_people enable row level security;
revoke all on public.pnf_crews, public.pnf_people from anon, authenticated;
