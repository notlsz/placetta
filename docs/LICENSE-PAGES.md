# Every other license, by name (2026-12-26)

The forms library (`src/forms`, 1,482 filings) holds what most openings need, line by line. This holds the rest, as each
government lists them: **50,569 licenses in 96 files, one a state or country** (`site/data/licenses/<US-CA|GB|AU-WA|JP…>.json`).
Each has its name, who gives it and its official page; where the page or the list says so, also the sentence that states
the rule, the fee, how long it takes, what goes with it, the law that makes it, its PDF, and how many are filed a year.

The founder asked for it: "add 100,000x more licenses, permits in the current countries. Ensure she is capable of doing end
to end all of them. Start with ones that have highest demand." It went from 1,482 filings to 52,086: 35 times as many, not
100,000 times. More than half are Australian, because Australia publishes every council's; every US state has its own.

| Country | Licenses |
| --- | --- |
| Australia | 28,327 |
| United States | 14,387 |
| Japan | 2,758 |
| France | 1,146 |
| Brazil | 708 |
| China | 655 |
| United Kingdom | 576 |
| Singapore | 310 |
| Netherlands | 267 |
| Canada | 259 |
| Norway | 208 |
| Taiwan | 198 |
| Austria | 166 |
| Argentina | 99 |
| South Korea | 95 |
| Mexico | 77 |
| Finland | 63 |
| Germany | 59 |
| Belgium | 45 |
| New Zealand | 42 |
| Denmark | 31 |
| Sweden | 26 |
| Spain | 24 |
| South Africa | 20 |
| Saudi Arabia | 16 |
| India | 11 |
| Switzerland | 9 |
| Ireland | 9 |
| Malaysia | 7 |
| United Arab Emirates | 3 |
| Indonesia | 2 |
| Poland | 1 |
| Thailand | 1 |

## How one is carried to its end

1. **Found.** A customer names it, or Odelia sees it's missing: `find_official_forms` with `search`, or `license_rules` when the
   library has no answer, looks through the place's own files (`findPages` in `src/licenses/pages.ts`). Another city's is never
   offered. English finds Japanese, Chinese and Korean names, and the other way round.
2. **Read.** She opens its page first: fee, time, papers, who may apply. Nothing here says a business needs one; the page does.
3. **Prepared.** `prepare_application` with its `license_id` (`p:US-CA:…`) opens the filing with the lines its kind asks
   (`src/forms/asks.ts`): 54% are of a kind we know; the rest start from the ten lines every agency wants.
4. **Filled.** The agency's PDF box by box (`docs/NEW-FORMS.md`), or the button that types the answers on its page
   (`docs/PAID-WALK.md`).
5. **Sent and followed**, like any other filing: the owner approves, then a specialist or the owner sends it. What a business
   approved becomes the next one's template.

On the free plan (`/plan`), "Need another license?" is the same search (`src/site/any.ts`, a script that loads when somebody
reaches for the box). "Have Odelia get it" keeps the name for the first thing she is asked when the account opens.

## Highest demand first

The total says nothing about what a restaurant in Atlanta or a salon in Phoenix finds. So the thirty-one kinds people ask for most
(a business license, liquor, food, food trucks, sales tax, LLC, trade names, contractors, electricians, salons, massage, child care, tobacco,
short-term rentals, real estate, security, insurance, signs, tattoo, home health, trucking and the rest) are asked in the biggest
city of every state and in DC, of the forms library and these lists together, the way Odelia asks. The very first answer has to
be that license: **1,366 of 1,581**, and 2,307 of 2,601 asked the way people say it in Chinese. The first thirty kinds stood at
479 of 1,530 with 42,563 licenses on file (`npm run test:licenses` holds them at 1,355 and 87%). A restaurant's own food permit
comes first in every one of the 55 US cities with a free plan, in both languages; 46 of them showed a plan review, a staff card
or a factory's permit first. Of the 215 left, 40
are cannabis, and about 35 are trades and massage in states that give no license of their own. The rest are permits a city or
a county gives (signs, food trucks, short-term rentals, home kitchens): `npm run test:licenses -- --show` names each one.

