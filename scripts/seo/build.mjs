#!/usr/bin/env node
/* npm run seo: the search and answer-engine layer of the website (site/), written into the pages themselves so crawlers
   that don't run JavaScript read the same thing people see.

   - Landing page (site/index.html): the English copy its script would set is written into the markup (data-i18n), the FAQ
     is pre-rendered, and a marked head block carries the description, canonical, Open Graph and Twitter cards and the
     JSON-LD (Organization, WebSite, WebPage, the Service with its published prices, the FAQ word for word). Visible copy
     and design don't change: the script still renders the same text over it.
   - Help Center: the home cards and the side menu pre-rendered, and a static page per article (/help/<section>/<article>/).
   - Trust, AI, privacy, terms and authorization pages: canonical, social cards and JSON-LD.
   - About and editorial-policy pages, from facts already published on the site.
   - sitemaps/pages.xml and the sitemap index (sitemap.xml), robots.txt and llms.txt.
   Every URL comes from scripts/seo/config.mjs. The guides (site/guides, their sitemaps and llms-full.txt) come from
   npm run guides. `--check` writes nothing and exits 1 when a file is out of date (npm run test:seo runs it). */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { BAIDU_META, GA4_ID, CLARITY_ID, BAIDU_TONGJI_ID, YANDEX_METRICA_ID, AHREFS_ANALYTICS_KEY, DESCRIPTION, DESCRIPTION_ZH, ORG_ID, ORIGIN, SEARCH_PATH, SITE_ID, ldTag, orgLd, prettyUrls, verifyTags, websiteLd } from "./config.mjs";
import { cutDecl, helpData, landingData, landingDemo } from "./extract.mjs";
import { hantAlternates, hantPage, hantScript, hantSwitches, hantUnswitch, toHant } from "../hant.mjs";
import { MONEY, TM } from "./money.mjs";
import { FDA, fdaBody, fdaFaq, FDA_META, FDA_PATHS, fdaThanks } from "./fda.mjs";
import { shownStories, storyInputs, storyPage } from "./stories.mjs";
import { giftBody, giftThanksBody, referBody } from "./rewards-pages.mjs";
import { startBody } from "./start-page.mjs";
import { wallAttrs, wallBody } from "./wall.mjs";
import { paperFigure } from "./paper.mjs";
import { odSymbol, whyBody, whyCss, WHY_META, WHY_PATHS } from "./why.mjs";

const CHECK = process.argv.includes("--check");
const TODAY = process.env.SEO_TODAY ?? new Date().toISOString().slice(0, 10);
const out = new Map(); // file -> content
const read = f => (out.has(f) ? out.get(f) : readFileSync(f, "utf8"));
const put = (f, s) => out.set(f, s);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const strip = h => String(h).replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

/** Replace what sits between two markers, or put the marked block right after `anchor` the first time. */
function block(html, name, content, anchor) {
  const a = `<!-- seo:${name} -->`, b = `<!-- /seo:${name} -->`, i = html.indexOf(a), j = html.indexOf(b);
  if (i >= 0 && j > i) return html.slice(0, i + a.length) + "\n" + content + "\n" + html.slice(j);
  const k = html.indexOf(anchor); if (k < 0) throw new Error(`anchor not found for seo:${name}: ${anchor}`);
  return html.slice(0, k + anchor.length) + `\n${a}\n${content}\n${b}` + html.slice(k + anchor.length);
}
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
/** The end of the element whose opening tag ends at `from` (index just past ">"): the index of its closing tag. */
function closeOf(html, tag, from) {
  const re = new RegExp(`<(/?)${tag}(?=[\\s>/])[^>]*>`, "gi"); re.lastIndex = from; let d = 1, m;
  while ((m = re.exec(html))) { if (m[1]) { if (!--d) return m.index; } else if (!m[0].endsWith("/>")) d++; }
  throw new Error(`unclosed <${tag}>`);
}
/** Set the inner HTML of every element matching `attrRe` (with key in group 1) in html[lo, hi). */
function fillInner(html, lo, hi, attrRe, valueOf) {
  const re = new RegExp(`<([a-zA-Z0-9]+)\\b[^>]*?\\s${attrRe}[^>]*>`, "g"); re.lastIndex = lo; let m, res = "", last = 0;
  while ((m = re.exec(html)) && m.index < hi) {
    const tag = m[1].toLowerCase(); if (VOID.has(tag)) continue;
    const v = valueOf(m[2]); if (v == null) continue;
    const s = m.index + m[0].length, e = closeOf(html, tag, s);
    res += html.slice(last, s) + v; last = e; re.lastIndex = e;
  }
  return res + html.slice(last);
}
const setAttr = (tagHtml, name, value) => (new RegExp(`\\s${name}="[^"]*"`).test(tagHtml) ? tagHtml.replace(new RegExp(`(\\s${name}=")[^"]*(")`), `$1${esc(value)}$2`) : tagHtml.replace(/\s*\/?>$/, m => ` ${name}="${esc(value)}"${m}`));

/* ------------------------------------------------------------ dates: the day each page's content last changed */
const DATES_FILE = "scripts/seo/dates.json";
const DATES = existsSync(DATES_FILE) ? JSON.parse(readFileSync(DATES_FILE, "utf8")) : {};
const NEXT = {};
// hashed with every address as the page answers at it (prettyUrls), so writing a page's .html links without the .html
// doesn't move its day; `was` is the hash before that rule (2026-12-18), accepted once so no page is re-dated by it
const dated = (path, html) => {
  // the analytics tag (GA4, below) is no change to what a page says, so it never moves the day
  const body = hantUnswitch(html.replace(/<!-- seo:head -->[\s\S]*?<!-- \/seo:head -->/, "").replace('\n<script defer src="/ga.js"></script>', ""));
  const h = createHash("sha256").update(prettyUrls(body)).digest("hex").slice(0, 16), was = createHash("sha256").update(body).digest("hex").slice(0, 16);
  const prev = DATES[path], d = prev && (prev.h === h || prev.h === was) ? prev.d : TODAY; NEXT[path] = { h, d, p: prev?.p ?? d }; return NEXT[path];
};

/* ------------------------------------------------------------ shared head */
const OG_IMAGE = ORIGIN + "/media/og-home.png", GUIDES_OG = ORIGIN + "/guides/og.png";
function head({ path, title, desc, type = "website", image = OG_IMAGE, ld = [], zh = false, extra = "", locale = "en_US" }) {
  const url = ORIGIN + path;
  return [
    `<meta name="description" content="${esc(desc)}">`,
    `<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">`,
    `<link rel="canonical" href="${url}">`,
    zh ? BAIDU_META : "",
    verifyTags(),
    `<meta property="og:type" content="${type}">`, `<meta property="og:site_name" content="Placetta">`, `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`, `<meta property="og:url" content="${url}">`, `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:width" content="1200">`, `<meta property="og:image:height" content="630">`, `<meta property="og:locale" content="${locale}">`, `<meta property="og:locale:alternate" content="${locale === "en_US" ? "zh_CN" : "en_US"}">`,
    `<meta name="twitter:card" content="summary_large_image">`, `<meta name="twitter:title" content="${esc(title)}">`, `<meta name="twitter:description" content="${esc(desc)}">`, `<meta name="twitter:image" content="${image}">`,
    extra,
    ...ld.map(ldTag),
  ].filter(Boolean).join("\n");
}
const PUB = { "@type": "Organization", "@id": ORG_ID, name: "Placetta", url: ORIGIN + "/" };
const crumbsLd = items => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: ORIGIN + path })) });
const webPageLd = ({ path, title, desc, type = "WebPage", d, extra = {} }) => ({ "@context": "https://schema.org", "@type": type, "@id": ORIGIN + path + "#page", url: ORIGIN + path, name: title, description: desc,
  inLanguage: "en", isPartOf: { "@id": SITE_ID }, publisher: PUB, about: { "@id": ORG_ID }, ...(d ? { datePublished: d.p, dateModified: d.d } : {}), ...extra });

/* ------------------------------------------------------------ the landing page */
// Yandex, Shenma and Sogou verify site ownership from these tags on the home page (and from site/yandex_b30aae3dfaf7f2ba.html) (Dec 2026)
const YANDEX = '<meta name="yandex-verification" content="b30aae3dfaf7f2ba">\n<meta name="shenma-site-verification" content="bf979d1152f84e0f6407d07c688f563b_1797628791">\n<meta name="sogou_site_verification" content="jCIwwRaHzw">';
const LANDING = "site/index.html", LANDING_JS = "site/landing.js", LANDING_CSS = "site/landing.css", CREW_JS = "site/crew.js";
let landing = read(LANDING);
// the page's script and stylesheet are files of their own (land9, Oct 29), shared by /, /zh and /more.html
const landingJs = read(LANDING_JS);
const { T, FAQ, TIERS } = landingData(landingJs);
/** The page's own script and stylesheet, each linked with a version from its content, so a deploy never pairs a page with
 *  an old copy of either. */
const assetV = f => createHash("sha256").update(read(f)).digest("hex").slice(0, 10);
const versioned = h => h.replace(/href="\/landing\.css(\?v=[0-9a-f]+)?"/, `href="/landing.css?v=${assetV(LANDING_CSS)}"`).replace(/(src|href)="\/landing\.js(\?v=[0-9a-f]+)?"/, (_, a) => `${a}="/landing.js?v=${assetV(LANDING_JS)}"`).replace(/(src|href)="\/crew\.js(\?v=[0-9a-f]+)?"/, (_, a) => `${a}="/crew.js?v=${assetV(CREW_JS)}"`).replace(/src="\/wall\.js(\?v=[0-9a-f]+)?"/, `src="/wall.js?v=${assetV("site/wall.js")}"`);
/** The copy the script sets (data-i18n, aria labels, placeholders), written into html[lo, hi) in one language. */
function fillCopy(html, lo, hi, get) {
  const ok = k => typeof get(k) === "string";
  const before = html.length;
  html = fillInner(html, lo, hi, 'data-i18n="([^"]+)"', k => (ok(k) && !/\{[a-z]+\}/.test(get(k)) ? get(k) : null));
  hi += html.length - before;
  return html.slice(0, lo) + html.slice(lo, hi)
    .replace(/<[a-zA-Z][^>]*\sdata-i18n-aria="([^"]+)"[^>]*>/g, (tag, k) => (ok(k) ? setAttr(tag, "aria-label", strip(get(k))) : tag))
    .replace(/<input\b[^>]*\sdata-i18n-ph="([^"]+)"[^>]*>/g, (tag, k) => (ok(k) ? setAttr(tag, "placeholder", get(k)) : tag)) + html.slice(hi);
}
const CHECKSVG = cutDecl(landingJs, "CHECK").code.slice(1, -1);
/** The price cards, as renderPrice() draws them, in one language (0 English, 1 Chinese). */
const tiersHtml = (i, risk) => TIERS.map(p => `<div class="plan${p.hl ? " pfeat" : ""}"><p class="pl"><span>${p.l[i]}</span>${p.tag ? `<span class="ptag">${p.tag[i]}</span>` : ""}</p><p class="pv">${p.v[i]}<small>${p.u[i]}</small></p><p class="pps">${p.ps[i]}</p><p class="pn">${p.n[i]}</p><ul class="plist">${p.f.map(f => `<li>${CHECKSVG}<p>${f[i]}</p></li>`).join("")}</ul><div class="pcta">${p.mail ? `<a class="btn b-out" href="mailto:support@placetta.com?subject=Odelia%20for%20franchisors" data-track="price_scale">${p.cta[i]}</a>` : `<button type="button" class="btn ${p.hl ? "b-ink" : "b-out"}" data-open="pricing">${p.cta[i]}</button>`}${p.hl ? `<small>${risk}</small>` : ""}</div></div>`).join("");
/** Put `inner` inside the first element opened by `open`, when the page has one. */
function fillDiv(html, open, inner) {
  const at = html.indexOf(open); if (at < 0) return html;
  const s0 = at + open.length; return html.slice(0, s0) + inner + html.slice(closeOf(html, "div", s0));
}
/** Forms whose own requirement sentence was found on the official page (one log row per form: an id with no colon). */
/** The latest day a license fact was read at its source. The visa library's sentences (ids "visa:…") are read on their
 *  own days and don't move this date: the page says when the forms were last re-read, so it counts only them. */
// A sentence read for one feature alone (the new hire counts, "new-hire:…", src/newHireReport.ts) is no re-read of the
// forms either: on 2026-12-17 five of them, read on their own, moved the page's "re-read Dec 16" to Dec 17.
function lastFormRead(log) { return log.filter(r => !/^(visa|major|new-hire):/.test(String(r.id))).map(r => r.checked || "").sort().pop() || ""; }
function provenForms(log) { return new Set(log.filter(r => r.found !== false && r.checked && !String(r.id).includes(":")).map(r => r.id)).size; }
{ // the proof band reads its form count and latest read day from the proof log, so the number on the page is the number on file
  const log = JSON.parse(readFileSync("scripts/eval/proof-log.json", "utf8"));
  // forms, not facts: the log also holds each form's fee line, timeline and report ("id:fee", "kind:..."), and until
  // 2026-12-01 they were counted as forms, so the page said 1,302 forms when the library held 1,104
  const forms = provenForms(log), day = lastFormRead(log);
  landing = landing.replace(/<div class="pfrow" id="pfRow"[^>]*>/, tag => setAttr(setAttr(tag, "data-forms", String(forms)), "data-read", day));
  // "Check it yourself": each card names a proof id; it shows the last day that sentence was found at its source, and a
  // card whose sentence the log hasn't found is left out of the page rather than shown with no date
  landing = landing.replace(/<figure class="ck97" data-proof="([^"]+)"[^>]*>[\s\S]*?<\/figure>/g, (fig, id) => {
    const seen = log.filter(r => r.id === id && r.found !== false).map(r => r.checked || "").sort().pop();
    return seen ? fig.replace(/<figure class="ck97" data-proof="[^"]+"[^>]*>/, t => setAttr(t, "data-read", seen)) : "";
  });
}
const en = k => T.en[k];
/* The sample plan's card, as the page's script draws it before the plan moves (renderApp, then paintApp at vt = -INTRO:
   every license queued but the last, which is blocked, none approved, Odelia's steps waiting). In the markup, the card
   has its whole height from the first paint, so the reply box at its foot no longer drops when the script runs
   (LESSONS 2026-12-10: the landing's layout shift, 0.018 on a desktop to 0.000). The script then draws the same. */
