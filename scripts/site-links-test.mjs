#!/usr/bin/env node
/* npm run test:site-links: every link on the website that points at a part of a page lands on that part, and every
   customer story opens from its card, in a real browser, at 1280 and 375 wide.

   Why (docs/LESSONS.md, 2026-12-07): every "Read the case study" on /customers went to /more.html#studies, and the
   landing script dropped any # it didn't own before the browser could scroll to it, so all five cards opened the top
   of "More about Placetta" on the same first case. Eleven other links into /more.html (#trust, #experts, #numbers ...)
   did the same, and /more.html#cmp pointed at a section a stylesheet hid everywhere. Each page on its own was fine; only
   following the link showed it.

   What it does: serves site/ the way vercel.json does (a file first, then the rewrites), then
     1. reads every page under site/ (the guides and the app aside) for links of the form /page#part, and checks that
        the page exists and has an element with that id, and for links to /customers/<story>/, and checks each has a page;
     2. opens each /page#part fresh and checks that the part is drawn (it has a box), sits near the top of the screen,
        isn't inside a closed fold, and that the # is still in the address bar;
     3. opens /customers, takes every case study card, and checks that it leads to a page of its own that names the
        company in its h1, with no error, and that clicking the card gets there; and that no case study title, press
        headline or lede there ends on one word alone, at 375, 768 and 1280;
     4. opens every customer story in English and in Chinese: one h1, no error, every step of the plan drawn, every
        related story's link alive, and in Chinese nothing left in English.
   Exits 1 on any failure. --dir dist checks the built site the same way, under vercel.json's Content-Security-Policy.

   Playwright: $PLAYWRIGHT, then the project's, then the filer's playwright-core (what CI installs), then a global copy. */
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; };
// --dir dist: the built site instead of site/, served with vercel.json's Content-Security-Policy, as production serves it
// (the build moves every inline script into a file of its own; a page that still runs one inline breaks there only)
const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = resolve(ROOT, opt("dir", "site")), BUILT = SITE !== join(ROOT, "site");
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
  .catch(() => import("/home/claude/.npm-global/lib/node_modules/playwright/index.mjs"));

let fails = 0;
/* What the movement checks (steps 8, 8a, 8b) run in each page: the sum of its layout shifts, and what moved, so a
   failure names the part and where it went (2026-12-11: "/guides/ at 375px: 0.0007" on a busy machine named nothing,
   and 94 more loads never showed it again). */
const watchShifts = () => { window.__ls = 0; window.__moved = [];
  const name = (n) => { const e = n && (n.nodeType === 1 ? n : n.parentElement); return e ? e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/)[0] : "") : "a part since removed"; };
  const box = (r) => `${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`;
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__ls += e.value; for (const s of e.sources || []) window.__moved.push(`${name(s.node)} from ${box(s.previousRect)} to ${box(s.currentRect)} at ${Math.round(e.startTime)}ms`); } }).observe({ type: "layout-shift", buffered: true }); };
const moved = async (p) => { const m = await p.evaluate(() => window.__moved.slice(0, 3)); return m.length ? ` (${m.join("; ")})` : ""; };
const fail = (what, detail = "") => { fails++; console.log(`FAIL ${what}${detail ? ": " + detail : ""}`); };
const ok = what => console.log(`ok   ${what}`);

