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
