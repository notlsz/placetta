# Trip by Tor inside Placetta (/trip/)

The founder, 2026-12-17: "integrate into placetta ... our platform will do the entire cycle from visa to starting
business to flights, hotels." And 2026-12-31: "make the bookings work hotels and flights function", then "make booking
available on our own instead of other platforms reliance." Trip by Tor is his
travel agency, kept in its own repository, notlsz/Tor-Trip. This is how it sits here, and what it can really do.

## What is real today

Until 2026-12-31 the page was a preview: sample hotels, sample prices, sample reviews, nothing could be booked. None of
that ships any more. What ships is the **live build**, and everything on it came from a seller:

| | What happens |
|---|---|
| Hotels | With `LITEAPI_KEY` set: real hotels at today's price, paid for on the page, booked, kept under a code, cancelled there. Once the key is the live one, no other seller is offered. Without it: Booking.com, Expedia, Hotels.com and Google Hotels open with the place, the nights and the people filled in |
| Flights | With the four secrets below: found, chosen, paid for and ticketed on our own pages, under our name, with the airline's reference and our own code; given back there too. No other seller is offered. Without them: Google Flights, Trip.com (and 携程 in Chinese), KAYAK, Skyscanner and Expedia, filled in |
| Homes, cars, things to do, trains, airport taxis, cruises, packages | With `SELLER_OF_TRAVEL` set: asked of us. It lands with the plan requests (`source` is `trip`), somebody writes back with a price, nothing is charged before they say yes. Without it: the sellers of each, filled in as far as their addresses allow |

A seat and a room always come from somebody who has them: an airline, a hotel, or the company that connects us to both. What
is ours is the page, the price on it, the payment, the record and the help. A traveler never meets another brand on the way.

Nothing is earned from a link. Nothing is made up: `npm run test:trip` fails if a sample hotel is in the file.

## What is where

| | |
|---|---|
| `trip/` | The repository, vendored. Its own `CLAUDE.md` and `DESIGN.md` are law for every edit under it. Commit `966ab0b` of branch `claude/airbnb-anthropic-look`, and since then the live build, added here |
| `trip/assets/js/live/` | The live build's pages, words (English, and Chinese in both scripts), airports, and `sellers.js`, the links |
| `trip/assets/js/core/live.js` | How it asks the server, and what this browser keeps of a booking: its code and the token that proves it |
| `supabase/functions/travel/` | The server: search, hold, pay, book once, look up, cancel (`run.ts`), and the supplier's shapes (`hotels.ts`) |
| `supabase/migrations/20261231230000_travel_bookings.sql` | The bookings, and the timer that finishes one whose page was closed after paying |
| `scripts/trip-site.mjs` | Builds it for this site. `npm run site:trip`, the last step of `npm run build`, writes `dist/trip/` |
| `scripts/trip-test.mjs`, `scripts/trip-live-test.mjs` | `npm run test:trip` reads the file; `npm run test:trip-live` books a room in a real browser with the real server code and a pretend supplier (`scripts/trip/supplier.mjs`) |
| placetta.com/trip/ | The page. Linked from the footer ("Flights and hotels"), and from a store's page in the app |

To look at it with the pretend supplier: `node scripts/trip/supplier.mjs 4940`, then
`node scripts/trip-site.mjs /tmp/t/trip --api=http://127.0.0.1:4940/travel`, and serve `/tmp/t` beside `site/fonts`.

## What turns hotels on (the founder's to give)

1. An account at Nuitee Connect, which is LiteAPI (dashboard.liteapi.travel). Its test key is there at once.
2. The key as the Supabase secret `LITEAPI_KEY`. A key that starts with `sand_` is the test system: real screens, and
   every one of them says no booking is real. One that starts with `prod_` is live; they give it once a card is on file.
   Nothing needs a deploy: the page asks what is on sale each time it opens.

Nuitee is the merchant. The card is typed into their form and charged by them; no card number ever reaches us. Our
margin is theirs to pay out (their dashboard sets it). Before the live key goes in, ask them one thing: their own guide
says a page open to everyone should show the "suggested selling price". Ours shows what is charged. If they want the
other, `ratesBody` in `hotels.ts` takes a `margin`.

## What turns on flights sold here (the founder's to give)

Live flights need all four. A Duffel test key alone shows test flights, and every screen says none is real.

1. `DUFFEL_API_KEY` (duffel.com). Tickets are paid for from a balance there, so it has to hold money before the first one is
   sold: an empty balance means the airline says no and the guest's card is let go.
2. `SELLER_OF_TRAVEL`: California's registration number. The law there asks anyone who sells or arranges air or sea
   travel to register with the Attorney General first and to show the number (Business and Professions Code 17550 and on;
   oag.ca.gov/travel). It is shown at the foot of the page. Ask a lawyer whether hotels alone need it where you sell.
   Setting it also opens the trip desk for everything no supplier gives us a price for.
3. `FLIGHT_FEE_USD`: what we add for each traveler, as a number. It is on a line of its own, never inside the fare. `0` is
   allowed, leaving it out isn't: we are the seller, so our card company takes its share of the whole fare, and with no fee
   every ticket loses that much.
4. `STRIPE_SECRET_KEY`, which is there already. A live flight needs the live account.

Not shown: a fare that wants a passport number before it can be booked. No document's number is ever taken here.

## The order that keeps money and bookings together

A flight: write down, hold the card, ticket, then charge. The price is asked of the airline again before the card page opens,
and one that moved has to be accepted. The card is only held when it is paid with (Stripe, `capture_method` manual), charged
when the airline has given its reference, and let go if it says no. A charge or a refund the card company didn't answer is
asked for again by the timer, and can only happen once. Birthdays and the phone number are wiped the moment the ticket is
made or refused. Giving a ticket back asks the airline what returns, says it, and does it only after a yes; an airline that
gives credit instead of money is said so.

A room: hold, write down, pay, book. A room is held with the supplier and written down with who is staying before anyone can pay
for it. After the payment it is booked once, however often it is asked. No answer is not a no: the next look asks the
supplier for a booking with our code before it books again. Whoever paid and closed the page is booked by the timer. A
payment that ends in no booking isn't captured: the supplier releases it in one to two business days, and the page says so.

## Updating the copy

Work on Trip happens in its repository (or here under `trip/`, then carried back: the live build is here first). To take a
newer commit, bring over what changed there and keep `trip/assets/js/live/`, `core/live.js`, `css/live.css`,
`server/live.test.mjs` and the `--live` flag of `build-standalone.mjs`, then:

```bash
npm run test:trip && npm run test:trip-live
```

and put the commit in the table above. The nine product icons are fixed by the founder ("keep the icon ... unchanged"):
`trip/server/preview.test.mjs` holds a hash of their art. After changing a Chinese word: `node scripts/trip-words.mjs`.
