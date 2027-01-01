#!/usr/bin/env node
/* npm run test:tea: the opening plan on the landing page (Qinghuan Teahouse) goes at a person's pace, on any screen.

   Why (the founder, 2026-12-24: "make qinghuan teahouse scroll on landing page animation slower on mobile and laptop"):
   the shop was built permit by permit as the page scrolled, and all eight went by inside 340px, two fifths of one screen.
   One flick of a trackpad and it was finished before anyone read the first line. Now the card stands still on the screen
   while the plan runs (site/landing.js, "tea house"; .sp-stage and .sp-pin in site/landing.css), each permit has room of
   its own, and however fast the page is thrown, no permit is on the screen for less than about a third of a second.

   This holds it to that, on a phone, a tablet and two laptops, in English and Chinese:
     1. the card holds still from the first permit to the last, and every permit has at least 80px of scrolling to itself;
     2. thrown from top to bottom in one go, the plan takes its time, permit by permit, and ends on the open shop;
     3. scrolled back, it runs back; a stone on the path leads to its own permit; Play runs it, and a scroll takes over;
     4. the card is the same height from the first frame to the last, so nothing under it moves, also on a narrow phone
        and where the device's own font is wider than the one here (on CI's machine a permit in Chinese took a line more);
     5. the end is the end: arriving there from anywhere, at any frame rate, the shop opens;
     6. with less motion asked for, nothing is held and nothing runs by itself.
   Served from site/ here; nothing leaves the machine. Exits 1 on any failure.
   Playwright: $PLAYWRIGHT, then the project's, then the filer's playwright-core. */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site");
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png" };
const server = createServer((q, r) => { const f = join(SITE, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
let pass = 0, fail = 0; const ok = (c, m, more = "") => { c ? pass++ : fail++; console.log((c ? "ok   " : "FAIL ") + m + (c || !more ? "" : "  -> " + more)); };
const open = async (w, h, path, calm, css) => {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700, reducedMotion: calm ? "reduce" : "no-preference" })).newPage(); p.errs = [];
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 160)));
  await p.route(/\.(mp4|webm)(\?|$)|supabase\.co|googletag/, (r) => r.abort());
  if (css) await p.route(/\/(index|zh)\.html/, async (r) => { const f = await r.fetch(); await r.fulfill({ response: f, body: (await f.text()).replace("</head>", `<style>${css}</style></head>`) }); });
  await p.goto(BASE + path + "?xmas=0"); await p.waitForFunction(() => document.querySelectorAll("#thPath li").length > 3, null, { timeout: 15000 }); await p.waitForTimeout(700);
  // the home page's six parts above are worked out once somebody moves (site/touch.js); whoever has come this far has moved, and what follows is measured from where things then are
  await p.evaluate(() => document.querySelectorAll("[data-touch]").forEach(e => e.classList.add("laid")));
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.__at = () => { const s = document.querySelector("#how .sp-stage"), k = s.querySelector(".sp-pin"), r = s.getBoundingClientRect(); return { y: scrollY, top: scrollY + r.top, stage: s.offsetHeight, pin: k.offsetHeight, at: Math.round(k.getBoundingClientRect().top * 10) / 10, n: document.querySelectorAll("#thPath li").length, on: document.querySelectorAll("#thPath li.on").length, sticky: getComputedStyle(k).position }; }; });
  return p;
};
const at = (p) => p.evaluate(() => window.__at());
// the plan has caught up with the page: the same permit for longer than one takes (.8 s)
const settle = async (p, max = 14000) => { let last = -1, since = Date.now(); const t0 = since; while (Date.now() - t0 < max) { const a = await at(p); if (a.on !== last) { last = a.on; since = Date.now(); } else if (Date.now() - since > 1500) return a; await p.waitForTimeout(60); } return at(p); };

