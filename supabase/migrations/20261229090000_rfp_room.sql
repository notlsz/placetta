-- The proposal room (/app/rfp, supabase/functions/rfp): reads a buyer's request for proposals, works out what it asks,
-- and drafts Placetta's answer. Internal: only people proven to hold an @placetta.com address (the founder, 2026-12-29,
-- "make this only available internally for now. only usable for @placetta.com domains ... and admin@placetta.com").
--
-- Who gets in, and why it isn't the email alone. This project signs new accounts in without mailing them first
-- (GOTRUE_MAILER_AUTOCONFIRM), so email_confirmed_at is set for any address anybody types: "x@placetta.com" proves
-- nothing. A person is let in by name: a row in rfp_people for that account, written only when a code mailed to the
-- address came back (rfp_code_check), or here, once, for admin@placetta.com, the founder's own account, which has no
-- mailbox to send a code to. The row holds the address it was given for, so an account that changes its email is out
-- the moment it does, and a new account made later under a name that was let in is a different account.
--
-- Everything is read under one rule (rfp_ok) and written only by the function. Safe to run twice.

create table if not exists public.rfp_people (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  how text not null check (how in ('mailed code', 'named by the founder')),
  added_at timestamptz not null default now(),
  removed_at timestamptz
);
create table if not exists public.rfp_codes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  hash text not null,
  tries int not null default 0,
  made_at timestamptz not null default now(),
  used_at timestamptz
);
create index if not exists rfp_codes_user on public.rfp_codes (user_id, made_at desc);

-- What Placetta may say about itself. Only a confirmed one, still in date, is ever given to the writer as fact.
create table if not exists public.rfp_facts (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('company', 'service', 'result', 'client', 'person', 'certificate', 'security', 'price', 'policy')),
  say text not null check (length(say) between 3 and 2000),
  source text not null default '',
  state text not null default 'proposed' check (state in ('proposed', 'confirmed', 'retired')),
  good_until date,
  made_by uuid references auth.users(id) on delete set null,
  made_at timestamptz not null default now(),
  confirmed_by text,
  confirmed_at timestamptz,
  constraint rfp_facts_confirmed check (state <> 'confirmed' or (confirmed_by is not null and confirmed_at is not null))
);
create unique index if not exists rfp_facts_once on public.rfp_facts (md5(say)) where state <> 'retired';

create table if not exists public.rfp_bids (
  id uuid primary key default gen_random_uuid(),
  title text not null default 'New request',
  buyer text,
  stage text not null default 'new' check (stage in ('new', 'fetch', 'read', 'settle', 'decide', 'plan', 'write', 'check', 'fix', 'close', 'ready', 'held', 'stopped', 'failed')),
  resume text,                       -- the stage a stopped, held or failed one goes on from
  note text,                         -- why it is held or failed, in plain words
  due_at timestamptz,
  brief jsonb,                       -- what the request is: dates, limits, scoring, forms
  call jsonb,                        -- bid or no bid, and why
  review jsonb,                      -- the whole draft, scored as the buyer would
  test boolean not null default false,
  cost_usd numeric not null default 0,
  lease_until timestamptz,
  tries int not null default 0,
  made_by uuid references auth.users(id) on delete set null,
  made_at timestamptz not null default now(),
  moved_at timestamptz not null default now()
);
create table if not exists public.rfp_docs (
  id bigint generated always as identity primary key,
  bid_id uuid not null references public.rfp_bids(id) on delete cascade,
  letter text not null,              -- A, B, C: how a page is cited
  name text not null,
  url text,
  pages jsonb not null default '[]', -- the words of each page, in order
  page_count int not null default 0,
  blank int[] not null default '{}', -- pages with no words: pictures nobody has read
  unique (bid_id, letter)
);
-- Every sentence of the request that somebody must do something about, and where it stands.
create table if not exists public.rfp_items (
  id bigint generated always as identity primary key,
  bid_id uuid not null references public.rfp_bids(id) on delete cascade,
  n int,                             -- its number in the checklist; null until it is settled
  letter text not null,
  page int not null,
  quote text not null,
  say text not null,
  kind text not null,
  must boolean not null default true,
  ours boolean not null default true,  -- false: a contract term or the buyer's own duty, kept so nothing is lost
  met text,                          -- for what a bidder must be or have: yes, no, unknown
  met_why text,
  facts bigint[] not null default '{}',
  answered text,                     -- in the draft: yes, partly, no, form
  answered_why text
);
create index if not exists rfp_items_bid on public.rfp_items (bid_id, n);
create table if not exists public.rfp_parts (
  id bigint generated always as identity primary key,
  bid_id uuid not null references public.rfp_bids(id) on delete cascade,
  n int not null,
  heading text not null,
  plan jsonb not null default '{}',
  items bigint[] not null default '{}',
  words int,
  body text,
  state text not null default 'planned' check (state in ('planned', 'written', 'checked', 'fixing', 'done')),
  review jsonb,
  by_hand boolean not null default false,
  moved_at timestamptz not null default now(),
  unique (bid_id, n)
);
-- What each model call was for and what it cost.
create table if not exists public.rfp_calls (
  id bigint generated always as identity primary key,
  bid_id uuid references public.rfp_bids(id) on delete cascade,
  stage text not null,
  model text,
  usd numeric not null default 0,
  ms int,
  ok boolean not null default true,
  at timestamptz not null default now()
);
create index if not exists rfp_calls_at on public.rfp_calls (at);
create index if not exists rfp_calls_bid on public.rfp_calls (bid_id);

