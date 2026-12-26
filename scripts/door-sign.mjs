/* The pictures of the sign, drawn by the maker's own code (src/door), so what a page shows and what a shop prints never
   differ: site/img/door/sign.webp and sign-hant.webp (on /door and the homepage), and the card a friend sees over the link,
   site/media/og-door.jpg, -zh and -hant. The code in them is a real one, for the sample shop, with a number that rings
   nowhere (555-0142). Run after changing sign.ts, view.ts or their words: PLAYWRIGHT=… node scripts/door-sign.mjs */
import { build } from "esbuild";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright");
const bundle = async contents => (await build({ stdin: { contents, resolveDir: process.cwd(), loader: "ts" }, bundle: true, write: false, format: "iife", target: "es2020", logLevel: "error" })).outputFiles[0].text;
const js = await bundle('import { drawSign, signFonts } from "./src/door/sign"; import { mountDoor } from "./src/door/view"; import { demoDoor } from "./src/door/demo"; window.make = async o => { await signFonts(); const c = document.createElement("canvas"); drawSign(c, demoDoor, o); return c.toDataURL("image/webp", .86); }; window.phone = (el, lang) => mountDoor(el, demoDoor, { demo: true, lang });');
const css = readFileSync("src/door/door.css", "utf8"), mark = readFileSync("site/favicon.svg", "utf8").replace(/<\?xml[^>]*>/, "");
const O = "http://sign.local", TYPES = { ".css": "text/css", ".woff2": "font/woff2" }, b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } }); let html = "<!doctype html><meta charset=utf-8>";
await p.route("**/*", r => { const u = new URL(r.request().url()), f = join("site", u.pathname); if (u.origin === O && u.pathname === "/") return r.fulfill({ contentType: "text/html; charset=utf-8", body: html }); if (u.origin === O && /^\/fonts\//.test(u.pathname) && !u.pathname.includes("..") && existsSync(f) && statSync(f).isFile()) return r.fulfill({ path: f, contentType: TYPES[extname(f)] || "application/octet-stream" }); return r.fulfill({ status: 404, body: "" }); });
mkdirSync("site/img/door", { recursive: true });
const sheets = '<link rel=stylesheet href="/fonts/fonts.css"><link rel=stylesheet href="/fonts/fonts-zh.css"><link rel=stylesheet href="/fonts/fonts-zh-web.css">';
html += sheets; await p.goto(O + "/"); await p.evaluate(js);
const pic = {};
for (const [file, o] of [["sign", {}], ["sign-hant", { hant: true }]]) { pic[file] = await p.evaluate(x => window.make({ scale: 1, ...x }), o); writeFileSync(`site/img/door/${file}.webp`, Buffer.from(pic[file].split(",")[1], "base64")); }
for (const [file, lang, h, sub] of [["og-door", "en", "The inspector<br>is here.<br>You're not.", "The free sign that tells your staff what to do."], ["og-door-zh", "zh", "检查员来了，<br>您却不在店里。", "一张免费的标牌，告诉员工怎么做。"], ["og-door-hant", "hant", "檢查員來了，<br>您卻不在店裡。", "一張免費的標牌，告訴員工怎麼做。"]]) {
  html = `<!doctype html><html lang="${lang === "en" ? "en" : lang === "zh" ? "zh-CN" : "zh-Hant"}"><meta charset=utf-8>${sheets}<style>${css}
html,body{margin:0}body{position:relative;width:1200px;height:630px;overflow:hidden;background:#FAF9F5;color:#14171B;font-family:Inter,"PingFang SC","Noto Sans SC",sans-serif}
.b{position:absolute;left:72px;top:64px;display:flex;align-items:center;gap:12px;font:500 30px/1 Inter,sans-serif;letter-spacing:-.5px}.b svg{width:30px;height:30px}
.h{position:absolute;left:72px;top:${lang === "en" ? 168 : 206}px;margin:0;font:${lang === "en" ? "500 74px/80px Newsreader" : "600 62px/86px Inter,'PingFang SC','Noto Sans SC'"},sans-serif;letter-spacing:${lang === "en" ? "-.02em" : "0"}}
.s{position:absolute;left:72px;bottom:66px;margin:0;font-size:25px;line-height:34px;color:#4A525C}
.sign{position:absolute;left:588px;top:96px;width:266px;transform:rotate(-3deg);background:#fff;box-shadow:0 0 0 1px rgba(20,23,27,.08),0 40px 60px -40px rgba(20,23,27,.45)}
.ph{position:absolute;right:56px;top:46px;box-sizing:border-box;width:356px;height:760px;padding:9px;border-radius:52px;background:#14171B;box-shadow:0 40px 70px -40px rgba(20,23,27,.6);transform:scale(.82);transform-origin:100% 0}.sc{height:100%;border-radius:43px;overflow:hidden}</style>
<div class=b>${mark}placetta</div><h1 class=h>${h}</h1><p class=s>${sub}</p><img class=sign src="${pic[lang === "hant" ? "sign-hant" : "sign"]}"><div class=ph><div class=sc></div></div></html>`;
  await p.goto(O + "/"); await p.evaluate(js); await p.evaluate(l => window.phone(document.querySelector(".sc"), l), lang); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await p.screenshot({ path: `site/media/${file}.jpg`, type: "jpeg", quality: 90 });
}
await b.close(); console.log("site/img/door/sign.webp, sign-hant.webp; site/media/og-door.jpg, -zh, -hant");