const { PLAN, W0 } = landingDemo(landingJs);
function demoFill(html, i, get) {
  const esc1 = x => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const wk = w => { const a = new Date(W0 + (w[0] - 1) * 6048e5), b = new Date(W0 + (w[1] * 7 - 1) * 864e5);
    if (i) return `${a.getUTCMonth() + 1}月${a.getUTCDate()}日至${b.getUTCMonth() !== a.getUTCMonth() ? (b.getUTCMonth() + 1) + "月" : ""}${b.getUTCDate()}日`;
    const m = d => d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    return `${m(a)} ${a.getUTCDate()} to ${b.getUTCMonth() !== a.getUTCMonth() ? m(b) + " " : ""}${b.getUTCDate()}`; };
  const st = r => (r.blk ? "b" : "q");
  // land20: each row is a stop on a line (the node), with the day its window ends beside the window itself
  const end = w => { const b = new Date(W0 + (w[1] * 7 - 1) * 864e5); return i ? `${b.getUTCMonth() + 1}月${b.getUTCDate()}日` : `${b.toLocaleString("en-US", { month: "short", timeZone: "UTC" })} ${b.getUTCDate()}`; };
  const rows = PLAN.map((r, k) => `<div class="sp-row" id="ar${k}"><i class="sp-nd" aria-hidden="true"></i><div class="sp-rn"><b>${r.n[i]}</b><small>${r.a[i]}</small></div><div class="sp-rs"><span class="sp-sx ${st(r)}" id="ap${k}" data-s="${st(r)}">${get("st." + st(r))}</span><small class="sp-rr">${wk(r.w)}</small><small class="sp-re">${end(r.w)}</small></div></div>`).join("");
  const steps = `<ol>${[1, 2, 3, 4].map(n => `<li data-n="${n}" class="q"><i></i><span>${get("vs." + n)}</span></li>`).join("")}</ol><div class="sp-pk"><span class="sp-pf"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg></span><span class="sp-pt"><b>${get("itl.f1")}</b><small>${get("itl.m1")}</small></span><span class="sp-ok"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg><span>${get("f2.ok")}</span></span></div>`;
  html = html.replace('<div class="sp-win" id="spCard">', '<div class="sp-win asked go" id="spCard">')
    .replace(/<span id="appAsk">[^<]*<\/span>/, `<span id="appAsk">${esc1(get("app.ask"))}</span>`)
    .replace(/<em id="appCount">[^<]*<\/em>/, `<em id="appCount">${i ? `${get("app.done")} 0/8` : `0 of 8 ${get("app.done")}`}</em>`);
  // the line under the box (renderHeroTrust): the forms count from the proof band's own attributes, then the approval
  // line; phones show only the second, so both are written, as the script writes them
  const pf = /<div class="pfrow" id="pfRow"[^>]*>/.exec(html)?.[0] ?? "", forms = +(/data-forms="(\d+)"/.exec(pf)?.[1] ?? 0), read = /data-read="([^"]*)"/.exec(pf)?.[1] ?? "";
  const day = read ? (x => (i ? `${x.getUTCMonth() + 1} 月 ${x.getUTCDate()} 日` : x.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })))(new Date(read + "T12:00:00Z")) : "";
  const ck = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  const items = [forms && [get("htr.forms").replace("{n}", forms.toLocaleString("en-US")).replace("{d}", day), null], [get("dr.note.store"), null]].filter(Boolean);
  html = html.replace(/(<ul class="htr" id="hTrust"[^>]*>)[\s\S]*?(<\/ul>)/, (_, open, close) => open + items.map(([x, href]) => `<li>${ck}${href ? `<a href="${href}">${esc1(x)}</a>` : `<span>${esc1(x)}</span>`}</li>`).join("") + close);
  html = fillDiv(html, '<div class="sp-rows" id="appRows">', rows);
  // the wall of forms (Dec 24), counted when the guides were built
  html = html.replace(/<section class="sec wl" id="wall"[^>]*>/, `<section class="sec wl" id="wall" ${wallAttrs(i ? "zh" : "en")} aria-labelledby="wallH">`)
    .replace(/(<!-- wall -->)[\s\S]*?(<!-- \/wall -->)/, (_, a, b) => `${a}\n${wallBody(i ? "zh" : "en")}\n${b}`);
  html = html.replace(/(<!-- paper -->)[\s\S]*?(<!-- \/paper -->)/, (_, a, z) => a + paperFigure(i, get) + z);
  return fillDiv(html, '<div class="sp-steps" id="vSteps">', steps);
}
{
  const bodyAt = landing.indexOf("<main>");
  // the English copy the script sets, in the markup
  landing = fillCopy(landing, bodyAt, landing.indexOf("<script", bodyAt), en);
  landing = demoFill(landing, 0, en);
  // the FAQ, as renderFaq() draws it with the first question open
  const faqHtml = FAQ.map((f, k) => `<div class="fq ${k === 0 ? "on" : ""}"><button type="button" data-f="${k}" aria-expanded="${k === 0}"><span class="fqt">${f[0][0]}</span><svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M7 1v12M1 7h12"/></svg></button><div class="tg"><div><p>${f[1][0]}</p></div></div></div>`).join("");
  // the price cards (on /more.html since land9; here only if the page has them again)
  landing = fillDiv(landing, '<div class="plans" id="tiers">', tiersHtml(0, en("price.risk")));
  const fa = landing.indexOf('<div class="faq" id="faqList">'); if (fa < 0) throw new Error("no #faqList");
  const fs = fa + '<div class="faq" id="faqList">'.length;
  landing = landing.slice(0, fs) + faqHtml + landing.slice(closeOf(landing, "div", fs));
}
const price = s => { const m = String(s).replace(/,/g, "").match(/\$(\d+(?:\.\d+)?)/); return m ? Number(m[1]) : null; };
const tierBy = name => TIERS.find(x => x.l[0] === name);
function offers() {
  const o = [], add = (name, p, unit, desc, extra = {}) => { if (p != null) o.push({ "@type": "Offer", name, description: desc, price: p, priceCurrency: "USD", priceSpecification: { "@type": "UnitPriceSpecification", price: p, priceCurrency: "USD", unitText: unit }, url: ORIGIN + "/pricing", ...extra }); };
  for (const x of TIERS) {
    if (/\+$/.test(x.v[0])) { const p = price(x.v[0]); if (p != null) o.push({ "@type": "Offer", name: x.l[0], description: `${x.n[0]} ${x.ps[0]}`, priceCurrency: "USD", priceSpecification: { "@type": "PriceSpecification", minPrice: p, priceCurrency: "USD", unitText: x.u[0].replace(/^\//, "") }, url: ORIGIN + "/pricing" }); continue; }
    add(x.l[0], price(x.v[0]), x.u[0].replace(/^\//, "") + (/yearly/i.test(x.ps[0]) ? ", billed yearly" : ""), x.n[0]);
    const food = x.ps[0].match(/\$([\d,]+) for a restaurant or food store/); if (food) add(`${x.l[0]}, restaurant or food store`, price("$" + food[1]), "restaurant or food store", x.n[0]);
    // the simple model's complex licenses: "$999 for a liquor license, building plan review or an import permit."
    const complex = x.ps[0].match(/\$([\d,]+) for (a liquor license[^.]*)/); if (complex) add(`${x.l[0]}, complex`, price("$" + complex[1]), complex[2], x.n[0]);
  }
  const entry = strip(FAQ[0][1][0]).match(/\$(\d[\d,]*) one-time per market/); if (entry) add("Entry plan", price("$" + entry[1]), "one-time per market", strip(FAQ.find(f => /entry plan/i.test(f[0][0]))?.[1][0] ?? ""));
  return o;
}
/* The serif headings of /more.html and the customer stories wrap differently in the fallback face, so the text under
   them moved when Newsreader arrived (0.012 on a phone, 0.0075 on a desktop): preloaded there and on every info page
   (the legal and trust pages were left out until Dec 11: "How Placetta's AI works" took two lines in the stand-in and
   one in Newsreader at 412px, and the page moved 44px, 0.036).
   The landing preloads its two faces from 768px only: on a phone their 280 KB took the bandwidth landing.css needed
   (first paint at 3.5s on a slow 4G), and Newsreader's stand-ins (scripts/fonts.mjs) keep its lines still without them. */
const SERIF_PRELOAD = `<link rel="preload" as="font" type="font/woff2" href="/fonts/files/newsreader-latin-opsz-normal.woff2" crossorigin>`;
/* The Chinese headline's own font, preloaded. Noto Serif SC comes in about 100 slices by character
   (site/fonts/fonts-zh.css unicode-range), and a headline's characters fall in five or six of them, so on a busy phone
   it drew in Songti first and moved 10px when its face arrived (docs/LESSONS.md, 2026-12-10). Preloading those slices
   (and the subtitle's) kept it still but put 340 KB of fonts ahead of the first screen: Lighthouse 72 on a phone, 92
   without them. So the headline's glyphs, for both scripts, are one 4 KB file (scripts/hero-font.py), the family's last
   face in fonts-zh.css, and it is the only Chinese font a page preloads; the subtitle's sans comes from the device
   (scripts/fonts.mjs LOCAL; docs/LESSONS.md, 2026-12-10). */
const HERO_FONT = JSON.parse(readFileSync("site/fonts/hero/hero.json", "utf8"));
const HERO_PRELOAD = `<link rel="preload" as="font" type="font/woff2" href="/fonts/${HERO_FONT.file}" crossorigin>`;
const FONT_PRELOAD = ["normal", "italic"].map(k => `<link rel="preload" as="font" type="font/woff2" href="/fonts/files/newsreader-latin-opsz-${k}.woff2" crossorigin media="(min-width:768px)">`).join("\n");
const HREFLANG = `<link rel="alternate" hreflang="en" href="${ORIGIN}/">\n<link rel="alternate" hreflang="zh-CN" href="${ORIGIN}/zh">\n<link rel="alternate" hreflang="x-default" href="${ORIGIN}/">\n${hantAlternates(ORIGIN + "/zh-hant")}`;
const LANDING_TITLE = { en: "Placetta | US Licenses, Permits & Trademarks for Chinese Brands Opening in America", zh: "快哉 Placetta｜中国品牌出海美国开店：执照、许可、商标、签证一次办好" };
// the homepage's own descriptions (the founder, 2026-12-21); other pages keep DESCRIPTION
const HOME_DESC = { en: "Chinese brand opening in the USA? Placetta gets every license, permit, trademark and visa filing done with its AI agent Odelia, at a fixed price, in Chinese and English, and you approve every filing. Free plan preview.", zh: "中国品牌出海美国开店，快哉 AI 代理 Odelia 一次办好全部执照、许可、商标与签证申报：固定价、中英文服务、每份申报经您确认。免费获取开店许可清单。" };
{
  // dated as written: with the versions of its script and stylesheet this run sets, so one run settles the date
  // (dated before them, a changed landing.css took two runs, and seo --check on a later day failed in between)
  const d = dated("/", versioned(landing));
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", "@id": ORIGIN + "/#faq", mainEntity: FAQ.map(f => ({ "@type": "Question", name: strip(f[0][0]), acceptedAnswer: { "@type": "Answer", text: strip(f[1][0]) } })) };
  const service = { "@context": "https://schema.org", "@type": "Service", "@id": ORIGIN + "/#service", name: "Placetta", alternateName: "快哉", serviceType: "Business licenses, permits and registrations", description: DESCRIPTION,
    provider: { "@id": ORG_ID }, availableLanguage: ["English", "Chinese"], url: ORIGIN + "/",
    hasOfferCatalog: { "@type": "OfferCatalog", name: "Placetta plans", itemListElement: offers() } };
  const page = webPageLd({ path: "/", title: LANDING_TITLE.en, desc: HOME_DESC.en, d, extra: { mainEntity: { "@id": ORIGIN + "/#service" }, primaryImageOfPage: OG_IMAGE } });
  landing = block(landing, "head", head({ path: "/", title: LANDING_TITLE.en, desc: HOME_DESC.en, ld: [orgLd(), websiteLd(SEARCH_PATH), page, service, faqLd],
    // the headline's fonts, on tablets and wider: in the fallback serif the headline took an extra line at 1280px and the demo
    // jumped 30px when Newsreader arrived (CLS 0.14, 2026-12-09); phones keep their bytes for the hero image
    extra: `<link rel="preload" as="image" href="/media/street.webp" fetchpriority="high">\n${FONT_PRELOAD}\n${HREFLANG}\n<link rel="alternate" type="text/plain" title="llms.txt" href="${ORIGIN}/llms.txt">\n${YANDEX}` }), "</title>");
  landing = versioned(landing.replace(/<title>[^<]*<\/title>/, `<title>${esc(LANDING_TITLE.en)}</title>`));
  // crawlable links to the content for anything that doesn't run the page's script (people with it see the page as before)
  const data = JSON.parse(readFileSync("site/guides/data.json", "utf8"));
  const links = [["/guides/", "License guides, city by city"], ...data.hubs.business.slice(0, 7).map(x => [x.url.replace(ORIGIN, ""), x.name]), ...data.hubs.permits.map(x => [x.url.replace(ORIGIN, ""), x.name]),
    ...data.cities.slice(0, 12).map(c => [c.url.replace(ORIGIN, ""), `Opening a business in ${c.city}`]), ["/about.html", "About Placetta"], ["/editorial.html", "How we source and check the guides"], ["/help/", "Help Center"], ["/trust", "Trust and security"], ["/ai.html", "How Placetta's AI works"], ["/stats.html", "Measured results"]];
  landing = block(landing, "links", `<noscript><nav class="ctr" aria-label="Site" style="display:flex;flex-wrap:wrap;gap:8px 20px;padding:24px 0;font-size:14px">${links.map(([h, n]) => `<a href="${h}">${esc(n)}</a>`).join("")}</nav></noscript>`, "<footer>");
  put(LANDING, landing);
}

/* ------------------------------------------------------------ the Chinese landing page (/zh, served from site/zh.html)
   The same page, with the Chinese copy its script would set written into the markup, so Baidu and other crawlers that
   don't run JavaScript read it in Chinese. The page's script starts in Chinese on /zh. */
{
  const ZH = "site/zh.html";
  const zh = k => T.zh[k] ?? T.en[k];
  let page = landing.replace(/<html lang="[^"]*"/, '<html lang="zh-CN"');
  const bodyAt = page.indexOf("<main>");
  page = fillCopy(page, bodyAt, page.indexOf("<script", bodyAt), zh);
  page = demoFill(page, 1, zh);
  page = fillDiv(page, '<div class="plans" id="tiers">', tiersHtml(1, zh("price.risk")));
  const faqHtml = FAQ.map((f, k) => `<div class="fq ${k === 0 ? "on" : ""}"><button type="button" data-f="${k}" aria-expanded="${k === 0}"><span class="fqt">${f[0][1]}</span><svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M7 1v12M1 7h12"/></svg></button><div class="tg"><div><p>${f[1][1]}</p></div></div></div>`).join("");
  const fs = page.indexOf('<div class="faq" id="faqList">') + '<div class="faq" id="faqList">'.length;
  page = page.slice(0, fs) + faqHtml + page.slice(closeOf(page, "div", fs));
  // the stat row and the price note are written by the page's script, so their markup held English for crawlers
  // (the founder, 2026-12-21: no English blocks on the Chinese pages but proper nouns)
  for (const k of ["pf.ag", "pf.s3", "pf.lang", "pf.appr"]) {
    const re = new RegExp("<span>" + T.en[k].replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace("\\{r\\}", "(\\d+)") + "</span>", "g");
    page = page.replace(re, (_, r) => `<span>${T.zh[k].replace("{r}", r ?? "")}</span>`);
  }
  page = page.replace('<p class="prps" id="prPs">Billed yearly</p>', '<p class="prps" id="prPs">按年计费</p>');
  // the footer's money links go to the Chinese pages on /zh (the founder, 2026-12-21: 美国开店 / 美国商标注册 / 价格 / L1签证)
  page = page.replace('href="/open-a-store-in-the-usa"', 'href="/zh/open-store-usa"').replace('href="/us-trademark-for-chinese-companies"', 'href="/zh/us-trademark"').replace('href="/why"', 'href="/zh/why"')
    .replace(/<a href="\/pricing" data-sec="pricing" data-i18n="foot.pricing">/g, '<a href="/zh/pricing" data-sec="pricing" data-i18n="foot.pricing">');
  const d = dated("/zh", versioned(page));
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", "@id": ORIGIN + "/zh#faq", inLanguage: "zh-CN", mainEntity: FAQ.map(f => ({ "@type": "Question", name: strip(f[0][1]), acceptedAnswer: { "@type": "Answer", text: strip(f[1][1]) } })) };
  const wp = { ...webPageLd({ path: "/zh", title: LANDING_TITLE.zh, desc: HOME_DESC.zh, d, extra: { mainEntity: { "@id": ORIGIN + "/#service" }, primaryImageOfPage: OG_IMAGE } }), inLanguage: "zh-CN" };
  page = block(page, "head", head({ path: "/zh", title: LANDING_TITLE.zh, desc: HOME_DESC.zh, zh: true, locale: "zh_CN", ld: [orgLd(), websiteLd(SEARCH_PATH), wp, faqLd],
    extra: `<link rel="preload" as="image" href="/media/street.webp" fetchpriority="high">\n${HERO_PRELOAD}\n${HREFLANG}` }), "</title>");
  page = versioned(page.replace(/<title>[^<]*<\/title>/, `<title>${esc(LANDING_TITLE.zh)}</title>`));
  const data = JSON.parse(readFileSync("site/guides/data.json", "utf8"));
  const zlinks = [["/guides/zh/", "开店许可指南"], ...data.cities.slice(0, 12).map(c => [c.url.replace(ORIGIN, "").replace("/guides/", "/guides/zh/"), `${c.city} 开店许可指南`]), ["/help/", "帮助中心"], ["/trust", "信任中心"], ["/about.html", "关于快哉"], ["/stats.html", "实测结果"]];
  page = block(page, "links", `<noscript><nav class="ctr" aria-label="网站" style="display:flex;flex-wrap:wrap;gap:8px 20px;padding:24px 0;font-size:14px">${zlinks.map(([h, n]) => `<a href="${h}">${esc(n)}</a>`).join("")}</nav></noscript>`, "<footer>");
  put(ZH, page);
  // the same page in Traditional characters, at /zh-hant, so search engines and assistants have one to show (scripts/hant.mjs)
  {
    // the headline font holds both scripts' characters, so the Traditional page preloads the same file
    // and its script is the landing's own with its Chinese in Traditional (scripts/hant.mjs hantScript), so the page
    // doesn't write Simplified over itself and convert it back
    let hant = hantPage(hantUnswitch(page), { zhPath: "/zh", origin: ORIGIN });
    for (const [src, name] of [[LANDING_JS, "landing"], [CREW_JS, "crew"], ["site/wall.js", "wall"]]) {
      const js = hantScript(read(src));
      put(`site/${name}.hant.js`, js);
      // the page names its script on a preload it runs after the first paint (site/late.js), or on a <script>
      const at = new RegExp(`(src|href)="/${name}\\.js(\\?v=[0-9a-f]+)?"`);
      if (!at.test(hant)) throw new Error(`zh-hant: nothing names /${name}.js to point at ${name}.hant.js`);
      hant = hant.replace(at, (_, a) => `${a}="/${name}.hant.js?v=${createHash("sha256").update(js).digest("hex").slice(0, 10)}"`);
    }
    put("site/zh-hant.html", hant);
  }
}

/* ------------------------------------------------------------ /more.html (land9, Oct 29)
   Everything that used to sit folded on the home page: case studies and example plans, the numbers, more plans, trust,
   permits and dates, sectors, apps, where we work, China and the US, the experts. Its own sections are the block between
   the more:main markers in site/more.html; everything around them (head, header, footer, the lead sheet, the script)
   is the landing page's, so the two never drift. */
{
  const MORE = "site/more.html", src = read(MORE), a = "<!-- more:main -->", b = "<!-- /more:main -->", i = src.indexOf(a), j = src.indexOf(b);
  if (i < 0 || j < i) throw new Error("site/more.html: the more:main block is missing");
  let main = src.slice(i, j + b.length);
  main = fillCopy(main, 0, main.length, en);
  main = fillDiv(main, '<div class="plans" id="tiers">', tiersHtml(0, en("price.risk")));
  let page = landing;
  const ms = page.indexOf("<main>") + "<main>".length, me = page.indexOf("</main>"), hw = page.indexOf('<div class="hwrap">');
  const hwrap = page.slice(hw, closeOf(page, "div", page.indexOf(">", hw) + 1) + "</div>".length);
  page = page.slice(0, ms) + "\n" + hwrap + "\n" + main + "\n" + page.slice(me);
  // the home page draws nothing until it has read #does, the part after its first screen (rel="expect"). Here #does is
  // four fifths of the way down, and this page's first screen ends under its carousel: it waits for #showEnd instead
  if (!page.includes('<link rel="expect" href="#does" blocking="render">') || !main.includes(' id="showEnd"')) throw new Error("site/more.html: the rel=\"expect\" line or #showEnd, the part it waits for here, is missing");
  page = page.replace('<link rel="expect" href="#does" blocking="render">', '<link rel="expect" href="#showEnd" blocking="render">').replace("The page draws once #does, the section after the", "The page draws once #showEnd, the line after the");
  // and it doesn't hold the serif back on a phone as the home pages do (<style id="serifLate">): this page preloads the
  // serif at every width, because its heading breaks its lines differently without it (docs/LESSONS.md, 2026-12-10)
  page = page.replace(/<!-- on a phone the serif[^]*?-->\n<style id="serifLate">[^\n]*\n<noscript>[^\n]*<\/noscript>\n/, "");
  if (page.includes("serifLate")) throw new Error("site/more.html: the home page's serifLate style is still in its head");
  const title = "More about Placetta: case studies, coverage and plans", desc = "Placetta's case studies and example plans, a typical opening priced line by line, plans for chains, trust and security, where we work and every agency we handle.";
  const d = dated("/more.html", versioned(page));
  page = block(page, "head", head({ path: "/more.html", title, desc, extra: SERIF_PRELOAD, ld: [orgLd(), webPageLd({ path: "/more.html", title, desc, d }), crumbsLd([["Placetta", "/"], ["More about Placetta", "/more.html"]])] }), "</title>");
  page = versioned(page.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`));
  put(MORE, page);
}

/* ------------------------------------------------------------ the Customers page's footer, in both languages (Dec 7)
   /customers carries the landing page's footer but not its script, so its footer stayed English in Chinese. Its words
   are the landing's own strings, written here as data the page's script reads, so the two never drift. */
{
  const CUST = "site/customers.html";
  let html = read(CUST);
  const foot = html.slice(html.indexOf("<footer>"), html.indexOf("</footer>"));
  const keys = [...new Set([...foot.matchAll(/data-i18n(?:-ph|-aria)?="([^"]+)"/g)].map(m => m[1]))];
  const missing = keys.filter(k => typeof T.en[k] !== "string");
  if (missing.length) throw new Error(`site/customers.html's footer names strings the landing doesn't have: ${missing.join(", ")}`);
  const F = Object.fromEntries(keys.map(k => [k, [strip(T.en[k]), strip(T.zh[k] ?? T.en[k])]]));
  html = block(html, "foot", `<script type="application/json" id="footI18n">${JSON.stringify(F).replace(/</g, "\\u003c")}</script>`, "</footer>");
  put(CUST, html);
}

/* ------------------------------------------------------------ customer stories (/customers/<slug>/, Dec 7)
   A reading page per case study, from the case's own data (scripts/seo/stories.mjs). The Customers page's cards link
   here; before, every card went to the top of /more.html. */
const STORY_PATHS = [];
{
  const I = storyInputs({ customersHtml: read("site/customers.html"), landingJs, more: JSON.parse(read("site/data/more.json")), T });
  for (const s of shownStories(I)) {
    const p = storyPage(s, I);
    let html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(p.title)}</title>
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/fonts/fonts.css">
<script src="/hant.js" defer></script>
<link rel="stylesheet" href="/nav.css">
<script src="/nav.js" defer></script>
<style>${I.css}${p.css}</style>
</head>
${p.bodyHtml}
</html>
`;
    const d = dated(p.path, html);
    const art = { "@context": "https://schema.org", "@type": "Article", "@id": ORIGIN + p.path + "#article", headline: p.headline, description: p.desc, url: ORIGIN + p.path, mainEntityOfPage: ORIGIN + p.path, inLanguage: "en",
      isPartOf: { "@id": ORIGIN + "/customers#page" }, about: { "@type": "Organization", name: p.name[0] }, author: PUB, publisher: { ...PUB, logo: { "@type": "ImageObject", url: ORIGIN + "/icon-512.png" } },
      datePublished: d.p, dateModified: d.d, image: OG_IMAGE, articleSection: "Customer stories" };
    html = block(html, "head", head({ path: p.path, title: p.title, desc: p.desc, type: "article", extra: SERIF_PRELOAD, ld: [art, crumbsLd([["Placetta", "/"], ["Customer stories", "/customers"], [p.name[0], p.path]])] }), "</title>");
    put("site" + p.path + "index.html", html);
    STORY_PATHS.push(p.path);
  }
}

/* ------------------------------------------------------------ the Help Center */
const HELP = "site/help/index.html";
{
  const src = readFileSync(HELP, "utf8");
  const H = helpData(src), i = 0, u = k => H.UI.en[k];
  const find = key => { const [si, ai] = key.split("/"); const s = H.S.find(x => x.id === si); const a = s && s.a.find(x => x.id === ai); return a ? { s, a } : null; };
  const href = (s, a) => "/help/" + s.id + "/" + a.id;
  const all = H.S.flatMap(s => s.a.map(a => ({ s, a })));
  const card = (k, icon) => { const f = find(k); return `<a class="card" href="${href(f.s, f.a)}"><span class="ic">${icon || H.IC[f.s.id]}</span><h3>${f.a.t[i]}</h3><p>${f.a.l[i]}</p></a>`; };
  const side = cur => `<a class="home" href="/help/"${cur ? "" : ' aria-current="page"'}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5 12 4l9 5.5V20H3z"/></svg>${u("home")}</a>` +
    H.S.map(s => { const open = cur && cur.s === s; return `<div class="grp${open ? " open" : ""}" data-g="${s.id}"><button type="button" class="gbtn" aria-expanded="${!!open}">${s.t[i]}${H.CHEV}</button><ul>${s.a.map(a => `<li><a href="${href(s, a)}"${cur && cur.a === a ? ' aria-current="page"' : ""}>${a.t[i]}</a></li>`).join("")}</ul></div>`; }).join("") +
    `<div class="sfoot"><a href="mailto:support@placetta.com">${u("contact")}</a><a href="/">${u("site")}</a></div>`;
  const setInner = (html, id, inner) => { const re = new RegExp(`<([a-z0-9]+)\\b[^>]*\\sid="${id}"[^>]*>`); const m = html.match(re); if (!m) throw new Error("help: no #" + id); const s = m.index + m[0].length; return html.slice(0, s) + inner + html.slice(closeOf(html, m[1], s)); };
  const setHidden = (html, id, hidden) => html.replace(new RegExp(`(<[a-z]+\\b[^>]*\\sid="${id}")( hidden)?`), (_, a) => a + (hidden ? " hidden" : ""));
  const helpLd = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": ORIGIN + "/help/#page", url: ORIGIN + "/help/", name: u("h1"), description: strip(u("hsub")), inLanguage: "en", isPartOf: { "@id": SITE_ID }, publisher: PUB,
    hasPart: all.map(f => ({ "@type": "Article", name: f.a.t[0], url: ORIGIN + href(f.s, f.a) })) };
  let home = src.replace(/<meta name="description" content="[^"]*">\n?/, "");
  home = setInner(home, "startCards", H.START.map(k => card(k, H.AIC[k])).join(""));
  home = setInner(home, "secCards", H.S.map(s => `<a class="card" href="${href(s, s.a[0])}"><span class="ic">${H.IC[s.id]}</span><h3>${s.t[i]}</h3><p>${s.d[i]}</p><small>${typeof u("articles") === "function" ? u("articles")(s.a.length) : ""}</small></a>`).join(""));
  home = setInner(home, "featCards", H.FEAT.filter(k => !H.START.includes(k)).slice(0, 4).map(k => card(k)).join(""));
  home = setInner(home, "side", side(null));
  const homeD = dated("/help/", home);
  home = block(home, "head", head({ path: "/help/", title: "Placetta Help Center", desc: strip(u("hsub")), ld: [{ ...helpLd, datePublished: homeD.p, dateModified: homeD.d }, crumbsLd([["Placetta", "/"], [u("h1"), "/help/"]])] }), "</title>");
  put(HELP, home);
  /* a page per article, the article already drawn; the script redraws the same on load */
  all.forEach((f, k) => {
    const path = href(f.s, f.a) + "/", title = `${f.a.t[0]} | ${u("h1")}`, body = f.a.b[0];
    // the lede, and the article's first paragraph when the lede alone is too short to describe it
    const lede = strip(f.a.l[0]), first = strip((body.match(/<p>([\s\S]*?)<\/p>/) ?? [, ""])[1]);
    const desc = lede.length >= 70 || !first ? lede : (`${lede} ${first}`.length > 200 ? `${lede} ${first}`.slice(0, 200).replace(/\s+\S*$/, "") + "…" : `${lede} ${first}`);
    const hs = [...body.matchAll(/<h2 id="([^"]+)">([^<]*)<\/h2>/g)];
    const p = all[k - 1], n = all[k + 1];
    let html = src;
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`).replace(/<meta name="description" content="[^"]*">\n?/, "");
    html = setHidden(html, "homeView", true); html = setHidden(html, "docView", false);
    html = setInner(html, "side", side(f));
    html = setInner(html, "crumbs", `<a href="/help/">${u("home")}</a>${H.CHEV}<a href="${href(f.s, f.s.a[0])}">${f.s.t[0]}</a>`);
    html = setInner(html, "art", `<h1>${f.a.t[0]}</h1><p class="lede">${f.a.l[0]}</p>${body}<p class="upd">${u("updated")}<span class="hviews" id="hViews"></span></p>`);
    html = setInner(html, "toc", hs.length ? `<b><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h10M4 18h13"/></svg>${u("onpage")}</b><nav>` + hs.map(h => `<a href="${href(f.s, f.a)}/${h[1]}" data-h="${h[1]}">${esc(h[2])}</a>`).join("") + "</nav>" : "");
    html = setInner(html, "pn", (p ? `<a href="${href(p.s, p.a)}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 6-6 6 6 6"/></svg><span><small>${u("prev")}</small>${p.a.t[0]}</span></a>` : "") + (n ? `<a class="nx" href="${href(n.s, n.a)}"><span><small>${u("next")}</small>${n.a.t[0]}</span>${H.CHEV}</a>` : ""));
    // the home view's own h1 stays in the markup (the script needs it) but hidden, so the article's is the page's one h1
    html = html.replace(/<h1 data-t="h1">/, '<h1 data-t="h1" hidden>').replace('<h1 data-t="h1" hidden hidden>', '<h1 data-t="h1" hidden>');
    const d = dated(path, html);
    const art = { "@context": "https://schema.org", "@type": "TechArticle", "@id": ORIGIN + path + "#article", headline: f.a.t[0], description: desc, url: ORIGIN + path, mainEntityOfPage: ORIGIN + path, inLanguage: "en",
      isPartOf: { "@id": ORIGIN + "/help/#page" }, author: PUB, publisher: { ...PUB, logo: { "@type": "ImageObject", url: ORIGIN + "/icon-512.png" } }, datePublished: d.p, dateModified: d.d, image: OG_IMAGE, articleSection: f.s.t[0] };
    html = block(html, "head", head({ path, title, desc, type: "article", ld: [art, crumbsLd([["Placetta", "/"], [u("h1"), "/help/"], [f.s.t[0], href(f.s, f.s.a[0]) + "/"], [f.a.t[0], path]])] }), "</title>");
    put("site" + path + "index.html", html);
  });
}

/* ------------------------------------------------------------ the legal and trust pages */
const SIMPLE = [
  ["site/trust.html", "/trust", "Trust and security"],
  ["site/ai.html", "/ai.html", "How Placetta's AI works"],
  ["site/privacy.html", "/privacy.html", "Privacy Policy"],
  ["site/terms.html", "/terms.html", "Terms of Service"],
  ["site/authorization.html", "/authorization.html", "Filing Authorization"],
  ["site/dpa.html", "/dpa.html", "Data Processing Agreement"],
];
for (const [file, path, name] of SIMPLE) {
  let html = read(file);
  const title = (html.match(/<title>([^<]*)<\/title>/) ?? [, name])[1], desc = (html.match(/<meta name="description" content="([^"]*)"/) ?? [, ""])[1];
  const d = dated(path, html);
  html = block(html, "head", head({ path, title, desc: desc.replace(/&amp;/g, "&").replace(/&quot;/g, '"'), extra: SERIF_PRELOAD, ld: [webPageLd({ path, title, desc, d }), crumbsLd([["Placetta", "/"], [name, path]])] }).replace(/<meta name="description"[^>]*>\n/, ""), "</title>");
  put(file, html);
}

/* ------------------------------------------------------------ About and the editorial policy, from published facts */
const data = JSON.parse(readFileSync("site/guides/data.json", "utf8")), cov = data.coverage;
const proofLog = JSON.parse(readFileSync("scripts/eval/proof-log.json", "utf8"));
const proven = provenForms(proofLog);
const lastProof = lastFormRead(proofLog);
const shellSrc = readFileSync("site/trust.html", "utf8");
const shellHead = shellSrc.slice(0, shellSrc.indexOf('<main class="lw">')), shellFoot = shellSrc.slice(shellSrc.indexOf("</main>"));
const faqA = (re, l) => { const f = FAQ.find(x => re.test(x[0][0])); return f ? f[1][l] : ""; };
/* wide: a page with its own layout and its own h1 (site/government.html), full width, styled by headExtra's stylesheet */
function infoPage({ file, path, title, titleZh, desc, en: enBody, zh: zhBody, type, extraLd = [], wide = false, headExtra = "", image }) {
  const cls = wide ? "gv" : "trust", h1 = t => wide ? "" : `<h1>${esc(t)}</h1>\n`;
  let html = shellHead.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)} | Placetta</title>`).replace(/<meta name="description" content="[^"]*">\n?/, "").replace(/<!-- seo:head -->[\s\S]*?<!-- \/seo:head -->\n?/, "")
    + `<main class="${wide ? "gvm" : "lw"}">\n<article data-block="en" lang="en" data-title="${esc(title)} | Placetta" class="${cls}">\n${h1(title)}${enBody}\n</article>\n<article data-block="zh" lang="zh-CN" data-title="${esc(titleZh)} | 快哉" class="${cls}" hidden>\n${h1(titleZh)}${zhBody}\n</article>\n` + shellFoot;
  const d = dated(path, html);
  html = block(html, "head", head({ path, title: `${title} | Placetta`, desc, ...(image ? { image } : {}), extra: SERIF_PRELOAD + headExtra, ld: [webPageLd({ path, title, desc, d, type }), crumbsLd([["Placetta", "/"], [title, path]]), ...extraLd] }), "</title>");
  put(file, html);
}
/* Who Placetta is, in the founder's words (Dec 4, 2026): the tagline, the mission and the manifesto, and the paragraph
   partners and the press may quote. The mission is his of Dec 17, 2026 ("we make it possible for 8 billion people to start
   a business, and share the benefits brought by superintelligence", which he asked to have sharpened), and replaced
   "Make the whole world one place to do business" and its Chinese, 让天下没有难开的店; the new Chinese line is a
   translation, waiting for his own. The Chinese tagline is his; the rest of
   the Chinese is the same lines in Chinese. The World Bank's SME Finance page: small and medium enterprises are "around 90 percent of all businesses"
   (read 2026-12-04). */
const WB = "https://www.worldbank.org/en/topic/smefinance";
const COMPANY = {
  en: `<section class="co" aria-label="Who we are">
<p class="co-tag">The world, <span class="co-nb">one yes away.</span></p>
<p class="co-mis"><span>Our mission</span>Let all 8 billion of us start a business and share in what superintelligence creates.</p>
<div class="co-man">
<p>The map should never decide how far you can go.</p>
<p>A new city can mean months of forms you can't read.</p>
<p>Odelia reads them. Fills them. Files them when you say yes.</p>
<p>From one wagyu restaurant to 27 warehouses across America.</p>
<p>Nine in ten companies on Earth count as small.<sup><a href="#co-1" id="co-1-ref">1</a></sup> We're opening the world to every one of them.</p>
<p class="co-sign">Placetta. The world, one yes away.</p>
</div>
<p class="co-note" id="co-1">1. Small and medium enterprises are around 90 percent of all businesses: <a href="${WB}" rel="noopener">World Bank, SME Finance</a>.</p>
</section>`,
  zh: `<section class="co" aria-label="我们是谁">
<p class="co-tag">一点浩然气，<span class="co-nb">千里快哉风。</span></p>
<p class="co-mis"><span>我们的使命</span>让 80 亿人都能创业，共享超级智能的红利。</p>
<div class="co-man">
<p>地图不该决定你能走多远。</p>
<p>去一座新城市，可能意味着几个月看不懂的表格。</p>
<p>Odelia 替你读懂，替你填好，你点头，她就提交。</p>
<p>从一家和牛餐厅，到遍布美国的 27 座仓库。</p>
<p>地球上十家公司里，有九家是小企业。<sup><a href="#co-1z" id="co-1z-ref">1</a></sup>我们要为每一家打开世界。</p>
<p class="co-sign">一点浩然气，千里快哉风。</p>
</div>
<p class="co-note" id="co-1z">1. 中小企业约占全部企业的 90%：<a href="${WB}" rel="noopener">世界银行，中小企业融资</a>。</p>
</section>`,
};
const PRESS = {
  en: "Placetta is the market-entry company. Its AI agent, Odelia, finds every license a business needs in a new city, files each one only when the owner says yes, and keeps it current. The team behind it has worked with more than 31,000 businesses since 2016, in all 50 US states and more than 180 countries.",
  zh: "快哉是一家帮助企业进入新市场的公司。它的智能代理 Odelia 找出企业在一座新城市所需的每一项执照，只在老板点头后逐项提交，并持续保持有效。团队自 2016 年以来已服务超过 31,000 家企业，覆盖美国全部 50 个州和全球 180 多个国家和地区。",
};
const tierRows = l => TIERS.map(x => `<tr><th scope="row">${x.l[l]}</th><td>${x.v[l]}${x.u[l]}</td><td>${x.ps[l]}</td></tr>`).join("");
infoPage({
  file: "site/about.html", path: "/about.html", title: "About Placetta", titleZh: "关于快哉", type: "AboutPage", desc: DESCRIPTION,
  extraLd: [orgLd()],
  // the founder's words for the company (Dec 4): the tagline, the mission and the manifesto lead the page; every claim
  // in them is one the site already makes (31,000+ since 2016, 50 states and 180+ countries, the wagyu restaurant and
  // the 27 warehouses on /customers, "our mistake, our cost"), and the share of small companies is the World Bank's
  en: `${COMPANY.en}
<h2>For partners and press</h2>
<p>${PRESS.en}</p>
<p>${esc(DESCRIPTION)} Its Chinese name is 快哉. It works in English and Chinese.</p>
<h2>What Placetta does</h2>
<p>${faqA(/Who files/, 0)}</p>
<p>${faqA(/after my store opens/, 0)}</p>
<h2>Where it works</h2>
<p>${faqA(/Which markets/, 0)}</p>
<p>Placetta's free <a href="/guides/">license guides</a> cover ${cov.cities} cities in ${cov.countries} countries, ${cov.business_kinds} kinds of business and ${cov.official_forms} official forms, in English and Chinese. Every filing links to the agency's own page; <a href="/editorial.html">how the guides are sourced and checked</a>.</p>
<h2>Pricing</h2>
<table><thead><tr><th scope="col">Plan</th><th scope="col">Price</th><th scope="col">Terms</th></tr></thead><tbody>${tierRows(0)}</tbody></table>
<p>${faqA(/How much/, 0)}</p>
<h2>What Placetta is not</h2>
<p>${en("foot.disc")}</p>
<p>${en("foot.disc2")}</p>
<h2>Company</h2>
<p>Placetta Inc., 1881 Page Mill Rd, Palo Alto, CA 94304, United States. New York office: 9 W 57th St, Fl 48, New York, NY 10019. Email <a href="mailto:support@placetta.com">support@placetta.com</a>.</p>
<p><a href="/trust">Trust and security</a>, <a href="/ai.html">how Placetta's AI works</a>, <a href="/help/">Help Center</a>, <a href="/privacy.html">Privacy Policy</a> and <a href="/terms.html">Terms of Service</a>.</p>`,
  zh: `${COMPANY.zh}
<h2>合作伙伴与媒体</h2>
<p>${PRESS.zh}</p>
<p>${esc(DESCRIPTION_ZH)}英文名为 Placetta，支持中文和英文。</p>
<h2>快哉做什么</h2>
<p>${faqA(/Who files/, 1)}</p>
<p>${faqA(/after my store opens/, 1)}</p>
<h2>覆盖范围</h2>
<p>${faqA(/Which markets/, 1)}</p>
<p>快哉的免费<a href="/guides/zh/">开店许可指南</a>覆盖 ${cov.countries} 个国家的 ${cov.cities} 座城市、${cov.business_kinds} 类业务和 ${cov.official_forms} 张官方表格，提供中英文版本。每项申请都链接到机构官网；<a href="/editorial.html">我们如何核对来源</a>。</p>
<h2>价格</h2>
<table><thead><tr><th scope="col">方案</th><th scope="col">价格</th><th scope="col">说明</th></tr></thead><tbody>${tierRows(1)}</tbody></table>
<p>${faqA(/How much/, 1)}</p>
<h2>快哉不是什么</h2>
<p>${T.zh["foot.disc"]}</p>
<p>${T.zh["foot.disc2"]}</p>
<h2>公司信息</h2>
<p>Placetta Inc.，地址：1881 Page Mill Rd, Palo Alto, CA 94304, United States；纽约办公室：9 W 57th St, Fl 48, New York, NY 10019。邮箱 <a href="mailto:support@placetta.com">support@placetta.com</a>。</p>
<p><a href="/trust">信任与安全</a>、<a href="/ai.html">快哉的 AI 如何工作</a>、<a href="/help/">帮助中心</a>、<a href="/privacy.html">隐私政策</a>和<a href="/terms.html">服务条款</a>。</p>`,
});
/* Who leads the research behind the guides: the founder's word, 2026-12-19 ("Elizabeth von der Leyen", "Head of Global
   Research"). Her name and title only; no credentials, photo or profile links until he gives them. */
const RESEARCH_LEAD = { "@context": "https://schema.org", "@type": "Person", "@id": ORIGIN + "/editorial.html#research-lead", name: "Elizabeth von der Leyen", jobTitle: "Head of Global Research", worksFor: { "@id": ORG_ID } };
const fmt = iso => new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
const fmtZh = iso => iso.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1 年 $2 月 $3 日");
infoPage({
  file: "site/editorial.html", path: "/editorial.html", title: "How we source and check the guides", titleZh: "我们如何核对指南的来源", type: "WebPage",
  extraLd: [RESEARCH_LEAD],
  desc: "Placetta's license guides take every fact from an official form or a government agency's own page, link that page, and show when it was last checked.",
  en: `<p>Every fact in Placetta's license guides comes from an official government form or an agency's own web page, and every filing links to that page. If a fact can't be traced to an official source, it isn't published.</p>
<h2>The official-source rule</h2>
<p>Each guide lists the filings in the order they are made, with the agency, how each is filed, the government fee and a link to the agency's own page. The facts come from Placetta's library of official forms (${cov.official_forms} forms), and each one is checked against the agency's own page or the form itself.</p>
<p>For ${proven} of those forms, Placetta keeps a passage-level proof: a sentence of under 25 words copied from the official page that states the requirement, the address of the page it was read on and the day it was read. A guide shows the latest of those days as "Sources checked"${lastProof ? `; the latest read was on ${fmt(lastProof)}` : ""}.</p>
<h2>What we don't publish</h2>
<p>No invented numbers, no testimonials and no ratings in the guides. Fees are the government's own; build-out, insurance and adviser costs are on top and are said to be. When a city's filings are the same for several kinds of business and no official page states anything that differs between them, one guide is indexed and names the others, so search engines don't see the same page twice. Where an official page does state a difference for one kind of business, such as a bakery's wholesale registration or a coffee shop's inspection category, that guide quotes it in the agency's own words, with the link and the day it was read.</p>
<h2>Review and dates</h2>
<p>Placetta's research is led by Elizabeth von der Leyen, Head of Global Research. A person reviews new government facts before they go live. Each page shows the date its content last changed, and its structured data carries the date it was first published and the date it last changed.</p>
<h2>Limits</h2>
<p>The guides are general information, not legal or tax advice. ${en("foot.disc")} Agency requirements change; check the agency's page before you file.</p>
<h2>Corrections</h2>
<p>To report an error, write to <a href="mailto:support@placetta.com">support@placetta.com</a> with the page and the agency source.</p>
<p><a href="/guides/">License guides</a>, <a href="/about.html">About Placetta</a>, <a href="/ai.html">how Placetta's AI works</a>.</p>`,
  zh: `<p>快哉开店许可指南中的每一项事实，都来自政府官方表格或机构官网，每项申请都链接到该页面。无法追溯到官方来源的内容不予发布。</p>
<h2>官方来源原则</h2>
<p>每份指南按办理顺序列出申请，注明机构、办理方式、政府规费和机构官网链接。这些事实来自快哉的官方表格库（共 ${cov.official_forms} 张表格），每一项都依据机构官网或表格本身核对。</p>
<p>其中 ${proven} 张表格附有段落级证据：从官网原文摘录的一句不超过 25 个单词的要求说明、读取该句的网址和读取日期。指南中的“来源核对于”显示其中最新的日期${lastProof ? `；最近一次读取在 ${fmtZh(lastProof)}` : ""}。</p>
<h2>我们不发布什么</h2>
<p>指南中没有编造的数字、没有客户评价、也没有评分。所列费用均为政府规费；装修、保险和顾问费用另计，并会注明。若某城市多类业务的申请完全相同，且没有官方页面说明它们之间有何不同，只有一份指南会被搜索引擎收录，并列出其他业务。若官方页面说明了某类业务的不同之处（例如烘焙店的批发登记、咖啡店的检查类别），该指南会以机构原文引用，并附链接和读取日期。</p>
<h2>审核与日期</h2>
<p>快哉的研究由全球研究负责人 Elizabeth von der Leyen 领导。新的政府信息在上线前由人工审核。每个页面显示内容最后变更的日期，结构化数据中包含首次发布日期和最后变更日期。</p>
<h2>局限</h2>
<p>指南是一般信息，不是法律或税务意见。${T.zh["foot.disc"]}各机构要求可能变化，提交前请以机构官网为准。</p>
<h2>纠错</h2>
<p>如发现错误，请发邮件至 <a href="mailto:support@placetta.com">support@placetta.com</a>，注明页面和机构来源。</p>
<p><a href="/guides/zh/">开店许可指南</a>、<a href="/about.html">关于快哉</a>、<a href="/ai.html">快哉的 AI 如何工作</a>。</p>`,
});
/* Placetta beside a law firm, a permit expediter and doing it yourself (the founder approved this draft, 2026-12-19).
   Placetta's facts and prices are the site's own; no competitor's price or name, since none is sourced. */
infoPage({
  file: "site/compare.html", path: "/compare.html", title: "Placetta, a law firm, a permit expediter or doing it yourself", titleZh: "快哉、律师事务所、许可代办还是自己办理", type: "WebPage",
  desc: "Which fits opening a store: Placetta finds, fills and files every routine license from $149 when approved; a law firm gives legal advice; an expediter works one city's counter.",
  en: `<p><strong>For a store's routine licenses and permits (company and tax registration, health permit, sign permit, renewals), Placetta finds each filing for your address, fills the official forms and files them on your approval, from $149 per license when it's approved.</strong> A law firm fits legal judgment calls, such as a trademark for an owner outside the US, which needs a US attorney. A permit expediter fits in-person work with one city's building department. Doing it yourself costs only the government fees and your time.</p>
<div class="tscroll"><table>
<thead><tr><th scope="col"></th><th scope="col">Placetta</th><th scope="col">Law firm</th><th scope="col">Permit expediter</th><th scope="col">Doing it yourself</th></tr></thead>
<tbody>
<tr><th scope="row">Finds every filing for your address</th><td>Yes, from official sources</td><td>Depends on the firm</td><td>For their city</td><td>You research it</td></tr>
<tr><th scope="row">Fills the official forms</th><td>Yes, from your documents</td><td>Yes</td><td>Yes</td><td>You</td></tr>
<tr><th scope="row">Files them</th><td>After you approve</td><td>Yes</td><td>Yes</td><td>You</td></tr>
<tr><th scope="row">Tracks renewals and deadlines</th><td>Yes, on the store plan</td><td>Depends</td><td>Depends</td><td>You</td></tr>
<tr><th scope="row">Gives legal advice</th><td>No</td><td>Yes</td><td>No</td><td>No</td></tr>
<tr><th scope="row">Price</th><td>$149 per license when approved ($999 for liquor, building plan review or an import permit); store plan $149 per store a month</td><td>Quoted by the firm</td><td>Quoted by the expediter</td><td>Government fees only</td></tr>
<tr><th scope="row">Languages</th><td>English and Chinese</td><td>Depends</td><td>Depends</td><td>Yours</td></tr>
</tbody></table></div>
<h2>When to pick each</h2>
<p><strong>Placetta:</strong> you're opening one or many stores and want every routine filing found, filled, filed and renewed.</p>
<p><strong>A law firm:</strong> you need legal advice or representation, such as a trademark for an owner outside the US, a dispute or a liquor license hearing.</p>
<p><strong>A permit expediter:</strong> a complex build-out in one city where someone has to stand at the counter.</p>
<p><strong>Yourself:</strong> one simple license with time to spare.</p>
<p>Government fees are paid at cost, by you directly to each agency. Placetta is not a law firm and does not give legal advice. <a href="/about.html">About Placetta</a>, <a href="/guides/">free license guides</a>, <a href="/guides/#compare">ranked comparisons by business and by permit</a>.</p>`,
  zh: `<p><strong>对于门店的常规执照和许可（公司与税务登记、卫生许可、招牌许可、续期），快哉按您的地址找出每一项申请，填好官方表格，经您确认后提交，每项执照获批才收 149 美元起。</strong>律师事务所适合需要法律判断的事项，例如美国境外的业主申请商标，必须由美国律师代理。许可代办（expediter）适合需要到某座城市建筑部门现场办理的工作。自己办理只需支付政府规费和时间。</p>
<div class="tscroll"><table>
<thead><tr><th scope="col"></th><th scope="col">快哉</th><th scope="col">律师事务所</th><th scope="col">许可代办</th><th scope="col">自己办理</th></tr></thead>
<tbody>
<tr><th scope="row">找出该地址的每一项申请</th><td>是，依据官方来源</td><td>视律所而定</td><td>限于所在城市</td><td>自己研究</td></tr>
<tr><th scope="row">填写官方表格</th><td>是，用您的资料</td><td>是</td><td>是</td><td>自己</td></tr>
<tr><th scope="row">提交</th><td>经您确认后</td><td>是</td><td>是</td><td>自己</td></tr>
<tr><th scope="row">跟踪续期和截止日期</th><td>是，门店套餐内</td><td>视情况而定</td><td>视情况而定</td><td>自己</td></tr>
<tr><th scope="row">提供法律意见</th><td>否</td><td>是</td><td>否</td><td>否</td></tr>
<tr><th scope="row">价格</th><td>每项执照获批后 149 美元（酒牌、建筑图纸审查或进口许可 999 美元）；门店套餐每店每月 149 美元</td><td>由律所报价</td><td>由代办报价</td><td>仅政府规费</td></tr>
<tr><th scope="row">语言</th><td>中文和英文</td><td>视情况而定</td><td>视情况而定</td><td>您的语言</td></tr>
</tbody></table></div>
<h2>如何选择</h2>
<p><strong>快哉：</strong>您要开一家或多家门店，希望每一项常规申请都被找出、填好、提交并按时续期。</p>
<p><strong>律师事务所：</strong>您需要法律意见或代理，例如美国境外业主的商标、纠纷或酒牌听证。</p>
<p><strong>许可代办：</strong>某座城市的复杂装修，需要有人到窗口现场办理。</p>
<p><strong>自己办理：</strong>只有一项简单的执照，而且时间充裕。</p>
<p>政府规费按实际金额由您直接支付给各机构。快哉不是律师事务所，不提供法律意见。<a href="/about.html">关于快哉</a>、<a href="/guides/zh/">免费开店许可指南</a>、<a href="/guides/zh/#compare">按业务和许可类型的排名对比</a>。</p>`,
});
/* Partner with Placetta (site/partners.html). The founder, 2026-12-20: "create a partnership page like anthropic.com and
   openai.com and stripe.com; goal of it is to give revenue sharing ... to companies or organizations that can funnel or
   introduce us clients ... licenses/permits, visas, or any of our services ... co-selling, isv, all the ones openai,
   anthropic has, stripe has ... maximize conversions". After OpenAI's Partner Network (co-sell, build and deploy, one
   enrol-enable path), Stripe's Partner Ecosystem (tracks you choose one or more of, deal registration for co-selling,
   revenue share for platforms) and Anthropic's Claude Partner Network (free to join, one apply button). The only
   numbers are the program's own terms (pa.DEFAULT_TERMS: 20% of the plan and 20% of license fees for 36 months, matched to HubSpot, Shopify and Gusto; a business is
   the partner's when it first arrives through the link or code and signs up within 90 days) and Placetta's own price
   for a restaurant in San José (site/landing.js price.m.s2: 9 licenses at $149 and 2 plan reviews at $999, $3,339, and
   a year on the store plan, $1,490). Resale is 20% off list (Gusto's firm billing); visas and other services earn the same 20%, added at payout by hand.
   The dashboard in the hero is an illustration, its figures the terms applied to list prices. A request adds a row to
   public.plan_requests (source "partner"); site/partners.js sends it and runs the calculator. Styles: government.css,
   then partners.css. */
const PT_STORE = { plan: 1490, fees: 3339 }; // a restaurant's first year on Placetta, from its own price
const PT_PART = [PT_STORE.plan * 0.20 * 3, PT_STORE.fees * 0.20]; // three years of the plan, one opening's license fees
const PT_PER = Math.round((PT_PART[0] + PT_PART[1]) * 100) / 100; // 1561.8
/* The partners the founder named (2026-12-20: "For partners add anthropic, google, microsoft, amazon, tor labs, nvidia,
   tiktok, intuit"), Anthropic, NVIDIA and Google first as he asked on 2026-12-09. Each mark is the company's own
   (docs/BRAND-LOGOS.md); the heights even out what each looks like at a glance. */
const PT_WITH = [["Anthropic", "brands/anthropic-word.png", 484, 54, 17], ["NVIDIA", "brands/nvidia-word.png", 865, 160, 26], ["Google", "brands/google-word.svg", 272, 92, 28],
  ["Microsoft", "brands/microsoft.svg", 338, 72, 26], ["Amazon", "brands/amazon-word.svg", 603, 182, 27], ["TikTok", "brands/tiktok-word.svg", 1000, 291, 27],
  ["Intuit", "brands/intuit-word.svg", 24, 5, 21], ["Tor Labs", "ink/tor-labs.svg", 213, 40, 26]];
const ptMoney = (n, zh) => zh ? `${n.toLocaleString("en-US", { maximumFractionDigits: 0 })} 美元` : "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });
const ptBody = l => {
  const zh = l === "zh", id = s => `${s}-${zh ? "zh" : "en"}`;
  const chev = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 3.5l4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const tick = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const t = zh ? {
    eye: "快哉合作伙伴计划",
    h1: "您的客户开新店，<br>每一家您都有分成",
    lead: "把要去新城市、新国家开店的企业介绍给我们。快哉的 AI 代理 Odelia 会列出、提交并续期它需要的每一项执照。三年内，它付给快哉的每一笔费用，您都获得 20%。",
    jH: "加入快哉合作伙伴计划。", jP: "仅限申请加入。您带来的每家商家付给快哉的费用，三年内您都获得 20%。", cta: "申请加入", login: "已是合作伙伴？登录", gate: "仅限申请加入。合作伙伴团队会人工审核每一份申请。", withL: "我们与财富 500 强企业和高速成长的公司合作，覆盖 100 多个行业。", more: "算算您能赚多少",
    formCta: "提交申请",
    fig: { k: "合作伙伴后台", m: "本月佣金", rows: [["樱花茶屋", "120 家门店使用方案", "+3,576.00 美元"], ["湾区面馆", "301 项执照获批", "+8,969.80 美元"], ["流明健身", "250 家门店使用方案", "+7,450.00 美元"]], tot: "19,995.80 美元", cap: "示意图：按标准条款和公开价格计算", ref: ["您推荐的商家", "樱花茶屋", "在加州弗里蒙特签下租约"], od: "樱花茶屋的卫生许可已获批。9 项执照已完成 7 项。", chip: "佣金 +29.80 美元", alt: "示意图：一条热闹的商业街上，合作伙伴后台显示三家推荐连锁品牌带来的本月佣金" },
    tH: "六种合作方式。", tM: "选一种，或全部。",
    tracks: [["marketing", "推荐", "商业地产经纪、业主、会计师、商会", "发送您的链接。三年内，每家商家付给快哉的费用您都获得 20%。"],
      ["strategy", "联合销售", "特许经营体系和跨国开店", "登记商机，我们和您一起完成销售。商机记在您名下，同样三年 20%。"],
      ["wholesale", "转售", "出海咨询公司和代办机构", "以标价八折购买，自行定价，用您自己的合同向客户收费。"],
      ["storefront", "集成", "收银、支付、租赁和加盟管理软件", "把开店计划框放进您的产品，或通过合作伙伴 API 读取进展。经由它来的商家，三年 20%。"],
      ["certification", "签署", "律师、建筑师、报关行、行政书士", "Odelia 准备申请；法律要求持证人员的地方，由您审核签署并直接收费。您介绍的客户同样三年 20%。"],
      ["visas", "出行", "旅行社、大学和雇主", "推荐需要签证的旅客，签证按政府官方表格准备。每份签证，您获得快哉服务费的 20%。"]],
    eH: "您能赚多少。", eM: "按快哉自己的价格计算。",
    eL: "您的客户一年开多少家店", eUnit: "家店", ePer: "您介绍的每家餐厅，三年约带来 1,741 美元佣金。", eOut: "三年内，您的佣金约为",
    eRows: [["方案", "每家店每年方案费用 1,490 美元的 20%，共三年"], ["执照", "每家店开业执照服务费 3,339 美元的 20%"]],
    eNote: "以餐厅估算：9 项执照每项 149 美元、2 次图纸审查每次 999 美元，加上三年的门店方案，价格取自快哉为圣何塞一家餐厅制定的计划；续期和其他服务另计。其他业态所需执照有多有少。政府规费按实际金额直接付给各机构，不计佣金。",
    sH: "如何加入。", sM: "四步。",
    steps: [["申请", "介绍贵机构、您的客户和您服务的市场。"], ["审核", "合作伙伴团队人工审核每一份申请，只接受客户要开店、扩张或出行的机构。获批后，条款书面确认。"], ["启用", "第一天就拿到推荐链接、推荐码、二维码、开店计划框、合作伙伴 API 和后台。"], ["获得佣金", "三年内每家商家付款，您都获得 20%，每月结束后银行转账支付。商家首次通过您的链接或推荐码到达并在 90 天内注册，即算作您的推荐。"]],
    gH: "每位合作伙伴都能得到。", gM: "加入即有。",
    gets: [["合作伙伴后台", "您带来的每家商家、它同意共享的开业进展，以及您的佣金。"], ["链接、推荐码和二维码", "发邮件、印在名片上，或贴在您的办公室。"], ["开店计划框", "访客选择业态和城市，就能看到需要的每项许可，并带上您的推荐码。"], ["合作伙伴 API", "以 JSON 读取客户进展，接入您自己的 CRM 或门户。"], ["商机登记", "大型开店项目成交前告诉我们，商机记在您名下。"], ["每家门店的状态页", "一个链接和一张二维码，显示每项执照、签发机构和到期日。"]],
    fH: "常见问题",
    faq: [["谁可以成为合作伙伴？", "客户要开店、扩张或出行的任何公司或机构：地产经纪与业主、特许经营品牌方、会计师、律所、商会、出海咨询公司、软件公司、旅行社和投资人。我们会人工审核每一位合作伙伴，可能误导商家的一律不接受。"],
      ["要花钱吗？", "不用。加入免费。"],
      ["哪些国家算？", "客户通过快哉在任何市场开店都算。佣金按客户付给快哉的金额计算，无论在哪里开店。"],
      ["我能看到什么？", "经每家商家同意（可随时撤回），您可以看到其阶段、已批准许可、开业日期，以及每家门店的执照状态和待办事项。看不到文件、地址、税号或任何人的姓名。"],
      ["政府规费算佣金吗？", "不算。政府规费由商家按实际金额直接付给各机构，快哉从不加价。"],
      ["签证和其他服务呢？", "同样是 20%，为期三年。方案费用和执照服务费会随时记录在您的后台；签证、招聘、商标等其他服务，由团队在每月付款时一并计入。"]],
    formH: "申请加入快哉合作伙伴计划", formP: "仅限申请加入。告诉我们贵机构是谁、服务哪些客户和市场。合作伙伴团队会人工审核，并通过邮件回复。",
    next: ["每份申请都由合作伙伴团队人工审核", "获批后即得链接、推荐码、计划框和后台", "开始赚取前，条款书面确认"],
    f: { first: "名", last: "姓", org: "机构名称", role: "职位", em: "工作邮箱", web: "官网", way: "合作方式", vol: "您一年能介绍多少家商家", mk: "您服务的市场", mkPh: "例如：美国加州、香港、新加坡", note: "您的客户是谁？", opt: "选填" },
    ways: [["refer", "推荐"], ["cosell", "联合销售"], ["resell", "转售"], ["build", "集成"], ["sign", "签署"], ["travel", "出行"]],
    consent: "我们只用这些信息回复合作事宜，绝不出售。", app: "已获批？打开您的后台", refer: "个人推荐一家企业",
    sending: "正在发送…", ok: "谢谢，合作伙伴团队会通过邮件联系您。", err: "没有发送成功，请发邮件至 support@placetta.com。", bad: "请填写上面的必填项。",
  } : {
    eye: "Placetta Partner Network",
    h1: "Your clients open stores.<br>You earn on every&nbsp;one.",
    lead: "Introduce a business opening in a new city or country. Odelia, Placetta's AI agent, maps, files and renews every license it needs. You earn 20% of what it pays Placetta, for three years.",
    jH: "Join the Placetta Partner Network.", jP: "By application only. Earn 20% of what every business you bring pays Placetta, for three years.", cta: "Apply to join", login: "Already a partner? Log in", gate: "By application only. The partner team reviews every application by hand.", withL: "We partner with Fortune 500s and hyper-scaling companies across 100+ industries.", more: "See what you'd earn",
    formCta: "Submit application",
    fig: { k: "Partner dashboard", m: "Commission this month", rows: [["Sakura Tea House", "120 stores on the plan", "+$3,576.00"], ["Bay Noodle House", "301 licenses approved", "+$8,969.80"], ["Lumen Fitness", "250 stores on the plan", "+$7,450.00"]], tot: "$19,995.80", cap: "Illustration: the standard terms applied to list prices", ref: ["Referred by you", "Sakura Tea House", "Signed a lease in Fremont, California"], od: "Health permit approved for Sakura Tea House. 7 of 9 licenses done.", chip: "+$29.80 commission", alt: "Illustration: over a busy shopping street, a partner dashboard showing this month's commission from three referred chains" },
    tH: "Six ways to partner.", tM: "Pick one, or all six.",
    tracks: [["marketing", "Refer", "Brokers, landlords, accountants, chambers", "Send your link. Earn 20% of what each business pays Placetta, for three years."],
      ["strategy", "Co-sell", "Franchise systems and multi-country rollouts", "Register the deal and we sell it with you. It's recorded as yours, at the same 20% for three years."],
      ["wholesale", "Resell", "Market-entry consultancies and agencies", "Buy at 20% off list, set your own price, and bill your client under your own contract."],
      ["storefront", "Build", "POS, payments, lease and franchise software", "Put the plan box in your product or read progress through the Partner API. Businesses that arrive through it earn you 20% for three years."],
      ["certification", "Sign", "Attorneys, architects, customs brokers", "Odelia prepares the filing. Where the law asks for a licensed professional, you review, sign and bill directly, and earn 20% on clients you introduce."],
      ["visas", "Travel", "Travel agencies, universities and employers", "Send travelers for visas prepared from the government's own form. Earn 20% of Placetta's fee on every visa."]],
    eH: "What you'd earn.", eM: "From Placetta's own prices.",
    eL: "Stores your clients open in a year", eUnit: "stores", ePer: "Each restaurant you introduce earns you about $1,741 over three years.", eOut: "Your commission over three years, about",
    eRows: [["Plan", "20% of $1,490 a store a year, for 3 years"], ["Licenses", "20% of $3,339 a store in opening license fees"]],
    eNote: "An estimate for restaurants: 9 licenses at $149 and 2 plan reviews at $999, and three years on the store plan, priced from Placetta's own plan for a restaurant in San José; renewals and other services earn more. Other businesses need fewer or more licenses. Government fees go straight to each agency and earn nothing.",
    sH: "How to join.", sM: "Four steps.",
    steps: [["Apply", "Tell us about your organization, your clients and the markets you serve."], ["Get approved", "The partner team reviews every application by hand and accepts organizations whose clients open, expand or travel. Approved partners get terms in writing."], ["Enable", "Your link, code, QR code, plan box, Partner API and dashboard, ready on day one."], ["Earn", "Earn 20% for three years as each business pays, by bank transfer after each month closes. A business is yours when it first arrives through your link or code and signs up within 90 days."]],
    gH: "What every partner gets.", gM: "From day one.",
    gets: [["Partner dashboard", "Every business you bring, its opening progress when it shares it, and your commission."], ["Link, code and QR code", "For email, your business card or your office window."], ["Plan box for your site", "Visitors pick a business and a city and see every permit it needs, with your code."], ["Partner API", "Your referrals' progress as JSON, for your own CRM or portal."], ["Deal registration", "Tell us about a large rollout before it closes, and it's recorded as yours."], ["A status page for every store", "A link and a QR code showing each license, its agency and its expiry."]],
    fH: "FAQ",
    faq: [["Who can partner?", "Any company or organization whose clients open, expand or travel: brokers and landlords, franchisors, accountants, law firms, chambers of commerce, market-entry consultancies, software companies, travel agencies and investors. We review every partner by hand and decline any that would mislead an owner."],
      ["Does it cost anything?", "No. Joining is free."],
      ["Which countries count?", "Any market your client opens in with Placetta. Commission is paid on what they pay Placetta, wherever they open."],
      ["What do I see?", "With each business's consent, which it can take back at any time: its stage, permits approved, opening date, and each store's licensing status and what's due. Never its documents, addresses, tax IDs or anyone's name."],
      ["Do government fees count?", "No. Each business pays government fees straight to the agency, at cost. Placetta never marks them up."],
      ["What about visas and other services?", "The same 20%, for three years. Your dashboard records plan and license fees as they're earned; the team adds visas, hiring, trademarks and Placetta's other services when it pays you each month."]],
    formH: "Apply to the Placetta Partner Network", formP: "By application only. Tell us who you are, who your clients are and where they open. The partner team reviews every application by hand and replies by email.",
    next: ["Every application reviewed by hand", "Link, code, plan box and dashboard once approved", "Terms in writing before you earn"],
    f: { first: "First name", last: "Last name", org: "Organization", role: "Job title", em: "Work email", web: "Website", way: "How you'd partner", vol: "Businesses you could introduce a year", mk: "Markets you serve", mkPh: "e.g. California, Hong Kong, Singapore", note: "Who are your clients?", opt: "optional" },
    ways: [["refer", "Refer"], ["cosell", "Co-sell"], ["resell", "Resell"], ["build", "Build"], ["sign", "Sign"], ["travel", "Travel"]],
    consent: "We'll only use this to reply about partnering. We never sell it.", app: "Already approved? Open your dashboard", refer: "Refer one business yourself",
    sending: "Sending…", ok: "Thank you. The partner team will be in touch by email.", err: "That didn't go through. Please email support@placetta.com.", bad: "Please complete the fields above.",
  };
  const st = `data-sending="${esc(t.sending)}" data-ok="${esc(t.ok)}" data-err="${esc(t.err)}" data-bad="${esc(t.bad)}"`;
  const presets = [10, 50, 250, 1000];
  return `<section class="gv-hero pt-hero"><div class="gv-w">
<div class="pt-hero-tx">
<p class="gv-eye">${t.eye}</p>
<h1>${t.h1}</h1>
<p class="gv-lead">${t.lead}</p>
<p class="pt-ctas"><a class="gv-btn" href="#${id("partner")}">${t.cta}</a><a class="gv-link" href="/app/partner">${t.login}${chev}</a></p>
<p class="pt-gate">${t.gate}</p>
</div>
<div class="pt-with"><p>${t.withL}</p><ul>${PT_WITH.map(([n, f, w, h, ht]) => `<li><img src="/logos/${f}" alt="${n}" width="${w}" height="${h}" style="height:${ht}px" decoding="async" draggable="false"></li>`).join("")}</ul></div>
<figure class="pt-stage" role="img" aria-label="${esc(t.fig.alt)}">
<picture><source type="image/avif" srcset="/media/customers-street.avif"><img src="/media/customers-street.jpg" alt="" width="2000" height="833" fetchpriority="high" decoding="async"></picture>
<div class="pt-card" aria-hidden="true"><p class="pt-k">${t.fig.k}</p><p class="pt-m">${t.fig.m}</p><p class="pt-tot">${t.fig.tot}</p><ul class="pt-rows">${t.fig.rows.map(([n, d, v]) => `<li><span class="pt-n">${n}<small>${d}</small></span><b>${v}</b></li>`).join("")}</ul></div>
<figcaption>${t.fig.cap}</figcaption>
</figure>
</div></section>
<section class="gv-sec"><div class="gv-w">
<div class="gv-head"><h2>${t.tH} <span class="m">${t.tM}</span></h2></div>
<ul class="pt-tracks">
${t.tracks.map(([ic, h, who, p]) => `<li><img src="/img/services/${ic}.webp" alt="" width="320" height="320" loading="lazy" decoding="async"><h3>${h}</h3><p class="pt-who">${who}</p><p>${p}</p></li>`).join("\n")}
</ul>
</div></section>
<section class="gv-sec" id="${id("earn")}"><div class="gv-w">
<div class="gv-head"><h2>${t.eH} <span class="m">${t.eM}</span></h2></div>
<div class="pt-calc" data-pt-calc data-per="${PT_PER}" data-zh="${zh ? 1 : 0}">
<div class="pt-in">
<label class="pt-lab" for="${id("stores")}">${t.eL}</label>
<div class="pt-pre" role="group" aria-label="${esc(t.eL)}">${presets.map((n, i) => `<button type="button" class="pt-chip" data-n="${n}" aria-pressed="${i === 0}">${n.toLocaleString("en-US")}</button>`).join("")}</div>
<p class="pt-num"><input id="${id("stores")}" type="number" min="1" max="100000" step="1" value="${presets[0]}" inputmode="numeric"><span>${t.eUnit}</span></p>
<p class="pt-per">${t.ePer}</p>
</div>
<div class="pt-out">
<p class="pt-ol">${t.eOut}</p>
<p class="pt-big" aria-live="polite" data-pt-big>${ptMoney(presets[0] * PT_PER, zh)}</p>
<dl class="pt-br">${t.eRows.map(([k, v], i) => `<div><dt>${k}</dt><dd><span>${v}</span><b data-pt-r="${i}">${ptMoney(presets[0] * PT_PART[i], zh)}</b></dd></div>`).join("")}</dl>
</div>
</div>
<p class="pt-note">${t.eNote}</p>
</div></section>
<section class="gv-sec"><div class="gv-w">
<div class="gv-head"><h2>${t.sH} <span class="m">${t.sM}</span></h2></div>
<ol class="gv-reasons pt-steps">
${t.steps.map(([h, p], i) => `<li><p class="pt-sn">${i + 1}</p><h3>${h}</h3><p>${p}</p></li>`).join("\n")}
</ol>
</div></section>
<section class="gv-sec"><div class="gv-w">
<div class="gv-head"><h2>${t.gH} <span class="m">${t.gM}</span></h2></div>
<ul class="pt-gets">
${t.gets.map(([h, p]) => `<li><h3>${tick}<span>${h}</span></h3><p>${p}</p></li>`).join("\n")}
</ul>
</div></section>
<section class="gv-sec pt-join-s"><div class="gv-w"><div class="pt-join"><div class="pt-join-tx"><h2>${t.jH}</h2><p>${t.jP}</p></div><p class="pt-join-cta"><a class="pt-wbtn" href="#${id("partner")}">${t.cta}</a><a class="pt-wlink" href="/app/partner">${t.login}${chev}</a></p></div></div></section>
<section class="gv-sec" id="${id("faq")}"><div class="gv-w gv-split">
<div class="gv-split-h"><h2>${t.fH}</h2></div>
<div>
<div class="gv-faq-g">${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${esc(a)}</p></details>`).join("")}</div>
</div>
</div></section>
<section class="gv-sec" id="${id("partner")}"><div class="gv-w gv-formw">
<div class="gv-form-tx"><h2>${t.formH}</h2><p>${t.formP}</p><ul class="gv-next">${t.next.map(x => `<li>${tick}<span>${x}</span></li>`).join("")}</ul>
<p class="gv-also pt-also"><a class="gv-link" href="/app/partner">${t.app}${chev}</a><a class="gv-link" href="/refer.html">${t.refer}${chev}</a></p></div>
<form class="gv-form" data-pt-form novalidate ${st}>
<div class="gv-fields">
<label><span>${t.f.first}</span><input name="first" type="text" autocomplete="given-name" required></label>
<label><span>${t.f.last}</span><input name="last" type="text" autocomplete="family-name" required></label>
<label><span>${t.f.org}</span><input name="company" type="text" autocomplete="organization" required></label>
<label><span>${t.f.role}</span><input name="role" type="text" autocomplete="organization-title" required></label>
<label><span>${t.f.em}</span><input name="email" type="email" autocomplete="email" required></label>
<label><span>${t.f.web}</span><input name="website" type="url" autocomplete="url" inputmode="url" placeholder="https://" required></label>
</div>
<fieldset><legend>${t.f.way}</legend><div class="gv-opts c3">${t.ways.map(([v, n], i) => `<label><input type="radio" name="way" value="${v}"${i ? "" : " checked"}><span>${n}</span></label>`).join("")}</div></fieldset>
<fieldset><legend>${t.f.vol}</legend><div class="gv-opts c4">${["1–10", "11–50", "51–250", "250+"].map((v, i) => `<label><input type="radio" name="volume" value="${v}"${i ? "" : " checked"}><span>${v}</span></label>`).join("")}</div></fieldset>
<label class="gv-full"><span>${t.f.mk}</span><input name="markets" type="text" maxlength="300" placeholder="${t.f.mkPh}" required></label>
<label class="gv-full"><span>${t.f.note} <small>(${t.f.opt})</small></span><textarea name="note" rows="3" maxlength="2000"></textarea></label>
<p class="gv-note">${t.consent}</p>
<div class="gv-send"><button class="gv-btn" type="submit">${t.formCta}</button><p class="gv-status" role="status" aria-live="polite"></p></div>
</form>
</div></section>`;
};
infoPage({
  file: "site/partners.html", path: "/partners.html", title: "Partner with Placetta", titleZh: "成为快哉合作伙伴", type: "WebPage",
  desc: "Introduce businesses opening in a new city or country and earn 20% of what they pay Placetta for three years. Refer, co-sell, resell, build on the Partner API, or sign where the law asks for a licensed professional. By application only.",
  en: ptBody("en"), zh: ptBody("zh"), wide: true,
  headExtra: `\n<link rel="preload" as="image" href="/media/customers-street.avif" type="image/avif" fetchpriority="high">\n<link rel="stylesheet" href="/government.css">\n<link rel="stylesheet" href="/partners.css">\n<script src="/partners.js" defer></script>\n`,
});
/* Placetta for government (the founder, 2026-12-14: "make it look like devin.ai and openai.com ... copy anthropic and
   devin exactly for each component ... more visuals, less containers ... stop with the bentos ... for restaurant add a
   3d model of a restaurant ... for monday report also make it a 3d visual that looks as impressive as the shop ... this
   entire page should be geared towards government buyers"). A light page, as Devin's, OpenAI's and Anthropic's home pages are, built from their
   components as read in the browser that day: Anthropic's hero (a serif headline, the words left and the picture
   right) and its testimonials (a small flag, a rule at the left); Devin's two-tone headings, its bots (a 3D icon on a
   pale square, the words beside it), its numbered rows that alternate picture and words, and its closing line on the
   page with no box; OpenAI's map. The pictures are ours, rendered in 3D (three.js scenes in scripts/art/gov) to
   site/img/gov: a noodle restaurant with its permits arriving approved, the applicant's four documents with the one
   gap flagged, City Hall with the Monday report rising over it, and the service and team icons. The question and
   answer sit on a photograph the customers page already uses. Every section speaks to the office that buys: what its
   reviewers, its counter, its IT and security team and its buyers each get, in that order of who has to say yes.
   Security lines are the trust page's own facts (US storage, encryption, staff sign-in), and what isn't done yet says
   so. Our own words and facts only: no customers, logos or audits Placetta doesn't have, and the pictures say
   they're illustrations. The officials' lines are their public statements about their own programs, each under 15
   words, copied from the page it links to (read 2026-12-16: the government's own page, except the mayor of San José's,
   which Government Technology reported). The founder, 2026-12-16: the people who run permits (a governor, mayors,
   the heads of permitting agencies), not heads of state. They sit under a heading that says each is about the
   speaker's own program (the founder, 2026-12-16, had the separate no-endorsement line removed): nobody has endorsed
   Placetta, and the page must never read as if someone had. Planning and permits first, then services, then trust. Half the pilot's price depends on the
   result (Sierra's outcome pricing, never free), under San Francisco's limit for buying general services directly
   ("valued at $20,000 or less", sf.gov, Chapter 21 contracting basics). The form adds a row to public.plan_requests
   (source "government"); site/government.js sends it. Styles: site/government.css. Map: site/img/gov/us.svg (U.S.
   Census boundaries through us-atlas 3.0.1). Flags: site/img/flags (flag-icons 7.2.3, MIT, unchanged). */
const GV_OK = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const GV_GO = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 3.5l4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// flag, official page, the words as that page gives them, the speaker
const GOV_Q = [
  ["us", "https://www.govtech.com/artificial-intelligence/san-jose-will-leverage-ai-to-address-the-housing-crisis", "It's time to bring permitting into the 21st century", "Matt Mahan"],
  ["au", "https://www.nsw.gov.au/ministerial-releases/nsw-takes-lead-on-adoption-of-artificial-intelligence-planning", "…using technology to do more of the heavy lifting in the planning system", "Paul Scully"],
  ["us", "https://www.news.caloes.ca.gov/governor-newsom-announces-launch-of-new-ai-tool-to-supercharge-the-approval-of-building-permits-and-speed-recovery-from-los-angeles-fires/", "The current pace of issuing permits locally is not meeting the magnitude of the challenge…", "Gavin Newsom"],
  ["ca", "https://www.kelowna.ca/node/526658", "The City's building permit chatbots support homeowners, builders and the development community", "Andreas Boehm"],
  ["us", "https://harrell.seattle.gov/2025/06/23/mayor-harrell-orders-comprehensive-permitting-reforms-to-accelerate-housing-and-small-business-growth/", "With this executive order, we're improving how the City does business…", "Bruce Harrell"],
  ["ae", "https://cd1.mediaoffice.ae/en/news/2026/august/09-08/dubai-redefines-the-future-of-building-permits-with-an-ai-system-that-issues-licences-automatically", "…using artificial intelligence not merely to improve government services…", "Mariam Al Muhairi"],
  ["us", "https://www.honolulu.gov/dpp/city-earns-national-ai-50-award-for-innovative-permit-review-technology/", "It's a win for our customers, our staff, and our community.", "Dawn Takeuchi Apuna"],
  ["kr", "https://en.president.go.kr/news/korea-net/kPoB7oeu", "The core of an AI-powered democratic government is not simply adopting AI…", "Yun Ho Jung"],
  // Europe (the founder, 2026-12-19: "add some from France ... Britain, Germany"), each read on its government's own page
  // on 2026-12-19; a quote not in English carries its language and an English rendering in its context line
  ["gb", "https://www.gov.uk/government/news/ai-tool-to-slash-planning-decision-times-as-government-accelerates-push-to-build-15-million-homes", "…it's about taking admin off their desks so they can focus…", "Ian Murray"],
  ["fr", "https://www.info.gouv.fr/actualite/ia-connaissez-vous-albert", "À l'IA les tâches rébarbatives, et aux agents publics, le lien avec nos concitoyens", "Gabriel Attal", "fr"],
  ["de", "https://www.bundesregierung.de/breg-de/service/newsletter-und-abos/bulletin/bmds-zwischenbilanz-2429726", "Genehmigung statt Geduldspiel. Wir machen den Staat schneller und wirksamer.", "Karsten Wildberger", "de"],
];
const GOV = {
  en: {
    eye: "Placetta for government",
    h1: "Faster permits,<br>from the team you&nbsp;have",
    lead: "Odelia, Placetta's AI agent, checks every application against your own published checklists before it reaches your counter, and answers applicants in their language. Your reviewers open complete files and spend their day deciding.",
    cta: "Start a pilot", cta2: "See what it does", proof: ["Live in two weeks, nothing to install", "Half the fee is due only if returns fall", "Backed by up to $1 million in credits"],
    quick: { label: "Work email", ph: "you@city.gov", btn: "Get a written quote", more: "Add your office's details" },
    // the three questions a buyer in an agency asks, answered before anything else (the founder, 2026-12-16: "gear the
    // pitch towards the government agency ... why? what can it do for them? why us?")
    ans: [["Why", "An incomplete file costs your office twice.", "Once to send it back, and once to read it again. The check can happen before the file ever reaches you."],
      ["What it does", "Checks every file against your own checklist.", "Odelia finds what's missing, explains it in the applicant's language and cites your page for every point."],
      ["Why Placetta", "We're paid on the result, and we back it.", "Half the fee is due only if returns fall. If Odelia falls short, we fund up to $1 million in credits."]],
    // the founder's guarantee (2026-12-16: "we have up to $1M USD in credits ... if we mess up", after Cognition's for
    // Devin, which funds usage in credits when Devin delivers less than a customer paid for). Credits, never cash, and
    // the measure is the agreement's own: this page states the ceiling and nothing it wasn't told.
    why: { h: "Why Placetta.", h2: "If Odelia falls short, the cost is ours.", big: "$1,000,000", bigL: "in service credits, the most we fund",
      p: "If Odelia falls short of what your office paid for, we fund your usage with service credits until she delivers, up to $1 million. What counts as falling short is written into your agreement and measured from your own records.",
      items: [["Paid on the result", "A 90-day pilot for one permit type at $9,500. Half is due only if returns fall below your baseline."],
        ["Nothing to install", "Odelia works from the pages you already publish. Live in two weeks, with no access to your permitting system."],
        ["Your reviewers decide", "A person decides every application. Nothing is filed or sent without one."],
        ["Your data stays yours", "Stored in the United States, never sold and never used to train AI models."]] },
    art: "Illustration: a noodle restaurant, its permits arriving approved",
    q: { h: "Governments are putting AI to work, so their offices move faster.", h2: "In their own words.", p: "What each official said about their own government's program, linked to its source.", src: "Source",
      rows: [["United States", "Mayor of San José, California, September 2025", "On San José's AI pilot for building permits, reported by Government Technology."],
        ["Australia", "New South Wales Minister for Planning and Public Spaces, September 2025", "On putting AI to work in New South Wales' planning assessments."],
        ["United States", "Governor of California, April 2025", "Launching an AI tool to speed building permit approvals after the Los Angeles fires."],
        ["Canada", "Intelligent Cities Manager, City of Kelowna, British Columbia, August 2024", "On the AI chatbots that guide Kelowna's building permit applicants."],
        ["United States", "Mayor of Seattle, Washington, June 2025", "Ordering permit reforms, with an AI pilot to help applicants catch common errors."],
        ["United Arab Emirates", "CEO, Building Regulation and Permits Agency, Dubai Municipality, August 2026", "On Dubai's AI system that issues building permits automatically."],
        ["United States", "Director, Honolulu Department of Planning and Permitting, July 2026", "On CivCheck, the AI check Honolulu runs on permit plans."],
        ["South Korea", "Minister of the Interior and Safety, August 2026", "On Korea's plan for AI in government services, with citizens at its center."],
        ["United Kingdom", "Minister for Data and Modern Digital Government, UK, June 2026", "On the AI tools England is giving every council's planning officers."],
        ["France", "Prime Minister of France, April 2024", "In English: \u201cLeave the tedious tasks to AI, and the bond with citizens to public servants.\u201d On Albert, the French state's AI for public services."],
        ["Germany", "Federal Minister for Digital Affairs and State Modernisation, Germany, May 2026", "In English: \u201cApproval instead of a waiting game. We are making the state faster and more effective.\u201d On checking permit procedures with AI."]] },
    svc: { h: "Services for permit offices.", h2: "Start with one. Add the rest when it works.", how: "How it works",
      items: [["precheck", "Application pre-check", "Applicants check their files against your published checklists before they submit, so your reviewers open complete ones."],
        ["help", "Applicant help", "Odelia answers applicants day or night, in English or Chinese, and cites your page for every answer, so fewer questions reach your counter."],
        ["report", "Weekly report", "Every Monday your team sees what applicants missed and why, by permit type, so you can fix the page or form behind it."],
        ["review", "Page review", "During setup we read every checklist, form and fee page you publish for the permit type, and show you where they disagree."]] },
    roles: { h: "Built for every team that signs off.", h2: "Each one gets what it needs to say yes.",
      items: [["permit", "Permit center", "Complete files, fewer repeat questions", "Applicants fix their gaps before they file, and Odelia answers the questions your counter hears every day.", ["Reviewers keep every decision", "A report every Monday"], "How it works", "how"],
        ["secure", "IT and security", "Nothing to install or integrate", "Odelia works from the pages you already publish. The pilot needs no access to your permitting system.", ["Data stored in the United States", "Single sign-on and an exportable audit trail"], "Security status", "security"],
        ["buy", "Procurement and legal", "Small, fixed and tied to results", "A 90-day pilot at $9,500, under San Francisco's limit for buying directly. Half the fee is due only if returns fall.", ["A written quote and your vendor forms, done", "Nothing renews on its own"], "Pricing", "offer"]] },
    how: { h: "From application to approval,", h2: "your team gets its time back.", cap: "Illustration",
      short: ["Applicants check their files against your checklists before they submit.", "Odelia explains each gap in the applicant's language and cites your page.", "A Monday report shows what applicants missed that week, by permit type."],
      steps: [["Your reviewers open complete files", "Applicants check their files against your published checklists before they submit. Odelia finds what's missing, like the make and model of each unit on an equipment list.", "How the pilot works", "steps"],
        ["Your counter hears fewer repeat questions", "Odelia explains each gap in the applicant's language, English or Chinese, and cites your page. When your rules don't settle it, she sends them to your counter.", "Read the FAQ", "faq"],
        ["You see what to fix, every Monday", "The Monday report shows what applicants missed that week, by permit type, and where two of your own pages disagree, so your team can fix the page behind it.", "Security status", "security"]],
      docs: "Illustration: the applicant's floor plan, menu, equipment list and fee receipt. Three are complete; the equipment list is flagged.",
      say: "Your equipment list needs the make and model of each unit. The plan review checklist asks for both.",
      ask: "我的设备清单还缺什么？", gloss: "What is my equipment list missing?",
      ans: [["请写明每台设备的品牌和型号。图纸审查清单要求两项都提供。", "zh-CN"], ["Add the make and model of each unit. The plan review checklist asks for both.", "en"]],
      src: "Source: your plan review checklist",
      rep: "Monday report", repSay: "Most missed this week: the make and model of each unit on the equipment list.",
      repAlt: "Illustration: City Hall, with this week's Monday report rising over it, the three reasons most missed standing out as bars and last week's reports stacked behind." },
    // ways to buy (the founder, 2026-12-19: "make it easiest for gov to buy and procure, underneath their budget also have
    // options"; after openai.com/solutions/industries/government's "how to buy"). Each option is its own scope, never one
    // job cut into pieces to stay under a limit (FAR 13.003 forbids that). Limits quoted: the federal micro-purchase
    // threshold, $15,000 since 2025-10-01 (FAR 2.101, acquisition.gov "Threshold Changes"), with the purchase card the
    // preferred way to pay (FAR 13.201); San Francisco's $20,000 (sf.gov, Chapter 21). Never free.
    buy: { h: "Ways to buy.", h2: "Each one fits under a direct-purchase limit.",
      p: "Pay by purchasing card or invoice. We send a written quote, a W-9 and your vendor forms, and nothing renews on its own. Working to a smaller limit? Tell us, and we'll scope the pilot to fit it.",
      items: [["$2,500", "Page review", "Two weeks, one permit type. We read every checklist, form and fee page you publish and show you where they disagree.", ["Payable by purchasing card", "A written report your team keeps"]],
        ["$9,500", "90-day pilot", "Pre-checks and applicant help for one permit type. Half the fee is due only if returns fall below your baseline.", ["Under the federal $15,000 micro-purchase limit", "Under San Francisco's $20,000 limit for direct purchases"]],
        ["Quoted", "After the pilot", "More permit types, priced from your pilot's results and bought your usual way: a direct contract, or a bid we answer.", ["You see the results before you decide", "Backed by up to $1 million in credits"]]] },
    offer: { h: "A pilot priced on results",
      p: "A 90-day pilot for one permit type at $9,500, under San Francisco's $20,000 limit for buying general services directly. Half is due only if returns fall below your baseline, measured from your own records.",
      b2: "Read the FAQ", stats: [["$4,750", "at kickoff"], ["$4,750", "at day 90, only if returns fall"]], map: "Map of the United States" },
    s2: { h: "A pilot built for government.", h2: "Live in two weeks, measured against your own records.",
      steps: [["Weeks 1 and 2", "Set up in two weeks", "We load your published checklists, forms and fees for one permit type.", ["A link for your permit page", "A sign for your counter"]],
        ["The next 90 days", "Pre-checks", "Applicants check their files before they submit. Your team spends about an hour a week with us.", ["Reviewers keep every decision", "Nothing is filed or sent without a person"]],
        ["Day 90", "Results you can verify", "We compare returns with your baseline, from your own records. You decide what comes next.", ["A report every Monday", "Half the fee depends on the result"]]] },
    sec: { h: "Security status.", h2: "What's in place, and what isn't yet.", btn: "Trust and security", btn2: "How Placetta's AI works", cols: ["Control", "Status"], on: "In place", off: "Not yet",
      rows: [["Database and files stored in the United States", 1], ["Encrypted in transit and at rest", 1], ["Staff reach data only with multi-factor sign-in", 1],
        ["Single sign-on (SAML) and SCIM", 1], ["Audit trail of every action, exportable", 1], ["Human approval before anything is filed or sent", 1],
        ["No AI training on your data", 1], ["No AI providers based in China", 1], ["SOC 2 Type I audit", 0], ["GovRAMP (formerly StateRAMP)", 0], ["Outside accessibility audit (WCAG 2.1 AA)", 0]],
      note: "Send your security questionnaire and we'll answer it in writing before you sign." },
    faq: { h: "FAQ", groups: [
      ["1. The pilot", [["Which permit types?", "One to start: restaurants and food businesses, where returns cost owners the most. Add more after the pilot."],
        ["Which languages?", "English and Chinese, in Traditional or Simplified characters."],
        ["What does Odelia read?", "Your published checklists, forms, codes and fees, plus what applicants share with her. Every point she raises cites its source."],
        ["Does it connect to our permitting system?", "No. For the pilot, Odelia works from the checklists, forms and fees you publish, so there's nothing for your IT team to install or integrate."],
        ["Does it replace reviewers?", "No. Reviewers decide every application. Odelia helps applicants submit complete ones."]]],
      ["2. Security and data", [["Where is data stored?", "In the United States. Our database and files are kept with Supabase in the US, and every company that processes data for us is listed on our trust page."],
        ["What data do you keep?", "Counts and reasons for your weekly report. Applicants' documents stay theirs unless they choose to share them. We never sell data or use it to train AI models."],
        ["Is it accessible?", "An outside accessibility audit against WCAG 2.1 AA hasn't been done yet. Ask us for its status before you sign."],
        ["What if she gets something wrong?", "Tell us and we fix it for every applicant after. Your team can email ours directly for the whole pilot."]]],
      ["3. Pricing and procurement", [["How do we buy it?", "Directly, in most cities, by purchasing card or invoice. A page review is $2,500 and the pilot $9,500, under the federal $15,000 micro-purchase limit and San Francisco's $20,000 limit for general services. We'll send a written quote, a W-9 and your vendor forms."],
        ["What happens after 90 days?", "The pilot ends. You see the results against your baseline first, then decide whether to continue. Nothing renews on its own."],
        ["What do you need from us?", "Links to your checklists and forms, last year's return rate for the permit type, and about an hour a week."],
        ["What does the $1 million cover?", "If Odelia falls short of what your office paid for, we fund your usage with service credits until she delivers, up to $1 million. Credits pay for Placetta's services; they aren't cash. What counts as falling short is written into your agreement and measured from your own records."]]]] },
    form: { h: "Start a pilot in your office", p: "Tell us about your office and the permit type you'd start with. We'll reply with a written quote and a start date.",
      next: ["A written quote and a start date, by email", "Your vendor forms, done", "Half the fee is due only if returns fall", "Backed by up to $1 million in credits"],
      alt: `Or email <a href="mailto:support@placetta.com?subject=Government%20pilot">support@placetta.com</a>.` },
    f: { first: "First name", last: "Last name", title: "Title", agency: "Agency or department", email: "Work email", phone: "Phone", place: "City and state", note: "Anything else", opt: "optional" },
    permitL: "Permit type to start", permits: [["restaurants", "Restaurants and food businesses"], ["retail", "Retail"], ["other", "Another type"]],
    volL: "Applications a month", vols: [["under-50", "Under 50"], ["50-200", "50 to 200"], ["200-500", "200 to 500"], ["over-500", "Over 500"]],
    langL: "Languages your applicants need", langs: [["en", "English"], ["zh", "Chinese"], ["es", "Spanish"], ["fil", "Filipino"], ["vi", "Vietnamese"], ["other", "Other"]],
    consent: "We'll only use this to reply about a pilot. We never sell it.",
    submit: "Start a pilot",
    msg: { sending: "Sending…", ok: "Thank you. We'll be in touch by email.", err: "That didn't go through. Please email support@placetta.com.", bad: "Please complete the fields above." },
    end: { h: "Start with one permit type.", h2: "Bring Placetta to your government.", mail: "Email us" },
  },
  zh: {
    eye: "快哉政务版",
    h1: "同样的团队，<br>更快批出许可",
    lead: "快哉的 AI 代理 Odelia 在申请递到您窗口前，对照您自己公布的清单逐项检查，并用申请人的语言解答。审查员打开的都是完整材料，把时间用在作出决定上。",
    cta: "开始试点", cta2: "看看它做什么", proof: ["两周上线，无需安装", "一半费用仅在退件减少时支付", "以最高 100 万美元的服务额度作保"],
    quick: { label: "工作邮箱", ph: "name@agency.gov", btn: "获取书面报价", more: "补充您办公室的情况" },
    ans: [["为什么", "一份不完整的材料，要让您的部门花两次功夫。", "退回一次，再审一次。这道检查可以在材料到您手上之前完成。"],
      ["它做什么", "对照您自己的清单检查每一份材料。", "Odelia 找出缺漏，用申请人的语言说明，每一点都注明出自您的哪个网页。"],
      ["为什么选快哉", "我们按结果收费，并为结果作保。", "一半费用只有在退件减少时才需支付。如果 Odelia 没有做到，我们提供最高 100 万美元的服务额度。"]],
    why: { h: "为什么选快哉。", h2: "如果 Odelia 没有做到，成本由我们承担。", big: "100 万美元", bigL: "服务额度，我们承担的上限",
      p: "如果 Odelia 交付的成果低于您所支付的费用，我们将以服务额度承担您的使用费用，直到她做到为止，最高 100 万美元。怎样算没有做到，会写进您的协议，并以您自己的记录衡量。",
      items: [["按结果付费", "一种许可类型的 90 天试点，价格 9,500 美元。一半费用只有在退件率低于您的基线时才需支付。"],
        ["无需安装", "Odelia 只读取您已经公开的网页。两周上线，不需要接入您的许可系统。"],
        ["决定权在审查员", "每一份申请都由人来决定。未经人工批准，不提交、不发送。"],
        ["数据属于您", "存储在美国，绝不出售，也绝不用于训练 AI 模型。"]] },
    art: "示意图：一家面馆，各项许可陆续获批",
    q: { h: "各国政府正在让 AI 投入工作，让办事更快。", h2: "他们自己的话。", p: "每位官员谈的是本地政府自己的计划，均链接到出处。", src: "来源",
      rows: [["美国", "加州圣何塞市市长，2025 年 9 月", "谈圣何塞的建筑许可 AI 试点，由 Government Technology 报道。"],
        ["澳大利亚", "新南威尔士州规划与公共空间部长，2025 年 9 月", "谈新南威尔士州把 AI 用于规划评估。"],
        ["美国", "加州州长，2025 年 4 月", "洛杉矶山火后，推出加快建筑许可审批的 AI 工具。"],
        ["加拿大", "不列颠哥伦比亚省基洛纳市智慧城市经理，2024 年 8 月", "谈为基洛纳建筑许可申请人答疑的 AI 助手。"],
        ["美国", "华盛顿州西雅图市市长，2025 年 6 月", "下令改革许可审批，并试点用 AI 帮申请人发现常见错误。"],
        ["阿联酋", "迪拜市政府建筑法规与许可局首席执行官，2026 年 8 月", "谈迪拜自动签发建筑许可的 AI 系统。"],
        ["美国", "檀香山规划与许可局局长，2026 年 7 月", "谈檀香山用于审查许可图纸的 AI 工具 CivCheck。"],
        ["韩国", "行政安全部长，2026 年 8 月", "谈韩国以公民为中心的政府服务 AI 计划。"],
        ["英国", "英国数据与现代数字政府部长，2026 年 6 月", "谈英格兰为各地议会规划审批人员提供的 AI 工具。"],
        ["法国", "法国总理，2024 年 4 月", "意为：\u201c把繁琐的工作交给 AI，把与民众的联系留给公务人员。\u201d谈法国政府为公共服务开发的 AI 工具 Albert。"],
        ["德国", "德国联邦数字化与国家现代化部长，2026 年 5 月", "意为：\u201c以审批取代漫长等待。我们让国家更快、更有效。\u201d在联邦议院谈用 AI 审查许可程序。"]] },
    svc: { h: "面向许可部门的服务。", h2: "从一项开始，见效后再增加。", how: "如何运作",
      items: [["precheck", "申请预审", "申请人在提交前对照您公布的清单自查材料，审查员打开的就是完整的申请。"],
        ["help", "申请人解答", "Odelia 全天候用英文或中文解答申请人，每个回答都注明出自您的哪个网页，窗口的问题因此更少。"],
        ["report", "每周报告", "每周一，您的团队都能看到申请人缺了什么、为什么，按许可类型列出，便于修改背后的网页或表格。"],
        ["review", "网页审阅", "设置期间，我们阅读您为该许可类型公布的每一份清单、表格和收费网页，并指出相互矛盾的地方。"]] },
    roles: { h: "为每一个要点头的团队而设计。", h2: "每个团队都能得到所需的依据。",
      items: [["permit", "许可中心", "材料完整，重复问题更少", "申请人在提交前补齐缺漏，窗口每天听到的问题由 Odelia 解答。", ["所有决定都由审查员做出", "每周一一份报告"], "如何运作", "how"],
        ["secure", "信息技术与安全", "无需安装，无需对接", "Odelia 只读取您已经公开的网页。试点不需要接入您的许可系统。", ["数据存储在美国", "单点登录和可导出的审计记录"], "安全状况", "security"],
        ["buy", "采购与法务", "金额小、期限固定、按结果付费", "90 天试点，价格 9,500 美元，低于旧金山的直接采购上限。一半费用只有在退件减少时才需支付。", ["提供书面报价，并填写您的供应商表格", "到期不会自动续约"], "价格", "offer"]] },
    how: { h: "从申请到批准，", h2: "您的团队省下时间。", cap: "示意图",
      short: ["申请人在提交前，对照您公布的清单检查材料。", "Odelia 用申请人的语言说明每一处缺漏，并注明出自您的哪个网页。", "周一报告按许可类型列出申请人本周缺了什么。"],
      steps: [["审查员打开的都是完整材料", "申请人在提交前对照您公布的清单检查材料。Odelia 会找出缺漏，比如设备清单上每台设备的品牌和型号。", "试点如何进行", "steps"],
        ["窗口听到的重复问题更少", "Odelia 用申请人的语言（英文或中文）说明每一处缺漏，并注明出自您的哪个网页。如果您的规定无法确定，她会请申请人到窗口咨询。", "查看常见问题", "faq"],
        ["每周一，看到该改进什么", "周一报告按许可类型列出申请人本周缺了什么，以及您自己的哪两个网页说法不一致，便于您的团队修改背后的网页。", "安全状况", "security"]],
      docs: "示意图：申请人的平面图、菜单、设备清单和缴费收据。三份完整，设备清单被标出。",
      say: "设备清单需要写明每台设备的品牌和型号，图纸审查清单要求两项都提供。",
      ask: "我的设备清单还缺什么？", gloss: "",
      ans: [["请写明每台设备的品牌和型号。图纸审查清单要求两项都提供。", "zh-CN"], ["Add the make and model of each unit. The plan review checklist asks for both.", "en"]],
      src: "出处：您的图纸审查清单",
      rep: "周一报告", repSay: "本周最常缺：设备清单上每台设备的品牌和型号。",
      repAlt: "示意图：市政厅上方浮起本周的周一报告，三项最常缺的内容以柱形显示，之前几周的报告叠在后面。" },
    buy: { h: "采购方式。", h2: "每一种都在直接采购上限之内。",
      p: "可用政府采购卡或发票付款。我们提供书面报价、W-9 表和您的供应商表格，不会自动续约。如果您的上限更低，告诉我们，我们会按上限调整试点范围。",
      items: [["2,500 美元", "页面审查", "两周，一种许可类型。我们通读您公布的每一份清单、表格和收费页面，指出它们相互矛盾的地方。", ["可用采购卡支付", "一份您团队留存的书面报告"]],
        ["9,500 美元", "90 天试点", "为一种许可类型提供提交前检查和申请人答疑。一半费用只有在退件率低于您的基线时才需支付。", ["低于联邦 15,000 美元小额采购上限", "低于旧金山 20,000 美元直接采购上限"]],
        ["按报价", "试点之后", "增加更多许可类型，按试点结果定价，用您惯常的方式采购：直接签约，或由我们参与投标。", ["先看结果，再做决定", "最高 100 万美元服务抵扣额度作保障"]]] },
    offer: { h: "按结果定价的试点",
      p: "一种许可类型的 90 天试点，价格 9,500 美元，低于旧金山直接采购一般服务的 20,000 美元上限。一半费用只有在退件率低于您的基线时才需支付，基线取自您自己的记录。",
      b2: "查看常见问题", stats: [["4,750 美元", "启动时支付"], ["4,750 美元", "第 90 天，仅在退件减少时支付"]], map: "美国地图" },
    s2: { h: "为政府设计的试点。", h2: "两周上线，以您自己的记录衡量结果。",
      steps: [["第 1 至 2 周", "两周完成设置", "我们导入您一种许可的公开清单、表格和收费标准。", ["可放在许可网页上的链接", "放在柜台的告示"]],
        ["接下来 90 天", "预审", "申请人在提交前先检查材料。您的团队每周与我们配合约一小时。", ["所有决定都由审查员做出", "未经人工批准，不提交、不发送"]],
        ["第 90 天", "可以核实的结果", "我们根据您自己的记录，把退件情况与基线对比。下一步由您决定。", ["每周一一份报告", "一半费用取决于结果"]]] },
    sec: { h: "安全状况。", h2: "哪些已经具备，哪些尚未完成。", btn: "信任与安全", btn2: "快哉的 AI 如何工作", cols: ["措施", "状态"], on: "已具备", off: "尚未完成",
      rows: [["数据库和文件存储在美国", 1], ["传输和存储全程加密", 1], ["员工须经多重身份验证才能访问数据", 1],
        ["单点登录（SAML）和 SCIM", 1], ["每一项操作的审计记录，可导出", 1], ["提交或发送前须经人工批准", 1],
        ["不用您的数据训练 AI", 1], ["不使用位于中国的 AI 服务商", 1], ["SOC 2 Type I 审计", 0], ["GovRAMP（原 StateRAMP）", 0], ["外部无障碍审计（WCAG 2.1 AA）", 0]],
      note: "把安全问卷发给我们，我们会在签约前书面答复。" },
    faq: { h: "常见问题", groups: [
      ["1. 试点", [["支持哪些许可类型？", "先从一种开始：餐厅和食品企业，退件对店主代价最大。试点结束后可以增加。"],
        ["支持哪些语言？", "英文和中文，繁体或简体。"],
        ["Odelia 读取哪些内容？", "您公布的清单、表格、法规和收费标准，以及申请人与她分享的材料。她提出的每一点都注明出处。"],
        ["会接入我们的许可系统吗？", "不会。试点期间，Odelia 只使用您公布的清单、表格和收费标准，您的信息技术团队无需安装或对接任何东西。"],
        ["会取代审查员吗？", "不会。每一份申请都由审查员决定。Odelia 只帮助申请人提交完整的申请。"]]],
      ["2. 安全与数据", [["数据存储在哪里？", "在美国。我们的数据库和文件存放在 Supabase 的美国服务器上，为我们处理数据的每一家公司都列在我们的信任页面上。"],
        ["你们保留哪些数据？", "每周报告所需的数量和原因。申请人的文件归申请人所有，除非他们选择分享。我们绝不出售数据，也绝不用它训练 AI 模型。"],
        ["是否无障碍？", "尚未进行外部 WCAG 2.1 AA 无障碍审计。签约前请向我们询问最新进展。"],
        ["如果她出错怎么办？", "告诉我们，我们会为之后的每一位申请人改正。整个试点期间，您的团队可以直接发邮件给我们的团队。"]]],
      ["3. 价格与采购", [["怎么采购？", "大多数城市可以直接采购，用采购卡或发票付款。页面审查 2,500 美元，试点 9,500 美元，都低于联邦 15,000 美元小额采购上限和旧金山一般服务 20,000 美元的直接采购上限。我们会提供书面报价、W-9 表，并填写您的供应商表格。"],
        ["90 天之后呢？", "试点结束。您先看到与基线对比的结果，再决定是否继续。不会自动续约。"],
        ["需要我们做什么？", "提供清单和表格的链接、该许可类型去年的退件率，以及每周约一小时。"],
        ["100 万美元承担的是什么？", "如果 Odelia 交付的成果低于您所支付的费用，我们将以服务额度承担您的使用费用，直到她做到为止，最高 100 万美元。服务额度用于抵扣快哉的服务，不是现金。怎样算没有做到，会写进您的协议，并以您自己的记录衡量。"]]]] },
    form: { h: "在您的办公室开始试点", p: "介绍一下您的办公室，以及想先从哪种许可开始。我们会回复书面报价和开始日期。",
      next: ["通过邮件回复书面报价和开始日期", "您的供应商表格由我们填写", "一半费用仅在退件减少时支付", "以最高 100 万美元的服务额度作保"],
      alt: `或发邮件至 <a href="mailto:support@placetta.com?subject=Government%20pilot">support@placetta.com</a>。` },
    f: { first: "名", last: "姓", title: "职务", agency: "机构或部门", email: "工作邮箱", phone: "电话", place: "城市和州", note: "其他说明", opt: "选填" },
    permitL: "先从哪种许可开始", permits: [["restaurants", "餐厅和食品企业"], ["retail", "零售"], ["other", "其他类型"]],
    volL: "每月申请数量", vols: [["under-50", "少于 50"], ["50-200", "50 至 200"], ["200-500", "200 至 500"], ["over-500", "超过 500"]],
    langL: "申请人需要的语言", langs: [["en", "英文"], ["zh", "中文"], ["es", "西班牙文"], ["fil", "菲律宾文"], ["vi", "越南文"], ["other", "其他"]],
    consent: "我们只用这些信息回复试点事宜，绝不出售。",
    submit: "开始试点",
    msg: { sending: "正在发送…", ok: "谢谢，我们会通过邮件联系您。", err: "没有发送成功，请发邮件至 support@placetta.com。", bad: "请填写上面的必填项。" },
    end: { h: "从一种许可类型开始。", h2: "把快哉带到您的政府。", mail: "发邮件给我们" },
  },
};
/* Short, since 2026-12-16 (the founder, the same evening the page was re-pitched: "make it shorter. instead of so
   long. short, sharp, concise."). Seven parts in place of thirteen: the hero, the three answers, the three pictures in
   one row, why Placetta (the guarantee, with the price and the two weeks inside its four reasons), four officials, six
   questions and a form of four boxes. The long page's parts (the numbered rows, the price with its map, the pilot's
   three steps, the services, the teams, the security table, all eight officials, every question, the long form, the
   closing line) are still written below: GOV_FULL = true brings them back. The questions the page shows are the
   questions its structured data lists (govFaq), never more. */
const GOV_FULL = false;
const GOV_SHORT = ["hero", "answers", "trio", "whybuy", "quotes", "faq", "form"];
// eight officials on the short page, two rows of four: four who run permits in the United States, where the pilot is
// sold, Dubai's permits agency, and
// the ministers of the United Kingdom, France and Germany (the founder, 2026-12-19)
const GOV_Q_SHORT = [0, 8, 9, 10, 2, 4, 6, 5];
// [group, question] in GOV[l].faq.groups: reviewers, the permitting system, where data is kept, how to buy, day 90, the $1 million
const GOV_FAQ_SHORT = [[0, 4], [0, 3], [1, 0], [2, 0], [2, 1], [2, 3]];
const govFaq = l => GOV_FULL ? GOV[l].faq.groups : [["", GOV_FAQ_SHORT.map(([a, b]) => GOV[l].faq.groups[a][1][b])]];
const govBody = l => {
  const g = GOV[l], id = s => `${s}-${l}`, each = (a, f) => a.map(f).join("\n"), s = g.svc, h = g.how, r = g.roles;
  const field = (n, type, auto, req, full) => `<label${full ? ' class="gv-full"' : ""}><span>${g.f[n]}${req ? "" : ` <small>(${g.f.opt})</small>`}</span><input name="${n}" type="${type}" autocomplete="${auto}"${req ? " required" : ""}></label>`;
  const opts = (name, type, a, pick, cols) => `<div class="gv-opts ${cols}">${a.map(([v, t]) => `<label><input type="${type}" name="${name}" value="${v}"${v === pick ? " checked" : ""}><span>${t}</span></label>`).join("")}</div>`;
  const who = `<b class="gv-who"><i class="gv-orb" aria-hidden="true"></i>Odelia</b>`;
  // the three pictures beside the numbered rows: the documents, the question and answer, the Monday report
  const pics = [
    `<figure class="gv-vis" data-cap="${h.cap}"><img src="/img/gov/precheck.webp" srcset="/img/gov/precheck-600.webp 600w, /img/gov/precheck.webp 1200w" sizes="(min-width: 1024px) 50vw, 100vw" alt="${h.docs}" width="1200" height="960" loading="lazy" decoding="async"><p class="gv-say">${who}<span>${h.say}</span></p></figure>`,
    `<figure class="gv-vis gv-photo" data-cap="${h.cap}"><picture><source type="image/avif" srcset="/media/customers-sky.avif"><img src="/media/customers-sky.jpg" alt="" width="2000" height="833" loading="lazy" decoding="async"></picture><div class="gv-chat"><p class="gv-me" lang="zh-CN">${h.ask}${h.gloss ? `<small lang="en">${h.gloss}</small>` : ""}</p><div class="gv-od">${who}${h.ans.map(([t, lg]) => `<p lang="${lg}">${t}</p>`).join("")}<p class="gv-src">${h.src}</p></div></div></figure>`,
    `<figure class="gv-vis gv-sage" data-cap="${h.cap}"><img src="/img/gov/report-${l}.webp" srcset="/img/gov/report-${l}-600.webp 600w, /img/gov/report-${l}.webp 1200w" sizes="(min-width: 1024px) 50vw, 100vw" alt="${h.repAlt}" width="1200" height="960" loading="lazy" decoding="async"><p class="gv-say gv-tr"><b class="gv-who"><img src="/img/gov/svc-report.webp" alt="" width="320" height="320" loading="lazy" decoding="async">${h.rep}</b><span>${h.repSay}</span></p></figure>`,
  ];
  // the hero's one field: a work email is enough to start; the form at the foot asks the rest
  const quick = `<form class="gv-quick" data-gov-quick novalidate data-sending="${g.msg.sending}" data-ok="${g.msg.ok}" data-err="${g.msg.err}" data-bad="${g.msg.bad}"><label><span class="gv-sr">${g.quick.label}</span><input name="email" type="email" autocomplete="email" inputmode="email" placeholder="${g.quick.ph}" required></label><button class="gv-btn" type="submit">${g.quick.btn}</button><p class="gv-status" role="status" aria-live="polite"></p></form>`;
  const ctas = to => `<div class="gv-ctas"><a class="gv-btn" href="#${id("pilot")}">${g.cta}</a><a class="gv-btn gv-ghost" href="#${id(to)}">${to === "how" ? s.how : g.offer.b2}</a></div>`;
  const quote = i => { const [flag, url, words, who, ql = "en"] = GOV_Q[i]; return `<figure class="gv-q"><img src="/img/flags/${flag}.svg" alt="${g.q.rows[i][0]}" width="44" height="33" loading="lazy" decoding="async"><blockquote lang="${ql}" cite="${url}">“${words}”</blockquote><p class="ctx">${g.q.rows[i][2]}</p><figcaption><b>${who}</b><span>${g.q.rows[i][1]}</span><a href="${url}" rel="noopener">${g.q.src}</a></figcaption></figure>`; };
  // ways to buy: its own part on the long page; on the short one it closes the "Why Placetta" part (seven parts at most)
  const buyIn = `<div class="gv-w gv-buyw">
<div class="gv-head"><h2>${g.buy.h} <span class="m">${g.buy.h2}</span></h2><p class="gv-sub">${g.buy.p}</p></div>
<ol class="gv-three gv-buy">
${each(g.buy.items, ([price, t, p, lines]) => `<li class="gv-st"><p class="gv-price">${price}</p><h3>${t}</h3><p>${p}</p><ul>${lines.map(x => `<li>${GV_OK}<span>${x}</span></li>`).join("")}</ul></li>`)}
</ol>
${ctas("faq")}
</div>`;
  const sec = {
    hero: `<section class="gv-hero"><div class="gv-w gv-hero-in">
<div class="gv-hero-tx">
<p class="gv-eye">${g.eye}</p>
<h1>${g.h1}</h1>
<p class="gv-lead">${g.lead}</p>
${quick}
<p class="gv-also"><a class="gv-link" href="#${id("how")}">${g.cta2}${GV_GO}</a><a class="gv-link" href="#${id("pilot")}" data-gov-more hidden>${g.quick.more}${GV_GO}</a></p>
<ul class="gv-proof">${g.proof.map(x => `<li>${GV_OK}<span>${x}</span></li>`).join("")}</ul>
</div>
<figure class="gv-art"><img src="/img/gov/restaurant.webp" srcset="/img/gov/restaurant-560.webp 560w, /img/gov/restaurant.webp 1120w" sizes="(min-width: 1024px) 50vw, (min-width: 600px) 560px, 100vw" alt="${g.art}" width="1120" height="1078" fetchpriority="high" decoding="async"></figure>
</div></section>`,
    answers: `<section class="gv-sec gv-answers"><div class="gv-w">
<ul class="gv-ans">

${each(g.ans, ([k, t, p]) => `<li class="gv-an"><p class="gv-when">${k}</p><h2>${t}</h2><p>${p}</p></li>`)}
</ul>
</div></section>`,
    // the short page: the three pictures in one row, a name and one line under each
    trio: `<section class="gv-sec" id="${id("how")}"><div class="gv-w">
<div class="gv-head"><h2><span class="m">${h.h}</span> ${h.h2}</h2></div>
<ol class="gv-trio">
${each(h.steps, ([t], i) => `<li>${pics[i]}<h3>${t}</h3><p>${h.short[i]}</p></li>`)}
</ol>
</div></section>`,
    how: `<section class="gv-sec" id="${id("how")}"><div class="gv-w">
<div class="gv-head"><h2><span class="m">${h.h}</span> ${h.h2}</h2></div>
<ol class="gv-steps">
${each(h.steps, ([t, p, lt, to], i) => `<li class="gv-step"><div class="gv-step-tx"><p class="gv-n">${i + 1}</p><h3>${t}</h3><p>${p}</p><a class="gv-link" href="#${id(to)}">${lt}${GV_GO}</a></div>${pics[i]}</li>`)}
</ol>
</div></section>`,
    why: `<section class="gv-sec" id="${id("why")}"><div class="gv-w">
<div class="gv-head"><h2>${g.why.h} <span class="m">${g.why.h2}</span></h2>${ctas("faq")}</div>
<div class="gv-why">
<p class="gv-big"><b>${g.why.big}</b><span>${g.why.bigL}</span></p>
<p class="gv-why-p">${g.why.p}</p>
</div>
<ul class="gv-reasons">
${each(g.why.items, ([t, p]) => `<li><h3>${t}</h3><p>${p}</p></li>`)}
</ul>
<p class="gv-also gv-why-more"><a class="gv-link" href="/trust">${g.sec.btn}${GV_GO}</a><a class="gv-link" href="/ai.html">${g.sec.btn2}${GV_GO}</a></p>
</div></section>`,
    offer: `<section class="gv-sec" id="${id("offer")}"><div class="gv-w gv-offer-in">
<div class="gv-map"><img src="/img/gov/us.svg" alt="${g.offer.map}" width="975" height="610" loading="lazy" decoding="async"></div>
<div class="gv-offer-tx">
<h2>${g.offer.h}</h2>
<p>${g.offer.p}</p>
<div class="gv-stats">${g.offer.stats.map(([a, t]) => `<p><b>${a}</b><span>${t}</span></p>`).join("")}</div>
${ctas("faq")}
</div>
</div></section>`,
    buy: `<section class="gv-sec" id="${id("buy")}">${buyIn}</section>`,
    steps: `<section class="gv-sec" id="${id("steps")}"><div class="gv-w">
<div class="gv-head"><h2>${g.s2.h} <span class="m">${g.s2.h2}</span></h2></div>
<ol class="gv-three">
${each(g.s2.steps, ([when, t, p, lines]) => `<li class="gv-st"><p class="gv-when">${when}</p><h3>${t}</h3><p>${p}</p><ul>${lines.map(x => `<li>${GV_OK}<span>${x}</span></li>`).join("")}</ul></li>`)}
</ol>
</div></section>`,
    services: `<section class="gv-sec" id="${id("services")}"><div class="gv-w">
<div class="gv-head"><h2>${s.h} <span class="m">${s.h2}</span></h2>${ctas("how")}</div>
<div class="gv-bots">
${each(s.items, ([k, t, p]) => `<div class="gv-bot"><span class="gv-tile"><img src="/img/gov/svc-${k}.webp" alt="" width="320" height="320" loading="lazy" decoding="async"></span><div><h3>${t}</h3><p>${p}</p></div></div>`)}
</div>
</div></section>`,
    roles: `<section class="gv-sec"><div class="gv-w">
<div class="gv-head"><h2>${r.h} <span class="m">${r.h2}</span></h2></div>
<div class="gv-roles">
${each(r.items, ([k, who, t, p, lines, lt, to]) => `<div class="gv-role"><img src="/img/gov/role-${k}.webp" alt="" width="320" height="320" loading="lazy" decoding="async"><p class="gv-when">${who}</p><h3>${t}</h3><p>${p}</p><ul>${lines.map(x => `<li>${GV_OK}<span>${x}</span></li>`).join("")}</ul><a class="gv-link" href="#${id(to)}">${lt}${GV_GO}</a></div>`)}
</div>
</div></section>`,
    security: `<section class="gv-sec" id="${id("security")}"><div class="gv-w gv-split">
<div class="gv-split-h"><h2>${g.sec.h} <span class="m">${g.sec.h2}</span></h2><div class="gv-ctas"><a class="gv-btn gv-ghost" href="/trust">${g.sec.btn}</a><a class="gv-btn gv-ghost" href="/ai.html">${g.sec.btn2}</a></div></div>
<div>
<div class="gv-tblw"><table class="gv-tbl"><thead><tr><th scope="col">${g.sec.cols[0]}</th><th scope="col">${g.sec.cols[1]}</th></tr></thead><tbody>
${each(g.sec.rows, ([c, on]) => `<tr><td>${c}</td><td class="${on ? "on" : "off"}">${on ? `${GV_OK}${g.sec.on}` : g.sec.off}</td></tr>`)}
</tbody></table></div>
<p class="gv-note">${g.sec.note}</p>
</div>
</div></section>`,
    quotes: `<section class="gv-sec"><div class="gv-w">
<div class="gv-head"><h2>${g.q.h} <span class="m">${g.q.h2}</span></h2><p class="gv-sub">${g.q.p}</p></div>
<div class="gv-quotes">
${each(GOV_FULL ? GOV_Q.map((_, i) => i) : GOV_Q_SHORT, quote)}
</div>
</div></section>`,
    faq: `<section class="gv-sec" id="${id("faq")}"><div class="gv-w gv-split">
<div class="gv-split-h"><h2>${g.faq.h}</h2></div>
<div>
${each(govFaq(l), ([gh, qs]) => `<div class="gv-faq-g">${gh ? `<h3>${gh}</h3>` : ""}${qs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`)}
</div>
</div></section>`,
    form: `<section class="gv-sec" id="${id("pilot")}"><div class="gv-w gv-formw">
<div class="gv-form-tx"><h2>${g.form.h}</h2><p>${g.form.p}</p><ul class="gv-next">${g.form.next.map(x => `<li>${GV_OK}<span>${x}</span></li>`).join("")}</ul><p class="gv-note">${g.form.alt}</p></div>
<form class="gv-form" data-gov-form novalidate data-sending="${g.msg.sending}" data-ok="${g.msg.ok}" data-err="${g.msg.err}" data-bad="${g.msg.bad}">
<div class="gv-fields">
${field("first", "text", "given-name", 1)}
${field("last", "text", "family-name", 1)}
${GOV_FULL ? field("title", "text", "organization-title", 0) + "\n" : ""}${field("agency", "text", "organization", 1)}
${field("email", "email", "email", 1)}
${GOV_FULL ? field("phone", "tel", "tel", 0) + "\n" : ""}${field("place", "text", "address-level2", 0, 1)}
</div>${GOV_FULL ? `
<fieldset><legend>${g.permitL}</legend>${opts("permit", "radio", g.permits, "restaurants", "c1")}</fieldset>
<fieldset><legend>${g.volL}</legend>${opts("volume", "radio", g.vols, null, "c4")}</fieldset>
<fieldset><legend>${g.langL}</legend>${opts("langs", "checkbox", g.langs, null, "c3")}</fieldset>` : ""}
<label class="gv-full"><span>${g.f.note} <small>(${g.f.opt})</small></span><textarea name="note" rows="3" maxlength="2000"></textarea></label>
<p class="gv-note">${g.consent}</p>
<div class="gv-send"><button class="gv-btn" type="submit">${g.submit}</button><p class="gv-status" role="status" aria-live="polite"></p></div>
</form>
</div></section>`,
    end: `<section class="gv-end"><div class="gv-w">
<h2><span class="m">${g.end.h}</span> ${g.end.h2}</h2>
<div class="gv-ctas"><a class="gv-btn" href="#${id("pilot")}">${g.cta}</a><a class="gv-btn gv-ghost" href="mailto:support@placetta.com?subject=Government%20pilot">${g.end.mail}</a></div>
</div></section>`,
  };
  return (GOV_FULL ? ["hero", "answers", "how", "why", "offer", "buy", "steps", "services", "roles", "security", "quotes", "faq", "form", "end"] : GOV_SHORT).map(k => k === "whybuy" ? sec.why.replace(/<\/section>$/, buyIn.replace('class="gv-w gv-buyw"', `class="gv-w gv-buyw" id="${id("buy")}"`) + "</section>") : sec[k]).join("\n");
};
infoPage({
  file: "site/government.html", path: "/government.html", title: "AI services for permit offices", titleZh: "面向许可部门的 AI 服务", type: "WebPage",
  desc: "Placetta for government: AI services for permit offices. Complete applications before they're filed, answers in the applicant's language, a Monday report for your team, and a 90-day pilot priced on results.",
  en: govBody("en"), zh: govBody("zh"), wide: true,
  headExtra: `\n<link rel="stylesheet" href="/government.css">\n<link rel="preload" as="image" href="/img/gov/restaurant.webp" imagesrcset="/img/gov/restaurant-560.webp 560w, /img/gov/restaurant.webp 1120w" imagesizes="(min-width: 1024px) 50vw, (min-width: 600px) 560px, 100vw" type="image/webp" fetchpriority="high">\n<script src="/government.js" defer></script>\n`,
  extraLd: [{ "@context": "https://schema.org", "@type": "FAQPage", "@id": ORIGIN + "/government.html#faq", mainEntity: govFaq("en").flatMap(([, qs]) => qs).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }],
});

/* ------------------------------------------------------------ sponsors (site/sponsor.html)
   The founder, 2026-12-18: "add a sponsor clickable for potential sponsors interested in sponsoring". Every guide's
   "Sponsored by" strip ends with "Become a sponsor", which opens this page (scripts/build-guides.mts, BECOME). Sold the
   way the founder sells (the dream: the brand an owner sees the day they open), built like the government page, and
   honest the way the site is: every figure is counted from the guides as built, never typed; there are no reader
   numbers on it, because none are on record; no price, because none is set: a sponsor gets a written quote. A request
   is kept in plan_requests, source "sponsor" (site/sponsor.js). */
const SP_PAGES = readdirSync("site/sitemaps").filter(f => /^guides-.*\.xml$/.test(f)).reduce((n, f) => n + (readFileSync("site/sitemaps/" + f, "utf8").match(/<loc>/g) || []).length, 0);
const SP_LANGS = { en: ["English", "Chinese", "German", "French", "Greek", "Italian", "Spanish"], zh: ["英语", "中文", "德语", "法语", "希腊语", "意大利语", "西班牙语"] };
const spBody = l => {
  const zh = l === "zh", id = k => `${k}-${l}`, n = Math.floor(SP_PAGES / 1000) * 1000;
  const chev = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 3.5l4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const tick = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const t = zh ? {
    eye: "赞助快哉", h1: "让开店的人，在开业那天看到你的品牌",
    lead: `快哉的免费指南，把在 ${cov.cities} 个城市开店需要的每一张执照和许可讲清楚，${SP_LANGS.zh.length} 种语言。赞助方出现在每一份指南上，就在店主要找的答案旁边。`,
    email: "工作邮箱", ph: "you@company.com", cta: "成为赞助方", more: "看看你的品牌出现在哪里", add: "补充公司信息",
    proof: [`出现在 ${n.toLocaleString("en-US")} 多个指南页面`, SP_LANGS.zh.join("、"), "每个链接都按搜索引擎要求标为赞助"],
    sending: "正在发送…", ok: "谢谢，我们会通过邮件发来书面报价。", err: "没有发送成功，请发邮件至 support@placetta.com。", bad: "请填写上面的信息。",
    fig: { k: "纽约指南", t: "在纽约开一家奶茶店", m: "每一张执照、许可和登记，按办理顺序排列", by: "赞助方", you: "你的品牌", cap: "你的标志出现的位置：指南首页的顶部，和每一份指南的底部。" },
    ans: [["谁在读", "准备开业的店主。", "餐厅、咖啡馆、美容院和零售店的老板，加盟团队，以及从海外进入美国的公司。他们在签租约、买设备前的那几周读这些指南。"],
      ["出现在哪里", "每一份指南，每一种语言。", "指南首页顶部和每一页底部的“赞助方”一栏，放你的标志和网站链接。"],
      ["什么不变", "指南的内容由我们决定。", "赞助方不能改变指南的任何内容。每一条事实都来自政府机构自己的网页。"]],
    howH: "怎么开始。", howM: "一封邮件，一份书面报价。",
    steps: [["告诉我们你想触达谁", "城市、行业、语言，或者全部指南。"], ["收到书面报价", "写明你的标志会出现的页面和期限。"], ["发来你的标志", "SVG 或 PNG，我们审核后上线。"], ["上线", "下一次更新指南时，你的标志就出现在每个页面上。"]],
    faqH: "常见问题",
    faq: [["赞助链接怎么标注？", "页面上写着“赞助方”，代码里按 Google 和 Bing 的要求标为 rel=\"sponsored\"。"],
      ["赞助方能改变指南的内容吗？", "不能。指南说什么由编辑政策决定，每一条都来自机构自己的网页。赞助不改变任何一页的内容。"],
      ["费用是多少？", "取决于期限和出现的范围。我们会通过邮件回复书面报价。"],
      ["谁可以赞助？", "店主开店和经营时会用到的产品和服务：支付、银行、保险、设备、软件、物流等。每个赞助方上线前我们都会审核，会误导店主的一律不接。"]],
    formH: "成为赞助方", formP: "介绍一下你的公司和想触达的人。我们会通过邮件回复书面报价。",
    next: ["书面报价，通过邮件发送", "你的标志会出现的页面", "一个联系人，从报价到上线"],
    f: { first: "名", last: "姓", co: "公司", em: "工作邮箱", web: "网站", reach: "想触达谁", opt: "选填" },
    consent: "这些信息只用于回复赞助事宜，我们绝不出售。", guides: "看看指南", editorial: "编辑政策",
  } : {
    eye: "Sponsor Placetta", h1: "Be the name a business sees the day it opens",
    lead: `Placetta's free guides show owners every license and permit for opening a business in ${cov.cities} cities, in ${SP_LANGS.en.length} languages. Sponsors appear on every guide, beside the answer the owner came for.`,
    email: "Work email", ph: "you@company.com", cta: "Become a sponsor", more: "See where your brand appears", add: "Add your company's details",
    proof: [`On more than ${n.toLocaleString("en-US")} guide pages`, `In ${SP_LANGS.en.slice(0, -1).join(", ")} and ${SP_LANGS.en.at(-1)}`, "Every link marked sponsored, as search engines ask"],
    sending: "Sending…", ok: "Thank you. We'll email you a written quote.", err: "That didn't go through. Please email support@placetta.com.", bad: "Please complete the fields above.",
    fig: { k: "New York City guides", t: "Open a milk tea shop in New York City", m: "Every license, permit and registration, in the order they run", by: "Sponsored by", you: "Your brand", cap: "Where your logo appears: the top of the guides' front page and the foot of every guide." },
    ans: [["Who reads them", "Owners about to open.", "Restaurant, café, salon and shop owners, franchise teams, and companies entering the US from abroad, in the weeks before they sign a lease and buy equipment."],
      ["Where you appear", "On every guide, in every language.", "The “Sponsored by” strip at the top of the guides' front page and the foot of every guide, with your logo and a link to your site."],
      ["What stays ours", "What the guides say.", "Sponsors never change a word of a guide. Every fact comes from the agency's own page."]],
    howH: "How it starts.", howM: "One email, one written quote.",
    steps: [["Tell us who you want to reach", "Cities, kinds of business, languages, or every guide."], ["Get a written quote", "The pages your logo would appear on, and for how long."], ["Send your logo", "SVG or PNG. We review every sponsor before it goes up."], ["Go live", "Your logo appears on every page with the next update to the guides."]],
    faqH: "FAQ",
    faq: [["How are sponsored links marked?", "The strip says “Sponsored by”, and every link in it carries rel=\"sponsored\", as Google and Bing ask."],
      ["Can a sponsor change what a guide says?", "No. The editorial policy decides what a guide says, and every fact comes from the agency's own page. Sponsoring changes nothing on any page but the strip."],
      ["What does it cost?", "It depends on how long and where your logo appears. We reply with a written quote by email."],
      ["Who can sponsor?", "Companies whose products owners use to open and run a business: payments, banking, insurance, equipment, software, logistics and more. We review every sponsor before its logo goes up and decline any that would mislead an owner."]],
    formH: "Become a sponsor", formP: "Tell us about your company and who you want to reach. We'll reply with a written quote by email.",
    next: ["A written quote, by email", "The pages your logo would appear on", "One person from quote to launch"],
    f: { first: "First name", last: "Last name", co: "Company", em: "Work email", web: "Website", reach: "Who do you want to reach?", opt: "optional" },
    consent: "We'll only use this to reply about sponsoring. We never sell it.", guides: "See the guides", editorial: "Editorial policy",
  };
  const st = `data-sending="${esc(t.sending)}" data-ok="${esc(t.ok)}" data-err="${esc(t.err)}" data-bad="${esc(t.bad)}"`;
  return `<section class="gv-hero"><div class="gv-w gv-hero-in">
<div class="gv-hero-tx">
<p class="gv-eye">${t.eye}</p>
<h1>${t.h1}</h1>
<p class="gv-lead">${t.lead}</p>
<form class="gv-quick" data-sp-quick novalidate ${st}><label><span class="gv-sr">${t.email}</span><input name="email" type="email" autocomplete="email" inputmode="email" placeholder="${t.ph}" required></label><button class="gv-btn" type="submit">${t.cta}</button><p class="gv-status" role="status" aria-live="polite"></p></form>
<p class="gv-also"><a class="gv-link" href="#${id("where")}">${t.more}${chev}</a><a class="gv-link" href="#${id("sponsor")}" data-sp-more hidden>${t.add}${chev}</a></p>
<ul class="gv-proof">${t.proof.map(x => `<li>${tick}<span>${x}</span></li>`).join("")}</ul>
</div>
<figure class="gv-art sp-art"><div class="sp-card" aria-hidden="true"><p class="sp-k">${t.fig.k}</p><p class="sp-t">${t.fig.t}</p><p class="sp-m">${t.fig.m}</p><div class="sp-strip"><span>${t.fig.by}</span><span class="sp-slot">${t.fig.you}</span></div></div><figcaption>${t.fig.cap}</figcaption></figure>
</div></section>
<section class="gv-sec gv-answers" id="${id("where")}"><div class="gv-w">
<ul class="gv-ans">
${t.ans.map(([w, h, p]) => `<li class="gv-an"><p class="gv-when">${w}</p><h2>${h}</h2><p>${p}</p></li>`).join("\n")}
</ul>
<p class="gv-also gv-why-more"><a class="gv-link" href="/guides/${zh ? "zh/" : ""}">${t.guides}${chev}</a><a class="gv-link" href="/editorial.html">${t.editorial}${chev}</a></p>
</div></section>
<section class="gv-sec"><div class="gv-w">
<div class="gv-head"><h2>${t.howH} <span class="m">${t.howM}</span></h2></div>
<ol class="gv-reasons sp-steps">
${t.steps.map(([h, p], i) => `<li><p class="sp-n">${i + 1}</p><h3>${h}</h3><p>${p}</p></li>`).join("\n")}
</ol>
</div></section>
<section class="gv-sec" id="${id("faq")}"><div class="gv-w gv-split">
<div class="gv-split-h"><h2>${t.faqH}</h2></div>
<div>
<div class="gv-faq-g">${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${esc(a)}</p></details>`).join("")}</div>
</div>
</div></section>
<section class="gv-sec" id="${id("sponsor")}"><div class="gv-w gv-formw">
<div class="gv-form-tx"><h2>${t.formH}</h2><p>${t.formP}</p><ul class="gv-next">${t.next.map(x => `<li>${tick}<span>${x}</span></li>`).join("")}</ul></div>
<form class="gv-form" data-sp-form novalidate ${st}>
<div class="gv-fields">
<label><span>${t.f.first}</span><input name="first" type="text" autocomplete="given-name" required></label>
<label><span>${t.f.last}</span><input name="last" type="text" autocomplete="family-name" required></label>
<label><span>${t.f.co}</span><input name="company" type="text" autocomplete="organization" required></label>
<label><span>${t.f.em}</span><input name="email" type="email" autocomplete="email" required></label>
<label class="gv-full"><span>${t.f.web} <small>(${t.f.opt})</small></span><input name="website" type="url" autocomplete="url" inputmode="url" placeholder="https://"></label>
</div>
<label class="gv-full"><span>${t.f.reach} <small>(${t.f.opt})</small></span><textarea name="note" rows="3" maxlength="2000"></textarea></label>
<p class="gv-note">${t.consent}</p>
<div class="gv-send"><button class="gv-btn" type="submit">${t.cta}</button><p class="gv-status" role="status" aria-live="polite"></p></div>
</form>
</div></section>`;
};
infoPage({
  file: "site/sponsor.html", path: "/sponsor.html", title: "Sponsor Placetta's license guides", titleZh: "赞助快哉的开店许可指南", type: "WebPage",
  desc: `Put your brand on Placetta's free license guides: every permit for opening a business in ${cov.cities} cities, in ${SP_LANGS.en.length} languages, read by owners in the weeks before they open. Sponsors never change what a guide says.`,
  en: spBody("en"), zh: spBody("zh"), wide: true,
  headExtra: `\n<link rel="stylesheet" href="/government.css">\n<link rel="stylesheet" href="/sponsor.css">\n<script src="/sponsor.js" defer></script>\n`,
});

