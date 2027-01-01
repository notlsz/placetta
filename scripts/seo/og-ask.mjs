#!/usr/bin/env node
/* Draws the card a link to /ask shows (1200x630, site/media/og-ask.jpg, and -zh and -hant): the page itself, answering one of its own
   examples. Run after the page or its words change:
   npm run where && npm run site:check && npm run seo && node scripts/seo/og-ask.mjs     Playwright: $PLAYWRIGHT, then the project's; CHROMIUM_PATH and CHROMIUM_ARGS for the browser. */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
const SITE = join(resolve(new URL("../..", import.meta.url).pathname), "site"), m = await import(process.env.PLAYWRIGHT || "playwright"), { chromium } = m.chromium ? m : m.default, TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8" };
const server = createServer((q, r) => { let f = join(SITE, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (existsSync(f + ".html")) f += ".html"; if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "Content-Type": TYPES[extname(f)] ?? "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise(r => server.listen(0, "127.0.0.1", r)); const BASE = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: (process.env.CHROMIUM_ARGS || "").split(" ").filter(Boolean) });
for (const [path, file, line, passport] of [["/ask", "og-ask", "Launch a rocket from Cape Canaveral", "en-US"], ["/zh/ask", "og-ask-zh", "在洛杉矶开咖啡店", "zh-CN"], ["/zh-hant/ask", "og-ask-hant", "在洛杉磯開咖啡店", "zh-TW"]]) {
  const c = await b.newContext({ viewport: { width: 1200, height: 630 }, locale: passport }), p = await c.newPage(); await p.route(u => !u.href.startsWith(BASE), r => r.abort());
  // the page's own clock, stepped, so the card is the same every time
  await p.addInitScript(() => { const q = []; window.__film = true; window.__clock = { t: 0, now() { return this.t; }, next(f) { q.push(f); } }; window.__run = ms => { const k = window.__clock, end = k.t + ms; while (k.t < end) { k.t += 1000 / 30; for (const f of q.splice(0)) f(); } }; });
  await p.goto(BASE + path, { waitUntil: "load" }); await p.addStyleTag({ content: "body.ak-b{overflow:hidden}.ak-top nav,.ak-act,.ak-rows,.ak-note,.ak-foot,.ak-every{display:none!important}.ak-top{height:120px!important;padding-left:64px!important}.ak-wm svg{height:34px!important}.ak-in{padding:236px 64px 0!important}.ak-in h1{display:none}.ak-line{max-width:680px!important}.ak-line textarea,.ak-ghost,.ak-say{font-size:74px!important}.ak-line textarea{caret-color:transparent!important}" });
  await p.waitForFunction(() => document.querySelector(".ak-sky canvas.on"), null, { timeout: 60000 }); await p.evaluate(l => { const t = document.querySelector("#ak-line"); t.value = l; t.dispatchEvent(new Event("input", { bubbles: true })); }, line);
  await p.waitForFunction(() => { window.__run(40); return !document.querySelector("[data-say]").hidden; }, null, { timeout: 60000, polling: 60 }); for (let i = 0; i < 30; i++) await p.evaluate(() => window.__run(200)); await p.evaluate(() => document.fonts.ready);
  writeFileSync(join(SITE, "media", file + ".jpg"), await p.screenshot({ type: "jpeg", quality: 88 })); console.log("og:", `site/media/${file}.jpg`); await c.close();
}
await b.close(); server.close();