/* ------------------------------------------------------------ site/, served as vercel.json routes it */
const cfg = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".ico": "image/x-icon", ".mp4": "video/mp4", ".webm": "video/webm", ".txt": "text/plain", ".xml": "application/xml" };
const fileAt = p => { const f = join(SITE, p); if (!f.startsWith(SITE)) return null; if (existsSync(f) && statSync(f).isFile()) return f; const i = join(f, "index.html"); return existsSync(i) ? i : null; };
const patternOf = src => new RegExp("^" + src.replace(/\//g, "\\/").replace(/:([a-zA-Z]+)(\([^)]*\))?([+*])?/g, (m, n, rx, q) => rx ? rx : q === "+" ? "(.+)" : q === "*" ? "(.*)" : "([^/]+)") + "\\/?$");
/** The file a path is served from: the file itself, its folder's index.html, a rewrite's destination, or, as both hosts do
 *  it (vercel.json, cleanUrls; Cloudflare Pages by itself), the page of that name: /plan is plan.html. */
export function route(path) {
  const f = fileAt(path) ?? (cfg.cleanUrls && !path.endsWith("/") ? fileAt(path + ".html") : null); if (f) return f;
  for (const r of cfg.rewrites) {
    if (r.has || /^https?:/.test(r.destination)) continue;
    const m = path.match(patternOf(r.source)); if (!m) continue;
    let d = r.destination; [...r.source.matchAll(/:([a-zA-Z]+)/g)].forEach((x, k) => { d = d.replace(":" + x[1], m[k + 1]); });
    const g = fileAt(d); if (g) return g;
  }
  return null;
}
const CSP = BUILT ? cfg.headers.find(h => h.source === "/((?!app/).*)")?.headers.find(x => x.key === "Content-Security-Policy")?.value : null;
if (BUILT && !CSP) { console.log("FAIL vercel.json has no Content-Security-Policy for the website"); process.exit(1); }
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname), f = route(path);
  if (!f) { res.writeHead(404, { "content-type": "text/plain" }); res.end("404"); return; }
  res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream", ...(CSP && f.endsWith(".html") ? { "content-security-policy": CSP } : {}) });
  // a page asked for with the cookie cut=N arrives in two parts, the first N bytes and the rest CUT_PAUSE later, as a
  // slow connection hands it over (step 8a: what a browser draws from a page it has only half read)
  const cut = f.endsWith(".html") ? Number(/(?:^|;\s*)cut=(\d+)/.exec(req.headers.cookie ?? "")?.[1] ?? 0) : 0, body = readFileSync(f);
  if (cut > 0 && cut < body.length) { res.write(body.subarray(0, cut)); setTimeout(() => res.end(body.subarray(cut)), CUT_PAUSE); } else res.end(body);
});
const CUT_PAUSE = 450;
await new Promise(r => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;

/* ------------------------------------------------------------ 1. every /page#part link names a part that exists */
const walk = (d, out = []) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (!["guides", "app", "vendor", "fonts", "media", "img", "logos", "data"].includes(n)) walk(p, out); } else if (p.endsWith(".html")) out.push(p); } return out; };
const targets = new Map();   // "/more.html#trust" -> the first page linking to it
for (const f of walk(SITE)) {
  for (const m of readFileSync(f, "utf8").matchAll(/href="(\/[^"#?]*)#([^"]+)"/g)) {
    if (m[1].endsWith(".svg")) continue;   // a part of a shared drawing, not of a page: npm run test:logos draws those
    const key = `${m[1]}#${m[2]}`; if (!targets.has(key)) targets.set(key, f.slice(SITE.length));
  }
}
for (const [key, from] of targets) {
  const [path, id] = key.split("#"), f = route(path || "/");
  if (!f) { fail(`${key} (linked from ${from}): no page`); continue; }
  // "#has=SCH" isn't a part of the page: it hands the page an answer (which visa is held), and a script of the page's reads it
  if (/^[a-z]+=/.test(id)) {
    targets.delete(key); const name = id.split("=")[0], html = readFileSync(f, "utf8"), scripts = [...html.matchAll(/<script[^>]*\ssrc="(\/[^"?]+\.js)/g)].map(m => fileAt(m[1])).filter(Boolean);
    if (!scripts.some(x => readFileSync(x, "utf8").includes(`#${name}=`))) fail(`${key} (linked from ${from}): no script of that page reads #${name}=`);
    continue;
  }
  if (!new RegExp(`\\sid="${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`).test(readFileSync(f, "utf8"))) fail(`${key} (linked from ${from}): no element with that id`);
}
ok(`${targets.size} links to a part of a page read`);
// and every link to a customer story, from any page, has a page behind it
const storyLinks = new Set();
for (const f of walk(SITE)) for (const m of readFileSync(f, "utf8").matchAll(/href="(\/customers\/[^"#?]+)"/g)) storyLinks.add(m[1]);
for (const h of storyLinks) if (!route(h)) fail(`${h}: linked, but no page`);
ok(`${storyLinks.size} links to customer stories have a page`);

/* The browser draws as a visitor's does who has none of the site's fonts installed: on Linux the families site/fonts
   ships are hidden from the system's list, so each page starts in a stand-in face and takes its real one from
   /fonts/. A machine that has Inter installed (this repo's cloud sessions do) drew in Inter from the first frame, so
   steps 8 and 8b passed there and failed on CI, where every line moved when Inter arrived (docs/LESSONS.md, 2026-12-10). */
const SHIPPED = [...new Set(["fonts.css", "fonts-zh.css", "fonts-zh-web.css"].flatMap(f => [...readFileSync(join(ROOT, "site/fonts", f), "utf8").matchAll(/@font-face\s*\{([^}]*)\}/g)]).filter(m => /url\(/.test(m[1])).map(m => /font-family:\s*'([^']+)'/.exec(m[1])?.[1]).filter(Boolean))];
// and the device twins the Chinese faces name first (scripts/fonts.mjs LOCAL): Noto Sans and Serif CJK, which this repo's
// cloud sessions have and CI doesn't. Hidden, a Chinese page here draws as it does there: the sans in WenQuanYi under
// Noto's metrics, the serif from /fonts/ (docs/LESSONS.md, 2026-12-10, "/zh waited for 2 MB of fonts")
const TWINS = ["Sans", "Serif", "Sans Mono"].flatMap(k => ["SC", "TC", "HK", "JP", "KR"].map(r => `Noto ${k} CJK ${r}`));
const fontEnv = () => {
  if (process.platform !== "linux") return {};
  const dir = mkdtempSync(join(tmpdir(), "site-links-fonts-")), base = process.env.FONTCONFIG_FILE || "/etc/fonts/fonts.conf";
  writeFileSync(join(dir, "fonts.conf"), `<?xml version="1.0"?>\n<!DOCTYPE fontconfig SYSTEM "fonts.dtd">\n<fontconfig>\n<include ignore_missing="yes">${base}</include>\n<cachedir>${join(dir, "cache")}</cachedir>\n<selectfont><rejectfont>\n${[...SHIPPED, ...TWINS].map(f => `<pattern><patelt name="family"><string>${f}</string></patelt></pattern>`).join("\n")}\n</rejectfont></selectfont>\n</fontconfig>\n`);
  return { FONTCONFIG_FILE: join(dir, "fonts.conf") };
};
// and text laid out as browsers lay it out: the headless shell CI runs (Chromium 141, the filer's Playwright 1.56) hints
// fonts fully by default and snaps each glyph's width to a whole pixel, which no visitor's browser does (subpixel
// positioning on Mac, Windows and current Linux Chrome; newer headless builds default to none). Snapped, a stand-in
// sized to Inter measured 3.6% narrow and wrapped a line short (docs/LESSONS.md, 2026-12-10, "snapped widths").
const browser = await chromium.launch({ env: { ...process.env, ...fontEnv() }, args: ["--font-render-hinting=none"] });
{
  // and the hiding is checked, not assumed: a page that asks for each shipped family by name, with no @font-face, must not get it
  const p = await browser.newPage();
  await p.setContent(`<body>${SHIPPED.map(f => `<p style="font-family:'${f}',monospace">The quick brown fox 0123</p>`).join("")}</body>`);
  const cdp = await p.context().newCDPSession(p); await cdp.send("DOM.enable"); await cdp.send("CSS.enable");
  const { root } = await cdp.send("DOM.getDocument"), { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "p" });
  const got = []; for (const [k, nodeId] of nodeIds.entries()) { const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId }); if (fonts.some(f => f.familyName === SHIPPED[k])) got.push(SHIPPED[k]); }
  if (got.length) fail("the browser has the site's own fonts installed, so no page can be seen waiting for them", got.join(", "));
  else ok(`the browser has none of the site's ${SHIPPED.length} font families installed: every page is drawn as on a machine without them`);
  await p.close();
}
const WIDTHS = [1280, 375];
const page = async (w, lang) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  if (lang) await ctx.addInitScript(l => { try { localStorage.setItem("placetta-lang", l); } catch (e) { /* storage off */ } }, lang);
  const p = await ctx.newPage(); p.errs = [];
  p.on("pageerror", e => p.errs.push(String(e).slice(0, 200)));
  p.on("console", m => { if (m.type() === "error" && /Content Security Policy/i.test(m.text())) p.errs.push(m.text().slice(0, 200)); });
  return p;
};

/* ------------------------------------------------------------ 2. following each of them lands on the part */
for (const w of WIDTHS) {
  const p = await page(w);
  let n = 0;
  for (const key of [...targets.keys()].filter(k => !k.startsWith("/#") && k.split("#")[1] !== "top")) {
    const [path, id] = key.split("#");
    await p.goto("about:blank");
    await p.goto(BASE + key, { waitUntil: "load" });
    // the page glides to its part (scroll-behavior: smooth), for a second or more when it is far down: read it once it has stopped
    await p.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); await wait(500); for (let was = -1, same = 0, n = 0; same < 2 && n < 30; n++) { same = scrollY === was ? same + 1 : 0; was = scrollY; await wait(100); } });
    const r = await p.evaluate(id => {
      const el = document.getElementById(id); if (!el) return { gone: true };
      const b = el.getBoundingClientRect(); let fold = null;
      for (let d = el.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) if (!d.open) fold = d.id || d.className;
      return { top: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), hash: decodeURIComponent(location.hash), fold };
    }, id);
    const where = `${w}px ${key}`;
    if (r.gone) fail(where, "the part is gone once the page has run");
    else if (!r.w || !r.h) fail(where, "the part isn't drawn (no box: hidden?)");
    else if (r.fold) fail(where, `the part is inside a closed fold (${r.fold})`);
    else if (r.top < -2 || r.top > 280) fail(where, `the page opened ${r.top}px from the part, not on it`);
    else if (r.hash !== "#" + id && path !== "/") fail(where, `the address lost its # (${r.hash || "none"})`);
    else n++;
  }
  ok(`${w}px: ${n} links land on the part they name`);
  await p.context().close();
}

/* ------------------------------------------------------------ 3. every case study card opens its own page */
const stories = [];
for (const w of WIDTHS) {
  const p = await page(w);
  await p.goto(BASE + "/customers", { waitUntil: "networkidle" });
  const cards = await p.$$eval("#sg a.card", as => as.map(a => ({ href: a.getAttribute("href"), co: a.querySelector("img")?.alt || "", id: a.id })));
  if (cards.length < 5) fail(`${w}px /customers`, `${cards.length} case study cards, expected at least 5`);
  for (const c of cards) {
    if (!stories.includes(c.href)) stories.push(c.href);
    const q = await page(w);
    const resp = await q.goto(BASE + c.href, { waitUntil: "load" });
    const r = await q.evaluate(() => ({ h1: [...document.querySelectorAll("h1")].filter(h => h.offsetParent).map(h => h.textContent.trim()), y: scrollY }));
    if (!resp || resp.status() !== 200) fail(`${w}px card ${c.co}`, `${c.href} answered ${resp && resp.status()}`);
    else if (r.h1.length !== 1 || !r.h1[0].includes(c.co.split(" ")[0])) fail(`${w}px card ${c.co}`, `${c.href} opens a page whose h1 doesn't name the company: ${JSON.stringify(r.h1)}`);
    else if (r.y > 0) fail(`${w}px card ${c.co}`, `${c.href} opens partway down (${r.y}px)`);
    if (q.errs.length) fail(`${w}px ${c.href}`, q.errs.join(" | "));
    await q.context().close();
  }
  // and a click gets there
  const first = cards[0];
  if (first) {
    await p.click(`#${first.id}`);
    await p.waitForLoadState("load");
    if (new URL(p.url()).pathname !== first.href) fail(`${w}px clicking ${first.co}`, `went to ${p.url()}`);
  }
  if (p.errs.length) fail(`${w}px /customers`, p.errs.join(" | "));
  ok(`${w}px: ${cards.length} case study cards each open the company's own page`);
  await p.context().close();
}

