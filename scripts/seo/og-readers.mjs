#!/usr/bin/env node
/* Draws the cards a friend sees over a link to /stuck and /empty-shop (1200x630: site/media/og-stuck.jpg, -zh and -hant, og-empty-shop.jpg and -zh; that one's few
   words are the same in both Chinese scripts, so they share it). The first says the whole joke: the sign is at 041, and the ticket in your hand is 087. The second is the
   dark shop, with a hand on its glass. Both are drawn with the pages' own styles and words, so run it after a change to either:
   node scripts/seo/og-readers.mjs   Playwright: $PLAYWRIGHT, then the project's. */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { toHant } from "../hant.mjs";
import { READERS, readerBody } from "./reader-pages.mjs";
const SITE = join(resolve(new URL("../..", import.meta.url).pathname), "site"), mark = readFileSync(join(SITE, "favicon.svg"), "utf8").replace(/<\?xml[^>]*>/, "");
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright"), TYPES = { ".css": "text/css; charset=utf-8", ".avif": "image/avif", ".webp": "image/webp", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const server = createServer((q, r) => { const p = decodeURIComponent(new URL(q.url, "http://x").pathname), f = join(SITE, p); if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); r.end("<!doctype html><meta charset=utf-8><link rel=stylesheet href=/fonts/fonts.css><link rel=stylesheet href=/fonts/fonts-zh-web.css><link rel=stylesheet href=/readers.css>"); return; } if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise(r => server.listen(0, "127.0.0.1", r)); const BASE = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const F = new Function(`return ${/const F = (\{.*?\}), AT/s.exec(readFileSync(join(SITE, "readers.js"), "utf8"))[1]}`)();      // the sign's own letters
/** A piece of a page, by its class, as it is written there. */
const piece = (html, tag, cls) => { const m = new RegExp(`<${tag}[^>]*class="${cls}"[^>]*>`).exec(html), one = new RegExp(`<${tag}\\b|</${tag}>`, "g"); one.lastIndex = m.index; let n = 0, k; while ((k = one.exec(html))) { n += k[0][1] === "/" ? -1 : 1; if (!n) return html.slice(m.index, one.lastIndex); } throw new Error(cls); };
const brand = `<div class="mk">${mark}Placetta</div>`, CSS = `*{box-sizing:border-box}:root{--serif:"Newsreader",Georgia,serif;--sans:"Inter",system-ui,sans-serif;--zhserif:"Noto Serif SC","Songti SC",serif;--bg:#FBFBF9}body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:#FBFBF9;color:#15130F}.mk{position:absolute;left:76px;bottom:56px;display:flex;align-items:center;gap:14px;font:500 32px/1 var(--sans);letter-spacing:-.02em}.mk svg{width:40px;height:40px;display:block}.h{position:absolute;left:76px;margin:0;font:400 86px/1.02 var(--serif);letter-spacing:-.024em;text-wrap:balance}html[lang^="zh"] .h{font:500 72px/1.24 var(--zhserif);letter-spacing:0}`;
const draw = async (file, lang, html, run) => {
  await p.goto(BASE + "/"); await p.evaluate(([l, h]) => { document.documentElement.lang = l; document.body.innerHTML = h; }, [lang, html]); if (run) await p.evaluate(run, F);
  await p.evaluate(async () => { await Promise.all([...document.images].map(i => { i.loading = "eager"; return i.decode(); })); await document.fonts.ready; }); await p.waitForTimeout(400); writeFileSync(join(SITE, "media", file + ".jpg"), await p.screenshot({ type: "jpeg", quality: 90 })); console.log("og:", `site/media/${file}.jpg`);
};
for (const [end, lang, conv] of [["", "en", s => s], ["-zh", "zh", s => s], ["-hant", "zh", toHant]]) {
  const L = end === "-hant" ? "zh-Hant" : lang === "zh" ? "zh-CN" : "en", page = readerBody("stuck", lang, conv), said = conv(READERS.stuck.said[lang]).replace("，", "，<br>");
  await draw("og-stuck" + end, L, `<style>${CSS}.sk-led{position:absolute!important;left:76px;top:50px;width:438px;margin:0}.sk-led::before,.sk-led::after{height:80px}.gv{position:static}.h{top:286px;width:760px}.sk-tk{position:absolute;right:76px;top:118px;width:290px;padding:44px 14px 46px;transform:rotate(4deg)}.sk-tk b{font-size:70px;margin-bottom:20px}.sk-tk i,html[lang^="zh"] .sk-tk i{font-size:17px}</style><div class="gv">${piece(page, "div", "sk-led")}${piece(page, "div", "sk-tk")}</div><p class="h">${said}</p>${brand}`, F => {
    const c = document.querySelector("canvas"), g = c.getContext("2d"), w = c.clientWidth, k = 2, AT = [1.5, 10.5, 16.5, 22.5]; c.width = w * k; c.height = w * 9 / 29 * k; const u = c.width / 29;
    for (const lit of [0, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 35; j++) { const b = (F["B041"[i]][j / 5 | 0] >> (4 - j % 5)) & 1; if (b !== lit) continue; g.shadowColor = "#FF2A12"; g.shadowBlur = b ? u * .8 : 0; g.fillStyle = b ? "#FF4A2E" : "rgba(255,60,36,.085)"; g.beginPath(); g.arc((AT[i] + j % 5 + .1) * u, (1.5 + (j / 5 | 0)) * u, u * .39, 0, 7); g.fill(); } });
  if (end === "-hant") continue;
  const shop = piece(readerBody("empty", lang, conv), "div", "es-p").replace(/<button[\s\S]*?<\/button>/, "").replace(/<picture class="es-w"[\s\S]*?<\/picture>/, "").replace("旺铺招租", "招租");   // two characters both scripts write alike: one picture for both
  await draw("og-empty-shop" + end, L, `<style>${CSS}.es-p{position:absolute;right:0;top:0;height:630px;width:600px;aspect-ratio:auto}.es-d{--r:200px;--px:62%;--py:80%}.es-s{font-size:15px}.h{top:208px;width:520px;font-size:104px;line-height:1}html[lang^="zh"] .h{top:216px;font-size:76px}</style><div class="gv">${shop}</div><p class="h">${conv(READERS.empty.said[lang])}</p>${brand}`);
}
await b.close(); server.close();
