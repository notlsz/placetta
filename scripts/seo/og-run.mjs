/* site/media/og-run.jpg, the card a friend sees over a link to /run: the shop, its street and the number, as the page draws them,
   1200 by 630. Run after scripts/art/run or a change to the front: npm run beam && PLAYWRIGHT=… node scripts/seo/og-run.mjs */
import { createServer } from "node:http"; import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs"; import { extname, join, resolve } from "node:path";
const SITE = join(resolve(new URL("../..", import.meta.url).pathname), "site"), mark = readFileSync(join(SITE, "favicon.svg"), "utf8").replace(/<\?xml[^>]*>/, ""), { chromium } = await import(process.env.PLAYWRIGHT || "playwright"), TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json" };
const server = createServer((q, r) => { const f = join(SITE, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise(r => server.listen(0, "127.0.0.1", r)); const BASE = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.route(u => !u.href.startsWith(BASE), r => r.abort()); await p.goto(BASE + "/run.html", { waitUntil: "load" });
await p.addStyleTag({ content: `.rn-hero .rn-scene{position:fixed!important;inset:0;z-index:99999;height:630px!important;min-height:0!important;max-height:none!important;margin:0!important;border-radius:0!important;--sh:630px}
.rn-hero .rn-say{padding:132px 0 0 64px!important}.rn-hero .rn-say h1{font-size:74px!important;line-height:76px!important;max-width:600px!important}.rn-hero .rn-say>*:not(h1){display:none!important}
.ogb{position:fixed;z-index:100000;left:64px;top:52px;display:flex;align-items:center;gap:12px;font:500 30px/1 Inter,sans-serif;letter-spacing:-.5px;color:#141413}.ogb svg{width:30px;height:30px}` });
await p.evaluate(m => { const l = document.createElement("div"); l.className = "ogb"; l.innerHTML = m + "placetta"; document.body.append(l); dispatchEvent(new Event("resize")); }, mark);
// the street needs a while to fill
await p.waitForSelector(".rn-front canvas", { timeout: 20000 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(+(process.env.WAIT ?? 16000));
writeFileSync(join(SITE, "media", "og-run.jpg"), await p.screenshot({ type: "jpeg", quality: 88 })); await b.close(); server.close(); console.log("og: site/media/og-run.jpg");
