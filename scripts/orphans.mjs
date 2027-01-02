#!/usr/bin/env node
/* npm run test:orphans: no heading on the website leaves its last word alone on a line, no Chinese word is cut, and the foot
   of a page stands under its head.

   Why (2026-12-24): the headline's "of." stood alone on a third line at nearly every laptop's width, and nobody saw it,
   because it fitted at the one width each change was looked at. In Chinese a line can break inside a word, so the price
   read 149 美 over 元, and "比" ended a line away from what it compares. This opens the pages at eleven widths, reads every
   large line of text as it was laid out, and lists the ones whose last line is one short word, or one or two characters.

   node scripts/orphans.mjs [--paths /,/zh.html] [--widths 320,375]     Exits 1 when anything is found.
   The page is served from site/ here. Playwright: $PLAYWRIGHT, then the project's, then the filer's playwright-core. */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site"), arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1].split(",") : d; };
const PATHS = arg("--paths", ["/index.html", "/zh.html", "/zh-hant.html", "/visas.html", "/together.html", "/partners.html", "/pricing.html", "/why.html", "/zh/why.html", "/permission-ontology.html", "/zh/permission-ontology.html", "/franchise.html", "/zh/franchise.html", "/government.html", "/universities.html", "/nonprofits.html", "/door.html", "/zh/door.html", "/inspect.html", "/zh/inspect.html"]), WIDTHS = arg("--widths", ["320", "375", "390", "430", "768", "1024", "1280", "1366", "1440", "1536", "1920"]).map(Number);
/** Left on purpose, with the reason: a name that can't stand anywhere else. */
const FINE = [/^Partnered with \/ (AWS|NVIDIA)\.$/];
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = createServer((q, r) => { const f = join(SITE, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`, launch = () => chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), seen = {}; let b = await launch();
/** A browser that stops answering is no finding, and waiting for it is no check: twice on 2026-12-27 it stood still for twenty minutes, both times beside another. A new one, once. */
async function look(f) { for (let k = 0; ; k++) { let t; try { return await Promise.race([f(b), new Promise((_, no) => { t = setTimeout(() => no(new Error("the browser stopped answering")), 60_000); })]); } catch (e) { if (k || !/stopped answering/.test(e.message)) throw e; console.log("     " + e.message + ": a new one"); b.close().catch(() => undefined); b = await launch(); } finally { clearTimeout(t); } } }
let looked = 0;
for (const path of PATHS) for (const w of WIDTHS) {
  const r = await look(async (b) => { const ctx = await b.newContext({ viewport: { width: w, height: 860 }, reducedMotion: "reduce" }), p = await ctx.newPage();
  await p.route(/\.(mp4|webm|webp|avif|jpg|png)(\?|$)|supabase\.co|googletag/, (r) => r.abort());
  await p.goto(BASE + path, { waitUntil: "load" }); await p.waitForTimeout(500);
  await p.evaluate(async () => { await document.fonts.ready; for (let y = 0; y < document.documentElement.scrollHeight; y += 900) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } });
  const said = await p.evaluate(() => {
    const out = []; let n0 = 0;
    for (const h of document.querySelectorAll("h1,h2,h3,p,b,strong")) {
      const c = getComputedStyle(h), fs = parseFloat(c.fontSize);
      // a sentence with blanks in it is a form (site/book.css): what fills its line is a box to type in, which holds no text to read
      if (h.querySelector("input")) continue;
      if (!h.checkVisibility() || !h.offsetWidth || h.closest("[hidden],.sr,[aria-hidden=true]") || (c.position === "absolute" && h.offsetWidth < 3) || !(/^H[123]$/.test(h.tagName) || fs >= 22)) continue;
      n0++;
      const t = document.createRange(), lines = [], walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());) for (let i = 0; i < n.length; i++) { t.setStart(n, i); t.setEnd(n, i + 1); const q = t.getClientRects()[0]; if (!q || !q.width) continue; const L = lines.find((l) => Math.abs(l.y - q.bottom) < fs * .4); if (L) L.s += n.data[i]; else lines.push({ y: q.bottom, s: n.data[i] }); }
      if (lines.length < 2) continue;
      const last = lines[lines.length - 1].s.trim(), zh = /[\u4e00-\u9fff]/.test(last), alone = zh ? last.replace(/[^\u4e00-\u9fff]/g, "").length <= 2 && !/[A-Za-z]{3}/.test(last) : !/\s/.test(last) && last.length <= 5;
      // a line that ends in one character after a full stop: the next sentence's first, cut off from the rest
      const cut = lines.slice(0, -1).some((l) => /[。！？][\u4e00-\u9fff]$/.test(l.s.trim()));
      if (alone || cut) out.push(lines.map((l) => l.s.trim()).join(" / "));
    }
    return { out, n0 };
  }); await ctx.close(); return said; });
  looked += r.n0;
  for (const s of r.out) if (!FINE.some((f) => f.test(s))) (seen[`${path}  ${s}`] ??= []).push(w);
}
/* The foot of a page stands under its head (2026-12-24): on ten pages the header began 40px in and the footer 144, and the
   language button hung at the window's edge, 336px outside the page on a wide screen; on phones the footer stood 8px in from
   everything above it, and under 376 wide the fourth seal of each row was cut by the edge. So: the footer's first line starts
   where the wordmark does, nothing in it passes the page's margin, and from 1024px the last button ends where the header's does. */
const EDGE_PATHS = arg("--edges", ["/index.html", "/zh.html", "/visas.html", "/together.html", "/partners.html", "/pricing.html", "/customers.html", "/about.html", "/start.html", "/universities.html", ...(existsSync(join(SITE, "guides/index.html")) ? ["/guides/index.html"] : [])]), EDGE_WIDTHS = [320, 360, 390, 768, 1024, 1280, 1512, 1920]; let edges = 0;
for (const path of EDGE_PATHS) for (const w of EDGE_WIDTHS) {
  const m = await look(async (b) => { const ctx = await b.newContext({ viewport: { width: w, height: 860 }, reducedMotion: "reduce" }), p = await ctx.newPage();
  await p.route(/\.(mp4|webm|webp|avif|jpg|png)(\?|$)|supabase\.co|googletag/, (r) => r.abort());
  await p.goto(BASE + path, { waitUntil: "load" }); await p.waitForTimeout(400);
  const said = await p.evaluate(() => {
    const on = (e) => e.checkVisibility() && e.getBoundingClientRect().width > 0, R = (e) => e.getBoundingClientRect(), wide = document.documentElement.clientWidth, foot = [...document.querySelectorAll("footer")].filter(on).pop();
    const head = [...document.querySelectorAll("header a, header button, nav a, nav button")].filter(on).filter((e) => R(e).top < 90), said = foot ? [...foot.querySelectorAll("a, p, button")].filter(on).filter((e) => !e.closest(".fwm") && e.innerText.trim()) : [], own = said.filter((e) => getComputedStyle(e).display !== "inline").map((e) => R(e).left);
    return head.length && said.length ? [Math.min(...head.map((e) => R(e).left)), wide - Math.max(...head.map((e) => R(e).right)), Math.min(...said.map((e) => R(e).left)), Math.min(...said.map((e) => wide - R(e).right)), ...own.filter((x) => x > Math.min(...own) + 1.5 && x < Math.min(...own) + 24)].map((x) => Math.round(x)) : null;
  }); await ctx.close(); return said; });
  edges++;
  if (!m) (seen[`${path}  no header or no footer to measure`] ??= []).push(w);
  else if (m.length > 4) (seen[`${path}  a line of the footer starts ${m[4]} in, the rest ${m[2]}`] ??= []).push(w);
  else if (Math.abs(m[2] - m[0]) > 1 || m[3] < m[0] - 1 || (w >= 1024 && Math.abs(m[3] - m[1]) > 1)) (seen[`${path}  the footer isn't under the header: ${m[0]} and ${m[1]} from the edges, ${m[2]} and ${m[3]} below`] ??= []).push(w);
}
for (const [k, w] of Object.entries(seen)) console.log(`FAIL ${w.join(",")} wide  ${k}`);
console.log(`\ntest:orphans: ${looked} large lines of text read on ${PATHS.length} pages at ${WIDTHS.length} widths, and the head and foot of ${EDGE_PATHS.length} pages at ${EDGE_WIDTHS.length}: ${Object.keys(seen).length} wrong`);
await b.close(); server.close(); process.exit(Object.keys(seen).length || looked < 300 ? 1 : 0);
