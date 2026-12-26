# Trip by Tor

A complete, working online travel agency — stays, flights, car rentals, packages,
things to do and cruises — with real search, filtering, checkout and trip management.

No framework, no build step and no dependencies. Out of the box every property,
itinerary, price, review and photograph is generated deterministically from a seed,
so the same URL always produces the same results — and it works offline.

It can also pull **live inventory** from a real supplier. See *Live inventory* below.

---

## Running it

**Option A — the single file**

Open `trip-by-tor-standalone.html` (in the parent folder). That one file is the
entire application; double-click it and it runs — no server required.

It is bundled as a single classic `<script>`: no ES modules, no `blob:`/`data:`
URLs and no network requests, because browsers restrict module loading on
`file://` pages. Every image is an inline SVG data URI.

**Option B — the dev server**

```bash
node server.js
```

Then open <http://localhost:4173>. Pass a port as the first argument to change it
(`node server.js 8080`).

Rebuild the single-file version after changing any source:

```bash
node build-standalone.mjs
```

**Option C — a public preview on a static host**

```bash
node build-standalone.mjs out/index.html --preview --split --no-webfonts \
  --host-name=Placetta --host-href=/
```

`--preview` marks the page as a build with nothing behind it
(`assets/js/core/preview.js`): one strip on every page says the listings,
prices and reviews are samples, the app never calls `/api`, and checkout is a
door instead of a form. `--split` writes `app.js` and `app.css` beside the page
for hosts whose Content-Security-Policy refuses inline script; `--no-webfonts`
leaves out the Google Fonts links for the same hosts. Without Stripe the
ordinary checkout simulates a payment, so a build without `--preview` belongs
on a public address only when payments and suppliers are live.

---

## Live inventory

Listings come from a **provider interface** with two backings, chosen in
**Display settings → Inventory**:

| Source | Backing |
| --- | --- |
| `generated` (default) | The built-in deterministic catalogue. Always available, works offline. |
| `live` | `/api/*` on this server, which signs requests and forwards them to a configured supplier. |

Credentials are read by `server.js` only and are **never sent to the browser** —
the client calls `/api/stays` and `/api/flights`, and the server talks to the
supplier. Copy `.env.example` to `.env` to configure one.

### Suppliers

