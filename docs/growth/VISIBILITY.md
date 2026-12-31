# Search and answer-engine visibility

Where Placetta stands in Google, Bing and the assistants (ChatGPT, Claude, Perplexity, Gemini, Copilot), how it was
measured, what was fixed and what only the founder can do. Re-measure on the first of each month and add a line to the
log at the bottom.

## Where it stood on 2026-12-07

| What | Reading |
|---|---|
| The site answers crawlers | Yes. 200 to a plain reader and to GPTBot, ClaudeBot, PerplexityBot and Googlebot user agents. `robots.txt` allows every AI crawler by name. The old `placetta.vercel.app` redirects (308) to `www.placetta.com` |
| What a machine can read | Sitemap index and six sitemaps, `llms.txt` (28 KB), `llms-full.txt` (5.5 MB), a Markdown twin of every guide, `data.json`, a feed, an OpenAPI file and the MCP server |
| In web search | `site:placetta.com` and the brand queries mostly did not return the site. A deeper search found three guide pages. For "Placetta" the public GitHub repository came first, then a listing on mcpservers.org; an Android app of the same name on Softonic is someone else's |
| Who owns the head queries | "coffee shop licenses and permits in {state}" and its like go to Toast, which has a page per business per state. Placetta had a page per business per city and none per state |
| Verified with the engines | No. `VERIFY` in `scripts/seo/config.mjs` is empty: no Google Search Console, Bing Webmaster Tools or Baidu Ziyuan property, so no sitemap has been submitted to Google and nothing reports what is indexed |
| Known as a company | No. `SAME_AS` is empty: no LinkedIn, Crunchbase or Wikidata entry tied to the site |

The site was built to be read and almost nothing was reading it. The pages are not the bottleneck; being known to the
engines is.

## What was fixed on 2026-12-07

- California's state filings were labelled "Canada, national" on 632 English guide pages (and six other states as the
  country that shares their code). Fixed; held by `test:seo`.
- 102 form pages shared a title with another state's. Each now names its place. Auckland and Oakland no longer share
  their Chinese titles.
- A page per business per state: 366 pages in 18 states (`/guides/states/california/restaurant.html`). Each
  gives the federal and state filings every city there shares, in order, then what each city adds, with a link to the
  city's guide. Kinds that file exactly the same filings share one indexed page, the one first in `PRIMARY`, and the
  others point to it; a coffee shop's page points to a milk tea shop's where the two file the same.
- IndexNow sends only pages whose sitemap entry changed since the last deploy that went live (it was sending about
  7,000 on every deploy).
- The README links the site, because the repository outranks it for the brand.

- Traditional Chinese that search engines can read (later on 2026-12-07). 繁體 existed only in the browser
  (`site/hant.js` converting after load), so no engine or assistant ever saw a Traditional page and Hong Kong, Taiwan,
  Macau and overseas readers searching in Traditional found nothing. Now `/zh-hant` and every Chinese guide at
  `/guides/zh-hant/…` (5,219 pages, 3,994 indexed, `sitemaps/guides-zh-hant.xml`) are written at build by
  `scripts/hant.mjs` with the same dictionary and the same one-wording rule. Every page in the set names the others
  (en, zh-CN, zh-Hant, zh-HK, zh-TW, zh-MO); adding the alternates doesn't re-date a page (`scripts/guides-day.mts`).
  Google Search Console is verified (DNS, 2026-12-07) and the sitemap index submitted.

## Re-measured on 2026-12-17, and what changed

The founder: "make our aeo, seo, and geo 100,000x better ... maximize our visibility and website traffic."

| What | Reading |
|---|---|
| The brand in web search | "Placetta licenses permits" and `site:placetta.com` returned no Placetta page (one search tool, 23 and 15 results read). Ten days after the baseline, still not found |
| The head queries | "what licenses do I need to open a restaurant in California": 11 of 17 results are Toast's, then sf.gov, 7shifts, Nolo, Otter. No Placetta page |
| The site's structure | Every one of 15,937 pages is within four clicks of the home page; none of the indexed ones is deeper. Five pages have no link to them at all (`/partners.html`, `/refer.html`, `/giftcards.html`, and the two Chinese landings, which the language switch reaches by script) |
| The GitHub repository, first for the brand on Dec 7 | Public, no description, and its homepage is still `https://placetta.vercel.app`: the address on the Vercel account that is blocked |