/* ------------------------------------------------------------ 3b. no title on /customers ends on one word alone */
// docs/LESSONS.md, 2026-12-09: the Blankspace card ended "California: 8" with "requirements." alone on the next line on a
// phone and a tablet, and two press headlines and a lede ended on one word at 768 and 1280. In English (Chinese has no
// spaces to break at), at 375, 768 and 1280, for every case study title, press headline and lede.
const lone = () => [...document.querySelectorAll("#sg a.card h3, #nw h3, .lede")].filter(el => el.offsetParent).map(el => {
  const tops = [], tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) for (const m of n.data.matchAll(/\S+/g)) {
    const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
    const b = r.getClientRects()[0]; if (b && b.width) tops.push(Math.round(b.top));
  }
  const last = Math.max(...tops), lines = new Set(tops).size;
  return lines > 1 && tops.filter(t => Math.abs(t - last) <= 3).length === 1 ? el.textContent.trim().slice(-60) : null;
}).filter(Boolean);
for (const w of [375, 768, 1280]) {
  const p = await page(w, "en");
  await p.goto(BASE + "/customers", { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  const bad = await p.evaluate(lone);
  for (const b of bad) fail(`${w}px /customers`, `a title or lede ends on one word alone: "…${b}"`);
  if (!bad.length) ok(`${w}px: no title or lede on /customers ends on one word alone`);
  await p.context().close();
}

/* ------------------------------------------------------------ 4. each story reads whole, in English and in Chinese */
for (const w of WIDTHS) for (const lang of ["en", "zh"]) {
  for (const href of stories) {
    const p = await page(w, lang);
    await p.goto(BASE + href, { waitUntil: "networkidle" });
    const r = await p.evaluate(() => {
      const D = JSON.parse(document.getElementById("stI18n")?.textContent || "null");
      const keys = [...document.querySelectorAll("[data-k]")], L = D && (document.documentElement.lang.startsWith("zh") ? D.zh : D.en);
      // compared as the browser writes HTML back, so &quot; and " read the same
      const norm = h => { const t = document.createElement("template"); t.innerHTML = h; return t.innerHTML; };
      const wrong = D ? keys.filter(e => norm(e.innerHTML) !== norm(L[e.dataset.k] ?? "")).map(e => e.dataset.k) : ["no page data"];
      const plan = (document.querySelector(".st-fact [data-k='v.plan']")?.textContent.match(/\d+/g) || []).map(Number);
      return { lang: document.documentElement.lang, h1: document.querySelectorAll("h1").length, wrong, steps: document.querySelectorAll(".st-step").length, plan,
        rel: [...document.querySelectorAll(".st-card")].map(a => a.getAttribute("href")), wide: document.documentElement.scrollWidth > innerWidth,
        // every logo is there without scrolling to it (a lazy logo stayed blank on the related cards, Dec 7)
        blank: [...document.querySelectorAll("img:not([loading=lazy])")].filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute("src")) };
    });
    const where = `${w}px ${lang} ${href}`;
    if (r.h1 !== 1) fail(where, `${r.h1} h1`);
    if (lang === "zh" && r.lang !== "zh-CN") fail(where, `the page stayed in ${r.lang}`);
    if (r.wrong.length) fail(where, `text not in this language: ${r.wrong.slice(0, 6).join(", ")}`);
    if (!r.steps || !r.plan.includes(r.steps)) fail(where, `${r.steps} steps drawn, the plan says ${r.plan.join(" and ")}`);
    if (r.wide) fail(where, "the page scrolls sideways");
    if (r.blank.length) fail(where, `pictures that didn't load: ${r.blank.join(", ")}`);
    for (const h of r.rel) if (!route(h)) fail(where, `related story ${h} has no page`);
    if (p.errs.length) fail(where, p.errs.join(" | "));
    await p.context().close();
  }
  ok(`${w}px ${lang}: ${stories.length} stories read whole`);
}

/* ------------------------------------------------------------ 4b. the government page is spaced the same in Chinese
   legal.css indents every Chinese list item 50px for its own documents (html[lang^="zh"] li); on /government.html that
   pushed whole rows right in Chinese only, and every check run in English passed (LESSONS, 2026-12-14). Its English and
   Chinese articles are written from one template, so each block keeps the same padding, indent and list margins. */
for (const w of WIDTHS) {
  const at = {};
  for (const lang of ["en", "zh"]) {
    const p = await page(w, lang);
    await p.goto(BASE + "/government.html", { waitUntil: "networkidle" });
    at[lang] = await p.evaluate(() => [...document.querySelectorAll("article:not([hidden]) :is(section, div, figure, form, fieldset, label, ul, ol, li, p, h2, h3)")]
      .map(e => { const s = getComputedStyle(e), t = e.tagName.toLowerCase(); return [`${t}${e.className ? "." + String(e.className).split(" ")[0] : ""}`, s.paddingLeft, s.paddingRight, s.textIndent, /^(li|ul|ol|p)$/.test(t) ? s.marginLeft : "-"].join(" "); }));
    await p.context().close();
  }
  const off = at.en.length !== at.zh.length ? [`${at.en.length} blocks in English, ${at.zh.length} in Chinese`]
    : at.en.flatMap((x, i) => x === at.zh[i] ? [] : [`${x} in English, ${at.zh[i].split(" ").slice(1).join(" ")} in Chinese`]);
  if (off.length) fail(`${w}px /government.html`, `Chinese is spaced differently from English: ${off.slice(0, 3).join("; ")}`);
  else ok(`${w}px: /government.html is spaced the same in Chinese as in English (${at.en.length} blocks)`);
}

/** A line typed on the home page opens the free plan's own page (/plan, site/plan.js): its heading and its filings as text,
 *  once they are there; "" when it never came. The names it can be changed to aren't what it says, so they're left out. */
const planSaid = (p, ms = 12000) => p.waitForURL(/\/plan\?/, { timeout: ms }).then(() => p.locator(".pn-i").first().waitFor({ timeout: ms })).then(() => p.evaluate(() => { const r = document.querySelector("[data-plan]").cloneNode(true); r.querySelectorAll("select, [data-ask]").forEach((x) => x.remove()); return [r.querySelector("[data-h]").textContent, r.textContent].map((x) => x.replace(/\s+/g, " ").trim()); })).catch(() => ["", ""]);

/* ------------------------------------------------------------ 5. a question asked in any footer lands on Odelia's answer
   The footer's box (claude.com's "How can I help you today?", for permits, Dec 7) is a plain form to the home page,
   which answers it as it answers the hero's box: the plan's own page opens (/plan, 2026-12-24) with the city and the
   business named, and the question isn't in its address. Sent empty, it goes nowhere. In Chinese, every word of the footer is Chinese (the
   Customers page's footer stayed English until then; LESSONS, 2026-12-07). */
for (const [from, lang, q, want] of [["/customers", "en", "Milk tea shop in San Jose", /San Jose/], ["/customers", "zh", "在旧金山开奶茶店", /旧金山/], ["/customers/wakimasu/", "zh", "在洛杉矶开咖啡店", /洛杉矶/], ["/news/funding/", "en", "a bakery in Seattle", /Seattle/], ["/", "en", "coffee shop in Houston", /Houston/], ["/more.html", "en", "nail salon in Houston", /Houston/]]) {
  const p = await page(1280, lang), where = `the footer of ${from} (${lang})`;
  await p.goto(BASE + from, { waitUntil: "networkidle" });
  if (!(await p.$("footer form.fask #fask"))) { fail(where, "no question box"); await p.context().close(); continue; }
  if (lang === "zh") {
    const en = await p.evaluate(() => [...document.querySelectorAll("footer [data-i18n], footer .flinks a, footer .flinks span")].map(e => e.textContent.trim()).concat([document.getElementById("fask").placeholder]).filter(t => /[A-Za-z]{3,}/.test(t.replace(/Odelia/g, "")) && !/@|placetta\.com|^Placetta$/.test(t)));   // Odelia is her name in Chinese too
    if (en.length) fail(where, `English left in the Chinese footer: ${en.slice(0, 5).join(" | ")}`);
  }
  await p.click("#fask"); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  if (new URL(p.url()).pathname !== new URL(BASE + from).pathname) fail(where, `an empty question went to ${p.url()}`);
  await p.fill("#fask", q); await p.keyboard.press("Enter");
  await Promise.race([p.waitForURL(/\/plan\?/, { timeout: 9000 }), p.waitForFunction(() => { const m = document.getElementById("modal"); return m && !m.hidden; }, null, { timeout: 9000 })]).catch(() => {});
  const title = /\/plan$/.test(new URL(p.url()).pathname) ? (await planSaid(p, 8000))[0] : "", r = { ...await p.evaluate(() => ({ path: location.pathname, search: location.search, modal: !!document.getElementById("modal") && !document.getElementById("modal").hidden })), app: !!title, title };
  if (!(r.app && want.test(r.title)) && !(from === "/more.html" && r.modal)) fail(where, `"${q}" got ${JSON.stringify(r)}`);
  else if (/ask=/.test(r.search)) fail(where, `the question stayed in the address: ${r.search}`);
  else ok(`${where}: "${q}" ${r.app ? "opened the plan: " + r.title : "opened the steps"}`);
  if (p.errs.length) fail(where, p.errs.join(" | "));
  await p.context().close();
}

/* ------------------------------------------------------------ 6. one header and one palette on every page (Dec 9)
   The founder: "make everything a 9.5 like anthropic and openai". Their sites wear one header everywhere; ours had three
   (the landing's bar, a shorter one on /customers and its stories, and "Back to Home" with no links on the info pages),
   and those pages still wore the navy palette the landing left on Dec 3. Every page but the landing family, the 404, the
   help center and the guides (each with a header of its own) now wears site/nav.css's bar and the landing's colours. */
{
  // a search engine's verification file (yandex_*.html, naver*.html, google*.html) is the engine's bare page, not one of ours
  // d.html is the screen the sign by the register opens: one thing on it, and no menu to press by mistake
  // line.html is the front of somebody's own store, and one button
  // card.html is a guest's own card at somebody's store: their scarf, and what they had
  // shift.html is the crew's games, at somebody's store
  // ask.html is one screen with the Earth on it and one line to type in, as /demo is: the name at the top goes home, and there is no menu over the picture;
  // franchise.html is the same, with a headquarters' stores on it and their calendar
  const SKIP = new Set(["index.html", "zh.html", "zh-hant.html", "more.html", "404.html", "assistants.html", "d.html", "line.html", "card.html", "shift.html", "ask.html", "franchise.html"]);
  const pages = [...readdirSync(SITE).filter(n => n.endsWith(".html") && !SKIP.has(n) && !/^(yandex_[0-9a-f]+|naver[0-9a-f]+|google[0-9a-f]+)\.html$/.test(n)).map(n => "/" + n),
    ...readdirSync(join(SITE, "customers")).filter(n => existsSync(join(SITE, "customers", n, "index.html"))).map(n => `/customers/${n}/index.html`)];
  const LINKS = ["/how-it-works", "/customers", "/visas", "/pricing", "/faq"];  // the Customers and Visas menus' panels (.dd-p) are not counted (Dec 20, Dec 25)
  let bad = 0;
  for (const pg of pages) {
    const h = readFileSync(join(SITE, pg), "utf8"), i = h.indexOf('<div class="snw">'), j = h.indexOf("</div><!-- /snw -->", i);
    const bar = i < 0 || j < 0 ? "" : h.slice(i, h.indexOf("</header>", i));
    const links = [...bar.matchAll(/<nav[^>]*>([\s\S]*?)<\/nav>/g)][0]?.[1].replace(/<div class="dd-p">[\s\S]*?<\/div><\/div><\/div>/g, "").match(/href="([^"]+)"/g)?.map(x => x.slice(6, -1)) ?? [];
    const why = !bar ? "no shared header" : !/href="\/nav\.css"/.test(h) || !/src="\/nav\.js"/.test(h) ? "nav.css or nav.js not linked"
      : JSON.stringify(links) !== JSON.stringify(LINKS) ? `links ${links.join(", ")}` : !/href="\/app\/"/.test(bar) || !/href="\/#top"/.test(bar) ? "no Log in or Get my plan" : "";
    if (why) { bad++; fail(`${pg}: the site's header`, why); }
  }
  if (!bad) ok(`${pages.length} pages wear the site's header, with the landing's links in its order, Log in and Get my plan`);
  const tok = (f, k) => readFileSync(join(SITE, f), "utf8").match(new RegExp(`${k}:\\s*(#[0-9A-Fa-f]{6})`))?.[1]?.toUpperCase();
  const landing = { bg: tok("landing.css", "html\\.hv\\{[\\s\\S]*?--bg"), ink: tok("landing.css", "html\\.hv\\{[\\s\\S]*?--ink") };
  const off = ["legal.css", "customers.html"].filter(f => tok(f, "--bg") !== landing.bg || tok(f, "--ink") !== landing.ink);
  if (off.length || !landing.bg) fail("the landing's palette", `${off.join(", ")} differ from the landing's --bg ${landing.bg} and --ink ${landing.ink}`);
  else ok(`the info and customer pages use the landing's colours (--bg ${landing.bg}, --ink ${landing.ink})`);
  // every page in standards mode: the landing and its Chinese copies had no doctype since they were written, so they
  // drew in quirks mode (Lighthouse, best practices); and muted text readable (WCAG AA, 4.5:1) on the page and its cards,
  // the government page's own grays included (its small gray text was first written at 3.3:1 and nothing caught it: LESSONS 2026-12-14)
  const noDoctype = [...readdirSync(SITE).filter(n => n.endsWith(".html") && !/^(yandex_[0-9a-f]+|naver[0-9a-f]+|google[0-9a-f]+)\.html$/.test(n)).map(n => "/" + n), ...pages.filter(x => x.startsWith("/customers/"))]
    .filter(pg => !/^<!doctype html>/i.test(readFileSync(join(SITE, pg), "utf8").trimStart()));
  if (noDoctype.length) fail("every page starts <!doctype html>", noDoctype.join(", "));
  else ok("every page starts <!doctype html>, so none draws in quirks mode");
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const dim = [["landing.css", "html\\.hv\\{[\\s\\S]*?--muted"], ["legal.css", "--muted"], ["customers.html", "--muted"], ["government.css", "--fg2"], ["government.css", "--fg3"]].flatMap(([f, k]) => {
    const m = tok(f, k); return ["#FAFAF9", "#F2F1EF", "#F1F0EF"].filter(bg => !m || ratio(m, bg) < 4.5).map(bg => `${f} --muted ${m} on ${bg}: ${m ? ratio(m, bg).toFixed(2) : "none"}:1`);
  });
  if (dim.length) fail("muted text reads at 4.5:1", dim.join("; "));
  else ok("muted text reads at 4.5:1 or more on the page and on its cards");
  // in a browser: the wordmark over the page's left edge on a phone, the menu, and the words in Chinese
  for (const [pg, edge] of [["/trust", "main.lw article h1"], ["/customers", ".cs .hero .ctr h1"], ["/customers/blankspace/", null]]) {
    for (const w of [375, 1280]) {
      const p = await (await browser.newContext({ viewport: { width: w, height: 800 } })).newPage(), errs = [];
      p.on("pageerror", e => errs.push(String(e)));
      await p.goto(BASE + pg, { waitUntil: "load" }); await p.waitForTimeout(300);
      const r = await p.evaluate(sel => {
        const wm = document.querySelector(".snav .logo .wm")?.getBoundingClientRect(), t = sel && document.querySelector(sel)?.getBoundingClientRect();
        return { wm: wm && Math.round(wm.left), text: t ? Math.round(t.left) : null, mnb: getComputedStyle(document.querySelector(".snav .mnb")).display, nav: getComputedStyle(document.querySelector(".snav nav")).display };
      }, edge);
      const where = `${pg} ${w}px`;
      if (w < 1024 ? r.mnb === "none" || r.nav !== "none" : r.mnb !== "none" || r.nav === "none") fail(where, `phone menu ${r.mnb}, links ${r.nav}`);
      else if (w < 1024 && r.text !== null && Math.abs(r.wm - r.text) > 1) fail(where, `the wordmark starts at ${r.wm}px, the page's text at ${r.text}px`);
      else if (w < 1024) {
        await p.click(".snav .mnb");
        const m = await p.evaluate(() => { const s = document.getElementById("snSheet"); return { open: !s.hidden, links: s.querySelectorAll("nav a").length, langs: s.querySelectorAll("[data-lang]").length, cta: !!s.querySelector(".cta") }; });
        if (!m.open || m.links !== 12 || m.langs < 2 || !m.cta) fail(where, `the menu ${JSON.stringify(m)}`);
        else ok(`${where}: the menu opens with its links, the language and Get my plan${r.text !== null ? ", the wordmark over the text" : ""}`);
        // on a short phone the menu is taller than the screen: its last button must still come into reach (LESSONS, 2026-12-27)
        await p.setViewportSize({ width: w, height: 600 }); const low = await p.evaluate(() => { const s = document.getElementById("snSheet"); s.scrollTop = 1e5; return Math.round(s.querySelector(".cta").getBoundingClientRect().bottom); });
        if (low > 600) fail(where, `on a phone 600px tall the menu's last button ends at ${low}px`); else ok(`${where}: on a short phone the menu scrolls to its last button`);
      } else {
        await p.click(".snav .sl [data-lang='zh']"); await p.waitForTimeout(150);
        const zh = await p.evaluate(() => [...document.querySelectorAll(".snav nav a")].filter(a => !a.closest(".dd-p")).map(a => a.textContent).join("|"));
        if (zh !== "运作方式|客户案例|签证|价格|常见问题") fail(where, `in Chinese the links read ${zh}`);
        else ok(`${where}: the links, then the same links in Chinese`);
        await p.click(".snav .sl [data-lang='en']");
      }
      if (errs.length) fail(where, errs.join(" | "));
      await p.context().close();
    }
  }
}

