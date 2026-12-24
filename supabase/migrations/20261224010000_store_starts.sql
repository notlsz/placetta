-- The store plan, paid before there is an account (docs/PRICING.md, "Paying before an account"). Until now someone ready
-- to pay went through a sign-up, their date of birth and the setup questions first, 16 screens from the homepage. Now
-- /start opens Stripe at once, as /visas does, and the paid plan waits here until its buyer opens a workspace with it
-- (supabase/functions/buy).
--   store_start_record(...)     a paid checkout, kept once; the team gets one task, closed when the plan is opened
--   store_start_by_session(s)   what the payer's own link may show
--   store_start_claim(s, w, u)  gives the plan to a workspace its caller owns, once: the row's lock decides
--   store_start_ended(sub)      canceled before anyone opened it
-- The key is Stripe's checkout session id: Stripe makes it, only the payer's browser and email have it, and it opens one
-- workspace. An email address alone never opens a plan: an account can hold an address nobody has confirmed yet.
-- billing.stores_bought: the stores paid for on /start. The plan's count doesn't fall below it until that many stores are
-- in the workspace, so the second of three paid stores isn't billed as a change (billing function, sync_locations).
-- Service role only. Safe to run twice.

create table if not exists public.store_starts (
  id uuid primary key default gen_random_uuid(),
  stripe_session text not null unique check (char_length(stripe_session) between 8 and 220),
  subscription_id text not null unique check (char_length(subscription_id) between 4 and 120),
  customer_id text check (char_length(customer_id) <= 120),
  email text check (char_length(email) <= 254),
  stores int not null check (stores between 1 and 500),
  billing_interval text not null check (billing_interval in ('year', 'month')),
  line text not null default '' check (char_length(line) <= 160),
  lang text not null default 'en' check (lang in ('en', 'zh')),
  cents int not null check (cents >= 0),
  paid_at timestamptz not null default now(),
  workspace_id uuid references public.workspaces(id) on delete set null,
  claimed_by uuid references auth.users(id) on delete set null,
  claimed_at timestamptz,
  ended_at timestamptz
);
create index if not exists store_starts_waiting on public.store_starts (paid_at) where claimed_at is null and ended_at is null;
create index if not exists store_starts_workspace on public.store_starts (workspace_id);
create index if not exists store_starts_claimed_by on public.store_starts (claimed_by);
alter table public.store_starts enable row level security;
revoke all on public.store_starts from public, anon, authenticated;

alter table public.billing add column if not exists stores_bought int check (stores_bought is null or stores_bought between 1 and 500);

create or replace function public.store_start_record(p_session text, p_sub text, p_customer text, p_email text, p_stores int, p_interval text,
  p_line text, p_lang text, p_cents int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  insert into public.store_starts(stripe_session, subscription_id, customer_id, email, stores, billing_interval, line, lang, cents)
  values (p_session, p_sub, nullif(p_customer, ''), nullif(lower(left(p_email, 254)), ''), p_stores, p_interval, left(coalesce(p_line, ''), 160),
          case when p_lang = 'zh' then 'zh' else 'en' end, p_cents)
  on conflict do nothing;
  get diagnostics n = row_count;
  if n > 0 then
    insert into public.team_tasks(kind, title, detail, dedupe)
    values ('billing', left(format('Paid on the website: the store plan for %s store%s. Make sure they open it', p_stores, case when p_stores = 1 then '' else 's' end), 200),
            jsonb_build_object('session', p_session, 'email', p_email, 'stores', p_stores, 'interval', p_interval, 'line', p_line, 'cents', p_cents), 'start:' || p_session)
    on conflict (dedupe) do nothing;
  end if;
  return jsonb_build_object('created', n > 0);
end $$;

create or replace function public.store_start_by_session(p_session text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('session', s.stripe_session, 'subscription', s.subscription_id, 'email', s.email, 'stores', s.stores, 'interval', s.billing_interval,
    'line', s.line, 'lang', s.lang, 'cents', s.cents, 'workspace', s.workspace_id,
    'state', case when s.ended_at is not null then 'ended' when s.claimed_at is not null then 'opened' else 'paid' end)
  from public.store_starts s where s.stripe_session = p_session;
$$;

create or replace function public.store_start_claim(p_session text, p_ws uuid, p_user uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.store_starts; b public.billing;
begin
  select * into r from public.store_starts where stripe_session = p_session for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'unknown'); end if;
  if r.ended_at is not null then return jsonb_build_object('ok', false, 'code', 'ended'); end if;
  -- opened already: only the same workspace may ask again (a second try after a slow answer)
  if r.claimed_at is not null and r.workspace_id is distinct from p_ws then return jsonb_build_object('ok', false, 'code', 'opened'); end if;
  -- the function that calls this checked it too; said here so it holds whoever calls
  if not exists (select 1 from public.workspace_members m where m.workspace_id = p_ws and m.user_id = p_user and m.role = 'owner') then
    return jsonb_build_object('ok', false, 'code', 'not_owner');
  end if;
  select * into b from public.billing where workspace_id = p_ws for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'not_owner'); end if;
  -- one store plan a workspace: a second one would bill every store twice
  if b.comped or (b.subscription_id is distinct from r.subscription_id and b.subscription_status in ('active', 'trialing', 'past_due', 'unpaid', 'incomplete')) then
    return jsonb_build_object('ok', false, 'code', 'already_subscribed');
  end if;
  if r.claimed_at is null then
    update public.store_starts set workspace_id = p_ws, claimed_by = p_user, claimed_at = now() where id = r.id;
    update public.billing set stores_bought = r.stores where workspace_id = p_ws;
    update public.team_tasks set done_at = now(), done_by = p_user where dedupe = 'start:' || p_session and done_at is null;
  end if;
  return jsonb_build_object('ok', true, 'subscription', r.subscription_id, 'customer', r.customer_id, 'interval', r.billing_interval, 'stores', r.stores);
end $$;

create or replace function public.store_start_ended(p_sub text) returns void
language sql security definer set search_path = '' as $$
  update public.store_starts set ended_at = now() where subscription_id = p_sub and claimed_at is null and ended_at is null;
$$;

revoke all on function public.store_start_record(text, text, text, text, int, text, text, text, int), public.store_start_by_session(text),
  public.store_start_claim(text, uuid, uuid), public.store_start_ended(text) from public, anon, authenticated;
grant execute on function public.store_start_record(text, text, text, text, int, text, text, text, int), public.store_start_by_session(text),
  public.store_start_claim(text, uuid, uuid), public.store_start_ended(text) to service_role;
