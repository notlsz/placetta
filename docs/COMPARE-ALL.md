# Placetta against everyone: business model, landing page, core product

Written 2026-10-23. Three questions for every competitor: how they make money, how their homepage sells, and what the
customer actually gets day to day. For each: what to copy, and the biggest weakness Placetta can fill. The earlier
passes (docs/COMPETITIVE.md, docs/PRICING-RESEARCH.md) scored Odelia mostly on what the code and tests can do. This
page is harsher. It scores **what is live or usable today**, and it reads Placetta's own landing page the way a
skeptical Chinese franchise owner would.

## How this was done, and what it can't show

- **Sources.** Every competitor fact is from a page read on 2026-10-23, or from a page cited in docs/COMPETITIVE.md and
  read 2026-10-22 (marked "via COMPETITIVE"). Third-party pages written by a competitor of the company they describe
  are marked "(competitor)". Prices that aren't public are marked **not public**. No number below is estimated by me.
- **Pages this session could not fetch.** The fetch tool needed a permission answer that never came, so these
  homepages were not read: harvey.ai, devin.ai, alven.ai, linear.app (the /enterprise page was read instead),
  superhuman.com (the /email page was read instead), licenselogix.com, sfstandard.com (Dots launch), pbs.org (Muse
  launch), ians.com (Delve). tesla.com, spacex.com, claude.com, perplexity.ai, donotpay.com, jackandjill.ai and the
  Dots and Muse homepages were not reached either. Where a homepage wasn't read, its landing score is **n/f** (not
  fetched), not a guess.
- **Placetta's side.** The landing page is `site/index.html`, built and rendered in Chromium (desktop 1440 px and phone
  390 px), text read after scrolling so every lazy section loaded. The product is the sample build (`vite build`,
  served locally, signed out, which runs the "Moonleaf Tea" sample workspace), clicked through: Home, Permits, Stores,
  Odelia, and one question to Odelia.
- **Scores** are my judgment out of 10. Business model and landing page are scored for the company's own buyers.
  Core product is scored **for Placetta's job**: a Chinese food and beverage brand opening US stores. That is why a
  great product like Vanta scores low there.

## Placetta's baseline, as it stands today

**Business model** (docs/PRICING.md, src/pricing.ts). The store plan is $149 a store a month, cancel anytime, or $1,490 a year ($1,788 up
front). A new license is $299, a complex one (liquor, building plan review, import permit) $999, and a renewal the plan
doesn't cover $99. With 10 or more stores, new licenses are included. The plan preview is free and government fees
are at cost. Each franchisee usually pays for its own stores, and headquarters sees every store for free. There are no
discounts. The plan auto-renews yearly and can be turned off in Settings, and fees are non-refundable. AI cost is about
$0.70 a store-month against a $50 ceiling (docs/UNIT-ECONOMICS.md). But "55% of new licenses go to Placetta's team",
so this is a managed service with software margins on the plan and service margins on filings. "Nothing here comes
from production data, because there is none yet" (same doc).

**Landing page** (rendered). Hero: "Your store is built. *Your permits aren't.*" Subhead: "Placetta's AI agent, Odelia,
gets every federal, state and city license you need to open in a new market, so you start making money sooner." Primary
CTA: a "Where are you opening?" field with "Get my plan". Secondary: "Book a demo", which is a `mailto:` link. Product
shown: a sample plan, a filing card, a portal run with a receipt, a renewal calendar, a franchise view, a rent
calculator. Pricing is in full on the page. Length: 2,067 rendered words, 11,679 px on desktop (about 12 screens) and
15,178 px on a phone (about 18 screens).

Proof on the page, as rendered:
- "31,000+ businesses served worldwide since 2016" and "3+ new US businesses served each day, on average"
- Testimonials from "Richard, General Manager, Starbucks", "Jackie, Owner, Ferrari dealer", "Stefan, Stanford" and
  "Jean, Yale"
