-- Early access (the founder, 2026-12-05, with Abridge's screen beside ours: "Thanks for your interest! Abridge is
-- currently in early access. If you have a promotional code, enter it below to skip the line and get started today!
-- ... Don't have an access code? Join the Waitlist"). A new person, after the email link, redeems an access code or
-- joins the waitlist before starting a workspace (src/cloud/EarlyAccess.tsx). Never asked: anyone already on a
-- workspace, anyone with an open invite, Placetta's staff, anyone let in from the waitlist.
--
-- Off until the founder turns it on, one line:     update public.app_settings set early_access = true where id;
-- Codes (staff, signed in with two steps):          select * from public.make_access_codes(10, 1, 'December launch');
-- Let someone in from the waitlist (staff):        select public.let_in('person@example.com');
-- Who is waiting:                                  select email, at, note from public.waitlist where let_in_at is null order by at;
-- Safe to run twice.

alter table public.app_settings add column if not exists early_access boolean not null default false;

create table if not exists public.access_codes (
  code text primary key check (code ~ '^[A-Z0-9]{3,12}(-[A-Z0-9]{3,12}){0,3}$'),
  max_uses int not null default 1 check (max_uses between 1 and 100000),
  uses int not null default 0 check (uses >= 0 and uses <= max_uses),
  note text check (char_length(note) <= 200),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);
create table if not exists public.access_grants (
  user_id uuid primary key references auth.users(id) on delete cascade,
  code text references public.access_codes(code) on delete set null,
  at timestamptz not null default now()
);
create table if not exists public.waitlist (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null check (email = lower(email)),
  note text check (char_length(note) <= 500),
  lang text not null default 'en' check (lang in ('en', 'zh')),
  at timestamptz not null default now(),
  let_in_at timestamptz
);
create index if not exists waitlist_waiting on public.waitlist (at) where let_in_at is null;
-- wrong codes, to stop guessing: ten an hour per person
create table if not exists public.access_code_tries (user_id uuid not null references auth.users(id) on delete cascade, at timestamptz not null default now());
create index if not exists access_code_tries_user on public.access_code_tries (user_id, at);
create index if not exists access_grants_code on public.access_grants (code);
create index if not exists access_codes_created_by on public.access_codes (created_by);

alter table public.access_codes enable row level security;
alter table public.access_grants enable row level security;
alter table public.waitlist enable row level security;
alter table public.access_code_tries enable row level security;
revoke all on public.access_codes, public.access_grants, public.waitlist, public.access_code_tries from public, anon, authenticated;

create or replace function public.early_access_on() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select s.early_access from public.app_settings s where s.id), false);
$$;
revoke execute on function public.early_access_on() from public, anon;
grant execute on function public.early_access_on() to authenticated, service_role;

/* Whether this person may start a workspace: early access is off, or they're already on a workspace, have an open
   invite, are on the staff list with a proven email, redeemed a code, or were let in from the waitlist. */
