# PCI DSS SAQ A (v4.0.1): Placetta's answers

Draft for the founder to review and sign. File it where Stripe asks for it (Dashboard, Settings, Compliance), whose
wizard pre-fills SAQ A for Stripe Checkout accounts. Nothing here has been submitted.

## Why SAQ A applies

SAQ A fits a merchant whose card acceptance is fully outsourced to a PCI DSS compliant processor. Placetta:

- Takes payment only through Stripe: its hosted Checkout page (`supabase/functions/billing`) and, since December 21 on
  /visas and December 23 on /start, its own wallet buttons (Apple Pay, Google Pay, Link). Those two pages load Stripe.js
  from js.stripe.com, and the buttons are drawn in Stripe's frames. No Placetta page has a card field of its own, and
  Placetta keeps only Stripe's ids for a saved card. Stripe's PCI guide lists Checkout under SAQ A.
- Has one more thing to confirm before signing, because of those buttons. SAQ A asks a merchant whose own page holds a
  provider's embedded payment form to confirm its site isn't open to script attacks that could reach it, by its own
  protections or by the provider's word for its form (PCI SSC FAQ 1588, pcisecuritystandards.org/faqs/1588). A shop that
  only redirects is exempt, which is what this draft described until December 24.
- Pays agency fees the way consumer agents do: the owner approves the fee with one tap (or a standing grant), then
  `spend` charges the owner's saved card through Stripe and makes a one-time virtual card for that fee alone, which
  the filer types on the agency's payment page. Every such card belongs to Placetta's own Issuing cardholder
  (`STRIPE_ISSUING_CARDHOLDER`). Stripe's Issuing page: "If you're generating virtual cards for your own use, you're
  not required to attain PCI-DSS compliance for Issuing activity."
- Must never issue cards to a client's own cardholder: that would make Placetta a service provider that must be PCI
  DSS compliant (same Stripe page). `spend` therefore ignores any workspace card_holder.
- Never sends raw card numbers to Stripe's payment API, which would need SAQ D.

## Part 2: business and payment channels

- Business: Placetta Inc., 9 W 57th St, Fl 48, New York, NY 10019. Market-entry licensing software (SaaS).
- Channel: e-commerce only (card-not-present). No card-present terminals, no mail or phone orders.
- Payment page: hosted by Stripe Checkout, or Stripe's wallet buttons in its own frames on /visas and /start (Stripe is
  a PCI DSS Level 1 service provider).
- Card data stored electronically: none. Paper card data: none.
- Third parties that touch card data: Stripe only.
- Card for agency fees: Placetta's own Stripe Issuing virtual cards, one per approved fee, closed after use.

## Part 2g: eligibility (all yes)

- Accepts only card-not-present transactions: yes.
- All processing of card data is outsourced to a PCI DSS compliant third party: yes (Stripe).
- Does not electronically store, process or transmit its customers' card data: yes. The one-time fee cards are
  Placetta's own cards, not customer card data.
- Has confirmed the third party is PCI DSS compliant: yes (Stripe's attestation, stripe.com/docs/security).
- Retains only paper reports or receipts with card data, not received electronically: none kept.
- All elements of the payment page come from Stripe; the redirecting page is protected from script attacks: yes.
  The site is static files on Cloudflare Pages and Vercel with a strict Content-Security-Policy (vercel.json; `npm run
  test:host` holds that Cloudflare sends it), and the only outside script on a page that takes payment is Stripe's own. From
  2026-12-12 to 2026-12-24 Cloudflare sent the site's pages without that policy (docs/LESSONS.md, 2026-12-24).

## Part 3: requirements

- 2.2.2 Vendor default accounts: none in use; hosting, Supabase, Stripe and GitHub accounts use named logins.
- 3.1.1, 3.2.1 Card data retention: none stored; nothing to retain (docs/soc2/policies).
- 6.3.1, 6.3.3 Vulnerabilities and patches: dependency alerts on GitHub; critical patches within 30 days.
- 6.4.3, 11.6.1 Payment page scripts: not applicable to a full redirect; eligibility statement above.
- 8.2.1, 8.2.2, 8.2.5, 8.3.1, 8.3.5 to 8.3.9 Access: unique accounts, no shared logins, access removed on leaving,
  multi-factor sign-in on GitHub, Stripe, Supabase, Vercel, Cloudflare and Google Workspace.
- 9.4.1 to 9.4.6 Paper media: none with card data.
- 11.3.2 External scans: Stripe's wizard says whether a quarterly scan by an approved scanning vendor is needed
  for this setup. If it is, that is the one item that may cost money.
- 12.8.1 to 12.8.5 Service providers: Stripe listed, its yearly attestation checked, written agreement (Stripe
  Services Agreement) on file.
- 12.10.1 Incident response: docs/soc2/policies/incident-response.md; a suspected card data breach goes to Stripe at once.

## Part 3b: attestation

To be signed by the founder (executive officer). Placetta leaves the signature, name and date blank.
