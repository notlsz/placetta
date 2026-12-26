#!/usr/bin/env node
/* npm run test:renewal: the FDA's two pages (/fda-renewal, /fda-registration) sell what they say, in a real browser.

   Why: they are the shortest way anyone can pay Placetta, and the renewal has a last day: whoever missed it has to find the
   registration on January 1 without a build or a push. This walks them as a buyer does:
     1. the price, the days left and the closing time on the page are the server's (src/services/sell.ts);
     2. one tap pays: the button sends the service and how many facilities, never a price, and opens Stripe's page;
     3. a payment page that doesn't open says so and leaves the button working;
     4. after December 31 the renewal takes no order and opens the registration instead, which has no last day; before it,
        the renewal counts the days to the FDA's own deadline and the registration points at the cheaper renewal;
     5. after paying: the order read back, the facilities, and what has to be settled first said at once;
     6. it says the FDA charges nothing, that anyone can do it alone, and that Placetta isn't the FDA, in each language;
     7. English, Simplified and Traditional Chinese, at eight widths, nothing past the screen, one line per row.
   Served from site/ under vercel.json's Content-Security-Policy, as production serves it. Nothing leaves the machine.
   Before it: npm run beam && npm run site:check && npm run guides:build && npm run seo. SHOTS=<dir> keeps pictures. */