create or replace function public.may_start(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select not public.early_access_on()
      or exists (select 1 from public.workspace_members m where m.user_id = uid)
      or exists (select 1 from public.access_grants g where g.user_id = uid)
      or exists (select 1 from public.waitlist w where w.user_id = uid and w.let_in_at is not null)
      or exists (select 1 from auth.users u join public.staff_emails s on s.email = lower(u.email) where u.id = uid and public.email_proven(uid))
      or exists (select 1 from auth.users u join public.workspace_invites i on i.email = lower(u.email)
                 where u.id = uid and i.accepted_at is null and i.revoked_at is null and i.expires_at > now());
$$;
revoke execute on function public.may_start(uuid) from public, anon, authenticated;
grant execute on function public.may_start(uuid) to service_role;

/* What the screen after the email link needs: may this person start, and are they already waiting. */
create or replace function public.access_status() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  return jsonb_build_object('open', public.may_start(auth.uid()),
    'waitlisted', exists (select 1 from public.waitlist w where w.user_id = auth.uid() and w.let_in_at is null));
end $$;
revoke execute on function public.access_status() from public, anon;
grant execute on function public.access_status() to authenticated;

/* An access code: case and spaces don't matter; each code has a number of uses and may run out or expire. A wrong code
   is counted, and after ten in an hour the next ones aren't checked. Redeeming twice is fine. */
create or replace function public.redeem_access_code(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); c text := upper(regexp_replace(coalesce(p_code, ''), '\s+', '', 'g')); hit text;
begin
  if uid is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  if exists (select 1 from public.access_grants g where g.user_id = uid) then return jsonb_build_object('ok', true); end if;
  if (select count(*) from public.access_code_tries t where t.user_id = uid and t.at > now() - interval '1 hour') >= 10 then
    return jsonb_build_object('ok', false, 'reason', 'too_many');
  end if;
  update public.access_codes a set uses = a.uses + 1
    where a.code = c and a.uses < a.max_uses and (a.expires_at is null or a.expires_at > now())
    returning a.code into hit;
  if hit is null then
    insert into public.access_code_tries (user_id) values (uid);
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;
  insert into public.access_grants (user_id, code) values (uid, hit) on conflict (user_id) do nothing;
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.redeem_access_code(text) from public, anon;
grant execute on function public.redeem_access_code(text) to authenticated;

/* The waitlist: the person's own email from their sign-in, an optional note, the language to write to them in. Joining
   again keeps their place. Returns how many are ahead of them. */
create or replace function public.join_waitlist(p_note text, p_lang text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); since timestamptz;
begin
  if uid is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  insert into public.waitlist (user_id, email, note, lang)
    select uid, lower(u.email), left(nullif(trim(coalesce(p_note, '')), ''), 500), case when p_lang = 'zh' then 'zh' else 'en' end
    from auth.users u where u.id = uid and u.email is not null
  on conflict (user_id) do update set note = coalesce(excluded.note, public.waitlist.note), lang = excluded.lang;
  select w.at into since from public.waitlist w where w.user_id = uid;
  return jsonb_build_object('ok', since is not null,
    'ahead', (select count(*) from public.waitlist w where w.let_in_at is null and w.at < since));
end $$;
revoke execute on function public.join_waitlist(text, text) from public, anon;
grant execute on function public.join_waitlist(text, text) to authenticated;

/* Staff: make codes ("PLC-7K2Q-M4XD"), each good for p_max_uses sign-ups. */
create or replace function public.make_access_codes(n int, p_max_uses int default 1, p_note text default null) returns setof text
language plpgsql security definer set search_path = '' as $$
declare c text; i int := 0;
begin
  if not public.is_staff() then raise exception 'Staff only.' using errcode = '42501'; end if;
  if n is null or n < 1 or n > 500 then raise exception 'Make between 1 and 500 codes at a time.'; end if;
  while i < n loop
    c := 'PLC-' || upper(substr(md5(pg_catalog.gen_random_uuid()::text), 1, 4)) || '-' || upper(substr(md5(pg_catalog.gen_random_uuid()::text), 1, 4));
    insert into public.access_codes (code, max_uses, note, created_by) values (c, greatest(1, coalesce(p_max_uses, 1)), left(p_note, 200), auth.uid())
      on conflict (code) do nothing;
    if found then i := i + 1; return next c; end if;
  end loop;
end $$;
revoke execute on function public.make_access_codes(int, int, text) from public, anon;
grant execute on function public.make_access_codes(int, int, text) to authenticated;

/* Staff: let someone in from the waitlist by their email. */
create or replace function public.let_in(p_email text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Staff only.' using errcode = '42501'; end if;
  update public.waitlist w set let_in_at = now() where w.email = lower(trim(p_email)) and w.let_in_at is null;
  return found;
end $$;
revoke execute on function public.let_in(text) from public, anon;
grant execute on function public.let_in(text) to authenticated;

/* The workspace itself: as 20261005040308_placetta_app.sql makes it, with one line more. While early access is on, a
   new person starts one only after a code or the waitlist (the screen is the app's; this is what holds). */
create or replace function public.create_workspace(p_name text, p_state jsonb, p_authorized boolean) returns uuid
language plpgsql security definer set search_path = '' as $$
declare wid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if not public.may_start(auth.uid()) then raise exception 'Placetta is in early access: redeem an access code or join the waitlist first.' using hint = 'early_access'; end if;
  if not coalesce(p_authorized, false) then raise exception 'Authorize Placetta to prepare and submit the filings you approve first.'; end if;
  if (select count(*) from public.workspace_members where user_id = auth.uid()) >= 20 then raise exception 'Too many workspaces on this account.'; end if;
  insert into public.workspaces(name, state, authorized_at, authorized_by, created_by)
  values (left(trim(p_name), 120), coalesce(p_state, '{}'::jsonb), now(), auth.uid(), auth.uid())
  returning id into wid;
  insert into public.workspace_members(workspace_id, user_id, role) values (wid, auth.uid(), 'owner');
  insert into public.billing(workspace_id) values (wid);
  insert into public.audit_log(workspace_id, actor, actor_id, action, object)
  values (wid, 'you', auth.uid(),
    '{"en": "Created the workspace and authorized Placetta to prepare and submit the filings you approve", "zh": "创建工作区，并授权快哉准备和提交您批准的申请"}'::jsonb,
    jsonb_build_object('en', left(trim(p_name), 120), 'zh', left(trim(p_name), 120)));
  return wid;
end $$;