/* ------------------------------------------------------------ visas for travellers (site/visas.html)
   The founder, 2026-12-16: "make a new page visas still under placetta but we can sell to tourists", then "Make it look
   exceptional like anthropic.com, airbnb.com and ivisa.com and sunday.ai and bfl.ai. Maximize conversions."
   What each lent (read 2026-12-16, docs/COMPARE-ALL.md): iVisa's funnel (passport and destination first, proof beside
   the button, do-it-yourself against the service, three steps, the line that says it is not a government); Airbnb's
   search pill and its small 3D pictures; sunday's one large line over one large picture; bfl's working product inside
   the picture and its row of large figures; Anthropic's paper, serif and restraint, which the site already wears.
   Every answer the page gives comes from site/data/visas.json, which scripts/visa-site.mjs writes from the visa library
   (src/visas): only routes whose own sentence was seen on the government's page within the proof window. What the page
   promises is what is true today (docs/VISAS.md): Odelia finds the route at the source and prepares the application;
   the traveller submits it on the government's own portal and pays the government; nobody can promise a visa. No price
   is printed: none has been set for travellers. Every figure is counted from the data or already published on the
   About page, never typed here: a claim with no record behind it (an approval rate, a count of clients) waits for one.
   The pass and its words are site/visas.js's, run here for the example the page opens on and in the browser for every
   answer after.
   A request adds a row to public.plan_requests (source "visas"). Styles: site/government.css, then site/visas.css. */