On the page 9, being found 2: unchanged. What moved on the 17th is on the page, and it is the last of what the page
can do. Three things were fixed, each found by reading the pages the way a searcher and an assistant would:

- **Every state.** 23 states had a page; the registry held 8 to 36 quoted state filings for all 50. Now each state and
  the District has its hub (51), and 32 more states have a page per business where the state itself licenses it: 60
  indexed English pages (a restaurant where the registry holds the state's food licence, a retail store, a grocery
  store), each built from `formsFor` with the state named and no city, saying the local filings come on top and
  stating none. Importers', brands' and offices' filings read the same in every state, so they get no state page
  beyond the 18 states that had them: fewer pages that each answer something.
- **A number nobody owes.** Every state hub opened "The fixed government fees add up to about $2,290" (docs/LESSONS.md).
- **Titles.** 1,472 form pages in each language (docs/LESSONS.md): the middle English title went from 76 characters
  to 65 before the brand, cut-off titles from 117 to 1, lower-cased state names from 328 to 0.

### What we decided not to build: "best of" pages that rank us first

They are the page type ChatGPT cites most (Ahrefs, 26,283 cited URLs: 43.8% are lists), and that is why everyone
built them. Then: Google began demoting sites built on self-ranked lists in January 2026, with SaaS sites losing 29
to 49% of their visibility in weeks; and across 100 "best software" queries a brand that ranked itself first was
left out of the AI answer that cited its page 69% of the time in June and 83% by September (Lily Ray, reported by
Search Engine Land). The engines cite the list and recommend the brands the rest of the web covers. Schema markup,
for the record, moved AI citations by nothing measurable in Ahrefs' test.

So the rule: no page here ranks Placetta against others with Placetta on top. A comparison we publish names its
sources, says when the other choice is the better one, and is something only we could have measured.

### Where the next gain is, in order

It is not on the site. Being recommended follows being covered by others:

