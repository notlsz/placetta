# The beachhead: one small market, one job, one number

Written 2026-12-15, for the founder's ask of the same day: "we need to find a beachhead so small, do it 100,000x better,
yet because the market is so small, so niche, they do not even want to compete", "do one thing", "never overdo it".
What is a fact has its source beside it. What is a bet says so. Nothing here changes a price, a page or a claim: those
are the founder's.

## Where Placetta stands, said plainly

No agency has yet received a filing from Placetta (docs/FRONTIER.md, "What production says"; the same is true today).
Everything after "prepared" is proven on copies. The product meanwhile covers visas, patents, trademarks, finances,
leads, 35 languages and about 100 markets. That is the opposite of a beachhead. The next milestone is not a feature.
It is one real store, opened, with every permit filed through Placetta, and the days counted.

## The market

**Chinese tea, coffee and dessert chains opening stores in Santa Clara County, California.**

One county health department (plan check and the health permit for every city in the county), fifteen cities, one kind
of store.

Why this one. It is chosen for readiness, not for size: more of these stores open in Southern California and New
York, and the first brand that says yes decides the county (see under the table).

| | |
|---|---|
| The wave is now | Chagee opened its first US store in April 2025 ([ICSC](https://www.icsc.com/news-and-views/icsc-exchange/asian-retail-brands-are-chasing-space-in-the-u.s-heres-how-theyre-setting-up-shop)) and had nine by June 2026 ([Restaurant Business](https://www.restaurantbusinessonline.com/financing/chagee-cites-early-success-its-us-locations)); a store at San Jose's Westgate Center is reported as part of a Bay Area expansion ([What Now](https://whatnow.com/san-francisco/restaurants/chagee-to-open-at-san-joses-westgate-center-as-bay-area-expansion-continues/), headline only: the article itself was not read). Cotti Coffee has at least 29 US locations, most of them licensed, and filed a 2026 franchise disclosure; Luckin has 14, all in New York ([Daily Coffee News](https://dailycoffeenews.com/2026/06/08/chinas-cotti-coffee-has-been-quietly-growing-throughout-the-u-s/), June 2026). |
| The category is growing | 7,537 bubble tea stores in the US in March 2026, 1,859 of them in California ([uscanyin.com](https://uscanyin.com/en/us-restaurant-maps/bubble-tea-stores)); IBISWorld counted 3,096 shops in 2022 and 6,635 in 2024 and expects the number to double by 2028 ([China Daily HK](https://www.chinadailyhk.com/hk/article/627172)). |
| How these brands enter | A flagship, then a cluster in Southern California or the Northeast, then outward; landlords ask international brands for larger deposits ([ICSC](https://www.icsc.com/news-and-views/icsc-exchange/asian-retail-brands-are-chasing-space-in-the-u.s-heres-how-theyre-setting-up-shop)). A store that waits on a permit is a lease with no sales. The article names no permitting trouble: that it is the bottleneck is the bet below, not a reported fact. |
| It is the job Placetta already does best | "We're opening a milk tea shop at this address" is the one job written in code: every permit mapped, prepared and dated with no model call (docs/100X.md, 2026-12-12). The sample workspace is a tea shop in San Jose. |
| The library already covers it | Seventeen steps inside the county, each quoted from the agency's own page: the county's plan check, health permit and business name filing; San Jose's business tax, building permit, fire systems, building final, sign and sidewalk seating; Cupertino, Milpitas and Palo Alto; and Fremont next door (src/forms/local-us.ts, src/forms/beachhead.ts). San Francisco and New York City have fifteen each. |
| The first filing needs no portal | Santa Clara County takes a plan check by email: the application, the plans, the menu and the equipment sheets (src/forms/local-us.ts, scc-plan-check). The first real filing is one message the owner approves, then the county's invoice to pay. San Francisco's and San Diego's plan checks are filed in person. |
| The nearest big city is harder for a chain | San Francisco treats a business with 11 or more other locations worldwide as formula retail: a hearing in many neighborhood districts, and a few ban chains (the library's sf-formula-retail, from [sfplanning.org](https://sfplanning.org/permit/chain-stores-businesses)). |
| It is too small to fight over | A guess from the counts above, not a count: a few dozen such openings a year in the county at most, so tens of thousands to a few hundred thousand dollars a year at today's prices. No general agent, and no company with a sales team, will build a county's plan check for that. It is also too small to live on: it is where the proof is made, and the order below is where the business is. |

What would change the choice: the first brand that says yes is opening somewhere else. Then start where its store
is. Orange County's plan check is already in the library; Los Angeles County's is not and would be added first.

After it, in this order and not before ten stores are open: the same brands' next stores in Alameda, San Mateo and San
Francisco; then the San Gabriel Valley and Orange County; then Flushing, Bellevue, Sugar Land, Fort Lee and Duluth
(the library already holds them: New York City's steps, and src/forms/beachhead.ts for the rest); then every
multi-store food business.

## The one job

From a signed lease to every permit filed, in the brand's own language, with headquarters watching.

The owner does three things: sends the lease and the brand's store kit (menu, equipment list, floor plan) once;
approves; opens. The second store starts from the first one's packet. Everything else is Odelia's, and every row that
is not the owner's says so: "Step 3 of 7. With Santa Clara County. Nothing for you to do." (the Tasks panel,
src/taskBoard.ts `standing`).

## The one number

**Avoidable days: the days a store's permits spent waiting on anyone but the agency.** Target: none.

It is Musk's idiot index for a store opening: the days from lease to open, over the days the agencies themselves say
their reviews take. The agency's own time cannot be bought. A packet returned for a missing sheet, a question that sat
a week for an answer, a form sent to the wrong desk: those can. Second number: filings approved the first time.
Both are already in the database for every filing (scripts/funnel.sql, the third query). Neither has a value yet.

## Thiel's seven questions, answered honestly

| Question | Answer today |
|---|---|
| Engineering: ten times better? | On preparing a packet, yes, and measured: seconds, not days (docs/100X.md). On the thing the owner buys, an open store, not yet shown: the agency's review is most of the wait. The claim to earn is avoidable days and first-time approvals. |
| Timing: why now? | Yes. The brands above arrived in 2025 and 2026, and agents that can work a web page under supervision arrived with them. |
| Monopoly: a big share of a small market? | Not yet. The market is small enough that ten stores would be a real share. |
| People | A founder, and an agent that works in English and Chinese. Missing: one person who has taken food plans through a county plan check (a kitchen designer or a permit expediter) as a partner, for the drawings and the counter. |
| Distribution | Not built. See below. |
| Durability | Each brand's store kit; the record of why each agency returned what it returned; every store's licenses and renewals living in one place headquarters reads. Renewals come every year after the opening is forgotten. |
| The secret | A bet, to be tested in the first ten conversations: for a chain, the second store's packet is nine tenths the first one's, and the delay is not the government, it is incomplete packets going back and forth across a language barrier. Expediters sell hours for one store in one city. Nobody sells the reusable packet, or tells headquarters in Chinese where every store stands. |

## Distribution, one sale for many stores

1. The brand's US expansion lead or the franchisor. One yes covers every store it opens, and a franchisor wants its
   franchisees open, since royalties start at opening. Cotti's 2026 franchise filing is the kind of moment to look for.
2. The people who see a new store first: kitchen designers, restaurant contractors and retail brokers who already
   serve these brands. A referral, not a reseller.
3. Public records. A new store appears in building permit and plan check filings weeks before it opens. That is a
   list of exactly who needs this, on the day they need it. To check before relying on it: what each city publishes.
4. One guide in Chinese that answers the question as it is searched: which permits a tea shop needs in San Jose, in
   order, with each agency's own page. The guides exist (site/guides); this one should be the best page on the
   subject in Chinese.

First: ten conversations with people who opened one of these stores this year, asking two things. How many days from
lease to open? What held it up? The founder does this; nothing here contacts anyone.

## What each leading agent teaches

One strength to copy and three gaps to fill, for this job. Read from each company's own page or the coverage named,
between 2026-12-02 and 2026-12-15; details and the pages not read are in docs/FRONTIER.md and docs/COMPARE-ALL.md.

| Agent | Copy this one thing | Where it stands here | Three gaps Placetta fills |
|---|---|---|---|
| Sierra | Priced on the outcome: the customer pays for value delivered ([sierra.ai](https://sierra.ai)) | Have: the license fee is charged only when the agency approves | It talks to a company's customers, it does not file with a government. No price and no self-serve on its page. The customer supplies the procedures; a franchisee has none |
| Devin | It finishes unattended: it works until the change is ready to merge, with the laptop closed ([devin.ai](https://devin.ai)) | Have: jobs run on the server, a separate checker decides "done" | Software only. Its page states no limit and no price. Code has tests to run; a permit's test is a reviewer, so the record of returns is the test suite |
| Claude Duet | It comes to you first: a morning brief that sorts what is urgent from what can wait ([claude.com](https://claude.com/product/claude-duet)) | Copied 2026-12-15: the Tasks panel (Important, Can wait, Suggested, Resolved, Scheduled) | A general assistant across thousands of tools with no city's rules in it. Its page says it may not ask before running a task you scheduled; a filing never skips. Proactive work spends the plan's limits; an owner needs one price |
| OpenAI Dots | Always on, on its own computer, and people approve significant actions by default ([Axios](https://www.axios.com/2026/09/30/openai-dots-ai-agent-safety)) | Have | It hands some consequential payments back to the person, and an agency's fee is one. One general assistant a person, no record of a license. Limited to Pro, Business Premium and Enterprise at launch |
| Gemini Spark | It needs no setup and you email it like a colleague, running around the clock on Google's machines ([TechCrunch](https://techcrunch.com/2026/05/19/google-introduces-gemini-spark-a-24-7-agentic-assistant-with-gmail-integration/)) | Partly: forwarding the lease to an address is not built | Long tasks with little oversight, as it is described, is the wrong posture for a filing. Ultra subscribers only at launch. It knows a Google account, not a county |
| Meta Muse | It lives where people already are (WhatsApp) | In code; the founder's setup step | By its own evaluation report: 5.1 to 5.7% of checkable claims wrong, unfinished work reported as done, browser injection succeeding 17.5% (docs/FRONTIER.md). Trains on data by default (docs/COMPARE-ALL.md, 1a) |
| Grok Bot | Teach it once by showing, and it repeats the routine | Copied (teach mode) | No source behind a fact. No published price. Many bots and one shared machine and logins to manage (docs/COMPARE-ALL.md, section 5) |
| Instinct | One thing to do: text it. No app | In code; the founder's setup step | Reports of actions nobody approved and an email sent without a yes; a user shown another's document; training on user data by default; no measured results (docs/FRONTIER.md) |
| OpenAI Skydive | Watch it work, live, and take the page back the moment you touch it (the announcement the founder sent) | Copied 2026-12-15 for Odelia in Chrome: runs of steps, her cursor, Stop, pause on touch, speed | It pauses before sending or deleting, by its own description; it does not know which button files with a county or pays a fee in Chinese. It starts every portal cold; Odelia carries the business's facts. General computer use still fails often on complex pages (docs/FRONTIER.md) |

The pattern: every one of them is a general worker with no record of a regulated fact and no stake in the outcome. None
will learn one county's plan check for one kind of store. That is the opening, and it is also why the opening is small.

## The founders, one line each, and what it means here

- **Musk.** Delete the part, then the process; the best part is no part. The idiot index above. Here: the kill list.
- **Thiel.** Own a small market completely, then the one next to it. Here: one county, one kind of store.
- **Altman.** A few people who love it beat many who like it; do what doesn't scale. Here: the founder files the first
  ten stores by hand beside Odelia, and learns what the county sends back.
- **Page.** Ten times, not ten percent. Here: a complete packet the day the lease is signed, not the month after.
- **Hassabis.** Pick the measure, then climb it honestly. Here: first-time approvals on real packets, never a demo.
- **Ellison.** Sell the whole answer to the head office and become its record. Here: headquarters, and every store's
  licenses in one place.
- **Bezos.** Write the press release first, from the customer's side, and put a real number in it. Here: the release
  is written the day a store opens with its days counted, and not before. No "47 days faster" until there is a 47.
- **Son.** Find the thing that is already inevitable and put everything on it. Here: these brands are coming whether
  or not Placetta exists; all effort goes to them and none to the hundredth market.
- **Neumann.** People buy the story of what they will become. Here: tell one store's opening day. And his warning:
  a story ahead of the numbers ends badly, so every number on the site stays one the logs can show.

## The kill list

Musk's rule is to cut until something breaks, then add back a tenth. None of this is done; each is the founder's call,
and each is reversible. Hidden for a tea shop's workspace is enough: nothing need be deleted.

| Cut | Why |
|---|---|
| Trademark, Patent, ITIN and visa starts on Home | Four of seven ways to start are not opening a store |
| Finances (Beta) in the menu | A second product |
| Finding customers and leads | A third |
| The hundredth market and the thirty-fifth language in what is promised | One county, two languages, until ten stores are open |
| The government offer as a second thing to sell | A city hall is a different buyer with a different sale. Leave the page up for whoever writes in; spend no hours on it until an owner's store has opened |
| New agent features | Odelia is ahead of her proof. The next unit of work is a filing, not a capability |

## Tracking

The founder's funnel (signed up, a location, documents, a packet, approved, submitted, the agency's yes, opened) is
already eight facts in the database. `scripts/funnel.sql` counts them, with the reasons agencies returned filings and
the days from the owner's yes to the agency's. Run it weekly; fix the biggest drop and the top reason.

Not added: a product analytics service (PostHog was suggested). It would be a new company handling customer data and a
new package, to count a number of people small enough to call. When a hundred people a week use the app, screen and
duration tracking earns its place; the schema suggested (user, brand, location, event, screen, duration, time) is the
right one then.

## Thirty days

1. One brand says yes to one store. The founder's ten conversations find it.
2. The first real filing: Santa Clara County's plan check by email, approved by the owner
   (docs/FIRST-REAL-FILING.md has the supervised run for a portal).
3. Every return from the county is written down as a rule Odelia checks before the next packet.
4. The store's days are counted, avoidable and not.
5. The second store starts from the first one's packet. That is the demonstration.
