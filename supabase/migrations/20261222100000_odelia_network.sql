-- Odelia Network: two businesses connect, and their Odelias work together (src/OdeliaNetwork.tsx, src/live.ts
-- connected_odelias and ask_connected_odelia, src/cloud/networkApi.ts).
--
-- Copied from Muse Network: "Connect with someone you trust and your Muses can work together. By default, Muse can
-- coordinate shared plans and asks for your approval before sharing other private information." Here the people are a
-- franchisee and its franchisor, a tenant and its landlord, a brand and its operator, two partners opening a store.
--
-- The rules, enforced here and tested in supabase/tests/odelia_network.sql:
--   * An owner shares a link; an owner of another workspace opens it, and the two are connected. The token is 48
--     random hex characters, shown once, kept only as its SHA-256, used once, and dead after 7 days.
--   * Connected, each Odelia reads the other's shared plan: each store's name, address and stage, and each license's
--     name, agency, status and dates. It is cut by trust_clean (the status pages' cutter) with numbers and documents
--     off, so fees, form answers, people, files, logins and chats never get in. An owner turns sharing off in one tap,
--     and the plan is gone from the database at once.
--   * Anything else is asked for, never read: an ask lands in the other workspace, and only an owner there shares an
--     answer or declines it. Asks are limited per workspace per day.
--   * Either owner disconnects in one tap; from then on neither side reads anything of the other's.
--   * Nobody reads these tables from the app: everything goes through the functions below, and every change goes in
--     both workspaces' audit trails.

create table if not exists public.odelia_network_settings (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  share_plans boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.odelia_network_settings enable row level security;
revoke all on public.odelia_network_settings from public, anon, authenticated;

create table if not exists public.odelia_invites (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  prefix text not null check (prefix ~ '^[0-9a-f]{8}$'),
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  created_by uuid,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  used_by uuid references public.workspaces(id) on delete set null,
  revoked_at timestamptz
);
create index if not exists odelia_invites_ws on public.odelia_invites(workspace_id, created_at desc);
alter table public.odelia_invites enable row level security;
revoke all on public.odelia_invites from public, anon, authenticated;

create table if not exists public.odelia_links (
  id uuid primary key default gen_random_uuid(),
  a_ws uuid not null references public.workspaces(id) on delete cascade,
  b_ws uuid not null references public.workspaces(id) on delete cascade,
  created_at timestamptz not null default now(),
  created_by uuid,
  revoked_at timestamptz,
  check (a_ws <> b_ws)
);
create unique index if not exists odelia_links_pair on public.odelia_links(least(a_ws, b_ws), greatest(a_ws, b_ws)) where revoked_at is null;
create index if not exists odelia_links_a on public.odelia_links(a_ws) where revoked_at is null;
create index if not exists odelia_links_b on public.odelia_links(b_ws) where revoked_at is null;
alter table public.odelia_links enable row level security;
revoke all on public.odelia_links from public, anon, authenticated;

create table if not exists public.odelia_plans (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  plan jsonb not null default '{}'::jsonb check (octet_length(plan::text) <= 400000),
  updated_at timestamptz not null default now()
);
alter table public.odelia_plans enable row level security;
revoke all on public.odelia_plans from public, anon, authenticated;

create table if not exists public.odelia_asks (
  id uuid primary key default gen_random_uuid(),
  link_id uuid not null references public.odelia_links(id) on delete cascade,
  from_ws uuid not null references public.workspaces(id) on delete cascade,
  to_ws uuid not null references public.workspaces(id) on delete cascade,
  body text not null check (length(btrim(body)) between 1 and 600),
  asked_by uuid,
  status text not null default 'open' check (status in ('open', 'shared', 'declined')),
  reply text not null default '' check (length(reply) <= 1000),
  created_at timestamptz not null default now(),
  closed_at timestamptz
);
create index if not exists odelia_asks_to on public.odelia_asks(to_ws, created_at desc);
create index if not exists odelia_asks_from on public.odelia_asks(from_ws, created_at desc);
alter table public.odelia_asks enable row level security;
revoke all on public.odelia_asks from public, anon, authenticated;

/* ------------------------------------------------------------------ helpers */

-- The live link between two workspaces, by its id, as seen from ws: null when ws isn't on it or it was disconnected.
create or replace function public.odelia_link_for(ws uuid, p_link uuid) returns public.odelia_links
language sql stable security definer set search_path = '' as $$
  select l.* from public.odelia_links l where l.id = p_link and l.revoked_at is null and ws in (l.a_ws, l.b_ws)
$$;
revoke execute on function public.odelia_link_for(uuid, uuid) from public, anon, authenticated;

create or replace function public.odelia_shares(ws uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select s.share_plans from public.odelia_network_settings s where s.workspace_id = ws), true)
$$;
revoke execute on function public.odelia_shares(uuid) from public, anon, authenticated;

create or replace function public.odelia_ws_name(ws uuid) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce(nullif(left(btrim(w.name), 120), ''), 'A Placetta business') from public.workspaces w where w.id = ws
$$;
revoke execute on function public.odelia_ws_name(uuid) from public, anon, authenticated;

-- A workspace's shared plan, cut down: at most 60 stores, each through trust_clean with numbers and documents off.
create or replace function public.odelia_plan_clean(p jsonb) returns jsonb
language plpgsql immutable set search_path = '' as $$
declare st jsonb := '[]'::jsonb; s jsonb; n int := 0;
  show constant jsonb := '{"name": true, "address": true, "agency": true, "expiry": true, "verified": true, "numbers": false, "docs": false}'::jsonb;
begin
  if jsonb_typeof(p -> 'stores') = 'array' then
    for s in select value from jsonb_array_elements(p -> 'stores') loop
      exit when n >= 60;
      continue when jsonb_typeof(s) <> 'object';
      st := st || jsonb_build_array(public.trust_clean(s, show));
      n := n + 1;
    end loop;
  end if;
  return jsonb_build_object('stores', st);
end $$;
revoke execute on function public.odelia_plan_clean(jsonb) from public, anon, authenticated;

create or replace function public.odelia_can_ask(ws uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.workspace_members m where m.workspace_id = ws and m.user_id = auth.uid() and m.role in ('owner', 'admin', 'member'))
$$;
revoke execute on function public.odelia_can_ask(uuid) from public, anon, authenticated;

/* ------------------------------------------------------------------ connecting */

create or replace function public.odelia_net_invite(ws uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare k text; pre text; iid uuid; exp timestamptz := now() + interval '7 days';
begin
  if not public.is_owner(ws) or not public.mfa_ok() then raise exception 'Only an owner of this workspace can share a link to connect.' using errcode = '42501'; end if;
  if (select count(*) from public.odelia_invites i where i.workspace_id = ws and i.used_at is null and i.revoked_at is null and i.expires_at > now()) >= 10 then
    raise exception 'Up to 10 open links at a time. Cancel one first.';
  end if;
  loop
    k := encode(extensions.gen_random_bytes(24), 'hex');
    exit when not exists (select 1 from public.odelia_invites i where i.token_hash = encode(extensions.digest(k, 'sha256'), 'hex'));
  end loop;
  pre := left(k, 8);
  insert into public.odelia_invites (workspace_id, prefix, token_hash, created_by, expires_at)
  values (ws, pre, encode(extensions.digest(k, 'sha256'), 'hex'), auth.uid(), exp) returning id into iid;
  insert into public.audit_log (workspace_id, actor, actor_id, action, object)
  values (ws, 'you', auth.uid(), jsonb_build_object('en', 'Shared a link to connect Odelia', 'zh', '分享了 Odelia 连接链接'), jsonb_build_object('en', 'Odelia Network (' || pre || ')', 'zh', 'Odelia 网络（' || pre || '）'));
  return jsonb_build_object('id', iid, 'prefix', pre, 'token', k, 'expires_at', exp);
end $$;

create or replace function public.odelia_net_revoke_invite(p_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare i public.odelia_invites;
begin
  select * into i from public.odelia_invites x where x.id = p_id;
  if i.id is null or not public.is_owner(i.workspace_id) then raise exception 'Only an owner of this workspace can cancel that link.' using errcode = '42501'; end if;
  update public.odelia_invites set revoked_at = coalesce(revoked_at, now()) where id = p_id;
  return true;
end $$;

-- Opening a link: an owner of the workspace that opens it connects the two. Unknown, used, cancelled and expired
-- tokens get the same answer.
create or replace function public.odelia_net_accept(ws uuid, p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare i public.odelia_invites; lid uuid; them text; us text;
begin
  if not public.is_owner(ws) or not public.mfa_ok() then raise exception 'Only an owner of this workspace can connect it.' using errcode = '42501'; end if;
  if not public.rate_hit('odelia_accept:' || auth.uid(), 10, 3600) then raise exception 'Too many tries. Try again in an hour.' using errcode = '54000'; end if;
  if coalesce(p_token, '') !~ '^[0-9a-f]{48}$' then raise exception 'That link doesn''t work. Ask for a new one.' using errcode = 'P0002'; end if;
  select * into i from public.odelia_invites x where x.token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex') for update;
  if i.id is null or i.used_at is not null or i.revoked_at is not null or i.expires_at <= now() then
    raise exception 'That link doesn''t work. Ask for a new one.' using errcode = 'P0002';
  end if;
  if i.workspace_id = ws then raise exception 'That link is your own. Send it to the business you want to connect with.' using errcode = '22023'; end if;
  select l.id into lid from public.odelia_links l where l.revoked_at is null and least(l.a_ws, l.b_ws) = least(i.workspace_id, ws) and greatest(l.a_ws, l.b_ws) = greatest(i.workspace_id, ws);
  if lid is null then
    insert into public.odelia_links (a_ws, b_ws, created_by) values (i.workspace_id, ws, auth.uid()) returning id into lid;
  end if;
  update public.odelia_invites set used_at = now(), used_by = ws where id = i.id;
  them := public.odelia_ws_name(i.workspace_id); us := public.odelia_ws_name(ws);
  insert into public.updates (workspace_id, kind, title, body, dedupe) values
    (i.workspace_id, 'team', jsonb_build_object('en', 'Odelia is connected with ' || us, 'zh', 'Odelia 已与' || us || '连接'),
      jsonb_build_object('en', 'Your Odelias can coordinate shared plans. Anything else waits for an owner''s approval.', 'zh', '双方的 Odelia 可以协调共享计划，其他信息需所有者批准。'), 'odelia-link:' || lid),
    (ws, 'team', jsonb_build_object('en', 'Odelia is connected with ' || them, 'zh', 'Odelia 已与' || them || '连接'),
      jsonb_build_object('en', 'Your Odelias can coordinate shared plans. Anything else waits for an owner''s approval.', 'zh', '双方的 Odelia 可以协调共享计划，其他信息需所有者批准。'), 'odelia-link:' || lid)
  on conflict (workspace_id, dedupe) do nothing;
  insert into public.audit_log (workspace_id, actor, actor_id, action, object) values
    (i.workspace_id, 'you', null, jsonb_build_object('en', 'Connected Odelia', 'zh', '连接了 Odelia'), jsonb_build_object('en', us, 'zh', us)),
    (ws, 'you', auth.uid(), jsonb_build_object('en', 'Connected Odelia', 'zh', '连接了 Odelia'), jsonb_build_object('en', them, 'zh', them));
  return jsonb_build_object('link_id', lid, 'name', them);
end $$;

-- Who shared a link, so the person opening it sees who they'd connect with before they do. Signed in only, rate-limited;
-- an unknown, used, cancelled or expired link names nobody.
create or replace function public.odelia_net_peek(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare i public.odelia_invites;
begin
  if auth.uid() is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  if not public.rate_hit('odelia_peek:' || auth.uid(), 30, 3600) then raise exception 'Too many tries. Try again in an hour.' using errcode = '54000'; end if;
  if coalesce(p_token, '') !~ '^[0-9a-f]{48}$' then return jsonb_build_object('status', 'gone'); end if;
  select * into i from public.odelia_invites x where x.token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex');
  if i.id is null or i.used_at is not null or i.revoked_at is not null or i.expires_at <= now() then return jsonb_build_object('status', 'gone'); end if;
  return jsonb_build_object('status', 'ok', 'name', public.odelia_ws_name(i.workspace_id));
end $$;

create or replace function public.odelia_net_disconnect(p_link uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare l public.odelia_links; me uuid; other uuid;
begin
  select * into l from public.odelia_links x where x.id = p_link and x.revoked_at is null;
  if l.id is null then return false; end if;
  if public.is_owner(l.a_ws) and public.mfa_ok() then me := l.a_ws; other := l.b_ws;
  elsif public.is_owner(l.b_ws) and public.mfa_ok() then me := l.b_ws; other := l.a_ws;
  else raise exception 'Only an owner can disconnect.' using errcode = '42501'; end if;
  update public.odelia_links set revoked_at = now() where id = p_link;
  update public.odelia_asks set status = 'declined', closed_at = now() where link_id = p_link and status = 'open';
  insert into public.updates (workspace_id, kind, title, body, dedupe) values
    (other, 'team', jsonb_build_object('en', public.odelia_ws_name(me) || ' disconnected from Odelia Network', 'zh', public.odelia_ws_name(me) || ' 已断开 Odelia 网络连接'),
      jsonb_build_object('en', 'Neither Odelia reads anything of the other''s now.', 'zh', '双方的 Odelia 不再读取对方的任何信息。'), 'odelia-unlink:' || p_link)
  on conflict (workspace_id, dedupe) do nothing;
  insert into public.audit_log (workspace_id, actor, actor_id, action, object) values
    (me, 'you', auth.uid(), jsonb_build_object('en', 'Disconnected Odelia', 'zh', '断开了 Odelia 连接'), jsonb_build_object('en', public.odelia_ws_name(other), 'zh', public.odelia_ws_name(other))),
    (other, 'you', null, jsonb_build_object('en', 'Disconnected Odelia', 'zh', '断开了 Odelia 连接'), jsonb_build_object('en', public.odelia_ws_name(me), 'zh', public.odelia_ws_name(me)));
  return true;
end $$;

create or replace function public.odelia_net_settings(ws uuid, p_share_plans boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_owner(ws) or not public.mfa_ok() then raise exception 'Only an owner can change what Odelia shares.' using errcode = '42501'; end if;
  insert into public.odelia_network_settings (workspace_id, share_plans, updated_at) values (ws, coalesce(p_share_plans, true), now())
  on conflict (workspace_id) do update set share_plans = excluded.share_plans, updated_at = now();
  -- off: the plan leaves the database now, not at the next sync
  if not coalesce(p_share_plans, true) then delete from public.odelia_plans where workspace_id = ws; end if;
  insert into public.audit_log (workspace_id, actor, actor_id, action, object)
  values (ws, 'you', auth.uid(), case when coalesce(p_share_plans, true) then jsonb_build_object('en', 'Turned on sharing plans with connected Odelias', 'zh', '开启了与已连接 Odelia 共享计划')
    else jsonb_build_object('en', 'Turned off sharing plans with connected Odelias', 'zh', '关闭了与已连接 Odelia 共享计划') end, jsonb_build_object('en', 'Odelia Network', 'zh', 'Odelia 网络'));
  return coalesce(p_share_plans, true);
end $$;

-- The app writes the workspace's plan as it changes (src/OdeliaNetwork.tsx NetworkSync); cut here before it's kept,
-- and only kept while sharing is on.
create or replace function public.odelia_net_publish(ws uuid, p_plan jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.odelia_can_ask(ws) then raise exception 'Only the business''s team can update its shared plan.' using errcode = '42501'; end if;
  if not public.odelia_shares(ws) then delete from public.odelia_plans where workspace_id = ws; return false; end if;
  insert into public.odelia_plans (workspace_id, plan, updated_at) values (ws, public.odelia_plan_clean(coalesce(p_plan, '{}'::jsonb)), now())
  on conflict (workspace_id) do update set plan = excluded.plan, updated_at = now();
  return true;
end $$;

/* ------------------------------------------------------------------ reading */

-- Everyone ws is connected with: their name, since when, whether they share their plan, and the plan if they do;
-- the asks between them (the last 20 each way).
create or replace function public.odelia_net_peers_of(ws uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  -- the other side is o.peer: a column named ws here would hide the argument ws inside every subquery
  select coalesce(jsonb_agg(p order by p ->> 'since' desc), '[]'::jsonb) from (
    select jsonb_build_object(
      'link_id', l.id, 'name', public.odelia_ws_name(o.peer), 'since', l.created_at,
      'sharing', public.odelia_shares(o.peer),
      'plan', case when public.odelia_shares(o.peer) then (select pl.plan from public.odelia_plans pl where pl.workspace_id = o.peer) end,
      'plan_at', case when public.odelia_shares(o.peer) then (select pl.updated_at from public.odelia_plans pl where pl.workspace_id = o.peer) end,
      'asked', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'body', a.body, 'status', a.status, 'reply', a.reply, 'at', a.created_at, 'closed_at', a.closed_at) order by a.created_at desc)
        from (select * from public.odelia_asks a where a.link_id = l.id and a.from_ws = ws order by a.created_at desc limit 20) a), '[]'::jsonb),
      'asks_in', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'body', a.body, 'status', a.status, 'reply', a.reply, 'at', a.created_at, 'closed_at', a.closed_at) order by a.created_at desc)
        from (select * from public.odelia_asks a where a.link_id = l.id and a.to_ws = ws order by a.created_at desc limit 20) a), '[]'::jsonb)) p
    from public.odelia_links l
    cross join lateral (select case when l.a_ws = ws then l.b_ws else l.a_ws end as peer) o
    where l.revoked_at is null and ws in (l.a_ws, l.b_ws)
  ) x
$$;
revoke execute on function public.odelia_net_peers_of(uuid) from public, anon, authenticated;

create or replace function public.odelia_net_list(ws uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_member(ws) then raise exception 'Not a member of this workspace.' using errcode = '42501'; end if;
  return jsonb_build_object(
    'share_plans', public.odelia_shares(ws),
    'peers', public.odelia_net_peers_of(ws),
    'invites', case when public.is_owner(ws) then coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'prefix', i.prefix, 'created_at', i.created_at, 'expires_at', i.expires_at) order by i.created_at desc)
      from public.odelia_invites i where i.workspace_id = ws and i.used_at is null and i.revoked_at is null and i.expires_at > now()), '[]'::jsonb) else '[]'::jsonb end);
