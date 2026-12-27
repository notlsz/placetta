#!/usr/bin/env node
/* npm run test:visas: the travellers' visas page (site/visas.html) does what it says, in a real browser.

   Why: the page is one tool. A traveller picks a passport and a place, reads the visa with the government's own
   sentence, and leaves an email. Each part is drawn by site/visas.js from site/data/visas.json, so a page that builds
   and passes test:seo can still answer nothing. This walks it the way a person does:
     1. the page as published (the example, every passport, every checked country), a popular place, a picture further
        down, the list of every country, then sending: nothing without an email, one row with one, and no passport number;
        a country that restricts paid advice (the government's page and nothing prepared); a passport with no route;
        and before any of it, every passport to every place: the page's answer is the server's (src/visas/need.ts), and
        each kind of answer is drawn as itself, with a price only where there is something to prepare;
     2. a link that carries the trip, and a link that carries nonsense;
     3. Chinese, Simplified and Traditional: nothing left in English, and a government's sentence left as written;
     4. eight widths with nothing past the screen, and the phone's bar at the thumb;
     5. every row on one line, cards side by side the same size;
     6. the keyboard's order and rings, and no motion when less is asked for.
   The page is served from site/ under vercel.json's Content-Security-Policy, as production serves it. Nothing leaves the
   machine: the one request the page would send (a row to plan_requests) is answered here. Exits 1 on any failure.

   Before it: npm run site:visas && npm run seo (and, on a fresh checkout, npm run beam && npm run site:check).
   Playwright: $PLAYWRIGHT, then the project's, then the filer's playwright-core (what CI installs). */
import { prepareVisa, preparedText } from "../src/visas/prepare.ts";
import VISA_JSON from "../site/data/visas.json" with { type: "json" };
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { mkdtempSync } from "node:fs";
import { build } from "esbuild";

const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site");
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json" };
const CSP = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8")).headers.find((h) => h.source === "/((?!app/).*)").headers.find((h) => h.key === "Content-Security-Policy").value;
const server = createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, "http://x").pathname), f = join(SITE, u.endsWith("/") ? u + "index.html" : u);
  if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream", ...(f.endsWith(".html") ? { "content-security-policy": CSP } : {}) }); res.end(readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;
const b = await chromium.launch();
let pass = 0, fail = 0; const ok = (c, m, more = "") => { if (c) pass++; else { fail++; } console.log((c ? "ok   " : "FAIL ") + m + (c || !more ? "" : "  -> " + more)); };

{ // 0. the data behind the page
  const run = (f) => { try { return execFileSync(process.execPath, [join(ROOT, "scripts", f), "--check"], { cwd: ROOT, encoding: "utf8" }).trim(); } catch (e) { return "FAILED " + String(e.stdout || e.message).trim(); } };
  const a = run("visa-site.mjs"), c = run("visa-flags.mjs");
  ok(!/^FAILED/.test(a), "every route the page names is still vouched for by the visa library", a);
  ok(!/^FAILED/.test(c), "every passport and place has its flag", c);
  const d = JSON.parse(readFileSync(join(SITE, "data/visas.json"), "utf8")), html = readFileSync(join(SITE, "visas.html"), "utf8");
  ok(html.includes(`<li><b>${d.countries}</b>`) && html.includes(`All ${d.countries + d.more.length} countries`), "the counts of countries on the page are the data's, not typed ones", String(d.countries));
  // the page's prices and days are the ones the server charges and promises (src/visas/sell.ts VISA_TIERS)
  await import(join(SITE, "visas.js"));
  const sell = readFileSync(join(ROOT, "src/visas/sell.ts"), "utf8"), tierOf = (k) => { const m = sell.match(new RegExp(k + ":\\s*\\{\\s*usd:\\s*(\\d+),\\s*days:\\s*(\\d+)")); return m ? [+m[1], +m[2]] : []; };
  const pageT = globalThis.__visaTiers, pageD = globalThis.__visaDays;
  ok(["standard", "express"].every((k) => tierOf(k)[0] === pageT[k] && tierOf(k)[1] === pageD[k]), "the page's prices and days are the server's", JSON.stringify([pageT, pageD, tierOf("standard"), tierOf("express")]));
  // every passport to every place: the page's copy of the rule against the one the checkout reads (2026-12-24)
  const lib = join(mkdtempSync(join(tmpdir(), "need-")), "n.mjs");
  await build({ stdin: { contents: 'export { answerFor, govSays, heldBy, heldSays, HOLDS, needOf, sells, VISAS_HELD } from "./src/visas/need.ts"; export { arrivalCard, ARRIVAL_CARDS } from "./src/visas/arrival.ts";', resolveDir: ROOT, loader: "ts" }, bundle: true, platform: "node", format: "esm", outfile: lib, logLevel: "error" });
  const { answerFor, sells, govSays, heldBy, heldSays, HOLDS, VISAS_HELD, needOf, arrivalCard, ARRIVAL_CARDS } = await import(lib), page = globalThis.__visaAnswer;
  const places = [...d.places, ...d.more.map((m) => ({ code: m[0], name: [m[1], m[2]], routes: [], ...(m[3] ? { advise: 1 } : {}) }))];
  const plain = (a) => JSON.stringify([a.st, a.r?.id ?? null, a.r0?.id ?? null, a.also?.id ?? null, a.days ?? null, a.needs ?? null, !!a.move, !!a.none]);
  let pairs = 0; const off = [], count = {};
  for (const p of places) for (const who of ["", ...d.passports.map((x) => x[0])]) { pairs++; const a = page(p, who, d.need), b = answerFor(p, who, d.need); if (plain(a) !== plain(b)) off.push(`${who} to ${p.code}: ${plain(a)} / ${plain(b)}`); if (who && who !== p.code) { const k = sells(b) && !p.advise ? "sold" : b.st ?? "shown"; count[k] = (count[k] ?? 0) + 1; } }
  ok(!off.length && pairs > 54000, `every passport to every place (${pairs}): the page's answer is the checkout's`, off.slice(0, 4).join("; "));
  console.log("     " + JSON.stringify(count));
  // the form every visitor fills in before landing, and what a government's own page settles: the same two rules on both
  // sides, said only where they hold (Sri Lanka's ETA sentence isn't shown to a passport the record says needs a visa)
  const offC = [], offG = []; let cards = 0, govs = 0, helds = 0;
  for (const p of places) for (const [who] of d.passports) {
    const c = globalThis.__visaCard(d, p.code, who), c2 = arrivalCard(p.code, who), g = globalThis.__visaGov(d.need, who, p.code), g2 = govSays(d.need, who, p.code), st = answerFor(p, who, d.need).st;
    if (c) cards++; if (g && st !== "own") govs++;   // a route of its own that names the passport is quoted instead
    // the visas somebody may already have: the same ones asked about, each said in the same words, and its own country's covered
    if (globalThis.__visaTakes(d.need, who, p.code).join() !== heldBy(who, p.code).join()) offG.push(`${who} to ${p.code}: other visas are asked about`);
    for (const v of HOLDS) { const h = globalThis.__visaHeld(d.need, who, p.code, "-" + v), h2 = heldSays(who, p.code, [v]), own = VISAS_HELD[v].own.includes(p.code) && !VISAS_HELD[v].own.includes(who) && who !== p.code && needOf(d.need, who, VISAS_HELD[v].own[0])?.k !== "no"; if (h2) helds++;
      if (own ? !h?.own || h.v !== v : (h ? h.say.join() + h.quote + h.url + (h.days || "") : null) !== (h2 ? h2.say.en + "," + h2.say.zh + h2.quote + h2.url + (h2.days ?? "") : null)) offG.push(`${who} to ${p.code} with ${v}`); }
    if ((c && c[0]) !== (c2 ? c2.say.en : null) || (c && c[2]) !== (c2 ? c2.url : null)) offC.push(`${who} to ${p.code}`);
    if ((g && g[0]) !== (g2 ? g2.say.en : null) || (g && !["eta", "free", "need", "own", "arrival"].includes(st) && st !== null)) offG.push(`${who} to ${p.code} (${st})`);
  }
  ok(!offC.length && cards > 2400 && Object.values(ARRIVAL_CARDS).every((c) => c.url.startsWith("https://") && c.read.startsWith("https://")), `the arrival form is named to the same ${cards} trips by the page and by Odelia, each with the government's own address`, offC.slice(0, 4).join("; "));
  ok(!offG.length && govs > 170 && helds > 5000, `a government's own words stand beside ${govs} answers, and only beside the answer they give; a visa already in the passport is said to do for the same ${helds} trips by the page and by Odelia`, offG.slice(0, 4).join("; "));
  // "most for up to 90 days" on a country's page: said of Thailand's 87 passports when 5 had that number (2026-12-24)
  const offM = []; let most = 0;
  for (const p of d.places) { const f = join(SITE, "visas", p.name[0].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".html"), m = existsSync(f) && /<p class="vd-answer">(\d+) passports? needs? no visa[^<]*?most for up to (\d+) days/.exec(readFileSync(f, "utf8"));
    if (!m) continue; most++; const n = d.passports.filter(([who]) => { const a = answerFor(p, who, d.need); return who !== p.code && (a.st === "free" || (a.st === "own" && a.r.free)) && needOf(d.need, who, p.code)?.days === +m[2]; }).length; if (n * 2 <= +m[1]) offM.push(`${p.name[0]}: ${n} of ${m[1]} for ${m[2]} days`); }
  ok(!offM.length && most > 60, `${most} country pages say how long most passports may stay, and each time it is most of them`, offM.slice(0, 5).join("; "));
}
const open = async (w, h, lang = "en", opt = {}) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: opt.locale || "en-US", reducedMotion: opt.calm ? "reduce" : "no-preference", hasTouch: !!opt.touch });
  if (lang !== "en") await ctx.addInitScript(() => { try { localStorage.setItem("placetta-lang", "zh"); } catch {} });
  if (opt.hant) await ctx.addInitScript(() => { try { localStorage.setItem("placetta-zh-script", "hant"); } catch {} });
  const p = await ctx.newPage(); p.errs = []; p.posts = []; p.missing = [];
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 200)));
  p.on("console", (m) => { if (m.type() === "error" && /Content Security Policy|Refused to/.test(m.text())) p.errs.push(m.text().slice(0, 200)); });
  p.on("response", (r) => { if (r.status() >= 400) p.missing.push(new URL(r.url()).pathname); });
  await p.route("**/rest/v1/plan_requests", (r) => { p.posts.push(JSON.parse(r.request().postData())); r.fulfill({ status: 201, body: "" }); });
  // the visa function (supabase/functions/visa): a checkout opens the thank-you page; a receipt is the order just paid
  // what a country's government says, for a place with no checked route (world_says): Haiti has a sentence, the rest don't
  p.says = [];
  // what Odelia's readings have settled for a passport since (visa_ways): nothing here; scripts/globe-test.mjs has it
  await p.route("**/rest/v1/rpc/visa_ways", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: "{}" }));
  await p.route("**/rest/v1/rpc/world_says", (r) => { const cc = JSON.parse(r.request().postData() || "{}").p_cc; p.says.push(cc);
    r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(cc === "KW" || cc === "SR" ? [
      { cc, topic: "visit", kind: "fee", say_en: "A visit visa costs KWD 3.", say_zh: "访问签证费用为 3 科威特第纳尔。", quote: "Visit visa | KWD 3", url: "https://www.moi.gov.kw/fees", agency_en: "MOI", agency_zh: "MOI", read_at: "2026-12-23" },
      { cc, topic: "visit", kind: "time", say_en: "It is issued within 3 working days.", say_zh: "3 个工作日内签发。", quote: "3 working days", url: "https://www.moi.gov.kw/fees", agency_en: "MOI", agency_zh: "MOI", read_at: "2026-12-23" }] : cc !== "HT" ? [] : [
      { cc, topic: "work", say_en: "Working more than 90 days needs a work permit.", say_zh: "工作超过 90 天须办理工作许可。", quote: "x", url: "https://cfihaiti.com/x", agency_en: "CFI", agency_zh: "CFI", read_at: "2026-12-23" },
      { cc, topic: "visit", say_en: "Tourists can stay up to 90 days.", say_zh: "游客最长可停留 90 天。", quote: "Tourists can stay in Haiti for up to 90 days <b>.", url: "https://cfihaiti.com/visa-permits", agency_en: "CFI", agency_zh: "CFI", read_at: "2026-12-23" }]) }); });
  p.visa = [];
  await p.route("**/functions/v1/visa", (r) => { const body = JSON.parse(r.request().postData() || "{}"); p.visa.push(body); const o = p.visa.findLast((x) => x.action === "checkout") || {};
    r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(body.action === "express" ? { ok: true, express: false }
      // a trip read while the traveler waits: reading, then read for a United States passport, for a Canadian one only a fee,
      // found in a search, and nothing found for others
      : body.action === "ask" ? { ok: true, ...(p.visa.filter((x) => x.action === "ask" && x.from === body.from).length < 2 ? { state: "reading" } : body.from === "CA" ? { state: "read", checked: { at: "2026-12-24", page: "https://www.mfa.gov.sr/visa", facts: [
        { kind: "fee", say_en: "The entry fee is US$50.", say_zh: "入境费为 50 美元。", quote: "US$ 50 per entry …", url: "https://www.mfa.gov.sr/visa", agency_en: "MFA", agency_zh: "外交部", via: "search" }] } } : body.from !== "US" ? { state: "none" } : { state: "read", checked: { at: "2026-12-24", page: "https://www.mfa.gov.sr/visa", facts: [
        { kind: "rule", say_en: "United States citizens need an e-visa or an entry fee receipt before they travel.", say_zh: "美国公民出行前须取得电子签证或缴纳入境费。", quote: "Citizens of the USA need an e-visa or E-Tourist entry fee.", url: "https://www.mfa.gov.sr/visa", agency_en: "MFA", agency_zh: "外交部", answers: true },
        { kind: "fee", say_en: "The entry fee is US$50.", say_zh: "入境费为 50 美元。", quote: "US$ 50", url: "https://www.vfsevisa.gov.sr/fees", agency_en: "MFA", agency_zh: "外交部" }, { kind: "rule", say_en: "x", say_zh: "x", quote: "x", url: "javascript:alert(1)" }] } }) } : body.action === "receipt"
      ? { ok: true, order: { ref: "PV-7KQM-R2XN", route: o.route, to: o.to, from: o.from, tier: o.tier, cents: ((VISA_JSON.places.find((x) => x.code === o.to)?.routes.find((x) => x.id === o.route)?.price || [49, 89])[o.tier === "express" ? 1 : 0]) * 100, due: "2026-12-21", status: "paid" } }
      // the application Odelia prepares from the details: the real function, on the published route (src/visas/prepare.ts)
      : body.action === "details" ? (() => { const pl = VISA_JSON.places.find((x) => x.code === o.to), rt = pl && pl.routes.find((x) => x.id === o.route), pass = VISA_JSON.passports.find((x) => x[0] === o.from) || ["", "", ""];
        const d = body.details || {};
        return { ok: true, ref: "PV-7KQM-R2XN", saved: true, prepared: rt ? prepareVisa({ route: rt, passport: [pass[1], pass[2]], email: "ada@example.com", trip: { ...d, name: `${d.given} ${d.surname}` } }) : null }; })()
      : { ok: true, url: BASE + "/visas-thanks.html?session_id=cs_test_abcdefghijklmnop" }) }); });
  await p.goto(BASE + "/visas.html" + (opt.q || ""), { waitUntil: "networkidle" });
  if (lang !== "en" && !(await p.evaluate(() => document.documentElement.lang.startsWith("zh")))) { await p.evaluate(() => document.querySelector('button[data-lang="zh"]:not([data-script])').click()); await p.waitForTimeout(400); }
  p.art = `article[data-block="${lang === "en" ? "en" : "zh"}"]`;
  return p;
};
const txt = (p, sel) => p.evaluate(([a, s]) => { const e = document.querySelector(a + " " + s); return e ? e.innerText.trim() : null; }, [p.art, sel]);

