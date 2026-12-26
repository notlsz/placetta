#!/usr/bin/env node
/* npm run test:doors: the first screen, the wall of forms, and /why, in a real browser.

   Why (the founder, 2026-12-24: "customers will pay to use us for licenses, permits, visas today", and that whoever might
   back the company should find its advantage instantly; 2026-12-26: "make hero page better than anthropic.com, sierra.ai,
   alven.ai", done "like Elon Musk and Peter Thiel"). The first screen is one picture, one line and one box: a real shop at
   night whose sign a visitor writes on, with a visa and the FDA's renewal a press away beside the box. This holds:
     1. the sign: it stands lit in the page's language, takes a name of any length and alphabet inside its wall, keeps it for
        the next visit, and hands it to the plan as the visitor's own; the name never leaves the browser;
        the box: the line and the count answer as it's typed, and nothing under a finger moves;
        the doors beside it: each leads to its own page and says that page's price; the FDA's counts the days, and leads to
        the registration once a renewal can no longer be filed in time;
        without scripts, with less motion and before the script has run, all of it still stands;
     2. the wall: a store and a city keep exactly the forms the guides list for that store, and its button carries the
        store to the pay page; a word finds forms, a nonsense word says so; a color keeps its own number of forms;
     3. it stops moving by itself once a person has taken over, and never moves with less motion asked for;
     4. /why in three languages: the wall works there too, the Traditional page is Traditional from header to footer;
     5. the agency's own form in the product's second picture: the answers the product writes and no others, written when it's
        first seen, whole and uncut; turned to a visitor's own city with their brand on it; one for every city in the United
        States the plans cover;
     6. no page is wider than its window and no script fails.
   Served from site/ here; nothing leaves the machine. Exits 1 on any failure. Needs the guides (npm run guides:build).
   Playwright: $PLAYWRIGHT, then the project's, then the filer's playwright-core. */
