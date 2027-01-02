# Run: every store, tomorrow

The founder, 2026-12-31: "make it easy for businesses like portos bakery to standardize, make efficient their daily operations growing and scaling business without losing its quality ... make it so any dumbass can run it ... make opening a new branch as easy as
copy and paste ... cameras that track traffic, smart predictions based on weather ... training materials or guides ... identify shortsides, identify strengths of each store ... take inspiration from paul smith ... rewards systems".

It starts from what the head of such a company wants to know before bed: how many people come tomorrow. Everything else hangs off that number: what to bake, who stands where, what to practice, which store knows something the others don't.

## What is where

| Where | What |
|---|---|
| `placetta.com/run` (`scripts/seo/run.mjs`, `site/run.html`, `site/run.css`) | The page, English and Chinese. Its words, questions and the accuracy table are HTML; what moves is put in by `site/run.js` |
| `src/site/run.tsx` | Puts the parts on that page, one at a time once it is idle, all at once when a link into it is pressed |
| `src/run/RunPage.tsx`, `run-app.css` | The same parts in the app (Run), on the business's own stores |
| `src/run/ui/` | The parts: the shop front and its street, the day, the oven, practice, the stores, copying one, the cards, the door, the sums, a file |
| `src/run/lineup.ts`, `ui/Lineup.tsx` | The two minutes before the doors open: what the crew is told, in English, Spanish and Chinese |
| `placetta.com/shift` (`site/shift.html`, `src/site/shift.tsx`, `src/run/crew.ts`) | The crew's own page: the games, at their store, from the code by the staff door |
| `src/run/*.ts` | The arithmetic, with no React and no network: `forecast`, `bake`, `people`, `strengths`, `school`, `count`, `regulars`, `calendar`, `csv`, `cost`, `day`, `front`, `look`, `own`, `tell`, `unit`, `pull` |
| `src/run/sample.ts` | A chain that is made up: six stores, fourteen months of days. Whatever shows any of it says so |
| `supabase/migrations/20270101090000_run_days.sql` | `run_days`: one row a store and a day. `supabase/tests/run_days.sql` |
| `supabase/functions/integrations/days.ts` | A till's days (Square, Toast), read only: orders by the hour and how many of each thing, never who paid or what |
| `supabase/functions/street/sky.ts` | The weather over a store, ahead and behind |
| `src/live.ts`, `tomorrow_at_store` | Odelia's answer to "how busy are we tomorrow", from `tell.ts`: the page's own number |
| `scripts/art/run/` | The shop front and everything in it, modeled and rendered by us; nobody's characters, nobody's brand |

`npm run test:run` after touching any of it.

## How right it is, and how to find out again

Two bakeries published their days. Each day is guessed from the days before it only, the way it would have been the night before.

| | Kiel, Germany, last 730 days | A village in France, last 365 days |
|---|---|---|
| This | 9.1% off a day | 13.1% |
| The same day last week | 13.6% | 18.0% |
| The average of the last four | 14.1% | 23.1% |
| Its range was right | 81% of days | 77% |

What it isn't good at, measured: in its first sixty days at Kiel it was off by 7.0% and last week's same day by 6.4%. A store that has just begun does as well with last week, and the page tells an owner so when that is true of their own days.
Hour by hour, the French shop's hours were off by 23.5%, last week's hours by 30.7%.

Baking, replayed on a year of the French shop's receipts (what was asked for after the shelf was empty isn't in a receipt, so it is filled in from how fast it had been selling; what a thing costs is taken as 35% of its price):

| | Thrown away | Turned away | Lost a day |
|---|---|---|---|
| What sold last week, and a tenth more | 25.4% | 10.8% | 95.27 |
| Ours, planned the night before | 22.3% | 6.1% | 73.45 |
| Ours, and the number moves with the till | 21.2% | 6.0% | 69.87 |

That is the 27% on the page. It is one shop's year replayed, not a store that used it.

The data: `maren-handwerk/week2` and `Panda-Script/French-Bakery-Daily-Sales` on GitHub. Neither is ours to keep, so neither is in the repo. To measure again, download them, read them with `csv.ts` and score them with `score()` (`forecast.ts`); change a number on the
page only from a run of the code that ships.

The counter over the door: on two short films from above it counted the 6 and the 7 who walked in. On made-up streets, where the truth is known, it is off by 7 to 13 in 100, and by 24 in 100 when people look a third larger than it was told. People who walk touching each
other are counted as one. It is good enough to see a busy hour and a slow one, and not to settle an argument about one person.

## Two minutes before the doors open

