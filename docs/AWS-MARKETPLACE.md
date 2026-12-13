# AWS Marketplace

Placetta can be bought through AWS Marketplace as a SaaS product, so a business pays for the store plan and its
licenses on its AWS bill. The listing text, prices and the founder's steps are in the Claude Doc
"Placetta AWS Marketplace listing". Facts below were read from AWS's own seller docs on 2026-12-12.

## What AWS requires of Placetta (the seller)

- An AWS account on a paid plan (not Free Tier), registered as a seller in AWS Marketplace Management Portal /
  Partner Central. APN membership isn't required to list.
- For paid products: a US entity, a W-9, a US dollar bank account and its verification.
- Listing fee: 3% of public SaaS sales; private offers 3% under $1M, 2% from $1M to $10M, 1.5% at $10M or more, and
  1.5% on renewals.
- SaaS products listed after 2026-06-01 use Concurrent Agreements (a buyer is its AWS account and license ARN, never
  CustomerIdentifier). Sellers registered after 2026-07-15 get notifications from EventBridge only (no SNS).

## Pricing on AWS (SaaS contract with consumption)

| Dimension API name | Kind | Price |
| --- | --- | --- |
| `store_plan` | contract, per store | $149 for 1 month, $1,490 for 12 months (2026-12-13 prices; use these when the listing can take paid pricing) |
| `license_approved` | usage | $149, billed when the agency approves (or rejects, not Placetta's fault) |
| `license_complex` | usage | $999, the same way |
| `renewal_assisted` | usage | $99, when the owner approves the renewal |

These are the simple model's prices (docs/PRICING.md). The API names are fixed once the listing exists: they're in
`supabase/functions/_shared/aws_marketplace.ts` (DIMENSIONS).

## How it works in the code

- `supabase/functions/aws-marketplace` (verify_jwt = false):
  - `/aws-marketplace` is the fulfillment URL. AWS posts the buyer's browser here with `x-amzn-marketplace-token`;
    ResolveCustomer names their AWS account and license, GetEntitlements says how many stores it pays for, and the
    browser goes to `/app/#aws_link=<one-time code>` (an hour, used once, only its SHA-256 stored).
  - `/aws-marketplace/link`: a signed-in workspace owner links that license to the workspace (src/cloud/Root.tsx).
    `billing.billing_source` becomes `aws` and `paid_locations` the stores AWS sold. A workspace already paying Stripe
    keeps its Stripe plan and the team gets a task.
  - `/aws-marketplace/events`: the EventBridge API destination, with `x-placetta-aws-key`. Only License Updated and
    License Deprovisioned are acted on, and only by asking GetEntitlements again; nothing else in the event is trusted.
  - `/aws-marketplace/sweep`: the monitor key, woken by `minute_sweep` when `aws_mp_due()`. Rechecks licenses not
    checked in six hours and sends usage with BatchMeterUsage.
- License charges on an AWS-billed workspace (billing `license_pay`) are authorized with no card (`pay_via = 'aws'`)
  and metered when the agency decides, as the card path is charged. The card sweep never claims them. One usage record
  per license, dimension and hour (AWS keeps one), resent with the same timestamp on a retry. A charge to undo that
  wasn't sent is cancelled; one already sent becomes a team task to refund through Partner Central.
- Tests: `supabase/functions/aws-marketplace/logic_test.ts`, `supabase/functions/_shared/aws_sigv4_test.ts` (AWS's
  own SigV4 test vector), `supabase/tests/aws_marketplace.sql`.

## Setup once the listing exists (the founder's, not code)

1. Supabase secrets: `AWS_MP_ACCESS_KEY_ID`, `AWS_MP_SECRET_ACCESS_KEY` (an IAM user allowed only
   `aws-marketplace:ResolveCustomer`, `aws-marketplace:BatchMeterUsage`, `aws-marketplace:GetEntitlements`),
   `AWS_MP_PRODUCT_CODE`, `AWS_MP_EVENTS_KEY` (32 or more random characters).
2. Fulfillment URL in the listing: `https://esquxzcfsylffuijvzec.supabase.co/functions/v1/aws-marketplace`.
3. In us-east-1, an EventBridge rule on the default bus for source `aws.agreement-marketplace`, detail types
   `License Updated - Manufacturer` and `License Deprovisioned - Manufacturer`, targeting an API destination at
   `.../functions/v1/aws-marketplace/events` whose connection sends header `x-placetta-aws-key` with the events key.
