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
  Known to renew and missing: California retail furniture dealer's license, City of San Gabriel business license,
  the county food facility health permit, the fire protection system permit. The walk prints the full list.
- The bakery plan in San Gabriel has 2 licences not verified at their source.
- Renewal rules that can't be dated from the approval (San José's business tax, Irvine's business license, a Texas
  assumed name, a $40 renewal with no date): Odelia now asks for the date printed on the licence.

## Waiting on the founder

- Online filing: 34 of the 88 licences in the ten plans go through agency portals. The worker is written and passes
  its nightly dry run; turning it on is docs/FIRST-REAL-FILING.md, steps 1 and 2.

## Log

- 2026-12-03: first walk. 69 of 69 licences Odelia can take reached the decision. Fixed: applications abroad given US
  lines; San José's build-out permit address refused by her own check; no renewal watch when the agency's rule can't
  be dated (she asks for the date on the licence).
