# Every country: what works, and what is verified

The founder, 2026-12-03: "make getting visas work for all countries worldwide, the licenses applications and acquiring
licenses work for odelia across all jurisdictions, countries, cities, states, agencies worldwide, hong kong, macau,
shenzhen, shanghai, wuhan."

Two different things, kept apart on purpose:

- **Works**: a person in that country can start an account from the words they type, gets a plan that is that
  country's and no other's, and Odelia can run each licence or visa as a job to the agency's decision.
- **Verified**: Placetta holds the agency's own sentence for the requirement, read at its source and re-read nightly.

Since 2026-12-03 the first is true of every country. The second is true of the ones listed below, and it grows one
reading at a time. Nothing is ever stated for a place from another place's law, or from memory.

## Measured on 2026-12-03, before and after

| For each of 203 countries and territories | Before | After |
|---|---|---|
| Sign-up reads the place ("Restaurant in Reykjavik, Iceland", 在韩国首尔开奶茶店) | 2 | 203 |
| The plan held a US filing (an IRS employer number, a state unemployment account) | 151 | 0 |
| A visa question knew which country was meant | 65 | 203 |
| A visa could be taken as a job | 48 work, 41 visit | 203, both (59 and 124 verified) |
| A licence could be taken as a job | every place, by research | the same, now with the job's steps handed to her |

On 2026-12-09, 13 territories with their own company law, tax and licences joined the list (216 now): Jersey,
Guernsey, the Isle of Man, Gibraltar, the British Virgin Islands, Turks and Caicos, Sint Maarten, the Caribbean
Netherlands, the Faroe Islands, Greenland, the Falklands, French Polynesia and New Caledonia. Before, each was read
as the United States (a restaurant in St Helier got an IRS employer number) and "Restaurant in Jersey" started nothing.

## What a country gets

