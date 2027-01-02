#!/usr/bin/env node
/* npm run test:seo: crawls site/ the way a search or AI crawler that runs no JavaScript does, and checks what it finds.
   One line per check, exits 1 on any failure. What it covers (the websiteaiscore and searchscore rubrics, plus our rules):
   crawler access (robots.txt, no stray noindex), the sitemap index and its lastmods, llms.txt matching the real coverage,
   the IndexNow key, a real 404, one origin everywhere (scripts/seo/config.mjs), and on every page: one h1, title and
   description, canonical, Open Graph and Twitter cards, heading order, JSON-LD that parses and links to the Organization,
   FAQ markup that matches the visible questions word for word, Article dates and authors, reciprocal hreflang, answer-first
   openings and tables on the guides, and the landing page's copy, FAQ and definition readable without JavaScript.
   It also runs `node scripts/seo/build.mjs --check`, so a page that wasn't rebuilt fails here. */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { ORG_ID, ORIGIN } from "./seo/config.mjs";
import { hantData, hantScript, toHant } from "./hant.mjs";
import { FDA, REG } from "./seo/fda.mjs";
import { cityPlan } from "./plan-files.mjs";
import { WHY } from "./seo/why.mjs";
import { COMPANIES, KINDS } from "./seo/companies.mjs";
import { OFF as UNI_OFF } from "./seo/universities.mjs";
import { inHant } from "../src/site/planLink.ts";

let fails = 0, passes = 0;
const results = [];
function check(name, ok, detail = "") { if (ok) passes++; else { fails++; results.push(`FAIL ${name}${detail ? `: ${String(detail).slice(0, 400)}` : ""}`); } }
const group = (name, fn) => { const before = fails; fn(); console.log(`${fails === before ? "ok  " : "FAIL"} ${name}`); };

const read = f => readFileSync(f, "utf8");
const strip = h => h.replace(/<(script|style|svg|noscript|template|textarea)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
const norm = s => s.replace(/\s+/g, " ").trim();
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
/** The page without elements carrying the hidden attribute (alternate-language blocks, closed views). */
function visible(html) {
  const re = /<([a-zA-Z0-9]+)\b[^>]*\shidden(?:=""|\b)[^>]*>/g; let m, out = "", last = 0;
  while ((m = re.exec(html))) {
    const tag = m[1].toLowerCase(); if (VOID.has(tag)) continue;
    const t = new RegExp(`<(/?)${tag}(?=[\\s>/])[^>]*>`, "gi"); t.lastIndex = m.index + m[0].length; let d = 1, x;
    while ((x = t.exec(html))) { if (x[1]) { if (!--d) break; } else if (!x[0].endsWith("/>")) d++; }
    out += html.slice(last, m.index); last = x ? x.index + x[0].length : html.length; re.lastIndex = last;
  }
  return out + html.slice(last);
}
const bodyOf = h => { const i = h.search(/<body\b/i); return (i >= 0 ? h.slice(i) : h.slice(h.indexOf("</style>") + 8)).replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, ""); };
const metaOf = (h, attr, name) => (h.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`)) ?? [])[1];
const linkOf = (h, rel) => (h.match(new RegExp(`<link rel="${rel}" href="([^"]*)"`)) ?? [])[1];
const lds = h => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => m[1]);
// a page's address is its file without ".html" (Cloudflare Pages answers /x.html with a 308 to /x; scripts/seo/config.mjs,
// prettyUrls), and a folder's page is its folder; the file an address is served from is the reverse
const fileFor = url => { const p = new URL(url).pathname; const q = p.endsWith("/") ? p + "index.html" : /\.[a-z0-9]+$/i.test(p) ? p : p + ".html"; return "site" + q; };
const urlFor = file => ORIGIN + file.slice(4).replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "");
const DATE = /^\d{4}-\d\d-\d\d(T[\d:.]+(Z|[+-]\d\d:\d\d)?)?$/;
const today = new Date().toISOString().slice(0, 10);

/* ------------------------------------------------------------ the files every crawler reads */
group("robots.txt: everything open but /app/, sitemap on the origin", () => {
  const r = read("site/robots.txt");
  check("robots has a * group", /User-agent: \*\nAllow: \/\nDisallow: \/app\/\n/.test(r));
  check("robots blocks nothing else", !/Disallow: \/\s*$/m.test(r) && [...r.matchAll(/Disallow: (\S+)/g)].every(m => m[1] === "/app/"), r.match(/Disallow: .*/g));
  check("robots names the sitemap", r.includes(`Sitemap: ${ORIGIN}/sitemap.xml`));
  for (const bot of ["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "Bingbot", "Baiduspider"]) check(`robots welcomes ${bot}`, r.includes(`User-agent: ${bot}\nAllow: /`));
});

const sitemapUrls = new Map(); // url -> lastmod
group("sitemap index split by type, every URL live, dated and canonical", () => {
  const idx = read("site/sitemap.xml");
  check("sitemap.xml is an index", idx.includes("<sitemapindex"));
  const kids = [...idx.matchAll(/<sitemap><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod><\/sitemap>/g)];
  check("index lists at least 5 sitemaps", kids.length >= 5, kids.length);
  for (const [, loc, lm] of kids) {
    check(`child on origin ${loc}`, loc.startsWith(ORIGIN + "/sitemaps/"));
    check(`child lastmod ${loc}`, DATE.test(lm) && lm <= today, lm);
    const f = "site" + new URL(loc).pathname; check(`child exists ${f}`, existsSync(f));
    if (!existsSync(f)) continue;
    for (const m of read(f).matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)) sitemapUrls.set(m[1], m[2]);
  }
  let bad = [];
  for (const [u, lm] of sitemapUrls) {
    if (!u.startsWith(ORIGIN + "/")) bad.push("off origin " + u);
    else if (!lm || !DATE.test(lm) || lm > today) bad.push("lastmod " + u);
    else if (!existsSync(fileFor(u))) bad.push("missing " + u);
  }
  check("every sitemap URL is on the origin, dated and has a file", !bad.length, bad.slice(0, 5));
  check("sitemaps hold the website and the guides", sitemapUrls.has(ORIGIN + "/") && sitemapUrls.has(ORIGIN + "/about") && sitemapUrls.has(ORIGIN + "/guides/") && sitemapUrls.size > 1000, sitemapUrls.size);
});

const data = JSON.parse(read("site/guides/data.json"));
group("llms.txt and llms-full.txt match the real coverage", () => {
  const t = read("site/llms.txt"), full = read("site/llms-full.txt"), cov = data.coverage;
  check("llms.txt starts with the name and a summary", /^# Placetta\n\n> /.test(t));
  check("llms.txt states the real city count", t.includes(`${cov.cities} cities in ${cov.countries} countries`) && !/\b66 cities\b/.test(t), (t.match(/\d+ cities/g) || []).join(","));
  check("llms.txt states the real form count", t.includes(`${cov.official_forms} official forms`));
  const links = [...t.matchAll(/\]\((https?:[^)]+)\)/g)].map(m => m[1]);
  const off = links.filter(u => !u.startsWith(ORIGIN + "/")), missing = links.filter(u => u.startsWith(ORIGIN) && !/\.(txt|json)$/.test(u) && !/\/(feed|rss)\.xml$/.test(u) && !existsSync("site" + new URL(u).pathname) && !existsSync(fileFor(u.replace(/\.md$/, ".html").replace(/\/index\.html$/, "/"))));   // .md copies and the feeds are made at build (scripts/agent-ready.mjs) from pages that must exist
  check("llms.txt links are on the origin", !off.length, off.slice(0, 3));
  check("llms.txt links all resolve", !missing.length, missing.slice(0, 3));
  // What an AI agent is told Placetta costs (the MCP server's pricing tool) is the landing page's own price table.
  const prices = read("src/publishedPrices.ts"), tiers = [...read("site/landing.js").matchAll(/\{l:\["([^"]+)","[^"]+"\],v:\["([^"]+)","[^"]+"\],u:\["([^"]*)",/g)].map(m => [m[1], m[2] + m[3]]);
  check("the landing page's price table was read", tiers.length >= 4 && tiers.some(x => x[1] === "Free"), JSON.stringify(tiers));
  check("the prices agents are told are the landing page's, row for row", tiers.every(([name, price]) => prices.includes(JSON.stringify(name)) && prices.includes(JSON.stringify(price))) && (prices.match(/"name": \[/g) || []).length === tiers.length, JSON.stringify(tiers));
  check("llms.txt and agents.txt say which MCP tools need no sign-in", /No sign-in for permit plans/.test(t) && /start_plan/.test(read("site/agents.txt")) && /"required": false/.test(read("site/.well-known/mcp/server-card.json")));
  check("llms.txt links About, editorial policy and pricing", t.includes(`(${ORIGIN}/about)`) && t.includes(`(${ORIGIN}/editorial)`) && t.includes("## Pricing"));
  // the host takes 20,000 files and drops the guides' Markdown copies, so neither file names one (docs/LESSONS.md,
  // 2026-12-18: every guide named a copy that answered 404)
  check("llms.txt and agents.txt name no Markdown copy of a guide", !/\/guides\/[^)\s,]*\.md\b/.test(t) && !/\/guides\/[^)\s,]*\.md\b/.test(read("site/agents.txt")));
  check("llms-full.txt has the guides", full.split("\n### ").length > 100);
});