/* The one address that counts, letter for letter: plain Latin letters before one @, then exactly placetta.com. A look-alike
   (placetta.com.evil.test, placettа.com with a Cyrillic а, a second @) doesn't fit. */
create or replace function public.rfp_address(p text) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(lower(p) ~ '^[a-z0-9][a-z0-9._+-]{0,63}@placetta\.com$' and p !~ '[[:space:]]', false);
$$;

/* Where an account stands: 'in', 'prove' (a real placetta.com address on it, no proof yet), 'two_step' or 'no'. */
create or replace function public.rfp_standing(p_uid uuid, p_aal text) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select case
      when u.deleted_at is not null or coalesce(u.banned_until, now() - interval '1 day') > now() then 'no'
      when u.email_confirmed_at is null or not public.rfp_address(u.email) then 'no'
      when p_aal is distinct from 'aal2' and exists (select 1 from auth.mfa_factors f where f.user_id = u.id and f.status = 'verified') then 'two_step'
      when exists (select 1 from public.rfp_people p where p.user_id = u.id and p.removed_at is null and p.email = lower(u.email)) then 'in'
      when exists (select 1 from public.rfp_people p where p.user_id = u.id and p.removed_at is not null) then 'no'
      else 'prove' end
    from auth.users u where u.id = p_uid), 'no');
$$;
/* The rule every table is read under. */
create or replace function public.rfp_ok() returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and public.rfp_standing(auth.uid(), coalesce(auth.jwt() ->> 'aal', 'aal1')) = 'in';
$$;
/* What the app asks before it draws the page. */
create or replace function public.rfp_me() returns text
language sql stable security definer set search_path = '' as $$
  select case when auth.uid() is null then 'no' else public.rfp_standing(auth.uid(), coalesce(auth.jwt() ->> 'aal', 'aal1')) end;
$$;

/* A new code for this account: null when it may not have one (not a placetta.com address, or already three this hour). */
create or replace function public.rfp_code_new(p_uid uuid, p_aal text, p_hash text) returns text
language plpgsql security definer set search_path = '' as $$
declare e text;
begin
  if public.rfp_standing(p_uid, p_aal) <> 'prove' then return null; end if;
  perform pg_advisory_xact_lock(hashtext('rfp_code' || p_uid::text));
  if (select count(*) from public.rfp_codes c where c.user_id = p_uid and c.made_at > now() - interval '1 hour') >= 3 then return null; end if;
  select lower(u.email) into e from auth.users u where u.id = p_uid;
  -- and at most ten an hour to one address, whoever asks
  if (select count(*) from public.rfp_codes c where c.email = e and c.made_at > now() - interval '1 hour') >= 10 then return null; end if;
  insert into public.rfp_codes (user_id, email, hash) values (p_uid, e, p_hash);
  return e;