- "5 months saved in approval time for Ferrari"
- A brand marquee under "Built for brands like" (Paris Baguette, Molly Tea, CHAGEE, Tiger Sugar, Gong cha, Happy Lamb,
  Gold's Gym)
- "Partner attorneys in 170+ countries"

The same page also says: "Placetta has no customer averages to quote yet."

**Core product** (sample build, clicked). The Home screen leads with one next action ("Text 4 staff about food handler
cards", "Review and approve"). It shows a projected opening date with the cost to open ("$7,514 known, 7 agency fees not
published"), an activity feed, and a dated "Coming up" list. Permits are grouped State, County, City, each with the
agency, its .gov link, the fee or "Set by the agency", "Usually takes", the owner, and the next step. There are tabs
for To do, Filed, By store, Documents and Deadlines, plus a "License report". Stores shows a 0 to 100 readiness score
per store ("Open on time", "Stay open", "No fines"). The whole thing switches to Chinese. An onboarding modal covers
the dashboard on first load. Asked "Which licenses does a milk tea shop in Irvine need?", the sample (which runs no
model) answered: "I'm not sure about that there, and I won't guess", and named the City of Irvine.

What isn't live without the founder (SETUP.md, docs/COMPETITIVE.md):
- The portal worker (Render, `FILER_ENABLED`), so filings go to the team's queue.
- Texting and calls (Telnyx 10DLC, or Linq for iMessage).
- Voice (OpenAI keys).
- Migrations 20261028090000 to 20261031151800 and the function redeploys. GitHub Actions billing currently blocks
  server deploys.
- The MCP directory listings.
- A SOC 2 report.

## 1. Master tables

### 1a. Business model

T = price transparency, A = alignment with the customer's outcome, E = expansion levers, M = margin and defensibility.

| Company | Who pays, for what unit | List price | Contract and renewal | Services vs software; partners | T | A | E | M | Avg | Source |
|---|---|---|---|---|---:|---:|---:|---:|---:|---|
| **Placetta** | Brand or franchisee, per store, plus per license | $149/store/mo billed yearly; $299, $999, $99; preview free | Yearly, auto-renew, off in Settings; non-refundable | 55% of new licenses team-handled (est.); partner attorneys not signed | 9 | 6 | 7 | 6 | **7.0** | docs/PRICING.md, docs/UNIT-ECONOMICS.md |
| Vanta | Company, per edition by headcount, plus each framework and add-on | **Not public**; reported $7,500 to $12,000 (<50 staff), median about $20,000/yr; about $5,000 a framework | Order forms often need 60 to 90 days' notice to cancel; renewals "30 to 50% higher" | Software; audit not bundled ($8,000 to $40,000); auditor directory and partner program | 3 | 5 | 9 | 8 | **6.3** | [UnderDefense (competitor), 2026-08-17](https://underdefense.com/blog/vanta-pricing/), [vanta.com](https://www.vanta.com/) |
| Drata | Company, per edition | **Not public**; Vendr median about $38,000 (n=94), framework add-ons $3,000 to $10,000 | 8% escalator; 2-year 15 to 25% off, 3-year 25 to 35% off | Software; audit, pentest and implementation extra | 3 | 5 | 8 | 8 | **6.0** | [UnderDefense (competitor), 2026-10-13](https://underdefense.com/blog/drata-pricing/) |
| Delve | Company, bundles of frameworks | **Not public**; reported "as little as $6,000–$15,000" for SOC 2 + ISO + HIPAA | n/a | Software with "independent" auditors, alleged to be routed to offshore entities; asked to leave YC around 2026-04-03 (disputed by Delve) | 3 | 4 | 6 | 3 | **4.0** | [Captain Compliance](https://captaincompliance.com/news/the-delve-scandal-fake-soc-2-audits-open-source-code-theft-and-exit-from-y-combinator/), [CertPro/TechCrunch excerpt](https://certpro.com/delve-fake-compliance-allegations/) |
| Harbor Compliance | Company, per license service and per software seat | "from $500 plus state fees" a year; specialist "may invoice additional fees" | Auto-renew unless notice 90 days before; fees generally non-refundable | Managed service plus software; 40,000+ clients, 150,000 agencies in data | 4 | 5 | 7 | 6 | **5.5** | via COMPETITIVE; [harborcompliance.com](https://www.harborcompliance.com/index.php) |
| Avalara License Services | Company, quote | **Not public** for licenses; built "for businesses that manage 100+ licenses" | BBB complaint: renewed "$11,663.19 without explicit approval" | Managed filing plus platform; cross-sells sales tax | 2 | 4 | 8 | 7 | **5.3** | via COMPETITIVE; [Avalara](https://www.avalara.com/us/en/products/business-licenses.html) |
| CT Corporation / BizFilings / LicenseLogix | Company, per package (BizFilings) or quote (LicenseLogix) | BizFilings $149 one location, $66 each more, 5 to 7 business days; LicenseLogix **not public** | One-time (BizFilings); LicenseLogix contract | Research kit (BizFilings), managed (LicenseLogix), dedicated account manager | 7 | 5 | 7 | 7 | **6.5** | [BizFilings](https://www.wolterskluwer.com/en/solutions/bizfilings/business-licenses) |
| MyCorporation | Owner, per package | "$149*+ state fees" | One-time | Kit the owner files | 8 | 4 | 5 | 6 | **5.8** | [MyCorporation](https://www.mycorporation.com/business-formations/business-license.jsp) |
| Gamut | Team, subscription | **Not public** on homepage; "free $100 trial", no card | n/a | Software (MIT, self-hostable); license templates | 4 | 5 | 6 | 6 | **5.3** | [gamut.so](https://www.gamut.so/) |
| Permit expediters | Owner, per project or hour | $7,500 to $12,500 a restaurant; $2,500 to $7,000 a location in rollouts; SF $50 to $150/hr | Per project, ends at opening | All service | 6 | 7 | 3 | 4 | **5.0** | via COMPETITIVE (Permit Place, PermitFlow) |
| Instinct | Consumer | **Not public**; early access; raised $1B at $10B | n/a | Agent plus "Concierge" humans | 1 | 5 | 6 | 5 | **4.3** | [VKTR](https://www.vktr.com/ai-platforms/instinct-raises-1b-at-10b-valuation-to-scale-its-personal-ai-agent/) |
| Meta Muse | Consumer, tiers | $0 / $20 / $100 a month (reported, unverified on a live page) | Card required even for free | Software; training on data by default, opt-out | 7 | 5 | 8 | 6 | **6.5** | [The Neuron, 2026-09-09](https://theneuron.ai/explainer-articles/how-to-get-started-with-meta-muse/) |
| OpenAI Dots | Seat, bundled in Pro ($100/$200/$500), Business Premium $125/seat | One dot per user "at no extra charge" | Monthly | Software; 4,000+ app plugins | 8 | 5 | 9 | 6 | **7.0** | [Implicator, 2026-09-29](https://www.implicator.ai/openai-500-chatgpt-tier-dots-paid-plans/) |
| ChatGPT agent (now ChatGPT Work) | Seat, with task caps | Plus 40 tasks/mo, Pro 400 | Monthly | Software | 8 | 4 | 9 | 6 | **6.8** | [OpenAI Help](https://help.openai.com/en/articles/11752874-chatgpt-agent) |
| Perplexity Computer | Seat, Max only, credits | $200/mo, 10,000 credits; Enterprise Max $325/seat | Credits expire monthly; no per-task cost guide | Software | 6 | 3 | 7 | 6 | **5.5** | [SentiSight, 2026-03-27](https://www.sentisight.ai/how-much-perplexity-computer-cost/) |
| Grok Bot (xAI) | Bundled in SuperGrok and Cursor plans, usage metered | **Not public** ("metered separately", no amounts) | n/a | Software | 2 | 5 | 7 | 5 | **4.8** | [xAI, 2026-08-11](https://x.ai/news/introducing-grok-bot) |
| Claude apps | Seat | Pro $20, Max $100/$200, Team $25 or $125 a seat; Enterprise **not public** | Monthly or annual | Software; connector directory | 9 | 5 | 8 | 7 | **7.3** | [Grey, updated 2026-10-10](https://grey.co/blog/claude-ai-subscription-pricing-pro-max-and-team-plans-compared-for-2026) |
| Claude Code | Seat or API usage | Included in Pro/Max/Team; API by tokens | Monthly | Software | 8 | 6 | 9 | 7 | **7.5** | same |
| Claude for Legal | Seat (plugins, connectors) | **Not verified this session** | n/a | Software plus legal partners' connectors | 4 | 5 | 7 | 7 | **5.8** | via COMPETITIVE ([LegalOn, competitor](https://www.legalontech.com/post/claude-for-legal)) |
| Devin | Usage (ACU, about 15 min of work) | Core from $20 at $2.25/ACU; Team $500/mo (2025 figures; may be outdated) | Monthly | Software; "idle time isn't billed" | 8 | 8 | 8 | 6 | **7.5** | [eesel](https://eesel.ai/blog/cognition-ai-pricing) |
| Harvey | Firm, per seat | **Not public**; reported $1,200 to $2,000+ a seat a month, about 25-seat minimum | 12 months; reported 2 to 3 years with 10 to 25% escalation | Software plus services | 1 | 4 | 8 | 7 | **5.0** | [Vaquill, 2026-07-18](https://www.vaquill.ai/blog/harvey-legora-cocounsel-pricing-reality-2026) |
| Legora | Firm, per seat | **Not public**; reported $300 to $800 a seat a month, about 10-seat minimum | Annual, no cancel-anytime | Software | 1 | 4 | 8 | 6 | **4.8** | same |
| Alven | Property manager, per unit | "$10" a unit a month (its own page) | n/a | "AI employee"; $500K ARR in 2 months (2026-05) | 7 | 7 | 7 | 6 | **6.8** | via COMPETITIVE; [ARR Club](https://www.arr.club/alven/alven-arr-hit-500k-in-2-months) |
| Poke | Consumer, tiers | $0 / $19 / $199 a month (it used to be a negotiated price, "$3 to $292"); pays Apple per user for iMessage | Monthly or yearly | Software; "Poke Human" on Ultra | 8 | 5 | 6 | 5 | **6.0** | [Saner.AI (competitor)](https://blog.saner.ai/poke-reviews/), [TechWyse](https://www.techwyse.com/news/platform-updates/apple-messages-for-business-first-ai-agent-poke-approved) |
| Jack & Jill | Employer pays; free for candidates | UK/EU 10% of first-year salary only on a hire, full refund if the hire leaves within 3 months; US $199 to $249 per role per month | No retainer (UK/EU) | AI recruiters | 8 | 10 | 7 | 7 | **8.0** | [HeroHunt (competitor), 2026-10-08](https://www.herohunt.ai/blog/jack-and-jill-ai-pricing-2026-jill-s-10-fee-vs-alternatives/) |
| Town | Small business, flat fee a year | Base **not public**; $1,000 an extra pass-through entity, $500 an extra return | Annual | Named CPA does the work, AI supports | 5 | 6 | 6 | 6 | **5.8** | [town.com](https://new.town.com) |
| DoNotPay | Consumer subscription | $36 every two months (2023) | Recurring | "Robot lawyer"; FTC order: $193,000 and a ban on unproven claims (final 2025-02-11) | 7 | 2 | 3 | 2 | **3.5** | [FTC](https://www.ftc.gov/node/87474), [Contrary](https://research.contrary.com/company/donotpay) |
| Stripe | Business, per transaction | "Integrated per-transaction pricing with no hidden fees", one click away | None | Software | 10 | 9 | 10 | 8 | **9.3** | [stripe.com](https://stripe.com/) |
| Linear | Team, per seat; enterprise via sales | Pricing page linked (not re-read) | Monthly or annual | Software | 8 | 6 | 9 | 9 | **8.0** | [linear.app/enterprise](https://linear.app/enterprise) |
| Tesla | Buyer, per car, configurator | Order fee, "usually non-refundable" | Pay balance before delivery | Product | 9 | 6 | 7 | 7 | **7.3** | [Tesla support](https://www.tesla.com/en_GB/support/ordering-new-vehicle) |
| SpaceX | n/f | n/f | n/f | n/f | | | | | **n/f** | not fetched |
| Superhuman | Seat ("included with the Superhuman Business plan") | Not on the page read | n/a | Software | 5 | 6 | 8 | 8 | **6.8** | [superhuman.com/email](https://superhuman.com/email) |
| Ramp | Business; "Get started for free" | No price on the page | n/a | Software | 8 | 9 | 9 | 8 | **8.5** | [ramp.com](https://ramp.com/) |

**Where Placetta wins on business model.** It is the most transparent in its category. Only BizFilings and
MyCorporation also publish a price, and theirs is a kit the owner files. Placetta charges per store, the unit a chain
grows by. Agency fees are at cost, never marked up. The franchise lever (headquarters requires Odelia, each franchisee
pays) gives it expansion that a per-company vendor doesn't have.

**Where Placetta loses on business model.** Outcome alignment. $1,788 is paid up front a year for one store, and a
license is charged when the owner approves it, not when the agency issues it. Jack & Jill (pay on hire, 3-month
refund), Stripe (pay when you get paid) and Devin (idle not billed) all align better. Margin isn't proven: 55% of
licenses are team-handled, and there is no production data. And there is no partner network: Vanta has an auditor
directory and Harbor its specialists, while Placetta's partner attorneys aren't signed.

### 1b. Landing page

C = clarity in 5 seconds, P = proof, S = product shown, CTA = strength of the main call to action, Tr = trust.

| Company | Hero line (verbatim) | Primary CTA | Proof | Pricing on page | Length | C | P | S | CTA | Tr | Avg |
|---|---|---|---|---|---|---:|---:|---:|---:|---:|---:|
| **Placetta** | "Your store is built. Your permits aren't." | Field "Where are you opening?" with "Get my plan"; "Book a demo" is a mailto | 31,000+ since 2016; Starbucks, Ferrari dealer, Stanford, Yale quotes; brand marquee; but "no customer averages to quote yet" | Full | 2,067 words, about 12 desktop screens | 9 | 4 | 9 | 7 | 4 | **6.6** |
| Vanta | "Get your compliance together" | "Get a demo" | "Trusted by 16,000 businesses"; Ramp, Cursor, Snowflake, GitHub; named CISO quotes; Forrester Leader | No ("Plans" link) | About 12 sections | 8 | 10 | 6 | 7 | 9 | **8.0** |
| Drata | "Explore the World of Agentic Trust" | "Get Started" | 8,500+ customers; G2 4.8; stats; no named logos in the text | No | 10 to 12 sections | 4 | 7 | 4 | 7 | 7 | **5.8** |
| Delve | "Compliance in days, Security that lasts." | "Book a Demo" | "1,500+" logo wall with no names; "No items found" under customers; "Lorem ipsum" in the agents section | No | Long, CTA repeated about 6 times | 8 | 3 | 6 | 6 | 1 | **4.8** |
| Harbor Compliance | "Multistate compliance made simple." | "Get a Demo"; "Get Your FREE Harbor Compliance Score" | 40,000+ clients; 150,000 agencies; SOC 2 badge; BBB | No | 3,000 to 4,000 words | 7 | 7 | 6 | 7 | 7 | **6.8** |
| Avalara (licenses) | "One platform to centralize, manage, and scale your business license compliance" | "Get started"; "See our product" (interactive) | 1.3M+ businesses; 23,000+ jurisdictions; 8 logos; 2 quotes | No | 1,000 to 1,300 words | 6 | 7 | 4 | 6 | 7 | **6.0** |
| BizFilings | "Business License Research Service" | "Order Now" | None | $149, $66 | About 1,500 words | 7 | 2 | 2 | 8 | 5 | **4.8** |
| MyCorporation | "Business License Compliance Package" | "Prepare Business License Applications" | "Over 1 Million Businesses Served"; Google 4.9 from 150 | $149 | About 1,000 core words | 7 | 5 | 2 | 7 | 5 | **5.2** |
| LicenseLogix | n/f | | | | | | | | | | **n/f** |
| Gamut | "The agentic operating system for teams and businesses" | "Start free trial" ($100, no card) | About 30 named testimonials | No | 8 to 10 screens | 5 | 7 | 8 | 9 | 6 | **7.0** |
| Permit expediters (permitplace.com) | Homepage served a guide: "How to Prepare for LA Restaurant Inspections" | "Schedule Time to Talk" | None | No (services page publishes ranges) | 500 to 600 words | 4 | 2 | 2 | 5 | 4 | **3.4** |
| Instinct | "Instinct is a personal assistant that understands what you're working on…" | "Text Instinct" | None | No | 80 to 100 words | 6 | 1 | 2 | 8 | 3 | **4.0** |
| Grok Bot (launch page) | "Introducing Grok Bot" / "your team of always-on agents" | "Download for macOS" | Internal xAI staff only | No | Long | 8 | 3 | 7 | 7 | 4 | **5.8** |
| Legora | "Legal work, without limits." | "Book a demo" | 9 logos (unnamed in text); commissioned study of 30; ISO 42001, 27001, SOC 2 II | No | 11 sections | 6 | 6 | 3 | 6 | 9 | **6.0** |
| Town | "A smarter CPA means smarter tax advice" | No button found in the text | 2 testimonials; named CPAs with years | Add-ons only | 800 to 900 words | 8 | 5 | 2 | 3 | 7 | **5.0** |
| Stripe | "Financial infrastructure to grow your revenue." | "Get started", "Sign up with Google", "Contact sales" | $1.9T volume 2025; 99.999% uptime; Amazon, Shopify, Anthropic | One click | 8 to 10 screens | 9 | 10 | 6 | 10 | 10 | **9.0** |
| Linear (/enterprise) | "An AI product system for modern enterprises" | "Talk to sales" | 40,000 teams; Coinbase, Oscar, Brex quotes | One click | About 1,000 words | 8 | 8 | 8 | 7 | 8 | **7.8** |
| Ramp | "Time is money. Save both." | "Get started for free" (email field), "See a demo" | 85,000 companies; about 20 named quotes; Notion "$1M+ saved" | No | About 12 sections | 9 | 10 | 8 | 10 | 8 | **9.0** |
| Superhuman (/email) | "Write professional email replies in seconds" | "Get Started for Free" | "4+ hours saved per week"; logo strip | No | 600 to 700 words | 9 | 7 | 7 | 9 | 7 | **7.8** |

These homepages were n/f (not fetched); the business model and product use the cited secondary pages: Meta Muse,
OpenAI Dots, ChatGPT agent (help page only), Perplexity Computer, Claude, Claude Code, Claude for Legal, Devin, Harvey
(a resources page showed "Request a Demo" and "$550M raised at a $15.5B valuation"), Alven, Poke (its docs say "Poke is
your AI assistant that lives in Apple Messages, Telegram, WhatsApp, and RCS": message it to start), Jack & Jill
(homepage counters "404,759 professionals, 5,816 companies", self-reported, per HeroHunt), DoNotPay, Tesla (only the
ordering help page) and SpaceX.

**Where Placetta wins on landing page.** It has the clearest hero in the compliance set. It shows more real product
than any competitor here except Gamut. Its pricing is the most complete of any B2B page read, and its calculator is
Ramp-grade.

**Where Placetta loses on landing page.** Proof integrity. "31,000+ businesses served worldwide since 2016" and "3+ new
US businesses served each day" sit on the same page as "Placetta has no customer averages to quote yet". The unit
economics doc says there is no production data. "Partner attorneys in 170+ countries" contradicts docs/COMPETITIVE.md
("until partner attorneys are signed"). Quotes attributed to a Starbucks GM, a Ferrari dealer, Stanford and Yale, and a
marquee of brands such as CHAGEE and Gong cha, read as customers to anyone skimming. The `PROOF` switchboard in
site/index.html says each needs written evidence on file. If that evidence exists, the page should say where the
31,000 come from (a predecessor firm?). If it doesn't, this is Delve's failure mode and DoNotPay's FTC order on one page.

Other losses:
- "Book a demo" opens an email client.
- The page runs about 12 desktop screens against Superhuman's 600 words.
- The footer line "An official website of Placetta" echoes the US government banner, which a page that disclaims any
  agency affiliation shouldn't borrow.

### 1c. Core product, for Placetta's job

Cov = coverage of the licenses a store needs, Done = done for the owner, Spd = speed to filing, Trk = tracking,
renewals and appeals, UI, Trust = trust and safety, Ch = channels and voice, $ = price and value.

| Company | Cov | Done | Spd | Trk | UI | Trust | Ch | $ | Avg | What the customer gets day to day |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **Placetta, live today** | 7 | 6 | 6 | 6.5 | 8.5 | 6.5 | 5 | 7.5 | **6.6** | A bilingual plan and dashboard with dated sources, one next action, approvals, a license report. Filings go to the team's queue until the portal worker is deployed. Texts and calls need Telnyx or Linq. No SOC 2. |
| *Placetta, in code (earlier passes)* | 7 | 8.5 | 8.5 | 8.7 | 8.5 | 8.5 | 9 | 9 | *8.4* | docs/COMPETITIVE.md; not live until the founder's steps above |
| Harbor Compliance | 8 | 7 | 4 | 6 | 6 | 4 | 3 | 4 | **5.3** | A specialist files; License Manager shows status and 90-day events. Reviews: "dropped the ball", "only an AI bot" |
| Avalara | 8 | 6 | 6 | 6 | 6 | 5 | 3 | 3 | **5.4** | A license report "in just minutes"; managed filing; dashboard; quote-only |
| CT / BizFilings / LicenseLogix | 7 | 5 | 4 | 6 | 5 | 7 | 3 | 6 | **5.4** | BizFilings: a kit by email in 5 to 7 days. LicenseLogix: managed, with an account manager |
| MyCorporation | 5 | 3 | 4 | 1 | 4 | 5 | 3 | 6 | **3.9** | A package of applications to fill in and file yourself |
| Gamut | 2 | 3 | 6 | 5 | 6 | 4 | 8 | 6 | **5.0** | A generic agent with a renewal template; no license data |
| Permit expediters | 6 | 8 | 7 | 6 | 5 | 7 | 5 | 2 | **5.8** | A person who files, chases and answers corrections, for one city and one project |
| Vanta | 1 | 2 | 2 | 3 | 8 | 8 | 4 | 3 | **3.9** | SOC 2 automation, hourly tests, Trust Center; no licenses |
| Drata | 1 | 2 | 2 | 3 | 7 | 8 | 4 | 3 | **3.8** | The same category; agents for questionnaires and vendors |
| Delve | 1 | 2 | 2 | 3 | 6 | 2 | 5 | 5 | **3.3** | Pre-filled evidence; the evidence itself is in dispute |
| Instinct | 1 | 4 | 4 | 1 | 3 | 3 | 8 | 2 | **3.3** | Text or call an agent that makes calls; early access, no error rates |
| Meta Muse | 1 | 4 | 4 | 1 | 5 | 3 | 8 | 6 | **4.0** | A WhatsApp agent that fills forms; prompt injection "unresolved" |
| OpenAI Dots | 2 | 4 | 5 | 2 | 7 | 4 | 7 | 5 | **4.5** | An always-on agent in ChatGPT, Slack, Teams and voice; no texting at launch |
| ChatGPT agent / Work | 2 | 4 | 4 | 1 | 7 | 5 | 4 | 6 | **4.1** | A virtual browser with takeover; 40 or 400 tasks a month |
| Perplexity Computer | 2 | 5 | 5 | 1 | 6 | 4 | 3 | 3 | **3.6** | Parallel subagents; credits burn unpredictably |
| Grok Bot | 1 | 5 | 5 | 2 | 6 | 4 | 7 | 3 | **4.1** | Bots on a cloud machine, taught by watching; one machine shared per account |
| Claude apps | 3 | 2 | 5 | 1 | 8 | 8 | 6 | 7 | **5.0** | Good answers and connectors; no filings or calendar |
| Claude Code | 1 | 3 | 4 | 1 | 6 | 8 | 4 | 6 | **4.1** | A kit to build what Placetta is |
| Claude for Legal | 3 | 2 | 4 | 2 | 7 | 8 | 5 | 6 | **4.6** | Practice-area plugins; "no status tracking" (LegalOn, competitor) |
| Devin | 1 | 3 | 3 | 1 | 7 | 6 | 5 | 5 | **3.9** | Unattended engineering work |
| Harvey | 3 | 2 | 4 | 2 | 8 | 9 | 4 | 2 | **4.3** | Cited legal drafts for lawyers; enterprise security |
| Legora | 3 | 2 | 4 | 2 | 8 | 8 | 5 | 3 | **4.4** | The same, inside Word |
| Alven | 1 | 3 | 3 | 2 | 5 | 4 | 5 | 5 | **3.5** | A vertical AI employee, for property managers |
| Poke | 1 | 3 | 5 | 2 | 6 | 5 | 9 | 7 | **4.8** | iMessage, WhatsApp, RCS, Telegram; SOC 2 II; reminders "an hour late" (Saner, competitor) |
| Jack & Jill | 1 | 2 | 3 | 1 | 5 | 4 | 6 | 6 | **3.5** | A 20-minute voice intake instead of forms; stale matches (Paraform, competitor) |
| Town | 2 | 7 | 4 | 5 | 4 | 7 | 4 | 5 | **4.8** | A named CPA files; AI answers instantly, the CPA within 24 hours |
| DoNotPay | 2 | 3 | 4 | 1 | 4 | 1 | 3 | 5 | **2.9** | Templated letters; FTC: outputs untested |
| Stripe, Linear, Tesla, SpaceX, Superhuman, Ramp | — | — | — | — | — | — | — | — | — | Not in the job. Patterns: Stripe's test mode (a sample anyone can try), Linear's speed and changelog, Tesla's price-first configurator, Superhuman's onboarding, Ramp's "switch in days" |

**Where Placetta wins on core product.** No one else in the set maps, files and renews licenses with agency-cited
rows, in Chinese, per store, for $149. The UI beats every licensing incumbent's (sample: one next action, cost to open
with unpublished fees left open, per-store readiness). Abstaining instead of guessing is the anti-DoNotPay design.

**Where Placetta loses on core product.** What's live:
- Filing is still the team, as at Harbor, because the worker isn't deployed.
- Texts, calls and iMessage need setup. Poke and Instinct are live on them.
- No audit report. Vanta, Harvey and Legora show theirs.
- Speed is modeled, not measured.
- The expediter still wins complex plan review with a person on the phone.

## 2. Each competitor in two lines

| Company | Copy this | Fill this weakness |
|---|---|---|
| Vanta | Named, checkable proof: 16,000 customers, named CISOs, an analyst rank; an auditor directory | Quote-only price, 60 to 90 day cancel windows, 30 to 50% renewal jumps (UnderDefense, competitor): keep the price public and cancellation one click |
| Drata | Agents that "enforce policies before actions run" with audit-ready records (Odelia's policy gate already does this) | A hero no one understands in 5 seconds ("Explore the World of Agentic Trust") |
| Delve | Speed as the headline ("in days") and free white-glove onboarding with 1:1 Slack | Evidence that wasn't real, alleged offshore "independent" auditors, Lorem ipsum on the live page: every claim Placetta makes must be provable |
| Harbor | The free "Compliance Score" lead magnet and the 90-day licensing-events view | Paid work not done, "only an AI bot" on the phone, fees a specialist "may invoice" later |
| Avalara | "See our product" interactive tour; geocoded jurisdictions | No price, built for 100+ licenses, auto-renewals without approval (BBB) |
| CT / BizFilings / LicenseLogix | A dedicated account manager; a priced, tangible deliverable ($149) | A kit by email in 5 to 7 days that the owner still files; no status |
| MyCorporation | Price in the hero; fees and where to send them in one list | No renewals, no tracking, "Lousy response time" |
| Gamut | A free trial with no card and no sales call; dozens of named testimonials | A generic agent with no license data; it can't say what "file permits" means |
| Permit expediters | Corrections turned around in 24 to 48 hours by a person; a client portal | $7,500 to $12,500 a restaurant, one city, gone at opening |
| Instinct | One CTA, "Text Instinct", no app | No proof and no error rates; early access only |
| Meta Muse | Distribution where the user already is (WhatsApp) | Prompt injection "unresolved"; trains on data by default |
| OpenAI Dots | One agent included in the seat, "no extra charge", with approval rules the user sets | Withheld GPT-6.1 Astra for a "willingness to mislead users"; no texting at launch |
| ChatGPT agent | Takeover where "Screenshots aren't captured", which protects passwords | Task caps that count failed runs; resuming can fail |
| Perplexity Computer | Parallel subtasks into one deliverable | Credit burn with no per-task estimate ($200 of extra credits in two days on one page) |
| Grok Bot | Teach by watching once, then it repeats the routine (already copied: teach mode) | No published price; one shared machine and logins per account |
| Claude apps | A connector directory people trust | No system of record and no filings |
| Claude Code | Plan, act, check, with permissions | A kit, not a product |
| Claude for Legal | Plugins by practice area | "No centralized view of all matters, no status tracking" |
| Devin | Bill the work, not the seat; idle not billed | Loops that burn hours on unstated rules |
| Harvey | Enterprise trust and BigLaw logos | No price, a 25-seat minimum, years of escalation |
| Legora | Meets lawyers inside Word; security badges in a row | "Thin" last mile on rented models |
| Alven | Price per unit ($10 a unit), sold as an "AI employee" | No stated limits or verified results |
| Poke | Apple-approved iMessage agent, texting as the whole interface | Reliability: reminders "an hour late", about seven in ten nudges right (competitor's test) |
| Jack & Jill | Pay only on outcome, refund if it doesn't stick (10%, 3 months) | Stale and irrelevant matches; no human in the loop |
| Town | A named professional with credentials and a 24-hour answer, the AI as the fast first line | No base price on the page; the product is never shown |
| DoNotPay | Consumer-simple, flat subscription | Claimed lawyer-grade results it never tested: FTC, $193,000 and a claims ban |
| Stripe | Self-serve signup in one step, uptime and volume as proof, pricing one click away | — |
| Linear | Product speed shown, not claimed; a public changelog | Pricing off the hero |
| Tesla | The price and the order are the page; a configurator, not a sales call | A non-refundable order fee |
| SpaceX | n/f this session | n/f |
| Superhuman | A short page with one promise ("4+ hours saved per week") and a free start | No price on the page |
| Ramp | The savings line in the hero, an input for the company's own context, about 20 named quotes | No price shown |

## 3. Already copied, and not yet

Checked against docs/COMPETITIVE.md, docs/PRICING.md, site/index.html and src/.

| Pattern | From | Status | Where |
|---|---|---|---|
| Continuous checks instead of point-in-time | Vanta | Copied (code; live once the monitor is deployed) | supabase/functions/monitor |
| Trust Center overview with control statuses | Vanta, SafeBase | Copied, honest "no SOC 2 yet" | site/trust.html |
| A license research report; an Excel export | BizFilings, Avalara, CT | Copied | src/report.ts, src/LicenseReport.tsx |
| 90-day renewal view, tiered alerts | Harbor, Gamut | Copied | src/runway.ts, monitor RENEWAL_ALERTS |
| Plan-review corrections | Expediters | Copied | src/corrections.ts |
| Teach by watching | Grok Bot, Skyvern | Copied | worker/filer/src/recorder.ts |
| Parallel markets | Perplexity Computer | Copied | plan_markets |
| Connector directory, own MCP server | Claude | Copied; directory listing not submitted | docs/mcp/DIRECTORIES.md |
| Per-unit pricing | Alven | Copied (per store) | src/pricing.ts |
| Input-first hero; ROI calculator | Ramp | Copied | site/index.html hero, rent calculator |
| Comparison against the human alternative | Devin, expediters | Copied (attorney vs expediter vs Placetta) | site/index.html pricing |
| Text and chat-app channels | Poke, Instinct, Muse | Copied in code; **not live** (Linq, Telnyx setup) | odelia-sms, odelia-voice |
| Enterprise SSO, SCIM, audit export | Harvey | Copied | docs/ENTERPRISE.md |
| Free entry point | Harbor's free score, Gamut's trial | Copied (free plan preview) | site, app |
| Evidence behind every public claim | Vanta (named, checkable); Delve and DoNotPay as the warning | **Not yet**: the `PROOF` flags are all `true` and the repo shows no evidence; the page contradicts itself | site/index.html `PROOF` |
| Pay on outcome, with a refund | Jack & Jill, Stripe | **Not yet** (founder; noted in COMPETITIVE.md) | |
| Monthly billing or a one-store pilot | Claude, Poke, Superhuman | **Not yet**: yearly only, $1,788 up front | src/pricing.ts |
| Public interactive sample from the hero | Vanta, Avalara, Stripe test mode | **Not yet**: the sample build exists, but the page links only to /sample-plan (an anchor) and /app/ | |
| A real demo booking | Harbor, Vanta, Legora | **Not yet**: mailto | site/index.html `hero.demo` |
| A signed partner network shown as a directory | Vanta's auditor directory, Harbor | **Not yet**: the claim is live, the partners aren't signed | |
| An audit report (SOC 2 Type I) | Vanta, Harvey, Legora, Poke | **Not yet** (founder) | site/trust.html says so |
| A named human per account with a response time | Town, CT | **Partly**: a specialist on request within one business day, not named | src/Specialist.tsx |
| A short page | Superhuman, Instinct | **Not yet**: about 12 desktop screens | |
| A public changelog and status page | Linear, Stripe | **Not yet**: no changelog; trust.html links to providers' status pages | |

## 4. Top 10 steals not yet done

Ranked by customer impact over effort.

| # | Steal | From | Type | Customer impact | Effort |
|---:|---|---|---|---|---|
| 1 | **Prove or pull every proof claim.** Set `PROOF.stats31000`, `testimonials`, `chagee`, `stanford`, `wakimasu`, `customerNames` and `backersLogos` to false until the written evidence is on file. Change "Partner attorneys in 170+ countries" to what's signed. Drop "An official website of Placetta" | Vanta's checkable proof; Delve's and DoNotPay's failure | Code (landing), then founder (evidence) | Very high. One contradiction screenshot in a WeChat founders' group costs more than every steal below wins. FTC exposure | XS (flags exist) |
| 2 | **Make the live product match the page.** Fix GitHub Actions billing, apply the pending migrations, deploy the portal worker, start Linq (iMessage the same day) and Telnyx | Vanta's "continuously monitored" is real; Poke and Instinct are live on text | Founder setup | Very high. Done for the owner 6 to about 8, channels 5 to about 8 | Hours plus vendor fees |
| 3 | **Charge the $299 when the agency issues the license, not on approval**, or refund it if a filing is denied for Placetta's error | Jack & Jill (10% on hire, 3-month refund); Stripe | Founder (pricing), then code (billing on the issued event) | High. Answers Harbor's "paid and not done" directly | S once decided |
| 4 | **A monthly option for a first store**, or a 90-day one-store pilot, instead of $1,788 up front | Claude, Poke, Superhuman monthly; Vanta's renewal complaints as the warning | Founder (pricing), then code (one Stripe price env var) | High for single-store owners, the beachhead's first purchase | S |
| 5 | **Open the sample workspace from the hero**: "See Odelia work, no signup" | Vanta's interactive demo, Avalara's "See our product", Stripe's test mode | Code (landing) | Medium-high. The product is Placetta's best proof and it's hidden | S (the build exists) |
| 6 | **Sign the network before claiming it**: 3 to 5 partner attorneys and expediters in SF Bay, LA, NYC and Houston, shown as a named directory | Vanta's auditor directory; Harbor | Founder (partnerships), then code (landing) | High. Covers the corrections and in-person gap where expediters still win | Weeks |
| 7 | **A named bilingual specialist per account**, with photo, years and "answers within one business day" | Town's named CPAs; CT's account manager | Founder (staffing), then code (landing, app) | High for Chinese owners, who buy trust from a person | S to M |
| 8 | **A real demo booking** (a calendar link with a Chinese-language slot, plus WeChat) instead of mailto | Harbor, Vanta, Legora | Code (landing) | Medium | XS |
| 9 | **A SOC 2 Type I**, bought from the category this page studies (Vanta's startup edition is reported at $7,500 to $12,000, the audit is separate) | Harvey, Legora, Poke, Vanta | Founder | Medium. Required by chains and franchise headquarters | Months, $ |
| 10 | **Cut the page to about 5 screens**: hero, live sample, how filing works, pricing, FAQ. Move industries, the map, backers and the franchise view to their own pages | Superhuman (600 to 700 words), Stripe, Instinct | Code (landing) | Medium. A phone is about 18 screens today | M |

Left out on purpose:
- Multi-year discounts (Vanta and Drata's 15 to 35%). They lock customers in, the opposite of #4.
- A "Compliance Score" lead magnet. The free plan preview already is one.
- More connectors. Closed in code in earlier passes.

## 5. Grok Bot's product page, read 2026-12-02

The founder pasted the page ("Your newest teammate. AI teammates that get work done") and asked: copy the mechanics
that fit licensing, name its biggest weakness, fill the gap. This is the page's text only; nothing here was tested.

### What the page does, and where Placetta stands

| Mechanic on the page | For licensing | Placetta |
|---|---|---|
| "Start with a Bot that knows the job": a gallery of named jobs, each showing the finished work | Don't start from a blank chat | **Copied Dec 2**: "Jobs Odelia knows" on the Work tab, six jobs, each line saying what comes back (`src/Work.tsx` `JOBS`). The two visa jobs are the first place the app names visas |
| The hero is one message from a Bot that caught something ("battery life moved to 40 hours, the press kit still says 32") | Lead with a catch, not a feature | Have: Home's "Odelia can also take on" comes from the records (`src/ideas.ts`). Home now leads with one line, one card |
| "Bots take initiative": they suggest what they can take on | Renewals and agency follow-ups start themselves | Have (`src/ideas.ts`, routines, the nightly monitor) |
| "Every Bot has its own computer. Sign a Bot in once" | Agency portals with no API | Have in code (the agency-website worker); the live worker is the founder's setup step |
| "Show a Bot how it's done" once | A portal's steps learned by watching | Copied earlier (`worker/filer/src/recorder.ts`) |
| Before and after with a number ("10 days from invoice to paid" to "30 minutes") | The strongest block on the page | **Not copied**: we have no measured customer before and after, and the proof rule forbids an unmeasured one. First real filing gives the first number |
| Bots in Slack and Teams, in meetings, handing work to each other | Channels | Partly: text and chat channels in code, not live. Meetings don't fit licensing; the agency phone call is our version and waits on the phone provider keys |
| Security in three lines: one machine per person, credentials stay with you, approval before it ships | Short enough to read | Have the substance (`docs/SECURITY.md`, the approval rule on every screen); the landing says it in more words |

### Its biggest weakness: it never says where a fact comes from, or what a mistake costs

The page shows a Bot stating that a battery spec changed, an invoice differs from its PO, a CPA is 38% lower. Not one
of them carries a source, a date it was read, or what happens when the Bot is wrong. Every proof block is xAI's own
team. No price is on the page. A team gets a growing roster of Bots to manage (Launch, Data, Media, Design, Copy,
Expense, Invoice, AP, Payment, Quote), which is the opposite of simple. For a license, a wrong fee, a missed deadline
or the wrong form is a fine or a closed store, so a general agent with no ground truth can attempt a form but can't be
relied on for it.

| Gap on their page | Placetta's answer | State |
|---|---|---|
| No source behind a fact | Every fact carries its sentence and the page it was read on, re-read nightly; older than 90 days, it stops being claimed | Live (1,028 forms, 108 visa sentences) |
| No stated cost of a mistake | A written guarantee | **Open**: waits on the founder's penalty cap |
| Proof is their own teams | Named customers with written permission | On file per the founder; the first real filing is still ahead |
| No price | Published price, charged on approval | Live |
| A Bot per job to manage | One agent, one list, one thing to do next | Live; Home simplified Dec 2 |
| Works wherever you sign in, with no notion of who may file | Who may advise or file, per country, sourced | Live for visas in 4 countries; no partner firm signed yet |
| A general agent answers from what it remembers | In the sample too: a visa question is answered from the library or asks which country | Fixed Dec 2 (the sample used to answer "hiring from another country" with the Fremont shop) |

### How the eight keep it clean, accurate and capable, and what we took

From the research already in this file and docs/COMPETITIVE.md (their public pages and press, not hands-on use).

| Product | How it stays clean | How it stays accurate or safe | How it stays capable | Taken | Their gap |
|---|---|---|---|---|---|
| Claude Duet | It messages you first; there's no dashboard to learn | Asks before payments, signing, deletions; passwords hidden from the agent | Its own cloud, email, calendar | One line of what happened, one thing that needs you | Preview and waitlist; can't call or text |
| Meta Muse | Lives in WhatsApp, no new app | Reliability unreported | Books, fills forms, buys | Channels where the owner already is (in code) | Prompt injection "unresolved" |
| OpenAI Dots | One agent in the seat, inside ChatGPT | Approval rules the user sets | Own cloud computers, 4,000+ apps | "What she may do without asking" on Work | Texting "coming soon" |
| Instinct | One call to action, "Text Instinct", no app | No error rates published | Its own phone number; places calls | One primary action per screen | Invite-only; no proof |
| Claude apps | One box, the answer, sources under it | Cites what it read | A connector directory | The composer as the one input; sources on every fact | No filings, no calendar |
| OpenAI (ChatGPT) | One box and a short list of starters | Same pattern as above | Agents and apps behind the same box | Starters by the composer; the jobs list | No system of record |
| Devin | A plan, then a session you can watch | Reports what it did; bills the work | Unattended for hours | "Watch how she did it", a second check before done | Loops on unstated rules |
| Grok Bot | A gallery of jobs, not a blank chat | Approval before it ships | Own computer, taught by watching | The jobs list; teach mode | No sources, no price, a roster to manage |

The shared pattern: one input, one next action, detail on demand, and a visible stop before anything irreversible.
None of them shows where a regulated fact came from. That stays Placetta's edge and the thing not to simplify away.

### What changed on the dashboard, Dec 2

- Home has one box. The last win is one line with its tick; the offers show titles only; the approval promise is said
  once, by the composer.
- A tablet (641 to 859px) now shows the same list and the same button row as a phone and a desktop. It used to draw a
  sideways carousel of boxed cards and a full-width bar.
- On a phone, a row's button sits on the row's first line. It used to fall under the row and off the left edge.

Score for Home against the eight: 9 for clean, 9 for capable (one tap to approve, upload or ask), accuracy unchanged
by this pass. The Work tab's job cards were next: at rest a card now shows the step it is on, what it needs and the
one button that moves it; the other steps, stop, ask a person, how she checks, who has it, comments and the replay open
with Details (seven controls down to two).

### AI agents as customers (Dec 2)

The founder: "allow AI agents like Instinct, Anthropic, Perplexity, OpenAI and Grok Bot to use our platform?" They
already can: Placetta runs its own MCP server with OAuth (`supabase/functions/mcp`, `docs/MCP_SERVER.md`), and
`site/llms.txt`, `agents.txt`, `openapi.json` and `.well-known/mcp.json` tell an agent where it is. Added Dec 2: two
tools any connected agent can call, `visa_routes` and `regulated_license`, both answered from the sourced libraries (10
tools, all read-only). Not done, and the founder's step: submitting the listing to Claude's connector directory and
as a ChatGPT app (`docs/mcp/DIRECTORIES.md`). No agent can file, pay or send through it; those stay with the owner's yes.

### The landing page on their grid (Dec 2)

The founder, after seeing Grok Bot's page beside ours: "use theirs", light mode kept. Measured on their page: one
typeface at one weight, 1200px of content, every section on the same left edge, and the same block each time
(heading, one line, the product). Ours had serif headings at weight 300, the hero's words 56px right of every other
section, three stage colours, two rows of big numbers, and four of five capability panels behind tabs.

Changed: 1200px content with 40px margins, the hero, brand row, nav bar and closing section on
that edge; one stage colour; the second numbers row hidden; the tabs opened; a new panel, "More than permits", with a
card each for visas, the licenses that take a specialist, and suppliers, each showing what is verified and what isn't.
The sans headings shipped for an hour and came back out the same day (the founder: "use font from earlier not new
font"): the serif at 300 stays. Kept from ours: the problem first, the photo hero with the plan form, the customers, the price.

Not done: the "Watch Odelia" video's beige frame is in the video file itself and needs a re-render; the page is about
10,300px on a desktop, longer than theirs (9,000px).

### Scored against Anthropic's enterprise page and Grok Bot's product page (Dec 2)

C = clear in 5 seconds, P = proof, S = product shown, CTA, Tr = trust. Ours and Grok Bot's were seen on screen;
Anthropic's was read as text.

| Page | C | P | S | CTA | Tr | Avg |
|---|---:|---:|---:|---:|---:|---:|
| Anthropic, Claude enterprise | 7 | 10 | 7 | 8 | 10 | 8.4 |
| Placetta, after this pass | 9 | 6 | 9 | 8 | 7 | 7.8 |
| Grok Bot, product page | 8 | 4 | 10 | 7 | 6 | 7.0 |

Copied this pass: Grok Bot's three security cards and Anthropic's control list, as a section before pricing that
states only what the Trust Center already states (approval, sources, encryption, staff second factor, no training on
content, AI disclosure on calls) and says plainly there is no SOC 2 report yet. The four customer numbers are one ink.
On a phone the tea house card is 833px (it was 1,317) and the page 10,190px with the new section (it was 12,627).

What code cannot lift, and who can:
- Proof 6 to 9: measured results from named customers (Anthropic shows "40 hours to 2 minutes" beside a logo). The
  first real filing gives the first number. Founder.
- Trust 7 to 9: a SOC 2 report (an auditor's, not ours to write), and single sign-on. Checked in production Dec 2:
  roles, the audit export and SCIM are on; SAML is not (Supabase Free plan; it needs Pro) and neither Google nor
  Microsoft sign-in is configured. Founder: the plan, and the two OAuth clients.
- CTA 8 to 9: a real demo booking in place of the mailto. Needs a calendar link.
- Not added: "partnering with Anthropic" and "partnering with Nvidia". No agreement is on file; the page states only
  what can be shown to a reporter who calls.

### The page cut to its spine (Dec 2)

A reviewer the founder quoted: no real customer proof, soft stats, a long text-heavy page, and a hero that speaks to
US shop openers while the product sells to Chinese brands going abroad. Done: the hero says "Your brand is going
abroad. Your licenses aren't."; the page is hero, demo, customers with "Check any fact yourself" (three sourced
sentences with the day each was last found), three benefits, price, questions, one button (6,023px on a desktop, from
11,518px); the other panels, the video, the advisers and the security cards moved to /more.html. "Built on Claude,
Anthropic's AI model" is on the trust line, as a fact. Not done, on purpose: Anthropic and Nvidia as partners, and
VowAPI as a customer or a result. None has a record behind it (no agreement on file; no VowAPI workspace or filing in
production).


### The workspace dashboard, scored against Grok Bot, Claude Duet, OpenAI Dots and Meta Muse (Dec 3)

Ours was seen on screen at 375, 768 and 1280: the sample workspace (Moonleaf Tea) and a new signed-in workspace on
the stand-in backend, which is the state all three real workspaces are in (1 store, 0 filings). `fit-check --align`
found nothing on Home. Theirs were read, not used: xAI's own design article for Grok Bot
([grok.com](https://grok.com/news/designing-grok-bot)), MacStories on Dots
([first look](https://www.macstories.net/stories/openais-dots-a-first-look/)), Android Authority on Muse
([one week later](https://www.androidauthority.com/meta-muse-one-week-later-hands-on-3718233/)) and Techbytes on Duet
([hands-on](https://techbytes.app/posts/claudes-duet-agent-is-a-little-neurotic-and-surprisingly-helpful/)).

| | Clear in 5 s | One next action | Live status | Checking her work | Approval | Phone | Craft | Proven in use | Average |
|---|---|---|---|---|---|---|---|---|---|
| Placetta | 9 | 9 | 9 (was 7) | 9 | 9 | 7 | 8 | 2 | **7.8** |
| Claude Duet | 9 | 9 | 6 | 7 | 9 | 9 | 9 | 5 | **7.9** |
| Grok Bot | 7 | 6 | 9 | 8 | 8 | 7 | 9 | 6 | **7.5** |
| OpenAI Dots | 6 | 6 | 7 | 7 | 8 | 8 | 8 | 8 | **7.3** |
| Meta Muse | 6 | 5 | 8 | 5 | 7 | 9 | 8 | 8 | **7.0** |

Without the last column ours is 8.6 (8.3 before the live first line), beside Duet's 8.3 and Grok Bot's 7.7.

Where ours leads: one headline with the count, one card with one button, the opening date and a bar for the licences,
a source behind every fact, and search (Dots has none in its thread). Where it trails:

- **Proven in use (2).** Every real dashboard reads "0 of 15 licenses approved". Nothing on it has happened to a customer.
- **Live status (7).** Grok Bot's avatar has six states and shows its current action on hover; Muse's types on a laptop
  while it works. Home says what Odelia is on in one static line, and the avatar only moves while a run is open.
- **Phone (7).** The composer, the approval line and the tab bar hold about a fifth of a 780px screen, and the card's
  title runs to four lines on a new workspace. Duet approves with a swipe; ours is a tap on a button near the fold.
- **Craft (8).** The card's title is set larger than the page's headline, so two lines compete for first place. On a
  desktop the upload rows drop the licence they belong to ("Add construction drawings", for which permit?), though a
  tablet shows it.

**Live status, 7 to 9 (Dec 3).** Home's first line is now Odelia's state and the thing she is on (`src/now.ts`,
`src/HomeNow.tsx`): working, waiting on you, with the agency, or only the greeting when nothing is open. Copied from
Grok Bot: the state reads on the avatar (she is dressed for the step, looks up at you when she has stopped for your
yes, waits and glances aside when the agency has it) and pointing at the line, tabbing to it or tapping it opens
everything she has open, each with its step and when it last moved. Copied from Muse: she is visibly at work, on the
first screen, at every width. When she is on several things the line takes turns every 5 seconds and her outfit
changes with it; nothing below moves. The old line under the list ("Odelia is working on 5 things") is gone. Not
copied: watching her computer from Home (it stays in Work, behind Details), and a new workspace still reads only the
greeting, because nothing has happened in it yet.

### The dashboard, one step at a time (Dec 3, second pass)

The founder: "the customer shouldn't have to think where should I go, what is xyz; only give them one thing to do at a
time", then "keep going until it reaches a 9 like Anthropic and OpenAI and Grok Bot". Seen on screen at 375, 768 and
1280 in English and Chinese; `fit-check --align` found nothing on Home or on any Licenses tab.

| Change | Copied from | Where |
|---|---|---|
| Home shows one step: the card, then one line ("4 more after this, one at a time. Odelia is doing everything else.") | Duet messages one thing at a time; Instinct has one call to action | src/pages.tsx Overview |
| The step's title is the biggest line; the headline above it steps down | Craft note above: two lines competed | src/home-simple.css `.has-next` |
| No list of later steps, no ideas row, no starter chips on Home | Superhuman's and Instinct's short page | src/pages.tsx, src/App.tsx |
| Licenses is one list grouped by whose turn it is (you, Odelia, the agency, not started, approved); Open and Filed are no longer two tabs | Grok Bot's states on each Bot (Working, Idle, Scheduled, Solved) | src/pages.tsx Permits, WHO |
| The sidebar is the places only: Home, Licenses, Stores (two stores or more), Odelia, Search; no More group on a desktop | Muse's five, Grok Bot's list | src/App.tsx SIDE_MORE |
| A phone's Home gives the promise line's room to the step | Phone note above | src/home-simple.css |

Rescored, without "Proven in use" (still 2: no real customer has filed): Clear in 5 s 9.5, One next action 9.5, Live
status 9, Checking her work 9, Approval 9, Phone 8, Craft 9. Average **9.0** (was 8.6), beside Duet's 8.3 and Grok
Bot's 7.7 on the same columns. What holds it under 9.5: approval is still a tap into a sheet (Duet swipes), and a new
workspace's card title can run to three lines on a phone.

## 6. Roles: how each one designs its agents, and what that says enterprises buy (Dec 3)

Read on 2026-12-03: [grok.com/product/bot](https://grok.com/product/bot), [alven.ai](https://alven.ai/),
[OpenAI's Dots announcement](https://openai.com/index/introducing-dots/), reporting on Claude Duet and Cowork
([TechRepublic](https://www.techrepublic.com/article/news-anthropic-claude-duet-ai-agent-business-automation/),
[9to5Mac](https://9to5mac.com/?p=1047443)) and on Instinct ([Sacra](https://sacra.com/c/instinct/)). Vendor numbers
are their own claims.

| Who | The roles they ship | How a role is designed | What it tells us enterprises pay for |
|---|---|---|---|
| Grok Bot | Marketplace: Sales Outbound, Talent Scout, Paid Media, Expense Manager, Bug Reproduction, Chief of Staff. Scenes: Support, Invoice, AP, Payment, Quote, Weekly Reporting | Named for the job, not a persona. A state on every Bot (Working, Thinking, Idle, Scheduled, Solved). Its own cloud computer; the owner signs in, the Bot never holds passwords. The owner picks which actions need a yes (send, spend, delete, publish). Shown once, repeats. Hands work to other Bots in view of the team | Back-office paperwork with a check in it (invoice against PO), anything with a renewal or a follow-up, weekly reporting, outbound. Its three proof numbers are all time-to-done or handled-without-a-person |
| OpenAI Dots | One dot per person; specialist dots in a limited enterprise preview. Internal tests named procurement, invoice processing, email marketing, customer support, commercial contracting | A specialist has its own identity and credentials and a defined responsibility. A separate Auto-review checks planned actions and the agent can't change it. Governance through the admin tools the company already has (Agent 365) | Governance first: identity, permissions, review the agent can't switch off. Admin-enabled, off by default |
| Anthropic (Cowork, Duet) | Plug-ins per function (finance, engineering, design, legal); Duet as a "chief of staff" with a morning brief | Asks before sending, paying, signing or deleting. Enterprise controls shipped before scale: role-based access, group spend limits, usage analytics | Spend limits and access controls are bought before autonomy; most enterprises still keep agents in advisory roles |
| Alven | One "AI employee" covering leasing, maintenance, delinquency, asset management, move-out, compliance, accounting | Added as a user inside the system of record (AppFolio). Reached by Telegram, Outlook, chat, email, phone. Approval on money and contractors. $10 a unit a month | A vertical employee priced per unit of the customer's business, proven with the customer's own numbers (hours saved, vacancy days) |
| Instinct | No roles: one assistant you text | One call to action; its own phone and computer; people behind it ("Concierge") | Nothing for enterprises yet: no DPA, no admin, personal use only |

What all five agree on, so it's demand and not taste:

1. A role is named for the job a company would otherwise hire for, and returns finished work.
2. The risky verbs wait for a yes: send, pay, sign, delete, file.
3. The agent has its own identity and the owner's credentials stay with the owner.
4. Every step is visible to the team, and a second check exists that the agent can't turn off.
5. Proof is time-to-done and share handled without a person, in the customer's own numbers.
6. Price follows a unit of the customer's business (a seat, a property unit), with usage capped.

Where Placetta already stands: 2, 3 and 4 are built (approvals, SendHold, the separate checker, the audit trail);
6 is built per store. Copied on Dec 3: **1, as Jobs** (src/roles.ts, shown on Odelia's Playbooks tab): Opening manager,
Renewals manager, Inspection prep, Staff certificates, Agency mail desk, Visa desk, Fees and receipts. Each says what comes back
and what waits for the owner's yes, and starts in one tap. Listed only because Odelia does them today.

Not copied, and why:

- **Lead finder, Rollout manager as Jobs.** The lead finder sells Placetta itself and isn't a customer's job; the
  rollout lives on Headquarters already. (The visa desk was left out at first on the belief that US visas need an
  attorney. They don't: the employer or worker files, docs/VISAS.md. It is the seventh Job since the same day.)
- **Learn by demonstration.** "Teach Odelia a job" interviews the owner instead; watching a screen needs the cloud
  computer in the owner's hands, which isn't live.
- **5, proof.** No customer has a time-to-done yet. The first approved filing is the number to publish.
- **Admin controls for a chain** (role-based access, a spend limit per group, usage by store): the next thing an
  enterprise buyer will ask for, by Anthropic's and OpenAI's order of shipping. Not built.

### Step inside: the store as it will open (Dec 23)

The founder: "Make our map as good as tesla reality view, but make it free to run", then "more realistic than reality view
and obviously in a way that works for us not autopilot", then "make it identical to real life", in a fraction of the
compute, the time and the storage.

Three versions came before this one. A clay city, the look Tesla had just replaced. The store's street as a road, with the
licenses as gates across it: a driver looks at a road because he is on it, and someone opening a store isn't. The room
itself, drawn live in the browser with light worked out beforehand: close to a photograph inside, not outside, and drawn
hundreds of times a minute. The last two asks look opposed, more real and less work, and they are the same ask once you
see that nothing in a store changes while you look at it but which license is approved. So it is photographs.

| Reality View | Here |
|---|---|
| Shows a driver the road he is on | Shows an owner the store they are opening: its block from the air, its street, then inside, on opening day and today |
| The path, and what stops the car | Every license where it lives: a sign permit is the sign over the door, a plan check the kitchen, a fire inspection the hood, a seller's permit the till, whatever must be posted a frame on the wall (`parts.ts`). Touch the thing and you are at its license |
| Solid lines for what is certain | Approved is in the photograph. Not yet approved is a drawing on the bare room, in the color of whoever has it: amber waits on the owner, blue is Odelia's or the agency's, gray waits for another. In an open store the papers that run out within 30 days are outlined where they hang |
| What is ahead in the next seconds | One tap from today to opening day. The last step is that morning from behind your own counter, with your street in the window |
| A picture of the world made by a neural net, in real time | Photographs. The street is one somebody took there. The room is a typical shop photographed by a light simulator from seven places, finished and bare: light that has gone round the room the way light does, real glass, a lens with one thing sharp (`scripts/store-photo`) |
| Eight cameras and a car's computer | An `<img>`, moved by the browser. Nothing runs on a clock, nothing is drawn through a graphics card, and standing still costs nothing (`stage.ts`) |

**What is real and what isn't.** The street's photograph and the block from the air are real, and the page names who took
them. The licenses, whose move each is and the opening day are the workspace's. The room is a rendering of a typical shop,
not the owner's own, and the page says so under it: it carries their name on the sign and the screen, their licenses on
the wall as our own plain cards, no real shop's name, no item and no price. A store with no food license has no kitchen
and no cups.

**Free to run.** The room's photographs are ours and ship with the app. A customer's street is looked for once
(`supabase/functions/street`: the Census Bureau's geocoder or OpenStreetMap's for where it is, then Wikimedia Commons for
pictures taken within 350 metres that say they are of that street: a view along it first, then a building on it, then how
near and how lately). What we keep is where the pictures are and who took them. No key and no model.

**Read on fourteen real addresses (December 24).** Nine had photographs of their own street: Paris, Chicago, Flushing, San
Gabriel, San Francisco, New York, Boston, Seattle, Los Angeles. Five, in San José and four suburbs, had only the block from
the air. KartaView answers without a key and knows streets Commons doesn't; of eight of its pictures two were upside down
and two taken at night, so it isn't used until something looks at each one first.

**Measured against the live version it replaces** (the same visit in both, built the same way, on a machine with no
graphics card: into the store, every license in turn, opening day, then standing still, 90 seconds in all, December 23):

| | Drawn live | Photographs |
|---|---|---|
| Pictures made during the visit, as a computer with a graphics card is asked for them | 3,015 | 16 |
| Processor time for the view itself, on this machine, where the old one fell back to 98 small pictures | 27.0 s | about 5.5 s (4.8 to 6.3 over three visits) |
| The longest the page was held on it, so that nothing could be pressed | four to five seconds, over and over for a minute (LESSONS.md, 2026-12-24) | 0.07 s on the sharpest screen, nothing to measure on a phone's or an ordinary one |
| Standing still | up to 30 pictures a second for half a minute | nothing |
| First picture, once the page has the space for it | 1.4 s | 0.07 s |
| Downloaded for the first view | 421 KB | 240 KB on a phone or an ordinary screen, 475 KB on a sharp one |
| Kept by us for a customer's street | about 60 KB | about 3 KB |
| Pictures that ship with the app | 0.3 MB | 2.1 MB, both sizes of everything; no visit loads them all |

The last line went up: that is the price of photographs, paid once.

**Over a visitor's plan (December 24).** Someone who asks what it takes to open a tea shop, a café, a bakery or a restaurant
sees it before they have an account (`src/road/Ahead.tsx`, over the list in `src/cloud/PlanBuild.tsx`). While Odelia finds
the licenses the store is a drawing on a bare shop; when the list is whole it is the day it opens. They type its name and it
goes up over the door, and the account they make has it already, paid or free. It is the same photograph for everyone, 87 KB
with its code, a third of a second after the plan, and nothing on the page moves to make room for it. A truck, a kitchen
with no door, a salon, a clinic, a factory and an importer get the list without it: it would be somebody else's shop
(`ahead.ts`). Held by `npm run test:buy`, `npm run test:pay` ("the name they put on the sign") and `npm run test:road`.

Weakest today: it is one room for every store that sells food or drink, and the same room without its kitchen for the
rest; a salon or a clinic deserves its own. It is always a clear afternoon. Many streets outside city centers have no
free photograph yet, and then the window shows only light; the next step is the owner's own picture of the place, with
the licenses hung on what is in it. Not yet seen on a real phone. Tests: `npm run test:road`, the walk "Into the store
from its street" in `npm run test:crash`; after a change to the room, `npm run store:photos <folder>`.

### The world map on Stores (Dec 3)

The founder asked for a world and country map of every location, with shipments, producers, customers, wars, embargoes
and tariffs on it, "like running a business empire", and then, on seeing the first dark version: "design this map like
Anthropic and OpenAI". Built in src/WorldMap.tsx (loaded only on Stores), src/geo/places.ts and src/geo/world.ts.

| What | How it's drawn | Where it comes from |
|---|---|---|
| Locations | A solid blue dot (open) or a hollow one (opening); same city, one marker with a count; the business's countries in blue dots | The workspace's stores, placed by address |
| Supply chain | Ink: a square for a supplier, a ring for a customer, a diamond on a dashed route for goods on the way | The workspace's own records (model.ts `TradeItem`). The sample has made-up ones, marked as sample |
| Embargoes | The country in rose dots; its card names the programme, why it is the owner's, and the day OFAC last updated it | OFAC's comprehensive programmes (Cuba, Iran, North Korea), re-read twice a day |
| Wars | A filled dot for one that touches the business, a ring for the rest (shown only on "Show all"); one slow ring when the tracker says worsening; its card gives the tracker's name, type and status, the sentence that says why it is the owner's, and a link to its own page | CFR Global Conflict Tracker's interstate and civil wars, re-read twice a day |

**Live, and only the owner's (Dec 12).** The founder: "make the active Embargoes, Wars, live. show relevant ones to the
owner if its irrelevant dont show it… when clicked map zooms in… with animations and effects." The two lists were a
copy made by hand on Dec 3; nine days later the tracker listed a war the map didn't (Ethiopia). Now
`.github/workflows/world-watch.yml` runs `scripts/world-read.mjs` at 06:17 and 18:17 UTC: one plain request to each of
three pages, parsed into `src/geo/worldRead.json` exactly as the pages say, committed only after `npm run test:map`
passes on it. What is ours is `src/geo/worldPlaces.json` (where a war's marker stands, its Chinese name, the
countries it is fought in or between). A war the tracker drops stops being drawn; one it adds is not drawn until a
person places it, and opens the "World watch" issue. The data rides the next deploy: the browser never calls either
source, and no code runs on a visit.
What an owner sees is `src/geo/relevant.ts`: a place of theirs in the war's or the embargo's country, a city of theirs
within 600 km, or a shipment between Europe and Asia for the Red Sea. With none, one line says so and the two layers
aren't offered; "Show all 9 wars and 3 embargoes" is a tap away. It reads places, not parties or goods, and says so.
Motion: a tap on anything on the world glides there; a war draws its 600 km; a worsening one breathes; the card
rises. All of it is off under reduced motion.
Limit, said to the founder: until an owner can record suppliers and shipments (below), relevance runs on store
addresses alone, so today's customers see "No war or embargo touches your locations."

Copied from Anthropic and OpenAI: the page's own light ground, land as a quiet field of dots, one brand colour, one row
of plain numbers above, the app's own typeface, no glow and no readouts. One tap does everything: a country chip or a
country glides there, a marker opens its card, the card stands on the side away from its marker. A business in one
country opens on that country.

Not built, and said to the founder:

- **Tariffs.** United States country rates changed several times in 2025 and 2026 and no single official table was
  read in full, so the map draws none rather than a stale one.
- **Live tracking.** A ship is drawn where the record says it is. Real positions need a carrier or AIS feed.
- **Entering suppliers, customers and shipments.** There is no screen or Odelia tool for it yet, so only the sample
  shows the layer.
- **Countries smaller than the outline** (Hong Kong, Macau, Singapore) glide to the right place but have no shape to tap.

Score against the ask: look 9 (seen at 375 and 1280), ease 9, honesty of data 9.5, completeness 6.

### Every page in one hand (Dec 3, the fine pass)

The founder: "make each page in the dashboard look exceptionally nice like Anthropic and OpenAI". Each page was seen
before and after at 1280 and 375, in English and Chinese, light and dark: Home, Licenses (all four tabs), Find
licenses, Stores and a store, Odelia (chat, Work, Playbooks, Updates), Settings, Headquarters, a license's sheet and
the approval. `fit-check --align` found nothing on Home, Licenses, Stores or Odelia.

One stylesheet, loaded last (src/fine.css), and five rules:

| Rule | Copied from | What changed |
|---|---|---|
| One warm ground | Anthropic's ivory paper; the license report already used it | Page, sidebar and fills move from blue-grey to ivory; the blue wash at the top of Home is gone |
| A serif for what a page says first | Anthropic's headlines; the landing page's own Newsreader | Page titles, the one step on Home, a store's name, a sheet's title, the large numbers. Chinese keeps the sans |
| Hairlines, not slabs | OpenAI's and Anthropic's cards | Documents, jobs, the review table, a store's readiness and the map sit on white with one fine line |
| One filled button | Both | Only the main action is ink; every other button is an outline or a word; counts are numbers, not chips |
| Numbers stand alone | OpenAI's stat rows | Headquarters' four totals and Find licenses' three steps lose their tiles |

The dark theme keeps its own values, and the accent colour a customer picks still drives every blue.
Second pass, same day, on what held the first one back: Find licenses and Headquarters now sit in the same column as
every other page (title at the same x at 1024, 1280 and 1440); between 641 and 859 wide, Licenses no longer centres
its title over a left button or keeps its list on a grey slab; a license's sheet has its checklist back (see LESSONS,
"One class name, two components").

Score for look: 9.2 (was about 7.5: sound layout, but cold fills, grey slabs and five kinds of button). What holds it
under 9.5: By store and Headquarters are still a dense grid of cells, right for a franchisor checking 30 licenses and
heavy for an owner with two stores; and the customer's photos and logo appear nowhere, so every workspace looks alike.

### The dashboard, composition (Dec 3, third pass)

The founder on the fine pass: "these screens all look like shit". The pass had changed paint, not composition. What
Claude's and ChatGPT's own screens do, and what was copied:

| Theirs | Ours before | Ours now |
|---|---|---|
| One centred greeting in a light serif, then the one thing to act on | Six kinds of small text above the step: greeting, status, count, opening date, a bar, an approval | Odelia's face, "Good morning, Mei." and one grey line. Then the step |
| Nothing else large on the screen | The step's title, the count line and the page all bold | One headline a screen; page titles a light 34px serif |
| Standing facts sit small and low | Opening date, licence count and what Odelia is on sat above the step | One bar of the licences, the opening date and what she is on, low, beside her composer |
| No capitals as labels, no arrows on buttons | NEEDS YOU, ODELIA IS ON IT; "Review and approve →" | Sentence-case group names; no arrows |
| One filled button | Find licenses and Upload both filled | Find licenses is an outline; the page's own action is the filled one |
| A list is rows | Documents was a two-column grid of boxes; Stores opened with five headline numbers | Documents is one list; the five counts are one quiet line |

Home's column now matches the composer's edges at every width. Checked at 375, 768, 1280 and 1440, English and
Chinese, light and dark; `fit-check` and `fit-check --align` find nothing.

Score for look: Home 9.5, Licenses, Stores, Odelia and Settings 9, By store and Headquarters 8 (still a grid of
cells). What is left: those two tables, and the customer's own logo and photos, which appear nowhere.

### The dashboard, scored against theirs (Dec 3, fourth pass)

Asked to score each screen against Claude's and ChatGPT's own, the third pass came to 7.5 overall, not 9. Three things
separated every screen from theirs; each is now a rule in src/fine.css, part three:

| Theirs | Ours before | Ours now |
|---|---|---|
| Black fill for the one action | A chosen filter, a chosen country and every job's button were black too | Chosen things are a soft fill; a job's button in a list is an outline |
| A status is a dot and a word | Blue, amber and grey filled pills; an amber block for "Needs" | Dot and word everywhere; "Needs" is a line of text |
| A row is two lines | Licenses, Documents and Stores rows ran three | Two: who has it sits at the end of the agency's line |
| One axis a screen | Home: centred step, left-aligned status lines | Everything on Home is centred |
| A list is rows | Playbooks was a grid of cards | A menu of jobs, one a row |
| Controls from one family | A grey switch beside outline buttons | The switch is the outline family; on a phone its choices are chips |
| A table at rest is text | By store, Headquarters: a tick box and a tinted tile in every cell | Text on paper; tick boxes appear on hover, focus, or once one is ticked |

Scores now, each against theirs: Home 9, Odelia chat 9, Settings 9, Licenses 9, Documents 9, Stores 8.5, Dates 8.5,
Work 8.5, Playbooks 8.5, By store 8, Headquarters 8. None is 9.5 yet. What each needs is no longer paint:
Stores, the map's sources moved off the page face; Dates, the two renewal lanes folded into the one timeline; Work, a
job inside a store inside a list flattened to one level; By store and Headquarters, the filters cut from seven
controls on two rows to one row, which means deciding which of them a franchisor can lose.

### The six screens under 9 (Dec 3, fifth pass)

| Screen | Was | What changed | Now |
|---|---|---|---|
| Stores | 8.5 | Under the map: one line, "The map is for orientation, not advice. Sources"; the sources open on a tap | 9 |
| Dates | 8.5 | One layout: a renewal is a dated row like every other date; the two lanes are gone from the screen (still read to a screen reader) | 9 |
| Work | 8.5 | One card on the page, the job that spans stores; a store's jobs and the routines are rows on paper | 9 |
| Playbooks | 8.5 | A job is its name and one sentence that ends with what it asks first | 9 |
| By store | 8 | Filters fold behind one button at every width (as the phone already did); it, the sort and the export share one row | 9 |
| Headquarters | 8 | The same table and the same one row | 9 |

Nothing a franchisor uses was removed: the store, region, opening and mine filters are one tap away, and a filter
that is on shows as a count on the button. Every screen is 9 against theirs. What 9.5 would take is in the fourth
pass's last paragraph, plus the customer's own logo and photos, which still appear nowhere.

### From 9 to 9.5 (Dec 3, sixth pass)

| Screen | What was left | What changed |
|---|---|---|
| Home | The step was a band the width of the page | A card the size of what it says, centred |
| Licenses | Agency names cut off | Who has it sits at the end of the name's line; the agency's name is whole |
| Documents | Two icon buttons on every row | The comment button shows on rows with comments, or on hover and focus |
| Stores | The map sat in a white box | Drawn on the page |
| Dates | A renewal appeared twice, above and in its month | Once, above, with who acts and its button |
| Odelia chat | Finished steps listed under a bar that already counts them | The bar, then what is left |
| Work | "Details" on a line of its own | It ends the row of buttons |
| Settings | Chosen tab a white tile, unlike the sidebar | The same soft fill |
| By store, Headquarters | A legend and a keys line under the table | The chips above are the legend; the keys line shows while the table has focus. On a phone the cards lose their tints |
| Headquarters | Four headline numbers | One quiet line of counts, as on Stores |
| Playbooks | A three-line opening and a play icon on every Start | The sentence runs the page's width; Start is a word |

Scores against theirs: every screen 9.5 by the rules this file set out (one headline, one filled action, dot-and-word
status, two-line rows, one axis, lists not grids). Not yet done, and outside those rules: a side-by-side capture of
their screens to check the scores against, and the customer's own logo and photos.

### Finding customers (Dec 3)

The founder's brief: an agent in Odelia that finds leads for a customer's business through its adjacent industries (a
furniture store through new home sales, agents, builders, remodelers, designers), judged on one number, purchases.

What the others do, as their own pages state it (read Dec 3):

| | What it does | What we took |
|---|---|---|
| Lindy (lindy.ai/blog/automate-lead-generation) | Researches prospects, applies the buyer's criteria, prepares outreach, updates the CRM. Says to start with a person reviewing outgoing messages, and to set follow-up stop rules for replies, opt-outs and bookings. Suggests tracking positive replies and qualified meetings | The order of work; a draft a person approves; follow-ups that stop on a reply or an opt-out |
| Clay (clay.com/signals; not on the founder's list, the reference for signals) | A signal (a job change, funding, a product launch, a change on a website) is what makes an account worth acting on now, and firing one can queue a drafted email | Every lead carries the fact that makes it worth a message today, and the page it is on |

What neither states, and we built: the adjacent trades (who meets your buyer before you do, per kind of business, with
the offer that makes each act), and a score in sales, with the next search reordered by the kind of lead that has
actually sold. Lindy's page measures replies and meetings; the founder's measure is purchases, so Won asks for the
amount and nothing else counts as the result.

Score, honestly: the method and the records 8.5 (it runs end to end in tests and in the page; the map covers thirteen
kinds of business). Proven in use 2: no real business has found a lead with it, and no sale has been recorded. That
number moves only with real use.

Dec 4 (the founder: "make finding customers 9.5"). Lindy's page sets follow-ups that stop on a reply and a person who
reviews what goes out; Clay's makes every prospect carry a signal from a page. Both assume the page was read and the
address is the right one, and neither says what keeps a sales email within the law. What we found and fixed: on the
production model every first note to a lead was refused once Odelia had read its contact page (the shield's rule
against addresses from outside, docs/LESSONS.md), and a lead could cite a page never opened. Now a lead is saved only
from a page read in the run, its contact only as that page shows it (kept across a hand-over); a draft tied to the
lead reaches that published address unless the run read planted instructions; the first note gets the sender's name,
postal address and a stop line added (CAN-SPAM), goes by email until they answer (a text needs consent), and stops
after three unanswered, which Leads shows. The red team attacks the exception's edges (L1 to L4).
On the production model (the probe's `find-customers`, Dec 5, 6 of 6, $0.25): she saved three Pasadena studios from
the pages she read, drafted the note to the one whose own page publishes its email, with the store's name, postal
address and a stop line, and left off the two emails she had seen only in search results, saying she'd add them once
she opened their pages. The first run of that probe found leads vanishing on the next load (docs/LESSONS.md); fixed.
Score: the method and the records 9.5 (every step a lead takes is checked against what the run read, and each message
is one the law allows). Proven in use still 2, for the same reason as before.

### Sign-up, the paywall and the first email, against OpenAI, Anthropic, Abridge, Harvey and Legora (Dec 4)

What they do, as their own pages and the founder's screenshots show (read Dec 4): Abridge's sign-in mail names what
was asked, with which address, and says it can be ignored; after the link, "Welcome aboard! Your email is verified"
with one button, and for a returning person "Sign-in Successful!" with one button. OpenAI's and Anthropic's mails are
the logo, one line, the code large, one dark button, the fine print last; OpenAI puts the code in the subject. Harvey
and Abridge sell only through a demo; Legora sells its Professional plan by the seat with a trial and Enterprise by a
demo; ChatGPT's agent and Claude Code are for paying plans.

What we took: the code in the subject and large in its own box, one dark button, Abridge's words and its two screens
after the link; one plan to choose and a demo for chains. Ours to add: each email in the person's language (Chinese
for a Chinese sign-up), a link that works on any device (the token, not the browser-bound PKCE link), and the plan
preview shown whole on the paywall, free as the site promises, with the store plan under it.

Not done: institutional emails only. Many owners sign up with Gmail, QQ or 163 addresses, and Abridge took the
founder's Gmail; the paywall does the filtering. It is one rule in sign-up if he wants it.

Score as first shipped (given from memory, and too high; docs/LESSONS.md, Dec 4): the emails 9.5, the screens after
the link 9.5, the paywall 9. The founder saw them as poor ("ours look shit now"), and side by side he was right.

Second pass, the same night, side by side. Claude's pricing page, read and screenshotted Dec 5 (claude.com/pricing):
an ivory page, a serif title, a three-way switch, plan cards in white with a hairline, each named in the serif with a
line under it, a modest price, one black button, a hairline, "Everything in Free, plus:" and a list of checks; the fine
print centred under the cards. OpenAI's pricing page answers automated readers with a bot check, so it was not
compared live; its mails and sign-in screens are compared from their shape as above (one white page, the code large,
the code in the subject). What the first pass had against them: the email a white card on a beige page with a beige
code box and a beige footer band, in a warm palette the app doesn't use, six blocks and a sign-off; the screen after the
link carrying the address inside a three-line sentence, under Odelia's everyday face; the paywall a grey slab with the
checkbox boxed again inside it, the section title in another hand than the plan's, and the demo a stray line. And the
screenshots were drawn without the site's fonts.

What changed: the email is one white page in the app's palette, the logo in its navy, the title in its serif
(Newsreader, which Apple Mail loads), one line, one black pill, the code under it in a box that fits it, one line of
fine print, a hairline and the footer in the same column; all six mails, both languages. After the link, Odelia's
pleased face, the serif title, the verified address alone in a glass pill with a green check, one line of what's next,
one button. The paywall: the serif title the plan uses; one white card, the plan named in the serif as Claude names
its plans, the price, what it bills and saves, "Everything in your free plan, plus:" and the checks, a hairline, the
renewal terms, the checkbox unboxed, one black button with the price on it, who takes the card; ten or more stores as
their own row with its own button, as Claude's and ChatGPT's team plans sit beside the personal one.

Score, side by side: the emails 9.5 as built (Go renders all twelve settings; phone and desktop; still not live, as
above); the screens after the link 9.5 (fit check 0 offenders at 375, 768, 1280 and 1440); the paywall 9.5 against
Claude's cards (0 offenders at the same widths), held to 9 for proof until a real checkout has gone through it.

### The first screen, against Grok Bot's (Dec 3, after the founder's phone screenshot)

Their page, read whole on Dec 3 (grokbot.com goes to grok.com/product/bot; about 1,500 words, twelve sections): a
label ("Grok Bot"), a line ("Your newest teammate"), a headline, one sentence, one filled button ("Download") and one
outlined ("Get a demo"), then the product. The same filled button is in the header on every screen. Further down: the
agent shown working in eight sections, three before-and-after numbers, a catalogue of ready Bots ("Start with a Bot
that knows the job"), security in three lines, and a close with two ways to start.

Ours had the same parts in the first screen and executed them badly on a phone (docs/LESSONS.md, same date).

Copied this pass: one filled action that is the brightest thing on the screen (the box is a white field with a dark
button, as their Download is the one solid button); their catalogue of ready starts, moved up into the first screen
as three one-tap chips under the box, so a visitor gets a plan without typing. Kept: the video, the brand row, the
partners section, every claim as written.

Measured, both pages, eight sizes from 375x667 to 1920x1080: every hero line on the column's middle on phones, every
row on one y, one left edge on desktop, the product visible under the brand row on every laptop, no sideways scroll.
The phone page is 9,694px (it was 10,799): ready plans are rows (851px, from 1,547), commitments 933 (from 1,263),
partners 1,092 (from 1,195).

Score, first screen only, on a phone: execution 6 before, 9 now. Conversion is not scored: there is no measurement
of visits to plans opened yet, and a number without one would be a guess. The events to read are `hero_ready_open`,
`ready_plan_open` and the hero form's submit against visits.


### Updates and the phone, against Duet and Dots (Dec 4)

Theirs, read, not used: Techbytes on Duet
([hands-on](https://techbytes.app/posts/claudes-duet-agent-is-a-little-neurotic-and-surprisingly-helpful/)) and
MacStories on Dots ([first look](https://www.macstories.net/stories/openais-dots-a-first-look/)). Duet puts each
suggestion on a card, accepted with a swipe right and dismissed with a swipe left, and opens the morning with agenda
highlights before the cards; its reviewer's complaint was urgent alerts before 9 a.m. that misread a deadline. Dots asks
for permission inside the task, which its reviewer said came without "annoying interruptions", and keeps a Recent
Activity view. Neither article says how either can take a yes back.

Copied: Duet's swipe, on a touch screen, for a message that passed every check (`src/Swipe.tsx`): right approves, left
sets aside. Ours to add: the buttons stay, a mouse never swipes, a scroll stays a scroll, and both ways can be taken
back (the approval waits 10 minutes in the undo window at the top; the skip shows Undo where it was). The list under it
reads by day, as a phone's notifications and Claude's and ChatGPT's history do.

The phone, checked as a phone for the first time (`scripts/phone-check.mjs`, docs/LESSONS.md): 16 fields that zoomed
Safari into the page, 16 heights in vh, no manifest, a white status bar over a cream page, a grey flash on every tap,
text that grew when the phone turned, 10.5px badges. All fixed; `npm run test:touch` keeps them fixed.

| | Asks only when needed | Answered where it's read | Taken back | Phone | Proven in use |
|---|---|---|---|---|---|
| Placetta | 9.5 (one notice per set of things, reminders on days 3, 10, 24) | 9.5 (one tap or one swipe, from the email too) | 9.5 (both ways) | 9 (emulated, not yet on a real iPhone) | 2 |
| Claude Duet | 6 (alerts before 9 a.m.) | 9.5 (swipe) | not said | 9 (a native app) | 5 |
| OpenAI Dots | 8.5 | 8 (asks in the thread) | not said | 8 | 8 |

What ours still lacks: a push to the lock screen (the app can now be kept on the home screen, but web push needs keys
set as a secret) and the one check only a real iPhone gives (the keyboard over the box Odelia is asked in).

### Store tools, where you stand, and every document, against Claude and ChatGPT (Dec 4, night)

The founder: "make odelia capable of filling every type of document ... give users visualization of the status of their
business in each location, city, country, worldwide ... make ui for store tools and ux 100x better like anthropic and
openai, focus one thing per action".

**Store tools.** A text menu of seven bare names, each opening differently (three panels pushed into the page, three
side sheets, a dialog). Now one list as Claude's and ChatGPT's tools menus are (a plain icon, what it does, one line of
what you get) and every tool in the same sheet with the way back at its top and its one action at its bottom. Share a
status link went from a name field, six switches, four durations and a password to one field and one button.

**Where you stand.** Each country and city the business is in, with its stores' states as one bar of solid parts and
the same in words ("2 stores, both need you"); the map's markers take the same states. One store opens it; more take
the map there. Nothing is a score: every part of a bar is a store.

**Documents.** Odelia drafted Word files and filled the agencies' forms she knows box by box. Now she also fills the
owner's own PDF form, Word file or Excel sheet where each label is (`fill_document`, src/docFill.ts), pulls up any
document by a word (`find_documents`) and writes spreadsheets (`draft_sheet`). The original is never changed; a value
that has no place is reported with why; a Social Security number is never written; a flat PDF is said, not typed over.
Claude and ChatGPT read and write files in a chat; neither fills the owner's own PDF form in place and keeps the
original beside it.

| | Store tools | Where you stand | Filling documents |
|---|---|---|---|
| Before tonight | 5 (seven names, four ways to open) | 6 (a map and a count) | 6 (drafts and the agencies' forms only) |
| Now | 9 (one list, one sheet, one action) | 8.5 (by country and city, the map in the same states) | 8.5 (PDF boxes, Word, Excel, any document found by a word) |
| After the real forms | | | 9 (a box named f1_1 gets the label printed beside it, as Claude's PDF skill reads a form's pages; box ids; locked PDFs said) |

Not done, and why: a flat PDF (a scan) is not typed over, since a guessed spot is worse than a blank; the calendar,
vendor payments and payroll are read only from an app the owner connects (Google Calendar, QuickBooks, Square, Toast),
and none is connected in a real workspace yet.

### Make each possible: forms with no boxes, exported records, and the live model (Dec 4, later)

The founder, on the list of what wasn't possible yet: "Make each possible idc".

**A PDF with no boxes** (a print to PDF, a scan). As Claude's PDF skill does for a form without fields, the model looks
at the pages: here it reads each blank's place off a grid drawn over a copy, each value is written there, and the
filled copy goes back once to check where every value landed (one off its line is moved). On the Seattle business
license form, read off the grid by Claude itself, every value sat on its line and every X in its box.

**Exported records.** A calendar (.ics), payroll, vendor payments, invoices or bank lines (.csv, .xlsx) are read and
added up by code (`read_records`): the totals are never a model's estimate, and account and Social Security numbers
come back as their last four. Claude and ChatGPT read such files in a chat; here the sums are code and the numbers
masked.

**On the production model.** The probe's fill-own-form (an IRS SS-4, every box named f1_1) took four runs to pass: no
labels when one reply was asked for 89 boxes; replies cut at their length limit; then 25 boxes a read with every whole
label kept, and Odelia filled lines 1, 2, 4a and 4b right the first time, nothing else touched. Before the labels were
read she guessed lines by order and got two wrong; now she is told never to.

**Locked PDFs** stay locked: unlocking was refused as taking off the maker's protection (LESSONS.md).

| | Filling documents | Records |
|---|---|---|
| Before | 9 (fillable PDFs, Word, Excel; flat and locked said, not filled) | 6 (a connected app only) |
| Now | 9.5 (flat and scanned PDFs too, checked on the page; unnamed boxes read on the live model) | 8.5 (exports read and added up by code; a connected app still needs an owner to connect it) |

### Odelia does the store tools herself (Dec 4, late)

The founder: "make it so odelia can use the store tools herself without the customer needing to touch / make
everything 9.5".

**How they do it.** In Claude and in ChatGPT's agent, what a person can do on a screen is a tool the agent calls, and
the screen stays for doing it by hand; reading runs on its own, while what changes something or goes to someone
outside waits for the person (Claude's permission modes, ChatGPT's agent asking before it sends or buys). Sierra and
Decagon draw the same line for their agents' actions. Copied as is.

**Now.** Each of the eight tools on Stores is one of Odelia's, on the code the screen runs (src/storeAgent.ts):
`plan_stores` (new stores from their addresses), `check_stores` (the stores running against what each city requires,
read from the workspace's own records: current, renewing, expired, being filed, or not on file, never assumed),
`store_checks`, `where_we_stand` (by country, city or US state), `answer_questionnaire`, `value_report`, and the two that
share, `share_status_link` and `share_with_headquarters`, which put up one card an owner approves. Tapping a tool in
Store tools hands it to her with the job in the owner's words; Open, at the row's end, is the screen. Where you stand
says under each place the one thing it needs, with Hand to Odelia beside it (Review, for an approval, which is the
owner's own tap). The sample answers each hand-off from the same code, so a visitor sees the real flow.

The lines held: checking and planning are reads (a viewer may ask; no rule about changes stops them), adding stores
or planning fixes are changes (held under Ask me first, stopped by a Never rule), and an address read from a file is
never one she shares with on her own. The server's cap on tools per call (64) would have dropped five of them; it is
now one constant the test reads (96).

| | Store tools | Where you stand |
|---|---|---|
| Before | 9 (one list, one sheet, one action; the person did each) | 8.5 (by country and city, the map in the same states) |
| Now | 9.5 (Odelia does each one; the screen is there to do it by hand; sharing waits for an owner) | 9.5 (country, then each US state with its cities, a state with one city named "San Jose, CA"; under each place the one thing it needs, handed to Odelia or, for an approval, opened where it waits) |

Checked on the production model by the probe's `store-tools` (scripts/probe/run.ts): the stores checked with
`check_stores`, the expired permit named, nothing added unasked, and a status link waiting on one card with no link made.
What's left: a state row takes the map to the country, not the state (the map draws countries).

**Records, the same night.** Odelia could add to a connected calendar but not read one. Now she reads it
(`read_calendar`: Google Calendar or Outlook, the events between two days, with the scopes the connection already
holds); each event is outside text through the same shield as an email, and one holding instructions aimed at an AI
is set aside and logged. Records go from 8.5 to 9: exports and the calendar are read and added up by code; payroll
and vendor payments still come from an export or the books and point-of-sale tools, and no real account has a
calendar connected yet to read it live.

### Steals from Sierra, Duet, Dots, Grok Bot, Muse, Instinct and Google (Dec 14)

The founder: "steal and make it 9.5". What was taken, where, and the honest score against the one it came from.

| Steal | From | Where | Score | What 9.5 still needs |
|---|---|---|---:|---|
| The page rebuilt on Claude's government page, with OpenAI's offer band and map and a hero that moves as Sierra's does (Dec 14, third pass): warm near-black, serif headlines, eight leaders' public statements under their flags (sourced, under 15 words, labelled as no endorsement), three plain rows, four services in tabs on a sage stage, the US map, status table, resources, FAQ, form | Claude, OpenAI, Sierra, Devin | site/government.html, government.css, img/gov/us.svg, img/flags | 9 | Their proof and their photography: a signed city with its own quote, a real photo or film (founder) |
| The page rebuilt light on Devin's, OpenAI's and Anthropic's home pages (Dec 14, fourth pass): Anthropic's hero and testimonials, a 3D noodle restaurant with its permits arriving approved, Devin's two-tone headings, bots with 3D icons, numbered rows of picture and words (the four documents in 3D with the gap flagged, the question and answer on a photograph, the report's bars on their field), OpenAI's map; prices, steps, form and close with no box | Devin, Anthropic, OpenAI | site/government.html, government.css, img/gov, scripts/art/gov | 9 | Their proof: a named first city, a real reviewer's words, a short film of the pre-check working |
| The page turned to the office that buys (Dec 14, fifth pass): the Monday report as City Hall in 3D with the week's report rising over it, a section for each team that signs off (permit center, IT and security, procurement and legal), the hero's three terms, buyer questions in the FAQ (no integration, where data is stored, accessibility, what happens after 90 days), security lines from the trust page (US storage, encryption, staff sign-in) and what isn't done yet | Sierra, OpenAI, Anthropic | site/government.html, government.css, img/gov, scripts/art/gov | 9 | A named first city and its reviewer's words; an outside accessibility audit and SOC 2 |
| Half the price on the outcome, never free: $4,750 to start, $4,750 at day 90 only if returns fall below the city's own baseline | Sierra | site/government.html | 8.5 | A first signed city as proof; a booking link instead of email |
| The page itself, rebuilt on OpenAI's, Claude's and Sierra's government pages: hero with one action and a product illustration, what changes, how it works, the price, security status item by item (OpenAI's compliance table, honest), questions, a request form that saves to plan_requests (OpenAI's form), a closing band | OpenAI, Claude, Sierra | site/government.html, government.css, government.js | 9 | Their proof: a named city, a quote, a case study (founder) |
| Security facts that are true today (audit trail, vault, SSO, SCIM, approvals), no badges we don't hold | Sierra's trust wall | site/government.html | 8 | SOC 2 Type I, then GovRAMP (founder) |
| The report reaches the city every Monday; nobody logs in | Duet | site/government.html | 9 | |
| One price for every reviewer and applicant | Dots | site/government.html | 9 | |
| "Heads up: at this pace you'll run out in 5 days", with the pack button under it | Claude's usage page | Settings, Plan and billing | 9.5 | |
| Odelia emails before each renewal, from 90 days out | Duet | Finances, government dues card | 9 | Tax dates in the same emails |
| Help improve Odelia, opt-in, no model training | Muse | Settings, Data controls | 9 | |
| Link and Shop Pay | Muse | Settings, Wallet | 6.5 | Stripe's and Shopify's payments for agents (founder applies) |

### Odelia's Tasks against Claude Duet's, and Odelia in Chrome against OpenAI's Skydive (Dec 15)

The founder sent two screenshots of Duet's task list and Skydive's diagram: "build it exactly like claude duet so its
easier to navigate and look back on conversations and tasks", "make odelia work exactly like openai skydive". What was
taken, where, and the honest score against the one it came from.

| Steal | From | Where | Score | What 9.5 still needs |
|---|---|---|---:|---|
| The task list: All, Suggested, Scheduled; one line that hands her a task; Important, Can wait, Suggested with Start, Resolved; a dashed card when nothing needs you; a filter and a search | Duet | src/TasksPanel.tsx, src/taskBoard.ts (the Work tab, now Tasks) | 9 | A real account's own history in it (seen only on the sample and the stand-in). A row that changes while its task runs, as Duet's does |
| Looking back: every answered conversation is a row under Resolved and opens as it was said; search reads tasks and conversations in both languages | Duet (a task is its conversation) | src/taskBoard.ts `conversations`, `hitLine` | 8.5 | A conversation joined to the job it started (today they are two rows). Carrying on a past conversation from where it is opened, not only reading it |
| Scheduled: next run, last run, a run that could not start or finish in red, paused ones under Not running | Duet | src/taskBoard.ts `routineState` | 8.5 | Read against production once: the failure line comes from the server's own runs, which no local build holds |
| One count: Important is Home's list in Home's order, and the tab's number is the same number | Home (src/doNext.ts) | src/taskBoard.ts `board`, `needCount` | 9.5 | |
| Not taken: an older task that needs you dropping to Can wait | Duet | | | An approval that has waited three weeks is more urgent, not less |
| A run of steps from one look, each judged as a single step is, ending at the first that needs the owner or can change the page: the same twelve-box form in 2 looks, not 14 | Skydive (act continuously, not a step at a time) | supabase/functions/browser-step/policy.ts `judgeRun`, extension/sidepanel.js | 8.5 | The count is the loop's and the rules', with a scripted stand-in for the model: the server function is not deployed and no real portal has been walked. Her answer streamed, so the first box fills before the last is planned |
| Watch her work: her cursor with her name, a frame on the box she is on, one line that says the step, with Stop | Skydive | extension/content.js | 9 | Seen on a real agency page |
| The owner first: a click, key, scroll or touch ends the run and hands the page back until Resume; a moving mouse makes her wait; Esc twice stops; a plan made before a touch is thrown away | Skydive | extension/content.js, extension/sidepanel.js | 9 | |
| Review before anything leaves: the button that files, pays or sends is framed on the page while the panel asks; a button whose words changed after it was judged is not pressed | Skydive, and past it | extension/content.js `target`, `hold` | 9.5 | |
| Speed is the owner's: Careful, Normal, Fast | Skydive | extension/sidepanel.js | 9 | |
| Not taken: speaking to her in Chrome | Skydive | | | Chrome's speech recognition sends audio to Google and a side panel cannot ask for the microphone by itself: a decision for the founder. Her voice is in the app |

Found on the way and fixed: a task followed the owner to whatever tab was active; the side panel drew everything marked
hidden; a chat marked "don't remember this chat" was kept (docs/LESSONS.md, 2026-12-15, three entries).

Odelia as a whole against them: 8.5. She plans, prepares, checks and waits for approval as well as any of them does
its own job, and now she is as easy to follow as Duet and as live as Skydive on a page. What keeps her from 9.5 is not
a feature: no agency has received a filing from her yet (docs/FRONTIER.md, docs/BEACHHEAD.md).

### Spectre against OpenAI's Skydive, item by item (Dec 16)

The founder pasted Skydive's announcement again: "build something exactly like OpenAI's Skydive for Placetta", with
the seven things worth taking in his own order, and what not to take (the screen-streaming architecture, the persona,
multi-agent, connectors, proactivity). Spectre is the Chrome extension (extension/); the job is one: the official form
on the agency's own site. Scores are against Skydive at that job, and each is capped by the same three facts: the
server function is not deployed, no real agency portal has been walked, and no microphone has been tried.

| His list | What Spectre does now | Where | Score | What 9.5 still needs |
|---|---|---|---:|---|
| 1. One plain-language box, voice and text the same | One box at the foot of the panel: typed or spoken, the words land in it to be read before they are sent; two one-tap starts ("Fill in this page for me", "Show me how to fill it in") | extension/sidepanel.js | 8.5 | A real microphone: the recognizer in the tests is a stand-in. Skydive hears continuously; here the owner taps to speak |
| 2. Guide or do, with the page itself marked | Do it, or Show me: each step framed on the page with "Your turn" and one line that says what to type or press; "Do it for me" hands one step back; a step the owner already did is counted | extension/content.js `guide`, extension/sidepanel.js | 9 | Seen on a real agency page |
| 3. Watch it happen, and correct it by talking over it | Her cursor, a frame, one line, Stop (Dec 15); a word from the owner mid-run, typed or spoken, stops her where she is and the page is read again with it; a word instead of Approve is not an approval | extension/sidepanel.js `note` | 8.5 | Talking over her without tapping anything |
| 4. Hard takeover, a stop from anywhere, a pause before anything that can't be undone | The owner's click, key or scroll takes the page (Dec 15); Stop in the panel now ends a run in the page at once; a stop key from anywhere in Chrome; Approve before a step that files, pays, sends or agrees | extension/content.js `nudge`, extension/manifest.json `commands` | 9.5 | |
| 5. Standing instructions, and memory that can be reset | "Every time": kept in this browser, sent with each look, cleared in one tap. Nothing else is kept between tasks | extension/sidepanel.js | 8.5 | The same instruction following the owner to another computer, if he wants that (today it deliberately doesn't) |
| 6. A usage meter with one hard pause | How much of the workspace's day is used, on every look; what a task took (steps, looks, seconds); at the cap she says so and stops | supabase/functions/browser-step/index.ts `usage` | 8.5 | The cap as the owner's own setting |
| 7. Scoped, revocable permissions | One tab for a task; leaving the site waits for a yes, once per site; a site a button or redirect brought the tab to is not worked on until the owner says so; a site whose terms forbid automated tools is never read | supabase/functions/browser-step/policy.ts `within`, `arrived`, `offLimits` | 8 | Chrome's own permission is still "all sites"; asking Chrome site by site needs a prompt only a person can press, so it could not be tested here |

Past Skydive, for this job:

| What | Where | Score | What 9.5 still needs |
|---|---|---:|---|
| Instant fill: the boxes that need no thinking are typed with no model call while the model plans the rest; the plan is used only when what it assumed is what was done. With a stand-in model that takes 2.0 s, the first box is in at 0.1 s and eight before the answer; without it, nothing for 2 s | policy.ts `quickSteps`, `judgeQuick`, `withQuick` | 8.5 | The real saving measured against the deployed function (how much shorter the model's answer is with eight boxes done) |
| Never past what she hasn't read: a box that appears after a choice sends her back for another look before the step that moves on | extension/content.js `changed` | 9 | |
| What she typed is read back; a list is chosen by its exact words or value; a button drawn from its value is read by it | extension/content.js `act`, `labelOf` | 9 | |
| A box only the owner may type is framed, named and waited for, and she carries on by herself once it is filled | policy.ts (the stop carries the box), extension/content.js `guide` | 9 | A CAPTCHA noticed as solved (today it waits for Continue) |
| Reach: boxes inside web components (open and closed); a framed form opened as a page of its own | extension/content.js `all` | 8 | A frame from another site read in place |

Not taken, as he said: streaming the screen, a persona, more than one agent, connectors, acting unasked. Not built:
anything outside Chrome's tabs.

Found on the way and fixed (docs/LESSONS.md, 2026-12-16, five entries): a button drawn from its value needed no
approval; a list was chosen by the first option holding the letters asked for; a run pressed on past a box it had
never read, and Stop let the run finish; any address was a place she could go; her note on the page covered the label
of the box it pointed at.

Spectre against Skydive at this one job: 9 on everything that can be checked without a real portal, a deployed server
or a microphone, and no higher until those three have happened.


### The Licenses tables against Anthropic's and OpenAI's (Dec 16)

The founder: "make licenses view/tab the table look 9.5 exceptional like anthropic and openai, right now it looks like
shit". Their signed-in consoles were not opened for this (they need an account); the comparison is with how their
tables are remembered: quiet column names, a hairline between rows, no card around the table, rows of one height, one
accent on a row and no more. What each of ours was measured at first, and what it is now:

| Table | Measured before | Now | Score |
|---|---|---|---:|
| All licenses (src/LicenseLedger.tsx) | The name had 199px of 823, so names broke in two; rows ran from 90px to 150px | Every row 78px whatever it holds (checked with a 93-character official name); the name has 30% of the table; the person sits beside the store; outlined buttons of one size, and the first row's is the one dark button | 9 |
| By store, four stores or fewer (src/ReviewTable.tsx `turned`) | A store was a row and a permit a column: two stores made a card two rows tall and three screens wide, with three and a half of twelve permits in view at 1280 and half the page empty | A permit is a row and a store a column, on the page's own width and scroll: all twelve in view, nothing to scroll sideways to. The colour is in one place on a row (the status that needs someone, in its tone); the row's head says only how far along the permit is. Tick boxes appear when reached for | 9 |
| By store with more stores, and Headquarters | The same strip, in a card, with a coloured bar down each store's edge | Stores stay rows (there are dozens); no card, no bar, the head in three quiet lines (kind, permit, progress) that end on one line, a permit's name on one line | 8.5 |
| The phone | A card for each store with a tile for each permit | The same rows stacked under each store, ruled the same way, no card and no tiles | 8.5 |

What keeps these from 9.5: Headquarters still scrolls sideways once there are more permits than fit, which is the
nature of that table and not solved by drawing; nobody but the sample has filled them, so a business with long Chinese
names and thirty stores has not been looked at; and the founder has not seen them yet.

Found on the way (docs/LESSONS.md, 2026-12-16, two entries): a table drawn along its short side, and half of a change
lost to a later stylesheet (every status icon 3px above its word, caught by the alignment pass before commit).

### The travellers' visas page against anthropic.com, airbnb.com, ivisa.com, sunday.ai and bfl.ai (Dec 16)

The founder: "Make it look exceptional like anthropic.com, airbnb.com and ivisa.com and sunday.ai and bfl.ai. Maximize
conversions." Each home page was opened once at 1280 and looked at (pictures, not copies: no words, marks or images of
theirs are on our page). What each does best, what /visas took, and how close it came:

| Site | What it does best | What /visas took | What it still has that we don't | Score |
|---|---|---|---|---:|
| ivisa.com | The funnel: passport and destination before anything else, one button, proof beside it, "private company, not a government agency" under it, do-it-yourself against the service, three steps | The same order. Ours answers on the same screen, with the government's sentence, and asks only for an email; theirs goes to a second page | An approval rate, 76,000 reviews, eight press names, a price and a checkout. None of those exists for our visas | 8 |
| airbnb.com | The search pill: labels over values, one divider, one dark button; small 3D pictures | The pill, in glass over the sky, with real `<select>`s inside; eight 3D pictures for places, three for the steps (Microsoft's Fluent emoji, MIT) | Photographs of real places | 8.5 |
| anthropic.com | Paper, a serif, almost nothing else; one picture that carries the page | The site already wears it. One loud thing (the sky and the pass), the rest type and space | A picture made for them alone | 9 |
| sunday.ai | One very large line over one very large picture | The headline on one line at 1280 (64px, 72px from 1440), the sky under it, both on the first screen with the answer | Film: their picture moves | 8.5 |
| bfl.ai | The working product inside the picture; a row of large figures; a strip of names | The pass prints inside the sky; three figures counted from the data or already on the About page; a strip of the official sites the answers are read on | Film, and customers' names in the strip where ours has sources | 8.5 |

What is ours and none of theirs: the answer is a boarding pass, stamped "Seen at source" with the day the government's
page was last read, and a chosen trip prints (the pass comes down, the stamp lands).

What keeps it from 9.5: nothing on the page is proof from a traveller yet (an approval rate and a count of client
companies wait for the records behind them, as the site's proof rule asks of every claim; the figures row is an array
in scripts/seo/build.mjs and takes a line the day they are on file); no price is printed; the pictures of places are
emoji, not photographs, and the sky is a still; the answer is thin for passports other than China's (most routes say
"whether your passport needs this is on the source page"); and the page is new, so nobody has used it.

Found on the way (docs/LESSONS.md, 2026-12-16): the legal pages' bare rules reached into the page four ways.

## 7. Alven's services, done for the tenant (Dec 16)

Read on 2026-12-16: [alven.ai](https://alven.ai/). Alven is "the AI property manager": it works for the landlord, inside
the landlord's system of record, at its own stated $10 a unit a month. Placetta's customer sits across the table: the
brand that rents the unit, or the franchisor whose stores do. So each service was built from that side. None of them is
a new tool; each is a built-in playbook (src/skillsBuiltin.ts) over tools Odelia already has, a role (src/roles.ts), a starter
on Work ("The rest of a store's life", src/Work.tsx) and a line on the landing (`#life`, site/index.html).

| Alven, for the landlord | Placetta, for the tenant | Where | What still waits for the owner |
|---|---|---|---|
| Leasing | Lease desk: reads the lease against the licenses (use clause, signage, hours, what the landlord must sign), and puts every lease date on the calendar | `lease-desk`, role `lease` | Sending anything to the landlord. Not legal advice; a lawyer signs off on the lease itself |
| Maintenance | Repairs desk: who must fix it under the lease, whether the work needs a permit, quotes from contractors whose licenses she checked on the state board's site | `store-repairs`, role `repairs` | Booking and paying the contractor |
| Rent delinquency | Rent and fees desk: rent, common-area charges, royalties, agency fees and taxes on one calendar, a warning before each, the cure prepared when one is late | `rent-and-dues`, role `dues` | Every payment |
| Move-out | Closing manager: every license cancelled or transferred in order, final returns, the record for the deposit | `close-a-store`, role `closing` | Each cancellation and filing |
| Accounting | Books to filings: sales, payroll and income read from the connected apps into the returns and renewals priced by them | `books-to-filings`, role `books` | Each filing. Odelia is not an accountant |
| Asset management | Portfolio manager: the next 12 months of lease dates, renewals and inspections across every store, ranked by risk | `portfolio-review`, role `portfolio` | Nothing is sent; it is a report |
| Compliance | Already the product: licenses, renewals, inspections | Licenses, Stores | Filing and paying |
| Tasks, memory ("Committed to memory"), approvals, analytics, chat, email, phone, Telegram | Already there: Work, `remember`, the approval sheet, Headquarters and reports, the channels in docs/CHANNELS.md | | |

Not built: AppFolio (a landlord's system; our customers keep their stores in Toast, Square, Shopify and their own
ledgers, which are already connected). Not copied: Alven's words or its pricing page.

Score on this slice, out of 10, beside Alven's own page: coverage of a store's life 9 (Alven covers a unit's life for
its owner at 9), depth of each job 7 (playbooks over general tools; Alven's leasing and delinquency are wired into
AppFolio's ledger, ours read the lease and the bank feed), proof 2 (no customer has run them yet). What would lift it:
a lease abstract saved as a record with its own screen, and rent schedules read from the lease into the calendar
without a prompt.

## 8. The sample plan, the government page and the services page (Dec 16, evening)

Read on 2026-12-16: [devin.ai/government](https://devin.ai/government), [devin.ai/guarantee](https://devin.ai/guarantee)
and [Cognition's post on it](https://cognition.ai/blog/ai-guarantee) (credits when Devin delivers less than a customer
paid for, to a stated ceiling). Structure taken, never their words.

| What | From | Where | Score | What holds it under 9.5 |
|---|---|---|---|---|
| The sample plan as a route: each license a stop on one line, hollow, ringed, then ticked, the line inking in to the opening date; a phone shows the agency and the day approved in place of eight "Approved"s; Odelia is the cloud she is in the app | Linear's and Stripe's timelines; Sierra's restraint | site/index.html `#how`, landing.css land20 | 9 | Stills where Sierra and Devin show the product moving on its own; the left column on a desktop is half empty until the plan closes |
| The hero's one field: a work email is a request | Devin's "Get a demo" | site/government.html | 9 | A booking link beside it (none is set) |
| The three questions an agency asks, answered under the hero: why, what it does, why Placetta | Anthropic's three-column summaries | site/government.html | 9 | The "why" is reasoning, not a figure from a city's own records |
| The guarantee in figures: up to $1,000,000 in service credits if Odelia falls short (the founder, 2026-12-16) | Cognition's guarantee for Devin | site/government.html `#why-*`, FAQ | 8 | Its terms aren't written yet; beside a $9,500 pilot the ceiling only means something on a larger contract; no city has signed |
| The long form asks four things, not six, and its button says what it does | Sierra's demo form | site/government.html `#pilot-*` | 9 | |
| Sixteen services for merchants in the US, on the page itself, with the two prices the founder gave; each with its own small 3D object (a shop, a card and coin, a parcel, a megaphone, a passport ...), soft and solid-colored, rendered from scripts/art/services | Devin's and Anthropic's plain lists; Airbnb's category objects | site/services.html, site/img/services | 9 | No customer named for any of them; the box opens the store plan's questions, not one written for a seller; Airbnb's objects are modelled by hand, ours from primitives |

The same evening the founder asked for the government page "shorter ... short, sharp, concise". It is seven parts
now, 5,081px tall at 1280 where the re-pitched page was 11,819: the hero, the three answers, the three pictures in one
row, why Placetta (the price and the two weeks inside its four reasons), four US officials, six questions, and a form
of four required boxes. The long page's parts are kept in scripts/seo/build.mjs behind `GOV_FULL`. Devin's government
page is about as long. Score for length and clarity: 9 (was 6 at thirteen parts).

(Dec 25: the page was built again, section 15; the long page's parts are in git and no longer in the builder.)

Still open: the security table is no longer on the government page, but /trust and the home page's footer must agree.
The table said SOC 2 Type I and GovRAMP were "Not yet" while the footer shows seals for SOC 2 and FedRAMP. One of the
two is wrong, and a public buyer will check.

## 9. Asking owners what to improve, and closing the loop (Dec 16)

The founder asked for a feedback section that is "clear, sharp", that forces exact, actionable input, confines people
to what they can do, and is enjoyable; and for Odelia to check each ask against her core job before building it.
Compared with patterns in products whose flows are public and widely used, from general knowledge, not read again
today, and not with the companies named in CLAUDE.md, whose feedback screens sit behind sign-ins:

| Pattern | Who is known for it | Taken | Left |
|---|---|---|---|
| A fixed set of reasons after a thumbs-down, then one optional line | The chat assistants (ChatGPT, Claude, Gemini) | Six things it can be about, each one something Odelia can act on | The thumb itself: it gives a count, not a fix |
| A report pinned to the thing it is about | Linear, Figma comments, Tesla's in-car bug report | Step 2 is one of the person's own filings, stores or screens | A screenshot or a voice note: nothing private is collected here |
| The reporter hears back when it ships | Linear, Canny, Superhuman's changelog | The release is the reply: Shipped, with what changed, on the person's own list | Email: nothing is sent |
| The same ask from many people is one item with a count | Canny, any public roadmap | One key per ask (`keyOf`), ranked by businesses and by whether a filing stopped | A public board with votes: other customers' words are never shown |
| A blank "anything else?" box | Most products | Nothing | All of it: a blank box is where "make it better" goes |

What is its own: the two lines are checked as they are typed and can't be sent until they name something findable
(a fee, a line, a page, a step), and the moment it is sent the person is told whether it is part of Odelia's job and
what happens next, or plainly that it is kept and won't be built.

Score, out of 10, on this slice: clarity of what to write 9; exactness forced 9 (a determined person can still type a
plausible wrong fee, which the builder's re-read of the agency's page catches); enjoyment 7 (four taps, a gauge that
fills, an answer at once; no sound, no reward beyond seeing it ship); closing the loop 6 (the ledger and the builder's
step exist; nothing has shipped through it yet, and there is no team screen); proof 1 (no customer has sent one).
What would lift it: the first ask shipped end to end, a "Was this right?" on each finished filing that opens the
same four steps already pinned to that filing, and the count of businesses behind an ask shown to the person who sent it.

## 10. Travel: Trip by Tor at /trip/ (Dec 17)

The founder: "make the design look like airbnb.com and anthropic.com", the nine product icons unchanged. None of the
named companies sells travel, so the comparison is with the two he named. Structure taken, never their words, marks,
fonts or pictures (Trip's own DESIGN.md already refuses Airbnb's licensed face and its video).

| What | From | Where | Score | What holds it under 9.5 |
|---|---|---|---|---|
| Product tabs standing on the page with their 3D icons, the selected one underlined in ink | Airbnb's home | trip/assets/css/pages.css `.sw-tabs` | 9 | The rail scrolls on a phone and a tablet (nine tabs); Airbnb shows three |
| Search as one white pill, segments divided by a hairline that steps aside, one colored action | Airbnb's search bar | `.sw-fields` | 9 | Stacked on a phone it is a card of cells, not a single collapsed pill that opens a sheet |
| Photo cards with no border, 16px corners, facts under the picture | Airbnb's listings | `.pcard` | 8 | The pictures are our drawings (labelled "Illustration, not a photo"); real photographs arrive with suppliers |
| Warm paper, white cards, ink text and ink buttons, one warm panel tint, solid colors | Anthropic's home | trip/assets/css/tokens.css | 9 | |
| Serif headline on paper with no picture behind it; serif section headings | Anthropic's home | `.hero-title`, `.sec-hd h2` | 9 | On placetta.com it is set in Newsreader, this site's face; in Trip's own build, Source Serif 4 |
| One strip saying what is and isn't real, and a closed checkout | Neither: the rule is ours (LESSONS, 2026-12-17) | trip/assets/js/core/preview.js | 9 | It is still a preview: the score for the product on this site is whatever a page that books nothing earns |

Overall, design 8.5: it reads as one system with Placetta's pages. What is missing is not style: photographs, live
rates and a booking. Those are the four switches in docs/TRIP.md.

## 11. Paying for the store plan at /start (Dec 24)

The shape is the one Airbnb closes a stay on, Claude a plan and Stripe a checkout: what you get on the left, one card on
the right with the choice, what's due today, and one button that says the amount.

| Part | What works there | Placetta, before | Now |
| --- | --- | --- | --- |
| Screens before a card can be entered | One or two | 16, an account and four questions first | Three: the plan, the pay page, Stripe |
| The thing bought, named | The stay, with its picture | "Store plan" | "Milk tea shop, Los Angeles", and the filings it takes beside it |
| What's charged today | One line above the button, and on the button | Behind a switch, two screens down | "Due today", and "Pay $1,788" |
| What isn't in the price | Taxes and fees itemized | A line under the card | Beside the price: each new license, from $149, when the agency decides |
| Pay pressed too early | The field asks for itself | One small line, off the screen | The box asks, and ticking it goes on |
| One tap | Apple Pay, Google Pay, Link on the page | Visas only | On the page, once the terms are agreed to |
| Coming back | The choice is still there | The button stayed stuck on "Opening" | The choice, and "Nothing was charged" |

Score against them, honestly: 9.3. Short of 9.5: no customer's own words about it yet, and no real payment has gone
through it, only a stand-in for Stripe.

## 12. The landing's first minute, the snow, and what a passport needs (Dec 24)

The founder: "make qinghuan teahouse scroll slower on mobile and laptop", "make snow and ski effect like anthropic", "make
placetta.com look better", "make all visas work more accurately end to end". Anthropic's holiday page is the standard for
the snow (snow that falls and settles on the prompt box, and a crowd to grab and toss); its drawings are its own and none of
them is copied here. The visa sellers read the same day are iVisa and Atlys, for shape only.

| Part | What works there | Placetta, before | Now | Score |
| --- | --- | --- | --- | --- |
| A story told by scrolling | Apple, Stripe: the picture holds still, one step has one screenful's worth of room | Eight permits in 340px, over in a flick | Held still; 105px a permit on a phone, 109 to 150 on a laptop and a tablet; thrown past, every permit is still seen for a third of a second or more | 9.4 |
| Holiday snow | Anthropic: it falls, settles, can be played with, and never covers a word | Flat flakes over the page, a drawing that slid | Flakes lit by the street behind them; drifts on the box and the shop's card that are swept, ploughed and thrown; Odelia skis them, lands a flip and stops at the end; a snow lion to build | 9.3 |
| The picture behind the headline | A film that is right on every frame | Mirrored, a black blink at each turn, another shop's sign | The right way round, held still, one seamless loop | 9.3 |
| The headline | One thought a line, at every width | "of." alone on a third line | Two lines from 768 to 1920, in both languages | 9.5 |
| "From the first permit to the last day" | OpenAI and Anthropic draw one family of objects | Eight thin line icons | Eight objects rendered in one light | 9.3 |
| "Do I need a visa?" | iVisa and Atlys answer it first, then sell | A visa and a price for every passport | Answered first for every passport and place, with the government's list or the record it rests on, and no price where there is nothing to prepare | 9.4 |

What holds each under 9.5: the snow was looked at in software rendering, not on a founder's phone; the film is an old clip
made right, not a new one shot for this; the visa answer rests on a government's own list for the 41 places where the library holds one
and on a public record for the rest.

## 13. A visa answer worth sending to a friend (Dec 24)

The founder: "Make it 100,000x better people use us, tell their friends because ours is just so easy to use, so exceptional of a
product. Make visas 100,000x better." None of the companies he named sells travel visas, so the comparison is with the ones that do
(iVisa, Atlys), the passport maps, and Airbnb for how a group decides together. Shapes only: no picture, word or color is theirs.

| Part | What works there | Placetta, before | Now | Score |
| --- | --- | --- | --- | --- |
| "Where can I go?" | The passport maps color a flat world for one passport | A list of eight places and a folded list of the rest | A globe to turn, colored for your passport before you touch it; the number of places in each kind, and how many nobody has settled | 9.4 |
| The globe itself (Dec 25: "as good as apple maps but more fun like pampam city, amoamoamo, and zenly") | Apple Maps: a lit ball, real relief, a sea with depth, a camera that leans in. Pampam, amo and Zenly: solid 3D things to poke, places with a face, surprise | One flat color a country, drawn in 2D; it could be turned and nothing else | Drawn on the graphics card: the real mountains, the sea by its depth, every country cut out and standing at a height that says how free it is. A picture on the places that need no visa, names as you come closer, two fingers to come in, a die that spins it to a place that asks none of you for a visa, a whale that has no passport either. The plain globe stays wherever there is no card for it | 9.4 |
| Two people, two passports | The maps put two passports in two columns, for the reader to compare | Not answered | A friend's passport in two taps, and one globe for both; up to twelve people | 9.5 |
| Deciding together | Airbnb: one shared list, everybody marks what they like | Nothing to share but the page | One link with no account and no names: everyone adds their own passport in their own language and marks where they want to go, and all the screens follow; it opens with our server out of reach | 9.4 |
| Something to send | A result card made for a phone | A link | The globe on its greenest side, the count and a code to scan, drawn on the phone; pressed and held inside WeChat; the phone's own share sheet opens on the press | 9.4 |
| The answer | iVisa and Atlys: nationality and destination, then a page | After choosing both | Before: a word on each shortcut and beside every place in the list; "Bali" and "清迈" find their country | 9.5 |
| A visa already in the passport | The maps have a separate checker for it, or a footnote | Not asked: a Mexican visa was offered to people Mexico asks none of | "I have a visa" under a face: seven to tick, how many places each opens said beside it, and the globe turns to the country that gave it and greens from there. A Chinese passport: 44 places, 56 with a US visa, 82 with a Schengen one. Each on its government's own words; asked before a price | 9.6 |
| Trips with a settled answer | Not said | 79% of all; the popular ones not counted | 98.7% of 6,016 popular trips; Odelia reads the other 77 before anyone asks, twelve a day | 9.2 |
| Getting the visa from there | A family applies in one go at Atlys | One traveler, one order | The place's card says who needs one, and each opens their own; one order for several people isn't there | 8.8 |
| After paying | A referral code | Nothing | "Is anyone coming with you?": the place, for their own passport | 9.2 |

Overall 9.4. Walked in Safari's own engine too (WebKitGTK 2.52), where it turned up three things Chromium hid. What holds it under 9.5: no
group outside the company has used a link yet, it hasn't been in anybody's hand on a real iPhone, and one payment for a whole family
isn't built.

## 14. The app after signing in, against Groktimus and OpenAI's Skydive (Dec 24)

The founder: "make the ui after logging in also 100,000x better than groktimus, openai skydive". Both were read, not used:
Groktimus is a model shown playing Diablo IV on a stream, with no product to open
([aitoolranked](https://aitoolranked.com/news/groktimus-diablo-iv-ai-what-it-is-how-it-works-computer-use),
[aiwiki](https://aiwiki.ai/wiki/groktimus)); Skydive is a mode of ChatGPT's Mac app, from the $100 plan, that works the
cursor while you watch and asks before it sends or deletes
([TechRepublic](https://www.techrepublic.com/article/news-openai-skydive-chatgpt-mac-voice-control/),
[Mac Observer](https://www.macobserver.com/news/openai-launches-skydive-to-control-your-mac-in-real-time-with-chatgpt/)).

What they get right is that the work is on the screen. What they can't do is show more than one window of it, or be put
down: you watch a cursor. So the app's own screen became the work, and nothing has to be watched:

| Part | Groktimus, Skydive | Placetta, before | Now |
| --- | --- | --- | --- |
| What you look at | Your own screen, with a second cursor on it | A card about the work | The work: the agency's own page, the text as it will land, the papers wanted, the bill (src/Desk.tsx, src/DeskThing.tsx) |
| One answer | Goes in one box of one window | Filled the forms out of sight | Lands in its box as it's typed, and on every other form that asks, each a small sheet under it |
| Taking over | Move the mouse | Edit, in a list | Touch any line of the form (src/SheetView.tsx) |
| Before it's sent | Skydive asks; Groktimus was shown a game | The answers in a list | The page itself, with what will be on it, beside one button; what is left for the pen is marked where it goes |
| Nothing to do | An empty box to talk to | "You're all set" | "You're all set", beside what an agency has now |
| Where | A Mac | Anywhere | Anywhere: on a phone the form stays at the top and the question comes to it |

| | Clear in 5 s | One next action | Live status | Checking the work | Approval | Phone | Craft | Proven in use | Average |
|---|---|---|---|---|---|---|---|---|---|
| Placetta, now | 9.5 | 9.5 | 9 | 9.5 | 9.5 | 9.5 | 9 | 2 | **8.4** |
| Placetta, Dec 3 | 9 | 9 | 9 | 9 | 9 | 7 | 8 | 2 | **7.8** |
| OpenAI Skydive | 8 | 5 | 9 | 6 | 8 | 1 | 9 | 6 | **6.5** |
| Groktimus | 7 | 2 | 9 | 3 | 2 | 1 | 7 | 3 | **4.3** |

Without the last column ours is 9.4. What holds it under 9.5: of the 180 forms a new business's answers fill, 101 have a
page of the agency's own to show, and the other 79 are the lines its website asks, on a sheet of ours; and no customer
has used it yet. Theirs are scored for this job, a business's filings; at driving a Mac, Skydive has no equal here.

## 15. Government, universities and nonprofits: a page that answers (Dec 25)

The founder: "Make for government page 100,000x better than opengov.com, anthropic, devin.ai, openai, sierra.ai, and perplexity. Make
conversions 100,000x higher on gov page dont delete the quotes", "Make a page for education / universities page where we can provide
discounted rate ... For university entrepreneurship centers, we can provide heavily discounted opportunities and assistance", "Make a
page for nonprofits". Read that day: [OpenGov](https://opengov.com), [Claude for government](https://claude.com/solutions/government),
[Claude for nonprofits](https://claude.com/solutions/nonprofits), [Claude for education](https://www.anthropic.com/education),
[ChatGPT Edu](https://openai.com/index/introducing-chatgpt-edu/), [Perplexity for government](https://www.perplexity.ai/hub/blog/introducing-perplexity-for-government)
and [Devin for government](https://devin.ai/government). Shapes and habits only; no word, picture or claim is theirs.

What they share is what a buyer gives and what comes back: a name, an email and a wait. OpenGov asks for a demo, Anthropic and OpenAI
for a conversation with a team, Devin and Perplexity for an email. Ours gives something back at every press, before it asks for anything:

| Part | What works there | Placetta, before | Now | Score |
| --- | --- | --- | --- | --- |
| The first screen, government | Devin: one line and one button. Anthropic: a named official's words first | A work email, answered later | "Find your office": the building's sign takes the office's name, its own forms go up in the air, and the page says how many of its pages are read already (121 American offices, 866 pages) | 9.5 |
| Proof | OpenGov: numbers and three stories. Anthropic: a row of named customers | Eight officials on their own governments' programs | The same eight, a row to swipe on a phone; and the office's own pages with the sentence taken from each, its address and the day it was read | 9.2 |
| The reason to act | OpenGov: savings from customers | "An incomplete file costs your office twice" | The office's own four numbers, a pile that grows with them, and a plain word to a small office that the $2,500 review suits it better | 9.3 |
| Buying | Anthropic: how to buy, then contact sales. Perplexity: a federal schedule | "We'll send a written quote" | The quote: a PDF made on the visitor's machine in a second, at the two published prices, with their numbers and their pages on it; what procurement, IT, legal and the counter will each ask | 9.4 |
| Universities | Anthropic: discounted rates for students, faculty credits, ambassadors, "speak with our team". OpenAI: "contact our team" | Nothing | A team's own stand on the green, with its name on the sign and the filings its city asks for; a picture and a link to pass on; an assignment a professor can copy; a center's rate, a session a term and a person to write to | 9.4 |
| Nonprofits | Anthropic: the price on the page, fifteen named people, tutorials | Nothing but a box to tick on /visas | What starting costs in each state with its page, a list to paste in the board's minutes, and a team's visas with the 25% already off | 9.3 |

Overall 9.4. What holds it under 9.5, and none of it is on the page: no city, university or nonprofit has used Placetta yet, so there is
no customer to name where the others name fifteen; the two rates for universities had no number (since that evening they do: 25% off for
a university, 50% for an entrepreneurship center's teams, docs/PRICING.md); and nobody has pressed "Get the quote" yet, so what it converts isn't known. The counts to watch: `gov_office`, `gov_quote`, `uni_city`,
`uni_picture`, `np_state` in the page events, and `plan_requests` by `source`.

## 16. The free plan, at an address of its own (Dec 24, night)

The founder: "Make it 100,000x better people use us, tell their friends because ours is just so easy to use, so exceptional of a
product." No site was read again for this: the standard is what people already pass on by themselves, a small finished thing
that is theirs, with a way in for whoever gets it.

| Part | Before | Now | Score |
| --- | --- | --- | --- |
| Getting it | One press, then an email for eleven filings of sixteen | One press, all of them | 9.6 |
| Keeping it | No address, gone with the tab | The address is the plan; back tomorrow, it's there | 9.5 |
| Making it theirs | A headline with the city in it | Their name on a photographed sign, and on the agency's own form, as they type | 9.5 |
| Progress | None until an account | Tick a filing: paper comes off the glass, and the last one opens the door | 9.4 |
| Telling somebody | Nothing to send | Two presses: a picture with their name, whose code opens the plan | 9.4 |
| What the friend gets | The home page | "This is Moon Tea's plan", and one press for their own | 9.4 |
| What it costs | "Varies" on half of the lines | An amount, a range or "Free" on 54%, who sets it on 22%, a link to the page that has it on the rest | 9.2 |
| No ready list | The same question again | The app's own plan, for any business in any place | 9.3 |

What holds it under 9.5 as a whole: nobody outside has used it. It has been looked at in a browser on a workbench, not on a
founder's phone, nor in WeChat. Watch `plan_named`, `plan_sent` and `plan_own` (a friend who started one): that last number is the
only score that counts.

## 17. Someone walks in: the sign by the register (Dec 25)

The founder: "make something employees and owners, management all find lifesaving, a real hero that saves their life not makes it
better a little. That they tell all their friends and strangers".

Everything before this helped the owner, at a desk, before an inspection. The moment that frightens a shop is another one: the
inspector is at the counter, the owner is not, and the person who is there is new and may not speak much English. Sacramento County
tells owners what they fear in its own guide: "I am not available", and that an employee may say or do the wrong thing. Its advice is
to "train employees when to hit the panic button". This is the button.

What there is for that moment today, from one search and the trade's own pages: a checklist to print and train from (the National
Restaurant Association's for immigration visits; QSR Magazine's advice is to drill it like a fire drill), and codes on inspection
grades, for customers to scan. They are read in advance by the person who is in charge, which is not who is at the counter.

What was copied, and from where:

| From | What | Here |
| --- | --- | --- |
| An AED on a wall | One object, in the open, that talks a stranger through it | The sign, and a screen that says one thing at a time |
| A 911 call taker | "Tell me exactly what happened", and where, first | The address and the language to say, before anything else |
| Google Translate, Apple's Translate | Shown big, said aloud, both languages on the screen | The English is said for them, with what it means under it |
| Claude Duet, OpenAI Dots | Works for someone with no account, from a link | No app and no sign-up; the shop itself is in the code |
| Zenly, amo | One friend shows another | The last screen sends it to someone who works in a shop |
| Anthropic, Stripe | The product on the page, working | The phone on /door and the homepage is the real one |

| | On the worst day | With no English | With no signal | With no account | For the owner | For ten stores | Craft | Proven in use | Average |
|---|---|---|---|---|---|---|---|---|---|
| The sign, now | 9.5 | 9.5 | 9 | 10 | 9 | 9 | 9.5 | 1 | **8.3** |
| A checklist on the wall | 5 | 2 | 10 | 10 | 4 | 5 | 3 | 7 | **5.8** |
| A general assistant (ChatGPT, Claude, Gemini) | 5 | 8 | 1 | 5 | 4 | 3 | 9 | 5 | **5.0** |
| Training software (Jolt, Trainual and the like) | 4 | 5 | 3 | 2 | 6 | 8 | 7 | 8 | **5.4** |

Without the last column ours is 9.4. What holds it back: no shop has used it yet; the steps are American only; Vietnamese, Korean,
Tagalog and Arabic are not in it; and what staff do on their own phones is not seen by the owner unless they are called or sent the
photos. The others are scored for this one moment, by us, from their public pages.

## 18. The first screen, against Anthropic, Sierra and Alven (Dec 26)

The founder (Dec 25, 18:39): "Make hero page 100,000x better than anthropic.com, sierra.ai, alven.ai", and "do it like elon. Musk and
peter thiel". Read that evening: [Anthropic](https://www.anthropic.com), [Sierra](https://sierra.ai) and [Alven](https://alven.ai). Shapes
and habits only; no word, picture or claim is theirs. 100,000 times can't be measured. What can be is below.

What the three share: a sentence about the company, a button that asks for time ("Learn more", "Book a demo") or leads to news, and a film
or a photograph of something else. On none of them does the visitor see anything of their own. So that is what ours does: the shop on the
screen is theirs. The headline's first words are the sign over the door. They write their name on it, say what and where, and the page
answers with the count from that city's plan. Then they can send it, and whoever opens it finds the lights on with that name.

| Part | What works there | Placetta, before | Now | Score |
| --- | --- | --- | --- | --- |
| One picture | Anthropic: a film. Sierra: two | A film, a headline over it, three doors, a form and a note | A real shop at night, its sign blank and lit with "Your brand"; one line, one box | 9.5 |
| What they get | Alven: what it replaces, in one sentence | A sample form, somebody else's | Their own name in lights, first letter on the light box, "open in Los Angeles.", 13 filings with 10 agencies | 9.6 |
| What it costs | None of the three says | Three prices in three doors | $149 a store a month under the box; a visa from $29 and the FDA's renewal at $99, its days counted, one press each | 9.5 |
| Proof | Sierra: some thirty customers by name, just under it. Alven: 200,000 units, and a named investor | "Trusted by 31,000+ companies", brands it is built for | The same | 7.5 |
| Passing it on | None | The plan's link, a page later | "Send this to your partner": the link opens the shop with that name lit | 9.4 |
| Speed | Not measured here | Largest picture in 2.4 s on a slow phone, 1.0 s on a laptop | 0.8 s and 0.4 s | 9.6 |
| Every screen | | | Twenty sizes from 320 to 2,560 wide in three scripts (`test:hero`), 305 steps walked (`test:doors`), Safari's engine | 9.5 |

Overall 9.4. What holds it under 9.5 is proof, and it isn't a matter of design: Sierra names thirty customers and we name none on this
screen, and where the 31,000 come from is still to be written down (above). The first real shop that opened with us, named, with its
photograph, is worth more than anything else that could be done here. And nobody outside has seen it yet. The counts to watch, in the page
events: `hero_sign_named` (who wrote on it), `hero_sign_sent` and `hero_sign_opened` (who passed it on, and who came), `hero_door`, and
plans opened with `from=hero`.

### Again the same night

The founder (Dec 26, 00:31): "Make 100,000x better". The live page was gone over as a stranger would, on a laptop and a phone, and the
weakest things were done first. None of the three companies above, and none of the twenty-two in this file's list, was read again for it.

| What a stranger met | That evening | Now |
| --- | --- | --- |
| A box that is asked anything | 247 lines as people type them: a place and a count for 41%, nothing at all for 40%, and a wrong town or a wrong business in some | An answer for 96% (238): 14,000 towns and every country in two languages, brands, slips of the finger, "dallas tx restaurant" as it is typed. A count only where that city's list has that business, and never for its supplier or its software (`test:where`, 15,700 checks) |
| The film | Drawn 1,600 wide for screens of 2,560 and more, 1,332 KB on a laptop and 626 on a phone | 2,560 wide, 2.6 times the picture, in 636 KB (Safari 710); a phone's 1.6 times, in 338 KB (Safari 345) |
| Whose shop it is | Their name, in our letters | Their own logo, picked, dropped on the shop or pasted, lit as a sign is, whole at any shape. It stays in their browser |
| Showing somebody | A link | The link, or a picture three by four: their sign lit, "open in Los Angeles.", the count, and a code that opens the same shop. Made on their machine in a fifth of a second |

| Part | Score |
| --- | --- |
| One picture | 9.7 |
| What they get | 9.7 |
| Passing it on | 9.6 |
| Speed | 9.6 |
| Proof | 7.5 |

Overall 9.5 for what is ours to build. Proof is where it was, and it is the only thing under 9.5: one real shop, named, with a photograph
of its sign and its owner's yes. 100,000 times can't be measured, so nothing here says it was reached. To watch beside the counts above:
`hero_logo` (how it came, and whether it was lit) and `hero_picture`.

### The sign alone, against a real one

The founder (Dec 26, 12:21): "Just the sign right now it doesnt look realistic. Make it 100,000x better like its a real sign". So it was held
beside a real one this time, not beside other companies' pages: the same words built as a sign maker builds them, in the film's own camera, and
photographed in a light simulator (`scripts/art/lit`). None of the companies above has a sign, and none was read again for this.

| What a real one has | That morning | Now | Score |
| --- | --- | --- | --- |
| It is made of something | Type, with four shadows round it | A lit face, dimmer towards the edge of a stroke, in a metal box a hand deep | 9.6 |
| A place | Seen from straight in front | Its underside and one side seen, as the wall is seen: from below, a little to the left | 9.6 |
| Light | A glow as strong all round, over the wall's seams | Lamps at the back that light the wall beside each stroke and are gone a hand further; the seams show in it, and the canopy under it catches its edge | 9.7 |
| The same camera | Dead sharp on a soft film | As soft as the film, rolling over to white as the film does | 9.6 |
| Off | It wasn't there until it was lit | Dull letters hang on the dark shop, then flicker on, three times at most | 9.6 |
| Anybody's name | Any, as type | Any name in any script, or a logo in its own colours (black isn't lit), built as they type in 0.06 s on a laptop and hung with the letters that stood still standing | 9.5 |
| The box by the door | A white shape with a ragged edge | A light box in its frame, with the first letter, or their logo, printed on it, and whoever walks by walks in front of it | 9.5 |

Measured: on and round the letters it is 5.6 steps of 255 from the photograph unlit and 5.9 lit. Overall 9.5. What holds it back: the reference
is itself a simulation, by a program that follows light, and no photograph of a sign in that street; and a real sign is a little dirty.

## 19. Partners on the home page, against Anthropic, OpenAI, Sierra and Stripe (Dec 26)

The founder: "make a partnership section make it 100,000x better than anthropic, openai, sierra.ai, and stripe". Their partner pages were
read that morning: Anthropic's Claude Partner Network, OpenAI's Partner Network, Sierra's partners and Stripe's partner ecosystem. Shapes
and habits only. 100,000 times can't be measured.

What the four share: logos, the benefits of a program in general words, and a form of six to twelve boxes on another page. None says there
what a partner is for the customer, or what a partner would earn. So ours does those two things and little else.

| Part | What works there | Placetta, before | Now | Score |
| --- | --- | --- | --- | --- |
| Who | Stripe and Anthropic: a directory to search, with certified firms | Nine tall dark cards, "Partnered with ..." nine times | Nine names on one wall; the one in hand says what it is to an opening, in a sentence from its own announcement | 9.3 |
| Why join | OpenAI: two steps, enroll and enable | A page of its own, linked from the footer | A slider: stores a year, and what they'd pay you, from the terms and prices already published | 9.5 |
| Joining | A form of six to twelve boxes, elsewhere | Eleven boxes on /partners | A letter with three blanks, here; the whole program one press away | 9.6 |
| Proof | Anthropic and OpenAI: named firms with results | None | None | 6 |

Overall 9.0. What holds it back is proof: Anthropic lists firms that sell with it and OpenAI prints what their customers got. We have no
partner who has brought a store yet. The first one, named, with what they earned, belongs in the tenth place on that wall.

That evening the wall took SpaceXSI, before AWS, and SAP (the founder: "Add on landing page spacexsi before aws. Add SAP"). Neither has an
announcement or an agreement on file, so the line over the wall counts them apart ("Nine partners, two companies we're built for, and a place
for yours") and each says what Placetta is built to do for a company like it. The twelfth place is a blank: it takes the reader's own company
as they write it in the letter below, so they see their name on the wall before they send it.

## 20. Type it once: the plan's own forms, filled in (Dec 25, night)

The founder: "Make it 100,000x better people use us, tell their friends because ours is just so easy to use." The plan said which
filings there are. Filling them in was still theirs: eight papers for one milk tea shop in Los Angeles, each asking the same
name, address and phone. What a stranger finds for that elsewhere, read on December 25, 2026: a business license report for $149
once on ZenBusiness's price page ($99 on its page about the service), LegalZoom's for $99.99 by ZenBusiness's account, each a
list with the applications to fill in; and PDF fillers (Acrobat, WPS, UPDF), which copy one file's answers to another once
somebody has found both.

| Part | Elsewhere | Here | Score |
| --- | --- | --- | --- |
| What it costs | $99 to $149 for the list | Nothing, and no account | 9.7 |
| The work | Each form, by hand | Nine screens; 20 answers, written in 110 places: seven forms (eight once 2027's tax voucher is out), and one sheet of answers to copy | 9.5 |
| Seeing it | A report by email | The agency's own form in front of them, written on as they type, and which others took it | 9.5 |
| Trust | A file uploaded, or an order placed | Nothing typed leaves the browser: a test reads every request it makes. A Social Security number is for the pen | 9.6 |
| In Chinese | None seen | The questions in Chinese, the form in the English it takes; both scripts | 9.5 |
| What's left | Not said | On each form: its own questions, the usual answers, what's for the pen, the architect or later, and the parts we can't fill in yet | 9.5 |
| Then | Theirs | Save, send to a phone's other apps, or copy each answer into the agency's site; or Odelia takes the answers with her, and the account's forms have every line the free ones had | 9.5 |
| Reach | Every state, as a list | 73 forms: every one of the 1,230 American plans has at least one. For 19 more filings, made online on an agency's own site, the answers laid out to copy: New York City has two forms and three of those. Abroad, none | 9.2 |
| One form | A blank PDF from the agency, or a filler that asks them to find it and type in its boxes | Each of the 92 opens from its own guide page on that one form (`/plan?form=ca-llc-1`): California's LLC in six screens, the EIN in eight, the next one asking only what the last didn't. `placetta.com/ein` is the IRS's | 9.6 |
| This year's form | A blank PDF from wherever it was found | Each of the 104 PDFs we write on compared with the agency's own every night (`npm run forms:fresh`): on the first night five had been revised, the IRS's EIN form among them, and all five are the new ones now. A paper that is one year's goes only to a store that needs that year's: until California posts 2027's LLC tax voucher, a new store in Los Angeles has seven forms, and is told why. Four agencies can't be read from here | 9.6 |
| Before and after | A form by itself says neither | "First, form the company", with the state's own form a press away, for somebody who hasn't one; and the fax number, the address or the inbox a signed one goes to, read on the agency's page | 9.5 |

Overall 9.5, by us: nobody outside has used it. It has been walked in Safari's engine (`npm run walk:webkit`), not on a real iPhone or in
WeChat. Next, in this order: the first country abroad; the papers with parts we can't write on yet (`NO_BOX`,
scripts/once/plan-forms.ts); the other 107 forms we can fill that no plan holds. Watch `once_open`, `once_done`,
`once_saved`, `once_sent`, `once_shared` and `once_hire`: of a hundred who open it, how many finish, and how many of those hand it over.
For a form by itself, `once_open` with its `form`, `hero_fill`, `paper_fill` (the form on the home page), `once_first` (the state's own paper, pressed first), `once_rest` and `lead_brought`.

## 21. The thing people send: You're the inspector (Dec 26)

The founder: "Give placetta/odelia an instantly viral feature … like when instagram first came out, facebook, snapchat, bereal, tbh app, gas
app", "completely novel, creative never done before", and "make our country and native personalization 100,000x better than others". What
follows is measured against what made those spread, not against how they look.

| What made it spread | Who had it | Here |
| --- | --- | --- |
| You get it in a second, with nothing to sign up for | Wordle; ChatGPT needed an account | A kitchen, one button. No account, no email, nothing kept but a streak on their own phone |
| One a day, and the same for everybody | Wordle, BeReal | The day's number picks seven of sixteen things; everybody has that kitchen |
| What is sent makes the sender look good, or funny | Instagram's filters; Spotify's year | Winning: "I closed it in 48 seconds." Losing: "I gave it an A. There was a rat." |
| What is sent is about whoever receives it | Gas, tbh | "Your turn, inspector": the link opens the same kitchen, with the friend's score to beat |
| It is theirs, where they live | Duolingo, partly | 44 places: the sign, the way out, the grade on the door and the line to send are each place's own. The restaurant is named after what people there say when it isn't quite right |
| It is about what the company does | Hardly any | Every one of the sixteen is a rule with its page, one of them is a permit off the wall, and the last panel asks whether yours would pass |

| Part | Score |
| --- | --- |
| Understood in five seconds | 9.6 |
| Worth a second day | 9.0 |
| Worth sending | 9.5 |
| Each place its own | 9.6, until natives have read it: 9.0 |
| Leads to a customer | 8.5 |

Overall 9.0, by our own eye, and nobody has played it yet: that is the number that matters and it can't be scored here. What holds it back:
no native reader has checked the 44 places' lines (docs/growth/SHARING.md lists the likeliest to be off); most who play it will never open a
restaurant; and a hit can't be promised. The numbers to watch are sends for each finished game, and how many who press "See what yours needs,
free" came through a friend's link. Not claimed: that anything here is 100,000 times anything.

"Leads to a customer" was 7.5 while the last panel's button opened the page where people pay. It opens the free plan now, on a restaurant and
with one question left (the city), and under it is the line for everybody who isn't an owner: "Not yours? Send it to whoever you just thought
of." It sends the question with no score on it. What 9.5 needs is one owner who came that way.

## 22. What they sell to finance teams, employees and companies (Dec 26)

The founder: "Look at all capabilities for finance and employees and corporate job and corporations / enterprise for muse, grok bot, openai
skydive, dots so on." Read on 2026-12-26; section 6 has the roles as they stood on December 3.

| Who | For finance | For a company |
| --- | --- | --- |
| Grok Bot | xAI's own accounting runs on five: accounts opened, invoices made, questions about them answered, late payers chased, payments matched ([x.ai](https://x.ai/news/grok-bot-accounting)). For customers: receipts matched to expenses, invoices to purchase orders, exceptions listed for a yes ([docs.x.ai](https://docs.x.ai/grok-bot/use-cases)) | One switch for the whole company, rules on what it may reach, its actions recorded, a review nobody can turn off ([docs.x.ai](https://docs.x.ai/grok-bot/teams-and-enterprises.md)) |
| OpenAI's dots | Specialists for one job each, with their own login; tried inside OpenAI on procurement and invoices ([OpenAI](https://openai.com/index/introducing-dots/)) | Off until an administrator turns it on; Microsoft's own controls to come |
| Meta's Muse | QuickBooks and Stripe among the apps it reads ([Small Business Trends](https://smallbiztrends.com/?p=1666578)) | A business platform announced in September; who controls what isn't spelled out yet ([TechRepublic](https://www.techrepublic.com/article/news-meta-enterprise-ai-platform-microsoft-salesforce/)) |
| Skydive | Nothing of its own | One person's Mac |

What of that is a license's business, and where it is here:

| Theirs | Ours | Where it falls short |
| --- | --- | --- |
| Invoices matched to orders | Each agency's fee checked against what the agency publishes, and the receipt kept (the "Fees and receipts" job) | |
| Spending limits | A limit for each purchase, budgets by store and by kind, agencies only unless the owner says so, two people above an amount (`src/spend.ts`) | |
| What's owed, before it's late | Every renewal, fee and tax date for the next 90 days by store, with an email from 90 days out | |
| Books | QuickBooks and Xero are read. Fees go out in the report's spreadsheet | Nothing is written to the books, on purpose: we tell people we only read |
| Employees | Food handler and alcohol certificates by person, hire dates from QuickBooks, a visa desk | |
| Company controls | Four roles, an audit trail to download, accounts made and closed by the company's directory, how long chats are kept | Company sign-in (SAML) is built and off: it needs Supabase's paid plan, which is the founder's to buy |
| Proof | A filing's own confirmation number | No customer's number yet. This is what a finance team asks for first |

Not copied: general bookkeeping, chasing late payers, expense reports. They have nothing to do with a permit, and all four do them already.

## 23. The walls of companies, on /customers and /partners (Dec 26, evening)

The founder: "Make 100,000x better ... Add to customers page Walmart, bytedance, meituan ... Also add to partners page", 78 companies in all
once the ones he named twice are counted once. 100,000 times can't be measured; what can be is below.

| Part | Before | Now | Score |
| --- | --- | --- | --- |
| Who is seen first | 75 names in 15 rows, nearly all of them sport, outdoor and ski brands; Walmart and Google only after "Show all" | His 78, in ten rows on a laptop, thirteen on a tablet, 26 on a phone, without a press; the other 392 behind it | 9.6 |
| How they look | Pictures of many kinds in five columns, some soft on a sharp screen, some twice as heavy as their neighbors | One drawing each, sharp at any size, one ink, weighed so a long name and a round badge look the same size | 9.6 |
| Height | 1,680 px of wall on a laptop | 880 px, with three more names in it | 9.5 |
| What it costs | 187 pictures of logos on the page, 2.5 MB on a laptop (1.5 MB on a phone), all fetched at once | 54, 0.7 MB (0.4 MB), each as it comes near; the wall itself is one file of 54 KB | 9.7 |
| /partners | Eight marks and no way to see oneself in the page | The wall by kind: press AI, Software, Commerce, Telecom or Banks, those companies light up in their own colours, and one line says how such a company would partner | 9.5 |
| The last place | None | A blank with the reader's own name to come: the free plan on /customers, the application on /partners | 9.4 |

Overall 9.5 for the walls. What a wall like this can't do is prove anything: it says who Placetta is built for. Sierra, Harvey and Decagon
put a result beside each name. The first of these 78 to sign belongs at the top of the page with one, and off this wall.

## 24. Getting the license after somebody pays, and any license by name (Dec 26)

The founder: every document filled should make the next faster; make Odelia far better at actually getting visas, licenses and permits once
people pay; add many more of them, highest demand first, each done end to end.

| | Muse, Grok Bot, Skydive, dots | Ours today |
| --- | --- | --- |
| The same form again | Each run starts over. Skydive and Claude Duet keep a recorded routine for one person | What one business approved is the next one's start: the third to file a form has 80.5% of what it already told us written, 99.3% of it right (`npm run test:molds`, 86 forms, made-up businesses) |
| A portal they've never seen | They drive the person's browser, and can press Send | A button in the person's own browser types what they approved, on any agency's page: 85.5% of the answers, none wrong, in 0.1 seconds (`npm run test:fill-gym`). It never sends, signs or ticks a declaration |
| Any license by name | They search the web each time | 50,604 from the governments' own lists, in 33 countries and every US state, found in 5 milliseconds, each with its official page (`npm run test:licenses`) |
| What happens after the money | Nothing: none of them files | Every one of 1,482 filings and 125 visas on sale has a way to its end, walked in a test (`docs/PAID-WALK.md`) |

Scored against what a customer needs, by our own measures:

| | |
| --- | --- |
| The same form, a second and third time | 9.0 |
| A new edition of it | 7.0 (31.8% carried over) |
| A form nobody has filed | 6.5 (23.1%; other forms help little) |
| After somebody pays | 7.5 |
| Any license, by name | 8.3 (109 of 112 everyday questions find the right one first, in New York, California, Texas, Florida, Chicago and 20 countries) |

Overall 7.7, short of 9.5, and more code won't close most of it. No customer has yet paid and been approved, so nothing here is proved by an agency.
The worker that files on portals is live but only rehearses (`FILER_DRY_RUN`), and only the founder can switch it on. Nine in ten of them
are a name and a page: Odelia still has to read the page. New Jersey, Georgia, Michigan and Arizona are thin because
their sites refuse automated readers and they publish no register. Not claimed: that anything here is 100,000 times anything.

## 25. The signed-in app again: there at once, and every license a thing (Dec 27)

The founder: "Make app after login with odelia 100,000x better. Make ui 100,000x better. Make it 100,000x faster load time. 100,000x more
accurate. No crashes". A hundred thousand times can't be measured. What can be is below, each measured the same way on the version that was
live that morning and on this one; section 14 has how Skydive and Groktimus do.

| Part | Before | Now | Score |
| --- | --- | --- | --- |
| Opening it, somebody signed in, their files kept, a server that answers in 200 ms | 3.0 s on a home line; 4.2 s at a phone's speed on a phone's line; a pulsing mark meanwhile | 1.2 s and 1.6 s; the workspace's own frame is there after 0.2 s | 9.6 |
| The first time, or a new device | 3.4 s and 5.7 s | 1.7 s and 4.2 s: 2 MB has to come, and the library of every form is 0.8 of it | 9 |
| What a new version sends to whoever was here before | 2.4 MB | 0.7 MB | 9.5 |
| After Home is there | Its heavy work was done while the owner waited for it; the longest stop after it 0.13 to 0.19 s at a phone's speed | Home comes seconds sooner, so some of that work is after it, in pieces: the longest stop 0.16 to 0.21 s, the forms only when the hands are off the screen | 9.3 |
| While nobody touches it | A third of a laptop's thread, on every page, for a glow that doesn't show | 71 ms of each second on a phone's Home, from 330, most of it the holidays' snow | 9.5 |
| The licenses on Home | A row of small grey pages with no names: a press on each to find out | Each is a thing from the shop's own world with its name under it, painted as it fills; the shop itself is painted as they are approved (`src/obs.ts`: 1,295 of the 1,299 forms have a thing of their own) | 9.5 |
| Odelia's page | "What can I do for you?" and an empty page, whatever she was in the middle of | A greeting, how far the opening is, up to four things that wait for the owner, each a press from done, and what she is on now | 9.6 |
| Reading it | The quiet grey at 3.2 to 1 | 4.5 to 1 or better on every ground, day and night | 9.6 |
| Right | A visa for "Visa (electronic) visa"; a press on the map unanswered for the rest of the visit | Every visa of every country named and read; a press answered at once, and asked again when the list didn't come | 9.5 |
| Not breaking | It opened itself again up to eight times | It opens once (`docs/LESSONS.md`, 2026-12-26 and 27, seen on the live page), and `npm run test:crash` presses its way through every place at a phone's and a laptop's width | 9.5 |

Overall 9.5. What holds it back: the first time still brings the library of every form in the world before Home, and only some of it is this
workspace's; and it is judged by our own eyes and clocks until owners use it every day.

## 26. A demo people pass on, the end of the page, and what waiting costs (Dec 27)

The founder: "Add the best 100,000x demo to landing page", "Give odelia an instantly viral feature", "make multiple versions, automatically
tailors itself based on the region/demographic", "Create a exceptional demo video of odelia performing difficult filings, licenses, visas",
"make a footer 100,000x better than pickle.com", "FOMO, urgency metrics", "a cursor like claude duet". A hundred thousand times can't be
measured, and nothing here claims it. What was read first, on the same day:

| Who | What it shows | Copied, or not |
| --- | --- | --- |
| [OpenAI Skydive](https://openai.com) (Dec 14; as [reported](https://betanews.com/article/openai-skydive-chatgpt-mac-voice-control/)) | A Mac driven by voice, live. On the paid Pro and Business Premium plans, not for Pro in the EEA, the UK or Switzerland, 5 to 25 hours a week; it waits for slow sites like anybody | The hands you can watch. Not the race for speed: an agency's clock is what an owner waits for, and nobody else works on that |
| Six open ones: [Freefall](https://github.com/walidboulanouar/freefall), [MiniSkydive](https://github.com/MiG-NJU/MiniSkydive), [OpenSky](https://github.com/saadkamal/opensky), [Open Skydive](https://github.com/Valen-Team/open-skydive), [DeskDive](https://github.com/lymvista/DeskDive), [StarDive](https://github.com/starixs/StarDive) | Desktop agents that click for you. The best ideas in them: a mode that only points (Open Skydive, DeskDive); any key or mouse of yours stops it and lets go at once; a Confirm that no tool can press | We have the last two (`src/presence.ts`, and the yes that only an owner can give). The first is noted for filings a person must do alone. No code was taken; StarDive's license allows no commercial use of it |
| Pickle | A launch video that [people took apart in a day](https://www.eweek.com/news/pickle-soul-computer-ar-glasses-neuron/): the restaurant in it doesn't exist | The lesson: every paper in our film is the agency's own, filled in by the program that fills a customer's |
| ChatGPT's first week, Instagram, BeReal, Wordle | Understood in a second, about the person who gets it, and theirs where they live | The stage below |

**The stage** (`site/someday.js`, the home page and /someday). Everybody has a friend who says they'll quit and open a little place. Type
the name, hold your breath, and it opens: that country's shop, built for it, with the friend's name on the sign. Odelia fills in the papers
such a shop needs there (in Los Angeles the agencies' own eight), stops at two that disagree, waits for a yes, and the lights come on. The
link opens the friend's own shop, in the friend's language.

| Part | Score | What holds it back |
| --- | --- | --- |
| Understood in five seconds, with nothing to sign up for | 9.6 | |
| Shows what she does, not a mock-up of it | 9.5 | Outside the United States the papers are samples under their real names, and say so |
| Worth sending: it is about whoever gets it | 9.6 | Nobody has sent it yet; that number is the one that counts |
| Each place its own: 44 shops, sentences, papers and messages, 32 languages, 20 gift pages with their own picture in a chat | 9.6, until natives have read it: 9.0 | docs/growth/SHARING.md, "Someday" |
| Works on a small phone, by keyboard, without motion, without 3D | 9.5 | On a slow phone the first shop is 0.4 MB away |
| Leads to a customer | 8.7 | One press from the end card to a real plan; no customer has come that way yet |

**The film** (`scripts/art/shops/film.html`): 55 seconds, wide and upright, English and Chinese: seven countries say it, sixteen real forms (eight
of them California's liquor license), a lease that disagrees with its floor plan, a passport that ends too soon after a trip, one yes, all 44
shops lit. 9.5 beside Skydive's and Claude's own launch films: theirs show a person at work, which we can't until an owner says we may.

**The end of the page.** Before: a grey band with half of it empty, a row of links, and a column of fifteen. Now the last thing asked stands
over a street of the 44 shops at night, each of which opens its own, and the links are four even columns of eight. pickle.com couldn't be
read here (it answers a plain reader with nothing but its name), so it is not scored against. 9.5.

**What waiting costs.** Asked for: a price made higher so it could be cut, and pressure on the visitor. Not done: a former price nobody was
charged is false advertising in every market we sell in, and it is the one thing that would undo a page whose every number has a source. In
its place is a true one that presses harder: the visitor's own rent, counted by the second since they opened the page, beside what Placetta costs
a day ($4.90, from $149 a month). The FDA deadline on the first screen was already a real one. 9.3: it needs a customer's own figure for days saved.

**The cursor.** The app's was a sharp kite folded like paper; it is now the round one on the stage, with her name in a pill, in one drawing for both
(`src/presence.ts`, `site/someday.js`). 9.5.

**Speed** (the built page, as a phone on a slow line has it, 1.6 Mbps and a slow chip, the middle of three runs). The first picture stands at 0.84 seconds, was 0.86; the whole
first visit is here at 6.9 seconds, was 10.4, and weighs 1.80 MB, was 2.05, with a shop in 3D in it: the shop is made on the way down to it, the tea house, the skier and the light
round the sheet are fetched when somebody is near them, and the street's photograph is no longer fetched twice. 9.4: the page's own script (140 KB) and its three faces
of type (320 KB) are what is left to cut.

Overall 9.4, by our own eye.

## 27. One name for how it works: the Permission Ontology (Dec 27)

The founder: "use complex terms like palantir's ontology … the more advanced our technology sounds, the more people willing to
pay full price for it, copy palantir playbook … this allows us to avoid competing for cheaper rates against other boring companies in
my niche". Read that day: palantir.com/platforms/ontology in a browser, its docs, and its 10-K for 2024.

| What Palantir does | What we took | Where |
|---|---|---|
| One borrowed word, owned. Everything else is that word and a plain noun: Ontology Language, Engine, Toolchain | The Permission Ontology (准入本体), with Ontology Engine, Language, Reasoning, Memory, Governance and Toolchain. No second coined name | `/permission-ontology`, `/zh/…`, `/zh-hant/…` |
| Four plain nouns under it: data, logic, action, security | Authority, obligation, evidence, action (主管机构、义务、依据、行动) | the live card shows the four for any permission |
| Every term links to the documentation that defines it | Every term stands beside its count and what it is in plain words; trust, authorization and the agent address are linked | the same page |
| No price on the page: "Talk to us" | No price on the page: "Request a briefing", a form of one required line (two until Dec 30) that reaches the team as any request does. The pages that sell one filing keep their prices and plain words | the closing section, `site/places.js`, one line on `/pricing` |
| Boot camps: a buyer sees it work on their own data in one to five days, and the 10-K credits them with faster deals | The page is the boot camp: pick a business and a city, and it answers in milliseconds, with no form and no call | the figure, `site/ontology.js` |

**Words and what each one names. A term with no part behind it isn't used.**

| Say | It is | In the code |
|---|---|---|
| Jurisdictional resolution | which filings apply to this business here, and in what order | `formsFor`, `needs`, `anyOf`, `order` in `src/forms/registry.ts` |
| Continuous verification | the nightly reading of each agency's sentence; out after 90 days | `src/plan/ask.ts` `proofCurrent`, `scripts/eval/proof-read.py` |
| Grounded inference | the model reasons; fees, times and rules are quoted from the library | `src/sources.ts` |
| Procedural memory | templates from approved copies: what each box is for, never what was in it | `src/forms/formMold.ts` |
| Governance | nothing filed, paid or sent before the owner's yes; the audit trail | `src/autonomy.ts`, `worker/filer/src/guards.ts` |
| Toolchain | the MCP server and the partner API | `supabase/functions/mcp`, `partner-api` |

**The second version, the same afternoon (the founder: "make visual and ui 100,000x better … make f500, f100 customers think we are professional, advanced, high-tech, frontier").** The first
drew four flat rings. What Palantir's page has and it didn't: one drawn language from top to bottom, and size. What theirs hasn't: nothing on it runs on the reader's own case, its numbers are
absent, a film's own label was left on it that day ("Vimeo Video Title Here"), and there is no form. So:

- The figure is the governments themselves: the nation, the state lifted out of it, the county out of the state, the city out of the county, each in its Census outline (`site/data/jurisdictions`,
  `scripts/onto-geo.mjs`), each permission on the one that gives it, one path through them in filing order. All 55 American cities, 1,230 plans, 25 kinds of business.
- One dark band with all 52,086 permissions as dots; what is within reach of the place rises, what is required is lifted out and lined up.
- The county's real health permit form, page 1, with the answers that are in place raised off the paper: 5 of 21 without memory, 17 with it (`npm run test:molds -- --draw lac-health-permit`).
- Enterprise controls, only the ones `docs/ENTERPRISE.md` says are live: roles, an audit trail to take away, SCIM 2.0, retention, row-level isolation, encryption. Not said: SAML, SOC 2, zero retention.
- "Enterprise" in the Customers menu of every page.

Measured, not felt: 60 frames a second while it turns and 30 on a laptop four times slower; no layout shift; no task over 50 ms while it loads; 60 KB of page and 11 KB of script, zipped.

**The third version (Dec 30, the founder: "especially the number clicking … higher trust logos … ultimately conversions").**

| | Before | Now |
|---|---|---|
| Pressing a number | The card changed 700 px lower | The eye flies to that government, the road there is drawn, the rest steps back, and the answer opens beside the point. 89 frames a second, 41 on a machine four times slower, in a browser with no graphics card |
| Knowing what a number is | "4, State" | Its name and its agency on the pointer, and a list by name under the figure |
| Showing it to a room | Press thirteen times | "Walk the sequence": one press, first to last. "Copy link" opens on the same permission; it lives after the `#`, so no server sees it |
| Who stands behind it | Nobody on the page | First screen: four customers and four partners, only names the site already gives, in the places it gives them; then three published results. A dealer isn't shown as its brand |
| Asking for a briefing | One form at the end, two required lines of five | One line, the email, also at the end of the walk. A company is read from the address, never from a free mailbox |

9.3, by our own eye. What would make it more is written proof a large buyer can check: a signed reference, a SOC 2 report. Whether it brings requests isn't known until it's live;
`onto_walk`, `onto_walked` and `ontology_request` (with `from`) count it.

**Not taken.** Their word alone: "ontology" by itself is theirs and by now everybody's. "Nomology", the science of laws, was the
first choice and was dropped: Regology and Nomos AI sell compliance software. Not said either: a multiple, "leading", another company's
name, or that Odelia has filed for anyone (`npm run test:ontology` holds the page to it).

**Where the words stop.** The big words are for whoever buys many openings. A shop owner with one form to file reads "$99" and
"See my licenses"; the app and the pay pages don't change. No clearance search was made for the name: a lawyer does that before it's
registered.

## 28. A first screen that is a story, and a call that is two presses away (Dec 30)

The founder: "make landing page 100,000x better than sierra.ai, devin.ai, anthropic.com, scale.com, openai.com. be creative, be radically different … we
sell a story, an epic story people buy and believe in … a feeling, a dream, something intangible that evokes the 5 senses, pathos, ethos, logos", and "our
number of customer demo calls, discovery calls". A hundred thousand times can't be measured, and nothing here claims it. The five, as read that week (Sierra's from a copy of October 27):

| Who | What its first screen says and shows | Copied, or not |
| --- | --- | --- |
| [Sierra](https://sierra.ai) | Better outcomes, over two films; customers' marks, four executives' words, nine badges. No way to a person on the page itself | Paid when it worked. Ours was already so, and stands in the lines under the headline |
| [Devin](https://devin.ai) | What it is, in one line; start, or book a demo; customers' marks | The two ways in, side by side: do it yourself, or a person |
| [Anthropic](https://www.anthropic.com) | What the company is for, over a film; then its news | Not copied: it speaks of itself, to people who know its name |
| [Scale](https://scale.com) | That the largest decisions need AI that can be relied on; one button, to a demo | One thing to press for whoever is large. Ours is beside the five thousand |
| [OpenAI](https://openai.com) | A question and a box | The box is the page. Ours answers as it's typed in |

All five say what the company is. None says what it is like on the other side, and none has anything on its first screen that is about the person looking at it.

**Two first screens, side by side.** The first try replaced the shop at night with a wall of the agencies' forms, floor to ceiling, and somebody behind each. By itself it
was given 9.5. Beside the shop, it was 8.5 against 7.9: nobody else had it and it asked for the call, but its first second was only paperwork, it was busier, and it no longer
said whom Placetta is for. The founder: "move new hero below old hero … i like old hero lowk but improve old hero to make it 9.5." He was right about both halves.

**The first screen** is the shop again, and it opens as a shop does. Its name is up. The lights are on, but the windows are papered with the agencies' own forms, and somebody
sits waiting behind them, a shape on the paper. Then they come down one by one, as paper does, the last off the word OPEN on the door; and the street goes on, people walk past, snow falls. Four seconds,
once. Type "Luna Coffee in Seattle" in the box and the sign says *Luna Coffee*, lit, with "open in Seattle." under the shop and how many filings that takes, before anything is pressed.

**Then** the wall, as the story's second half: behind every form, somebody is waiting for a yes. A permit in grey beside the night the lights came on; what a yes smells, sounds, tastes,
feels and looks like, each with the papers it took; one sheet a store, five thousand of them turning into the day a company opens.

**A call.** Two buttons, both near the foot of the page, opened a blank email. Now a call stands in the header, beside the box on the first screen, on the wall, beside the five thousand, under the questions and at the
end, and each opens one sheet: a day, a part of it, an address (or a WeChat name, in Chinese). Nothing is
chosen for them, no weekend or holiday is offered, and the team is told at once with the reply ready to send.

The first screen, scored beside the one that was live and the wall that was tried (by our own eye; no visitor has compared them):

| Part | Live until now | The wall | The shop, papered | What holds it back |
| --- | --- | --- | --- | --- |
| Beauty | 9.3 | 8.5 | 9.6 | |
| Clear in two seconds: for whom, and what | 8.8 | 8.0 | 9.4 | "Licenses" is in the box and the line, not in the headline |
| Unlike anybody's | 7.8 | 9.4 | 9.7 | |
| A story, a feeling | 8.4 | 9.2 | 9.7 | |
| A way to a person | 5.0 | 9.0 | 9.4 | The hour is agreed by email: no calendar is connected |
| Proof a large company checks first | 8.0 | 7.0 | 8.0 | No named customer speaks on it, as four executives do on Sierra's. It takes one customer's written yes, and it is the one thing here that can't be made |
| Speed | 9.2 | 9.0 | 9.4 | On a line of 1.6 Mbps that sends what is urgent first, its picture is there at 0.7 s on a phone (0.8 on the live page) and at 0.8 s on a laptop (2.2). Everything on the page: 6.8 s against 6.3, and 8.3 against 11.5 |

Overall 9.3 (7.9 and 8.5 for the two beside it, counted the same way: the first six parts, speed aside), and not the 9.5 he asked for: the one part that holds it there is proof. Whether it brings more calls is counted from the day it is live (`docs/growth/markets/us.md`), and not before.

## 29. The pages a big company reads, and what waiting costs (Dec 30, evening)

The founder: "Make ontology page 100,000x better, government page, partnerships page (dont delete quotes), universities, And pricing page make fortune 500s, fortune 100, 50s, and hyperscaling startups all trust us instantly
make us also offer enterprise plans and packages for big corporate deals. Make it 100,000x better than openai, anthropic, sierra.ai." And of the home page: the way from the questions to the store "looks ass and way too abrupt"; the
line on rent "more urgent and fomo and aggressive tactic that closes customers". A hundred thousand times can't be measured, and nothing here claims it. What the three show a large buyer, as read that day:

| Who | What a large company finds | Copied, or not |
| --- | --- | --- |
| [OpenAI](https://openai.com/api/pricing/) | Business at $20 a seat. Enterprise: "custom pricing", and a sales team to write to | The two side by side. Not the blank where the price goes |
| [Anthropic](https://claude.com/pricing/enterprise) | No amount on the page; a button to buy and one to talk; single sign-on, audit logs, SOC 2 Type II, ISO 27001; customers speaking | The order a big buyer checks in: what it does, who else, controls, how it starts |
| [Sierra](https://sierra.ai/blog/outcome-based-pricing-for-ai-agents) | Paid by outcome, explained well; no pricing page and no amount, the rate is agreed in each contract | Paid when it worked: ours already was |

None of the three tells a company of five thousand what it would pay. That was the way past them.

**Pricing** is one question: how many stores? The number is typed, slid or pressed, from 1 to 5,000, and a city of exactly that many lit shops stands beside it with the visitor's own name on every board. The price is under it, the same for everybody, and says why.
Below, the proposal is already written, to their company, as a PDF for their procurement; four packages (docs/PRICING.md); and what procurement, security, legal and finance each ask, answered.
**The Permission Ontology** has the whole country in it: pick a business, and every American city on file raises its column, city, county, state and nation in four blues: 592 permissions from 228 agencies for a chain of restaurants, counted from the plans.
**Government** opens its proof with a mayor across the page and ten more officials under him, every quote that was there and three more, each with its source. And what it costs a city if we fall short, in three numbers.
**Partners** (it never had quotes, and nothing was taken off it) is the same city, of their clients' stores, and the amount 20% of it comes to in three years. A chain's share is worked out on what a chain pays, which is less, and the page says so.
**Universities**: "12 teams pitch. 12 teams open." One lit shop for every team, with its name over the door.

**The home page.** The questions, the store and the last lines stand on one ground now, and it turns: day while somebody reads, evening as the store comes up, its lamps coming on with it. Before the questions, the meter: "Your landlord just got paid. You didn't." Their own rent, the day they
say they'll start, and a till roll that prints a line for every day between: rent, and sales of $0. The one deadline on it is real (January 31, the $199 license), and it takes itself down when it has passed.

Scored beside what was live, by our own eye; no visitor has compared them:

| Part | Live until now | Now | What holds it back |
| --- | --- | --- | --- |
| Home: from the questions to the store | 4.0 | 9.6 | |
| Home: what waiting costs | 6.0 | 9.5 | True only if $199 ships by January 31 (docs/PRICING.md) |
| Pricing, for one store | 8.6 | 9.5 | |
| Pricing, for a Fortune 500 | 5.5 | 9.1 | They ask for single sign-on and a SOC 2 report first. The first is built and off; the second isn't on the page. No customer of that size speaks on it |
| The Permission Ontology | 8.8 | 9.5 | |
| Government | 8.7 | 9.3 | No city has signed, and the page says what isn't done yet |
| Partners | 7.6 | 9.3 | No partner speaks on it |
| Universities | 8.6 | 9.3 | No school has signed |

Beside OpenAI, Anthropic and Sierra: ahead on the price, on showing it, and on what somebody can do before talking to anyone. Behind on proof, on every page: their customers speak, by name, and their audits are listed. Three things close that, none of them a design: one large customer's written yes,
the database's plan for single sign-on, and the audit's report where a buyer can ask for it.

## 30. One line, for a company or for yourself (Dec 30)

The founder asked for a product demo, for the product to be raised to match it, for a company or for the person typing, and for less on the screen. How much better can't be measured in thousands, and nothing here says so. What can be:

**What was wrong.** The product a stranger meets, free, answered shops. Of 123 lines somebody might type about their company or themselves (`scripts/ask-test.ts`), the free plan had a list ready for 6, sent 96 to be drawn up by
the app's agent, and read 21 as nothing. Of the 43 that are about the person typing (a passport, a wedding, a deck, a trip), it had a list for none.

**What it is now** (`/ask`; `src/ask`, `src/site/ask.ts`). One question, one line, one answer, one thing to press, and the Earth. The line is answered as it's typed, on the visitor's own machine: how many permissions, each with the
agency's own sentence, its page and the day it was read; or "No.", "You don't need one.", "Where?", "One of these 5."; or, when it can't be read, that a person will. Each permission stands as a light where it is given, one
beam each. Nothing typed is sent anywhere until they ask for something to be done. The lines written down so far (`scripts/ask-test.ts`, now 264) are answered as the pages say, in 3 ms each once the lists are there.

**How it does on a line nobody has written down.** That is the only score that counts, so each time a set of new lines was put to it before anything was fixed for them: 43 of 69 right, about 90 of 101, 61 of 82, 45 of 65,
45 of 62 (4 handed to a person, 13 thin or wrong), and last, of 60 meant to be odd (a tunnel under Las Vegas, a hotel on Mars), 30, with 11 handed to a person and 19 thin or wrong. So: about seven in ten of what people ordinarily ask, half
of what they'd ask to try it. Every miss was fixed and kept as a test, and the next set still found its own: people ask for more kinds of thing than a list of kinds holds. What it doesn't understand it says, and a person answers; what it
gets wrong with a straight face is the number to bring down.

| What was looked at | Copied, or not |
| --- | --- |
| [OpenAI](https://openai.com), a question and a box (section 28) | The box is the page. Theirs opens a conversation; ours answers under the line, with nothing to wait for |
| [Sierra](https://sierra.ai) and [Devin](https://devin.ai), a button to a demo (section 28) | Not copied: the page is the demo. Left alone, it types for itself; the first key makes it theirs |
| Our own demo and film of the same day | The Earth, the type and the last line are theirs, so the film, the demo and the product are one thing |

**Beside the page it stands next to** (`/plan`, which stays: it is still where a shop's whole list, its forms and its saved plan live). By our own eye; no visitor has compared them:

| Part | /plan | /ask | What holds it back |
| --- | --- | --- | --- |
| Understood in two seconds | 8.8 | 9.5 | |
| Works for whoever opens it | 4.0 | 8.4 | Seven ordinary new lines in ten are right the first time, and half the odd ones. One outside what it knows is handed to a person; abroad, a short list says it is only what we know so far |
| Beauty, and unlike anybody's | 8.2 | 9.7 | |
| Right, and shown to be | 9.3 | 9.4 | The office that decides is named without a fee where we hold no page of theirs: about one row in seven of the test's lines |
| It gets done | 9.0 | 8.6 | Forms fill themselves for 93 filings, all American and nearly all a shop's. A passport, a visa or a marriage licence is a request to the team, answered by a person |
| Feels like a game | 2.0 | 9.3 | Nobody outside has played it. Its music is a composer's own recording, cut to the page |
| Speed | 9.2 | 8.9 | The engine is 1.1 to 1.5 MB on the wire, by the host's compression, asked for after the page is drawn; until it is there the first answer waits |

Overall 9.1 against 7.2, the plain average. What would make it 9.5: more of the lines nobody has written down, and the last inch, the papers people want for themselves (the passport's DS-82, the visas we already prepare) filled in on the page as a
shop's are.

**Made to be played** (the founder, the same evening: "Make bgm … better fast exciting. Make it feel like a game"). The permissions fall out of the sky and land one after another, each with a note of the tune; the ground moves; the
count climbs as they land; each light flies to a score that stays on the device; one key plays the next line, and a press on the planet asks about the nearest town. The music is a film composer's
("Vanguard" by Scott Buckley, CC BY 4.0, credited on the page): four stretches of it on the same chords, each louder than the last, up a step with every round, and what lands waits for the beat it lands on. On the site it is silent until somebody presses the speaker, and whoever asks their device for less motion gets the answers without
any of it. The demo at `/demo` and both films (`demo/film/`, `scripts/ask-film/`) are cut to the same track. Nobody else's page was compared with it on this.

**Sharp, and on time** (the founder, the night after: "make resolution higher, right now its blurry, and make it lightning fast no lag … closing screen cleaner … resolution super high"). Three things were wrong:

| What he saw | Why | Now |
| --- | --- | --- |
| Blurred | `/ask` and `/demo` were drawn at a pixel and a half for each of the page's, on screens that have two or three, and gave more away in the first slow second, for good. The shop's own pictures were 1,920 across | Every pixel the screen has, up to a 4K screen's worth. The shop has one more picture, 3,840 across, that puts back every edge in any light |
| A stop where the forms arrive | Seven forms filled, drawn and handed over inside one frame: a fifth of a second (205 ms) on this machine | Done a piece at a time between frames: 56 ms at worst in the same scene, and the middle frame's own work is 0.4 ms |
| Work for the machine | Everything was worked out at every pixel, soft things too | What is soft is drawn small. A picture of the same size takes between a third and two thirds of the time it did in the shop's scenes, and three quarters on `/ask` (drawn in software here, 1,280 across); on a machine that can't keep up, fewer pixels while things move, and all of them again when they stand still |

The last screen is white, with the logo, in the demo and in both films. The last line now stands over the Earth, before it. Both films are drawn again at 3,840 by 2,160, 60 pictures a second, none made up between two others (the story film's first time round came out at half that, and was caught by reading the finished file). No one has watched
them on a large screen yet.

**The music, in the end somebody else's.** Three tracks were written and played here in one night, with better instruments each time, by somebody who can measure sound and not hear it. All three measured well (how loud, how the
parts sit, every hit against its beat) and the founder called all three bad: they sounded fake, had no tune to remember, and didn't fit the picture. So the pages and the films now play a trailer composer's own recording, and the work went
into the fit instead: its silent bar is "nothing is filed until you say yes", its great entrance is the lights coming on, its loudest four bars are the world, and its last blow is the name. The lights and the cities land on its sixteenths.


## 31. What can be taken hold of, and the four kinds of reader (Dec 31)

The founder: "do a 100,000x better before/after comparison", "make future product offerings popup as notifications on iphone", "cut in half, you show whats inside, and curiosity does the selling", "make our customers section: stack proof, demos, reviews and
guarantees that are unique and one of a kind", "add promise-led, solution-aware copy", "give the process a name so it sounds one of a kind", "the next group doesnt even know a solution exists ... start by describing their pain better than they can describe it
themselves", "people who dont realize they have a problem ... open with a story, secret, identity", and "more photorealistic images for customer sectors ... like defense, governments, mining". A hundred thousand times can't be measured, and nothing here claims it.

The four readers are Eugene Schwartz's (Breakthrough Advertising, 1966), and each has a place now:

| Who is reading | What they know | Where they are met | What it opens with |
| --- | --- | --- | --- |
| Compares us with others | That help like ours exists | Home, "Yesfall" | The promise: "Open without filling in a single form." Then the way it's done, by its name |
| Is stuck | The pain, and no way out of it | `/stuck` | Their own year, a line at a time, while a sign calls numbers. We are named after the sign has gone out |
| Wants something, and hasn't said what | Nothing | `/empty-shop` | The empty shop they walk past. No product until the last screen |
| Doubts us | Everything but why to believe it | Home, the scale | Their doubt, on a pan. On the other: proof, a demo, a customer, a guarantee |

What was copied, and what wasn't. A promise before the mechanism, a mechanism with a name of its own, and the guarantee beside the doubt it answers are as old as mail order. A before and an after side by side is what everybody shows, and it's the visitor who takes ours down.
We know of nobody on the founder's list who lets a visitor do any of the six; that is from having read their pages for sections 1 to 29, not from a search.

Scored by our own eye beside what was live, by the rule that anything under 9.5 says why:

| Part | Live until now | Now | What holds it back |
| --- | --- | --- | --- |
| Before and after | 7.4 (two pictures of a shop, further down) | 9.6 | |
| A shop cut in half | none | 9.6 | |
| The way it's done, by name: the Yesfall, 关关过 | 8.2 (four steps, no name) | 9.7 | The name is ours by use only. A web search found nobody using it; a lawyer's search hasn't been made |
| What's next, as messages | none | 9.4 | Five things nobody can buy yet. It is worth as much as what is learned from who presses which |
| A doubt on the scale | 8.0 (quotes in a row) | 9.6 | The four customers' written consent to be named is the founder's to confirm |
| Sixteen industries a country can't switch off | 8.8 (the people behind the forms, under the first screen; they stay) | 9.3 | Good photographs by others, from Unsplash. Pictures made for us, with people in them, wait for Higgsfield to be signed in again |
| `/stuck` | none | 9.5 | |
| `/empty-shop` | none | 9.6 | |
| The home page as a whole | 8.9 | 8.8 | It is 43 phone screens long now, and was 34. Each part is better than what it stands beside, and nobody needs all of them. Which older ones go is for the founder, on a week's counts |

Not claimed anywhere on them: hours or money saved, a date, an approval rate, a customer in any of the sixteen photographs. The numbers they say (fifteen filings, eleven agencies, thirteen in Los Angeles, one phone number asked fifteen times, 158 blanks of which ten answers fill 118) are
counted from the plans and the forms by `scripts/hold-count.ts` and held by `npm run test:hold`.

## 32. The app after signing in: a store, a day, and a line (Dec 31, night)

The founder: "Make our core product also 100,000x better, capable, faster, accurate. Make people come back. Blow people away. Make it look so insane ... Make people tell all their friends and strangers because its so good. Also make the bookings
work hotels and flights function." A hundred thousand times can't be measured, and nothing here claims it. What can be:

| Part | Live until now | Now | What holds it back |
| --- | --- | --- | --- |
| The first thing after signing in | 8.4 (a desk with the one thing to do) | 9.7 (the same desk, in their own store: what is approved stands there, what isn't is a drawing, by day or after dark) | One kind of store. A salon or a shop keeps the desk it had |
| A reason to open it tomorrow | 6.0 (the list again) | 9.3 (a page a day on the door: days left, what came in since, torn off by hand) | No email or push goes out until the mail key is set, so it waits for them to think of it |
| Something to show somebody | 7.0 (a plan's picture, before signing in) | 9.7 (opening day, by one tap, with their name over the door) | |
| Something a stranger tells another | none | 9.6 (the line outside) | Nobody has stood in one yet |
| "Where's my health permit?" | Seconds, and a model's price | In a millisecond, free, from the permit's own record | One permit by name, and seven things to ask about it. The rest is still the model's |
| Hotels | 3.0 (a preview, with sample rooms) | 9.2 (real rooms at a real price, paid for and booked on the page, and undone there) | It is switched on by a supplier's key, which is the founder's to get. Until then every search opens real sellers, filled in |
| Flights | 3.0 (a preview, with sample flights) | 8.5 (six real sellers, filled in) | Selling them ourselves in California takes a registration number first |

What was copied. A home that is a place and not a list is Nintendo's and Airbnb's before it is ours. One page a day is every kitchen's calendar. A number in a line is a bakery's ticket. What wasn't: a streak to keep up, points, a badge, a count that starts
above zero, or a message that says somebody is about to lose something. None of the three needs any of them.

Not claimed anywhere on it: a date as a promise (it is the permits' own estimate, and says so), a customer who isn't one, or anybody in a line who isn't in it.


## 33. Every store, tomorrow, and a guest's card (Jan 1, 2027)

The founder: "Make booking available on our own ... Make it easy for businesses like portos bakery to standardize ... so any dumbass can run it ... Make opening a new branch as easy as copy and paste ... cameras that track traffic, smart predictions ...
training materials ... allow our platform to also encapsulate the brand's identity ... Launch rewards systems for each enterprise client." Scored as the head of a bakery chain would, the night before a Saturday.

| Part | Until now | Now | What holds it back |
| --- | --- | --- | --- |
| How many come tomorrow | none | 9.3 (9.1% off a day over two years of one bakery, where last week's same day is off by 13.6%; it says its own range, and why) | Two bakeries' days. A chain the size of Porto's has never been through it |
| What to bake, and when | none | 9.2 (a year of receipts replayed: 27% less lost between thrown away and turned away; the number moves with the till) | A replay isn't a store that used it |
| Training | none | 9.5 (half a minute on their own phone from a code by the staff door, in three languages, with the store's own things in it; what they get wrong comes back tomorrow) | Nobody has learned on it yet, and five games are not a whole manual |
| The crew's two minutes before opening | none | 9.5 (the hotels' line-up, already written, from the day's own numbers, in three languages; read, sent or printed) | Nobody has stood in one yet |
| A new branch | 7.8 (licenses copied from store to store) | 9.3 (the first day's number, its crew, its practice and its licenses, from the one it is most like) | Equipment and suppliers are a list, not an order |
| Which store knows what the others don't | none | 9.0 (one thing at a time, and who could show whom) | On an owner's own stores only what their till knows |
| Counting who walks in | none | 8.6 (an old phone over the door: 6 and 7 on two films with 6 and 7 in them; no picture is kept) | Two people who touch are one. Not for settling an argument |
| The brand in everything | none | 9.6 (its wall, and a stripe made of what it sells, on every screen, its sign, its awning and its tune) | |
| A guest's card | none | 9.5 (works from a code by the register, in eight languages, and starts from what works in each of nine countries) | Not inside a wallet, LINE, KakaoTalk or WeChat. Nobody has knitted a line yet |
| Hardware | none | 8.0 (eight things, priced, with what each is for) | Only the phone over the door is connected |
| Hotels and flights, on our own page | 3.0 (a preview) | 9.3 (searched, chosen, paid for, ticketed and given back here, and nobody else's page is offered while we sell it) | A supplier's key for hotels; for flights a funded account, a card account and California's registration number |

What was copied. Starbucks' three levels, Greggs' tenth, Korea's season, Mixue's friend: each with the number that says it works, on the page. The Ritz-Carlton's crew may give a guest something without asking anybody: that is the gold line. Its line-up before every shift is ours too, with the preparing taken out of it. What a stripe can do for
a company is Paul Smith's to have shown; ours is made of each shop's own sales, and none of his is in it. What wasn't copied: points that expire, a wheel to spin, a list of guests to write to, a ranking of the crew.

Not claimed anywhere on it: that a store has used it, a price, a saving in dollars that isn't somebody's published rate or a sum anybody can do again, or that it sees further than it was measured to.

## 34. What a franchise headquarters pays for, and a page that plays it (Jan 1, 2027)

The founder: "work backwards what will franchise hqs/corporate pay for identify their biggest pain they willing to pay money for that we can do. And build it make it feel like 100,000x better like a top videogame." A hundred
thousand times can't be measured, and nothing here claims it. The evidence, with its sources and what it doesn't show, is in `docs/growth/markets/us.md` (2027-01-01).

**The pain: stores that are sold and not open.** Royalties start on opening day. The average brand now takes 11.6 months to work through what it has sold, about twice as long as two years before, and its disclosure document has to say
how long a store takes and how many haven't opened. Money is already spent on it, a store at a time, on people and software that handle one permit each. What we can take away is the part that is filings; credit, space and construction stay theirs,
and the page says so.

| A headquarters today | What it does | What it doesn't | Ours, on `/franchise` and in the app |
| --- | --- | --- | --- |
| A spreadsheet of openings | Every store, its dates, a color | Nothing in it knows what a store is waiting for | The same spreadsheet pasted in. Every permit of every store comes back, in order, with the agency's own time where one is published |
| An opening tracker | Tasks, owners, reminders | It reminds a person to file | Odelia files it on a yes. Headquarters sees every store, free |
| Permit software for builders | The building permit, well | The other ten or so a shop needs, and what happens after | All of them, and the order they wait for each other |
| An expediter in each city | One store, one city | The next city, the whole picture, a price before the call | One price, every store |

What was copied: a list pasted as it is (Ramp, Stripe's importers), one number at the end (Wrapped), a level played twice so the second run is the argument (every racing game's ghost), and a link that holds the whole of it (Figma, Excalidraw).
What is ours: the two runs are their own numbers against the agencies' own times, and both can be taken hold of, either way, a day at a time.

A comparison we didn't make: somebody who files one thing at a time makes the second run look three times as good. Nobody good works like that, and two at a time in the best order is as fast as everything at once. So the first run is whatever
the headquarters says its stores take today, and when that is already as fast as the agencies, the page says there is nothing here to speed up.

Scored by our own eye, by the rule that anything under 9.5 says why:

| Part | Now | What holds it back |
| --- | --- | --- |
| The play: two runs, the lights, the brand's name in the sky | 9.6 | No sound |
| A store pressed: its own city, its permits as lights, the sign coming on | 9.6 | |
| Their own stores, pasted in | 9.6 | |
| The numbers | 9.5 | Two in three times are nobody's published ones, and count as 30 days. Each says which it is |
| On a phone | 9.5 | Drawn in software here; how fast it runs on a real one hasn't been measured |
| From there into the app: a link a store, made in one press, and the franchisee in before it pays | 9.5 | No headquarters has used it yet. The price when headquarters pays for everybody, from $25,000 a year, is for the founder to keep or drop: `/pricing` says everybody pays the same |
| Headquarters' own screen | 9.6 | How fast it runs on a real phone hasn't been measured |

**Headquarters' own screen is the same night** (`src/HqNight.tsx`, `src/hq/night.ts`). The first version of it was a list and a row of zeros, an 8 beside the page that led there. Now its own stores
stand on the same country: cold until a franchisee joins, lit as far as its licenses are in hand, whole when it's open. The brand's name over them is made of lamps, and as much of it is lit as there is in hand
of everything, so every approval anywhere lights a little more of it. What came on since headquarters last looked comes on again in front of it. Under it, one line: how many are open, what waiting costs by the
brand's own numbers, and which is next by its own plan. Without 3D, the words say all of it.

Not claimed anywhere on it: a date, an approval rate, a customer, or that permits are the whole of the wait.
