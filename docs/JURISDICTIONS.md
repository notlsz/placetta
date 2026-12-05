# Jurisdictions: what was wrong, what fixed it, what keeps it fixed

The founder, 2026-12-05: "build a autonomous system that surfaces underlying issues with odelia's autonomous systems for
different jurisdictions and licenses and fix them before the user ever uses it ... identify all issues to fix with
clear ways to fix them and similar issues in the future ... Find all implicit invariants, formally prove them or find
counterexamples." With his QA report of 25 licences.

Read this before changing how a place is read (src/forms/world.ts, src/geo/allCountries.ts), what a plan lists
(src/plan/preview.ts) or what Find licenses shows (src/plan/find.ts). docs/WORLD.md says what works where.

## How it is held now

- **One answer everywhere.** The sample, the signed-in search and Odelia's `show_licenses` list `licensesFor`'s rows
  (src/plan/find.ts) and nothing else: a row from the forms library, with its quote when the quote is current, or a
  row that names who to ask. A place the library doesn't map is said so.
- **Every place, every kind, every hour.** `npm run test:jurisdictions` (scripts/jurisdiction-sweep.ts) runs in CI and
  hourly (.github/workflows/jurisdiction-watch.yml), on today's date. A failure opens "Jurisdiction watch failing";
  the fixing task (every 4 hours, docs/FLOW-RUNS.md) reads it first.

## The invariants, and how each is proved

Each is checked on every member of a finite domain (proved for that domain, not sampled), so a new city, state,
country or form is checked the day it lands.

| | Invariant | Domain | Status |
|---|---|---|---|
| P1 | A place that names a country is read as that country; a city of the same name elsewhere never wins | every city the library knows against every country's name (209 × 202 = 42,218 readings), and every place below | Holds. Counterexamples found and fixed: San José, Costa Rica (read as California), Valencia, Venezuela (Spain), London, Ontario (England), Hamilton, ON and Victoria, BC (the US) |
| P2 | Every library row is filed where the place is, priced in its currency; abroad no row names a US agency | 468 places × 11 kinds = 5,148 plans | Holds |
| P3 | A row that names who to ask never stands beside a library row for the same step | the same 5,148 plans | Holds. Found and fixed: Nebraska's and Delaware's sales tax permit and unemployment account twice; Iowa's food licence missed ("processing plant" contains "plan") |
| P4 | Odelia's sentence counts what the list shows; a row "from the agency's own page" has that page and its quote; a row naming who to ask states no fee or quote | the same | Holds. Found and fixed: "1 license ... each from" |
| P5 | Every fee shown is in the place's own currency | the same | Holds |
| P6 | "Local permits aren't in the library" only where none are listed; a territory that is its own city is never said to lack them | the same | Holds. Found and fixed: Macau; Salt Lake City said "none are listed" over listed rows |
| P7 | A bar lists an alcohol licence, a money transfer business a money licence, a food place a food permit (from the library, or naming who to ask) | the same | Holds. Found and fixed: no food licence for a restaurant in Bangkok, Jakarta, Manila, Kuala Lumpur, Santiago, Bogotá, Buenos Aires, Nairobi, Johannesburg or London, Ontario; no alcohol licence for a bar in about 200 places abroad; no money licence in New York or Hong Kong (the QA report); a "Café" with its accent (and a pâtisserie, a taquería) planned as a shop with no food steps everywhere |
| P8 | No place and kind lists fewer rows from an official page than the last recorded run | the same, against scripts/eval/jurisdiction-baseline.json | Hourly watch only (time passing is the point) |
| R | The thirty release questions: what each must list, never show, and list once | scripts/eval/release-set.json | Holds |
| S | One resolver: no surface keeps a list of its own | src/agent.ts, src/agentCore.ts, src/live.ts | Holds |

Also properties in `npm run test:lessons`: the country reader's traps (San José, Costa Rica; Ontario, CA; Hong Kong,
China; Newcastle, New South Wales ...), and the sample reading a mapping request's place in Chinese (梳理澳門奶茶店需要的
全部执照 was answered for San Jose).

## Found by reading the agencies' own pages

- Pennsylvania's Department of Agriculture licenses retail food places except where a county health department does:
  "These counties include Allegheny, Bucks, Chester, Delaware, Erie, Montgomery, and Philadelphia." (its retail food
  page, read 2026-12-05). Pittsburgh and the other counties' main towns now name the county's health department;
  where the Department licenses, its licence carries the plans, so no plan review is sent to a city office that
  doesn't exist. Open: read each county's own page and add its permit.
- Where a state itself permits food places (Delaware's Division of Public Health), plan review names that office.

## Open, with the way to fix each

| Issue | Way to fix | Who |
|---|---|---|
| `npm run test:e2e`: 5 "f. filing" checks fail on main since the white-glove change (a filing with no route goes to a specialist; the checks expect the business to get a packet) | Decide which the product means (the white-glove commit says the specialist), then make the checks say it | fixing task |
| The six Pennsylvania counties' own food permits | Read each county health department's page, add its form with its sentence | fixing task, one a run |
| 62 lessons have no row saying what test holds them | scripts/eval/lessons-backlog.json; each: read the lesson's Rules, find or write its test, add the row | fixing task, one a run |
| Early access is built and off | `update public.app_settings set early_access = true where id;` | the founder |