1. **Bing Webmaster Tools** (ChatGPT's and Copilot's search read Bing's index): sign in, "Import from Google Search
   Console", done. Two minutes, the founder's account.
2. **The GitHub repository's homepage and description** (above). One command, on the founder's yes.
3. **The category's own lists, the ones other people write**: G2's "Business Filing and Licensing" category (105
   products; our profile is in `SAME_AS`, and it needs real reviews from the customers on /customers), SourceForge's
   and Slashdot's business filing listings (free to submit), and Startup Savant's "Best Business License Services"
   (editorial: the pitch is the registry, 1,472 official forms each quoted from its agency, not an adjective).
4. **One thing only we can publish**: /stats.html fills in at 20 real filings. Until then the registry itself is the
   asset: a reporter or a city's economic development office can check any line against the agency's page.

## 2026-12-18: five more languages, trademarks, and where the states stand

The founder: "add for trademarks, all sorts of licenses, most searched keywords, all 50 us states, find those
competitors do not actively push we push those states, add and push in foreign languages like greek for greece,
german, french".

What the searches showed (2026-12-17, one search tool):

| Query | Who answers |
|---|---|
| "restaurant licenses and permits Wyoming" | Toast, a page per business per state, and the same pages in Spanish, Chinese, Vietnamese and Thai; Otter |
| "Marke in den USA anmelden als deutsches Unternehmen" | German law firms, GTAI, Austria's patent office PDF, two agencies selling filings |
| "déposer une marque aux États-Unis entreprise française" | INPI's PDFs, the USPTO's own French PDFs, two agencies |
| Greek, "εγγραφή FDA εξαγωγή τροφίμων" | a ministry PDF from 2018, DHL's and FedEx's Greek help pages |
| "LegalZoom en español" | LegalZoom serves other countries in English; reviewers note one rival only for Spanish LLC formation |

So: no state is unpushed for restaurants (Toast has all 50, in four languages). The opening is the language and the
topic together: a business abroad asking about trademarks, the FDA, customs and US tax forms in its own language finds
law firms' brochures and PDFs, not an answer.

What shipped:

- **/guides/de/, /fr/, /el/, /it/, /es/**: a hub and ten answers each (50 pages, `scripts/guides-world.mts`): the
  trademark, FDA facility registration, prior notice, cosmetics (MoCRA), EIN without an SSN, Form 5472, BOIR, importer
  of record, CPSC certificate and de minimis. Each is the English answer's facts in that language, with the official
  forms, fees and agency links from the registry; an H1 in the words people type ("Marke in den USA anmelden",
  "Déposer une marque aux États-Unis"); answer first; Article and FAQPage data in the page's language; the plan form in
  that language, which records the language with the lead and opens the app in it.
- **Every version names every other**: each answer names the English, Chinese (Simplified and Traditional) and four
  other languages, English as x-default, and the English and Chinese answers name them back (hreflang, reciprocal,
  checked by test:seo). Their own sitemap (`sitemaps/guides-languages.xml`, with the alternates), and a section in
  `llms-full.txt` listing every question in every language.
- **Trademarks**: a new answer in English and Chinese, "How does a company outside the US register and keep a US
  trademark?": the attorney rule, $350 a class, the declaration of use (years 5 to 6), the first renewal (years 9 to
  10), the six-month grace and what follows, quoted from the USPTO's pages.
- **Greek in the app** (36 languages): a Greek reader who fills the form lands in an app that speaks Greek.
- The guides' hub links the five hubs.

Not done, and why:

- **"Most searched keywords"**: no tool here gives search volumes. Search Console (verified 2026-12-07) holds the real
  queries and impressions once pages are indexed; the H1s above were picked from what the competitors' pages are titled
  for, which is the market's own evidence of demand.
- **Japanese and Korean**, the corridors the playbook names before Europe: the same generator takes them; they need
  their own words written and checked, and their incumbents (行政書士, 법무사) are partners, not rivals (PLAYBOOK.md).

Score against the companies in docs/COMPARE-ALL.md: on the page 9.4, being found still 2 until the engines index it.

### Same day: every address the engines read now answers 200 itself

Checking the live pages after the push found the biggest technical fault the site had. Since the move to Cloudflare
Pages (2026-12-12), every `.html` address answers 308 to the same address without it. Every canonical, hreflang
alternate, og:url, JSON-LD address, sitemap entry, llms.txt and llms-full.txt line and IndexNow URL still named the
`.html` one, 16,000 pages of them. Google reads a canonical that redirects as a conflicting signal and drops hreflang that
lands on a redirect, so the five languages above were the work most at risk. The guides also named Markdown copies the
host had dropped (404). All fixed (docs/LESSONS.md, 2026-12-18, and the test in test:seo that keeps it so). What follows
for us: Search Console will show the old addresses as "Page with redirect" for a few weeks while it re-crawls; that is
the old entries leaving, not a new fault. Internal links still carry `.html` (one hop for a click); moving them is the
next technical step once the local test servers serve extensionless addresses.

## 2026-12-23: from being read to being bought from

The founder: "Maximize 100,000x our seo aeo and geo ... Dont stop until we make our first sale."

The baseline (visitors, where they came from, requests, sales) is with the founder, not here: this repository is public.
What can be said: Googlebot, OAI-SearchBot, Meta's indexer and Bingbot open and run the pages every day; "Placetta
licenses permits Odelia" still returns no Placetta page in web search; and one scraper on one day opened thousands of
pages in as many sessions, so leave single-page sessions from one browser build and screen size out of any count.

The people who did arrive from a search were never offered the thing they had looked up. What changed:

- **A page about one filing sells that filing.** 838 US filings (each in English, Simplified and, when indexed,
  Traditional) say what Placetta charges for it, from `src/pricing.ts`, and take the request on the page. A visa's page goes
  to the page where that visa is sold. Immigration petitions, trademarks, taxes, exams, bonds and filings outside the US
  carry no such price (`scripts/guides-offer.mts` says why for each).
- **What the library knew and the page didn't say**: the agency's own sentence and the day it was read, what the filing is
  in plain words, paid faster service, what to file first, four questions, the place's other filings.
- **[/guides/renewal-deadlines](https://www.placetta.com/guides/renewal-deadlines)**: the 56 US licences and yearly reports
  that fall due on a fixed day, by month, with a calendar file to add. A date comes off when its rule stops naming it.
- **The FDA renewal.** Every food facility registration falls due on December 31, 2026. Three answers in English and Chinese
  (how to renew, what a missed renewal means, who can be the U.S. agent), and the renewal in ten more languages with
  the offer in each.
- **The importer rule of January 5, 2027** (91 FR 69977). A company formed in the US but owned mostly by people who aren't
  US citizens or permanent residents becomes a foreign importer of record, and each entry has to say so. The site told such
  a brand that an EIN, a bond and Form 5106 were all there was. Said in all twelve languages, answered on a page of its own
  in each, and on every guide that sends a reader to Form 5106. The broker part is being phased in to July 2028 by a rule
  CBP has promised and not published (Court of International Trade, No. 26-05841, joint status report, December 16).
- **City pages** (171) went from a median 133 words of links to what permits cost there, what every kind of business files,
  what renews and the questions people type. **State pages** (51) answer what an LLC costs, how to register for sales
  tax, whether the state has a licence of its own, and when the yearly report is due.
- **A request reaches a person.** The guides' form saved a row and told nobody. The team now gets an email with the filing,
  the person, the page and a drafted reply.
- **Room on the host**: 440 Traditional copies of pages kept out of search are no longer written; their links open the
  Simplified page, turned Traditional as it loads. The site went from 3 files over its limit to 437 under it.

Not done here: buying one filing without an account. The card checkout for it belongs with the FDA renewal checkout; until
then a request is answered by hand. Score: on the page 9.5, being found 2, being bought from 5 (it was 2). Compare with
the founder's baseline on Jan 6.

## The daily growth queue (from 2026-12-20)

The founder: "scale this to the maximum, have this grow exponentially day after day. 10M+ visitors to site per month."
A scheduled task takes the first open item here each day, does it to the proof rule (every value quoted from the
government's own page, read that day), runs the suites, and asks the founder for the push. Tick an item when it is
live; add new ones at the bottom. Two facts shape the order:

- Being found is the bottleneck, not pages (above). The listings plan is the founder's Claude Doc "Placetta listings
  and AI visibility plan"; each listing needs his sign-in.
- The host takes 20,000 files and the build is at about 19,200. New pages need room: item 1 makes it.

Visa answers by passport are the largest searches the site can answer truthfully ("do Indian citizens need a visa for
Japan"). Most visit routes today apply to every passport and say "whether your passport needs this visa is on the
source page" (France, Singapore, Peru and Hong Kong for a US or UK passport, checked 2026-12-20), so a traveller who
needs no visa is still offered one. Each list below fixes that for its destinations and makes the answer citable.

1. [x] Room on the host (2026-12-23): 440 Traditional copies of near-duplicate pages are no longer written, which leaves
   437 files. When that runs out: the 880 English and Simplified near-duplicates link to their primary instead of being
   written, or a paid host plan; the founder decides which.
1. [ ] By January 5, 2027: read CBP's temporary final rule on foreign importers of record when the Federal Register
   publishes it, and correct the answer in `scripts/guides-answers.mts` and `scripts/guides-world.mts`
   (`foreign-importer-of-record-rule-2027`) and `importNote` in `scripts/build-guides.mts`. Until then they say "CBP plans".
2. [ ] Schengen (29 destinations): Annex II of Regulation (EU) 2018/1806, consolidated 30.12.2025, read from EUR-Lex.
   The fetch service was rate-limited on 2026-12-20 and the German and Spanish ministry copies were unreadable or
   undated, so it is not in yet. A visa-free route (`only` = Annex II), `notFor` on eu-schengen-visa, EU and EFTA
   citizens' own route.
3. [ ] United Kingdom: the visa national list (Immigration Rules, Appendix Visitor: Visa national list) and the ETA.
4. [ ] Japan: the Ministry of Foreign Affairs' visa exemption list.
5. [ ] China: the unilateral visa-free list and the 240-hour transit list (the National Immigration Administration).
6. [ ] Canada (eTA or visa, IRPR; on branch `growth/2026-12-26`, waiting for the push), Australia (ETA, eVisitor; on
   branch `growth/2026-12-29`, waiting for the push), South Korea (K-ETA exemptions; on branch `growth/2026-12-30`,
   waiting for the push: `kr-visa-free` 22 and `kr-k-eta` 88 and 7 territories, a complete list, read 2026-12-30), Thailand, Singapore,
   Malaysia, Türkiye, Mexico, Saudi Arabia, the UAE, Indonesia, India: one a day.
7. [ ] Once 2 to 6 are in: a page per destination and passport for the 20 passports in the founder's lists of
   2026-12-20 (US, China, India, UK, Germany, France, Canada, Korea, Japan, Australia, Mexico, Brazil, the
   Philippines and the European markets), only where the answer is verified, in English and in Chinese for Chinese
   passports.

## What waits on the founder

1. Google Search Console and Bing Webmaster Tools: add `https://www.placetta.com`, choose the HTML tag method, paste
   each `content` value into `VERIFY` in `scripts/seo/config.mjs` (or the `GOOGLE_SITE_VERIFICATION` and
   `BING_SITE_VERIFICATION` settings in Vercel), deploy, press Verify, submit `https://www.placetta.com/sitemap.xml`.
   Bing matters twice: ChatGPT's and Copilot's search read its index. This is the largest single step.
2. Company profiles that exist and say the same thing as the site (LinkedIn company page, Crunchbase, then Wikidata
   once there is press to cite). Add each URL to `SAME_AS`. Assistants decide what a company is from these.
3. The GitHub repository `notlsz/placetta` is public, and its homepage field points at `placetta.vercel.app` with no
   description. It ranks first for the brand. Either make it private (it also holds the whole product's code), or set
   its homepage to `https://www.placetta.com` and give it a one-line description.
4. `/partners.html` is in the sitemap and no page links to it. The site's navigation and footer are the founder's.
5. Links from others. No tool here measures them, and nothing on the site replaces them: the agencies', accelerators'
   and partners' pages that already mention Placetta should link to it.

## Not changed, and why

- 4,370 titles are longer than 65 characters and 2,416 descriptions longer than 165. A result page cuts them off; the
  words that matter come first in each, and the suffix is the brand. Shortening them is worth doing only once Search
  Console shows which queries they lose.
- 2,450 pages are `noindex` on purpose: each files exactly what another page files and says so with a link.
- The landing page, pricing and legal pages. Their words are the founder's.

## How to re-measure

1. `npm run guides:build && npm run seo && npm run test:seo` (the pages hold their rules).
2. Search `site:placetta.com`, "Placetta", "Placetta licenses", and three head queries ("licenses to open a restaurant
   in California", "coffee shop permits Texas", "food handler card California how to get"). Write down where a
   Placetta page appears, or that none does.
3. Ask ChatGPT, Claude, Perplexity and Gemini, with search on, "what licenses do I need to open a restaurant in Los
   Angeles" and "what is Placetta". Write down whether Placetta is cited and what it is said to be.
4. Once verified: indexed pages and queries from Search Console and Bing Webmaster Tools replace steps 2 and 3 as the
   number.

## Log

- 2026-12-07: baseline above. Step 3 of the re-measure was not run (no assistant accounts from here). Score against
  the companies in docs/COMPARE-ALL.md: what is on the page 9, being found 2.
- 2026-12-07 (evening): Traditional Chinese pages shipped (above). Search Console verified by DNS; Bing Webmaster Tools being set up. Ranked list of 45 directories and listings with submission copy: /mnt/project-files/seo/listings.md (the project's shared folder, not the repo).
- 2026-12-18: German, French, Greek, Italian and Spanish answers (50 pages) with reciprocal hreflang and their own sitemap; a trademark answer; Greek in the app; Inter's greek face served. Score: on the page 9.4, being found 2.
- 2026-12-18 (later): every canonical, hreflang, sitemap and llms address now the page itself (no .html, which redirects on Cloudflare Pages); the guides' dead Markdown links removed. Score unchanged on the page; being found should no longer be held back by mixed signals.
- 2026-12-20 (later): the kinds searched for by their own name (coffee shop, bakery, nail salon, food truck, milk tea shop, grocery store, dessert shop) are now their own indexed page in every city and state, each with its kind's note, though their filings are a restaurant's. Coffee shop pages had been hidden in 162 of 172 cities and "coffee shop permits in {city}" is one of the most asked permit questions. Near-duplicates kept out of search went from 3,986 files to about 1,470; test:seo allows these kinds and still refuses every other indexed duplicate. The founder: "maximize high-intent visitors and buyers ... let all necessary pages be indexed".
- 2026-12-20: the founder asked for listings everywhere, US first by conversions, then China. Re-measured: no Placetta page for "Placetta licenses permits AI agent" or "placetta.com" (one search tool). Already in the official MCP Registry (com.placetta/placetta 1.4.0). Ranked plan (US review sites and restaurant marketplaces, the assistants' directories, China's outbound provider lists, Baidu, AI directories) and an English and Chinese copy kit in the founder's Claude Doc "Placetta listings and AI visibility plan"; every listing waits on an account he signs in to.
- 2026-12-17: re-measured (above): still not found for the brand or a head query. On the page: a hub for every state,
  60 state pages where the state licenses the business, the fee total nobody owes removed, form titles rewritten.
  Decided against self-ranked "best of" pages, with the evidence. Score: on the page 9.3, being found 2.


- 2026-12-21: the money pages (the founder's spec). /pricing is a real page (it was rewritten to the homepage, so its
  canonical pointed at /); /zh/pricing, /zh/services, /open-a-store-in-the-usa and /zh/open-store-usa,
  /us-trademark-for-chinese-companies and /zh/us-trademark, each with /zh-hant twins, hreflang en/zh-Hans/zh-Hant/x-default,
  in pages.xml, linked from the homepage footer and every guide footer (scripts/seo/money.mjs). Homepage titles and
  descriptions lead with Chinese brands opening in the USA; 170+/216 became 180+; the help center's license price $149.
  The trademark price is attorney-dependent: no partner firm has signed, so no page calls it guaranteed.
- 2026-12-23: Search Console read (report of Dec 17): 4,960 pages indexed, 8,220 found and not yet read, 0 links from other sites. Every internal link now names the page itself (docs/LESSONS.md). Score: on the page 9.5, being found 3; links from other sites are now the limit.
- 2026-12-23: the filing pages sell their filing, renewal deadlines, the FDA renewal in 12 languages, city and state
  answers, requests that reach a person (above). The baseline is with the founder.
- 2026-12-25: Five pages people look up and pass on: "Countries you can visit with a US visa" (Schengen, UK, Canadian,
  Japanese), `/visas/with-a-us-visa` and its four, English and Chinese on one address, the Chinese title as it is asked
  there (有美国签证或绿卡，还能免签去哪些国家). Each gives what the visa adds to sixteen passports, counted by the same rule as the globe,
  and what each government asks in its own sentence; its button opens the globe with that visa ticked. Linked from the
  globe, the ten countries' pages, the sitemap and `llms.txt`. The Visas menu names the friends page on every page. To
  watch on the first of the month: whether any of the five is indexed, and how many reach the globe from one (`#has=` in
  the address).
- 2026-12-25: `/universities` (also `/education`) and `/nonprofits`, English and Chinese on one address, and `/government` built again.
  Each answers a search on the page: what a student business needs in a city (173 campuses find theirs), what starting a nonprofit costs
  in each state with the official page, which of an American office's own permit pages have been read. In the sitemap, `llms.txt`, the
  home page's footer and a Customers menu on every page. To watch: whether "start a nonprofit in {state} fee" reaches `/nonprofits`; if it
  does, a page a state is the next step (the fees are on file for 24).
- 2026-12-26: The home page's first screen is a shop with the visitor's own name on its sign, in English, Simplified and Traditional
  (docs/COMPARE-ALL.md, 18). A written sign can be sent: `placetta.com/#n=Molly+Tea&q=milk+tea+shop+in+Seattle` opens it lit, with the
  count for that city, and what stands after the # reaches no server. For outreach: write the brand on the sign, press "Send this to your
  partner", and put the link in the email; each prospect opens a page about their own shop. To watch: `hero_sign_sent`, `hero_sign_opened`.
- 2026-12-26: `/universities` prints its two discounts, 25% and 50% (docs/PRICING.md, "Universities"); it said "discounted" before.
- 2026-12-26 (later): the sign takes a logo, and the shop can be saved as a picture. For outreach: open placetta.com, paste the prospect's
  logo (copy it from their site, then Ctrl or Cmd V), type their business and city in the box, press "Save the picture", and put it in the
  email or in WeChat. The code on it opens that shop on their phone, with their name in letters when the box holds it ("Molly Tea in
  Seattle"): the logo itself never leaves your computer. A brand's logo goes only to that brand, about its own store: never in an advert,
  on our pages or to anybody else. The box answers any town and business now, so a prospect in Fremont or 尔湾 gets their own answer. To
  watch: `hero_logo`, `hero_picture`.
- 2026-12-26 (noon): the sign over the shop is a built one, lit as real ones are (docs/COMPARE-ALL.md, 18). The headline's first words are
  still words in the page, under a picture of them, so what a machine or a screen reader reads hasn't changed. The saved picture has the new
  sign too, and a prospect's logo stands on it in its own colours now, not all in white.
- 2026-12-26 (evening): 78 companies stand on /customers ("Built for brands like these") and /partners ("Built for companies like these"), and
  SpaceXSI and SAP on the home page's wall as companies we're built for. Nothing on file says any of them is a customer or a partner, so for
  outreach: never write to one of them, or about one of them, as if it were. On /partners the wall is by kind, and `#companies-en` opens it: a
  bank, a carrier or a software company can be sent there with the line that is about them. To watch: `wall_yours`, `partner_look` with
  `spacexsi`, `sap` and `yours`.
- 2026-12-27: the home page's pictures of the app (site/img/feat) are taken again from the app as it is now: today's one thing on a phone, whole, and the
  licenses each with its own object. For outreach that shows the product, use these and nothing older.
- 2026-12-27: `/someday` ("Somebody opened your shop"), `/zh/someday` and `/zh-hant/someday`, in the page sitemap and llms.txt: the shop everybody says they'll quit
  and open, in 44 places' own words. For outreach and for press: the film (`/media/someday-wide-en.mp4`, upright `someday-tall-en.mp4`, and `-zh`), 55 seconds, every form in
  it an agency's own. Twenty gift pages (`/someday/jp` …) are noindex: each is for whoever is sent it, with that country's shop and words over the link. The home page
  ends on the same forty-four, and its footer holds every link that stood in a row above it.
- 2026-12-29: `/` opened by a browser in Chinese goes to `/zh`, or to `/zh-hant` when it is in Traditional (site/home.js); every other browser, and every crawler that doesn't say it
  reads Chinese, gets the English page as before, and the hreflang links are unchanged. EN there comes back and stays. The visit keeps who sent it (`pl-from`, site/track.js). For
  outreach to Hong Kong, Macau and Taiwan: send `placetta.com` itself, it opens in Traditional.
- 2026-12-30 (evening, the daily growth queue): South Korea. The K-ETA site's own list of who may apply ("Eligible
  Countries / Applicants", k-eta.go.kr), read whole with curl today: 110 countries and regions enter without a visa, each
  with its stay, the same 110 the public record marks, so it is complete (`FULL`) and a passport not on it is told a visa.
  Of them, the 22 named in the Korean embassy in the Netherlands' notice (nl.mofa.go.kr, 2025-01-09) stay exempt from
  K-ETA to December 31, 2027 (the Ministry of Justice's notice of 2026-11-23 on k-eta.go.kr, "Countries and regions that
  are currently exempt"); the other 88, and the seven British overseas territories (the site's GBD line), apply, for
  10,000 won. What changed for travellers: an American, Japanese, British or Taiwanese passport is told nothing to apply
  for, where before it was offered the K-ETA; 40 passports the record called visa-free (Switzerland, Ireland, Czechia,
  the UAE, Qatar, Greece and 34 more) are told the K-ETA, which Korea asks of them. Six sentences, all read with curl
  today (proof-log.json, proofChecks.json). /visas/south-korea now says 33 passports need nothing, 95 an authorization
  and 88 a visa, in English and Chinese. test:visa-e2e and test:visas check the lists and 18 passports. Score against
  iVisa, VisaHQ and Sherpa's Korea pages: 9.0 (every Korean answer quoted from Korea's own pages and dated; the 22 come
  from an embassy's list of January 2025 carried forward by two extensions, since no current page names them, and the
  K-ETA site's own pop-up can't be read from here).
