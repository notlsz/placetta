#!/usr/bin/env node
/* npm run test:snow: the holiday snow on the landing (site/snow.js) is fun and never in the way. In a real browser, on the
   page as built, under the site's Content-Security-Policy, at a phone's, a tablet's and a laptop's width, English and
   Chinese:
     1. the drift lies on the start box, the card and the shop's roof, and never reaches a word above it; what falls, falls behind the words;
     2. the box still takes a press, typing and Enter through the snow, and the drift is gone while it is used;
     3. a cursor sweeps it away; a handful pulled up and let go flies and lands; the snow lion shakes when it is hit; a hand along the snow
        heaps it, and the snow it moved is still there;
     4. the run, stepped by the page's own clock: she comes in, rides, leaves the lip, turns over in the air, lands, stops short of the lion,
        waves and goes, never under the snow, never past the screen, and never into what stands over the card; and as a game: a press brings
        her, holding tucks her, letting go sends her up, a press in the air turns her once more, landing it counts, landing it badly
        sits her down and she goes on, and left alone she goes back to her own run;
     5. pressing Odelia puts the cursor in the box;
     6. the drift stays on the card to the pixel while the card holds still and the page scrolls (2026-12-24);
     7. a visitor's own plan in the card: the drift, the lion and the run are gone from it;
     8. the snowflake turns it off and on, says which, and the choice is kept;
     9. less motion asked for: none, and one press turns it on; out of season: not even fetched;
    10. nothing on the page moves when it arrives, nothing draws once it is off the screen, and a frame of it costs a
        phone four times slower than this machine under 8 ms at the middle.
   Before it: npm run beam && npm run site:check && npm run seo. Exits 1 on any failure. */
