# PCI DSS SAQ A (v4.0.1): Placetta's answers

Draft for the founder to review and sign. File it where Stripe asks for it (Dashboard, Settings, Compliance), whose
wizard pre-fills SAQ A for Stripe Checkout accounts. Nothing here has been submitted.

## Why SAQ A applies

SAQ A fits a merchant that hands all card data to a PCI DSS compliant third party and never stores, processes or
transmits it. That is true for Placetta only while `AGENCY_CARD_PAY` is not "on":

- Subscriptions: `supabase/functions/billing` creates a Stripe Checkout session and redirects to Stripe's page. No
  Placetta page loads Stripe.js or a card form.
- Agency fees: with `AGENCY_CARD_PAY` off, `spend` answers the filer's `filer_fee` and `filer_card` with "the owner
  pays agency fees at hand-off". No Issuing card is made and no card number or security code is read. The filer
  stops at the agency's payment page and hands it to the owner, who pays the agency directly.
- If `AGENCY_CARD_PAY` is turned on, Placetta reads full card numbers (Stripe Issuing `expand[]=number&cvc`) and
  SAQ D for service providers applies instead. Turn it on only after that assessment.

## Part 2: business and payment channels

- Business: Placetta Inc., 9 W 57th St, Fl 48, New York, NY 10019. Market-entry licensing software (SaaS).
- Channel: e-commerce only (card-not-present). No card-present terminals, no mail or phone orders.
- Payment page: fully hosted by Stripe Checkout (Stripe is a PCI DSS Level 1 service provider).
- Card data stored electronically: none. Paper card data: none.
- Third parties that touch card data: Stripe only.

## Part 2g: eligibility (all yes)

- Accepts only card-not-present transactions: yes.
- All processing of card data is outsourced to a PCI DSS compliant third party: yes (Stripe).
- Does not electronically store, process or transmit card data on its systems or premises: yes (with the flag off).
- Has confirmed the third party is PCI DSS compliant: yes (Stripe's attestation, stripe.com/docs/security).
- Retains only paper reports or receipts with card data, not received electronically: none kept.
- All elements of the payment page come from Stripe; the redirecting page is protected from script attacks: yes.
  The site is static files on Cloudflare Pages and Vercel with a strict Content-Security-Policy (vercel.json), and
  no third-party scripts run on the page that sends people to Checkout.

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
