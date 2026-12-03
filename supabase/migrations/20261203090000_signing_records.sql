-- Signing records: the proof that an owner turned Autopilot on (and off), kept so the question "did they really sign
-- this?" has one answer that nobody can change afterwards, the customer and Placetta included.
--
-- Copied from what a court is shown today: DocuSign's Certificate of Completion and Adobe's audit report keep, for each
-- signer, who they were (the account and its email), when (the server's clock), from where (IP and browser), what they
-- were shown (the document and its version), each step they took, and a seal over the lot. ESIGN (15 U.S.C. 7001) and
-- UETA section 9 ask for exactly that: a record that shows the signature was the act of the person, and can be kept and
-- reproduced.
--
-- 1. signing_records: one row an event. autopilot_signed and autopilot_revoked are written by the same call that signs
--    or revokes, in the same transaction, so there is never a grant without its record. A row holds the account, its
--    email and whether the email was verified, how the session was signed in, the role in the business, the typed name
--    and title, the database's time, the IP and browser, the exact sentence beside the box they ticked (in the language
--    they read it in) and the version of the Filing Authorization, the scope and caps they chose, a hash of the
--    signature they adopted, and what their own screen reported (when the sheet opened, when the box was ticked, when
--    Sign was pressed, and that a person pressed it).
-- 2. Nobody can change or delete a row: not the customer, not Placetta's server, not a truncate. Rows have no foreign
--    key, so they outlive the workspace and the account (the Privacy Policy: records of acceptance are kept 6 years
--    after the account ends).
-- 3. Each row is sealed: a SHA-256 over its contents and the seal before it. Change any row and every seal after it
--    stops matching (signing_record_verify, signing_chain_check). The seal is also emailed to the signer and to every
--    owner at the time (receipt_sent rows record each email), so a copy of it sits outside Placetta.
-- 4. The owner who signed, and any owner of the business, can read the record and download it from Settings.
-- Safe to run twice.

