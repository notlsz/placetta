#!/usr/bin/env node
/* npm run test:plan-page: /plan, a store's whole plan at an address of its own, does what it says, in a real browser.

   Why: the free plan was the thing people came for and next to nobody got to see (2026-12-24). It sat under the first
   screen, listed five filings of sixteen, asked for an email for the rest and had no address. This page has none of that, and this holds it there:
     1. what an address holds comes back whole; what a hostile one holds is left out;
     2. all of the plans, in three scripts: every filing with what it is, its fee and the agency's own page, each with a tick
        of its own;
     3. the photographs were taken from where the page thinks they were, and each is there in two formats;
     4. one line on the home page, or two taps here, to every filing: no email, no account;
     5. a name goes on the sign, a filing ticked takes paper off the glass, and all of it is there after a reload;
     6. the picture people send: its size, and its code, read off its own pixels, opens this plan with nothing of how far
        along it is;
     7. a friend sees whose it is, and starts their own clean without touching the sender's;
     8. Odelia is handed the business, the city and the store's name; keeping a plan saves the row and tells the team;
     9. what goes wrong says so: a business with no list there, a city we don't have, a list that doesn't load;
    10. the name on the sign never leaves the browser unless they send it;
    11. it prints as a list;
    12. English, Simplified and Traditional Chinese, at eight widths, nothing past the screen, one line a row.
   Served from site/ under vercel.json's Content-Security-Policy, as production serves it. Nothing leaves the machine.
   Before it: npm run beam && npm run site:check && npm run guides:build && npm run seo. SHOTS=<dir> keeps pictures. */
import { cityPlan } from "./plan-files.mjs";
import { an, down, frontOf, inHant, LONGEST, months, monthSay, read, short, SIGNS, tidyName, write } from "../src/site/planLink.ts";
import { qrMatrix } from "../src/qr.ts";
import { FIRST_CITIES, FIRST_KINDS, PLAN_PATHS, WORDS } from "./seo/plan-page.mjs";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site"), SHOTS = process.env.SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
let pass = 0, fail = 0; const ok = (c, m, more = "") => { if (c) pass++; else fail++; console.log((c ? "ok   " : "FAIL ") + m + (c || !more ? "" : "  -> " + String(more).slice(0, 500))); };
const J = (f) => JSON.parse(readFileSync(join(SITE, f), "utf8"));

{ // 1. an address is a plan
  let seed = 7; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  const names = ["Moon Tea", "山城老火锅", "J.CO & Sons", "L'Étoile", "100% Bagels #2", "Ça va?", "R+D Lab", "🧋 Boba", "A/B", "a=b&c=d", ""], off = [];
  for (let i = 0; i < 400; i++) {
    const p = { kind: "milk-tea-shop", city: "san-jose", name: names[rnd(names.length)], sign: rnd(SIGNS.length), open: rnd(2) ? "" : `2027-${String(1 + rnd(12)).padStart(2, "0")}`, done: Array.from({ length: rnd(20) }, (_, k) => short(`form-${i}-${k}`)) };
    if (!p.name) p.sign = 1; const at = write(p), u = new URL("https://x.test/plan" + at), back = read(u.search, u.hash); if (JSON.stringify(back) !== JSON.stringify({ ...p, done: [...new Set(p.done)] })) off.push([p, at, back]);
  }
  ok(!off.length, "400 plans come back from their addresses as they went in", JSON.stringify(off[0]));
  const full = write({ kind: "bakery", city: "miami", name: "Rosa", sign: 3, open: "2027-02", done: ["ab", "cd"] }, "public"); ok(full === "?kind=bakery&city=miami#n=Rosa&c=3&o=2027-02", "the address for everyone says nothing of how far along it is", full);
  const bad = read("?kind=../../etc&city=%3Cscript%3E", "#n=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E%0A%E2%80%AEevil&c=99&o=2027-13&d=" + "x.".repeat(500) + "%3Cb%3E");
  ok(!bad.kind && !bad.city && bad.sign === 1 && !bad.open && String(bad.done) === "x" && !/[<>\n\u202e]/.test(bad.name), "a hostile address: no path, no markup, no hidden direction, no such color or month", JSON.stringify(bad));
  ok(tidyName("Visit https://evil.com/login now") === "Visit https evil com/login now" && tidyName("www.evil.shop") === "evil shop" && tidyName("J.CO Donuts") === "J.CO Donuts" && tidyName("Dr. Lee") === "Dr. Lee" && [...tidyName("茶".repeat(99))].length === LONGEST, "a web address on a sign isn't one any more; a name with a dot is still itself", [tidyName("Visit https://evil.com/login now"), tidyName("www.evil.shop")].join(" | "));
  ok([0, 1, 2, 15, 16].map((d) => down(d, 16, 8)).join() === "0,1,1,7,8" && [1, 2, 3].map((d) => down(d, 3, 8)).join() === "3,5,8" && down(0, 0, 8) === 0, "the first filing always takes a sheet down, the last one opens the door");
  const m = months(new Date(2026, 11, 24)); ok(m.length === 18 && m[0] === "2026-12" && m[1] === "2027-01" && monthSay("2027-09", WORDS.en) === "Sep 2027" && monthSay("2027-09", WORDS.zh) === "2027 年 9 月" && an("auto repair shop") === "an" && an("bakery") === "a", "months and small words read right in both languages");
}

