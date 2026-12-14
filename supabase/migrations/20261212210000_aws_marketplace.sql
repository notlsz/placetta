-- AWS Marketplace: a business buys Placetta's store plan through AWS and AWS bills it (docs/AWS-MARKETPLACE.md).
-- The aws-marketplace function resolves the buyer AWS sends to the fulfillment URL, a workspace owner links that AWS
-- license to their workspace with a one-time code, and the stores AWS says the license pays for become the workspace's
-- paid stores. A new license, a complex license or a $99 renewal on such a workspace is billed by AWS as usage
-- (BatchMeterUsage) instead of a card: authorized when the owner approves it, metered when the agency decides, as the
-- card path is charged (outcome pricing, 20261105091200). The card path's sweep never touches these charges.

/* ------------------------------ licenses AWS sold, and the workspaces they pay for ------------------------------ */

create table if not exists public.aws_mp_licenses (
  license_arn text primary key check (length(license_arn) between 20 and 400),
  account_id text not null check (account_id ~ '^\d{12}$'),
  product_code text not null check (product_code ~ '^[A-Za-z0-9]{8,64}$'),
  workspace_id uuid references public.workspaces(id) on delete set null,
  -- stores the store_plan entitlement pays for now; 0 once it ends or expires
  stores int not null default 0 check (stores between 0 and 10000),
  expires_at timestamptz,
  linked_by uuid references auth.users(id) on delete set null,
  linked_at timestamptz,
  synced_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists aws_mp_licenses_ws on public.aws_mp_licenses(workspace_id) where workspace_id is not null;
create index if not exists aws_mp_licenses_account on public.aws_mp_licenses(account_id);
comment on table public.aws_mp_licenses is 'AWS Marketplace licenses (Concurrent Agreements: one per agreement), from ResolveCustomer and GetEntitlements only. Written by the aws-marketplace function through the aws_mp_* functions.';

-- One-time codes from the fulfillment URL to the app: only their SHA-256 is kept, good for an hour, used once.
create table if not exists public.aws_mp_link_codes (
  code_hash text primary key check (code_hash ~ '^[0-9a-f]{64}$'),
  license_arn text not null references public.aws_mp_licenses(license_arn) on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

-- Usage AWS bills: one row per charge. AWS keeps one record per license, dimension and hour, so the sweep sends the
-- rows due on one license and dimension as one record (quantity = rows), at most once an hour, and a retry resends the
-- same record (same timestamp), which AWS answers DuplicateRecord when the first one went through.
create table if not exists public.aws_meter_records (
  id uuid primary key default gen_random_uuid(),
  charge_id uuid unique references public.license_charges(id) on delete set null,
  license_arn text not null references public.aws_mp_licenses(license_arn),
  account_id text not null check (account_id ~ '^\d{12}$'),
  dimension text not null check (dimension in ('license_approved', 'license_complex', 'renewal_assisted')),
  -- queued: waiting; sending: in a record AWS hasn't answered yet; sent; cancelled: undone before it was sent;
  -- failed: AWS refused it (the team decides)
  status text not null default 'queued' check (status in ('queued', 'sending', 'sent', 'cancelled', 'failed')),
  group_id uuid,
  usage_at timestamptz,
  quantity int,
  record_id text check (record_id is null or length(record_id) <= 200),
  attempts int not null default 0 check (attempts between 0 and 1000),
  last_error text check (last_error is null or length(last_error) <= 300),
  claimed_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists aws_meter_records_open on public.aws_meter_records(status, license_arn, dimension) where status in ('queued', 'sending');

alter table public.aws_mp_licenses enable row level security;
alter table public.aws_mp_link_codes enable row level security;
alter table public.aws_meter_records enable row level security;
revoke all on public.aws_mp_licenses, public.aws_mp_link_codes, public.aws_meter_records from public, anon, authenticated;

alter table public.billing add column if not exists billing_source text;
alter table public.billing drop constraint if exists billing_billing_source_check;
alter table public.billing add constraint billing_billing_source_check check (billing_source is null or billing_source in ('stripe', 'aws'));
comment on column public.billing.billing_source is 'aws: the store plan is bought through AWS Marketplace (aws_mp_licenses); null or stripe: through Stripe.';

alter table public.license_charges add column if not exists pay_via text;
alter table public.license_charges drop constraint if exists license_charges_pay_via_check;
alter table public.license_charges add constraint license_charges_pay_via_check check (pay_via is null or pay_via = 'aws');
alter table public.license_charges add column if not exists aws_license_arn text references public.aws_mp_licenses(license_arn);
alter table public.license_charges add column if not exists aws_refund_asked_at timestamptz;

/* ------------------------------ the card sweep leaves AWS charges alone ------------------------------ */

create or replace function public.license_outcome_claim(p_limit int default 20) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare out jsonb := '[]'::jsonb; r record;
begin
  for r in
    select c.* from public.license_charges c
     where (c.status in ('due', 'refund_due') or (c.status in ('charging', 'refunding') and c.claimed_at < now() - interval '10 minutes')) and c.attempts < 8
       and c.pay_via is null
     order by coalesce(c.due_at, c.created_at) limit greatest(1, least(coalesce(p_limit, 20), 100))
     for update skip locked
  loop
    update public.license_charges set status = case when r.status in ('due', 'charging') then 'charging' else 'refunding' end,
        claimed_at = now(), attempts = attempts + 1 where id = r.id;
    out := out || jsonb_build_object('id', r.id, 'workspace_id', r.workspace_id, 'ref', r.ref, 'tier', r.tier, 'cents', r.cents,
      'job', case when r.status in ('due', 'charging') then 'charge' else 'undo' end, 'collect', r.collect, 'stripe_ref', r.stripe_ref,
      'payment_method', r.payment_method, 'fault', r.fault, 'outcome', r.outcome, 'attempts', r.attempts + 1, 'filing_id', r.filing_id,
      'customer', coalesce(r.stripe_customer, (select b.stripe_customer_id from public.billing b where b.workspace_id = r.workspace_id)),
      'title', (select f.title from public.filings f where f.id = r.filing_id));
  end loop;
  return out;
end $$;

/* ------------------------------ rejected, not Placetta's fault: an AWS charge is due too, though it has no card ------------------------------ */

create or replace function public.license_outcome_filing() returns trigger
language plpgsql security definer set search_path = '' as $$
declare proof boolean := coalesce(new.confirmation_number, new.license_number, new.license_path, new.receipt_path) is not null;
begin
  if new.status = 'accepted' then
    if proof then
      -- approved, with the agency's confirmation or the license itself: due, charged by the sweep
      update public.license_charges set status = 'due', due_at = now(), outcome = 'approved'
        where filing_id = new.id and collect = 'on_approval' and status = 'authorized';
    elsif old.status is distinct from 'accepted' and exists (select 1 from public.license_charges c where c.filing_id = new.id and c.collect = 'on_approval' and c.status = 'authorized') then
      insert into public.team_tasks (kind, filing_id, workspace_id, title, detail, dedupe)
        values ('billing', new.id, new.workspace_id, format('Approved: add the agency''s confirmation or the license for %s so its charge can run', coalesce(new.title->>'en', 'a filing')),
          jsonb_build_object('why', 'outcome_proof'), format('outcome_proof:%s', new.id))
        on conflict (dedupe) do nothing;
    end if;
  elsif new.status = 'rejected' and (old.status is distinct from 'rejected' or new.rejection_reason is distinct from old.rejection_reason) then
    if new.rejection_reason is null then
      -- nothing moves until the team marks why
      if exists (select 1 from public.license_charges c where c.filing_id = new.id and c.cents > 0 and c.status not in ('void', 'refunded', 'waived')) then
        insert into public.team_tasks (kind, filing_id, workspace_id, title, detail, dedupe)
          values ('review', new.id, new.workspace_id, format('Rejected: mark why %s was rejected, Placetta''s fault or not', coalesce(new.title->>'en', 'a filing')),
            jsonb_build_object('why', 'rejection_reason'), format('rejection_reason:%s', new.id))
          on conflict (dedupe) do nothing;
      end if;
    elsif new.rejection_fault = 'placetta' then
      -- our fault: nothing charged, anything paid for it refunded, an invoice not yet paid voided
      update public.license_charges set status = 'waived', fault = 'placetta', closed_reason = 'rejected', closed_at = now()
        where filing_id = new.id and collect = 'on_approval' and status in ('authorized', 'due');
      update public.license_charges set status = 'refund_due', fault = 'placetta', closed_reason = 'rejected'
        where filing_id = new.id and (status in ('action', 'failed') or (status = 'used' and cents > 0 and paid_at is not null));
    else
      -- not our fault: the license price is charged now, by the same sweep and the same charge id as an approval
      update public.license_charges set status = 'due', due_at = now(), outcome = 'rejected', fault = 'not_placetta', closed_reason = null, closed_at = null
        where filing_id = new.id and collect = 'on_approval' and (payment_method is not null or pay_via = 'aws')
          and (status = 'authorized' or (status = 'waived' and closed_reason = 'rejected' and paid_at is null));
      update public.license_charges set fault = 'not_placetta'
        where filing_id = new.id and status in ('used', 'action', 'failed', 'charging', 'due');
    end if;
  end if;
  return new;
end $$;

/* ------------------------------ stores and the workspace's plan ------------------------------ */

-- The workspace's paid stores from its linked AWS licenses. A workspace that pays Stripe for a live plan keeps it:
-- the team gets a task instead, so nobody is billed twice or cut off.
create or replace function public.aws_mp_apply(p_ws uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare total int; ends timestamptz; b public.billing;
begin
  if p_ws is null then return 'none'; end if;
  select coalesce(sum(l.stores), 0), min(l.expires_at) into total, ends from public.aws_mp_licenses l
   where l.workspace_id = p_ws and l.stores > 0 and (l.expires_at is null or l.expires_at > now());
  insert into public.billing (workspace_id) values (p_ws) on conflict (workspace_id) do nothing;
  select * into b from public.billing where workspace_id = p_ws for update;
  if coalesce(b.billing_source, 'stripe') <> 'aws' and b.subscription_id is not null and b.subscription_status in ('active', 'trialing', 'past_due') then
    insert into public.team_tasks (kind, workspace_id, title, detail, dedupe)
      values ('billing', p_ws, 'AWS Marketplace license linked to a workspace that also pays by card: cancel one of the two',
              jsonb_build_object('aws_stores', total), 'aws_and_stripe:' || p_ws)
      on conflict (dedupe) do nothing;
    return 'stripe_kept';
  end if;
  if b.billing_source is distinct from 'aws' and total = 0 then return 'none'; end if;
  update public.billing set billing_source = 'aws', price_model = 'simple', subscription_plan = 'aws_marketplace',
      subscription_status = case when total > 0 then 'active' else 'canceled' end,
      paid_locations = total, current_period_end = ends, updated_at = now()
    where workspace_id = p_ws;
  return case when total > 0 then 'active' else 'ended' end;
end $$;

-- What GetEntitlements says a license pays for now. Creates the license the first time (from ResolveCustomer).
create or replace function public.aws_mp_upsert(p_arn text, p_account text, p_product text, p_stores int, p_expires timestamptz) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare l public.aws_mp_licenses;
begin
  if p_account !~ '^\d{12}$' or p_product !~ '^[A-Za-z0-9]{8,64}$' then raise exception 'bad license'; end if;
  insert into public.aws_mp_licenses (license_arn, account_id, product_code, stores, expires_at, synced_at)
    values (p_arn, p_account, p_product, greatest(0, least(coalesce(p_stores, 0), 10000)), p_expires, now())
    on conflict (license_arn) do update set stores = excluded.stores, expires_at = excluded.expires_at, synced_at = now()
    where public.aws_mp_licenses.account_id = excluded.account_id and public.aws_mp_licenses.product_code = excluded.product_code
    returning * into l;
  if l.license_arn is null then raise exception 'license belongs to another account'; end if;
  return jsonb_build_object('workspace_id', l.workspace_id, 'applied', public.aws_mp_apply(l.workspace_id));
end $$;

-- A one-time code for the buyer to bring to the app. Only its hash is stored.
create or replace function public.aws_mp_code(p_arn text, p_hash text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if p_hash !~ '^[0-9a-f]{64}$' then raise exception 'bad code'; end if;
  delete from public.aws_mp_link_codes where expires_at < now() - interval '1 day';
  insert into public.aws_mp_link_codes (code_hash, license_arn, expires_at) values (p_hash, p_arn, now() + interval '1 hour');
  return true;
end $$;

-- A workspace owner links the license behind a code to their workspace. A license links to one workspace only.
create or replace function public.aws_mp_link(p_hash text, p_user uuid, p_ws uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.aws_mp_link_codes; l public.aws_mp_licenses;
begin
  if not exists (select 1 from public.workspace_members m where m.workspace_id = p_ws and m.user_id = p_user and m.role = 'owner') then
    return jsonb_build_object('ok', false, 'code', 'not_owner');
  end if;
  select * into c from public.aws_mp_link_codes where code_hash = p_hash for update;
  if c.code_hash is null or c.used_at is not null or c.expires_at < now() then return jsonb_build_object('ok', false, 'code', 'expired'); end if;
  select * into l from public.aws_mp_licenses where license_arn = c.license_arn for update;
  if l.workspace_id is not null and l.workspace_id <> p_ws then return jsonb_build_object('ok', false, 'code', 'linked_elsewhere'); end if;
  update public.aws_mp_link_codes set used_at = now() where code_hash = p_hash;
  update public.aws_mp_licenses set workspace_id = p_ws, linked_by = coalesce(linked_by, p_user), linked_at = coalesce(linked_at, now())
    where license_arn = l.license_arn;
  return jsonb_build_object('ok', true, 'stores', l.stores, 'applied', public.aws_mp_apply(p_ws));
end $$;

-- The license an AWS-billed workspace's charges go to, or null when the workspace isn't billed by AWS.
create or replace function public.aws_mp_license_of(p_ws uuid) returns text
language sql stable security definer set search_path = '' as $$
  select l.license_arn from public.aws_mp_licenses l join public.billing b on b.workspace_id = l.workspace_id
   where l.workspace_id = p_ws and b.billing_source = 'aws' and l.stores > 0 and (l.expires_at is null or l.expires_at > now())
   order by l.linked_at desc nulls last limit 1;
$$;

-- An on-approval charge (outcome pricing) on an AWS-billed workspace: authorized with no card, billed by AWS later.
create or replace function public.aws_mp_authorize(p_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare c public.license_charges; arn text; n int;
begin
  select * into c from public.license_charges where id = p_id for update;
  if c.id is null then return false; end if;
  if c.status = 'authorized' and c.pay_via = 'aws' then return true; end if;
  arn := public.aws_mp_license_of(c.workspace_id);
  if arn is null then return false; end if;
  update public.license_charges set status = 'authorized', pay_via = 'aws', aws_license_arn = arn
    where id = p_id and collect = 'on_approval' and status = 'pending';
  get diagnostics n = row_count;
  return n > 0;
end $$;

-- A charge paid up front (a $99 renewal) on an AWS-billed workspace: paid now, billed by AWS as usage.
create or replace function public.aws_mp_upfront(p_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare c public.license_charges; arn text;
begin
  select * into c from public.license_charges where id = p_id for update;
  if c.id is null or c.tier <> 'renewal' then return false; end if;
  if c.status = 'paid' and c.pay_via = 'aws' then return true; end if;
  if c.status <> 'pending' then return false; end if;
  arn := public.aws_mp_license_of(c.workspace_id);
  if arn is null then return false; end if;
  update public.license_charges set status = 'paid', paid_at = now(), pay_via = 'aws', aws_license_arn = arn where id = p_id;
  insert into public.aws_meter_records (charge_id, license_arn, account_id, dimension)
    select p_id, l.license_arn, l.account_id, 'renewal_assisted' from public.aws_mp_licenses l where l.license_arn = arn
    on conflict (charge_id) do nothing;
  return true;
end $$;

/* ------------------------------ the AWS sweep ------------------------------ */

-- Turns AWS charges the agency decided on into usage, undoes what wasn't sent yet, and hands the sweep up to 25 usage
-- records to send: each the rows due on one license and dimension, no more than one a license, dimension and hour.
create or replace function public.aws_mp_meter_claim(p_limit int default 25) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r record; out jsonb := '[]'::jsonb; g uuid; ts timestamptz; n int; lim int := greatest(1, least(coalesce(p_limit, 25), 25));
begin
  -- decided: billed as usage
  for r in select c.*, l.account_id from public.license_charges c join public.aws_mp_licenses l on l.license_arn = c.aws_license_arn
            where c.pay_via = 'aws' and c.status = 'due' for update of c skip locked loop
    insert into public.aws_meter_records (charge_id, license_arn, account_id, dimension)
      values (r.id, r.aws_license_arn, r.account_id, case r.tier when 'complex' then 'license_complex' when 'renewal' then 'renewal_assisted' else 'license_approved' end)
      on conflict (charge_id) do nothing;
    perform public.license_outcome_result(r.id, 'paid');
  end loop;
  -- to undo: cancelled while unsent; once sent, AWS refunds it, and only the team can ask (Partner Central)
  for r in select c.* from public.license_charges c where c.pay_via = 'aws' and c.status = 'refund_due' and c.aws_refund_asked_at is null
            for update of c skip locked loop
    if exists (select 1 from public.aws_meter_records m where m.charge_id = r.id and m.status in ('sent', 'sending', 'failed')) then
      if exists (select 1 from public.aws_meter_records m where m.charge_id = r.id and m.status = 'sending') then continue; end if;
      insert into public.team_tasks (kind, workspace_id, filing_id, title, detail, dedupe)
        values ('billing', r.workspace_id, r.filing_id, 'Refund through AWS Marketplace: a license charge AWS already billed (Partner Central refund request)',
                jsonb_build_object('charge', r.id, 'tier', r.tier, 'cents', r.cents, 'license_arn', r.aws_license_arn), 'aws_refund:' || r.id)
        on conflict (dedupe) do nothing;
      update public.license_charges set aws_refund_asked_at = now(), last_error = 'refund through AWS Partner Central' where id = r.id;
    else
      update public.aws_meter_records set status = 'cancelled' where charge_id = r.id and status = 'queued';
      update public.license_charges set status = 'refunding', claimed_at = now() where id = r.id;
      perform public.license_outcome_result(r.id, 'undone');
    end if;
  end loop;
  -- a record sent but not answered: the same record again, while AWS still takes its timestamp
  for r in select m.group_id, min(m.license_arn) arn, min(m.account_id) acct, min(m.dimension) dim, min(m.usage_at) at, min(m.quantity) qty
             from public.aws_meter_records m where m.status = 'sending' and m.claimed_at < now() - interval '10 minutes' group by m.group_id limit lim loop
    if r.at < now() - interval '20 hours' or exists (select 1 from public.aws_meter_records x where x.group_id = r.group_id and x.attempts >= 12) then
      update public.aws_meter_records set status = 'failed', last_error = 'unanswered; check the usage in AWS' where group_id = r.group_id;
      insert into public.team_tasks (kind, title, detail, dedupe)
        values ('billing', 'AWS usage record never answered: check AWS Marketplace reports before billing it again', jsonb_build_object('group', r.group_id), 'aws_meter_lost:' || r.group_id)
        on conflict (dedupe) do nothing;
      continue;
    end if;
    update public.aws_meter_records set claimed_at = now(), attempts = attempts + 1 where group_id = r.group_id;
    out := out || jsonb_build_object('group', r.group_id, 'license_arn', r.arn, 'account_id', r.acct, 'dimension', r.dim, 'quantity', r.qty, 'at', r.at);
    lim := lim - 1;
  end loop;
  -- new records: one per license and dimension, none in an hour that already has one
  for r in select m.license_arn, m.dimension, min(m.account_id) acct from public.aws_meter_records m
            where m.status = 'queued' and not exists (select 1 from public.aws_meter_records s where s.license_arn = m.license_arn and s.dimension = m.dimension
                    and s.status in ('sending', 'sent') and s.usage_at >= date_trunc('hour', now()))
            group by m.license_arn, m.dimension limit lim loop
    g := gen_random_uuid(); ts := date_trunc('second', now());
    update public.aws_meter_records set status = 'sending', group_id = g, usage_at = ts, claimed_at = now(), attempts = attempts + 1
      where status = 'queued' and license_arn = r.license_arn and dimension = r.dimension;
    get diagnostics n = row_count;
    update public.aws_meter_records set quantity = n where group_id = g;
    out := out || jsonb_build_object('group', g, 'license_arn', r.license_arn, 'account_id', r.acct, 'dimension', r.dimension, 'quantity', n, 'at', ts);
  end loop;
  return out;
end $$;

-- What AWS answered for one record. Success or DuplicateRecord (a resend of one that went through): sent.
-- retry: back in the queue (unprocessed, or a call that failed). Anything else: failed, and the team looks.
create or replace function public.aws_mp_meter_result(p_group uuid, p_status text, p_record text default null) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if p_status in ('Success', 'DuplicateRecord') then
    update public.aws_meter_records set status = 'sent', sent_at = now(), record_id = coalesce(left(p_record, 200), record_id), last_error = null
      where group_id = p_group and status = 'sending';
    return 'sent';
  elsif p_status = 'retry' then
    -- the same record goes again (same timestamp) ten minutes on; after 12 tries the team looks
    update public.aws_meter_records set last_error = 'retry' where group_id = p_group and status = 'sending';
    return 'retry';
  else
    update public.aws_meter_records set status = 'failed', last_error = left(p_status, 300) where group_id = p_group and status = 'sending';
    insert into public.team_tasks (kind, title, detail, dedupe)
      values ('billing', 'AWS refused a usage record (' || left(p_status, 60) || '): bill it another way or waive it', jsonb_build_object('group', p_group), 'aws_meter_refused:' || p_group)
      on conflict (dedupe) do nothing;
    return 'failed';
  end if;
end $$;

-- Licenses to check with AWS again (any not checked in six hours), for the sweep. Each is marked as checked an hour
-- from now's point of view, so one AWS can't answer for is tried again in an hour, not every minute.
create or replace function public.aws_mp_stale(p_limit int default 20) returns setof public.aws_mp_licenses
language plpgsql security definer set search_path = '' as $$
begin
  return query update public.aws_mp_licenses set synced_at = now() - interval '5 hours'
    where license_arn in (select l.license_arn from public.aws_mp_licenses l where l.synced_at is null or l.synced_at < now() - interval '6 hours'
                           order by l.synced_at nulls first limit greatest(1, least(coalesce(p_limit, 20), 100)) for update skip locked)
    returning *;
end $$;

/* ------------------------------ the sweeps: the card sweep and the AWS sweep, each woken only for its own ------------------------------ */

create or replace function public.license_outcome_due() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.license_charges c
    where c.pay_via is null and ((c.status in ('due', 'refund_due') and c.attempts < 8)
       or (c.status in ('charging', 'refunding') and c.claimed_at < now() - interval '10 minutes' and c.attempts < 8)));
$$;

create or replace function public.aws_mp_due() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.license_charges c where c.pay_via = 'aws' and (c.status = 'due' or (c.status = 'refund_due' and c.aws_refund_asked_at is null)))
      or exists (select 1 from public.aws_meter_records m where m.status = 'queued'
                   or (m.status = 'sending' and m.claimed_at < now() - interval '10 minutes'))
      or exists (select 1 from public.aws_mp_licenses l where l.synced_at is null or l.synced_at < now() - interval '6 hours');
$$;

-- the per-minute job (20261108090000_one_minute_sweep), with the AWS sweep added
create or replace function public.minute_sweep()
returns void
language plpgsql security definer set search_path = '' as $$
declare
  key text := (select decrypted_secret from vault.decrypted_secrets where name = 'monitor_key' limit 1);
  base text := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/';
  h jsonb := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', key);
begin
  -- the file function: a held send whose time has come, a filing to reroute, or a portal worker to wake
  if exists (select 1 from public.filings where agent_state = 'held' and send_after <= now())
     or public.filing_reroute_due() or public.filer_wake_due() then
    perform net.http_post(url := base || 'file', headers := h, body := '{}'::jsonb, timeout_milliseconds := 60000);
  end if;
  -- Odelia's agency calls past their hold or talk limit, or due a retry
  if public.voice_hold_due() then
    perform net.http_post(url := base || 'odelia-voice', headers := h, body := '{"action": "hold_sweep"}'::jsonb, timeout_milliseconds := 60000);
  end if;
  -- license charges and refunds due
  if public.license_outcome_due() then
    perform net.http_post(url := base || 'billing', headers := h, body := '{"action": "outcome_sweep"}'::jsonb, timeout_milliseconds := 60000);
  end if;
  -- AWS Marketplace: usage to send AWS, AWS charges decided or to undo, or a license not checked in six hours
  if public.aws_mp_due() then
    perform net.http_post(url := base || 'aws-marketplace/sweep', headers := h, body := '{}'::jsonb, timeout_milliseconds := 60000);
  end if;
  -- agency messages and chases whose hold has passed
  if exists (select 1 from public.agency_outbox where status = 'held' and send_after <= now())
     or exists (select 1 from public.odelia_chases where hold_state = 'held' and send_after <= now()) then
    perform net.http_post(url := base || 'monitor', headers := h, body := '{"action": "outbox"}'::jsonb, timeout_milliseconds := 60000);
  end if;
end $$;
revoke execute on function public.minute_sweep(), public.aws_mp_due() from public, anon, authenticated;
grant execute on function public.aws_mp_due() to service_role;

revoke execute on function public.aws_mp_apply(uuid), public.aws_mp_upsert(text, text, text, int, timestamptz), public.aws_mp_code(text, text),
  public.aws_mp_link(text, uuid, uuid), public.aws_mp_license_of(uuid), public.aws_mp_authorize(uuid), public.aws_mp_upfront(uuid),
  public.aws_mp_meter_claim(int), public.aws_mp_meter_result(uuid, text, text), public.aws_mp_stale(int) from public, anon, authenticated;
grant execute on function public.aws_mp_apply(uuid), public.aws_mp_upsert(text, text, text, int, timestamptz), public.aws_mp_code(text, text),
  public.aws_mp_link(text, uuid, uuid), public.aws_mp_license_of(uuid), public.aws_mp_authorize(uuid), public.aws_mp_upfront(uuid),
  public.aws_mp_meter_claim(int), public.aws_mp_meter_result(uuid, text, text), public.aws_mp_stale(int) to service_role;
