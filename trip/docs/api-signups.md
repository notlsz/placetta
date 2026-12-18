# API signups — what to get, in what order

Every integration below is already built and tested in this codebase; each
one activates the moment its key lands in `.env`. I cannot create accounts
or submit applications on your behalf — signups, partner terms, and business
details have to come from you — but everything here is prepared so each one
takes minutes.

Verified August 2026 against the actual signup pages.

## Do these now (instant, free, no review)

| # | Supplier | Where | What activates | Notes |
|---|---|---|---|---|
| 1 | **Duffel** | app.duffel.com/join | Bookable **flights** + hotel Stays | Test token works immediately; live flights are pay-as-you-go. Live Stays is enabled per-account by Duffel. |
| 2 | **LiteAPI (Nuitée)** | liteapi.travel → Create free account | **Bookable hotels** end-to-end (search→book→cancel) | No card. Production unlocks by adding a card — payment gate, not a review. Set your margin in their dashboard: this is a revenue path. |
| 3 | **Travelpayouts** | travelpayouts.com | Real cached **flight fares** + affiliate commission | Token is on the dashboard immediately. |
| 4 | **Hotelbeds APItude** | developer.hotelbeds.com/register | Real wholesale **hotel prices** (test env, 50 req/day) | Production later requires certification + commercial agreement with HBX. |
| 5 | **Rakuten Travel** | webservice.rakuten.co.jp (any free Rakuten account) | **Japan hotels** with real JPY rates | Create an app → applicationId works immediately. |
| 6 | **Stripe** | dashboard.stripe.com | Real **payments** | Test keys work immediately. |
| 7 | **Supabase** | supabase.com | **Accounts, Google sign-in, booking storage** | Free project; run `supabase/schema.sql`, enable the Google provider. |
| 8 | **Viator (Tripadvisor)** | partnerresources.viator.com → Partner API, Basic Access | 300k+ **tours & activities** | Instant Basic tier; adapter not yet written — ask and it slots into Things to Do. |

Also already live with **no signup at all**: OpenStreetMap hotels (worldwide
names/locations) and Xotelo (real same-day Booking.com/Agoda/Trip.com prices
per property).

## Apply as soon as you have a site to show (days–weeks, free)

These want a working website and/or traffic numbers. Your deployed platform
is the application asset — apply with its URL.

| Supplier | Why it matters | Gate |
|---|---|---|
| **Expedia Rapid (EPS)** | 700k hotels **including Marriott wholesale** — the chain-inventory unlock | Partner application |
| **Booking.com Demand API** | Booking.com inventory + their guest ratings | Managed-affiliate invite; build volume first |
| **CarTrawler** or **Priceline PPN** | Fully **bookable car rental** (no instant car API exists anywhere) | Partner application |
| **Discover Cars / EconomyBookings** | Car-rental affiliate revenue while you wait for the above | Affiliate review, ~days |
| **Agoda Demand API** | Asia hotel depth | Application |
| **Trip.com Open Platform** | China + Asia flights/hotels/trains | Application |
| **TBO Holidays** | Middle East / India bedbank | Application |
| **Klook / GetYourGuide** | Asia / Europe activities | Application |
| **Mozio or Welcome Pickups** | Real bookable airport transfers | Application |
| **DB API Marketplace** (developers.deutschebahn.com) | Official German rail (the reliable transport.rest alternative) | Instant self-serve — do anytime |

## Application boilerplate

Most partner forms ask the same four things. Reusable answers:

- **What is your product?** "Trip by Tor is an online travel platform selling
  hotels, flights, rail, transfers and activities with a best-rate engine
  that compares multiple suppliers per property. Web: <your URL>."
- **How will you integrate?** "Server-side REST integration behind our own
  API layer; credentials held server-side only; searches cached and
  rate-limited per your published limits; sandbox certification first."
- **Expected volume?** Be honest: "Pre-launch; targeting N bookings/month in
  the first year." Overclaiming gets audited.
- **Business entity?** Several (EPS, CarTrawler, TBO) require a registered
  company + website with terms/privacy pages — have both before applying.

## Not worth chasing

Amadeus Self-Service (dead July 2026), Kiwi Tequila (invite-only),
Skyscanner (partner-only), Jalan (dead), Airbnb (no public API), chain
direct APIs (Marriott/Hilton/IHG/Hyatt — all partner-gated; their inventory
reaches you via Hotelbeds/LiteAPI today and EPS Rapid tomorrow).