/* ------------------------------------------------------------ 8. the landing holds still while it loads
   docs/LESSONS.md, 2026-12-09: Lighthouse measured the landing's layout shift at 0.138 on a desktop, against
   Anthropic's 0.001: the brand logos, the line under the box and the example plans were written in by the script a
   moment after the page drew, and the demo below dropped 35px. The plans' index is held back 800ms here, as a slow
   network would, and the shifts are summed for 2.5 seconds at a phone's, a tablet's and two desktops' widths. */
{
  const bad = [];
  for (const [w, path] of [[375, "/"], [768, "/"], [1024, "/"], [1280, "/"], [412, "/zh"], [1280, "/zh"]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w > 500 ? 940 : 800 } });
    const p = await ctx.newPage();
    // a phone's CPU (4x slower): fonts and scripts arrive after the first paint, as on a busy machine (Dec 10: the push's
    // own run caught /zh at 0.0011 that a fast, idle run never saw)
    await (await ctx.newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.route(/\/index\.json/, async (r) => { await new Promise((x) => setTimeout(x, 800)); await r.continue(); });
    await p.addInitScript(watchShifts);
    await p.goto(BASE + path, { waitUntil: "load" });
    await p.waitForTimeout(3500);
    const cls = await p.evaluate(() => window.__ls), what = cls >= 0.0005 ? await moved(p) : "";
    // 2026-12-10, the founder: "Hit 0.000": what Lighthouse shows as 0.000, under 0.0005
    if (cls >= 0.0005) bad.push(`${path} at ${w}px: ${cls.toFixed(4)}${what}`);
    await ctx.close();
  }
  // and each logo's size on its <img> is the file's own (site/landing.js LOGO_DIMS): a wrong one would shuffle the strip
  const js = readFileSync(join(SITE, "landing.js"), "utf8"), dims = JSON.parse(/const LOGO_DIMS = (\{[^\n]*\});/.exec(js)?.[1] ?? "{}");
  const pngSize = (f) => { const b = readFileSync(f); return b.toString("ascii", 12, 16) === "IHDR" ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };
  const srcs = [...new Set([...(/const LOGOS = (\{[^\n]*\});/.exec(js)?.[1] ?? "").matchAll(/"(logos\/[^"]+\.png)"/g)].map((m) => m[1]))];
  for (const f of srcs) { const want = existsSync(join(SITE, f)) ? pngSize(join(SITE, f)) : null; if (!want || JSON.stringify(dims[f]) !== JSON.stringify(want)) bad.push(`${f}: LOGO_DIMS says ${JSON.stringify(dims[f])}, the file is ${JSON.stringify(want)}`); }
  if (bad.length) fail("the landing moves while it loads (layout shift 0.0005 or more)", bad.join(", "));
  else ok(`the landing holds still while it loads: layout shift 0.000 at 375, 768, 1024 and 1280, English and Chinese, and ${srcs.length} logos carry their own sizes`);
}

/* ------------------------------------------------------------ 8a. nothing is drawn from a half-read landing page
   docs/LESSONS.md, 2026-12-11: on a busy machine the browser drew the home page before it had read all of the first
   screen, and the parts already drawn moved as the rest arrived ("See it working" dropped 36px when the trust line
   above it was read, 0.0008; the demo's question box grew from 34px to 362px, 0.0078). The push's own run failed on
   it; an idle run never drew early. The page now says which part ends its first screen (<link rel="expect"
   blocking="render">) and the browser draws nothing before it has read that far. Here the page is handed over in two
   parts, cut at four points before that part, and nothing may be drawn until the second part has arrived. */
{
  const bad = []; let loads = 0;
  for (const path of ["/", "/zh", "/zh-hant", "/more.html"]) {
    const html = readFileSync(route(path)), id = /<link rel="expect" href="#([\w-]+)" blocking="render">/.exec(html.toString("utf8"))?.[1];
    const main = html.indexOf("<main"), part = id ? html.lastIndexOf("<", html.indexOf(` id="${id}"`)) : -1;
    if (!id || part < main || main < 0) { bad.push(`${path}: no <link rel="expect" blocking="render"> naming a part of the page after <main>`); continue; }
    if (html.indexOf(`<link rel="expect"`) > html.indexOf(`<link rel="stylesheet"`)) bad.push(`${path}: the rel="expect" line sits after the stylesheet; it belongs in the head, before anything is drawn`);
    for (const [w, cut] of [[1024, main + Math.round((part - main) * .08)], [1024, main + Math.round((part - main) * .5)], [1024, main + Math.round((part - main) * .9)], [1024, part - 1], [375, part - 1]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: w > 500 ? 940 : 800 } });
      await ctx.addCookies([{ name: "cut", value: String(cut), url: BASE }]);
      const p = await ctx.newPage();
      await p.addInitScript(watchShifts);
      await p.addInitScript(() => { window.__fp = -1;
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === "first-paint") window.__fp = e.startTime; }).observe({ type: "paint", buffered: true }); });
      await p.goto(BASE + path, { waitUntil: "load" });
      await p.waitForTimeout(1200);
      const r = await p.evaluate((id) => ({ cls: window.__ls, fp: window.__fp, top: document.getElementById(id)?.getBoundingClientRect().top ?? -1, h: innerHeight }), id);
      loads++;
      if (r.fp >= 0 && r.fp < CUT_PAUSE) bad.push(`${path} at ${w}px, cut at byte ${cut}: drawn at ${Math.round(r.fp)}ms, before the rest of the page arrived`);
      if (r.cls >= 0.0005) bad.push(`${path} at ${w}px, cut at byte ${cut}: moved ${r.cls.toFixed(4)}${await moved(p)}`);
      if (r.top < r.h) bad.push(`${path} at ${w}px: #${id}, the part the page waits for, starts at ${Math.round(r.top)}px, inside the first screen (${r.h}px)`);
      await ctx.close();
    }
  }
  if (bad.length) fail("a landing page is drawn before its first screen has been read", [...new Set(bad)].join(", "));
  else ok(`nothing is drawn from a half-read landing page: /, /zh, /zh-hant and /more.html handed over in two parts, ${loads} loads, each drawn only after the part that ends the first screen arrived, and still`);
}

