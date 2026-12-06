-- Banks linked through Plaid, read only (Finances; supabase/functions/integrations/plaid.ts), 2026-12-05.
-- One row per bank the owner links. Plaid's item id, the bank's name and each account as Placetta shows it: its name,
-- last four digits and balances. Never a whole account or routing number. The access token is in the vault
-- (secret_id), never in a column. Service role only: the app reads it through the integrations function, owners only.
create table if not exists public.bank_links (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  item_id text not null check (item_id ~ '^[A-Za-z0-9_-]{8,128}$'),
  institution text check (institution is null or length(institution) <= 120),
  accounts jsonb not null default '[]'::jsonb check (jsonb_typeof(accounts) = 'array'),
  status text not null default 'linked' check (status in ('linked', 'relink')),
  secret_id uuid,
  linked_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, item_id)
);
alter table public.bank_links enable row level security;
revoke all on public.bank_links from anon, authenticated;
comment on table public.bank_links is 'Banks linked through Plaid, read only (integrations function, plaid.ts). Service role only; the access token is in the vault.';