import { createHash } from "node:crypto";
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
  // the page's clock can be ours: __own() stops it, __step(n) moves it n sixtieths of a second, or n frames of a slower screen
  await p.addInitScript(() => { const now = performance.now.bind(performance); let t = 0, q = [];
    window.__own = () => { t = now(); performance.now = () => t; window.requestAnimationFrame = f => (q.push(f), q.length); window.cancelAnimationFrame = () => { q = []; }; };
    window.__step = (n, hz = 60) => { for (let i = 0; i < n; i++) { t += 1000 / hz; const f = q; q = []; f.forEach(x => x(t)); } }; });
  // the home page's six parts above the card are worked out once somebody moves (site/touch.js); whoever sees the card has moved, and what follows is measured from where things then are
  await p.goto(BASE + path); await p.evaluate(() => document.querySelectorAll("[data-touch]").forEach(e => e.classList.add("laid"))); return p;
};
{ // a new script on a picture a browser kept would draw half a hat (docs/LESSONS.md, 2026-12-27): the file is named by what is in it, and holds what the code reads
  const js = readFileSync(join(SITE, "snow.js"), "utf8"), name = js.match(/\/img\/snow\/run-([0-9a-f]{6})\.webp/) || [], F = JSON.parse(js.match(/\/\*F\*\/(.*?)\/\*\*\//)[1]), f = join(SITE, name[0] || "none"), is = existsSync(f) ? readFileSync(f) : null;
  const size = is && await (async () => { const c = await b.newContext(), p = await c.newPage(); await p.goto(BASE + "/img/snow/"); const s = await p.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); return [i.naturalWidth, i.naturalHeight]; }, name[0]); await c.close(); return s; })();
  ok(is && createHash("sha256").update(is).digest("hex").slice(0, 6) === name[1] && F.length === 81 && F.every(q => q[0] >= 0 && q[1] >= 0 && q[0] + q[2] <= size[0] && q[1] + q[3] <= size[1]), "her pictures are the ones the code was written for, all 81 whole", JSON.stringify([name[0], size, F.length])); ok(is && is.length < 420e3, `and light enough: ${is ? Math.round(is.length / 1024) : 0} KB`); }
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
  const held = []; for (const y of [0, .3, .6, 1, 1.6]) { await p.evaluate(y => scrollTo(0, innerHeight * y), y); await p.waitForTimeout(60); held.push(await p.evaluate(() => { const c = document.getElementById("spCard").getBoundingClientRect(), d = [...document.querySelectorAll(".sp-pin > .snow-dr")][0].getBoundingClientRect(), up = window.placettaSnow.page.look().ledges[1].up; return Math.abs(d.top + up - c.top) + Math.abs(d.left + 12 - c.left - (d.width - 24 - c.width) / -2); })); }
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
/** Her pictures are asked for on the way down to her card (2026-12-27): there, and back. */
const ready = async p => { await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page, null, { timeout: 15000 }); await show(p); await p.waitForFunction(() => window.placettaSnow.page.look().ready, null, { timeout: 15000 }); await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await p.waitForTimeout(150); };
/** In the page: a finger on the snow of the card, at a share of its width (or a distance from the lion), d px over the card's edge. */
const HAND = () => { const S = window.placettaSnow.page, pad = document.querySelector(".sp-pin > .snow-hit"), at = (t, x, y, id) => pad.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x, clientY: y, bubbles: true, isPrimary: true })); window.__hand = { S, at, box: () => pad.getBoundingClientRect(), press(u = .5, id = 5) { const b = pad.getBoundingClientRect(); at("pointerdown", b.left + b.width * u, b.bottom - 6, id); }, let(u = .5, id = 5) { const b = pad.getBoundingClientRect(); at("pointerup", b.left + b.width * u, b.bottom - 6, id); }, until(f, most = 1200) { let i = 0; for (; i < most && !f(S.look()); i++) window.__step(1); return i < most; } }; };
for (const [w, h] of [[375, 740], [768, 1024], [1280, 800], [1680, 950]]) {
  const p = await open(w, h), few = w < 700, K = few ? 18 : 23; await ready(p);
  await show(p); await own(p); await p.evaluate(HAND); const r = await p.evaluate(K => { const S = window.placettaSnow.page; S.set(true); const seen = [], out = []; let t = 0, high = 0, under = -1e9, air = new Set(), lion = 1e9, first = null, turns = 0;
    const card = document.getElementById("spCard").getBoundingClientRect().top + scrollY, free = S.look().free;
    for (; t < 1700; t++) { window.__step(1); const l = S.look(), k = l.skier; if (!k) { if (seen.length) break; continue; } if (first === null) first = t; if (seen[seen.length - 1] !== k.at) seen.push(k.at); high = Math.max(high, card - k.y + K * 2.15); if (k.at === "air") { air.add(k.f); turns = Math.max(turns, k.turns); } if (k.x > 0 && k.x < innerWidth && !/off|in/.test(k.at)) under = Math.max(under, k.y - card); if (k.at === "wave") lion = Math.min(lion, l.lion.x - k.x); if (Number.isNaN(k.x + k.y)) out.push(t); }
    return { seen, start: first / 60, took: (t - first) / 60, high, free, under, air: air.size, turns, lion, out: out.length, wide: document.documentElement.scrollWidth <= innerWidth }; }, K);
  ok(/^in,land,snow(,air,land(,snow)?)+,stop,wave,go,away,off$/.test(r.seen.join()), `the run at ${w}: in, down, along the snow, up off it and down again, stopped, waving, gone`, r.seen.join());
  ok(r.air >= 10 && r.turns >= 1 && r.high > (few ? 60 : 80), `the run at ${w}: she turns over in the air, her hat ${Math.round(r.high)}px over the card`, JSON.stringify(r)); ok(r.high <= r.free + 2, `the run at ${w}: and never into what stands above (${Math.round(r.free)}px free)`, JSON.stringify(r));
  ok(r.under < 0 && !r.out, `the run at ${w}: never under the snow`, JSON.stringify(r)); ok(r.lion > (few ? 40 : 60) && r.lion < 300, `the run at ${w}: she stops beside the lion, not on it (${Math.round(r.lion)}px)`, JSON.stringify(r));
  ok(r.start < 4 && r.took > 4 && r.took < 15 && r.wide, `the run at ${w}: starts within 4 seconds, lasts ${r.took.toFixed(1)}`, JSON.stringify(r));

  // the game: a press brings her; held, she tucks and goes faster; let go, she is in the air; a press there is one more turn; landed, it counts
  const g = await p.evaluate(K => { const H = window.__hand, S = H.S, o = {}, card = document.getElementById("spCard").getBoundingClientRect().top + scrollY; let hat = 0; const see = () => { const k = S.look().skier; if (k) hat = Math.max(hat, card - k.y + K * 2.15); };
    H.press(.4); H.let(.4); window.__step(2); o.came = !!S.look().skier && S.look().skier.play; o.on = H.until(l => l.skier && l.skier.at === "snow"); const v0 = S.look().skier.v; H.press(.4); window.__step(26); o.tuck = S.look().skier.hold; o.f = S.look().skier.f; o.v = S.look().skier.v / v0; H.let(.4); window.__step(2); o.air = S.look().skier.at; o.turns0 = S.look().skier.turns;
    H.press(.4); H.let(.4); o.turns1 = S.look().skier.turns; let n = 0; for (; n < 200 && S.look().skier && S.look().skier.at === "air"; n++) { window.__step(1); see(); } o.down = S.look().skier && S.look().skier.at; o.n = S.look().skier && S.look().skier.n; o.pops = S.look().pops; o.hat = hat; o.free = S.look().free; return o; }, K);
  ok(g.came && g.on, `the game at ${w}: a press on the snow brings her`, JSON.stringify(g)); ok(g.tuck && g.f === 37 && g.air === "air", `the game at ${w}: held she tucks, let go she jumps`, JSON.stringify(g)); ok(g.turns1 === g.turns0 + 1, `the game at ${w}: a press in the air is one more turn`, JSON.stringify(g));
  ok(g.down === "land" && g.n >= 1 && g.pops === 1 || g.down === "fall" && g.n === 0, `the game at ${w}: it is counted when she lands it`, JSON.stringify(g)); ok(g.hat <= g.free + 2, `the game at ${w}: she stays under what stands above, however long the press`, JSON.stringify(g));
  // however many turns are asked of one jump, she never lands on her head: she sits in the snow, and goes on
  const f = await p.evaluate(() => { const H = window.__hand, S = H.S, o = { seen: [] }; H.until(l => l.skier === null || l.skier && l.skier.at === "snow", 2400); if (!S.look().skier) { H.press(.3); H.let(.3); H.until(l => l.skier && l.skier.at === "snow"); } for (let k = 0; k < 6 && !o.seen.includes("fall"); k++) { if (!H.until(l => l.skier && l.skier.at === "snow", 1500)) break; H.press(.3); window.__step(3); H.let(.3); window.__step(12); for (let i = 0; i < 5; i++) { H.press(.3); H.let(.3); } for (let i = 0; i < 220; i++) { window.__step(1); const s = S.look().skier; if (!s) { H.press(.3); H.let(.3); continue; } if (o.seen[o.seen.length - 1] !== s.at) o.seen.push(s.at); if (s.at === "snow" && o.seen.includes("fall")) break; } } o.n = S.look().skier && S.look().skier.n; return o; });
  ok(/fall,land,snow/.test(f.seen.join()) && f.n === 0, `the game at ${w}: too many turns for one jump and she sits in the snow, then goes on`, JSON.stringify(f));
  // left alone, she goes back to her own run, which ends by the lion
  const q = await p.evaluate(() => { const H = window.__hand, S = H.S; const seen = []; for (let i = 0; i < 60 * 60; i++) { window.__step(1); const s = S.look().skier; if (s && !s.play && s.at === "stop") return "stop"; if (!s && i > 60 * 40) return "gone"; } return "never"; }); ok(q !== "never", `the game at ${w}: left alone she goes back to her own run`, q);

  // a hand along the snow heaps it: what it took is still there, and it stands higher where the hand went
  const y = await p.evaluate(() => { const H = window.__hand, S = H.S, b = H.box(), L = () => S.look().ledges[1]; H.until(l => !l.skier, 2400); window.__step(240); const s0 = L().sum, t0 = L().top, y = b.bottom - 6, x0 = b.left + b.width * .30, dx = b.width * .22; H.at("pointerdown", x0, y, 6); for (let i = 1; i <= 24; i++) { H.at("pointermove", x0 + dx * i / 24, y, 6); window.__step(1); } const s1 = L().sum, t1 = L().top; H.at("pointerup", x0 + dx, y, 6); return { s0, s1, t0, t1, balls: S.look().balls }; });
  ok(y.t1 > y.t0 + 3 && y.s1 > y.s0 * .9 && y.balls === 0, `the hand at ${w}: heaps the snow it moves (${Math.round(y.t0)} to ${Math.round(y.t1)}px high)`, JSON.stringify(y));
  // pulled up, it is a snowball: thrown along the card it comes down on the drift, in a burst
  const t = await p.evaluate(() => { const H = window.__hand, S = H.S, b = H.box(), l = S.look(), y = b.bottom - 6, lx = l.lion.x - scrollX, step = innerWidth < 700 ? 4 : 6, x0 = Math.max(b.left + 30, lx - 80 - 40 * step); window.__step(200); H.at("pointerdown", x0, y, 7); window.__step(1); for (let i = 1; i <= 4; i++) { H.at("pointermove", x0, y - i * 22, 7); window.__step(1); } const took = S.look().balls; for (let i = 1; i <= 5; i++) { H.at("pointermove", x0 + i * step, y - 88 - i * 3, 7); window.__step(1); } H.at("pointerup", x0 + 5 * step, y - 103, 7); let bits = 0, flew = 0, burst = 0, down = null; for (let i = 0; i < 120; i++) { window.__step(1); const q = S.look(); if (!q.balls && down === null) { down = i; burst = q.bits - bits; } bits = q.bits; flew += q.balls; } return { took, flew, left: S.look().balls, burst }; });
  ok(t.took === 1 && t.flew > 3 && t.left === 0 && t.burst >= 8, `a handful at ${w}: pulled up, thrown, and it lands in a burst`, JSON.stringify(t));
  const hitL = await p.evaluate(() => { const H = window.__hand, S = H.S; let tilt = 0; for (const v of [5, 6.5, 8, 9.5, 11, 13, 15, 18, 22, 26]) { const b = H.box(), l = S.look(), y = b.bottom - 6, lx = l.lion.x - scrollX, x0 = lx - 130, lift = Math.max(42, l.ledges[1].y - l.lion.y + 30) /* at the lion's chest, however deep it sits by now */; H.at("pointerdown", x0, y, 9); window.__step(1); for (let i = 1; i <= 3; i++) { H.at("pointermove", x0, y - i * lift / 3, 9); window.__step(1); } if (!S.look().balls) { H.at("pointerup", x0, y - lift, 9); window.__step(240); continue; } for (let i = 1; i <= 5; i++) { H.at("pointermove", x0 + i * v, y - lift + i * 1.5, 9); window.__step(1); } H.at("pointerup", x0 + 5 * v, y - lift + 8, 9); for (let i = 0; i < 70; i++) { window.__step(1); tilt = Math.max(tilt, Math.abs(S.look().lion.tilt)); } if (tilt > .02) break; window.__step(200); } return { tilt }; });
  ok(hitL.tilt > .02, `the lion at ${w}: shakes when a snowball hits it`, JSON.stringify(hitL));
  ok(!p.errs.length, `the run at ${w}: no error from the page or the canvas`, p.errs.join(" | ")); await p.context().close();
}
{ const p = await open(1280, 800); await ready(p); await p.waitForTimeout(300);
  await show(p); await own(p); await p.evaluate(() => { const S = window.placettaSnow.page; S.set(true); S.go(); for (let i = 0; i < 1200; i++) { window.__step(1); const k = S.look().skier; if (k && k.at === "wave") { window.__step(20); break; } } }); const s = (await look(p)).skier;
  if (s) await p.mouse.click(s.x, s.y - await p.evaluate(() => scrollY));
  ok(!!s && await p.evaluate(() => document.activeElement === document.querySelector("#sgF input")), "pressing Odelia on her run puts the cursor in the box", JSON.stringify(s));
  ok(await p.waitForFunction(() => { const r = document.querySelector("#sgF input").getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }, null, { timeout: 4000, polling: 100 }).then(() => true, () => false), "and brings the box into sight"); await p.context().close(); }
{ const p = await open(1280, 800); await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page); await p.waitForTimeout(600);
  await p.evaluate(() => { const e = document.getElementById("spCard").closest("section").getBoundingClientRect(); scrollTo({ top: e.bottom + scrollY + 300, behavior: "instant" }); }); /* waited for, not slept for (2026-12-30): with a hundred suites on one machine the page had not heard it was back in sight 300 ms after the scroll */ const until = on => p.waitForFunction(on => window.placettaSnow.page.look().running === on, on, { timeout: 8000, polling: 100 }).catch(() => { /* said below */ });
  await p.waitForTimeout(500); await until(false); ok(!(await look(p)).running, "off the screen, nothing draws"); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); await until(true); ok((await look(p)).running, "back on it, it goes on");
  await p.click(".snow-b"); ok(await p.evaluate(() => [...document.querySelectorAll(".snow-cv,.snow-hit")].every(c => getComputedStyle(c).display === "none") && document.querySelector(".snow-b").getAttribute("aria-label") === "Turn the snow on"), "the snowflake turns it off and says so");
  await p.reload(); await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page); ok(await p.evaluate(() => !window.placettaSnow.page.on), "the choice is kept for the next visit"); await p.context().close(); }
{ const p = await open(1280, 800, "/?xmas=1", { reducedMotion: "reduce" }); await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page); ok(await p.evaluate(() => !window.placettaSnow.page.on), "less motion asked for: no snow"); await p.click(".snow-b"); ok(await p.evaluate(() => window.placettaSnow.page.on), "and one press turns it on"); await p.context().close(); }
{ const p = await open(1280, 800, "/?xmas=0"); await p.waitForTimeout(2500); ok(!p.got.includes("/snow.js"), "out of season it isn't even fetched"); await p.context().close(); }
// a phone saving its battery draws thirty frames a second: the whole run is seen, and the snow goes on. One that can't keep up at all lets her finish, then rests
{ const p = await open(390, 844, "/?xmas=1", { deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await ready(p); await p.waitForTimeout(800); await own(p);
  const run = hz => p.evaluate(hz => { const S = window.placettaSnow.page, seen = []; S.set(true); __step(10, hz); S.go(); for (let i = 0; i < hz * 14; i++) { __step(1, hz); const k = S.look().skier; if (k && seen[seen.length - 1] !== k.at) seen.push(k.at); if (!k && seen.length) break; } const left = S.look(); __step(hz * 3, hz); return { seen, still: left.still, after: S.look().still }; }, hz);
  const thirty = await run(30), eleven = await run(11); ok(/stop,wave,go/.test(thirty.seen.join()) && !thirty.still && !thirty.after, "at thirty frames a second she skis, stops, waves and goes, and the snow goes on", JSON.stringify(thirty)); ok(/stop,wave,go/.test(eleven.seen.join()) && eleven.after, "on a phone that can't keep up she still finishes, and then the snow rests", JSON.stringify(eleven)); await p.context().close(); }
// what it costs a slow phone: the script of a frame, four times slower than here
{ const p = await open(390, 844, "/?xmas=1", { deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await ready(p); await p.waitForTimeout(800);
  const cdp = await p.context().newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await own(p); const c = await p.evaluate(() => { window.placettaSnow.page.set(true); window.__step(20); window.placettaSnow.page.go(); const t = []; const real = () => { const a = new Date(); return a.getTime(); }; for (let i = 0; i < 40; i++) { const a = real(); window.__step(12); t.push((real() - a) / 12); } t.sort((x, y) => x - y); return { mid: t[20], most: t[39], still: window.placettaSnow.page.look().still }; });
  ok(c.mid < 8 && !c.still, `a frame costs a slow phone ${c.mid.toFixed(1)} ms at the middle`, JSON.stringify(c)); await p.context().close(); }
// as the built page names its pictures, each with its content's hash (scripts/fast-site.mjs): the street's photo is asked for once, not again by the snow under its bare name (48 KB more on a phone until 2026-12-27)
{ const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "en-US" }), p = await c.newPage(), got = []; p.on("request", r => { const u = new URL(r.url()); if (/^\/media\/street(-l)?\.webp$/.test(u.pathname)) got.push(u.pathname + u.search); }); await p.route(/\.(mp4|webm)$/, r => r.abort());
  await p.route(BASE + "/?xmas=1", async r => { const f = await r.fetch(); await r.fulfill({ response: f, body: (await f.text()).replace(/media\/street(?:-l)?\.webp/g, "$&?v=1") }); });
  await p.goto(BASE + "/?xmas=1"); await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page); await p.waitForTimeout(1200); ok(got.length && new Set(got).size === 1, "the street's photo has one address: the snow reads the one the page shows", got.join(" ")); /* (asked for twice here, where a routed page keeps no cache) */ await c.close(); }
await b.close(); server.close();
console.log(`\ntest:snow: ${bad ? bad + " failed" : "all passed"}`); process.exit(bad ? 1 : 0);
