#!/usr/bin/env node
// Translates the pages people land on into all 32 languages before anyone asks, so a first visit in Japanese or
// Swahili reads in that language from the first paint instead of filling in over a few seconds (docs/LESSONS.md,
// 2026-12-10). It opens each page in a browser, reads the catalog keys it shows (PlacettaLocale.used()), then asks
// the live i18n function for the ones a language doesn't have yet, within the function's limit of 12 calls a minute
// from one address. Only catalog keys are sent, as from any visitor's browser; nothing is translated twice.
//
//   node scripts/i18n-warm.mjs                      every language, the default pages
//   node scripts/i18n-warm.mjs --langs ja-JP,es-419 --base https://www.placetta.com
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("--base", "https://www.placetta.com");
const ALL = Object.keys(Object.fromEntries([...readFileSync(join(ROOT, "supabase/functions/_shared/ui_i18n.ts"), "utf8")
  .split("export const UI_LANGS")[1].split("};")[0].matchAll(/(?:"([\w-]+)"|\b(\w+)):\s*"/g)].map(m => [m[1] || m[2], 1])));
const LANGS = (arg("--langs", "") || ALL.join(",")).split(",").filter(Boolean);
export const PAGES = [
  "/", "/about.html", "/customers.html", "/more.html", "/partners.html", "/trust.html", "/editorial.html", "/privacy.html", "/terms.html",
  "/help/", "/help/essentials/", "/help/billing/", "/help/trouble/",
  "/customers/wakimasu/", "/customers/blankspace/",
  "/guides/", "/guides/irvine/", "/guides/irvine/auto-repair-shop.html", "/guides/new-york/", "/guides/forms/ac-health-permit.html",
];
const PAGE_LIST = (arg("--pages", "") || PAGES.join(",")).split(",").filter(Boolean);

const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
  .catch(() => import("/home/claude/.npm-global/lib/node_modules/playwright/index.mjs"));
const exe = process.env.CHROMIUM_PATH || (existsSync("/usr/bin/google-chrome") && !process.env.CI ? "/usr/bin/google-chrome" : "");
const sleep = ms => new Promise(r => setTimeout(r, ms));

// 1. the keys each page shows (in Japanese, so every English text node is looked up)
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const keys = new Set();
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
console.log(`${keys.size} keys across ${PAGE_LIST.length} pages; ${LANGS.length} languages`);

// 2. each language: what it already has, then the rest, 240 keys a call. The function allows 12 calls a minute from
// one address and a call takes about as long as the model does, so six languages run side by side, sharing one limit
// of 11 calls a minute.
let calls = 0, made = 0, next = 0;
const slot = async () => { const now = Date.now(), at = Math.max(now, next); next = at + 5600; await sleep(at - now); };
const post = async (lang, batch) => {
  for (let tries = 0; tries < 6; tries++) {
    await slot();
    const r = await fetch(BASE + "/i18n-api", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang, keys: batch }) }).catch(() => null);
    calls++;
    if (r && r.status === 429) { next = Math.max(next, Date.now() + 60000); continue; }
    if (!r || !r.ok) { console.log(`  ${lang}: ${r ? r.status : "no answer"}`); await sleep(5000 * (tries + 1)); continue; }
    return Object.keys((await r.json()).t || {});
  }
  return [];
};
const warm = async (lang) => {
  const have = new Set(Object.keys((await (await fetch(`${BASE}/i18n-api?lang=${encodeURIComponent(lang)}&warm=${Date.now()}`)).json()).t || {}));
  let missing = [...keys].filter(k => !have.has(k));
  const before = missing.length;
  // a key the model couldn't translate acceptably comes back missing: two more tries, then it's left for a visitor
  // each round asks in smaller calls: a call of 240 keys runs several model batches side by side, and some of a
  // language in its own script's long paragraphs come back missing; 20 at a time they don't
  for (let round = 0; round < 4 && missing.length; round++) {
    const done = new Set(), size = [240, 60, 20, 10][round];
    for (let i = 0; i < missing.length; i += size) (await post(lang, missing.slice(i, i + size))).forEach(k => done.add(k));
    made += done.size;
    missing = missing.filter(k => !done.has(k));
  }
  console.log(`${lang}: had ${keys.size - before}, translated ${before - missing.length}, ${missing.length} left${missing.length ? ": " + missing.slice(0, 3).join(" ") : ""}`);
  return missing.length;
};
const queue = [...LANGS], left = {};
await Promise.all(Array.from({ length: Math.min(6, queue.length) }, async () => { while (queue.length) { const l = queue.shift(); left[l] = await warm(l); } }));
console.log(`done: ${calls} calls, ${made} translations; left: ${JSON.stringify(left)}`);
