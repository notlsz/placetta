#!/usr/bin/env node
/* Draws the card a link to /permission-ontology shows (1200x630, site/media/og-ontology.jpg, and -zh and -hant): the page's own figure,
   from the page itself, with its name beside it. Run after the figure, the first answer or the name changes:
   npm run seo && node scripts/seo/og-ontology.mjs     Playwright: $PLAYWRIGHT, then the project's. */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
const SITE = join(resolve(new URL("../..", import.meta.url).pathname), "site"), mark = readFileSync(join(SITE, "favicon.svg"), "utf8").replace(/<\?xml[^>]*>/, "");
const m = await import(process.env.PLAYWRIGHT || "playwright"), { chromium } = m.chromium ? m : m.default, TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = createServer((q, r) => { let f = join(SITE, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (existsSync(f + ".html")) f += ".html"; if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise(r => server.listen(0, "127.0.0.1", r)); const BASE = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
for (const [path, file, size] of [["/permission-ontology", "og-ontology", 80], ["/zh/permission-ontology", "og-ontology-zh", 88], ["/zh-hant/permission-ontology", "og-ontology-hant", 88]]) {
  const p = await b.newPage({ viewport: { width: 1280, height: 630 }, reducedMotion: "reduce" }); await p.route(u => !u.href.startsWith(BASE), r => r.abort()); await p.goto(BASE + path, { waitUntil: "load" });
  await p.evaluate(({ mark, size }) => {
    const s = document.createElement("style"); s.textContent = `html,body{margin:0;overflow:hidden}.og{position:fixed;inset:0 auto auto 0;z-index:99999;width:1200px;height:630px;overflow:hidden;background:#EEF2F7}.og .l{position:absolute;left:64px;top:56px;display:flex;align-items:center;gap:12px;font:500 30px/1 Inter,sans-serif;letter-spacing:-.5px;color:#0E131A}.og .l svg{width:30px;height:30px}.gv.og h1{position:absolute;left:64px;top:214px;width:430px;font-size:${size}px!important;line-height:1.02}.gv.og .on-fig{position:absolute;left:492px;top:-2px;width:724px;max-width:none;margin:0}.gv.og .on-tag{font-size:15px;line-height:20px}.gv.og .on-tag small{display:none}.gv.og .on-tag[data-tag="3"]{bottom:6px}`;
    const og = document.createElement("div"); og.className = "gv og"; og.innerHTML = `<div class="l">${mark}placetta</div>`; og.append(document.querySelector(".on-say h1"), document.querySelector(".on-fig")); og.querySelector(".on-fig").classList.remove("go", "up"); document.body.append(s, og);
  }, { mark, size });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); writeFileSync(join(SITE, "media", file + ".jpg"), await p.screenshot({ type: "jpeg", quality: 90, clip: { x: 0, y: 0, width: 1200, height: 630 } })); console.log("og:", `site/media/${file}.jpg`); await p.close();
}
await b.close(); server.close();