/* ------------------------------------------------------------ 8c. what a visitor does before the late scripts run is kept
   docs/LESSONS.md, 2026-12-11: the landing's scripts start after the first paint (site/late.js), so for a moment the
   page is on screen without them. A box entered in that moment was never heard (the Traditional page's dictionary
   didn't load, and this suite's own step failed one run in five), and a plan asked for would have posted the form to
   the page itself. Here the script is held back until the visitor has acted. */
{
  const bad = [];
  const early = async (path) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 940 }, reducedMotion: "reduce" }), p = await ctx.newPage(), seen = { dict: 0, posts: 0 };
    p.on("request", (r) => { if (/opencc/.test(r.url())) seen.dict++; if (r.method() === "POST" && r.isNavigationRequest()) seen.posts++; });
    await p.route("**/api/**", (r) => r.abort());
    // the script is held until the step lets it go, so the visitor is first however slow the machine is (the first
    // version held it 1.5 s by the clock, and a busy push took longer than that to click: docs/LESSONS.md, 2026-12-12)
    let release; const held = new Promise((x) => { release = x; });
    await p.route(/\/landing(\.hant)?\.js/, async (r) => { await Promise.race([held, new Promise((x) => setTimeout(x, 20000))]); await r.continue(); });
    await p.goto(BASE + path, { waitUntil: "domcontentloaded" });
    await p.locator("#st-hero").click();
    return { ctx, p, seen, release, state: await p.evaluate(() => window.placettaLate) };
  };
  // the Traditional page: the box is entered before the script exists; the dictionary still comes, and the plan opens
  { const { ctx, p, seen, state, release } = await early("/zh-hant");
    if (state !== "loading") bad.push(`/zh-hant: the box was entered with the scripts already ${state}; the step no longer tests the early moment`);
    release();
    await p.waitForFunction(() => !!window.OpenCC, null, { timeout: 15000 }).catch(() => {});
    if (!seen.dict) bad.push("/zh-hant: a box entered before the scripts ran never fetched the dictionary");
    await p.locator("#st-hero").fill("在纽约市开餐厅"); await p.locator("#st-hero").press("Enter");
    const [shown] = await planSaid(p); if (!/紐約/.test(shown)) bad.push(`/zh-hant: 在纽约市开餐厅 after an early entry opened "${String(shown).slice(0, 40)}"`);
    await ctx.close(); }
  // the home page: the plan is asked for before the script exists; it is held, not posted, and opens once the script runs
  { const { ctx, p, seen, state, release } = await early("/");
    if (state !== "loading") bad.push(`/: the box was entered with the scripts already ${state}; the step no longer tests the early moment`);
    await p.locator("#st-hero").fill("restaurant in New York"); await p.locator("#st-hero").press("Enter");
    release();
    const [shown] = await planSaid(p), at = new URL(p.url()).pathname;
    if (seen.posts) bad.push("/: a plan asked for before the scripts ran posted the form to the page");
    if (!shown) bad.push(`/: a plan asked for before the scripts ran never opened (the page is at ${at})`);
    await ctx.close(); }
  if (bad.length) fail("what a visitor does before the late scripts run is lost", bad.join(", "));
  else ok("a box entered and a plan asked for before the late scripts ran are both kept: the dictionary comes, the plan opens, nothing is posted");
}

