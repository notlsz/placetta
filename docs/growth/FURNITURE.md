# Selling to furniture makers entering the US

Who buys, what the product covers for them, and where to find them. Read before any furniture outreach, and add what
you learn to the log at the bottom.

## Who buys, and what to say

- **Not procurement.** Procurement buys equipment, ingredients and supplies; permits come out of the store-opening or
  construction budget. In a large company procurement appears after the development team says yes, to set Placetta up
  as a vendor (insurance, tax forms, contract). Starting there adds weeks and reaches no one who owns the opening date.
- **The development head** (store openings, or the plant project). Their cost is an opening that slips: rent paid on a
  site that can't trade, sales not made. Lead with "your openings won't slip because of permits", not the price per
  licence.
- **Legal and compliance**, second, where a licence is regulated (liquor for a tea or food brand; for a furniture plant,
  air permits and land ownership). At Chagee, the head of legal and compliance is a second way in if their teahouses add
  alcohol or another regulated line.

## What the product covers for a furniture maker (as of 2026-12-09)

| Stage | Covered | Source in the code |
|---|---|---|
| Importing finished goods | Importer number (CBP 5106), the bond and ISF, Section 301 and 232, the A-570-890 antidumping order on Chinese wooden bedroom furniture, UFLPA proof, APHIS's wood declaration, TSCA Title VI | `src/forms/furniture.ts`, `src/forms/kinds.ts` |
| Importing in a foreign company's own name | CTPAT for a foreign importer of record from January 5, 2027 | `us-foreign-ior-ctpat` |
| Selling in California | BHGS licences, the law label, TB 117-2013, Proposition 65, CARB's composite wood label | `src/forms/furniture.ts`, `ca-carb-composite` |
| Building a plant | Air permit before the finishing line goes in and industrial stormwater coverage, in California (South Coast AQMD, the IGP), Texas (the MSGP), North Carolina (DAQ, NCG180000 for furniture plants), Mississippi, Indiana, Georgia, Tennessee, Virginia (DEQ's NSR permit, the VAR05 registration 60 days ahead), Pennsylvania (DEP's plan approval, PAG-03), Ohio (the PTIO, the industrial stormwater NOI) and Michigan (EGLE's permit to install, industrial stormwater with a certified operator); California's hazardous materials business plan; OSHA's injury records (Form 300A online each year from 20 people) and its wood dust rules | `src/forms/sectors.ts`, `osha-injury-records`, `osha-wood-dust` |
| Buying or leasing land | CFIUS real estate review near military sites, Florida's 692.204, Texas's S.B. 17 | `us-cfius-land`, `fl-land-china`, `tx-land-sb17` |

A "furniture factory" or "furniture plant" gets the plant's filings; a "furniture brand" or "furniture manufacturer"
without a plant word does not, because a brand often contracts its production (fixed Dec 9: until then a furniture
factory got none of the plant filings).

A furniture case study is live (Dec 9): Blankspace, a custom furniture company in the San Francisco Bay
Area (not the founder's company), at /customers/blankspace/, with its California plan (the BHGS licence, the seller's permit, the law label, the
flame retardant statement, Proposition 65, the federal flammability label, the TSCA Title VI label and the FTC's ship
dates), each from an official page. The page, its card and /more.html say whose company it is. A furniture customer's
own story replaces or joins it when there is one.

Still missing, as of 2026-12-09:
- A furniture customer's own case study (Blankspace is the founder's company, and says so).
- Plant air and stormwater permits in Wisconsin and the remaining states. Where a state isn't covered, a plant's plan
  has no air or stormwater row at all, so the gap is silent.
- A plant's local building and fire permits outside the cities the guides cover, and state incentive programmes.

## Who to look at first

| Company | What it is doing in the US | Source |
|---|---|---|
| Man Wah (Hong Kong) | Bought Gainline Recline, parent of Southern Motion, Fusion Furniture, Recline Design, Cushion To Go and Premier Foam, in Pontotoc, Mississippi, for $32 million; says it wants to grow US production | [WTVA](https://www.wtva.com/news/chinese-company-purchases-southern-motion-fusion-furniture-and-more/article_735ad768-6ee3-48aa-864d-3c5d9244c465.html) |
| Sunon (Hangzhou) | Showrooms in Chicago and Dallas with two more planned, about $60 million of US revenue, a US research centre; calls a US factory "an imperative" with no plan yet (Nikkei Asia, March 28, 2026) | [KrASIA](https://www.kr-asia.com/chinese-furniture-maker-takes-on-us-incumbents-in-bid-to-expand-foothold) |

**A correction.** Zhejiang Kingsun Eco-Pack's $80.5 million plant in Robbinsville, Graham County, North Carolina
(subsidiary Eco King Solutions, 515 jobs, announced July 22, 2025) makes disposable paper tableware, not furniture. It
was cited as a furniture example on Dec 7; it isn't one. It is still the kind of plant project the plant filings serve
([NC Governor](https://governor.nc.gov/news/press-releases/2025/07/22/governor-stein-announces-515-new-jobs-western-nc-manufacturer-selects-graham-county)).

## Where these buyers are

Canton Fair and CIFF in Guangzhou, High Point Market in North Carolina, the Taiwan and Hong Kong furniture trade
bodies, and customs brokers who handle furniture entries. None is a partner yet.

## Log

- 2026-12-09: plant filings now reach a furniture factory; NCG180000 and CARB's composite wood label added; two
  prospects found. No furniture customer or case study yet.
- 2026-12-09, later: air and stormwater permits for plants in Mississippi, Indiana, Georgia and Tennessee; OSHA's
  injury records and wood dust rules in a plant's plan.
- 2026-12-09, round 3: air and stormwater permits for plants in Virginia, Pennsylvania, Ohio and Michigan, each quoted
  from the state's own page (`va-air-permit`, `va-isw`, `pa-plan-approval`, `pa-pag03`, `oh-ptio`, `oh-isw`, `mi-pti`,
  `mi-isw`); the Blankspace case study. 2026-12-12: the founder says Blankspace is not his company; the customers card no longer
  calls it his own, and nothing on the site may say it is.
