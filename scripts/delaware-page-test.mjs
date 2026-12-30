#!/usr/bin/env node
/* npm run test:delaware: /delaware counts what it says and sells what it counts, in a real browser.

   Why: a wrong number here is a tax a company would file. The count runs in the reader's browser from the same file the
   checkout uses (src/services/delaware.ts); this holds the page to it and walks it as a founder does:
     1. the price and the last day on the page are the server's (src/services/sell.ts);
     2. hundreds of companies counted in the page come out as that file counts them, and the state's own examples too;
     3. numbers as people write them ("10M", "1000万", "$250k") are read, and written back whole;
     4. a number missing or impossible is said, and the lower tax isn't shown without it;
     5. Enter never pays, one press of the button does: the service and nothing else, never a price;
     6. after the last day it takes no order, still counts, and says where the state's own site is;
     7. after paying: the order read back, the numbers already typed in, the company sent, what to settle first;
     8. it says anyone can file alone and where, and that Placetta isn't the State, in each language;
     9. English, Simplified and Traditional Chinese, at eight widths, nothing past the screen, one line a row.
   Served from site/ under vercel.json's Content-Security-Policy, as production serves it. Nothing leaves the machine.
   Before it: npm run beam && npm run site:check && npm run guides:build && npm run seo. SHOTS=<dir> keeps pictures. */