| The registry or library holds | Sign-up | The plan | A licence | A visa |
|---|---|---|---|---|
| Its forms (62 countries, the EU's common rules among them) | reads | its own forms, each quoted or else unclaimed | prepared, approved, sent or handed to the owner | verified routes where held |
| Nothing yet (about 150) | reads | the steps a shop goes through there (company, tax, the local licence, food), each naming who Odelia confirms with and claiming no form, fee or time; no opening date | a research job: the agency's own page first, its sentence quoted and saved, then prepared for approval | a research job on that government's own immigration pages |

Verified today: work visa routes for 59 countries and visitor routes for 124 (`src/visas/routes.ts`, docs/VISAS.md);
the licence library for the United States, Hong Kong, Macau, mainland China, the United Kingdom and Canada, and
France's trademark (from 2026-12-04)
(docs/LICENSES-MAJOR.md); the forms registry for 62 countries (`src/forms`). Hong Kong and Macau are held agency by
agency: 182 filings in `src/forms/hkmo.json` and `hkmo.ts` (plus `macau.ts` and Hong Kong's company and business
registration in `expansion.ts`), each quoted from the agency's own page; those for one kind of business, or set off by
a change, are in the library but not in every plan. Everything else is the second row.

## What each country's own government says (since 2026-12-23)

The founder: "make placetta research deep all countries worldwide and laws and regulations everything for both visa and
permit and licenses business". Three parts:

- **The facts** (`src/world/facts.json`): one row a fact, for a country and one of eight topics (company, license, food,
  tax, hire, foreign, visit, work): our sentence in English and Chinese, the page's own sentence, its address, the office, and the
  day it was read. The first 113 cover 71 countries and were read by hand on 2026-12-23. Every number in our sentence is
  in the page's sentence (`npm run test:world`), and `npm run world:read` opens every page again and looks for it.
- **The researcher** (`supabase/functions/research`, migration 20261223150000_world_facts.sql): 211 countries and
  territories by eight topics, 1,688 looks. `tick()` starts one six times an hour, and each starts one more when it is
  done. It first reads again the sentences it holds (no model, no cost); with fewer than three standing it reads the
  government's pages (`starts.json`: the registry's, the visa office's, and for the bigger countries the tax office's, the
  labour office's and the food authority's own, each opened by this reader before it was listed; then the pages they lead
  to), and
  pays for a search only when those say too little. It reads the pages the search named, and when those don't open, the
  government's other pages among its results. A model picks lines; code makes each quote the whole sentence or row it
  stands in, and throws out any that isn't word for word on the page, whose numbers aren't in the quote (as figures, or as
  words in 17 languages), whose words need the page to be understood (`unfit`), whose amount is in a table that is an
  earlier year's by its own name (`dated`), or whose site isn't that country's own government's (its name under the
  country's ending, `starts.json`, or `hosts.json`: `npm run research:hosts`). A second reading, which knows nothing of
  the first and is told what day it is, then answers for each: does the quote say all of it, does it stand alone, is it for a newcomer, would
  knowing it change what they do, is it the whole country's rule or one town's, is it still so. One no and it goes. A sum
  is called the step's fee, and a time the office's, only when both models call it that; otherwise the sentence stays as a
  rule. A run that found nothing says why in `world_runs.note` (which sites didn't open, or what wasn't agreed). To see
  what each model said without keeping anything: POST `{"cc": "KE", "topic": "food", "wait": true, "dry": true}` with the
  monitor key; `"tune": {"extract": "...", "review": "..."}` adds words to either reading's instructions, so a change is
  compared on real pages before it is deployed. Russia, Belarus, Iran, North Korea, Syria and Cuba are not looked at.
- **Who reads them**: a plan for a place whose forms the registry doesn't hold shows them with "Read it on" and the
  page's name (`src/plan/preview.ts` `told`), and Odelia gets them with `visa_options` and `license_rules`
  (`government_says`). The website's /visas shows a place's `visit` facts when the library holds no checked route for it
  (74 places today), so what the researcher learns appears there with no deploy. A sentence nobody has seen on its page for 60 days is no longer shown (`world_says`). When a
  customer asks about a country, what nobody has read there yet goes to the front of the line (`world_asked`).

A look asks its models at most once in 60 days for a country and a topic, or when a sentence it held has left its page;
in between it only reads its pages again, which costs nothing.

Money: `WORLD_DAILY_USD` (default 10, at most 20) is the most it spends on models in a UTC day; a run is counted from its
start, so one cut short counts too. A look costs about 4 cents when its known pages say enough and up to 10 when it has
to search, so the first look at everything is about $110 at most, over about eleven days. One look may take apart 4.5 MB of web pages
and 40 PDF pages: Supabase stops a call at two seconds of its processor's time, and a run stopped there saves nothing. `WORLD_RESEARCH=off` stops it. What each run did and cost: `world_runs`.

Not covered, and said so in the plan: a page that refuses her or asks for a person; a page that is blank without scripts
(the researcher has no browser); a PDF over 1.6 MB; a law's whole text. A fact is what one page says, not the law: the
plan sends the reader to the page.

## How it is built

- `src/geo/allCountries.ts`: every country's name as people write it (the runtime's own names in English, Simplified
  and Traditional Chinese, the everyday ones, and the visa library's own list, `src/visas/countries.ts`, taken in
  whole) and its currency, and the territories that keep their own laws (Jersey, Gibraltar, the BVI and ten more, each
  with its own currency; US territories, the French overseas departments, Saint Martin, Saint Helena and Montserrat
  are not on it yet). It claims nothing about any country's rules. Two sessions built a list of every country
  the same afternoon; a property holds the two to name the same country for every name either knows.
- `src/forms/world.ts` `worldPlaces`: a place abroad is that country even when the registry holds nothing there. A
  country's code never passes for a US state's (India is IN and so is Indiana); a US state named in the place wins.
  A country's name written before the city it is in is a street's ("Plaza Mexico, Madrid", "Avenida Brasil, Lisboa"),
  and the city's country wins; written as its own part ("Venezuela, Valencia") it is still the country. A US
  territory written last ("Charlotte Amalie, USVI", "Florida, Puerto Rico") or first in Chinese (波多黎各圣胡安) is the
  US and no state (`usTerritory`): no listed city or state inside the address is it, and its plan holds the federal
  steps alone until the registry holds the territory's own.
- `src/geo/gazetteer.ts`: the open places database (docs/PLACES.md; GeoNames, CC BY 4.0, and ISO 3166-2): 38,316
  places with their province and population, 3,940 provinces and states, 3,143 US counties. `worldPlaces` asks it what
  the lists below leave open: a code at the end that is both a country's and a US state's ("Fes, MA", "Vientiane, LA",
  "Jaipur, RJ, IN"), a town and its state's code with no comma ("Shreveport LA"), a city with its province ("Nagpur,
  Maharashtra") and a city of 900,000 or more named alone that no US place goes by ("Ulsan"). Since 2026-12-27 a smaller
  one too, when the place is that name and nothing more ("Rimini", "a guesthouse in Kumamoto", "Byron Bay"; `placeAbroadOnly`,
  `KNOWN_ALONE`): the plan reads it as its own country's, and sign-up still asks which country.
  Verified: `npm run test:places`, 195 addresses. Not verified: the places' own steps (the plan holds the country's).
