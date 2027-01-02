-- Live Odelia on the page (the Chrome extension's live mode, extension/live.js): a voice session where Odelia also sees
-- the owner's tab and fills it while they talk. Its own kind, so its minutes are priced with what seeing the page adds
-- (voice_brain.ts screenPerMinute) and its transcript lists what she did on the page. Everything else is app_talk's:
-- the same allowance, half of it at most for voice, at most 20 minutes a session, 20 sessions an hour.
alter table public.voice_calls drop constraint if exists voice_calls_kind_check;
alter table public.voice_calls add constraint voice_calls_kind_check
  check (kind in ('owner_phone', 'app_talk', 'agency_phone', 'interpreter_phone', 'app_interpreter', 'rehearse', 'app_browser'));

create or replace function public.voice_gate(ws uuid, uid uuid, p_kind text, p_filing uuid default null, p_usd_per_min numeric default 0.1) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b jsonb; spent numeric; lim numeric; n int; oldest timestamptz; left_usd numeric; mins int;
begin
  if p_kind not in ('owner_phone', 'app_talk', 'agency_phone', 'interpreter_phone', 'app_interpreter', 'rehearse', 'app_browser') then raise exception 'unknown kind'; end if;
  b := public.ai_budget(ws);
  if b->>'plan' = 'none' then return jsonb_build_object('ok', false, 'code', 'plan_required'); end if;
  if b->>'plan' = 'entry_ended' then return jsonb_build_object('ok', false, 'code', 'entry_ended'); end if;
  lim := coalesce((b->>'limit_usd')::numeric, 0);
  if coalesce((b->>'used_usd')::numeric, 0) >= lim then return jsonb_build_object('ok', false, 'code', 'over_budget'); end if;
  -- voice may use at most half of the period's AI allowance, so talking never crowds out the filings
  select coalesce(sum(cost_usd), 0) into spent from public.voice_calls where workspace_id = ws
    and started_at >= coalesce((b->>'period_start')::timestamptz, date_trunc('month', now()));
  if spent >= 0.5 * lim then return jsonb_build_object('ok', false, 'code', 'voice_budget', 'spent_usd', spent, 'limit_usd', 0.5 * lim); end if;
  select count(*) into n from public.voice_calls where workspace_id = ws and status in ('dialing', 'live') and started_at > now() - interval '2 hours';
  if n >= 3 then return jsonb_build_object('ok', false, 'code', 'rate_limited', 'retry_after', 300); end if;
  if p_kind = 'agency_phone' then
    select count(*), min(started_at) into n, oldest from public.voice_calls where workspace_id = ws and kind = 'agency_phone' and started_at > now() - interval '1 day';
    if n >= 10 then return jsonb_build_object('ok', false, 'code', 'rate_limited', 'retry_after', greatest(300, extract(epoch from oldest + interval '1 day' - now())::int)); end if;
    if p_filing is not null then
      select count(*), min(started_at) into n, oldest from public.voice_calls where filing_id = p_filing and kind = 'agency_phone' and started_at > now() - interval '1 day';
      if n >= 2 then return jsonb_build_object('ok', false, 'code', 'rate_limited', 'retry_after', greatest(300, extract(epoch from oldest + interval '1 day' - now())::int)); end if;
    end if;
  elsif uid is not null then
    select count(*), min(started_at) into n, oldest from public.voice_calls where user_id = uid and started_at > now() - interval '1 hour';
    if n >= 20 then return jsonb_build_object('ok', false, 'code', 'rate_limited', 'retry_after', greatest(60, extract(epoch from oldest + interval '1 hour' - now())::int)); end if;
  end if;
  left_usd := least(lim - coalesce((b->>'used_usd')::numeric, 0), 0.5 * lim - spent);
  mins := floor(left_usd / greatest(p_usd_per_min, 0.001))::int;
  mins := least(mins, case when p_kind like 'app_%' or p_kind = 'rehearse' then 20 else 30 end);
  if mins < 1 then return jsonb_build_object('ok', false, 'code', 'voice_budget', 'spent_usd', spent, 'limit_usd', 0.5 * lim); end if;
  return jsonb_build_object('ok', true, 'max_minutes', mins);
end $$;
revoke execute on function public.voice_gate(uuid, uuid, text, uuid, numeric) from public, anon, authenticated;
grant execute on function public.voice_gate(uuid, uuid, text, uuid, numeric) to service_role;
