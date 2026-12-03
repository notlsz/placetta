# Flow runs: Odelia's flows, tested and fixed without being asked

The founder, 2026-12-03: "make it so she is able to work on her own to test and fix flows on her own without me asking".
Two things run every night:

1. **The walk** (`.github/workflows/flows-nightly.yml`, 07:43 UTC): ten test accounts made the way sign-up makes one,
   each plan taken to the agency's decision (`npm run test:sectors`); every licence in the library from the question to
   the renewal date (`npm run test:agent`); every lesson's property; Home as people see it. A failure opens the issue
   "Nightly flow walk failing"; a pass closes it.
2. **The fixing task** (a scheduled Claude task on this repository, nightly): it pulls main, runs the same walk and the
   proof re-read, fixes what stopped, adds the lesson and its test, and pushes only when every suite passes. It writes
   what it did under "Log" below, newest first.

## What the fixing task may and may not do

May: change code, tests, the registry and the licence library (each new fact with its sentence and source, re-read);
add a sector, a city or a licence to the walks; record lessons.

May not: write to production (Supabase, Stripe), contact anyone, file, pay or send anything, add or change a secret,
publish a claim about customers, or turn a failing check off to get a pass. What needs the founder goes under
"Waiting on the founder", once, with the one step it needs.

## Open work the walk shows (2026-12-03)

- Approved licences whose form carries no renewal rule: read each agency's page and add the rule with its sentence.
  Known to renew and missing: City of San Gabriel business license, the county food facility health permit, the fire
  protection system permit. The walk prints the full list (20). Done: California retail furniture dealer's license
  (2026-12-03, every two years, `renewsProof` on the form).
- The bakery plan in San Gabriel has 2 licences not verified at their source.
- Pages that answer "not found" and are carried on their last-seen day: each one moved or was taken down, and is to be
  found at its new address before the day runs out. Thailand's VAT page (rd.go.th/english/6043.html, its whole
  English section answered "404" on 2026-12-03, last seen 2026-12-01). Answering 404 since 2026-12-01 and last seen
  in October: Milan's four pages (fareimpresa.comune.milano.it), Dallas's food permit page, Irvine's business licence
  PDF, Istanbul's food registration PDF, Mississippi's manufactured food page. The re-read prints the list.
- `npm run test:accuracy` is red on main (6 checks: the fail-closed sweep on `arc-building`, the two "120 days on"
  checks, the aged-out seller's permit answer, the FDA renewal answer, 4 proof rows) and no CI job runs it. It was red
  before this run and is not in the walk. Fix it, then put it in CI so it can't go red unseen again.
- Texas: `Standard Expedite` is the only tier whose time the Secretary of State states loosely ("typically within 2-3
  business days"); the same-day and next-day tiers and all five forms were re-read on the new site on 2026-12-03.
- Renewal rules that can't be dated from the approval (San José's business tax, Irvine's business license, a Texas
  assumed name, a $40 renewal with no date): Odelia now asks for the date printed on the licence.

## Waiting on the founder

- Online filing: 34 of the 88 licences in the ten plans go through agency portals. The worker is written and passes
  its nightly dry run; turning it on is docs/FIRST-REAL-FILING.md, steps 1 and 2.
- Texas SOSPortal: the Secretary of State's new site (2026-12-03) and the portal's entry page both open
  texas-sos.appiancloud.us behind a sign-in. Before the first Texas filing, sign in once with your SOSPortal account
  and confirm the Form 205 and Form 503 screens still match the worker's steps.

## Log

- 2026-12-03 (night): the seven suites passed (69 of 69 licences to the decision). The re-read of 1,804 sentences
  found the Texas Secretary of State had moved its whole site: 15 addresses on five filings (Forms 201, 205, 301, 304,
  503), cited in 69 places, led to a "Redirect" page. Fixed: every sentence found again on sos.texas.gov and the links, proofs, address
  rules and filing routes moved there; both page readers now treat a site's own "not found" page as not read, so
  Thailand's VAT rule kept its last-seen day; Python caches left the repo. Widened: California's retail furniture
  dealer's license renews every two years, with the Bureau's sentence. Left: 15 sentences not on their pages (the
  same 15 as on 2026-12-01, none claimed), 45 pages unreadable from here today.
- 2026-12-03: first walk. 69 of 69 licences Odelia can take reached the decision. Fixed: applications abroad given US
  lines; San José's build-out permit address refused by her own check; no renewal watch when the agency's rule can't
  be dated (she asks for the date on the licence).
