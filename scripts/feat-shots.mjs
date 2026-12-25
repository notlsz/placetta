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
     fails when a file a screen is drawn from has changed since its picture was taken (scripts/feat-shots.json).

   Each picture is the part of the screen the sentence beside it is about, close enough to read, with the app's ground
   cut away so it stands on the landing page's own color (Dec 23, 2026; until then a whole window was shrunk to fit and
   its words came out at 8 px). Taken at two widths, so a phone gets the phone's screen and not a small desktop, and in
   English, Simplified and Traditional. Playwright: set PLAYWRIGHT to its index.mjs if `import("playwright")` can't
   find it, CHROMIUM to a browser's path if its own isn't installed. */
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const ROOT = resolve(new URL("..", import.meta.url).pathname), OUT = join(ROOT, "site/img/feat"), LOG = join(ROOT, "scripts/feat-shots.json");
/** What each picture is drawn from: when one of these changes, the picture is old. */
export const SHOTS = {
  // Home: the desk with today's one thing on it, then the two that follow (home-next: the same card twice, one above the other in one file, laid over the first)
  home: ["src/Desk.tsx", "src/DeskThing.tsx", "src/desk.css"],
  licenses: ["src/LicenseLedger.tsx", "src/ledger.css"],
  report: ["src/LicenseReport.tsx", "src/report.css"],
  // "The agency's own form, filled": the application open on its form, every answer in its own box
  form: ["src/SheetView.tsx", "src/sheet.ts", "src/sheet.css"],
};
export const FILES = k => (k === "home" ? ["home", "home-next"] : [k]).flatMap(n => ["en", "zh", "hant"].flatMap(l => [`${n}-${l}.webp`, `${n}-${l}-m.webp`]));
const stamp = files => createHash("sha256").update(files.map(f => readFileSync(join(ROOT, f), "utf8")).join("\n")).digest("hex").slice(0, 16);
/** The landing page names each picture's own size, so nothing moves while it loads. The Chinese pages are built from it (npm run seo). */
export function sizes() {
  const { size } = JSON.parse(readFileSync(LOG, "utf8")), page = join(ROOT, "site/index.html");
  writeFileSync(page, readFileSync(page, "utf8").replace(/((?:src|srcset)="img\/feat\/([a-z0-9-]+\.webp)"[^>]*? width=")\d+(" height=")\d+/g, (all, a, f, b) => size[f] ? `${a}${size[f][0]}${b}${size[f][1]}` : all));
}
const args = process.argv.slice(2), opt = k => { const i = args.indexOf("--" + k); return i < 0 ? "" : args[i + 1] || ""; };

if (args.includes("--sizes")) { sizes(); process.exit(0); }
if (args.includes("--check")) {
  const log = existsSync(LOG) ? JSON.parse(readFileSync(LOG, "utf8")) : {};
  const old = Object.keys(SHOTS).filter(k => log[k] !== stamp(SHOTS[k]) || FILES(k).some(f => !existsSync(join(OUT, f))));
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
    const file = x => existsSync(x) && !statSync(x).isDirectory();
    if (!f.startsWith(dir) || !file(f)) f = file(join(ROOT, "site", u)) ? join(ROOT, "site", u) : u.startsWith("/app") && !extname(u) ? join(dir, "app/index.html") : "";   // the site's own files (fonts, hant.js) beside the app
    if (!f) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": T[extname(f)] || "application/octet-stream" }); res.end(readFileSync(f));
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${server.address().port}/app/`;
}

const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ["--no-sandbox"] } : {});
/** A PNG as WebP, transparency kept, through the browser's own encoder (no image library is a dependency of the site).
 *  `cut` [from, to]: end the picture between two lines of the screen, in the middle of the tallest blank band in there,
 *  so no word is cut in half where the picture runs off its color. */
const webp = async (page, png, cut) => {
  const [data, w, h] = await page.evaluate(async ([data, cut]) => {
    const img = new Image(); img.src = "data:image/png;base64," + data; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0);
    let h = img.height;
    if (cut) {
      const l = Math.round(img.width * .12), n = Math.round(img.width * .76), blank = y => { const d = x.getImageData(l, y, n, 1).data; for (let i = 4; i < d.length; i++) if (Math.abs(d[i] - d[i % 4]) > 3) return false; return true; };
      let best = 0, run = 0;
      for (let y = Math.round(cut[0]); y <= Math.min(img.height, Math.round(cut[1])); y++) { if (y < img.height && blank(y)) { run++; continue; } if (run > best) { best = run; h = y - Math.round(run / 2); } run = 0; }
    }
    const o = document.createElement("canvas"); o.width = img.width; o.height = h; o.getContext("2d").drawImage(img, 0, 0);
    return [o.toDataURL("image/webp", 0.9).split(",")[1], o.width, h];
  }, [png.toString("base64"), cut]);
  return [Buffer.from(data, "base64"), w, h];
};

const size = {};
for (const lang of ["en", "zh", "hant"]) for (const [m, width, scale] of [["", 640, 2], ["-m", 384, 2.5]]) {
  const open = async w => {
    const c = await b.newContext({ viewport: { width: w, height: 1600 }, deviceScaleFactor: scale, locale: lang === "en" ? "en-US" : lang === "zh" ? "zh-CN" : "zh-TW", reducedMotion: "reduce" });
    // an ordinary Thursday morning: no holiday hat on Odelia, so the picture doesn't go out of season
    await c.addInitScript(() => { const D = Date, by = new D(2026, 10, 12, 9, 10).getTime() - D.now(); globalThis.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + by); } static now() { return D.now() + by; } }; });
    if (lang !== "en") await c.addInitScript(l => { try { localStorage.setItem("placetta-lang", "zh"); localStorage.setItem("placetta-zh-script", l === "hant" ? "hant" : "hans"); } catch { /* storage blocked */ } }, lang);
    return [c, await c.newPage()];
  };
  /** `sel` with nothing around it: everything beside it and behind it goes, every ground under it turns clear. */
  const bare = (p, sel, css = "") => p.evaluate(([sel, css]) => {
    const st = document.createElement("style"); st.textContent = "*{caret-color:transparent!important}" + css; document.head.append(st);
    for (let e = document.querySelector(sel); e.parentElement; e = e.parentElement) {
      for (const x of e.parentElement.children) if (x !== e && !/^(SCRIPT|STYLE|LINK|HEAD)$/.test(x.tagName)) x.style.setProperty("visibility", "hidden", "important");
      e.parentElement.style.setProperty("background", "transparent", "important"); e.parentElement.style.setProperty("box-shadow", "none", "important");
    }
  }, [sel, css]);
  const shoot = (p, clip) => p.screenshot({ omitBackground: true, clip: Object.fromEntries(Object.entries(clip).map(([k, v]) => [k, Math.max(0, Math.round(v))])) });
  const take = async (p, name, clip, cut) => {
    const png = Buffer.isBuffer(clip) ? clip : await shoot(p, clip);
    const f = `${name}-${lang}${m}.webp`, [data, w, h] = await webp(p, png, cut && cut.map(y => y * scale));
    writeFileSync(join(OUT, f), data); size[f] = [w, h];
  };
  const settle = p => p.mouse.move(1, 1).then(() => p.waitForTimeout(700));

  // Home: the desk with today's one thing on it, as one card; then the next two, the same card with another thing on it
  let [c, p] = await open(width);
  await p.goto(url, { waitUntil: "networkidle" }); await p.waitForSelector(".page.home .dk .dt"); await p.waitForTimeout(1200);
  const edgeOf = m ? 14 : 20, tallOf = m ? 288 : 252;
  await p.addStyleTag({ content: `.page.home.desk-home{max-width:none!important;padding:0!important}.dk-shelf,.hm-now,.hm-start{display:none!important}
.page.home .dk{box-sizing:border-box;width:auto!important;margin:${edgeOf}px ${edgeOf}px 44px!important;padding:${m ? "14px 16px 22px" : "18px 22px 26px"}!important;border-radius:24px;background:#FAFAF8;box-shadow:0 24px 54px -30px rgba(15,14,13,.5)}
.page.home .dk-r{position:static!important;padding:0!important;background:none!important;box-shadow:none!important}.page.home .dk-r>.dt{height:${tallOf}px!important;min-height:0!important;max-height:none!important}.page.home .dk-ready{margin:0}` });
  await bare(p, ".page.home .dk"); await settle(p);
  // a message, papers and a website's lines: three things that look nothing alike. The tallest words set the height of all three
  const kind = () => p.locator(".dk .dt > *").first().evaluate(e => (/dt-(text|papers|slip)/.exec(e.className) || [""])[0]);
  const next = async () => { await p.locator(".dk-act .lnk.quiet").last().click(); await settle(p); };
  let tall = 0; const cards = new Map();
  for (let k = 0; k < 7; k++) { const x = await kind(); if (x && !cards.has(x)) { cards.set(x, k); tall = Math.max(tall, Math.ceil((await p.locator(".dk-l").boundingBox()).height)); } if (cards.size === 3) break; await next(); }
  if (cards.size < 3 || cards.get("dt-text") !== 0) throw new Error(`home (${lang}${m}): the sample shows ${JSON.stringify([...cards])}`);
  await p.addStyleTag({ content: `.page.home .dk-l{min-height:${tall}px!important}` }); await settle(p);
  const box = await p.locator(".page.home .dk").boundingBox(), clip = { x: 0, y: box.y - edgeOf, width, height: box.height + edgeOf + (m ? 26 : 34) };
  const at = new Map([[await kind(), await shoot(p, clip)]]);   // the third is on the desk now; the other two a few steps on
  for (let k = 0; k < 14 && at.size < 3; k++) { await next(); const x = await kind(); if (x && !at.has(x) && cards.has(x)) at.set(x, await shoot(p, clip)); }
  await take(p, "home", at.get("dt-text"));
  const two = ["dt-papers", "dt-slip"].map(x => at.get(x).toString("base64"));
  // one file for both: the host counts files (docs/LESSONS.md, 2026-12-21)
  await take(p, "home-next", Buffer.from(await p.evaluate(async two => {
    const im = await Promise.all(two.map(async d => { const i = new Image(); i.src = "data:image/png;base64," + d; await i.decode(); return i; }));
    const c = document.createElement("canvas"); c.width = im[0].width; c.height = im[0].height * 2; const x = c.getContext("2d"); im.forEach((i, k) => x.drawImage(i, 0, k * im[0].height));
    return c.toDataURL("image/png").split(",")[1];
  }, two), "base64"));

  // the Licenses page: its first rows
  await p.goto(url + "permits", { waitUntil: "networkidle" }); await p.waitForSelector(".page.permits .lg-row"); await p.waitForTimeout(700);
  await bare(p, ".page.permits .lg-t"); await settle(p);
  let r = await p.locator(".lg-t").boundingBox(); const edge = (width - r.width) / 2;
  await take(p, "licenses", { x: r.x - edge, y: r.y - 24, width, height: 560 }, m ? [390, 450] : [380, 460]);

  // the agency's form: the EIN application as it's open on a computer, its page alone. A phone gets the page as near, and
  // it runs off the edge there
  [c, p] = [await c.close(), ...(await open(1180))].slice(1);
  await p.goto(url, { waitUntil: "networkidle" }); await p.waitForSelector(".dk-sheets button"); await p.waitForTimeout(600);
  await p.locator(".dk-sheets button").first().click(); await p.waitForSelector(".sheet.sh-desk .sp[data-ready]"); await p.waitForTimeout(500);
  await bare(p, ".sheet.sh-desk .sp-page", ".sp{overflow:hidden!important}.sp-page{box-shadow:0 24px 54px -30px rgba(15,14,13,.5)!important}"); await settle(p);
  r = await p.locator(".sheet.sh-desk .sp-page").first().boundingBox();
  await take(p, "form", { x: r.x - (m ? 14 : (width - r.width) / 2), y: r.y - (m ? 6 : 4), width, height: m ? 440 : 470 });
  await c.close();

  // the report: its cover
  [c, p] = await open(m ? width : 760);
  await p.goto(url + "permits", { waitUntil: "networkidle" }); await p.waitForSelector(".page.permits .lg-row"); await p.waitForTimeout(600);
  await p.locator(".page.permits .pm-foot button").filter({ hasText: /License report|许可报告|許可報告/ }).click(); await p.waitForSelector(".lr-root .lr-row"); await p.waitForTimeout(600);
  await bare(p, ".lr-paper"); await settle(p);
  r = await p.locator(".lr-paper").boundingBox(); const W = m ? width : 760;
  await take(p, "report", { x: r.x - (W - r.width) / 2, y: r.y - 20, width: W, height: 640 }, m ? [390, 450] : [505, 590]);
  await c.close();
}
await b.close(); if (server) server.close();
writeFileSync(LOG, JSON.stringify({ ...Object.fromEntries(Object.keys(SHOTS).map(k => [k, stamp(SHOTS[k])])), size }, null, 2) + "\n");
sizes();
console.log(`feat-shots: ${Object.keys(size).length} pictures written to site/img/feat`);
