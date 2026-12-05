# Pricing research

Why customers pay, and how 17 companies price and anchor. Gathered on 2026-10-22 for the move to the simple
per-license model (`docs/PRICING.md`). Every price is as published or reported on that date. Where a source is a
competitor or a vendor writing about itself, that is noted, because those sources lean.

Three official pages could not be read from this environment (the fetch was refused): devin.ai/pricing,
vanta.com/pricing and stripe.com/atlas. Their figures below come from Stripe's own docs, or from third parties, and are
marked as such.

## What matters for Placetta (the short version)

1. **The real alternative to a license filing costs $99 to $403 per filing, plus government fees, and nobody includes
   the government fee.** Harbor Compliance charges $100 to $175 per state for an annual report and from $299 per state
   for a foreign qualification. TaxJar charges $299 per state to register for sales tax. Avalara charges $403 per
   location. CorpNet charges $349 per address just to research licenses, and more to file. Placetta's $299 per license,
   filed, sits in the middle of that band, and below the ones that also do the filing.
2. **The expediter is the anchor that makes the price feel small.** PermitPlace puts a restaurant opening at $2,000 to
   $7,500 in expediter fees, before municipal fees, and a commercial tenant improvement at $2,000 to $10,000. A whole
   restaurant opening on Placetta, filed license by license, lands inside or below that range, and the expediter's
   number covers one city only.
3. **Renewals are priced around $100 everywhere.** Northwest Registered Agent renews at $125 a year a state, Harbor
   Compliance at $149, Stripe Atlas at $100, LegalZoom's license monitoring at $99 a year, Harbor's annual reports at
   $100 to $175. TaxJar's per-return fee is now $50 to $55 pay as you go (about $19 to $22 only on the prepaid
   unlimited bundle), not the $25 the brief assumed. $99 for a renewal, prepared and filed, is in line.
4. **Agents are sold as work done, not seats, and anchored against a person's time.** Devin sells "working time, not
   access licenses" (about 15 minutes per ACU) and points to 20x savings against engineer time. OpenAI bundles Dots
   into Pro so the agent "costs nothing extra". Perplexity puts Computer only in the $200 Max plan. The lesson: price
   the outcome (a license filed), and show the human alternative next to it.
5. **One plan is marked as the default, and a much bigger one sits beside it.** Grok labels SuperGrok "Most popular" at
   $30 next to Heavy at $300; Claude, ChatGPT and Perplexity put a $100 to $200 tier next to a $20 one. Annual billing
   is shown as a 15 to 17% saving (Grok, Perplexity, Claude Pro, Avalara). A free tier is the entry point almost
   everywhere in consumer AI; in compliance it's rare (Vanta, Avalara and LicenseLogix are quote-only), which makes free
   tracking and a free plan preview a real difference.

## 2026-12-05: how the AI services leaders charge, and what Placetta copies (the founder's list)

The founder asked (Dec 4): "Help me copy business model of abridge.com, sierra.ai, grok bot, anthropic agent, openai
dots, harvey.ai, legora.com, and the most successful ai services companies. Should we do monthly subscription or per
license and upsell based on other services charge. We are already so much cheaper than all the other platforms."
Read Dec 4 and 5. A † marks a figure from a third party or a competitor that the company hasn't confirmed.

