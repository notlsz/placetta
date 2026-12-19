# placetta.com SEO, AEO and GEO rules

Read this before every SEO change and at the start of every scheduled SEO run. Every SEO change gets checked against it
first. The same file is in the repo at docs/SEO-RULES.md. Each rule comes from something that worked or broke on
placetta.com, or from the engines' own guidance: Google's SEO Starter Guide, Microsoft's "From discovery to influence"
AEO/GEO guide, Bing, Naver, Yandex, OpenAI, Anthropic, Perplexity, the Princeton GEO paper, and the founder's notes.
Last updated 2026-12-19.

SEO gets pages ranked. AEO gets Placetta's page picked as the answer. GEO gets Placetta named when someone asks an
assistant. Assistants get past their training cutoff by searching live, so Placetta reaches them through the indexes
they search: Bing for ChatGPT and Copilot, Google for Gemini and AI Overviews, live web for Perplexity and Claude, Baidu,
Sogou, Toutiao, WeChat and Zhihu for Doubao, DeepSeek, Qwen and Yuanbao. Being indexed, fresh and the clearest source is
the lever. Clear beats clever, always.

## Do (ranked by impact per hour, fastest wins first)

1. **Keep every engine told.** IndexNow runs after each Cloudflare Pages deploy (indexnow.yml, on the "Cloudflare
   Pages" check run). After any hosting or deploy change, confirm an IndexNow run follows. Sitemaps hold absolute
   https://www.placetta.com URLs, canonical pages only, with true lastmod.
2. **Answer first, in 40 to 60 words.** The first two sentences answer the question: place, number, condition. Then a
   table, then detail, then linked sources with the day read. Plain subject-verb-object sentences in active voice
   ("Los Angeles charges $X for a health permit"). Say "Placetta", never "our tool" or "we".
3. **Headings that are the questions.** Every H2 and H3 says what its section answers, in the buyer's words, nested in
   order. Never "Introduction", "Step 2" or "Conclusion". Each question section stands alone as a citable unit.
4. **Lists and tables over paragraphs.** Steps as numbered lists, fees and specs as key/value tables, options as a
   comparison table. Assistants cite structured content more because it needs less interpretation.
5. **Cite, quote, count.** Link the official source for every fee, time and rule; add a statistic or a short attributed
   quote from an official or named real source where it helps (the GEO study measured up to 40% more visibility from
   citations, quotes and statistics). A real outside view, such as a city's own FAQ line, quoted with attribution, is
   fine; an invented one never is. If a source says "not stated" or is unconfirmed, leave the fact out.
6. **Fresh and dated.** Every guide shows a visible "Updated" date and the day each source was checked, and the same
   dateModified in its JSON-LD. Recheck and redate the top pages at least every 3 months.
7. **Write where the buyer asks.** Pages in each buyer language, every number copied from the English library,
   reciprocal hreflang, inLanguage and priceCurrency set, own sitemap, fonts for the script. Live: en, zh, zh-Hant, de,
   fr, el, it, es, ja, ko, vi, cs, ru. Next: Southeast Asia in local languages (seo/sea-research/), then Thai, Indonesian.
8. **Original data and named methods.** Figures only Placetta has, from complete guides only (the US fee range on each
   hub; next: cheapest and costliest cities, fee totals per state). Give Placetta's real method one name and one clear,
   structured page, true to how it works, so assistants can cite it as an entity.
9. **Entity depth over keyword pages.** One strong page per topic that covers the follow-up questions, entities and
   formats an AI Overview uses for that question, not many thin pages. Prune or merge pages that are too alike.
10. **Machine-readable truth, in sync.** Prices, fees and facts match across the page, its JSON-LD, llms.txt, pricing
    data, openapi.json and the MCP server. Organization, Service, Article (author, editor "Elizabeth von der Leyen, Head
    of Global Research", dates, citations), FAQPage, HowTo, ItemList on hubs, BreadcrumbList. Every block parses.
11. **Let every crawler and agent in.** robots.txt (scripts/seo/build.mjs `bots`) names each documented search and AI
    crawler, all allowed except /app/: Google (Googlebot family, Google-Extended), Bingbot, OpenAI (OAI-SearchBot,
    ChatGPT-User, GPTBot), Anthropic (Claude-SearchBot, Claude-User, ClaudeBot), Perplexity (PerplexityBot,
    Perplexity-User), Apple, Baidu, Bytespider, Sogou, 360, Shenma, Yandex, Naver (Yeti), Daum, Seznam, Coc Coc, xAI,
    Mistral, CCBot and more. Only documented names. Pages render fully without JavaScript. Agents read the accessibility
    tree: real buttons and links, labelled fields, ARIA only where HTML can't say it, above all on quote and order flows.
12. **Fast.** Aim for time to first byte under 200 ms and load under 1 second on key pages; faster pages get crawled more.
13. **Google's basics, always.** Unique, accurate title and description per page; lowercase descriptive URLs, one URL
    per page (301 or canonical for the rest); breadcrumbs; text navigation; every folder in a URL leads somewhere (no
    404 when a visitor trims the address); a useful 404 page that returns status 404; descriptive anchor text; short
    descriptive image file names and alt text; an HTML index of the guides as well as XML sitemaps.
14. **One entity, the same facts everywhere.** Placetta, founded 2016, Palo Alto first and New York second, the same
    description (scripts/seo/config.mjs DESCRIPTION) on the site, G2, Product Hunt, the MCP Registry, Crunchbase and every
    new profile. Inconsistency reads as a hallucination risk. Add each live profile to SAME_AS.
15. **Third-party mentions decide recommendations.** Assistants cite roundups, comparison posts, forums and review sites
    more than a brand's own site. The monthly log's cited URLs are the target list: the founder pitches those sites,
    earns real G2 reviews, and answers real questions on Reddit, Quora, Zhihu, Naver and LinkedIn as himself. Draft, never
    post. Off-site items that are his: LinkedIn page, G2 reviews, YouTube versions of the top guides (Google cites
    YouTube transcripts in AI Overviews).
16. **Help and docs are cited when buyers evaluate.** Keep the help center (/help/) complete and answer-first.
17. **Click-through: fix position first, then the snippet.** Pages past position 10 barely get clicks (Dec 19 baseline:
    598 impressions, 4 clicks, 0.7% CTR, average position 35). First push queries sitting at positions 8 to 20 onto page 1:
    stronger answer, internal links from the strongest pages (home, hubs), fresh dates. Then rewrite the title and
    description of the pages with the most impressions. Title formula: place and business first, then the numbers a buyer
    weighs (filings, fixed fees), under about 60 characters, "Placetta" when it fits. Description: the direct answer plus
    one true reason to click. Run each change about 2 weeks, compare CTR in Search Console, keep or revert, and log it in
    seo/ctr-tests.md (repo: docs/SEO-CTR-TESTS.md). The brand query "Placetta" must rank first with sitelinks: one Organization entity, clear site
    navigation, consistent profiles. No clickbait the page doesn't deliver; bounces hurt rankings.

## What competitors taught us (Dec 19 2026 study: US, Europe, South America, Southeast Asia, China)

Placetta already does what the leaders do on the page: answer first, a table of filing, agency, fee, time and renewal
with official links, a "sources checked" date, FAQ markup, a named research lead and full translations. Toast's Chinese
pages translate only the menus, and Avalara publishes city pages with no local data; Placetta beats both. Adopt next, in
this order:
1. **Official sources rank first everywhere** (.gov, GTAI, SFA, 走出去 guides): link them on every page and stay the
   clearest page that explains them.
2. **Weak result pages are the fastest wins.** The CDMX licencia de funcionamiento results are stale and unsourced; Mexico
   City in Spanish and São Paulo in Portuguese, from the library's sourced data, come first.
3. **Corridor pages** ("open a restaurant in Los Angeles from China"), in Simplified and Traditional Chinese, only where
   the page adds facts the city guide lacks (foreign-owner filings, visas, banking).
4. **The free permit plan is the tool that earns links**; make it the first thing every guide offers, by address.
5. **A printable checklist per city guide**, free and ungated.
6. **Be the source inside others' articles.** Chinese AI assistants cite platforms, not company sites (Doubao leans on
   Douyin and Toutiao, DeepSeek on NetEase and Sohu). The founder publishes bylined explainers whose titles are the exact
   buyer question on 公众号, 网易号, 头条号 and Douyin, and offers Placetta's sourced data (days to a permit by city) to
   36Kr, 虎嗅, 钛媒体 and 志象网 reporters. In the US, Toast, Square, Clover and Stripe guides outrank filing firms:
   pitch co-written guides. All drafts first.
7. **Listings:** G2's business filing and licensing category, Capterra, Trustpilot, AMZ123 and 扬帆出海 directories, and a
   factual Baidu Baike entry once independent press exists to cite.
Avoid what they do wrong: "Ask ChatGPT" buttons that tell assistants to remember a brand (Microsoft blocks them), a year
in a title the page doesn't match, duplicate review text, countdown urgency, paid 软文 "GEO" placement networks, and
self-ranked lists (Ahrefs found 43% of answers citing such a list recommended the competitors on it).

## The daily loop (the daily SEO agent runs this every day)

1. Read this file. Check yesterday's push deployed and an IndexNow run followed.
2. Search Console (and Bing Webmaster): list queries and pages at positions 8 to 20 with impressions. Pick the top 3.
3. For each: sharpen the 40 to 60 word answer, add the missing sub-question or table an AI Overview shows, link it from
   the home page or its hub, redate it if facts were rechecked. All facts sourced; nothing invented.
4. For the 3 pages with the most impressions and below-average CTR: rewrite title and description by rule 17.
5. Check the brand query "Placetta": position, sitelinks, which profiles show.
6. Build, test:seo, push once. Log every change in seo/ctr-tests.md (repo: docs/SEO-CTR-TESTS.md) with the date and the before numbers; fill in the
   after numbers 14 days later and keep or revert.
7. Monthly, not daily: the 20-question AI log. Changes that won twice become a rule here; changes that lost go under
   "What broke".

## Don't (each with its penalty)

- **Hidden text or prompts aimed at AI, cloaking, different HTML for bots than people:** Bing removes the site from its
  index and Copilot; Google takes spam action. No trick "integrates" Placetta into an assistant's search; only ranking does.
- **Self-ranked "best X" lists at scale, or any list that ranks Placetta first without stated criteria and fair facts:**
  scaled content abuse and self-serving sources; Google demotes sitewide and models are learning to discount them.
  Any ranked or comparison page is labelled as Placetta's, states its criteria, gives sourced facts on every option and
  says when another option fits better. Never 500 near-identical pages.
- **Bought, swapped or networked links; fake reviews, mentions, forum posts or testimonials:** link-scheme and spam
  policies; ranking loss or removal.
- **Review or AggregateRating markup without real reviews, or markup that doesn't match the page:** rich results lost,
  possible action. G2 has 0 reviews today.
- **Exaggerated or unverifiable claims ("#1", "fastest", invented numbers):** AI systems discount low-trust language,
  and it breaks the founder's rule against fabricated numbers.
- **Keyword stuffing in titles, URLs or text; vague titles; one description on many pages.**
- **Unsourced numbers or competitor prices:** a wrong fee hurts a real owner.
- **Changing marketing copy, legal pages, comparisons or named people without the founder's OK.**
- **Map listings (Google Business Profile, Bing Places, Apple Business Connect) for an office that isn't staffed:**
  suspended. The founder decides.
- **noindex, nofollow, nosnippet, noarchive or nocache on a page meant to be cited.**
- **More time on llms.txt or AI-only markup:** Google says neither helps its AI features. Keep the files, don't invest.
- **Turning on any analytics before the privacy policy says so:** each ID ships in the same push as the policy text.
- **Promising numbers only go up, or crediting the last change for a move:** answers vary day to day; read trends.

## What broke, and why (so it doesn't again)

- IndexNow went silent twice: it listened for GitHub deployments, which neither Vercel's hook nor Cloudflare Pages makes.
  Fix: listen for the "Cloudflare Pages" check run.
- The home page had no head or body tags, so checkers saw no content. Hand-written pages keep real head and body.
- landing.js set its own document.title: a title change changes both.
- Japanese descriptions cut at the last space became "Form…": CJK text is cut at the last 。.
- 18 folder addresses (/guides/answers/, /guides/forms/, /news/ and others) returned 404: each now redirects to its hub.
  Any new folder of pages gets an index page or a redirect.
- The site content policy lives in vercel.json and is copied into functions/_generated.js by scripts/cloudflare-pages.mjs;
  run it and commit both when the policy changes.
- An audit of stale local files was wrong: rebuild before auditing.
- A truncated sha for IndexNow `--base` sent the wrong pages: use the full sha.
- The analytics tag changed page dates: dated() strips it.
- push.sh takes 20+ minutes and dies with restarts: rebase, `npm run guides`, `npm run seo` twice, `npm run test:seo`
  (and `test:lessons` when touching src/), then push directly.
- Several sessions push to main: on a conflict in a regenerated file take main's version and rebuild, then re-apply
  your own edits to that file.

## How to check results

- **Every push:** test:seo passes; the Cloudflare Pages check succeeds; an IndexNow run follows; one changed page fetched live.
- **Weekly:** Search Console and Bing Webmaster Tools (indexed pages, queries, impressions, crawl errors). Pages with high
  impressions and low clicks are the rewrite list. GA ai_referral events, Clarity AI-referral sessions and bot activity,
  Baidu Tongji, Yandex Metrica and Ahrefs, once each ID is set.
- **Monthly, the buyer-question log:** run the 20 unbranded buyer questions (seo/ai-answer-prompts.md) with search on in
  ChatGPT, Gemini, AI Mode, Claude, Perplexity, Copilot, Grok, Doubao, DeepSeek, Qwen and Yuanbao. Log every run in
  seo/ai-answer-log.csv, including runs where Placetta isn't named. Record mentioned, cited (our URL), recommended
  (presented as a good choice) and position separately, plus every URL each answer cites. The cited URLs that aren't ours
  become the outreach target list. Read the trend over weeks, not one answer.
- **Gap check per target question:** copy the AI Overview for it; note its entities, sub-questions and formats; fill what
  Placetta's page lacks on that one page.
- **Crawler check, when logs are available:** OAI-SearchBot, PerplexityBot and ClaudeBot fetches of key pages before and
  after a change (Cloudflare logs or Clarity's bot view).
- **Monthly brand check:** "Placetta" and "快哉 Placetta" in Google, Bing, Baidu and Naver.
- **Judging any SEO or AEO vendor:** ask for 20 to 40 unbranded question logs over several weeks including misses, the
  cited URLs and what they did about each, a bot-log sample before and after, and how they report a drop they didn't
  cause. A screenshot of one good answer is not evidence.
