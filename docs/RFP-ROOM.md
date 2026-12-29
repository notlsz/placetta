# The proposal room (`/app/rfp`)

Internal: a buyer's request for proposals goes in, and out come whether to bid, a checklist of everything it asks for with the
page it asks it on, and a draft of Placetta's answer, scored as the buyer would score it. The founder asked for it on
2026-12-29, for the Placetta team only. Nothing public links to it, it is in no sitemap, and its words are left out of the
public translation file (`scripts/i18n-catalog.mjs`).

It writes. It never sends a proposal, contacts a buyer, signs, or registers anywhere.

## Who gets in

This project confirms a new account's email without mailing it (GOTRUE_MAILER_AUTOCONFIRM), so an account that says
`anybody@placetta.com` proves nothing. An account is let in by name:

- `admin@placetta.com`, by that account's own id, in the migration.
- Anybody else with an exact `@placetta.com` address, once a code mailed to it is typed back. Three codes an hour, ten
  minutes each, once.

An account whose address changes is out at once, one taken off the list (`rfp_people.removed_at`) can't ask for a new code, and
an account with two-step sign-in has to have used it. The database decides (`rfp_standing`): every table is read under it,
nobody but the function writes, and the function asks it again before every action. The page's code is only fetched after the
database has said yes. `supabase/tests/rfp_room.sql` and `scripts/rfp-walk.mjs` hold all of this.

To let somebody out: `update rfp_people set removed_at = now() where email = '...'`.

## How it works

`supabase/functions/rfp/engine.ts`, one step at a time, each saved before the next:

1. **Read** every page. Each requirement is kept only if its words are found again on the page it names. Every sentence with
   shall or must that nobody noted goes to a second reading, so nothing drops in silence.
2. **Settle** dates, limits, scoring and order, and where the request says two things.
3. **Decide**: what a bidder must be against what is on file, and bid or not. A no stops there until a person says go on.
4. **Plan** the sections in the buyer's order, sized by the buyer's points, with what every section must say the same way.
5. **Write** from confirmed facts only. What isn't on file is a gap for a person.
6. **Mark** each section by a model that didn't write it, and by rule; rewrite once; then score the whole.

The rule (`weigh` in `src/rfp/kit.ts`) is code, not a model: a past, a client, a certificate, a result or a price with no
confirmed fact behind it becomes a gap whatever any model thinks. A date, a plan or a target is ours to offer, and goes on the
list of what the section commits us to.

What may be said is `rfp_facts` ("What we can say" on the page). A person confirms each. The first 23 come from Placetta's own
published pages. Left out on purpose, because no record backs them here: the number of businesses served, and years.

Models: Haiku reads, Sonnet settles, plans and marks, Opus decides and writes. At most $15 a request (`RFP_BID_USD`) and $60 a
day (`RFP_DAILY_USD`). `RFP=off` closes it.

## How well it does (2026-12-29)

Stronger models stood in for the live mix, through `RFP_QUEUE` (`scripts/e2e/rfp-models.ts`), so expect somewhat less until a
live run is read.

| Request | What it is | Its call | Draft |
|---|---|---|---|
| VA, elevator maintenance (36C25627Q0262) | Real, sources sought | Don't bid: no licensed technicians | None |
| Pantex, architect and engineer selection (2027-01-001) | Real, scored qualifications | Don't bid: not a design firm | None |
| Air Force, market and technology analysis (FA714627RMLMA) | Real, request for information | Don't answer: no defense work or clearances | None |
| VA, pension claims automation (36C10D27Q0017) | Real, request for information | Don't answer. Drafted anyway | 29 of 100, 62 with its gaps filled (before the fix below) |
| Harbor Valley, permit guidance service | Invented by us, scored | Bid, once references, registration and insurance are settled | 39 of 100, then 48 after the fix below, 78 with its gaps filled |

What holds the scores down is what isn't on file: clients who can be called, named people, a price, insurance. No wording
closes those. It can't use photos yet, and it reads a scanned page only by picture.

## Tests

`npm run test:rfp` (the rules and the Word file), `scripts/rfp-walk.mjs` (who gets in, and a request walked in a browser;
`--by-hand` without one), `supabase/tests/rfp_room.sql`.
