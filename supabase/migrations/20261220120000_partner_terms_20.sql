-- Partner terms matched to the leading programs (the founder, 2026-12-20: "Match that of top fortune 500 partner
-- programs and revenue sharing and co selling and openai and anthropic and stripe"). HubSpot pays solutions partners
-- 20% of recurring net revenue for up to three years; Shopify pays 20% of the subscription fee; Gusto's top tier is 20%.
-- Placetta's default becomes 20% of the plan and 20% of license fees, for 36 months from referral.
-- Partners still on the old 12-month default move to 36; a term the team set by hand for one partner is kept.
update public.partner_terms set plan_pct = 20, fee_pct = 20, updated_at = now() where id;
alter table public.partners alter column share_months set default 36;
update public.partners set share_months = 36 where share_months = 12;
comment on table public.partner_terms is 'Default partner commission (one row): plan_pct of plan revenue and fee_pct of license fees, for each referral''s first share_months (36 by default). Stored only; payouts are made by hand.';
