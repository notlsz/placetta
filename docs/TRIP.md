# Trip by Tor inside Placetta (/trip/)

The founder, 2026-12-17: "integrate into placetta ... our platform will do the entire cycle from visa to starting
business to flights, hotels." Trip by Tor is his travel agency (hotels, homes, flights, cars, packages, things to do,
trains, airport taxis, cruises), kept in its own repository, notlsz/Tor-Trip. This is how it sits here.

## What is where

| | |
|---|---|
| `trip/` | The repository, vendored as it is. Its own `CLAUDE.md` and `DESIGN.md` are law for every edit under it. Commit `966ab0b` of branch `claude/airbnb-anthropic-look` |
| `scripts/trip-site.mjs` | Builds it for this site: the preview build, split into files, with this site's fonts. `npm run site:trip`, the last step of `npm run build`, writes `dist/trip/` |
| `scripts/trip-test.mjs` | `npm run test:trip` (in CI): what a stranger must not meet, and that the site's policy lets the page run and reach nothing |
| placetta.com/trip/ | The page. Linked from the footer ("Flights and hotels") |

Built, never committed: there is no `site/trip/`. To look at it: `node scripts/trip-site.mjs /tmp/t/trip`, then serve
`/tmp/t` beside a copy or link of `site/fonts` (the page takes its type from `/fonts/fonts.css`).

## What is real today, and what is not

Real: the product (search, results, a property page, flights, the planner's screens), its design, 13 suites and 435
checks on its server side, and on a machine running `node server.js`, real hotel names and places from OpenStreetMap.

Not real on placetta.com: the listings, the prices and the reviews. This site serves files and runs no code of ours on
a page visit (CLAUDE.md), and Trip's suppliers are reached through its own server, so the page here is the **preview**
build. Every page says the listings, prices and reviews are samples and that nothing can be booked. It never calls
`/api`. Checkout is a door, not a form: no card fields, no payment, no "You're booked". Search engines are asked not to
index it, and it is in no sitemap.

Never ship anything else. Without Stripe, Trip's ordinary checkout simulates a payment and then says "You're booked";
that is for a developer's machine. `test:trip` fails if the build here is not the preview.

## What turns it on (each one is the founder's to give)

1. **Where Trip's server runs.** It is one Node process with no dependencies (`node trip/server.js`). This site's host
   cannot run it. The filer's host (Render) can. Then `/trip/` either moves to that address or the build learns an API
   address, and the site's Content-Security-Policy (`connect-src`) names it.
2. **Supplier keys**, in that server's environment (`trip/.env.example`, `trip/docs/api-signups.md`): Duffel for
   flights and stays is the one account that covers both; LiteAPI, Hotelbeds and the others add rates to compare.
   `node trip/server/setup.mjs` checks each key against the supplier before it writes it.
3. **Stripe**, live keys and the webhook. A booking is made only after the webhook proves the payment
   (`trip/server/fulfillment.mjs`).
4. **Seller of Travel registration.** California requires a seller of travel to register with the Attorney General
   before selling or advertising travel, and to show the registration number in its advertising. Ask a lawyer; Odelia
   can prepare the application. Until then the page stays a preview.

When all four are in, drop `--preview` in `scripts/trip-site.mjs` (and change what `test:trip` holds) in the same change.

## Updating the copy

Work on Trip happens in its repository (or here under `trip/`, then carried back). To take a newer commit:

```bash
rm -rf trip && mkdir trip && git -C ../tor-trip archive <commit> | tar -x -C trip
npm run test:trip
git add -A trip && git commit -m "..." && bash scripts/secret-scan-local.sh   # the scan reads commits, not the folder
```

and put the commit in the table above. The nine product icons are fixed by the founder ("keep the icon ... unchanged"):
`trip/server/preview.test.mjs` holds a hash of their art.

## The plan it completes

Visa (`/visas`, the visa routes in the app), the company and its licences (the plan), then getting there: flights and a
place to stay. The next step is in the app, not on this page: the plan's last steps offering the flight and the stay for
the opening date, once item 1 to 4 above are true.
