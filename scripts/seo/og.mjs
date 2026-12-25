#!/usr/bin/env node
/* Draws the social cards (1200x630) in a headless browser: site/media/og-home.png (the landing page's own headline),
   site/guides/og.png (the guides' title and their real counts from site/guides/data.json, so the card never shows
   a stale number), and one for each page that sells a single thing (site/media/og-<page>.png, -zh and -hant): most people
   meet those as a link in a text message, so the picture says the whole offer. Run after npm run guides when the counts
   change: node scripts/seo/og.mjs (--offers draws only the offers' cards)
   Needs Playwright: set PLAYWRIGHT to its index.mjs if `import("playwright")` can't find it.
   The fonts are the site's own (site/fonts, npm run fonts), served to the page on a local origin; nothing is fetched
   from Google Fonts or anywhere else, and the card waits for the fonts before it is drawn. */
import { readFileSync, copyFileSync } from "node:fs";
const pw = await import(process.env.PLAYWRIGHT || "playwright");
const cov = JSON.parse(readFileSync("site/guides/data.json", "utf8")).coverage;
const mark = readFileSync("site/favicon.svg", "utf8");
const card = (title, sub) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="/fonts/fonts-zh-web.css">
<link rel="stylesheet" href="/fonts/fonts-zh.css">
<style>html,body{margin:0}body{width:1200px;height:630px;background:#0F1B33;color:#fff;font-family:Inter,"Noto Sans SC",sans-serif;position:relative}
.b{position:absolute;left:84px;top:76px;display:flex;align-items:center;gap:12px;font:500 30px/1 Inter,sans-serif;letter-spacing:-.5px}.b svg{width:30px;height:30px}
h1{position:absolute;left:84px;top:210px;right:84px;margin:0;font:400 92px/1.04 Newsreader,Georgia,serif;letter-spacing:-2.5px}
p{position:absolute;left:84px;bottom:76px;margin:0;font:400 26px/1.3 Inter,"Noto Sans SC",sans-serif;color:#C9D3E3}</style></head>
<body><div class="b">${mark.replace(/<\?xml[^>]*>/, "").replace(/<style>[\s\S]*?<\/style>/, "<style>path{fill:#fff}</style>")}placetta</div><h1>${title}</h1><p>${sub}</p></body></html>`;
/* an offer's card, in its page's own colors: what it is, the one thing to remember, what it costs */
const offer = ({ eye, pair, big, foot, size, lang }) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<link rel="stylesheet" href="/fonts/fonts.css"><link rel="stylesheet" href="/fonts/fonts-zh-web.css"><link rel="stylesheet" href="/fonts/fonts-zh.css">
<style>html,body{margin:0}body{width:1200px;height:630px;box-sizing:border-box;padding:64px 80px 68px;display:flex;flex-direction:column;background:#FAFAF8;color:#141413;font-family:Inter,"Noto Sans SC",${lang === "zh-Hant" ? '"Noto Sans CJK TC",' : ""}"Noto Sans CJK SC",sans-serif}
.b{display:flex;align-items:center;gap:12px;font:500 32px/1 Inter,sans-serif;letter-spacing:-.5px}.b svg{width:32px;height:32px}
.e{margin-top:auto;font-size:32px;line-height:1.2;color:#5E5D59}
.p{display:flex;align-items:flex-end;gap:72px;margin-top:34px}.p span{display:block;font-size:32px;line-height:1.2;color:#141413}
.p b{display:block;margin-top:24px;font:400 164px/1 Newsreader,Georgia,serif;letter-spacing:-.035em;color:#D97757;font-variant-numeric:lining-nums;white-space:nowrap}
.p div:first-child b{color:#A3A199;text-decoration:line-through;text-decoration-thickness:4px}
h1{margin:18px 0 0;font:400 ${size}px/1.02 Newsreader,Georgia,"Noto Sans SC","Noto Sans CJK SC",serif;letter-spacing:-.03em;color:#D97757;font-variant-numeric:lining-nums}
html[lang^=zh] h1{font-weight:500;letter-spacing:0;line-height:1.16}
.f{margin-top:26px;font-size:32px;line-height:1.3;color:#141413}</style></head>
<body><div class="b">${mark.replace(/<\?xml[^>]*>/, "").replace(/<style>[\s\S]*?<\/style>/, "<style>path{fill:#141413}</style>")}placetta</div>
<div class="e">${eye}</div>${pair ? `<div class="p">${pair.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("")}</div>` : `<h1>${big}</h1>`}<div class="f">${foot}</div></body></html>`;
const OFFERS = {
  "og-delaware": {
    en: { eye: "Delaware franchise tax", pair: [["The state's bill", "$85,165"], ["You may owe", "$400"]], foot: "For ten million shares. Count yours free." },
    zh: { eye: "特拉华州特许经营税", pair: [["该州的账单", "$85,165"], ["您可能应缴", "$400"]], foot: "以一千万股为例，免费算一算您的。" } },
  "og-fda-renewal": {
    en: { eye: "FDA food facility registration", big: "Renew before<br>December 31", foot: "$99 a facility, done with you on a short call", size: 132 },
    zh: { eye: "FDA 食品设施注册", big: "12 月 31 日前续期", foot: "99 美元一处设施，中文简短通话即可办好", size: 116 } },
  "og-fda-registration": {
    en: { eye: "FDA food facility registration", big: "New or expired,<br>get registered", foot: "$149, back in full if the FDA doesn't confirm it", size: 132 },
    zh: { eye: "FDA 食品设施注册", big: "新设施或已失效，<br>都能办好", foot: "149 美元，FDA 未予确认则全额退还", size: 104 } },
};
const ORIGIN = "http://og.local";
const browser = await pw.chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
let html = "";
await page.route("**/*", route => {
  const u = new URL(route.request().url());
  if (u.origin !== ORIGIN) return route.abort();
  if (u.pathname === "/") return route.fulfill({ contentType: "text/html; charset=utf-8", body: html });
  if (/^\/fonts\/[\w./-]+$/.test(u.pathname) && !u.pathname.includes("..")) return route.fulfill({ path: "site" + u.pathname, contentType: u.pathname.endsWith(".css") ? "text/css" : "font/woff2" });
  return route.fulfill({ status: 404, body: "" });
});
const { toHant } = await import("../hant.mjs");
for (const [name, words] of Object.entries(OFFERS)) for (const [l, o] of [["", words.en], ["-zh", words.zh], ["-hant", Object.fromEntries(Object.entries(words.zh).map(([k, v]) => [k, typeof v === "string" ? toHant(v) : Array.isArray(v) ? v.map(([a, b]) => [toHant(a), b]) : v]))]]) {
  html = offer({ ...o, lang: { "": "en", "-zh": "zh-CN", "-hant": "zh-Hant" }[l] });
  await page.goto(ORIGIN + "/", { waitUntil: "networkidle" }); await page.evaluate(() => document.fonts.ready);
  const over = await page.evaluate(() => document.documentElement.scrollHeight > 630 || [...document.querySelectorAll("h1,.f,.p b,.e")].some(e => e.getBoundingClientRect().right > 1200 - 60 || e.scrollWidth > e.clientWidth + 1));
  if (over) throw new Error(`og: ${name}${l} doesn't fit its card`);
  await page.screenshot({ path: `site/media/${name}${l}.png`, type: "png" }); console.log("og:", `site/media/${name}${l}.png`);
}
if (process.argv.includes("--offers")) { await browser.close(); process.exit(0); }
for (const [file, title, sub] of [
  ["site/media/og-home.png", "Your store is built.<br><i>Your permits aren't.</i>", "Licenses, permits and registrations to open in a new market. In English and 中文."],
  ["site/guides/og.png", "Every license to open,<br>city by city", `${cov.cities} cities. ${cov.official_forms} official forms. In English and 中文.`],
]) {
  html = card(title, sub);
  await page.goto(ORIGIN + "/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const missing = await page.evaluate(async () => {
    const want = [["500 30px Inter", "placetta"], ["400 92px Newsreader", "Aa"], ["italic 400 92px Newsreader", "Aa"], ["400 26px 'Noto Sans SC'", "中文"]];
    const got = await Promise.all(want.map(([f, s]) => document.fonts.load(f, s)));
    return want.filter((_w, i) => !got[i].length).map(([f]) => f);
  });
  if (missing.length) throw new Error(`og: fonts didn't load: ${missing.join(", ")}`);
  await page.screenshot({ path: file, type: "png" });
  // the guides' card is kept at scripts/guides-og.png, where npm run guides copies it from (site/guides isn't committed)
  if (file === "site/guides/og.png") copyFileSync(file, "scripts/guides-og.png");
  console.log("og:", file);
}
await browser.close();
