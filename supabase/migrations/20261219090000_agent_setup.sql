-- Agents set up the business's account (the founder, 2026-12-19: "Build it"; src/agentSetup.ts, docs/AGENT-COMMERCE.md).
-- An AI agent's setup_account (MCP) or POST /v1/setup (Partner API) builds the plan the way the app's first screen does
-- and keeps it here as a pending start, channel 'agent', handle 'mail:<the owner's email>'. Placetta emails the owner
-- the signed link (supabase/functions/_shared/agent_setup.ts); the agent never sees it. Claiming it is the owner's
-- approval: they must be signed in with that same email, and they tick the Terms and grant the Filing Authorization
-- on the claim screen, as with a texted plan. No phone is linked. Safe to run twice.

alter table public.text_starts add column if not exists agent text check (agent is null or char_length(agent) <= 120);

alter table public.text_starts drop constraint if exists text_starts_channel_check;
alter table public.text_starts add constraint text_starts_channel_check check (channel in ('sms', 'imessage', 'whatsapp', 'wechat', 'agent'));
alter table public.text_starts drop constraint if exists text_starts_handle_check;
alter table public.text_starts add constraint text_starts_handle_check check (
  handle ~ '^\+[1-9][0-9]{7,14}$' or handle ~ '^wx:[A-Za-z0-9_-]{6,64}$'
  or (channel = 'agent' and handle ~ '^mail:[^@\s<>"]{1,64}@[^@\s<>"]+\.[a-z]{2,}$' and char_length(handle) <= 210));

-- The owner's address, masked, for the screen before sign-in: "j•••@example.com".
create or replace function public.text_start_mask(p_mail text) returns text
language sql immutable set search_path = '' as $$
  select left(split_part(p_mail, '@', 1), 1) || '•••@' || split_part(p_mail, '@', 2)
$$;

