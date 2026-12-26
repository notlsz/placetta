-- Gift cards and friend referrals (src/rewards.ts holds every term; docs/REWARDS.md says how it runs).
--
--   gift_cards           one row per card Placetta sold. Issued by the Stripe webhook when the payment clears
--                        (gift_card_issue, once per Checkout session), shown to the buyer on the thank-you page
--                        (gift_card_by_session), redeemed by a workspace's owner as Stripe credit (gift_card_claim, and
--                        gift_card_unclaim if Stripe refuses the credit). Service role only: no person reads the table.
--   friend_codes         a workspace's own referral code, made the first time its owner asks (friend_code).
--   friend_referrals     the friend's workspace, the workspace whose code it came through, and when. Claimed at sign-up
--                        (friend_claim), first touch within 90 days, never one's own, never over a partner's claim.
--   friend_rewards_due() staff's list: each referred workspace past its first payment and the hold, with its plan and
--                        stores, for the billing function to price with src/rewards.ts and the team to pay by hand.
--   reward_ledger        what was paid or credited, once per referred workspace and kind.
-- Nothing here moves money. Safe to run twice.

create table if not exists public.gift_cards (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^PLCT-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$'),
  cents int not null check (cents between 2500 and 500000),
  currency text not null default 'usd' check (currency = 'usd'),
  design text not null check (design in ('open', 'travel', 'thanks', 'party')),
  to_name text check (to_name is null or length(to_name) <= 60),
  from_name text check (from_name is null or length(from_name) <= 60),
  message text check (message is null or length(message) <= 240),
  buyer_email text check (buyer_email is null or length(buyer_email) <= 200),
  stripe_session text not null unique,
  status text not null default 'issued' check (status in ('issued', 'redeemed', 'void')),
  redeemed_ws uuid references public.workspaces(id) on delete set null,
  redeemed_by uuid references auth.users(id) on delete set null,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);
comment on table public.gift_cards is 'Placetta gift cards: never expire, no fees (src/rewards.ts GIFT_TERMS). Service role only.';
alter table public.gift_cards enable row level security;
revoke all on public.gift_cards from public, anon, authenticated;

create or replace function public.gift_card_issue(p_session text, p_code text, p_cents int, p_design text, p_to text, p_from text, p_message text, p_email text)
returns text language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  select code into c from public.gift_cards where stripe_session = p_session;
  if c is not null then return c; end if;
  insert into public.gift_cards(code, cents, design, to_name, from_name, message, buyer_email, stripe_session)
  values (p_code, p_cents, p_design, nullif(p_to, ''), nullif(p_from, ''), nullif(p_message, ''), nullif(p_email, ''), p_session)
  on conflict (stripe_session) do nothing;
  select code into c from public.gift_cards where stripe_session = p_session;
  return c;
end $$;