end $$;
/* The code typed back: the newest one only, ten minutes, five tries. Right, and the account is in under that address. */
create or replace function public.rfp_code_check(p_uid uuid, p_aal text, p_hash text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare c public.rfp_codes;
begin
  if public.rfp_standing(p_uid, p_aal) <> 'prove' then return false; end if;
  select * into c from public.rfp_codes x where x.user_id = p_uid order by x.made_at desc, x.id desc limit 1 for update;
  if c.id is null or c.used_at is not null or c.tries >= 5 or c.made_at < now() - interval '10 minutes' then return false; end if;
  if c.email is distinct from (select lower(u.email) from auth.users u where u.id = p_uid) then return false; end if;
  if c.hash is distinct from p_hash then update public.rfp_codes set tries = tries + 1 where id = c.id; return false; end if;
  update public.rfp_codes set used_at = now() where id = c.id;
  insert into public.rfp_people (user_id, email, how) values (p_uid, c.email, 'mailed code')
    on conflict (user_id) do update set email = excluded.email, how = excluded.how, added_at = now() where rfp_people.removed_at is null;
  return true;
end $$;

/* Take the next step of one bid: nobody else has it, and it is at a step that moves. */
create or replace function public.rfp_take(p_bid uuid) returns setof public.rfp_bids
language sql security definer set search_path = '' as $$
  update public.rfp_bids b set lease_until = now() + interval '6 minutes', tries = b.tries + 1
   where b.id = p_bid and b.stage not in ('new', 'ready', 'held', 'stopped', 'failed') and (b.lease_until is null or b.lease_until < now())
  returning b.*;
$$;
/* What was spent: on the bid, and in the log. */
create or replace function public.rfp_spent(p_bid uuid, p_stage text, p_model text, p_usd numeric, p_ms int, p_ok boolean) returns void
language sql security definer set search_path = '' as $$
  insert into public.rfp_calls (bid_id, stage, model, usd, ms, ok) values (p_bid, p_stage, p_model, coalesce(p_usd, 0), p_ms, p_ok);
  update public.rfp_bids set cost_usd = cost_usd + coalesce(p_usd, 0) where id = p_bid;
$$;
/* Ask the function to take this bid's next step, in a call of its own. */
create or replace function public.rfp_kick(p_bid uuid) returns void
language sql security definer set search_path = '' as $$
  select net.http_post(url := 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/rfp',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-monitor-key', (select s.decrypted_secret from vault.decrypted_secrets s where s.name = 'monitor_key' limit 1)),
    body := jsonb_build_object('action', 'step', 'bid', p_bid), timeout_milliseconds := 5000);
$$;
/* A step that died without a word (the host stopped it): asked for again, and after five deaths the bid says so. The page
   asks while somebody watches it (rfp's "nudge"), and this hourly job for the rest: anything more often belongs in tick()
   (docs/LESSONS.md, 2026-10-31). */
create or replace function public.rfp_sweep() returns int
language plpgsql security definer set search_path = '' as $$
declare b record; n int := 0;
begin
  update public.rfp_bids set resume = stage, stage = 'failed', lease_until = null, note = 'It stopped five times at the same step. Try again, or split the document.'
   where stage not in ('new', 'ready', 'held', 'stopped', 'failed') and tries >= 5 and coalesce(lease_until, moved_at + interval '3 minutes') < now();
  for b in select id from public.rfp_bids where stage not in ('new', 'ready', 'held', 'stopped', 'failed')
      and coalesce(lease_until, moved_at + interval '3 minutes') < now() order by moved_at limit 5 loop
    perform public.rfp_kick(b.id); n := n + 1;
  end loop;
  delete from public.rfp_codes where made_at < now() - interval '2 days';
  return n;
end $$;

