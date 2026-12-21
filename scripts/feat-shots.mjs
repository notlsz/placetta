#!/usr/bin/env node
/* The landing page's pictures of the product (site/img/feat/licenses-*.webp, report-*.webp): taken from the app
   itself, so the picture is the product.

   Why (docs/LESSONS.md, 2026-12-17): the Licenses page was redrawn on Dec 16 and the landing page went on showing a
   picture of it from Dec 7. The founder looked at the landing page and saw the old one. A picture drawn by hand goes
   stale without a sound; one taken by a script, with a check that fails when the screen has changed since, can't.

   Take them (the sample workspace, built and served with unknown /app/ paths opening the app):
     npx vite build --mode sample --outDir /tmp/fit-sample/app && ln -sfn "$PWD/site/fonts" /tmp/fit-sample/fonts
     node scripts/feat-shots.mjs --serve /tmp/fit-sample
   Check them (npm run test:seo does): node scripts/feat-shots.mjs --check
     fails when a file a screen is drawn from has changed since its picture was taken (site/img/feat/shots.json).

   Each picture is 1200 x 750, the size the landing page asks for, taken at 1.25 so the words are large enough to
   read at the size the page shows it. English and Chinese. Playwright: set PLAYWRIGHT to its index.mjs if
   `import("playwright")` can't find it. */
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const ROOT = resolve(new URL("..", import.meta.url).pathname), OUT = join(ROOT, "site/img/feat"), LOG = join(OUT, "shots.json");
/** What each picture is drawn from: when one of these changes, the picture is old. */
export const SHOTS = {
  // Home, the whole window with its sidebar: the greeting, the one task, the tiles (added 2026-12-20, when the landing
  // still showed Home as it was on 2026-12-07)
  home: ["src/pages.tsx", "src/home-simple.css", "src/Approved.tsx"],
  licenses: ["src/LicenseLedger.tsx", "src/ledger.css"],
  report: ["src/LicenseReport.tsx", "src/report.css"],
  // "The agency's own form, filled": the Application tab's sheet, its answers open to change (written as visa-*.webp,
  // the name the landing page has always asked for)
  visa: ["src/Drawer.tsx", "src/formsheet.css"],
};
const stamp = files => createHash("sha256").update(files.map(f => readFileSync(join(ROOT, f), "utf8")).join("\n")).digest("hex").slice(0, 16);
const args = process.argv.slice(2), opt = k => { const i = args.indexOf("--" + k); return i < 0 ? "" : args[i + 1] || ""; };

if (args.includes("--check")) {
  const log = existsSync(LOG) ? JSON.parse(readFileSync(LOG, "utf8")) : {};
  const old = Object.keys(SHOTS).filter(k => log[k] !== stamp(SHOTS[k]) || ["en", "zh"].some(l => !existsSync(join(OUT, `${k}-${l}.webp`))));
  if (old.length) { console.error(`feat-shots: the landing page's picture of ${old.join(" and ")} is older than the screen. Take it again: see the top of scripts/feat-shots.mjs`); process.exit(1); }
  console.log(`feat-shots: ${Object.keys(SHOTS).length} product pictures match their screens`);
  process.exit(0);
}

