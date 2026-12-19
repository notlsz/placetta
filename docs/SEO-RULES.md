# placetta.com SEO, AEO and GEO rules

Read this before every SEO change and at the start of every scheduled SEO run. Every SEO change gets checked against it
first. The same file is in the repo at docs/SEO-RULES.md. Each rule comes from something that worked or broke on
placetta.com, or from the engines' own guidance (Google, Bing, Naver, Yandex, OpenAI, Anthropic, Perplexity).
Last updated 2026-12-19.

Ranking in an AI assistant means being cited, linked or named in its answer. ChatGPT search and Copilot lean on Bing;
Gemini and AI Overviews on Google; Perplexity searches live; Claude uses web search and its own crawlers; Doubao,
DeepSeek, Qwen and Yuanbao lean on Chinese sources (Baidu, Toutiao, Quark, Sogou, WeChat, Zhihu). So the work is the
same everywhere: be indexed, be the clearest source, and be mentioned by others.

## Do (ranked by impact per hour, fastest wins first)

1. **Keep every engine told.** IndexNow runs after each Cloudflare Pages deploy (indexnow.yml, on the "Cloudflare
   Pages" check run). After any hosting or deploy change, confirm an IndexNow run follows the next deploy. Sitemaps hold
   absolute https://www.placetta.com URLs, canonical pages only, with true lastmod.
2. **Answer first.** Each page opens with the direct answer in 20 to 90 words naming the place, the number and the
   condition; then a table; then linked sources with the day read. Question headings with the answer under each. One
   intent per page. Pages read fully without JavaScript.
3. **Only sourced facts.** Every fee, time and rule comes from an official page or law text. If a source says "not
   stated" or is unconfirmed, leave the fact out.
4. **Write where the buyer asks.** Pages in each buyer language, every number copied from the English library,
   reciprocal hreflang, own sitemap, fonts that cover the script. Live: en, zh, zh-Hant, de, fr, el, it, es, ja, ko, vi,
   cs, ru. Next: Southeast Asia pages in local languages (research in seo/sea-research/), then Thai and Indonesian.
5. **Original data beats rewrites.** Quotable figures only Placetta has, from complete guides only: the US fee range on
   each business hub. Add more (cheapest and costliest cities, fee totals per state).
6. **Let every crawler in by name.** robots.txt (scripts/seo/build.mjs `bots`) names each documented search and AI
   crawler, all allowed except /app/: Google (Googlebot and its Image, Video, News, InspectionTool, GoogleOther,
   Google-Extended), Bingbot, OpenAI (OAI-SearchBot, ChatGPT-User, GPTBot), Anthropic (Claude-SearchBot, Claude-User,
   ClaudeBot), Perplexity (PerplexityBot, Perplexity-User), Apple, Baidu, Bytespider, Sogou, 360, Shenma (YisouSpider),
   Yandex (and YandexAdditional), Naver (Yeti), Daum, Seznam, Coc Coc, xAI, Mistral, CCBot and more. Only names the
   operator or a crawler directory documents; never invent one.
7. **One entity, the same facts everywhere.** Placetta, founded 2016, Palo Alto first and New York second, the same
   description (scripts/seo/config.mjs DESCRIPTION) on the site, G2, Product Hunt, the MCP Registry and every new
   profile. Add each live profile to SAME_AS.
8. **Earn real mentions.** AI tools trust what others say: real customer reviews on G2, Crunchbase, press, Zhihu and
   WeChat for Chinese assistants, Naver Blog for Naver. These need the founder's accounts: draft, never post.
9. **True, complete structured data.** Organization, Service, Article (author, editor "Elizabeth von der Leyen, Head of
   Global Research", dates, citations), FAQPage, HowTo, BreadcrumbList. Every block parses (test:seo).
10. **Feeds and verification stay in the build.** RSS (/guides/feed.xml, /guides/zh/feed.xml) for Naver. Each engine's
    verification tag or file (config.mjs VERIFY, site/ files) stays, and stays out of page checks.

## Don't (each with its penalty)

- **Hidden text or prompts aimed at AI, cloaking, different content for crawlers:** Bing removes the site from its index
  and Copilot; Google takes spam action.
- **Bought, swapped or networked links; fake reviews or mentions:** link-scheme and spam policies; ranking loss or removal.
- **Review or AggregateRating markup without real reviews, or markup that doesn't match the page:** engines drop the
  site's rich results and can act on it. G2 has 0 reviews today.
- **A page per variant of one question (scaled content abuse):** sitewide demotion. Near-duplicates stay noindexed by
  the build; add a page only when it states something no other page does.
- **Unsourced numbers or competitor prices:** a wrong fee hurts a real owner and breaks trust with every engine.
- **Changing marketing copy, legal pages, comparisons or named people without the founder's OK.**
- **Map listings (Google Business Profile, Bing Places, Apple Business Connect) for an office that isn't staffed:**
  suspended. The founder decides.
- **noindex, nofollow, nosnippet, noarchive or nocache on a page meant to be cited:** Copilot and others can't quote it.
- **More time on llms.txt or AI-only markup:** Google says neither helps its AI features. Keep the files, don't invest.
- **Turning on analytics before the privacy policy says so:** GA and Clarity ship in the same push as the policy text.

## What broke, and why (so it doesn't again)

- IndexNow went silent twice: it listened for GitHub deployments, which neither Vercel's hook nor Cloudflare Pages makes.
  Fix: listen for the "Cloudflare Pages" check run.
- The home page had no head or body tags, so checkers saw no content. Hand-written pages keep real head and body.
- landing.js set its own document.title: a title change changes both.
- Japanese descriptions cut at the last space became "Form…": CJK text is cut at the last 。.
- An audit of stale local files was wrong: rebuild before auditing.
- A truncated sha for IndexNow `--base` sent the wrong pages: use the full sha.
- The analytics tag changed page dates: dated() strips it.
- push.sh takes 20+ minutes and dies with restarts: rebase, `npm run guides`, `npm run seo` twice, `npm run test:seo`
  (and `test:lessons` when touching src/), then push directly.
- Several sessions push to main: on a conflict in a regenerated file take main's version and rebuild, then re-apply
  your own edits to that file.

## How to check results

- **Every push:** test:seo passes; the Cloudflare Pages check succeeds; an IndexNow run follows; one changed page fetched live.
- **Weekly:** Google Search Console and Bing Webmaster Tools (indexed pages, queries, impressions, crawl errors). Google
  Analytics ai_referral events and Clarity AI-referral sessions, once their IDs are set.
- **Monthly:** run the 20 buyer questions (seo/ai-answer-prompts.md) in ChatGPT, Gemini, AI Mode, Claude, Perplexity,
  Copilot, Grok, Doubao, DeepSeek, Qwen and Yuanbao. Log each in seo/ai-answer-log.csv (mentioned, cited URL,
  recommended, position, competitors named). Track the trend, not one answer.
- **Monthly brand check:** "Placetta" and "快哉 Placetta" in Google, Bing, Baidu and Naver; note where placetta.com shows.
