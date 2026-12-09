-- The Terms of Service of 2026-12-09 (src/legal.ts UPDATED): the price ladder (20261209180000_price_ladder.sql). "Plans
-- and billing" adds the $2,500 major license, the $5,000 health and care license and regulated licenses quoted from
-- $10,000 a state, narrows the chain plan to new licenses, complex licenses and renewals, and names the brand agreement;
-- a new section, "Paid when you approve the filing", and a line in "Refunds" say how the two upfront tiers are charged
-- and refunded. docs/LEGAL-CHANGES.md records it.
--
-- Only the version changes. accept_terms refuses any other version, so everyone who accepted 2026-12-06 is asked to
-- review and accept again in the app (terms_status), and the Terms' 30-day notice applies to them.
-- Safe to run twice: create or replace keeps the existing grants.
create or replace function public.current_terms_version() returns text
language sql immutable set search_path = '' as $$ select '2026-12-09'::text $$;
