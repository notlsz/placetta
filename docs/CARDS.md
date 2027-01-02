# A guest's card

The founder, 2026-12-31: "launch rewards systems for each enterprise client ... make our rewards system never done before and incorporate top successes in the world's most successful rewards system (each country should have different ones most successful to that country)."

A code stands by the register. A guest scans it, taps what they had, and a scarf gets one line longer, in the color of that thing. After a winter it is the only one of its kind, because nobody else ate exactly that. It opens in the phone's own browser: nothing to install, no name, no number.
Two kinds of line can't be bought: gold, when somebody behind the counter gives one because they feel like it, and white, for two people who came together.

| Where | What |
|---|---|
| `site/card.html`, `card.css`, `src/site/card.ts` | The page the code opens: `placetta.com/card?s=<code>`, in eight languages by the phone's own. `?s=sample` is a bakery that isn't real, and says so |
| `src/card/scarf.ts` | The drawing: the rail, the animal behind it, every stitch, the awning. Once, and again only for a line that is being knitted |
| `src/card/words.ts`, `sample.ts` | Every word of the page; the made-up bakery |
| `supabase/functions/_shared/cards.ts` | What a card earns, and when. The server, the page and the owner's panel all read this one. It is the one shared file with rules in it that a browser may have (`vite.config.ts`, serverOnly) |
| `supabase/functions/card` | The public side: `see`, `knit`, `give`, `gold`, `forget` |
| `supabase/migrations/20270101120000_guest_cards.sql` | The tables, what the function may do, and the owner's two functions |
| `src/run/ui/Cards.tsx`, `src/card/owner.ts`, `print.ts` | The owner's side, in Run under Guests: hand them out, what is given, the counts, the sign for the register and the crew's month |
| `src/run/regulars.ts` | What each of nine countries starts with, in its own language, and who there it was learned from |
| `scripts/card-test.mjs`, `supabase/functions/card/run_test.ts`, `supabase/tests/guest_cards.sql` | What holds it: `npm run test:card`, `deno test`, `scripts/test-db.sh` |

## How something is handed over

A guest's gold tag hangs off the line that earned it. They show it; whoever is at the counter holds a button on the guest's phone and taps today's animal, one of ten. The crew knows which: it is in the app, and on a sheet for the wall behind the counter.
Nobody signs in, no device is needed at the register, and a guest pressing the button alone has one chance in ten, twice a day. The animal comes from a secret of the brand's own, so it can be printed for a month and not worked out from outside.

## Rules

- **Nobody is asked who they are.** A phone makes up a word and keeps it; we keep its hash, mixed with the brand, so a phone isn't the same guest in two brands. There is no list to sell, leak or write to, and an owner sees counts. "How many came back" is said of at least twenty people who have had two weeks to.
- **Nobody counts them either.** A guest of our customer is not our visitor: no analytics on this page, ours or anyone's (`scripts/seo/build.mjs`, `GA_SKIP`).
- **Nothing is won by chance.** A prize by chance for buying something is a lottery, and a store may run one only under rules of its own. A plan can't say one (`planOf`), and no country's starts with one.
- **No money is held.** Nothing is paid ahead, no points are worth anything, and nothing expires but a week's own coupon.
- **The gift is the store's.** What it is, and after how many lines, is the owner's to write. What somebody has earned stays theirs when the plan changes.
- **A line is a visit.** One in two and a half hours, three in a day. The code's address says it was scanned at the register, and the page takes that out at once, so a page kept or sent on has nothing to tap. Somebody who photographs the code can still add a line from home: it costs them a visit to spend it, and a store that minds can print a new sign.

## What each country starts with

| Country | It starts as | Because there |
|---|---|---|
| United States | 5, 12 and 30 lines, and the scarf's birthday | Starbucks rebuilt its own into three levels in 2026 |
| United Kingdom | The tenth is free | Greggs: nine stamps, then one free |
| South Korea | Seventeen lines in a season, for a thing nobody can buy | Starbucks Korea's e-Frequency |
| Japan | 5, 10 and 20 lines, no points, and each line says which shop | Everyone has five kinds of points already |
| Taiwan | One at 10, kept for them until they want it | 7-ELEVEN's buy ahead, pick up later |
| China | Bring somebody and you both get one | Mixue |
| Mexico | Something on the very first visit | OXXO's Spin Premia pays at the till the same day |
| Germany | Their usual for less, once a week, and a button that deletes everything | PAYBACK's coupons |
| Canada | 4, 8 and 16: small and soon | Fast food and coffee lead what Canadians like |

The numbers and where each was read are in `regulars.ts`, and on placetta.com/run beside each.

## What isn't there yet

- A card inside Apple Wallet or Google Wallet, LINE, KakaoTalk or WeChat: each takes an account with them that only the founder can open.
- A line that goes on by itself when somebody pays. That takes the till's own customer, and a guest who says yes to it.
- Paying ahead, as in Taiwan: it is money held for somebody.
- A real store. It has been walked in a browser against the function's own rules, and the database's against a real Postgres; nobody has knitted a line yet.