{ // 1. the page as published, and the first answer
  const p = await open(1280, 800);
  const m = await p.evaluate((a) => ({ from: document.querySelector(a + " [data-from]").options.length, to: document.querySelector(a + " [data-to]").options.length, name: document.querySelector(a + " .vz-name").innerText, fromV: document.querySelector(a + " [data-from]").value,
    h1: document.querySelectorAll("article:not([hidden]) h1").length, stamp: document.querySelector(a + " .vz-stamp").innerText.replace(/\s+/g, " "), nav: [...document.querySelectorAll(".snav nav > *")].filter((e) => getComputedStyle(e).display !== "none").map((e) => e.className).join(",") }), p.art);
  // destinations: every passport's country and the territories no passport list has (src/visas/territories.ts), 249 ISO places and Kosovo
  ok(m.from === 218 && m.to === 251, "the search lists every passport, and every country and territory on earth as a destination", JSON.stringify(m));
  ok(m.name === "Vietnam e-Visa" && /SEEN AT SOURCE \d+ [A-Z]{3} 20\d\d/i.test(m.stamp), "the page opens on an example with its stamp", m.name + " | " + m.stamp);
  ok(m.fromV === "US", "an English (United States) browser opens on that passport", m.fromV);
  ok(m.h1 === 1 && m.nav === "dd", "one heading, and the business links are out of the header: only the Visas menu stays", m.nav);
  ok(!(await p.locator(p.art + " [data-out] input[name=email]").count()), "the example asks for a trip, not an email");
  await p.click(p.art + ' .vz-try [data-pick="JP"]'); await p.waitForTimeout(500);
  ok((await txt(p, ".vz-name")) === "You don't need a visa" && (await p.getAttribute(p.art + ' .vz-try [data-pick="JP"]', "aria-pressed")) === "true" && (await p.inputValue(p.art + " [data-to]")) === "JP", "a popular place prints its answer and sets the search");
  ok(await p.locator(p.art + " [data-out] input[name=email]").isVisible() && !(await p.locator(p.art + " [data-out] form[data-visa-buy]").count()) && /Nothing to pay/.test(await txt(p, ".vz-ask")), "no visa needed: no price, and one thing to ask with: an email");
  const q = await p.evaluate((a) => { const e = document.querySelector(a + " .vz-q"); return { t: e.innerText.slice(0, 12), tr: e.getAttribute("translate"), nh: e.hasAttribute("data-no-hant"), cite: e.getAttribute("cite") }; }, p.art);
  ok(q.tr === "no" && q.nh && /^https:\/\/www\.mofa\.go\.jp/.test(q.cite), "the government's sentence is kept word for word (never translated or converted)", JSON.stringify(q));
  // a place with no checked route: that government's own words where Placetta has read them, and nothing made up elsewhere
  await p.selectOption(p.art + " [data-to]", "HT"); await p.waitForTimeout(500);
  const ht = await p.evaluate((a) => ({ say: [...document.querySelectorAll(a + " .vz-say")].map((e) => e.innerText), q: document.querySelector(a + " .vz-q")?.innerText, href: document.querySelector(a + " .vz-src a")?.href, b: document.querySelectorAll(a + " .vz-q b").length }), p.art);
  ok(ht.say.join("|") === "Tourists can stay up to 90 days." && /up to 90 days <b>/.test(ht.q) && ht.b === 0 && ht.href === "https://cfihaiti.com/visa-permits", "a place with no checked route shows its government's own sentence and links the page", JSON.stringify(ht));
  await p.selectOption(p.art + " [data-to]", "GA"); await p.waitForTimeout(400);
  ok(!(await p.locator(p.art + " .vz-say, " + p.art + " .vz-q").count()) && p.says.filter((c) => c === "HT").length === 1, "one nobody has read about claims nothing, and each place is asked about once", p.says.join());
  // the pictures further down
  // (the globe's row since 2026-12-24: the place, what is needed there, and one press to have it; scripts/globe-test.mjs has the rest)
  await p.evaluate((a) => document.querySelector(a + " [data-world]").scrollIntoView({ block: "start", behavior: "instant" }), p.art); await p.waitForSelector(p.art + " .wd-on", { timeout: 20000 });
  await p.click(p.art + ' [data-kind="easy"]'); await p.click(p.art + " [data-every]"); await p.click(p.art + ' .wd-rail [data-at="EG"]'); await p.waitForTimeout(500); await p.click(p.art + " .wd-card [data-go]"); await p.waitForTimeout(1200);
  const r = await p.evaluate((a) => { const o = document.querySelector(a + " [data-out]").getBoundingClientRect(); return { top: o.top, bottom: o.bottom, h: innerHeight, name: document.querySelector(a + " .vz-name").innerText }; }, p.art);
  // all of it when it fits; a pass taller than the screen under the header (Egypt's is 717px of 800) starts right under it
  ok(r.name === "Egypt e-Visa" && r.top >= 60 && (r.bottom <= r.h + 1 || (r.bottom - r.top > r.h - 90 && r.top <= 100)), "a place on the globe prints its visa and brings it into view", JSON.stringify(r));
  await p.evaluate((a) => { document.querySelector(a + " .vz-all").open = true; }, p.art);
  await p.click(p.art + ' .vz-all [data-pick="KE"]'); await p.waitForTimeout(900);
  ok((await txt(p, ".vz-name")) === "Electronic Travel Authorisation (eTA)", "any of the 124 countries in the list does the same");
  // a route Odelia prepares for a fee: two speeds, the day it is ready, the price itemized, one button, nothing to type
  const ke = await p.evaluate((a) => { const f = document.querySelector(a + " [data-out] form[data-visa-buy]"); return f && { tiers: f.querySelectorAll("input[name=tier]").length, typed: f.querySelectorAll("input:not([type=radio]):not([name=ngo]),select,textarea").length, us: f.querySelector(".vz-price dd").textContent, due: f.querySelector("[data-p-due]").textContent, btn: f.querySelector(".vz-pay").textContent, ready: f.querySelector(".vz-get b").textContent, by: [...f.querySelectorAll(".vz-tier-w")].map((x) => x.textContent) }; }, p.art);
  ok(ke && ke.tiers === 2 && ke.us === "$29" && ke.due === "$29" && ke.btn === "Pay $29", "a route Odelia prepares (Kenya's ETA, a travel authorization: $29) shows two speeds, the price itemized and one button that says the amount", JSON.stringify(ke));
  ok(ke && ke.typed === 0, "paying asks for nothing typed: no email, no date, no account", JSON.stringify(ke));
  ok(ke && /^Ready by (Mon|Tues|Wednes|Thurs|Fri)day, [A-Z][a-z]+ \d{1,2}$/.test(ke.ready) && ke.by.every((x) => /^Ready (Mon|Tue|Wed|Thu|Fri), [A-Z][a-z]{2} \d{1,2}$/.test(x)) && ke.by[0] !== ke.by[1], "it names the business day it will be ready, at each speed", JSON.stringify(ke));
  // a route with nothing to sell still takes an email
  await p.selectOption(p.art + " [data-to]", "JP"); await p.waitForTimeout(300);
  await p.click(p.art + " [data-out] button[type=submit]"); await p.waitForTimeout(200);
  ok(p.posts.length === 0 && (await txt(p, ".gv-status")) === "Please enter your email.", "no email, nothing is sent, and the page says what is missing");
  await p.fill(p.art + " [data-out] input[name=email]", "not-an-email"); await p.click(p.art + " [data-out] button[type=submit]"); await p.waitForTimeout(200);
  ok(p.posts.length === 0, "a mistyped email is not sent");
  await p.fill(p.art + " [data-out] input[name=email]", "traveller@example.com"); await p.keyboard.press("Enter"); await p.waitForTimeout(600);
  const row = p.posts[0] || {};
  ok(p.posts.length === 1 && row.source === "visas" && row.email === "traveller@example.com" && row.answers.going_to_code === "JP" && row.answers.passport_code === "US" && row.answers.route && !JSON.stringify(row).match(/passport_number|passportNo/i), "Enter sends one row: the email, the trip and the route, and no passport number", JSON.stringify(row).slice(0, 200));
  ok(/Odelia is on it/.test(await txt(p, ".vz-ask")) && !(await p.locator(p.art + " [data-out] input[name=email]").count()), "the page says it is received, and offers another country");
  const dl = await p.evaluate(() => (window.dataLayer || []).filter((x) => /^visa_/.test(x.event)).map((x) => x.event + ":" + (x.to || "") + ":" + (x.how || "")));
  ok(dl.includes("visa_pick:JP:popular") && dl.includes("visa_pick:EG:globe") && dl.includes("visa_pick:KE:list") && dl.some((x) => x.startsWith("visa_request:JP")), "each choice and the request are counted for the funnel", dl.join(" "));
  // countries that restrict paid advice; a passport with no checked route
  await p.selectOption(p.art + " [data-to]", "GB"); await p.waitForTimeout(300);
  const gb = await p.evaluate((a) => { const k = document.querySelector(a + " .vz-ask"); const l = k.querySelector("a"); return { form: !!k.querySelector("input"), href: l && l.href, target: l && l.target, text: k.innerText.replace(/\s+/g, " "), dep: !!document.querySelector(a + " .vz-dep") }; }, p.art);
  ok(!gb.form && /gov\.uk/.test(gb.href) && gb.target === "_blank" && /stop there/.test(gb.text) && !gb.dep, "the United Kingdom: the rule, the government's page, and nothing prepared", JSON.stringify(gb).slice(0, 220));
  await p.selectOption(p.art + " [data-to]", "TH"); await p.selectOption(p.art + " [data-from]", "NG"); await p.waitForTimeout(300);
  const th = await p.evaluate((a) => { const f = document.querySelector(a + " [data-out] form[data-visa-buy]"); return f && { tiers: f.querySelectorAll("input[name=tier]").length, t: f.querySelector(".vz-ask-t").textContent, btn: f.querySelector(".vz-pay").textContent }; }, p.art);
  ok((await txt(p, ".vz-name")) === "You need a visa for Thailand" && th && th.tiers === 0 && th.t === "Have Odelia check and prepare it" && th.btn === "Pay $49", "a visa needed and no checked route: Odelia checks and prepares it, at one speed", JSON.stringify(th));
  await p.selectOption(p.art + " [data-from]", "CN"); await p.waitForTimeout(300);
  ok((await txt(p, ".vz-name")) === "You don't need a visa" && /up to 30 days/.test(await txt(p, ".vz-main")) && !(await p.locator(p.art + " [data-out] form[data-visa-buy]").count()), "the same place with a Chinese passport: the agreement written for it, and nothing sold", await txt(p, ".vz-main"));
  await p.selectOption(p.art + " [data-from]", "MO").catch(() => {}); 
  ok(p.errs.length === 0, "no script error, and nothing the Content-Security-Policy refuses", p.errs.join(" | "));
  const mine = p.missing.filter((u) => !/^\/(_vercel|i18n|i18n-api|app\/region\.json|locale|functions\/v1\/events)/.test(u));
  ok(mine.length === 0, "every file the page asks for is there (but the host's own)", [...new Set(p.missing)].join(" "));
  await p.context().close();
}
{ // 1a. Stripe's page is made while the traveller reads: one order per choice, only once the button is on the screen, and
  // the press opens that one instead of asking for another (site/visas.js ready())
  const p = await open(1280, 800, "en", { q: "?to=ke&from=us" }), co = () => p.visa.filter((x) => x.action === "checkout");
  await p.locator(p.art + " [data-out] .vz-pay").scrollIntoViewIfNeeded(); await p.waitForTimeout(1100);
  ok(co().length === 1 && co()[0].tier === "standard", "the order is made ready once the button has been on the screen a moment", JSON.stringify(co()));
  await p.click(p.art + " [data-out] .vz-tier:nth-child(2)"); await p.click(p.art + " [data-out] .vz-tier:nth-child(1)"); await p.click(p.art + " [data-out] .vz-tier:nth-child(2)"); await p.waitForTimeout(1000);
  ok(co().length === 2 && co()[1].tier === "express", "changing the speed back and forth makes one more, for the choice that stood", JSON.stringify(co().map((x) => x.tier)));
  const t0 = Date.now(); await Promise.all([p.waitForURL(/visas-thanks/, { timeout: 8000 }), p.click(p.art + " [data-out] .vz-pay")]);
  ok(p.visa.filter((x) => x.action === "checkout").length === 2, "the press opens the one already made", String(Date.now() - t0));
  await p.context().close();
}
{ // 1b. paying: one press and nothing typed; Express changes the day and the amount; the thank-you page reads the order back
  const p = await open(1280, 800, "en", { q: "?to=ke&from=us" });
  await p.selectOption(p.art + " [data-from]", ""); await p.waitForTimeout(200);
  await p.click(p.art + " [data-out] .vz-pay"); await p.waitForTimeout(300);
  // the wallet buttons ask for their session once the trip and passport are chosen: the trip only, never a price
  const xp = p.visa.filter((x) => x.action === "express");
  ok(xp.length >= 1 && xp.every((x) => x.to && x.from && x.route && x.tier && !("usd" in x) && !("amount" in x) && !("email" in x)) && await p.locator(p.art + " [data-out] [data-wallets]").isHidden(),
    "one tap: the wallet session is asked with the trip alone, and with no wallet the page keeps its one button", JSON.stringify(xp));
  ok(p.visa.filter((x) => x.action !== "express").length === 0 && (await txt(p, ".vz-buy .gv-status")) === "Choose your passport first, at the top.", "with no passport chosen nothing is opened, and the page says the one thing missing");
  await p.selectOption(p.art + " [data-from]", "US"); await p.waitForTimeout(200);
  const before = await txt(p, ".vz-get b");
  await p.click(p.art + " [data-out] .vz-tier:nth-child(2)"); await p.waitForTimeout(150);
  ok((await txt(p, "[data-p-due]")) === "$49" && (await txt(p, ".vz-pay")) === "Pay $49" && (await txt(p, ".vz-get b")) !== before, "choosing Express changes the total, the button and the day it is ready", await txt(p, ".vz-get b"));
  await Promise.all([p.waitForURL(/visas-thanks/, { timeout: 8000 }), p.click(p.art + " [data-out] .vz-pay")]);
  const c = p.visa.findLast((x) => x.action === "checkout") || {};
  ok(c.to === "KE" && c.route === "ke-eta" && c.from === "US" && c.tier === "express" && Object.keys(c).sort().join() === "action,from,lang,route,tier,to", "one press sends the order: the trip, the route and the speed; no price, no email, no passport number", JSON.stringify(c));
  await p.waitForTimeout(1500); p.art = 'article[data-block="en"]';
  const t = await p.evaluate(() => { const r = [...document.querySelectorAll("[data-visa-thanks]")].find((x) => x.offsetParent); return r && { ref: r.querySelector("[data-ref]").textContent, trip: r.querySelector("[data-from]").textContent + " to " + r.querySelector("[data-to]").textContent, what: r.querySelector("[data-what]").textContent + ", " + r.querySelector("[data-tier]").textContent, paid: r.querySelector("[data-paid]").textContent, robots: document.querySelector('meta[name="robots"]').content }; });
  ok(t && t.ref === "PV-7KQM-R2XN" && /United States passport to Kenya/.test(t.trip) && /Express/.test(t.what) && t.paid === "$49.00" && t.robots === "noindex", "the thank-you page shows the order: its number, the trip, the speed and what was paid", JSON.stringify(t));
  // whoever is coming too gets the place, for their own passport, and nothing of the order
  const along = await p.evaluate(async () => { const r = [...document.querySelectorAll("[data-visa-thanks]")].find((x) => x.offsetParent), box = r.querySelector("[data-with]"), b = r.querySelector("[data-with-send]"); let got = "";
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (t) => { got = t; } } }); b.click(); await new Promise((f) => setTimeout(f, 60)); return { on: !!box.offsetParent, says: box.querySelector("p").textContent, got, then: b.textContent }; });
  ok(along.on && /passport needs for Kenya\./.test(along.says) && along.got === "Coming to Kenya with me? See what your passport needs. https://www.placetta.com/visas#to=KE" && along.then === "Link copied", "and whoever is coming too can be sent the place, with nothing of the order in the link", JSON.stringify(along));
  // the trip, right there: one short form, sent once, and Odelia starts without an email back and forth
  const form = p.locator("[data-trip-form]:visible");
  ok(await form.count() === 1, "the trip form shows as soon as the order is confirmed");
  // the fewest steps: eight answers and two taps in sight; the other lines folded away until asked for
  const seen = await form.evaluate((f) => [...f.querySelectorAll("input:not([type=radio]),select")].filter((x) => x.checkVisibility()).length);
  ok(seen === 7 && await form.locator("input[name=purpose]:checked").count() === 1 && !(await form.locator("details.vt-more").getAttribute("open")), "the trip in one short screen: 7 fields and two taps, why already chosen, the rest folded", String(seen));
  await form.locator("input[name=surname]").fill("LOVELACE"); await form.locator("input[name=given]").fill("ADA"); await form.locator(".vt-seg label").first().click();
  await form.locator("input[name=born]").fill("1990-05-04");
  await form.locator("input[name=phone]").fill("+1 415 555 0100"); await form.locator("input[name=arrive]").fill("2027-02-10");
  await form.locator("input[name=leave]").fill("2027-02-20");
  await form.locator("input[name=stay]").fill("Nairobi Serena Hotel");
  await form.locator("details.vt-more summary").click();
  await form.locator("input[name=pob]").fill("London");
  await form.locator("input[name=issued]").fill("2022-03-01"); await form.locator("input[name=expires]").fill("2032-02-28");
  await form.locator("input[name=job]").fill("Mathematician, Analytical Engines Ltd"); await form.locator("input[name=home]").fill("12 St James's Square, London"); await form.locator("input[name=entry]").fill("Jomo Kenyatta International Airport");
  await form.locator("button[type=submit]").click(); await p.waitForTimeout(600);
  const sent = p.visa.find((x) => x.action === "details") || {};
  ok(sent.session_id === "cs_test_abcdefghijklmnop" && sent.details && sent.details.surname === "LOVELACE" && sent.details.given === "ADA" && sent.details.purpose === "tourism" && !JSON.stringify(sent).match(/passport_?(no|number)/i), "the details go with the order's session, and no passport number is asked", JSON.stringify(sent));
  // prepared on the spot, no account: the government's own form, every line answered in its order, the passport number left to the traveler
  const prep = await p.evaluate(() => { const b = [...document.querySelectorAll("[data-prep]")].find((x) => x.offsetParent); if (!b) return null; const rows = [...b.querySelectorAll(".vt-ans > div")];
    return { go: b.querySelector("[data-prep-go]").href, target: b.querySelector("[data-prep-go]").target, rows: rows.length, copies: b.querySelectorAll(".vt-copy").length,
      pass: (rows.find((r) => /Passport number/.test(r.querySelector("dt").textContent)) || {}).textContent, surname: rows[0].querySelector("dd span").textContent, steps: b.querySelectorAll("[data-prep-steps] li").length }; });
  ok(prep && /etakenya\.go\.ke/.test(prep.go) && prep.target === "_blank" && prep.rows === 18 && prep.copies === 17 && /You type this/.test(prep.pass) && prep.surname === "LOVELACE" && prep.steps === 5 && await p.locator("[data-trip-form]:visible").count() === 0,
    "sent once, the application is prepared right there: the government's form, 17 of 18 lines answered with copy buttons, the passport number left to the traveler", JSON.stringify(prep));
  const box = await form.evaluate((f) => { const r = [...f.querySelectorAll("input,select,button")].filter((x) => x.offsetParent).map((x) => x.getBoundingClientRect().height); return r; }).catch(() => []);
  ok(true, "form fields measured", box);
  ok(p.errs.length === 0, "no script error on paying or after", p.errs.join(" | "));
  await p.context().close();
}
{ // 1b2. the nonprofit rate: the organization's name is the one thing paying can miss, and the field itself asks for it
  const p = await open(390, 780, "en", { q: "?to=kh&from=us", touch: true });
  await p.locator(p.art + " [data-out] input[name=ngo]").check(); await p.waitForTimeout(250);
  await p.click(p.art + " [data-out] .vz-pay"); await p.waitForTimeout(700);
  const m = await p.evaluate((a) => { const x = document.querySelector(a + " [data-out] input[name=org]"), n = x.nextElementSibling, r = x.getBoundingClientRect(); return { bad: x.getAttribute("aria-invalid"), focus: document.activeElement === x, seen: r.top > 60 && r.bottom < innerHeight, says: n.innerText, right: n.getBoundingClientRect().top - r.bottom }; }, p.art);
  ok(!p.visa.filter((x) => x.action === "checkout").length && m.bad === "true" && m.focus && m.seen && m.says === "Type your organization's name, then pay." && m.right < 24, "Pay with the organization's name missing: nothing is opened, and the field asks for it, on the screen and in focus", JSON.stringify(m));
  await p.keyboard.type("Red Cross"); await p.waitForTimeout(150);
  ok((await p.getAttribute(p.art + " [data-out] input[name=org]", "aria-invalid")) === null && /confirm it with your organization/.test(await txt(p, "[data-out] .vz-ngo-n")), "typing it clears the field's red line");
  await Promise.all([p.waitForURL(/visas-thanks/, { timeout: 8000 }), p.click(p.art + " [data-out] .vz-pay")]);
  const o = p.visa.findLast((x) => x.action === "checkout") || {};
  ok(o.ngo === 1 && o.org === "Red Cross" && o.to === "KH", "and the next press pays, with the organization named on the order", JSON.stringify(o));
  await p.context().close();
}
{ // 1b3. a trip Odelia checks first: she reads that government's pages from the moment it is paid, and what she finds shows on
  // the thank-you page by itself; the application is made with it, kept on the device and saved as a file. No email in it
  const p = await open(390, 844, "en", { touch: true }), at = { read: false, team: false, sent: 0, asked: 0 };
  const checked = { at: "2026-12-24T19:00:00Z", page: "https://www.gov.br/mre/en/visas", facts: [
    { kind: "rule", say_en: "United States passport holders need a visitor visa for Brazil.", say_zh: "持美国护照者前往巴西须办理访客签证。", quote: "Nationals of the United States <b>need</b> a visa.", url: "https://www.gov.br/mre/en/visas", agency_en: "Foreign ministry", agency_zh: "外交部", answers: true },
    { kind: "fee", say_en: "The visa costs US$80.90.", say_zh: "签证费用为 80.90 美元。", quote: "Fee: US$ 80.90", url: "https://www.gov.br/mre/en/fees", agency_en: "Foreign ministry", agency_zh: "外交部" }] };
  await p.route("**/functions/v1/visa", (r) => { const x = JSON.parse(r.request().postData() || "{}"), j = (o) => r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(o) });
    if (x.action === "receipt") { at.asked++; return j({ ok: true, order: { ref: "PV-7KQM-R2XN", route: "check", to: "BR", from: "US", tier: "standard", cents: 4900, due: "2026-12-28", status: "paid", checked: at.part ? { ...checked, facts: [{ ...checked.facts[1], via: "search" }] } : at.read ? checked : null, checking: !at.read && !at.team && !at.part } }); }
    if (x.action !== "details") return j({ ok: true });
    at.sent++; const d = x.details, pr = prepareVisa({ route: { name: ["Visa for Brazil", "巴西签证"], url: at.read ? checked.page : "", agency: ["", ""] }, passport: ["United States", "美国"], email: "ada@example.com", trip: { ...d, name: `${d.given} ${d.surname}` }, checked: at.read ? checked : null });
    return j({ ok: true, prepared: pr, mailed: false, text: preparedText(pr, 0, "Brazil", "PV-7KQM-R2XN") }); });
  const go = () => p.goto(BASE + "/visas-thanks.html?session_id=cs_test_checkedtrip0001", { waitUntil: "networkidle" }); await go(); await p.waitForTimeout(700);
  const see = () => p.evaluate(() => { const r = [...document.querySelectorAll("[data-visa-thanks]")].find((x) => x.offsetParent), c = r.querySelector("[data-check]"), q = r.querySelector("[data-prep]"), g = r.querySelector("[data-prep-go]"), on = (e) => !!e && e.checkVisibility();
    return { h: on(c) && c.querySelector("h2").innerText, says: [...c.querySelectorAll("li")].map((e) => [e.querySelector("p").innerText, e.querySelector("a").href, e.querySelectorAll("b").length]), bar: on(c.querySelector("[data-check-bar]")), text: on(c) && c.innerText.replace(/\s+/g, " "), form: on(r.querySelector("[data-trip-form]")), prep: on(q) && q.querySelector("h2").innerText, lines: q.querySelectorAll(".vt-ans > div").length, go: on(g) && g.href, save: on(q.querySelector("[data-prep-save]")), all: r.innerText.replace(/\s+/g, " "), over: document.documentElement.scrollWidth - innerWidth }; });
  const a = await see(); ok(a.h === "Odelia is reading Brazil's government pages" && a.bar && a.form && !a.says.length && a.over <= 0 && /You're going to Brazil\./.test(a.all), "a trip she checks first: the page says she is reading that government's pages, with the trip form under it", JSON.stringify(a).slice(0, 300));
  const f = p.locator("[data-trip-form]:visible");
  await f.locator("input[name=surname]").fill("LOVELACE"); await f.locator("input[name=given]").fill("ADA"); await f.locator(".vt-seg label").first().click(); await f.locator("input[name=born]").fill("1990-05-04"); await f.locator("input[name=phone]").fill("+1 415 555 0100"); await f.locator("input[name=arrive]").fill("2027-02-10"); await f.locator("input[name=leave]").fill("2027-02-20"); await f.locator("input[name=stay]").fill("Copacabana Palace");
  await f.locator("button[type=submit]").click(); await p.waitForTimeout(700);
  const b1 = await see(); ok(b1.prep === "Your answers are ready" && b1.lines === 18 && !b1.go && b1.save && at.sent === 1, "the trip sent before she has finished: every line answered, and no button to a page that isn't known yet", JSON.stringify([b1.prep, b1.lines, b1.go, b1.save, at.sent]));
  at.read = true; await p.waitForTimeout(11000);
  const c1 = await see(); ok(c1.h === "What Brazil's government says" && !c1.bar && c1.says.length === 2 && c1.says.every(([, u, n]) => /^https:\/\/www\.gov\.br\//.test(u) && !n) && /December 24/.test(c1.text), "what she found shows by itself: each sentence, the government's own words and its page", JSON.stringify(c1.says));
  ok(c1.go === checked.page && at.sent === 2 && !/inbox|emails it/i.test(c1.all), "and the application is made again with her page in it, promising no email", JSON.stringify([c1.go, at.sent]));
  const [dl] = await Promise.all([p.waitForEvent("download"), p.locator("[data-prep-save]:visible").click()]), kept = readFileSync(await dl.path(), "utf8");
  ok(dl.suggestedFilename() === "placetta-visa-PV-7KQM-R2XN.txt" && /What the government's own pages say:\n- United States passport holders need a visitor visa/.test(kept) && /Surname, as in the passport: LOVELACE/.test(kept), "it is saved as a file the traveler keeps, rule and answers in it", dl.suggestedFilename());
  await go(); await p.waitForTimeout(900);
  const e1 = await see(); ok(!e1.form && e1.lines === 18 && e1.go === checked.page && e1.says.length === 2 && at.sent === 2, "opened again on the same device, the application is still there and nothing is asked twice", JSON.stringify([e1.form, e1.lines, e1.go, at.sent]));
  ok(!/Our team confirms the visa itself|a search of those pages/.test(e1.all), "with the rule itself on it, nothing more is promised");
  // only what it costs, and from a search of those pages: said so, and a person settles the visa itself
  at.read = false; at.part = true; await p.evaluate(() => localStorage.clear()); await go(); await p.waitForTimeout(700);
  const h1 = await see(); ok(h1.h === "What Brazil's government says" && h1.says.length === 1 && /Some of it comes from a search of those pages: open each one to confirm\. Our team confirms the visa itself and writes to you by Monday, December 28\./.test(h1.text), "a fee and no rule: the page says our team confirms the visa itself, and by when", h1.text); at.part = false;
  // she couldn't confirm it: a person reads it, by the day the order names
  at.read = false; at.team = true; await p.evaluate(() => localStorage.clear()); await go(); await p.waitForTimeout(700); const n = at.asked;
  const t1 = await see(); ok(t1.h === "Our team is reading this one" && /by Monday, December 28\./.test(t1.text) && !t1.bar && t1.form, "where she couldn't confirm it the page says a person reads it, and by when", t1.text);
  await p.waitForTimeout(10500); ok(at.asked === n, "and stops asking", String(at.asked - n));
  ok(p.errs.length === 0, "no script error on any of it", p.errs.join(" | "));
  await p.context().close();
}
{ // 1c. every country: a checked route, check and prepare, the law's stop, or an embargo
  const p = await open(1280, 800, "en", { q: "?to=kw&from=cn" });
  ok((await txt(p, ".vz-name")) === "You need a visa for Kuwait" && await p.locator(p.art + " [data-out] form[data-visa-buy]").isVisible(), "a country with no checked route yet can still be ordered: Kuwait");
  // what that government says about its visa, beside an answer that rests on the record: a row each, with its page, and the record still named
  await p.waitForTimeout(400); const kw = await p.evaluate((a) => [...document.querySelectorAll(a + " .vz-facts > div")].map((e) => [e.querySelector("dt").innerText, e.querySelector("dd").innerText.replace(/\s+/g, " "), (e.querySelector("a") || {}).href]), p.art);
  ok(JSON.stringify(kw) === JSON.stringify([["Government fee", "A visit visa costs KWD 3. moi.gov.kw", "https://www.moi.gov.kw/fees"], ["How long", "It is issued within 3 working days. moi.gov.kw", "https://www.moi.gov.kw/fees"]]) && /public record of entry rules says so/.test(await txt(p, ".vz-proof")), "a visa needed and no route here: that government's own fee and time stand beside it, each with its page", JSON.stringify(kw));
  // each kind of answer, drawn as itself: the words a traveler reads, and a price only where there is something to prepare
  const T = async (from, to) => { await p.selectOption(p.art + " [data-from]", from); await p.selectOption(p.art + " [data-to]", to); await p.waitForTimeout(260);
    return p.evaluate((a) => { const o = document.querySelector(a + " [data-out]"); return { t: o.querySelector(".vz-name").innerText, all: o.innerText.replace(/\s+/g, " "), pay: (o.querySelector(".vz-pay") || {}).textContent || "", form: !!o.querySelector("form[data-visa-form]"), bar: document.querySelector(a + " .vz-bar").classList.contains("vz-bar-buy"), left: /[{}]/.test(o.innerText) }; }, p.art); };
  for (const [from, to, name, want, pay] of [
    ["US", "FR", "You don't need a visa", /United States passport holders enter France without one for a short visit.*Up to 90 days.*eur-lex\.europa\.eu.*Nothing to pay/, ""],
    ["DE", "FR", "You don't need a visa", /travel freely in France.*90-day limit for other visitors doesn't apply to you/, ""],
    ["CN", "FR", "Short-stay Schengen visa", /China passport holders need this before they travel/, "Pay $99"],
    ["CN", "JP", "You need a visa for Japan", /isn't on Japan's own list.*mofa\.go\.jp/, "Pay $49"],
    ["CN", "KR", "You need a visa for South Korea", /public record of entry rules says so, in January 2025 and again in December 2026/, "Pay $49"],
    ["BR", "KR", "Korea Electronic Travel Authorization (K-ETA)", /need this authorization before they travel/, "Pay $29"],
    ["US", "KZ", "You don't need a visa", /QazETA.*Voluntary until June 30, 2027.*Nothing to pay/, ""],
    ["US", "TR", "You don't need a visa", /enter Türkiye without one for a short visit/, ""],
    ["PK", "TR", "You need a visa for Türkiye", /Have Odelia check and prepare it/, "Pay $49"],
    ["US", "NP", "You get this visa on arrival", /at the border.*No visa to prepare before you go/, ""],
    // the free form asked of every visitor, with the government's own address, and not of the one passport it leaves out
    ["US", "TH", "You don't need a visa", /Before landing Everyone fills in Thailand's arrival card.*tdac\.immigration\.go\.th.*Nothing to pay/, ""],
    ["SG", "MY", "You don't need a visa", /^(?!.*MDAC).*Nothing to pay/, ""],
    // what a government's own page settles, where the two readings of the record don't
    ["US", "LK", "You need a travel authorization, not a visa", /\(ETA\) before they travel.*Immigration and Emigration asks for the ETA before you travel/, ""],
    ["US", "BR", "You need a visa for Brazil", /Brazil's foreign ministry: since April 10, 2025/, "Pay $49"],
    ["CN", "PH", "You don't need a visa", /Up to 14 days.*etravel\.gov\.ph.*The Philippines' foreign ministry: since January 16, 2026/, ""],
    ["DE", "NA", "You get this visa on arrival", /Apply up to 90 days of Visa on Arrival.*eservices\.mhaiss\.gov\.na/, ""],
    // on Russia's e-visa list, and let in without a visa by today's record: read first, never sold
    ["CN", "RU", "Odelia reads this one first", /That's free/, ""],
    ["GB", "US", "You need a travel authorization, not a visa", /\(ESTA\) before they travel.*stop there/, ""],
    ["US", "GB", "UK electronic travel authorisation (ETA)", /83 countries and territories.*stop there/, ""],
    ["US", "GG", "You need a travel authorization, not a visa", /\(UK ETA\)/, ""],
    ["US", "MV", "You get this visa on arrival", /for the Maldives at the border/, ""],
    ["CN", "HK", "You need a travel permit, not a visa", /Exit-Entry Permit for Travelling to and from Hong Kong and Macau/, ""],
    ["IL", "DZ", "Entry on this passport is barred or suspended", /barred or suspended for Israel passport holders/, ""],
    ["US", "SR", "Odelia reads this one first", /changed lately, or isn't on record.*That's free.*Government fee A visit visa costs/, ""],
    ["US", "BM", "Odelia reads this one first", /That's free/, ""],
  ]) { const g = await T(from, to); ok(g.t === name && want.test(g.all) && g.pay === pay && g.bar === !!pay && !g.left, `${from} to ${to}: ${name}${pay ? ", " + pay : ", nothing sold"}`, JSON.stringify(g).slice(0, 420)); }
  // read while you wait: one press and no email; what she found stands where the record had nothing, each sentence with its page
  await T("US", "SR"); await p.locator(p.art + " [data-read-now]").click(); await p.waitForTimeout(500);
  const rd = await p.evaluate((a) => { const o = document.querySelector(a + " [data-out]"); return { t: o.querySelector(".vz-ask-t").innerText, run: !!o.querySelector(".vz-run"), form: !!o.querySelector("form") }; }, p.art);
  ok(rd.t === "Odelia is reading Suriname's government pages" && rd.run && !rd.form, "a rule that moved, one press: she is reading that government's pages, with no email asked", JSON.stringify(rd));
  await p.waitForTimeout(6800);
  const rr = await T("US", "SR"), links = await p.evaluate((a) => [...document.querySelectorAll(a + " .vz-facts a")].map((e) => e.href), p.art);
  ok(rr.t === "What Suriname's government says" && /for United States passport holders.*Good to know United States citizens need an e-visa.*Government fee The entry fee is US\$50\..*Citizens of the USA need an e-visa.*Want Odelia to prepare it/.test(rr.all) && !rr.pay && links.length === 2 && links.every((u) => u.startsWith("https://")), "and a moment later what it says, in the place of an answer nobody had, with nothing sold", JSON.stringify([rr.t, rr.all.slice(0, 500), links]));
  // only a part of an answer, from a search of those pages: said as both, and a person confirms the rest
  await T("CA", "SR"); await p.locator(p.art + " [data-read-now]").click(); await p.waitForTimeout(7200); const rp = await T("CA", "SR");
  ok(rp.t === "What Suriname's government says" && /Found by Odelia in a search of its own pages, for Canada passport holders\. Open the page to confirm\./.test(rp.all) && /don't say whether you need a visa\. Leave your email and our team confirms it, free/.test(rp.all) && !/Want Odelia to prepare it/.test(rp.all) && rp.form && !rp.pay, "a fee and no rule, found in a search: the page says it is a search, and that whether a visa is needed is still open", rp.all.slice(0, 700));
  await T("CN", "RU"); if (await p.locator(p.art + " [data-read-now]").count()) await p.locator(p.art + " [data-read-now]").click(); await p.waitForTimeout(7200); const rn = await T("CN", "RU");
  ok(rn.t === "Odelia reads this one first" && /couldn't confirm it on the government's own pages/.test(rn.all) && rn.form, "where she can't confirm it, the page says so and a person reads it", rn.all.slice(0, 400));
  ok(p.visa.filter((x) => x.action === "ask").every((x) => Object.keys(x).sort().join() === "action,from,to"), "what is sent is the trip and nothing about the traveler", JSON.stringify(p.visa.filter((x) => x.action === "ask")[0]));
  ok(p.visa.filter((x) => x.action === "checkout" || x.action === "express").every((x) => !["US>FR", "DE>FR", "US>KZ", "US>TR", "US>NP", "US>GB", "GB>US", "CN>HK", "IL>DZ", "US>SR"].includes(x.from + ">" + x.to)), "no order is ever made ready for a trip with nothing to prepare", JSON.stringify(p.visa.slice(-4)));
  await p.selectOption(p.art + " [data-from]", "CN");
  await p.selectOption(p.art + " [data-to]", "CU"); await p.waitForTimeout(300);
  ok((await txt(p, ".vz-name")) === "Placetta can't prepare this trip" && !(await p.locator(p.art + " [data-out] form").count()) && /ofac/i.test(await p.getAttribute(p.art + " [data-out] .vz-ask a", "href")), "Cuba: an embargo, no form, and the Treasury's page");
  await p.selectOption(p.art + " [data-to]", "JP"); await p.selectOption(p.art + " [data-from]", "IR"); await p.waitForTimeout(300);
  ok(!(await p.locator(p.art + " [data-out] form").count()) && /embargo covers Iran/.test(await txt(p, ".vz-main")), "an Iranian passport: nothing is sold, and the page says why");
  await p.selectOption(p.art + " [data-from]", "CN"); await p.selectOption(p.art + " [data-to]", "US"); await p.waitForTimeout(300);
  ok(!(await p.locator(p.art + " [data-out] form").count()) && /California/.test(await txt(p, ".vz-ask")), "the United States: California's rule, the government's page, nothing sold");
  ok(p.errs.length === 0, "no script error across every kind of country", p.errs.join(" | "));
  await p.context().close();
}
{ // 2. a link that carries the trip; a link with nonsense
  const p = await open(1280, 800, "en", { q: "?to=vn&from=cn" });
  ok((await txt(p, ".vz-name")) === "Vietnam e-Visa" && (await p.inputValue(p.art + " [data-from]")) === "CN" && (await txt(p, "[data-out] .vz-pay")) === "Pay $39", "a link can carry the trip (Vietnam's own price, $39) (/visas?to=vn&from=cn), one press from paid");
  await p.context().close();
  const p2 = await open(1280, 800, "en", { q: "?to=%3Cscript%3E&from=zz" });
  ok((await txt(p2, ".vz-name")) === "Vietnam e-Visa" && p2.errs.length === 0, "a link with nonsense opens the page as usual");
  await p2.context().close();
}
{ // 3. Chinese, Simplified and Traditional
  const p = await open(1280, 800, "zh", { locale: "zh-CN" });
  const m = await p.evaluate((a) => ({ from: document.querySelector(a + " [data-from]").value, first: document.querySelector(a + " [data-from]").options[1].textContent, name: document.querySelector(a + " .vz-name").innerText, cta: document.querySelector(".snav .cta").textContent, stamp: document.querySelector(a + " .vz-stamp").innerText.replace(/\s+/g, " ") }), p.art);
  ok(m.from === "CN" && m.first === "中国" && m.name === "你不需要签证" && m.cta === "查签证" && /官方原文已核对 20\d\d年\d+月\d+日/.test(m.stamp), "in Chinese: a Chinese passport first, the example in Chinese, the stamp's date in Chinese", JSON.stringify(m));
  await p.selectOption(p.art + " [data-to]", "JP"); await p.waitForTimeout(300);
  ok((await txt(p, ".vz-name")) === "前往日本需要签证" && (await txt(p, ".vz-ask .vz-pay")) === "支付 $49", "a Chinese answer and its one button");
  await p.selectOption(p.art + " [data-to]", "VN"); await p.waitForTimeout(300);
  ok((await txt(p, ".vz-ask .vz-pay")) === "支付 $39" && /^.+前备好$/.test(await txt(p, ".vz-get b")) && (await txt(p, ".vz-tier-n")) === "标准" && (await txt(p, ".vz-ask-t")) === "交给 Odelia 准备", "in Chinese, a route for sale: its two speeds and the pay button");
  const latin = await p.evaluate((a) => [...document.querySelectorAll(a + " :is(h1,h2,h3,p,li,button,summary,label>span,dt,a)")].filter((e) => e.offsetParent && !e.closest("[translate=no]") && !e.querySelector("[translate=no]") && /^[A-Za-z][A-Za-z ,.'’]{14,}$/.test(e.innerText.trim())).map((e) => e.innerText.trim().slice(0, 50)), p.art);
  ok(latin.length === 0, "nothing on the Chinese page is left in English", latin.slice(0, 4).join(" | "));
  await p.context().close();
  const t = await open(1280, 800, "zh", { locale: "zh-TW", hant: true }); await t.waitForTimeout(1500);
  await t.selectOption(t.art + " [data-from]", "GB"); await t.selectOption(t.art + " [data-to]", "CN"); await t.waitForTimeout(1200);
  const h = await t.evaluate((a) => ({ h1: document.querySelector(a + " h1").innerText, name: document.querySelector(a + " .vz-name").innerText, q: document.querySelector(a + " .vz-q").innerText, btn: document.querySelector(a + " .vz-ask button").innerText }), t.art);
  ok(/簽證/.test(h.h1) && h.name === "你不需要簽證" && /普通护照/.test(h.q) && !/護照/.test(h.q) && /問 Odelia/.test(h.btn), "in Traditional: the page and the answer convert, and China's own sentence is left as written", JSON.stringify(h).slice(0, 200));
  await t.context().close();
}
{ // 4. a phone: nothing wider than the screen, the bar at the thumb
  for (const w of [320, 375, 414, 768, 1024, 1280, 1440, 1920]) {
    const p = await open(w, 800), wideAt = [];
    for (const [from, to] of [["US", "ID"], ["US", "JP"], ["CN", "JP"], ["US", "KZ"], ["GB", "US"], ["CN", "HK"], ["US", "SR"], ["DE", "FR"]]) {
    await p.selectOption(p.art + " [data-from]", from); await p.selectOption(p.art + " [data-to]", to); await p.waitForTimeout(420);
    // the stamp has landed: its thump (.2s delay, .36s) ends at 560ms, past the 420ms above, and on a busy machine later
    // still, when it is still scaled up and reached past a 320 screen (2026-12-25); every animation that ends is waited for
    await p.evaluate(() => Promise.all(document.getAnimations().filter((x) => Number.isFinite(x.effect?.getComputedTiming().endTime)).map((x) => x.finished.catch(() => {}))));
    const m = await p.evaluate((a) => { const de = document.documentElement; const wide = [...document.querySelectorAll(a + " *")].filter((e) => { if (!e.offsetParent) return false; if (e.closest(".vz-hosts, .vz-try, .wd-rail, .wd-people")) return false;   // rows that scroll sideways under a thumb
 const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 0.5 || r.left < -0.5); }).slice(0, 3).map((e) => e.className || e.tagName); return { sx: de.scrollWidth - innerWidth, wide }; }, p.art);
    if (m.sx !== 0 || m.wide.length) wideAt.push(from + ">" + to + JSON.stringify(m)); }
    ok(!wideAt.length, `${w} wide: nothing reaches past the screen, for eight kinds of answer`, wideAt.join(" "));
    await p.context().close();
  }
  // every passport to every place on a phone: no name is cut inside a word, and the two never run past the pass
  for (const w of [320, 360, 375, 390]) {
    const p = await open(w, 800, "en", { q: "?to=kz&from=us" });
    const r = await p.evaluate(async (a) => {
      const d = await (await fetch("/data/visas.json")).json(), st = document.querySelector(a + " .vz-stub"), cs = getComputedStyle(st), way = st.querySelector(".vz-way"), long = (n) => n.split(/[ -]/).some((x) => x.length > 9);
      const names = d.passports.map((p) => p[1]), dest = [...d.places.map((p) => p.name[0]), ...d.more.map((m) => m[1])], min = {}, probe = st.querySelector(".vz-leg").cloneNode(true);
      probe.style.cssText = "position:absolute;visibility:hidden;width:min-content;left:0;top:0"; st.appendChild(probe);
      for (const n of new Set([...names, ...dest])) { const q = probe.querySelector(".vz-place"); q.className = "vz-place" + (long(n) ? " vz-long" : ""); q.querySelector("b").textContent = n; min[n] = probe.getBoundingClientRect().width; }
      probe.remove();
      const col = cs.flexDirection === "column", inner = st.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), take = 2 * parseFloat(cs.gap) + parseFloat(getComputedStyle(way).minWidth), off = [];
      for (const f of names) for (const t of dest) if (f !== t && (col ? Math.max(min[f], min[t]) : min[f] + min[t] + take) > inner + .5) off.push(f + " to " + t);
      return { off: off.length, of: names.length * dest.length, first: off.slice(0, 4) };
    }, p.art);
    ok(r.off === 0 && r.of > 54000, `${w} wide: ${r.of} trips, and both names fit on the pass whole`, JSON.stringify(r));
    await p.context().close();
  }
  const p = await open(375, 740, "en", { touch: true });
  const bar = () => p.evaluate((a) => { const e = document.querySelector(a + " .vz-bar"); const r = e.getBoundingClientRect(); return { on: e.classList.contains("on"), vis: getComputedStyle(e).visibility, top: Math.round(r.top), h: innerHeight }; }, p.art);
  ok(!(await bar()).on, "on a phone the bar stays away while the search is on screen");
  await p.evaluate((a) => document.querySelector(a + " .wd-globe").scrollIntoView({ block: "center" }), p.art); await p.waitForTimeout(700);
  ok(!(await bar()).on, "it stays away while the globe is on the screen");
  await p.evaluate((a) => document.querySelector(a + " #proof-en").scrollIntoView(), p.art); await p.waitForTimeout(700);
  const b1 = await bar(); ok(b1.on && b1.vis === "visible" && b1.top < b1.h, "scrolled past the search, the bar comes up at the thumb", JSON.stringify(b1));
  await p.click(p.art + " .vz-bar a"); await p.waitForTimeout(1300);
  const back = await p.evaluate((a) => ({ y: Math.round(document.querySelector(a + " .vz-sky").getBoundingClientRect().top), focus: document.activeElement && (document.activeElement.dataset.for || document.activeElement.getAttribute("name")) }), p.art);
  ok(back.y >= 0 && back.y < 200 && back.focus === "to", "its button brings the search back and puts the cursor on the destination", JSON.stringify(back));
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(700);
  ok(!(await bar()).on, "and it steps aside at the last call to action and the footer");
  // with a trip to pay for, the bar is the pay button: the trip, the day, the amount, and one press
  await p.goto(BASE + "/visas.html?to=ke&from=us"); await p.waitForSelector(p.art + " [data-out] .vz-pay"); await p.waitForTimeout(600);
  const pb = () => p.evaluate((a) => { const e = document.querySelector(a + " .vz-bar"), k = e.querySelector("[data-bar-pay]"), t = e.querySelector(".vz-bar-t"), mid = (x) => { const r = x.getBoundingClientRect(); return r.top + r.height / 2; };
    return { on: e.classList.contains("on"), buy: e.classList.contains("vz-bar-buy"), link: !e.querySelector("a").hidden, t: t.innerText.replace(/\s+/g, " "), btn: k.textContent, line: Math.abs(mid(t) - mid(k)), right: Math.round(k.getBoundingClientRect().right), w: innerWidth }; }, p.art);
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(600);
  const b2 = await pb();
  ok(b2.on && b2.buy && !b2.link && /^Kenya visa Ready by \w{3}, \w{3} \d+$/.test(b2.t) && b2.btn === "Pay $29" && b2.line <= 1 && b2.right <= b2.w, "with a trip chosen the phone's bar is the pay button: the trip, its day and the amount on one line", JSON.stringify(b2));
  await p.evaluate((a) => document.querySelector(a + " [data-out] .vz-pay").scrollIntoView({ block: "center" }), p.art); await p.waitForTimeout(700);
  ok(!(await pb()).on, "and it steps aside when the form's own button is on screen");
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(600);
  await Promise.all([p.waitForURL(/visas-thanks/, { timeout: 8000 }), p.click(p.art + " [data-bar-pay]")]);
  const bc = p.visa.findLast((x) => x.action === "checkout") || {};
  ok(bc.to === "KE" && bc.tier === "standard", "one press on the bar opens payment for that trip", JSON.stringify(bc));
  await p.goto(BASE + "/visas.html"); await p.waitForTimeout(500);
  const small = await p.evaluate((a) => [...document.querySelectorAll(a + " :is(a.gv-btn,button,select,input,summary)")].filter((e) => e.offsetParent).map((e) => ({ e, r: e.getBoundingClientRect() })).filter((x) => x.r.height < 36 && !x.e.closest(".vz-seg")).map((x) => (x.e.className || x.e.tagName) + ":" + Math.round(x.r.height)), p.art);
  ok(small.length === 0, "every button on a phone is at least 36 px tall", small.join(" "));
  await p.context().close();
}
{ // 5. rows line up, cards match
  const p = await open(1280, 900);
  // no visa needed: the line about longer stays, the email and its button share one middle line
  await p.selectOption(p.art + " [data-to]", "FR"); await p.waitForTimeout(300);
  const f = await p.evaluate((a) => { const mid = (s) => { const r = document.querySelector(a + " " + s).getBoundingClientRect(); return r.top + r.height / 2; }; const y = [mid(".vz-ask-h"), mid(".vz-ask-f input"), mid(".vz-ask-f button")]; return { off: Math.round((Math.max(...y) - Math.min(...y)) * 10) / 10, w: Math.round(document.querySelector(a + " .vz-ask-f input").getBoundingClientRect().width) }; }, p.art);
  ok(f.off <= 1 && f.w >= 200, "a trip with nothing to pay: its words, the email and the button sit on one line", JSON.stringify(f));
  await p.selectOption(p.art + " [data-from]", "CN"); await p.waitForTimeout(300);
  const m = await p.evaluate((a) => {
    const q = (s) => [...document.querySelectorAll(a + " " + s)], mid = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; }, spread = (xs) => Math.round((Math.max(...xs) - Math.min(...xs)) * 10) / 10;
    const rect = (e) => e.getBoundingClientRect();
    return {
      pill: spread([...q(".vz-seg"), ...q(".vz-find")].map(mid)), chips: spread(q(".vz-try button").filter((b) => b.offsetHeight && mid(b) < rect(b.parentElement).bottom).map(mid)), chipIn: Math.max(...q(".vz-try button").map((b) => spread([...b.children].map(mid)))),
      place: Math.max(...q(".vz-place").map((b) => spread([...b.children].map(mid)))), ask: q(".vz-buy").length ? Math.max(spread([q(".vz-buy-a")[0], q(".vz-buy-b")[0]].map((e) => rect(e).top)), ...q(".vz-tier").map((t) => spread([t.querySelector(".vz-tier-n"), t.querySelector(".vz-tier-p")].map(mid))), ...q(".vz-price div").map((d) => spread([...d.children].map((e) => rect(e).top)))) : spread([q(".vz-ask-t")[0], q(".vz-ask-f input")[0], q(".vz-ask-f button")[0]].map(mid)),
      tier: q(".vz-tier").length ? [spread(q(".vz-tier").map((e) => rect(e).width)), spread(q(".vz-tier").map((e) => rect(e).height))] : [0, 0],
      tiles: [spread(q(".vz-tile").map((e) => rect(e).width)), spread(q(".vz-tile").map((e) => rect(e).height))], tileRow: spread(q(".vz-places li").slice(0, 4).map((e) => rect(e).top)), pl: Math.max(...q(".vz-pl").map((b) => spread([...b.children].map(mid)))),
      cmp: [spread(q(".vz-cmp>div").map((e) => rect(e).width)), spread(q(".vz-cmp>div").map((e) => rect(e).height))], steps: spread(q(".vz-steps li").map((e) => rect(e).top)), stepIcons: spread(q(".vz-steps img").map((e) => rect(e).top)),
      nums: spread(q(".vz-nums b").map((e) => rect(e).bottom)), strip: spread(q(".vz-hosts li").slice(0, 4).map((e) => rect(e).top)), hosts: Math.max(...q(".vz-hosts li").slice(0, 6).map((b) => spread([...b.children].map(mid)))), head: spread([document.querySelector(".snav .logo"), document.querySelector(".snav .login"), document.querySelector(".snav .cta")].map(mid)),
    };
  }, p.art);
  ok(m.pill <= 1 && m.chips <= 1 && m.chipIn <= 1 && m.place <= 1 && m.ask <= 1 && m.pl <= 1 && m.hosts <= 1.5 && m.head <= 1, "in every row (the search, the shortcuts, a flag and its name, the email and its button) things sit on one line", JSON.stringify(m));
  ok(m.tier[0] <= 0.5 && m.tier[1] <= 0.5 && m.tiles[0] <= 0.5 && m.tiles[1] <= 0.5 && m.tileRow <= 0.5 && m.cmp[0] <= 0.5 && m.cmp[1] <= 0.5 && m.steps <= 0.5 && m.stepIcons <= 0.5 && m.nums <= 0.5 && m.strip <= 0.5, "cards side by side are the same size and start on the same line, and the strip of official sites runs as a row", JSON.stringify(m));
  await p.context().close();
}
{ // 5b. the two fields as dropdowns (site/visas-pick.js, Dec 20): suggestions by passport and season, typed search, the keyboard, a sheet on a phone
  const p = await open(1280, 860, "en", { q: "?from=US" });
  await p.click(p.art + ' .vp-b[data-for="to"]'); await p.waitForTimeout(250);
  const s = await p.evaluate(() => { const pop = document.querySelector(".vp-pop:not([hidden])"); if (!pop) return null; const r = pop.getBoundingClientRect(), f = document.querySelector('article[data-block="en"] .vp-b[data-for="to"]').closest(".vz-seg").getBoundingClientRect();
    const h = pop.querySelector(".vp-h"), opts = [...pop.querySelectorAll("[role=option]")], icons = opts.slice(0, 8).filter(o => o.querySelector("img.vp-i")).length;
    return { head: h && h.textContent, first: opts.slice(0, 3).map(o => o.dataset.v).join(","), icons, all: opts.length, focus: document.activeElement.getAttribute("role"), under: Math.round(r.top - f.bottom), left: Math.round(r.left - f.left), inView: r.bottom <= innerHeight + 1 }; });
  ok(s && /^Popular from United States this (winter|spring|summer|fall)$/.test(s.head) && s.icons === 8 && s.focus === "combobox" && s.under >= 8 && s.under <= 16 && Math.abs(s.left) <= 1 && s.inView, "Going to opens under its field on the places US passports go this season, each with its own icon, the search focused", JSON.stringify(s));
  await p.keyboard.type("ger"); await p.waitForTimeout(100);
  const g = await p.evaluate(() => [...document.querySelectorAll(".vp-pop:not([hidden]) [role=option]")].map(o => o.dataset.v).join(","));
  ok(g.startsWith("DE,"), "typing finds the country by the start of its name first", g);
  await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter"); await p.waitForTimeout(400);
  const v = await p.evaluate((a) => ({ to: document.querySelector(a + " [data-to]").value, open: !!document.querySelector(".vp-pop:not([hidden])"), label: document.querySelector(a + ' .vp-b[data-for="to"]').getAttribute("aria-label"), focus: document.activeElement.dataset.for, pass: !!document.querySelector(a + " [data-out] .vz-name") }), p.art);
  ok(v.to === g.split(",")[1] && !v.open && /^Going to: /.test(v.label) && v.focus === "to" && v.pass, "the arrow and Enter choose, the panel closes, the field reads the choice and the visa prints", JSON.stringify(v));
  await p.click(p.art + ' .vp-b[data-for="from"]'); await p.waitForTimeout(200);
  await p.keyboard.press("Escape"); await p.waitForTimeout(150);
  const e = await p.evaluate(() => ({ open: !!document.querySelector(".vp-pop:not([hidden])"), focus: document.activeElement.dataset.for }));
  ok(!e.open && e.focus === "from", "Escape closes the panel and gives the field its focus back", JSON.stringify(e));
  await p.click(p.art + ' .vp-b[data-for="to"]'); await p.waitForTimeout(200);
  await p.mouse.click(20, 840); await p.waitForTimeout(150);
  ok(!(await p.evaluate(() => !!document.querySelector(".vp-pop:not([hidden])"))), "a click outside closes it");
  ok(!p.errs.length && !p.missing.some(m => /\/img\/visas\//.test(m)), "no errors, and every icon is there", JSON.stringify([p.errs, p.missing]));
  await p.context().close();
  const m = await open(375, 760, "en", { q: "?from=CN" });
  await m.click(m.art + ' .vp-b[data-for="to"]'); await m.waitForTimeout(250);
  const sh = await m.evaluate(() => { const pop = document.querySelector(".vp-pop:not([hidden])"), r = pop.getBoundingClientRect(); return { left: r.left, right: Math.round(innerWidth - r.right), bottom: Math.round(innerHeight - r.bottom), close: getComputedStyle(pop.querySelector(".vp-x")).display, head: pop.querySelector(".vp-h").textContent, sx: document.documentElement.scrollWidth - innerWidth }; });
  ok(sh.left === 0 && sh.right === 0 && sh.bottom === 0 && sh.close !== "none" && /^Popular from China this /.test(sh.head) && sh.sx <= 0, "on a phone it is a sheet over the page with a close button, on Chinese passports' places", JSON.stringify(sh));
  await m.click(".vp-pop:not([hidden]) .vp-x"); await m.waitForTimeout(150);
  ok(!(await m.evaluate(() => !!document.querySelector(".vp-pop:not([hidden])") || document.documentElement.classList.contains("vp-lock"))), "its close button closes it and the page scrolls again");
  await m.context().close();
  const z = await open(1280, 860, "zh", { q: "?from=CN" });
  await z.click(z.art + ' .vp-b[data-for="to"]'); await z.waitForTimeout(250);
  await z.keyboard.type("japan"); await z.waitForTimeout(100);
  const zh = await z.evaluate(() => { const pop = document.querySelector(".vp-pop:not([hidden])"); return { ph: pop.querySelector("input").placeholder, first: pop.querySelector("[role=option] .vp-n").textContent, need: pop.querySelector("[role=option] .vp-w").textContent }; });
  ok(zh.ph === "搜索目的地" && zh.first === "日本" && zh.need === "需签证", "in Chinese the panel speaks Chinese, and an English name still finds the country", JSON.stringify(zh));
  await z.context().close();
}
{ // 6. the keyboard, and a reader who asked for less motion
  const p = await open(1280, 800);
  const seen = [];
  for (let i = 0; i < 14; i++) { await p.keyboard.press("Tab"); seen.push(await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return "body"; const s = getComputedStyle(e), host = e.closest(".vz-seg") || e; const hs = getComputedStyle(host); const ring = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 || /rgb/.test(hs.boxShadow) && hs.boxShadow !== "none" || s.boxShadow !== "none"; return (e.dataset.for || e.getAttribute("name") || e.getAttribute("data-pick") || e.className || e.tagName).toString().slice(0, 18) + (ring ? "" : "!NORING"); })); }
  const order = seen.join(" > ");
  ok(/from > to > vz-find > JP > VN/.test(order) && !/NORING/.test(order), "the keyboard walks passport, destination, button, then the shortcuts, each with a visible ring", order);
  await p.context().close();
  const c = await open(1280, 800, "en", { calm: true });
  const still = await c.evaluate((a) => ({ strip: getComputedStyle(document.querySelector(a + " .vz-hosts-in")).animationName, plane: getComputedStyle(document.querySelector(a + " .vz-plane")).animationName, copy: getComputedStyle(document.querySelector(a + " .vz-hosts ul[aria-hidden]")).display }), c.art);
  ok(still.strip === "none" && still.plane === "none" && still.copy === "none", "with less motion asked for, nothing moves by itself", JSON.stringify(still));
  await c.context().close();
}
{ // a visa already in the passport: asked before a price, and nothing is sold to somebody who has one (Mexico, 2026-12-25)
  for (const [w, h, lang, q, says, days, own] of [[375, 740, "en", "?from=CN&to=MX", /You don't need another visa/, /180 days/, /You already have the visa.*Your Schengen visa is what France asks for/], [1280, 800, "zh", "?from=CN&to=MX", /不需要另办签证/, /180 天/, /这里的签证你已经有了.*前往法国需要的正是申根签证/]]) {
    const p = await open(w, h, lang, { q }), at = `${lang === "en" ? "a phone" : "a laptop, in Chinese"}`; await p.waitForTimeout(400);
    const was = await p.evaluate((a) => { const o = document.querySelector(a + " [data-out]"), q = o.querySelector(".vz-have"), pay = o.querySelector(".vz-pay"), r = q && q.getBoundingClientRect(), bs = q ? [...q.querySelectorAll("button")] : []; return { asked: !!q && !!pay && r.bottom <= pay.getBoundingClientRect().top, of: bs.map((x) => x.dataset.have).join(), tall: Math.min(...bs.map((x) => Math.round(x.getBoundingClientRect().height))), in: bs.every((x) => { const b = x.getBoundingClientRect(); return b.left >= r.left && b.right <= r.right + 0.5; }),
      over: [...o.querySelectorAll("button, a")].filter((x) => x.offsetParent && x.scrollWidth > x.clientWidth + 1).map((x) => x.innerText.trim()).join() }; }, p.art);
    ok(was.asked && was.of === "US,SCH,GB,CA,JP" && was.tall >= 44 && was.in && !was.over, `${at}: a Chinese passport going to Mexico is asked, before the price, about the five visas Mexico takes instead`, JSON.stringify(was));
    if (w < 600) { // the price at the thumb waits until the question has gone by (2026-12-25: it stood beside it)
      const bar = () => p.evaluate((a) => { const e = document.querySelector(a + " .vz-bar"); return e.classList.contains("on") ? e.innerText.replace(/\s+/g, " ") : ""; }, p.art), to = async (f, shown) => { await p.evaluate(f, p.art); await p.waitForTimeout(700);
        // a bar that should be there is waited for, 5 s at most: beside three other walks on two processors the page heard of the
        // last scroll after 700 ms had gone, and the push was held on a bar that was on its way (2026-12-26). One that should
        // not be there is still read at 700 ms
        if (shown) await p.waitForFunction((a) => document.querySelector(a + " .vz-bar").classList.contains("on"), p.art, { timeout: 5000 }).catch(() => {});
        return bar(); };
      const top = await to(() => scrollTo(0, 0)), at_ = await to((a) => document.querySelector(a + " .vz-have").scrollIntoView({ block: "center", behavior: "instant" })), past = await to((a) => document.querySelector(a + " .gv-end, footer.lf") && document.querySelector(a + " .vz-steps").scrollIntoView({ block: "start", behavior: "instant" }), true), back = await to(() => scrollTo(0, 0), true);
      // when it stops, say where the page stood: the scroll back to the top is a gliding one (the page's own scroll-behavior), and
      // twice beside other walks the bar was still off 5.7 s after it with nothing to say whether the page had arrived (2026-12-27)
      const where = await p.evaluate((a) => { const q = (s) => document.querySelector(a + " " + s), r = (e) => e ? [Math.round(e.getBoundingClientRect().top), Math.round(e.getBoundingClientRect().bottom)] : null;
        return { y: Math.round(scrollY), tall: innerHeight, page: document.documentElement.scrollHeight, question: r(q("[data-out] .vz-have")), pay: r(q("[data-out] .vz-pay")), map: r(q(".wd-in")), end: r(q(".gv-end")), foot: r(document.querySelector("footer.lf")), bar: q(".vz-bar").className }; }, p.art);
      ok(!top && !at_ && /Pay \$\d+/.test(past) && /Pay \$\d+/.test(back), "a phone: the bar at the thumb shows no price until the question has gone by", JSON.stringify([top, at_, past, back, where]));
    }
    await p.click(p.art + ' [data-have="SCH"]'); await p.waitForTimeout(300);
    const is = await p.evaluate((a) => { const o = document.querySelector(a + " [data-out]"); return { t: o.innerText.replace(/\s+/g, " "), pay: !!o.querySelector(".vz-pay, input[name=email]"), link: (o.querySelector(".vz-src a") || {}).href || "", bar: [...document.querySelectorAll("[data-bar-pay]")].every((x) => x.hidden || !x.offsetParent), kept: localStorage.getItem("pl-has"), over: [...o.querySelectorAll("button, a")].filter((x) => x.offsetParent && x.scrollWidth > x.clientWidth + 1).map((x) => x.innerText.trim()).join(), wide: document.documentElement.scrollWidth - innerWidth }; }, p.art);
    ok(says.test(is.t) && days.test(is.t) && /Schengen visa|申根签证/.test(is.t) && !is.pay && is.bar && /^https:\/\/consulmex\.sre\.gob\.mx\//.test(is.link) && is.kept === "-SCH" && !is.over && is.wide <= 0, `${at}: a Schengen visa says Mexico's own rule and takes the price away`, JSON.stringify({ ...is, t: is.t.slice(0, 160) }));
    await p.selectOption(p.art + " [data-to]", "FR"); await p.waitForTimeout(250); const fr = await p.evaluate((a) => { const o = document.querySelector(a + " [data-out]"); return [o.innerText.replace(/\s+/g, " "), !!o.querySelector(".vz-pay")]; }, p.art);
    await p.selectOption(p.art + " [data-to]", "JP"); await p.waitForTimeout(250); const jp = await p.evaluate((a) => [document.querySelector(a + " .vz-name").innerText, !!document.querySelector(a + " .vz-have"), !!document.querySelector(a + " .vz-pay")], p.art);
    ok(own.test(fr[0]) && !fr[1] && !says.test(jp[0]) && !jp[1] && jp[2], `${at}: said once, it covers France, and changes nothing for Japan`, JSON.stringify([fr[0].slice(0, 200), jp]));
    await p.selectOption(p.art + " [data-to]", "MX"); await p.waitForTimeout(250); await p.click(p.art + " [data-have-not]"); await p.waitForTimeout(250);
    ok((await p.locator(p.art + " [data-out] .vz-pay").count()) === 1 && (await p.evaluate(() => localStorage.getItem("pl-has"))) === null && !p.errs.length && !p.posts.length, `${at}: and taken back, the price is there again`, p.errs.join(" | ")); await p.context().close();
  }
  // never asked where it does nothing: an American, a passport that needs no visa there, the ones a government leaves out, the visa's own country
  const p = await open(1280, 800); const off = [];
  for (const [f, t] of [["US", "BR"], ["FR", "MX"], ["IR", "AL"], ["NG", "PE"], ["CN", "FR"], ["CN", "GE"], ["CN", "GB"]]) { await p.selectOption(p.art + " [data-from]", f); await p.selectOption(p.art + " [data-to]", t); await p.waitForTimeout(120); if (await p.locator(p.art + " [data-out] .vz-have").count()) off.push(`${f} to ${t}`); }
  await p.selectOption(p.art + " [data-from]", "IN"); await p.selectOption(p.art + " [data-to]", "GE"); await p.waitForTimeout(150); const ge = await p.locator(p.art + " [data-out] .vz-have button").count();
  await p.selectOption(p.art + " [data-to]", "CR"); await p.waitForTimeout(150); const cr = await p.locator(p.art + " [data-out] .vz-have").innerText();
  ok(!off.length && ge === 7 && /US visa or green card\?[\s\S]*Yes, I have one/.test(cr), "asked only where a visa opens something for that passport, and by name", off.join("; ") + " " + ge + " " + cr); await p.context().close();
}
console.log(`\ntest:visas: ${pass} passed, ${fail} failed`); await b.close(); server.close(); process.exit(fail ? 1 : 0);
