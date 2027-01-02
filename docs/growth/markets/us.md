# United States (US)

Wave: 1 (live). Score: to be set (see PLAYBOOK.md section 2). Status: live. Owner: founder. Last reviewed: 2026-11-01.
Research: [global-landscape-2026-11.md](../research/global-landscape-2026-11.md).

## Who we beat

Permit expediters: $2,000–7,500 per restaurant over 6–12 weeks, $1,000–3,500 per site on rollouts, government fees on top; usually one city. Harbor Compliance (40,000+ clients) and Avalara sell license tracking, not openings, and publish no per-license price.

## The gate

Anyone may file in most places. NYC DOB filings need a registered Filing Representative unless owner, architect, engineer or attorney; San Francisco permit consultants register with the Ethics Commission; Los Angeles may treat paid representatives as lobbyists.

## How a business opens here

No national portal: state, county and city. Institute for Justice: 45 steps and 8 agencies for a typical storefront; restaurant permit fees average over $4,900 (San Francisco about $22,600). Fairfax County: median 315 days to permit a restaurant.

## Channel, payment, language

SMS and iMessage; WeChat for Chinese-owned brands; cards, Zelle, FedNow.

## Corridors

In: China, Taiwan, Korea, Japan, Southeast Asia F&B and retail brands. Out: the same brands to Canada and Mexico. Referrers: franchisors, landlords, SelectUSA, state investment offices.

## Three moves

1. Own the Chinese F&B corridor city by city: NYC, LA, SF Bay, Houston, Seattle first.
2. Register as a filing representative in NYC and as a permit consultant in SF; never be the reason a filing is refused.
3. Publish real opening times against Fairfax's 315-day median once 10 customers have opened.

## Partners

| Role | Name | Terms | Status |
| --- | --- | --- | --- |
| Licensed signer | | | not found |
| Counter runner | | | not found |
| Referrer | | | not found |

## Metrics

| Metric | Bar to graduate | Now |
| --- | --- | --- |
| Plans previewed a month | 300 | |
| Plan to paid | 8% | |
| Approved first try | 85% | |
| Days to approval vs incumbent | 2x faster | |
| Net revenue retention | 110% | |

## Log

