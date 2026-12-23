-- What Placetta adds outside its own schema, which the backup (public and supabase_migrations only) doesn't carry: run
-- after pg_restore, on a real restore and in the drill (scripts/restore-test.sh). Safe to run twice. A migration that puts
-- a trigger on Supabase's tables adds it here too; the database tests on the restored copy fail until it does.

-- 20261223090000_provider_sign_in: a sign-in provider joins an account only when it proves the email
drop trigger if exists provider_link_guard on auth.identities;
create trigger provider_link_guard after insert on auth.identities for each row execute function public.provider_link_guard();
