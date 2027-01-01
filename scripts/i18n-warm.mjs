#!/usr/bin/env node
// Translates the pages people land on into all 32 languages before anyone asks, so a first visit in Japanese or
// Swahili reads in that language from the first paint instead of filling in over a few seconds (docs/LESSONS.md,
// 2026-12-10). It finds the lines the pages show, then asks the live i18n function for the ones a language doesn't have
// yet, well within the function's limit of 12 calls a minute from one address. Only catalog keys are sent, as from any
// visitor's browser; nothing is translated twice.
//
//   node scripts/i18n-warm.mjs --source             the lines read from the pages' own files, every page of the website:
//                                                   no browser, nothing counted as a visit, and what shows only after a
//                                                   click is read too. Runs by itself after every deploy of the server
//                                                   functions (.github/workflows/languages.yml)
//   node scripts/i18n-warm.mjs                      the lines the default pages show, each opened in a browser
//   node scripts/i18n-warm.mjs --langs ja-JP,es-419 --base https://www.placetta.com
//   node scripts/i18n-warm.mjs --source --list      how many lines each page holds, and nothing asked
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("--base", "https://www.placetta.com");
const ALL = Object.keys(Object.fromEntries([...readFileSync(join(ROOT, "supabase/functions/_shared/ui_i18n.ts"), "utf8")
  .split("export const UI_LANGS")[1].split("};")[0].matchAll(/(?:"([\w-]+)"|\b(\w+)):\s*"/g)].map(m => [m[1] || m[2], 1])));
// the largest economies' languages first: a run that is cut short has done the ones most visitors read
const FIRST = ["ja-JP", "de-DE", "fr-FR", "it-IT", "es-ES", "es-419", "pt-BR", "ko-KR", "nl", "sv", "nb", "da", "fi", "ar", "tr", "id-ID", "th", "vi", "hi-IN", "ru", "el", "fil"];
const LANGS = (arg("--langs", "") || [...FIRST.filter(l => ALL.includes(l)), ...ALL.filter(l => !FIRST.includes(l))].join(",")).split(",").filter(Boolean);
export const PAGES = [
  "/", "/about.html", "/customers.html", "/more.html", "/partners.html", "/government.html", "/visas.html", "/together.html", "/services.html", "/trust.html", "/editorial.html", "/privacy.html", "/terms.html",
  "/help/", "/help/essentials/", "/help/billing/", "/help/trouble/",
  "/customers/wakimasu/", "/customers/blankspace/",
  "/guides/", "/guides/irvine/", "/guides/irvine/auto-repair-shop.html", "/guides/new-york/", "/guides/forms/ac-health-permit.html",
];
const PAGE_LIST = (arg("--pages", "") || PAGES.join(",")).split(",").filter(Boolean);

const sleep = ms => new Promise(r => setTimeout(r, ms));
const keys = new Set();

/** Every page of the website and the lines of the scripts it loads, from their files (the guides are read by thousands of
 *  pages from one set of templates, and are asked for as they're opened; Chinese pages have their own words). */
async function fromSource() {
  const { buildCatalog, siteStrings, scriptLines, doorLines, keyOf, norm } = await import("./i18n-catalog.mjs");
  const known = new Set(buildCatalog().s.map(x => x[0])), site = join(ROOT, "site");
  const walk = d => readdirSync(d).flatMap(n => { const f = join(d, n); return statSync(f).isDirectory() ? walk(f) : [f]; });
  const add = (page, text) => { const k = keyOf(norm(text)); if (known.has(k)) { keys.add(k); page.add(k); } };
  const pages = [...readdirSync(site).map(f => join(site, f)), ...["help", "customers", "news"].map(d => join(site, d)).filter(existsSync).flatMap(walk)].filter(f => f.endsWith(".html") && !/(yandex|naver)|\/404\.html$/.test(f));
  for (const f of pages) {
    const html = readFileSync(f, "utf8"); if (/<html[^>]*\blang="zh/.test(html)) continue;
    const page = new Set(); for (const t of siteStrings("", html)) add(page, t);
    for (const m of html.matchAll(/<script[^>]*\bsrc="\/([\w.-]+\.js)/g)) if (!/^(locale|hant)\.js$|\.hant\.js$/.test(m[1]) && existsSync(join(site, m[1]))) for (const t of scriptLines(m[1], ROOT)) add(page, t);
    if (process.argv.includes("--list")) console.log(`${f.slice(site.length + 1)}: ${page.size} lines`);
  }
  // the sign by the register: its maker draws the form from src/door/data.ts
  for (const t of doorLines(readFileSync(join(ROOT, "src/door/data.ts"), "utf8"))) add(new Set(), t);
  return pages.length;
}
/** What each page shows when it's opened (in Japanese, so every English line is looked up). */
async function fromBrowser() {
  const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
    .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
    .catch(() => import("/home/claude/.npm-global/lib/node_modules/playwright/index.mjs"));
  const exe = process.env.CHROMIUM_PATH || (existsSync("/usr/bin/google-chrome") && !process.env.CI ? "/usr/bin/google-chrome" : "");

  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  for (const path of PAGE_LIST) {
    const p = await browser.newPage();
    await p.addInitScript(() => { localStorage.setItem("placetta-speak", "ja-JP"); localStorage.setItem("placetta-lang", "en"); });
    try {
      await p.goto(BASE + path, { waitUntil: "networkidle", timeout: 60000 });
      await p.waitForTimeout(2500);
      // scroll so text drawn on the way down is read too
      await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } });
      await p.waitForTimeout(800);
      const got = await p.evaluate(() => (window.PlacettaLocale && PlacettaLocale.used) ? PlacettaLocale.used() : []);
      got.forEach(k => keys.add(k));
      console.log(`${path}: ${got.length} keys`);
    } catch (e) { console.log(`${path}: skipped (${String(e).slice(0, 80)})`); }
    await p.close();
  }
  await browser.close();
  return PAGE_LIST.length;
}

// 1. the lines
const pages = process.argv.includes("--source") ? await fromSource() : await fromBrowser();
console.log(`${keys.size} lines across ${pages} pages; ${LANGS.length} languages`);
if (process.argv.includes("--list")) process.exit(0);

// 2. each language: what it already has, then the rest, 240 keys a call. Three languages side by side share four calls a
// minute: the function allows twelve from one address, but the models are on the account Odelia talks to customers with,
// and they come first. A first fill of everything takes about an hour and a half; after that, minutes. Each call says proof:
// the function has a second model read the lines of the pages people land on beside the English, and makes anew the ones
// nobody read (its answer to ?old=1). Lines a person wrote (scripts/i18n-own) are never asked for.
const { ownLines, buildCatalog, contexts } = await import("./i18n-catalog.mjs"), { strays } = await import("./i18n-whose.mjs"), OWN = ownLines(), CAT = buildCatalog(), S = new Map(CAT.s); CAT.at = contexts(ROOT, CAT);
// The function on the server has to be the one in this commit: the site's files are live minutes after a push and the function two hours
// later, and a fill made with the one before keeps what was wrong with it, in 33 languages (docs/LESSONS.md, 2026-12-27)
const HERE = /READ_TWICE = "([^"]+)"/.exec(readFileSync(join(ROOT, "supabase/functions/i18n/index.ts"), "utf8"))[1], THERE = (await (await fetch(`${BASE}/i18n-api?lang=${LANGS[0]}&old=1&warm=${Date.now()}`)).json()).v || "an older one";
if (HERE !== THERE) { console.log(`nothing filled: the server's function is ${THERE}, this is ${HERE}; the deploy that brings it fills the pages`); process.exit(0); }
let calls = 0, made = 0, next = 0, broken = "", older = ""; const read = {}, strange = new Set();
const slot = async () => { const now = Date.now(), at = Math.max(now, next); next = at + 15000; await sleep(at - now); };
const post = async (lang, batch, again) => {
  for (let tries = 0; tries < 6; tries++) {
    await slot();
    const r = await fetch(BASE + "/i18n-api", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang, keys: batch, proof: true, ...(again ? { again } : {}) }) }).catch(() => null);
    calls++;
    if (r && r.status === 429) { next = Math.max(next, Date.now() + 60000); continue; }
    if (!r || !r.ok) { console.log(`  ${lang}: ${r ? r.status : "no answer"}`); await sleep(5000 * (tries + 1)); continue; }
    const j = await r.json(), left = new Set(j.left || []); for (const k of j.unknown || []) strange.add(k);
    return Object.keys(j.t || {}).filter(k => !left.has(k));
  }
  return [];
};
const warm = async (lang) => {
  const all = async () => (await fetch(`${BASE}/i18n-api?lang=${encodeURIComponent(lang)}&old=1&warm=${Date.now()}`)).json(), j = await all(), have = new Set(Object.keys(j.t || {})), old = new Set(j.old || []);
  const asked = [...keys].filter(k => !OWN[lang]?.[k]);
  let missing = asked.filter(k => !have.has(k) || old.has(k));
  const before = missing.length, again = missing.filter(k => have.has(k)).length;
  // a key the model couldn't translate acceptably comes back missing: two more tries, then it's left for a visitor
  for (let round = 0; round < 3 && missing.length; round++) {
    const done = new Set();
    for (let i = 0; i < missing.length; i += 240) {
      if (broken || older) return missing.length;
      const batch = missing.slice(i, i + 240), got = await post(lang, batch); got.forEach(k => done.add(k));
      // most of a first batch is news to the function: these pages are newer than it is, by a push whose functions aren't live yet. That is nobody's fault, and
      // the deploy that brings it fills them (2026-12-31: a red cross on main for a page that was only early). Nothing more is asked of it
      if (!round && !i && batch.filter(k => strange.has(k)).length > batch.length / 2) { older = `${lang}: ${batch.filter(k => strange.has(k)).length} of the first ${batch.length} lines are news to the server's function`; return missing.length; }
      // most of a first batch refused: the models' answers aren't what the function reads, and asking for the rest three times would only cost
      if (!round && !i && batch.length > 100 && got.length < batch.length / 2) { broken = `${lang}: ${got.length} of the first ${batch.length} lines were kept`; return missing.length; }
    }
    made += done.size;
    missing = missing.filter(k => !done.has(k));
  }
  // then the whole language is read once by arithmetic: a line whose words go better with the line beside it is asked for once more, and that line
  // with it, away from each other. What still reads so is printed, for a person to read (most are right: Mauritania stands beside Mauritius)
  let now = await all(), doubt = strays(now.t || {}, CAT, lang, OWN[lang]); const last = new Set(now.last || []), anew = [...new Set(doubt.flatMap(d => [d.key, d.of]))].filter(k => k && !last.has(k) && !OWN[lang]?.[k]);
  for (let i = 0; i < anew.length; i += 60) await post(lang, anew.slice(i, i + 60), true);
  if (anew.length) { now = await all(); doubt = strays(now.t || {}, CAT, lang, OWN[lang]); }
  read[lang] = doubt.map(d => `  ${lang} ${d.run ? "run " : ""}${d.gain}: ${S.get(d.key).slice(0, 60)} => ${now.t[d.key].slice(0, 60)}`);
  console.log(`${lang}: ${anew.length} asked for once more, away from their neighbours; ${doubt.length} for a person to read`);
  console.log(`${lang}: ${Object.keys(OWN[lang] || {}).length} written by hand, had ${asked.length - before}, made ${before - missing.length}${again ? ` (${again} of them read again)` : ""}, ${missing.length} left`);
  return missing.length;
};
const queue = [...LANGS], left = {};
await Promise.all(Array.from({ length: Math.min(3, queue.length) }, async () => { while (queue.length) { const l = queue.shift(); left[l] = await warm(l).catch(e => { console.log(`${l}: ${String(e).slice(0, 120)}`); return "failed"; }); } }));
console.log(`done: ${calls} calls, ${made} translations; left: ${JSON.stringify(left)}`);
console.log(Object.values(read).flat().join("\n"));
if (older) { console.log(`stopped early, and not a failure: ${older}; the deploy that brings it fills the pages`); process.exit(0); }
if (broken) { console.log(`FAIL stopped early: ${broken}`); process.exit(1); }
