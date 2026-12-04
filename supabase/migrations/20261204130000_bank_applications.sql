-- The company's business account, applied for through a partner (supabase/functions/bank, src/banking.ts), 2026-12-04.
-- One row per workspace. The partner's own ids, where it stands, and the account's last four digits: never an owner's
-- ID number, never a whole account or routing number. Service role writes; members read.
create table if not exists public.bank_applications (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null unique references public.workspaces(id) on delete cascade,
  provider text not null check (provider in ('stripe', 'packet')),
  account_id text check (account_id is null or account_id ~ '^acct_[A-Za-z0-9]+$'),
  financial_account_id text check (financial_account_id is null or financial_account_id ~ '^fa_[A-Za-z0-9]+$'),
  status text not null default 'draft' check (status in ('draft', 'identity', 'review', 'open', 'refused', 'packet', 'error')),
  last4 text check (last4 is null or last4 ~ '^[0-9]{4}$'),
  missing text[],
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.bank_applications enable row level security;
drop policy if exists bank_applications_read on public.bank_applications;
create policy bank_applications_read on public.bank_applications for select using (public.is_member(workspace_id));
comment on table public.bank_applications is 'Business account applications through a bank partner (bank function). Service role writes; members read.';