/** A time as text that reads the same whatever the session's time zone is (the seal covers text, not a clock). */
create or replace function public.signing_utc(t timestamptz) returns text
language sql immutable set search_path = '' as $$ select to_char(t at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') $$;

/** The sentence beside the box an owner ticks to sign Autopilot (src/autopilot.ts AUTOPILOT_STATEMENT: the two are kept
    identical by npm run test:documents). */
create or replace function public.autopilot_statement(p_lang text) returns text
language sql immutable set search_path = '' as $$
  select case when p_lang = 'zh' then '我已阅读并同意《申报授权书》中的“自动驾驶”部分，并有权代表本企业签署。'
              else 'I''ve read and agree to the Autopilot section of the Filing Authorization, and I have authority to sign for this business.' end
$$;
/** What the sheet says the owner authorizes, above the scope (src/autopilot.ts AUTOPILOT_AUTHORIZES). */
create or replace function public.autopilot_authorization_text(p_lang text) returns text
language sql immutable set search_path = '' as $$
  select case when p_lang = 'zh' then '您授权快哉代表您的企业，准备并提交下方范围内的申报，每项都会先通过全部自动核对。法律要求由您本人签署的声明、需要手写签名的表格和机构网站上的付款，仍由您完成。'
              else 'You authorize Placetta to prepare and submit, for your business, the filings in the scope below, each only after it passes every automated check. Declarations the law makes yours, forms that need a handwritten signature, and payments on an agency''s site stay with you.' end
$$;
revoke execute on function public.signing_utc(timestamptz), public.autopilot_statement(text), public.autopilot_authorization_text(text) from public, anon;
grant execute on function public.signing_utc(timestamptz), public.autopilot_statement(text), public.autopilot_authorization_text(text) to authenticated, service_role;

create table if not exists public.signing_records (
  seq bigint generated always as identity primary key,
  id uuid not null unique,
  kind text not null check (kind in ('autopilot_signed', 'autopilot_revoked', 'receipt_sent')),
  ref uuid,                         -- a receipt's record
  workspace_id uuid not null,       -- no foreign key: the record outlives the workspace
  business text,                    -- the workspace's name that day
  grant_id uuid,                    -- no foreign key either
  user_id uuid,                     -- who did it (null on a receipt, which the server writes)
  email text,                       -- their email that day; on a receipt, where it was sent
  email_verified_at text,
  account jsonb not null default '{}'::jsonb,   -- role in the business, session, how and when they signed in
  signer_name text,
  signer_title text,
  at text not null,                 -- when it happened by the database's clock, UTC
  ip text,
  user_agent text,
  document text,
  version text,
  statement text,                   -- the sentence beside the box they ticked, as they read it
  terms jsonb not null default '{}'::jsonb,     -- what they authorized: scope, caps, expiry
  signature jsonb not null default '{}'::jsonb, -- kind and a hash (the signature itself stays in the vault)
  client jsonb not null default '{}'::jsonb,    -- what their screen reported: each step and its time
  prev_seal text,
  seal text not null check (seal ~ '^[0-9a-f]{64}$'),
  recorded_at timestamptz not null default clock_timestamp()
);
comment on table public.signing_records is 'Proof of signing: who turned Autopilot on or off, when, from where, what they were shown and agreed to, sealed in a hash chain. Append-only for everyone; no foreign keys, so it outlives the workspace and the account (kept 6 years after the account ends, as the Privacy Policy says).';
create index if not exists signing_records_ws on public.signing_records(workspace_id, seq desc);
create index if not exists signing_records_grant on public.signing_records(grant_id) where grant_id is not null;
create index if not exists signing_records_ref on public.signing_records(ref) where ref is not null;
alter table public.signing_records enable row level security;
revoke all on public.signing_records from public, anon, authenticated, service_role;
grant select on public.signing_records to authenticated, service_role;
drop policy if exists "owners and the signer read signing records" on public.signing_records;
create policy "owners and the signer read signing records" on public.signing_records for select to authenticated
  using (user_id = (select auth.uid()) or public.is_owner(workspace_id) or public.is_staff());

create or replace function public.signing_records_append_only() returns trigger
language plpgsql set search_path = '' as $$ begin raise exception 'signing_records is append-only: a signing record is never changed or deleted'; end $$;
revoke execute on function public.signing_records_append_only() from public, anon, authenticated;
drop trigger if exists signing_records_append_only on public.signing_records;
create trigger signing_records_append_only before update or delete on public.signing_records for each row execute function public.signing_records_append_only();
drop trigger if exists signing_records_no_truncate on public.signing_records;
create trigger signing_records_no_truncate before truncate on public.signing_records for each statement execute function public.signing_records_append_only();

/** What the seal covers: every field of the record, as text that never depends on the session. */
create or replace function public.signing_record_body(r public.signing_records) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_build_object('id', r.id, 'kind', r.kind, 'ref', r.ref, 'workspace_id', r.workspace_id, 'business', r.business, 'grant_id', r.grant_id,
    'user_id', r.user_id, 'email', r.email, 'email_verified_at', r.email_verified_at, 'account', r.account, 'signer_name', r.signer_name,
    'signer_title', r.signer_title, 'at', r.at, 'ip', r.ip, 'user_agent', r.user_agent, 'document', r.document, 'version', r.version,
    'statement', r.statement, 'terms', r.terms, 'signature', r.signature, 'client', r.client);
$$;
create or replace function public.signing_seal(p_prev text, r public.signing_records) returns text
language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(coalesce(p_prev, '') || public.signing_record_body(r)::text, 'UTF8')), 'hex');
$$;
revoke execute on function public.signing_record_body(public.signing_records), public.signing_seal(text, public.signing_records) from public, anon, authenticated;

