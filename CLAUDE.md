# Placetta: notes for agents working in this repo

## Lessons

Read [docs/LESSONS.md](docs/LESSONS.md) before you change the chat, Odelia's bot, or anything that draws on a canvas.
It records what broke in production, why, and the rules that came from it. In short:

- Every third-party visual sits inside a quiet boundary (`<Guard quiet>`, `src/SafeBoundary.tsx`).
- Animation math is clamped where it is computed, and tested at its extremes (`scripts/bot-avatars-math.mjs`).
- Any change to the chat or the bot must pass `npm run test:bot` and `npm run test:crash`.

When something breaks in production, add an entry there.
Every lesson has a row in [docs/LESSONS-TESTS.md](docs/LESSONS-TESTS.md): its property in `npm run test:lessons`,
its detector in `npm run test:edges`, or why it has neither. Add the row with the lesson.
Every bug fixed in the git history has a row in [docs/FIXES-TESTS.md](docs/FIXES-TESTS.md): its property in
`npm run test:fixes` (`scripts/fixes/`), the lesson property that holds it, or why no property can. When you fix a bug,
add its property (it must fail on the commit before your fix) and its row.

## Logos are never cut (the founder, 2026-12-25: "ensure these never happens again anywhere, create a rule")

Any logo, ours, a sponsor's, a customer's or an agency's, on any page, at any width, is drawn whole. In practice:
- A window onto a shared drawing (`<svg viewBox><use href="…#symbol">`) starts at `0 0` and has the symbol's own width and height.
- A logo file holds shapes, never live type (`<text>`): each phone has its own font, and a wider one runs out of the frame.
- A logo's `<img>` keeps its proportions (`width: auto`, or `object-fit: contain` where a `max-width` can hold it), and no box over
  it hides part of it.
- Run `npm run test:logos` after adding or moving a logo, or touching a header or a footer. It is in CI, and
  `scripts/fit-check.mjs` reports a cut logo on any page it opens, the app's too.
- In a box whose height comes from `aspect-ratio`, center with `position: absolute; inset: 0; margin: auto` or flex, never a grid: on
  an iPhone a grid leaves it at the top. A picture's shadow is a gradient under it, never `filter: drop-shadow`.

- The companies on /customers and /partners are one file (`site/logos/companies.svg`) and one list (`scripts/seo/companies.mjs`); how to add
  one is in [scripts/art/logos/README.md](scripts/art/logos/README.md). The words over a wall must be true of every name on it: "built for",
  unless the company has signed.

## The sign over the shop is a built one (the founder, 2026-12-26: "make it like its a real sign")

What hangs over the shop on the first screen is letters with a lit face, metal sides and lamps that light the wall, made on the visitor's
machine by `src/site/lit.ts` and hung by `src/site/sign.ts`; it was fitted to one photographed in a light simulator (`scripts/art/lit`). The
page's own two words are pictures it made ahead (`site/img/sign`, committed) in English and Chinese; in any other language they are hung
as a visitor's name is (`sgSays`, site/landing.js). After changing either file, the sign's typeface or the
street behind it: `npm run lit:pictures`, then `npm run test:lit` and `npm run test:doors`. Words that glow by a text shadow (`.flat`, `.bare`)
are only for a browser that can have neither.

## The type check is `npx tsc -b`

`tsc -p .` reads a file that lists no files, finds nothing and says nothing (docs/LESSONS.md, 2027-01-01).

## What the build makes is not in the repo

`site/guides/` (6,760 files), `site/stores-check.js`, `site/email-check.js`, `site/delaware.js`, `site/plan.js`, `site/desk.js`, `site/desk-pdf.js`, `site/door.js`,
`site/door-maker.js`, `site/where.js`, `site/where.txt`, `site/line.js`, `site/card.js`, `site/shift.js`, `site/sign.js`, `site/flag.js`, `site/beam.js`, `dist-single/` and Odelia's server copy (the six
bundles `npm run build:agent` writes under `supabase/functions/`) are built, never committed. Run `npm run build:agent`
before the deno tests, `test:e2e` or `test:qa` on a fresh checkout (the last two do it themselves).
The deploy builds the guides (`npm run guides:build`, the same bytes every time), so the live pages don't depend on a
copy in the repo. Before serving `site/` or running `test:seo` on a fresh checkout:
`npm run beam && npm run site:check && npm run guides:build`.
After changing what a guide says: `npm run seo:all` (the guides, then the sitemaps they re-date), then commit
`scripts/guides-dates.json` and the changed files under `site/`.
The forms the free plan fills in ("Type it once", `src/site/desk.ts`, `src/once/`) are packed by the same build, from the
pictures in `scripts/once/pages/`. After a form's PDF or map changes, run `npm run once:pages`; `npm run test:once` fails
until you do. A new form's lines go in `src/once/lines.ts`, read beside the form itself. A filing made on an agency's own
site, with no paper of theirs in the repo, goes in `SITES` there: its answers go on a sheet of ours (`scripts/once/sheet.ts`).
Each of them also opens by itself, at `/plan?form=<id>`, from its guide page: what it asks is worked out from its lines, so a
new form needs nothing more for that.
`dist/trip/` (placetta.com/trip/, Trip by Tor) is built last by `npm run build` from `trip/` and is never in `site/`.

## The site's host serves files, and the live site is not a test bench (2026-12-12)