/* ------------------------------------------------------------ 8b. the other pages hold still too
   docs/LESSONS.md, 2026-12-10: /customers shifted 0.13 on a phone (its sky was placed by `top` from a measured
   variable, so every measurement moved it), /more.html 0.012 (its serif heading wrapped differently until Newsreader
   arrived), and every page's header widened by the 繁 button site/hant.js added after it drew. All under 0.0005, the
   Customers hero's tightening letters included (their lines are centred by translate). */
{
  const bad = [];
  for (const [w, path, max] of [[375, "/customers", 0.0005], [1280, "/customers", 0.0005], [1280, "/about.html", 0.0005], [1280, "/terms.html", 0.0005], [375, "/more.html", 0.0005], [1280, "/more.html", 0.0005], [1280, "/customers/blank-robotics/", 0.0005], [1280, "/news/funding/", 0.0005], [375, "/news/funding/", 0.0005]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w > 500 ? 940 : 800 } });
    const p = await ctx.newPage();
    await (await ctx.newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.addInitScript(watchShifts);
    await p.goto(BASE + path, { waitUntil: "load" });
    await p.waitForTimeout(3500);
    const cls = await p.evaluate(() => window.__ls), what = cls >= max ? await moved(p) : "";
    if (cls >= max) bad.push(`${path} at ${w}px: ${cls.toFixed(4)} (most ${max})${what}`);
    await ctx.close();
  }
  // the 简 / 繁 switch is in the page as it arrives (scripts/hant.mjs hantSwitches), and hant.js adopts it rather than adding one
  for (const f of ["index.html", "zh.html", "zh-hant.html", "more.html", "customers.html", "about.html", "terms.html"]) {
    const h = readFileSync(join(SITE, f), "utf8");
    if (/<button[^>]*data-lang="zh"(?![^>]*data-hant-done)[^>]*>/.test(h)) bad.push(`${f}: a 中文 button the build didn't pair with 繁`);
  }
  // a page painted while its header is half read (one load in 20 on a slow CPU): the corner isn't drawn until its last
  // button is in, so nothing in it moves (docs/LESSONS.md, 2026-12-10, "half a header"); whole, it's there on every page
  {
    const p = await (await browser.newContext({ viewport: { width: 1280, height: 940 } })).newPage(), seen = () => p.evaluate(() => { const r = document.querySelector(".snav .right"); return r ? getComputedStyle(r).visibility : "none"; });
    const wears = walk(SITE).filter(f => readFileSync(f, "utf8").includes('class="snav"')), path = f => f.slice(SITE.length);
    for (const f of wears) { await p.goto(BASE + path(f), { waitUntil: "domcontentloaded" }); const v = await seen(); if (v !== "visible") bad.push(`${path(f)}: the header's Log in and Get my plan are ${v}`); }
    const whole = readFileSync(join(SITE, "terms.html"), "utf8"), cut = whole.indexOf('<a class="login"');
    await p.route("**/terms.html", r => r.fulfill({ contentType: "text/html", body: whole.slice(0, cut) }));
    await p.goto(BASE + "/terms.html", { waitUntil: "domcontentloaded" });
    const v = cut > 0 ? await seen() : "not found"; if (v !== "hidden") bad.push(`half a header is drawn before the rest of it is read (${v})`);
    await p.context().close();
  }
  // and with Newsreader late (600ms): its stand-ins (scripts/fonts.mjs NEWSREADER_FALLBACKS) keep each line as tall and
  // about as long, so the swap moves nothing. The stories' balanced headlines can re-break by a word, so they're left out
  for (const [w, path] of [[375, "/"], [768, "/"], [1280, "/"], [375, "/customers"], [1280, "/more.html"], [1280, "/about.html"], [375, "/terms.html"], [1280, "/terms.html"], [1280, "/news/funding/"]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w > 500 ? 940 : 800 } });
    const p = await ctx.newPage();
    await (await ctx.newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    // Inter held back with it (2026-12-10): its stand-ins (INTER_FALLBACKS) keep the sans text's lines and buttons too
    await p.route(/newsreader-latin-opsz|inter-latin/, async (r) => { await new Promise((x) => setTimeout(x, 600)); await r.continue(); });
    await p.addInitScript(watchShifts);
    await p.goto(BASE + path, { waitUntil: "load" });
    await p.waitForTimeout(3500);
    const cls = await p.evaluate(() => window.__ls), what = cls >= 0.0005 ? await moved(p) : "";
    if (cls >= 0.0005) bad.push(`${path} at ${w}px with Newsreader and Inter late: ${cls.toFixed(4)}${what}`);
    await ctx.close();
  }
  // the Chinese landings, as they load and with every font file 600ms late: the sans is the device's own under Noto's
  // metrics, and the headline's line is set by its stand-in until its 4 KB font arrives (scripts/fonts.mjs
  // SERIF_STAND_IN; both hold a space, which is what makes a face the one a line is set by)
  for (const late of [0, 600]) for (const [w, path] of [[375, "/zh"], [768, "/zh"], [1280, "/zh"], [375, "/zh-hant"], [1280, "/zh-hant"]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w > 500 ? 940 : 800 } });
    const p = await ctx.newPage();
    await (await ctx.newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    if (late) await p.route(/\.woff2/, async (r) => { await new Promise((x) => setTimeout(x, late)); await r.continue(); });
    await p.addInitScript(watchShifts);
    await p.goto(BASE + path, { waitUntil: "load" });
    await p.waitForTimeout(3500);
    const cls = await p.evaluate(() => window.__ls), what = cls >= 0.0005 ? await moved(p) : "";
    if (cls >= 0.0005) bad.push(`${path} at ${w}px${late ? " with every font late" : ""}: ${cls.toFixed(4)}${what}`);
    await ctx.close();
  }
  // the guides index: on a desktop its region tabs sit on the first screen, and they were hidden until the script ran
  // (78px, 0.0077 on the live page, 2026-12-10); on a phone its sponsor logos had no width, and on a slow connection the
  // strip grew a line when they arrived (0.006). Both widths, also with the logos 500ms late
  if (existsSync(join(SITE, "guides/index.html"))) for (const late of [0, 500]) for (const [w, path] of [[375, "/guides/"], [1280, "/guides/"], [1280, "/guides/zh/"]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w > 500 ? 940 : 800 } });
    const p = await ctx.newPage();
    await (await ctx.newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: 4 });
    if (late) await p.route(/\/guides\/sponsors\//, async (r) => { await new Promise((x) => setTimeout(x, late)); await r.continue(); });
    await p.addInitScript(watchShifts);
    await p.goto(BASE + path, { waitUntil: "load" });
    await p.waitForTimeout(2500);
    const cls = await p.evaluate(() => window.__ls), what = cls >= 0.0005 ? await moved(p) : "";
    if (cls >= 0.0005) bad.push(`${path} at ${w}px${late ? " with its sponsor logos late" : ""}: ${cls.toFixed(4)}${what}`);
    await ctx.close();
  }
  if (bad.length) fail("a page moves while it loads", bad.join(", "));
  else ok("Customers, More, About, Terms, a customer story and a news story hold still while they load (0.000), the landing and five pages also with Newsreader and Inter late, /zh and /zh-hant also with every font late, the guides index also with its logos late, and every 简 / 繁 switch is in the page");
}