import { SERVICES } from "../src/services/sell.ts";
import { dollars, franchiseTax } from "../src/services/delaware.ts";
import { DE } from "./seo/delaware.mjs";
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
  const html = readFileSync(f, "utf8").replace(/<script(\s+(?:defer|async))?>([\s\S]*?)<\/script>/g, (_, a = "", js) => { const name = `/js/inline/${createHash("sha256").update(js).digest("hex").slice(0, 12)}.js`; hoisted.set(name, js); return `<script${a} src="${name}"></script>`; });
  res.writeHead(200, { "content-type": TYPES[".html"], "content-security-policy": CSP }); res.end(html);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`, S = SERVICES["delaware-annual-report"];
const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
let pass = 0, fail = 0; const ok = (c, m, more = "") => { if (c) pass++; else fail++; console.log((c ? "ok   " : "FAIL ") + m + (c || !more ? "" : "  -> " + String(more).slice(0, 400))); };

const open = async (path, w, h, opt = {}) => {
  const ctx = opt.ctx ?? await b.newContext({ viewport: { width: w, height: h }, locale: "en-US", hasTouch: w < 1024, isMobile: w < 600, deviceScaleFactor: opt.dpr ?? 1 });
  const p = await ctx.newPage(); p.errs = []; p.calls = []; p.fail = opt.fail; p.done = false;
  await p.clock.setFixedTime(new Date(opt.now ?? NOW));
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 200)));
  p.on("console", (m) => { if (m.type() === "error" && /Content Security Policy|Refused to/.test(m.text())) p.errs.push(m.text().slice(0, 200)); });
  await p.route("**/functions/v1/service", (r) => {
    const x = JSON.parse(r.request().postData() || "{}"); p.calls.push(x);
    const say = (o, status = 200) => r.fulfill({ status, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(o) });
    if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type" } });
    if (x.action === "checkout") return p.fail === "early" ? say({ error: { message: "That service isn't on the list.", message_zh: "列表中没有这项服务。" } }, 400) : p.fail ? say({ error: { message: "The payment page didn't open. Try again in a minute. Nothing was charged.", message_zh: "没有打开付款页面。" } }, 502) : say({ ok: true, url: BASE + "/delaware-thanks.html?session_id=cs_test_abcdefghijklmnop" });
    if (x.action === "receipt") return say({ ok: true, order: { ref: "PS-ABCD-EFGH", service: S.id, qty: 1, cents: S.usd * 100, status: "paid", details: p.done } });
    if (x.action === "details") { p.done = true; return say({ ok: true, saved: true, checks: [{ level: "stop", en: "Send the name and address of every director.", zh: "请提供每一位董事的姓名和地址。" }, { level: "check", en: "By your numbers the tax is $400.", zh: "税额为 400 美元。" }] }); }
    return say({ error: { message: "no" } }, 400);
  });
  await p.goto(BASE + path, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready);
  return p;
};
const art = "article:not([hidden]) ", NOW = "2026-12-28T18:00:00Z";
const type = async (p, x) => { for (const [n, v] of Object.entries(x)) await p.locator(`[name=${n}]`).fill(v); };
const read = async (p) => ({ bill: await p.locator("[data-bill]").textContent(), owed: await p.locator("span[data-owed]").textContent(), owe: await p.locator("[data-owe]").textContent(), say: await p.locator("[data-say]").textContent() });

{ // 1. the page's numbers are the server's
  ok(DE.usd === S.usd && DE.deadline === S.deadline && DE.ordersUntil === S.ordersUntil, "the page's price and dates are the server's", JSON.stringify([DE, S]));
  const html = readFileSync(join(SITE, "delaware.html"), "utf8");
  ok(html.includes(`data-usd="${S.usd}"`) && html.includes(`data-until="${S.ordersUntil}"`) && /"price":99/.test(html) && /<link rel="canonical" href="https:\/\/www\.placetta\.com\/delaware"/.test(html), "and they're what was built, for search too");
  const usual = franchiseTax({ classes: [{ shares: 10_000_000, par: 0.0001 }], issued: 8_000_000, assets: 100_000 });
  ok(new RegExp(`bill says \\${dollars(usual.byShares)}\\..*owe.*\\${dollars(usual.tax)}`).test(html.replace(/\u00a0/g, " ")), "the headline is the count of the company in the boxes", JSON.stringify(usual));
}
const p = await open("/delaware", 1280, 900);
{ // 2. the count
  const first = await read(p);
  ok(first.bill === "$85,165" && first.owe === "$400" && /^\$84,765 less/.test(first.say), "as it opens: $85,165 on the bill, $400 owed", JSON.stringify(first));
  if (SHOTS) await p.screenshot({ path: join(SHOTS, "en-1280-top.png") });
  await p.locator(".de-more summary").click(); ok(await p.locator("[name=par]").isVisible(), "\"More exact\" opens the par value and the day it was formed");
  let seed = 11; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  const cases = Array.from({ length: 600 }, () => { const shares = 1 + rnd([4_000, 40_000, 30_000_000, 900_000_000][rnd(4)]); return { shares, issued: 1 + rnd(shares), assets: [0, rnd(5_000), rnd(2_000_000), rnd(90_000_000)][rnd(4)], par: ["0.0001", "0.00001", "0.01", "1", ""][rnd(5)], formed: rnd(3) ? "" : `2026-${String(1 + rnd(12)).padStart(2, "0")}-${String(2 + rnd(27)).padStart(2, "0")}` }; });
  const got = await p.evaluate((cs) => { const f = document.querySelector("[data-de]"), q = (n) => f.querySelector(`[name=${n}]`); return cs.map((c) => { q("authorizedShares").value = c.shares; q("issued").value = c.issued; q("assets").value = c.assets; q("par").value = c.par; q("formed").value = c.formed; f.dispatchEvent(new Event("input")); return [f.querySelector("[data-bill]").textContent, f.querySelector("[data-owe]").textContent, f.querySelector("span[data-owed]").textContent]; }); }, cases);
  const want = cases.map((c) => { const t = franchiseTax({ classes: [{ shares: c.shares, par: c.par ? +c.par : null }], issued: c.issued, assets: c.assets, formed: c.formed || null }), n = (x) => dollars(t.days === null ? x : Math.round(x)); return [n(t.byShares), n(t.tax), t.days === null ? "You owe" : "You owe about"]; });
  const off = got.findIndex((g, i) => String(g) !== String(want[i]));
  ok(off < 0, "600 companies counted in the page come out as the server counts them", off < 0 ? "" : JSON.stringify([cases[off], got[off], want[off]]));
  // the state's own examples, corp.delaware.gov/frtaxcalc/
  for (const [n, tax] of [["10,005", "$335"], ["100,000", "$1,015"], ["5,000", "$175"]]) { await type(p, { authorizedShares: n, issued: "", assets: "", par: "", formed: "" }); ok((await read(p)).owe === tax, `the state's example: ${n} shares, ${tax}`, JSON.stringify(await read(p))); }
}
{ // 3 and 4. how people write it, and what's missing
  await type(p, { authorizedShares: "10M", issued: "800万", assets: "$250k", par: "0.0001" }); await p.locator("[name=par]").blur();
  const box = await p.evaluate(() => ["authorizedShares", "issued", "assets"].map((n) => document.querySelector(`[name=${n}]`).value));
  ok(String(box) === "10,000,000,8,000,000,250,000" && (await read(p)).owe === "$400", "\"10M\", \"800万\" and \"$250k\" are read, and written back whole", String(box));
  await type(p, { issued: "11,000,000" }); let x = await read(p);
  ok(x.owe === "$85,165" && /can't be more than authorized/.test(x.say), "more issued than authorized: said, and no lower tax shown", JSON.stringify(x));
  await type(p, { issued: "" }); x = await read(p); ok(x.owe === "$85,165" && /shares issued and the total assets/.test(x.say), "issued shares missing: said, and no lower tax shown", JSON.stringify(x));
  await type(p, { issued: "8,000,000", assets: "" }); x = await read(p); ok(x.owe === "$85,165" && /total assets/.test(x.say), "assets missing: the same", JSON.stringify(x));
  await type(p, { authorizedShares: "" }); x = await read(p); ok(x.owe === "–" && /authorized to issue/.test(x.say), "no authorized shares: nothing to count, and it asks", JSON.stringify(x));
  await type(p, { authorizedShares: "1,500", issued: "1,500", assets: "9,000", par: "1" }); x = await read(p); ok(x.bill === "$175" && x.owe === "$175" && /already your lowest/.test(x.say), "a small company: it says the bill is already the lowest, and that they could do it alone", JSON.stringify(x));
  await type(p, { authorizedShares: "10,000,000", issued: "8,000,000", assets: "5,000", par: "0.0001", formed: "2026-07-01" }); x = await read(p);
  ok(x.owe === "$202" && x.owed === "You owe about" && x.bill === "$42,932" && /^\$42,730 less/.test(x.say), "formed on July 1: only its days, and it says about", JSON.stringify(x));
  if (SHOTS) await p.screenshot({ path: join(SHOTS, "en-1280-more.png") });
  await type(p, { formed: "", assets: "100,000" });
}
{ // 5. one press pays, Enter never does
  await p.locator("[name=assets]").press("Enter"); await p.waitForTimeout(120);
  ok(!p.calls.length && !/thanks/.test(p.url()), "Enter in a box pays nothing");
  await Promise.all([p.waitForURL(/delaware-thanks/, { timeout: 8000 }), p.locator("[data-pay]").click()]);
  const c = p.calls.find((x) => x.action === "checkout");
  ok(c && c.service === S.id && c.qty === 1 && !["usd", "price", "assets", "issued"].some((k) => k in c), "the button sends the service, never a price or the company's numbers", JSON.stringify(c));
  ok(!p.errs.length, "nothing refused by the page's own rules", p.errs.join(" | "));
  // 7. after paying, on the same browser: the numbers are already there
  await p.waitForSelector(art + "[data-form]:not([hidden])");
  const f = p.locator(art + "[data-form]");
  ok(await p.locator(art + "[data-ref]").textContent() === "PS-ABCD-EFGH" && await p.locator(art + "[data-paid]").textContent() === "$99", "the order is read back");
  ok(await f.locator("[name=authorizedShares]").inputValue() === "10,000,000" && await f.locator("[name=assets]").inputValue() === "100,000" && await f.locator("[name=par]").inputValue() === "0.0001", "the numbers typed before paying are already in the form");
  await f.locator("[name=contact]").fill("Ada Reyes"); await f.locator("[name=email]").fill("ada@finch.example"); await f.locator("[name=company]").fill("Finch Labs, Inc."); await f.locator("[name=does]").fill("Software for dentists"); await f.locator("[name=address]").fill("1 Market Street, San Francisco, CA 94105");
  await f.locator("[name=noPar]").check(); ok(await f.locator("[name=par]").isDisabled(), "no par value: none is asked"); await f.locator("[name=noPar]").uncheck(); await f.locator("[name=par]").fill("0.0001");
  await f.locator("[name=directors]").fill("Ada Reyes, 1 Market Street\nLee Park, 2 Pine Street");
  if (SHOTS) await p.screenshot({ path: join(SHOTS, "thanks-1280.png"), fullPage: true });
  await f.locator("[name=authorized]").check(); await f.locator("[type=submit]").click();
  await p.waitForSelector(art + "[data-done]:not([hidden])");
  const said = await p.locator(art + "[data-checks]").innerText();
  ok(/every director/.test(said) && !/\$400/.test(said), "what has to be settled first is said at once, and only that", said);
  const d = p.calls.find((x) => x.action === "details")?.details;
  ok(d && d.authorized === true && d.company === "Finch Labs, Inc." && d.issued === "8,000,000" && d.directors.split("\n").length === 2 && d.noPar === false, "the company goes in as typed", JSON.stringify(d));
  if (SHOTS) await p.screenshot({ path: join(SHOTS, "done-1280.png"), fullPage: true });
  await p.context().close();
  const q = await open("/zh/delaware", 390, 844, { fail: true });
  await q.locator("[data-pay]").click(); await q.waitForSelector("[data-err]:not([hidden])");
  ok(/没有打开付款页面/.test(await q.locator("[data-err]").textContent()) && !(await q.locator("[data-pay]").isDisabled()), "a payment page that doesn't open says so, and the button works again");
  await q.context().close();
  // the minutes after a push: the page is up, the payment function doesn't know this service yet
  const early = await open("/delaware", 390, 844, { fail: "early" });
  await early.locator("[data-pay]").click(); await early.waitForSelector("[data-err]:not([hidden])");
  ok(/open within the hour\. Nothing was charged/.test(await early.locator("[data-err]").textContent()), "before the payment function knows it: says when, and that nothing was charged");
  await early.context().close();
  const none = await open("/delaware-thanks.html", 390, 844);
  ok(/can't find this order/.test(await none.locator(art + "[data-status]").textContent()) && /noindex/.test(readFileSync(join(SITE, "delaware-thanks.html"), "utf8")), "no order: it says so, and search never lists it");
  await none.context().close();
}
{ // 6. the last day, and after
  for (const [now, on] of [["2027-02-26T16:59:00Z", true], ["2027-02-26T17:01:00Z", false], ["2027-04-01T00:00:00Z", false]]) {
    const q = await open("/delaware", 1280, 900, { now });
    ok(await q.locator("[data-pay]").isVisible() === on && await q.locator("[data-closed]").isVisible() === !on && (on || /^https:\/\/corp\.delaware\.gov\//.test(await q.locator("[data-closed] a").getAttribute("href"))) && (await read(q)).owe === "$400", `${now}: ${on ? "open" : "closed, the state's own site a press away, and it still counts"}`);
    if (SHOTS && !on) await q.screenshot({ path: join(SHOTS, "closed-1280.png") });
    await q.context().close();
  }
}
{ // 8. honest, in each language
  for (const [path, own, not, llc] of [["/delaware", /You can do this yourself/, /aren't connected with the State of Delaware/, /LLC files no annual report/], ["/zh/delaware", /您可以自己办/, /与特拉华州政府无隶属关系/, /LLC 无需提交年报/], ["/zh-hant/delaware", /您可以自己辦/, /與特拉華州政府無隸屬關係/, /LLC 無需提交年報/]]) {
    const q = await open(path, 1280, 900), said = await q.locator("article").evaluate((e) => { e.querySelectorAll("details").forEach((d) => { d.open = true; }); return e.innerText; });
    ok(own.test(said) && not.test(said) && llc.test(said), `${path}: do it yourself, not the State, not for an LLC`);
    if (path !== "/delaware") ok(!/\b(Shares|Total assets|You owe|Questions|about)\b/.test(said) && !/href="\/zh\//.test(path === "/zh-hant/delaware" ? await q.locator("article").innerHTML() : ""), `${path}: nothing left in English, no link into the other script`);
    if (path === "/zh/delaware") { await type(q, { authorizedShares: "2000万", issued: "1500万", assets: "30万" }); ok((await read(q)).owe === "$400" && /^比账单少 [\d,]+ 美元。/.test((await read(q)).say), "2000万 shares counted in Chinese", JSON.stringify(await read(q))); }
    await q.context().close();
  }
}
{ // 9. eight widths
  for (const [path, l] of [["/delaware", "en"], ["/zh/delaware", "zh"], ["/zh-hant/delaware", "hant"], ["/delaware-thanks.html?session_id=cs_test_abcdefghijklmnop", "thanks"]]) for (const w of [320, 375, 414, 768, 1024, 1280, 1440, 1920]) {
    const q = await open(path, w, 900);
    if (l === "thanks") await q.waitForSelector(art + "[data-form]:not([hidden])");
    else { await q.locator(".de-more summary").click(); await type(q, { authorizedShares: "213,000,000", issued: "8,000,000", assets: "5,000", formed: "2026-12-30" }); }
    const bad = await q.evaluate(() => {
      const out = [], vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
      if (document.documentElement.scrollWidth > innerWidth) out.push("sideways " + document.documentElement.scrollWidth);
      for (const e of document.querySelectorAll("main *")) if (vis(e)) { const r = e.getBoundingClientRect(); if (r.right > innerWidth + 1 || r.left < -1) out.push("off " + e.className + " " + Math.round(r.right)); if (["P", "H1", "H2", "H3", "SPAN", "B", "S", "BUTTON", "DT", "DD"].includes(e.tagName) && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline") out.push("text " + e.className + e.tagName); }
      const mid = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
      for (const row of document.querySelectorAll(".de-row,.de-in,.fr-pay,.de-nopar")) if (vis(row)) { const k = [...row.children].filter(vis).map(mid); if (k.length > 1 && Math.max(...k) - Math.min(...k) > 1.5) out.push("row " + row.className + " " + k.map(Math.round)); }
      for (const row of document.querySelectorAll(".de-bill,.de-owe")) if (vis(row)) { const [a, c] = [...row.children].map((e) => e.getBoundingClientRect()); if (a.right > c.left && a.bottom > c.top + 4 && c.bottom > a.top + 4) out.push("touching " + row.className); if (c.right > row.getBoundingClientRect().right + 1) out.push("past " + row.className); }
      const edges = [...document.querySelectorAll(".de-in,[data-bill],[data-owe]")].filter(vis).map((e) => Math.round(e.getBoundingClientRect().right)); if (new Set(edges).size > 1 && Math.max(...edges) - Math.min(...edges) > 3) out.push("right edges " + edges);
      const cards = [...document.querySelectorAll(".fr-have > div")].filter(vis), by = {}; for (const c of cards) { const r = c.getBoundingClientRect(); (by[Math.round(r.top)] ??= []).push([Math.round(r.width), Math.round(r.height)]); }
      for (const g of Object.values(by)) if (new Set(g.map(String)).size > 1) out.push("cards " + JSON.stringify(g));
      for (const t of document.querySelectorAll("main button, main a.gv-btn, main input:not([type=checkbox]), main summary")) if (vis(t) && innerWidth < 768 && t.getBoundingClientRect().height < 44) out.push("small " + (t.textContent || t.name));
      // in Safari a date is centered by its own flex box: a rule of ours that lays it out as a block puts it at the top (Chromium centers it either way, so the rule is what's read)
      const rules = [...document.styleSheets].flatMap((x) => { try { return [...x.cssRules]; } catch { return []; } }).flatMap((r) => (r.selectorText ? [r] : [...(r.cssRules ?? [])])).filter((r) => r.selectorText && r.style?.display);
      for (const t of document.querySelectorAll("main input:is([type=date],[type=time])")) { const said = rules.filter((r) => t.matches(r.selectorText)).map((r) => r.style.display); if (said.length && !said.some((x) => /flex/.test(x))) out.push(`a date stands at the top of its box in Safari: ${t.name}`); }
      return [...new Set(out)];
    });
    ok(!bad.length && !q.errs.length, `${path.split("?")[0]} at ${w}: fits, and every row on one line`, [...bad, ...q.errs].join(", "));
    if (SHOTS && [375, 768, 1280].includes(w)) { if (l !== "thanks") { await type(q, { authorizedShares: "10,000,000", assets: "100,000", formed: "" }); await q.locator(".de-more summary").click(); } await q.screenshot({ path: join(SHOTS, `${l}-${w}.png`), fullPage: true }); }
    await q.context().close();
  }
}
await b.close(); server.close();
console.log(`delaware: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