const VISA_DATA = JSON.parse(readFileSync("site/data/visas.json", "utf8"));
const VISA_JS = {}; runInNewContext(readFileSync("site/visas.js", "utf8"), VISA_JS);
const VISA_HOSTS = new Set(VISA_DATA.places.flatMap(p => p.routes.map(r => r.host)));
const visaPlace = c => VISA_DATA.places.find(p => p.code === c);
/* The visas somebody may already have (src/visas/need.ts VISAS_HELD, HELD_RULES): what one opens besides its own country, for everyone and
   for some passports; and several of them named in one breath, for a country's own page. */
const HELD = VISA_DATA.need.held, heldPlace = (c, l) => { const n = VISA_DATA.places.find(p => p.code === c).name; return l === "zh" ? n[1] : VISA_JS.__visaThe(n[0]); };
const listOf = (xs, l, or) => l === "zh" ? xs.join("、") : xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${or} ${xs[xs.length - 1]}`;
const HELD_OPENS = (v, l) => { const all = Object.entries(HELD.by).flatMap(([c, rs]) => rs.filter(h => h[0].includes(v)).map(h => [c, h]));
  const free = all.filter(([, h]) => !h[6]).map(([c]) => heldPlace(c, l)), some = all.filter(([, h]) => h[6]).map(([c, h]) => l === "zh" ? `${heldPlace(c, l)}（限${h[6].map(x => VISA_DATA.passports.find(p => p[0] === x)[2]).join("、")}护照）` : `${heldPlace(c, l)} on a ${h[6].map(x => ({ CN: "Chinese", IN: "Indian" })[x] || x).join(" or ")} passport`);
  return l === "zh" ? [...free, ...some].join("、") : free.join(", ") + (some.length ? ", and " + some.join(", ") : ""); };
const heldNames = (by, l) => { const short = by.filter(v => v !== "US").map(v => HELD.v[v][l === "zh" ? 1 : 0].replace(/ visa$|签证$/, "")), us = by.includes("US") ? HELD.v.US[l === "zh" ? 3 : 2] : "";
  return !short.length ? us : l === "zh" ? `${us ? us + "，或" : ""}${short.join("、")}签证` : `${us ? us + ", or your " : ""}${listOf(short, l, "or")} visa`; };
const HELD_LINKS = ["US", "SCH", "GB", "CA", "JP"].map(v => [v, `/visas/with-a-${HELD.v[v][0].toLowerCase().replace(/ /g, "-")}`]);   // each has a page of its own (visaHeldPage)
const heldSay = (h, by, l) => h[l === "zh" ? 2 : 1].replace("{v}", heldNames(by, l));
const visaSlug = p => p.name[0].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const visaFlag = c => `/img/flags/s/${c === "MAC" ? "mo" : c.toLowerCase()}.webp`;
const visaHas = list => list.filter(c => visaPlace(Array.isArray(c) ? c[0] : c));
// where the shortcuts under the search go: for a Chinese reader, where Chinese travellers go most (src/visas/world.ts)
const VISA_CHIPS = { en: visaHas(["JP", "VN", "FR", "US", "TR", "IN"]), zh: visaHas(["JP", "TH", "VN", "SG", "MY", "FR"]) };
// the pictures and tints of eight places, for the page after a purchase (site/visas-thanks.js)
const VISA_TILES = visaHas([["JP", "d-jp", "#F6E7E1"], ["VN", "d-vn", "#E4EDDF"], ["FR", "d-fr", "#ECE8F3"], ["US", "d-us", "#DFEEEA"], ["TR", "d-tr", "#F3EBDA"], ["ID", "d-id", "#DEE9F4"], ["EG", "d-eg", "#F5E9D8"], ["IN", "d-in", "#F8E8DA"]]);
const VISA_STRIP = [...new Map(visaHas(["JP", "VN", "FR", "US", "TR", "ID", "IN", "EG", "KE", "SG", "MY", "TH", "BR", "MX", "LK", "KH", "AU", "GB", "CA", "NZ"])
  .map(c => [visaPlace(c).routes[0].host, c])).entries()].map(([host, c]) => [c, host]);
const VISA = {
  en: {
    eye: "Placetta Visas", h1: "Your visa, ready before your bags are",
    lead: "See whether your passport needs a visa, and which one, from the government's own page. Odelia prepares it for you.",
    fine: "Placetta is a private company, not a government agency. You apply on the government's own site, and you can always do that yourself.",
    example: { to: "VN" },
    pick: { from: "Passport", fromPh: "Your passport", to: "Going to", toPh: "Where to?", btn: "Check my visa", try: "Popular destinations" },
    proof: { h: "Every answer shows its source.", h2: "Nothing is guessed.", hosts: n => `Read on ${n} official sites, these among them`,
      nums: [[String(VISA_DATA.countries), "countries checked at the source, and read again every night"],
        [String(VISA_DATA.countries + VISA_DATA.more.length), "destinations: first whether your passport needs a visa at all, then what it takes"],
        ["31,000+", `businesses the team has worked with since 2016. <a href="/about">About us</a>`],
        ["0", "passport numbers asked for. You type yours on the government's own site"]] },
    places: { h: "See where you can go.", h2: "Then add your friends.", p: "Green needs no visa. Tap a country, or add a friend's passport to see where you can both go.", all: n => `All ${n} countries` },
    how: { h: "Three steps.", h2: "One of them is yours.", step: n => `Step ${n}`, rows: [
      ["step-map", "Say where you're going", "Your passport and your destination. The page says first whether you need a visa at all."],
      ["step-source", "Odelia reads the source and prepares it", "She finds the visa that fits on the government's own page and prepares the application from what you told her."],
      ["step-pen", "You approve and send", "You check it, add your passport number yourself, and submit on the government's own site. The fee goes straight to the government."]] },
    cmp: { h: "You can do this yourself.", h2: "Here is what Odelia takes off your hands.", a: "On your own", b: "With Odelia",
      diy: ["Find the real government site among the look-alikes", "Work out which visa fits your passport and your trip", "Read the rules in a language that may not be yours", "Fill in every field yourself"],
      odelia: ["The official application, never a look-alike", "The visa that fits, with the sentence that says so", "Explained in English or Chinese", "Your application prepared for you to check"] },
    faq: { h: "Questions travellers ask", groups: [["", [
      ["Do I need a visa at all?", "Choose your passport and your destination and the page says so first, before any price. Where a government publishes its own list of who needs none, the answer comes from that list. Everywhere else it comes from a public record of entry rules, used only where it said the same in January 2025 and in December 2026, with a link to the government's page. Where a rule moved lately, Odelia reads it for you, free."],
      ["I already have a US visa, a green card or a Schengen visa. Do I still need another one?", `Often not. A US visa or green card also opens ${HELD_OPENS("US", "en")}. A Schengen visa covers the 29 Schengen countries, and ${HELD_OPENS("SCH", "en")}. UK, Canadian, Japanese, Australian and Irish visas open some of these too. Each government sets its own condition, such as a visa that allows several entries, and the page shows it in that government's own words before any price.`],
      ["Is Placetta a government site?", "No. Placetta is a private company. Odelia works from each government's own pages and links you to them, and the visa is always applied for on the government's own site."],
      ["Which countries can I go to?", `Every country. ${VISA_DATA.countries} are checked against the government's own page and read again every night. For the other ${VISA_DATA.more.length}, Odelia reads that government's rule for your passport when you order, and if you don't need a visa your fee comes back in full.`],
      ["Do you submit the application for me?", "Not today. Odelia prepares your answers and you submit them on the government's portal. We'll say so here when that changes."],
      ["Can you promise I'll get the visa?", "No one can. The government decides every application. What we can do is get the right form filled correctly."],
      ["What does it cost?", "Checking is free. Each destination has its own price, shown before you pay: $29 for a travel authorization, $39 to $49 for an eVisa, $99 to $119 for an embassy or consulate visa, ready in 2 business days; next business day for more. The government's fee is paid to the government, and we show it when its page states one. If Odelia can't prepare it, your fee comes back in full."],
      ["How do I pay?", "With one button. It opens Stripe's secure payment page, where Apple Pay, Google Pay, Link or any card pays. We ask for nothing but your trip: no account, no forms, and never your passport number. The page shows the day your application will be ready before you pay."],
      ["What happens to my passport details?", "You type your passport number on the government's site yourself. Placetta never asks for it."],
      ["Does it work for the UK, Canada, Australia, New Zealand and the United States?", "The first four restrict who may give immigration advice for pay, and in California, where Placetta is based, paid help with a US immigration form needs a bonded consultant. For these five we show you the government's own page and charge nothing."],
      ["Is there anywhere you can't help?", "Cuba, Iran and North Korea, as the destination or the passport: United States embargoes cover them, as read from the Treasury's OFAC page."]]]] },
    end: { h: "The trip is the fun part.", h2: "Leave the form to Odelia.", cta: "Check my visa" },
  },
  zh: {
    eye: "快哉签证", h1: "行李还没收好，<span class=\"keep\">签证材料已经备齐</span>",
    lead: "先看你的护照要不要签证、要哪一种，依据来自该国政府官网，Odelia 替你准备好。",
    fine: "快哉是一家私营公司，不是政府机构。签证在该国政府的官方网站申请，你也可以随时自行办理。",
    example: { to: "TH", from: "CN" },
    pick: { from: "护照", fromPh: "选择护照", to: "目的地", toPh: "去哪里？", btn: "查签证", try: "热门目的地" },
    proof: { h: "每个答案都附官方原文。", h2: "从不凭猜测。", hosts: n => `答案来自 ${n} 个官方网站，以下是其中一部分`,
      nums: [[String(VISA_DATA.countries), "个国家已按官方来源核对，每晚重新核对"],
        [String(VISA_DATA.countries + VISA_DATA.more.length), "个目的地：先告诉你这本护照要不要签证，再说怎么办"],
        ["31,000+", `家企业：团队自 2016 年以来服务过的数量。<a href="/about">关于我们</a>`],
        ["0", "我们索要护照号码的次数。号码由你自己在政府网站填写"]] },
    places: { h: "看看你能去哪。", h2: "再加上你的朋友。", p: "绿色的地方免签。点选一个国家，或加上朋友的护照，看看你们都能去哪。", all: n => `全部 ${n} 个国家` },
    how: { h: "三步完成。", h2: "只有一步需要你。", step: n => `第 ${n} 步`, rows: [
      ["step-map", "告诉她你要去哪里", "选好护照和目的地，页面先告诉你到底要不要签证。"],
      ["step-source", "Odelia 查阅官方原文并准备材料", "她在该国政府的官方页面找到适合你的签证，并根据你提供的信息准备好申请表。"],
      ["step-pen", "你确认并提交", "你核对一遍，自己填上护照号码，在该国政府的官方网站提交。费用直接付给政府。"]] },
    cmp: { h: "你当然可以自己办。", h2: "这些事，Odelia 替你省掉。", a: "自己办", b: "交给 Odelia",
      diy: ["在众多仿冒网站中找到真正的政府官网", "弄清哪种签证适合你的护照和行程", "阅读可能不是你母语的规定", "每一栏都自己填"],
      odelia: ["只用官方申请入口，绝不是仿冒网站", "适合你的签证，并附上原文依据", "用中文或英文讲清楚", "申请材料替你准备好，等你核对"] },
    faq: { h: "旅客常问的问题", groups: [["", [
      ["我到底要不要签证？", "选好护照和目的地，页面会先告诉你，然后才有价格。政府公布了免签名单的，依据就是那份名单；其他地方依据公开的入境规定记录，且只采用 2025 年 1 月与 2026 年 12 月两次一致的内容，并附上政府官方页面的链接。规定最近有变化的，由 Odelia 免费替你查阅。"],
      ["我已有美国签证、绿卡或申根签证，还需要另办签证吗？", `往往不用。美国签证或绿卡还能去${HELD_OPENS("US", "zh")}。申根签证可以去 29 个申根国家，还能去${HELD_OPENS("SCH", "zh")}。英国、加拿大、日本、澳大利亚和爱尔兰签证也能去其中一些地方。各国条件不同，例如须为可多次入境的签证；页面会在显示价格之前，引用该国政府的原文说明。`],
      ["快哉是政府网站吗？", "不是。快哉是一家私营公司。Odelia 依据各国政府的官方页面工作并附上链接，签证始终在该国政府的官方网站申请。"],
      ["可以去哪些国家？", `所有国家。其中 ${VISA_DATA.countries} 个已按政府官方页面核对，并且每晚重新核对。其余 ${VISA_DATA.more.length} 个，Odelia 会在你下单时查阅该国政府针对你护照的规定；如果你不需要签证，服务费全额退还。`],
      ["你们替我提交申请吗？", "目前不替。Odelia 为你准备好答案，由你在政府的官方系统提交。以后有变化，我们会在这里说明。"],
      ["能保证我拿到签证吗？", "谁也不能保证。每份申请都由政府决定。我们能做的是把正确的表格填对。"],
      ["费用是多少？", "查询免费。每个目的地有自己的价格，付款前即可看到：电子旅行许可 29 美元，电子签证 39 至 49 美元，使领馆签证 99 至 119 美元，2 个工作日内备好；加急下一个工作日备好，另计。政府收费直接付给政府，官方页面写明金额时我们会显示。如果 Odelia 无法准备，服务费全额退还。"],
      ["怎么付款？", "只需点一个按钮。它会打开 Stripe 的安全付款页面，可用 Apple Pay、Google Pay、Link 或任意银行卡支付。我们只需要知道你的行程：不用注册账号，不用填表，也从不索要护照号码。付款前，页面会显示申请备好的日期。"],
      ["我的护照信息怎么处理？", "护照号码由你自己在政府网站填写。快哉从不索要。"],
      ["英国、加拿大、澳大利亚、新西兰和美国可以办吗？", "前四个国家限制谁可以有偿提供移民咨询；快哉位于加利福尼亚州，在当地有偿协助美国移民表格须由缴纳保证金的顾问办理。对这五个国家，我们只为你指向政府的官方页面，不收任何费用。"],
      ["有没有办不了的地方？", "古巴、伊朗和朝鲜，无论作为目的地还是护照国：美国的全面禁运涵盖这些地方，以美国财政部 OFAC 页面为准。"]]]] },
    end: { h: "旅行本身才是乐趣。", h2: "表格交给 Odelia。", cta: "查签证" },
  },
};
const VZ_NO = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4.5 4.5l7 7m0-7l-7 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
/* The globe and everything around it (site/globe.js, site/world.js, site/world.css), on /visas under the search and at the
   top of /together. It is published filled in for the passport most readers of that language hold, by the same rule the
   browser uses (site/visas.js WAY), so it says something before any script runs and nothing jumps when one does. */
