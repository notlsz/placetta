#!/usr/bin/env node
// The live check a language release ends with (docs/LESSONS.md, 2026-12-09 and 2026-12-10): each language, on the
// pages people land on, at a phone's width and a desktop's, on the real site. For every page it reports the share of
// the catalog's English that is shown translated, any Chinese characters the English page doesn't have, the page's
// direction, and anything that scrolls sideways. Names, brands and addresses aren't in the catalog, so they don't count.
//
//   node scripts/i18n-live-check.mjs                          a sample of 10 languages across every script
//   node scripts/i18n-live-check.mjs --langs ja-JP,ar --min 0.95
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("--base", "https://www.placetta.com");
const MIN = Number(arg("--min", "0.95"));
const LANGS = arg("--langs", "ja-JP,es-419,de-DE,ko-KR,hi-IN,ru,th,ar,sw,am").split(",");
const PAGES = arg("--pages", "/,/about.html,/customers.html,/help/,/guides/irvine/auto-repair-shop.html,/guides/forms/ac-health-permit.html").split(",");
const RTL = new Set(["ar", "he", "fa", "ur"]);

const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
  .catch(() => import("/home/claude/.npm-global/lib/node_modules/playwright/index.mjs"));
const exe = process.env.CHROMIUM_PATH || (existsSync("/usr/bin/google-chrome") && !process.env.CI ? "/usr/bin/google-chrome" : "");
const browser = await chromium.launch(exe ? { executablePath: exe } : {});

// what the English page has (so a Chinese character the page itself shows, like 快哉, isn't counted)
const hanOf = {};
for (const path of PAGES) {
  const p = await browser.newPage();
  await p.goto(BASE + path, { waitUntil: "networkidle" });
  hanOf[path] = await p.evaluate(() => (document.body.innerText.match(/[一-鿿]/g) || []).length);
  await p.close();
}

let bad = 0;
const rows = [];
for (const lang of LANGS) for (const path of PAGES) for (const w of [375, 1280]) {
  const p = await browser.newPage({ viewport: { width: w, height: 900 } });
  await p.addInitScript(c => { localStorage.setItem("placetta-speak", c); localStorage.setItem("placetta-lang", "en"); }, lang);
  await p.goto(BASE + path, { waitUntil: "networkidle", timeout: 60000 });
  await p.waitForTimeout(2500);
  const r = await p.evaluate(async () => {
    // a line still in English: three words or more, a quarter of them English's small words (Spanish, German or
    // Swahili written in plain letters isn't counted, a name or a brand isn't either)
    const SMALL = new Set("the and to of for your you a an is are in with on it this that we our be by or from at as each every what how when if not no can will has have its their".split(" "));
    let known = 0, english = 0; const left = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const el = n.parentElement; if (!el || !el.offsetParent || el.closest("script,style,code,pre,textarea,[translate=no],.notranslate,.pl-locale")) continue;
      const t = n.data.replace(/\s+/g, " ").trim();
      // words as the language writes them ("confían" is one word, not "conf" and "an")
      const words = t.toLowerCase().match(/[\p{L}’']+/gu) || [];
      if (words.length < 3 && !/[^\x00-\x7F]/.test(t)) continue;
      if (words.length >= 3 && words.filter(x => SMALL.has(x)).length / words.length >= 0.25) { english++; left.push(t.slice(0, 90)); }
      else known++;
    }
    return { dir: document.documentElement.dir, sideways: document.documentElement.scrollWidth > innerWidth + 1, han: (document.body.innerText.match(/[一-鿿]/g) || []).length, english, known, left: left.slice(0, 14) };
  });
  const share = r.known / Math.max(1, r.known + r.english);
  const wrongScript = lang !== "ja-JP" && r.han > hanOf[path];
  const ok = share >= MIN && !wrongScript && !r.sideways && (r.dir === (RTL.has(lang) ? "rtl" : "ltr"));
  if (!ok) bad++;
  rows.push({ lang, path, w, share: Math.round(share * 1000) / 10, english: r.english, han: r.han - hanOf[path], sideways: r.sideways, dir: r.dir, ok, left: ok ? [] : r.left });
  console.log(`${ok ? "ok  " : "FAIL"} ${lang.padEnd(6)} ${String(w).padStart(4)} ${path.padEnd(42)} ${String(Math.round(share * 1000) / 10).padStart(5)}% translated${r.english ? `, ${r.english} English` : ""}${wrongScript ? `, ${r.han - hanOf[path]} Chinese characters` : ""}${r.sideways ? ", scrolls sideways" : ""}${ok ? "" : "\n       " + r.left.join("\n       ")}`);
  await p.close();
}
await browser.close();
console.log(`\n${rows.length - bad} of ${rows.length} page views pass (at least ${MIN * 100}% of the English translated, no wrong script, nothing sideways, the right direction)`);
process.exit(bad ? 1 : 0);