import { SERVICES } from "../src/services/sell.ts";
import { FDA, REG } from "./seo/fda.mjs";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site"), SHOTS = process.env.SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const CSP = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8")).headers.find((h) => h.source === "/((?!app/).*)").headers.find((h) => h.key === "Content-Security-Policy").value;
const hoisted = new Map();
const server = createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = join(SITE, u.endsWith("/") ? u + "index.html" : u);
  if (!existsSync(f) && existsSync(f + ".html")) f += ".html";   // cleanUrls
  if (hoisted.has(u)) { res.writeHead(200, { "content-type": TYPES[".js"] }); res.end(hoisted.get(u)); return; }
  if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  if (!f.endsWith(".html")) { res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); res.end(readFileSync(f)); return; }
  // the build serves every inline script as a file of its own, in its place (vite.config.ts), because the CSP allows no other
  const html = readFileSync(f, "utf8").replace(/<script(\s+(?:defer|async))?>([\s\S]*?)<\/script>/g, (_, a = "", js) => { const name = `/js/inline/${createHash("sha256").update(js).digest("hex").slice(0, 12)}.js`; hoisted.set(name, js); return `<script${a} src="${name}"></script>`; });
  res.writeHead(200, { "content-type": TYPES[".html"], "content-security-policy": CSP }); res.end(html);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`, S = SERVICES["fda-food-renewal"], R = SERVICES["fda-food-registration"];
const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
let pass = 0, fail = 0; const ok = (c, m, more = "") => { if (c) pass++; else fail++; console.log((c ? "ok   " : "FAIL ") + m + (c || !more ? "" : "  -> " + String(more).slice(0, 300))); };

const open = async (path, w, h, opt = {}) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: "en-US", hasTouch: w < 1024, isMobile: w < 600, deviceScaleFactor: opt.dpr ?? 1 });
  const p = await ctx.newPage(); p.errs = []; p.calls = []; p.fail = !!opt.fail; p.done = false;
  if (opt.now) await p.clock.setFixedTime(new Date(opt.now));
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 200)));
  p.on("console", (m) => { if (m.type() === "error" && /Content Security Policy|Refused to/.test(m.text())) p.errs.push(m.text().slice(0, 200)); });
  await p.route("**/functions/v1/service", (r) => {
    const x = JSON.parse(r.request().postData() || "{}"); p.calls.push(x);
    const say = (o, status = 200) => r.fulfill({ status, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(o) });
    if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type" } });
    if (x.action === "checkout") return p.fail ? say({ error: { code: "payment_failed", message: "The payment page didn't open. Try again in a minute. Nothing was charged.", message_zh: "没有打开付款页面。" } }, 502) : say({ ok: true, url: BASE + "/fda-renewal-thanks.html?session_id=cs_test_abcdefghijklmnop" });
    if (x.action === "receipt") return say({ ok: true, order: { ref: "PS-ABCD-EFGH", service: (opt.of ?? S).id, qty: opt.qty ?? 1, cents: (opt.of ?? S).usd * 100 * (opt.qty ?? 1), status: "paid", lang: "en", details: p.done } });
    if (x.action === "details") { p.done = true; return say({ ok: true, saved: true, checks: [{ level: "stop", en: "Lotus Foods needs a DUNS number.", zh: "Lotus Foods 需要邓白氏编码。" }] }); }
    return say({ error: { code: "bad_request", message: "no" } }, 400);
  });
  await p.goto(BASE + path, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready);
  return p;
};
const art = "article:not([hidden]) ";
const NOW = "2026-12-23T18:00:00Z";

{ // 1. the page's numbers are the server's
  ok(FDA.usd === S.usd && FDA.max === S.max && FDA.deadline === S.deadline && FDA.ordersUntil === S.ordersUntil, "the page's price, dates and most facilities are the server's", JSON.stringify([FDA, S]));
  const html = readFileSync(join(SITE, "fda-renewal.html"), "utf8");
  ok(html.includes(`data-usd="${S.usd}"`) && html.includes(`data-deadline="${S.deadline}"`), "and they're what was built");
  ok(/"price":99/.test(html) && /<link rel="canonical" href="https:\/\/www\.placetta\.com\/fda-renewal"/.test(html), "search sees the price and one address for the page");
  const reg = readFileSync(join(SITE, "fda-registration.html"), "utf8");
  ok(REG.usd === R.usd && REG.max === R.max && R.ordersUntil === null && reg.includes(`data-usd="${R.usd}"`) && !/data-until/.test(reg) && /"price":149/.test(reg) && !/availabilityEnds/.test(reg), "the registration's price is the server's, and it has no last day", JSON.stringify([REG, R]));
}
{ // 2 and 3. one tap
  const p = await open("/fda-renewal", 1280, 800, { now: NOW });
  ok(await p.locator("[data-days]").first().textContent() === "8", "December 23: eight days left", await p.locator("[data-days]").first().textContent());
  await p.locator("[data-more]").first().click(); await p.locator("[data-more]").first().click();
  ok(await p.locator("[data-total]").first().textContent() === "$297" && await p.locator("[data-total]").nth(1).textContent() === "$297", "three facilities: $297, on both cards");
  await p.locator("[data-less]").first().click();
  if (SHOTS) await p.screenshot({ path: join(SHOTS, "en-1280-top.png") });
  await Promise.all([p.waitForURL(/fda-renewal-thanks/, { timeout: 8000 }), p.locator(".fr-pay").first().click()]);
  const c = p.calls.find((x) => x.action === "checkout");
  ok(c && c.service === S.id && c.qty === 2 && !("usd" in c) && !("price" in c), "the button sends the service and how many, never a price", JSON.stringify(c));
  ok(!p.errs.length, "nothing refused by the page's own rules", p.errs.join(" | "));
  const q = await open("/zh/fda-renewal", 390, 844, { now: NOW, fail: true });
  await q.locator(".fr-pay").first().click(); await q.waitForSelector("[data-err]:not([hidden])");
  ok(/没有打开付款页面/.test(await q.locator("[data-err]").first().textContent()) && !(await q.locator(".fr-pay").first().isDisabled()), "a payment page that doesn't open says so, and the button works again");
}
{ // 4. the last day, and after
  for (const [now, days, say, openCard] of [["2026-12-30T16:00:00Z", "1", "day left", true], ["2026-12-31T06:00:00Z", "", "Last day", true], ["2026-12-31T17:01:00Z", null, null, false], ["2027-02-01T00:00:00Z", null, null, false]]) {
    const p = await open("/fda-renewal", 1280, 800, { now }), c = p.locator("[data-fda]").first();
    ok(await c.locator("[data-open]").isVisible() === openCard && await c.locator("[data-closed]").isVisible() === !openCard && (!openCard || ((await c.locator("[data-days]").textContent()) === days && (await c.locator("[data-left]").textContent()) === say)), `${now}: ${openCard ? say : "closed, with somewhere to go"}`, await c.innerText());
    if (!openCard) ok(await c.locator("[data-closed] a").getAttribute("href") === R.page && /\$149/.test(await c.locator("[data-closed] a").textContent()), `${now}: the way forward is the registration, at its price`);
    await p.context().close();
    // the registration, the same day: open, and the cheaper renewal said only while there is one
    const g = await open("/fda-registration", 1280, 800, { now }), k = g.locator("[data-fda]").first();
    ok(await k.locator(".fr-pay").isVisible() && await k.locator("[data-before]").isVisible() === openCard, `${now}: a registration can be ordered${openCard ? ", and whoever is registered is sent to the $99 renewal" : ", with no word of a renewal that's over"}`, await k.innerText());
    if (SHOTS && now === "2027-02-01T00:00:00Z") await g.screenshot({ path: join(SHOTS, "reg-1280-top.png") });
    await g.context().close();
  }
  const p = await open("/zh/fda-registration", 390, 844, { now: "2027-01-04T15:00:00Z" });
  await p.locator("[data-more]").first().click(); ok(await p.locator("[data-total]").nth(1).textContent() === "$298", "two registrations: $298, on both cards");
  await Promise.all([p.waitForURL(/fda-renewal-thanks/, { timeout: 8000 }), p.locator(".fr-pay").first().click()]);
  const c = p.calls.find((x) => x.action === "checkout"); ok(c && c.service === R.id && c.qty === 2 && c.lang === "zh" && !("usd" in c), "January's order is a registration, never the closed renewal", JSON.stringify(c));
  await p.context().close();
}
{ // 5. after paying
  const p = await open("/fda-renewal-thanks.html?session_id=cs_test_abcdefghijklmnop", 1280, 900, { now: NOW });
  await p.waitForSelector(art + "[data-form]:not([hidden])");
  ok(await p.locator(art + "[data-ref]").textContent() === "PS-ABCD-EFGH" && await p.locator(art + "[data-paid]").textContent() === "$99", "the order is read back");
  const f = p.locator(art + "[data-form]");
  await f.locator("[name=contact]").fill("Mei Chen"); await f.locator("[name=email]").fill("mei@lotus.example"); await f.locator("[name=name]").fill("Lotus Foods"); await f.locator("[name=address]").fill("88 Harbor Road, Oakland, CA 94607");
  ok(!(await f.locator("[data-agent]").isVisible()), "the U.S. agent isn't asked of a facility in the United States");
  await f.locator("[name=foreign]").check(); ok(await f.locator("[data-agent]").isVisible(), "and is asked of one outside it"); await f.locator("[name=foreign]").uncheck();
  if (SHOTS) await p.screenshot({ path: join(SHOTS, "thanks-1280.png"), fullPage: true });
  await f.locator("[name=authorized]").check(); await f.locator("[type=submit]").click();
  await p.waitForSelector(art + "[data-done]:not([hidden])");
  ok(/DUNS/.test(await p.locator(art + "[data-checks]").innerText()), "what has to be settled first is said at once");
  const d = p.calls.find((x) => x.action === "details");
  ok(d.details.authorized === true && d.details.facilities.length === 1 && d.details.facilities[0].name === "Lotus Foods", "the facility goes in as typed", JSON.stringify(d));
  const two = await open("/fda-renewal-thanks.html?session_id=cs_test_abcdefghijklmnop", 390, 844, { now: NOW, qty: 2 });
  await two.waitForSelector(art + "[data-form]:not([hidden])");
  await two.locator(art + "[data-add]").click();
  ok(await two.locator(art + "[data-fac]").count() === 2 && !(await two.locator(art + "[data-add]").isVisible()), "two paid for: two facilities, and no third");
  if (SHOTS) await two.screenshot({ path: join(SHOTS, "thanks-390.png"), fullPage: true });
  // the same page after a registration: it asks what the facility makes, not what has changed
  ok(await p.locator("html").evaluate(() => 1) === 1 && /What it makes/.test(await (async () => { const g = await open("/fda-renewal-thanks.html?session_id=cs_test_abcdefghijklmnop", 1280, 900, { now: "2027-01-04T15:00:00Z", of: R }); await g.waitForSelector(art + "[data-form]:not([hidden])");
    const f = g.locator(art + "[data-form]"), seen = await f.innerText(); await f.locator("[name=contact]").fill("Mei Chen"); await f.locator("[name=email]").fill("mei@lotus.example"); await f.locator("[name=name]").fill("Lotus Foods"); await f.locator("[name=address]").fill("88 Harbor Road, Oakland, CA 94607"); await f.locator("[name=does]").fill("Packs dried noodles"); await f.locator("[name=authorized]").check();
    if (SHOTS) await g.screenshot({ path: join(SHOTS, "reg-thanks-1280.png"), fullPage: true });
    await f.locator("[type=submit]").click(); await g.waitForSelector(art + "[data-done]:not([hidden])"); const sent = g.calls.find((x) => x.action === "details").details.facilities[0];
    return sent.does === "Packs dried noodles" && !/since you last renewed/.test(seen) && /Old FDA registration number/.test(seen) && await g.locator(art + "[data-paid]").textContent() === "$149" ? seen : "no: " + seen; })()), "after a registration: $149 read back, what the facility makes, and the old number only if it had one");
  const none = await open("/fda-renewal-thanks.html", 390, 844, { now: NOW });
  ok(/can't find this order/.test(await none.locator(art + "[data-status]").textContent()), "no order: it says so");
  ok(/noindex/.test(readFileSync(join(SITE, "fda-renewal-thanks.html"), "utf8")), "the thank-you page is for one buyer, never for search");
}
{ // 6. honest, in each language
  for (const [path, free, own, not] of [["/fda-renewal", /The FDA charges nothing/, /by yourself, free, on the FDA's site/, /aren't connected with the FDA/], ["/zh/fda-renewal", /FDA 对续期不收任何费用/, /免费自行办理/, /与 FDA 无隶属关系/], ["/zh-hant/fda-renewal", /FDA 對續期不收任何費用/, /免費自行辦理/, /與 FDA 無隸屬關係/],
    ["/fda-registration", /The FDA charges nothing/, /by yourself, free, on the FDA's site/, /aren't connected with the FDA/], ["/zh/fda-registration", /FDA 对注册不收任何费用/, /免费自行办理/, /与 FDA 无隶属关系/], ["/zh-hant/fda-registration", /FDA 對註冊不收任何費用/, /免費自行辦理/, /與 FDA 無隸屬關係/]]) {
    const p = await open(path, 1280, 900, { now: NOW }), said = await p.locator("article").innerText();
    if (path.startsWith("/zh-hant")) ok(!/href="\/zh\//.test(await p.locator("article").innerHTML()), `${path}: its links stay in Traditional`);
    ok(free.test(said) && own.test(said) && not.test(said), `${path}: free from the FDA, do it yourself, not the FDA`);
    if (path.startsWith("/zh")) ok(!/\b(Renew|Facilities|days left|Questions)\b/.test(said), `${path}: nothing left in English`);
    await p.context().close();
  }
}
{ // 7. eight widths
  for (const [path, l] of [["/fda-renewal", "en"], ["/zh/fda-renewal", "zh"], ["/fda-registration", "reg"], ["/zh/fda-registration", "reg-zh"], ["/fda-renewal-thanks.html?session_id=cs_test_abcdefghijklmnop", "thanks"]]) for (const w of [320, 375, 414, 768, 1024, 1280, 1440, 1920]) {
    const p = await open(path, w, 900, { now: NOW });
    if (l === "thanks") await p.waitForSelector(art + "[data-form]:not([hidden])");
    const bad = await p.evaluate(() => {
      const out = [], vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
      if (document.documentElement.scrollWidth > innerWidth) out.push("sideways " + document.documentElement.scrollWidth);
      for (const e of document.querySelectorAll("main *")) if (vis(e)) { const r = e.getBoundingClientRect(); if (r.right > innerWidth + 1 || r.left < -1) out.push("off " + e.className + " " + Math.round(r.right)); if (["P", "H1", "H2", "H3", "SPAN", "B", "BUTTON", "DT", "DD"].includes(e.tagName) && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline") out.push("text " + e.className + e.tagName); }
      // one row, one line: the quantity's row, the days left, and the button's two halves share a center or a baseline
      const mid = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
      for (const row of document.querySelectorAll(".fr-qty,.fr-step,.fr-pay")) if (vis(row)) { const k = [...row.children].filter(vis).map(mid); if (k.length > 1 && Math.max(...k) - Math.min(...k) > 1) out.push("row " + row.className + " " + k.map(Math.round)); }
      const cards = [...document.querySelectorAll(".fr-have > div")].filter(vis), by = {}; for (const c of cards) { const r = c.getBoundingClientRect(); (by[Math.round(r.top)] ??= []).push([Math.round(r.width), Math.round(r.height)]); }
      for (const g of Object.values(by)) if (new Set(g.map(String)).size > 1) out.push("cards " + JSON.stringify(g));
      for (const t of document.querySelectorAll("main button, main a.gv-btn, main input:not([type=checkbox])")) if (vis(t) && innerWidth < 768 && t.getBoundingClientRect().height < 44) out.push("small " + (t.textContent || t.name));
      return [...new Set(out)];
    });
    ok(!bad.length && !p.errs.length, `${path.split("?")[0]} at ${w}: fits, and every row on one line`, [...bad, ...p.errs].join(", "));
    if (SHOTS && [375, 768, 1280].includes(w)) await p.screenshot({ path: join(SHOTS, `${l}-${w}.png`), fullPage: true });
    await p.context().close();
  }
}
await b.close(); server.close();
console.log(`fda: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