import { createServer } from "node:http";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { cutDecl } from "./seo/extract.mjs";
import { FDA, REG } from "./seo/fda.mjs";
const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site");
if (!existsSync(join(SITE, "guides/plan/wall.json"))) { console.error("Run npm run guides:build first: the wall reads the guides' plans."); process.exit(2); }
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png" };
const file = u => { const p = join(SITE, decodeURIComponent(new URL(u, "http://x").pathname)); if (!p.startsWith(SITE)) return ""; for (const f of [p, p + ".html", join(p, "index.html")]) if (existsSync(f) && statSync(f).isFile()) return f; return ""; };
const server = createServer((q, r) => { const f = file(q.url); if (!f) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream", "cache-control": "no-store" }); r.end(readFileSync(f)); });
await new Promise(r => server.listen(0, "127.0.0.1", r));
// letters laid out as a visitor's browser lays them out: CI's older headless build snaps each one to a whole pixel, which
// none does (docs/LESSONS.md, 2026-12-10, "snapped widths"); the trial there read the deadline as cut (2026-12-24)
const BASE = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch({ args: ["--font-render-hinting=none"], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
let pass = 0, fail = 0; const ok = (c, m, more = "") => { c ? pass++ : fail++; console.log((c ? "ok   " : "FAIL ") + m + (c || !more ? "" : "  -> " + String(more).slice(0, 400))); };
const DAY = "2026-12-24T18:00:00Z", plan = f => JSON.parse(readFileSync(join(SITE, "guides/plan", f), "utf8"));
/** A page at a moment: the clock is the reader's own, so the doors read it as they would on that day. */
async function open(path, w, h, { now = DAY, calm = false, js = true } = {}) {
  const c = await b.newContext({ javaScriptEnabled: js, viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700, reducedMotion: calm ? "reduce" : "no-preference", locale: path.includes("zh") ? "zh-CN" : "en-US" });
  await c.addInitScript(t => { const D = Date, d = t - D.now(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + d); } static now() { return D.now() + d; } }; }, Date.parse(now));
  const p = await c.newPage(); p.errs = []; p.sent = []; p.on("pageerror", e => p.errs.push(String(e).slice(0, 200))); p.on("request", r => p.sent.push(r.url() + " " + (r.postData() || "")));
  await p.route(/\.(mp4|webm)(\?|$)|supabase\.co|googletag/, r => r.abort());
  // the landing's script runs late on purpose (site/late.js: after the first paint, 2.5 s at most) and says when it has:
  // read after that, not after a guess. On CI's machine 900 ms was once too few and the FDA's door had no days (2026-12-25)
  await p.goto(BASE + path + (path.includes("why") ? "" : "?xmas=0")); if (!js) { await p.waitForTimeout(2600); return p; } await p.waitForFunction(() => window.placettaLate !== "loading", null, { timeout: 15000 }); await p.waitForTimeout(900);
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
  return p;
}
const done = async (p, name) => { ok(!p.errs.length, `${name}: no script fails`, p.errs.join(" | ")); await p.context().close(); };
const over = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
/* 1. the first screen */
const YOU = { en: "Your brand", zh: "您的品牌" }, LINE = { en: "open in every city you dream of.", zh: "开到您想去的每一座城市。" };
/** What stands on it now: the sign's letters and how lit they are, the light box, the lines, the doors, and where the box is. */
const first = p => p.evaluate(() => { const $ = q => document.querySelector(q), l = $("#sgL"), lit = getComputedStyle(l, "::after"), R = e => e.getBoundingClientRect(), n = R($("#sgN")), x = R(l), t = q => $(q).innerText.replace(/\s+/g, " ").trim();
  return { sign: l.textContent.replace(/\u200b/g, ""), lit: lit.content.replace(/^"|"$/g, ""), glow: +lit.opacity, dark: getComputedStyle($(".sg-d")).display === "none" ? 0 : +getComputedStyle($(".sg-d")).opacity, inside: x.left > n.left && x.right < n.right && x.top > n.top && x.bottom < n.bottom + 1, mark: $("#sgM").textContent, hint: +getComputedStyle($("#sgK")).opacity,
    line: t("#sgH"), what: t("#sgP"), left: t("#drLeft"), fda: t("#drFda"), visa: t("#drVisa"), box: Math.round(R($("#sgF")).top + scrollY), h1: $("#top h1").textContent.replace(/\s+/g, " ").trim(), at: document.activeElement.id }; });
const name = async (p, v) => { await p.click("#sgI"); await p.fill("#sgI", ""); await p.keyboard.type(v); await p.waitForTimeout(520); };
for (const [path, w, h, who] of [["/index.html", 1440, 900, "a laptop"], ["/index.html", 1280, 720, "a small laptop"], ["/index.html", 390, 844, "a phone"], ["/zh.html", 1440, 900, "a laptop, in Chinese"], ["/zh-hant.html", 375, 667, "a small phone, in Traditional Chinese"]]) {
  const p = await open(path, w, h), l = path.includes("zh") ? "zh" : "en", hant = path.includes("hant"), T = x => (hant ? { "开到您想去的每一座城市。": "開到您想去的每一座城市。", "99 美元，剩 7 天": "99 美元，剩 7 天", "29 美元起": "29 美元起" }[x] ?? x : x); await p.waitForTimeout(1600); const a = await first(p);
  ok(a.sign === YOU[l] && a.lit === YOU[l] && a.glow === 1 && a.dark === 0 && a.inside && !a.mark && a.hint > .9, `${who}: the shop is open and its sign is lit: ${a.sign}`, JSON.stringify(a));
  ok(a.line === T(LINE[l]) && a.h1.replace(/ ?, ?/, ", ") === `${YOU[l]}, ${T(LINE[l])}`, `${who}: the headline reads whole to a machine`, a.h1);
  ok(a.left === T(l === "zh" ? `${FDA.usd} 美元，剩 7 天` : `$${FDA.usd}, 7 days left`), `${who}: the FDA's door says its price and the days left`, a.left);
  await name(p, "Moon & Zest Tea"); const b1 = await first(p);
  ok(b1.sign === "Moon & Zest Tea" && b1.lit === "Moon & Zest Tea" && b1.inside && b1.mark === "M" && b1.hint < .1 && b1.at === "sgI", `${who}: what they write is lit on it, its first letter on the light box`, JSON.stringify(b1));
  ok(b1.box === a.box && b1.line === a.line, `${who}: and nothing else moved`, `${a.box} ${b1.box}`);
  await p.keyboard.press("Enter"); await p.keyboard.type(l === "zh" ? "在洛杉矶开奶茶店" : "milk tea shop in Los Angeles", { delay: 12 }); await p.waitForTimeout(1500); const c = await first(p), g = plan("los-angeles.json").g["milk-tea-shop"];
  ok(c.at === "st-hero" && c.line === (hant ? "開到洛杉磯。" : l === "zh" ? "开到洛杉矶。" : "open in Los Angeles."), `${who}: Enter goes to the box, and the line under the shop opens it there`, JSON.stringify(c));
  ok(c.what.includes(String(g.f.length)) && c.what.includes(String(g.k)), `${who}: the count is the plan's own (${g.f.length} filings, ${g.k} agencies)`, c.what);
  ok(c.box === a.box && c.sign === "Moon & Zest Tea", `${who}: the box they type in stayed where it was`, `${a.box} ${c.box}`);
  ok((await over(p)) <= 0, `${who}: nothing is wider than the window`, await over(p));
  // the plan's page: theirs, under their name, and no request on the way carried it
  await p.keyboard.press("Escape"); await Promise.all([p.waitForURL(/\/plan\?/, { timeout: 8000 }), p.click("#sgF button")]); await p.locator(".pn-i").first().waitFor({ timeout: 8000 }); await p.waitForTimeout(300);
  const at = await p.evaluate(() => { const v = q => !!document.querySelector(q)?.getClientRects().length; return [new URLSearchParams(location.search).get("kind"), new URLSearchParams(location.search).get("city"), document.querySelector("[data-name]").value, v("[data-mine]"), v("[data-guest]"), document.querySelectorAll(".pn-i").length]; });
  ok(at.join() === ["milk-tea-shop", "los-angeles", "Moon & Zest Tea", true, false, g.f.length].join(), `${who}: the plan opens as their own, the whole of it, under their name`, JSON.stringify(at));
  ok(!p.sent.some(x => /Zest/i.test(x)), `${who}: the name on the sign was in no request`, p.sent.find(x => /Zest/i.test(x)));
  // and the next visit finds the shop as they left it
  await p.goto(BASE + path + "?xmas=0"); await p.waitForFunction(() => window.placettaLate === "done"); await p.waitForTimeout(700); const d = await first(p); ok(d.sign === "Moon & Zest Tea" && d.inside, `${who}: the sign is still theirs on the next visit`, d.sign);
  await p.click("#sgI"); await p.fill("#sgI", ""); await p.waitForTimeout(80); const blank = await first(p); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(1700); const e = await first(p);
  ok(blank.sign === "" && e.sign === YOU[l] && e.glow === 1 && !e.mark, `${who}: taken down, the wall waits blank, then says ${YOU[l]} again`, JSON.stringify([blank.sign, e]));
  await done(p, who);
}
{ // any name there is, inside the wall
  for (const w of [1280, 390, 320]) { const p = await open("/index.html", w, 800), off = []; for (const v of ["M", "CHAGEE 霸王茶姬", "清欢茶舍", "Uncle Wong's Hand-Pulled Noodles & BBQ", "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW", "شاي الورد", "Öğle Çayı", "<b>Tea</b>"]) { await name(p, v); const a = await first(p); if (!a.inside || a.sign !== v || a.lit.replace(/\\/g, "") !== v) off.push(`${v}: ${a.sign} ${a.inside}`); }
    ok(!off.length && await p.evaluate(() => !document.querySelector("#sgL *")), `at ${w}: short, long, Chinese, Arabic and marked-up names all stand inside the wall, as written`, off.join(" | ")); await done(p, `names at ${w}`); }
}
{ // the box by itself: what it reads, what it doesn't, and a name in the line
  const p = await open("/index.html", 1280, 800), say = async v => { await p.fill("#st-hero", v); await p.waitForTimeout(900); return first(p); }, base = await first(p);
  const luna = await say("Luna Coffee in Seattle"); ok(luna.sign === "Luna Coffee" && luna.line === "open in Seattle." && luna.what.includes(String(plan("seattle.json").g["coffee-shop"].f.length)), "a name in the line goes up on the sign by itself", JSON.stringify(luna));
  const tokyo = await say("boba shop in Tokyo"); ok(tokyo.line === "open in Tokyo." && tokyo.sign === YOU.en, "a place abroad opens there too, and a line with no name gives the sign back", JSON.stringify(tokyo));
  const drone = await say("a drone school"); ok(drone.line === base.line && drone.what === base.what, "what it can't place changes nothing", JSON.stringify(drone));
  const none = await say(""); ok(none.line === base.line && none.what === base.what && none.sign === YOU.en, "emptied, the page says what it said", JSON.stringify(none));
  // the list of cities finishes a place inside a line, and doesn't open over the shop for an empty box
  await p.click("#st-hero"); await p.waitForTimeout(150); const shut = await p.evaluate(() => document.getElementById("st-hero-list").hidden); await p.keyboard.type("milk tea shop in los"); await p.waitForTimeout(200); await p.keyboard.press("Enter"); await p.waitForTimeout(700);
  ok(shut && await p.inputValue("#st-hero") === "milk tea shop in Los Angeles", "the city list finishes the place and leaves the business", await p.inputValue("#st-hero"));
  // a key pressed with nothing else open is written on the sign: a cursor blinks there. A space still scrolls the page
  await p.fill("#st-hero", ""); await p.evaluate(() => { document.activeElement.blur(); }); await p.waitForTimeout(200); await p.keyboard.type("Fig"); await p.waitForTimeout(300); const typed = await first(p); ok(typed.sign === "Fig" && typed.at === "sgI", "typing with nothing open writes on the sign", JSON.stringify(typed));
  await p.fill("#sgI", ""); await p.evaluate(() => { document.activeElement.blur(); scrollTo(0, innerHeight); }); await p.waitForTimeout(200); await p.keyboard.press("x"); await p.waitForTimeout(100); ok(await p.evaluate(() => document.activeElement === document.body), "and not once it's off the screen"); await done(p, "the box by itself");
  // the name alone is enough to go on
  const q = await open("/index.html", 1280, 800); await name(q, "Moonleaf Tea House"); await Promise.all([q.waitForURL(/\/plan/, { timeout: 8000 }), q.click("#sgF button")]); await q.waitForTimeout(900); const kind = new URL(q.url()).searchParams.get("kind"); await q.getByText("Los Angeles", { exact: true }).first().click(); await q.locator(".pn-i").first().waitFor({ timeout: 8000 }); const u = await q.evaluate(() => [document.querySelector("[data-name]").value, !!document.querySelector("[data-mine]").getClientRects().length]); ok(kind === "milk-tea-shop" && u.join() === "Moonleaf Tea House,true", "a name and nothing else: the plan's page asks only where, and keeps the name", JSON.stringify([kind, u])); await done(q, "a name alone");
}
{ // a sign sent to somebody else: the link holds the name and the box's words after the #, and opens the shop with them lit
  for (const [path, w, h, line, box] of [["/index.html", 1280, 800, "open in Los Angeles.", "milk tea shop in Los Angeles"], ["/index.html", 390, 844, "open in Los Angeles.", "milk tea shop in Los Angeles"], ["/zh-hant.html", 1280, 800, "開到洛杉磯。", "洛杉矶 奶茶店"]]) {
    const p = await open(path, w, h), who = `${path} at ${w}`, up = q => q.evaluate(() => getComputedStyle(document.getElementById("sgS")).visibility); await p.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    const seen = [await up(p)]; await name(p, "Fern & Kettle 茶"); seen.push(await up(p)); await p.click("#st-hero"); await p.keyboard.type(box); await p.waitForTimeout(1200); seen.push(await up(p)); ok(seen.join() === "hidden,hidden,visible", `${who}: a sign can be sent once a name stands on it, not before and not while it's written`, seen.join());
    // a phone's own share sheet, or the link on the clipboard
    if (w < 700) await p.evaluate(() => { navigator.share = x => { window.sent = x; return Promise.resolve(); }; }); await p.click("#sgS"); await p.waitForTimeout(150); const x = await p.evaluate(async () => window.sent || { url: await navigator.clipboard.readText(), said: document.getElementById("sgS").textContent }), link = new URL(x.url);
    ok(link.pathname === (path.includes("hant") ? "/zh-hant" : "/") && !link.search && new URLSearchParams(link.hash.slice(1)).get("n") === "Fern & Kettle 茶" && new URLSearchParams(link.hash.slice(1)).get("q") === box && (w < 700 ? x.text.endsWith(line) && x.text.startsWith("Fern & Kettle 茶") : /copied|已複製/.test(x.said)), `${who}: the link holds the name and the line, all of it after the #`, JSON.stringify(x)); await done(p, `sent from ${who}`);
    const q = await open(path, 390, 844); await name(q, "Mine"); await q.goto(BASE + link.pathname + "?xmas=0" + link.hash); await q.waitForFunction(() => window.placettaLate === "done"); await q.waitForTimeout(1600); const c = await first(q), kept = () => q.evaluate(() => localStorage.getItem("placetta-sign"));
    ok(c.sign === "Fern & Kettle 茶" && c.inside && c.mark === "F" && c.line === line && /13/.test(c.what) && await q.inputValue("#st-hero") === box && await up(q) === "visible", `${who}: whoever opens it finds that shop open, and what it takes there`, JSON.stringify(c)); ok(await kept() === "Mine" && !q.sent.some(r => /Fern|Kettle/i.test(r)), `${who}: it takes no name's place and goes to nobody`, await kept());
    await q.reload(); await q.waitForFunction(() => window.placettaLate === "done"); await q.waitForTimeout(500); const again = (await first(q)).sign; await name(q, "Ours"); ok(again === "Fern & Kettle 茶" && !new URL(q.url()).hash && await kept() === "Ours", `${who}: it's still there after a reload, and gives way to a name of their own`, JSON.stringify([again, q.url(), await kept()])); await done(q, `opened from ${who}`);
  }
  const p = await open("/index.html", 1280, 800); for (const bad of ["#n=%E0%A4%A", "#n=<img src=x onerror=alert(1)>", "#n=", "#n=" + "x".repeat(300)]) { await p.goto("about:blank"); await p.goto(BASE + "/?xmas=0" + bad); await p.waitForFunction(() => window.placettaLate === "done"); await p.waitForTimeout(250); } const a = await first(p); ok(a.inside && a.sign.length === 40 && await p.evaluate(() => !document.querySelector("#sgL *")), "a link with a broken, marked-up, empty or endless name is only ever letters on a sign", JSON.stringify(a)); await done(p, "odd links");
}
{ // the film: a phone's in the phone's place, the laptop's in the laptop's, and any other never shown
  const look = p => p.evaluate(() => { const v = document.getElementById("hVid"), r = v.getBoundingClientRect(); return [v.classList.contains("on"), v.videoWidth, v.videoHeight, +(r.width / r.height).toFixed(2)].join(); }), film = async (w, h, wrong) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700 }), p = await c.newPage(); p.errs = []; p.on("pageerror", e => p.errs.push(String(e))); if (wrong) { const old = readFileSync(join(SITE, "media/street.webm")); await p.route(/street-m\.(mp4|webm)/, r => r.fulfill({ contentType: "video/webm", body: old })); }
    await p.goto(BASE + "/?xmas=0"); await p.waitForFunction(() => window.placettaLate === "done" && document.getElementById("hVid").currentTime > .2, null, { timeout: 20000 }); await p.waitForTimeout(200); return p; };
  const p = await film(390, 844), a = await look(p); await p.setViewportSize({ width: 844, height: 390 }); await p.waitForFunction(() => document.getElementById("hVid").videoWidth === 1600 && document.getElementById("hVid").currentTime > .2, null, { timeout: 20000 }).catch(() => 0); await p.waitForTimeout(200); const c = await look(p); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForFunction(() => document.getElementById("hVid").videoWidth === 1088 && document.getElementById("hVid").currentTime > .2, null, { timeout: 20000 }).catch(() => 0); await p.waitForTimeout(200); const d = await look(p);
  ok(a === "true,1088,800,1.36" && c === "true,1600,900,1.78" && d === a, "a phone plays the phone's film where it was cut from, the whole one on its side, and its own again upright", JSON.stringify([a, c, d])); await done(p, "the film");
  const q = await film(390, 844, true), x = await look(q); ok(x === "false,1600,900,1.36", "a film of another shape than its place is never shown: the street stands still instead", x); await done(q, "another film");
}
{ // before the script has run, without one, and with less motion
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await c.newPage(); p.errs = []; p.on("pageerror", e => p.errs.push(String(e))); let go; const gate = new Promise(r => { go = r; }); await p.route(/landing\.js/, async r => { await gate; await r.continue(); }); await p.route(/\.(mp4|webm)(\?|$)/, r => r.abort());
  await p.goto(BASE + "/?xmas=0", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(500); await p.click("#sgI"); await p.keyboard.type("Early Bird"); go(); await p.waitForFunction(() => window.placettaLate === "done", null, { timeout: 15000 }); await p.waitForTimeout(500); const a = await first(p); ok(a.sign === "Early Bird" && a.at === "sgI", "a name written before the page's script was here goes up when it comes", JSON.stringify(a)); await done(p, "written early");
  const n = await open("/index.html", 1280, 800, { js: false }), t = await n.evaluate?.(() => 1).catch(() => 0); const shot = await n.locator("#top h1").innerText(); ok(/open in every city/.test(shot) && await n.locator('#drVisa[href="/visas"]').count() === 1 && await n.locator('#drFda[href="/fda-renewal"]').count() === 1 && /by Dec 31/.test(await n.locator("#drLeft").innerText()), "without scripts the headline stands and both doors lead somewhere, the date in words", `${t} ${shot}`); await n.context().close();
  const m = await open("/index.html", 1280, 800, { calm: true }), s = await first(m); ok(s.dark === 0 && s.glow === 1 && await m.evaluate(() => !document.getAnimations().some(x => /^sg/.test(x.animationName || "") && x.playState === "running")), "with less motion asked for it opens lit, and nothing blinks", JSON.stringify(s)); await done(m, "less motion");
  // lights that come on in jumps: never more than three a second, whoever is looking
  const css = readFileSync(join(SITE, "landing.css"), "utf8"), dips = n => { const f = new RegExp(`@keyframes ${n}\\{((?:[^{}]*\\{[^{}]*\\})*)\\}`).exec(css)[1], v = [...f.matchAll(/([\d.,% ]+)\{opacity:([\d.]+)/g)].flatMap(x => x[1].split(",").map(q => [parseFloat(q), +x[2]])).sort((x, y) => x[0] - y[0]).map(x => x[1]); let k = 0; for (let i = 1; i < v.length; i++) if (Math.abs(v[i] - v[i - 1]) > .1 && (i < 2 || Math.sign(v[i] - v[i - 1]) !== Math.sign(v[i - 1] - v[i - 2]))) k++; return k / 2; };
  ok(["sgShop", "sgSign", "sgLetter"].every(n => dips(n) <= 3), `the lights flash at most three times as they come on (${["sgShop", "sgSign", "sgLetter"].map(dips).join(", ")})`);
}
// in letters set wider than this machine's, down to the smallest phones: nothing leaves the window, no door's words take a
// second line, and the box shows its whole question (2026-12-24)
for (const path of ["/index.html", "/zh.html"]) for (const w of [320, 344, 375, 768, 1024, 1160, 1280]) for (const wide of [0, .4]) {
  const p = await open(path, w, 800, { calm: true }); if (wide) await p.addStyleTag({ content: `#top :is(a,button,li,p,input)*,#top :is(a,button,li,p,input){letter-spacing:${wide}px!important}` }); await p.waitForTimeout(80);
  const off = await p.evaluate(() => { const o = []; for (const e of document.querySelectorAll("#top :is(#sgH,.sg-p,.sg-q,.sg-a b,.sg-a small,.sg-t li,#sgF button,#sgB)")) { if (!e.getClientRects().length) continue; const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); if (q.left < 6 || q.right > innerWidth - 6) o.push(`${e.textContent.trim().slice(0, 24)} leaves the window`); if (e.matches(".sg-a *,#sgF button") && q.height > parseFloat(getComputedStyle(e).fontSize) * 2) o.push(`${e.textContent.trim()} is on two lines`); }
    const i = document.getElementById("st-hero"), s = document.createElement("span"), c = getComputedStyle(i), ph = getComputedStyle(i, "::placeholder"); s.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${ph.font};letter-spacing:${ph.letterSpacing}`; s.textContent = i.placeholder; document.body.append(s); const room = i.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); if (s.offsetWidth > room) o.push(`the question is cut: ${s.offsetWidth} in ${room}`); s.remove(); return o; });
  ok(!off.length, `${path} at ${w}${wide ? ", wider letters" : ""}: every word has its room`, [...new Set(off)].join(" | ")); await p.context().close();
}
{ // the last order, then after it
  const late = new Date(Date.parse(FDA.ordersUntil) + 60000).toISOString(), last = new Date(Date.parse(FDA.ordersUntil) - 3600000).toISOString();
  const p = await open("/index.html", 1280, 800, { now: last }), a = await first(p); ok(/FDA renewal/.test(a.fda) && a.left.startsWith(`$${FDA.usd}`) && await p.getAttribute("#drFda", "href") === "/fda-renewal", `the FDA's door is open an hour before the last order (${a.left})`); await done(p, "the last hour");
  // the renewal is over, and whoever missed it has somewhere to go: the same door, to the registration
  const q = await open("/index.html", 1280, 800, { now: late }), c = await first(q); ok(/FDA registration/.test(c.fda) && c.left === `$${REG.usd}`, "after the last order its door says registration, and that page's price", c.fda);
  await Promise.all([q.waitForURL(/\/fda-registration$/, { timeout: 8000 }), q.click("#drFda")]); ok(/get registered with the FDA/i.test(await q.innerText("h1")), "and it leads there"); await done(q, "after the last order");
  const z = await open("/zh.html", 1280, 800, { now: late }); ok(/FDA 注册/.test(await z.innerText("#drFda")) && await z.getAttribute("#drFda", "href") === "/zh/fda-registration", "in Chinese too", await z.innerText("#drFda")); await done(z, "after the last order, in Chinese");
  const v = await open("/index.html", 390, 844); await Promise.all([v.waitForURL(/\/visas$/, { timeout: 8000 }), v.click("#drVisa")]); await done(v, "the visa's door");
}

/* 2. the wall, on the landing page and on /why */
const wall = p => p.evaluate(() => { const r = document.querySelector("[data-wall]"), $ = s => r.querySelector(s); return { title: $("[data-f=title]").innerText, quote: $("[data-f=quote]").innerText, read: $("[data-f=read]").href, found: $("[data-found]").innerText, store: $("[data-store]").hidden ? "" : $("[data-store]").innerText.replace(/\s+/g, " "), go: $("[data-store] a").getAttribute("href"), n: +r.dataset.n }; });
const reach = async p => { for (let i = 0; i < 2; i++) { await p.evaluate(() => { const r = document.querySelector("[data-wall]").getBoundingClientRect(); scrollTo(0, scrollY + r.top - 20); }); await p.waitForTimeout(700); } };
const counts = plan("wall.json"), seattle = plan("seattle.json").g["coffee-shop"];
for (const [path, w, h, ask, name] of [["/index.html", 1440, 900, "coffee shop in Seattle", "the landing, a laptop"], ["/index.html", 390, 844, "coffee shop in Seattle", "the landing, a phone"], ["/zh.html", 390, 844, "西雅图咖啡店", "the landing, a phone, in Chinese"], ["/why.html", 1280, 800, "coffee shop in Seattle", "/why, a laptop"], ["/why.html", 1024, 768, "coffee shop in Seattle", "/why, a tablet on its side"], ["/zh/why.html", 1280, 800, "西雅图咖啡店", "/why, in Chinese"], ["/zh-hant/why.html", 390, 844, "西雅圖咖啡店", "/why, a phone, in Traditional Chinese"]]) {
  const p = await open(path, w, h); await reach(p);
  const a = await wall(p); ok(a.n === counts.n && a.quote.length > 10 && /^https:\/\//.test(a.read), `${name}: the first sheet is there, with the agency's sentence and its page`, JSON.stringify(a));
  await p.fill("[data-find]", ask); await p.waitForTimeout(1300); const s = await wall(p);
  ok(s.store.includes(String(seattle.f.length)) && s.go === "/start?for=" + encodeURIComponent("coffee shop in Seattle"), `${name}: a store and a city keep that store's ${seattle.f.length} forms, and the button carries it to the pay page`, JSON.stringify(s));
  const long = plan(path.includes("zh") ? "wall-zh.json" : "wall-en.json").rows.map(r => r[5]).sort((x, y) => y.length - x.length).slice(0, 3), cut = await p.evaluate(long => { const b = document.querySelector("[data-f=fee]"), was = b.textContent, bad = long.filter(t => { b.textContent = t; const r = document.createRange(); r.selectNodeContents(b); return b.scrollWidth > b.clientWidth + 1 || r.getBoundingClientRect().right > document.querySelector("[data-f=how]").getBoundingClientRect().left && r.bottom > document.querySelector("[data-f=how]").getBoundingClientRect().top; }); b.textContent = was; return bad; }, long); ok(!cut.length, `${name}: the longest fee is never cut (${long[0]})`, cut.join(", "));
  await p.fill("[data-find]", "zzqx"); await p.waitForTimeout(700); const none = await wall(p); ok(!none.store && none.found.length > 6 && !/\d/.test(none.found), `${name}: a word no form holds is answered in words`, none.found);
  await p.fill("[data-find]", ""); await p.waitForTimeout(500); await p.click('[data-band-b="0"]'); await p.waitForTimeout(700);
  const fed = await p.evaluate(() => [document.querySelector('[data-band-b="0"]').getAttribute("aria-pressed"), document.querySelector("[data-sheet]").dataset.band]); ok(fed.join() === "true,0", `${name}: a color keeps its own forms and shows one of them`, fed.join());
  ok((await over(p)) <= 0, `${name}: nothing is wider than the window`, await over(p));
  if (path.includes("hant")) { const t = await p.evaluate(() => [document.documentElement.lang, document.querySelector("header").innerText + document.querySelector("footer").innerText + document.querySelector("[data-sheet]").innerText]); ok(t[0] === "zh-Hant" && !/[运户価价页隐条申务签证见问题录获计划办张规费]/.test(t[1].replace(/简|申/g, "")), `${name}: Traditional from header to footer`, t[1].replace(/\s+/g, " ").slice(0, 300)); }
  await done(p, name);
}
{ // a store's forms are found on the wall by their ids: by their words, a maker in Los Angeles was shown Orange County's air permit
  const rows = plan("wall-en.json").rows, id = new Set(rows.map(r => r[0])), words = new Set(rows.map(r => r[1] + "|" + r[2])), off = []; let n = 0;
  for (const c of plan("index.json").cities) for (const f of plan(c[0] + ".json").f) { n++; if (words.has(f[0] + "|" + f[2]) !== id.has(f[6].i)) off.push(`${c[0]}: ${f[6].i}`); }
  ok(n > 2000 && !off.length, `every form of every city's plan that the wall holds is found there by its id (${n.toLocaleString("en")} looked up)`, off.slice(0, 5).join(", "));
}
{ // a word finds forms by what's written on them
  const p = await open("/why.html", 1280, 800); await reach(p); await p.fill("[data-find]", "liquor"); await p.waitForTimeout(700); const s = await wall(p); ok(+s.found.replace(/\D/g, "") >= 5, `"liquor" finds forms (${s.found})`, s.found); await done(p, "a word");
}

/* 3. whose turn it is */
{
  const p = await open("/why.html", 1280, 800); await reach(p); await p.waitForTimeout(4200); const first = await wall(p); await p.waitForTimeout(5200); const later = await wall(p);
  ok(first.title !== later.title, "untouched, it turns to the next form by itself", first.title);
  const box = await p.locator("[data-wall-box] canvas").boundingBox(); await p.mouse.move(box.x + 200, box.y + 200); await p.mouse.move(box.x + 210, box.y + 210); await p.waitForTimeout(400); const mine = await wall(p); await p.mouse.move(5, 300); await p.waitForTimeout(9000); const still = await wall(p);
  ok(mine.title === still.title, "once a person has looked, the sheet stays on what they chose", `${mine.title} then ${still.title}`); await done(p, "a person's look");
  const q = await open("/why.html", 1280, 800, { calm: true }); await reach(q); const x = await wall(q); await q.waitForTimeout(7000); const y = await wall(q); ok(x.title === y.title, "with less motion asked for, it never turns by itself", `${x.title} then ${y.title}`); await done(q, "less motion");
}
/* 5. the sheet: an agency's own form, filled in (site/landing.js PAPER_DRAW, scripts/seo/papers.mts) */
{ const r = spawnSync(process.execPath, ["scripts/seo/papers.mjs", "--check"], { cwd: ROOT, encoding: "utf8" }), said = (r.stdout || "").split("\n").filter(l => /FAIL|sheets draw/.test(l)).join(" | "); ok(r.status === 0, `the website's sheets hold the product's own answers (${said})`, said + (r.stderr || "").slice(-300)); }
const drawn = id => JSON.parse(readFileSync(join(SITE, "img/paper", id + ".json"), "utf8")), sheetOf = (p, sel = "#pap") => p.evaluate(sel => { const f = document.querySelector(sel), im = f.querySelector("img"), s = f.querySelector(".pap-s").getBoundingClientRect(), F = f.querySelector(".pap-w").getBoundingClientRect(), K = f.closest(".ft-s")?.getBoundingClientRect(), C = f.querySelector("figcaption").getBoundingClientRect();
  return { id: f.dataset.id, shown: !!F.width, pic: im.complete && im.naturalWidth > 0, alt: im.alt, says: f.querySelector("figcaption span").innerText, n: f.querySelectorAll(".pap-i>:is(i,b)").length, mine: [...f.querySelectorAll(".pap-i>.me")].map(e => e.textContent), ex: f.querySelectorAll(".ex").length, seat: !K || (C.top - K.top >= 12 && F.left - K.left >= 12 && K.right - F.right >= 12 && F.bottom > K.bottom && F.top < K.bottom - 200),
    cut: [...f.querySelectorAll(".pap-i>i")].filter(e => { const c = getComputedStyle(e).clipPath, m = /inset\(([^)]*)\)/.exec(c); if (!m) return false; const v = m[1].split(/\s+/).map(parseFloat); return (v[1] ?? v[0]) > .01; }).map(e => e.textContent), out: [...f.querySelectorAll(".pap-i>i")].filter(e => e.getBoundingClientRect().right > s.right + 1).map(e => e.textContent),
    faint: [...f.querySelectorAll(".pap-i>*")].filter(e => +getComputedStyle(e).opacity < .35).length }; }, sel);
const seen = async (p, ms = 4600) => { await p.evaluate(() => { const r = document.querySelector(".ft-pap").getBoundingClientRect(); scrollTo(0, scrollY + r.top - 90); }); await p.waitForTimeout(ms); };
for (const [path, w, h, who] of [["/index.html", 1440, 900, "a laptop"], ["/index.html", 1024, 768, "a tablet on its side"], ["/index.html", 768, 1024, "a tablet"], ["/index.html", 390, 844, "a phone"], ["/index.html", 320, 640, "a small phone"], ["/zh.html", 1280, 800, "a laptop, in Chinese"], ["/zh-hant.html", 375, 812, "a phone, in Traditional Chinese"]]) {
  const p = await open(path, w, h), one = drawn("lac-health-permit"), before = await sheetOf(p); await seen(p); const s = await sheetOf(p);
  ok(before.cut.length > 10, `${who}: the form waits to be written until it's seen`, before.cut.length);
  ok(s.shown && s.pic && s.id === "lac-health-permit" && s.n === one.on.length && s.alt.length > 10 && s.ex === 0, `${who}: an agency's form, all ${one.on.length} answers on it`, JSON.stringify(s));
  ok(!s.cut.length && !s.out.length && !s.faint, `${who}: once written, every answer is whole`, JSON.stringify([s.cut, s.out, s.faint])); ok(s.seat, `${who}: it comes up out of its picture's lower edge, its caption clear of the top`, JSON.stringify(s));
  ok((await over(p)) <= 0, `${who}: nothing is wider than the window with it`, await over(p)); await done(p, `${who}, the sheet`);
}
{ // the visitor's own words, from the box and from the sign
  const p = await open("/index.html", 1280, 800), idx = plan("index.json"); await seen(p, 300);
  for (const [typed, id, mine, city, kind] of [["Luna Coffee in Seattle", "sea-business-license", ["Luna Coffee", "Seattle", "WA"], "seattle", "coffee-shop"], ["Happy Lamb Hot Pot, Irvine", "oc-health-permit", ["Happy Lamb Hot Pot", "Irvine", "CA"], "irvine", "hot-pot-restaurant"], ["hot pot in Houston", "hou-food-dealer", ["Your store's name", "Houston, TX"], "houston", "hot-pot-restaurant"],
    ["Chinese restaurant in Queens", "ny-dol-100", ["Your store's name"], "new-york-city", "restaurant"], ["nail salon in Los Angeles", "irs-ss4", ["Your store's name", "Los Angeles, CA"], "los-angeles", "nail-salon"], ["Bright Dental in Denver", "irs-ss4", ["Bright Dental", "Denver, CO"], "", ""]]) {
    await p.fill("#st-hero", typed); await seen(p, 2300); const s = await sheetOf(p), n = city ? plan(city + ".json").g[kind].f.length : 0;
    ok(s.id === id && s.mine.length && s.mine.every(x => mine.includes(x)) && mine.every(x => s.mine.includes(x)) && s.ex > 0 && s.n === drawn(id).on.length, `"${typed}" turns it to ${id}, with their words in ink and the example's lighter`, JSON.stringify(s));
    ok(n ? s.says.includes(String(n)) : !/\d/.test(s.says), n ? `  and says it is one of ${n} filings, as the plan does` : "  and claims no count it hasn't made", s.says); ok(!s.cut.length && !s.out.length, "  with nothing cut", JSON.stringify([s.cut, s.out]));
  }
  await p.fill("#st-hero", "<img src=x onerror=alert(1)> in Seattle"); await p.waitForTimeout(1200); ok(await p.evaluate(() => !document.querySelector("#pap .pap-i img,#sgL img,#sgP img")), "what a visitor types is written as words, never as markup");
  await p.fill("#st-hero", ""); await p.waitForTimeout(1600); const back = await sheetOf(p); ok(back.id === "lac-health-permit" && back.ex === 0 && !back.mine.length, "an empty box brings the example back", JSON.stringify(back));
  await p.fill("#sgI", "Moonleaf Tea"); await p.fill("#st-hero", "restaurant in Houston"); await p.waitForTimeout(2000); const both = await sheetOf(p); ok(both.id === "hou-food-dealer" && both.mine.includes("Moonleaf Tea"), "the brand on the sign is on the city's own form", JSON.stringify(both.mine));
  await p.fill("#sgI", "清欢茶舍"); await p.waitForTimeout(1200); const cn = await sheetOf(p); ok(!cn.mine.some(x => /清/.test(x)), "a name an American form can't take isn't written on one", JSON.stringify(cn.mine));
  const js = readFileSync(join(SITE, "landing.js"), "utf8"), of = new Function("mnIdx", `const PAPER_CITY = ${cutDecl(js, "PAPER_CITY").code}, PAPER_STATE = ${cutDecl(js, "PAPER_STATE").code}, PAPER_ANY = ${cutDecl(js, "PAPER_ANY").code}; ${/^const paperOf = .*$/m.exec(js)[0]} return paperOf;`)(idx), names = new Function(`return ${cutDecl(js, "PAPERS").code}`)();
  const us = idx.cities.filter(c => c[5] === "United States"), kinds = ["", ...idx.kinds.map(k => k[0])], none = us.flatMap(c => kinds.filter(k => { const id = of(c, k); return !(names[id] && names[id][0] && names[id][1] && existsSync(join(SITE, "img/paper", id + ".webp"))); }).map(k => `${c[0]} ${k}`));
  ok(us.length > 40 && !none.length && idx.cities.filter(c => c[5] !== "United States").every(c => !of(c, "restaurant")), `each of the ${us.length} cities in the United States has a form of its own agencies to turn to, and no city abroad borrows one`, none.slice(0, 5).join(", "));
  const food = us.filter(c => kinds.filter(k => k && idx.kinds.find(x => x[0] === k)[3] !== "food").some(k => /health|food|dbpr|fulton|snhd|sf-dph/.test(of(c, k)))); ok(!food.length, "and no business that serves no food is shown a food permit", food.map(c => c[0]).join(", ")); ok(idx.kinds.length > 10, "the plans' own list of businesses was read"); await done(p, "the visitor's own words");
}
{ // less motion
  const p = await open("/index.html", 1280, 800, { calm: true }), s = await sheetOf(p); ok(!s.cut.length && !s.faint && s.n > 30, "with less motion asked for, the form is there already filled in", JSON.stringify(s)); await done(p, "less motion, the sheet");
}
{ // the investors' page: the same form, and the two numbers its own test wrote
  const said = JSON.parse(readFileSync(join(ROOT, "scripts/seo/forms-count.json"), "utf8")), pdfs = readdirSync(join(ROOT, "public/forms")).filter(f => f.endsWith(".pdf")).length;
  for (const path of ["/why.html", "/zh/why.html", "/zh-hant/why.html"]) { const p = await open(path, 1280, 800), t = await p.innerText(".wy-done"); ok(t.includes(String(said.forms)) && t.includes(said.answers.toLocaleString("en-US")) && said.forms <= pdfs, `${path}: says ${said.forms} forms and ${said.answers} answers, the last full run's own`, t);
    await p.evaluate(() => document.getElementById("whyPap").scrollIntoView({ block: "center" })); await p.waitForTimeout(5200); const s = await sheetOf(p, "#whyPap"); ok(s.pic && !s.cut.length && !s.faint, `${path}: the form is written as it's reached`, JSON.stringify(s)); await done(p, `${path}, the form`); }
}
/* 6. widths */
for (const path of ["/why.html", "/zh/why.html"]) for (const w of [320, 375, 768, 1024, 1280, 1600]) { const p = await open(path, w, 800, { calm: true }); const o = await over(p); ok(o <= 0, `${path} fits ${w} px`, o + " px over"); await p.context().close(); }
console.log(`\ntest:doors: ${pass} passed, ${fail} failed`); await b.close(); server.close(); process.exit(fail ? 1 : 0);