Ritz-Carlton begins every shift with a line-up of ten to twenty minutes: the day, one of its standards, and a story of somebody who did something well
([NIST](https://www.nist.gov/blogs/blogrige/ritz-carlton-practices-building-world-class-service-culture), [Workforce](https://www.workforce.com/news/exceptional-customer-service-takes-the-ritz-touch),
[4Hoteliers](https://www.4hoteliers.com/features/article/1915), read 2027-01-01).
It works because it never changes and is never skipped, and a shop skips it because somebody has to prepare it. Here nobody does (`lineup.ts`): how many are coming, when it is worst and who stands where, what comes
out first, the rain, one game to play, how many gold lines may be given and today's animal, and who did something well yesterday. Whoever runs the shift taps and reads.

- It is said as roughly as it is known: about 1,030, never 1,028. A day is measured by the same day last week, or by a usual one when last week's had a name.
- It never holds an amount of money. Days counted in money are told as busier or quieter.
- The last thing is a question, and the answer is theirs: nothing of ours says who did well.
- Odelia has the same words (`told`, `line_up`), and can text them, once somebody says yes.

## The crew's own page

`placetta.com/shift?n=…&w=…&t=…` is the five games at somebody's store: its name, its wall, its trade and four of its own things are in the address, so nobody signs in and nothing of it is on a server of ours.
It opens in the phone's own language (English, Spanish or Chinese) at what is due that day. What somebody has practiced is kept on their phone (`placetta-practice-…`): right moves it a box up and away for longer, wrong brings it
back tomorrow, and a box is packed against their own best time. There is no counter on the page, ours or anyone's: whoever plays works for a customer. In the app, Practice prints the sign for the staff door and copies the link;
the line-up's chat text has the link under the line that asks for a game, and its sheet has the code. `npm run test:shift` plays all of it.

- How cold is cold enough is a rule of the FDA's. Where a store isn't in the United States, that game isn't there.
- Nothing in a game is somebody made up once the store is real: no Mei, no Sam.
- Anybody can write an address. What is taken from one is a name, a color, a trade and pictures of ours (`crewFrom`).
- An owner doesn't see who has practiced. To know if somebody is ready, they look at the phone together.

## Where its numbers come from

- **Days.** A file the till exports, whatever it is called and however it writes a date or money (`csv.ts`), read in the browser. In the app, Square or Toast, in stretches as long as the till can answer, newest first (`pull.ts`).
- **What a day is counted in.** People, orders or money, and never two of them in one row (`unit.ts`, `own.ts`). Days in money say nothing about hands, days with no hours say nothing about the busiest one, and the page says that in place of a number.
- **Weather.** The United States: the National Weather Service. Elsewhere: MET Norway. Days gone by: NASA POWER. Each store has its own. Without it, the number is given without rain in it.
- **Days with a name.** `calendar.ts`: what shops notice in each of 31 countries, Easter and the lunar days worked out.
- **What a chain loses.** `cost.ts`: three published rates, each with who said it, and sums anybody can do again. Only the one we measured says how much comes off it.
- **Rewards.** `regulars.ts`: what has worked in each country, with where that was read. The card itself is [CARDS.md](CARDS.md).

## Rules

- Nobody is ranked. A store is compared with the others on one thing at a time, the worst of one is the best of another, and a bad Tuesday isn't a pattern (`strengths.ts` pulls a few days toward the middle). Nothing here says who to let go, and nothing will.
- Practice belongs to whoever does it, and stays on their phone. What they get wrong comes back to them.
- The door keeps two numbers, in and out. The picture is 128 by 72 gray dots, looked at and let go; no face, no name, nothing sent.
- The look is the shop's own. Its stripe is made from what it sells, as wide as it sells; the founder's word was Paul Smith, and no stripe of theirs is copied.
- It says what it would do. Ordering, scheduling and paying are the owner's.
- Their days are theirs: they come out as a file and are deleted with one press.
- In the app a part asks how much room it has (`@container main`), not how wide the window is, and every surface that is paper is named at the end of `run-app.css`, so that the app's dark look leaves it its ink. Look at a change at 390, 1,024 by 768 and 1,280, once in the
  dark look (`scripts/fit-check.mjs --dark --only run`).

## What isn't there yet

- **A guest's card in a wallet.** The card works from the code by a register ([CARDS.md](CARDS.md)). Inside Apple Wallet, Google Wallet, LINE, KakaoTalk or WeChat it takes accounts that are the founder's to open.
- **The sensor in the walk-in and the scale under the bin.** Priced and chosen, not connected. The page says so beside each.
- **A till read at night.** It is read when somebody opens Run.
- **A real till.** Square's and Toast's answers have been read from stand-ins made to their documents, and no real account has been connected.
- **A price.** The page says it isn't on sale.