/** What the signer's own screen reported, kept to the fields the app sends and to sizes that can't be abused. */
create or replace function public.signing_client_clean(p jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select case when p is null or jsonb_typeof(p) <> 'object' then '{}'::jsonb else jsonb_strip_nulls(jsonb_build_object(
    'lang', left(p ->> 'lang', 12), 'opened_at', left(p ->> 'opened_at', 40), 'box_ticked_at', left(p ->> 'box_ticked_at', 40),
    'name_typed_at', left(p ->> 'name_typed_at', 40), 'signature_drawn_at', left(p ->> 'signature_drawn_at', 40), 'pressed_at', left(p ->> 'pressed_at', 40),
    'pressed_by_person', case when jsonb_typeof(p -> 'pressed_by_person') = 'boolean' then p -> 'pressed_by_person' end,
    'box_changes', case when jsonb_typeof(p -> 'box_changes') = 'number' then to_jsonb(least(999, greatest(0, (p ->> 'box_changes')::numeric))::int) end,
    'opened_document', case when jsonb_typeof(p -> 'opened_document') = 'boolean' then p -> 'opened_document' end,
    'statement_shown', left(p ->> 'statement_shown', 600), 'authorization_shown', left(p ->> 'authorization_shown', 1200),
    'button', left(p ->> 'button', 80), 'document_sha256', case when p ->> 'document_sha256' ~ '^[0-9a-f]{64}$' then p ->> 'document_sha256' end,
    'page', left(p ->> 'page', 300), 'time_zone', left(p ->> 'time_zone', 64), 'locale', left(p ->> 'locale', 35), 'screen', left(p ->> 'screen', 24),
    'stores', public.autopilot_list(p -> 'stores'), 'agencies', public.autopilot_list(p -> 'agencies'), 'filings', public.autopilot_list(p -> 'filings'))) end;
$$;
revoke execute on function public.signing_client_clean(jsonb) from public, anon, authenticated;

/** Write one record, sealed onto the one before it. Only the functions in this file call it. */
create or replace function public.signing_record_write(p_kind text, p_ws uuid, p_grant uuid, p_ref uuid, p_user uuid, p_email text, p_name text, p_title text,
  p_at timestamptz, p_ip text, p_ua text, p_version text, p_statement text, p_terms jsonb, p_signature jsonb, p_client jsonb) returns public.signing_records
language plpgsql security definer set search_path = '' as $$
declare r public.signing_records; u record; claims jsonb; role text;
begin
  begin claims := coalesce(auth.jwt(), '{}'::jsonb); exception when others then claims := '{}'::jsonb; end;
  -- one writer at a time, so the chain has one order
  perform pg_advisory_xact_lock(hashtext('public.signing_records'));
  select s.seal into r.prev_seal from public.signing_records s order by s.seq desc limit 1;
  r.id := gen_random_uuid(); r.kind := p_kind; r.ref := p_ref; r.workspace_id := p_ws; r.grant_id := p_grant; r.user_id := p_user;
  select w.name into r.business from public.workspaces w where w.id = p_ws;
  if p_user is not null then
    select x.email, x.email_confirmed_at, x.created_at, x.last_sign_in_at into u from auth.users x where x.id = p_user;
    select m.role into role from public.workspace_members m where m.workspace_id = p_ws and m.user_id = p_user;
    r.email := lower(u.email);
    r.email_verified_at := case when u.email_confirmed_at is null then null else public.signing_utc(u.email_confirmed_at) end;
    r.account := jsonb_strip_nulls(jsonb_build_object('role', role, 'session', case when claims ->> 'sub' = p_user::text then claims ->> 'session_id' end,
      'assurance', case when claims ->> 'sub' = p_user::text then claims ->> 'aal' end, 'signed_in_by', case when claims ->> 'sub' = p_user::text then claims -> 'amr' end,
      'last_sign_in_at', case when u.last_sign_in_at is null then null else public.signing_utc(u.last_sign_in_at) end,
      'account_created_at', case when u.created_at is null then null else public.signing_utc(u.created_at) end));
  else
    r.email := lower(p_email); r.account := '{}'::jsonb;
  end if;
  r.signer_name := p_name; r.signer_title := p_title; r.at := public.signing_utc(coalesce(p_at, clock_timestamp()));
  r.ip := p_ip; r.user_agent := p_ua;
  r.document := 'Placetta Filing Authorization, Autopilot section (placetta.com/authorization#autopilot)'; r.version := p_version; r.statement := p_statement;
  r.terms := coalesce(p_terms, '{}'::jsonb); r.signature := coalesce(p_signature, '{}'::jsonb); r.client := coalesce(p_client, '{}'::jsonb);
  r.seal := public.signing_seal(r.prev_seal, r);
  insert into public.signing_records (id, kind, ref, workspace_id, business, grant_id, user_id, email, email_verified_at, account, signer_name, signer_title, at, ip,
    user_agent, document, version, statement, terms, signature, client, prev_seal, seal)
  values (r.id, r.kind, r.ref, r.workspace_id, r.business, r.grant_id, r.user_id, r.email, r.email_verified_at, r.account, r.signer_name, r.signer_title, r.at, r.ip,
    r.user_agent, r.document, r.version, r.statement, r.terms, r.signature, r.client, r.prev_seal, r.seal)
  returning * into r;
  return r;
end $$;
revoke execute on function public.signing_record_write(text, uuid, uuid, uuid, uuid, text, text, text, timestamptz, text, text, text, text, jsonb, jsonb, jsonb) from public, anon, authenticated, service_role;

/** Is this record exactly as it was written, and does it still sit on the record before it? For the owner, the signer,
    Placetta's team and the server. */
create or replace function public.signing_record_verify(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r public.signing_records; before text;
begin
  select * into r from public.signing_records where id = p_id;
  if r.id is null then return jsonb_build_object('found', false); end if;
  -- no signed-in person at all is Placetta's server or the database itself (anon can't call this); a person must be the signer, an owner or the team
  if not (auth.uid() is null or r.user_id = auth.uid() or public.is_owner(r.workspace_id) or public.is_staff()) then
    raise exception 'Not yours to read.' using errcode = '42501';
  end if;
  select s.seal into before from public.signing_records s where s.seq < r.seq order by s.seq desc limit 1;
  return jsonb_build_object('found', true, 'seal', r.seal, 'intact', r.seal = public.signing_seal(r.prev_seal, r), 'chained', r.prev_seal is not distinct from before);
end $$;
revoke execute on function public.signing_record_verify(uuid) from public, anon;
grant execute on function public.signing_record_verify(uuid) to authenticated, service_role;

/** Every record checked against its seal and its place in the chain: how many, and the ones that don't match (none,
    unless someone got underneath the database). Team and server only. */
create or replace function public.signing_chain_check() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r public.signing_records; before text := null; bad jsonb := '[]'::jsonb; n int := 0;
begin
  if not (auth.uid() is null or public.is_staff()) then
    raise exception 'Team only.' using errcode = '42501';
  end if;
  for r in select * from public.signing_records order by seq loop
    n := n + 1;
    if r.seal <> public.signing_seal(r.prev_seal, r) or r.prev_seal is distinct from before then bad := bad || to_jsonb(r.id); end if;
    before := r.seal;
  end loop;
  return jsonb_build_object('records', n, 'broken', bad);
end $$;
revoke execute on function public.signing_chain_check() from public, anon;
grant execute on function public.signing_chain_check() to authenticated, service_role;

/** The workspace's copy of a grant now carries its signing record's number and seal. */
create or replace function public.autopilot_mirror(g public.autopilot_grants) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('id', g.id, 'by', g.signer_name, 'title', g.signer_title, 'at', g.signed_at, 'expires', g.expires_at,
    'ip', g.ip, 'version', g.terms_version, 'scope', g.scope, 'capFiling', g.cap_per_filing, 'capMonth', g.cap_monthly, 'sig', g.signature_kind,
    'revokedAt', g.revoked_at,
    'record', (select s.id from public.signing_records s where s.grant_id = g.id and s.kind = 'autopilot_signed' order by s.seq limit 1),
    'seal', (select s.seal from public.signing_records s where s.grant_id = g.id and s.kind = 'autopilot_signed' order by s.seq limit 1)));