/* ------------------------------------------------------------ 8c. a page published in Traditional says what its Simplified twin says, once
   docs/LESSONS.md, 2026-12-10: /zh-hant arrived in Traditional, its script wrote its Simplified words over it, and
   hant.js fetched a 1 MB dictionary to convert them back; on the Traditional guides, which had no Simplified left, that
   second conversion turned 佛羅里達州 into 佛羅裡達州 a moment after the page drew. A pinned page converts nothing now: its
   scripts and data are Traditional (landing.hant.js, crew.hant.js, guides.hant.js, plan/*.hant.json). */
if (existsSync(join(SITE, "guides/plan/index.hant.json"))) {
  const { toHant } = await import("./hant.mjs");
  const bad = [];
  // what is skipped: the script switch and the language picker (each names languages in their own script), and the
  // demo's moving parts, which are at a different moment on any two loads (CI read "已批准 7/8" on one page and
  // "已批准 6/8" on the other and failed, 2026-12-10): each row's status and the count. Pages are opened with reduced
  // motion, where the demo stands still, and numbers are compared as "#".
  const texts = () => { const out = [], skip = "[data-no-hant],.pl-locale,.sp-sx,#appCount"; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (/SCRIPT|STYLE|NOSCRIPT/.test(n.parentNode.nodeName)) continue; if (/[一-鿿]/.test(n.nodeValue) && !n.parentElement.closest(skip)) out.push(n.nodeValue.trim()); }
    for (const el of document.querySelectorAll("[placeholder],[title],[aria-label],[alt],[data-tip]")) for (const a of ["placeholder", "title", "aria-label", "alt", "data-tip"]) { const v = el.getAttribute(a); if (v && /[一-鿿]/.test(v) && !el.closest(skip)) out.push(`@${a} ${v}`); }
    return out; };
  const open = async (path, w) => {
    // on GitHub's clock (UTC), whatever this machine's is: the stage on the home page shows the shop of the visitor's own country, read from the
    // clock's zone, and a clock in no country gets the page's own, China's. On 2026-12-30 that shop's label was Simplified on /zh-hant, CI failed on it
    // twice, and every run of this check on a machine in New York had passed, where the shop was Maya's Coffee (docs/LESSONS.md)
    // UTC alone did not name it: there the stage falls back on the browser's language, "en-US@posix" on GitHub (no place's, so China's shop) and en-US on
    // most machines (the American shop). A clock in China shows the Chinese shop whatever the browser says, and the language is named beside it
    const ctx = await browser.newContext({ viewport: { width: w, height: w > 500 ? 940 : 800 }, reducedMotion: "reduce", timezoneId: "Asia/Shanghai", locale: "en-US" }), p = await ctx.newPage(), seen = { dict: 0 };
    p.on("request", r => { if (/opencc/.test(r.url())) seen.dict++; });
    await p.route("**/api/**", r => r.abort());
    await p.goto(BASE + path, { waitUntil: "load" });
    return { ctx, p, seen };
  };
  const whole = async (path, w) => {
    const { ctx, p, seen } = await open(path, w);
    await p.waitForTimeout(800);
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 700) { await p.mouse.wheel(0, 700); await p.waitForTimeout(120); }
    await p.waitForTimeout(800);
    const out = { t: (await p.evaluate(texts)).map(t => t.replace(/\d+/g, "#")), title: await p.title(), lang: await p.evaluate(() => document.documentElement.lang), dict: seen.dict };
    await ctx.close(); return out;
  };
  for (const w of [375, 1280]) {
    const zh = await whole("/zh", w), hant = await whole("/zh-hant", w), want = new Set(zh.t.map(toHant)), have = new Set(hant.t);
    const extra = hant.t.filter(t => !want.has(t)), missing = [...want].filter(t => !have.has(t));
    if (zh.t.length < 300) bad.push(`/zh at ${w}px: only ${zh.t.length} pieces of Chinese text read`);
    if (extra.length || missing.length) bad.push(`/zh-hant at ${w}px differs from /zh converted once: ${[...extra.slice(0, 3).map(t => `has "${t.slice(0, 40)}"`), ...missing.slice(0, 3).map(t => `lacks "${t.slice(0, 40)}"`)].join("; ")}`);
    if (hant.dict) bad.push(`/zh-hant at ${w}px fetched the dictionary while it loaded`);
    if (hant.lang !== "zh-Hant" || hant.title !== toHant(zh.title)) bad.push(`/zh-hant at ${w}px: lang ${hant.lang}, title "${hant.title}"`);
  }
  // a Traditional guide stays as it was served: nothing on it is converted again
  if (existsSync(join(SITE, "guides/zh-hant/miami/restaurant.html"))) {
    const { ctx, p, seen } = await open("/guides/zh-hant/miami/restaurant.html", 375);
    await p.mouse.wheel(0, 900); await p.waitForTimeout(1500);
    const n = await p.evaluate(() => { const t = document.body.textContent; return { right: (t.match(/佛羅里達/g) || []).length, wrong: (t.match(/佛羅裡達|鄰裡/g) || []).length }; });
    const served = (readFileSync(join(SITE, "guides/zh-hant/miami/restaurant.html"), "utf8").replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "").match(/佛羅里達/g) || []).length;
    if (n.wrong || n.right < 10 || seen.dict) bad.push(`the Traditional Miami guide: 佛羅里達 ${n.right} times on screen (${served} in the file), 佛羅裡達 or 鄰裡 ${n.wrong}, dictionary fetched ${seen.dict}`);
    await ctx.close();
  } else bad.push("no Traditional guides to read (npm run guides:build)");
  // and a city typed in Simplified on the Traditional page still opens its plan: the dictionary comes when the box is entered
  {
    const { ctx, p, seen } = await open("/zh-hant", 1280);
    await p.locator("#st-hero").click();
    await p.waitForFunction(() => !!window.OpenCC, null, { timeout: 15000 }).catch(() => {});
    await p.locator("#st-hero").fill("在纽约市开餐厅");
    await p.locator("#st-hero").press("Enter");
    const [shown, body] = await planSaid(p);
    if (!seen.dict) bad.push("/zh-hant: entering the city box didn't fetch the dictionary");
    const said = body, simp = said.match(/[开门厅许证业办请续营册记录执费规纽约]/g);
    if (!/紐約州/.test(said) || simp) bad.push(`/zh-hant: 在纽约市开餐厅 typed in Simplified opened "${String(shown).slice(0, 40)}"${simp ? `, with ${simp.join("")} in Simplified` : ""}`);
    await ctx.close();
  }
  if (bad.length) fail("a page published in Traditional", bad.join(", "));
  else ok("/zh-hant says what /zh says, converted once, with no dictionary while it loads; a Traditional guide keeps 佛羅里達; a city typed in Simplified still opens its plan");
}