- **United States, federal:** the 78 most requested, by the yearly count each agency gives the White House's paperwork office
  (reginfo.gov): passports 21.0 million, EIN 8.0 million, NPI 1.3 million, PTIN 1.2 million, FMCSA registration 1.0 million.
  Immigration forms are left out, though work permits alone are 5.2 million a year: preparing one for pay in California needs a
  $100,000 bond first (`NOT_SOLD` in `src/visas/sell.ts`).
- **Japan:** the government counts every procedure itself; they're sorted by it (vehicle registration 3.9 million, food imports
  2.4 million, qualified invoice issuers 0.3 million).
- **United States, states and cities:** the governments' own registers of the licenses they have given (open data, `registers.py`),
  asked one question each: how many of every kind in the past year, or in force today. No person's row is read. They say that
  Texas gave 8,518 beer and wine permits to stores and 8,251 mixed beverage permits in a year, New York 6,770 restaurant
  liquor licenses, Chicago 5,629 retail food licenses, and that California has 24,947 beer and wine licenses for eating places.
  2,113 licenses carry such a count, and it puts the common one first when a question fits several.
  Then 339 named by hand (`asked-most.txt`): trade names, contractors, salons, food trucks, home kitchens, tobacco, notaries, home
  health, signs. A "~" there means its site refuses this reader and the page was seen in a search.
- **Every state's occupations:** 9,500 licenses the states themselves gave the U.S. Department of Labor (`labor.py`), 7,784 of them new
  here, Michigan's, Arizona's, New Hampshire's, Alaska's and Kansas's among them, whose own sites refuse readers.
- **Elsewhere:** what a list leaves out and people ask for most is in `asked-world.txt`.

## Where each list comes from, and its terms

| Place | List | Terms |
| --- | --- | --- |
| United States | each agency's own pages (`sites-us.txt`), Oregon's License Directory, Minnesota's eLicensing index (names only), the Code of Federal Regulations (govinfo.gov bulk files) | public pages: a name, one sentence and a link |
| Every state's occupations | the License Finder's data (CareerOneStop, U.S. Department of Labor; data.widcenter.org, October 14, 2024), each address opened on December 26, 2026 | "available for download"; the source shows under the results. Only a government's address or a board's own that was read by eye (`boards.txt`) is kept: for some states the file names course sellers |
| New York (state and city), Illinois, Chicago, Connecticut, Texas, Delaware, Colorado, Denver, Washington, Pennsylvania, Vermont, Missouri, Washington DC, Las Vegas | their open registers, one count of each kind (`ASK` and `MAPS` in `registers.py`); the page is the agency's own for that kind | open data; counts only, never a person's row |
| New York City | the City's own guide for 17 kinds of business (nyc-business.nyc.gov), the Department of Consumer and Worker Protection's 43 checklists, the Health and Fire Departments' lists | public pages: a name, one sentence, the fee and a link |
| California | the alcohol licenses by type with the state's yearly count, the contractors' classes, the 31 boards of the Department of Consumer Affairs | public pages: a name, one sentence and a link |
| Florida | the state's own table of alcohol licenses, updated 2025, by hand (`florida-abt.txt`) | public document |
| Australia | the sitemap ABLIS (ablis.business.gov.au) gives to indexers | **its text is for personal, non-commercial or in-house use, so none of it is kept: only the page's address, the name in it and the council.** To use its text, ask ABLISsupport@industry.gov.au |
| United Kingdom | GOV.UK's search of licences | Open Government Licence v3.0; the acknowledgement shows under the results |
| France | Entreprendre.Service-Public.fr's files | Licence Ouverte 2.0; the source shows under the results |
| Japan | the Digital Agency's survey of administrative procedures, August 26, 2026; the law's page on e-Gov | 公共データ利用規約 1.0: source shown, and said to be edited |
| China | Beijing's 2025 list of administrative licenses (656). National law makes nearly all, and each city's own bureau gives them | official document; the page of the list is linked |
| Taiwan | the Ministry of Economic Affairs' table of business codes: every one that needs a permit first (198) | the source shows under the results |
| South Korea | the article of the law that makes each one, read on law.go.kr (`korea.txt`) | laws carry no copyright; the article is linked |
| Mexico | the federal procedures' own pages on gob.mx, reached from COFEPRIS and its sister agencies | a name, one sentence and a link |
| Brazil | gov.br's services | CC BY-ND 3.0: one sentence unchanged, source shown |
| Singapore, Saudi Arabia, Norway, the Netherlands and others | each government's own business pages (`sites-world.txt`) | a name, one sentence and a link |