$$;
revoke execute on function public.autopilot_mirror(public.autopilot_grants) from public, anon, authenticated;

/* The grant takes one more argument, what the signer's screen reported, and writes the record. The old ten-argument
   function goes, so there is one autopilot_grant; a page loaded before this ran still calls it with ten and gets the
   record without the screen's part. */
drop function if exists public.autopilot_grant(uuid, text, text, boolean, text, jsonb, numeric, numeric, text, text);
create or replace function public.autopilot_grant(p_ws uuid, p_name text, p_title text, p_agree boolean, p_version text, p_scope jsonb,
  p_cap_filing numeric, p_cap_month numeric, p_sig_kind text, p_signature text, p_evidence jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  c record; g public.autopilot_grants; sc jsonb := public.autopilot_scope_clean(p_scope); secret uuid; nm text := trim(coalesce(p_name, ''));
  r public.signing_records; ev jsonb := public.signing_client_clean(p_evidence); zh boolean;
begin
  if auth.uid() is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  if not public.is_owner(p_ws) then raise exception 'Only an owner can turn on Autopilot.' using errcode = '42501'; end if;
  if p_agree is distinct from true then raise exception 'autopilot_agree: tick the box to sign the authorization.'; end if;
  if p_version is distinct from public.current_terms_version() then
    raise exception 'terms_version' using hint = public.current_terms_version(), detail = 'The Filing Authorization has been updated. Reload to read the current version.';
  end if;
  if char_length(nm) < 2 or char_length(nm) > 120 then raise exception 'autopilot_name: type your full name to sign.'; end if;
  if p_sig_kind not in ('typed', 'drawn') then raise exception 'autopilot_signature: a typed or drawn signature.'; end if;
  if p_sig_kind = 'drawn' and (p_signature is null or p_signature !~ '^data:image/png;base64,[A-Za-z0-9+/=]+$' or char_length(p_signature) > 400000) then
    raise exception 'autopilot_signature: the drawn signature didn''t come through. Draw it again.';
  end if;
  if jsonb_array_length(sc -> 'stores') = 0 or jsonb_array_length(sc -> 'agencies') = 0 or jsonb_array_length(sc -> 'forms') = 0 then
    raise exception 'autopilot_scope: pick at least one store, agency and filing.';
  end if;
  if p_cap_filing is null or p_cap_month is null or p_cap_filing < 0 or p_cap_month < p_cap_filing or p_cap_filing > 10000 or p_cap_month > 50000 then
    raise exception 'autopilot_caps: the monthly cap must be at least the per-filing cap (at most $10,000 a filing and $50,000 a month).';
  end if;
  select * into c from public.request_client();
  -- the one live grant is replaced: the old one ends now
  update public.autopilot_grants set revoked_at = now(), revoked_by = auth.uid(), revoked_why = 'replaced'
   where workspace_id = p_ws and revoked_at is null;
  secret := vault.create_secret(case when p_sig_kind = 'drawn' then p_signature else nm end, 'autopilot_signature:' || p_ws::text || ':' || gen_random_uuid()::text);
  insert into public.autopilot_grants (workspace_id, granted_by, signer_name, signer_title, signed_at, expires_at, ip, user_agent, terms_version, scope,
    cap_per_filing, cap_monthly, signature_kind, signature_secret_id)
  values (p_ws, auth.uid(), nm, nullif(left(trim(coalesce(p_title, '')), 120), ''), now(), now() + interval '12 months', c.ip, c.user_agent, p_version, sc,
    round(p_cap_filing, 2), round(p_cap_month, 2), p_sig_kind, secret)
  returning * into g;
  insert into public.terms_acceptances (user_id, workspace_id, doc, version, ip, user_agent) values (auth.uid(), p_ws, 'autopilot', p_version, c.ip, c.user_agent);
  insert into public.audit_log (workspace_id, actor, actor_id, action, object, detail)
  values (p_ws, 'you', auth.uid(), jsonb_build_object('en', 'Signed the Autopilot authorization', 'zh', '签署了自动驾驶授权'),
    jsonb_build_object('en', nm || ', until ' || to_char(g.expires_at, 'YYYY-MM-DD'), 'zh', nm || '，有效至 ' || to_char(g.expires_at, 'YYYY-MM-DD')),
    jsonb_build_object('en', format('%s stores, %s agencies, %s filings; up to $%s a filing and $%s a month; from %s', jsonb_array_length(sc -> 'stores'), jsonb_array_length(sc -> 'agencies'), jsonb_array_length(sc -> 'forms'), g.cap_per_filing, g.cap_monthly, coalesce(c.ip, 'an unknown address')),
                       'zh', format('%s 家门店、%s 个机构、%s 项申报；每项最多 $%s，每月最多 $%s；IP %s', jsonb_array_length(sc -> 'stores'), jsonb_array_length(sc -> 'agencies'), jsonb_array_length(sc -> 'forms'), g.cap_per_filing, g.cap_monthly, coalesce(c.ip, '未知'))));
  -- the signing record (signing_records): written here, in the same transaction, so a grant can't exist without one
  zh := coalesce(ev ->> 'lang', '') like 'zh%';
  r := public.signing_record_write('autopilot_signed', p_ws, g.id, null, auth.uid(), null, g.signer_name, g.signer_title, g.signed_at, g.ip, g.user_agent, p_version,
    public.autopilot_statement(case when zh then 'zh' else 'en' end),
    jsonb_build_object('authorization', public.autopilot_authorization_text(case when zh then 'zh' else 'en' end), 'scope', sc,
      'cap_per_filing', g.cap_per_filing, 'cap_monthly', g.cap_monthly, 'expires_at', public.signing_utc(g.expires_at), 'box_ticked', true),
    jsonb_build_object('kind', p_sig_kind, 'sha256', encode(sha256(convert_to(case when p_sig_kind = 'drawn' then p_signature else nm end, 'UTF8')), 'hex')),
    ev);
  -- the workspace's own copy, which Odelia reads, and the dial on Autopilot (the owner-controls trigger lets an owner write it)
  update public.workspaces set state = jsonb_set(coalesce(state, '{}'::jsonb), '{controls}',
      coalesce(state -> 'controls', '{}'::jsonb) || jsonb_build_object('autopilot', public.autopilot_mirror(g), 'autonomy', 'autopilot'))
   where id = p_ws;
  return public.autopilot_mirror(g);
end $$;revoke execute on function public.autopilot_grant(uuid, text, text, boolean, text, jsonb, numeric, numeric, text, text, jsonb) from public, anon;
grant execute on function public.autopilot_grant(uuid, text, text, boolean, text, jsonb, numeric, numeric, text, text, jsonb) to authenticated;

/* Turning it off is recorded the same way. (Replaces 20261103090100's.) */
create or replace function public.autopilot_revoke(p_ws uuid, p_why text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g public.autopilot_grants; a public.agent_authorizations; n int := 0; me uuid := auth.uid(); c record;
begin
  if me is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  if not public.is_owner(p_ws) then raise exception 'Only an owner can turn off Autopilot.' using errcode = '42501'; end if;
  update public.autopilot_grants set revoked_at = now(), revoked_by = me, revoked_why = left(coalesce(p_why, 'revoked'), 200)
   where workspace_id = p_ws and revoked_at is null returning * into g;
  update public.agent_authorizations set revoked_at = now(), revoked_by = me, revoked_why = 'Autopilot turned off'
   where workspace_id = p_ws and revoked_at is null returning * into a;
  n := public.agent_stop_unsent(p_ws, 'Autopilot was turned off', 'autopilot_revoked');
  if g.id is not null then
    -- the signing record: who turned it off, when and from where
    select * into c from public.request_client();
    perform public.signing_record_write('autopilot_revoked', p_ws, g.id, null, me, null, null, null, g.revoked_at, c.ip, c.user_agent, g.terms_version,
      'Turned off Autopilot',
      jsonb_build_object('why', g.revoked_why, 'stopped_unsent', n, 'authorization_signed_by', g.signer_name, 'authorization_signed_at', public.signing_utc(g.signed_at), 'agent_packet_ended', a.id is not null),
      '{}'::jsonb, '{}'::jsonb);
    insert into public.audit_log (workspace_id, actor, actor_id, action, object, detail)
    values (p_ws, 'you', me, jsonb_build_object('en', 'Turned off Autopilot', 'zh', '关闭了自动驾驶'), jsonb_build_object('en', g.signer_name, 'zh', g.signer_name),
      jsonb_build_object('en', format('%s filing%s not yet sent stopped%s', n, case when n = 1 then '' else 's' end, case when a.id is not null then '; Placetta is no longer your agent' else '' end),
                         'zh', format('停止了 %s 项尚未发送的申报%s', n, case when a.id is not null then '；快哉不再是您的代理人' else '' end)));
    update public.workspaces set state = jsonb_set(coalesce(state, '{}'::jsonb), '{controls}',
        coalesce(state -> 'controls', '{}'::jsonb) || jsonb_build_object('autopilot', public.autopilot_mirror(g))
          || case when a.id is not null then jsonb_build_object('agent', public.agent_mirror(a)) else '{}'::jsonb end
          || case when state -> 'controls' ->> 'autonomy' = 'autopilot' then '{"autonomy":"usual"}'::jsonb else '{}'::jsonb end)
     where id = p_ws;
  end if;
  return jsonb_build_object('revoked', g.id is not null, 'stopped', n);
end $$;revoke execute on function public.autopilot_revoke(uuid, text) from public, anon;
grant execute on function public.autopilot_revoke(uuid, text) to authenticated;

/* ------------------------------ receipts ------------------------------ */

/** Records whose receipt hasn't reached everyone it should: the signer and every owner of the business, each at the
    email on their account. A send that failed is tried again, three times at most; after a week it is left. */
create or replace function public.signing_receipts_due(p_ws uuid default null, p_limit int default 20) returns table (record jsonb, to_email text)
language sql stable security definer set search_path = '' as $$
  with people as (
    select s.seq, s.id, lower(x.email) as email
      from public.signing_records s
      join auth.users x on x.email is not null and (x.id = s.user_id or x.id in (select m.user_id from public.workspace_members m where m.workspace_id = s.workspace_id and m.role = 'owner'))
     where s.kind in ('autopilot_signed', 'autopilot_revoked') and s.recorded_at > now() - interval '7 days' and (p_ws is null or s.workspace_id = p_ws)
       and coalesce(s.client ->> 'backfilled', '') <> 'true'
  )
  select to_jsonb(s) - 'seq', p.email
    from (select distinct seq, id, email from people) p join public.signing_records s on s.seq = p.seq
   where not exists (select 1 from public.signing_records d where d.kind = 'receipt_sent' and d.ref = p.id and d.email = p.email and d.terms ->> 'delivered' = 'true')
     and (select count(*) from public.signing_records d where d.kind = 'receipt_sent' and d.ref = p.id and d.email = p.email) < 3
   order by s.seq, p.email limit greatest(1, least(coalesce(p_limit, 20), 100));
$$;
revoke execute on function public.signing_receipts_due(uuid, int) from public, anon, authenticated;
grant execute on function public.signing_receipts_due(uuid, int) to service_role;

/** The server says what happened to a receipt: who it went to, whether the mail provider took it, and its reference. */
create or replace function public.signing_receipt(p_record uuid, p_email text, p_delivered boolean, p_detail text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare s public.signing_records; r public.signing_records;
begin
  select * into s from public.signing_records where id = p_record and kind in ('autopilot_signed', 'autopilot_revoked');
  if s.id is null then raise exception 'No such signing record.'; end if;
  r := public.signing_record_write('receipt_sent', s.workspace_id, s.grant_id, s.id, null, left(p_email, 200), null, null, clock_timestamp(), null, null, s.version,
    case when coalesce(p_delivered, false) then 'A copy of this record, with its seal, was emailed.' else 'Emailing a copy of this record failed.' end,
    jsonb_strip_nulls(jsonb_build_object('delivered', coalesce(p_delivered, false), 'detail', left(p_detail, 300), 'of_seal', s.seal)), '{}'::jsonb, '{}'::jsonb);
  return r.id;
end $$;
revoke execute on function public.signing_receipt(uuid, text, boolean, text) from public, anon, authenticated;
grant execute on function public.signing_receipt(uuid, text, boolean, text) to service_role;

/* ------------------------------ grants signed before this ------------------------------ */

/* A grant signed before records existed gets one now, from what its row already holds (name, time, IP, browser, version,
   scope, caps), marked as written afterwards so nobody mistakes it for a record made at signing. */
do $backfill$
declare g public.autopilot_grants;
begin
  for g in select a.* from public.autopilot_grants a where not exists (select 1 from public.signing_records s where s.grant_id = a.id and s.kind = 'autopilot_signed') order by a.signed_at loop
    perform public.signing_record_write('autopilot_signed', g.workspace_id, g.id, null, g.granted_by, null, g.signer_name, g.signer_title, g.signed_at, g.ip, g.user_agent, g.terms_version,
      public.autopilot_statement('en'),
      jsonb_build_object('scope', g.scope, 'cap_per_filing', g.cap_per_filing, 'cap_monthly', g.cap_monthly, 'expires_at', public.signing_utc(g.expires_at), 'box_ticked', true),
      jsonb_build_object('kind', g.signature_kind),
      jsonb_build_object('backfilled', true, 'note', 'Written from the grant''s own row after signing records were added; the screen''s part was not recorded at signing.'));
    update public.workspaces w set state = jsonb_set(w.state, '{controls,autopilot}', public.autopilot_mirror(g))
     where w.id = g.workspace_id and w.state -> 'controls' -> 'autopilot' ->> 'id' = g.id::text;
  end loop;
end $backfill$;