const { chromium } = await import(process.env.PLAYWRIGHT || "playwright");
// the built app, with the site's fonts beside it; an unknown /app/ path opens the app, as the host does
let url = opt("url"), server = null;
if (!url) {
  const dir = resolve(opt("serve") || "/tmp/fit-sample");
  if (!existsSync(join(dir, "app/index.html"))) { console.error(`feat-shots: no built app at ${dir}/app (see the top of this file)`); process.exit(2); }
  const T = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".avif": "image/avif", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".wasm": "application/wasm" };
  server = createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = join(dir, u);
    if (!f.startsWith(dir) || !existsSync(f) || statSync(f).isDirectory()) f = u.startsWith("/app") && !extname(u) ? join(dir, "app/index.html") : "";
    if (!f) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": T[extname(f)] || "application/octet-stream" }); res.end(readFileSync(f));
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${server.address().port}/app/`;
}

const PX = [1200, 750];   // what the landing page asks for
const W = 960, H = 600;   // the Licenses page, taken at 1.25
const RW = 1120, RH = 700;   // the report, a little wider: its bar is one line from 1024 up, and the whole cover shows
const b = await chromium.launch();
/** A PNG as WebP, through the browser's own encoder (no image library is a dependency of the site), drawn to fill
 *  1200 x 750 from its middle when its shape differs. */
const webp = async (page, png) => Buffer.from(await page.evaluate(async ([data, w, h]) => {
  const img = new Image(); img.src = "data:image/png;base64," + data; await img.decode();
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const k = Math.max(w / img.width, h / img.height), dw = img.width * k, dh = img.height * k;
  c.getContext("2d").drawImage(img, (w - dw) / 2, 0, dw, dh);
  return c.toDataURL("image/webp", 0.9).split(",")[1];
}, [png.toString("base64"), ...PX]), "base64");

for (const lang of ["en", "zh"]) {
  const open = async (w, h, scale) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, locale: lang === "zh" ? "zh-CN" : "en-US" });
    if (lang === "zh") await c.addInitScript(() => { try { localStorage.setItem("placetta-lang", "zh"); } catch { /* storage blocked */ } });
    return c;
  };
  // Home: the window at 1280 x 800, drawn at 1200 x 750
  let ctx = await open(1280, 800, 1.25);
  let p = await ctx.newPage(), blank = await ctx.newPage();
  await p.goto(url, { waitUntil: "networkidle" }); await p.waitForSelector(".page.home"); await p.waitForTimeout(1200);
  writeFileSync(join(OUT, `home-${lang}.webp`), await webp(blank, await p.screenshot()));
  await ctx.close();
  ctx = await open(1400, 900, PX[0] / W);
  p = await ctx.newPage(); blank = await ctx.newPage();
  await p.goto(url + "permits", { waitUntil: "networkidle" }); await p.waitForSelector(".page.permits .lg-row"); await p.waitForTimeout(800);
  // the Licenses page: its own column, from the heading down, with the page's margin around it
  const r = await p.evaluate(() => { const x = document.querySelector(".page.permits").getBoundingClientRect(); return { x: x.left, y: x.top, w: x.width }; });
  const png = await p.screenshot({ clip: { x: Math.max(0, r.x - (W - r.w) / 2), y: Math.max(0, r.y - 36), width: W, height: H } });
  writeFileSync(join(OUT, `licenses-${lang}.webp`), await webp(blank, png));
  // the report: its bar, then the cover right under it
  await ctx.close(); ctx = await open(RW, RH, PX[0] / RW); p = await ctx.newPage(); blank = await ctx.newPage();
  await p.goto(url + "permits", { waitUntil: "networkidle" }); await p.waitForSelector(".page.permits .lg-row"); await p.waitForTimeout(600);
  await p.locator(".page.permits .pm-foot button").filter({ hasText: /License report|许可报告/ }).click(); await p.waitForSelector(".lr-root .lr-row"); await p.waitForTimeout(600);
  await p.evaluate(() => { const root = document.querySelector(".lr-root"), bar = root.querySelector(".lr-bar").getBoundingClientRect().height, c = root.querySelector(".lr-cover").getBoundingClientRect(); root.scrollTop += c.top - bar - 4; });
  await p.waitForTimeout(300);
  writeFileSync(join(OUT, `report-${lang}.webp`), await webp(blank, await p.screenshot()));
  await ctx.close();
  // the filled form: the license whose Application tab has the most lines, opened to change, cut at the sheet
  ctx = await open(1280, 1000, 2.5); p = await ctx.newPage(); blank = await ctx.newPage();
  await p.goto(url + "permits", { waitUntil: "networkidle" }); await p.waitForSelector(".page.permits .lg-row"); await p.waitForTimeout(600);
  const rows = p.locator(".lg-open"), n = await rows.count();
  for (let i = 0; i < n; i++) {
    await rows.nth(i).click(); await p.waitForTimeout(600);
    const tab = p.getByRole("tab", { name: /^(Application|申请)/ }).first();
    if (await tab.count()) { await tab.click(); await p.waitForTimeout(500); if (await p.locator(".paper dl > div").count() > 5) break; }
    await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  }
  await p.locator(".form-act button").filter({ hasText: /Edit|编辑/ }).first().click(); await p.waitForTimeout(400);
  await p.locator(".paper").first().evaluate(e => e.scrollIntoView({ block: "start" })); await p.waitForTimeout(300);
  const box = await p.locator(".paper").first().boundingBox(), cw = box.width + 48;
  writeFileSync(join(OUT, `visa-${lang}.webp`), await webp(blank, await p.screenshot({ clip: { x: box.x - 24, y: Math.max(0, box.y - 10), width: cw, height: cw / 1.6 } })));
  await ctx.close();
}
await b.close(); if (server) server.close();
writeFileSync(LOG, JSON.stringify(Object.fromEntries(Object.keys(SHOTS).map(k => [k, stamp(SHOTS[k])])), null, 2) + "\n");
console.log(`feat-shots: ${Object.keys(SHOTS).length * 2} pictures written to site/img/feat`);
