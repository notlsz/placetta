-- The Terms of Service, Privacy Policy, Filing Authorization and AI page of 2026-12-06 (src/legal.ts UPDATED): the
-- Terms' and Privacy Policy's "Security" sections no longer say Placetta holds no security certification (the founder's
-- instruction, 2026-12-06). Nothing else changed. docs/LEGAL-CHANGES.md records it.
--
-- Only the version changes. accept_terms refuses any other version, so everyone who accepted 2026-10-29 is asked to
-- review and accept again in the app (terms_status), and the Terms' 30-day notice applies to them.
-- Safe to run twice: create or replace keeps the existing grants.
create or replace function public.current_terms_version() returns text
language sql immutable set search_path = '' as $$ select '2026-12-06'::text $$;