const WORLD = {
  en: { first: "US", you: "You", add: "Add a friend", kinds: { free: "No visa", easy: "Online or on arrival", first: "Visa first" }, n: "places you can enter with no visa", show: "Show on the globe",
    invite: "Invite friends", pic: "Save the picture", note: "Entry rules for a short visit, not travel advice.", come: ["A friend is planning a trip with you", "Add your passport to see where all of you can go.", "Add me", "I have a visa"], globe: n => `A globe. ${n} places in green need no visa. The list under it says the same.`, rest: (n, shut) => `${n} more have no settled record yet. Pick one and Odelia reads its rule.${shut ? ` Not open to this passport: ${shut}.` : ""}` },
  zh: { first: "CN", you: "你", add: "加上朋友", kinds: { free: "免签", easy: "在线或落地办理", first: "先办签证" }, n: "个地方，你免签就能去", show: "在地球仪上显示",
    invite: "邀请朋友", pic: "保存图片", note: "这里说的是短期访问的入境规定，不是旅行安全建议。", come: ["朋友想和你一起旅行", "加上你的护照，看看大家都能去哪。", "加入", "我有签证"], globe: n => `地球仪，绿色的 ${n} 个地方免签，下方列表内容相同。`, rest: (n, shut) => `另有 ${n} 个地方的规定尚无定论，选中后由 Odelia 查阅。${shut ? `不接受这本护照入境的地方：${shut} 个。` : ""}` },
};
const WORLD_TINT = ["#F6E7E1", "#E4EDDF", "#ECE8F3", "#DFEEEA", "#F3EBDA", "#DEE9F4", "#F5E9D8", "#F8E8DA"];
// the passports asked about a visa they may already have (site/world.js asksHas), so an invitation keeps room for it from the first moment
const heldWays = (who, has) => [...VISA_DATA.places, ...VISA_DATA.more.map(m => ({ code: m[0], routes: [], ...(m[3] ? { advise: [m[3], m[4], m[5]] } : {}) }))].map(p => VISA_JS.__visaWay(p, who, VISA_DATA.need, has));
const WORLD_HAS = VISA_DATA.passports.map(p => p[0]).filter(who => Object.keys(HELD.v).some(v => { const w = heldWays(who, "-" + v).filter(x => x.v); return w.length >= 8 || w.filter(x => !x.own).length >= 2; })).join(" ");
const heldFree = has => heldWays("CN", has).filter(w => w.k === "free").length;
const WORLD_FEW = { en: ["MX", "CA", "GB", "FR", "IT", "JP", "ES", "DE", "GR", "PT", "KR", "TH"], zh: ["TH", "SG", "MY", "AE", "MU", "MV", "RS", "GE", "MA", "PH", "BS", "FJ"] };
const worldBlock = (l, head, asked) => {
  const w = WORLD[l], i = l === "zh" ? 1 : 0, all = [...VISA_DATA.places, ...VISA_DATA.more.map(m => ({ code: m[0], name: [m[1], m[2]], routes: [], ...(m[3] ? { advise: [m[3], m[4], m[5]] } : {}) }))];
  const way = Object.fromEntries(all.map(p => [p.code, VISA_JS.__visaWay(p, w.first, VISA_DATA.need)])), of = k => all.filter(p => way[p.code].k === k), flag = (c, n) => `<img class="vz-flag" src="${visaFlag(c)}" alt="" width="${n}" height="${n * .75}" loading="lazy" decoding="async">`;
  const holder = VISA_DATA.passports.find(p => p[0] === w.first), 
    // a place's own picture, the small one, or its flag (site/visas-pick.js vzPic draws the same three)
    pic = c => { const k = c.toLowerCase(), has = f => existsSync(`site/img/visas/${f}-${k}.webp`), n = has("d") ? 256 : 96; return has("d") || has("i") ? `<img src="/img/visas/${has("d") ? "d" : "i"}-${k}.webp" alt="" width="${n}" height="${n}" loading="lazy" decoding="async">`
      : `<span class="vp-i vp-fl"><img src="${visaFlag(c)}" alt="" width="64" height="48" loading="lazy" decoding="async"></span>`; };
  const few = WORLD_FEW[l].map(c => all.find(p => p.code === c)).filter(p => p && way[p.code].k === "free").slice(0, 12);
  return `<div class="wd-in">
<div class="wd-head">${head}</div>
<div class="wd-come" data-come hidden>${w.come && asked ? `<p><b>${w.come[0]}</b><span>${w.come[1]}</span></p><div class="wd-j"><button type="button" class="wd-j-p" disabled aria-hidden="true"><span></span></button><button type="button" class="gv-btn" disabled>${w.come[2]}</button></div><div class="wd-j-us"><span class="wd-us"><svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg><span>${w.come[3]}</span></span></div>` : ""}</div>
<ul class="wd-people" data-people data-hscroll><li class="wd-p"><div class="wd-who"><span class="wd-face"><img src="/img/friends/fox.webp" alt="" width="72" height="72" decoding="async">${flag(w.first, 24)}</span><b>${w.you}</b><span class="wd-cc">${esc(holder[1 + i])}</span></div></li><li class="wd-p"><div class="wd-who wd-add"><span class="wd-face"><svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true"><rect x="8" y="8" width="56" height="56" rx="18" fill="none" stroke="currentColor" stroke-opacity=".34" stroke-width="1.6" stroke-dasharray="5 5"/><path d="M36 27v18M27 36h18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></span><b>${w.add}</b><span class="wd-cc"></span></div></li></ul>
<div class="wd-globe"><canvas data-globe width="620" height="620" role="img" aria-label="${w.globe(of("free").length)}"></canvas><p class="wd-tip" data-tip hidden></p><div class="wd-card" data-card hidden></div></div>
<p class="wd-num"><b data-n data-v="${of("free").length}">${of("free").length}</b><span data-n-t>${w.n}</span></p>
<div class="wd-kinds" data-kinds role="group" aria-label="${w.show}">${["free", "easy", "first"].map(k => `<button type="button" class="wd-k wd-k-${k}" data-kind="${k}" aria-pressed="${k === "free"}"><i aria-hidden="true"></i><span>${w.kinds[k]}</span><b>${of(k).length}</b></button>`).join("")}</div>
<div class="wd-do"><button type="button" class="gv-btn" data-invite>${w.invite}</button><button type="button" class="wd-2" data-pic>${w.pic}</button></div>
<p class="wd-say" data-say role="status" hidden></p>
</div>
<ul class="vz-places wd-rail" data-rail data-hscroll>
${few.map(p => `<li><a href="${visaPlace(p.code) ? "/visas/" + visaSlug(p) : "/visas.html?to=" + p.code.toLowerCase()}" data-at="${p.code}"><span class="vz-tile" style="--t:${WORLD_TINT[(p.code.charCodeAt(0) * 7 + p.code.charCodeAt(1)) % 8]}">${pic(p.code)}</span><span class="vz-pl"><b>${esc(p.name[i])}</b></span><span class="vz-pk">${esc(VISA_JS.__visaSay(way[p.code], i))}</span></a></li>`).join("\n")}
</ul>
<button type="button" class="wd-every" data-every hidden></button>
<p class="wd-note"><span data-rest>${w.rest(of("open").length, of("no").length)}</span> <span>${w.note}</span></p>
<p class="wd-note wd-else"><span>${l === "zh" ? "已经有签证？看看还能去哪：" : "Already have a visa? See where it lets you go:"}</span> ${HELD_LINKS.map(([v, href]) => `<a href="${href}">${l === "zh" ? HELD.v[v][1] : HELD.v[v][0]}</a>`).join(" ")}</p>`;
};
const visaBody = l => {
  const v = VISA[l], k = v.pick, id = s => `${s}-${l}`, i = l === "zh" ? 1 : 0;
  const by = (a, b) => a.localeCompare(b, i ? "zh-Hans-CN" : "en");
  const places = [...VISA_DATA.places].sort((a, b) => by(a.name[i], b.name[i]));
  // every destination on earth: the checked places and the rest, which Odelia checks when ordered
  const dests = [...VISA_DATA.places.map(p => ({ code: p.code, name: p.name })), ...VISA_DATA.more.map(m => ({ code: m[0], name: [m[1], m[2]] }))].sort((a, b) => by(a.name[i], b.name[i]));
  const passports = [...VISA_DATA.passports].sort((a, b) => by(a[1 + i], b[1 + i]));
  const opt = (code, name) => `<option value="${code}">${esc(name)}</option>`;
  // a Chinese reader's own passport first, then everyone's in order
  const first = i ? passports.filter(p => p[0] === "CN") : [];
  const flag = (c, n) => `<img class="vz-flag" src="${visaFlag(c)}" alt="" width="${n}" height="${n * .75}" loading="lazy" decoding="async">`;
  // the example the page opens on, drawn by the browser's own function so the two never differ
  const to = visaPlace(v.example.to), from = v.example.from && VISA_DATA.passports.find(p => p[0] === v.example.from), said = VISA_JS.__visaAnswer(to, v.example.from || "", VISA_DATA.need);
  const example = VISA_JS.__visaPass({ l: i, lang: l, example: true, from: from ? { code: from[0], name: from[1 + i] } : null, to: { code: to.code, name: to.name[i] }, ...said, r: said.r || null, also: said.also || null, depends: !!said.r && !said.r.only, advise: null }, VISA_JS.__visaWords[l]);
  const strip = VISA_STRIP.map(([c, host]) => `<li>${flag(c, 20)}<span>${esc(host)}</span></li>`).join("");
  return `<section class="vz-hero"><div class="gv-w vz-top">
<p class="vz-eye">${v.eye}</p>
<h1>${v.h1}</h1>
<p class="vz-lead">${v.lead}</p>
</div>
<div class="gv-w">
<div class="vz-sky" id="${id("check")}" data-visa data-l="${i}" data-example="${v.example.to}"${v.example.from ? ` data-example-from="${v.example.from}"` : ""} style="--vz-ink:url(#${id("vz-ink")})">
<picture class="vz-sky-bg"><source type="image/avif" srcset="/media/customers-sky.avif"><img src="/media/customers-sky.jpg" alt="" width="2000" height="833" decoding="async" fetchpriority="high"></picture>
<img class="vz-obj vz-plane" src="/img/visas/plane.webp" alt="" width="128" height="128" decoding="async">
<img class="vz-obj vz-bag" src="/img/visas/bag.webp" alt="" width="128" height="128" decoding="async">
<form class="vz-pill" data-pill novalidate role="search" aria-label="${k.btn}">
<label class="vz-seg"><span>${k.from}</span><select data-from name="from" required autocomplete="country"><option value="">${k.fromPh}</option>${[...first, ...passports.filter(p => !first.includes(p))].map(p => opt(p[0], p[1 + i])).join("")}</select></label>
<label class="vz-seg"><span>${k.to}</span><select data-to name="to" required><option value="">${k.toPh}</option>${dests.map(p => opt(p.code, p.name[i])).join("")}</select></label>
<button class="vz-find" type="submit">${k.btn}</button>
</form>
<div class="vz-try" data-hscroll role="group" aria-label="${k.try}">${VISA_CHIPS[l].map(c => `<button type="button" data-pick="${c}" aria-pressed="false">${flag(c, 24)}<span>${esc(visaPlace(c).name[i])}</span></button>`).join("")}</div>
<div class="vz-out" data-out aria-live="polite">${example}</div>
<svg class="vz-defs" width="0" height="0" aria-hidden="true" focusable="false"><filter id="${id("vz-ink")}" x="-6%" y="-12%" width="112%" height="124%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale=".9" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.5 0 0 0 1.72" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></svg>
</div>
<p class="vz-fine">${v.fine}</p>
</div></section>
<section class="gv-sec wd" id="${id("world")}" data-world data-l="${i}"><div class="gv-w">
${worldBlock(l, `<h2>${v.places.h} <span class="m">${v.places.h2}</span></h2><p class="gv-sub">${v.places.p}</p>`)}
<details class="vz-all"><summary>${v.places.all(dests.length)}</summary><ul>${dests.map(p => `<li><a href="#${id("check")}" data-pick="${p.code}">${esc(p.name[i])}</a></li>`).join("")}</ul></details>
</div></section>
<section class="gv-sec vz-sec-proof" id="${id("proof")}"><div class="gv-w">
<div class="gv-head"><h2>${v.proof.h} <span class="m">${v.proof.h2}</span></h2></div>
<ul class="vz-nums">${v.proof.nums.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join("")}</ul>
<p class="vz-hosts-h">${v.proof.hosts(VISA_HOSTS.size)}</p>
</div>
<div class="vz-hosts" translate="no" data-no-hant><div class="vz-hosts-in"><ul>${strip}</ul><ul aria-hidden="true">${strip}</ul></div></div>
</section>
<section class="gv-sec" id="${id("how")}"><div class="gv-w">
<div class="gv-head"><h2>${v.how.h} <span class="m">${v.how.h2}</span></h2></div>
<ol class="vz-steps">
${v.how.rows.map(([img, t, p], n) => `<li><img src="/img/visas/${img}.webp" alt="" width="256" height="256" loading="lazy" decoding="async"><p class="gv-when">${v.how.step(n + 1)}</p><h3>${t}</h3><p>${p}</p></li>`).join("\n")}
</ol>
</div></section>
<section class="gv-sec" id="${id("why")}"><div class="gv-w">
<div class="gv-head"><h2>${v.cmp.h} <span class="m">${v.cmp.h2}</span></h2></div>
<div class="vz-cmp">
<div class="vz-diy"><h3>${v.cmp.a}</h3><ul>${v.cmp.diy.map(x => `<li>${VZ_NO}<span>${x}</span></li>`).join("")}</ul></div>
<div class="vz-with"><h3>${v.cmp.b}</h3><ul>${v.cmp.odelia.map(x => `<li>${GV_OK}<span>${x}</span></li>`).join("")}</ul><a class="gv-btn" href="#${id("check")}">${k.btn}</a></div>
</div>
</div></section>
<section class="gv-sec" id="${id("faq")}"><div class="gv-w gv-split">
<div class="gv-split-h"><h2>${v.faq.h}</h2></div>
<div>
${v.faq.groups.map(([, qs]) => `<div class="gv-faq-g">${qs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`).join("\n")}
</div>
</div></section>
<section class="gv-sec" id="${id("every")}"><div class="gv-w">
<div class="gv-head"><h2>${l === "zh" ? "各目的地的签证规定" : "Visa rules for every destination"}</h2></div>
<details class="vz-all"><summary>${l === "zh" ? `全部 ${VISA_DATA.places.length} 个目的地` : `All ${VISA_DATA.places.length} destinations`}</summary><ul>${[...VISA_DATA.places].sort((a, b) => a.name[0].localeCompare(b.name[0])).map(p => `<li><a href="/visas/${visaSlug(p)}">${esc(p.name[l === "zh" ? 1 : 0])}</a></li>`).join("")}</ul></details>
</div></section>
<section class="gv-end"><div class="gv-w">
<h2><span class="m">${v.end.h}</span> ${v.end.h2}</h2>
<div class="gv-ctas"><a class="gv-btn" href="#${id("check")}">${v.end.cta}</a></div>
</div></section>
<div class="vz-bar" data-bar><a class="gv-btn" href="#${id("check")}">${k.btn}</a><p class="vz-bar-t" hidden><b></b><span></span></p><button type="button" class="gv-btn" data-bar-pay hidden></button></div>`;
};
infoPage({
  file: "site/visas.html", path: "/visas.html", title: "Travel visas, prepared for you", titleZh: "旅行签证，替你备好", type: "WebPage",
  desc: `See whether your passport needs a visa, and which one, from the government's own page. Odelia prepares it for you. ${VISA_DATA.countries} countries checked at the source.`,
  en: visaBody("en"), zh: visaBody("zh"), wide: true, image: ORIGIN + "/media/og-visas.jpg",
  headExtra: `\n<link rel="preload" as="image" href="/media/customers-sky.avif" type="image/avif" fetchpriority="high">\n<link rel="stylesheet" href="/government.css">\n<link rel="stylesheet" href="/visas.css">\n<link rel="stylesheet" href="/world.css">\n<script src="/visas.js" defer></script>\n<script src="/visas-pick.js" defer></script>\n<script src="/globe.js" defer></script>\n<script src="/world.js" defer></script>\n`,
  extraLd: [{ "@context": "https://schema.org", "@type": "FAQPage", "@id": ORIGIN + "/visas.html#faq", mainEntity: VISA.en.faq.groups.flatMap(([, qs]) => qs).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }],
});

/* "Where can we all go?" (/together, 2026-12-24): the globe on a page of its own, so the link friends send opens on it and
   shows its own picture in a chat. What the link carries and what is kept: docs/VISAS.md, "Where can we all go?". */
const TOGETHER = {
  en: { eye: "Placetta Visas", h1: "Where can we all go?", lead: "Add everyone's passport. The globe turns green where none of you needs a visa.",
    how: { h: "Settle it in one link.", step: n => `Step ${n}`, rows: [
      ["step-map", "Add the passports", "Yours and your friends'. Only which country, never a number."],
      ["step-pen", "Send the link", "Everyone adds themselves and marks where they want to go. No account and no names."],
      ["plane", "Get the visas", "Whoever needs one can have Odelia prepare it from the same page."]] },
    faq: { h: "Questions friends ask", qs: [
      ["Where do the answers come from?", "Where a government publishes its own list of who needs no visa, from that list. Everywhere else from a public record of entry rules, used only where it said the same in January 2025 and in December 2026. Open a place to see its rule and its government's page."],
      ["Is it free?", "Yes. Placetta earns a fee only when someone has Odelia prepare a visa, and the page shows it before you pay."],
      ["One of us already has a visa. Does it count?", `Yes. Press "Has a visa" under that face and tick the ones they have. A visa opens the country that gave it, and the places whose government takes it instead of its own. A Chinese passport goes to ${heldFree("")} places with no visa; with a US visa in it, to ${heldFree("-US")}; with a Schengen visa, to ${heldFree("-SCH")}. Open a place to see its government's condition.`],
      ["What do you keep?", "Which countries the passports are from, which of seven kinds of visa are already in them, and the places you mark. No names, no accounts, no passport or visa numbers. A link nobody has used for 180 days is deleted."],
      ["Does green mean safe?", "No. Green means no visa for a short visit. Read your own government's travel advice before you book."],
      ["What if one of us has two passports?", "Try each one. Keep the one that turns more of the globe green."]] },
    end: { h: "One of you needs a visa?", h2: "Odelia gets it ready.", cta: "Check my visa" } },
  zh: { eye: "快哉签证", h1: "我们能一起去哪？", lead: "加上每个人的护照，变绿的地方你们都免签。",
    how: { h: "一个链接就能定下来。", step: n => `第 ${n} 步`, rows: [
      ["step-map", "加上护照", "你的和朋友的。只需要选国家或地区，不用填号码。"],
      ["step-pen", "发出链接", "每个人自己加入，标出想去的地方。不用注册，也不用填姓名。"],
      ["plane", "办好签证", "谁需要签证，就在同一个页面交给 Odelia 准备。"]] },
    faq: { h: "朋友们常问的问题", qs: [
      ["这些答案从哪里来？", "政府公布了免签名单的，依据就是那份名单；其他地方依据公开的入境规定记录，且只采用 2025 年 1 月与 2026 年 12 月两次一致的内容。点开一个地方，就能看到规定和该国政府的页面。"],
      ["要收费吗？", "不收费。只有当有人请 Odelia 准备签证时，快哉才收取服务费，并且付款前会先显示金额。"],
      ["有人已经有签证了，算数吗？", `算。点一下头像下面的“有签证”，勾选已有的签证。签证除了能去签发国，还能去承认它的地方：中国护照有 ${heldFree("")} 个地方免签，加上美国签证是 ${heldFree("-US")} 个，加上申根签证是 ${heldFree("-SCH")} 个。点开一个地方，就能看到该国政府的条件。`],
      ["你们会保存什么？", "只保存护照所属的国家或地区、已有七类签证中的哪几类，以及你们标出的地方。没有姓名，没有账号，也没有护照或签证号码。链接连续 180 天无人使用就会删除。"],
      ["绿色代表安全吗？", "不代表。绿色只表示短期访问免签。预订之前，请先查看本国政府的旅行提醒。"],
      ["如果有人持两本护照呢？", "两本都试一试，留下让地球仪更绿的那一本。"]] },
    end: { h: "有人需要签证？", h2: "交给 Odelia 准备。", cta: "查签证" } },
};
const togetherBody = l => { const t = TOGETHER[l], i = l === "zh" ? 1 : 0; return `<section class="wd wd-top" id="world-${l}" data-world data-l="${i}"><div class="gv-w">
${worldBlock(l, `<h1>${t.h1.replace("一起去哪？", "<span>一起去哪？</span>")}</h1><p class="gv-sub">${t.lead}</p>`, true)}
</div></section>
<section class="gv-sec" id="how-${l}"><div class="gv-w">
<div class="gv-head"><h2>${t.how.h}</h2></div>
<ol class="vz-steps">
${t.how.rows.map(([img, h, p], n) => `<li><img src="/img/visas/${img}.webp" alt="" width="256" height="256" loading="lazy" decoding="async"><p class="gv-when">${t.how.step(n + 1)}</p><h3>${h}</h3><p>${p}</p></li>`).join("\n")}
</ol>
</div></section>
<section class="gv-sec" id="faq-${l}"><div class="gv-w gv-split">
<div class="gv-split-h"><h2>${t.faq.h}</h2></div>
<div><div class="gv-faq-g">${t.faq.qs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></div>
</div></section>
<section class="gv-end"><div class="gv-w">
<h2><span class="m">${t.end.h}</span> ${t.end.h2}</h2>
<div class="gv-ctas"><a class="gv-btn" href="/visas.html">${t.end.cta}</a></div>
</div></section>`; };
infoPage({
  file: "site/together.html", path: "/together.html", title: "Where can we all go?", titleZh: "我们能一起去哪？", type: "WebPage",
  desc: "Friends with different passports, one trip: add everyone's passport and see every place that lets all of you in without a visa. Free, no account.",
  en: togetherBody("en"), zh: togetherBody("zh"), wide: true, image: ORIGIN + "/media/og-together.jpg",
  headExtra: `\n<script src="/asked.js" data-has="${WORLD_HAS}"></script>\n<link rel="stylesheet" href="/government.css">\n<link rel="stylesheet" href="/visas.css">\n<link rel="stylesheet" href="/world.css">\n<script src="/visas.js" defer></script>\n<script src="/visas-pick.js" defer></script>\n<script src="/globe.js" defer></script>\n<script src="/world.js" defer></script>\n`,
  extraLd: [{ "@context": "https://schema.org", "@type": "FAQPage", "@id": ORIGIN + "/together.html#faq", mainEntity: TOGETHER.en.faq.qs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }],
});

/* One page per destination (/visas/<country>), Dec 18, 2026: the visas page answers in the browser, so search and AI
   engines saw one page for 124 countries. Each page is the same verified data the visas page reads (site/data/
   visas.json): a 40 to 60 word answer first, then the routes as a table (visa, who it is for, who issues it, the
   government fee, online or not, the official page and the day it was read), the government's own sentence, and the
   button into the visas page with the destination chosen. One page per destination, never per passport: the rule is
   the destination's, and 217 passport copies of it would be the thin pages search engines drop. */
function visaDestPage(p) {
  const L = l => l === "zh" ? 1 : 0, nm = l => p.name[L(l)], the = VISA_JS.__visaThe(p.name[0]); // "enters the Bahamas"
  const fee = (r, l) => r.fee ? `${r.fee[1]} ${r.fee[0].toLocaleString(l === "zh" ? "zh-CN" : "en-US")}` : (l === "zh" ? "见官方页面" : "On the official page");
  const passName = (codes, l) => codes.map(c => { const x = VISA_DATA.passports.find(q => q[0] === c); return x ? x[1 + L(l)] : c; }).join(l === "zh" ? "、" : ", ");
  const forWho = (r, l) => r.only ? (r.only.length > 12 ? (l === "zh" ? `适用于 ${r.only.length} 种护照，见上方名单。` : `For ${r.only.length} passports, listed above.`) : l === "zh" ? `仅限${passName(r.only, l)}护照。` : `For ${passName(r.only, l)} passports only.`) : r.notFor ? (l === "zh" ? `不适用于${passName(r.notFor, l)}护照。` : `Not for ${passName(r.notFor, l)} passports.`) : "";
  /* Who needs one, passport by passport (2026-12-24): the same answer the search gives (site/visas.js ANSWER), said once
     as short lists, so "do I need a visa for France with a Brazilian passport" is on the page a search engine reads. */
  const who = { free: [], auth: [], arrival: [], need: [], permit: [], no: [], read: [] }, stays = {};
  for (const [c] of VISA_DATA.passports) {
    if (c === p.code) continue;
    const a = VISA_JS.__visaAnswer(p, c, VISA_DATA.need), n = VISA_JS.__visaNeed(VISA_DATA.need, c, p.code), mine = a.st === null || a.st === "own";
    const k = a.st === "free" || (a.st === "own" && a.r.free) ? "free" : a.st === "eta" || (mine && a.r && a.r.auth && (a.needs || a.st === "own")) ? "auth" : a.st === "arrival" || a.needs === "arr_too" ? "arrival"
      : a.st === "no" || a.st === "permit" ? a.st : a.st === "changed" || (a.st === null && !a.needs) ? "read" : "need";
    who[k].push(c); if (k === "free" && n && n.days) stays[n.days] = (stays[n.days] || 0) + 1;
  }
  // "most for up to 90 days" only where that stay is on record for most of them: on many pages it was for five of eighty
  const top = Object.entries(stays).sort((a, b) => b[1] - a[1])[0], usual = top && top[1] * 2 > who.free.length ? +top[0] : 0, ownList = p.routes.find(r => r.only && r.free && r.only.length > 5) || p.routes.find(r => r.full);
  const BIG = ["US", "CN", "IN", "GB", "DE", "FR", "CA", "AU", "JP", "KR", "BR", "MX", "ID", "VN", "PH", "TH", "MY", "SG", "TW", "HK", "RU", "TR", "SA", "AE", "NG", "PK", "BD"];
  const some = (k, l, n = 6) => { const big = BIG.filter(c => who[k].includes(c)).slice(0, n); return l === "zh" ? passName(big, l) : big.map(c => VISA_JS.__visaThe(passName([c], l))).join(", ").replace(/, ([^,]+)$/, " and $1"); };
  const count = (k, l, en, one, zh) => !who[k].length ? "" : l === "zh" ? `${who[k].length} 种护照${zh}${some(k, l) ? `，包括${some(k, l)}` : ""}。` : ` ${who[k].length} ${who[k].length === 1 ? one : en}${some(k, l) ? `, among them ${some(k, l)}` : ""}.`;
  const needs = l => l === "zh"
    ? (who.free.length ? `${who.free.length} 种护照短期前往${nm(l)}无需签证${usual ? `，多数可停留最长 ${usual} 天` : ""}${some("free", l) ? `，包括${some("free", l)}` : ""}。` : `目前记录中没有护照可以免签前往${nm(l)}。`)
      + count("auth", l, "", "", "无需签证，但须在线办理旅行许可") + count("arrival", l, "", "", "可办理落地签证") + count("need", l, "", "", "须在出行前取得签证")
    : (who.free.length ? `${who.free.length} ${who.free.length === 1 ? "passport needs" : "passports need"} no visa for a short visit to ${the}${usual ? `, most for up to ${usual} days` : ""}${some("free", l) ? `, among them ${some("free", l)}` : ""}.` : `No passport on record enters ${the} without a visa${who.auth.length ? " or an authorization" : ""}.`)
      + count("auth", l, "need an online travel authorization instead of a visa", "needs an online travel authorization instead of a visa", "") + count("arrival", l, "can get a visa on arrival", "can get a visa on arrival", "") + count("need", l, "need one before they travel", "needs one before it travels", "");
  const lists = l => [["free", "No visa for a short visit", "短期访问无需签证"], ["auth", "An online authorization, not a visa", "须在线办理旅行许可，无需签证"], ["arrival", "A visa on arrival", "可办理落地签证"], ["need", "A visa before you travel", "出行前须取得签证"], ["permit", "A travel permit, not a visa", "使用通行证，而非签证"], ["no", "Entry barred or suspended, by the public record", "公开记录显示禁止或暂停入境"], ["read", "Odelia reads this one first, free", "由 Odelia 先行查阅，不收费"]].filter(([k]) => who[k].length)
    .map(([k, en, zh], i) => `<details${i ? "" : " open"}><summary>${l === "zh" ? zh : en}<small>${who[k].length}</small></summary><p>${esc(passName(who[k], l))}</p></details>`).join("");
  const day = (iso, l) => new Date(iso + "T12:00:00Z").toLocaleDateString(l === "zh" ? "zh-CN" : "en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  const main = p.routes.find(r => !r.only) || p.routes[0];
  // a place entered only through another (Vatican City, through Italy): whose rules apply first, then that country's visa
  const via = l => p.via ? p.via[L(l) ? 7 : 6] + (L(l) ? "" : " ") : "", rn = l => p.via ? p.via[1 + L(l)] : nm(l);
  // the visa itself, in a sentence: what is applied for, from whom, for how much
  const visa = l => { const n = main.name[L(l)], by = main.agency[0].replace(/^The /, "the "), f = main.fee ? fee(main, l) : "";
    return l === "zh"
      ? (main.free ? `${n}。${main.who[1]}${main.stay[1]}` : `要办理的是${n}，由${main.agency[1]}签发${f ? `，政府规费 ${f}` : ""}${main.online ? "，可在线申请" : ""}。${main.stay[1]}`) + (p.routes.length > 1 ? `我们核实了 ${p.routes.length} 种途径，见下表。` : "")
      : (main.free ? `${n}. ${main.who[0]} ${main.stay[0]}` : `What you apply for is the ${n}, from ${/^the /i.test(by) ? by : "the " + by}${f ? `, for a government fee of ${f}` : ""}${main.online ? ", online" : ""}. ${main.stay[0]}`) + (p.routes.length > 1 ? ` We have verified ${p.routes.length} routes, in the table below.` : ""); };
  const answer = l => via(l) + needs(l) + (l === "zh" ? "" : " ") + visa(l);
  // the free form every visitor fills in before landing (src/visas/arrival.ts), and what this government's own page
  // settles where the record doesn't (src/visas/need.ts GOV_SAYS): each said once, with its page
  const card = (VISA_DATA.cards || {})[p.code], pageAt = u => `<a href="${esc(u)}" target="_blank" rel="noopener" translate="no">${esc(new URL(u).host.replace(/^www\./, ""))}</a>`;
  const own = [...new Map(Object.entries(VISA_DATA.need.gov || {}).filter(([k]) => k.endsWith(">" + p.code)).map(([, g]) => [g[0], g])).values()];
  // a visa somebody already has that does in place of this one: what most people who live in the US or in Europe ask first
  const rules = HELD.by[p.code] || [], heldBy = v => rules.find(h => h[0].includes(v)), quotes = [...new Map(rules.map(h => [h[3], h])).values()];
  const faq = l => [
    [l === "zh" ? `去${nm(l)}需要签证吗？` : `Do I need a visa for ${the}?`, needs(l)],
    ...["US", "SCH"].filter(heldBy).map(v => [l === "zh" ? `有${HELD.v[v][3]}，去${nm(l)}还需要签证吗？` : `Do I need a visa for ${the} if I have a ${HELD.v[v][2]}?`, heldSay(heldBy(v), [v], l)]),
    [l === "zh" ? `去${nm(l)}办什么签证？` : `What visa do I apply for to visit ${the}?`, via(l) + visa(l)],
    ...(card ? [[l === "zh" ? `去${nm(l)}落地前要填什么？` : `What do I fill in before landing in ${the}?`, `${card[L(l)]}${l === "zh" ? "填写网址：" : " The form: "}${card[2]}`]] : []),
    [l === "zh" ? `${nm(l)}签证由谁签发？` : `Who issues the visa for ${the}?`, p.routes.map(r => l === "zh" ? `${r.name[1]}：${r.agency[1]}（${r.url}）。` : `${r.name[0]}: ${r.agency[0]} (${r.url}).`).join(" ")]];
  const body = l => `<div class="vd">
<p class="vd-crumb"><a href="/visas.html">${l === "zh" ? "旅行签证" : "Travel visas"}</a></p>
<h1>${l === "zh" ? `${esc(nm(l))}签证要求` : `${esc(nm(l))} visa requirements`}</h1>
<p class="vd-answer">${esc(answer(l))}</p>
${card ? `<p class="vd-land"><b>${l === "zh" ? "落地前" : "Before landing"}</b> ${esc(card[L(l)])} ${pageAt(card[2])}</p>\n` : ""}<p class="vd-meta">${l === "zh" ? `依据官方页面，核对于 ${day(main.seen, l)}` : `Checked against the official page on ${day(main.seen, l)}`}</p>
<div class="vd-cta"><a class="gv-btn" href="/visas.html?to=${p.code.toLowerCase()}">${l === "zh" ? "查我的护照" : "Check my passport"}</a><span>${(() => { const ps = p.routes.filter(r => r.sell && r.price).map(r => r.price[0]), lo = ps.length ? Math.min(...ps) : VISA_DATA.check; return p.advise ? (l === "zh" ? "查询免费。这个国家的签证快哉不收费代办，我们为你指向政府的官方页面。" : "Checking is free. Placetta doesn't prepare this one for a fee: we show you the government's own page.") : l === "zh" ? `查询免费。如果需要签证，由 Odelia 代为准备，${lo} 美元起，无法准备时全额退款。` : `Checking is free. If you need one, Odelia prepares it from $${lo}, and your fee comes back in full if she can't.`; })()}</span></div>
<h2>${l === "zh" ? `谁去${esc(nm(l))}需要签证` : `Who needs a visa for ${esc(the)}`}</h2>
<div class="vd-who">${lists(l)}</div>
${own.map(g => `<p class="vd-meta">${esc(g[L(l)])} ${pageAt(g[2])}</p>\n`).join("")}<p class="vd-meta">${(() => { const d1 = day(VISA_DATA.need.read[0], l), d2 = day(VISA_DATA.need.read[1], l), own = ownList && ownList.agency[L(l)];
    return l === "zh" ? `${ownList ? `${ownList.free ? "免签名单" : "旅行许可名单"}依据${esc(own)}的官方页面，读取于 ${day(ownList.seen, l)}；其余依据` : "依据"}公开的入境规定记录，${d1}与${d2}两次一致。规定可能变化，预订前请再看一眼政府页面。`
      : `${ownList ? `The ${ownList.free ? "visa-free" : "authorization"} list is the government's own (${esc(own)}), read on ${day(ownList.seen, l)}. The rest is` : "This is"} the public record of entry rules, the same on ${d1} and ${d2}. Rules can change: look at the government's page before you book.`; })()}</p>
${rules.length ? `<h2 id="held">${l === "zh" ? "已有其他国家的签证" : "With a visa you already have"}</h2>
${rules.map(h => `<p class="vd-us">${esc(heldSay(h, h[0], l))}</p>`).join("\n")}
${quotes.map(h => `<figure class="vd-quote"><blockquote cite="${esc(h[4])}" translate="no">“${esc(h[3])}”</blockquote><figcaption>${pageAt(h[4])}</figcaption></figure>`).join("\n")}
<p class="vd-more">${l === "zh" ? "还能去哪：" : "Where else it goes: "}${HELD_LINKS.filter(([v]) => rules.some(h => h[0].includes(v))).map(([v, href]) => `<a href="${href}">${esc(HELD.v[v][L(l)])}</a>`).join(" ")}</p>
` : ""}<h2>${l === "zh" ? `${esc(nm(l))}的签证途径` : `Visa routes for ${esc(the)}`}</h2>
<div class="vd-scroll"><table class="vd-table"><thead><tr><th>${l === "zh" ? "签证" : "Visa"}</th><th>${l === "zh" ? "适用于" : "Who it's for"}</th><th>${l === "zh" ? "签发机构" : "Issued by"}</th><th>${l === "zh" ? "政府规费" : "Government fee"}</th><th>${l === "zh" ? "在线申请" : "Online"}</th><th>${l === "zh" ? "官方页面" : "Official page"}</th></tr></thead><tbody>
${p.routes.map(r => `<tr><td>${esc(r.name[L(l)])}</td><td>${esc(r.who[L(l)])} ${esc(forWho(r, l))}</td><td>${esc(r.agency[L(l)])}</td><td>${esc(fee(r, l))}</td><td>${r.online ? (l === "zh" ? "是" : "Yes") : (l === "zh" ? "见官方页面" : "See the official page")}</td><td><a href="${esc(r.url)}" target="_blank" rel="noopener" translate="no">${esc(r.host)}</a></td></tr>`).join("\n")}
</tbody></table></div>
<h2>${l === "zh" ? "政府原文" : "In the government's own words"}</h2>
${p.via ? `<figure class="vd-quote"><blockquote cite="${esc(p.via[3])}" translate="no">“${esc(p.via[4])}”</blockquote><figcaption>${l === "zh" ? `经${esc(p.via[2])}入境，` : `Entry through ${esc(p.via[1])}, `}<a href="${esc(p.via[3])}" target="_blank" rel="noopener" translate="no">${esc(new URL(p.via[3]).host.replace(/^www\./, ""))}</a>${l === "zh" ? `，读取于 ${day(p.via[5], l)}` : `, read ${day(p.via[5], l)}`}</figcaption></figure>\n` : ""}${p.routes.map(r => `<figure class="vd-quote"><blockquote cite="${esc(r.url)}" translate="no">“${esc(r.quote)}”</blockquote><figcaption>${esc(r.name[L(l)])}${l === "zh" ? "，" : ", "}<a href="${esc(r.url)}" target="_blank" rel="noopener" translate="no">${esc(r.host)}</a>${l === "zh" ? `，读取于 ${day(r.seen, l)}` : `, read ${day(r.seen, l)}`}</figcaption></figure>`).join("\n")}
<h2>${l === "zh" ? "常见问题" : "Questions"}</h2>
<div class="vd-faq">${faq(l).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
<p class="vd-fine">${l === "zh" ? "规定可能随时变化，提交前请以官方页面为准。快哉是一家私营公司，不是政府机构；政府规费由你直接支付给该国政府。" : "Rules can change; the official page is the final word before you apply. Placetta is a private company, not a government agency; any government fee is paid to that government directly."}</p>
<p class="vd-more"><a href="/visas.html">${l === "zh" ? "其他目的地的签证规定" : "Visa rules for other destinations"}</a></p>
</div>`;
  const path = `/visas/${visaSlug(p)}`;
  infoPage({ file: `site${path}.html`, path, title: `${p.name[0]} visa requirements`, titleZh: `${p.name[1]}签证要求`, type: "WebPage", wide: true,
    desc: answer("en").length <= 155 ? answer("en") : answer("en").slice(0, 155).replace(/[\s,]+\S*$/, ""),
    headExtra: `\n<link rel="stylesheet" href="/government.css">\n<link rel="stylesheet" href="/visas.css">\n`,
    en: body("en"), zh: body("zh"),
    extraLd: [{ "@context": "https://schema.org", "@type": "FAQPage", "@id": ORIGIN + path + "#faq", mainEntity: faq("en").map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] });
  // the shell links its own files by relative paths, written for pages at the site's root; this page is one folder down
  put(`site${path}.html`, out.get(`site${path}.html`).replace(/(href|src)="(?![a-z]+:|\/|#)([^"]+)"/g, '$1="/$2"'));
}
VISA_DATA.places.forEach(visaDestPage);

/* "Countries you can visit with a US visa": what a visa somebody already has opens, passport by passport, and what each of those
   governments asks, in its own words (src/visas/need.ts HELD_RULES). People look this up and send it on; five visas have enough to say. */
const HELD_ASKED = ["CN", "IN", "PH", "VN", "ID", "TH", "TR", "EG", "PK", "BD", "ZA", "CO", "MA", "LK", "KE", "KZ"];
const heldPath = v => HELD_LINKS.find(x => x[0] === v)[1], HELD_PAGES = HELD_LINKS.map(x => x[0]);
function visaHeldPage(v) {
  const L = l => (l === "zh" ? 1 : 0), short = l => HELD.v[v][L(l)], name = l => HELD.v[v][2 + L(l)], rules = Object.entries(HELD.by).flatMap(([c, rs]) => rs.filter(h => h[0].includes(v)).map(h => [c, h])), n = rules.length, only = (l, h) => h[6] ? (l === "zh" ? `（限${h[6].map(x => VISA_DATA.passports.find(p => p[0] === x)[2]).join("、")}护照）` : ` (${h[6].map(x => ({ CN: "Chinese", IN: "Indian" })[x] || x).join(" and ")} passports)`) : "";
  const all = who => heldWays(who, ""), free = (who, has) => heldWays(who, has).filter(w => w.k === "free").length, rows = HELD_ASKED.map(who => [who, free(who, ""), free(who, "-" + v)]).filter(([, a, b]) => b - a >= 2), up = rows[0];
  const own = { US: ["the United States, Puerto Rico, Guam, the Northern Marianas and the US Virgin Islands", "美国、波多黎各、关岛、北马里亚纳群岛和美属维尔京群岛"], SCH: ["the 29 Schengen countries, for up to 90 days in any 180", "29 个申根国家（任意 180 天内不超过 90 天）"], GB: ["the United Kingdom", "英国"], CA: ["Canada", "加拿大"], JP: ["Japan", "日本"] }[v];
  const several = l => rules.filter(([, h]) => /several entries/.test(h[1])).map(([c]) => heldPlace(c, l)), who0 = l => VISA_DATA.passports.find(p => p[0] === up[0])[1 + L(l)], adj = l => l === "zh" ? `${who0(l)}护照` : "A Chinese passport";
  const title = l => l === "zh" ? `有${name("zh")}，还能免签去哪些国家` : `Countries you can visit with a ${short("en")}`;
  const lead = l => l === "zh" ? `${name("zh")}除了能去${own[1]}，还有 ${n} 个国家承认它，不用另办签证：${HELD_OPENS(v, "zh")}。${adj("zh")}原本有 ${up[1]} 个地方免签，加上${short("zh")}是 ${up[2]} 个。`
    : `A ${name("en")} covers ${own[0]}. ${n} more countries let you in on it instead of asking for a visa of their own: ${HELD_OPENS(v, "en")}. ${adj("en")} goes from ${up[1]} places with no visa to ${up[2]}.`;
  const faq = l => l === "zh" ? [
    ...(v === "US" ? [["绿卡也算吗？", "算。上面这些国家都承认有效的美国绿卡，出行时请带上卡片原件和护照。"]] : []),
    ["签证必须能多次入境吗？", several("zh").length ? `有的国家要求：${several("zh").join("、")}。其他国家要求签证在有效期内。以上每个国家的条件都写在它的名字下面。` : "上面这些国家要求签证在有效期内。每个国家的条件都写在它的名字下面。"],
    ["签证过期了还能用吗？", "不能。入境当天签证必须仍在有效期内。"],
    ["还需要准备什么？", "护照和签证原件。有些国家还要求所有旅客在线填写免费的入境申报，在签证页选好护照和目的地就能看到。"]] : [
    ...(v === "US" ? [["Does a green card count?", "Yes. Each of these countries takes a valid US green card too. Carry the card itself with your passport."]] : []),
    ["Does the visa have to allow several entries?", several("en").length ? `For some, yes: ${listOf(several("en"), "en", "and")}. The others ask for a valid one. What each country asks is under its name above.` : "These countries ask for a valid one. What each asks is under its name above."],
    ["Can I use a visa that has expired?", "No. It has to be valid on the day you arrive."],
    ["What else do I need?", "Your passport and the visa itself. Some countries also ask every visitor for a free arrival form online: choose your passport and your destination on the visas page to see it."]];
  const at = u => `<a href="${esc(u)}" target="_blank" rel="noopener" translate="no">${esc(new URL(u).host.replace(/^www\./, ""))}</a>`;
  const body = l => `<div class="vd">
<p class="vd-crumb"><a href="/visas.html">${l === "zh" ? "旅行签证" : "Travel visas"}</a></p>
<h1>${esc(title(l))}</h1>
<p class="vd-answer">${esc(lead(l))}</p>
<div class="vd-cta"><a class="gv-btn" href="/together#has=${v}">${l === "zh" ? "查我的护照" : "See it for my passport"}</a><span>${l === "zh" ? "地球仪上变绿的地方，你都不用再办签证。免费，不用注册。" : "The globe turns green where you need no other visa. Free, with no account."}</span></div>
<h2>${l === "zh" ? "不同护照能多去多少地方" : "What it adds to your passport"}</h2>
<table class="vd-table vd-t3"><thead><tr><th>${l === "zh" ? "护照" : "Passport"}</th><th>${l === "zh" ? "免签" : "No visa"}</th><th>${l === "zh" ? `有${esc(short(l))}` : `With a ${esc(short(l))}`}</th></tr></thead><tbody>
${rows.map(([who, a, b]) => `<tr><td>${esc(VISA_DATA.passports.find(p => p[0] === who)[1 + L(l)])}</td><td>${a}</td><td>${b}</td></tr>`).join("\n")}
</tbody></table>
<h2>${l === "zh" ? "每个国家的条件" : "What each country asks"}</h2>
${rules.map(([c, h]) => `<h3 class="vd-c"><a href="/visas/${visaSlug(visaPlace(c))}">${esc(visaPlace(c).name[L(l)])}</a>${esc(only(l, h))}</h3>
<p class="vd-us">${esc(heldSay(h, [v], l))}</p>
<figure class="vd-quote"><blockquote cite="${esc(h[4])}" translate="no">“${esc(h[3])}”</blockquote><figcaption>${at(h[4])}</figcaption></figure>`).join("\n")}
<h2>${l === "zh" ? "常见问题" : "Questions"}</h2>
<div class="vd-faq">${faq(l).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
<p class="vd-fine">${l === "zh" ? "以上是短期访问的入境规定，可能随时变化，订票前请以该国政府的页面为准。快哉是一家私营公司，不是政府机构。" : "These are rules for a short visit, and they can change: the government's page is the final word before you book. Placetta is a private company, not a government agency."}</p>
<p class="vd-more">${HELD_PAGES.filter(x => x !== v).map(x => `<a href="${heldPath(x)}">${l === "zh" ? `有${esc(HELD.v[x][1])}` : `With a ${esc(HELD.v[x][0])}`}</a>`).join(" ")}</p>
</div>`;
  const path = heldPath(v), desc = `${n} countries let you in on a ${name("en")} instead of asking for their own. See which, on your passport, in each government's own words.`;
  infoPage({ file: `site${path}.html`, path, title: title("en"), titleZh: title("zh"), type: "WebPage", wide: true, desc,
    headExtra: `\n<link rel="stylesheet" href="/government.css">\n<link rel="stylesheet" href="/visas.css">\n`, en: body("en"), zh: body("zh"),
    extraLd: [{ "@context": "https://schema.org", "@type": "FAQPage", "@id": ORIGIN + path + "#faq", mainEntity: faq("en").map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] });
  put(`site${path}.html`, out.get(`site${path}.html`).replace(/(href|src)="(?![a-z]+:|\/|#)([^"]+)"/g, '$1="/$2"'));
}
HELD_PAGES.forEach(visaHeldPage);

/* The page Stripe returns a paid visa order to (supabase/functions/visa): the order number, what was bought, the day
   it is due and what happens next, read back from the order itself (site/visas-thanks.js). For one buyer: noindex. */
const visaThanks = l => {
  const zh = l === "zh";
  return `<div class="vt" data-visa-thanks data-l="${zh ? 1 : 0}" data-wait="${zh ? "正在确认付款" : "Confirming your payment"}" data-none="${zh ? "还没找到这笔订单。如果你已付款，请稍后刷新本页，或写信至 support@placetta.com。" : "We can't find this order yet. If you paid, refresh in a minute, or write to support@placetta.com."}">
<p class="vt-tick" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></p>
<header class="vt-head"><h1>${zh ? "你的签证订单已确认" : "Your visa order is confirmed"}</h1>
<p class="vt-lead" data-status role="status">${zh ? "正在确认付款" : "Confirming your payment"}</p>
<p class="vt-lead" data-going hidden>${zh ? "你要去<span data-to></span>了。" : "You're going to <span data-to></span>."}</p></header>
<article class="vt-order" hidden>
<p class="vt-art" data-art data-tiles="${VISA_TILES.map(t => t.join(":")).join(",")}"><img data-pic alt="" width="168" height="168" hidden><img data-bigflag alt="" width="132" height="99" hidden></p>
<div class="vt-title"><p><b data-what></b><small><span data-from></span>${zh ? "，由 Odelia 准备" : ", prepared by Odelia"}</small></p><img data-flag alt="" width="56" height="56" hidden></div>
<div class="vt-days"><p><b data-due></b><small>${zh ? "备好日期" : "Ready by"}</small></p><i aria-hidden="true"></i><p><b data-tier></b><small data-tier-n></small></p></div>
<a class="vt-main" href="#trip">${zh ? "填写行程，开始办理" : "Add your trip details"}</a>
<dl class="vt-rows"><div><dt>${zh ? "已付（美元）" : "Amount (USD)"}</dt><dd data-paid></dd></div><div><dt>${zh ? "订单号" : "Order code"}</dt><dd data-ref></dd></div></dl>
<a class="vt-alt" data-mail href="mailto:support@placetta.com">${zh ? "关于这笔订单联系我们" : "Ask about this order"}</a>
</article>
<section class="vt-check" data-check hidden aria-live="polite">
<h2 class="vt-h2" data-check-h></h2>
<p class="vt-note" data-check-p></p>
<p class="vt-bar" data-check-bar aria-hidden="true"><i></i></p>
<ul class="vt-said" data-check-list></ul>
</section>
<form class="vt-form" id="trip" data-trip-form hidden novalidate>
<h2 class="vt-h2">${zh ? "告诉我们你的行程" : "Tell us your trip"}</h2>
<p class="vt-note">${zh ? "一分钟。发送后 Odelia 当场在本页备好申请，无需注册。我们从不索要护照号码。" : "One minute. Odelia prepares your application right here the moment you send it. No account, and never your passport number."}</p>
<fieldset class="vt-grp"><legend>${zh ? "与护照一致" : "As on your passport"}</legend>
<label class="vt-f"><span>${zh ? "姓" : "Surname"}</span><input placeholder=" " name="surname" autocomplete="family-name" required maxlength="60"></label>
<label class="vt-f"><span>${zh ? "名" : "Given names"}</span><input placeholder=" " name="given" autocomplete="given-name" required maxlength="80"></label>
<div class="vt-seg" role="radiogroup" aria-label="${zh ? "性别" : "Sex"}"><label><input type="radio" name="sex" value="female" required><span>${zh ? "女" : "Female"}</span></label><label><input type="radio" name="sex" value="male"><span>${zh ? "男" : "Male"}</span></label></div>
<label class="vt-f"><span>${zh ? "出生日期" : "Date of birth"}</span><input name="born" type="date" autocomplete="bday" required></label>
</fieldset>
<fieldset class="vt-grp"><legend>${zh ? "你的行程" : "Your trip"}</legend>
<label class="vt-f"><span>${zh ? "入境" : "Arriving"}</span><input name="arrive" type="date" required></label>
<label class="vt-f"><span>${zh ? "离境" : "Leaving"}</span><input name="leave" type="date"></label>
<div class="vt-chips" role="radiogroup" aria-label="${zh ? "出行目的" : "Why you're going"}">${[["tourism", "Tourism", "旅游"], ["business", "Business", "商务"], ["family", "Family or friends", "探亲访友"], ["transit", "Transit", "过境"], ["study", "Short study", "短期学习"], ["other", "Other", "其他"]].map(([v, en, z], i) => `<label><input type="radio" name="purpose" value="${v}"${i ? "" : " checked"}><span>${zh ? z : en}</span></label>`).join("")}</div>
<label class="vt-f vt-f-wide"><span>${zh ? "住哪里（酒店或城市）" : "Hotel or city you'll stay in"}</span><input placeholder=" " name="stay" required maxlength="200"></label>
<label class="vt-f vt-f-wide"><span>${zh ? "电话（可用 WhatsApp 或微信）" : "Phone, WhatsApp or WeChat"}</span><input placeholder=" " name="phone" type="tel" autocomplete="tel" required maxlength="40"></label>
</fieldset>
<details class="vt-more"><summary>${zh ? "现在多填几项" : "Fill more of the form now"}<small>${zh ? "选填，Odelia 会替你填进表格" : "Optional. Each one Odelia fills in for you"}</small></summary>
<div class="vt-more-in">
<label class="vt-f"><span>${zh ? "出生地（城市）" : "Place of birth, a city"}</span><input placeholder=" " name="pob" maxlength="80"></label>
<label class="vt-f"><span>${zh ? "入境机场" : "Arriving at, an airport"}</span><input placeholder=" " name="entry" maxlength="80"></label>
<label class="vt-f"><span>${zh ? "护照签发日期" : "Passport issued on"}</span><input name="issued" type="date"></label>
<label class="vt-f"><span>${zh ? "护照有效期至" : "Passport valid until"}</span><input name="expires" type="date"></label>
<label class="vt-f vt-f-wide"><span>${zh ? "职业及工作单位" : "Job and employer"}</span><input placeholder=" " name="job" autocomplete="organization-title" maxlength="120"></label>
<label class="vt-f vt-f-wide"><span>${zh ? "家庭住址" : "Home address"}</span><input placeholder=" " name="home" autocomplete="street-address" maxlength="200"></label>
<label class="vt-f vt-f-wide"><span>${zh ? "还有什么要说的" : "Anything else"}</span><input placeholder=" " name="note" maxlength="500"></label>
</div>
</details>
<p class="vt-err" data-trip-err role="alert" hidden></p>
<button class="vt-go" type="submit">${zh ? "备好我的申请" : "Prepare my application"}</button>
</form>
<p class="vt-lead" data-trip-done role="status" hidden>${zh ? "收到了。Odelia 已开始准备，备好后会写信给你。" : "Got it. Odelia is preparing it now, and writes to you when it's ready."}</p>
<section class="vt-prep" data-prep hidden aria-labelledby="vt-prep-h">
<h2 class="vt-h2" id="vt-prep-h">${zh ? "你的申请已备好" : "Your application is ready to send"}</h2>
<p class="vt-note" data-prep-lead>${zh ? "每一项都已按政府表格的顺序填好。复制到官方表格，亲自填写护照号码，确认声明，并在那里付费。" : "Every line is answered, in the order the government's form asks. Copy them into its form, type your passport number yourself, accept the declaration, and pay there."}</p>
<p class="vt-warn" data-prep-warn role="alert" hidden></p>
<a class="vt-main" data-prep-go href="#" target="_blank" rel="noopener">${zh ? "打开政府官方表格" : "Open the government's form"}</a>
<dl class="vt-ans" data-prep-lines></dl>
<h3 class="vt-h3">${zh ? "准备好" : "Have at hand"}</h3>
<ul class="vt-have" data-prep-attach></ul>
<h3 class="vt-h3">${zh ? "步骤" : "Steps"}</h3>
<ol class="vt-steps" data-prep-steps></ol>
<button type="button" class="vt-alt vt-save" data-prep-save hidden>${zh ? "保存一份" : "Save a copy"}</button>
<p class="vt-note" data-prep-keep></p>
</section>
<section class="vt-next">
<div class="vt-sec"><h2>${zh ? "Odelia 负责准备" : "Odelia is preparing it"}</h2><p>${zh ? "她用你的资料填写该国政府的官方表格，并对照官方页面核对每一行。" : "She fills the government's own form from your details, and checks every line against its official page."}</p></div>
<div class="vt-sec"><h2>${zh ? "接下来会怎样" : "Know what to expect"}</h2><p>${zh ? "备好日期前，你会拿到全部材料，以及在官方网站提交的每一步。如果 Odelia 无法准备，服务费全额退还。" : "By the ready date you have everything, with each step to submit it on the government's own site. If Odelia can't prepare it, every dollar comes back."}</p></div>
<div class="vt-sec" data-with hidden><h2>${zh ? "有人和你一起去吗？" : "Is anyone coming with you?"}</h2><p data-with-p></p><button type="button" class="vt-alt" data-with-send>${zh ? "发给同行的人" : "Send them the trip"}</button></div>
<div class="vt-sec"><h2>${zh ? "客户支持" : "Customer support"}</h2><p class="vt-links"><a href="/help/">${zh ? "访问帮助中心" : "Visit Help Center"}</a><a data-mail href="mailto:support@placetta.com">${zh ? "联系快哉" : "Contact Placetta"}</a></p></div>
</section>
</div>`;
};
infoPage({ file: "site/visas-thanks.html", path: "/visas-thanks.html", title: "Your visa order", titleZh: "你的签证订单", type: "WebPage", wide: true,
  desc: "Your Placetta visa order: its number, the day it is ready, and what Odelia and the team do next, step by step.",
  headExtra: `\n<link rel="stylesheet" href="/government.css">\n<link rel="stylesheet" href="/visas.css">\n<script src="/visas-thanks.js" defer></script>\n`,
  en: visaThanks("en"), zh: visaThanks("zh") });
put("site/visas-thanks.html", out.get("site/visas-thanks.html").replace('<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">', '<meta name="robots" content="noindex">'));

/* The store plan's own pay page (/start, scripts/seo/start-page.mjs, supabase/functions/buy): a checkout, not an answer to
   a search, so it's kept out of the index; /pricing is the page that ranks. */
infoPage({ file: "site/start.html", path: "/start.html", title: "Start your store plan", titleZh: "开通门店方案", type: "WebPage", wide: true,
  desc: "Pay for the Placetta store plan in one step, with no account first. Odelia finds every license your store needs, does them in order, and files when you say yes.",
  headExtra: `\n<link rel="stylesheet" href="/government.css">\n<link rel="stylesheet" href="/start.css">\n<script src="/start.js" defer></script>\n`,
  en: startBody("en", T.en), zh: startBody("zh", T.zh) });
put("site/start.html", out.get("site/start.html").replace('<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">', '<meta name="robots" content="noindex">'));

/* Referrals and gift cards (scripts/seo/rewards-pages.mjs; terms in src/rewards.ts). */
const RW_HEAD = `\n<link rel="stylesheet" href="/government.css">\n<link rel="stylesheet" href="/rewards.css">\n<script src="/rewards.js" defer></script>\n`;
infoPage({ file: "site/refer.html", path: "/refer.html", title: "Refer and earn", titleZh: "推荐有奖", type: "WebPage", wide: true, headExtra: RW_HEAD,
  desc: "Refer a business to Placetta and earn $100 to $1,000; refer a traveler and give $15 off their visa; refer an agency and extend your service.",
  en: referBody("en"), zh: referBody("zh") });
infoPage({ file: "site/giftcards.html", path: "/giftcards.html", title: "Gift cards", titleZh: "礼品卡", type: "WebPage", wide: true, headExtra: RW_HEAD,
  desc: "Placetta gift cards from $25 to $5,000: they pay for licenses, permits, visas and the store plan. Never expire, no fees.",
  en: giftBody("en"), zh: giftBody("zh") });
infoPage({ file: "site/giftcards-thanks.html", path: "/giftcards-thanks.html", title: "Your gift card", titleZh: "您的礼品卡", type: "WebPage", wide: true, headExtra: RW_HEAD,
  desc: "Your Placetta gift card and its code, ready to copy and give. It never expires and has no fees.", en: giftThanksBody("en"), zh: giftThanksBody("zh") });
// the thank-you page is for one buyer, never for search: its index tag becomes noindex
put("site/giftcards-thanks.html", out.get("site/giftcards-thanks.html").replace('<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">', '<meta name="robots" content="noindex">'));

/* Services for merchants doing business in the United States (the founder, 2026-12-16: "we can also do", with his
   list of sixteen in Chinese; the Chinese here is his, the English is the same lines in English; the eleventh is the
   line he replaced it with the same night, given in English, and its Chinese is that line in Chinese). Prices are the two
   he gave: ordinary licenses from $149, marketing from $990 a month for a small shop. Nothing else is priced, promised
   by a date or counted. Dropshipping says "coming soon", as his list does. The note under the list says who does the
   testing, the certifying and the insuring (accredited labs, certification bodies, licensed insurers): Placetta checks,
   arranges and manages. No accounting, bookkeeping or tax filing: he left those off the menu (2026-12). The box sends
   what the visitor types to the home page (/?ask=), which opens their plan with it, as every footer's box does.
   Styles: site/government.css (the page is built from that page's parts). */
const SVC = {
  en: {
    eye: "Services", h1: "Your brand, selling across America",
    lead: "Sixteen services for merchants doing business in the United States, from the first license to the first hire. Tell us which one hurts most and we start there.",
    ask: "What do you need?", ph: "Which one do you need most?", btn: "Get my plan",
    proof: ["Ordinary licenses from $149", "Marketing from $990 a month for a small shop", "Nothing filed or paid without your approval"],
    h: "Sixteen services.", h2: "Start with the one that hurts most.",
    items: [["Opening and compliance", "Business licenses, sales tax, product labels and marketplace rules.", "Ordinary licenses from $149"],
      ["Payments", "Payment processing for high-risk categories, set up to keep your account from being frozen."],
      ["Marketplaces", "Category approval and listing on Amazon and other platforms."],
      ["Supply chain and logistics", "Finding and auditing factories, customs clearance and US warehousing. Dropshipping is coming soon."],
      ["Marketing", "SEO, email, social media and creator partnerships.", "From $990 a month for a small shop"],
      ["Brand", "Logo, packaging, brand story and product photos."],
      ["Strategy and market intelligence", "What to sell and at what price, tariff and policy changes tracked, and which market is worth entering."],
      ["New markets", "Local licenses, compliance and logistics for Canada, Europe and other markets."],
      ["Company formation", "US company registration, EIN, bank account opening and a registered agent."],
      ["Trademarks", "US trademark registration, Amazon Brand Registry and protection against copycat listings."],
      ["Website building and store setup", "Standalone website design, landing pages, brand sites, Shopify store setup, product page copywriting and Amazon listing optimization."],
      ["Product liability insurance", "Coverage arranged with insurers to meet what marketplaces and retailers require."],
      ["Visas", "Work visas for owners and staff coming to the US, and business and tourist visas."],
      ["Product certification check", "FCC, battery transport and material test reports checked, missing certificates found, and testing labs arranged."],
      ["Wholesale and retail", "Wholesale platforms, distributors and physical retail stores."],
      ["Hiring and payroll", "Hiring US employees and contractors, payroll and labor law compliance."]],
    note: "Testing and certification are done by accredited labs and certification bodies, and insurance is issued by licensed insurers. Placetta checks, arranges and manages each for you. Placetta is not a law firm.",
    end: { h: "Tell us which one hurts most.", h2: "We start there.", mail: "Email us" },
  },
  zh: {
    eye: "服务", h1: "让您的品牌，<br>卖遍美国",
    lead: "为在美国做生意的商家提供 16 项服务，从第一张执照到第一位员工。告诉我们您现在最头疼的是哪一块，我们就从那里开始。",
    ask: "您需要什么？", ph: "您最需要哪一项？", btn: "获取计划",
    proof: ["普通牌照 149 美元起", "推广：小店每月 990 美元起", "未经您批准，不提交、不付款"],
    h: "16 项服务。", h2: "从最头疼的那一项开始。",
    items: [["开店和合规", "营业执照、销售税、产品标签、平台规定。", "普通牌照 149 美元起"],
      ["收款", "高风险品类的收款通道开通，防止账户被冻结。"],
      ["平台入驻", "亚马逊等平台的类目审核和上架。"],
      ["供应链和物流", "找工厂、验厂、清关、美国海外仓。一件代发即将上线。"],
      ["推广", "SEO、邮件、社交媒体、达人合作。", "小店每月 990 美元起"],
      ["品牌", "Logo、包装、品牌故事、产品图。"],
      ["策略和市场情报", "选品、定价，跟踪关税和政策变化，判断哪个市场值得做。"],
      ["拓展新市场", "加拿大、欧洲等市场的当地牌照、合规和物流。"],
      ["公司注册", "美国公司注册、EIN、银行开户、注册代理人。"],
      ["商标", "美国商标注册、亚马逊品牌备案、防跟卖。"],
      ["网站建设和店铺搭建", "独立站设计、落地页、品牌官网、Shopify 店铺搭建、产品页文案撰写、亚马逊 listing 优化。"],
      ["产品责任险", "对接保险，满足平台和渠道的投保要求。"],
      ["签证", "老板和员工赴美的工作签证、商务和旅游签证。"],
      ["产品认证核查", "核查 FCC、电池运输和材质检测报告，找出缺的证书并对接检测机构。"],
      ["批发和线下渠道", "批发平台、经销商、线下零售店入驻。"],
      ["招聘和薪资", "美国员工和外包招聘、发薪、劳动法合规。"]],
    note: "检测和认证由具备资质的实验室和认证机构完成，保险由持牌保险公司承保。快哉负责核查、对接和全程跟进。快哉不是律师事务所。",
    end: { h: "告诉我们您最头疼的是哪一块。", h2: "我们就从那里开始。", mail: "发邮件给我们" },
  },
};
// one small 3D object for each service, in the list's order (the founder, 2026-12-16: "for each of the 16 services add
// a custom designed emoji like style of airbnb and anthropic"): rendered once from scripts/art/services to
// site/img/services, soft and solid-colored, on the page itself with no tile behind them
const SVC_ICONS = ["open", "payments", "marketplaces", "logistics", "marketing", "brand", "strategy", "markets", "company", "trademark", "storefront", "insurance", "visas", "certification", "wholesale", "hiring"];
const svcBody = l => {
  const g = SVC[l];
  const box = `<form class="gv-quick" id="ask-${l}" action="/" method="get"><label><span class="gv-sr">${g.ask}</span><input name="ask" type="text" maxlength="200" autocomplete="off" placeholder="${g.ph}" required></label><button class="gv-btn" type="submit">${g.btn}</button></form>`;
  return `<section class="gv-hero gv-solo"><div class="gv-w">
<p class="gv-eye">${g.eye}</p>
<h1>${g.h1}</h1>
<p class="gv-lead">${g.lead}</p>
${box}
<ul class="gv-proof">${g.proof.map(x => `<li>${GV_OK}<span>${x}</span></li>`).join("")}</ul>
</div></section>
<section class="gv-sec" id="all-${l}"><div class="gv-w">
<div class="gv-head"><h2>${g.h} <span class="m">${g.h2}</span></h2></div>
<ol class="gv-svcs">
${g.items.map(([t, p, price], i) => `<li><img src="/img/services/${SVC_ICONS[i]}.webp" alt="" width="320" height="320" loading="lazy" decoding="async"><h3>${t}</h3><p>${p}${price ? `<b class="gv-price">${price}</b>` : ""}</p></li>`).join("\n")}
</ol>
<p class="gv-note gv-svc-note">${g.note}</p>
</div></section>
<section class="gv-end"><div class="gv-w">
<h2><span class="m">${g.end.h}</span> ${g.end.h2}</h2>
<div class="gv-ctas"><a class="gv-btn" href="#ask-${l}">${g.btn}</a><a class="gv-btn gv-ghost" href="mailto:support@placetta.com?subject=Services">${g.end.mail}</a></div>
</div></section>`;
};
infoPage({
  file: "site/services.html", path: "/services.html", title: "Services for selling in the United States", titleZh: "在美国做生意的 16 项服务", type: "WebPage",
  desc: "Sixteen services for merchants doing business in the United States: licenses and compliance, payments, marketplaces, supply chain, marketing, brand, company formation, trademarks, visas, hiring and more. Ordinary licenses from $149.",
  en: svcBody("en"), zh: svcBody("zh"), wide: true,
  headExtra: `\n<link rel="stylesheet" href="/government.css">\n${moneyAlts(MONEY.find(m => m.key === "services"))}\n`,
});

/* ------------------------------------------------------------ measured results (site/stats.js fills them in) */
// Every number on this page is measured on real filings and shown only with 20 or more behind it (public_outcomes in
// supabase/migrations/20261224200000_first_time_yes.sql). Until then the line says so. Nothing here is typed by hand.
const WAIT = ["We publish this once we have 20 filings.", "满 20 份申请后公布。"];
const statRows = l => [
  ["first_time_pct", "Approved by the agency the first time", "机构第一次就批准的比例"],
  ["licenses_approved", "Licenses approved by the agency", "机构已批准的许可证"],
  ["median_days", "Median days from submission to approval", "从提交到批准的天数中位数"],
  ["human_free_pct", "Filed with no person handling it after the owner's approval", "店主批准后全程无人经手的申请"],
  ["owner_touches", "Times the owner touched a license", "每张许可证店主操作次数"],
  ["owner_hours", "Owner's hours per license", "每张许可证店主所花小时"],
  ["fda_renewals", "FDA food facility renewals the FDA has confirmed", "FDA 已确认的食品设施注册续期"],
].map(([k, en, zh]) => `<tr data-metric="${k}"><th scope="row">${l ? zh : en}</th><td data-value>${WAIT[l]}</td></tr>`).join("");
infoPage({
  file: "site/stats.html", path: "/stats.html", title: "Placetta's measured results", titleZh: "快哉的实测结果", type: "WebPage",
  desc: "What Placetta's filings really take, measured on real filings and published only once 20 or more are behind a number.",
  en: `<div data-stats>
<p>These numbers are measured on Placetta's real filings, not estimated or picked. Test runs never count. A number appears here only once 20 or more real filings are behind it, and it always shows how many.</p>
<table><thead><tr><th scope="col">Measure</th><th scope="col">Result</th></tr></thead><tbody>${statRows(0)}</tbody></table>
<h2>Against the alternative</h2>
<div data-comparisons><p>We publish a comparison once we have 20 filings of a form and a public source for the other side: the agency's published processing time, an expediter's published price, or the agency's own estimate of the hours it takes to do yourself.</p></div>
<h2>How it is measured</h2>
<p>"The first time" means the license's first filing came back approved: never returned, never asked for more, never sent twice, whoever was at fault. Days are counted from the day a filing reached the agency to the day the agency approved it. An owner touch is an approval, an upload, picking up something Odelia handed back, or an answer; hours are estimated per touch. "No person" means nobody at Placetta and nothing more from the owner after the approval. Comparisons name their source and the day it was read.</p>
<p><a href="/about.html">About Placetta</a>, <a href="/editorial.html">how we source and check the guides</a>, <a href="/trust">trust and security</a>.</p>
<script src="/stats.js" defer></script>
</div>`,
  zh: `<div data-stats>
<p>这些数字来自快哉的真实申请实测，不是估算或挑选的。测试运行不计入。每个数字至少有 20 份真实申请支撑才会显示，并注明样本数。</p>
<table><thead><tr><th scope="col">指标</th><th scope="col">结果</th></tr></thead><tbody>${statRows(1)}</tbody></table>
<h2>与其他办法对比</h2>
<div data-comparisons><p>某张表格满 20 份申请、且另一方有公开来源（机构公布的办理时间、代办公司公布的价格，或机构自己估算的办理小时数）后，我们才公布对比。</p></div>
<h2>如何测量</h2>
<p>“第一次就批准”指该许可证的第一份申请直接获批：没有被退回，没有被要求补充，也没有重新提交，无论责任在谁。天数从申请送达机构之日算到机构批准之日。店主操作指一次批准、一次上传、处理 Odelia 交回的事项或一次回复；小时数按每次操作估算。“无人经手”指店主批准后，快哉无人参与，店主也无需再做任何事。每项对比都注明来源和读取日期。</p>
<p><a href="/about.html">关于快哉</a>、<a href="/editorial.html">我们如何核对来源</a>、<a href="/trust">信任与安全</a>。</p>
</div>`,
});


/* ------------------------------------------------------------ the pages that sell (scripts/seo/money.mjs)
   One page per language, each its own canonical, with hreflang to the others (en, zh-Hans, zh-Hant, x-default). They use
   the info pages' shell (site/trust.html), with every relative link made absolute (they live under /zh/ and /zh-hant/),
   no data-block (legal.js would hide a single-language article), the page's language stored before legal.js reads it,
   and the language buttons taking the reader to the twin page. */
function moneyAlts(m) {
  return [`<link rel="alternate" hreflang="en" href="${ORIGIN}${m.en}">`, `<link rel="alternate" hreflang="zh-Hans" href="${ORIGIN}${m.zh}">`,
    `<link rel="alternate" hreflang="zh-Hant" href="${ORIGIN}${m.hant}">`, `<link rel="alternate" hreflang="x-default" href="${ORIGIN}${m.en}">`].join("\n");
}
/* A Traditional page on the info pages' shell keeps to one script: nothing on it is converted in the browser (site/hant.js,
   PINNED), and the scripts that write Chinese on it are Traditional copies, like the landing page's. Until Dec 24 its
   header and footer were Simplified over a Traditional article. */
for (const n of ["legal", "nav", "fda-renewal"]) put(`site/${n}.hant.js`, hantScript(readFileSync(`site/${n}.js`, "utf8")));
/* and a Chinese page says its menu and footer in Chinese before any script runs (Dec 24): they were English until nav.js and
   legal.js wrote over them, and the header moved as the words changed length. The words are those scripts' own. */
const NAV_T = new Function("return (" + cutDecl(readFileSync("site/nav.js", "utf8").replace("var T = ", "const T = "), "T").code + ")")(), LEGAL_UI = new Function("return (" + cutDecl(readFileSync("site/legal.js", "utf8"), "UI").code + ")")();
const zhShell = (html, conv = x => x) => html.replace(/(<[^<>]*\sdata-n="([^"]+)"[^<>]*>)[^<]*(?=<)/g, (m, a, k) => NAV_T[k] ? a + esc(conv(NAV_T[k][1])) : m)
  .replace(/(<[^<>]*\sdata-ui="([^"]+)"[^<>]*>)[^<]*(?=<)/g, (m, a, k) => LEGAL_UI.zh[k] ? a + esc(conv(LEGAL_UI.zh[k])) : m)
  .replace(/<[^<>]*\sdata-n-aria="([^"]+)"[^<>]*>/g, (m, k) => NAV_T[k] ? m.replace(/\saria-label="[^"]*"/, ` aria-label="${esc(conv(NAV_T[k][1]))}"`) : m)
  .replace(/(data-lang="en" aria-pressed=")true"/g, '$1false"').replace(/(<button[^<>]*data-lang="zh" aria-pressed=")false("[^<>]*>)/g, (m, a, b) => (/data-script="hant"/.test(b) === (conv("简") !== "简") ? a + "true" + b : m));
const pinHant = (html, hans) => html.replace(/<html lang="zh-Hant"/, `<html lang="zh-Hant" data-zh-script="hant" data-hans="${hans}"`).replace(/src="\/?(legal|nav|fda-renewal|wall)\.js(\?v=[0-9a-f]+)?"/g, 'src="/$1.hant.js"');
const MONEY_CSS = `<style>.mlead{font-size:1.1em}.mcta{display:flex;flex-wrap:wrap;gap:12px;margin:32px 0}.mcta .btn{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:999px;text-decoration:none;font-weight:600}.mcta .b-ink{background:#1f2a37;color:#fff}.mcta .b-out{border:1px solid currentColor;color:inherit}.moffers{display:grid;grid-template-columns:1fr;gap:16px;margin:24px 0}@media(min-width:600px){.moffers{grid-template-columns:1fr 1fr}}.moff{border:1px solid rgba(0,0,0,.12);border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:8px}.moff h2{margin:0;font-size:1rem;font-weight:500}.moff p{margin:0}.moff .mp{font-size:1.6rem;font-weight:600}.moff .mp small{font-size:.9rem;font-weight:400}.moff a{margin-top:auto}.mtw{overflow-x:auto}.mtw table{width:100%;border-collapse:collapse}.mtw th,.mtw td{text-align:left;vertical-align:top;padding:10px 12px 10px 0;border-bottom:1px solid rgba(0,0,0,.08)}</style>`;
function moneyPage(m, lang) {
  const path = m[lang], zhish = lang !== "en", L = lang === "en" ? "en" : "zh";
  // the pay page is one page in every script: a link from the Traditional page opens it in Traditional (site/hant.js)
  const conv = x => lang === "hant" ? toHant(x).replace(/href="\/start\?lang=zh"/g, 'href="/start?lang=zh#script=hant"') : x;
  const title = conv(m.title[L]), desc = conv(m.desc[L]), h1 = conv(m.h1[L]), body = conv(m.body[L].join("\n"));
  const htmlLang = { en: "en", zh: "zh-CN", hant: "zh-Hant" }[lang], store = L;
  let html = shellHead.replace(/<html lang="[^"]*"/, `<html lang="${htmlLang}"`).replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">\n?/, "").replace(/<!-- seo:head -->[\s\S]*?<!-- \/seo:head -->\n?/, "<!-- seo:head --><!-- /seo:head -->\n")
    + `<main class="lw">\n<article lang="${htmlLang}" class="trust">\n<h1>${esc(h1)}</h1>\n${body}\n</article>\n` + shellFoot;
  html = html.replace(/(href|src)="(?!mailto:|https?:|\/|#|data:)([^"]+)"/g, '$1="/$2"').replace(/ data-home="[^"]*"/g, "").replace(/data-legal="(?!\/)([^"]+)"/g, 'data-legal="/$1"')
    .replace("</head>", `<script>try{localStorage.setItem("placetta-lang","${store}")}catch(e){}</script>\n${MONEY_CSS}\n</head>`)
    .replace("</body>", `<script>(function(){var to={en:${JSON.stringify(m.en)},zh:${JSON.stringify(m.zh)},hant:${JSON.stringify(m.hant)}};document.querySelectorAll(".lt [data-lang]").forEach(function(b){b.addEventListener("click",function(e){var k=b.dataset.lang==="en"?"en":(b.dataset.script==="hant"?"hant":"zh");if(location.pathname!==to[k]){e.stopImmediatePropagation();location.href=to[k];}},true);});})();</script>\n</body>`);
  const d = dated(path, html);
  const crumbs = crumbsLd([[zhish ? "快哉" : "Placetta", zhish ? "/zh" : "/"], [title.replace(/[｜|].*$/, "").trim(), path]]);
  // as fast as the landing (the founder, 2026-12-22): Newsreader preloaded from 768px only, as the landing does (its
  // stand-in keeps a phone's headline still), and no Vercel analytics script, which the live host answers with a 404
  html = html.replace(/\n?<script defer src="\/_vercel\/insights\/script\.js"><\/script>/g, "");
  const wp = { ...webPageLd({ path, title, desc, d }), inLanguage: htmlLang };
  const ld = [wp, crumbs];
  if (m.service) {
    const tm = m.service === "trademark";
    const offer = (name, price, unit) => ({ "@type": "Offer", name, price, priceCurrency: "USD", ...(unit ? { priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency: "USD", unitText: unit } } : {}), seller: { "@id": ORG_ID } });
    ld.push({ "@context": "https://schema.org", "@type": "Service", "@id": ORIGIN + path + "#service", name: tm ? "US trademark registration" : "US licenses, permits and trademarks",
      serviceType: tm ? "Trademark registration" : "Business licenses, permits and registrations", provider: { "@id": ORG_ID }, areaServed: "US", availableLanguage: ["English", "Chinese"], url: ORIGIN + path,
      offers: tm ? [offer("US trademark, one class, all in", TM.class, "class"), offer("US trademark and DBA", TM.dba)]
        : [offer("Store plan, month to month", 149, "store a month"), offer("Store plan, billed yearly", 1490, "store a year"), offer("New license, permit or registration", 149, "license"),
          offer("Complex license", 999, "license"), offer("Renewal outside the plan", 99, "renewal"), offer("US trademark, one class, all in", TM.class, "class"), offer("US trademark and DBA", TM.dba)] });
  }
  html = block(html, "head", head({ path, title, desc, zh: zhish, locale: zhish ? "zh_CN" : "en_US", extra: SERIF_PRELOAD + "\n" + moneyAlts(m), ld }), "</title>");
  put(`site${path}.html`, lang === "hant" ? pinHant(zhShell(html, toHant), m.zh) : lang === "zh" ? zhShell(html) : html);
}
for (const m of MONEY) for (const lang of ["en", "zh", "hant"]) if (!(lang === "en" && m.enExists)) moneyPage(m, lang);
/* ------------------------------------------------------------ the FDA renewal (scripts/seo/fda.mjs), one page a language */
const FDA_HEAD = `\n<link rel="stylesheet" href="/government.css">\n<link rel="stylesheet" href="/fda-renewal.css">\n<script src="/fda-renewal.js" defer></script>\n`;
for (const lang of ["en", "zh", "hant"]) {
  const path = FDA_PATHS[lang], L = lang === "en" ? "en" : "zh", conv = x => lang === "hant" ? toHant(x) : x, htmlLang = { en: "en", zh: "zh-CN", hant: "zh-Hant" }[lang];
  const title = conv(FDA_META.title[L]), desc = conv(FDA_META.desc[L]);
  let html = shellHead.replace(/<html lang="[^"]*"/, `<html lang="${htmlLang}"`).replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">\n?/, "").replace(/<!-- seo:head -->[\s\S]*?<!-- \/seo:head -->\n?/, "<!-- seo:head --><!-- /seo:head -->\n")
    + `<main class="gvm">\n<article lang="${htmlLang}" class="gv">\n${conv(fdaBody(L))}\n</article>\n` + shellFoot;
  html = html.replace(/(href|src)="(?!mailto:|https?:|\/|#|data:)([^"]+)"/g, '$1="/$2"').replace(/ data-home="[^"]*"/g, "").replace(/data-legal="(?!\/)([^"]+)"/g, 'data-legal="/$1"')
    .replace("</head>", `<script>try{localStorage.setItem("placetta-lang","${L}")}catch(e){}</script>\n</head>`)
    .replace("</body>", `<script>(function(){var to=${JSON.stringify(FDA_PATHS)};document.querySelectorAll(".lt [data-lang]").forEach(function(b){b.addEventListener("click",function(e){var k=b.dataset.lang==="en"?"en":(b.dataset.script==="hant"?"hant":"zh");if(location.pathname!==to[k]){e.preventDefault();e.stopImmediatePropagation();location.href=to[k]}},true)})})()</script>\n</body>`)
    .replace(/\n?<script defer src="\/_vercel\/insights\/script\.js"><\/script>/g, "");
  const d = dated(path, html);
  html = block(html, "head", head({ path, title, desc, zh: L === "zh", locale: L === "zh" ? "zh_CN" : "en_US", extra: SERIF_PRELOAD + "\n" + moneyAlts(FDA_PATHS) + FDA_HEAD, ld: [
    { ...webPageLd({ path, title, desc, d }), inLanguage: htmlLang }, crumbsLd([[L === "zh" ? conv("快哉") : "Placetta", lang === "en" ? "/" : lang === "zh" ? "/zh" : "/zh-hant"], [title.replace(/[｜|:：].*$/, "").trim(), path]]),
    { "@context": "https://schema.org", "@type": "Service", "@id": ORIGIN + path + "#service", name: "FDA food facility registration renewal, 2026", serviceType: "FDA food facility registration renewal", provider: { "@id": ORG_ID }, areaServed: "Worldwide", availableLanguage: ["English", "Chinese"], url: ORIGIN + path,
      offers: { "@type": "Offer", price: FDA.usd, priceCurrency: "USD", availabilityEnds: FDA.ordersUntil, priceSpecification: { "@type": "UnitPriceSpecification", price: FDA.usd, priceCurrency: "USD", unitText: "facility" }, seller: { "@id": ORG_ID } } },
    { "@context": "https://schema.org", "@type": "FAQPage", "@id": ORIGIN + path + "#faq", inLanguage: htmlLang, mainEntity: fdaFaq(L).map(([q, a]) => ({ "@type": "Question", name: conv(q), acceptedAnswer: { "@type": "Answer", text: conv(a) } })) }] }), "</title>");
  put(`site${path}.html`, lang === "hant" ? pinHant(zhShell(html, toHant), FDA_PATHS.zh) : lang === "zh" ? zhShell(html) : html);
}
infoPage({ file: "site/fda-renewal-thanks.html", path: "/fda-renewal-thanks.html", title: "Your FDA renewal order", titleZh: "您的 FDA 续期订单", type: "WebPage", wide: true, headExtra: FDA_HEAD,
  desc: "Your FDA food facility renewal order: tell us the facility, and see what has to be settled before it is submitted.", en: fdaThanks("en"), zh: fdaThanks("zh") });
