-- What Google, Microsoft and phone sign-in need of the database (npm run test:signin walks all three).
--
-- 1. An email belongs to whoever can prove it (provider_link_guard, on every sign-in identity Supabase Auth adds).
--    Supabase links "Continue with Google" or Microsoft to the account that already has the email. Two ways that went to
--    the wrong person, both seen in the walk:
--    a. While "Confirm email" is off, anyone can make a password account on an address that isn't theirs, wait for its
--       owner to come in with Google, and keep signing in with the password they chose. So when a provider that proves
--       the email is linked, what came before without proof ends: the password, open sessions, and a Microsoft identity
--       that was never vouched for. The person holding the Google account stays; someone who set that password
--       themselves signs in with Google, or resets it by email.
--    b. Microsoft lets a company's admin write any address in a user's email field. It says whether it checked in one
--       claim, xms_edov (an optional claim to turn on for the ID token), and without the claim Supabase takes the
--       address as checked. So a Microsoft account joins an existing account only when xms_edov is true; otherwise that
--       sign-in is refused, and the person signs in the way they did before. A Microsoft account whose email no one has
--       here gets an account of its own, as before, and is still never proof of the email (public.email_proven).
-- 2. Someone who signed in by phone has no email: the team list names them by their number (the app read a null there and
--    stopped, for everyone on that workspace).
--
-- Safe to run twice.

create or replace function public.provider_link_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare joins boolean; vouched boolean;
begin
  if new.provider in ('email', 'phone') or new.provider like 'sso:%' then return new; end if;
  joins := exists (select 1 from auth.identities i where i.user_id = new.user_id and i.id is distinct from new.id);
  if not joins then return new; end if;   -- an account the provider just made
  vouched := new.provider <> 'azure' or lower(coalesce(new.identity_data #>> '{custom_claims,xms_edov}', '')) in ('true', '1');
  if not vouched then
    raise exception 'provider_email_not_vouched' using errcode = '42501', hint = 'That email already has an account. Sign in the way you did before.';
  end if;
  begin
    update auth.users set encrypted_password = '' where id = new.user_id and coalesce(encrypted_password, '') <> '';
    delete from auth.identities i where i.user_id = new.user_id and i.id is distinct from new.id and i.provider = 'azure'
       and lower(coalesce(i.identity_data #>> '{custom_claims,xms_edov}', '')) not in ('true', '1');
    delete from auth.sessions where user_id = new.user_id;
  exception when others then raise warning 'provider_link_guard: %', sqlerrm;   -- never in the way of the owner's sign-in
  end;
  return new;
end $$;
revoke execute on function public.provider_link_guard() from public, anon, authenticated;

drop trigger if exists provider_link_guard on auth.identities;
create trigger provider_link_guard after insert on auth.identities for each row execute function public.provider_link_guard();

/* The team list, as 20261022000000_enterprise_access.sql defines it, with a phone account's number where it has no email. */
create or replace function public.team_list(ws uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not (public.can_view(ws) or public.is_staff()) then raise exception 'Not your workspace.'; end if;
  return jsonb_build_object(
    'me', (select m.role from public.workspace_members m where m.workspace_id = ws and m.user_id = auth.uid()),
    'members', coalesce((
      select jsonb_agg(jsonb_build_object(
               'user_id', m.user_id, 'email', coalesce(u.email, '+' || nullif(ltrim(u.phone, '+'), ''), ''), 'role', m.role, 'joined_at', m.created_at, 'you', m.user_id = auth.uid(),
               'two_step', exists (select 1 from auth.mfa_factors f where f.user_id = m.user_id and f.status = 'verified'),
               'scim', exists (select 1 from public.scim_users s where s.workspace_id = ws and s.user_id = m.user_id and s.active))
             order by m.created_at)
        from public.workspace_members m join auth.users u on u.id = m.user_id where m.workspace_id = ws), '[]'::jsonb),
    'invites', case when public.is_admin(ws) or public.is_staff() then coalesce((
      select jsonb_agg(jsonb_build_object('id', i.id, 'email', i.email, 'role', i.role, 'created_at', i.created_at, 'expires_at', i.expires_at)
             order by i.created_at)
        from public.workspace_invites i
       where i.workspace_id = ws and i.accepted_at is null and i.revoked_at is null and i.expires_at > now()), '[]'::jsonb)
      else '[]'::jsonb end
  );
end $$;
