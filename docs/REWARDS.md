# Referrals and gift cards

The founder, 2026-12-17: Airbnb-style referral programs for businesses, travelers and governments, and a Placetta gift
card, "very competitive while allowing us to make more money". Every term is in `src/rewards.ts`; this file says how it
runs and what is not automatic yet.

## The terms, and why they make money

| Program | The friend gets | The referrer gets | When |
|---|---|---|---|
| Businesses | A month free on the store plan for each store, up to ten | $100 for each store on the plan, up to $1,000, plus a month free on their own plan. $25 a license for a friend who buys licenses only | 60 days after the friend's first payment; month-to-month after the third paid month |
| Travelers | $15 off their first visa order of $50 or more | $15, up to $500 a year | 60 days after the order is paid and done |
| Governments | The referred agency adds a second permit type to its pilot at no charge | The referring agency gets 3 months of service at no charge per agency that signs a pilot, up to 12 | Written into each agency's agreement as a price term |

Airbnb pays a referrer once a new host's first stay is done; the same rule keeps these profitable. Each business
referral costs at most a quarter of the friend's first-year revenue, and 15% or less from five stores up
(`scripts/rewards-test.ts` checks every size on both intervals). No person in government is ever given anything:
5 CFR 2635.202 bars a federal employee from accepting a gift from anyone who does business with their agency, and state
and local rules are alike. The benefit goes to the agency, in writing, on the same terms for every agency.

## Gift cards

Placetta issues its own (a closed-loop store gift card). $25 to $5,000; never expires, no fees (stricter than
Regulation E, 12 CFR 1005.20, which allows an expiry no earlier than five years). Bought on `/giftcards` through the
`gift` function (open without sign-in), paid on Stripe Checkout, issued by the Stripe webhook (`kind: "gift"`) or by the
thank-you page asking Stripe if the buyer arrives first. An owner redeems it in Settings, Billing; billing's
`gift_redeem` marks it used, then adds it to the workspace's Stripe customer as credit, which Stripe spends before any
card. If Stripe refuses the credit, the card is unused again.

Before scale: unredeemed balances are reported and may be owed to states under their unclaimed property laws, and some
states require cash back for small balances (California under $10). Ask counsel before the first $10,000 sold.

## What runs by itself, and what the team does

- Codes: an owner's invite link is in Settings, Billing (`friend_code`). A friend who signs up through it within 90
  days is recorded (`friend_claim`), unless a partner's code got there first.
- Rewards: `friend_rewards_due()` lists each referred workspace past its first payment and the hold, with plan and
  stores. The team prices each row with `businessReward()` and pays or credits by hand, recording it in
  `reward_ledger`, as partner payouts are made today. Paying out automatically (Stripe Connect payouts, or customer
  balance credits) is the next step once the first rewards are due.
- Traveler rewards wait for paid visa orders, which aren't sold yet.
- Government rewards are a line in the agreement, written by the team.

## Not live until

The migration `supabase/migrations/20261217090000_rewards.sql` is applied to the Placetta project (the founder's
approval), and the `gift` function is deployed (it deploys with main). Until the migration is applied, buying fails at
issue time, so the page must not be linked from the site's navigation before it is.