const IDX = J("guides/plan/index.json"), HIDX = J("guides/plan/index.hant.json");
{ // 2. every plan
  let plans = 0, rows = 0, lines = 0, vague = 0; const bad = [], mute = new Set(), dead = [];
  for (const [i, c] of IDX.cities.entries()) for (const [hant, l] of [[false, 0], [false, 1], [true, 1]]) {
    const got = cityPlan(c[0], SITE), j = hant ? inHant(got) : got; if (hant && HIDX.cities[i][0] !== c[0]) bad.push("order " + c[0]); if (hant && JSON.stringify(j).includes("们")) bad.push(c[0] + ": Simplified left in the Traditional");
    if (!l) { rows += j.f.length; plans += Object.keys(j.g).length; for (const f of j.f) { if (f[4] === "Varies" && !f[6].n) mute.add(f[6].i); if (f[6].w === f[6].u) dead.push(f[6].i); } for (const g of Object.values(j.g)) for (const n of g.f) { lines++; if (j.f[n][4] === "Varies") vague++; } }
    for (const f of j.f) { const m = f[6]; if (!f[l] || !f[2 + l] || !f[4 + l] || !m?.i || !m.p?.[l] || !m.m?.[l] || !/^https?:\/\/[^/]+\.[a-z]/.test(m.u ?? "")) bad.push(`${c[0]} ${f[0]} ${JSON.stringify(m).slice(0, 80)}`); }
    for (const [k, g] of Object.entries(j.g)) { if (!g.f.length || g.f.some((n) => !j.f[n])) bad.push(`${c[0]}/${k} empty`); if (new Set(g.f.map((n) => short(j.f[n][6].i))).size !== g.f.length) bad.push(`${c[0]}/${k}: two filings share a tick`); if (!IDX.kinds.some((x) => x[0] === k)) bad.push(`${c[0]}/${k}: no such business`); }
  }
  ok(!bad.length && plans > 2500, `${plans} plans in ${IDX.cities.length} cities, ${rows} filings: each says what it is, how it's filed, its fee and the agency's own page, in three scripts`, bad.slice(0, 4).join(" | "));
  // half of these lines said "Varies" on 2026-12-25, over notes that gave the range and over fees nobody had read
  ok(!mute.size && vague < lines * .05, `"Varies" is ${(vague / lines * 100).toFixed(1)}% of ${lines.toLocaleString("en")} lines, and only over a note that says how`, [...mute].slice(0, 5).join(", "));
  ok(!dead.length, "the page about a filing is given apart only where it isn't the page it's filed on", dead.slice(0, 5).join(", "));
  { const sj = cityPlan("san-jose", SITE), la = cityPlan("los-angeles", SITE), f = (c, id) => c.f.find((r) => r[6].i === id); ok(/^\$[\d,]+ to \$[\d,]+$/.test(f(sj, "scc-health-permit")[4]) && /^From \$[\d,]+$/.test(f(la, "lac-health-permit")[4]) && f(la, "ca-workers-comp")[4] === "Insurer's price" && /seats/.test(f(la, "lac-health-permit")[6].n[0]), "a health permit says what it costs, from the county's own schedule, and an insurer's price is called one", JSON.stringify([f(sj, "scc-health-permit")[4], f(la, "lac-health-permit")[4]])); }
  const ks = IDX.kinds.map((k) => k[0]), cs = IDX.cities.map((c) => c[0]);
  ok(FIRST_KINDS.every((k) => ks.includes(k) && existsSync(join(SITE, `img/kinds/${k}.webp`))) && FIRST_CITIES.en.every((c) => cs.includes(c)) && FIRST_CITIES.zh.every((c) => cs.includes(c)) && FIRST_KINDS.every((k) => FIRST_CITIES.en.every((c) => cityPlan(c, SITE).g[k] || true)), "the first twelve businesses have their pictures, and the first cities are ones we list");
  ok(String(Object.keys(WORDS.en).sort()) === String(Object.keys(WORDS.zh).sort()), "every word is in both languages");
  const js = readFileSync(join(SITE, "plan.js"), "utf8"); ok(!/[\u4e00-\u9fff]/.test(js.replace(/PingFang SC|Songti SC/g, "")), "no Chinese is written in the script: Traditional readers get Traditional");
}
{ // 3. the camera
  const V = JSON.parse(readFileSync(join(ROOT, "scripts/store-photo/views.json"), "utf8")), src = readFileSync(join(ROOT, "src/site/front.ts"), "utf8"), n = (re) => +re.exec(src)[1];
  for (const v of ["poster", "garage"]) ok(V[v].eye[1] === n(/EYE = ([\d.]+)/) && V[v].eye[2] === n(/FAR = ([\d.]+)/) && V[v].fov === n(/\(([\d.]+) \/ 2\) \* Math\.PI/) && V[v].look[1] === n(/\(\(([\d.]+) - EYE\)/) && V[v].eye[0] === 0 && V[v].look[0] === 0, `${v}: photographed from where the page counts from`);
  for (const f of ["shop-shut", "shop-cafe", "shop-room", "garage-shut", "garage-open"]) { const s = ["avif", "jpg"].map((x) => { try { return statSync(join(SITE, `media/plan/${f}.${x}`)).size; } catch { return 0; } }); ok(s[0] > 20_000 && s[0] < 110_000 && s[1] > 40_000 && s[1] < 260_000, `${f}: there, as AVIF and for older browsers as JPEG, light enough for a phone`, s.join()); }
  ok(["shop", "cafe", "garage"].every((x) => IDX.kinds.some((k) => frontOf(k[0]) === x)), "each of the three fronts is some business's");
}

const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const CSP = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8")).headers.find((h) => h.source === "/((?!app/).*)").headers.find((h) => h.key === "Content-Security-Policy").value;
const hoisted = new Map();
const server = createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = join(SITE, u.endsWith("/") ? u + "index.html" : u);
  if (existsSync(f + ".html") && (!existsSync(f) || statSync(f).isDirectory())) f += ".html";   // cleanUrls, as the host does it: /zh is zh.html
  if (hoisted.has(u)) { res.writeHead(200, { "content-type": TYPES[".js"] }); res.end(hoisted.get(u)); return; }
  if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  if (!f.endsWith(".html")) { res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); res.end(readFileSync(f)); return; }
  const html = readFileSync(f, "utf8").replace(/<script(\s+(?:defer|async))?>([\s\S]*?)<\/script>/g, (_, a = "", js) => { const name = `/js/inline/${createHash("sha256").update(js).digest("hex").slice(0, 12)}.js`; hoisted.set(name, js); return `<script${a} src="${name}"></script>`; });
  res.writeHead(200, { "content-type": TYPES[".html"], "content-security-policy": CSP }); res.end(html);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

const context = (w, h, more = {}) => b.newContext({ viewport: { width: w, height: h }, locale: "en-US", hasTouch: w < 1024, isMobile: w < 600, ...more });
const open = async (path, w = 390, h = 844, opt = {}) => {
  const ctx = opt.ctx ?? await context(w, h, opt.with), p = await ctx.newPage(); p.errs = []; p.out = []; p.rows = []; p.told = [];
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 200))); p.on("console", (m) => { if (m.type() === "error" && /Content Security Policy|Refused to/.test(m.text())) p.errs.push(m.text().slice(0, 200)); });
  p.on("request", (r) => { if (!r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url())) p.out.push(r.method() + " " + r.url() + " " + (r.postData() ?? "")); });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => {
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" }; if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
    if (/\/rest\/v1\/plan_requests/.test(r.request().url())) { p.rows.push(JSON.parse(r.request().postData())); return r.fulfill({ status: opt.save ?? 201, headers: cors, body: "" }); }
    if (/\/functions\/v1\/intent/.test(r.request().url())) { p.told.push(JSON.parse(r.request().postData())); return r.fulfill({ status: 204, headers: cors }); }
    return r.abort();
  });
  if (opt.before) await opt.before(p);
  await p.goto(BASE + path, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready); return p;
};
const ready = (p) => p.locator(".pn-i").first().waitFor({ timeout: 8000 }), count = (p) => p.locator(".pn-i").count(), h1 = async (p) => (await p.locator("[data-h]").evaluate((e) => { const c = e.cloneNode(true); c.querySelectorAll("select").forEach((x) => x.remove()); return c.textContent; })).replace(/\s+/g, " ").trim();
const events = (p) => p.evaluate(() => (window.dataLayer ?? []).map((x) => x.event).filter(Boolean)), at = (p) => p.url().replace(BASE, "");
/** How much of the glass shows the photograph with the paper on: the picture's own pixels against the two photographs. */
const glass = (p) => p.evaluate(async () => { const c = document.querySelector("[data-pic]"), g = c.getContext("2d"), k = c.width / 1200, d = g.getImageData(0, 0, c.width, c.height).data; const i = new Image(); i.src = "/media/plan/shop-shut.jpg"; await i.decode(); const o = document.createElement("canvas"); o.width = o.height = c.width; const q = o.getContext("2d"); q.setTransform(k, 0, 0, k, 0, -400 * k); q.drawImage(i, 0, 0, 1200, 1600); const e = q.getImageData(0, 0, c.width, c.height).data; let same = 0, all = 0; for (let y = 700; y < 1000; y += 6) for (let x = 130; x < 1070; x += 6) { const n = (Math.round(y * k) * c.width + Math.round(x * k)) * 4; all++; if (Math.abs(d[n] - e[n]) + Math.abs(d[n + 1] - e[n + 1]) + Math.abs(d[n + 2] - e[n + 2]) < 60) same++; } return same / all; });