create or replace function public.gift_card_by_session(p_session text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('code', code, 'cents', cents, 'design', design, 'to', to_name, 'from', from_name, 'message', message, 'status', status)
    from public.gift_cards where stripe_session = p_session;
$$;

create or replace function public.gift_card_claim(p_code text, p_ws uuid, p_user uuid) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  update public.gift_cards set status = 'redeemed', redeemed_ws = p_ws, redeemed_by = p_user, redeemed_at = now()
   where code = p_code and status = 'issued' returning cents into n;
  return n;   -- null: no such card, or already used
end $$;

create or replace function public.gift_card_unclaim(p_code text, p_ws uuid) returns void
language sql security definer set search_path = '' as $$
  update public.gift_cards set status = 'issued', redeemed_ws = null, redeemed_by = null, redeemed_at = null
   where code = p_code and redeemed_ws = p_ws and status = 'redeemed';
$$;

revoke all on function public.gift_card_issue(text, text, int, text, text, text, text, text), public.gift_card_by_session(text),
  public.gift_card_claim(text, uuid, uuid), public.gift_card_unclaim(text, uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------- friend referrals
create table if not exists public.friend_codes (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  code text not null unique check (code ~ '^[A-Z2-9]{8}$'),
  created_at timestamptz not null default now()
);
alter table public.friend_codes enable row level security;
revoke all on public.friend_codes from public, anon, authenticated;

create table if not exists public.friend_referrals (
  referred_ws uuid primary key references public.workspaces(id) on delete cascade,
  referrer_ws uuid not null references public.workspaces(id) on delete cascade,
  code text not null,
  touched_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (referred_ws <> referrer_ws)
);
create index if not exists friend_referrals_referrer on public.friend_referrals(referrer_ws);
alter table public.friend_referrals enable row level security;
revoke all on public.friend_referrals from public, anon, authenticated;

create table if not exists public.reward_ledger (
  id uuid primary key default gen_random_uuid(),
  referrer_ws uuid references public.workspaces(id) on delete set null,
  referred_ws uuid not null references public.workspaces(id) on delete cascade,
  kind text not null check (kind in ('referrer_cash', 'referrer_month', 'friend_credit')),
  cents int not null check (cents >= 0),
  status text not null default 'paid' check (status in ('paid', 'void')),
  note text check (note is null or length(note) <= 300),
  by_staff uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (referred_ws, kind)
);
alter table public.reward_ledger enable row level security;
revoke all on public.reward_ledger from public, anon, authenticated;

-- The owner's own code, made on first ask: 8 characters from the partners' alphabet, never one a partner holds.
create or replace function public.friend_code(ws uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare c text; tries int := 0;
begin
  if not public.is_owner(ws) then raise exception 'Only an owner can do this.'; end if;
  select code into c from public.friend_codes where workspace_id = ws;
  if c is not null then return c; end if;
  loop
    c := (select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1), '') from generate_series(1, 8));
    exit when not exists (select 1 from public.partners where code = c) and not exists (select 1 from public.friend_codes where code = c);
    tries := tries + 1; if tries > 20 then raise exception 'Try again.'; end if;
  end loop;
  insert into public.friend_codes(workspace_id, code) values (ws, c) on conflict (workspace_id) do nothing;
  return (select code from public.friend_codes where workspace_id = ws);
end $$;

-- At sign-up, after no partner claimed the code: the friend whose code it is, if it's a friend's.
create or replace function public.friend_claim(ws uuid, p_code text, p_touched_at timestamptz) returns boolean
language plpgsql security definer set search_path = '' as $$
declare r uuid; w record; n int;
begin
  if not public.is_owner(ws) then raise exception 'Only an owner can do this.'; end if;
  select id, created_at into w from public.workspaces where id = ws;
  if w.created_at < now() - interval '1 day' then return false; end if;
  if p_touched_at is null or p_touched_at < now() - interval '90 days' or p_touched_at > now() + interval '5 minutes' then return false; end if;
  if exists (select 1 from public.workspace_referrals where workspace_id = ws) then return false; end if;
  select workspace_id into r from public.friend_codes where code = upper(trim(coalesce(p_code, '')));
  if r is null or r = ws then return false; end if;
  -- never one's own: the friend's owner may not be a member of the referring workspace
  if exists (select 1 from public.workspace_members m where m.workspace_id = r and m.user_id = auth.uid()) then return false; end if;
  insert into public.friend_referrals(referred_ws, referrer_ws, code, touched_at) values (ws, r, upper(trim(p_code)), p_touched_at) on conflict do nothing;
  get diagnostics n = row_count;
  return n > 0;
end $$;

-- When a workspace first paid: the start of a referral's hold. Set once, the first time a payment succeeds or a plan
-- turns active, and never moved after.
alter table public.billing add column if not exists first_paid_at timestamptz;
create or replace function public.billing_first_paid() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.first_paid_at is null and (new.payment_ok_at is not null or new.subscription_status = 'active') then
    new.first_paid_at := coalesce(new.payment_ok_at, now());
  end if;
  return new;
end $$;
drop trigger if exists billing_first_paid on public.billing;
create trigger billing_first_paid before insert or update on public.billing for each row execute function public.billing_first_paid();
revoke all on function public.billing_first_paid() from public, anon, authenticated;

-- Staff: every referred workspace that has paid and is past the hold, with what it pays for, and what was already done.
create or replace function public.friend_rewards_due(p_hold_days int default 60) returns table (
  referred_ws uuid, referrer_ws uuid, plan text, stores int, first_paid_at timestamptz, paid_kinds text[])
language sql stable security definer set search_path = '' as $$
  select f.referred_ws, f.referrer_ws, b.subscription_plan, coalesce(b.paid_locations, 0),
         b.first_paid_at, array(select l.kind from public.reward_ledger l where l.referred_ws = f.referred_ws and l.status = 'paid')
    from public.friend_referrals f join public.billing b on b.workspace_id = f.referred_ws
   where public.is_staff() and b.first_paid_at is not null and b.first_paid_at < now() - make_interval(days => p_hold_days)
     and b.subscription_status in ('active', 'trialing')
   order by b.first_paid_at;
$$;

revoke all on function public.friend_code(uuid), public.friend_claim(uuid, text, timestamptz), public.friend_rewards_due(int) from public, anon;
grant execute on function public.friend_code(uuid), public.friend_claim(uuid, text, timestamptz), public.friend_rewards_due(int) to authenticated;