Vercel paused all of placetta.com for 30 days when a middleware that ran on every request used up the Hobby plan's
4 hours of CPU (docs/LESSONS.md, 2026-12-12, two entries). A page visit runs no code of ours, on either host: on
Vercel the one middleware matches `/app/region.json` only, with no function and no cron (`npm run test:agent`
checks); on Cloudflare Pages `functions/[[path]].js` runs only on the paths `_routes.json` names
(`scripts/cloudflare-pages.mjs` writes it from `vercel.json`; the app's own page is a file, and each build keeps the last
version's app files, so a page never outlives them; `npm run test:host`). A redirect or a header is a line in `vercel.json`,
written plainly enough for that script to carry; anything else is done at build time or on Supabase.
Measure speed, layout and links on a local build (`npm run beam && npm run site:check && npm run guides:build`, then
serve `site/`). The live site is measured once per deploy, three runs a page at most, never in a loop: our own
headless runs were a tenth of its traffic. A push that changes nothing the site is built from is not built
(`scripts/vercel-ignore.sh`); keep its list in step with `.github/workflows/deploy-site.yml`.

## Also read

- [docs/FLOW-RUNS.md](docs/FLOW-RUNS.md): the nightly walk of every flow and the task that fixes what it finds; its
  limits, its open work and its log. Read it before working on a flow, and log there when you fix one.

- [docs/growth/README.md](docs/growth/README.md): the growth playbook and one file per market. Read it before any work on
  a country, a city, market pricing, market landing copy or partners, and log what you learn in that market's file.

- [docs/WORLD.md](docs/WORLD.md): what works in every country and what is verified in which. Read it before saying a
  place "works", and before touching how a place is read (`src/geo/allCountries.ts`, `worldPlaces`, `src/plan/line.ts`).

- [scripts/store-photo/README.md](scripts/store-photo/README.md): the photographs in the store's view (`src/road`, "Step
  inside" on Stores). After any change to a shape in `scripts/store-photo/shop.ts` or `kit.ts`, run
  `npm run store:photos <folder>`; `npm run test:road` fails until you do.

- [docs/SECURITY.md](docs/SECURITY.md): what must never ship to the browser.

- [docs/LINE.md](docs/LINE.md): the line outside a store before it opens (`/line`, `src/line`): nobody is asked who they are, every number on
  it is counted. `npm run test:line` after touching any of it.

- [docs/RUN.md](docs/RUN.md): every store, tomorrow (`/run`, and Run in the app): how many people come, what to bake, who practices what, a store copied. Its
  numbers are measured; change one only from a run of the code that ships. `npm run test:run`.

- [docs/CARDS.md](docs/CARDS.md): a guest's card (`/card`, Run's Guests, `supabase/functions/card`): a line of a scarf a visit. Nobody is asked who they are,
  nothing is won by chance, and no counter of ours is on it. `npm run test:card`.

- [docs/TRIP.md](docs/TRIP.md): Trip by Tor, the founder's travel agency, vendored in `trip/` and served at /trip/: hotels
  booked on the page once `LITEAPI_KEY` is set (`supabase/functions/travel`), every other search opening real sellers filled
  in. Read it before touching any of it; `trip/CLAUDE.md` and `trip/DESIGN.md` are law under that folder. Nothing made up
  ships: `npm run test:trip` and `npm run test:trip-live`.

## Anything in the United States: America.gov's route first (the founder, 2026-12-04)

The founder wants every US question to start from America.gov's full flow and steps (GSA's answer site: "Every answer
comes from official government websites with links to the original sources"). It refuses automated readers (robots)
and, as read on 2026-12-02, its terms forbid automated tools and it has no API, so no agent and no part of the product
calls it. What that means in practice: start from the official pages it draws on (sba.gov for the federal steps, the
state's Secretary of State, the agency's own page, the city's code), follow the same order of steps it would give,
and quote each value from that page (docs/LICENSES-MAJOR.md, "America.gov"). A person may read America.gov by hand
and hand over its links; its answers are leads, never the source. Its own terms say to check the linked source for
anything involving money or a deadline.

## How every task runs (the founder's standing workflow, 2026-10-30)

For every task the founder assigns, run this loop, and keep running it until the work scores 9.5 or better:

0. Write the done list first: the steps or parts that must all be true for the task to count as done. Check them
   off at the end, and say which aren't.
1. Compare. Look at how the companies he named do it (Muse, Instinct, Grok Bot, Claude Duet, OpenAI Dots, Gemini
   Spark, Sierra, Legora, Harvey, Devin, EliseAI, Genspark, Decagon, Armadin, Factory, Poke, Lindy, Hermes Agent,
   Parloa, Chai Discovery, Hark, wonderful.ai; docs/COMPARE-ALL.md) and copy what already works. Invent only when
   nothing does.
2. Do it.
3. Check and reconfirm it: run the tests, look at screenshots at 375, 768 and 1280, run `scripts/fit-check.mjs` and
   `scripts/fit-check.mjs --align` (two passes: what fits, and what lines up; docs/LESSONS.md, 2026-12-09).
   Anything new in the app once more with `--dark`, the app's dark look (docs/LESSONS.md, 2027-01-01).
4. Score it out of 10 against them, honestly.
5. Confirm it works as intended, end to end.
6. Adjust what falls short, then repeat from 1.
7. Learn from every mistake: when something was wrong (yours, a test's, production's), find why, write the rule in
   docs/LESSONS.md, and check for it from then on. Never make the same mistake twice.

The founder only assigns tasks. Work you know a task needs, do without asking. Odelia follows the same loop on
clients' filings (src/live.ts, "Every job runs one loop"); filing, paying and sending still wait for approval.
