-- A fee in another currency is never held to a cap in dollars (the bug hunt, 2026-12-07 13:40; the owner's yes to this
-- migration, 2026-12-07).
--
-- An application carries its fees' currency (`currency` in the workspace's stored application; USD when absent). The
-- app's own checks keep a fee in pounds, euros or Hong Kong dollars out of Autopilot and count it as over a business
-- rule's "fee over" amount (src/autopilot.ts, src/businessRules.ts), but the database's checks took the fee's number
-- alone: autopilot_file held a £450 fee to a $500 per-filing cap as if it were $450, text_approve_file held it to the
-- text cap, and needs_two_owners let it under a "fee over $500" rule. Now:
--   fee_currency        the currency of an application's fees: USD, or the other one that the stored application or the
--                       filing's payload names (either is enough).
--   needs_two_owners    a third argument, the fee's currency: a fee in another currency counts as over a rule's amount
--                       (as src/autopilot.ts does). The two-argument form stays, for dollars.
--   autopilot_file      refuses a fee in another currency (autopilot_cap), unknown fees included; a free filing goes in.
--   text_approve_file   refuses it too (text_cap: approve it in the app).
--   filings_two_owners  passes the application's currency, so an owner's own approval of such a fee waits for a second
--                       owner under a "fee over" rule.
-- autopilot_spend_ok is unchanged: it takes the single-use card's limit, which is in dollars. Safe to run twice.

/** The currency of an application's fees: 'USD', or the other currency that the workspace's stored application or the
    filing's payload names (either one is enough). Server functions only. */
create or replace function public.fee_currency(p_ws uuid, p_app_id text, p_payload jsonb) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select x.c from (
      select nullif(upper(trim(a ->> 'currency')), '') as c
        from public.workspaces w,
             jsonb_array_elements(case when jsonb_typeof(w.state -> 'apps') = 'array' then w.state -> 'apps' else '[]'::jsonb end) a
       where w.id = p_ws and jsonb_typeof(a) = 'object' and a ->> 'id' = p_app_id
      union all
      select nullif(upper(trim(p_payload ->> 'currency')), '') where jsonb_typeof(p_payload) = 'object'
    ) x
     where x.c is not null and x.c <> 'USD'
     order by x.c limit 1), 'USD')
$$;
revoke execute on function public.fee_currency(uuid, text, jsonb) from public, anon, authenticated;

/** Whether a business rule in the workspace's controls wants two owners for a filing with this fee, in this currency.
    A rule's amount is US dollars: a fee in another currency counts as over it, unless the fee is nothing. */
create or replace function public.needs_two_owners(ws uuid, fee numeric, cur text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
      from public.workspaces w, jsonb_array_elements(case when jsonb_typeof(w.state -> 'controls' -> 'business') = 'array' then w.state -> 'controls' -> 'business' else '[]'::jsonb end) r
     where w.id = ws
       and coalesce(r -> 'on', 'true'::jsonb) <> 'false'::jsonb
       and r -> 'then' ->> 'action' = 'second_owner'
       and (r -> 'when' ->> 'event' = 'filing_approval'
         or (r -> 'when' ->> 'event' = 'fee_over'
           and ((coalesce(nullif(upper(trim(cur)), ''), 'USD') <> 'USD' and fee is distinct from 0)
             or coalesce(fee, 0) > case when (r -> 'when' ->> 'amount') ~ '^[0-9]{1,9}(\.[0-9]{1,2})?$' then (r -> 'when' ->> 'amount')::numeric else 0 end))))
$$;
revoke execute on function public.needs_two_owners(uuid, numeric, text) from public, anon, authenticated;

/** The dollar form, as before (a fee with no currency is in dollars). */
create or replace function public.needs_two_owners(ws uuid, fee numeric) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.needs_two_owners(ws, fee, 'USD')
$$;
revoke execute on function public.needs_two_owners(uuid, numeric) from public, anon, authenticated;

