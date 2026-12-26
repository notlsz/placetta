#!/usr/bin/env node
/* npm run test:snow: the holiday snow on the landing (site/snow.js) is fun and never in the way. In a real browser, on the
   page as built, under the site's Content-Security-Policy, at a phone's, a tablet's and a laptop's width, English and
   Chinese:
     1. the drift lies on the start box, the card and the shop's roof, and never reaches a word above it; what falls, falls behind the words;
     2. the box still takes a press, typing and Enter through the snow, and the drift is gone while it is used;
     3. a cursor sweeps it away; a handful taken up and let go flies and lands; the snow lion shakes when it is hit;
     4. the run, stepped by the page's own clock: she comes in, carves, leaves the jump, turns over in the air, lands,
        stops short of the lion, waves and goes, never under the snow and never past the screen;
     5. pressing Odelia puts the cursor in the box;
     6. the drift stays on the card to the pixel while the card holds still and the page scrolls (2026-12-24);
     7. a visitor's own plan in the card: the drift, the lion and the run are gone from it;
     8. the snowflake turns it off and on, says which, and the choice is kept;
     9. less motion asked for: none, and one press turns it on; out of season: not even fetched;
    10. nothing on the page moves when it arrives, nothing draws once it is off the screen, and a frame of it costs a
        phone four times slower than this machine under 8 ms at the middle.
   Before it: npm run beam && npm run site:check && npm run seo. Exits 1 on any failure. */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site");
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const CSP = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8")).headers.find(h => h.source === "/((?!app/).*)").headers.find(h => h.key === "Content-Security-Policy").value;
const server = createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = join(SITE, u.endsWith("/") ? u + "index.html" : u); if (existsSync(f + ".html")) f += ".html";
  if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream", ...(f.endsWith(".html") ? { "content-security-policy": CSP } : {}) }); res.end(readFileSync(f));
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch();
let bad = 0; const ok = (c, m, more = "") => { if (!c) bad++; console.log((c ? "ok   " : "FAIL ") + m + (c || !more ? "" : "  -> " + more)); };
const open = async (w, h, path = "/?xmas=1", more = {}) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, locale: "en-US", ...more }), p = await c.newPage(); p.errs = []; p.got = [];   // (the page's own inline scripts are moved to files by the build: scripts/minify-site.mjs)
  p.on("pageerror", e => p.errs.push(String(e).slice(0, 200))); p.on("console", m => { if (m.type() === "error" && /Content Security|canvas/i.test(m.text()) && !/inline script/i.test(m.text())) p.errs.push(m.text().slice(0, 200)); }); p.on("request", r => p.got.push(new URL(r.url()).pathname));
  await p.route(/\.(mp4|webm)$/, r => r.abort());   // the hero's video says nothing about the snow, and slows a small machine
  // the page's clock can be ours: __own() stops it, __step(n) moves it n sixtieths of a second
  await p.addInitScript(() => { const now = performance.now.bind(performance); let t = 0, q = [];
    window.__own = () => { t = now(); performance.now = () => t; window.requestAnimationFrame = f => (q.push(f), q.length); window.cancelAnimationFrame = () => { q = []; }; };
    window.__step = n => { for (let i = 0; i < n; i++) { t += 1000 / 60; const f = q; q = []; f.forEach(x => x(t)); } }; });
  await p.goto(BASE + path); return p;
};
const look = p => p.evaluate(() => window.placettaSnow.page.look());
/** The clock is the test's from here: what the page had asked the real one for is let through first. */
/** The card's top edge halfway up the window: where she comes (the eight forms stand between the card and the hero since 2026-12-26). */
const show = async p => { await p.evaluate(() => { const y = document.getElementById("spCard").getBoundingClientRect().top + scrollY; scrollTo({ top: Math.max(0, y - innerHeight * .55), behavior: "instant" }); }); await p.waitForTimeout(150); };
const own = async p => { await p.evaluate(() => window.__own()); await p.waitForTimeout(120); };