- `src/geo/allCountries.ts` `ABROAD_CITIES`: 261 capitals and big cities abroad that the registry's list of cities
  doesn't hold (Osaka, Busan, New Delhi, 新北市, Medellín, Accra, Reykjavik, Ulaanbaatar, Bamako, Nuuk and the rest, in
  155 countries, by 458 names in English and Chinese) place a text in their country and are the city sign-up keeps.
  None is a name a US town in the town table goes by; one that a US town also goes by ("Moscow", "Lima", "Delhi",
  "Riga", "Palermo", "Odessa", "Belgrade", "Montevideo", "Brisbane", "Havana", "Kingston", "Monrovia") waits for its
  country. Every one of the 215 countries the reader knows by name reads a city of its own named alone, or the test
  names the capital that waits and why (26 countries, from Antigua's St. John's to Sint Maarten's Philipsburg).
  Verified: each is planned as it is with its country named. Not verified: the cities' own steps (none is in the
  registry; the plan holds the country's).
- `src/plan/line.ts` `BARE_NAMES`: 39 of the registry's own cities abroad (Tokyo, Mexico City, São Paulo, Nairobi,
  Istanbul, Riyadh and the rest, by 52 names) start an account named alone, and a neighbourhood with its city does
  ("Kreuzberg, Berlin", "Soho, London"), as the plan already read them. None is a name a US town goes by.
  Verified: each is planned as it is with its country named (`test:lessons`).
- `src/forms/world.ts` towns: a US town of its own whose name holds another place's ("Miami Beach", "Manhattan Beach",
  "Hawaiian Gardens", "North Bergen", "West Jordan") is that town, read from the town table (`KNOWN_TOWNS`,
  src/forms/usplace.ts), never the city, state or country inside its name.
