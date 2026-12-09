# Sales playbook: quoting Placetta

One page for a new hire. Prices are in `src/pricing.ts` and `docs/PRICING.md`; the research behind every comparison is
in `docs/PRICING-RESEARCH.md`. Never quote a number that isn't on this page.

## The prices, from memory

**$149 a store a month, billed yearly ($179 month to month). New licenses are priced by how hard they are (the price
ladder, 2026-12-09): $149 a new license, $999 a complex one, $2,500 a major one, $5,000 a health or care one, and a
regulated one quoted from $10,000 a state. $99 a renewal the plan doesn't cover. The plan preview is free. Government
fees at cost.**

- **When a $149 or $999 license is charged** (the founder's decision of 2026-10-28, `src/pricing.ts`): approving a
  filing saves the owner's card with Stripe and charges nothing that day. It's charged when the agency approves it, or
  turns it down for a reason that isn't Placetta's mistake (zoning, not eligible by law, wrong or incomplete information
  from the business, or the business withdrew it). Turned down because of a Placetta mistake: nothing is charged.
- **When a $2,500 or $5,000 license is charged:** when the owner approves the filing. Turned down because of a Placetta
  mistake, it's refunded in full; turned down for any other reason, it isn't. A protest or a hearing is quoted
  separately.
- **A regulated license** (money transmission, lending, gaming, cannabis) is never priced online. The team quotes it
  state by state, from $10,000 a state, and nothing is charged until the owner accepts the quote.

- The **store plan** ($1,788 a store a year) covers tracking every license and renewal date, renewal monitoring,
  rule-change alerts, the document vault, Odelia for the whole team, and every renewal Odelia files on her own.
- **10 or more stores on the plan:** every $149 and $999 license is included too. A major or a health and care license
  is still charged. This is the plan to lead with for chains.
- **A brand agreement:** one yearly agreement for every store of a brand or franchise, from $25,000 a year, by demo and an
  order form both sides sign. The founder sets each one.

## How to quote

1. **Start with the free plan preview.** Ask for the business type and the city, and have the prospect make the plan
   (about a minute). It lists every license, its agency, the agency's fee and the timeline. Quote from that list, not
   from memory.
2. **Count the new licenses.** Each is $149 unless it's on the ladder below. Anything staff earn themselves (food
   handler cards, food manager certificates) and inspections inside a permit are tracked free. The plan preview and the
   app price every row the same way, so read the price off the plan.
3. **Add the store plan:** $1,788 a store a year.
4. **Say the government fees separately,** from the plan, at cost. Never fold them into Placetta's price.

Worked example (Placetta's own plan for a restaurant in San José): 9 licenses × $149 + a food facility plan check at
$999 + the building permit for the tenant improvement at $2,500 = **$4,840 to open**, plus **$1,788** for the first
year of the store plan, plus agency fees at cost.

## The ladder (fixed; `src/pricing.ts`, LADDER)

1. **$999, complex** (charged when the agency decides): an import permit, a health or food facility plan check, an FDA
   drug or device registration, a TTB or FinCEN registration, a massage, tattoo, lodging, veterinary or seller of
   travel license.
2. **$2,500, major** (paid when the owner approves the filing): a liquor or other alcohol license, a building permit or
   building plan review, a licensed trade (firearms dealer, car dealer, pawnbroker, contractor, real estate broker,
   security company, household goods mover, employment agency, funeral home, distilled spirits plant).
3. **$5,000, health and care** (paid when the owner approves the filing): a pharmacy license, a DEA registration, a
   child care license, a care home, home care or clinic license.
4. **Quoted, from $10,000 a state, regulated:** a state money transmitter license, lending, gaming, cannabis.

Everything else is $149. If you think something else is hard, raise it with the founder; don't quote a different
price.

## Renewals

- On the store plan, every renewal Odelia files on her own is included.
- A renewal that needs our team (a wet signature, mail only, an in-person visit) or for a store without the plan is
  $99. Odelia starts it 60 days before it's due; the owner approves it with one tap and it's charged then, never before.

## When to offer the store plan for chains

- **10 or more stores:** always lead with it. Every store at $149 a month, every $149 and $999 license included. Show
  the math: three restaurant openings a year are 27 licenses at $149 and 3 plan checks at $999, $6,990 at list price,
  all included. Their building permits are still $2,500 each.
- **2 to 9 stores:** the store plan for every store, new licenses on the ladder. Tell them that at 10 stores every $149
  and $999 license is included.
- **A brand with many stores or franchisees:** offer the brand agreement, from $25,000 a year. Book a demo; the founder
  writes the order form.
- **Franchisors:** each franchisee usually pays for its own stores; headquarters sees every store.

## Rules

- **No discounts.** No promotion codes, no multi-year discounts, no "first license free". If a prospect needs a
  different deal, the founder decides, in writing.
- **Agency fees at cost.** Never mark them up, never estimate one the agency doesn't publish; say "the agency sets it,
  and Odelia confirms it before you pay".
- **Every charge is shown before approval** and nothing is charged without it. Say this in every call.
- **No promises about dates or outcomes.** Timelines are estimates. Don't offer an open-by-date guarantee or a lapse
  guarantee: neither is part of the store plan.
- **Customers from before October 2026 keep their plans.** Don't move them; point them to Settings, Billing.

## Objections, and the answer

| They say | You say | Source |
| --- | --- | --- |
| "Too expensive." | "A permit expediter charges $2,000 to $7,500 to open one restaurant, before agency fees, in one city, and stops on opening day. A typical restaurant opening on Placetta is $4,840, every license priced before you approve it, and nothing for one turned down because of our mistake." | PermitPlace |
| "My lawyer or a filing service does this for $99." | "$99 services sell a list of the licenses you need; LegalZoom's $99 a year is a requirements summary and alerts, filing fees extra. Our plan preview gives you that list free, and $149 files the license and tracks it to a decision, charged when the agency decides." | Startup Savant |
| "Harbor Compliance is cheaper." | "Harbor charges $100 to $175 a state for an annual report and from $299 for a foreign qualification, and quotes license work. Our $149 is under that, with the license filed and tracked, in English or Chinese." | Ecommerce Paradise |
| "Why $149 a month if I only renew once a year?" | "Northwest charges $125 a year a state just to be your registered agent, TaxJar $50 to $55 a sales tax return. The plan watches every license at every store, files the renewals Odelia can on her own, and keeps the documents an inspector asks for." | ZenBusiness, TaxJar |
| "What's it worth?" | "One lapse that closes a store costs about $4,100 a day in sales at the average US outlet. Two weeks closed is about 30 times a year of the plan." Never say "30 to 50x ROI" as a typical result. | National Restaurant Association; `docs/PRICING-RESEARCH.md` |
| "Can I just pay when I need something?" | "Yes: the plan preview is free, a new license is $149, charged when the agency decides, and a renewal is $99 when you approve it. The plan adds the monitoring and the renewals Odelia files on her own." | |
| "Why is a liquor license $2,500?" | "It's a major license, one of the filings that take the most work. You pay it when you approve the filing, and if it's turned down because of our mistake, you get it all back." | |
| "Do you take a cut of agency fees?" | "No. Government fees are at cost, paid to the agency." | |