end $$;

-- Odelia on the server (agent-run): the same, for the workspace the run is for.
create or replace function public.agent_odelia_peers(ws uuid) returns jsonb
language sql stable security definer set search_path = '' as $$ select public.odelia_net_peers_of(ws) $$;
revoke execute on function public.agent_odelia_peers(uuid) from public, anon, authenticated;
grant execute on function public.agent_odelia_peers(uuid) to service_role;

/* ------------------------------------------------------------------ asking */

-- An ask from ws's team (sent after an owner or member approved Odelia's draft in the app).
create or replace function public.odelia_net_ask(ws uuid, p_link uuid, p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare l public.odelia_links; other uuid; aid uuid; t text := left(btrim(coalesce(p_body, '')), 600);
begin
  if not public.odelia_can_ask(ws) then raise exception 'Only the business''s team can ask a connected Odelia.' using errcode = '42501'; end if;
  l := public.odelia_link_for(ws, p_link);
  if l.id is null then raise exception 'You''re not connected with that business any more.' using errcode = 'P0002'; end if;
  if length(t) = 0 then raise exception 'Say what to ask.' using errcode = '22023'; end if;
  if not public.rate_hit('odelia_ask:' || ws, 30, 86400) then raise exception 'Up to 30 asks a day to connected Odelias. Try again tomorrow.' using errcode = '54000'; end if;
  other := case when l.a_ws = ws then l.b_ws else l.a_ws end;
  insert into public.odelia_asks (link_id, from_ws, to_ws, body, asked_by) values (l.id, ws, other, t, auth.uid()) returning id into aid;
  insert into public.updates (workspace_id, kind, title, body, dedupe) values
    (other, 'team', jsonb_build_object('en', public.odelia_ws_name(ws) || '''s Odelia asks', 'zh', public.odelia_ws_name(ws) || ' 的 Odelia 提出请求'),
      jsonb_build_object('en', t || E'\n\nNothing was shared. Open Settings, Odelia Network to share an answer or decline.', 'zh', t || E'\n\n尚未共享任何内容。在“设置 > Odelia 网络”中回复或拒绝。'), 'odelia-ask:' || aid);
  insert into public.audit_log (workspace_id, actor, actor_id, action, object)
  values (ws, 'you', auth.uid(), jsonb_build_object('en', 'Asked a connected Odelia', 'zh', '向已连接的 Odelia 提出请求'), jsonb_build_object('en', public.odelia_ws_name(other) || ': ' || left(t, 120), 'zh', public.odelia_ws_name(other) || '：' || left(t, 120)));
  return jsonb_build_object('id', aid, 'to', public.odelia_ws_name(other));
end $$;

-- Only an owner of the workspace asked shares an answer or declines.
create or replace function public.odelia_net_answer(p_ask uuid, p_status text, p_reply text default '') returns boolean
language plpgsql security definer set search_path = '' as $$
declare a public.odelia_asks; r text := left(btrim(coalesce(p_reply, '')), 1000);
begin
  select * into a from public.odelia_asks x where x.id = p_ask for update;
  if a.id is null or not public.is_owner(a.to_ws) or not public.mfa_ok() then raise exception 'Only an owner can answer for this business.' using errcode = '42501'; end if;
  if a.status <> 'open' then return false; end if;
  if p_status not in ('shared', 'declined') then raise exception 'Share or decline.' using errcode = '22023'; end if;
  if p_status = 'shared' and length(r) = 0 then raise exception 'Write the answer to share.' using errcode = '22023'; end if;
  if public.odelia_link_for(a.to_ws, a.link_id) is null then raise exception 'You''re not connected with that business any more.' using errcode = 'P0002'; end if;
  update public.odelia_asks set status = p_status, reply = case when p_status = 'shared' then r else '' end, closed_at = now() where id = p_ask;
  insert into public.updates (workspace_id, kind, title, body, dedupe) values
    (a.from_ws, 'team', case when p_status = 'shared' then jsonb_build_object('en', public.odelia_ws_name(a.to_ws) || ' answered', 'zh', public.odelia_ws_name(a.to_ws) || ' 已回复')
      else jsonb_build_object('en', public.odelia_ws_name(a.to_ws) || ' declined to share', 'zh', public.odelia_ws_name(a.to_ws) || ' 拒绝共享') end,
      jsonb_build_object('en', 'You asked: ' || left(a.body, 300) || case when p_status = 'shared' then E'\n\n' || r else '' end, 'zh', '您的请求：' || left(a.body, 300) || case when p_status = 'shared' then E'\n\n' || r else '' end),
      'odelia-answer:' || a.id)
  on conflict (workspace_id, dedupe) do nothing;
  insert into public.audit_log (workspace_id, actor, actor_id, action, object)
  values (a.to_ws, 'you', auth.uid(), case when p_status = 'shared' then jsonb_build_object('en', 'Shared an answer with a connected Odelia', 'zh', '向已连接的 Odelia 共享了回复')
    else jsonb_build_object('en', 'Declined a connected Odelia''s ask', 'zh', '拒绝了已连接 Odelia 的请求') end, jsonb_build_object('en', public.odelia_ws_name(a.from_ws) || ': ' || left(a.body, 120), 'zh', public.odelia_ws_name(a.from_ws) || '：' || left(a.body, 120)));
  return true;
end $$;

revoke execute on function public.odelia_net_invite(uuid), public.odelia_net_revoke_invite(uuid), public.odelia_net_accept(uuid, text), public.odelia_net_disconnect(uuid),
  public.odelia_net_settings(uuid, boolean), public.odelia_net_publish(uuid, jsonb), public.odelia_net_list(uuid), public.odelia_net_ask(uuid, uuid, text),
  public.odelia_net_answer(uuid, text, text), public.odelia_net_peek(text) from public, anon;
grant execute on function public.odelia_net_invite(uuid), public.odelia_net_revoke_invite(uuid), public.odelia_net_accept(uuid, text), public.odelia_net_disconnect(uuid),
  public.odelia_net_settings(uuid, boolean), public.odelia_net_publish(uuid, jsonb), public.odelia_net_list(uuid), public.odelia_net_ask(uuid, uuid, text),
  public.odelia_net_answer(uuid, text, text), public.odelia_net_peek(text) to authenticated;
