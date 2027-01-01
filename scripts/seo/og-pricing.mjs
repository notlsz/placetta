#!/usr/bin/env node
/* Draws the card a link to /pricing shows (1200x630, site/media/og-pricing.jpg, and -zh and -hant): the page's own headline and price beside its city of a hundred
   stores, from the page itself. Run after the headline, the price or the city changes:
   npm run seo && node scripts/seo/og-pricing.mjs     Playwright: $PLAYWRIGHT, then the project's. */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
const SITE = join(resolve(new URL("../..", import.meta.url).pathname), "site"), mark = readFileSync(join(SITE, "favicon.svg"), "utf8").replace(/<\?xml[^>]*>/, "");
const m = await import(process.env.PLAYWRIGHT || "playwright"), { chromium } = m.chromium ? m : m.default, TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = createServer((q, r) => { let f = join(SITE, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (existsSync(f + ".html")) f += ".html"; if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise(r => server.listen(0, "127.0.0.1", r)); const BASE = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
for (const [path, tail, size, wide] of [["/pricing", "", 74, 540], ["/zh/pricing", "-zh", 70, 560], ["/zh-hant/pricing", "-hant", 70, 560]]) {
  const p = await b.newPage({ viewport: { width: 1280, height: 630 }, reducedMotion: "reduce" }); await p.route(u => !u.href.startsWith(BASE), r => r.abort()); await p.goto(BASE + path, { waitUntil: "load" });
  await p.evaluate(({ mark, size, wide }) => {
    const s = document.createElement("style"); s.textContent = `html,body{margin:0;overflow:hidden}.og{position:fixed;inset:0 auto auto 0;z-index:99999;width:1200px;height:630px;overflow:hidden;background:#0C0B0A;color:#fff}.og .l{position:absolute;left:64px;top:56px;display:flex;align-items:center;gap:12px;font:500 30px/1 Inter,sans-serif;letter-spacing:-.5px}.og .l svg{width:30px;height:30px;filter:invert(1) grayscale(1) brightness(3)}.gv.og .pr-hero{position:static;background:none}.gv.og h1{position:absolute;left:64px;top:158px;width:${wide}px;margin:0;font-size:${size}px!important;line-height:1.05;white-space:normal!important}.gv.og .pr-one{position:absolute;left:64px;bottom:56px;margin:0!important;font-size:28px;z-index:2}.gv.og .pr-one b{font-size:76px}.og canvas{position:absolute;left:560px;top:10px;width:660px;height:610px}`;
    const og = document.createElement("div"); og.className = "gv og"; og.innerHTML = `<canvas></canvas><div class="l">${mark}placetta</div><div class="pr-hero"></div>`; og.querySelector(".pr-hero").append(document.querySelector(".pr-hero h1"), document.querySelector(".pr-one")); document.body.append(s, og); window.plCity(og.querySelector("canvas"), { n: 100, mid: [.5, .5], box: [.96, .96] });
  }, { mark, size, wide });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900); writeFileSync(join(SITE, "media", `og-pricing${tail}.jpg`), await p.screenshot({ type: "jpeg", quality: 86, clip: { x: 0, y: 0, width: 1200, height: 630 } })); console.log("og:", `site/media/og-pricing${tail}.jpg`); await p.close();
}
await b.close(); server.close();