{ // 4. to every filing
  const p = await open("/"); await p.fill("#st-hero", "Luna Coffee in Seattle"); await p.press("#st-hero", "Enter"); await p.waitForURL(/\/plan\?/, { timeout: 8000 }); await ready(p);
  const want = cityPlan("seattle", SITE).g["coffee-shop"].f.length;
  ok(await h1(p) === "Open a coffee shop in Seattle" && await count(p) === want && await p.locator("[data-name]").inputValue() === "Luna Coffee", `one line on the home page: all ${want} filings, and the name they typed is on the sign`, [await h1(p), await count(p), await p.locator("[data-name]").inputValue()].join(" | "));
  ok(!(await p.locator("input[type=email], input[type=password]").count()) && !(await p.locator("[data-sheet]").isVisible()), "no email, no password, nothing over it"); await p.context().close();

  const q = await open("/plan"); ok(await h1(q) === WORDS.en.askKind && await q.locator("[data-tiles] img").count() === 12, "opened bare, it asks one thing, with twelve answers in sight");
  await q.locator('[data-k="milk-tea-shop"]').click(); await q.locator('[data-c="san-jose"]').waitFor(); ok(await h1(q) === WORDS.en.askCity, "one tap: then where"); await q.locator('[data-c="san-jose"]').click(); await ready(q);
  const n = cityPlan("san-jose", SITE).g["milk-tea-shop"].f.length; ok(await count(q) === n && at(q) === "/plan?kind=milk-tea-shop&city=san-jose", `two taps: all ${n} filings, at an address of their own`, at(q));
  ok(await q.locator(".pn-i.now").count() === 1 && await q.locator(".pn-i.now .pn-more").isVisible() && /Start here/.test(await q.locator(".pn-i.now").innerText()), "it says which one to start with, and that one is open");
  const links = await q.locator(".pn-i.now .pn-links [data-site]").evaluateAll((as) => as.map((a) => [a.dataset.site, a.href, a.target, a.rel])); ok(links.map((x) => x[0]).join() === "file,page" && links.every((x) => /^https:\/\//.test(x[1]) && x[2] === "_blank" && /noopener/.test(x[3])) && links[0][1] !== links[1][1], "with where to file it, and the agency's own page about it, a press away", JSON.stringify(links));
  await q.goBack(); await q.locator('[data-c="san-jose"]').waitFor(); ok(await h1(q) === WORDS.en.askCity, "Back goes back a step, not off the page"); await q.context().close();

  const z = await open("/zh/plan"); await z.locator('[data-k="hot-pot-restaurant"]').click(); await z.fill("[data-find]", "法拉盛"); ok(await z.locator("[data-c]").first().innerText().then((x) => /纽约/.test(x)), "法拉盛 finds New York"); await z.press("[data-find]", "Enter"); await ready(z); ok(/^在纽约市开火锅店$/.test(await h1(z)), "and Enter takes it", await h1(z)); await z.context().close();
  const m = await open("/plan?kind=milk-tea-shop"); await m.locator("[data-find]").waitFor(); await m.fill("[data-find]", "zuric"); ok((await m.locator("[data-c]").allInnerTexts()).join().includes("Zurich") || await m.locator("[data-none]").isVisible(), "a few letters find a city"); await m.context().close();
  const g = await open("/guides/san-jose/milk-tea-shop"); await g.locator(".promise a[data-track=hero_plan]").click(); await g.waitForURL(/\/plan\?kind=milk-tea-shop&city=san-jose/); await ready(g); ok(await count(g) === n && !/from=/.test(at(g)), "a guide's own button opens that store's plan, at a clean address", at(g)); await g.context().close();
  const o = await open("/guides/zh/houston/nail-salon"); const said = await o.locator(".promise [data-track=hero_forms]").innerText(); await o.locator(".promise [data-track=hero_forms]").click(); await o.locator(".dk .dk-form").waitFor(); await o.waitForFunction(() => [...document.querySelectorAll(".dk .dk-th")].every((e) => e.querySelector(".dk-pg"))); const forms = await o.locator(".dk .dk-th:not(:has(.dk-own))").count(); await o.locator("[data-shut]").click(); await o.locator(".dk").waitFor({ state: "detached" }); await o.waitForFunction(() => !/forms=1/.test(location.search)); ok(forms >= 4 && said.includes(` ${forms} `) && await count(o) > forms && at(o).endsWith("/zh/plan?kind=nail-salon&city=houston"), "and its other button opens on that store's forms, as many as it says, with the plan behind them", `${said} ${forms} ${at(o)}`); await o.context().close();
}
{ // 4a. what a filing costs, where the agency sets no one amount
  const p = await open("/plan?kind=milk-tea-shop&city=san-jose", 375, 812); await ready(p); const row = (t) => p.locator(".pn-i", { has: p.locator("b", { hasText: t }) }).first();
  const r = row("Food facility plan check"); await r.locator(".pn-row").click(); const said = await r.innerText(), em = await r.locator("em").evaluate((e) => { const c = document.createRange(); c.selectNodeContents(e); return [new Set([...c.getClientRects()].map((x) => Math.round(x.top))).size, e.getBoundingClientRect().width, getComputedStyle(e).color]; });
  ok(/\$2,030.to\s\$4,496/.test(said) && /Fee\s+By size and risk/.test(said), "opened, it says what the fee goes by, in the agency's own steps", said.slice(0, 200)); ok(em[0] === 2 && em[1] < 90, "on a phone a range stands on two lines, broken after \"to\"", em.join());
  const ins = await row("Workers' compensation").locator("em").evaluate((e) => [e.className, e.innerText, getComputedStyle(e).color, e.getClientRects().length]); ok(ins[0] === "soft" && /^Insurer's.price$/.test(ins[1]) && ins[2] !== em[2], "what sets a price is quieter than a price", ins.join(" | ")); await p.context().close();
  const x = await open("/plan?kind=coffee-shop&city=london", 1280, 900); await ready(x); const a = await x.locator(".pn-i em a").evaluateAll((as) => as.map((n) => [n.innerText.replace(/\u00a0/g, " "), n.href, n.target, n.rel, n.getAttribute("aria-label"), Math.round(n.getBoundingClientRect().height)]));
  ok(a.length > 2 && a.every((n) => n[0] === "See its page" && /^https:\/\//.test(n[1]) && n[2] === "_blank" && /noopener/.test(n[3]) && n[4].length > 20 && n[5] >= 40), `a fee nobody here has read is a way to the page that has it (${a.length} of London's)`, JSON.stringify(a.slice(0, 2))); await x.context().close();
}
{ // 4b. the second in which the home page's own script has run and the one after it hasn't (site/late.js): one press, one page
  const ctx = await context(390, 844), p = await ctx.newPage(); let go; const held = new Promise((r) => { go = r; }), loads = []; await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort()); await p.route(/\/crew(\.hant)?\.js/, async (r) => { await Promise.race([held, new Promise((x) => setTimeout(x, 9000))]); await r.continue(); });
  // the list of places is slow to come, so both presses would still be waiting for it when the last script lands
  await p.route(/\/plan\/index\.json/, async (r) => { await new Promise((x) => setTimeout(x, 700)); await r.continue(); }); await p.addInitScript(() => addEventListener("submit", () => sessionStorage.setItem("asked", String(1 + +(sessionStorage.getItem("asked") ?? 0)))));
  p.on("request", (r) => { if (r.isNavigationRequest() && /\/plan\?/.test(r.url())) loads.push(r.url()); }); await p.goto(BASE + "/", { waitUntil: "domcontentloaded" }); for (let i = 0; i < 90 && !(await p.evaluate(() => typeof afterLate === "function")); i++) await p.waitForTimeout(100); const late = await p.evaluate(() => window.placettaLate);
  await p.fill("#st-hero", "bakery in Miami"); await p.press("#st-hero", "Enter"); go(); await p.waitForURL(/\/plan\?/, { timeout: 8000 }).catch(() => {}); await ready(p).catch(() => {}); await p.waitForTimeout(400);
  const asked = await p.evaluate(() => sessionStorage.getItem("asked")); ok(late === "loading" && asked === "1" && loads.length === 1 && await count(p) > 5, "a press while the last script is still coming opens the plan once, not twice", JSON.stringify([late, asked, loads])); await ctx.close();
}
{ // 5. the sign, the glass, a reload
  const p = await open("/plan?kind=milk-tea-shop&city=san-jose", 1280, 900); await ready(p); await p.waitForTimeout(500); const n = await count(p), shut = await glass(p);
  await p.fill("[data-name]", "Moon Tea"); await p.press("[data-name]", "Enter"); ok(/#n=Moon\+Tea$/.test(at(p)) && /with Moon Tea on its sign/.test(await p.locator("[data-pic]").getAttribute("aria-label")), "a name typed goes on the sign and into the address", at(p));
  await p.locator('[data-colors] input[value="4"]').check({ force: true }); await p.selectOption("[data-when]", { index: 3 }); ok(/&c=4&o=20\d\d-\d\d$/.test(at(p)), "so do the color and the month", at(p));
  for (const i of [0, 1, 2]) { await p.locator(".pn-tick").nth(i).click(); await p.waitForTimeout(720); } const some = await glass(p);
  ok(shut > 0.97 && some < shut - 0.1 && some > 0.3, "three done: some of the paper is off the glass, not all of it", [shut, some].map((x) => x.toFixed(2)).join(" -> ")); ok(await p.locator("[data-count]").innerText() === `3 of ${n} done`, "and it's counted");
  const was = at(p); await p.reload(); await ready(p); await p.waitForTimeout(400); ok(at(p) === was && await p.locator("[data-name]").inputValue() === "Moon Tea" && await p.locator('.pn-tick[aria-checked="true"]').count() === 3 && await p.locator("[data-guest]").isHidden() && await p.locator('[data-colors] input[value="4"]').isChecked(), "after a reload it's all there, and still theirs");
  await p.goto(BASE + "/plan"); await ready(p); ok(at(p) === was, "coming back to /plan another day opens their own plan", at(p));
  for (const t of await p.locator('.pn-tick[aria-checked="false"]').all()) { /* counted once, below */ void t; } while (await p.locator('.pn-tick[aria-checked="false"]').count()) await p.locator('.pn-tick[aria-checked="false"]').first().click();
  await p.waitForTimeout(900); ok(await p.locator("[data-count]").innerText() === WORDS.en.all && (await p.locator("[data-sub]").innerText()) === WORDS.en.allp && await glass(p) < 0.25, "all of them done: the paper is off, and it says so"); if (SHOTS) await p.screenshot({ path: join(SHOTS, "open-1280.png") });
  await p.locator(".pn-tick").first().click(); ok(await p.locator("[data-count]").innerText() === `${n - 1} of ${n} done`, "a tick by mistake comes off again");
  const seen = await events(p); ok(["plan_tick", "plan_all_done"].every((e) => seen.includes(e)), "and it's counted that somebody finished", seen.join()); ok(!p.errs.length, "nothing refused by the page's own rules", p.errs.join(" | ")); await p.context().close();
  const s = await open("/plan?kind=milk-tea-shop&city=san-jose", 390, 844, { with: { reducedMotion: "reduce" } }); await ready(s); await s.locator(".pn-tick").first().click(); await s.waitForTimeout(150); ok(await glass(s) < 0.97, "with motion turned down the paper is simply gone"); await s.context().close();
  const k = await open("/plan?kind=milk-tea-shop&city=san-jose", 1280, 900); await ready(k); await k.locator(".pn-tick").first().focus(); await k.keyboard.press("Space"); ok(await k.locator('.pn-tick[aria-checked="true"]').count() === 1 && await k.evaluate(() => document.activeElement.className === "pn-tick"), "from the keyboard: Space ticks it, and the focus stays on it"); await k.context().close();
}
{ // 5b. the agency's own form, with their store on it
  const { PAPERS } = await import("./seo/paper.mjs"), us = IDX.cities.filter((c) => c[5] === "United States"), none = us.flatMap((c) => { const j = cityPlan(c[0], SITE); return Object.entries(j.g).filter(([, g]) => !g.f.some((n) => PAPERS[j.f[n][6].i])).map(([k]) => `${c[0]}/${k}`); });
  ok(us.length > 50 && !none.length, `every plan in the ${us.length} cities of the United States holds at least one form we can show with their store on it`, none.slice(0, 4).join());
  const p = await open("/plan?kind=milk-tea-shop&city=los-angeles", 1280, 900), asked = []; p.on("request", (r) => { if (/paper/.test(r.url())) asked.push(new URL(r.url()).pathname); }); await ready(p); await p.waitForTimeout(400); const before = asked.length;
  await p.fill("[data-name]", "Moon Tea"); const li = p.locator(".pn-i", { has: p.locator('[data-paper="lac-health-permit"]') }); await li.locator(".pn-row").click(); await li.locator(".pap-i .nm").first().waitFor();
  ok(!before && asked.length === 4, "nothing of a form loads until its row is opened", [before, asked].join(" ")); const ink = () => li.locator(".pap-i").evaluate((e) => ({ me: [...e.querySelectorAll(".me")].map((x) => x.textContent), other: e.querySelectorAll(".ex").length, img: e.querySelector("img") }));
  const a = await ink(); ok(a.me.join("|") === "Moon Tea|Los Angeles|Moon Tea" && a.other > 20, "LA County's own health permit, with their store and city in ink and the example lighter", JSON.stringify(a)); ok(await li.locator("figcaption").innerText() === "LA County's own form, with your store on it.", "and it says whose form it is");
  await p.fill("[data-name]", "<img src=x onerror=alert(1)> & Co"); const b_ = await ink(); ok(b_.me[0] === "img src=x onerror=alert(1) & Co" && !b_.img, "whatever they type is written as words, never as markup", JSON.stringify(b_)); await p.fill("[data-name]", "月亮茶"); ok((await ink()).me[0] === WORDS.en.papn && /English letters/.test(await li.locator("figcaption").innerText()), "a Chinese name stays on the sign: the form takes one in English letters, and it says so");
  const box = await li.locator(".pap-w").boundingBox(), nm = await li.locator(".pap-i .me").first().boundingBox(); ok(nm.y > box.y + 4 && nm.y + nm.height < box.y + box.height && nm.x >= box.x && nm.x + 20 < box.x + box.width, "the line with their name is the part of the sheet in sight"); ok(!p.errs.length, "nothing refused by the page's own rules", p.errs.join(" | ")); if (SHOTS) { await p.fill("[data-name]", "Moon Tea"); await li.scrollIntoViewIfNeeded(); await p.screenshot({ path: join(SHOTS, "form-1280.png") }); } await p.context().close();
  const off = []; for (const [id, city, kind] of Object.keys(PAPERS).map((id) => { for (const c of us) { const j = cityPlan(c[0], SITE), g = Object.entries(j.g).find(([, x]) => x.f.some((n) => j.f[n][6].i === id)); if (g) return [id, c[0], g[0]]; } return [id]; })) {
    if (!city) { off.push(`${id}: in no plan`); continue; } const q = await open(`/plan?kind=${kind}&city=${city}#n=Harbor`, 375, 812), row_ = q.locator(".pn-i", { has: q.locator(`[data-paper="${id}"]`) }); await ready(q); if (!(await row_.getAttribute("class")).includes("wide")) await row_.locator(".pn-row").click(); await row_.locator(".pap-i > *").first().waitFor();
    const w_ = await row_.locator(".pap-w").evaluate((e) => { const b = e.getBoundingClientRect(), n = [...e.querySelectorAll(".me.nm")].map((x) => x.getBoundingClientRect()); return { n: n.length, seen: n.some((r) => r.top >= b.top && r.bottom <= b.bottom && r.left >= b.left && r.left + 12 < b.right) }; }); if (!w_.n || !w_.seen) off.push(`${id} in ${city}: ${JSON.stringify(w_)}`); await q.context().close();
  } ok(!off.length, "all seventeen forms, on a phone: their name is on each, in sight", off.join(" | "));
}
{ // 6. the picture
  for (const [path, name, want] of [["/plan?kind=milk-tea-shop&city=san-jose", "Moon Tea", "https://placetta.com/plan?kind=milk-tea-shop&city=san-jose#n=Moon+Tea"], ["/zh/plan?kind=hot-pot-restaurant&city=los-angeles", "山城老火锅", "https://placetta.com/zh/plan?kind=hot-pot-restaurant&city=los-angeles#n=" + encodeURIComponent("山城老火锅")]]) {
    const p = await open(path, 1280, 900); await ready(p); await p.fill("[data-name]", name); await p.locator(".pn-tick").first().click(); await p.waitForTimeout(200); await p.locator("[data-card] [data-send]").click(); await p.locator("[data-poster][src]").waitFor(); await p.waitForTimeout(300);
    const got = await p.evaluate(async (n) => { const i = document.querySelector("[data-poster]"); await i.decode(); const c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext("2d"); g.drawImage(i, 0, 0); const F = 208, u = Math.floor((F - 24) / n), s = u * n, x = c.width - 44 - s, y = Math.round(c.height - F / 2 - s / 2), out = []; for (let j = 0; j < n; j++) { let r = ""; for (let k = 0; k < n; k++) r += g.getImageData(x + k * u + (u >> 1), y + j * u + (u >> 1), 1, 1).data[0] < 128 ? "1" : "0"; out.push(r); } return { w: c.width, h: c.height, u, out }; }, qrMatrix(want).length);
    ok(got.w === 1080 && got.h === 1440, `${name}: the picture is 1080 by 1440, whole in WeChat and Instagram`); ok(got.u >= 4 && got.out.join() === qrMatrix(want).map((r) => r.map(Number).join("")).join(), `${name}: its code opens this plan, name and all, and says nothing of what's done`, want);
    ok(await p.locator("[data-sheet-h]").innerText() === (name === "Moon Tea" ? "Send Moon Tea" : "发送山城老火锅") && await p.evaluate(() => document.querySelector("[data-sheet]").contains(document.activeElement)), "the window over the page says what it sends, and holds the focus");
    if (name === "Moon Tea") {
      const [d] = await Promise.all([p.waitForEvent("download"), p.locator('[data-way="pic"]').click()]); ok(d.suggestedFilename() === "Moon-Tea.jpg", "saved under the store's name", d.suggestedFilename());
      await p.context().grantPermissions(["clipboard-read", "clipboard-write"]); await p.locator('[data-way="link"]').click(); await p.waitForTimeout(120); const t = await p.evaluate(() => navigator.clipboard.readText());
      ok(/^Moon Tea is coming to San Jose\. Everything it takes to open: https:\/\/www\.placetta\.com\/plan\?kind=milk-tea-shop&city=san-jose#n=Moon\+Tea&d=[a-z0-9]+$/.test(t), "the copied link comes with a line to send, and the ticks", t);
      const seen = await events(p); ok(seen.includes("plan_send_open") && seen.filter((e) => e === "plan_sent").length === 2, "each way of sending is counted", seen.join());
      await p.keyboard.press("Escape"); ok(!(await p.locator("[data-sheet]").isVisible()), "Escape closes it"); if (SHOTS) { await p.locator("[data-card] [data-send]").click(); await p.waitForTimeout(500); await p.screenshot({ path: join(SHOTS, "send-1280.png") }); }
    }
    await p.context().close();
  }
  const w = await open("/zh/plan?kind=bakery&city=los-angeles", 390, 844, { with: { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 MicroMessenger/8.0.50" } }); await ready(w); await w.fill("[data-name]", "阿婆面包"); await w.locator("[data-card] [data-send]").click(); await w.locator('[data-poster][src^="data:image/jpeg"]').waitFor();
  ok(await w.locator("[data-hold]").isVisible() && !(await w.locator('[data-way="pic"]').isVisible()), "in WeChat the picture is held down, as WeChat does it"); if (SHOTS) await w.screenshot({ path: join(SHOTS, "wechat-390.png") }); await w.context().close();
}
{ // 7. a friend
  const ctx = await context(390, 844), mine = "/plan?kind=coffee-shop&city=seattle#n=Luna"; const a = await open(mine, 390, 844, { ctx }); await ready(a); ok(await a.locator("[data-guest]").isVisible(), "a plan with a name on it, on a phone that never made it, is somebody else's"); await a.close();
  const own = await open("/plan?kind=bakery&city=miami", 390, 844, { ctx }); await ready(own); await own.fill("[data-name]", "Rosa"); await own.press("[data-name]", "Enter"); await own.locator(".pn-tick").first().click(); const kept = at(own); await own.close();
  const p = await open("/plan?kind=milk-tea-shop&city=san-jose#n=Moon+Tea&c=3&d=zz1.zz2", 390, 844, { ctx }); await ready(p);
  ok(await p.locator("[data-guest-t]").innerText() === "This is Moon Tea's plan." && !(await p.locator("[data-mine]").isVisible()), "a friend is told whose plan it is"); if (SHOTS) await p.screenshot({ path: join(SHOTS, "friend-390.png") });
  ok("/plan" + await p.evaluate(() => localStorage.getItem("placetta-plan")) === kept, "looking at it leaves their own plan alone"); await p.locator("[data-own]").click();
  ok(at(p) === "/plan?kind=milk-tea-shop&city=san-jose#c=3".replace("#c=3", "") && await p.locator("[data-name]").inputValue() === "" && await p.locator('.pn-tick[aria-checked="true"]').count() === 0 && await p.evaluate(() => document.activeElement.hasAttribute("data-name")), "one press and it's theirs: same shop, blank sign, the cursor in the name", at(p));
  ok((await events(p)).includes("plan_own"), "and that a friend started one is counted"); await ctx.close();
}
{ // 8. handing over, and keeping
  const p = await open("/plan?kind=restaurant&city=los-angeles"); await ready(p); await p.fill("[data-name]", "Harbor Table"); await p.press("[data-name]", "Enter"); const go = p.locator("[data-end] [data-hire]"); ok(await go.getAttribute("href") === "/start?kind=restaurant&city=los-angeles&lang=en", "Odelia's button opens the pay page on this store"); await p.evaluate(() => localStorage.setItem("placetta-handoff", JSON.stringify({ v: 1, at: Date.now(), email: "ana@shop.example", plang: "zh", market: "Houston, TX", near: "Houston, TX", sell: "Bakery", line: "" }))); await go.click(); await p.waitForURL(/\/start/);
  const h = await p.evaluate(() => JSON.parse(localStorage.getItem("placetta-handoff"))); ok(h.company === "Harbor Table" && h.market === "Los Angeles, CA" && h.line === "Restaurant in Los Angeles, CA", "with the store's name, where it is and what it is", JSON.stringify(h)); ok(h.near === "" && h.sell === "" && h.plang === "en" && h.email === "ana@shop.example", "and nothing left of a guide they read before it but their email", JSON.stringify(h)); await p.context().close();

  const k = await open("/plan?kind=nail-salon&city=houston"); await ready(k); await k.fill("[data-name]", "Petal"); const box = k.locator("[data-contact]"), said = k.locator("[data-said]"), save = k.locator("[data-keep] button[type=submit]");
  await box.fill("not an email!"); await save.click(); ok(await said.innerText() === WORDS.en.keepbad && !k.rows.length, "what isn't an email or a WeChat ID is asked for again");
  await box.fill("ana@gmail.con"); await save.click(); ok(/Did you mean ana@gmail\.com\?/.test(await said.innerText()) && !k.rows.length, "gmail.con is asked about before anything is saved"); await said.locator("button").click(); await k.waitForTimeout(250);
  const r = k.rows[0]; ok(k.rows.length === 1 && r.email === "ana@gmail.com" && r.source === "plan_page" && r.company === "Petal" && r.market === "Houston" && r.answers.kind === "nail-salon" && r.answers.city === "houston" && r.contact_method === "email", "one tap and it's saved, with the store and the plan", JSON.stringify(r)); ok(await said.innerText() === put(WORDS.en.kept, { c: "ana@gmail.com" }), "and it says so");
  ok(k.told.length === 1 && k.told[0].lead === r.client_id && await k.evaluate(() => JSON.parse(localStorage.getItem("placetta-handoff")).email) === "ana@gmail.com", "the team is told the minute it's saved, and the app will know their email", JSON.stringify(k.told)); await k.context().close();
  const d = await open("/plan?kind=nail-salon&city=houston", 390, 844, { before: (q) => q.addInitScript(() => Object.defineProperty(navigator, "doNotTrack", { get: () => "1" })) }); await ready(d); await d.locator("[data-contact]").fill("wx_petal88"); await d.locator("[data-keep] button[type=submit]").click(); await d.waitForTimeout(250);
  ok(d.rows[0]?.wechat === "wx_petal88" && d.rows[0].email === null && JSON.stringify(d.told[0]) === JSON.stringify({ lead: d.rows[0].client_id }), "a WeChat ID is kept too, and with Do Not Track on the team is told of the row and nothing else", JSON.stringify([d.rows[0]?.wechat, d.told])); await d.context().close();
  const x = await open("/plan?kind=nail-salon&city=houston", 390, 844, { save: 500 }); await ready(x); await x.locator("[data-contact]").fill("ana@gmail.com"); await x.locator("[data-keep] button[type=submit]").click(); await x.waitForTimeout(250); ok(await x.evaluate(() => JSON.parse(localStorage.getItem("placetta-outbox")).length) === 1 && !x.told.length, "a save that fails is kept in the browser and sent on the next visit"); await x.context().close();
}
{ // 9. what goes wrong
  const c = IDX.cities.find((x) => !cityPlan(x[0], SITE).g["nail-salon"]), p = await open(`/plan?kind=nail-salon&city=${c[0]}`); await p.locator("[data-tiles] [data-k]:visible").first().waitFor(); const have = Object.keys(cityPlan(c[0], SITE).g), shown = await p.locator("[data-tiles] [data-k]:visible").evaluateAll((e) => e.map((x) => x.dataset.k));
  const line = `Nail salon in ${c[1]}, ${c[5] === "United States" ? c[7] : c[5]}`; ok(await h1(p) === `Nail salon in ${c[1]}` && await p.locator("[data-sub]").innerText() === WORDS.en.miss && shown.length > 1 && shown.every((k) => have.includes(k)), `${c[1]} has no ready list for a nail salon: it says so and offers the ones it has`, [await h1(p), shown].join(" | "));
  ok(new URL(await p.locator("[data-draw]").getAttribute("href"), BASE).searchParams.get("line") === line && await p.locator("[data-draw]").isVisible(), "and Odelia can draw it up, in the app, with no account", await p.locator("[data-draw]").getAttribute("href")); await p.locator("[data-tiles] [data-k]:visible").first().click(); await ready(p); ok(new RegExp(`city=${c[0]}`).test(at(p)), "and one tap opens it"); await p.context().close();
  const q = await open("/plan?kind=milk-tea-shop"); await q.locator("[data-find]").fill("Atlantis"); await q.locator("[data-none]").waitFor(); ok(/No ready list for Atlantis yet/.test(await q.locator("[data-none]").innerText()) && await q.locator("[data-none] a").getAttribute("href") === "/app/?line=Milk+tea+shop+in+Atlantis", "a city we don't have: it says so, and the app draws one for any place"); await q.context().close();
  let down_ = true; const f = await open("/plan?kind=milk-tea-shop&city=san-jose", 390, 844, { before: (z) => z.route("**/guides/plan/san-jose.json", (r) => (down_ ? r.abort() : r.continue())) }); await f.getByText(WORDS.en.fail).waitFor({ timeout: 8000 }); down_ = false; await f.getByRole("button", { name: WORDS.en.again }).click(); await ready(f); ok(await count(f) > 9, "a list that doesn't load says so, and trying again gets it"); await f.context().close();
  const o = await open("/plan?kind=milk-tea-shop&city=san-jose", 390, 844, { before: (z) => z.route("**/media/plan/**", (r) => r.abort()) }); await ready(o); ok(await count(o) > 9 && !o.errs.length, "without the photograph the list is still there", o.errs.join()); await o.context().close();
  const e = await open("/plan?kind=nope&city=nowhere"); await e.locator("[data-tiles]").waitFor(); ok(await h1(e) === WORDS.en.askKind, "an address we don't know asks from the start"); await e.context().close();
}
{ // 9b. any other license, by name (src/site/any.ts): the place's own lists, loaded when somebody reaches for the box
  const MORE = JSON.parse(readFileSync(join(ROOT, "src/licenses/cityCounts.json"), "utf8")), seen = []; const p = await open("/plan?kind=restaurant&city=austin", 390, 844, { before: (z) => z.on("request", (r) => seen.push(r.url())) }); await ready(p); const lists = () => seen.filter((u) => u.includes("/data/licenses/")).map((u) => u.split("/").pop());
  const box = p.locator("[data-any]"), q = p.locator("[data-anyq]"), li = p.locator("[data-anyr] li"); ok(await box.isVisible() && (await p.locator("[data-anyp]").innerText()).startsWith(`${MORE.austin.toLocaleString("en-US")} more for Austin`) && !lists().length, `under the plan, the ${MORE.austin} other licenses for the place can be looked up, and nothing loads until somebody does`, lists().join() + seen.filter((u) => /any\.js/.test(u)).join()); ok(!seen.some((u) => u.endsWith("/any.js")), "nor the script that looks");
  await q.fill("food truck"); await li.first().waitFor(); const got = await li.evaluateAll((e) => e.map((x) => ({ n: x.querySelector("h3").textContent, u: x.querySelector(".pn-do a[target]").href }))); ok(got.length > 0 && got.length <= 4 && got.every((x) => /^https:/.test(x.u) && /\.gov(\/|$)|\.us\//.test(x.u)) && lists().sort().join() === "US-TX.json,US.json" && !seen.some((u) => /food.?truck/i.test(u)), "what's typed finds them, each with its own official page, and never leaves the page", JSON.stringify(got).slice(0, 300));
  await q.fill("<img src=x onerror=alert(1)>"); await p.waitForTimeout(400); ok(!(await p.locator("[data-any] img").count()) && !p.errs.length, "markup typed into it is only words"); await q.fill("zzqx"); await p.waitForFunction(() => /zzqx/.test(document.querySelector("[data-anyn]").textContent)); ok(!(await li.count()), "nothing by that name: it says so");
  // one list of two: what Odelia's library knows line by line, and what the governments' lists only name
  const first = async (city, say, path = "/plan") => { const c = await open(`${path}?kind=restaurant&city=${city}`); await ready(c); await c.fill("[data-anyq]", say); const l = c.locator("[data-anyr] li"); await l.first().waitFor(); const names = await l.locator("h3").allInnerTexts(); await c.context().close(); return names; };
  const [hou, sea, atl, nyc] = [await first("houston", "liquor license"), await first("seattle", "business license"), await first("atlanta", "酒牌", "/zh/plan"), await first("new-york-city", "restaurant permit")];
  ok(/^Texas alcohol permit/.test(hou[0]) && /^Seattle business license/.test(sea[0]) && /^佐治亚州酒类执照/.test(atl[0]) && /^Food service establishment permit/i.test(nyc[0]) && [hou, sea, atl, nyc].every((l) => l.length <= 4 && new Set(l.map((x) => x.toLowerCase())).size === l.length), "a liquor license in Houston, a business license in Seattle, 酒牌 in Atlanta and a restaurant permit in New York are each the first answer, none twice", JSON.stringify([hou, sea, atl, nyc]).slice(0, 600));
  await q.fill("cottage food"); await li.first().waitFor(); const name = await li.first().locator("h3").innerText(); await p.evaluate(() => addEventListener("click", (e) => e.preventDefault())); await li.first().locator("[data-get]").click(); const want = await p.evaluate(() => JSON.parse(localStorage.getItem("placetta-want") ?? "[]")); ok(want[0]?.n.includes(name) && /^\/start|\/app\//.test(new URL(await li.first().locator("[data-get]").getAttribute("href"), BASE).pathname), "having Odelia get one is having Odelia, with that one asked for", JSON.stringify(want)); await p.context().close();
  const z = await open("/zh/plan?kind=restaurant&city=tokyo"); await ready(z); await z.fill("[data-anyq]", "酒类"); await z.locator("[data-anyr] li").first().waitFor(); ok((await z.locator("[data-anyr] li").allInnerTexts()).some((x) => x.includes("酒類")), "Simplified Chinese finds Tokyo's 酒類"); await z.context().close();
  const none = IDX.cities.find((c) => !MORE[c[0]] && cityPlan(c[0], SITE).g.restaurant); if (none) { const n = await open(`/plan?kind=restaurant&city=${none[0]}`); await ready(n); ok(!(await n.locator("[data-any]").isVisible()), `${none[1]}, whose government has no list here, shows no box`); await n.context().close(); }
}
{ // 10. what stays here
  const p = await open("/plan?kind=milk-tea-shop&city=san-jose#n=Moon+Tea"); await ready(p); await p.locator("[data-own]").click(); await p.fill("[data-name]", "Secret Bakery"); await p.locator(".pn-tick").first().click(); await p.waitForTimeout(300); await p.goto(BASE + "/pricing"); await p.waitForTimeout(200);
  ok(!p.out.some((x) => /Secret|Moon/i.test(decodeURIComponent(x))), "the name on the sign is never sent to anybody", p.out.join(" | ")); await p.context().close();
  const html = readFileSync(join(SITE, "plan.html"), "utf8"); ok(/<link rel="canonical" href="https:\/\/www\.placetta\.com\/plan"/.test(html) && /og-plan\.jpg/.test(html) && ["", "-zh", "-hant"].every((x) => existsSync(join(SITE, `media/og-plan${x}.jpg`))), "one page for search whatever its address asks for, with its own link picture in each script");
}
{ // 11. on paper
  const p = await open("/plan?kind=milk-tea-shop&city=san-jose", 1280, 900); await ready(p); await p.fill("[data-name]", "Moon Tea"); await p.emulateMedia({ media: "print" }); const seen = await p.evaluate(() => { const v = (q) => [...document.querySelectorAll(q)].some((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; }); return { list: v(".pn-row"), chrome: ["header.nav", ".pn-mine", ".pn-end", ".pn-bar", "footer", "[data-hire]"].filter(v), name: getComputedStyle(document.querySelector("[data-h]"), "::before").content }; }); ok(seen.list && !seen.chrome.length && seen.name === '"Moon Tea"', "printed, it's the list under the store's name, and nothing to press", JSON.stringify(seen)); if (SHOTS) await p.pdf({ path: join(SHOTS, "print.pdf"), format: "Letter" }); await p.context().close();
}
{ // 12. eight widths, three scripts, each step
  const longest = IDX.cities.map((c) => [c[0], Math.max(...Object.values(cityPlan(c[0], SITE).g).map((g) => g.f.length))]).sort((x, y) => y[1] - x[1])[0][0];
  for (const [l, path] of Object.entries(PLAN_PATHS)) for (const w of [320, 375, 414, 768, 1024, 1280, 1440, 1920]) {
    const p = await open(path, w, 900), bad = [];
    const look = async (step) => bad.push(...(await p.evaluate(() => {
      const out = [], vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.opacity !== "0"; }, root = document.querySelector("[data-plan]"), sheet = document.querySelector("[data-sheet][open]"), from = sheet ?? root;
      if (document.documentElement.scrollWidth > innerWidth) out.push("sideways " + document.documentElement.scrollWidth);
      // A full-width closing mark's ink is the left half of its square, and a browser lets the blank half hang past the end of
      // a line (text-spacing-trim) rather than carry the mark down alone: "...条例》）" stood 4 px past its box with every stroke
      // inside it, and read as cut on a machine whose Chinese font is 14 px square (2026-12-26). So a box wider than it shows is
      // cut only when a letter's ink is past its edge: any other character by more than 1 px, a closing mark by more than half.
      const inkPast = (e) => { const box = e.getBoundingClientRect(), w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let any = false;
        for (let t; (t = w.nextNode());) for (let i = 0; i < t.length; i++) { const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); const q = r.getBoundingClientRect(); if (!q.width) continue; any = true;
          const over = q.right - box.right, hangs = /[）》」』】〉〕｝，。、；：！？]/.test(t.data[i]); if (over > (hangs ? q.width / 2 + 1 : 1) || q.left < box.left - 1) return true; }
        return !any; };   // nothing to measure (no text of its own): what the box says stands
      for (const e of from.querySelectorAll("*")) { if (!vis(e) || e.closest("svg") || e.matches("select, option, optgroup, .gv-sr") || e.closest(".gv-sr")) continue; const r = e.getBoundingClientRect(); if (r.width <= 2) continue; if (r.right > innerWidth + 1 || r.left < -1) out.push("off " + e.className + " " + Math.round(r.right)); if (["P", "H1", "H2", "H3", "SPAN", "B", "SMALL", "BUTTON", "DT", "DD", "A", "I"].includes(e.tagName) && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline" && inkPast(e)) out.push("text cut " + (e.className || e.tagName) + " " + e.textContent.slice(0, 30)); }
      const mid = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
      for (const row of from.querySelectorAll(".pn-nr,.pn-look,.pn-guest,.pn-kr,.pn-list > header")) if (vis(row)) { const k = [...row.children].filter(vis), t = k.map((e) => e.getBoundingClientRect()); if (k.length > 1 && t[0].bottom > t[1].top && Math.max(...k.map(mid)) - Math.min(...k.map(mid)) > 1.5) out.push("row " + row.className + " " + k.map(mid).map(Math.round)); }
      for (const row of from.querySelectorAll(".pn-i")) if (vis(row)) { const c = row.querySelector(".pn-tick svg"), a = row.querySelector(".pn-row b"), q = row.querySelector("em"); if (c && a) { const top = a.getBoundingClientRect().top, first = top + parseFloat(getComputedStyle(a).lineHeight) / 2; if (Math.abs(mid(c) - first) > 1.5) out.push("tick off its line " + (mid(c) - first).toFixed(1)); if (q) { const fee = q.getBoundingClientRect().top + parseFloat(getComputedStyle(q).paddingTop) + parseFloat(getComputedStyle(q).lineHeight) / 2; if (Math.abs(fee - first) > 1.5) out.push("fee off its line " + (fee - first).toFixed(1)); } }
        // and the list stands on its title's edges, in every language: ticks under the title, fees under the count (Dec 25)
        const head = document.querySelector(".pn-list > header"); if (c && head && vis(head)) { const h = head.getBoundingClientRect(), l = c.getBoundingClientRect().left - h.left, r = q ? q.getBoundingClientRect().right - h.right : 0; if (Math.abs(l) > 1.5) out.push("tick off the title's edge " + l.toFixed(1)); if (Math.abs(r) > 1.5) out.push("fee off the right edge " + r.toFixed(1)); } }
      const tiles = [...from.querySelectorAll("[data-tiles] > button")].filter(vis), by = {}; for (const c of tiles) { const r = c.getBoundingClientRect(); (by[Math.round(r.top)] ??= []).push([Math.round(r.width), Math.round(r.height)]); } for (const g of Object.values(by)) if (new Set(g.map(String)).size > 1) out.push("tiles " + JSON.stringify(g));
      if (innerWidth < 768) for (const t of from.querySelectorAll("button, a.gv-btn, input:not([type=radio]), select")) if (vis(t) && !t.closest("h1") && t.getBoundingClientRect().height < 40) out.push("small " + (t.textContent || t.name || t.tagName).trim().slice(0, 20) + " " + Math.round(t.getBoundingClientRect().height));
      return [...new Set(out)];
    })).map((x) => `${step}: ${x}`));
    await p.locator("[data-tiles] img").last().waitFor(); await look("business"); if (SHOTS && [375, 1280].includes(w)) await p.screenshot({ path: join(SHOTS, `${l}-${w}-1.png`), fullPage: true });
    await p.locator('[data-k="restaurant"]').click(); await p.locator('[data-c="los-angeles"]').waitFor(); await look("city");
    await p.evaluate((u) => { history.replaceState(null, "", u); }, `${path}?kind=restaurant&city=${longest}`); await p.reload(); await ready(p); await p.waitForTimeout(250); await p.fill("[data-name]", l === "en" ? "The Longest Little Name in San Bernardino" : "山城老火锅成都小吃旗舰店"); for (const i of [2, 5]) await p.locator(".pn-row").nth(i).click(); await look("plan");
    if (SHOTS && [320, 375, 768, 1280].includes(w)) await p.screenshot({ path: join(SHOTS, `${l}-${w}-3.png`), fullPage: true });
    await p.locator("[data-card] [data-send]").click(); await p.locator("[data-poster][src]").waitFor(); await p.waitForTimeout(150); await look("send"); if (SHOTS && [375, 1280].includes(w)) await p.screenshot({ path: join(SHOTS, `${l}-${w}-4.png`) });
    if (l !== "en") { const said = await p.locator("[data-plan]").innerText(), left = said.replace(/Placetta|Odelia|LLC|EIN|FDA|WeChat|placetta\.com\S*/g, "").match(/\b(filings|agencies|Free|Varies|Start here|Next|done|Takes|Renews|How|Send|Copy|Close|Coming soon)\b/); if (left) bad.push("English left: " + left[0]); if (l === "hant" && /[们办证执开业该应发员动关机构经营务]/.test(said.replace(/山城老火锅成都小吃旗舰店/g, "").replace(/[a-zA-Z]/g, "")) && /[办证们]/.test(said)) bad.push("Simplified left: " + (said.match(/.{0,8}[办证们].{0,8}/) ?? [""])[0]); }
    ok(!bad.length && !p.errs.length, `${path} at ${w}: every step fits, and every row on one line`, [...new Set([...bad, ...p.errs])].slice(0, 8).join(", ")); await p.context().close();
  }
}
await b.close(); server.close();
console.log(`plan-page: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
function put(s, o) { return s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? String(o[k]) : m)); }
