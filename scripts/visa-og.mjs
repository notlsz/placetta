#!/usr/bin/env node
/* The picture a shared link to /visas shows (site/media/og-visas.jpg, 1200 x 630): the page's own first screen with a
   real answer in the pass, taken from the built page, so the card and the page never disagree.

   And the one a link to /together shows (site/media/og-together.jpg): four friends and the place they can all fly to, on
   the page's own globe (site/globe.js). It is what a group chat sees before anyone taps.

   Run by hand after the page's first screen changes (after npm run site:visas && npm run seo):
     PLAYWRIGHT=<playwright/index.mjs> node scripts/visa-og.mjs            the search's
     PLAYWRIGHT=<playwright/index.mjs> node scripts/visa-og.mjs together   the globe's
   It serves site/ on this machine, opens /visas.html?to=VN with no passport chosen, hides what a card has no room for
   (the header, the lead, the shortcuts, the small print), and saves the picture at twice the size, scaled down. */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site");
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, "http://x").pathname), f = join(SITE, u);
  if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); res.end(readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), TOGETHER = process.argv.includes("together"), NAME = TOGETHER ? "og-together.jpg" : "og-visas.jpg";
const page = await (await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2, locale: "en-GB", reducedMotion: "reduce" })).newPage();
await page.route("**/rest/v1/**", (r) => r.abort());
if (TOGETHER) {
  await page.goto(`http://127.0.0.1:${server.address().port}/together.html#with=US.CN.BR.IN`, { waitUntil: "load" });
  await page.waitForSelector("#world-en.wd-on");
  await page.addStyleTag({ content: `.snw,.wd-num,.wd-kinds,.wd-do,.wd-rail,.wd-every,.wd-note,.wd-card,.wd-add,.wd-x,.wd-cc,.wd-who b,.wd-head .gv-sub,.wd-globe::after{display:none!important}
.wd-top{padding:0!important}.wd-top .gv-w{max-width:none!important;padding:0!important}.gv .wd-in{display:block!important;position:relative;height:680px;overflow:clip}
.gv .wd-head{position:absolute;left:64px;top:96px;width:520px;padding:0!important}.gv .wd-head h1{font-size:98px!important;line-height:.98!important}
.gv .wd-people{position:absolute;left:52px;top:392px;margin:0!important;padding:0!important;gap:0!important;overflow:visible!important}.wd-who{width:128px!important;padding:0!important}.wd-face,.wd-face>img:first-child{width:112px!important;height:112px!important}.gv .wd-face .vz-flag{width:38px!important;height:28px!important;border-radius:6px!important}
.wd-globe{position:absolute!important;left:556px;top:-46px;width:760px!important;max-width:none!important;height:760px!important}` });
  await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector('#world-en [data-at="TH"]').click());
} else {
  await page.goto(`http://127.0.0.1:${server.address().port}/visas.html?to=VN`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: `.snw,.vz-lead,.vz-fine,.vz-try,.vz-dep,.vz-on{display:none!important}.vz-hero{padding-top:22px!important}.gv .vz-eye{font-size:17px!important}.gv .vz-hero h1{margin-top:6px!important;font-size:62px!important}
  .vz-sky{margin-top:22px!important;padding-top:26px!important;padding-bottom:60px!important;gap:20px!important}.vz-obj{display:block!important}.vz-plane{top:20px;right:34px;width:112px;height:112px;transform:rotate(8deg)}.vz-bag{left:16px;bottom:30px;width:84px;height:84px;transform:rotate(-8deg)}` });
  await page.evaluate(() => { const s = document.querySelector('article[data-block="en"] [data-from]'); s.value = ""; s.dispatchEvent(new Event("change", { bubbles: true })); });
  await page.waitForTimeout(700);
}
await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(700);
const png = await page.screenshot({ clip: { x: 0, y: 0, width: 1200, height: 630 } });
const jpg = await page.evaluate(async (b64) => {
  const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
  const c = document.createElement("canvas"); c.width = 1200; c.height = 630;
  const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, 1200, 630);
  return c.toDataURL("image/jpeg", 0.88).split(",")[1];
}, png.toString("base64"));
writeFileSync(join(SITE, "media", NAME), Buffer.from(jpg, "base64"));
console.log(`site/media/${NAME}: ${Buffer.from(jpg, "base64").length} bytes`);
await browser.close(); server.close();