- `src/forms/world.ts` states: every US state is read by its name however it is written, in English or Chinese ("Kentucky", "a shop in
  Kentucky", "Louisville Kentucky", "Kentucky, USA"), and the state a place says it is in, written out or as a code,
  rules out a listed city of the same name elsewhere ("Columbus, Georgia" isn't Columbus, Ohio). A state's name in a
  street ("Calle Colorado 12", "Michigan Ave") or before another country's ("Florida, Uruguay") is not the state
  (`statePlace`). "Washington" alone is neither the state nor the city until the place says which.
- `src/plan/line.ts` `statedPlace`: sign-up reads the place a line states, a town with its state or a place with its
  country, before a city the city box knows by name, so "Portland, ME" is Maine, "Manhattan Beach, CA" is that town and
  "San Jose, Costa Rica" is Costa Rica; with its ZIP or without ("Alhambra, CA 91801"), and Hawaii as the state writes
  it ("Kona, Hawaiʻi"). Verified for every town the town list knows and every box city with every other state
  (`test:lessons`).
- `src/forms/usplace.ts` `losAngelesSaid`: "LA" after a Los Angeles County town or a City of Los Angeles neighbourhood
  is Los Angeles ("Hollywood, LA", "Santa Monica, LA"), and so is "LA", "L.A." or "DTLA" said alone; after any other
  place, and after one Louisiana has too (Arcadia, Westlake, Venice), it is Louisiana, unless a California ZIP follows.
  Every reader calls it first. Verified for every name on both lists (`test:lessons`).
  A Los Angeles neighbourhood that no other California town shares a name with is Los Angeles before the state too ("Van
  Nuys, CA", "San Pedro, CA"), and Queens's postal names are New York City ("Maspeth, NY", "Ozone Park, NY":
  `NYC_HOOD`, `src/forms/registry.ts`). Brentwood, Fairfax, Bellerose and New Hyde Park are elsewhere as well, so only a
  ZIP makes them the city's. Verified for thirty-nine names and nine that only look like them (`test:desk`).
- `src/plan/town.ts` `townOf`: the plan is for the town the store's address is in, whatever city the first line named: a
  known town with its own government ("Alhambra" of a plan for Los Angeles), another state's, or a ZIP outside the city
  it's mailed as (the Las Vegas Strip). A neighbourhood the tables don't know keeps the plan its city was given. The
  address itself is read the ways people type it (`parseAddress`, `src/plan/prefill.ts`). Verified for eight moves, given
  at sign-up and four ways after it (`test:desk`).
- `src/plan/line.ts` `farPlace`, `farIn`: sign-up reads a place with the plan engine's own reader, so what starts an
  account is what the plan is made for. A cuisine is not a place ("Thai restaurant", 韩国料理店).
- `src/plan/line.ts` `stated`, `farIn`, `businessOf`, and `countryInOtherWords` (src/geo/allCountries.ts): a first line
  in another language Placetta speaks reads its place after that language's word for "in" or "at" (en, em, no, à,
  au, dans, a, nel, te, i, ở, tại, di, sa, katika) and its business before it ("Panadería en Pasadena, TX",
  "Restaurante en Madrid, España", "Kafe di Jakarta, Indonesia"); a city the reader knows before its country with no
  such word ("Mgahawa Nairobi, Kenya") or after the last comma ("Coffee shop, Jaipur") reads too. A country written in
  one of those languages or its own ("España", "Deutschland", "Österreich", "Pilipinas", "Việt Nam") reads after its
  city, never alone and never beside a US state; a name two countries share, a name of four letters or fewer and the
  French "Maurice" are left out. Verified: 38 lines in 16 languages (`test:lessons`), and 744 kinds of business at
  nine places, four ways each, read as before but for "X, Jaipur" and "X, Tokyo", which now read as "X in Jaipur" does.
- `src/geo/allCountries.ts` `provinceOf`, with `worldPlaces` and `farPlace`: a province or state of Canada or
  Australia written as a part of its own beside the city ("Toronto, ON", "Ottawa, Ontario", "Laval, QC, Canada",
  "Newcastle, NSW", "Ottawa, ON K1P 1J1", "Geelong, VIC 3220") names the country and starts an account there, and the
  plan holds the province's code (CA-ON, CA-QC, CA-BC, AU-NSW, AU-VIC) for its own steps wherever the place names it,
  not only for a listed city. Codes a US state or another country shares (WA, SA, NT, ACT, NL, PE) are read only
  before the country's name ("Perth, WA, Australia"). A province's name alone ("Ontario") and a city a US town shares
  without its province ("Burnaby", "London") still start nothing. The City of Toronto is the city
  as it has stood since 1998 (Scarborough, North York, Etobicoke, East York); Markham, Vaughan, Richmond Hill and the
  other towns around it are their own. Verified: 75 places in three provinces and two states, seven with a shared
  code, three ways each as a first line, 14 towns around and inside Toronto, and 17 US towns and addresses of the same
  names (`test:lessons`). Not
  verified: the other provinces' and states' own steps (none is in the registry; the plan holds the country's).
- `src/geo/allCountries.ts` `regionWritten`, with `worldPlaces` and `farPlace`: a province or state named in Chinese
  before its city, with no comma, as an address there runs (安大略省多伦多, 卑诗省本拿比, 魁北克省拉瓦尔, 昆士兰州布里斯班),
  is read out before any city's name inside it (兰州 in 昆士兰州, 哥伦比亚 in 不列颠哥伦比亚, 芬兰 in 纽芬兰), adds its code
  to the plan, and stays in the place sign-up keeps ("Toronto, Ontario, Canada"). The province alone with 省 or 州 starts
  there; 安大略 alone, which is also Ontario, California's name, asks where. 渥太华, 万锦, 本拿比, 密西沙加, 埃德蒙顿, 布里斯班 and
  阿德莱德 are city names in Chinese only. In China a province's name before a city the lists know (浙江省杭州, 甘肃兰州,
  内蒙古呼和浩特) is passed over (`CN_PROVINCE`, src/plan/line.ts), as 市 is. The place before the word for opening
  the business is read whichever word it is (`ZH_VERB`: 开, 新开, 开设, 开办, 创办, 经营 and their traditional forms, with
  了, 咗 or 着 and a measure word after it; 8,436 of 8,932 such first lines name the business as said, none wrongly).
  Verified: 5,544 Chinese first lines at 77 places (2,040 more start, 60 of 安大略 alone ask) and the 26,784 English ones
  (none moved), and 102 cases in `test:lessons`. Not verified: a UK nation before its city (威尔士加的夫) and a province
  before a Chinese city no list holds read no place.
- `src/geo/allCountries.ts` `WHOLE_ZH` and `cityWhole`, with `farPlace` and `openSpans` (src/plan/line.ts): 49 cities
  abroad in 22 countries whose Chinese names are also words or sit inside words (札幌, 京都, 汉堡, 台中, 南特, 惠灵顿,
  黄金海岸, 76 names in Simplified and Traditional) are read only as the whole place a line gives: alone, with 市, or after
  their own country (日本札幌). Inside a line they name no place and no country (在纽约开汉堡店, 北京都有). A place whose name
  holds 开 (开罗, 开普敦, 开曼群岛, 开封) is read through it, and 墨西哥城 is Mexico City, not Mexico and a city named 城.
  Verified: 125 of 133 cities abroad written in Chinese start an account there as 在X开奶茶店 (59 started none before), 52
  of them in three forms, and 216 cases in `test:lessons`; the 5,544 Chinese, 26,784 English and 918 province lines are
  unchanged. Not verified: the cities' own steps (the plan holds the country's). Names two places share (珀斯,
  圣彼得堡, 敖德萨, 哈利法克斯, 维多利亚, 泗水, 万隆) start no account and ask where; 奥克兰 (Auckland and Oakland) is still
  read as Oakland (given on its own, as Auckland). Given on its own, with 市 or after its country, as Odelia passes a
  place to the license lookup and the visa answers (`worldPlaces`, src/forms/world.ts), each of the 49 is read as its
  English name in its country ("Sapporo, Japan"): 385 of 399 such places read their country (290 before; 利马索尔 was
  Lima, Peru), and the 14 left are the shared names.