/** autopilot_file (replaces 20261103090100's): the same checks, and a fee in another currency isn't held to the caps. */
create or replace function public.autopilot_file(p_ws uuid, p_grant uuid, p_app_id text, p_title jsonb, p_agency jsonb, p_portal_url text, p_fee numeric,
  p_payload jsonb, p_store text, p_form text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare g public.autopilot_grants; spent numeric; fid uuid; ag text := lower(trim(coalesce(p_agency ->> 'en', ''))); cards boolean; fee numeric;
  cur text := public.fee_currency(p_ws, p_app_id, p_payload);
begin
  select * into g from public.autopilot_grants where id = p_grant for share;
  if g.id is null or g.workspace_id <> p_ws then raise exception 'autopilot_scope: no such authorization for this workspace'; end if;
  if g.revoked_at is not null then raise exception 'autopilot_revoked: Autopilot was turned off'; end if;
  if g.expires_at <= now() then raise exception 'autopilot_expired: the Autopilot authorization expired on %', to_char(g.expires_at, 'YYYY-MM-DD'); end if;
  if coalesce(p_form, '') = '' or not (g.scope -> 'forms') ? p_form then raise exception 'autopilot_scope: this filing type isn''t in the authorization'; end if;
  if coalesce(p_store, '') = '' or not (g.scope -> 'stores') ? p_store then raise exception 'autopilot_scope: this store isn''t in the authorization'; end if;
  if ag = '' or not exists (select 1 from jsonb_array_elements_text(g.scope -> 'agencies') a where lower(trim(a)) = ag) then
    raise exception 'autopilot_scope: this agency isn''t in the authorization';
  end if;
  -- the caps are US dollars: a fee in another currency is never held to them as if it were dollars, and no dollar card
  -- is made for it (unknown fees included); a free filing still goes in
  if cur <> 'USD' and p_fee is distinct from 0 then
    raise exception 'autopilot_cap: the fee is in %, and the Autopilot caps are in US dollars, so it can''t be held to them', cur;
  end if;
  select coalesce(issuing_on, false) into cards from public.app_settings where id;
  if (p_fee is null or p_fee < 0) and not coalesce(cards, false) then raise exception 'autopilot_cap: the fee isn''t known, so it can''t be held to the cap'; end if;
  fee := case when p_fee is null or p_fee < 0 then g.cap_per_filing else p_fee end;
  if fee > g.cap_per_filing then raise exception 'autopilot_cap: the fee ($%) is over the $% per-filing cap', fee, g.cap_per_filing; end if;
  select coalesce(sum(x.fee_estimate), 0) into spent from public.filings x
   where x.workspace_id = p_ws and x.autopilot_grant is not null and x.status <> 'canceled' and x.approved_at >= date_trunc('month', now());
  if spent + fee > g.cap_monthly then raise exception 'autopilot_cap: this month''s Autopilot fees would be $%, over the $% monthly cap', spent + fee, g.cap_monthly; end if;
  if public.needs_two_owners(p_ws, fee, cur) then raise exception 'second_owner: a business rule wants two owners to approve this filing'; end if;
  if not public.can_file(p_ws) then raise exception 'plan_required: filing for the business is part of the monthly plan'; end if;
  if p_payload::text ~ '\m\d{3}-\d{2}-\d{4}\M' or p_payload::text ~ '\m9\d{2}-?[78]\d-?\d{4}\M' then raise exception 'autopilot_secret: the filing holds what looks like an SSN or ITIN'; end if;
  insert into public.filings (workspace_id, app_id, title, agency, portal_url, fee_estimate, payload, approved_by, autopilot_grant, agent_auth)
  values (p_ws, left(p_app_id, 200), p_title, p_agency, p_portal_url, fee, case when p_fee is null or p_fee < 0 then p_payload || '{"fee_held_by_card": true}'::jsonb else p_payload end, g.granted_by, g.id,
    case when p_payload -> 'agent' ->> 'auth' ~ '^[0-9a-f-]{36}$' then (p_payload -> 'agent' ->> 'auth')::uuid end)
  returning id into fid;
  insert into public.audit_log (workspace_id, actor, actor_id, action, object, detail)
  values (p_ws, 'agent', null, jsonb_build_object('en', 'Filed for you under Autopilot', 'zh', '在自动驾驶下为您提交'), p_title,
    jsonb_build_object('en', format('Within %s''s authorization of %s; fee %s of the $%s cap', g.signer_name, to_char(g.signed_at, 'YYYY-MM-DD'), coalesce('$' || p_fee::text, 'to be stated by the agency, held by a single-use card'), g.cap_per_filing),
                       'zh', format('在 %s 于 %s 签署的授权范围内；费用 %s，单项上限 $%s', g.signer_name, to_char(g.signed_at, 'YYYY-MM-DD'), coalesce('$' || p_fee::text, '待机构确定，由一次性卡限额'), g.cap_per_filing)));
  insert into public.updates (workspace_id, kind, title, body, app_id, dedupe)
  values (p_ws, 'filing', jsonb_build_object('en', 'Filed for you: ' || coalesce(p_title ->> 'en', 'a filing'), 'zh', '已为您提交：' || coalesce(p_title ->> 'zh', '一项申报')),
    jsonb_build_object('en', 'Odelia is sending it under your Autopilot authorization. Until it leaves Placetta you can undo it from the filing. After that, withdrawing it is up to the agency, and Odelia can draft the request.',
                       'zh', 'Odelia 正依据您的自动驾驶授权提交。在发出快哉之前，您可以在该申报中撤销；发出之后能否撤回由机构决定，Odelia 可以帮您起草撤回申请。'),
    left(p_app_id, 200), 'autopilot:' || fid::text)
  on conflict (workspace_id, dedupe) do nothing;
  return fid;
end $$;
revoke execute on function public.autopilot_file(uuid, uuid, text, jsonb, jsonb, text, numeric, jsonb, text, text) from public, anon, authenticated;
grant execute on function public.autopilot_file(uuid, uuid, text, jsonb, jsonb, text, numeric, jsonb, text, text) to service_role;

/** text_approve_file (replaces 20261105090900's): the same gates, and a fee in another currency is approved in the app. */
create or replace function public.text_approve_file(p_ws uuid, p_user uuid, p_approval text, p_app_id text, p_title jsonb, p_agency jsonb, p_portal_url text,
  p_fee numeric, p_payload jsonb, p_cap numeric) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare cur text := public.current_terms_version(); g public.autopilot_grants; spent numeric; owners int; fid uuid;
  fc text := public.fee_currency(p_ws, p_app_id, p_payload);
begin
  if not exists (select 1 from public.workspace_members m where m.workspace_id = p_ws and m.user_id = p_user and m.role = 'owner') then
    return jsonb_build_object('result', 'refused', 'why', 'owner_only: only an owner of this workspace approves a filing');
  end if;
  if not (exists (select 1 from public.terms_acceptances a where a.user_id = p_user and a.doc = 'terms' and a.version = cur)
      and exists (select 1 from public.terms_acceptances a where a.user_id = p_user and a.doc = 'privacy' and a.version = cur)) then
    return jsonb_build_object('result', 'refused', 'why', 'terms_version: accept the updated Terms in Placetta first, then approve');
  end if;
  if p_fee is null or p_fee < 0 then return jsonb_build_object('result', 'refused', 'why', 'text_cap: the fee isn''t known, so approve it in the app'); end if;
  -- the Autopilot caps and the text cap are US dollars: a fee in another currency is approved in the app
  if fc <> 'USD' and p_fee <> 0 then
    return jsonb_build_object('result', 'refused', 'why', format('text_cap: the fee is in %s, and your caps are in US dollars, so approve it in the app', fc));
  end if;
  select * into g from public.autopilot_grants a where a.workspace_id = p_ws and a.revoked_at is null and a.expires_at > now() limit 1;
  if g.id is not null then
    if p_fee > g.cap_per_filing then
      return jsonb_build_object('result', 'refused', 'why', format('text_cap: the fee ($%s) is over your $%s Autopilot cap, so approve it in the app', p_fee, g.cap_per_filing));
    end if;
    select coalesce(sum(x.fee_estimate), 0) into spent from public.filings x
     where x.workspace_id = p_ws and (x.autopilot_grant is not null or x.approved_via = 'text') and x.status <> 'canceled' and x.approved_at >= date_trunc('month', now());
    if spent + p_fee > g.cap_monthly then
      return jsonb_build_object('result', 'refused', 'why', format('text_cap: this month''s fees would be $%s, over your $%s Autopilot monthly cap, so approve it in the app', spent + p_fee, g.cap_monthly));
    end if;
  elsif p_fee > coalesce(p_cap, 0) then
    return jsonb_build_object('result', 'refused', 'why', format('text_cap: fees over $%s are approved in the app', coalesce(p_cap, 0)));
  end if;
  if public.needs_two_owners(p_ws, p_fee, fc) then
    insert into public.owner_approvals (workspace_id, app_id, user_id) values (p_ws, left(p_app_id, 200), p_user) on conflict do nothing;
    select count(distinct a.user_id) into owners from public.owner_approvals a
      join public.workspace_members m on m.workspace_id = a.workspace_id and m.user_id = a.user_id and m.role = 'owner'
     where a.workspace_id = p_ws and a.app_id = left(p_app_id, 200) and a.at > now() - interval '30 days';
    if owners < 2 then
      insert into public.audit_log (workspace_id, actor, actor_id, action, object)
      values (p_ws, 'you', p_user, '{"en": "Approved by text, one of two owners", "zh": "通过短信批准（两位所有者之一）"}'::jsonb, p_title);
      return jsonb_build_object('result', 'waiting');
    end if;
  end if;
  if not public.can_file_app(p_ws, p_app_id) then
    return jsonb_build_object('result', 'refused', 'why', 'plan_required: this filing is paid for in the app first');
  end if;
  begin
    insert into public.filings (workspace_id, app_id, title, agency, portal_url, fee_estimate, payload, approved_by, approved_via)
    values (p_ws, left(p_app_id, 200), p_title, p_agency, p_portal_url, p_fee, p_payload, p_user, 'text')
    returning id into fid;
  exception when unique_violation then
    return jsonb_build_object('result', 'refused', 'why', 'already_filed: this application already has a filing in progress');
  end;
  insert into public.audit_log (workspace_id, actor, actor_id, action, object, detail)
  values (p_ws, 'you', p_user, '{"en": "Approved by text", "zh": "通过短信批准"}'::jsonb, p_title,
    jsonb_build_object('en', format('From the verified phone, card %s, fee $%s', left(p_approval, 60), p_fee), 'zh', format('来自已验证的手机，批准项 %s，费用 $%s', left(p_approval, 60), p_fee)));
  return jsonb_build_object('result', 'filed', 'id', fid);
end $$;
revoke execute on function public.text_approve_file(uuid, uuid, text, text, jsonb, jsonb, text, numeric, jsonb, numeric) from public, anon, authenticated;
grant execute on function public.text_approve_file(uuid, uuid, text, text, jsonb, jsonb, text, numeric, jsonb, numeric) to service_role;

/** filings_two_owners (replaces 20261017151500's): a business rule's "fee over" counts a fee in another currency. */
create or replace function public.filings_two_owners() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  owners int;
begin
  if auth.uid() is null or public.is_staff() then return new; end if;
  if not public.needs_two_owners(new.workspace_id, new.fee_estimate, public.fee_currency(new.workspace_id, new.app_id, new.payload)) then return new; end if;
  select count(distinct a.user_id) into owners
    from public.owner_approvals a
    join public.workspace_members m on m.workspace_id = a.workspace_id and m.user_id = a.user_id and m.role = 'owner'
   where a.workspace_id = new.workspace_id and a.app_id = new.app_id and a.at > now() - interval '30 days';
  if owners < 2 or not exists (select 1 from public.owner_approvals a where a.workspace_id = new.workspace_id and a.app_id = new.app_id and a.user_id = auth.uid()) then
    raise exception using errcode = 'P0001', message = 'second_owner: Under your business rule, two different owners approve this filing before it goes in.';
  end if;
  return new;
end $$;
drop trigger if exists filings_two_owners on public.filings;
create trigger filings_two_owners before insert on public.filings for each row execute function public.filings_two_owners();
revoke execute on function public.filings_two_owners() from public, anon, authenticated;
