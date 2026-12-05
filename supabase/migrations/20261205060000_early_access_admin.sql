-- Early access from the Ops queue (the founder, 2026-12-05, task: early access he can run without SQL): whether it is
-- on, who is waiting, the codes, letting someone in, and turning it on or off. Staff only, and is_staff() already means
-- signed in with two steps (20261005085958_two_step_helpers.sql). Each turn on or off is kept: who, and when.
-- Safe to run twice.

create table if not exists public.early_access_changes (
  id bigint generated always as identity primary key,
  turned_on boolean not null,
  by uuid references auth.users(id) on delete set null,
  at timestamptz not null default now()
);
create index if not exists early_access_changes_by on public.early_access_changes (by);
alter table public.early_access_changes enable row level security;
revoke all on public.early_access_changes from public, anon, authenticated;

/* Staff: where early access stands, the oldest 200 still waiting first, and the last time it was turned on or off. */
create or replace function public.early_access_admin() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Staff only.' using errcode = '42501'; end if;
  return jsonb_build_object(
    'on', public.early_access_on(),
    'waiting', coalesce((select jsonb_agg(jsonb_build_object('email', w.email, 'note', w.note, 'lang', w.lang, 'at', w.at) order by w.at)
      from (select email, note, lang, at from public.waitlist where let_in_at is null order by at limit 200) w), '[]'::jsonb),
    'waiting_count', (select count(*) from public.waitlist where let_in_at is null),
    'let_in', (select count(*) from public.waitlist where let_in_at is not null),
    'codes', (select count(*) from public.access_codes),
    'uses_left', (select coalesce(sum(c.max_uses - c.uses), 0) from public.access_codes c where c.expires_at is null or c.expires_at > now()),
    'redeemed', (select count(*) from public.access_grants),
    'changed', (select jsonb_build_object('on', c.turned_on, 'at', c.at) from public.early_access_changes c order by c.at desc, c.id desc limit 1)
  );
end $$;
revoke execute on function public.early_access_admin() from public, anon;
grant execute on function public.early_access_admin() to authenticated;

/* Staff: turn early access on or off. New people are asked for a code or join the waitlist only while it is on. */
create or replace function public.set_early_access(p_on boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'Staff only.' using errcode = '42501'; end if;
  if p_on is null then raise exception 'Say on or off.'; end if;
  update public.app_settings set early_access = p_on where id;
  insert into public.early_access_changes (turned_on, by) values (p_on, auth.uid());
  return p_on;
end $$;
revoke execute on function public.set_early_access(boolean) from public, anon;
grant execute on function public.set_early_access(boolean) to authenticated;