- `src/plan/preview.ts`: the unclaimed steps for a country not held. `src/smart.ts`: no opening date from a plan in
  which nothing is confirmed.
- `src/visas/index.ts` `openCase`, `src/licenses/research.ts` `licenseResearchCase`: the job for a country or a
  licence not verified. Its first steps are the reading; what she reads she saves (`skill_save`, kind license), and
  the tools return it the next time.

- `src/site/where.ts` (2026-12-26): the first box on the website reads a town, a business and a name in the visitor's own browser, from a
  list of its own made out of the database (docs/PLACES.md). It says a place and hands the line on; every step and every count is still
  the app's or the free lists'. A place it reads and the app doesn't is a failure of `npm run test:where`: change the two together.

## What it does not do

- It does not make Odelia right about a country she has not read. In a workspace without web research she says the
  country isn't verified and offers the job; she never answers from memory.
- No filing connection to any agency abroad: she prepares, the owner approves, and the owner or a local agent or
  adviser submits. Where a country reserves filing to a licensed professional, the job says so once the page is read.
- A bare city in Latin letters that a US town also goes by is not read without its country ("Paris" may be Texas,
  "Toronto" Ohio), nor is a neighbourhood the registry doesn't list ("Montmartre, Paris"): the first screen asks for
  the city and country.
- "Georgia" alone is the US state; the country reads by its cities ("Tbilisi, Georgia") or its Chinese name.
- A ZIP alone ("Restaurant in 94110") names no place, and a village the town list doesn't know whose name holds a box
  city in that city's own state ("New York Mills, NY") starts in the box city.
- The 140 countries' unclaimed steps are the same four everywhere. Which office, form, fee and time is exactly what
  is not known until she reads it.

## Which sites count as a government's (2026-12-03)

What Odelia reads in a research job is saved only from a government's own host (`src/security/registry.ts`): gov.xx,
gob.xx, gouv.xx, go.xx and the like, the namespaces a government reserves for itself (Austria's gv.at, Switzerland's
admin.ch, Uruguay's gub.uy, Belgium's fgov.be, Germany's bund.de, gov.scot, gov.wales, Québec's gouv.qc.ca, the
Canadian provinces' gov.xx.ca), and every host the libraries cite. Some governments have no namespace (Iceland's
utl.is and island.is, Liechtenstein's llv.li, Andorra's govern.ad, Kazakhstan's egov.kz): there the job goes on, she
tells the person what the page says with its link and that the site isn't on Placetta's list yet, and nothing is
saved. Those hosts are added one at a time, each from a page that is already official.

## Adding a country properly

Read the office's own page, quote the sentence, add the form (`src/forms`), the licence (`src/licenses/major.ts`) or
the visa route (`src/visas/routes.ts`), run `npm run proof:read`, and give the place an account in the walk
(`scripts/sector-accounts-test.ts`) and a line in the browser walk (`scripts/abroad-walk.mjs`). The nightly run adds
one a night (docs/FLOW-RUNS.md).