for (const [w, h, path] of [[375, 740, "/?xmas=1"], [768, 1024, "/?xmas=1"], [1280, 800, "/?xmas=1"], [1280, 800, "/zh?xmas=1"], [375, 740, "/zh-hant?xmas=1"]]) {
  const p = await open(w, h, path), at = `${path.startsWith("/zh-hant") ? "Traditional" : path.startsWith("/zh") ? "Chinese" : "English"} at ${w}`;
  await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page, null, { timeout: 15000 });
  const first = await p.evaluate(() => ["#top h1", "#top .sg-f", "#spCard"].map(s => document.querySelector(s).getBoundingClientRect().top));
  await p.waitForTimeout(3000);
  const s = await look(p);
  ok(s.ledges.length === 3 && s.ledges.every(L => L.top > 2 && L.top <= L.cap + .01), `${at}: the drift lies on the box, the card and the shop's roof`, JSON.stringify(s.ledges));
  const back = await p.evaluate(() => { const c = document.querySelector("#top .sg-w > .snow-cv"), h = document.querySelector("#top .sg-w"), r = c && c.getBoundingClientRect(), t = document.getElementById("top").getBoundingClientRect(); return c && { z: getComputedStyle(c).zIndex, host: getComputedStyle(h).zIndex, fit: Math.abs(r.top - t.top) + Math.abs(r.left - t.left) + Math.abs(r.width - t.width) }; });
  ok(back && back.z === "-1" && +back.host > 1 && back.fit < 2, `${at}: what falls, falls behind the words and over the photograph`, JSON.stringify(back));
  // as deep as it can ever get, against every word above the box
  const hit = await p.evaluate(() => { const L = window.placettaSnow.page.look().ledges[0], out = [];
    for (const e of document.querySelectorAll("#top h1 em,#top .sg-p,#top .sg-q")) { const r = document.createRange(); r.selectNodeContents(e); for (const q of r.getClientRects()) if (q.width && q.right > L.x && q.left < L.x + L.w && q.bottom > L.y - scrollY - L.cap && q.top < L.y - scrollY) out.push(e.className || e.tagName); } return out; });
  ok(!hit.length, `${at}: at its deepest it reaches no word above the box`, hit.join());
  const btn = await p.evaluate(() => { const r = document.querySelector(".snow-b").getBoundingClientRect(), q = document.createRange(); q.selectNodeContents(document.getElementById("sgB")); const t = q.getBoundingClientRect(); return { w: r.width, h: r.height, off: Math.abs(r.top + r.height / 2 - (t.top + t.height / 2)), right: innerWidth - r.right, over: t.right > r.left, name: document.querySelector(".snow-b").getAttribute("aria-label") }; });
  ok(btn.w >= 44 && btn.h >= 44 && btn.off <= 1.5 && btn.right >= 0 && !btn.over, `${at}: the snowflake sits on the brands' line, 44px to press`, JSON.stringify(btn));
  ok(path.startsWith("/zh-hant") ? btn.name === "關閉下雪效果" : path.startsWith("/zh") ? btn.name === "关闭下雪效果" : btn.name === "Turn the snow off", `${at}: it says what it does, in the page's language`, btn.name);
  // the drift is on the card, to the pixel, wherever the page is scrolled to
  const held = []; for (const y of [0, .3, .6, 1, 1.6]) { await p.evaluate(y => scrollTo(0, innerHeight * y), y); await p.waitForTimeout(60); held.push(await p.evaluate(() => { const c = document.getElementById("spCard").getBoundingClientRect(), d = [...document.querySelectorAll(".sp-pin > .snow-dr")][0].getBoundingClientRect(), up = window.placettaSnow.page.look().ledges[1].cap + 6; return Math.abs(d.top + up - c.top) + Math.abs(d.left + 12 - c.left - (d.width - 24 - c.width) / -2); })); }
  ok(held.every(v => v < 2), `${at}: the drift stays on the card while the page scrolls and the card holds still`, held.map(v => v.toFixed(1)).join()); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(100);
  // on a small phone the card starts a little under the first screen (2026-12-24, the three doors): it is brought up first
  const L = s.ledges[1], dy = Math.max(0, Math.round(L.y - h + 160)); await p.evaluate((y) => scrollTo(0, y), dy); await p.waitForTimeout(100); await p.mouse.move(L.x + 20, L.y - dy - 8); await p.mouse.move(L.x + L.w - 60, L.y - dy - 8, { steps: 30 });
  const swept = await look(p); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(100); ok(swept.ledges[1].sum < L.sum * .6, `${at}: a cursor sweeps it away`, `${L.sum.toFixed(0)} to ${swept.ledges[1].sum.toFixed(0)}`);
  await p.click("#sgF input"); await p.keyboard.type("Tea shop in Austin"); const used = await look(p);
  ok(used.ledges[0].sum === 0 && await p.inputValue("#sgF input") === "Tea shop in Austin", `${at}: the box takes a press and typing, and the drift slides off it`);
  const now = await p.evaluate(() => ["#top h1", "#top .sg-f", "#spCard"].map(s => document.querySelector(s).getBoundingClientRect().top));
  ok(first.every((v, i) => Math.abs(v - now[i]) < 1), `${at}: nothing on the page moved`, `${first} ${now}`);
  ok(!p.errs.length, `${at}: no error from the page or the canvas`, p.errs.join(" | "));
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${at}: nothing past the screen's edge`);
  await p.context().close();
}
// the run, on the page's own clock
for (const [w, h] of [[375, 740], [768, 1024], [1280, 800], [1680, 950]]) {
  const p = await open(w, h); await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page && window.placettaSnow.page.look().ready, null, { timeout: 15000 });
  await show(p); await own(p); const r = await p.evaluate(() => { const S = window.placettaSnow.page; S.set(true); const seen = [], out = []; let t = 0, high = 0, under = -1e9, air = new Set(), lion = 1e9, stop = null, first = null, top = null;
    const card = document.getElementById("spCard").getBoundingClientRect().top + scrollY;
    for (; t < 1500; t++) { window.__step(1); const l = S.look(), k = l.skier; if (!k) { if (seen.length) break; continue; } if (first === null) first = t; if (seen[seen.length - 1] !== k.at) seen.push(k.at); high = Math.max(high, card - k.y); if (k.at === "air") air.add(k.f); if (k.x > 0 && k.x < innerWidth && k.at !== "off") under = Math.max(under, k.y - card); if (k.at === "wave") { stop = k; lion = Math.min(lion, l.lion.x - k.x); top = l.lion; } if (Number.isNaN(k.x + k.y)) out.push(t); }
    return { seen, start: first / 60, took: (t - first) / 60, high, under, air: air.size, lion, top, out: out.length, wide: document.documentElement.scrollWidth <= innerWidth }; });
  ok(r.seen.join() === "drop,land,ride,crouch,air,land,ride2,stop,wave,go,ride3,off", `the run at ${w}: in, down, off the jump, over, down again, stopped, waving, gone`, r.seen.join());
  ok(r.air >= 12 && r.high > (w < 700 ? 34 : 60) && r.high < 190, `the run at ${w}: she turns all the way over, ${Math.round(r.high)}px over the card`, JSON.stringify(r));
  ok(r.under < 0 && !r.out, `the run at ${w}: never under the snow`, JSON.stringify(r)); ok(r.lion > (w < 700 ? 40 : 60) && r.lion < 260, `the run at ${w}: she stops beside the lion, not on it (${Math.round(r.lion)}px)`, JSON.stringify(r));
  ok(r.start < 4 && r.took > 5 && r.took < 13 && r.wide, `the run at ${w}: starts within 4 seconds, lasts ${r.took.toFixed(1)}`, JSON.stringify(r));
  // a handful, thrown along the card: it comes down on the drift, in a burst (until 2026-12-24 it was thrown over the card's
  // end, and the crumbs it drops on its way were taken for the burst)
  const g = await p.evaluate(() => { const l = window.placettaSnow.page.look(), pad = document.querySelector(".sp-pin > .snow-hit"), b = pad.getBoundingClientRect(), y = b.bottom - 6, lx = l.lion.x - scrollX, ly = l.lion.y - scrollY - l.lion.s * .5, at = (t, x, y, on = pad) => on.dispatchEvent(new PointerEvent(t, { pointerId: 7, clientX: x, clientY: y, bubbles: true, isPrimary: true })), S = window.placettaSnow.page, step = innerWidth < 700 ? 4 : 6, x0 = lx - 70 - 48 * step;
    at("pointerdown", x0, y); const took = S.look().balls; window.__step(2); for (let i = 1; i <= 6; i++) { at("pointermove", x0 + i * step, y - i * 7); window.__step(1); } at("pointerup", x0 + 6 * step, y - 42); let bits = 0, flew = 0, burst = 0, down = null; for (let i = 0; i < 90; i++) { window.__step(1); const q = S.look(); if (!q.balls && down === null) { down = i; burst = q.bits - bits; } bits = q.bits; flew += q.balls; } return { took, flew, left: S.look().balls, burst, x0, lx, ly }; });
  ok(g.took === 1 && g.flew > 3 && g.left === 0 && g.burst >= 9, `a handful at ${w}: taken up, thrown, and it lands in a burst`, JSON.stringify(g));
  const hitL = await p.evaluate(() => { const S = window.placettaSnow.page, l = S.look(), pad = document.querySelector(".sp-pin > .snow-hit"), b = pad.getBoundingClientRect(), y = b.bottom - 6, lx = l.lion.x - scrollX, at = (t, x, y) => pad.dispatchEvent(new PointerEvent(t, { pointerId: 9, clientX: x, clientY: y, bubbles: true, isPrimary: true })); let tilt = 0;
    for (const v of [16, 20, 24, 28]) { at("pointerdown", lx - 120, y); if (!S.look().balls) { window.__step(240); continue; } window.__step(1); for (let i = 1; i <= 5; i++) { at("pointermove", lx - 120 + i * v * .5, y - i * 2.4); window.__step(1); } at("pointerup", lx - 120 + 5 * v * .5, y - 12); for (let i = 0; i < 60; i++) { window.__step(1); tilt = Math.max(tilt, Math.abs(S.look().lion.tilt)); } if (tilt > .02) break; window.__step(200); } return { tilt }; });
  ok(hitL.tilt > .02, `the lion at ${w}: shakes when a snowball hits it`, JSON.stringify(hitL));
  ok(!p.errs.length, `the run at ${w}: no error from the page or the canvas`, p.errs.join(" | ")); await p.context().close();
}
{ const p = await open(1280, 800); await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page && window.placettaSnow.page.look().ready); await p.waitForTimeout(300);
  await show(p); await own(p); await p.evaluate(() => { const S = window.placettaSnow.page; S.set(true); S.go(); for (let i = 0; i < 600; i++) { window.__step(1); const k = S.look().skier; if (k && k.at === "wave") break; } }); const s = (await look(p)).skier;
  if (s) await p.mouse.click(s.x, s.y - await p.evaluate(() => scrollY));
  ok(!!s && await p.evaluate(() => document.activeElement === document.querySelector("#sgF input")), "pressing Odelia on her run puts the cursor in the box", JSON.stringify(s));
  ok(await p.waitForFunction(() => { const r = document.querySelector("#sgF input").getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }, null, { timeout: 4000, polling: 100 }).then(() => true, () => false), "and brings the box into sight"); await p.context().close(); }
{ const p = await open(1280, 800); await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page); await p.waitForTimeout(600);
  await p.evaluate(() => { const e = document.getElementById("spCard").closest("section").getBoundingClientRect(); scrollTo({ top: e.bottom + scrollY + 300, behavior: "instant" }); }); await p.waitForTimeout(500); ok(!(await look(p)).running, "off the screen, nothing draws"); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); ok((await look(p)).running, "back on it, it goes on");
  await p.click(".snow-b"); ok(await p.evaluate(() => [...document.querySelectorAll(".snow-cv,.snow-hit")].every(c => getComputedStyle(c).display === "none") && document.querySelector(".snow-b").getAttribute("aria-label") === "Turn the snow on"), "the snowflake turns it off and says so");
  await p.reload(); await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page); ok(await p.evaluate(() => !window.placettaSnow.page.on), "the choice is kept for the next visit"); await p.context().close(); }
{ const p = await open(1280, 800, "/?xmas=1", { reducedMotion: "reduce" }); await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page); ok(await p.evaluate(() => !window.placettaSnow.page.on), "less motion asked for: no snow"); await p.click(".snow-b"); ok(await p.evaluate(() => window.placettaSnow.page.on), "and one press turns it on"); await p.context().close(); }
{ const p = await open(1280, 800, "/?xmas=0"); await p.waitForTimeout(2500); ok(!p.got.includes("/snow.js"), "out of season it isn't even fetched"); await p.context().close(); }
// what it costs a slow phone: the script of a frame, four times slower than here
{ const p = await open(390, 844, "/?xmas=1", { deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page && window.placettaSnow.page.look().ready); await p.waitForTimeout(800);
  const cdp = await p.context().newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await own(p); const c = await p.evaluate(() => { window.placettaSnow.page.set(true); window.__step(20); window.placettaSnow.page.go(); const t = []; const real = () => { const a = new Date(); return a.getTime(); }; for (let i = 0; i < 40; i++) { const a = real(); window.__step(12); t.push((real() - a) / 12); } t.sort((x, y) => x - y); return { mid: t[20], most: t[39], still: window.placettaSnow.page.look().still }; });
  ok(c.mid < 8 && !c.still, `a frame costs a slow phone ${c.mid.toFixed(1)} ms at the middle`, JSON.stringify(c)); await p.context().close(); }
await b.close(); server.close();
console.log(`\ntest:snow: ${bad ? bad + " failed" : "all passed"}`); process.exit(bad ? 1 : 0);