| Company | How it charges | Source |
| --- | --- | --- |
| Sierra (customer service agents) | Per outcome: a resolved conversation, a saved cancellation, an upsell. "If a case needs to be escalated, in most cases, there's no charge." No public price list; the price per outcome is negotiated; reported from about $150,000 a year † | [Sierra](https://sierra.ai/jp/blog/outcome-based-pricing-for-ai-agents), [Markaicode, Nov 2026](https://markaicode.com/pricing/sierra-pricing/) |
| Intercom Fin | $0.99 per resolution, only when the customer confirms it resolved; the platform itself still by the seat. Seats were ruled out because Fin shrinks the team that pays them | [Stripe case study](https://stripe.com/customers/intercom-pricing) |
| Legora (legal) | Professional, self-serve: $450 a seat a month with 500 credits pooled, top-ups from $1.20 a credit, a 14-day trial, yearly saves $900. Enterprise: custom annual agreement. Since Jun 23, 2026, Agent Pro is consumption-priced: customers "only pay for the work Agent Pro delivers" | [Legora pricing](https://legora.com/g-w/pricing), [Legora, Jun 2026](https://legora.com/blog/consumption-based-pricing) |
| Harvey (legal) | Enterprise only, per seat, annual commitments with seat minimums, unlimited use within a seat; reported $1,000 to $1,200 a seat a year (2024) and up to $12,000+ (2026) †; the CEO announced a move toward outcome pricing in Nov 2025 | [Metronome pricing index](https://metronome.com/pricing-index/harvey) |
| Abridge (clinical notes) | Sales-only. A per-clinician annual license (reported about $2,500 a clinician a year †), and since Jul 22, 2026 an unlimited system-wide agreement that "decouples price from headcount". About $100M ARR by May 2025 † | [UsagePricing](https://www.usagepricing.com/blueprint/activity/abridge-2026-07-22-unlimited-enterprise-agreement), [Sacra](https://sacra.com/c/abridge/) |
| OpenAI Dots | Not sold alone: the first dot is included in Pro ($100, $200, $500 a month) and Business Premium ($125 a seat monthly) | [Implicator](https://www.implicator.ai/openai-500-chatgpt-tier-dots-paid-plans.md) |
| Grok Bot (xAI) | Included in the paid Grok and Cursor plans, with its own usage meter; past the allowance, billed at the model's token rates † | [Grok](https://grok.com/news/grok-bot-more-plans), [eesel, Nov 2026](https://www.eesel.ai/blog/grok-bot-pricing) |
| Anthropic (Claude's agents) | Subscriptions (Pro, Max) plus, since Jun 15, 2026, agent and programmatic use on a separate monthly credit at API rates; the Enterprise seat no longer bundles any tokens (from Feb 2026); Claude Tag on Team and Enterprise is billed as usage | [InfoWorld](https://www.infoworld.com/article/4171274/anthropic-puts-claude-agents-on-a-meter-across-its-subscriptions.html), [The Register](https://www.theregister.com/2026/04/16/anthropic_ejects_bundled_tokens_enterprise/), [eesel](https://www.eesel.ai/blog/claude-tag-pricing) |

What they have in common: an agent that does a person's work is paid for the work it delivers (Sierra, Fin, Legora's
Agent Pro, Harvey's stated direction), on top of a recurring base for staying with the customer (Intercom's seats,
Legora's seats, the subscriptions OpenAI, xAI and Anthropic bundle their agents into), with a usage meter for heavy
work, and one annual agreement for the biggest accounts (Abridge's system-wide agreement, Harvey's and Legora's
Enterprise). None of them asks a new customer to buy the plan before the agent has done any work for them: Legora gives
14 days, Sierra and Fin charge nothing until an outcome, Abridge sold pilots before system-wide licenses, and Claude,
ChatGPT and Grok each have a free tier to start on.

"We are already so much cheaper": against the people who do the work, yes. A restaurant's licenses on Placetta are
$149 each when approved, $999 for liquor, plan review or an import permit; an expediter is $2,000 to $7,500 for one
opening in one city, before municipal fees (Permit expediters, below). Against tools that only list the licenses, no:
LegalZoom's package is $99 a year and Harbor's software $399 to $799 a year, and neither files. Price is not what is
holding Placetta back: on Dec 5 production had 8 sign-ups ever, 0 paying stores and 0 filings.

### Proposed (Dec 5, waiting on the founder; nothing changed in the product)

Keep every price. Change when the subscription starts, and finish the two engines that aren't built:

1. Starting: the plan preview stays free. To have Odelia file, the owner saves a card (Stripe's setup, as now) and pays
   $149 a license, $999 a complex one, only when the agency approves (Sierra, Fin, Legora Agent Pro). "Paid customers
   only" becomes "a card before any work, a charge on every outcome", in place of the plan before any work.
2. Recurring: the store plan ($1,788 a year, or $179 a month) is offered when the first license is approved, and is
   what keeps the store open after (renewals filed, alerts, the vault, Odelia for the team): Abridge's and Harvey's
   annual license, sold after the work has proven itself, as REVENUE.md's rule says ("every licence sale must end in a
   subscription offer").
3. Chains: ten or more stores sign one annual per-location agreement with every new license included, sold by demo
   (Abridge's system-wide agreement, Harvey's and Legora's Enterprise). It exists in the price list; it needs a
   contract and a minimum.
4. Upsells, each priced on what the alternative charges and charged on completion: complex and money licences
   (custom quotes where the government fee is five figures), renewals outside the plan ($99), and the filings around
   an opening (formation, EIN, sales tax and payroll registrations, the registered agent); then partner commissions
   (insurance, POS, payments, banking), REVENUE.md engine 4, which isn't built.
5. A usage meter only past fair use (the $49 Odelia pack), as OpenAI, xAI and Anthropic meter agents.

## Company by company

### Devin (Cognition), AI software engineer

- **Prices.** Core: pay as you go from $20, $2.25 per ACU, up to 10 concurrent sessions. Team: $500 a month with 250
  ACUs at $2.00 each, unlimited sessions. Enterprise: custom (VPC, SSO, dedicated team). One ACU is about 15 minutes of
  active work; idle time isn't billed. Seats are unlimited on every plan. ([Pensero, Apr 2026](https://pensero.ai/blog/devin-pricing); the official page, devin.ai/pricing, could not be fetched)
- **Anchoring.** A volume discount (Team's ACU is 11% cheaper than Core's) pulls teams up a tier. The value story is
  against engineer time: Nubank's case is cited as 20x cheaper than human engineering on the delegated work.
- **Why customers pay.** Work done in parallel (an 18-month migration finished in weeks), on well-defined, repetitive
  tasks: migrations, dependency updates, tests. Pensero sells a competing product, so its framing may lean.

### Alven, AI property manager

- **Prices.** Not published. Alven is a London B2B SaaS startup building "an AI employee" for property management
  across the resident journey, from move-in to move-out, with about $1.5M raised. ([Nordic9](https://nordic9.com/companies/alven-ai))
- **How the category prices.** AI property management is sold mostly per unit a month, with tiers by portfolio size,
  enterprise flat fees above about 1,000 units, and transaction fees on top. Value is framed as staff time avoided:
  15 to 25% lower operating costs and a 12 to 18 month payback. ([EliseAI, vendor](https://eliseai.com/blog/ai-property-management-software-costs))
- **Why customers pay.** To replace leasing and maintenance coordination work with an always-on agent. The "AI
  employee" label is itself the anchor: a salary, not a software line.

### OpenAI: ChatGPT agent and Dots

- **ChatGPT agent.** Included in Plus ($20 a month, 40 agent tasks a month) and Pro ($200, 400 tasks); Team gets 40 per
  user and can buy more. Only messages that move the agent forward count. ([Chalk Talk AI](https://chalktalkai.substack.com/p/chatgpt-agent-openais-new-virtual), [PricePerToken](https://pricepertoken.com/subscriptions/chatgpt))
- **Dots (always-on agents).** Not sold on their own: "Your first dot is included in your Pro or Business Premium plan
  at no extra cost." Pro comes at $100, $200 and a new $500 tier; Business Premium is $100 a user a month billed yearly
  ($125 monthly). Free, Go ($8) and Plus ($20) have no dot. ([eesel](https://www.eesel.ai/blog/openai-dots-pricing), [Bloomberg Tax](https://news.bloombergtax.com/private-equity/openai-unveils-always-on-ai-agent-dots-new-500-paid-tier))
- **Anchoring.** Bundling: the agent is "free" inside a plan people already want. Annual billing is a 20% saving on
  Business seats. The $500 tier makes $200 look moderate.
- **Why customers pay.** They want Pro for other reasons (Codex, deep research), and the agent comes with it; in the EU
  and UK, Business Premium is the only way in.

### Grok (SuperGrok)

- **Prices.** Free; SuperGrok Lite $10 a month; SuperGrok $30 ($300 a year); SuperGrok Plus $100; SuperGrok Heavy $300
  ($3,000 a year); Business $30 a seat. ([AI Toolbox](https://www.ai-toolbox.co/grok-models/grok-pricing-plans-api-2026), [CloudZero](https://www.cloudzero.com/blog/grok-pricing/))
- **Anchoring.** SuperGrok is labeled "Most popular". Heavy at 10x the price is mainly a usage upgrade, so it exists to
  make $30 look reasonable. Annual billing saves about 17%. A free tier with capped usage is the entry point.
- **Why customers pay.** Daily users who hit the free caps; heavy users who live in it all day.

### Perplexity (Pro, Max, Comet, Computer)

- **Prices.** Free (about 5 Pro searches a day); Pro $20 a month or $200 a year (about 17% off); Max $200 a month or
  $2,000 a year; Enterprise Max $325 a seat. Computer is only in Max, with 10,000 credits a month; auto-refill is off by
  default with a $200 cap the person sets. Comet Plus comes with Pro. ([PricePerToken](https://pricepertoken.com/subscriptions/perplexity), [SentiSight](https://www.sentisight.ai/how-much-perplexity-computer-cost/))
- **Anchoring.** Pro is the default paid tier; Max is for "power researchers who hit Pro ceilings". The agent
  (Computer) is the reason to step up 10x. Spending past the plan only happens under a cap the person chose.
- **Why customers pay.** One managed place that routes work across many models, with no setup.

### Claude (Pro and Max)

- **Prices.** Free; Pro $17 a month billed yearly ($200) or $20 monthly; Max from $100 a month (5x Pro's usage) or $200
  (20x). ([Claude pricing](https://claude.com/pricing))
- **Anchoring.** Max is "everything in Pro, plus" more usage, framed as a multiple of Pro (5x, 20x), "for people who
  work with Claude all day". Pro shows its yearly saving. No "most popular" badge.
- **Why customers pay.** Usage headroom for daily work, and priority at busy times.

### Vanta (compliance automation)

- **Prices.** No public rate card; every direct sale is a quote. On AWS Marketplace, for 1 to 20 employees, a year:
  Essentials $14,000, Plus $21,500, Professional $23,000. Observed contracts run $7,500 to $57,207 a year, median
  $20,000 (Vendr, 374 purchases). Add-on modules $6,000 to $22,250. ([SOC 2 Auditors](https://soc2auditors.org/insights/vanta-pricing/); vanta.com/pricing could not be fetched)
- **Anchoring.** Sold as total first-year cost: the platform plus a CPA audit (about $9,000), roughly $23,000 before
  scoping. Tiers step up by questionnaires included.
- **Why customers pay.** A SOC 2 report unblocks enterprise deals. The buyer pays to close revenue, not for software.

### Stripe Atlas

- **Prices.** $500 once: a Delaware C corporation or LLC, the EIN, and the first year of registered agent. Then $100
  a year for the registered agent. ([Stripe docs](https://docs.stripe.com/atlas/how-atlas-works))
- **Anchoring.** One flat price for everything a founder needs on day one, with the renewal small and stated up front.
  Partner credits make the $500 feel free.
- **Why customers pay.** Speed and certainty: a company that can take payments and open a bank account, without a
  lawyer.

### Northwest Registered Agent

- **Prices.** LLC formation $39 plus state fees, with the first year of registered agent included; then $125 a year a
  state. Annual report service $100 plus state fees. ([ZenBusiness, a competitor](https://www.zenbusiness.com/northwest-registered-agent-llc-service-review/))
- **Anchoring.** A very low entry price ($39), with the recurring $125 doing the earning. "Keeps the upsells to a
  minimum" is part of the pitch.
- **Why customers pay.** Privacy (their address, not yours, on public records), local people, no data sold.

### Harbor Compliance

- **Prices.** Registered agent $99 the first year, then $149 a year (two years $198, three $297); annual report filing
  $100 to $175 per state plus state fees; foreign qualification and amendments from $299 per state plus state fees;
  software suite (Entity, License, Tax Manager) $399 to $799 a year; business license research and management by
  quote. Government fees are always on top. ([Ecommerce Paradise](https://ecommerceparadise.com/harbor-compliance-pricing-2026/))
- **Anchoring.** A cheap first year on the registered agent, multi-year prepay, and up to 10% off for multi-state.
  License work is quote-only, which makes it hard to compare.
- **Why customers pay.** One vendor for every state's filings and deadlines, so nothing lapses.

### LicenseLogix (Wolters Kluwer CT Corporation)

- **Prices.** Not published; "request a free quote". Charged per transaction (research, filing, renewal), for 800+
  corporate customers. Resellers such as Harvard Business Services send buyers to LicenseLogix for the quote.
  ([Business Wire, 2021 acquisition](https://www.businesswire.com/news/home/20211029005475/en), [Delaware Inc.](https://delawareinc.com/ourservices/business-licenses))
- **Anchoring.** None public: a quote, sold through CT Corporation's enterprise relationship.
- **Why customers pay.** Licenses renew on their own schedules in thousands of jurisdictions; one firm tracks and files
  all of them.

### LegalZoom (and its peers)

- **Prices.** Business license package $99 a year: a requirements summary, notifications, a dashboard and support.
  Filing fees extra. Peers: Swyft Filings $99 (specialists help complete forms), Bizee $99 (research and forms, no
  completion), CorpNet $349 for one address plus $79 per extra address (research only; filing costs more),
  MyCompanyWorks $99 (a wizard; hands-on help is the $399 concierge). ([Startup Savant](https://startupsavant.com/best-business-license-services))
- **Anchoring.** $99 is the category's entry price, and it buys a list, not filings.
- **Why customers pay.** Not knowing which licenses apply, and fear of missing one.

### Avalara and TaxJar (sales tax)

- **Avalara.** AvaTax Core $79 a state a month or $799 a year ("15% saving"); registration $403 per location; returns
  priced from estimated annual volume (not published); quote-based checkout. Median contract $16,898 a year (Vendr).
  ([Zamp, a competitor](https://zamp.com/article/avalara-pricing))
- **TaxJar.** Starter from $39 a month, Professional from $99, rising with order volume; AutoFile $50 a return
  (Starter) or $55 (Professional) pay as you go, $45 to $50 in prepaid bundles of 25 to 100, about $19 to $22 on the
  unlimited bundle; 2 or 4 free filings a year included; registration $299 a state. ([TaxJar support](https://support.taxjar.com/article/409-how-much-does-autofile-cost), [Zamp](https://zamp.com/article/taxjar-pricing))
- **Anchoring.** Annual billing discounts, prepaid bundles, and included free filings. The surprise is the per-return
  and registration fees, which drive the real total.
- **Why customers pay.** Thousands of jurisdictions, filed on time, without a person counting nexus.

### Toast (restaurant point of sale)

- **Prices.** Starter Kit $0 a month; Point of Sale from $69 a month; Build Your Own quoted. $0 upfront hardware for 1 to
  2 terminals in exchange for a higher card rate (3.09% to 3.69% + $0.15, versus 2.49% + $0.15). Kits $1,113 to $1,454.
  Two to three year contracts. ([NerdWallet](https://www.nerdwallet.com/business/software/reviews/toast-pos))
- **Anchoring.** A $0 entry point, with the margin moved into per-transaction fees.
- **Why customers pay.** One system for the whole restaurant, built to survive a kitchen, with support at all hours.
  Most worth it for multi-location operators.

### Gusto (payroll)

- **Prices.** Simple $49 a month + $6 a person; Plus $80 + $12; Premium $180 + $22; Contractor Only $35 + $6 (base fee
  waived for six months). Free setup, no contract. ([Hire in South](https://www.hireinsouth.com/post/gusto-pricing), [SpotSaaS](https://www.spotsaas.com/blog/gusto-pricing))
- **Anchoring.** A base fee plus a per-person fee, three good-better-best tiers, and unlimited payroll runs at no extra
  fee.
- **Why customers pay.** Payroll taxes calculated and filed automatically, so the owner never files them by hand.

### Jolt (restaurant operations and food safety)

- **Prices.** From about $89.99 a month (listed starting price; not stated whether per location); products sold alone or
  in bundles, priced through sales. ([Software Advice](https://www.softwareadvice.com/logbook/jolt-profile/))
- **Anchoring.** Bundle discounts; a free trial.
- **Why customers pay.** Checklists, temperature logs and date labels that keep every store ready for a health
  inspection, with one view across locations. Reviewers warn about contract lock-in.

### Permit expediters

- **Prices.** Restaurant or food service $2,000 to $7,500 per opening, before municipal fees; commercial single site
  $1,500 to $5,000; commercial tenant improvement $2,000 to $10,000; multi-site rollouts $1,000 to $3,500 per location;
  municipal fees on top, $200 to $5,000+. Hourly billing for complex jobs; retainers for large portfolios.
  ([PermitPlace](https://permitplace.com/permit-expediter-cost-guide/)) In New York City, $50 to $250 an hour
  ([PermitFlow](https://www.permitflow.com/blog/nyc-permit-expediter), already cited on the landing page).
- **Anchoring.** Quoted per job, so the buyer compares against the cost of a late opening (rent with no sales).
- **Why customers pay.** Speed: someone who knows the building department, and a lower risk of a rejected submission.
  The work usually ends on opening day, and each city is a new firm.

## What this means for each of the founder's numbers

The founder's first model was per license with free tracking and $149 a store only for 10+ stores. His update the same
day made the $149 store plan the main subscription for every store, with new licenses priced on top. Both are checked
here; the second is what shipped.

| Founder's number | The real alternatives | Verdict |
| --- | --- | --- |
| Store plan: $149 a store a month, billed yearly ($1,788). Tracking, renewal monitoring, alerts, the document vault, Odelia's chat, and renewals Odelia files on her own | Harbor's software alone (no filings) $399 to $799 a year; Harbor's registered agent $149 a year a state; TaxJar Starter from $39 a month plus $50 a return; Jolt from about $90 a month for food-safety checklists; LegalZoom $99 a year for a license list and alerts | In line for what it includes, and the same $149 the old Essentials plan charged, so no customer sees a jump. Keep |
| A new license, filed: $299 | Harbor $100 to $175 (annual reports) and from $299 (foreign qualification), TaxJar registration $299, Avalara registration $403, CorpNet $349 for research only, LegalZoom $99 for a list only | In line. Keep $299 |
| Complex license (liquor, building plan review, import permits): $999 | Expediters $2,000 to $7,500 per restaurant, $2,000 to $10,000 per tenant improvement | Well below the alternative. Keep $999 |
| A renewal the plan doesn't include (needs the team, or a store without the plan): $99 | Northwest $125 a year a state, Harbor $149 and $100 to $175, Atlas $100, LegalZoom $99, TaxJar $50 to $55 a return | In line. Keep $99 |
| Free entry point | Free tiers are standard in AI (Grok, Perplexity, ChatGPT, Claude) and rare in compliance (Vanta, Avalara, LicenseLogix are quote-only) | The plan preview stays free. Tracking moved into the store plan with the founder's update |
| 10+ stores on the plan: every new license included | Multi-site expediting $1,000 to $3,500 per location per opening | An anchor for chains. Watch the margin on chains that open many stores at once (docs/PRICING.md) |
| Government fees at cost | Every company above passes them through, none includes them | Keep |

## The value case for $149 a store a month

The founder asked for a 30 to 50x value case: $53,640 to $89,400 of value a store a year against the plan's $1,788.
Only sourced numbers are used below, and every derived figure says how it was derived. The honest result: **the
typical year is worth a few times the price; 30 to 50x is what one avoided closure is worth, not what an average year
returns.** Sell it as insurance against a lapse, and don't claim 30 to 50x as a typical saving.

### The inputs

| Input | Number | Source |
| --- | --- | --- |
| A US restaurant or foodservice outlet's sales, average | about $1.5 million a year, about $4,100 a day (derived: $1.5 trillion of 2025 sales across "more than 1 million" outlets, so this is an upper bound) | [National Restaurant Association, Feb 2025](https://restaurant.org/research-and-media/media/press-releases/restaurant-industry-poised-for-growth-in-2025-industry-expected-to-employ-15-9-million-people-and-r/) |
| Operating after a health permit is suspended | fines of up to $500 a day (El Dorado County, CA) | [CBS Sacramento](https://www.cbsnews.com/sacramento/news/el-dorado-county-restaurants-health-permits-stay-open/) |
| A late city business tax renewal | 25% penalty the day after it's due, another 25% a month later, plus 1.5% interest a month (San José, CA) | [City of San José](https://www.sanjoseca.gov/your-government/departments-offices/finance/business-tax-registration/pay-business-tax) |
| Time a small business spends on regulatory compliance | 735 hours in 2024 (Canada, all regulation, not licenses alone) | [CFIB via Lexpert](https://www.lexpert.ca/news/litigation-law/small-businesses-lose-a-month-each-year-to-red-tape-canadian-federation-of-independent-business/390941) |
| What that time costs | $38.81 an hour, the median compliance officer, May 2025 | [BLS](https://www.bls.gov/ooh/business-and-financial/compliance-officers.htm) |
| How long a permit phase runs, and what a late one costs | 3 to 6 months for a new restaurant; a Sacramento restaurant waited 8 months against a plan of 2 | DoorDash Merchants and the San Francisco Chronicle, both already cited on the landing page |

### The case, a store a year

| Value | How it's worked out | Amount | Multiple of $1,788 |
| --- | --- | --- | --- |
| Hours saved | Assumption, not sourced: licenses and renewals are 10% of the 735 compliance hours, 73.5 hours, at $38.81 | about $2,850 | 1.6x |
| A late business tax renewal avoided | San José's 50% penalty on a business tax bill; on a $1,000 bill (an illustrative amount, not a typical one) | $500 | 0.3x |
| A week of operating on a suspended health permit avoided | $500 a day for 7 days, where the county fines rather than closes | $3,500 | 2x |
| One day closed avoided | The average outlet's sales for a day (revenue, not profit) | about $4,100 | 2.3x |
| 13 days closed avoided | The same, for 13 days | about $53,400 | 30x |
| 22 days closed avoided | The same, for 22 days | about $90,400 | 50x |

Reading it honestly:

- **A typical year with no lapse** returns the hours and the avoided late penalties: about 2x on these numbers. That is
  the same value story Gusto and TaxJar tell (filings done without the owner), and it is enough to justify $149 next
  to the alternatives above.
- **30x is two weeks closed; 50x is three.** Revenue is not profit, and the average outlet number is an upper bound.
  The claim that holds up: "one lapse that closes a store for two weeks costs about 30 times a year of the plan."
- **What not to say.** No "30 to 50x ROI", no "saves $50,000 a year", no number for fines avoided unless it's the
  customer's own city and its published penalty. The landing page uses the expediter anchor (sourced) and the typical
  opening (from Placetta's own plan), not this table.