put("site/fda-renewal-thanks.html", out.get("site/fda-renewal-thanks.html").replace('<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">', '<meta name="robots" content="noindex">'));
/* ------------------------------------------------------------ why Placetta (scripts/seo/why.mjs), one page a language, built as the FDA page is */
put("site/why.css", whyCss(readFileSync("site/landing.css", "utf8")));
for (const lang of ["en", "zh", "hant"]) {
  const path = WHY_PATHS[lang], L = lang === "en" ? "en" : "zh", conv = x => lang === "hant" ? toHant(x) : x, htmlLang = { en: "en", zh: "zh-CN", hant: "zh-Hant" }[lang];
  const title = conv(WHY_META.title[L]), desc = conv(WHY_META.desc[L]);
  let html = shellHead.replace(/<html lang="[^"]*"/, `<html lang="${htmlLang}"`).replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">\n?/, "").replace(/<!-- seo:head -->[\s\S]*?<!-- \/seo:head -->\n?/, "<!-- seo:head --><!-- /seo:head -->\n")
    + `<main class="gvm">\n${odSymbol(readFileSync("site/index.html", "utf8"))}\n<article lang="${htmlLang}" class="gv">\n${conv(whyBody(L))}\n</article>\n` + shellFoot;
  html = html.replace(/(href|src)="(?!mailto:|https?:|\/|#|data:)([^"]+)"/g, '$1="/$2"').replace(/ data-home="[^"]*"/g, "").replace(/data-legal="(?!\/)([^"]+)"/g, 'data-legal="/$1"')
    .replace("</head>", `<script>try{localStorage.setItem("placetta-lang","${L}")}catch(e){}</script>\n</head>`)
    .replace("</body>", `<script>(function(){var to=${JSON.stringify(WHY_PATHS)};document.querySelectorAll(".lt [data-lang]").forEach(function(b){b.addEventListener("click",function(e){var k=b.dataset.lang==="en"?"en":(b.dataset.script==="hant"?"hant":"zh");if(location.pathname!==to[k]){e.preventDefault();e.stopImmediatePropagation();location.href=to[k]}},true)})})()</script>\n<script>(function(){var p=document.getElementById("whyPap");if(!p||!window.IntersectionObserver)return;p.classList.add("wait");new IntersectionObserver(function(e,o){if(e.some(function(x){return x.isIntersecting})){p.classList.remove("wait");o.disconnect()}},{threshold:.25}).observe(p)})()</script>\n</body>`)
    .replace(/\n?<script defer src="\/_vercel\/insights\/script\.js"><\/script>/g, "");
  const d = dated(path, html);
  html = block(html, "head", head({ path, title, desc, zh: L === "zh", locale: L === "zh" ? "zh_CN" : "en_US", extra: SERIF_PRELOAD + "\n" + moneyAlts(WHY_PATHS) + `\n<link rel="stylesheet" href="/government.css">\n<link rel="stylesheet" href="/why.css">\n<script src="/wall.js" defer></script>\n`, ld: [
    { ...webPageLd({ path, title, desc, d }), inLanguage: htmlLang }, crumbsLd([[L === "zh" ? conv("快哉") : "Placetta", lang === "en" ? "/" : lang === "zh" ? "/zh" : "/zh-hant"], [title.replace(/[｜|:：].*$/, "").trim(), path]])] }), "</title>");
  put(`site${path}.html`, lang === "hant" ? pinHant(zhShell(html, toHant), WHY_PATHS.zh) : lang === "zh" ? zhShell(html) : html);
}
const MONEY_PATHS = MONEY.flatMap(m => [...(m.enExists ? [] : [m.en]), m.zh, m.hant]);
/* ------------------------------------------------------------ sitemaps, robots, llms.txt */
const PAGES = ["/", "/zh", "/zh-hant", ...MONEY_PATHS, ...Object.values(FDA_PATHS), ...Object.values(WHY_PATHS), "/customers", ...STORY_PATHS, "/more.html", "/about.html", "/editorial.html", "/compare.html", "/stats.html", "/partners.html", "/government.html", "/sponsor.html", "/visas.html", "/together.html", ...VISA_DATA.places.map(p => "/visas/" + visaSlug(p)), ...HELD_PAGES.map(heldPath), "/refer.html", "/giftcards.html", "/services.html", "/help/", ...[...out.keys()].filter(f => /^site\/help\/.+\/index\.html$/.test(f)).map(f => f.slice(4).replace(/index\.html$/, "")), "/trust", "/ai.html", "/privacy.html", "/terms.html", "/authorization.html", "/dpa.html"];
// every page in the sitemap is dated by its content, like the rest: a page left undated took today's date on every
// run, so the sitemap went stale at each midnight UTC and test:seo failed on any push the next day (/customers, Dec 2026)
for (const p of PAGES.filter(p => !NEXT[p])) {
  const f = [`site${p}`, `site${p}.html`, `site${p}index.html`].find(f => out.has(f) || (existsSync(f) && statSync(f).isFile()));
  if (!f) throw new Error(`seo: no file for ${p} to date its sitemap entry`);
  dated(p, read(f));
}
const pagesXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map(p => `<url><loc>${ORIGIN}${p}</loc><lastmod>${NEXT[p].d}</lastmod></url>`).join("\n")}\n</urlset>\n`;
put("site/sitemaps/pages.xml", pagesXml);
const maps = [...new Set(["pages.xml", ...readdirSync("site/sitemaps").filter(f => f.endsWith(".xml"))])].sort();
const lastOf = f => { const x = f === "pages.xml" ? pagesXml : readFileSync("site/sitemaps/" + f, "utf8"); return [...x.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m => m[1]).sort().pop() ?? TODAY; };
put("site/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${maps.map(f => `<sitemap><loc>${ORIGIN}/sitemaps/${f}</loc><lastmod>${lastOf(f)}</lastmod></sitemap>`).join("\n")}\n</sitemapindex>\n`);
// Daum (Korea) verifies site ownership from this comment at the bottom of robots.txt (Dec 2026)
const DAUM = "#DaumWebMasterTool:61d8c8ddf79117b32cb13cea98f4c208b6b1cf208770d5b98fca6edcd04c1157:51hRLgTJBLVdxbR1mhmmuw==";
// search engines and AI answer engines are welcome on the website and the guides; the app stays private
const bots = ["Googlebot", "Googlebot-Image", "Googlebot-Video", "Googlebot-News", "Google-InspectionTool", "GoogleOther", "Bingbot", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot", "Applebot-Extended", "Baiduspider", "Bytespider", "Sogou web spider", "360Spider", "YisouSpider", "YandexBot", "DuckDuckBot", "meta-externalagent", "MistralAI-User", "cohere-ai", "Amazonbot", "DuckAssistBot", "PetalBot", "Yeti", "Google-CloudVertexBot", "CCBot", "SeznamBot", "coccocbot-web", "Daumoa", "YandexAdditional", "YandexAdditionalBot", "xAI-SearchBot"];
put("site/robots.txt", `${bots.map(b => `User-agent: ${b}\nAllow: /\nDisallow: /app/\n`).join("\n")}\nUser-agent: *\nAllow: /\nDisallow: /app/\n\nSitemap: ${ORIGIN}/sitemap.xml\n\n${DAUM}\n`);
const helpLinks = [...out.keys()].filter(f => /^site\/help\/.+\/index\.html$/.test(f)).map(f => { const h = out.get(f); return `- [${strip((h.match(/<title>([^<]*)</) ?? [, ""])[1]).replace(/ \| Placetta Help Center$/, "")}](${ORIGIN}${f.slice(4).replace(/index\.html$/, "")})`; });
put("site/llms.txt", `# Placetta

> ${DESCRIPTION} Placetta (Chinese name 快哉) maps every license, permit and registration a store needs for its address, fills the official government forms, files them after the customer approves, and tracks renewals, inspections and rule changes. It works in English and Chinese.

${faqA(/Who files/, 0)}

Trademarks, patents, EIN and ITIN: ${faqA(/trademarks, patents, EIN and ITIN/, 0).replace(/^Yes\. /, "")}

Free license guides: ${cov.cities} cities in ${cov.countries} countries (${cov.us_cities} in the US), ${cov.business_kinds} kinds of business, ${cov.official_forms} official forms, in English and Chinese. Every guide lists the filings in the order they are made, with the agency, how each is filed, the government fee and a link to the agency's own page. Agencies change requirements; check the agency's page before filing. Placetta is not a law firm and does not give legal advice.

## 中文简介
${DESCRIPTION_ZH}快哉为每个门店地址梳理所需的全部执照、许可和登记，填写政府官方表格，经客户批准后提交，并跟踪续期、检查和规则变化。中英文服务。

## Start here
- [Placetta](${ORIGIN}/): what it does, pricing and the FAQ
- [快哉 (Placetta in Chinese)](${ORIGIN}/zh): the same page in Simplified Chinese
- [快哉（繁體中文）](${ORIGIN}/zh-hant): the same page in Traditional Chinese
- [中文开店许可指南](${ORIGIN}/guides/zh/): every city guide in Chinese
- [中文開店許可指南（繁體）](${ORIGIN}/guides/zh-hant/): every city guide in Traditional Chinese
- [About Placetta](${ORIGIN}/about.html): the company, what it does, where it works and its prices
- [How the guides are sourced and checked](${ORIGIN}/editorial.html): the official-source rule
- [Measured results](${ORIGIN}/stats.html): what Placetta's filings take, published once 20 real filings are behind a number
- [License guides, city by city](${ORIGIN}/guides/): every city, business and official form
- [License renewal deadlines](${ORIGIN}/guides/renewal-deadlines): the US licenses, registrations and yearly reports that fall due on a fixed day, by month, each with its agency's rule (as a calendar file: ${ORIGIN}/guides/renewal-deadlines.ics)
- [FDA food facility registration renewal](${ORIGIN}/guides/answers/renew-fda-food-facility-registration): due December 31 of every even-numbered year, how to do it, and what a missed one means
- [Full text of the answers and city guides](${ORIGIN}/llms-full.txt)
- [Structured data for all guides](${ORIGIN}/guides/data.json)

## Travel visas by destination
Each page gives the visa route for that destination, who issues it, the government fee, whether it is applied for online, the government's own sentence and the day it was read; Odelia prepares the application from the trip details.
${[...VISA_DATA.places].sort((a, b) => a.name[0].localeCompare(b.name[0])).map(p => `- [${p.name[0]} visa requirements](${ORIGIN}/visas/${visaSlug(p)})`).join("\n")}

## Where a visa you already have lets you go
Each page gives the countries that let a visitor in on that visa instead of asking for their own, with each government's own sentence and conditions, and how many places it adds to sixteen passports.
${HELD_PAGES.map(v => `- [Countries you can visit with a ${HELD.v[v][0]}](${ORIGIN}${heldPath(v)})`).join("\n")}

## For agents
Every page of the website and the Help Center has a Markdown copy beside it, the page's name with .md (a folder's page: index.md): [${ORIGIN}/index.md](${ORIGIN}/index.md), [a help article](${ORIGIN}/help/essentials/sign-in/index.md). The city guides and answers have none (the host takes 20,000 files); their full text is in [llms-full.txt](${ORIGIN}/llms-full.txt) and their data in [guides/data.json](${ORIGIN}/guides/data.json).
- [Setup guide for agents](${ORIGIN}/SKILL.md): connect Placetta's MCP server (${ORIGIN}/mcp) to Claude, ChatGPT, Claude Code, Codex, Cursor or any MCP client, then map, price and start a business's licenses; the landing page's "Start with your agent" hands a person this guide
- [What agents may read and use](${ORIGIN}/agents.txt): the public pages, the plan preview, the MCP server and how a person starts; not the signed-in app (/app/)
- [News, guides and help as they change](${ORIGIN}/feed.xml) (Atom; [RSS](${ORIGIN}/rss.xml))
- [The plan preview and Partner API (OpenAPI)](${ORIGIN}/openapi.json)
- [Placetta's MCP server](${ORIGIN}/.well-known/mcp/server-card.json): at ${ORIGIN}/mcp. No sign-in for permit plans, visa routes, regulated licenses, prices, a priced quote, ordering Placetta for a business and a start link for the person; a customer's own stores are read only and ask them to sign in
- [Buying Placetta for a business](${ORIGIN}/agents.txt): quote, then request_order once your person agrees; nothing is filed or charged without the business's approval

## Pricing
${TIERS.map(x => `- ${x.l[0]}: ${x.v[0]}${x.u[0]}. ${x.ps[0]}. ${x.n[0]}`.replace(/\.\./g, ".")).join("\n")}
- ${strip(FAQ[0][1][0]).replace(/ See pricing$/, "")}

## Guides by kind of business
${data.hubs.business.map(x => `- [${x.name}](${x.url})`).join("\n")}

## Guides by kind of permit
${data.hubs.permits.map(x => `- [${x.name}](${x.url})`).join("\n")}

## Guides by US state
${data.hubs.states.map(x => `- [${x.name}](${x.url})`).join("\n")}
${(() => { const sb = data.hubs.state_business ?? [], eg = [["California", "restaurant"], ["Texas", "restaurant"], ["New York State", "retail store"], ["Florida", "coffee shop"]].map(([st, b]) => sb.find(x => x.state === st && x.business === b)).filter(Boolean);
  return eg.length ? `\nEach state also has a guide per kind of business: the federal and state filings every city there shares, in order, then what each city adds. ${eg.map(x => `[${x.business[0].toUpperCase() + x.business.slice(1)} in ${x.state}](${x.url})`).join(", ")}. All ${sb.length} are in [data.json](${ORIGIN}/guides/data.json) under hubs.state_business.\n` : ""; })()}
## Answers
${data.answers.map(a => `- [${a.question}](${a.url})`).join("\n")}

## Cities
${data.cities.map(c => `- [${c.city}, ${c.country}](${c.url})`).join("\n")}

## Help Center
${helpLinks.join("\n")}

## For government
- [Placetta for government](${ORIGIN}/government.html): AI services for permit offices. Applications checked against the office's own checklists before they're filed, answers for applicants in English or Chinese, a Monday report for the permit team, and a 90-day pilot for one permit type at $9,500, half of it due only if returns fall.
- [Sponsor the guides](${ORIGIN}/sponsor.html): for companies whose products owners use to open and run a business. A logo and link in the "Sponsored by" strip on every guide, in every language, marked rel="sponsored"; sponsors never change what a guide says; priced by written quote.

## Trust
- [Trust and security](${ORIGIN}/trust)
- [How Placetta's AI works](${ORIGIN}/ai.html)
- [Privacy Policy](${ORIGIN}/privacy.html)
- [Terms of Service](${ORIGIN}/terms.html)
`);
/* The published prices, for the MCP server's `pricing` tool (src/mcpServer.ts), so an AI agent quotes exactly what the
   landing page shows. Written from the same TIERS and the first FAQ answer; never edited by hand. */
put("src/publishedPrices.ts", `/* Generated by \`npm run seo\` from the landing page's price table (site/landing.js, TIERS and the first FAQ answer).
   Don't edit: change the landing page, then run \`npm run seo\`. Read by the MCP server's pricing tool (src/mcpServer.ts). */
export type PublishedPrice = { name: [string, string]; price: [string, string]; terms: [string, string]; note: [string, string] };
export const PUBLISHED_PRICES: PublishedPrice[] = ${JSON.stringify(TIERS.map(x => ({ name: x.l, price: [0, 1].map(i => `${x.v[i]}${x.u[i]}`), terms: x.ps, note: x.n })), null, 2)};
export const PRICE_SUMMARY: [string, string] = ${JSON.stringify([0, 1].map(i => strip(FAQ[0][1][i]).replace(/ See pricing$/, "").replace(/\s*查看价格$/, "")))};
`);
put(DATES_FILE, JSON.stringify(Object.fromEntries(Object.entries({ ...NEXT }).sort()), null, 0).replace(/},"/g, '},\n"') + "\n");

/* ------------------------------------------------------------ the 简 / 繁 switch, written into every page
   site/hant.js used to add the 繁 button after the page drew, widening the header (docs/LESSONS.md, 2026-12-10). The
   build writes it, in the same markup; hant.js wires what it finds. The guides have their own switch (links). */
for (const f of readdirSync("site", { recursive: true }).map(String).filter(f => f.endsWith(".html") && !f.startsWith("guides/")).map(f => "site/" + f)) {
  const cur = out.has(f) ? out.get(f) : readFileSync(f, "utf8");
  let next = hantSwitches(cur);
  // a page that opens in Chinese links the Chinese faces' sheet next to the Latin one (scripts/fonts.mjs, 2026-12-10)
  if (/<html[^>]*\slang="zh/.test(next) && !next.includes('href="/fonts/fonts-zh.css"')) next = next.replace('<link rel="stylesheet" href="/fonts/fonts.css">', '<link rel="stylesheet" href="/fonts/fonts.css">\n<link rel="stylesheet" href="/fonts/fonts-zh.css">');
  if (next !== cur) put(f, next);
}

/* ------------------------------------------------------------ every address on the site as the page answers at it
   (scripts/seo/config.mjs, prettyUrls): the pages this build wrote and every other page, sitemap and text file of the
   website. The guides write theirs (build-guides.mts); the app is not the website. */
const WEB = f => /^site\/(?!guides\/|app\/|vendor\/).*\.(html|xml|txt)$/.test(f) && !/^site\/sitemaps\/guides-/.test(f);
for (const f of readdirSync("site", { recursive: true }).map(String).map(f => "site/" + f).filter(WEB)) if (!out.has(f) && statSync(f).isFile()) {
  const cur = readFileSync(f, "utf8"), next = prettyUrls(cur);
  if (next !== cur) put(f, next);
}
for (const [f, s] of out) if (WEB(f)) out.set(f, prettyUrls(s));

/* ------------------------------------------------------------ Google Analytics 4, on every page once GA4_ID is set
   One first-party file, /ga.js, written here with the ID, and one tag before </head> on every page of the website (the
   guides included, which the build writes before this runs; not the app, and not an engine's verification file). With
   no ID the tag comes off every page and /ga.js is removed, so nothing loads from Google.
   Consent Mode v2: ads storage is always denied (the site runs no ads). Analytics is denied by default in the European
   Economic Area, the UK and Switzerland, where cookies need consent, so Google counts those visits without a cookie;
   elsewhere it is granted. A visit that arrives from an AI assistant (ChatGPT, Perplexity, Claude, Gemini, Copilot, Grok,
   Le Chat, Doubao, DeepSeek, Kimi, Yuanbao, Qwen) is also sent as an ai_referral event with the assistant's host. */
const GA_TAG = '<script defer src="/ga.js"></script>';
const GA_FILE = "site/ga.js";
/* Where visitors click, read and leave, kept in Placetta's own database (site/track.js, supabase/functions/events). */
const TRACK_TAG = '<script defer src="/track.js"></script>';
/* A page a visitor is about to open is fetched as their pointer rests on its link or their finger touches it
   (speculation rules, "moderate"): the next page's HTML is already here when the click lands, so it opens at once.
   Only prefetch, never prerender, so no page runs its scripts (or counts a visit) before it's really opened; the app
   and the API are left out. The site's CSP allows it with 'inline-speculation-rules' (vercel.json). */
const SPECULATION_TAG = '<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/app/*"}},{"not":{"href_matches":"/api/*"}},{"not":{"selector_matches":"[download],[target=_blank]"}}]},"eagerness":"moderate"}]}</script>';
const GA_SKIP = f => /^site\/(app|vendor)\//.test(f) || /^site\/(yandex_[0-9a-f]+|google[0-9a-f]+|naver[0-9a-f]+)\.html$/.test(f);
if (CLARITY_ID && !/^[a-z0-9]{8,12}$/.test(CLARITY_ID)) { console.error(`seo: CLARITY_ID "${CLARITY_ID}" isn't a Clarity project ID (lowercase letters and digits)`); process.exit(1); }
if (BAIDU_TONGJI_ID && !/^[0-9a-f]{32}$/.test(BAIDU_TONGJI_ID)) { console.error(`seo: BAIDU_TONGJI_ID "${BAIDU_TONGJI_ID}" isn't a Baidu Tongji code (32 hex characters)`); process.exit(1); }
if (YANDEX_METRICA_ID && !/^[0-9]{5,12}$/.test(YANDEX_METRICA_ID)) { console.error(`seo: YANDEX_METRICA_ID "${YANDEX_METRICA_ID}" isn't a Yandex Metrica counter number`); process.exit(1); }
if (AHREFS_ANALYTICS_KEY && !/^[A-Za-z0-9_-]{8,64}$/.test(AHREFS_ANALYTICS_KEY)) { console.error(`seo: AHREFS_ANALYTICS_KEY "${AHREFS_ANALYTICS_KEY}" isn't an Ahrefs data-key`); process.exit(1); }
const ANALYTICS_ON = !!(GA4_ID || CLARITY_ID || BAIDU_TONGJI_ID || YANDEX_METRICA_ID || AHREFS_ANALYTICS_KEY);
if (GA4_ID && !/^G-[A-Z0-9]{6,12}$/.test(GA4_ID)) { console.error(`seo: GA4_ID "${GA4_ID}" isn't a GA4 measurement ID (G- and letters or digits)`); process.exit(1); }
const EEA = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH"];
const AI_HOSTS = ["chatgpt.com", "chat.openai.com", "perplexity.ai", "claude.ai", "gemini.google.com", "copilot.microsoft.com", "grok.com", "chat.mistral.ai", "doubao.com", "chat.deepseek.com", "kimi.moonshot.cn", "kimi.com", "yuanbao.tencent.com", "tongyi.aliyun.com", "qianwen.com", "yiyan.baidu.com"];
if (ANALYTICS_ON) put(GA_FILE, `/* Site analytics (Google Analytics 4, Microsoft Clarity, Baidu Tongji, Yandex Metrica, Ahrefs). Written by scripts/seo/build.mjs from the IDs in
   scripts/seo/config.mjs; do not edit. */
${CLARITY_ID ? `(function (c, l, a, r, i, t, y) {
  c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
  t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
  y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
})(window, document, "clarity", "script", ${JSON.stringify(CLARITY_ID)});
` : ""}${GA4_ID ? `(function () {
  var id = ${JSON.stringify(GA4_ID)};
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  var no = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
  gtag("consent", "default", Object.assign({ analytics_storage: "denied", region: ${JSON.stringify(EEA)} }, no));
  gtag("consent", "default", Object.assign({ analytics_storage: "granted" }, no));
  gtag("js", new Date());
  gtag("config", id);
  try {
    var ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\\./, "") : "";
    var ai = ${JSON.stringify(AI_HOSTS)};
    for (var i = 0; i < ai.length; i++) if (ref === ai[i] || ref.slice(-ai[i].length - 1) === "." + ai[i]) { gtag("event", "ai_referral", { ai_source: ai[i] }); break; }
  } catch (e) {}
  var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + id; document.head.appendChild(s);
})();
` : ""}${BAIDU_TONGJI_ID ? `var _hmt = window._hmt = window._hmt || [];
(function () { var s = document.createElement("script"); s.async = true; s.src = "https://hm.baidu.com/hm.js?" + ${JSON.stringify(BAIDU_TONGJI_ID)}; document.head.appendChild(s); })();
` : ""}${YANDEX_METRICA_ID ? `(function (m, e, t, r, i, k, a) {
  m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); }; m[i].l = 1 * new Date();
  k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
})(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
ym(${Number(YANDEX_METRICA_ID)}, "init", { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false });
` : ""}${AHREFS_ANALYTICS_KEY ? `(function () { var s = document.createElement("script"); s.async = true; s.src = "https://analytics.ahrefs.com/analytics.js"; s.setAttribute("data-key", ${JSON.stringify(AHREFS_ANALYTICS_KEY)}); document.head.appendChild(s); })();
` : ""}`);
else if (existsSync(GA_FILE) && !CHECK) rmSync(GA_FILE);
for (const f of readdirSync("site", { recursive: true }).map(String).filter(f => f.endsWith(".html")).map(f => "site/" + f)) {
  if (GA_SKIP(f)) continue;
  const cur = out.has(f) ? out.get(f) : readFileSync(f, "utf8");
  let next = cur.replace("\n" + GA_TAG, "").replace(GA_TAG, "").replace("\n" + TRACK_TAG, "").replace(TRACK_TAG, "");
  if (ANALYTICS_ON && next.includes("</head>")) next = next.replace("</head>", GA_TAG + "\n</head>");
  // Placetta's own event log (site/track.js): on every page, whatever outside analytics are set up
  next = next.replace("\n" + SPECULATION_TAG, "").replace(SPECULATION_TAG, "");
  if (next.includes("</head>")) next = next.replace("</head>", TRACK_TAG + "\n" + SPECULATION_TAG + "\n</head>");
  if (next === cur) continue;
  // the guides aren't in git (the build writes them), so a guide page is rewritten in place and never counted stale
  if (f.startsWith("site/guides/")) { if (!CHECK) writeFileSync(f, next); } else put(f, next);
}

/* ------------------------------------------------------------ write, or check */
let stale = [];
for (const [f, s] of out) {
  const cur = existsSync(f) ? readFileSync(f, "utf8") : null;
  if (cur === s) continue;
  if (CHECK) { if (f !== DATES_FILE) stale.push(f); continue; }
  mkdirSync(f.slice(0, f.lastIndexOf("/")), { recursive: true }); writeFileSync(f, s);
}
if (CHECK && stale.length) { console.error(`seo: ${stale.length} file(s) out of date, run npm run seo:\n  ${stale.slice(0, 20).join("\n  ")}`); process.exit(1); }
console.log(CHECK ? "seo: every file up to date" : `seo: ${out.size} files (${PAGES.length} website pages in sitemaps/pages.xml, ${maps.length} sitemaps)`);
