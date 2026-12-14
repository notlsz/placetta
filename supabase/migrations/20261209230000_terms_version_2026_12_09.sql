-- The Terms of Service, Privacy Policy, Filing Authorization and AI page of 2026-12-09 (src/legal.ts UPDATED): when an
-- agency rejects a filing because of Placetta's fault, Placetta now also pays back the agency's fee if the agency keeps
-- it or charges it again, in money, never as a credit; "Placetta never refunds them" is gone, a renewal rejected through
-- Placetta's fault is refunded too, and the limitation of liability doesn't reduce either (the founder's instruction,
-- 2026-12-09: the site promised "a mistake on our side, you pay nothing" while its FAQ said fees are non-refundable).
-- docs/LEGAL-CHANGES.md records it.
--
-- Only the version changes. accept_terms refuses any other version, so everyone who accepted 2026-12-06 is asked to
-- review and accept again in the app (terms_status), and the Terms' 30-day notice applies to them.
-- Safe to run twice: create or replace keeps the existing grants.
create or replace function public.current_terms_version() returns text
language sql immutable set search_path = '' as $$ select '2026-12-09'::text $$;
