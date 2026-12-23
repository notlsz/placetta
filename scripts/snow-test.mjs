#!/usr/bin/env node
/* npm run test:snow: the holiday snow on the landing (site/snow.js) is fun and never in the way. In a real browser, on the
   page as built, under the site's Content-Security-Policy, at a phone's, a tablet's and a laptop's width, English and
   Chinese:
     1. the drift lies on the start box and the card, and never reaches a word above it;
     2. the box still takes a press, typing and Enter through the snow, and the drift is gone while it is used;
     3. a cursor sweeps it away; Odelia sleds by, and pressing her puts the cursor in the box;
     4. the snowflake turns it off and on, says which, and the choice is kept;
     5. less motion asked for: none, and one press turns it on; out of season: not even fetched;
     6. nothing on the page moves when it arrives, and nothing draws once it is off the screen.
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
  await p.goto(BASE + path); return p;
};
const look = p => p.evaluate(() => window.placettaSnow.page.look());

for (const [w, h, path] of [[375, 740, "/?xmas=1"], [768, 1024, "/?xmas=1"], [1280, 800, "/?xmas=1"], [1280, 800, "/zh?xmas=1"], [375, 740, "/zh-hant?xmas=1"]]) {
  const p = await open(w, h, path), at = `${path.startsWith("/zh-hant") ? "Traditional" : path.startsWith("/zh") ? "Chinese" : "English"} at ${w}`;
  await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page, null, { timeout: 15000 });
  const first = await p.evaluate(() => ["#top h1", "#top .starter", "#spCard"].map(s => document.querySelector(s).getBoundingClientRect().top));
  await p.waitForTimeout(3000);
  const s = await look(p);
  ok(s.ledges.length === 2 && s.ledges.every(L => L.top > 2 && L.top <= L.cap + .01), `${at}: the drift lies on the box and the card`, JSON.stringify(s.ledges));
  // as deep as it can ever get, against every word above the box
  const hit = await p.evaluate(() => { const L = window.placettaSnow.page.look().ledges[0], out = [];
    for (const e of document.querySelectorAll("#top h1,#top .hsub,#top .hsubm,#top .htrust")) { const r = document.createRange(); r.selectNodeContents(e); for (const q of r.getClientRects()) if (q.width && q.right > L.x && q.left < L.x + L.w && q.bottom > L.y - scrollY - L.cap && q.top < L.y - scrollY) out.push(e.className || e.tagName); } return out; });
  ok(!hit.length, `${at}: at its deepest it reaches no word above the box`, hit.join());
  const btn = await p.evaluate(() => { const r = document.querySelector(".snow-b").getBoundingClientRect(), q = document.createRange(); q.selectNodeContents(document.querySelector("#top .htrust")); const t = q.getBoundingClientRect(); return { w: r.width, h: r.height, off: Math.abs(r.top + r.height / 2 - (t.top + t.height / 2)), right: innerWidth - r.right, over: t.right > r.left, name: document.querySelector(".snow-b").getAttribute("aria-label") }; });
  ok(btn.w >= 44 && btn.h >= 44 && btn.off <= 1.5 && btn.right >= 0 && !btn.over, `${at}: the snowflake sits on the first line, 44px to press`, JSON.stringify(btn));
  ok(path.startsWith("/zh-hant") ? btn.name === "關閉下雪效果" : path.startsWith("/zh") ? btn.name === "关闭下雪效果" : btn.name === "Turn the snow off", `${at}: it says what it does, in the page's language`, btn.name);
  const L = s.ledges[1]; await p.mouse.move(L.x + 20, L.y - 8); await p.mouse.move(L.x + L.w - 20, L.y - 8, { steps: 30 });
  const swept = await look(p); ok(swept.ledges[1].sum < L.sum * .45, `${at}: a cursor sweeps it away`, `${L.sum.toFixed(0)} to ${swept.ledges[1].sum.toFixed(0)}`);
  await p.click("#top .starter input"); await p.keyboard.type("Tea shop in Austin"); const used = await look(p);
  ok(used.ledges[0].sum === 0 && await p.inputValue("#top .starter input") === "Tea shop in Austin", `${at}: the box takes a press and typing, and the drift slides off it`);
  const now = await p.evaluate(() => ["#top h1", "#top .starter", "#spCard"].map(s => document.querySelector(s).getBoundingClientRect().top));
  ok(first.every((v, i) => Math.abs(v - now[i]) < 1), `${at}: nothing on the page moved`, `${first} ${now}`);
  ok(!p.errs.length, `${at}: no error from the page or the canvas`, p.errs.join(" | "));
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${at}: nothing past the screen's edge`);
  await p.context().close();
}
{ const p = await open(1280, 800); await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page); await p.waitForTimeout(600);
  await p.evaluate(() => window.placettaSnow.page.go()); let s; for (let i = 0; i < 30; i++) { await p.waitForTimeout(120); s = (await look(p)).sled; if (s && s.x > 330) break; }
  if (s) await p.mouse.click(s.x + 12, s.y - 20);
  ok(!!s && await p.evaluate(() => document.activeElement === document.querySelector("#top .starter input")), "pressing Odelia as she sleds by puts the cursor in the box", JSON.stringify(s));
  await p.evaluate(() => scrollTo(0, 3000)); await p.waitForTimeout(500); ok(!(await look(p)).running, "off the screen, nothing draws"); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); ok((await look(p)).running, "back on it, it goes on");
  await p.click(".snow-b"); ok(await p.evaluate(() => getComputedStyle(document.querySelector(".snow-cv")).display === "none" && document.querySelector(".snow-b").getAttribute("aria-label") === "Turn the snow on"), "the snowflake turns it off and says so");
  await p.reload(); await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page); ok(await p.evaluate(() => !window.placettaSnow.page.on), "the choice is kept for the next visit"); await p.context().close(); }
{ const p = await open(1280, 800, "/?xmas=1", { reducedMotion: "reduce" }); await p.waitForFunction(() => window.placettaSnow && window.placettaSnow.page); ok(await p.evaluate(() => !window.placettaSnow.page.on), "less motion asked for: no snow"); await p.click(".snow-b"); ok(await p.evaluate(() => window.placettaSnow.page.on), "and one press turns it on"); await p.context().close(); }
{ const p = await open(1280, 800, "/?xmas=0"); await p.waitForTimeout(2500); ok(!p.got.includes("/snow.js"), "out of season it isn't even fetched"); await p.context().close(); }
await b.close(); server.close();
console.log(`\ntest:snow: ${bad ? bad + " failed" : "all passed"}`); process.exit(bad ? 1 : 0);