| Supplier | Products | Availability |
| --- | --- | --- |
| **OpenStreetMap** | Hotels (names, locations, amenities) | **No key, no signup, already on.** Real properties for any city worldwide. Holds no prices — see below. |
| **Duffel** | Flights + hotels | **Self-serve, instant.** Sign up at [app.duffel.com/join](https://app.duffel.com/join), create a test token, and searches work immediately against the Duffel sandbox. One key serves both flight offers and Stays (rates, photos, guest scores) in test mode; live Stays access is enabled per-account by Duffel, while live flights are pay-as-you-go with no gate. |
| **Hotelbeds APItude** | Hotels | **Self-serve, instant.** Register at [developer.hotelbeds.com](https://developer.hotelbeds.com) for an evaluation key issued immediately — real inventory, real bookable prices, 50 requests/day in the sandbox (searches are cached 10 min here to respect it). Production keys require certification and a commercial agreement — the instant key is for the test environment. |
| **LiteAPI (Nuitée)** | Hotels | **Self-serve, instant.** Sign up at [liteapi.travel](https://liteapi.travel) — sandbox keys immediately, no card, no review. Covers the whole journey: search, rates, prebook, book, cancel. Production is margin-on-bookings, not a fee. |
| **Travelpayouts / Aviasales** | Flight prices | **Self-serve, instant.** Affiliate signup at [travelpayouts.com](https://www.travelpayouts.com); the token is on the dashboard immediately. Real cached fares — price data, not bookable offers — used as the flights fallback when no Duffel key is set. |
| **Deutsche Bahn via transport.rest** | Trains | **No key, on by default.** Keyless community API for live German/European rail with prices. Unverified from this dev sandbox (host-specific TLS failure); fails soft to generated journeys. |
| **Amadeus** | Hotels + flights | **Enterprise-only since July 17, 2026.** Amadeus decommissioned the Self-Service tier: sign-ups closed, self-service keys disabled. The adapter remains for Enterprise credential holders. |
| **Expedia Partner Solutions (Rapid)** | Hotels | Partner-only. Application reviewed case-by-case before sandbox access. Adapter is written and dormant. |
| **Booking.com Demand API** | Hotels | Partner-only. Needs an approved affiliate partnership. Adapter is written and dormant. |

Neither Expedia nor Booking.com offers a self-serve API, so those two adapters
report `configured: false` and are skipped until credentials exist. The
Inventory picker says so rather than failing silently.

The server picks the best supplier available: a priced one if configured,
otherwise OpenStreetMap. So switching to **Live** works immediately with no
credentials at all — you get real hotel names everywhere, with indicative
pricing — and adding a Duffel key upgrades flights to real bookable offers.

**Real names, honest prices.** OpenStreetMap is a map, not a rate provider. Its
listings show real names, addresses, coordinates, star ratings and amenities,
but the price is derived from the destination's typical rate and the property's
class. Those cards are labelled **"Indicative price"** and the banner says so —
they are not bookable quotes. Only a priced supplier (Duffel, or EPS/Booking
once you have credentials) produces a real rate, labelled **"Live rate"**.

First search for a city takes a few seconds while Overpass answers; results are
then cached for six hours.

`GET /api/health` reports which suppliers are configured.
`node server/livecheck.mjs` probes every supplier against the real network and
grades each one LIVE / REACHABLE (their API answered, credentials missing) /
DOWN — run it whenever searches look wrong.

### Best-rate engine

With two or more suppliers configured, `/api/stays` and `/api/flights` stop
picking one: they query **every configured supplier in parallel** (12s
per-supplier timeout — a broken supplier costs its own results, never the
page), recognise when two sellers list the same property (name similarity +
within 250m), and keep the **cheapest** rate. Every seller's offer stays on
the result as `rates`, so cards can prove it: *"Best of 3 sellers · via
LiteAPI, $42 less than Hotelbeds"*. This is the mechanism KAYAK and Trip.com
are built on — the more suppliers you add, the harder the price is to beat.

### Tor — the AI core

Tor is not a chatbot beside the product; it is the product's other front
door. Its tools ARE the platform's API routes: when Tor searches, the same
supplier fan-out and best-rate merge run; every link it returns is a real
page in this app. Describe a trip in plain words (the hero bar, or `#/tor`)
and it plans end to end — searches stays and flights in parallel, proves a
price against what other sites charge, and hands back a structured,
bookable plan rendered as cards. The one thing it never does is move
money: booking is always a human clicking the checkout Tor prepared.

**Tor works with no setup and no cost.** With nothing configured it runs a
built-in planner (`server/planner.mjs`): it reads the brief out of plain
language — city, dates, travellers, budget, taste — drives the same search
routes, ranks results against what was actually asked for (a value brief
gets the cheapest that rates well; a luxury brief barely blinks at price),
and returns the same bookable cards. Free, instant, offline, no account.

A language model upgrades it to open conversation. Set `AI_PROVIDER` in
`.env` and Tor fills in the rest:

| `AI_PROVIDER` | Model it uses | Cost | Key |
| --- | --- | --- | --- |
| `ollama` | `qwen3:4b` (2.5 GB, runs CPU-only) | Free, private, offline | No |
| `lmstudio` / `llamacpp` / `vllm` | `qwen2.5-7b-instruct` | Free, private, offline | No |
| `groq` | `openai/gpt-oss-120b` | Free: 1,000 req/day | Yes, no card |
| `gemini` | `gemini-3.5-flash` | Free: ~1,500 req/day¹ | Yes, no card |
| `openrouter` | `z-ai/glm-5.2:free` | Free: 50 req/day | Yes, no card |
| `mistral` | `mistral-small-latest` | Free monthly allowance | Yes, no card |
| *(unset, with `ANTHROPIC_API_KEY`)* | `claude-opus-5` | Billed per token | Yes |

¹ Google's free tier trains on your prompts; the paid tier does not.
Every row verified 2026-08-31 — free (rate-limited, not trial credits), no
credit card, and tool calling confirmed on that exact model. Cloudflare
Workers AI works too (10,000 free Neurons/day) but its URL embeds your
account id, so set `AI_BASE_URL` by hand — see `.env.example`.

Fully free and local: install [Ollama](https://ollama.com), `ollama pull
qwen3:4b`, set `AI_PROVIDER=ollama`.

After setting a provider, run `node server/aicheck.mjs`. It sends one real
request with one real tool and says whether the model actually returned a
tool call — the thing Tor needs — rather than just whether the key
authenticates. A configured model that errors falls back
to the built-in planner rather than leaving the traveller with nothing.

Server: `server/ai.mjs` — raw-HTTP agentic loops against both the Anthropic
Messages API and any OpenAI-compatible endpoint, parallel tool execution,
cached system prompt, refusal handling, eight-round ceiling.
`server/ai.test.mjs` and `server/planner.test.mjs` prove both brains with
no network and no key.

### Real bookings (PNRs and hotel confirmations)

With a Duffel or LiteAPI key, checkout produces REAL reservations, in the
payment-first order their guides require:

1. **Lock the price** — a Duffel offer is refreshed (and repriced honestly if
   the airline moved it), a LiteAPI rate is prebooked. Airline bookings
   collect every passenger's document details (name, DOB, gender) first.
2. **Charge the traveller** — Stripe Checkout, at the sell price shown.
3. **Book on webhook** — only when Stripe's webhook proves payment did the
   server create the Duffel order (returns the airline **PNR**) or call
   LiteAPI book (returns the **hotel confirmation code**). Idempotent:
   webhook retries can never double-book.
4. **Refund on failure** — if the supplier can't deliver (offer expired,
   room sold out in the gap), the payment is refunded automatically and the
   confirmation page says so plainly.

The confirmation page polls `/api/checkout/fulfillment` and shows the PNR or
confirmation code the moment it exists. Cancelling a LiteAPI booking from
Trips cancels it with the supplier first (`/api/bookings/cancel`) and reports
the refund the rate's policy allows. LiteAPI properties also enrich their
pages with the supplier's real description, facilities and genuine guest
reviews (`/api/stays/details`), cached six hours — and the adapter only ever
uses Nuitée's free endpoints: coordinates from our own geo data go straight
into `/rates`; the paid `pricing/index` and `/location/places` are never
called. `server/fulfillment.mjs` is the
engine; `server/fulfillment.test.mjs` proves the once-only, refund-on-failure
behaviour without any network.

### Making money per booking

Three revenue paths, all wired:

1. **Merchant of record + margin** — suppliers flagged `netRates` (Hotelbeds,
   LiteAPI) return wholesale prices; `PLATFORM_MARKUP_PCT` in `.env` adds your
   margin *before* display and before the best-rate merge, so ranking compares
   true sell prices and Stripe charges exactly what the traveller saw.
2. **Supplier-side commission** — LiteAPI also lets you set your margin on
   their dashboard and pays it out per booking; Duffel adds your markup per
   order via their managed-content settings.
3. **Affiliate revenue** — Travelpayouts fares carry a `bookingLink`; a
   completed booking through it pays commission with no payment handling at
   all.

### Real prices, compared live

`/api/rates/compare` returns what Booking.com, Agoda, Trip.com, Expedia and
the hotel's own site charge **today** for a given property (keyless, via
Xotelo/TripAdvisor data), and the property page shows the comparison with the
lowest marked. It appears only when the listing match is confident; the
upstream list endpoint is flaky, so the panel degrades to absent, never wrong.

### Hotel chains (Marriott, Hilton, Sheraton…)

No major chain sells through a public self-serve API — chain inventory
reaches platforms through wholesalers, and the wholesalers above carry it
(Hotelbeds and LiteAPI both distribute Marriott, Hilton, IHG, Accor
properties). The app recognises 70+ brand flags across 13 groups
(`assets/js/data/brands.js`) — Bonvoy, Honors, IHG One, World of Hyatt,
Accor, Wyndham, Choice, Best Western, Radisson, Jin Jiang, H World,
Shangri-La, and a luxury collection — and offers a **Hotel chain** filter
facet, exactly like Booking.com's. It works on live supplier names and on
the generated catalogue, where about a quarter of city hotels fly a flag.

### Behaviour and honesty

- **Live prices are the supplier's.** They bypass the synthetic seasonality and
  discount model entirely — no invented "member price", no invented scarcity.
- **Missing data stays missing.** Amadeus returns no guest score, so live cards
  read *"No guest rating"* rather than showing a fabricated one.
- **Photography is generated.** None of these suppliers licenses images to us,
  so live listings use the same SVG artwork as the rest of the app.
- **Failure falls back.** If a supplier errors, returns nothing, or has no
  credentials, the page shows generated results plus a banner explaining why.

The **single-file build has no server**, so it cannot hold credentials or proxy
requests — live inventory needs `node server.js`. The standalone stays on
generated data and says so.

### Accounts and payments

Both are optional. With nothing configured the app behaves as before —
profiles and bookings in `localStorage`, checkout simulated. Add credentials
and the same screens become real.

**Supabase** handles accounts, including Google sign-in.

```bash
# 1. create a free project at supabase.com
# 2. SQL editor -> paste supabase/schema.sql -> Run
# 3. Authentication -> Providers -> Google -> enable + paste Google OAuth creds
#    (redirect URI: https://<project>.supabase.co/auth/v1/callback)
# 4. Authentication -> URL Configuration -> add http://localhost:4173
# 5. put SUPABASE_URL / SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY in .env
```

The schema creates `profiles`, `bookings`, `favorites` and `price_alerts`, all
under Row Level Security so a traveller can only ever reach their own rows —
the browser talks to PostgREST directly, so the database is the security
boundary, not the client. There is deliberately **no update policy on
bookings**: settling a payment happens server-side with the service-role key,
so a client cannot mark its own booking paid.

**Stripe** handles money, via **hosted Checkout** rather than a card form of
our own. The browser is redirected to Stripe, the card is entered there, and no
card number ever touches this application — which keeps it out of PCI scope
entirely.

```bash
STRIPE_SECRET_KEY=sk_test_...        # dashboard.stripe.com, instant
STRIPE_PUBLISHABLE_KEY=pk_test_...
stripe listen --forward-to localhost:4173/api/checkout/webhook
```

The cart is re-priced on the server before the session is created, so a
tampered client cannot set its own price. Confirmation comes from the
**webhook**, not the redirect, because a browser can lose the return trip;
signatures are verified with HMAC-SHA256 over `timestamp.body`, in constant
time, with a replay window.

`node server/payments.test.mjs` covers the money path — 24 assertions including
forged signatures, tampered bodies, replayed events and refusing to charge when
unconfigured.

### Scrolling

Scrolling animates everywhere — in-page jumps, pagination, the property
section nav, filter and popover lists, and the horizontal tab strips — while
**route changes stay instant**, because gliding the old page away on every
navigation feels slow rather than smooth.

That distinction needs care: in `scrollTo`, `behavior: 'auto'` means *"use the
CSS value"*, so once `html { scroll-behavior: smooth }` is set, `'auto'` becomes
smooth. Navigation therefore uses `behavior: 'instant'` explicitly.

Anchored scrolls stop **below** the sticky chrome rather than under it:
`scroll-padding-top` covers the header, and property sections add
`--sticky-nav-h` (measured at runtime) so they clear the section nav too.

Inner scroll regions use `overscroll-behavior: contain`, so reaching the end of
the filter sidebar or a dropdown does not start scrolling the page behind it.

All of it is disabled under `prefers-reduced-motion: reduce`.

### Scale

Results are **paginated at 25 per page**, like the large OTAs, so the DOM stays
bounded no matter how many properties match. A 600-result London search holds
~1,300 DOM nodes and ~15 MB of heap.

Photographs are the entire payload, so they are **generated on first access, not
at build time**:

| | Eager | Lazy |
| --- | --- | --- |
| Per hotel | 153.2 KB | **3.4 KB** |
| Build one city (34) | 236 ms | **36 ms** |
| 2,000 hotels in memory | ~299 MB | **~6.7 MB** |

**How many you actually get.** OpenStreetMap holds far more than it will serve
in one go: London has ~1,400 named lodgings, but the free public Overpass
endpoint returns **502 on heavier queries**, so the cap is set to ~600 per city,
which is reliable. A cold search takes roughly 8–20 seconds while Overpass
answers and is then cached for six hours; consecutive cold searches can be
throttled (`429`), in which case the page falls back to generated results and
says so.

Going beyond that — genuinely thousands per city, fast — means either running
your own Overpass instance or using a commercial supplier with credentials.

Filters hide themselves when a supplier cannot support them: OSM has no guest
scores, so the guest-rating filter disappears rather than offering options that
match nothing.

### Adapter tests

```bash
node server/normalise.test.mjs
```

20 assertions covering each supplier's response mapping, run against fixtures
that mirror the documented payloads — so the mapping is verified without needing
live credentials.

---

## What works

| Area | Behaviour |
| --- | --- |
| **Search widget** | Nine product tabs. Destination and airport autocomplete with keyboard nav, a two-month range calendar, flexible-dates mode (length + months), and a multi-room traveller picker with child ages. |
| **Stays** | 70 destinations × 34 generated properties. Live filters (price, guest score, stars, property type, 15 amenities, neighbourhood, payment terms, deals, VIP) with facet counts, seven sort orders, a price map with plotted pins, and pagination. |
| **Property** | Photo gallery, section nav that tracks scroll, amenities, room types with individual pricing, review breakdown by category, location, policies. |
| **Flights** | Route-aware itinerary generation with realistic durations, layovers and aircraft. Filter by stops, airline, departure window, duration and price. Round-trip flows pick outbound first, then price the return as a delta. |
| **Cars** | 13 vehicle classes across 6 suppliers, with mileage, transmission and cancellation filters. |
| **Things to do** | 9 categories of experiences per destination, with a detail view and per-person pricing. |
| **Airport taxis** | 6 vehicle classes across 5 suppliers, one-way or return, with meet & greet, flight tracking and free-waiting rules. |
| **Trains** | Station autocomplete over 26 stations, country-aware operators (London–Paris is only ever Eurostar; Tokyo–Seoul honestly says there is no through-train), three classes, three fare types (Advance / Off-peak / Anytime) with refund rules, CO₂e vs flying, and filters for changes, departure window, operator and on-board features. |
| **Membership (Tor Plus)** | Super.com-style paid tier: Basic (free, 2% TorCash), Tor Plus ($9.99/mo — 8% off, 5% back), Tor Premium ($24.99/mo — 14% off, 8% back). Bought through the normal checkout, applied automatically as a member-discount line on every later booking, with the higher cashback rate credited to the TorCash wallet. Cancel keeps benefits until the paid period ends. |
| **Add-ons** | Contextual extras before payment — breakfast, transfers, checked bags, seat choice, child seats, drinks packages, trip protection — priced per night, flat, or as a share of the booking. |
| **Price alerts** | Track a stay or flight search; the alerts page re-prices each one and shows the movement since you started tracking. |
| **Cruises** | 9 regions, 5 lines, 15 ships, full day-by-day itineraries and four cabin grades. |
| **Packages** | Flight + hotel bundles with the saving calculated against booking separately. |
| **Checkout** | Traveller details, special requests, coupons, and ten payment methods. Validates required fields, email format, card length/prefix/checksum per network, PayPal email and wallet address. |
| **Trips** | Upcoming / completed / cancelled, itinerary detail, and cancellation with refundable-vs-not handling. |
| **Account** | Profile editing, saved payment methods, data export, and a one-click wipe of all local data. |
| **Rewards** | Three earned tiers, trip-element progress, and TorCash per booking at the membership plan's rate (2% Basic / 5% Plus / 8% Premium). |
| **Display settings** | 11 regions, 6 languages and 10 currencies — currency conversion applies everywhere instantly. |

### Payment methods

Visa, Mastercard, Amex, Discover, JCB, Diners Club and UnionPay share the card form
and are detected from the number as you type; the field regroups itself to match
(Amex 4-6-5, Diners 4-6-4, the rest 4-4-4-4) and enforces that network's length,
prefix, CVV length and checksum. UnionPay is exempt from the Luhn check because the
network does not always use one. Apple Pay and PayPal use a confirmation panel, and
Coins converts the total to BTC, ETH, USDC or LTC.

Test numbers are shown in the form for whichever network is selected.

### Coupons

`TOR10` (10% off), `FIRSTTRIP` (12%), `WEEKEND15` (15%, stays only), `FLY20` (8%, flights only).

---

## Layout

```
trip-by-tor/
├── index.html              # shell for the multi-file version
├── server.js               # static server + /api proxy
├── build-standalone.mjs    # bundles everything into one .html
├── .env.example            # supplier credentials template
├── server/
│   ├── env.mjs             # dependency-free .env loader
│   ├── api.mjs             # /api/health, /api/stays, /api/flights
│   ├── normalise.test.mjs  # adapter mapping tests
│   └── providers/          # amadeus (live), expedia + booking (dormant)
└── assets/
    ├── css/
    │   ├── tokens.css      # palette, type scale, spacing, primitives
    │   ├── components.css  # buttons, fields, cards, calendar, popovers
    │   └── pages.css       # page-level layouts
    └── js/
        ├── main.js         # routes and bootstrap
        ├── core/           # util, store, router, icons, img
        ├── data/           # providers (source switch), geo, hotels, flights, cars, activities, cruises
        ├── ui/             # header, footer, searchWidget, components, overlays
        └── pages/          # one module per screen
```

**core/img.js** draws every photograph as an SVG scene — beaches, city skylines,
mountains, ski slopes, pools, hotel rooms, lobbies, cabins, cars, aircraft and
cruise ships — picking a palette and time of day from the seed.

**data/hotels.js** holds the pricing model: a per-night rate adjusted for weekends,
high season, holidays and lead time, then member and last-minute discounts, resort
fees and tax.

---

## State

Everything lives in `localStorage` under `tripbytor.v1` — profile, bookings,
favourites, recent searches and display preferences. Nothing is sent anywhere.

Card numbers are never stored: only the network name and last four digits are kept
so the trips page can identify the method. Clear everything from
**Account → Data & privacy → Clear all local data**.

---

## Notes

In generated mode, properties, flights, prices, availability and reviews are
sample data, not real offers. In live mode, rates and availability come from the
supplier but **no booking is ever transmitted** — checkout remains a simulation,
so nothing you do here reserves anything or moves money. The brand, logo and all
copy are original to this project.
