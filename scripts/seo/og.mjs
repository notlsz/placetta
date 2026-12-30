#!/usr/bin/env node
/* Draws the social cards (1200x630) in a headless browser: site/media/og-home.jpg, -zh and -hant (the landing page's first
   screen: its wall, some sheets still up, and its own headline; --home draws only these), site/guides/og.png (the guides' title and their real counts from site/guides/data.json, so the card never shows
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
/* the home page's card: its wall as it stands a few seconds in, and the headline as the page has it. Read at a third of its size, in a message */
const WALL = [["street"], ["f-oc-health-permit"], ["p-family"], ["p-first-shift"], ["p-harvest"], ["p-energy"], ["f-irs-ss4"], ["p-defense"], ["p-mining"], ["p-datacenter"], ["p-manufacturing"], ["f-bos-food-permit"]];
const homeCard = (h1, lang) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<link rel="stylesheet" href="/fonts/fonts.css"><link rel="stylesheet" href="/fonts/fonts-zh-web.css"><link rel="stylesheet" href="/fonts/fonts-zh.css">
<style>html,body{margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:#E9E6DD;display:grid;grid-template-columns:repeat(4,300px);grid-auto-rows:400px;align-content:start}
.t{position:relative;overflow:hidden;background:#15120E;transform:translateY(calc(var(--y)*-1px))}.t img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.t:nth-child(4n+1){--y:36}.t:nth-child(4n+2){--y:196}.t:nth-child(4n+3){--y:104}.t:nth-child(4n){--y:236}.t.f{overflow:visible;background:none}.t.f img{inset:-1%;width:102%;height:102%;transform:rotate(-.6deg);box-shadow:0 1px 3px rgba(24,18,8,.3)}
.t.st img{left:-78.27%;top:0;width:266.67%;height:112.5%;max-width:none;object-fit:fill}.t.st i{position:absolute;left:-38.27%;top:13.75%;width:176.67%;height:31.25%;background:url(/img/sign/${lang === "en" ? "en" : "zh"}.webp) 0 100%/100% 200% no-repeat}
.k{position:absolute;left:236px;top:104px;width:728px;height:422px;box-sizing:border-box;padding:44px 40px 0;border-radius:7px;background:#fff;color:#0F0E0D;text-align:center;box-shadow:0 30px 80px rgba(18,13,6,.45),0 4px 14px rgba(18,13,6,.2)}
.b{display:flex;justify-content:center;align-items:center;gap:12px;font:500 34px/1 Inter,sans-serif;letter-spacing:-.6px}.b svg{width:34px;height:34px}
h1{margin:34px 0 0;font:300 82px/1 Newsreader,Georgia,serif;letter-spacing:-.03em;text-wrap:balance}
html[lang^=zh] h1{margin-top:72px;font:400 53px/1.46 "Noto Serif SC",${lang === "zh-Hant" ? '"Noto Serif CJK TC",' : ""}"Noto Serif CJK SC",serif;letter-spacing:0}h1 span{display:inline-block}</style></head>
<body>${WALL.map(([n]) => n === "street" ? `<div class="t st"><img src="/media/street.webp" alt=""><i></i></div>` : `<div class="t${n[0] === "f" ? " f" : ""}"><img src="/img/yes/${n}${n[0] === "p" ? "-l" : ""}.webp" alt=""></div>`).join("")}
<div class="k"><div class="b">${mark.replace(/<\?xml[^>]*>/, "").replace(/<style>[\s\S]*?<\/style>/, "<style>path{fill:#0F0E0D}</style>")}placetta</div><h1>${h1}</h1></div></body></html>`;
const ORIGIN = "http://og.local";
const browser = await pw.chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
let html = "";
await page.route("**/*", route => {
  const u = new URL(route.request().url());
  if (u.origin !== ORIGIN) return route.abort();
  if (u.pathname === "/") return route.fulfill({ contentType: "text/html; charset=utf-8", body: html });
  if (/^\/fonts\/[\w./-]+$/.test(u.pathname) && !u.pathname.includes("..")) return route.fulfill({ path: "site" + u.pathname, contentType: u.pathname.endsWith(".css") ? "text/css" : "font/woff2" });
  if (/^\/(img\/(yes|sign)\/[\w-]+|media\/street)\.webp$/.test(u.pathname)) return route.fulfill({ path: "site" + u.pathname, contentType: "image/webp" });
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
/** The headline as the page has it, in each script. */
const drawHome = async () => {
  for (const [l, file, lang] of [["", "index", "en"], ["-zh", "zh", "zh-CN"], ["-hant", "zh-hant", "zh-Hant"]]) {
    const h1 = /<h1 id="ysH"[^>]*>([\s\S]*?)<\/h1>/.exec(readFileSync(`site/${file}.html`, "utf8"))[1]; html = homeCard(h1, lang);
    await page.goto(ORIGIN + "/", { waitUntil: "networkidle" }); await page.evaluate(async h => { await Promise.all(['300 82px "Newsreader"', '400 62px "Noto Serif SC"', '500 34px "Inter"'].map(f => document.fonts.load(f, h).catch(() => { /* the device's own face, on a device without it */ }))); await document.fonts.ready; }, h1.replace(/<[^>]+>/g, "") + "placetta");
    if (await page.evaluate(() => { const k = document.querySelector(".k").getBoundingClientRect(), h = document.querySelector("h1").getBoundingClientRect(); return h.bottom > k.bottom - 40 || [...document.images].some(i => !i.naturalWidth); })) throw new Error(`og: og-home${l} doesn't fit its card, or a picture is missing`);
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
