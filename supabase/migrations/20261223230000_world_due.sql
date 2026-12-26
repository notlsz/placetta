-- The world researcher's day: how much it may spend is WORLD_DAILY_USD (5 by default), read by the function itself; the
-- clock only stops asking at the most that setting can ever be, 20. Before, the clock stopped at 5 whatever the setting
-- said. Safe to run twice.
create or replace function public.world_due() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.world_jobs where next_at <= now())
     and (select coalesce(sum(usd), 0) from public.world_runs where at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc') < 20;
$$;
revoke execute on function public.world_due() from public, anon, authenticated;
grant execute on function public.world_due() to service_role;
