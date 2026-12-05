-- Business accounts through Airwallex too (supabase/functions/bank): its account ids carry - and _, its hosted flow
-- instance is kept so the owner's link can be authorized again, and the owner's agreement to its terms is timed.
alter table public.bank_applications drop constraint if exists bank_applications_provider_check;
alter table public.bank_applications add constraint bank_applications_provider_check check (provider in ('stripe', 'airwallex', 'packet'));
alter table public.bank_applications drop constraint if exists bank_applications_account_id_check;
alter table public.bank_applications add constraint bank_applications_account_id_check check (account_id is null or account_id ~ '^acct_[A-Za-z0-9_-]+$');
alter table public.bank_applications add column if not exists hosted_flow_id text check (hosted_flow_id is null or hosted_flow_id ~ '^[A-Za-z0-9_-]{4,80}$');
alter table public.bank_applications add column if not exists terms_agreed_at timestamptz;