create or replace function public.text_start_peek(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_id text; r public.text_starts;
begin
  v_id := public.text_start_verify(p_token);
  if v_id is null then
    if btrim(coalesce(p_token, '')) ~ '^[A-Za-z0-9]{10}\.[0-9]{9,11}\.' and exists (select 1 from public.text_starts s where s.id = split_part(btrim(p_token), '.', 1) and s.expires_at <= now())
      then return jsonb_build_object('status', 'expired'); end if;
    return jsonb_build_object('status', 'invalid');
  end if;
  select * into r from public.text_starts s where s.id = v_id;
  return jsonb_build_object('status', case when r.claimed_at is not null then 'used' when r.expires_at <= now() then 'expired' else 'ok' end,
    'what', r.what, 'place', r.place, 'place_zh', r.place_zh, 'permits', r.permits, 'lang', r.lang, 'channel', r.channel,
    'phone_last4', case when r.handle like '+%' then right(r.handle, 4) end, 'expires_at', r.expires_at,
    -- an agent's setup: who set it up, and the address it was sent to (masked), which is the one that may approve it
    'agent', case when r.channel = 'agent' then coalesce(r.agent, '') end,
    'email_hint', case when r.channel = 'agent' then public.text_start_mask(substr(r.handle, 6)) end,
    'workspace_id', case when r.claimed_by is not null and r.claimed_by = auth.uid() then r.workspace_id end);
end $$;

-- As 20261018090100_text_start.sql, with an agent's setup: only the person signed in with the address it was sent to
-- may claim it (start_email otherwise), and there is no phone to link.
create or replace function public.text_start_claim(p_token text, p_link_phone boolean default true) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); v_id text; r public.text_starts; wid uuid; phone text := 'none'; l public.phone_links; stopped boolean; me text;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if not public.mfa_ok() then raise exception 'mfa_required'; end if;
  v_id := public.text_start_verify(p_token);
  if v_id is null then
    if exists (select 1 from public.text_starts s where s.id = split_part(btrim(coalesce(p_token, '')), '.', 1) and s.expires_at <= now()) then raise exception 'start_expired'; end if;
    raise exception 'start_invalid';
  end if;
  select * into r from public.text_starts s where s.id = v_id for update;
  if r.claimed_at is not null then raise exception 'start_used'; end if;
  if r.expires_at <= now() then raise exception 'start_expired'; end if;
  if r.channel = 'agent' then
    select lower(u.email) into me from auth.users u where u.id = uid;
    if me is null or me <> lower(substr(r.handle, 6)) then raise exception 'start_email'; end if;
  end if;

  wid := public.create_workspace(r.name, r.state, true);

  if r.channel not in ('wechat', 'agent') then
    select * into l from public.phone_links pl where pl.user_id = uid;
    if not coalesce(p_link_phone, false) then phone := 'declined';
    elsif not public.pin_ok() then phone := 'pin_required';
    elsif exists (select 1 from public.phone_links pl where pl.number = r.handle and pl.verified_at is not null and pl.user_id <> uid) then phone := 'taken';
    elsif l.user_id is not null and l.verified_at is not null and l.number <> r.handle then phone := 'kept';
    else
      stopped := exists (select 1 from public.odelia_strangers s where s.number = r.handle and s.opted_out_at is not null);
      insert into public.phone_links as pl (user_id, number, verified_at, tz, lang, last_workspace_id, line, via, wa_last_in, opted_out_at)
      values (uid, r.handle, now(), coalesce(public.phone_tz(r.tz), 'America/Los_Angeles'), r.lang, wid, r.line,
              case when r.channel = 'whatsapp' then 'whatsapp' end, case when r.channel = 'whatsapp' then r.last_in_at end,
              case when stopped then now() end)
      on conflict (user_id) do update set
        number = excluded.number,
        verified_at = coalesce(pl.verified_at, excluded.verified_at),
        tz = case when pl.verified_at is null then excluded.tz else pl.tz end,
        lang = case when pl.verified_at is null then excluded.lang else pl.lang end,
        last_workspace_id = excluded.last_workspace_id,
        line = coalesce(excluded.line, pl.line),
        via = excluded.via, wa_last_in = coalesce(excluded.wa_last_in, pl.wa_last_in),
        opted_out_at = case when stopped then coalesce(pl.opted_out_at, now()) else pl.opted_out_at end,
        last_error = null, updated_at = now();
      update public.phone_codes set expires_at = least(expires_at, now()) where user_id = uid and purpose in ('link', 'link_in') and used_at is null;
      phone := 'linked';
    end if;
  end if;

  update public.text_starts set claimed_at = now(), claimed_by = uid, workspace_id = wid, phone_result = phone where id = r.id;
  insert into public.audit_log(workspace_id, actor, actor_id, action, object)
  values (wid, 'you', uid,
    case when r.channel = 'agent' then
      jsonb_build_object('en', 'Approved the plan ' || coalesce(nullif(r.agent, ''), 'an AI agent') || ' set up',
                         'zh', '批准了' || coalesce(nullif(r.agent, ''), 'AI 代理') || '设置的计划')
    else
      jsonb_build_object('en', 'Opened the plan Odelia texted' || case when phone = 'linked' then ' and linked the phone it went to' else '' end,
                         'zh', '打开了 Odelia 发来的计划' || case when phone = 'linked' then '，并关联了收到它的手机' else '' end)
    end,
    jsonb_build_object('en', r.what || ' in ' || r.place, 'zh', coalesce(r.place_zh, r.place) || r.what));
  return jsonb_build_object('workspace_id', wid, 'phone', phone, 'number', case when phone in ('linked', 'kept', 'taken') then r.handle end);
end $$;

revoke execute on function public.text_start_peek(text), public.text_start_claim(text, boolean), public.text_start_mask(text) from public, anon, authenticated;
grant execute on function public.text_start_peek(text) to anon, authenticated;
grant execute on function public.text_start_claim(text, boolean) to authenticated;
grant execute on function public.text_start_mask(text) to service_role;