- 2027-01-01: what a franchise headquarters would pay for, and a page built for it (the founder: "work backwards what will franchise hqs/corporate pay for identify their biggest
  pain they willing to pay money for that we can do. And build it"). Done list: the pain, with evidence and its limits; what of it we can do; a page any headquarters can use on its own stores
  in a minute; a way from it into the app; checked at 320 to 1920 in three scripts, without 3D, with less motion; walked from the page to a paid headquarters on the real database.
  **The pain: sold, and not open.** Royalties start at opening: 6% of $1.5 million is $7,500 a month a store.
  - Sold, unopened stores come to 11.6 months of openings on the average brand's books, over 500 brands, about twice two years before ([Franchising.com, October 27, 2026](https://www.franchising.com/articles/20261027_more_than_selling_it.html)).
  - It is a legal exposure too. The disclosure document must give the typical time to open (Item 11) and, state by state, the stores signed and not open (Item 20, Table 5) ([16 CFR 436.5](https://www.ecfr.gov/current/title-16/chapter-I/subchapter-D/part-436/subpart-C/section-436.5)).
    In March 2026 one franchisor settled for $17 million, with the time to open among the charges ([FTC](https://www.ftc.gov/news-events/news/press-releases/2026/03/ftc-secures-settlement-against-xponential-fitness-franchise-rule-violations)).
  - It is already paid for, one permit at a time: building-permit software, opening trackers, and expediters at $2,000 to $7,500 a restaurant (this file, above).
  **What it doesn't show.** The same source names credit, construction cost and real estate before permits. We shorten the filings and nothing else, and the page says so.
  What the engine finds, for a coffee shop in 55 US cities with a 90-day build-out: 12 permits each in the middle, 199 days if nothing waits (143 to 253), 39% of the times published by the agency. On the page's example brand (40 cities, 424 permits): 109 days sooner on average against ten months, 68 filings that can go today,
  and six faster lanes that agencies sell and that open a store sooner. The best is Philadelphia's: [$380 for a plan review in 10 business days instead of two rounds of 30](https://www.phila.gov/services/permits-violations-licenses/get-a-license/business-licenses/food-businesses/apply-for-a-plan-review-for-a-stationary-food-business/).
  **The offer.** Headquarters free; each franchisee $149 a store a month, or headquarters for all of them. In the app: a link a store, made in one press, each opening on that store's own plan. Headquarters' own screen is its stores on a map at night, lit as far as each one's licenses are in hand.
  Second in line, not built: the yearly renewal of a brand's registration in the states that ask for one. It goes dark if it lapses, and most of it is a lawyer's.
  To judge it, from the day it is live: `franchise_play` against visits; `franchise_list` (somebody's own stores) against plays; then `franchise_begin` and rows in `plan_requests` with source `franchise`; in the app, rows in `hq_invites` and how many are used.
  Ten headquarters that paste their own list, and none that asks for more, would say the page is a toy. One that sends its links says it isn't.
- 2027-01-01, later: the parts of Run that a store uses on a real day (the founder: "make it so any dumbass can run it and not sacrifice quality", "interactive training materials", "launch rewards systems for each enterprise client").
  A guest's card that works from a code by the register, with no app and nobody's name (docs/CARDS.md). The measure here is Starbucks': 35.5M active members in the US, rebuilt into three levels in March 2026 (its source is beside the number in
  `src/run/regulars.ts`). Ours has three gifts too, at 5, 12 and 30 visits; what is owed is seen growing and not counted down, and the person at the register can give one because they felt like it, as Pret's were once known for †. The gifts are the owner's to
  change, and what they cost is said beside them as a share of what regulars spend.
  The crew's own page, from a code by the staff door: five games of half a minute on the shop's own things, one brought back each day by what somebody missed. Two minutes before the doors open: what to say to the crew, from tomorrow's own number, in their languages.
  To judge it, from the day it is live: cards with a fifth line in them, out of cards begun, per store; staff pages opened on a second day; line-ups copied or printed (`run_lineup`), and signs (`run_crew`, `run_cards`). One number decides whether the card is sold by
  itself: guests who come back sooner than the same store's guests without one, which takes a till to know.
  Not known: whether an owner puts a second code by the register when the till already has points. Not built: a card inside Apple's or Google's wallet, which needs accounts only the founder can open.
- 2027-01-01: the head of a chain, not only its first store (the founder: "make it easy for businesses like portos bakery to standardize ... make opening a new branch as easy as copy and paste ... identify strengths of each store ... top 3 biggest pain points").
  placetta.com/run and Run in the app (docs/RUN.md): tomorrow's number for each store, what to bake for it, half a minute of practice before a shift, one thing worth doing in each store, a store copied to another city with what that city asks for counted, and
  how a regular's card would work in nine countries. Who it is for: a family's bakery, tea or noodle brand with 3 to 50 stores that opens one or two a year. Why it belongs to a licensing company: the sale is the next branch, and the branch is what they already
  come to us for; what runs it the day after is why they stay. They stay because it learns their days, and not because leaving is hard: every day comes out as a file.
  What a new location costs them, from public pages: Porto's has said two to two and a half years goes into a new one, for want of people who can bake (ocbj.com). Turnover was about 64 in 100 in 2024, at $2,706 in hard costs each (QSR Magazine, Black Box Intelligence).
  To judge it, from the day it is live: files dropped on the page (`run_file`), shops sent to somebody (`run_send`), requests with a number of stores in them (`run_ask`), and of those, chains with a real till connected. One number decides whether it gets a price: stores whose owner
  opens it on a fifth morning.
  Not known: whether the number is any better than a good manager's own guess, in a store that isn't one of the two it was tried on. Nobody's till is connected yet.
- 2026-12-31, night: why anybody would come back, and why they'd tell somebody (the founder: "make people come back. Blow people away ... Make people tell all their friends and strangers because its so good"). Home is the store itself, photographed as it
  will be and bare as it is, by day and after dark; what is approved stands in it and what isn't is a drawing. A page a day hangs on its door with the days left. The owner picks the day to open on, from weekends after the permits are due in, with what the old
  calendar says of each in Chinese. One tap shows opening day, and makes a picture of it to send. And a line outside: a code on the papered window, a place with one tap, no name asked (docs/LINE.md).
  To judge it, from the day it is live: owners who open the app on a second day, and on an eighth (that is what the page a day is for); pictures of opening day sent (`home_opening_picture`); lines started and signs printed (`line_start`, `line_print`); places
  saved per sign; and how many of those who stood in one go on to a plan of their own (`line_plan`). One number decides whether the line stays on Home: strangers it brings to /plan, per store that prints one.
  Not known: whether an owner prints a sign at all before the lease is signed, and whether a landlord minds it on the glass.
- 2026-12-31: four kinds of reader, each met where they are (the founder: "promise-led, solution-aware copy ... give the process a name ... start by describing their pain better than they can ... people who dont realize
  they have a problem", "cut in half, you show whats inside", "stack proof, demos, reviews and guarantees", "make future product offerings popup as notifications"). On the home page: a coffee shop to cut open, standing on San Francisco's
  own list of fifteen filings (any of five kinds of shop in 52 cities); the way it's done, by name (the Yesfall; in Chinese 关关过); a wall of what it takes by hand, which comes down when its string is pulled; sixteen
  industries, each with its rule; five things we don't sell yet, as the messages they'd send; and a doubt to put on a scale. Two pages for ads, in no menu: `/stuck`, for whoever is waiting on a permit, and `/empty-shop`, for whoever hasn't said they want a shop.
  To judge it, from the day it is live: which doubt is pressed most (`doubt_pick`; the first screen should answer that one); what people want told first (`soon_want`, then rows in `plan_requests` with source `soon`: that is the order to build in);
  shops cut open against plans opened from there (`cut_open`, then `cut_go`); and on the two pages, how many read to the end and go on (`stuck_called`, then `stuck_plan`; `empty_peek`, then `empty_plan`). Each page needs a few hundred
  readers from one ad before its rate says anything.
  Not known: whether anybody searches for or repeats the name. And the home page is long: after a week, the part with the fewest presses that answers no objection is the first to go.
- 2026-12-30, evening: the pages a large company reads (the founder: "make fortune 500s, fortune 100, 50s, and hyperscaling startups all trust us instantly ... enterprise plans
  and packages for big corporate deals"; "100,000x more urgent and fomo"). `/pricing` asks how many stores and draws exactly that many; the price is the same $149 for everybody, from one
  store to five thousand, with four packages at it (Pilot, Rollout, Portfolio, National) and a proposal to download, made out to the company. Nobody it was compared with prints what a company
  of that size pays. The home page has a meter: the visitor's own rent, the day they say they'll start, and a receipt of the days between.
  To judge it, from the day it is live: proposals downloaded (`price_pdf`), calls asked for from `/pricing` (`call_open`, from: pricing), counts of 10 and more (`price_locations`);
  on the home page, presses of "Stop the meter" (`rent_start`) against the old button beside the rent line, and how many who see the questions go on to the store.
  Not known: whether a company of 100 stores signs at the list price. If the first three ask for a discount and leave, it is the founder's question again.
- 2026-12-30: the home page tells a story, and asks for a call (the founder: "be creative, be radically different ... we sell a story ... a feeling ... the 5
  senses, pathos, ethos, logos", "our number of customer demo calls, discovery calls", and then "move new hero below old hero ... improve old hero to make it 9.5").
  The first screen is still the shop at night with a visitor's own name on its sign. It now opens with its windows papered in the agencies' own blank forms, somebody
  waiting behind them; they come down, the last off the word OPEN. Under it a wall of those forms, and behind each somebody the second the yes came ("Behind every form,
  somebody is waiting for a yes."); what a yes smells, sounds, tastes, feels and looks like, each with the permits it took; and one sheet a store, up to 5,000, for whoever
  opens many. "Book a call" stands in the header, beside the box on the first screen, on the wall, beside the five thousand, under the questions and at the end, and opens a sheet (a day, a
  part of it, an email: `site/call.js`) where it opened a blank email. The FDA renewal, which had its own place beside the box, is a line under it.
  Watch, week over week against Dec 29: `call_open` and `call_request` for each visit, `starter_submit`, and which of `windows`, `yes_wall`, `yes_hear`, `yes_scale`
  comes before either. No number is on file yet: no claim is made from this. How it is made: `scripts/art/street/README.md` and `scripts/art/yes/README.md`.
- 2026-12-27: who the home page speaks to (the founder: "dont say just for chinese brands ... in each language you need to make the difference"). In
  English it is for brands opening in the USA, from anywhere; each other language names its own country's brands, in lines written by hand
  (`scripts/i18n-own`), and the row of brands starts with that country's own. The sample plan's shop is a photographed model that becomes real permit
  by permit, the list of licenses and the report are things a visitor can use (`site/does.js`), and the phone
  that greets an inspector, and the film on /more, speak in a recorded voice instead of the browser's own (`scripts/voice`). Watch, week over
  week against Dec 26: `ledger_yes`, `ledger_pull`, `report_open` and `report_to` for each visit that reaches "Every license, handled in one place",
  and plans started after one of them. No number is on file yet: no claim is made from this.
- 2026-12-26: something to send. "You're the inspector" (/inspect): one restaurant kitchen a day with seven things wrong in it, a minute to
  find them, and a line to send that is funnier for losing ("I gave it an A. There was a rat."). It is played in 44 places, each with its own
  sign, grade and line (`docs/growth/SHARING.md`). Its last panel is what we sell: whether yours would pass, one question from the free plan
  (`inspect_plan`), or sent to whoever runs the kitchen they thought of (`inspect_owner`). Watch: `inspect_send` for each
  `inspect_end` (under 1 in 10, change the line before anything else), and `inspect_start` from a friend's link.
- 2026-12-26: the home page shows the work and asks for partners. "Eight government forms in 1.3 seconds" is what our own filler takes
  on eight real forms, measured, slowed down 120 times so it can be seen, and it takes the visitor's own store name
  (`scripts/seo/fill.mjs`); "In good company" says in one sentence what each of the nine partners is to an opening, and the tenth place
  is the reader's, with what they'd earn worked out from the program's own terms and a letter with three blanks. Watch: `fill_named` and
  `partner_slide` against `partner_request`.
- 2026-12-26: the sign's page and the three pages for people who send us others were drawn again after the founder saw them ("it
  looks like shit right now", "use custom designed emojis like airbnb"), and once more that morning ("more professional not like a
  childrens toy"). The places are architect's models of our own (`scripts/art/model`); City Hall flies the flag of the country the
  office is in, and none when the place isn't known (`src/site/flag.ts`); each page's form is a letter, one sentence with three blanks,
  stamped when it arrives; the sign by the register is one question over a door, its words twice the size. Watch: `door_start` against
  `door_print`, and `book_start` against each page's `_request`.
- 2026-12-25: the sign by the register (placetta.com/door, `src/door/`). Every filing we do is seen by one owner, once. This is seen
  by everyone who works in the shop, stands by its register with our address on it, and is for the moment they are most afraid of:
  an inspector, the police or ICE at the counter, or someone hurt. It costs nothing to serve (the shop's details are in the code
  itself, and nothing of ours runs), so a shop can have it before it pays us. In the app it is the page called Inspections. The way to a sale is the maker's own question, "where is
  it?": a permit they don't have leads to the store plan with their city. In English, Spanish, and both Chinese scripts, since that
  is who works a shift in the kitchens we sell to. What to watch: signs printed, and how many of them lead to a plan (`door_print`,
  `door_get`, then `start_view`). Rules learned: the steps come only from an agency's own page, read and dated; and what a page says
  it doesn't send is tested on the built page, because our own build had put a counter on it.
- 2026-12-25: three pages for people who send us others. An office finds itself among 121 whose pages are read and leaves with a
  written quote; a university entrepreneurship center gets a heavily discounted rate for every team it sends, a session a term and
  a person who answers (`/universities`); a nonprofit sees what its state charges to start (`/nonprofits`). A center is the one to win
  first: one yes brings a term's worth of teams, and each team's stand is a picture and a link they pass on. The two rates have no
  number until the founder sets them. Rule learned: give the buyer something with their own name on it before asking for theirs.
- 2026-12-25: the plan goes with the store's address. Owners say the big city and open beside it: "Los Angeles" and an address
  in Alhambra, Monterey Park or Arcadia, "San Jose" and Cupertino, "Dallas" and Plano, "New York" and Fort Lee or Great Neck.
  Each of those licenses its own shops, and until now the plan kept the big city's. It changes with the address, at sign-up and
  after, and says so (`src/plan/town.ts`). Queens's postal names (Maspeth, Ozone Park, Little Neck) are New York City, and the
  Valley's (Van Nuys, Encino) are Los Angeles. Rule learned: ask for the address early. It decides more than the city does.
- 2026-12-24: the first order, on the founder's ask. Counted that day: no paid order yet on any page, five plan requests
  since launch, and almost nobody but us on the pages that take money. So the pages don't sell yet, people do; what sells
  is a date they can't miss, one price, no account. Three such dates (src/services/sell.ts, docs/PRICING.md):
  1. The FDA's renewal, December 31 ($99). About 100,000 foreign facilities are due each round and about 25,000 don't
     make it, by the count of the largest agent in the trade (https://www.forbes.com/sites/paulnoble/2026/10/29/fda-compliance-is-now-a-supply-chain-data-problem-2028-will-prove-it/).
     Published prices elsewhere run from $100 to $900 a facility.
  2. The same facilities in January, registering again ($149): an expired registration counts as none (21 CFR 1.241(b)),
     no number comes until the DUNS address matches and the U.S. agent says yes (1.231(a)(3) and (5)), and food from an
     unregistered facility abroad can be held at the port (1.285). It surfaces weeks later, as a stopped shipment.
  3. Delaware's annual report, March 1 ($99). The state bills by authorized shares, $85,165 for ten million; by assumed
     par value capital a young company often owes $400 (https://corp.delaware.gov/frtaxcalc/). The count is free on
     /delaware. A report saved on the state's site reopens for two weeks by its session number, so we fill it in and the
     buyer reads, signs and pays there: no password, no card, no call.
  Who to ask first: people the founder knows, then owner-run importers. One importer's yes reaches every plant it buys
  from: ask each for proof it renewed, free, and the ones that didn't can order. Customs brokers hear of a lapse first.
  Learned: Delaware tells companies to distrust any mail about this report that isn't the state's or their registered
  agent's (https://corp.delaware.gov/consumeralert/). Never write to a stranger about it: people the founder knows, and
  whoever finds the page. Its LLC tax is $400 now (June 1, no report), not the $300 most pages still say.
  When an importer says yes, each supplier gets this, in its own language, the same day, with the importer named and only
  after the importer has sent the list. The answer is a confirmation from the FDA, an order, or nothing; the importer gets
  the list back with one of the three beside each name.
  - English: "[Importer] asked us to make sure your FDA registration is renewed before December 31 at 11:59 PM Eastern, so
    your next shipment clears. Could you send me the FDA's confirmation, or a screenshot of it? If it isn't renewed yet, we
    can do it with you on a short call today for $99, or you can do it free on the FDA's site."
  - 中文："[进口商] 请我们确认贵司的 FDA 注册已在 12 月 31 日前续期，以便下一批货顺利清关。能否把 FDA 的续期确认信息或截图发给我？
    如果还没续，我们今天就能在一次简短通话中帮您办好，99 美元一处；您也可以在 FDA 官网免费自行办理。"
  - Italiano: "[Importatore] ci ha chiesto di verificare che la vostra registrazione FDA sia rinnovata entro il 31 dicembre
    alle 23:59, ora di New York, così la prossima spedizione passa senza problemi. Può inviarmi la conferma della FDA, o uno
    screenshot? Se non è ancora rinnovata, possiamo farlo insieme oggi in una breve chiamata per 99 dollari, oppure può farlo
    gratis sul sito della FDA."
- 2026-12-24, evening: the first screen shows the finished form before it asks for anything. An American city typed in its box
  brings that city's own: the health departments of Los Angeles County, Orange County, San Francisco, Houston, Austin, Las
  Vegas, Boston and Fulton County, Seattle's business license, Florida's restaurant license, the state registrations of New
  York, Texas, Illinois, New Jersey, Arizona and Maryland, and the IRS's EIN application everywhere else. To add one: a line
  in `scripts/seo/papers.json`, its name in `site/landing.js` (PAPERS, PAPER_CITY), `npm run seo:papers`, `npm run seo`.
- 2026-12-24: what the landing sells, said first. A store's licenses, a visa and the FDA's renewal are three doors on the first
  screen. The renewal is the nearest thing to a proof this market offers: due December 31, 2026 for every registered food
  facility, one form, and the FDA answers the day it's submitted. At 20 facilities
  confirmed, /stats prints the count on a line of its own; it is never added to the licenses. Rule learned: against expediters, don't claim to be cheaper. A restaurant's eleven licenses
  come to $3,339, inside PermitPlace's $2,000 to $7,500. Say what comes with it: the agency's own sentence
  beside each rule, a price due when the agency approves, and the renewals after.
- 2026-12-18: food trucks, where Placetta files itself (no partner, no licensed filer: the owner signs, Odelia prepares). The vehicle's own health permit is in the library for Texas (state, DSHS), Florida (state, DBPR), Los Angeles County, New York City (license and unit permit; street permits are waitlisted, Restricted Area ones aren't), Chicago, King County (Seattle, Bellevue), Southern Nevada (Las Vegas, Henderson) and Maricopa County (Phoenix), each quoted from the agency's page (src/forms/mobileFood.ts). 23 city guides and a business hub; Odelia's truck plans in those places now claim the permit instead of abstaining. Next: Denver, Portland, the other California counties, Atlanta, Philadelphia, DC.

- 2026-12-18: availability, not a wave. European businesses entering the US can read the ten questions they ask first
  (trademark, FDA facility and prior notice, cosmetics, EIN, Form 5472, BOIR, importer of record, CPSC certificate, de
  minimis) in German, French, Greek, Italian and Spanish (/guides/de/ and the rest, scripts/guides-world.mts), each from
  the registry's sourced facts, and the app speaks Greek. No spend and no change to the beachhead: these are static
  pages, the way the free license map is available everywhere. What they're for is to be found where the local law
  firms are the only answer (searches 2026-12-17: "Marke in den USA anmelden" and "déposer une marque aux États-Unis"
  return law firms and the national IP office's PDF; Toast's state pages exist in Spanish, Chinese, Vietnamese and Thai
  but cover restaurants, not import or trademark). Judge them by Search Console impressions per language in a month.

- 2026-12-15: the beachhead narrowed, on the founder's ask ("a beachhead so small ... they do not even want to
  compete", "do one thing"). The proposal, his to accept: Chinese tea, coffee and dessert chains opening stores in
  Santa Clara County, sold once to the brand's US lead or its franchisor; one number, avoidable days (the days a
  store's permits waited on anyone but the agency). Why there: the brands are arriving now (Chagee nine US stores by
  June 2026, Cotti at least 29 with a 2026 franchise filing, Luckin 14), it is the one job the product does with no
  model call, the library holds 17 steps in the county, and the county takes a plan check by email. Chosen for
  readiness, not size: more of these stores open in Southern California and New York, and the first brand that says
  yes decides the county. Sources, Thiel's seven questions answered honestly, what each leading agent teaches, the
  kill list and the thirty days are in docs/BEACHHEAD.md; the funnel is counted from our own tables by
  scripts/funnel.sql. Learned: no source read says permitting is these brands' bottleneck. That is the bet, and the
  first ten conversations test it before anything more is built. Not done, and the founder's: the conversations, any
  change to prices or pages, the kill list.
- 2026-12-14: first government beachhead, San Francisco. A paid 90-day pilot for the Office of Small Business or
  Planning (PermitSF): Odelia pre-checks small restaurant permit applications against the city's own checklists, in
  English and Chinese, for $9,500 with half on the outcome ($4,750 to start, $4,750 at day 90 only if returns fall
  below the city's own baseline; Sierra's outcome pricing, never free), under the $20,000 a department may spend on general services after asking
  for three quotes (sf.gov, "Chapter 21 contracting basics"; professional services have no threshold but need OCA's
  final approval). Page: /government (scripts/seo/build.mjs). Not yet published or sent: the founder approves both.
  Learned: StateRAMP is now GovRAMP (renamed 2025); SOC 2 is the first thing a city's security review asks for.
  The page quotes eight allied governments' leaders on AI in public services (their own programs, official sources,
  labelled as no endorsement of Placetta). Open before it goes live: the founder decides whether to keep them, since
  naming a public figure in marketing without permission can breach advertising rules in some countries.
  Open: whether sales contacts with city officers need lobbyist registration (SF Ethics Commission), checked before
  the second contact.
- 2026-12-07: lead contacts for the four best pre-opening leads, each read on the source named. Shin Jidai's broker,
  Milly Cheung (Lee & Associates NYC): mcheung@lee-associates.com, 315-303-8888, from her firm's sale brochure for
  365-367 W 46th St. Mega MGC Coffee: cs@mgcglobal.co.kr, the only email on mega-mgccoffee.com (partnership is by web
  form). The Venti: overseas@theventi.co.kr and +82-70-4858-5323 on its own overseas partnership page; its US franchisee
  JINP (Liberty Walk Las Vegas) shows phones only. MiYa Chinese: manager@miyachinese.com on its own site. Learned: the
  brand's own site comes first (docs/LESSONS.md, 2026-12-07).
- 2026-12-03: revenue build-out (REVENUE.md 5.1). Money licences sourced: money transmitter (49 states plus DC), California priority general liquor ($19,840 application fee, 2026), Florida quota liquor (resale about $195k to $630k), New York SLA (up to 36 weeks). Visas: the employer or worker files and Odelia prepares; only representing someone else is reserved to attorneys (8 CFR 292.1), corrected the same day. Prices to test, not findings.
- 2026-12-03: trademark (37 CFR 2.11: a business domiciled abroad must have a US-licensed attorney; USD 350 a class online) and company formation (SBA: with a state; Delaware needs a registered agent) added to the licence library. Other states' forms, fees and times are not verified.
- 2026-11-09: weekly growth run (growth/2026-11-09, PR #33). Four US answers: TTB alcohol dealer registration for
  restaurants (https://www.ttb.gov/index.php/nrc/retail-beverage-alcohol-dealers), Prop 65's 10-employee line with
  part-timers counted (https://www.p65warnings.ca.gov/businesses/frequently-asked-questions-businesses), New York workers'
  comp from the first employee (https://www.wcb.ny.gov/content/main/Employers/ask-advocate-business.jsp), and when an NYC
  store needs an amended Certificate of Occupancy (DOB's CO guide). Cities: Kansas City, MO (Two Hands Hospitality, Flower
  Child; Missouri names only, since Kansas City, KS is its own city) and Indianapolis (Birdcall's five-unit deal, Hawaiian
  Bros), both `guide: false`. Learned: California ABC's own pages disagree on the wait (FAQ 55 to 65 days; application
  page 45 to 50, about 90 for an original). The founder chose to quote both (2026-12-05): the ca-abc entry and the
  answer how-long-does-a-california-liquor-license-take give each figure with its page.
- 2026-11-16: weekly growth run (growth/2026-11-16). Five answers: NY LLC publication, out-of-state LLC doing business in
  California (FTB 2025 thresholds $757,070 sales, $75,707 property or payroll: https://www.ftb.ca.gov/file/business/doing-business-in-california.html),
  Houston Food Dealer permit, Texas TWC registration, NYC business sign permit (Local Law 15 of 2026 relief). Cities: Pittsburgh
  (YangGuoFu Malatang's first store, a Chinese brand) and Sioux Falls (South Dakota's first Raising Cane's), both `guide: false`.
  Learned: the FTB thresholds change every year, so the California answer needs a yearly check.
- 2026-11-01: file created from the 2026-11 research. Facts marked † are unverified; check before quoting.
