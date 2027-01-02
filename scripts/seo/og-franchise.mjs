#!/usr/bin/env node
/* Draws /franchise's pictures, by the page itself: the card its link shows (1200x630, site/media/og-franchise.jpg, and -zh and -hant), and the still its sky
   stands on until the 3D arrives, or for good in a browser without it (site/media/franchise-sky.webp, and -m for a phone). Run after the page, its example or
   the planet changes:
   npm run site:check && npm run seo && node scripts/seo/og-franchise.mjs [og|sky]     Playwright: $PLAYWRIGHT, then the project's; CHROMIUM_PATH and CHROMIUM_ARGS. */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
const SITE = join(resolve(new URL("../..", import.meta.url).pathname), "site"), only = process.argv[2] ?? "", m = await import(process.env.PLAYWRIGHT || "playwright"), { chromium } = m.chromium ? m : m.default, TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8" };
const server = createServer((q, r) => { let f = join(SITE, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (existsSync(f + ".html")) f += ".html"; if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "Content-Type": TYPES[extname(f)] ?? "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise(r => server.listen(0, "127.0.0.1", r)); const BASE = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: (process.env.CHROMIUM_ARGS || "").split(" ").filter(Boolean) });
async function page(path, { width, height, scale = 1, locale = "en-US", phone = false, css = "" }) {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: scale, locale, timezoneId: "America/New_York", ...(phone ? { isMobile: true, hasTouch: true } : {}) }), p = await c.newPage(); await p.route(u => !u.href.startsWith(BASE), r => r.abort());
  // the page's own clock, stepped, so a picture is the same every time
  await p.addInitScript(() => { const q = []; window.__film = true; window.__clock = { t: 1000, now() { return this.t; }, next(f) { q.push(f); } }; window.__run = ms => { const k = window.__clock, end = k.t + ms; while (k.t < end) { k.t += 1000 / 30; for (const f of q.splice(0)) f(); } }; });
  await p.goto(BASE + path, { waitUntil: "load" }); if (css) await p.addStyleTag({ content: css }); await p.waitForFunction(() => document.querySelector(".ro.ready") && document.querySelector(".ro-sky canvas.on"), null, { timeout: 90000 }); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => window.__run(3000)); return { c, p };
}
if (only !== "og") for (const [file, o] of [["franchise-sky", { width: 1600, height: 1000 }], ["franchise-sky-m", { width: 390, height: 844, scale: 2, phone: true }]]) {
  const { c, p } = await page("/franchise", { ...o, css: ".ro-in,.ro-time,.ak-top,.ak-foot,.ro-tags,.ro-stage::before,.ro-stage::after{display:none!important}.ro-sky canvas{transition:none!important}" });
  const shot = (await p.screenshot({ type: "png" })).toString("base64"), webp = await p.evaluate(async ([d, q]) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${d}`)).blob()), k = document.createElement("canvas"); k.width = i.width; k.height = i.height; k.getContext("2d").drawImage(i, 0, 0); return k.toDataURL("image/webp", q).split(",")[1]; }, [shot, .8]).catch(async () => { const s = (await import("sharp")).default; return (await s(Buffer.from(shot, "base64")).webp({ quality: 80 }).toBuffer()).toString("base64"); });
  writeFileSync(join(SITE, "media", file + ".webp"), Buffer.from(webp, "base64")); console.log("still:", `site/media/${file}.webp`, `${Math.round(webp.length * .75 / 1024)} KB`); await c.close();
}
if (only !== "sky") for (const [path, file, locale] of [["/franchise", "og-franchise", "en-US"], ["/zh/franchise", "og-franchise-zh", "zh-CN"], ["/zh-hant/franchise", "og-franchise-hant", "zh-TW"]]) {
  const { c, p } = await page(path, { width: 1200, height: 630, locale, css: "body.ak-b{overflow:hidden}.ak-top nav,.ro-act,.ro-eg,.ro-time,.ak-foot{display:none!important}.ak-top{height:120px!important;padding-left:60px!important}.ak-wm svg{height:34px!important}.ro-stage{height:630px!important;min-height:0!important}.ro-in{left:60px!important;bottom:56px!important;width:760px!important}.ro h1{font-size:92px!important}html[lang^=\"zh\"] .ro h1{font-size:66px!important;white-space:nowrap}.ro-lead{font-size:27px!important;max-width:24em!important}" });
  // the moment the lights are coming on
  await p.evaluate(() => { const D = window.__page.rolled().at.map(t => t.open).sort((a, b) => a - b); window.__page.turn(D[Math.floor(D.length * .62)]); window.__run(2600); });
  writeFileSync(join(SITE, "media", file + ".jpg"), await p.screenshot({ type: "jpeg", quality: 88 })); console.log("og:", `site/media/${file}.jpg`); await c.close();
}
await b.close(); server.close();