**Left alone because they refuse automated readers:** New York's Department of State and its Business Express index (its robots.txt says
no to everyone), Arizona's Registrar of Contractors, Georgia's Secretary of State, Michigan's LARA, New Hampshire, chicago.gov (its kinds
come from the city's open data; its page and fees from what a search shows of them), Mexico's national catalogue, Thailand's info.go.th,
India's GST portal, the Philippines' SEC and DTI, Saudi Arabia's my.gov.sa. Minnesota's index was read; its detail pages asked for a person
after a few, so the reading stopped there. Denver's page opened once and then not again, so it was asked no more. A refusal is never gone
around.

## Building it again

```
export LICENSE_CACHE=~/.cache/placetta-licenses
python3 scripts/licenses/read.py urls  scripts/licenses/sites-us.txt    work/urls.jsonl     # each site's sitemap: the pages that name a license
python3 scripts/licenses/read.py pages work/urls.jsonl                  work/rows.jsonl     # each page once, robots.txt first, one at a time per site
python3 scripts/licenses/read.py urls  scripts/licenses/sites-world.txt work/urls_w.jsonl
python3 scripts/licenses/read.py pages work/urls_w.jsonl                work/rows_w.jsonl
python3 scripts/licenses/registers.py fetch work                                              # the registers and the pages their kinds open (work/open)
python3 scripts/licenses/labor.py fetch work                                                  # the Labor Department's file (needs mdbtools), each address once
python3 scripts/licenses/walk.py agencies.txt work/found.jsonl                              # boards with no sitemap: from the agency's first page to the license's; what is right goes in asked-most.txt by hand
python3 scripts/licenses/lists.py korea                                                     # Korea's laws (up to a minute each)
python3 scripts/licenses/build.py work                                                      # writes site/data/licenses and pageShards.json
npm run guides:build && npx tsx scripts/licenses/count.mts                                  # what the plan page says each city has
npm run test:licenses
```

`work/` also holds what is downloaded by hand: `ablis.xml`, `uk.json`, `fr.zip`, `cfr/`, `asia/jp.xlsx`, `asia/bj-2025.pdf`,
`asia/tw_full.json`, `asia/mx_list.json`, `asia/sa.json`, `rows_br.jsonl`. `lists.py` names each one's address. A list missing from `work/` stops the
build rather than emptying a country.

`npm run test:licenses` fails on an entry with no official https page, two with one id, a file over 1.4 MB, or when fewer than nine in
ten of 112 everyday questions (tanning salon in Boston, 통신판매업 in Seoul, food truck in San Diego) find the right license first.

## What isn't there yet

- Only 5,037 carry their agency's own sentence; the rest are a name and a page, and Odelia reads the page. For about
  2,900 of the 9,500 occupations the page is the board's or the agency's, not the license's own, and 1,288 are on sites that refuse this
  reader: their address is the Labor Department's word, not opened here.
- City permits are thin: signs, food trucks and short-term rentals are read for about 60 cities.
- New York State's own index is closed to readers, so its licenses are here
  only where the City, the Liquor Authority or its registers name them.
- Vietnam, Turkey, Colombia, Chile, Peru, the Philippines and most of the Gulf have none or a handful.
- The lists are a day old, not live. Nothing reads them again by itself yet.
