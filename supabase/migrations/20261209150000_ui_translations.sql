-- Placetta's screens in 32 more languages (supabase/functions/i18n, site/locale.js): each English template of the
-- catalog (scripts/i18n-catalog.mjs), translated once per language and kept for everyone. Only the i18n function reads
-- and writes it (service role); nothing in it belongs to a customer.
create table if not exists public.ui_translations (
  lang text not null,
  key text not null,
  src text not null,
  text text not null,
  model text,
  created_at timestamptz not null default now(),
  primary key (lang, key)
);
alter table public.ui_translations enable row level security;
revoke all on public.ui_translations from anon, authenticated;