do $grants$
declare t text; f text;
begin
  foreach t in array array['rfp_people', 'rfp_codes', 'rfp_facts', 'rfp_bids', 'rfp_docs', 'rfp_items', 'rfp_parts', 'rfp_calls'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
  -- people and codes have no reader at all but the functions above
  foreach t in array array['rfp_facts', 'rfp_bids', 'rfp_docs', 'rfp_items', 'rfp_parts', 'rfp_calls'] loop
    execute format('grant select on public.%I to authenticated', t);
    execute format('drop policy if exists "the proposal room only" on public.%I', t);
    execute format('create policy "the proposal room only" on public.%I for select to authenticated using ((select public.rfp_ok()))', t);
  end loop;
  foreach f in array array['rfp_address(text)', 'rfp_standing(uuid, text)', 'rfp_code_new(uuid, text, text)', 'rfp_code_check(uuid, text, text)', 'rfp_take(uuid)',
      'rfp_spent(uuid, text, text, numeric, int, boolean)', 'rfp_kick(uuid)', 'rfp_sweep()', 'rfp_ok()', 'rfp_me()'] loop
    execute format('revoke execute on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
  grant execute on function public.rfp_ok() to authenticated;
  grant execute on function public.rfp_me() to authenticated;
end $grants$;

-- The founder's own account, by its id: nobody who makes "admin@placetta.com" again gets this row. The one row written by hand.
insert into public.rfp_people (user_id, email, how)
  select u.id, 'admin@placetta.com', 'named by the founder' from auth.users u
   where u.id = '97793ae9-ccce-48b2-9c8c-83e2cd600992' and lower(u.email) = 'admin@placetta.com'
  on conflict (user_id) do nothing;

-- What Placetta already says of itself in its own published agreements: the first facts the writer may use. Each names the page
-- it is from. Anything more (clients, references, people, years, insurance) is added in the room and confirmed by a person.
insert into public.rfp_facts (kind, say, source, state, confirmed_by, confirmed_at)
select k, t, s, 'confirmed', 'Placetta''s published pages, read Dec 29, 2026', '2026-12-29T07:00:00Z' from (values
  ('company', 'Placetta Inc. provides placetta.com, the Placetta app and Odelia, Placetta''s AI agent.', 'placetta.com/terms'),
  ('company', 'Placetta Inc. gives its address in its published agreements as 9 W 57th St, Fl 48, New York, NY 10019, United States.', 'placetta.com/dpa'),
  ('service', 'Placetta helps businesses get the licenses, permits and registrations they need to open and operate locations in the United States.', 'placetta.com/terms, What Placetta does'),
  ('service', 'Odelia maps the licenses a business needs, reads the documents and email the business connects, fills applications from its information, tracks deadlines and renewals, and answers the business''s texts and calls.', 'placetta.com/terms, What Placetta does'),
  ('service', 'Odelia researches requirements on official government websites and cites the agency source.', 'placetta.com/terms, What Placetta does'),
  ('service', 'Placetta checks the status of each filing with an agency once a day, from the agency''s public records, its status page or a lookup by Odelia, and tells the business when something changes.', 'placetta.com/terms, Monitoring and reminders'),
  ('service', 'When an agency says no, Odelia shows the business the official way to appeal and its deadline, and drafts what it may need.', 'placetta.com/terms, What Placetta does'),
  ('service', 'Placetta works in English and Chinese.', 'placetta.com/about'),
  ('service', 'When no automatic channel fits a filing, Placetta''s filing team submits it.', 'placetta.com/terms, Your approval comes first'),
  ('policy', 'Placetta never files anything without an owner''s approval, and Odelia never pays or sends anything on her own. Government fees are paid by the business directly to each agency.', 'placetta.com/terms, Your approval comes first'),
  ('policy', 'Every application is checked line by line before an owner can approve it, and a sample of finished tasks, about 1 in 5, is checked again by fixed rules, without an AI model.', 'placetta.com/terms, Odelia is an AI'),
  ('policy', 'Placetta is not a law firm, a customs broker or an accounting firm. A step that only a licensed professional may do goes to an independent professional the business engages directly.', 'placetta.com/terms, Professional services'),
  ('policy', 'On every call, Odelia says that she is an AI and that the call is transcribed.', 'placetta.com/terms, Odelia is an AI'),
  ('security', 'Placetta stores customer data in the United States, in its database provider''s US East region.', 'placetta.com/privacy'),
  ('security', 'Customer information is encrypted in transit, and encrypted at rest by Placetta''s hosting and database providers.', 'placetta.com/privacy'),
  ('security', 'Agency logins a customer saves are encrypted in a vault and opened only to do what an owner approved. Each opening is recorded in the audit trail, and the AI model never sees the password.', 'placetta.com/privacy'),
  ('security', 'Placetta does not use customer content to train AI models.', 'placetta.com/terms, AI models and your content'),
  ('security', 'Placetta tells a customer about a personal data breach affecting its data within 48 hours of finding it.', 'placetta.com/dpa'),
  ('security', 'Placetta deletes or returns a customer''s personal data within 30 days after the subscription ends, except records the law requires it to keep.', 'placetta.com/dpa'),
  ('certificate', 'Placetta does not hold a SOC 2 report.', 'placetta.com/trust'),
  ('price', 'Placetta''s store plan costs $149 a store a month billed yearly, or $179 a store month to month.', 'placetta.com/pricing'),
  ('price', 'Placetta charges $149 for each new license, or $999 for a liquor license, a building plan review or an import permit, when the license is approved. If it is turned down because of Placetta''s mistake, the business pays nothing.', 'placetta.com/pricing'),
  ('price', 'A renewal the store plan doesn''t include costs $99.', 'placetta.com/pricing')) v(k, t, s)
 where not exists (select 1 from public.rfp_facts);

do $cron$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('rfp-sweep', '11 * * * *', $c$select public.rfp_sweep() where exists (select 1 from public.rfp_bids where stage not in ('new', 'ready', 'held', 'stopped', 'failed'))$c$);
  end if;
end $cron$;
