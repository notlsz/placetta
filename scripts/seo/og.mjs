#!/usr/bin/env node
/* Draws the social cards (1200x630) in a headless browser: site/media/og-home.jpg, -zh and -hant (the landing page's first
   screen: the forms coming down from the shop's windows, and its own headline; --home draws only these), site/guides/og.png (the guides' title and their real counts from site/guides/data.json, so the card never shows
   a stale number), and one for each page that sells a single thing (site/media/og-<page>.png, -zh and -hant): most people
   meet those as a link in a text message, so the picture says the whole offer; and the free plan's own
   (site/media/og-plan.jpg, -zh and -hant), with the front the plan page itself draws. Run after npm run guides when the
   counts change: node scripts/seo/og.mjs (--offers draws only the offers' cards, --plan only the plan's)
   Needs Playwright: set PLAYWRIGHT to its index.mjs if `import("playwright")` can't find it.
   The fonts are the site's own (site/fonts, npm run fonts), served to the page on a local origin; nothing is fetched
   from Google Fonts or anywhere else, and the card waits for the fonts before it is drawn. */
import { readFileSync, copyFileSync, writeFileSync } from "node:fs";
import { buildSync } from "esbuild";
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
/* the free plan's card: what it is on the left, and on the right the front from the page, with the sign waiting for a name */
const PLAN = {
  en: { h: "Every permit to open your store, in order", p: "Free. No email, no account.", name: "Your name here", words: { big: "Coming soon", small: "to your city" } },
  zh: { h: "开店要办的每一项<br>按顺序列好", p: "免费，不用留邮箱，也不用注册", name: "您的店名", words: { big: "即将开业", small: "您的城市" } },
};
const planCard = (w, lang) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<link rel="stylesheet" href="/fonts/fonts.css"><link rel="stylesheet" href="/fonts/fonts-zh-web.css"><link rel="stylesheet" href="/fonts/fonts-zh.css">
<style>html,body{margin:0}body{width:1200px;height:630px;background:#FAFAF8;color:#141413;font-family:Inter,"Noto Sans SC",${lang === "zh-Hant" ? '"Noto Sans CJK TC",' : ""}"Noto Sans CJK SC",sans-serif}
.t{position:absolute;left:0;top:0;bottom:0;width:570px;box-sizing:border-box;padding:64px 44px 66px 64px;display:flex;flex-direction:column}
.b{display:flex;align-items:center;gap:12px;font:500 32px/1 Inter,sans-serif;letter-spacing:-.5px}.b svg{width:32px;height:32px}
h1{margin:auto 0 0;font:400 72px/1.04 Newsreader,Georgia,serif;letter-spacing:-.03em;text-wrap:balance}
html[lang^=zh] h1{font:600 56px/1.28 Inter,"Noto Sans SC",${lang === "zh-Hant" ? '"Noto Sans CJK TC",' : ""}"Noto Sans CJK SC",sans-serif;letter-spacing:0}
p{margin:26px 0 0;font-size:29px;line-height:1.3;color:#5E5D59}canvas{position:absolute;left:570px;top:0;width:630px;height:630px}</style></head>
<body><div class="t"><div class="b">${mark.replace(/<\?xml[^>]*>/, "").replace(/<style>[\s\S]*?<\/style>/, "<style>path{fill:#141413}</style>")}placetta</div><h1>${w.h}</h1><p>${w.p}</p></div><canvas></canvas></body></html>`;
/* the home page's card: its first screen a second and a half in, the forms coming down from the shop's windows, somebody still waiting behind the last of
   them, the sign lit, and the headline's second half under it. Read at a third of its size, in a message. The shop is a still of the page's own
   (scripts/art/street/falling.jpg: the film's frame from 20 to 1,484 across and 78 to 847 down, with no sign on it and nothing over it) */
const at = (x, y, w, h) => `left:${((x - 20) * 1200 / 1464).toFixed(1)}px;top:${((y - 78) * 1200 / 1464).toFixed(1)}px;width:${(w * 1200 / 1464).toFixed(1)}px;height:${(h * 1200 / 1464).toFixed(1)}px`;
const homeCard = (line, lang) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<link rel="stylesheet" href="/fonts/fonts.css"><link rel="stylesheet" href="/fonts/fonts-zh-web.css"><link rel="stylesheet" href="/fonts/fonts-zh.css">
<style>html,body{margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:#0C0B0A;color:#fff;font-family:Inter,"Noto Sans SC",sans-serif}
.s{position:absolute;inset:0;width:100%;height:100%}i{position:absolute;${at(240, 110, 1060, 250)};background:url(/img/sign/${lang === "en" ? "en" : "zh"}.webp) 0 0/100% 200% no-repeat}i+i{background-position:0 100%}
.m{position:absolute;${at(234, 372, 88, 136)};display:grid;place-items:center;font:600 62px/1 Newsreader,"Noto Serif SC",${lang === "zh-Hant" ? '"Noto Serif CJK TC",' : ""}serif;color:#4A4038;transform:scaleX(.865)}
.g{position:absolute;inset:0;background:linear-gradient(0deg,#0C0B0A 0,rgba(12,11,10,.94) 12%,rgba(12,11,10,.5) 22%,rgba(12,11,10,0) 32%),linear-gradient(180deg,rgba(12,11,10,.55) 0,rgba(12,11,10,0) 14%),linear-gradient(90deg,rgba(12,11,10,.6) 0,rgba(12,11,10,0) 9%,rgba(12,11,10,0) 91%,rgba(12,11,10,.6) 100%)}
h1{position:absolute;left:0;right:0;bottom:30px;margin:0;text-align:center;font:italic 400 72px/1.06 Newsreader,Georgia,serif;letter-spacing:-.018em}html[lang^=zh] h1{bottom:34px;font:400 56px/1.2 "Noto Serif SC",${lang === "zh-Hant" ? '"Noto Serif CJK TC",' : ""}"Noto Serif CJK SC",serif;letter-spacing:.02em}h1 span{display:inline-block}
.b{position:absolute;left:26px;top:22px;display:flex;align-items:center;gap:9px;font:500 28px/1 Inter,sans-serif;letter-spacing:-.5px}.b svg{width:28px;height:28px}</style></head>
<body><img class="s" src="/falling.jpg" alt=""><i></i><i></i><b class="m">${lang === "en" ? "Y" : "您"}</b><div class="g"></div><div class="b">${mark.replace(/<\?xml[^>]*>/, "").replace(/<style>[\s\S]*?<\/style>/, "<style>path{fill:#fff}</style>")}placetta</div><h1>${line}</h1></body></html>`;
const ORIGIN = "http://og.local";
const browser = await pw.chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
let html = "";
await page.route("**/*", route => {
  const u = new URL(route.request().url());
  if (u.origin !== ORIGIN) return route.abort();
  if (u.pathname === "/") return route.fulfill({ contentType: "text/html; charset=utf-8", body: html });
  if (/^\/fonts\/[\w./-]+$/.test(u.pathname) && !u.pathname.includes("..")) return route.fulfill({ path: "site" + u.pathname, contentType: u.pathname.endsWith(".css") ? "text/css" : "font/woff2" });
  if (/^\/img\/sign\/[\w-]+\.webp$/.test(u.pathname)) return route.fulfill({ path: "site" + u.pathname, contentType: "image/webp" });
  if (u.pathname === "/falling.jpg") return route.fulfill({ path: "scripts/art/street/falling.jpg", contentType: "image/jpeg" });
  if (u.pathname === "/media/plan/shop-shut.jpg") return route.fulfill({ path: "site" + u.pathname, contentType: "image/jpeg" });
  return route.fulfill({ status: 404, body: "" });
});
const { toHant } = await import("../hant.mjs");
const drawPlan = async () => {
  const code = buildSync({ entryPoints: ["src/site/front.ts"], bundle: true, write: false, format: "iife", globalName: "Front", target: "es2020" }).outputFiles[0].text, deep = o => JSON.parse(toHant(JSON.stringify(o)));
  for (const [l, w, lang] of [["", PLAN.en, "en"], ["-zh", PLAN.zh, "zh-CN"], ["-hant", deep(PLAN.zh), "zh-Hant"]]) {
    html = planCard(w, lang); await page.goto(ORIGIN + "/", { waitUntil: "networkidle" }); await page.evaluate(() => document.fonts.ready); await page.addScriptTag({ content: code });
    await page.evaluate(async w => { const i = new Image(); i.src = "/media/plan/shop-shut.jpg"; await i.decode(); await Promise.all(['600 60px "Inter"', '400 120px "Newsreader"', '700 90px "Noto Sans SC"'].map(f => document.fonts.load(f, w.words.big + w.name)));
      Front.square(document.querySelector("canvas"), { shut: i, scene: "shop", name: w.name, sign: 1, off: [], whole: 0, words: w.words }, 630); }, w);
    if (await page.evaluate(() => { const t = document.querySelector(".t"); return t.scrollHeight > 630 || document.querySelector("h1").getBoundingClientRect().top < 120; })) throw new Error(`og: og-plan${l} doesn't fit its card`);
    writeFileSync(`site/media/og-plan${l}.jpg`, await page.screenshot({ type: "jpeg", quality: 88 })); console.log("og:", `site/media/og-plan${l}.jpg`);
  }
};
/** The headline's second half as the page has it, in each script; its first is the sign. */
const drawHome = async () => {
  for (const [l, file, lang] of [["", "index", "en"], ["-zh", "zh", "zh-CN"], ["-hant", "zh-hant", "zh-Hant"]]) {
    const line = /<em id="sgH"[^>]*>([\s\S]*?)<\/em>/.exec(readFileSync(`site/${file}.html`, "utf8"))[1]; html = homeCard(line, lang);
    await page.goto(ORIGIN + "/", { waitUntil: "networkidle" }); await page.evaluate(async h => { await Promise.all(['italic 400 72px "Newsreader"', '600 62px "Newsreader"', '400 56px "Noto Serif SC"', '500 28px "Inter"'].map(f => document.fonts.load(f, h).catch(() => { /* the device's own face, on a device without it */ }))); await document.fonts.ready; }, line.replace(/<[^>]+>/g, "") + "placetta");
    if (await page.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector("h1")); const h = r.getBoundingClientRect(); return h.left < 60 || h.right > 1140 || h.height > 90 || [...document.images].some(i => !i.naturalWidth); })) throw new Error(`og: og-home${l}'s line doesn't fit, or a picture is missing`);
    writeFileSync(`site/media/og-home${l}.jpg`, await page.screenshot({ type: "jpeg", quality: 86 })); console.log("og:", `site/media/og-home${l}.jpg`);
  }
};
if (process.argv.includes("--home")) { await drawHome(); await browser.close(); process.exit(0); }
if (!process.argv.includes("--offers")) await drawPlan();
if (process.argv.includes("--plan")) { await browser.close(); process.exit(0); }
for (const [name, words] of Object.entries(OFFERS)) for (const [l, o] of [["", words.en], ["-zh", words.zh], ["-hant", Object.fromEntries(Object.entries(words.zh).map(([k, v]) => [k, typeof v === "string" ? toHant(v) : Array.isArray(v) ? v.map(([a, b]) => [toHant(a), b]) : v]))]]) {
  html = offer({ ...o, lang: { "": "en", "-zh": "zh-CN", "-hant": "zh-Hant" }[l] });
  await page.goto(ORIGIN + "/", { waitUntil: "networkidle" }); await page.evaluate(() => document.fonts.ready);
  const over = await page.evaluate(() => document.documentElement.scrollHeight > 630 || [...document.querySelectorAll("h1,.f,.p b,.e")].some(e => e.getBoundingClientRect().right > 1200 - 60 || e.scrollWidth > e.clientWidth + 1));
  if (over) throw new Error(`og: ${name}${l} doesn't fit its card`);
  await page.screenshot({ path: `site/media/${name}${l}.png`, type: "png" }); console.log("og:", `site/media/${name}${l}.png`);
}
if (process.argv.includes("--offers")) { await browser.close(); process.exit(0); }
await drawHome();
for (const [file, title, sub] of [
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