for (const [w, h, path, name] of [[390, 740, "/index.html", "a phone"], [390, 740, "/zh.html", "a phone, in Chinese"], [768, 1024, "/index.html", "a tablet"], [1280, 720, "/index.html", "a laptop"], [1440, 900, "/zh.html", "a larger laptop, in Chinese"]]) {
  const p = await open(w, h, path), a = await at(p), run = a.stage - a.pin, each = run * .9 / a.n;
  ok(a.sticky === "sticky" && each >= 80 && run >= h * .75, `${name}: the card is held for ${Math.round(run)}px, ${Math.round(each)}px a permit`, JSON.stringify(a));
  // 1 and 4: still, and one height, from the first permit to the last
  const first = a.top - (await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector("#how .sp-pin")).top))), tops = [], tall = [], seen = [];
  for (let k = 0; k <= 10; k++) { await p.evaluate((y) => scrollTo(0, y), first + 4 + (run - 8) * k / 10); await p.waitForTimeout(k ? 260 : 900); const s = await at(p); tops.push(s.at); tall.push(s.pin); seen.push(s.on); }
  ok(Math.max(...tops) - Math.min(...tops) <= 1, `${name}: it stands still on the screen all the way through`, tops.join(" "));
  ok(Math.max(...tall) - Math.min(...tall) <= 1, `${name}: it is one height from first to last`, tall.join(" "));
  const end = await settle(p); ok(end.on === end.n && seen.every((x, i) => !i || x >= seen[i - 1]), `${name}: the permits come in order and end on the open shop`, seen.join(" ") + " then " + end.on);
  // 3a: back up, and it runs back
  await p.evaluate((y) => scrollTo(0, y), first - 40); const back = await settle(p); ok(back.on === 0, `${name}: scrolled back, the plan runs back to the start`, String(back.on));
  // 2: thrown past in one go
  const got = await p.evaluate(({ y }) => new Promise((done) => { const t0 = performance.now(), marks = []; let last = document.querySelectorAll("#thPath li.on").length; scrollTo(0, y);
    const tick = () => { const n = document.querySelectorAll("#thPath li.on").length, t = performance.now() - t0; if (n !== last) { marks.push([n, Math.round(t), n - last]); last = n; } if (n >= document.querySelectorAll("#thPath li").length || t > 15000) done(marks); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); }), { y: first + run - 4 });
  const gaps = got.slice(1).map((m, i) => m[1] - got[i][1]);
  ok(got.length === a.n && got.every((m) => m[2] === 1) && Math.min(...gaps) >= 280 && got.at(-1)[1] >= 2600 && got.at(-1)[1] <= 9000, `${name}: thrown past in one go, every permit is still seen, the shortest for ${Math.min(...gaps)} ms, the whole plan in ${(got.at(-1)[1] / 1000).toFixed(1)} s`, JSON.stringify(got));
  // 3b: a stone leads to its own permit
  await p.evaluate(() => document.querySelector('#thPath button[data-k="3"]').click()); await p.waitForTimeout(1400); const s4 = await settle(p);
  ok(s4.on === 4 && Math.abs(s4.at - tops[5]) <= 1, `${name}: the fourth stone leads to the fourth permit, with the card still in place`, JSON.stringify(s4));
  // 3c: Play runs it by itself, and a hand on the page takes over
  await p.evaluate((y) => scrollTo(0, y), first + 30); await settle(p); await p.click("#vPlay"); await p.waitForTimeout(3400); const p1 = await at(p);
  await p.evaluate((y) => scrollTo(0, y), first + run * .9 * .8); const p2 = await settle(p);
  ok(p1.on >= 1 && p1.on <= 3 && Math.round(p2.on) >= 5, `${name}: Play runs it at its own pace, and a scroll takes over`, p1.on + " then " + p2.on);
  ok(!p.errs.length, `${name}: no script error`, p.errs.join(" | "));
  if (w < 700) { const bar = await p.evaluate(({ y }) => { scrollTo(0, y); return new Promise((r) => setTimeout(() => r(document.getElementById("mbar").classList.contains("show")), 500)); }, { y: first + run / 2 }); ok(!bar, `${name}: the price bar stays out of the held card's way`); }
  await p.context().close();
}
// 4 again, where the words take more room
for (const [w, h, path, wide, name] of [[320, 660, "/index.html", 0, "320 wide"], [320, 660, "/zh.html", 0, "320 wide, in Chinese"], [360, 740, "/zh.html", 0, "360 wide, in Chinese"], [390, 740, "/index.html", .04, "390 wide, in a wider font"], [390, 740, "/zh.html", .06, "390 wide, in Chinese, in a wider font"], [390, 740, "/zh.html", .12, "390 wide, in Chinese, in a much wider font"], [768, 1024, "/zh.html", .12, "a tablet, in Chinese, in a wider font"]]) {
  const p = await open(w, h, path, false, wide && `#thApp .tea-say p{letter-spacing:${wide}em!important}`), a = await at(p), run = a.stage - a.pin, from = a.top - (await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector("#how .sp-pin")).top))), tall = [], said = new Set();
  for (let k = 0; k <= 24; k++) { await p.evaluate((y) => scrollTo(0, y), from + 4 + (run - 8) * k / 24); await p.waitForTimeout(k ? 420 : 900); tall.push((await at(p)).pin); said.add(await p.evaluate(() => document.getElementById("thSay").innerText)); }
  ok(run > 400 && said.size >= 12 && Math.max(...tall) - Math.min(...tall) <= 1, `${name}: one height through ${said.size} of the 17 things she says`, [...new Set(tall)].join(" "));
  await p.context().close();
}
// 5: 200 arrivals at the end, on a clock of our own, at 30 to 144 frames a second. One in ten stopped a five-hundredth
// short of the eighth permit at 60, one in five at 120, and the shop stayed shut (2026-12-24)
{
  const p = await open(1280, 720, "/index.html"), a = await at(p), run = a.stage - a.pin, first = a.top - (await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector("#how .sp-pin")).top)));
  const r = await p.evaluate(async ({ first, run }) => {
    let q = [], t = performance.now(); window.requestAnimationFrame = (f) => q.push(f); window.cancelAnimationFrame = () => {};
    const on = () => document.querySelectorAll("#thPath li.on").length, wait = () => new Promise((r) => setTimeout(r, 34));
    // the page hears of a scroll on the browser's own next frame, which on a busy machine comes later than 34 ms: wait for that, not for a time
    const to = (y) => new Promise((r) => { if (Math.abs(scrollY - y) < 1) { r(); return; } addEventListener("scroll", () => r(), { once: true }); setTimeout(r, 5000); scrollTo(0, y); });
    const play = (ms) => { let n = on(), same = 0; for (let i = 0; i < 3000 && same < 1600; i++) { t += ms; const f = q; q = []; f.forEach((x) => x(t)); const m = on(); same = m === n ? same + ms : 0; n = m; } return n; };
    await to(first + run * .3); for (let k = 0; k < 100 && !play(16); k++) await wait();   // the card is on the screen and the page has seen that it is
    const ends = [], rates = [1000 / 30, 1000 / 60, 1000 / 75, 1000 / 90, 1000 / 120, 1000 / 144];
    for (let i = 0; i < 200; i++) { const ms = rates[i % rates.length]; await to(first + run * .9 * (.55 + .4 * ((i * .618) % 1))); const m = play(ms); await to(first + run - 4); ends.push([m, play(ms), Math.round(1000 / ms)]); }
    return ends;
  }, { first, run });
  const shut = r.filter((x) => x[1] !== 8);
  ok(r.length === 200 && !shut.length && r.every((x) => x[0] >= 3 && x[0] < 8), `the end is the end: ${r.length} arrivals at 30 to 144 frames a second, the shop open after every one`, `${shut.length} stayed shut: ${JSON.stringify(shut.slice(0, 6))}; from ${Math.min(...r.map((x) => x[0]))} to ${Math.max(...r.map((x) => x[0]))}`);
  ok(!p.errs.length, "the end is the end: no script error", p.errs.join(" | ")); await p.context().close();
}
for (const [w, h] of [[390, 740], [1280, 720]]) {
  const p = await open(w, h, "/index.html", true), a = await at(p);
  ok(a.stage - a.pin <= 1 || a.sticky !== "sticky", `${w} wide, less motion asked for: nothing is held on the screen`, JSON.stringify(a));
  const n0 = (await at(p)).on; await p.evaluate((y) => scrollTo(0, y), a.top - 60); await p.waitForTimeout(1500); const n1 = (await at(p)).on; await p.waitForTimeout(1500); const n2 = (await at(p)).on;
  ok(n1 === n2, `${w} wide, less motion asked for: nothing runs by itself`, [n0, n1, n2].join(" "));
  await p.context().close();
}
console.log(`\ntest:tea: ${pass} passed, ${fail} failed`); await b.close(); server.close(); process.exit(fail ? 1 : 0);
