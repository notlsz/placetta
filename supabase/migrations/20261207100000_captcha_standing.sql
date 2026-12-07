-- "Do every human check for me for 30 days" (2026-12-07, the founder: "add a way for user to select and submit a
-- choice/button that allows odelia to conduct all captcha on behalf of the user for one month").
--
-- What it is: one standing answer for the whole workspace. For 30 days, when any agency's site asks to prove a person is
-- there, a person on Placetta's team does it in Odelia's live browser (human_checks, as the per-agency "team" answer
-- already works) and she carries on; the owner isn't asked site by site.
-- What it is not: software answering the check. Placetta never solves or bypasses a CAPTCHA by itself: no solver, no
-- auto-solve, no evasion. An agency puts the check there to know a person is present, and a person is.
--
--   scope     every agency site, unless the owner already gave that site its own answer ("I'll do it", "another way")
--   length    30 days from the tap, never more; it ends by itself, and the owner can end it sooner in Settings
--   who       an owner turns it on or off; every change is in the audit trail
--   the rest  codes sent to the owner, payments, signatures, ID checks and SSN lines stay the owner's (guards.ts staffMay)
-- RLS is on. Safe to run twice.

create table if not exists public.captcha_standing (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  choice text not null default 'team' check (choice in ('team')),
  set_by uuid references auth.users(id) on delete set null,
  set_at timestamptz not null default now(),
  until timestamptz not null,
  ended_at timestamptz,
  check (until > set_at and until <= set_at + interval '31 days')
);
comment on table public.captcha_standing is 'A workspace''s standing answer for every agency site''s human check: Placetta''s team does it, for at most 30 days from set_at. Written by captcha_standing_set (an owner) and the file function (the same owner''s tap on a filing).';
alter table public.captcha_standing enable row level security;
revoke all on public.captcha_standing from public, anon, authenticated;
drop policy if exists "members see the standing human-check answer" on public.captcha_standing;
create policy "members see the standing human-check answer" on public.captcha_standing for select to authenticated using (public.is_member(workspace_id));
grant select on public.captcha_standing to authenticated;

-- The answer in force for a workspace right now, or null.
create or replace function public.captcha_standing_now(ws uuid) returns text
language sql stable security definer set search_path = '' as $$
  select s.choice from public.captcha_standing s where s.workspace_id = ws and s.ended_at is null and s.until > now()
$$;
revoke execute on function public.captcha_standing_now(uuid) from public, anon, authenticated;
grant execute on function public.captcha_standing_now(uuid) to service_role;

-- An owner turns it on (30 days from now) or off.
create or replace function public.captcha_standing_set(ws uuid, p_on boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); t timestamptz;
begin
  if uid is null or not public.is_owner(ws) then raise exception 'Only an owner of this workspace can change this.' using errcode = '42501'; end if;
  if coalesce(p_on, false) then
    t := now() + interval '30 days';
    insert into public.captcha_standing (workspace_id, choice, set_by, set_at, until, ended_at) values (ws, 'team', uid, now(), t, null)
      on conflict (workspace_id) do update set choice = 'team', set_by = excluded.set_by, set_at = excluded.set_at, until = excluded.until, ended_at = null;
    insert into public.audit_log (workspace_id, actor, actor_id, action, object)
      values (ws, 'you', uid, jsonb_build_object('en', 'Asked Placetta''s team to do every human check for 30 days', 'zh', '请快哉团队在 30 天内代为完成所有真人验证'),
              jsonb_build_object('en', 'Until ' || to_char(t at time zone 'UTC', 'YYYY-MM-DD'), 'zh', '至 ' || to_char(t at time zone 'UTC', 'YYYY-MM-DD')));
    return jsonb_build_object('on', true, 'until', t);
  end if;
  update public.captcha_standing set ended_at = now() where workspace_id = ws and ended_at is null and until > now();
  if found then
    insert into public.audit_log (workspace_id, actor, actor_id, action, object)
      values (ws, 'you', uid, jsonb_build_object('en', 'Stopped the 30-day human-check arrangement', 'zh', '停止了 30 天真人验证代办'),
              jsonb_build_object('en', 'Human checks', 'zh', '真人验证'));
  end if;
  return jsonb_build_object('on', false);
end $$;
revoke execute on function public.captcha_standing_set(uuid, boolean) from public, anon;
grant execute on function public.captcha_standing_set(uuid, boolean) to authenticated;

-- The portal worker's question (worker/filer/src/run.ts captchaChoice): the site's own answer when the owner gave one,
-- and where they gave none (or "ask each time") the standing answer while it is in force.
create or replace function public.filer_captcha_choice(p_filing uuid, p_host text) returns text
language plpgsql stable security definer set search_path = '' as $$
declare f public.filings; c text; st text;
begin
  select * into f from public.filings where id = p_filing;
  if f.id is null or f.agent_state is null then raise exception 'filing_not_given_to_agent'; end if;
  if not public.filer_run_ok(p_filing) then raise exception 'run_token_invalid'; end if;
  select choice into c from public.captcha_preferences where workspace_id = f.workspace_id and host = lower(p_host);
  if c is null or c = 'ask' then
    st := public.captcha_standing_now(f.workspace_id);
    if st is not null then return st; end if;
  end if;
  return c;
end $$;
