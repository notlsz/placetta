#!/usr/bin/env node
/* Draws the cards a friend sees over a link to /government, /universities, /nonprofits and /door (1200x630, site/media/
   og-<page>.jpg, and /door's in Chinese, -zh and -hant). Each is the page's own headline beside the page's own picture, cut
   from the built page, so the card and the page never show two different places. The City Hall in the card carries no city's
   name: it goes to every office. Run after the pictures (scripts/art/model) or a headline change:
   npm run seo && node scripts/seo/og-places.mjs            Playwright: $PLAYWRIGHT, then the project's. */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
const SITE = join(resolve(new URL("../..", import.meta.url).pathname), "site"), mark = readFileSync(join(SITE, "favicon.svg"), "utf8").replace(/<\?xml[^>]*>/, "");
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2" };
const server = createServer((q, r) => { const f = join(SITE, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise(r => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
await p.route(u => !u.href.startsWith(BASE), r => r.abort());
const HALL = { sign: ["City Hall", "Permit Center"], papers: [["Business tax certificate", "Finance Department"], ["Building permit for a tenant improvement", "Building Division"], ["Fire protection system permit", "Fire Department"], ["Building final inspection", "Building Division"]] };
for (const [path, file, size, wide, right, top, own] of [
  ["/government.html", "og-government", 74, 616, 26, 48, HALL], ["/universities.html", "og-universities", 74, 616, 26, 52], ["/nonprofits.html", "og-nonprofits", 68, 616, 26, 84],
  ["/door.html", "og-door", 74, 616, 26, 74], ["/zh/door.html", "og-door-zh", 62, 616, 26, 74], ["/zh-hant/door.html", "og-door-hant", 62, 616, 26, 74],
]) {
  await p.goto(BASE + path, { waitUntil: "load" }); await p.waitForTimeout(500);
  await p.addStyleTag({ content: `.pl-hero{position:fixed!important;inset:0;z-index:99999;margin:0!important;padding:0!important;background:#FAFAF8}
.pl-hero-in{position:absolute!important;inset:0;display:block!important;max-width:none!important;width:auto!important;margin:0!important;padding:0!important}
.pl-hero .pl-tx{position:absolute;left:64px;top:0;bottom:0;width:640px;margin:0;padding:0;z-index:3}.pl-hero .pl-tx>*:not(h1){display:none!important}.pl-hero-in>*:not(.pl-tx):not(.sc),.pl-hero figcaption{display:none!important}
.pl-hero h1{position:absolute;left:0;top:196px;margin:0!important;font-size:${size}px!important;line-height:${size > 70 ? 76 : 84}px!important;max-width:560px!important}
.pl-hero .sc{position:absolute!important;right:${right}px;top:${top}px;left:auto!important;width:${wide}px!important;max-width:none!important;margin:0!important}
.ogb{position:absolute;left:64px;top:56px;display:flex;align-items:center;gap:12px;font:500 30px/1 Inter,sans-serif;letter-spacing:-.5px;color:#141413}.ogb svg{width:30px;height:30px}` });
  await p.evaluate(async ([m, o]) => {
    const s = document.querySelector(".pl-hero"), l = document.createElement("div"); l.className = "ogb"; l.innerHTML = m + "placetta"; s.append(l);
    if (o) { const [t, n] = s.querySelectorAll(".sc-sign b,.sc-sign small"); t.textContent = o.sign[0]; n.textContent = o.sign[1]; s.querySelectorAll(".sc-papers li").forEach((e, i) => { e.querySelector("b").textContent = o.papers[i][0]; e.querySelector("span").textContent = o.papers[i][1]; }); }
    const im = s.querySelector(".sc-img"); im.removeAttribute("srcset"); await im.decode(); dispatchEvent(new Event("resize")); await document.fonts.ready;
  }, [mark, own]);
  await p.waitForTimeout(700);
  // the words stay on their side of the card, and the card holds the whole picture
  const bad = await p.evaluate(() => { const h = document.querySelector(".pl-hero h1"), r = document.createRange(); r.selectNodeContents(h); const w = r.getBoundingClientRect(), s = document.querySelector(".pl-hero .sc-box").getBoundingClientRect(); return w.bottom > 600 || w.right > 660 || s.bottom > 640 ? [w.right, w.bottom, s.bottom].map(Math.round).join(" ") : ""; });
  if (bad) throw new Error(`og-places: ${file} doesn't fit its card (${bad})`);
  writeFileSync(join(SITE, "media", file + ".jpg"), await p.screenshot({ type: "jpeg", quality: 90 })); console.log("og:", `site/media/${file}.jpg`);
}
await b.close(); server.close();