group("IndexNow key and a real 404", () => {
  const keys = readdirSync("site").filter(f => /^[0-9a-f]{32}\.txt$/.test(f));
  check("one IndexNow key file whose content is its name", keys.length === 1 && read("site/" + keys[0]).trim() === keys[0].slice(0, 32), keys);
  check("IndexNow workflow runs on production deploys", existsSync(".github/workflows/indexnow.yml") && read(".github/workflows/indexnow.yml").includes("deployment_status"));
  // each page is sent once, when its sitemap entry changes: the workflow hands the script the last deploy that went live
  check("IndexNow sends only what changed since the last deploy", read(".github/workflows/indexnow.yml").includes("--base {0}") && /changedSince\(BASE\)/.test(read("scripts/indexnow.mjs")));
  const nf = read("site/404.html");
  check("404.html exists and is noindex", /<meta name="robots" content="noindex/.test(nf));
  const v = JSON.parse(read("vercel.json"));
  check("no catch-all rewrite turns missing pages into 200s", !(v.rewrites ?? []).some(r => /^\/(\(\.\*\)|:path\*|\*)$/.test(r.source)), (v.rewrites ?? []).map(r => r.source));
  // 2026-12-03: 60 of the day's 100 Vercel builds were previews of side branches, and a fix for a broken upload waited
  // behind them. Only main builds; a branch whose name has a slash is matched by "**" (docs/LESSONS.md).
  const de = v.git?.deploymentEnabled ?? {};
  check("only main is built by Vercel: every other branch is off", de["*"] === false && de["**"] === false && de.main === true && Object.entries(de).every(([k, on]) => k === "main" || on === false), de);
  check("help articles are real files, not only a rewrite", readdirSync("site/help").some(f => statSync("site/help/" + f).isDirectory()));
});

group("every page is in sync with npm run seo", () => {
  try { execFileSync("node", ["scripts/seo/build.mjs", "--check"], { stdio: "pipe" }); check("seo --check", true); }
  catch (e) { check("seo --check", false, String(e.stdout) + String(e.stderr)); }
  // and stays so tomorrow: a page dated by the day the build runs, not by its content, went stale at midnight UTC and
  // turned every next day's push red (/customers, 2026-12-07; docs/LESSONS.md)
  try { execFileSync("node", ["scripts/seo/build.mjs", "--check"], { stdio: "pipe", env: { ...process.env, SEO_TODAY: "2099-01-01" } }); check("seo --check on a later day", true); }
  catch (e) { check("seo --check on a later day", false, String(e.stdout) + String(e.stderr)); }
});

/* ------------------------------------------------------------ every page */
function walk(d, out = []) { for (const f of readdirSync(d)) { const p = d + "/" + f; if (statSync(p).isDirectory()) { if (f !== "app" && f !== "sponsors") walk(p, out); } else if (p.endsWith(".html")) out.push(p); } return out; }
// a search engine's verification file (yandex_*.html, naver*.html, google*.html) is its own bare page, not one of ours
// and where the sign by the register leads (site/d.html) is a screen for whoever is on shift, never a search result
const files = walk("site").filter(f => !/\/404\.html$/.test(f) && f !== "site/d.html" && f !== "site/line.html" && f !== "site/card.html" && f !== "site/shift.html" && !/^site\/(app|legal)\//.test(f) && !/^site\/(yandex_[0-9a-f]+|naver[0-9a-f]+|google[0-9a-f]+)\.html$/.test(f));
const pages = new Map(files.map(f => [f, read(f)]));
const hostRe = /https?:\/\/(?:www\.)?placetta\.com/g;

/* Cloudflare Pages answers /x.html with a 308 to /x. A canonical, hreflang, og:url, JSON-LD address or sitemap entry
   that names the .html address points search and answer engines at a redirect: two signals that disagree, and hreflang
   that doesn't land is dropped (docs/LESSONS.md, 2026-12-18; 16,000 pages named one for a week). */
/* The founder, 2026-12-18: "make sure all 12,000 pages are linked to our guide search". The hub's lists hold about 1,700;
   its search (site/guides/search-<l>.json) must reach every guide page in the sitemaps, in each script. */
group("the guides' search reaches every page in the sitemaps", () => {
  const idx = l => new Set(JSON.parse(read(`site/guides/search-${l}.json`)).map(r => r[1]));
  const en = idx("en"), zh = idx("zh"), hant = idx("zh-hant");
  const locs = readdirSync("site/sitemaps").filter(f => /^guides-/.test(f)).flatMap(f => [...read("site/sitemaps/" + f).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].slice((ORIGIN + "/guides/").length)));
  const off = locs.filter(u => !(u.startsWith("zh-hant/") ? hant : u.startsWith("zh/") ? zh : en).has(u) && !zh.has(u));
  check(`every sitemap page is in the search (${locs.length} pages)`, locs.length > 10000 && !off.length, off.slice(0, 5));
  check("every search result is a page that exists", [...en, ...zh, ...hant].every(u => existsSync(fileFor(ORIGIN + "/guides/" + u))));
  check("each hub loads its own script's index", ["", "zh/", "zh-hant/"].every((p, i) => read(`site/guides/${p}index.html`).includes(`data-index="/guides/search-${["en", "zh", "zh-hant"][i]}.json"`)) && !read("site/guides/index.html").includes("@@SEARCH_N@@"));
});
/* The founder, 2026-12-19: "Start with your agent", as shopify.com has it. The hero's button hands any AI agent
   /SKILL.md, which connects the MCP server the server card names and uses only tools it lists. */
group("Start with your agent: the button, the guide it hands over, and the server the guide names", () => {
  const sk = read("site/SKILL.md"), card = JSON.parse(read("site/.well-known/mcp/server-card.json")), url = card.transport.url;
  check("the hero carries no agent button (the founder, 2026-12-19: delete it); agents find the guide in llms.txt", ["site/index.html", "site/zh.html", "site/zh-hant.html"].every(f => !read(f).includes('id="hAgent"')));
  check("SKILL.md has a name and description, and names the server card's address", /^---\nname: placetta\ndescription: .{40,}\n---/.test(sk) && sk.includes(url) && url === ORIGIN + "/mcp");
  const tools = new Set(card.tools.map(x => x.name)), named = [...sk.matchAll(/`([a-z_]+)`/g)].map(m => m[1]).filter(x => x.includes("_") || ["quote", "pricing"].includes(x));
  check("every tool the guide names is on the server", named.length >= 4 && named.every(n => tools.has(n)), named.filter(n => !tools.has(n)));
  check("llms.txt points agents at the guide", read("site/llms.txt").includes("/SKILL.md"));
});
/* The founder, 2026-12-18: a sponsor clickable for companies interested in sponsoring. Every strip ends with it. */
group("every sponsors strip asks the next sponsor in, and the page it opens takes the request", () => {
  const strips = [...pages].filter(([, h]) => h.includes('class="sponsors"')), off = strips.filter(([, h]) => !/<a class="sp-you" href="\/sponsor\.html(?:\?lang=zh)?"/.test(h)).map(([f]) => f);
  check(`every sponsors strip ends with Become a sponsor (${strips.length} pages)`, strips.length > 1000 && !off.length, off.slice(0, 5));
  const sp = read("site/sponsor.html");
  check("the sponsor page has its form, in English and Chinese, kept as source sponsor", (sp.match(/data-sp-form/g) || []).length === 2 && (sp.match(/data-sp-quick/g) || []).length === 2 && read("site/sponsor.js").includes('source: "sponsor"'));
  check("the sponsor page prints no price and no reader count", !/\$\d|visitors|readers a month|monthly readers/i.test(sp.replace(/<script[\s\S]*?<\/script>/g, "")));
});
/* The founder, 2026-12-20: a partner page like Anthropic's, OpenAI's and Stripe's, giving revenue share to whoever brings
   clients. Its only numbers are the program's own terms, which must match what the partner dashboard pays. */
group("the partner page takes requests and states the program's own terms", () => {
  const pt = read("site/partners.html"), api = read("src/cloud/partnersApi.ts");
  check("by application only: one application form per language, kept as source partner, asking role, website, volume and markets", (pt.match(/data-pt-form/g) || []).length === 2 && !pt.includes("data-pt-quick") && /name="role"[^>]*required/.test(pt) && /name="website"[^>]*required/.test(pt) && /name="markets"[^>]*required/.test(pt) && pt.includes("By application only.") && read("site/partners.js").includes('source: "partner"'));
  check("the founder's line over the partners' marks, in both languages", pt.includes("We partner with Fortune 500s and hyper-scaling companies across 100+ industries.") && pt.includes("我们与财富 500 强企业和高速成长的公司合作，覆盖 100 多个行业。"));
  check("20% for three years, as the dashboard's default terms and the database's", /plan_pct: 20, fee_pct: 20, months: 36/.test(api) && /plan_pct = 20, fee_pct = 20/.test(read("supabase/migrations/20261220120000_partner_terms_20.sql")) && pt.includes("You earn 20% of what it pays Placetta, for three years.") && pt.includes("三年内，它付给快哉的每一笔费用，您都获得 20%。"));
  check("six ways to partner, each with its icon, in both languages", (pt.match(/<li><img src="\/img\/services\//g) || []).length === 12);
  check("the hero's dashboard is labelled an illustration", pt.includes("Illustration: the standard terms applied to list prices") && pt.includes("示意图：按标准条款和公开价格计算"));
});
group("every address the engines read is the page itself, not a redirect", () => {
  const SAME = new RegExp(ORIGIN.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "/[^\"'<>\\s)]*\\.html\\b");
  const off = [...pages].filter(([, h]) => SAME.test(h)).map(([f]) => f);
  check(`no page names an address on the site ending in .html (${pages.size} pages)`, !off.length, off.slice(0, 5));
  const texts = ["site/llms.txt", "site/llms-full.txt", "site/agents.txt", "site/robots.txt", "site/sitemap.xml", "site/guides/urls.txt", ...readdirSync("site/sitemaps").map(f => "site/sitemaps/" + f)];
  const offText = texts.filter(f => existsSync(f) && SAME.test(read(f)));
  check("no sitemap, llms file or IndexNow list names one", !offText.length, offText);
  check("an address ending in .html is still a page of its own (the links inside pages keep it)", existsSync(fileFor(ORIGIN + "/about")) && fileFor(ORIGIN + "/about") === "site/about.html" && urlFor("site/guides/index.html") === ORIGIN + "/guides/");
  check("Vercel would answer at the same addresses (cleanUrls)", JSON.parse(read("vercel.json")).cleanUrls === true);
});

group("the page the sign opens (/d) is for the person holding the phone, and for no one else", () => {
  const h = read("site/d.html");
  check("kept out of search, and of the sitemap", /<meta name="robots" content="noindex">/.test(h) && !read("site/sitemaps/pages.xml").includes("<loc>" + ORIGIN + "/d</loc>"));
  check("no counter on it, ours or anyone's: its buttons hold a manager's name and number", !/track\.js|ga\.js|clarity|googletagmanager|speculationrules|https?:\/\/(?!www\.placetta\.com)/.test(h));
  check("its few files and nothing else", [...h.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).filter(u => u !== "/door#steps").sort().join() === "/door.css,/door.js,/favicon.svg,/fonts/fonts.css", [...h.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).join());
  check("without scripts it still says 911, ask for ID, call your manager", /<noscript>[\s\S]*911[\s\S]*photo ID[\s\S]*manager/.test(h));
});
group("the line outside a store (/line) is for whoever stands in front of it", () => {
  const h = read("site/line.html"), own = [...h.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).sort().join();
  check("kept out of search, and of the sitemap", /<meta name="robots" content="noindex">/.test(h) && !read("site/sitemaps/pages.xml").includes("<loc>" + ORIGIN + "/line</loc>"));
  check("nobody else's script on it, and its few files", own === "/favicon.svg,/fonts/fonts.css,/line.css,/line.js,/media/plan/shop-shut.avif,/track.js", own);
  check("the card a friend sees says what it is, with a picture that is there", /og:title" content="Save a place in line"/.test(h) && existsSync("site/media/og-line.jpg") && existsSync("site/media/plan/line.webp"));
});
group("a guest's card (/card) is for whoever scans the code by a register", () => {
  const h = read("site/card.html"), own = [...h.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).sort().join();
  check("kept out of search, and of the sitemap", /<meta name="robots" content="noindex">/.test(h) && !read("site/sitemaps/pages.xml").includes("<loc>" + ORIGIN + "/card</loc>"));
  check("no counter on it, ours or anyone's, and its few files", own === "/card.css,/card.js,/favicon.svg,/fonts/fonts.css,/media/plan/line.webp", own);
  check("the card a friend sees says what it is, with a picture that is there", /og:title" content="Your scarf starts here"/.test(h) && existsSync("site/media/og-run.jpg"));
});
group("the crew's games (/shift) are for whoever works there", () => {
  const h = read("site/shift.html"), own = [...h.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).sort().join();
  check("kept out of search, and of the sitemap", /<meta name="robots" content="noindex">/.test(h) && !read("site/sitemaps/pages.xml").includes("<loc>" + ORIGIN + "/shift</loc>"));
  check("no counter on it, ours or anyone's, and its few files", own === "/favicon.svg,/fonts/fonts.css,/run.css,/shift.js", own);
  check("sent to somebody, it says what it is", /og:title" content="Half a minute before your shift"/.test(h));
});
group(`every page (${files.length}): one h1, title, description, canonical, cards, JSON-LD, one origin`, () => {
  const bad = {};
  const note = (k, f) => { (bad[k] ??= []).push(f); };
  for (const [f, h] of pages) {
    const v = visible(h), b = bodyOf(v);
    const h1 = (b.match(/<h1\b/g) ?? []).length; if (h1 !== 1) note("one visible h1", `${f} (${h1})`);
    // (a gift's own address, /someday/jp: the title and the line under it are what a chat shows, said in a breath, and no search engine is asked to read it)
    const gift = /^site\/someday\/[a-z]{2}\.html$/.test(f) && /noindex/.test(metaOf(h, "name", "robots") ?? "");
    const title = (h.match(/<title>([^<]*)<\/title>/) ?? [])[1] ?? ""; if (title.length < (gift ? 5 : 10) || title.length > 130) note("title 10-130 chars", `${f} "${title}"`);
    const desc = metaOf(h, "name", "description") ?? ""; const zh = /<html lang="(zh-(CN|Hant)|ja|ko)"/.test(h), lo = zh ? 18 : 40; if (desc.length < (gift ? 8 : lo) || desc.length > 320) note("description 40-320 chars (18 for Chinese)", `${f} (${desc.length})`);
    if ((h.match(/<meta name="description"/g) ?? []).length !== 1 || (h.match(/<link rel="canonical"/g) ?? []).length !== 1) note("one description and one canonical", f);
    const canon = linkOf(h, "canonical"); if (canon !== urlFor(f)) note("canonical is the page's own URL on the origin", `${f} ${canon}`);
    const robots = metaOf(h, "name", "robots") ?? ""; if (sitemapUrls.has(urlFor(f)) && /noindex/.test(robots)) note("no noindex on a sitemap page", f);
    if (!/noindex/.test(robots) && !sitemapUrls.has(urlFor(f))) note("every indexable page is in a sitemap", f);
    for (const [a, n] of [["property", "og:title"], ["property", "og:description"], ["property", "og:image"], ["property", "og:url"], ["name", "twitter:card"]]) if (!metaOf(h, a, n)) note(`${n} present`, f);
    if (metaOf(h, "property", "og:url") && metaOf(h, "property", "og:url") !== canon) note("og:url equals canonical", f);
    const hosts = [...new Set((h.match(/<head>[\s\S]*?<\/head>|<!-- seo:head -->[\s\S]*?<!-- \/seo:head -->/g) ?? []).join("").match(hostRe) ?? [])];
    if (hosts.some(x => x !== ORIGIN)) note("one origin in the head", `${f} ${hosts}`);
    // heading order: never skip a level going down
    let prev = 0; for (const m of b.matchAll(/<h([1-6])\b/g)) { const n = +m[1]; if (prev && n > prev + 1) { note("heading levels don't skip", `${f} h${prev}->h${n}`); break; } prev = n; }
    const blocks = lds(h); if (!blocks.length) note("has JSON-LD", f);
    for (const s of blocks) {
      let j; try { j = JSON.parse(s); } catch (e) { note("JSON-LD parses", `${f} ${e.message}`); continue; }
      if (j["@context"] !== "https://schema.org" || !j["@type"]) { note("JSON-LD has @context and @type", f); continue; }
      const txt = JSON.stringify(j); for (const u of txt.match(hostRe) ?? []) if (u !== ORIGIN) { note("JSON-LD on the origin", f); break; }
      if (/Article$/.test(j["@type"])) {
        for (const k of ["headline", "datePublished", "dateModified", "author", "publisher", "image"]) if (!j[k]) note(`Article has ${k}`, f);
        if (!DATE.test(j.datePublished ?? "") || !DATE.test(j.dateModified ?? "") || j.datePublished > j.dateModified) note("Article dates are ISO and in order", `${f} ${j.datePublished} ${j.dateModified}`);
        if (j.author?.["@id"] !== ORG_ID && j.author?.["@type"] !== "Person") note("Article author is the Organization entity or a Person", f);
      }
      if (j["@type"] === "FAQPage") for (const q of j.mainEntity ?? []) {
        // spaces dropped on both sides: tags inside Chinese text leave spaces the source never had
        const vis = strip(b).replace(/[\s\u2060]/g, ""), sq = x => norm(x).replace(/\s/g, "");      // U+2060 only keeps a name on one line
        if (!vis.includes(sq(q.name))) note("FAQ question is visible on the page", `${f} "${q.name}"`);
        if (!vis.includes(sq(q.acceptedAnswer?.text ?? "").slice(0, 160))) note("FAQ answer is visible on the page", `${f} "${q.name}"`);
      }
      if (j["@type"] === "Organization" && (j["@id"] !== ORG_ID || !j.logo || !j.url)) note("Organization has @id, logo and url", f);
      if (j.sameAs && !j.sameAs.every(u => /^https:\/\//.test(u))) note("sameAs are https URLs", f);
      if (j.aggregateRating || txt.includes("AggregateRating") || txt.includes('"Review"')) note("no ratings or reviews in markup", f);
    }
    const vt = strip(b); if (/ · |•/.test(vt)) note("no dot separators in copy", f);
  }
  for (const [k, fs] of Object.entries(bad)) check(k, false, `${fs.length}: ${fs.slice(0, 4).join(" | ")}`);
  if (!Object.keys(bad).length) check("all page checks", true);
});

group("Organization entity on the landing, About and guides hub", () => {
  for (const f of ["site/index.html", "site/about.html", "site/guides/index.html"]) {
    const orgs = lds(pages.get(f)).map(s => JSON.parse(s)).filter(j => j["@type"] === "Organization");
    check(`${f} has the Organization`, orgs.length === 1 && orgs[0]["@id"] === ORG_ID && orgs[0].name === "Placetta" && orgs[0].alternateName === "快哉", orgs.length);
  }
  const site = lds(pages.get("site/index.html")).map(s => JSON.parse(s));
  check("landing has the WebSite with a SearchAction", site.some(j => j["@type"] === "WebSite" && j.potentialAction?.["@type"] === "SearchAction"));
  const svc = site.find(j => j["@type"] === "Service");
  // the simple model: the store plan, a new license, a complex license and a renewal (the free plan preview has no Offer)
  check("landing has the Service with offers", svc && svc.hasOfferCatalog.itemListElement.length >= 4, svc?.hasOfferCatalog?.itemListElement?.length);
  const html = pages.get("site/index.html"), vis = strip(html);
  for (const o of svc?.hasOfferCatalog.itemListElement ?? []) {
    const p = o.price ?? o.priceSpecification?.minPrice; check(`offer ${o.name} price is on the page`, vis.includes("$" + Number(p).toLocaleString("en-US")), p);
  }
  check("About page has an AboutPage", lds(pages.get("site/about.html")).some(s => JSON.parse(s)["@type"] === "AboutPage"));
});

group("landing page readable without JavaScript", () => {
  const h = pages.get("site/index.html"), b = bodyOf(visible(h));
  const h1At = b.search(/<h1\b/), navAt = b.search(/<nav\b/);
  check("h1 comes before the nav", h1At >= 0 && (navAt < 0 || h1At < navAt), `${h1At} ${navAt}`);
  check("html has lang", /^<html lang="en">/.test(h) || /<html lang="en"/.test(h.slice(0, 200)));
  const empty = [...b.matchAll(/<([a-z0-9]+)[^>]*\sdata-i18n="[^"]+"[^>]*>(x?)<\/\1>/g)].filter(m => !/^(span)$/.test(m[1]) || m[2] === "x");
  check("no copy left for the script to fill (empty or 'x')", !empty.length, empty.slice(0, 3).map(m => m[0]));
  const faq = (b.match(/<div class="faq" id="faqList">([\s\S]*?)<\/div>\s*<\/div>\s*<\/section>/) ?? [])[1] ?? "";
  check("FAQ is in the HTML", (faq.match(/class="fq/g) ?? []).length >= 5);
  // the description names Placetta and what it does; since 2026-12-19 it opens with the owner's outcome (the founder's wording)
  check("description meta says what Placetta is", /\bPlacetta (finds|gets|is)\b/.test(metaOf(h, "name", "description") ?? ""));
  check("crawlable links to the content", ["/guides/", "/about.html", "/help/"].every(p => b.includes(`href="${p}"`)) && (b.match(/href="\/guides\/[^"]+"/g) ?? []).length >= 10);
  // what is seen first is asked for first (2026-12-30): the shop with the forms on its windows. The lit street under it, and the film, wait their turn
  for (const [f, id] of [["index", "en"], ["zh", "zh"], ["zh-hant", "zh"]]) { const p = read(`site/${f}.html`), pre = [...p.matchAll(/<link rel="preload" as="(image|font)"[^>]*>/g)].map(m => m[0]), has = (m, q, high) => new RegExp(`href="${q}"`).test(m) && (/fetchpriority="high"/.test(m)) === high, order = ["/media/street-up-m.avif", `/img/sign/${id}-m.avif`, "/media/street-up.avif", `/img/sign/${id}.avif`];
    check(`site/${f}.html asks first for the shop with the forms on its windows and the name in lights over it, a phone for its own cut of both, then for its type; the lit street and the film wait`, order.every((q, k) => has(pre[k] ?? "", q, true) && pre[k].includes(k < 2 ? 'media="(max-width:767px)"' : 'media="(min-width:768px)"')) && pre.slice(4).every(m => m.includes('as="font"') && (m.includes("/fonts/hero/") || m.includes('fetchpriority="low"'))) && /<img class="sg-s" (?![^>]*fetchpriority="high")/.test(p) && /<video id="hVid"[^>]* preload="none"/.test(p), pre.map(m => /href="([^"]*)"/.exec(m)[1]).join(" ")); }
  check("the first screen's pictures are all there", ["street-up.avif", "street-up-l.avif", "street-up.webp", "street-up-m.avif", "street-up-m.webp", "street.webp"].every(f => existsSync("site/media/" + f)) && ["en", "zh"].every(id => ["", "-m"].every(m => existsSync(`site/img/sign/${id}${m}.avif`))));
  check("each home page's link shows its own first screen, in a picture small enough for a message", [["index", ""], ["zh", "-zh"], ["zh-hant", "-hant"]].every(([f, l]) => read(`site/${f}.html`).includes(`<meta property="og:image" content="https://www.placetta.com/media/og-home${l}.jpg">`) && existsSync(`site/media/og-home${l}.jpg`) && statSync(`site/media/og-home${l}.jpg`).size < 300e3) && existsSync("site/guides/og.png"));
  // the page's script is its own file since land9 (site/landing.js), shared by /, /zh and /more.html
  check("the page links its script and stylesheet with a version", /href="\/landing\.js\?v=[0-9a-f]{10}"/.test(h) && /href="\/landing\.css\?v=[0-9a-f]{10}"/.test(h));
  // the landing's two big scripts run after the first screen is drawn (site/late.js; docs/LESSONS.md, 2026-12-11): each
  // page names them on a low-priority preload, in order, and no page runs one as a plain deferred script again
  for (const f of ["site/index.html", "site/zh.html", "site/zh-hant.html", "site/more.html"]) {
    const p = read(f), late = [...p.matchAll(/<link rel="preload" as="script" href="\/([a-z.]+)\.js\?v=[0-9a-f]{10}" fetchpriority="low" data-late>/g)].map(m => m[1]);
    check(`${f} runs its landing and crew scripts after the first paint, in that order`, late.length === (f === "site/more.html" ? 2 : 3) && /^landing(\.hant)?$/.test(late[0]) && /^crew(\.hant)?$/.test(late[1]) && (late[2] ?? "someday") === "someday" && p.includes('<script defer src="/late.js"></script>') && !/<script[^>]*src="\/(landing|crew)[.a-z]*\.js/.test(p), late.join(", "));
  }
  // nothing is drawn from a half-read page (docs/LESSONS.md, 2026-12-11): each landing page names the part that ends
  // its first screen, in the head, before the stylesheet: #fold, right after it and its header, on the home pages, and #showEnd on
  // /more.html (which has none)
  { const bad = [];
    for (const [f, want] of [["site/index.html", "fold"], ["site/zh.html", "fold"], ["site/zh-hant.html", "fold"], ["site/more.html", "showEnd"]]) { const p = read(f), id = /<link rel="expect" href="#([\w-]+)" blocking="render">/.exec(p)?.[1], at = p.indexOf('<link rel="expect"');
      if (id !== want || !p.includes(` id="${id}"`) || at > p.indexOf('<link rel="stylesheet"') || at > p.indexOf("<main") || p.indexOf(` id="${id}"`) > p.length / 2) bad.push(`${f} waits for #${id}`); }
    check("each landing page draws nothing until the part after its first screen is read, and that part is in its first half", bad.length === 0, bad.join(", ")); }
  // on a phone the serif is asked for after the first paint (docs/LESSONS.md, 2026-12-12): the home pages hold it back
  // with the stand-ins the stylesheet already names, the loader releases it, a page without scripts isn't held, and
  // /more.html, which preloads the serif at every width, doesn't carry the hold
  { const css = read("site/landing.css"), full = /--serif:("Newsreader",[^;}]+)[;}]/.exec(css)?.[1] ?? "", bad = [];
    for (const f of ["site/index.html", "site/zh.html", "site/zh-hant.html"]) { const p = read(f), held = /<style id="serifLate">@media \(max-width:767px\)\{html:not\(\.fl\)\{--serif:([^}]+)\}\}<\/style>\n<noscript><style>@media \(max-width:767px\)\{html:not\(\.fl\)\{--serif:([^}]+)\}\}<\/style><\/noscript>/.exec(p);
      if (!held || `"Newsreader",${held[1]}` !== full || held[2] !== full || p.indexOf('id="serifLate"') < p.indexOf('href="/landing.css')) bad.push(f);
      if (/rel="preload" as="font"[^>]*newsreader[^>]*>/.test(p) && !/rel="preload" as="font"[^>]*newsreader[^>]*media="\(min-width:768px\)"/.test(p)) bad.push(`${f} preloads the serif on a phone and holds it back too`); }
    if (read("site/more.html").includes("serifLate")) bad.push("site/more.html carries the hold");
    if (!/classList\.add\("fl"\)/.test(read("site/late.js"))) bad.push("site/late.js never releases it");
    check("on a phone the home pages ask for the serif after the first paint, in the stylesheet's own stand-ins until then, and /more.html is not held", bad.length === 0, bad.join(", ")); }
  { const js = read("site/landing.js"), late = read("site/late.js");
    check("the landing script hangs nothing on an event that may be over when it runs", !/(^|[^.\w])addEventListener\("load", [^)]*\)(?![^\n]*true\))|addEventListener\("DOMContentLoaded"/m.test(js.replace(/^const when(Parsed|Loaded) = .*$/gm, "")) && /const whenLoaded = /.test(js) && /const whenParsed = /.test(js));
    check("the loader starts at the first paint, a touch or key, a hidden tab, or 2.5 s, and says when the scripts are done", /first-contentful-paint/.test(late) && /pointerdown/.test(late) && /visibilityState === "hidden"/.test(late) && /setTimeout\(go, 2500\)/.test(late) && /placetta:late/.test(late) && /async = false/.test(late));
    check("an early plan request is held by the loader, and the landing script looks at the box already entered wherever it listens for focus", /addEventListener\("submit", hold, true\)/.test(late) && /requestSubmit/.test(late) && (js.match(/addEventListener\("focus(in)?"/g) || []).length === (js.match(/if \(entered\(/g) || []).length, `${(js.match(/addEventListener\("focus(in)?"/g) || []).length} focus listeners, ${(js.match(/if \(entered\(/g) || []).length} looks at the box already entered`); }
  check("document.title in the script matches the <title>", read("site/landing.js").includes(`: "${((h.match(/<title>([^<]*)</) ?? [])[1] ?? "").replace(/&amp;/g, "&")}";`));
  check("the home page stays light (under 400 KB)", h.length < 400_000, h.length);
  const more = pages.get("site/more.html") ?? read("site/more.html");
  check("/more.html carries the sections that left the home page, readable without JavaScript", ["studies", "numbers", "plans", "trust", "cost", "industries", "together", "agencies", "cn", "experts"].every(id => more.includes(`id="${id}"`)) && /<div class="plans" id="tiers"><div class="plan/.test(more));
  check("the home page links to each of them", ["studies", "numbers", "plans", "trust", "cost", "industries", "together", "agencies", "cn", "experts"].every(id => b.includes(`href="/more.html#${id}"`)));
});

group("help and trust pages readable without JavaScript", () => {
  const home = pages.get("site/help/index.html");
  check("help home cards are in the HTML", (home.match(/class="card"/g) ?? []).length >= 8);
  const arts = [...pages.keys()].filter(f => /^site\/help\/.+\/index\.html$/.test(f));
  check("a static page per help article", arts.length >= 10, arts.length);
  for (const f of arts) { const b = bodyOf(visible(pages.get(f))); if (!/<article class="art" id="art"><h1>/.test(b) || strip(b).length < 400) check(`help article rendered ${f}`, false); }
  const tr = pages.get("site/trust.html"); check("trust page text is in the HTML", strip(bodyOf(visible(tr))).length > 1500 && /<table class="subs">/.test(tr) && /id="report"/.test(tr));
});

group("guides: answer first, quotable, tables, FAQ, hreflang, no thin duplicates", () => {
  const guides = [...pages.keys()].filter(f => /^site\/guides\/(?!zh\/|zh-hant\/|forms\/|answers\/|compare\/|mx\/|business\/|permits\/|states\/|(?:de|fr|el|it|es|ja|ko|vi|cs|ru)\/)[^/]+\/(?!index)[^/]+\.html$/.test(f));
  const bad = {}; const note = (k, f) => { (bad[k] ??= []).push(f); };
  for (const f of guides) {
    const h = pages.get(f), b = bodyOf(h);
    const dek = strip((b.match(/<p class="dek">([\s\S]*?)<\/p>/) ?? [])[1] ?? ""), words = dek.split(/\s+/).length;
    if (words < 20 || words > 90) note("opening answer is a 20-90 word passage", `${f} (${words})`);
    if (!/<table/.test(b)) note("fees and timelines in a table", f);
    if (!/\$|€|£|¥|AED|SAR|QAR|Free|Varies|own page/.test(dek + strip(b).slice(0, 4000))) note("numbers present", f);
    const alt = (h.match(/<link rel="alternate" hreflang="zh-CN" href="([^"]+)"/) ?? [])[1];
    if (!alt || !existsSync(fileFor(alt)) || !read(fileFor(alt)).includes(`hreflang="en" href="${urlFor(f)}"`)) note("reciprocal EN/ZH hreflang", f);
    if (!/hreflang="x-default"/.test(h)) note("x-default hreflang", f);
    for (const sec of b.split(/<section\b/).slice(1)) { const n = strip(sec.split("</section>")[0]).split(/\s+/).length; if (n > 1200) { note("sections sized for AI chunking (<1200 words)", `${f} ${n}`); break; } }
    if (/<meta name="robots" content="noindex/.test(h) && !/The same filings as <a href=/.test(h)) note("a noindexed guide points to the one indexed", f);
  }
  // no two indexed guides in a city with the same filings and the same official facts on what differs by kind of business
  // (src/forms/kinds.ts: a milk tea shop's guide with a fact of its own is its own page, not the restaurant's again)
  // except the kinds searched for by their own name (scripts/build-guides.mts SEARCHED; the founder, 2026-12-20): "coffee
  // shop permits in {city}" is its own question, so its page is indexed with the kind's own note even when its filings
  // are a restaurant's
  const SEARCHED = /^(coffee-shop|bakery|nail-salon|food-truck|milk-tea-shop|grocery-store|dessert-shop)\.html$/;
  const kindKey = (f) => { const n = f.split("/").pop(); return SEARCHED.test(n) ? "|" + n : ""; };
  const seen = new Map();
  for (const f of guides) {
    const h = pages.get(f); if (/noindex/.test(metaOf(h, "name", "robots") ?? "")) continue;
    const facts = (h.match(/<section class="kinds"[^>]*data-facts="([^"]*)"/) ?? [, ""])[1];
    if (facts && [...h.matchAll(/<div class="kfact"><h3>[^<]+<\/h3><p>[^<]+<\/p><blockquote lang="en">“[^”]+”<\/blockquote><p class="src">[^<]*<a href="https?:\/\//g)].length !== facts.split(",").length) note("every fact on what differs is quoted, with its official link", f);
    const k = f.split("/")[2] + ":" + [...h.matchAll(/<li id="s\d+">[\s\S]*?<a href="([^"]+)"/g)].map(m => m[1]).join(",") + "|" + facts + kindKey(f);
    if (seen.has(k)) note("no indexed near-duplicates", `${f} = ${seen.get(k)}`); seen.set(k, f);
  }
  const zh = [...pages.keys()].filter(f => f.startsWith("site/guides/zh/")).slice(0, 200);
  for (const f of zh) if (!/<meta name="applicable-device" content="pc,mobile">/.test(pages.get(f)) || !/<html lang="zh-CN">/.test(pages.get(f))) note("Chinese pages carry zh-CN and the Baidu tags", f);
  for (const [k, fs] of Object.entries(bad)) check(k, false, `${fs.length}: ${fs.slice(0, 4).join(" | ")}`);
  check(`${guides.length} English business and topic guides checked`, guides.length > 500);
  for (const hub of ["site/guides/business/restaurant.html", "site/guides/permits/permit-costs.html"]) check(`hub ${hub}`, pages.has(hub));
  check("state hubs", [...pages.keys()].filter(f => f.startsWith("site/guides/states/")).length >= 5);
  // a business in a state (Dec 7): the page people and answer engines ask for ("... to open a restaurant in California"),
  // answer first, the shared filings in a table, each city's own in another, and never an indexed copy of another page
  const stateBiz = [...pages.keys()].filter(f => /^site\/guides\/states\/[^/]+\/[^/]+\.html$/.test(f));
  check(`${stateBiz.length} business-in-a-state guides`, stateBiz.length >= 100 && pages.has("site/guides/states/california/restaurant.html"));
  // Dec 18: every state has its hub (27 had the registry's filings and no page), and no hub adds up fees nobody pays
  // together ("The fixed government fees add up to about $2,290" summed an LLC's and a corporation's formation).
  const hubs = [...pages.keys()].filter(f => /^site\/guides\/states\/[a-z-]+\.html$/.test(f));
  check(`a hub for every US state and the District (${hubs.length})`, hubs.length === 51, hubs.length);
  const summed = hubs.filter(f => /fees add up/.test(pages.get(f)));
  check("no state hub adds up the fees of filings no one business files together", !summed.length, summed.slice(0, 4).join(" | "));
  // a food business's page in a state with no city guide lists the state's own food filing, or isn't built
  const bare = stateBiz.filter(f => /\/(restaurant|coffee-shop|bakery)\.html$/.test(f) && !/id="cities"[^>]*>[\s\S]*?<table/.test(pages.get(f).slice(Math.max(0, pages.get(f).indexOf('id="cities"')))) && pages.has(f.replace(/[^/]+$/, "retail-store.html"))
    && (() => { const ids = h => [...h.matchAll(/<li id="s\d+">[\s\S]*?<a href="([^"]+)"/g)].map(m => m[1]); const a = ids(pages.get(f)), r = new Set(ids(pages.get(f.replace(/[^/]+$/, "retail-store.html")))); return a.every(x => r.has(x)); })());
  check("a restaurant's page in a state with no city guide has a food filing a store doesn't", !bare.length, bare.slice(0, 4).join(" | "));
  const sb = {}; const sbNote = (k, f) => { (sb[k] ??= []).push(f); };
  const sbSeen = new Map();
  for (const f of stateBiz) {
    const h = pages.get(f), b = bodyOf(h), dek = strip((b.match(/<p class="dek">([\s\S]*?)<\/p>/) ?? [])[1] ?? ""), words = dek.split(/\s+/).length;
    if (words < 20 || words > 90) sbNote("state guide: opening answer is a 20-90 word passage", `${f} (${words})`);
    // a state with no full city guide (Dec 18) has the shared filings' table alone, and says the local ones come on top
    const statewide = !/id="cities"[^>]*>[\s\S]*?<table/.test(b.slice(b.indexOf('id="cities"') - 1 >= 0 ? b.indexOf('id="cities"') : b.length));
    if ((b.match(/<table/g) ?? []).length < (statewide ? 1 : 2)) sbNote("state guide: the shared filings and each city's own, in tables", f);
    if (statewide && !/Local filings depend on the address and come on top of these\./.test(b)) sbNote("state guide: one with no city table says the local filings come on top", f);
    if (statewide && /\bcount(y|ies)\b/i.test(dek)) sbNote("state guide: one with no city table never says county (Louisiana has parishes, Alaska boroughs)", f);
    if (!/<a href="\/guides\/[^/"]+\/[^/"]+\.html">/.test(b)) sbNote("state guide: links to its city guides", f);
    const alt = (h.match(/<link rel="alternate" hreflang="zh-CN" href="([^"]+)"/) ?? [])[1];
    if (!alt || !existsSync(fileFor(alt))) sbNote("state guide: has its Chinese page", f);
    const noindex = /<meta name="robots" content="noindex/.test(h);
    if (noindex && !/The same filings as <a href="\/guides\/states\//.test(h)) sbNote("state guide: a noindexed one points to the one indexed", f);
    if (noindex) continue;
    let k = f.split("/")[3] + ":" + [...h.matchAll(/<li id="s\d+">[\s\S]*?<a href="([^"]+)"/g)].map(m => m[1]).join(",") + "|" + ((h.match(/data-facts="([^"]*)"/) ?? [, ""])[1]) + "|" + ((b.match(/id="cities"[\s\S]*?<\/table>/) ?? [""])[0].replace(/<[^>]+>/g, "|"));
    k += kindKey(f);
    if (sbSeen.has(k)) sbNote("state guide: no indexed near-duplicates", `${f} = ${sbSeen.get(k)}`); sbSeen.set(k, f);
  }
  for (const [k, fs] of Object.entries(sb)) check(k, false, `${fs.length}: ${fs.slice(0, 4).join(" | ")}`);
  // Until Dec 7, 102 form pages shared a title with another state's ("Seller's permit: how to file it"), and Auckland and
  // Oakland shared their Chinese titles. Within a language, no two indexed guide pages of any kind share a title.
  const byTitle = { en: new Map(), zh: new Map(), hant: new Map() }, sameTitle = [];
  for (const [f, h] of pages) {
    if (!f.startsWith("site/guides/") || !f.endsWith(".html") || /<meta name="robots" content="noindex/.test(h)) continue;
    const ti = (h.match(/<title>([^<]*)<\/title>/) ?? [])[1], m = byTitle[f.startsWith("site/guides/zh/") ? "zh" : f.startsWith("site/guides/zh-hant/") ? "hant" : "en"];
    if (!ti) continue;
    if (m.has(ti)) sameTitle.push(`${f} = ${m.get(ti)}`); else m.set(ti, f);
  }
  check("no two indexed guide pages in a language share a title", sameTitle.length === 0, `${sameTitle.length}: ${sameTitle.slice(0, 4).join(" | ")}`);
  // Dec 17: the plan box under every page opened "This guide covers the city", on a state's page, a form's and an answer's too
  const cityLine = [...pages.keys()].filter(f => /^site\/guides\/(states|forms|answers|business|permits)\//.test(f) && /This guide covers the city/.test(pages.get(f)));
  check("only a city's pages say the guide covers the city", !cityLine.length, `${cityLine.length}: ${cityLine.slice(0, 3).join(" | ")}`);
  // Dec 18: a form page's title is what a person types. Until then it led with the form's official name: half the
  // English ones ran past 87 characters, 117 were cut off mid-name ("Food handler card (Rules of the Albuquerque Food
  // Service and Retail Ordinance, Part 16(B), each food…: how to file it") and 328 put a state's name in lower case
  // ("How to file the washington business license").
  {
    const un = x => x.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
    const ft = [...pages].filter(([f]) => /^site\/guides\/forms\/[^/]+\.html$/.test(f)).map(([f, h]) => [f, un((h.match(/<title>([^<]*) \| Placetta<\/title>/) ?? [])[1] ?? "")]);
    const len = ft.map(([, x]) => x.length).sort((a, b) => a - b), median = len[len.length >> 1];
    check(`form titles: the middle one fits a result line (${median} characters)`, median <= 68, median);
    const cut = ft.filter(([, x]) => x.includes("…"));
    check("form titles: almost none is cut off", cut.length <= 3, `${cut.length}: ${cut.slice(0, 3).map(x => x[0]).join(" | ")}`);
    const low = ft.filter(([, x]) => /^[a-z]/.test(x) || /^How to file the [a-z]/.test(x));
    check("form titles: none starts in lower case or lowers a proper noun", !low.length, low.slice(0, 3).map(x => x.join(": ")).join(" | "));
    const cite = ft.filter(([, x]) => /^[^:]*\b(Ordinance|Part \d+\(|\d+ M\.R\.S\.|§)/.test(x));
    check("form titles: none leads with a statute's citation", !cite.length, cite.slice(0, 3).map(x => x.join(": ")).join(" | "));
    const zt = [...pages].filter(([f]) => /^site\/guides\/zh\/forms\/[^/]+\.html$/.test(f)).map(([f, h]) => [f, un((h.match(/<title>([^<]*) \| Placetta<\/title>/) ?? [])[1] ?? "")]);
    const enFirst = zt.filter(([, x]) => /^[A-Za-z][A-Za-z ,.'()/&-]{24,}[：:]/.test(x));
    check("Chinese form titles lead with the Chinese name, not the form's English one", !enFirst.length, `${enFirst.length}: ${enFirst.slice(0, 3).map(x => x.join(": ")).join(" | ")}`);
  }
  // Until Dec 9 (bug hunt): Los Angeles County's and Orange County's air permit pages shared a description; 40 Chinese
  // form pages had a title with no Chinese in it, cut off after the form's long English name; and 102 form pages in each
  // language said "Where it applies: ORC" (or LOU, SNHD, MOCO, JAL, EU, BD, CA-ON, CH-BE), a library code where a place's name goes.
  const byDesc = { en: new Map(), zh: new Map(), hant: new Map() }, sameDesc = [], noHan = [], rawWhere = [];
  for (const [f, h] of pages) {
    if (!f.startsWith("site/guides/") || !f.endsWith(".html")) continue;
    const w = (h.match(/<dt>(?:Where it applies|适用地区|適用地區)<\/dt><dd>([^<]*)<\/dd>/) ?? [])[1];
    if (w !== undefined && /^[A-Z]{2,}(?:-[A-Z]{2,})?$/.test(w.trim())) rawWhere.push(`${f}: ${w}`);
    if (/<meta name="robots" content="noindex/.test(h)) continue;
    const lang = f.startsWith("site/guides/zh/") ? "zh" : f.startsWith("site/guides/zh-hant/") ? "hant" : "en";
    const d = (h.match(/<meta name="description" content="([^"]*)"/) ?? [])[1], ti = (h.match(/<title>([^<]*)<\/title>/) ?? [])[1] ?? "";
    if (d) { if (byDesc[lang].has(d)) sameDesc.push(`${f} = ${byDesc[lang].get(d)}`); else byDesc[lang].set(d, f); }
    if (lang !== "en" && !/[\u4e00-\u9fff]/.test(ti.replace(/\s*\|\s*Placetta$/, ""))) noHan.push(f);
  }
  check("no two indexed guide pages in a language share a description", sameDesc.length === 0, `${sameDesc.length}: ${sameDesc.slice(0, 4).join(" | ")}`);
  check("every indexed Chinese guide page's title has Chinese in it", noHan.length === 0, `${noHan.length}: ${noHan.slice(0, 4).join(" | ")}`);
  check("a form page's \"Where it applies\" names the place, never its library code", rawWhere.length === 0, `${rawWhere.length}: ${rawWhere.slice(0, 4).join(" | ")}`);
  // Seven US states share a code with a country. Until Dec 7 California's filings read "Canada, national" on 632 pages.
  const CLASH = { california: "Canada", colorado: "Colombia", illinois: "Israel", massachusetts: "Morocco", delaware: "Germany", arkansas: "Argentina", idaho: "Indonesia" };
  const clashed = [...pages.keys()].filter(f => { const m = /^site\/guides\/states\/([a-z-]+)(?:\.html|\/)/.exec(f); return m && CLASH[m[1]] && pages.get(f).includes(`${CLASH[m[1]]}, national`); });
  check("a US state's filings are never labelled as the country that shares its code", clashed.length === 0 && !(pages.get("site/guides/los-angeles/restaurant.html") ?? "").includes("Canada, national") && !(pages.get("site/guides/chicago/restaurant.html") ?? "").includes("Israel, national"), clashed.slice(0, 4).join(" | "));
  check("editorial policy page", pages.has("site/editorial.html") && strip(pages.get("site/editorial.html")).includes("official"));
});

// The lead sheet's email check (found by the Playwright walk: since 2026-10-21 it read "\.[^\s@]{2}$" and refused every
// .com address, so no plan request went out): the landing pages' own rule, run on real addresses
group("the lead sheet takes ordinary email addresses", () => {
  for (const f of ["site/landing.js"]) {
    const m = /function contactOk\(\)\{[\s\S]*?return (\/\^[^\n]*?\$\/)\.test\(mailTidy\(Q\.email\)\);/.exec(read(f));
    check(`${f}: the lead sheet's email rule is found`, !!m);
    if (!m) continue;
    const re = new RegExp(m[1].slice(1, -1));
    check(`${f}: .com, .co.uk and .io addresses pass`, ["mei@moonleaf.com", "jun@brand.co.uk", "hq@tea.io", "李@品牌.中国"].every(e => re.test(e)), m[1]);
    check(`${f}: an address without a domain doesn't`, !["not-an-email", "a@b", "a@b.c"].some(e => re.test(e)), m[1]);
  }
});

// Fonts from Google (fonts.googleapis.com, fonts.gstatic.com) hand every visitor's address to Google: the fonts are the
// site's own (site/fonts, npm run fonts), and nothing the site or the app ships may point at those hosts again.
group("fonts are self-hosted: no Google Fonts host in site/, index.html or src/", () => {
  const GOOGLE = /fonts\.(googleapis|gstatic)\.com/;
  const walk = d => readdirSync(d).flatMap(f => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? walk(p) : /\.(woff2|png|jpe?g|gif|webp|avif|ico|pdf|mp4|webm|zip)$/i.test(p) ? [] : [p]; });
  const files = [...walk("site"), "index.html", ...walk("src")];
  const bad = files.filter(f => GOOGLE.test(read(f)));
  check(`${files.length} files, none references a Google Fonts host`, files.length > 1000 && !bad.length, bad.slice(0, 10).join(", "));
  const csp = [...read("vercel.json").matchAll(/"Content-Security-Policy",\s*"value":\s*"([^"]*)"/g)].map(m => m[1]);
  check("vercel.json CSP: font-src and style-src allow no Google host", csp.length >= 2 && csp.every(v => !GOOGLE.test(v) && /font-src 'self'/.test(v)), csp.join(" | "));
  try { execFileSync("node", ["scripts/fonts.mjs", "--check"], { stdio: "pipe" }); check("site/fonts is what npm run fonts writes", true); }
  catch (e) { check("site/fonts is what npm run fonts writes", false, String(e.stderr || e.message)); }
  // the landing page's pictures of the product are taken from the screens as they are now (docs/LESSONS.md, 2026-12-17)
  try { execFileSync("node", ["scripts/feat-shots.mjs", "--check"], { stdio: "pipe" }); check("the landing page's product pictures match their screens", true); }
  catch (e) { check("the landing page's product pictures match their screens", false, String(e.stderr || e.message)); }
  // the report on the landing's table is the app's own, page for page, and so are the files it offers (scripts/report-pages.mjs, 2026-12-27)
  try { execFileSync("node", ["scripts/report-pages.mjs", "--check"], { stdio: "pipe" }); check("the report on the landing page is the one the app makes today", true); }
  catch (e) { check("the report on the landing page is the one the app makes today", false, String(e.stderr || e.message)); }
  // the Latin faces and the Chinese ones (fonts-zh.css, linked where a page opens in Chinese and added by hant.js)
  const latin = read("site/fonts/fonts.css"), css = latin + read("site/fonts/fonts-zh.css") + read("site/fonts/fonts-zh-web.css");
  const urls = [...css.matchAll(/url\(([^)]+)\)/g)].map(m => m[1]);
  check("every font in fonts.css exists", urls.length > 0 && urls.every(u => existsSync(`site/fonts/${u}`)), urls.filter(u => !existsSync(`site/fonts/${u}`)).slice(0, 5));
  // (the five faces that are the device's own Chinese fonts have no file and no range: they draw whatever the family is asked for)
  const blocks = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(m => m[1]);
  check("every face swaps, and every face with a file has a unicode-range", blocks.length > 500 && blocks.every(b => /font-display: swap/.test(b)) && blocks.filter(b => /url\(/.test(b)).every(b => /unicode-range:/.test(b)) && blocks.filter(b => !/unicode-range:/.test(b)).length === 5);
  for (const fam of ["Inter", "Noto Sans SC", "Newsreader", "Noto Serif SC", "IBM Plex Mono"]) check(`fonts.css has ${fam}, and its license is in /fonts/LICENSES/`, css.includes(`font-family: '${fam}'`) && existsSync(`site/fonts/LICENSES/${fam.toLowerCase().replace(/ /g, "-")}.txt`));
  const html = files.filter(f => f.endsWith(".html") && /font-family:[^;"]*(Inter|Noto|Newsreader|Plex)/.test(read(f)));
  const unlinked = [...html, "index.html"].filter(f => !read(f).includes('href="/fonts/fonts.css"'));
  check(`${html.length} pages that use the fonts link /fonts/fonts.css`, !unlinked.length, unlinked.slice(0, 10).join(", "));
  // an English page blocks on the Latin faces only; a page that opens in Chinese links the Chinese sheet too
  check("fonts.css holds no Chinese face (they're in fonts-zh.css), so an English page's blocking sheet stays small", !/Noto (Sans|Serif) SC/.test(latin.replace(/font-family:\s*'Newsreader[^']*'/g, "")) && latin.length < 40_000, latin.length);
  const zhOpen = files.filter(f => f.endsWith(".html") && /<html[^>]*\slang="zh/.test(read(f)) && read(f).includes('href="/fonts/fonts.css"'));
  const zhMissing = zhOpen.filter(f => !read(f).includes('href="/fonts/fonts-zh.css"'));
  check(`${zhOpen.length} pages that open in Chinese link /fonts/fonts-zh.css`, zhOpen.length > 0 && !zhMissing.length, zhMissing.slice(0, 10).join(", "));
  // 2026-12-10: every stack that names Inter lists Inter's stand-ins right after it (scripts/fonts.mjs INTER_FALLBACKS), so
  // a machine with no Inter of its own draws the first frame at Inter's widths and nothing moves when Inter arrives
  const sheets = files.filter(f => /^site\//.test(f) && !/^site\/(guides|app|fonts)\//.test(f) && /\.(html|css)$/.test(f));
  const bare = sheets.filter(f => /(?:"Inter"|--sans:\s*Inter),(?!\s*"Inter Roboto","Inter Arial","Inter DejaVu",)/.test(read(f)));
  const stacked = sheets.filter(f => read(f).includes('"Inter Roboto","Inter Arial","Inter DejaVu",'));
  check(`${stacked.length} pages and stylesheets list Inter's stand-ins right after Inter, and none names Inter without them`, stacked.length >= 30 && !bare.length, bare.slice(0, 10).join(", "));
  check("fonts.css has each of Inter's stand-ins at four weights, sized and with its ascent and descent", ["Inter Roboto", "Inter Arial", "Inter DejaVu"].every(n => (latin.match(new RegExp(`font-family: '${n}';[^}]*local\\([^}]*size-adjust:[^}]*ascent-override:[^}]*descent-override:`, "g")) ?? []).length === 4));
  // 2026-12-10: Chinese fonts come from the device first, and the Chinese landing preloads one 4 KB font, not ten slices
  // (docs/LESSONS.md, "/zh waited for 2 MB of fonts")
  {
    // fonts-zh.css: what a Chinese page needs before it draws (the device's fonts, one face per weight, the serif's
    // stand-in, the headline font). fonts-zh-web.css: the downloadable slices, added by hant.js when the device has none.
    const zhCss = read("site/fonts/fonts-zh.css"), webCss = read("site/fonts/fonts-zh-web.css"), own = [...zhCss.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(m => m[1]);
    const slices = [...webCss.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(m => m[1]), faces = [...slices, ...own];
    check("the sheet a Chinese page waits for is under 8 KB: five faces of the device's own fonts, no file but the headline's", zhCss.length < 8000 && own.length === 7 && own.filter(b => /url\(/.test(b)).length === 1 && ["Noto Sans SC';[^}]*font-weight: 400", "Noto Sans SC';[^}]*font-weight: 500", "Noto Sans SC';[^}]*font-weight: 600", "Noto Serif SC';[^}]*font-weight: 400", "Noto Serif SC';[^}]*font-weight: 500"].every(x => own.filter(b => new RegExp(`font-family: '${x};\\s*src: local\\(`).test(b) && !/unicode-range|url\(/.test(b)).length === 1), `${zhCss.length} bytes, ${own.length} faces`);
    const hj = read("site/hant.js");
    check("hant.js adds the downloadable slices only when a device face finds no font, and before the small sheet", hj.includes("document.fonts.load(f, \"\\u7684\")") && hj.includes("ref.parentNode.insertBefore(l, ref)") && /\.then\(function \(got\) \{[\s\S]{0,160}webFonts\(\);?\s*\}, webFonts\)/.test(hj) && !/<link[^>]*fonts-zh-web\.css/.test(read("site/zh.html") + read("site/zh-hant.html")));
    check("the app, which waits for nothing on its first screen, adds the slices before the device faces, after that screen, and no page of it waits for 760 KB of rules", /\["\/fonts\/fonts-zh-web\.css", "\/fonts\/fonts-zh\.css"\]/.test(read("src/main.tsx")) && !/<link[^>]*fonts-zh/.test(read("index.html")));
    check(`each of the ${slices.length} Chinese faces names the device's own font before its file`, slices.length > 400 && slices.every(b => /src:\s*local\('[^']+'\)[^;]*,\s*url\(files\//.test(b)), slices.find(b => !/src:\s*local\(/.test(b))?.slice(0, 120));
    const sans = slices.filter(b => b.includes("'Noto Sans SC'")), w = n => sans.filter(b => new RegExp(`font-weight:\\s*${n}\\b`).test(b));
    check("the Chinese sans takes PingFang SC on Apple devices and Microsoft YaHei on Windows, at each weight they have", w(400).every(b => b.includes("local('PingFangSC-Regular')") && b.includes("local('Microsoft YaHei')")) && w(500).every(b => b.includes("local('PingFangSC-Medium')")) && w(600).every(b => b.includes("local('PingFangSC-Semibold')") && b.includes("local('Microsoft YaHei Bold')")));
    check("the Chinese serif takes only its own design from the device (Noto or Source Han), never Songti or SimSun", faces.filter(b => b.includes("'Noto Serif SC'")).every(b => !/local\('(?!Noto Serif|NotoSerif|Source Han Serif|SourceHanSerif)/.test(b)));
    check("each Chinese face carries its family's own ascent and descent, so a device font sets the same line", faces.every(b => b.includes("'Noto Sans SC'") ? /ascent-override:\s*116%;\s*descent-override:\s*28\.8%;\s*line-gap-override:\s*0%/.test(b) : /ascent-override:\s*115\.1%;\s*descent-override:\s*28\.6%;\s*line-gap-override:\s*0%/.test(b)));
    check("a Traditional page keeps one form per character when the device's font draws it (locl off on every element, over the font shorthand)", /^:lang\(zh-Hant\) \{ font-feature-settings: "locl" 0 !important; \}$/m.test(zhCss));
    const standIn = faces.find(b => b.includes("'Noto Serif SC Songti'")) ?? "";
    check("the Chinese serif's stand-in is a device font under Noto Serif's metrics, and holds a space (the face a line is set by is the first that does)", /local\('Songti SC'\)/.test(standIn) && /local\('WenQuanYi Zen Hei'\)/.test(standIn) && /unicode-range:\s*U\+20,\s*U\+2E80-9FFF/.test(standIn) && !/url\(/.test(standIn));
    const stacks = [...read("site/landing.css").matchAll(/"Noto Serif SC",([^;}]*)/g)].map(m => m[1]);
    check("every stack in landing.css that names Noto Serif SC names its stand-in next", stacks.length >= 3 && stacks.every(x => x.startsWith('"Noto Serif SC Songti",')), stacks.filter(x => !x.startsWith('"Noto Serif SC Songti",')).join(" | "));
    const hero = JSON.parse(read("site/fonts/hero/hero.json")), last = own[own.length - 1];
    check("the headline font holds a space, so the headline's line is set by it and not by a slice fetched for its space", hero.chars.startsWith(" ") && /unicode-range:\s*U\+20,/.test(last));
    check("the headline font is the Chinese sheet's last face (the last matching face draws a character), with no device name", last.includes(`url(${hero.file})`) && !/local\(/.test(last) && existsSync(`site/fonts/${hero.file}`) && statSync(`site/fonts/${hero.file}`).size < 12_000);
    // /fonts/files/ and /fonts/hero/ are cached for a year, so a file there never changes under its name; the two
    // sheets were cached for a year too, and a reader who had one kept yesterday's faces (found 2026-12-10)
    const cache = Object.fromEntries(JSON.parse(read("vercel.json")).headers.filter(h => h.source.startsWith("/fonts/")).map(h => [h.source, h.headers.find(x => x.key === "Cache-Control")?.value ?? ""]));
    check("the font sheets are not cached for a year (their faces change); the font files are", !cache["/fonts/(.*)"] && ["/fonts/fonts.css", "/fonts/fonts-zh.css", "/fonts/fonts-zh-web.css"].every(u => cache[u] && !/immutable|max-age=\d{5,}/.test(cache[u])) && ["/fonts/files/(.*)", "/fonts/hero/(.*)"].every(u => /immutable/.test(cache[u] ?? "")), JSON.stringify(cache));
    check("the headline font is named by its content, so a new headline is a new file", new RegExp(`^hero/noto-serif-sc-hero-400\\.${createHash("sha256").update(readFileSync(`site/fonts/${hero.file}`)).digest("hex").slice(0, 10)}\\.woff2$`).test(hero.file) && readdirSync("site/fonts/hero").filter(f => f.endsWith(".woff2")).length === 1, hero.file);
    const inRange = new Set((/unicode-range:\s*([^;]+)/.exec(last)?.[1] ?? "").split(",").map(r => parseInt(r.trim().slice(2), 16)));
    for (const f of ["site/zh.html", "site/zh-hant.html"]) {
      const h = read(f), h1 = (/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(h)?.[1] ?? "").replace(/<[^>]+>/g, "");
      const lacks = [...new Set([...h1].filter(c => (c.codePointAt(0) >= 0x2e80 || "“”‘’—…".includes(c)) && !inRange.has(c.codePointAt(0))))];
      check(`${f}: the headline font holds every character of the headline (else: npm run fonts:hero)`, h1.length > 4 && !lacks.length, lacks.join(""));
      const pre = [...h.matchAll(/<link rel="preload" as="font"[^>]*href="([^"]+)"/g)].map(m => m[1]);
      check(`${f} preloads the headline font and no other`, pre.length === 1 && pre[0] === `/fonts/${hero.file}`, pre.join(", "));
    }
  }
  // 2026-12-10: text a reader with weak sight can read, and names that say what a control shows (docs/LESSONS.md,
  // "faint text and wrong names")
  {
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), over = (fg, a, bg) => fg.map((v, i) => Math.round(v * a + bg[i] * (1 - a)));
    const lum = c => { const v = c.map(x => x / 255).map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const gm = /--muted:(#[0-9A-Fa-f]{6});/.exec(read("scripts/guides.css"))?.[1] ?? "#ffffff";
    check("the guides' muted text reads at least 4.5:1 on the paper, on white and on the tab strip", ["#F5F5F4", "#FFFFFF", "#ECEBE8", "#EDEFF3"].every(bg => ratio(hex(gm), hex(bg)) >= 4.5), gm);
    const ink3 = +(/--ink3:rgba\(5,10,20,(\.\d+)\)/.exec(read("site/help/index.html"))?.[1] ?? 0);
    check("the Help Center's faint text reads at least 4.5:1 on its page and its cards", [[251, 251, 250], [255, 255, 255]].every(bg => ratio(over([5, 10, 20], ink3, bg), bg) >= 4.5), ink3);
    const news = readdirSync("site/news").map(d => `site/news/${d}/index.html`).filter(f => existsSync(f));
    check(`the ${news.length} news pages' muted text reads at least 4.5:1 on their page`, news.length >= 7 && news.every(f => ratio(hex(/--muted:(#[0-9A-Fa-f]{6});/.exec(read(f))?.[1] ?? "#ffffff"), hex("#F4F5F7")) >= 4.5));
    // 2026-12-11: making Intuit's page from TikTok's, one replace of the title also renamed the TikTok card under "More
    // from Placetta" (docs/LESSONS.md): each card there carries the title of the page it opens, in its own language
    {
      const blocks = f => Object.fromEntries([...read(f).matchAll(/<article data-block="(en|zh)"[^>]*>([\s\S]*?)<\/article>/g)].map(m => [m[1], m[2]]));
      const h1 = (f, l) => /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(blocks(f)[l] ?? "")?.[1].trim();
      const bad = [];
      let cards = 0;
      for (const f of news) for (const [l, b] of Object.entries(blocks(f))) {
        for (const li of (/<section class="more">([\s\S]*?)<\/section>/.exec(b)?.[1] ?? "").split("<li>").slice(1)) {
          const slug = /href="\/news\/([^/"]+)\/"/.exec(li)?.[1], h3 = /<h3[^>]*>([\s\S]*?)<\/h3>/.exec(li)?.[1].trim(), t = `site/news/${slug}/index.html`;
          cards++;
          if (!slug || !existsSync(t) || h1(t, l) !== h3) bad.push(`${f} ${l} → ${slug}: "${h3}" is not "${slug && existsSync(t) ? h1(t, l) : "a page"}"`);
        }
      }
      check(`each of the ${cards} cards under "More from Placetta" carries the title of the news page it opens, in the same language`, cards >= 30 && bad.length === 0, bad.join(" | "));
      // the same day: "31,000+" ran 10px past its column at 375 on every partner page, and a two-word figure met the next
      const facts = news.filter(f => read(f).includes(".facts b{"));
      check(`the facts under the ${facts.length} partner announcements shrink on a phone and stack under 360px, so a figure keeps to its column`, facts.length >= 7 && facts.every(f => read(f).includes("@media (max-width:479px){.facts b{font-size:min(32px,7.2vw)}}") && read(f).includes("@media (max-width:359px){.facts{grid-template-columns:minmax(0,1fr);gap:20px}}")), facts.filter(f => !read(f).includes("@media (max-width:479px){.facts b{")).join(" "));
    }
    const lj = read("site/locale.js"), fb = /\.pl-locale-r\{color:var\(--muted,(#[0-9A-Fa-f]{6})\)\}/.exec(lj)?.[1] ?? "#ffffff";
    check("the language button's region reads at least 4.5:1 on its pill where a page sets no muted colour", ratio(hex(fb), hex("#EDEFF3")) >= 4.5, fb);
    check("the language button's name starts with what it shows", lj.includes('"Language: ") + p[0] + (p[1] ? " " + p[1] : "")') && lj.includes('<span class="pl-locale-n"></span> <span class="pl-locale-r"></span>'));
    const css = read("site/landing.css"), js = read("site/landing.js"), more = read("site/more.html");
    check("More: a step not yet reached is quieter by colour, never by fading the row", !/\.ptsteps li\{[^}]*opacity/.test(css) && /\.ptsteps b\{[^}]*color:var\(--muted\)/.test(css) && /\.ptsteps li\.on b\{color:var\(--ink\)\}/.test(css));
    check("More: the table's header, the dashboard's small print, a region's count and the dark section's label read 4.5:1", /\.th\{[^}]*color:rgba\(15,27,51,\.68\)\}/.test(css) && /#cn \.dth small\{font-size:11px;color:#737373\}/.test(css) && /\.agb small\{font-size:13px;color:var\(--muted\);/.test(css) && /\.vis-k\{[^}]*color:#8C8982;/.test(more) && ratio(hex("#8C8982"), hex("#0F0E0D")) >= 4.5 && ratio(hex("#737373"), hex("#FFFFFF")) >= 4.5);
    const dl = /<dl class="c96bd">([\s\S]*?)<\/dl>/.exec(more)?.[1] ?? "", kids = [...dl.matchAll(/<div[^>]*>([\s\S]*?)<\/div>/g)].map(m => m[1].replace(/<(dt|dd)\b[^>]*>[\s\S]*?<\/\1>/g, "").trim());
    check("More: each row of the cost list holds only terms and their values (<dt>, <dd>)", kids.length >= 4 && kids.every(k => k === ""), kids.filter(Boolean).join(" | ").slice(0, 200));
    check("More: the agencies are tabs side by side and a group of disclosures when the card sits inside the list", js.includes('tabsEl.setAttribute("role", wide ? "tablist" : "group")') && js.includes('b.setAttribute("aria-expanded", String(on))') && css.includes('.agb:is([aria-selected="true"],[aria-expanded="true"]){color:var(--ink)}'));
    const T = k => [...js.matchAll(new RegExp(`"${k.replace(".", "\\.")}":"([^"]*)"`, "g"))].map(m => m[1]);
    check("More: the demo's play button is named by what it shows, in both languages", T("watch.len").length === 2 && T("watch.len").every((v, i) => T("watch.play")[i]?.startsWith(v)), T("watch.play").join(" | "));
    const help = read("site/help/index.html");
    check("Help: the menu button's name starts with the section it shows", /function menuName\(\)\{ const sec = \$\("mbarSec"\)\.textContent\.trim\(\); \$\("menuBtn"\)\.setAttribute\("aria-label", \(sec \? sec \+ ", " : ""\) \+ u\("menu"\)\); \}/.test(help) && (help.match(/menuName\(\);/g) || []).length >= 3);
  }
  // 2026-12-10: the guides index held still on a phone and moved 78px on a desktop (docs/LESSONS.md, "tabs that arrive
  // with the script")
  {
    const gcss = read("scripts/guides.css"), hub = read("site/guides/index.html");
    check("the guides index arrives with its tabs shown and its first region open; a <noscript> rule shows every region with scripts off", !/body:not\(\.tabbed\) \.tabs\{display:none\}/.test(gcss) && gcss.includes("body:not(.tabbed) .panel~.panel{display:none}") && hub.includes("<noscript><style>.tabs{display:none!important}.panel~.panel{display:block!important}</style></noscript>") && read("site/guides/guides.css") === gcss);
    check("the guides' stacks name Inter's stand-ins right after Inter, and their figures are one width per digit in columns of one width", !/"Inter",(?!"Inter Roboto","Inter Arial","Inter DejaVu",)/.test(gcss) && (gcss.match(/"Inter","Inter Roboto","Inter Arial","Inter DejaVu",/g) || []).length >= 2 && /\.stats dd\{[^}]*font-variant-numeric:tabular-nums\}/.test(gcss) && /\.stats div\{[^}]*min-width:92px\}/.test(gcss));
    const logos = [...hub.matchAll(/<img src="\/guides\/sponsors\/[^"]+"[^>]*>/g)].map(m => m[0]);
    check("every sponsor logo says its width and its height", logos.length >= 3 && logos.every(t => /\swidth="\d+"/.test(t) && /\sheight="20"/.test(t)), logos.filter(t => !/\swidth="\d+"/.test(t)).join(" "));
  }
  {
    const more = read("site/more.html"), poster = /<video[^>]*id="wvV"[^>]*poster="([^"]+)"/.exec(more)?.[1] ?? "";
    check("More: the demo's poster is a WebP under 40 KB (it was a 129 KB PNG), and the first story's picture is asked for before the second's", /\.webp$/.test(poster) && existsSync("site/" + poster) && statSync("site/" + poster).size < 40_000 && /<img src="\/img\/stories\/wind\.webp"[^>]*fetchpriority="high"/.test(more) && /<img src="\/img\/stories\/open-night\.webp"[^>]*fetchpriority="low"/.test(more), poster);
  }
  {
    const more = read("site/more.html"), poster = /<video[^>]*id="wvV"[^>]*poster="([^"]+)"/.exec(more)?.[1] ?? "";
    check("More: the demo's poster is a WebP under 40 KB (it was a 129 KB PNG), and the first story's picture is asked for before the second's", /\.webp$/.test(poster) && existsSync("site/" + poster) && statSync("site/" + poster).size < 40_000 && /<img src="\/img\/stories\/wind\.webp"[^>]*fetchpriority="high"/.test(more) && /<img src="\/img\/stories\/open-night\.webp"[^>]*fetchpriority="low"/.test(more), poster);
  }
  // 2026-12-10: the Customers page asked for ten 190 KB photos and a 488 KB logo before its first screen
  // (docs/LESSONS.md, "ten photos ahead of the first screen")
  {
    const c = read("site/customers.html"), slides = [...c.matchAll(/(?:ph|sky):"(\/media\/customers-[a-z]+\.jpg)"/g)].map(m => m[1]);
    check("each of the Customers hero's photos has its AVIF, a third of the JPEG or less on the whole", slides.length >= 10 && slides.every(u => existsSync("site" + u.replace(/\.jpg$/, ".avif"))) && slides.reduce((n, u) => n + statSync("site" + u.replace(/\.jpg$/, ".avif")).size, 0) < slides.reduce((n, u) => n + statSync("site" + u).size, 0) / 3);
    check("only the panel on screen asks for its photos while the page loads; the rest wait for the load event", c.includes("(picsIn || n === k ? 'style=\"' + bgCSS(src) : 'data-bg=\"' + src + '\" style=\"')") && /window\.addEventListener\("load", function\(\)\{ setTimeout\(latePics, 0\); \}\)/.test(c) && c.includes("SLIDES.map(panelHTML)"));
    const first = /var SLIDES = \[\s*\{[^\n]*?ph:"([^"]+)\.jpg"[^\n]*?sky:"([^"]+)\.jpg"/.exec(c);
    check("the Customers page preloads the first panel's two photos, as AVIF", !!first && [first[1], first[2]].every(u => c.includes(`<link rel="preload" as="image" href="${u}.avif" type="image/avif" fetchpriority="high">`)));
    // a page whose title is set in the serif by legal.css preloads the serif: its stand-in is as wide on average, not
    // word for word, and "How Placetta's AI works" took two lines in it and one in Newsreader at 412px (0.036, Dec 11)
    { const serif = readdirSync("site").filter(f => f.endsWith(".html") && /href="\/?legal\.css"/.test(read("site/" + f)));
      const bare = serif.filter(f => !read("site/" + f).includes('<link rel="preload" as="font" type="font/woff2" href="/fonts/files/newsreader-latin-opsz-normal.woff2" crossorigin>'));
      check(`the ${serif.length} pages that set their title in the serif preload it`, serif.length >= 9 && !bare.length, bare.join(", ")); }
    const walkAll = d => readdirSync(d).flatMap(f => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? walkAll(p) : [p]; });
    // a file of many marks (site/logos/companies.svg) is weighed by the mark
    const many = f => f.endsWith(".svg") ? [...read(f).matchAll(/<symbol id="([^"]+)"[\s\S]*?<\/symbol>/g)] : [], heavy = walkAll("site/logos").flatMap(f => { const m = many(f); return m.length ? m.filter(x => x[0].length > 9_000).map(x => `${f}#${x[1]}`) : statSync(f).size > 150_000 ? [f] : []; });
    check("no logo file is over 150 KB (one was 488 KB: a whole photo in an SVG, drawn 44px tall), and no mark in a file of many over 9", !heavy.length, heavy.join(", "));
  }
  // 2026-12-10: a page published in Traditional reads Traditional scripts and data, and converts nothing itself
  // (docs/LESSONS.md, "佛羅里達 became 佛羅裡達")
  {
    const hant = read("site/zh-hant.html");
    for (const n of ["landing", "crew"]) {
      check(`/zh-hant loads ${n}.hant.js, the landing's ${n}.js with its Chinese in Traditional`, new RegExp(`<link rel="preload" as="script" href="/${n}\\.hant\\.js\\?v=[0-9a-f]{10}" fetchpriority="low" data-late>`).test(hant) && !new RegExp(`(src|href)="/${n}\\.js`).test(hant) && read(`site/${n}.hant.js`) === hantScript(read(`site/${n}.js`)));
    }
    const js = read("site/landing.js"), hjs = read("site/landing.hant.js");
    check("landing.hant.js says in Traditional what landing.js says (a line it changes holds Chinese)", js.split("\n").length === hjs.split("\n").length && js.split("\n").every((l, i) => l === hjs.split("\n")[i] || /[\u4e00-\u9fff]/.test(l)));
    check("the landing reads typed Chinese in the page's script, and the Traditional page reads the Traditional plan files", /const typedZh = s => \(HANT_PAGE && window\.PlacettaHant/.test(js) && js.includes('fetch("/guides/plan/index" + MN_JSON)') && js.includes('fetch("/guides/plan/" + c[0] + ".json")') && ["fold(typedZh(typed))", "fold(typedZh(q))"].every(x => js.includes(x)) && read("src/site/where.ts").includes("simpPlace(line)"));   // the first box reads both scripts itself
    const alias = /const ALIAS = \{([\s\S]*?)\};/.exec(js)?.[1] ?? "", keys = [...alias.matchAll(/"([^"]*[\u4e00-\u9fff][^"]*)":/g)].map(m => m[1]);
    check("every Chinese city name people type is in the table in both scripts", keys.length > 40 && keys.every(k => keys.includes(toHant(k))), keys.filter(k => !keys.includes(toHant(k))).join(", "));
    // a guide kept out of search has no Traditional file: a link to it opens the Simplified one, turned as it loads
    const asTwins = x => x.replace(/\/guides\/zh(\/[a-z0-9/-]+(?:\.html)?)#script=hant/g, "/guides/zh-hant$1");
    const twins = ["index.json", "wall-zh.json", "library.json", "library-world.json"], plans = readdirSync("site/guides/plan").filter(f => f.endsWith(".json")), cities = JSON.parse(read("site/guides/plan/index.json")).cities.map(c => c[0]), seconds = plans.filter(f => /\.hant\./.test(f) && !twins.includes(f.replace(".hant", "")));
    const off = twins.filter(f => !existsSync(`site/guides/plan/${f.replace(/\.json$/, ".hant.json")}`) || asTwins(read(`site/guides/plan/${f.replace(/\.json$/, ".hant.json")}`)) !== hantData(read(`site/guides/plan/${f}`)));
    check("the plans' index, the wall's rows and the library's names have their Traditional twins (.hant.json)", !off.length, off.join(", "));
    // a city's file holds both kinds of Chinese (2026-12-25: a second file a city was 171 of the host's 20,000)
    const bothOff = seconds.map(f => `${f}: a second file`).concat(cities.flatMap(f => { const c = cityPlan(f), h = inHant(c), bad = [];
      c.f.forEach((r, i) => { const q = h.f[i], both = [[r[1], q[1]], [r[3], q[3]], [r[5], q[5]], ...["p", "m", "t", "r"].map(k => [r[6][k]?.[1], q[6][k]?.[1]])]; if (both.some(([a, b]) => (a ? toHant(a) : a) !== b)) bad.push(`${f}: ${r[0]}`); const page = `/guides/zh/forms/${r[6].i}.html`; if (!pages.has("site" + page) || !!r[6].s === existsSync("site" + page.replace("/zh/", "/zh-hant/"))) bad.push(`${f}: ${r[6].i} says ${r[6].s ? "no" : "a"} Traditional page`); });
      for (const [k, g] of Object.entries(c.g)) if (g.u.length !== 3 || !existsSync("site" + g.u[1]) || (/#script=hant$/.test(g.u[2]) ? existsSync("site" + g.u[1].replace("/zh/", "/zh-hant/")) : !existsSync("site" + g.u[2] + (/\.html$/.test(g.u[2]) ? "" : ".html")))) bad.push(`${f}: ${k} ${g.u}`); return bad; }));
    check(`each of the ${cities.length} cities' plans says the same in both kinds of Chinese, and leads to guides that are there`, cities.length > 100 && !bothOff.length, bothOff.slice(0, 5).join(", "));
    const hidden = [...pages.keys()].filter(f => f.startsWith("site/guides/zh/") && /<meta name="robots" content="noindex/.test(pages.get(f))), twin = f => f.replace("site/guides/zh/", "site/guides/zh-hant/");
    const paths = new Set(hidden.map(f => "/guides/zh-hant/" + f.slice("site/guides/zh/".length).replace(/\.html$/, ""))), dead = [];
    for (const [f, h] of pages) if (h.includes("/guides/zh-hant/")) for (const [, u] of h.matchAll(/(?:href="|"url":"|"item":")(?:https:\/\/www\.placetta\.com)?(\/guides\/zh-hant\/[a-z0-9/-]+)/g)) if (paths.has(u)) dead.push(`${f} ${u}`);
    check(`the ${hidden.length} Chinese guides kept out of search have no Traditional file, and nothing links to one`, hidden.length > 100 && !hidden.some(f => existsSync(twin(f))) && !dead.length, dead.slice(0, 3).join(", "));
    const g = read("site/guides/zh-hant/miami/restaurant.html");
    check("a Traditional guide loads guides.hant.js, the guides' script in Traditional", g.includes('src="/guides/guides.hant.js"') && !g.includes('src="/guides/guides.js"') && read("site/guides/guides.hant.js") === hantScript(read("site/guides/guides.js")));
    const hj = read("site/hant.js");
    check("hant.js converts only a Simplified page whose reader chose 繁, never a page published in Traditional", /if \(read\(\) && isZh\(\)\) \{ langAttr\(\); if \(!PINNED\) load\(\)\.then\(start, warn\); \}/.test(hj));
    check("converting twice is what broke it: 佛罗里达州 once is 佛羅里達州, twice is not", toHant("佛罗里达州") === "佛羅里達州" && toHant(toHant("佛罗里达州")) !== "佛羅里達州" && toHant("邻里") === "鄰里");
  }
});

// The page's own plan (2026-12-03): the hero box answers on the page from site/guides/plan/. The landing pages carry
// the window it fills, the ready plans and the four commitments, and every city the list names has its file, with
// both languages on every filing and a guide answer for every kind it offers.
group("the landing answers on the page, from the guides' own files", () => {
  for (const f of ["site/index.html", "site/zh.html"]) {
    const h = read(f);
    check(`${f}: a line typed there opens the plan's own page, not a window on this one`, !/id="mn(App|Body|Note)"/.test(h) && read("site/landing.js").includes('drFdaAt("/plan")') && existsSync("site" + (f === "site/zh.html" ? "/zh" : "") + "/plan.html"));
    check(`${f}: ready plans`, h.includes('id="ready"') && h.includes('id="rdG"'));
    check(`${f}: the four commitments`, h.includes('id="commitments"'));
  }
  const idx = JSON.parse(read("site/guides/plan/index.json"));
  check("plan/index.json lists the cities, the kinds and at least three ready plans", idx.cities.length >= 100 && idx.kinds.length >= 12 && idx.ready.length >= 3, `${idx.cities.length} cities, ${idx.kinds.length} kinds, ${idx.ready.length} ready`);
  let bad = [];
  for (const c of idx.cities) {
    let d; try { d = cityPlan(c[0]); if (!d) throw 0; } catch { bad.push(`${c[0]}: no file`); continue; }
    if (!Array.isArray(d.f) || d.f.some(r => r.length !== 7 || r.slice(0, 6).some(x => typeof x !== "string" || !x))) bad.push(`${c[0]}: a filing lacks a name, an agency or a fee in one language`);
    if (d.f?.some(r => !r[6]?.i || !/^https?:\/\/[^/]+\.[a-z]/.test(r[6].u) || [r[6].p, r[6].m].some(x => !x?.[0] || !x?.[1]))) bad.push(`${c[0]}: a filing lacks what it is, how it's filed or the agency's page`);
    for (const [k, g] of Object.entries(d.g)) if (!g.f?.length || g.f.some(n => !d.f[n]) || !idx.kinds.some(x => x[0] === k)) bad.push(`${c[0]}/${k}`);
    if (c[4].some(n => !d.g[idx.kinds[n]?.[0]])) bad.push(`${c[0]}: the list offers a kind its file lacks`);
  }
  check("every city's plan file is whole, in both languages", !bad.length, bad.slice(0, 5).join("; "));
  check("every ready plan exists", idx.ready.every(r => idx.cities.some(c => c[0] === r[0]) && idx.kinds.some(k => k[0] === r[1])));
});

// The founder's keeps (2026-12-03): a rebuild that dropped the hero video, the brand marquee and the partners section was
// rejected. Both landing pages carry all three, and the sample plan is the first thing after the hero.
group("the landing keeps its video hero, brand marquee and partners section", () => {
  for (const f of ["site/index.html", "site/zh.html"]) {
    const h = read(f);
    check(`${f}: hero video`, h.includes('id="hVid"'));
    // 2026-12-03 (land13): "Keep the video though. In hero." The keep is the video as the hero's own background,
    // not the same file moved somewhere else on the page.
    const hero13 = h.slice(h.indexOf('<section class="sg" id="top">'), h.indexOf("</section>", h.indexOf('<section class="sg" id="top">')));
    check(`${f}: the video is inside the hero`, hero13.includes('id="hVid"'));
    check(`${f}: brand marquee`, h.includes('id="mqt"'));
    check(`${f}: partners section`, h.includes('id="partners"'));
    check(`${f}: the sample plan comes right after the hero`, h.indexOf('id="spCard"') > 0 && h.indexOf('id="spCard"') < h.indexOf('id="crew"'));
  }
});

// The crew's screen-reader names match the bots in its row, all year and at Christmas, in English and Chinese
// (docs/LESSONS.md, 2026-12-10, "a merge took the nutcracker"): a bot a merge drops fails here instead of vanishing.
group("The crew row", () => {
  const h = read("site/index.html"), js = read("site/crew.js");
  const start = h.indexOf('<ul class="cr-row"'), row = h.slice(start, h.indexOf("</ul>", start));
  const lis = [...row.matchAll(/<li class="([^"]*)"/g)].map((m) => m[1].split(/\s+/));
  const shown = [lis.filter((c) => !c.includes("cr-x")).length, lis.filter((c) => !c.includes("cr-nx")).length];
  const en = /en:\s*\["([^"]+)",\s*"([^"]+)"\]/.exec(js), zh = /zh:\s*\["([^"]+)",\s*"([^"]+)"\]/.exec(js);
  const count = (s, colon, sep) => s.split(colon)[1].split(sep).length + 1; // the bots named, and Odelia
  const names = en && zh ? [0, 1].map((k) => [count(en[k + 1], ": ", /, | and /), count(zh[k + 1], "：", /、|和/)]) : null;
  check(`its screen-reader names count ${shown[0]} bots all year and ${shown[1]} at Christmas, in English and Chinese, as the row shows`,
    !!names && [0, 1].every((k) => names[k][0] === shown[k] && names[k][1] === shown[k]), JSON.stringify({ shown, names }));
});

// Harvey's page, Abridge's hero and proof (2026-12-03, land13). The founder's rules for it: the video stays in the
// hero, the ink is Harvey's near-black (a royal blue pass was tried and dropped the same hour), and nothing on the
// page draws a horizontal rule. The layer is
// scoped to html.hv; scripts/hero-check.mjs looks for rules in a browser, at a laptop's and a phone's width.
group("the landing wears the Harvey layer: near-black ink, the proof in equal cells, no rules", () => {
  const css = read("site/landing.css"), layer = css.slice(css.indexOf("land13 (2026-12-03)"));
  check("the layer is in the stylesheet", css.includes("land13 (2026-12-03)") && layer.length > 5000);
  for (const f of ["site/index.html", "site/zh.html"]) {
    const h = read(f);
    check(`${f}: carries the hv class`, /<html lang="[^"]+" class="hv">/.test(h));
    check(`${f}: the proof has its eyebrow`, /<p class="hv-k" data-i18n="nav\.cases">/.test(h));
  }
  check("the ink is the warm near-black, with no blue left in the layer", /html\.hv\{[^}]*--ink:#0F0E0D;/.test(layer) && !/#2343D0|royal/i.test(layer.replace("royal blue pass", "")));
  const drawn = [...layer.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => /border(-top|-bottom)?:1px solid|box-shadow:[^;]*inset 0 0 0 1px|box-shadow:0 1px 0/.test(m[2])).map(m => m[1].trim().slice(0, 60));
  check("the layer draws no rule of its own", !drawn.length, drawn.join(" | "));
  // land14 (2026-12-04): fewer words and the product inside the first screen. What it hides is hidden by display rules
  // only, and never the commitments: a section that answers a fear keeps every word (LESSONS, 2026-12-03).
  const l14 = css.slice(css.indexOf("land14 (2026-12-04)"));
  // land16 (the same day, on the founder's "restraint 9.5"): a commitment is its title and its link, Harvey's way, and
  // the fourth (security) became a section of its own that states more. The section and its three titles are never hidden.
  check("land14 is in the stylesheet; the commitments section and its titles are never hidden", css.includes("land14 (2026-12-04)") && !/#commitments(?: \.cm-g| \.cm-c h3| \.cm-c a)?\{[^}]*display:none/.test(l14) && !/#commitments \.cm-c:nth-child\([123]\)\{[^}]*display:none/.test(l14));
  for (const f of ["site/index.html", "site/zh.html"]) {
    const h = read(f), sec = h.slice(h.indexOf('id="security"'), h.indexOf("</section>", h.indexOf('id="security"')));
    // The line saying Placetta holds no certification was removed on the founder's instruction (2026-12-06). What stays
    // true: the certificates named are its providers', and nothing says Placetta itself holds one.
    const secText = sec.replace(/<[^>]+>/g, " ");
    check(`${f}: the security section lists six controls, names only its providers' certificates, claims none for Placetta, and links the Trust Center`, (sec.match(/data-i18n="sec\.[1-6]"/g) || []).length === 6 && sec.includes('data-i18n="sec.n"') && /(providers|服务商)/.test(secText) && !/(Placetta|快哉|We|我们)\s*(is|are|hold|holds|has|have|已|持有|取得)[^.。]{0,30}(SOC 2|ISO 27001|certified|认证)/.test(secText) && sec.includes('href="/trust"'));
    check(`${f}: the customers open with the figure the PROOF switchboard substantiates, behind its flag`, /<p class="pf-big" data-flag="stats31000" data-i18n="price\.proof">/.test(h));
  }
  check("the figure is hidden when its flag is off", /querySelectorAll\("#case \.pf-big\[data-flag\], #hTrust \[data-flag\]"\)\.forEach\(e => \{ e\.hidden = !PROOF\[e\.dataset\.flag\]/.test(read("site/landing.js")));
  check("the wall begins where the first screen ends, and the first screen fills a computer's window, so neither shows as a hair of the other", /#top\.sg\{min-height:calc\(var\(--vh\)\*100\)/.test(l14) && /main>#yes\.ys\{margin-top:0!important;padding:0!important\}/.test(read("site/yes.css")));
  for (const f of ["site/index.html", "site/zh.html", "site/zh-hant.html"]) {
    const h = read(f), shots = [...h.matchAll(/<picture class="ft-(en|zh)( o[23])?"><source media="\(max-width:767px\)" srcset="(img\/feat\/[a-z0-9-]+-(en|zh|hant)-m\.webp)" width="(\d+)" height="(\d+)"><img src="(img\/feat\/[a-z0-9-]+-(en|zh|hant)\.webp)"/g)];
    const zh = f.includes("hant") ? "hant" : "zh";
    // since land25 the second of the four is the agency's own form itself, filling itself in with the visitor's brand on it
    check(`${f}: the agency's own form is the product's second picture, not on the first screen`, /class="ft-s peach ft-pap"><!-- paper --><figure class="pap" id="pap"/.test(h));
    // since 2026-12-27 the list of licenses and the report are no pictures of screens but the things themselves, to be used (site/does.js, npm run test:does)
    check(`${f}: the list of licenses and the report are there to be used, and in the page before any script`, /<!-- ledger -->[\s\S]*?class="ldg[ "][\s\S]*?<!-- \/ledger -->/.test(h) && /<!-- report -->[\s\S]*?class="rp[ "][\s\S]*?<!-- \/report -->/.test(h) && /<script[^>]+src="\/does(\.hant)?\.js/.test(h));
    check(`${f}: the real Home screen and its next two cards, each for a phone and a desktop, in English and Chinese, every file on disk`, h.includes('id="does"') && shots.length === 6 && shots.every(m => m[4] === m[8] && m[4] === (m[1] === "en" ? "en" : zh) && existsSync("site/" + m[3]) && existsSync("site/" + m[7])), shots.length);
  }
  check("the proof is four equal cells, the plans three", /#case #tsGrid\{display:grid!important;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/.test(layer) && /#ready \.rd-g\{display:grid!important;grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/.test(layer));
});

// Grok Bot's page (2026-12-03, land15). The founder: "make landing page look exceptional like grokbot.com ours look
// shit especially the blank bento containers", "stop using too many bentos, only bare minimum", and of the copy:
// "sell the dream to the buyer". One dark ground from top to bottom, a container only where it holds something, the
// product window full from its first paint, and a headline about where the brand ends up.
// Dec 4, 00:13, the founder: "dont make it dark make it white. use the old one". The ground is white again; the dark
// ground this group used to hold is gone, and it now fails if one comes back. No blank box and the dream stay.
group("the landing stands on white: no dark ground, no blank box, and the hero sells the dream", () => {
  const css = read("site/landing.css"), js = read("site/landing.js"), at = css.indexOf("land15 (2026-12-03"), layer = css.slice(at);
  const end = css.indexOf("land16 (2026-12-04)"); const l15 = css.slice(at, end > at ? end : undefined);
  check("the layer follows land14", at > css.indexOf("land14 (2026-12-04)") && l15.length > 1500);
  check("the ground is white: the page takes the light tokens and nothing after land14 sets a dark scheme", /html\.hv body\{background:var\(--bg\);color:var\(--ink\)\}/.test(l15) && !/color-scheme:dark|--bg:#1[0-9A-F]{5}|main>section,html\.hv body footer\{background:#1/i.test(layer));
  const dark = [...layer.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => /background:(#0F0E0D|#131211|#181716|#1A1917|#201F1D)!important/i.test(m[2]) && !/button|\.btn|hero/.test(m[1])).map(m => m[1].trim().slice(0, 60));
  check("the only dark containers are the hero and a partner's card", !dark.length, dark.join(" | "));
  const drawn = [...layer.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => /border(-top|-bottom)?:1px solid|box-shadow:[^;]*inset 0 0 0 1px|box-shadow:0 1px 0/.test(m[2])).map(m => m[1].trim().slice(0, 60));
  check("the layer draws no rule", !drawn.length, drawn.join(" | "));
  check("a customer and a source stand on the ground with no card; the window and a ready plan are the containers", /#case figure\.tq97,html\.hv body #case figure\.ck97\{background:#fff!important;box-shadow:none!important;border:0!important/.test(layer) && /\.sp-win\{background:#fff!important/.test(layer));
  // Dec 23, land21: the window is the tea house. The question, the first line, the whole drawing and all eight days are
  // in the page itself, so it is full before any script runs; the script only colors in what is approved
  for (const f of ["site/index.html", "site/zh.html", "site/zh-hant.html"]) {
    const h = read(f), app = h.slice(h.indexOf('id="thApp"'), h.indexOf('class="sp-ctl"'));
    check(`${f}: the product window is never blank: the question, the first line, the shop's drawing and all eight permits are in the page`, /id="appAsk"[^>]*>[^<]{10,}</.test(app) && /class="tea-h"[^>]*>[^<]{6,}</.test(app) && [0, 1, 2, 3, 4, 5, 6, 7].every((k) => app.includes(`class="pt p${k}`) && app.includes(`data-k="${k}"`)), app.length);
  }
  check("the shop's drawing is the one its script makes, and it asks nothing of the reader's network", (() => { execFileSync("node", ["scripts/tea-house.mjs", "--check"], { stdio: "pipe" }); return !/<image|href="http/.test(read("site/index.html").split("<!-- tea-house -->")[1].split("<!-- /tea-house -->")[0]); })());
  // land25 (Dec 26): the headline's first words are the sign over the shop, its second half stands under it
  for (const [f, you, line, close] of [["site/index.html", "Your brand", "open in every city you dream of.", "Your next city is waiting."], ["site/zh.html", "您的品牌", "开到您想去的每一座城市。", "下一座城市在等您。"]]) {
    const h = read(f), h1 = (h.match(/<h1>([\s\S]*?)<\/h1>/) ?? [])[1] ?? "";
    check(`${f}: the headline is where the brand ends up, read whole by a machine too, and the close is the next city`, strip(h1).replace(/\s+/g, " ").replace(/\s?,\s?/, ", ").trim() === `${you}, ${line}` && h.includes(close), strip(h1));
    check(`${f}: the hero still has its video, the brands and the box`, /id="hVid"/.test(h) && /<form class="sg-f" id="sgF" data-src="hero"/.test(h) && /id="partners"/.test(h));
    // Dec 30: the wall is under it (the founder: "move new hero below old hero"): one headline on the page, and who is waiting is said once, as a heading of its own
    check(`${f}: one headline, and under the first screen the wall, with who is waiting`, (h.match(/<h1\b/g) ?? []).length === 1 && h.indexOf('id="yes"') > h.indexOf('id="top"') && h.indexOf('id="yes"') < h.indexOf('id="senses"') && strip((h.match(/<h2 id="ysH"[^>]*>([\s\S]*?)<\/h2>/) ?? [])[1] ?? "").replace(/\s+/g, f.includes("zh") ? "" : " ").trim() === (f.includes("zh") ? "每张表格背后，都有人在等一句“批了”。" : "Behind every form, somebody is waiting for a yes."));
    check(`${f}: the sign takes a name, says so, and its default is a sign made ahead in the page's language`, /<input class="sg-i" id="sgI"[^>]*maxlength="40"/.test(h) && /<label class="sg-h" id="sgK" for="sgI"/.test(h) && h.includes(`data-i18n="sg.you">${you}</b>`) && /<i class="sg-y" aria-hidden="true"><\/i>/.test(h) && [".webp", ".avif"].every(e => { const n = `/img/sign/${f.includes("zh") ? "zh" : "en"}${e}`; return css.includes(`url(${n})`) && existsSync("site" + n); }));
    check(`${f}: once a name is on it, the sign can be sent`, /<button type="button" class="sg-u" id="sgS"[^>]*data-i18n="sg\.send">[^<]+<\/button>/.test(h) && /<button type="button" class="sg-u" id="sgV"[^>]*>[^<]+<\/button><input class="sr" id="sgU" type="file" accept="image\/\*"><label class="sg-u" id="sgG" for="sgU"/.test(h));
  }
  const hero = /"hero\.h1": "open in every[\s\S]{0,120}?"sg\.hint"/.exec(js)?.[0] ?? "";
  // the phone's film is cut from the laptop's (scripts/art/street/cut.sh) and laid where it was cut; the night is whole where it ends, so nobody walking by is cut in two by its edge (docs/LESSONS.md, 2026-12-26)
  const cut = /scale=(\d+):(\d+):flags=lanczos,crop=(\d+):(\d+):(\d+):0/.exec(read("scripts/art/street/cut.sh")), lay = /\.sg-v video\{inset:0 auto auto ([\d.]+)%;width:([\d.]+)%;height:([\d.]+)%\}\s*(?:\.sg-s\{[^}]*\}\.sg-d img\{[^}]*\}\s*(?:\/\*[^*]*\*\/\s*)?)?\.sg-e\{background:[^}]*?linear-gradient\(0deg,var\(--ground\) ([\d.]+)%/.exec(css), near = (a, b) => Math.abs(a - b) < .01;
  // and so is its picture of the shop with the forms up: the same numbers where it is cut, where it is laid and where the falling sheets are cut out of it
  const box = /box=\((\d+) \* K, 0, (\d+) \* K, (\d+) \* K\)/.exec(read("scripts/art/street/papers.py")), put = /\.sg-d img\{inset:0 auto auto ([\d.]+)%;width:([\d.]+)%;height:([\d.]+)%\}/.exec(css), out = /\? \[(\d+), (\d+)\] : \[0, 1600\]/.exec(read("site/yes.js"));
  check("a phone's own cut of the papered shop lies where it was cut from", !!box && !!put && !!out && near(+box[1] / 16, +put[1]) && near((+box[2] - +box[1]) / 16, +put[2]) && near(+box[3] / 9, +put[3]) && +out[1] === +box[1] && +out[2] === +box[2] - +box[1] && +put[1] < +(lay?.[1] ?? 0), `${box?.slice(1)} against ${put?.slice(1)} and ${out?.slice(1)}`);
  check("the phone's film lies where it was cut from, and ends in the dark", !!cut && !!lay && near(+cut[5] / +cut[1] * 100, +lay[1]) && near(+cut[3] / +cut[1] * 100, +lay[2]) && near(+cut[4] / +cut[2] * 100, +lay[3]) && +lay[4] > 100 - +lay[3], `${cut?.slice(1)} against ${lay?.slice(1)}`);
  // a browser chooses a film by what the page says it is, before it has a byte of it: said wrong, it is passed over by a browser that
  // could play it, or taken by one that can't. An old phone's film asks for no more than H.264 level 4 (docs/LESSONS.md, 2026-12-26)
  const hex = n => n.toString(16).toUpperCase().padStart(2, "0"), codec = f => { const b = readFileSync("site/" + f), a = b.indexOf("avcC"), h = b.indexOf("hvcC"), v = b.indexOf(Buffer.from([0x63, 0xa2]));
    if (f.endsWith(".webm")) { const c = b.subarray(v + 3); return v > 0 && c[0] === 0x81 ? `av01.${c[1] >> 5}.${String(c[1] & 31).padStart(2, "0")}${c[2] >> 7 ? "H" : "M"}.${(c[2] >> 6) & 1 ? "10" : "08"}` : ""; }
    if (h > 0) { const c = b.subarray(h + 4); let bits = 0; for (let k = 0; k < 32; k++) if ((c[2 + (k >> 3)] >> (7 - (k & 7))) & 1) bits += 2 ** k; return `hvc1.${c[1] & 31}.${bits.toString(16)}.${(c[1] >> 5) & 1 ? "H" : "L"}${c[12]}.${hex(c[6])}`; }
    return a > 0 ? `avc1.${hex(b[a + 5])}${hex(b[a + 6])}${hex(b[a + 7])}` : ""; };
  for (const f of ["site/index.html", "site/zh.html", "site/zh-hant.html"]) { const said = [...read(f).matchAll(/<source src="\/?(media\/street[\w-]*\.(?:webm|mp4))[^"]*" type=(?:"([^"]*)"|'([^']*)')/g)].map(m => [m[1], /codecs="([^"]+)"/.exec(m[2] ?? m[3])?.[1] ?? "", codec(m[1])]);
    check(`${f}: each of the six films is what the page says it is`, said.length === 6 && said.every(([, page, is]) => (page ? page === is : /^avc1\.6400([0-2]\d)$/.test(is) && parseInt(is.slice(-2), 16) <= 40)), JSON.stringify(said)); }
  check("the dream promises no date and no count", hero.length > 0 && !/\b(guarantee|in \d+ (days|weeks)|on time|by [A-Z][a-z]+ \d)/i.test(hero));
});

// The first screen's one action (2026-12-03, land12; land25, Dec 26: "one picture, one line, one box"): the box is a white
// field with a dark button on every width, and nothing else on the screen is. What stood round it (three doors, ready plans,
// a sheet, a tint over the film) is gone, and stays gone. Since Dec 30 a visa and a person to call stand beside it, the FDA's renewal in
// the line under it, and the shop's windows are papered with the agencies' own forms until they come down (site/yes.js; npm run test:yes).
// scripts/hero-check.mjs measures the same in a browser.
group("the first screen is one picture, one line and one box", () => {
  const css = read("site/landing.css"), js = read("site/landing.js"), sheet = css.slice(css.indexOf("the sign (land25"));
  for (const f of ["site/index.html", "site/zh.html", "site/zh-hant.html"]) {
    const h = read(f), hero = h.slice(h.indexOf('<section class="sg" id="top">'), h.indexOf("</section>", h.indexOf('<section class="sg" id="top">')));
    check(`${f}: one form, two doors beside it, one of them a call, and none of what stood round it`, (hero.match(/<form\b/g) ?? []).length === 1 && (hero.match(/class="sg-a"/g) ?? []).length === 2 && (hero.match(/data-book/g) ?? []).length === 1 && !/id="(desk|hx|pap|papVisa|papFda|hCity)"/.test(hero), hero.length);
    check(`${f}: the film says nothing of another business: its own first frame is under it, and it shows once it runs`, /<img class="sg-s" src="media\/street\.webp/.test(hero) && !/poster=/.test(hero) && /\.sg-v video\{opacity:0\}\.sg-v video\.on\{opacity:1\}/.test(css));
    const at = h.indexOf('<section class="ys" id="yes"'), wall = h.slice(at, h.indexOf("</section>", at)), tiles = wall.match(/<figure class="ys-t[\s\S]*?<\/figure>/g) ?? [], turns = tiles.map(t => +/data-n="(\d+)"/.exec(t)[1]).sort((x, y) => x - y), files = [...wall.matchAll(/\/img\/yes\/[\w-]+\.(?:avif|webp)/g)].map(x => x[0]), shown = [...wall.matchAll(/\/img\/yes\/(p-[\w-]+?)(?:-l)?\.avif/g)].map(x => x[1]);
    check(`${f}: twelve sheets on the wall, each an agency's own page and each with a turn of its own; behind each somebody else, or the word for yes, and every picture is there`, tiles.length === 12 && turns.join() === "1,2,3,4,5,6,7,8,9,10,11,12" && tiles.every(t => /<picture class="ys-f">[\s\S]*?\/img\/yes\/f-[\w-]+\.webp/.test(t) && (/class="ys-x"/.test(t) || /<b data-i18n="ys\.yes">[^<]+<\/b><span/.test(t) && /<img [^>]*alt="[^"]{12,}"/.test(t))) && new Set(shown).size === tiles.filter(t => /class="ys-p"/.test(t)).length && files.length > 40 && files.every(x => existsSync("site" + x)), `${tiles.length} ${turns}`);
    check(`${f}: nothing on the wall is fetched before somebody is near it`, !/fetchpriority="high"/.test(wall) && [...wall.matchAll(/<img [^>]*>/g)].every(x => /loading="lazy"/.test(x[0])));
    check(`${f}: it says under them that the scenes are illustrative, and nobody on the wall is called a customer`, /<p class="ys-n" data-i18n="vis\.ill">[^<]{12,}<\/p>/.test(wall) && !/customer|client|客户|客戶/i.test(strip(wall)), strip(wall).slice(0, 200));
  }
  check("the box is white with a dark button", /\.sg-f\{[^}]*background:#fff/.test(sheet) && /\.sg-f button\{[^}]*background:#0F0E0D;color:#fff/.test(sheet));
  check("the forms leave the windows by themselves where no script takes them down, and the shop is open where less motion is asked for", /@keyframes sgPaper\{to\{opacity:0\}\}/.test(sheet) && /\.sg-d\{animation:sgPaper [\d.]+s [\d.]+s both\}/.test(sheet) && /prefers-reduced-motion:reduce\)\{\.sg-d\{display:none\}/.test(sheet));
  check("the script's window on the street is the sheet's (site/yes.js, B; site/landing.css, .sg-air)", (() => { const [x, y, w, h] = (/B = \[(\d+), (\d+), (\d+), (\d+)\]/.exec(read("site/yes.js")) ?? []).slice(1).map(Number), of = (a, b) => +(a / b * 100).toFixed(3); return !!w && sheet.includes(`.sg-air{position:absolute;inset:${of(y, 900)}% auto auto ${of(x, 1600)}%;width:${of(w, 1600)}%;height:${of(h, 900)}%}`); })());
  check("the film is cut for a phone where the sheet lays it (scripts/art/street/cut.sh)", (() => { const [, W, H, w, h, x] = read("scripts/art/street/cut.sh").match(/scale=(\d+):(\d+):flags=lanczos,crop=(\d+):(\d+):(\d+):0/) ?? [], of = (a, b) => +(+a / +b * 100).toFixed(3); return !!w && sheet.includes(`.sg-v video{inset:0 auto auto ${of(x, W)}%;width:${of(w, W)}%;height:${of(h, H)}%}`); })());
  // no model redraws a film of ours (docs/LESSONS.md, 2026-12-26, "it looks ai generated rn"): the street is laid together from its own frames, lit and unlit in one colour, with grain over both
  { const at = "scripts/art/street/", steps = ["street.py", "clean.py", "stack.py", "sharp.py", "dark.py", "grade.py", "papers.py"].map(f => read(at + f).replace(/"""[\s\S]*?"""/g, "").replace(/#.*$/gm, "")), how = read(at + "README.md");
    check("the street is drawn from its own film", !steps.some(c => /esrgan|gfpgan|codeformer|waifu|swinir|torch|onnx|diffus|dnn_superres/i.test(c)) && /stack\.py master\.mp4 master-plate\.png plate2x\.png/.test(how) && /from grade import cube/.test(steps[3]) && /from grade import grade/.test(steps[4]) && /\.sg-e::after\{[^}]*url\(\/img\/grain\.webp\)/.test(sheet) && existsSync("site/img/grain.webp")); }
  // the first two of the headline's words never leave the browser: after the #, or kept in it
  check("the name on the sign goes to the plan after the #, and nowhere else", /"#n=" \+ encodeURIComponent\(name\)/.test(js) && !/track\([^)]*sgName\(\)(?!\.length)/.test(js) && !/track\([^)]*sg\.name/.test(js));
});

// People's photos can't be saved, dragged, copied or opened in a new tab (founder, 2026-11-01 and 2026-12-02): on the
// landing page and the customers page they are never <img> elements, and each page stops the menu and the drag.
group("people's photos can't be saved or opened", () => {
  const landing = read("site/landing.js"), customers = read("site/customers.html");
  const asImg = t => [...t.matchAll(/<img[^>]*>/g)].filter(m => /media\/people|x\.ph|r\.big|\.ph\b/.test(m[0])).map(m => m[0].slice(0, 80));
  check("landing: no person's photo is an <img>", !asImg(landing).length, asImg(landing).join(" | "));
  check("customers: no person's photo is an <img>", !asImg(customers).length, asImg(customers).join(" | "));
  check("landing stops the menu and the drag on photos", /addEventListener\("contextmenu"/.test(landing) && /addEventListener\("dragstart"/.test(landing) && /-webkit-touch-callout:none/.test(read("site/landing.css")));
  check("customers stops the menu and the drag on photos", /\["contextmenu", "dragstart"\]/.test(customers) && /\.who \.av,\.bt \.ph,\.band \.pic\{pointer-events:none[^}]*-webkit-touch-callout:none/.test(customers));
});

// Where a wall logo came from (LESSONS, 2026-12-04 and 2026-12-06): every logo on the Customers brand wall has a row in
// docs/BRAND-LOGOS.md, recorded from the brand's own site (or Commons, checked, and why), or listed as on the wall before
// the record began. A logo added without its source fails here.
group("every brand-wall logo has a recorded source", () => {
  const html = read("site/customers.html"), ledger = read("docs/BRAND-LOGOS.md");
  const br = JSON.parse(html.match(/var BR = (\[[\s\S]*?\]\]);/)[1]).filter(b => b[1]).map(b => b[1]);
  const missing = br.filter(f => !ledger.includes("`" + f + "`"));
  check(`all ${br.length} wall logos are in docs/BRAND-LOGOS.md`, br.length > 0 && !missing.length, missing.join(", "));
  const recorded = ledger.slice(ledger.indexOf("## Recorded"), ledger.indexOf("## On the wall before"));
  const rows = [...recorded.matchAll(/^\| `([^`]+)` \|[^|]+\|([^|]+)\| `([0-9a-f]{64})(?: \/ ([0-9a-f]{64}))?` \|/gm)];
  check("each recorded row names a source and its SHA-256", rows.length >= 23 && rows.every(m => m[2].trim().length > 10), rows.length);
  check("each recorded file is on disk", rows.every(m => existsSync("site" + m[1])), rows.filter(m => !existsSync("site" + m[1])).map(m => m[1]).join(", "));
});

// The walls of companies on /customers and /partners (the founder, 2026-12-26: "Add to customers page Walmart, bytedance, meituan ... Also add
// to partners page"; "Add on landing page spacexsi before aws. Add SAP"). One list, one file of marks, a source for each; and the words over
// them say what is true: built for companies like these. Whoever signs is moved to the walls that say partner or customer.
group("the walls of companies: one list, a source for each mark, and nobody called a partner or a customer who hasn't signed", () => {
  const svg = read("site/logos/companies.svg"), ledger = read("docs/BRAND-LOGOS.md"), marks = new Map([...svg.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">/g)].map(m => [m[1], m[2]]));
  const ids = COMPANIES.map(c => c[0]), rows = [...ledger.slice(ledger.indexOf("## The wall of companies")).matchAll(/^\| `([a-z0-9]+)` \| [^|]+ \| ([^|]+) \| `[0-9a-f]{64}(?: \/ [0-9a-f]{64})*` \|/gm)].map(m => m[1]);
  check(`the list, the file and the record name the same ${ids.length} companies`, ids.length > 70 && new Set(ids).size === ids.length && [...ids].sort().join() === [...marks.keys()].sort().join() && [...ids].sort().join() === rows.sort().join(), [ids.filter(i => !marks.has(i) || !rows.includes(i)), [...marks.keys()].filter(i => !ids.includes(i))].flat().join(", "));
  check("eight, six and three to a row all come out full with the reader's own place at the end", ids.length % 8 === 6 && ids.length % 6 === 0 && ids.length % 3 === 0, ids.length);
  check("each has a kind the page can pick, a size and its own colour", COMPANIES.every(c => KINDS.en.some(k => k[0] === c[2]) && c[3] > 40 && c[4] > 20 && c[4] < 123 && /^#[0-9A-F]{6}$/i.test(c[5])) && KINDS.en.map(k => k[0]).join() === KINDS.zh.map(k => k[0]).join());
  for (const [file, n] of [["site/customers.html", 1], ["site/partners.html", 2]]) {
    const html = read(file), walls = [...html.matchAll(/<ul class="cw" data-cw>([\s\S]*?)<\/ul>/g)].map(m => [...m[1].matchAll(/<svg viewBox="([^"]+)" role="img" aria-label="([^"]+)"><use data-href="\/logos\/companies\.svg#([^"]+)"\/>/g)]);
    check(`${file}: ${n === 1 ? "the wall holds" : "both walls hold"} every company, each window its drawing's own`, walls.length === n && walls.every(w => w.map(m => m[3]).join() === ids.join() && w.every(m => m[1] === marks.get(m[3]) && m[2])), walls.map(w => w.length).join());
    check(`${file}: no company is on it twice`, ids.every(i => html.split(`#${i}"`).length - 1 === n) && (n === 2 || !COMPANIES.some(c => JSON.parse(html.match(/var BR = (\[[\s\S]*?\]\]);/)[1]).some(b => b[0] === c[1]))));
  }
  const cust = read("site/customers.html"), part = read("site/partners.html");
  check("over each wall: built for, in both languages", /data-t="br\.h">Built for brands like these\.</.test(cust) && /"br\.h":"为这样的品牌而生。"/.test(cust) && /Built for companies like these\./.test(part) && /为这样的公司而设。/.test(part));
  check("the line about partners stands over the partners he named, not over the wall", part.indexOf("We partner with Fortune 500s") < part.indexOf('class="cw"') && !/We partner with[^<]*<\/p>\s*<ul class="cw"/.test(part));
  // (the founder, 2026-12-08: say "partnered with"; what the product runs on is on the AI page, where it has to be)
  const named = ["site/index.html", "site/zh.html", "site/zh-hant.html", "site/company.js", "site/company.hant.js"].filter(f => /(?:runs?|built|thinks) (?:on|with) Claude|基于 ?Claude|基於 ?Claude/i.test(read(f).replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, "")));
  check("a partner is named as a partner, not by what the product uses of theirs", !named.length, named.join(", "));
  for (const f of ["site/index.html", "site/zh.html", "site/zh-hant.html"]) {
    const h = read(f), order = [...h.matchAll(/<button type="button" role="tab" id="co-([a-z_]+)"/g)].map(m => m[1]), panel = k => (h.match(new RegExp(`id="co-${k}-p"[\\s\\S]*?</a></div>`)) || [""])[0];
    check(`${f}: SpaceXSI stands right before AWS, and SAP is there`, order.indexOf("spacexsi") >= 0 && order.indexOf("spacexsi") === order.indexOf("aws") - 1 && order.includes("sap"), order.join());
    check(`${f}: the nine partners have an announcement; the other two have a plan instead`, order.length === 11 && order.every(k => /spacexsi|sap/.test(k) ? /href="\/(?:zh\/|zh-hant\/)?plan"/.test(panel(k)) && !/\/news\//.test(panel(k)) : /href="\/news\//.test(panel(k))));
    check(`${f}: the line over the wall counts them apart`, /Nine partners, two companies we're built for, and a place for yours\.|九家合作伙伴，两家我们为之打造的公司|九家合作伙伴，兩家我們為之打造的公司/.test(h));
  }
});

// The footer's question box (claude.com's "How can I help you today?", for permits; founder, 2026-12-07): every page that
// carries the site's footer has it, as a plain form to the home page, so it works on a page with no script at all; the
// home page answers it; and /customers' footer, which stayed English in Chinese until then, reads its words from the
// landing's own (LESSONS, 2026-12-07).
group("every footer asks Odelia about permits, and /customers' footer speaks Chinese", () => {
  const pages = ["site/index.html", "site/zh.html", "site/more.html", "site/customers.html", ...readdirSync("site/customers").map(d => `site/customers/${d}/index.html`), ...readdirSync("site/news").map(d => `site/news/${d}/index.html`)].filter(f => existsSync(f));
  for (const f of pages) {
    const h = read(f), foot = h.slice(h.indexOf("<footer"), h.indexOf("</footer>"));
    const form = (foot.match(/<form class="fask"[^>]*>[\s\S]*?<\/form>/) || [""])[0];
    check(`${f}: the footer has the question box`, /action="\/"/.test(form) && /method="get"/.test(form) && /<input id="fask" name="ask"[^>]* required/.test(form) && /<label for="fask"/.test(form) && /<button type="submit" aria-label="[^"]+"/.test(form) && /placeholder="[^"]+"/.test(form), form.slice(0, 120));
  }
  const landing = read("site/landing.js");
  check("the home page answers a question sent from a footer (/?ask=)", /searchParams\.has\("ask"\)/.test(landing) && /startPlan\(q, "footer_ask"/.test(landing) && /form\.starter, form\.sg-f, form\.fask/.test(landing));
  const cust = read("site/customers.html"), F = JSON.parse((cust.match(/<script type="application\/json" id="footI18n">([^<]*)<\/script>/) || [, "{}"])[1]);
  const keys = [...new Set([...cust.slice(cust.indexOf("<footer"), cust.indexOf("</footer>")).matchAll(/data-i18n(?:-ph|-aria)?="([^"]+)"/g)].map(m => m[1]))];
  check("/customers' footer has a Chinese string for every word it shows", keys.length > 10 && keys.every(k => Array.isArray(F[k]) && F[k][1] && F[k][1] !== F[k][0] || k === "brand" && F[k]), keys.filter(k => !F[k] || F[k][1] === F[k][0]).join(", "));
  check("/customers' script puts them in", /footer \[data-i18n\]"\)\.forEach\(function\(e\)\{ var v = FOOT\[/.test(cust) && /footer \[data-i18n-ph\]/.test(cust));
});

// Placetta for government stays short (the founder, 2026-12-16: "make it shorter. instead of so long. short, sharp,
// concise", an hour after a re-pitch that added three parts to thirteen and took none away). Seven parts in each
// language, a letter with two blanks and a choice (four boxes until 2026-12-26), and the questions in its structured data are the questions on the page.
group("the government page is short", () => {
  const h = read("site/government.html");
  for (const l of ["en", "zh"]) {
    const at = h.indexOf(`<article data-block="${l}"`), art = h.slice(at, h.indexOf("</article>", at));
    const parts = (art.match(/<section\b/g) ?? []).length, need = (art.match(/<input[^>]* required>/g) ?? []).length, qs = (art.match(/<details>/g) ?? []).length;
    check(`${l}: seven parts at most`, at > 0 && parts > 3 && parts <= 7, `${parts} sections`);
    check(`${l}: the hero's box, and two blanks and a choice in the letter, are all a buyer must fill`, need === 3, `${need} required`);
    check(`${l}: seven questions at most`, qs > 0 && qs <= 7, `${qs} questions`);
  }
  const ld = [...h.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)].map(m => JSON.parse(m[1])).find(x => x["@type"] === "FAQPage");
  const en = h.slice(h.indexOf('<article data-block="en"'), h.indexOf("</article>")), shown = [...en.matchAll(/<summary>([^<]+)<\/summary>/g)].map(m => m[1].replace(/&amp;/g, "&"));
  check("the questions in the structured data are the ones on the page", !!ld && ld.mainEntity.length === shown.length && ld.mainEntity.every((q, i) => q.name === shown[i]), `${ld?.mainEntity.length} listed, ${shown.length} shown`);
});

// Universities and nonprofits (the founder, 2026-12-25: "we can provide discounted rate", "heavily discounted opportunities
// and assistance" for entrepreneurship centers). He left the numbers to us that evening ("Idk do it like elon. Musk and peter
// thiel"), and they are set in one place (OFF in scripts/seo/universities.mjs): the page names those two and no other, in both
// languages, says whose fee they come off, and docs/PRICING.md has them. The only one on the nonprofits page is the visa rate
// the checkout already takes off.
group("the universities and nonprofits pages promise the discounts that are set, and no other", () => {
  const plain = f => read(f).replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, ""), art = (h, l) => { const at = h.indexOf(`<article data-block="${l}"`); return h.slice(at, h.indexOf("</article>", at)).replace(/<[^>]+>/g, " "); };
  const u = plain("site/universities.html"), n = plain("site/nonprofits.html"), js = read("site/universities.js"), ngo = JSON.parse(read("site/data/visas.json")).ngo, both = [UNI_OFF.uni, UNI_OFF.center].join();
  // how a Chinese reader says what is left to pay: 25% off is 七五折, 50% off 五折 or half
  const ZHE = { 20: "八折", 25: "七五折", 30: "七折", 40: "六折", 50: "五折" }, en = art(u, "en"), zh = art(u, "zh"), said = [...new Set((zh.match(/[一二三四五六七八九]{1,2}折/g) || []))].sort().join();
  check(`universities, en: ${both} percent off, and no other number`, [...new Set([...en.matchAll(/(\d+)\s?%/g)].map(m => +m[1]))].sort((a, b) => a - b).join() === both && !/\$\s?\d|\bpercent\b|heavily discounted/i.test(en), (en.match(/.{20}(\$\s?\d|percent).{10}/) || [""])[0]);
  check("universities, zh: the same two, said as a Chinese reader says them", !!ZHE[UNI_OFF.uni] && said === [ZHE[UNI_OFF.uni], ZHE[UNI_OFF.center]].sort().join() && !/\d\s?%|大幅折扣|\d 美元/.test(zh), said);
  check("half is said only of a half", UNI_OFF.center === 50 || !/\bhalf\b|一半|半价/i.test(en + zh));
  check("whose fee it comes off, and that it's in writing", /comes off our fee; government fees go to the agency, at cost/.test(en) && /in writing before the term starts/.test(en) && /减的是我们的服务费/.test(zh) && /书面/.test(zh));
  check("docs/PRICING.md and llms.txt have the same two", new RegExp(`${UNI_OFF.uni}% off[^\\n]*universit`, "i").test(read("docs/PRICING.md")) && new RegExp(`${UNI_OFF.center}% off[^\\n]*center`, "i").test(read("docs/PRICING.md")) && read("site/llms.txt").includes(`${UNI_OFF.uni}% off Placetta's published prices for universities, and ${UNI_OFF.center}% off`));
  for (const l of ["en", "zh"]) {
    const pc = [...art(n, l).matchAll(/(\d+)\s?%/g)].map(m => +m[1]); check(`nonprofits, ${l}: the only rate named is the checkout's ${ngo}%`, pc.length > 0 && pc.every(x => x === ngo), pc.join(", "));
    for (const [f, h] of [["universities", u], ["nonprofits", n]]) { const at = h.indexOf(`<article data-block="${l}"`), a = h.slice(at, h.indexOf("</article>", at)); check(`${f}, ${l}: seven parts and seven questions at most`, (a.match(/<section\b/g) || []).length <= 7 && (a.match(/<details>/g) || []).length <= 7 && (a.match(/<details>/g) || []).length > 0); }
  }
  check("and the page's script names none", !/\d\s?% off|heavily discounted at/i.test(js));
});

// The services page: sixteen services in each language, each with its own picture, and every picture is in the repo
// (the founder, 2026-12-16: "for each of the 16 services add a custom designed emoji").
group("the services page shows sixteen services, each with its own picture", () => {
  const h = read("site/services.html");
  for (const l of ["en", "zh"]) {
    const at = h.indexOf(`<article data-block="${l}"`), art = h.slice(at, h.indexOf("</article>", at));
    const pics = [...art.matchAll(/<li><img src="\/img\/services\/([a-z]+)\.webp" alt="" width="320" height="320"/g)].map(m => m[1]);
    check(`${l}: sixteen services, sixteen different pictures`, pics.length === 16 && new Set(pics).size === 16, `${pics.length} pictures, ${new Set(pics).size} different`);
    check(`${l}: every picture is in site/img/services`, pics.every(p => existsSync(`site/img/services/${p}.webp`)), pics.filter(p => !existsSync(`site/img/services/${p}.webp`)).join(", "));
  }
});

// Dec 18: the answers in German, French, Greek, Italian and Spanish for businesses entering the US
// (scripts/guides-world.mts). A search engine shows each reader the page in their language only if every version names
// every other and is named back; the opening is the answer; every link out is the agency's own; no English is left on the
// page but the official names; and the engines can find them all (their own sitemap, llms-full.txt).
group("the answers in five more languages: each names every other, answers first, links only agencies", () => {
  const LANGS = ["de", "fr", "el", "it", "es", "ja", "ko", "vi", "cs", "ru"], bad = {}; const note = (k, f) => { (bad[k] ??= []).push(f); };
  const map = read("site/sitemaps/guides-languages.xml"), full = read("site/llms-full.txt");
  const altsOf = h => Object.fromEntries([...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(m => [m[1], m[2]]));
  let answers = 0;
  for (const l of LANGS) {
    check(`${l}: a hub`, pages.has(`site/guides/${l}/index.html`));
    const files = [...pages.keys()].filter(f => f.startsWith(`site/guides/${l}/`) && !f.endsWith("index.html") && f.endsWith(".html"));
    check(`${l}: twelve answers`, files.length === 12, files.length);
    for (const f of [...files, `site/guides/${l}/index.html`]) {
      const h = pages.get(f), b = bodyOf(h), url = urlFor(f), alts = altsOf(h);
      if (!h.startsWith(`<!doctype html>\n<html lang="${l}">`)) note("the page says its language", f);
      if (linkOf(h, "canonical") !== url) note("canonical is the page itself", f);
      if (alts[l] !== url) note("names itself among the alternates", f);
      if (!map.includes(`<loc>${url}</loc>`) || !full.includes(url)) note("in its sitemap and llms-full.txt", f);
      for (const x of LANGS) if (!alts[x]) note(`names its ${x} version`, f);
      // every alternate is a real page that names this one back
      for (const [code, href] of Object.entries(alts)) {
        if (code === "x-default" || /^zh-(HK|TW|MO)$/.test(code)) continue;
        const g = fileFor(href); if (!existsSync(g)) { note("every alternate exists", `${f} ${code}`); continue; }
        if (!read(g).includes(`hreflang="${l}" href="${url}"`)) note("every alternate names it back", `${f} <- ${g}`);
      }
      if (f.endsWith("index.html")) continue;
      answers++;
      if (!alts.en || !alts["zh-CN"] || alts["x-default"] !== alts.en) note("an answer names its English and Chinese page, English as x-default", f);
      // Japanese is written without spaces: its opening answer is measured in characters, about 3.3 to a word. Vietnamese
      // puts a space between syllables, and most words are two: about 1.4 spaces to a word
      const dek = strip((b.match(/<p class="dek">([\s\S]*?)<\/p>/) ?? [])[1] ?? ""), words = l === "ja" ? Math.round(dek.length / 3.3) : l === "vi" ? Math.round(dek.split(/\s+/).length / 1.4) : dek.split(/\s+/).length;
      if (words < 20 || words > 90) note("opening answer is a 20-90 word passage", `${f} (${words})`);
      const out = [...b.matchAll(/<a href="(https?:\/\/[^"]+)"/g)].map(m => m[1]).filter(u => !u.startsWith(ORIGIN) && !/rel="sponsored/.test(b.slice(b.indexOf(u) - 5, b.indexOf(u) + u.length + 40)));
      const sponsored = new Set([...b.matchAll(/<a href="(https?:\/\/[^"]+)" rel="sponsored/g)].map(m => m[1]));
      if (out.filter(u => !sponsored.has(u)).some(u => !/^https:\/\/([a-z0-9-]+\.)*(gov|fda\.gov)\//.test(u))) note("every link out is an agency's own (.gov)", `${f} ${out.filter(u => !sponsored.has(u) && !/\.gov\//.test(u)).slice(0, 2).join(" ")}`);
      const text = strip(b);
      for (const en of ["Get my plan", "The agency's site", "Sponsored by", "Questions and answers", "Updated ", "Free to start"]) if (text.includes(en)) note("no English words left on the page", `${f}: ${en}`);
    }
    // the facts are the library's: the trademark fee and the 5472 penalty, in each language's own number format
    const tm = files.find(f => /marke|marque|marchio|marca|sima|shohyo|sangpyo|nhan-hieu|znamk|tovarn/.test(f)), f5472 = files.find(f => /5472/.test(f));
    check(`${l}: the trademark answer states $350 a class`, !!tm && /350/.test(strip(pages.get(tm))));
    check(`${l}: the Form 5472 answer states the $25,000 penalty`, !!f5472 && /25[.,\s\u202f\u00a0]?000/.test(strip(pages.get(f5472))));
  }
  check(`${answers} answers in five languages`, answers === LANGS.length * 12, answers);
  // Greek was drawn by the device's fallback font until Inter's greek face was served (2026-12-18): on a device whose
  // fallback lacks it the accents stood apart from their letters. Every letter of every page here is in a face we serve.
  const ranges = [...read("site/fonts/fonts.css").matchAll(/font-family: 'Inter';[\s\S]*?unicode-range: ([^;]+);/g)].flatMap(m => m[1].split(",").map(r => r.trim().replace(/^U\+/, "").split("-").map(x => parseInt(x, 16)))).map(([a, b]) => [a, b ?? a]);
  // Chinese, Japanese and Korean letters are drawn by the system CJK font every phone and computer ships; only the language menu shows them here
  const uncovered = new Set();
  for (const l of LANGS) for (const c of strip(bodyOf(pages.get(`site/guides/${l}/index.html`)))) { const n = c.codePointAt(0); if (n > 0x7f && /\p{L}/u.test(c) && !/[\p{scx=Han}\p{scx=Hiragana}\p{scx=Katakana}\p{scx=Hangul}]/u.test(c) && !ranges.some(([a, b]) => n >= a && n <= b)) uncovered.add(`${l}:${c}`); }
  check("every letter on the five languages' pages is in a face the site serves (Inter's greek included)", uncovered.size === 0, [...uncovered].slice(0, 12).join(" "));
  // and the English and Chinese answers they translate name them, in every script
  for (const en of ["us-trademark-for-foreign-companies", "fda-food-facility-registration", "de-minimis-800-exemption-status"])
    for (const dir of ["answers", "zh/answers", "zh-hant/answers"]) {
      const f = `site/guides/${dir}/${en}.html`, alts = pages.has(f) ? altsOf(pages.get(f)) : {};
      check(`${dir}/${en} names the five languages`, LANGS.every(x => alts[x]), Object.keys(alts).join(","));
    }
  for (const [k, fs] of Object.entries(bad)) check(k, false, `${fs.length}: ${fs.slice(0, 4).join(" | ")}`);
});

// The footer's links stand in four columns, two by two on a phone (site/landing.css, ".flinks.f4"), and none is longer than
// another by more than one, so no column is left hanging. Until 2026-12-27 they were three, of four, fifteen and four; and
// a thirteenth link had once opened a column of its own on a phone (2026-12-16) and squeezed "Customers" out of its box.
group("the footer's links stand in four even columns", () => {
  const css = read("site/landing.css"); check("two by two on a phone, four from a tablet on", /\.flinks\.f4\{grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\)/.test(css) && /\(min-width:768px\) and \(max-width:1023px\)\{\.flinks\.f4\{[^}]*repeat\(4,auto\)/.test(css) && /\(min-width:1024px\)\{\.flinks\.f4\{[^}]*repeat\(4,minmax\(0,auto\)\)/.test(css)); check("beside the mark only where both fit, from 1280 (npm run test:orphans measures the edges)", /\(min-width:1280px\)\{\.frow\{flex-direction:row/.test(css) && !/\(min-width:1024px\)\{\.frow\{flex-direction:row/.test(css));
  for (const f of ["site/index.html", "site/zh.html", "site/zh-hant.html", "site/more.html"]) {
    const h = read(f), at = h.indexOf('<div class="flinks f4">'), box = h.slice(at, h.indexOf('<div class="fcomp"', at)), cols = box.split('<div class="col">').slice(1).map(c => (c.match(/<(?:a|button|span)\b/g) ?? []).length);
    check(`${f}: ${cols.join(", ")} links`, at > 0 && cols.length === 4 && Math.max(...cols) - Math.min(...cols) <= 1 && Math.min(...cols) > 4, cols.join());
    const words = [...box.matchAll(/data-i18n="[^"]+">([^<]+)</g)].map(m => m[1]); check(`${f}: no two are called the same`, new Set(words).size === words.length, words.filter((w, i) => words.indexOf(w) !== i).join());
  }
});

// One template for every customer story (the founder, 2026-12-09: "use same layout/style for all case studies pages.
// like anthropic"): each page under site/customers/ has the cover, the facts row, the two parts and the related row,
// and the related row holds four stories, so it never leaves one tile alone (a sixth story left five, Dec 9). A story
// about a company tied to Placetta says so under its lead, and its card on /customers says so too (LESSONS, 2026-12-09).
group("every customer story is on one template, with a full related row", () => {
  const dirs = readdirSync("site/customers").filter(d => existsSync(`site/customers/${d}/index.html`));
  check("six or more customer stories", dirs.length >= 6, dirs.join(", "));
  for (const d of dirs) {
    const h = read(`site/customers/${d}/index.html`), n = re => (h.match(re) || []).length;
    check(`${d}: cover, facts, the challenge and the plan, in that order`, ["class=\"st-cv\"", "class=\"st-fact\"", "aria-labelledby=\"nH\"", "aria-labelledby=\"pH\"", "class=\"st-rel "].map(x => h.indexOf(x)).every((x, k, a) => x > 0 && (!k || x > a[k - 1])));
    check(`${d}: the related row holds four stories`, n(/class="st-card"/g) === 4, n(/class="st-card"/g));
  }
  const bs = read("site/customers/blankspace/index.html"), cust = read("site/customers.html");
});

// The legal pages' bare rules reach into every page that loads legal.css (LESSONS, 2026-12-16, the visas page): an
// <article> inside a wide page takes the documents' 56px and 72px of padding, a <ul> laid out with flex runs as a
// column with an 8px gap, and a <b> in a line takes the documents' ink. A wide page holds its two language articles and
// no other, and a list the visas page lays out with flex says which way it runs.
// The host (Cloudflare Pages, free plan) takes 20,000 files and refuses the whole deploy past that: on 2026-12-21 the
// build reached 20,073 and nothing deployed for hours while every suite passed (docs/LESSONS.md). site/ is most of the
// build, and the folders beside it that the build copies in are counted too: three days later one number stood for all of
// them, 690, and they were 889, so a build 149 files over would have passed here (2026-12-24). What is left to a number
// is what only the build makes: the app's own files and its PDF reader's (305), the Markdown copies (98), the scripts moved
// out of pages (26), the trip preview (3). Fails with room to spare, so the limit is met here and not on the live site,
// and so the last version's code has a place in the new one (scripts/last-version.mjs, about 50 files).
/* What a page about one filing offers (scripts/guides-offer.mts, 2026-12-23): the published price or nothing, a request
   that says what happens next, a city only where the filing is a city's, and renewal days that match the calendar. */
group("a page about one filing offers that filing, at the published price", () => {
  const src = read("src/pricing.ts"), usd = k => +(src.match(new RegExp(`\\b${k}: (\\d+)`)) ?? [])[1], P = { file: usd("licenseOnApprovalUsd"), complex: usd("complexOnApprovalUsd"), renewal: usd("renewalUsd") };
  const forms = [...pages.keys()].filter(f => /^site\/guides\/(zh\/)?forms\/[^/]+\.html$/.test(f)), wrong = [], sold = [], quiet = [];
  for (const f of forms) {
    const h = pages.get(f), id = f.replace(/^.*\/|\.html$/g, ""), box = (h.match(/<section class="convert"[\s\S]*?<\/section>/) ?? [""])[0], offer = /data-file="/.test(box);
    if (offer) sold.push(id);
    if (/^(uscis|uspto)-/.test(id) && (offer || /Get it done for|快哉代办<\/a>/.test(h))) quiet.push(id);
    const said = [...strip(box).matchAll(/\$(\d[\d,]*)|(\d[\d,]*) 美元/g)].map(m => +(m[1] ?? m[2]).replace(/,/g, ""));
    if (offer && (!said.length || said.some(n => ![P.file, P.complex, P.renewal].includes(n)))) wrong.push(`${f} ${said}`);
    if (offer && !/data-done-h="[^"]+" data-done-p="[^"]*\{email\}[^"]*" data-done-a="[^"]+"/.test(box)) wrong.push(`${f} says nothing after the request`);
    if (/class="cv-(pick|go)|data-file="/.test(box) && !/private company, not a government agency|私营公司，不是政府机构/.test(box)) wrong.push(`${f} doesn't say Placetta is a private company`);
    if (offer && !new RegExp(`"price":(${P.file}|${P.complex}),"priceCurrency":"USD"`).test(h)) wrong.push(`${f} has no price for machines`);
  }
  check(`${sold.length} filing pages offer their filing at $${P.file} or $${P.complex} (a renewal $${P.renewal}), the prices in src/pricing.ts, and say what happens after the request`, sold.length > 1500 && !wrong.length, wrong.slice(0, 4).join(" | "));
  check("immigration petitions and trademarks are never offered at a filing's price", !quiet.length, quiet.slice(0, 5).join(", "));
  const cityless = ["fda-food-facility-registration", "renew-fda-food-facility-registration", "get-an-ein-without-an-ssn", "form-5472-foreign-owned-llc"].filter(x => { const h = pages.get(`site/guides/answers/${x}.html`) ?? ""; return !h || /Get my plan for |plan for your [a-z ]+ in /.test(h); });
  check("a federal question never offers a plan for one city", !cityless.length, cityless.join(", "));
  const yes = [...pages.keys()].filter(f => /^site\/guides\/[a-z-]+\/index\.html$/.test(f)).filter(f => { const m = pages.get(f).match(/<h3>Do I need a business license in [^<]*<\/h3><p>([^<]*)/); return m && /^Yes\. The filing is the [^,]*(food|liquor|retail|restaurant)/i.test(m[1]); });
  check("no city says yes to a business licence and names one for food or shops", !yes.length, yes.slice(0, 5).join(", "));
  for (const [l, dir, ics] of [["en", "", "renewal-deadlines"], ["zh", "zh/", "renewal-deadlines-zh"]]) {
    const h = pages.get(`site/guides/${dir}renewal-deadlines.html`) ?? "", days = [...h.matchAll(/<tr id="[^"]+"><td><time datetime="(\d{4}-\d\d-\d\d)">/g)].map(m => m[1]);
    const cal = existsSync(`site/guides/${ics}.ics`) ? read(`site/guides/${ics}.ics`) : "", evs = [...cal.matchAll(/DTSTART;VALUE=DATE:(\d{8})/g)].map(m => m[1]);
    check(`${l}: ${days.length} renewal days in date order, the same days in the calendar file, its lines within 75 bytes`, days.length >= 50 && days.every((d, i) => !i || d >= days[i - 1]) && evs.join() === days.map(d => d.replace(/-/g, "")).join() && cal.split("\r\n").every(x => Buffer.byteLength(x) <= 75) && h.includes(`href="/guides/${ics}.ics"`));
  }
  const js = read("site/guides/guides.js");
  check("a saved request tells the team by the row's id, and a filing's request never sends its reader to the paywall", /if \(r\.ok\) tell\(row\)/.test(js) && /JSON\.stringify\(Object\.assign\(\{ lead: row\.client_id \}/.test(js) && /if \(!file\) go\(\)/.test(js));
});

group("the build stays under the host's 20,000 files", () => {
  const files = (d) => readdirSync(d, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).length;
  const n = files("site"), beside = files("public") + files("opening-orders") + files("pull-list") + files("demo/site"), all = n + beside + 383;   // counted: a build was 19,886 files on 2026-12-31, 19,209 of them from site/ and 294 from the folders beside it. It said 450, with the pull list's 72 counted twice. The tighter line, room for the version a push replaces, is npm run test:host's
  check(`site/ holds ${n} files and the folders beside it ${beside}; with what the build makes about ${all} of 20,000`, all <= 19950, String(all));
});

group("a wide page keeps clear of the legal pages' bare rules", () => {
  for (const f of ["site/government.html", "site/universities.html", "site/nonprofits.html", "site/visas.html"]) {
    const n = (read(f).match(/<article\b/g) || []).length;
    check(`${f}: its two language articles and no other`, n === 2, n);
  }
  const loose = [...read("site/visas.css").matchAll(/([^{}]*\bul\b[^{}]*)\{([^}]*display:flex[^}]*)\}/g)].filter(m => !/flex-direction/.test(m[2])).map(m => m[1].trim());
  check("visas.css: a list laid out with flex states its direction", !loose.length, loose.join(" | "));
});

// The first screen's doors (2026-12-24, land23; two since land25): what a door says is what its own page sells, down to the dollar and
// the minute, and nothing on the page says a license is charged "only" when approved: the terms charge it too when the
// agency turns it down for the owner's own reasons (src/pricing.ts, OUTCOME_RULE.other).
// The founder, 2026-12-26: "make intake form below each take inspiration from interactive fill in the blank children's books
// make it as short as possible, as few items as possible" and "use custom designed emojis like airbnb"; that morning, "more
// professional not like a childrens toy": the picture book is a letter now, on the writer's own paper.
// The page wears marks of its own: html.hv from the start, html.fl once its fonts may come (site/late.js). On 2026-12-26 a new section
// was given the class "fl", and its rules, a black ground, 200px of padding, no line breaks in headings, reached the whole page.
group("no section takes a class the page itself wears", () => {
  const worn = [...new Set(["hv", ...[...read("site/late.js").matchAll(/documentElement\.classList\.add\("([\w-]+)"\)/g)].map(m => m[1])])];
  for (const f of ["site/index.html", "site/more.html"]) { const h = read(f), body = h.slice(h.indexOf("<body")), took = worn.filter(c => new RegExp(`class="(?:[^"]*\\s)?${c}(?:\\s[^"]*)?"`).test(body)); check(`${f}: ${worn.join(" and ")} are html's alone`, worn.includes("fl") && !took.length, took.join(", ")); }
});

group("the pages that ask end on a letter with blanks, and every picture on them is ours", () => {
  const pics = new Set(readdirSync("site/img/3d").map(f => f.replace(/\.webp$/, ""))), used = new Set(), out = [];
  // what stands over the picture on a laptop goes under it on a phone (docs/LESSONS.md, 2026-12-26): three papers don't fit beside a building at 390
  { const css = read("site/places.css"), phone = /@media \(max-width:767px\)\{[^@]*?\.gv \.sc>\.sc-papers\{grid-row:2;display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)[\s\S]*?position:static/.test(css.slice(css.indexOf("Fix gov visual on mobile")).replace(/@media \(min-width:592px\)\{[^}]*\}\}/, ""));
    check("on a phone the papers stand under the building", phone && !/\.sc-papers li::after/.test(css) && (css.replace(/\/\*[\s\S]*?\*\//g, "").match(/\{/g) ?? []).length === (css.replace(/\/\*[\s\S]*?\*\//g, "").match(/\}/g) ?? []).length); }
  for (const [f, book] of [["government", 1], ["universities", 1], ["nonprofits", 1], ["door", 0], ["zh/door", 0], ["zh-hant/door", 0], ["index", 0]]) {
    const h = read(`site/${f}.html`); for (const [, n] of h.matchAll(/\/img\/3d\/(\w+)\.webp/g)) { used.add(n); if (!pics.has(n)) out.push(`${f}: ${n}`); }
    if (!book) continue;
    for (const l of ["en", "zh"]) { const at = h.indexOf(`<article data-block="${l}"`), a = h.slice(at, h.indexOf("</article>", at)), form = a.slice(a.indexOf('<form class="bk"')), one = form.slice(0, form.indexOf("</form>")), kinds = (one.match(/<input type="radio"/g) || []).length;
      check(`${f}, ${l}: one sentence, two blanks to type, one choice of three to five, and no name asked for`, (a.match(/<form class="bk"/g) || []).length === 1 && (one.match(/ required>/g) || []).length === 2 && (one.match(/class="bk-pick"/g) || []).length === 1 && kinds >= 3 && kinds <= 5 && !/given-name|family-name|type="tel"/.test(one), one.slice(0, 200)); }
  }
  check("every picture they ask for is there", !out.length, out.join(", "));
  const all = ["site/nav.css", "site/landing.css", "site/places.css", "site/places.js", "site/door.css", "src/door/data.ts"].map(read).join("\n"), idle = [...pics].filter(p => !used.has(p) && !all.includes(`3d/${p}.webp`) && !all.includes(`"${p}"`)); check("and none is kept that nothing shows", !idle.length, idle.join(", "));
});

group("the first screen's doors say what their pages sell", () => {
  const js = read("site/landing.js"), word = (k, l) => { const m = [...js.matchAll(new RegExp(`"${k.replace(/\./g, "\\.")}": "([^"]*)"`, "g"))].map(x => x[1]); return m[l]; };
  const visas = JSON.parse(read("site/data/visas.json")), least = Math.min(...visas.places.flatMap(p => p.routes.filter(r => r.sell && r.price).map(r => r.price[0])));
  check(`the visa door's "from" price is the least any trip costs ($${least})`, word("dr.visap", 0) === `From $${least}` && word("dr.visap", 1) === `${least} 美元起`, word("dr.visap", 0));
  for (const f of ["site/index.html", "site/zh.html", "site/zh-hant.html"]) {
    const h = read(f), hero = h.slice(h.indexOf('<section class="sg" id="top">'), h.indexOf("</section>", h.indexOf('<section class="sg" id="top">')));
    // the file names what can be ordered now: the renewal until its last order, the registration from then on (docs/LESSONS.md, 2026-12-31)
    const shut = Date.now() >= Date.parse(FDA.ordersUntil), says = shut ? ["fda-registration", "dr.reg", "dr.regp"] : ["fda-renewal", "dr.fda", "dr.fdue"], door = (hero.match(/<a class="sg-fd" id="drFda"[\s\S]*?<\/a>/) || [""])[0];
    check(`${f}: a visa and the FDA, each a link to its own page before any script runs, and the FDA's to what can be ordered today`, /id="drVisa" href="\/visas"/.test(hero) && new RegExp(`id="drFda" href="/(zh/|zh-hant/)?${says[0]}"`).test(door) && says.slice(1).every(k => door.includes(`data-i18n="${k}"`)), door);
    check(`${f}: the FDA's door closes when its page does`, h.includes(`data-deadline="${FDA.deadline}"`) && h.includes(`data-until="${FDA.ordersUntil}"`));
  }
  check(`the FDA's door says its page's price ($${FDA.usd}), and the registration's after it ($${REG.usd})`, ["dr.fdue", "dr.days", "dr.day", "dr.last"].every(k => word(k, 0).startsWith(`$${FDA.usd}, `) && word(k, 1).startsWith(`${FDA.usd} 美元，`)) && word("dr.regp", 0) === `$${REG.usd}` && word("dr.regp", 1) === `${REG.usd} 美元`);
  const only = ["site/index.html", "site/landing.js", "site/why.html", "site/start.html", "site/pricing.html"].filter(f => /charged only when (it's|it is|the agency) approve|only (pay|charged) (when|if) (it's|it is) approved/i.test(read(f)));
  check('nothing says a license is charged "only" when approved', !only.length, only.join(", "));
});

// The wall of forms (2026-12-24): its count is a claim, so it is counted, never written. Every sheet has the agency's
// sentence, its page and the day it was read, no older than the library allows; and a form is never filed under a state
// that only shares its country's letters (IN is Indiana and India; docs/LESSONS.md, 2026-12-24).
group("the wall of forms holds what it says", () => {
  const c = JSON.parse(read("site/guides/plan/wall.json")), en = JSON.parse(read("site/guides/plan/wall-en.json")).rows, zh = JSON.parse(read("site/guides/plan/wall-zh.json")).rows, hosts = new Set(en.map(r => new URL(r[7]).host.replace(/^www\./, "")));
  check(`${c.n} sheets, ${c.agencies} agencies, ${c.sites} websites: counted from the rows`, c.n === en.length && en.length === zh.length && c.agencies === new Set(en.map(r => r[2])).size && c.sites === hosts.size && c.bands.reduce((a, b) => a + b, 0) === c.n, JSON.stringify([c, en.length, zh.length, new Set(en.map(r => r[2])).size, hosts.size]));
  const bad = en.filter(r => !/^https:\/\//.test(r[7]) || r[6].trim().length < 8 || !DATE.test(r[8]) || Date.parse(today) - Date.parse(r[8]) > 90 * 864e5); check("every sheet has the agency's sentence, its page and a day within 90", !bad.length, bad.slice(0, 4).map(r => r[0]).join(", "));
  const abroad = en.filter(r => r[4] >= 3 && /^(Indiana|Maryland|South Carolina|Georgia|Delaware|Alabama|Montana|Colorado|Louisiana|Missouri|Maine|Virginia|Nebraska)$/.test(r[3]) && !/^ge-/.test(r[0])); check("no country's form stands under a state's name", !abroad.length, abroad.slice(0, 4).map(r => r[0] + " " + r[3]).join(", "));
  for (const f of ["site/index.html", "site/zh.html", "site/zh-hant.html", "site/why.html", "site/zh/why.html", "site/zh-hant/why.html"]) {
    const h = read(f), at = h.indexOf("data-wall "), sec = h.slice(at, h.indexOf("</section>", at));
    check(`${f}: says the count, and shows a first sheet, with no script`, at > 0 && sec.includes(`data-n="${c.n}"`) && strip(sec).includes(c.n.toLocaleString("en-US")) && /<blockquote data-f="quote">[^<]{12,}</.test(sec) && /data-f="read" href="https:/.test(sec));
  }
  const css = read("site/landing.css"), one = t => t.slice(t.indexOf("/* wall:css"), t.indexOf("/* /wall:css */")); check("the wall's styles are one set, on both pages", one(css).length > 2000 && one(css) === one(read("site/why.css")));
});

// /why (2026-12-24): the case for Placetta in a minute, for whoever may back it. Nothing on it that can't be checked: the
// prices are src/pricing.ts's, the rest is counted or linked, what isn't proven is said, no person is named, and nothing
// is offered to investors.
group("/why says only what can be checked", () => {
  for (const [f, l] of [["site/why.html", "en"], ["site/zh/why.html", "zh"], ["site/zh-hant/why.html", "hant"]]) {
    const h = read(f), said = strip(h.slice(h.indexOf("<article"), h.lastIndexOf("</article>")));
    check(`${f}: the price of an opening and the range beside it are src/pricing.ts's`, [WHY.total, WHY.low, WHY.high].every(n => said.includes(n.toLocaleString("en-US"))) && said.includes(String(WHY.licenses)) && h.includes('href="https://permitplace.com/permit-expediter-cost-guide/"'));
    check(`${f}: outside numbers are linked to the Census`, (h.match(/href="https:\/\/www\.census\.gov\/[^"]+"/g) || []).length === 2);
    check(`${f}: says the number that isn't proven yet, and where it will be`, /href="\/stats"/.test(h) && (l === "en" ? /It isn't here yet/ : l === "zh" ? /暂时还没有/ : /暫時還沒有/).test(said));
    check(`${f}: names no person, no backer and no round`, !/Thiel|Musk|Altman|Hassabis|Amodei|Larry|Bezos|Sequoia|SoftBank|a16z|valuation|raising|invest(or|ment|ing)?\b|equity|SAFE\b|估值|融资|融資|投资|投資|股权|股權/i.test(said));
  }
  // the number it asks to be judged on has a line on the page it points to, filled by the database and by nobody's hand
  check("/stats has the line /why promises, and the database counts it", /<tr data-metric="first_time_pct">/.test(read("site/stats.html")) && /first_time_pct/.test(read("site/stats.js")) && /'first_time_pct'/.test(read("supabase/migrations/20261224200000_first_time_yes.sql")));
  check("the footer leads to it", /href="\/why"[^>]*data-i18n="foot\.why"/.test(read("site/index.html")) && /href="\/zh\/why"/.test(read("site/zh.html")) && /href="\/zh-hant\/why"/.test(read("site/zh-hant.html")));
});

for (const r of results) console.log("  " + r);
console.log(`\ntest:seo: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