await browser.close();
server.close();
/* ------------------------------------------------------------ 9. the short addresses people type
   placetta.com/terms, /privacy and /about answered 404 (2026-12-09) while /trust and /pricing worked: each info page's
   short address goes to its page, as anthropic.com/legal/privacy and openai.com/policies/privacy-policy do. */
{
  const cfg = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
  const to = new Map([...(cfg.redirects ?? []), ...(cfg.rewrites ?? [])].map((r) => [r.source, r.destination]));
  const missing = ["terms", "privacy", "about", "ai", "authorization", "dpa", "editorial", "partners", "stats"].filter((p) => to.get(`/${p}`) !== `/${p}.html` || !existsSync(join(SITE, `${p}.html`)));
  if (missing.length) fail("short addresses", missing.map((p) => `/${p} doesn't go to /${p}.html`).join(", "));
  else ok("/terms, /privacy, /about and the other info pages' short addresses go to their pages");
}

/* ------------------------------------------------------------ 7. what we refund agrees everywhere
   docs/LESSONS.md, 2026-12-09: the pricing promised "Turned down because of a mistake on our side, you pay nothing"
   while the FAQ said "Fees are non-refundable" and the Terms said agency fees are ones "Placetta never refunds". The
   Terms pay back what our mistake cost; anywhere else, a "non-refundable" comes after what we refund for our mistakes. */
{
  const text = f => readFileSync(join(SITE, f), "utf8").replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&#39;|&apos;|&#x27;/g, "'");
  const terms = text("terms.html");
  const bad = [];
  if (!/we pay you that amount back\. We pay both in money, never as a credit/.test(terms)) bad.push("terms.html: the agency fee a mistake of ours cost isn't paid back (English)");
  if (!/这笔金额也由快哉赔付给您/.test(terms)) bad.push("terms.html: the agency fee a mistake of ours cost isn't paid back (Chinese)");
  if (/never refunds|从不退还|從不退還/.test(terms)) bad.push("terms.html: says Placetta never refunds a fee");
  const NO = /non-refundable|aren't refunded|are not refunded|不予退还|不予退還/g, OURS = /mistake on our side|我们的失误|我們的失誤/;
  for (const f of ["landing.js", "index.html", "zh.html", "zh-hant.html", "more.html", "about.html"]) {
    const t = f.endsWith(".js") ? readFileSync(join(SITE, f), "utf8") : text(f);
    for (const m of t.matchAll(NO)) {
      // the answer this sentence sits in: back to the start of its FAQ answer (or 600 characters)
      const before = t.slice(Math.max(0, m.index - 600), m.index), start = Math.max(before.lastIndexOf('"text":"'), before.lastIndexOf('",["'), before.lastIndexOf("?"), before.lastIndexOf("？"));
      if (!OURS.test(before.slice(start < 0 ? 0 : start))) bad.push(`${f}: "${t.slice(Math.max(0, m.index - 60), m.index + 20).replace(/\s+/g, " ")}" says it before what we refund for our mistakes`);
    }
  }
  const note = readFileSync(join(ROOT, "src/RejectionReason.tsx"), "utf8");
  if (!/we pay you that back too, in money, not credit/.test(note) || !/这笔规费也由我们赔付给您/.test(note)) bad.push("src/RejectionReason.tsx: the owner's note on a rejection through our fault doesn't say the agency fee is paid back");
  if (bad.length) bad.forEach(b => fail("refunds", b));
  else ok("the Terms pay back what our mistakes cost, and no page calls fees non-refundable before saying so");
}

if (fails) { console.log(`\n${fails} failure(s)`); process.exit(1); }
console.log("\nevery link lands where it points");
