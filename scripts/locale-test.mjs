/* The 36 languages, end to end (site/locale.js, src/locale.ts, scripts/i18n-catalog.mjs, supabase/functions/i18n).
     node scripts/locale-test.mjs             the lists and the catalog, then the website and the app in Chromium
     node scripts/locale-test.mjs --no-browser
   The browser half builds the sample app, serves it beside the website and answers /i18n-api itself: each template
   comes back as "[<code>] <the English>", placeholders kept, the way the real function answers with a translation. So
   what's checked is everything but the model: the picker, what gets translated and what doesn't, the language carried
   from the website into the app, Arabic right to left, Chinese and 繁 taking over, and English put back exactly. */
import { execFileSync } from "node:child_process";
import { readFileSync, mkdtempSync, mkdirSync, symlinkSync, readdirSync, existsSync, statSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { buildCatalog, templatesOf, stringsIn } from "./i18n-catalog.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const ok = (c, what, detail) => { if (c) { pass++; console.log("ok   " + what); } else { fail++; console.log("FAIL " + what + (detail !== undefined ? "\n     " + JSON.stringify(detail).slice(0, 600) : "")); } };

/* ------------------------------ the lists ------------------------------ */
const appLangs = [...readFileSync(join(ROOT, "src/langs.ts"), "utf8").matchAll(/\{ code: "([^"]+)", native: "([^"]+)", en: "([^"]+)" \}/g)].map(m => m.slice(1, 4).join("|"));
const siteLangs = [...readFileSync(join(ROOT, "site/locale.js"), "utf8").matchAll(/\["([\w-]+)", "([^"]+)", "([^"]+)"\]/g)].map(m => m.slice(1, 4).join("|"));
ok(appLangs.length === 36, "the app offers 36 languages (Greek added 2026-12-18)", appLangs.length);
ok(JSON.stringify(appLangs) === JSON.stringify(siteLangs), "the website's picker offers the same 36, in the same order, with the same names", { appLangs, siteLangs });
const serverLangs = Object.keys(Object.fromEntries([...readFileSync(join(ROOT, "supabase/functions/_shared/ui_i18n.ts"), "utf8").split("export const UI_LANGS")[1].split("};")[0].matchAll(/"?([a-zA-Z]{2,3}(?:-[A-Z0-9]{2,3})?)"?: "[^"]+"/g)].map(m => [m[1], 1])));
const translated = appLangs.map(x => x.split("|")[0]).filter(c => !/^(en|zh)/.test(c));
ok(translated.length === 33 && translated.every(c => serverLangs.includes(c)) && serverLangs.length === 33, "the server translates exactly the 33 that aren't English or Chinese", { translated, serverLangs });

/* ------------------------------ the catalog ------------------------------ */
const cat = buildCatalog(ROOT), texts = new Set(cat.s.map(x => x[1]));
ok(cat.n > 5000, `the catalog holds the screens' English (${cat.n} templates)`);
for (const t of ["Auto", "Everything is in; Placetta files it", "Download PDF", "License report", "Choose a language", "Search languages", "{0} of {1} approved", "Not tied to a location", "Settings", "Get my plan", "Ask Odelia about permits and licenses",
  // the filings' own words, which every guide page shows (src/forms: names, agencies, renewals, times)
  "Statement of Information (California LLC)", "California Franchise Tax Board", "Does not expire.", "Often issued the same day.",
  // a guide's questions written as plain sentences in its builder, and a sentence a link cuts after its ";"
  "How much do the permits cost to open {0} {1} in {2}?", "Sources checked {0}",
  // the forms' ["English", "中文"] pairs, an HTML template's own words, and an English sentence that names 快哉
  "California Department of Industrial Relations, Division of Workers' Compensation", "5 days or less when filed online; 10 days or more on the PDF forms",
  "How we source and check these guides", "Open your next store without the permit maze. Placetta finds every license your address needs, files the official forms on your OK and keeps them renewed. Its Chinese name is 快哉. It works in English and Chinese."])
  ok(texts.has(t), `the catalog has "${t}"`);
// a site script's { en: "…", zh: "…" } line and its en: ["…", "…"] list (the landing's re-read note, the holiday crew's
// name for screen readers, site/crew.js) and its L() ? "中文" : "English" choice: read as the app's are, or the 32 languages show them in English (2026-12-10)
for (const t of ["Dallas raised its sign permit fee from $281 to $296. We corrected it the same day.",
  "Read at the source {0}", "Re-read {0}:",
  "Odelia in a maroon Christmas hat among her store bots: a bao, a xiaolongbao, a milk tea, a quokka, a croissant, a red panda, a store's Odelia in a green Christmas hat, a reindeer with a red nose, a gingerbread man, a nutcracker, a panda, a highland cow, a little bucket bag, a longan, an egg tart, a bowl of matcha and the moon"])
  ok(texts.has(t), `the catalog has a site script's en: line "${t.slice(0, 60)}…"`);
ok(JSON.stringify(templatesOf('${n} answer${n === 1 ? "" : "s"} needed from you', "`")) === JSON.stringify(["{0} answer needed from you", "{0} answers needed from you"]), "a plural becomes one template per form");
ok(JSON.stringify(templatesOf("Renews ${day(x, \"en\")}", "`")) === JSON.stringify(["Renews {0}"]), "a value becomes a numbered slot");
ok(stringsIn('const a = zh ? "保存" : "Save"; B("Close", "关闭");', false).sort().join("|") === "Close|Save", "the English of a pair and of a zh ? : choice");
ok(![...texts].some(t => (t.match(/[一-鿿]/g) || []).length * 4 > (t.match(/[A-Za-z]/g) || []).length), "nothing Chinese in the English catalog (an English sentence may name 快哉)");
ok(![...texts].some(t => /^(https?:|\/)|^[a-z]+(-[a-z]+)+$/.test(t)), "no addresses or class names in it");
const keys = new Set(cat.s.map(x => x[0]));
ok(keys.size === cat.s.length, "every template has its own key");

/* ------------------------------ the browser ------------------------------ */
// docs/LESSONS.md, 2026-12-10: the website's scripts are read by every browser that opens the site, the old ones too. A
// regex lookbehind ((?<= or (?<!) is a SyntaxError before Safari 16.4, and one in site/locale.js took the 35-language
// picker and every translation off the site on iOS 15. The app may use one; the website's own scripts may not. The
// bundles the build writes into site/ (npm run beam, npm run site:check) are the app's code, built in CI before this
// runs and never committed: they follow the app's rule, so they're not read here (LESSONS.md, 2026-12-11).
{
  const BUILT = new Set(["rollout.js", "beam.js", "run.js", "shift.js", "stores-check.js", "email-check.js", "qr.js", "delaware.js", "plan.js", "desk.js", "desk-pdf.js", "door.js", "door-maker.js", "where.js", "line.js", "card.js", "sign.js", "flag.js", "fill-kit.js", "fill-page.js", "any.js", "ask.js", "ask-engine.js", "ask-ear.js", "briefing.js"]);
  const bad = readdirSync(join(ROOT, "site")).filter(f => f.endsWith(".js") && !BUILT.has(f)).filter(f => /\(\?<[=!]/.test(readFileSync(join(ROOT, "site", f), "utf8")));
  ok(!bad.length, "no website script uses a regex lookbehind (older Safari can't parse it)", bad);
  // a bundle a page loads is read by the same old browsers, so the app code it's built from may hold none either:
  // stores-check.js carries ~140 of the app's lookbehinds and no page loads it now (the landing went back to Oct 15's);
  // putting it back on a page fails here until those are rewritten (LESSONS.md, 2026-12-11)
  const SRC = { "beam.js": "src/site/beam.tsx", "run.js": "src/site/run.tsx", "shift.js": "src/site/shift.tsx", "stores-check.js": "src/site/stores-check.ts", "email-check.js": "src/site/email-check.ts", "qr.js": "src/site/qr.ts", "delaware.js": "src/site/delaware.ts", "plan.js": "src/site/plan.ts", "line.js": "src/site/line.ts", "card.js": "src/site/card.ts", "desk.js": "src/site/desk.ts", "desk-pdf.js": "src/site/desk-pdf.ts", "door.js": "src/site/door.ts", "door-maker.js": "src/site/door-maker.ts", "where.js": "src/site/where.ts", "sign.js": "src/site/sign.ts", "flag.js": "src/site/flag.ts", "fill-kit.js": "src/site/fill-kit.ts", "fill-page.js": "src/site/fill-page.ts", "any.js": "src/site/any.ts", "ask.js": "src/site/ask.ts" };
  // a bundle takes no name the repository already holds: the build writes over the page's own script and .gitignore hides
  // it (the fill button's script was first called fill.js, the home page's own: LESSONS.md, 2026-12-26)
  // (both commands that build one: this read only site:check, and the crew's games were built over the landing page's crew.js, 2027-01-01)
  const { scripts: RUN } = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")), made = [...`${RUN["site:check"]} ${RUN.beam}`.matchAll(/src\/site\/([\w-]+)\.tsx?/g)].map(m => `${m[1]}.js`);
  const held = execFileSync("git", ["ls-files", "--", ...made.map(f => `site/${f}`)], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
  ok(!held.length && made.every(f => BUILT.has(f)), "no script the build makes has the name of one the repository holds", [...held, ...made.filter(f => !BUILT.has(f))]);
  const pages = readdirSync(join(ROOT, "site")).filter(f => /\.(html|js)$/.test(f) && !BUILT.has(f)).map(f => readFileSync(join(ROOT, "site", f), "utf8")).join("\n");
  const graph = start => {
    const seen = new Set(), todo = [join(ROOT, start)];
    while (todo.length) {
      const f = todo.pop();
      if (seen.has(f)) continue;
      seen.add(f);
      for (const m of readFileSync(f, "utf8").matchAll(/(?:from\s*|import\s*\(?\s*)["'](\.[^"'?]+)["']/g)) {
        const base = join(f, "..", m[1]);
        const hit = ["", ".ts", ".tsx", ".js", ".mjs", "/index.ts", "/index.tsx"].map(x => base + x).find(x => existsSync(x) && statSync(x).isFile() && /\.[mc]?[jt]sx?$/.test(x));
        if (hit) todo.push(hit);
      }
    }
    return [...seen];
  };
  for (const [name, src] of Object.entries(SRC)) {
    if (!new RegExp(`["'/]${name.replace(".", "\\.")}["']`).test(pages) && name !== "desk-pdf.js" && name !== "fill-page.js" && name !== "any.js") continue;   // (desk.js and the app ask for those two themselves)
    // the file a browser gets, when it's built; else everything its source names, types and all (plan.ts names desk.ts's types, and through them half the app's)
    const built = join(ROOT, "site", name), lb = existsSync(built) ? (/\(\?<[=!]/.test(readFileSync(built, "utf8")) ? [name] : []) : graph(src).filter(f => /\(\?<[=!]/.test(readFileSync(f, "utf8"))).map(f => f.slice(ROOT.length + 1));
    ok(!lb.length, `${name}, which a page loads, is built from code with no regex lookbehind`, lb);
  }
  // ask-engine.js is the app's own reading of a line, lookbehinds and all: its page asks the browser first, and sends the line elsewhere (test:ask-page plays one that can't)
  ok(/if \(UNREAD\) return Promise\.reject/.test(readFileSync(join(ROOT, "src/site/ask.ts"), "utf8")), "/ask doesn't send its engine to a browser that can't read it");
}
if (process.argv.includes("--no-browser")) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
  .catch(() => import("/home/claude/.npm-global/lib/node_modules/playwright/index.mjs"));

const dir = mkdtempSync(join(tmpdir(), "placetta-locale-"));
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
console.log("Building the sample app ...");
const b = spawnSync("npx", ["vite", "build", "--mode", "sample", "--outDir", join(dir, "app"), "--emptyOutDir", "--logLevel", "error"], { stdio: "inherit", cwd: ROOT });
if (b.status !== 0) { console.error("locale-test: the sample build failed"); process.exit(1); }
// the website beside it, as production serves both from one origin
for (const n of readdirSync(join(ROOT, "site"))) if (n !== "app" && n !== "i18n" && !existsSync(join(dir, n))) symlinkSync(join(ROOT, "site", n), join(dir, n));
// the catalog as a build writes it (it's never committed)
mkdirSync(join(dir, "i18n")); writeFileSync(join(dir, "i18n/catalog.json"), JSON.stringify(cat));
const port = await new Promise(r => { const s = createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
const server = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", dir], { stdio: "ignore" });
process.on("exit", () => server.kill());
const BASE = `http://127.0.0.1:${port}`;
for (let i = 0; i < 50; i++) { try { if ((await fetch(BASE + "/index.html")).ok) break; } catch { /* starting */ } await new Promise(r => setTimeout(r, 100)); }

const SRC = new Map(cat.s);
const exe = process.env.CHROMIUM_PATH || (!process.env.CI && existsSync("/usr/bin/google-chrome") ? "/usr/bin/google-chrome" : "");
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
async function page(width = 1280, height = 900, late = 0) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  const p = await ctx.newPage();
  // a slow machine, made on purpose: the catalog arrives `late` ms after it's asked for, so the page's first question
  // to the server leaves later than any fixed wait (LESSONS.md, 2026-12-11, "about.html in Arabic was counted")
  if (late) await p.route("**/i18n/catalog.json", async route => { await new Promise(r => setTimeout(r, late)); await route.continue(); });
  p.errors = [];
  p.on("pageerror", e => p.errors.push(String(e)));
  p.asked = 0;
  // the translations asked for and not yet answered, and when the last one was answered (quiet, below)
  p.pending = 0; p.lastAt = Date.now();
  // when each language was last asked for (asked(), below, waits for the one a step switched to)
  p.askedAt = {};
  // the server, answering as the real one does: kept translations on GET, new ones on POST, catalog keys only
  await p.route("**/i18n-api**", async route => {
    const req = route.request();
    if (req.method() === "GET") return route.fulfill({ json: { lang: new URL(req.url()).searchParams.get("lang"), t: {} } });
    const body = JSON.parse(req.postData() || "{}");
    p.asked += body.keys.length; p.pending++; p.askedAt[body.lang] = Date.now();
    // Arabic as Arabic letters of the same length (a layout check needs the real script and a real length); the others
    // marked "[code] English"
    const A = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي", arabic = src => src.replace(/\{\d+\}|[A-Za-z]/g, c => c.length > 1 ? c : A[(c.toLowerCase().charCodeAt(0) - 97) % A.length]);
    const t = Object.fromEntries(body.keys.filter(k => SRC.has(k)).map(k => [k, body.lang === "ar" ? arabic(SRC.get(k)) : `[${body.lang}] ${SRC.get(k)}`]));
    await route.fulfill({ json: { lang: body.lang, t } }).finally(() => { p.pending--; p.lastAt = Date.now(); });
  });
  return p;
}
/** Visible text on the page: how much carries a translation marker, and how much is English left as it was. */
const visible = p => p.evaluate(() => {
  const out = { marked: 0, english: 0, samples: [] };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.data.trim(), el = n.parentElement;
    if (!t || !/[A-Za-z\u0600-\u06FF]{3}/.test(t) || !el || el.closest("script,style,noscript,.pl-locale,svg,code,pre,textarea")) continue;
    // an address, an email, a key: the same in every language
    if (/^[\w.+-]+@[\w.-]+\.?$|^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?\.?$|^(Ctrl|Cmd|⌘)\s?\w$/.test(t)) continue;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (!r.width || !r.height || cs.visibility === "hidden" || cs.display === "none") continue;
    if (/^\[[\w-]+\] /.test(t) || /[\u0600-\u06FF]{3}/.test(t)) out.marked++; else { out.english++; if (out.samples.length < 30) out.samples.push(t.slice(0, 60)); }
  }
  return out;
});
/** Until the page has stopped asking for translations: none in flight and none answered for 700 ms (site/locale.js asks
 *  for the next 240 words 250 ms after an answer), at most 15 s. A translated heading isn't a translated page: the
 *  heading comes in the first answer and the rest of the page in the next (LESSONS.md, 2026-12-11). */
const quiet = async p => { const end = Date.now() + 15000; while (Date.now() < end && (p.pending || Date.now() - p.lastAt < 700)) await p.waitForTimeout(100); };
/** What is on the page once `share` of it is translated, or after 20 s whatever there is: under load the next question can leave more than
 *  700 ms after an answer, and "quiet" then counts a page half way (270 of 627 pieces, 2026-12-31). The bar is the same; only the wait is. */
const turned = async (p, share) => { const end = Date.now() + 20000; for (;;) { const v = await visible(p); if (v.marked / (v.marked + v.english) > share || Date.now() > end) return v; await p.waitForTimeout(300); await quiet(p); } };
const settle = p => p.waitForTimeout(900).then(() => quiet(p));
/** After a change of language that must ask the server: wait for the first question to be on its way (at most 8 s),
 *  then settle. settle alone reads "quiet" when the page hasn't asked yet, which a slow machine does 900 ms after the
 *  click: GitHub's runner counted Settings > Español before its first answer (dcbb48a92, 2026-12-11). */
/* With `lang`, the question must be for that language: opening the language picker in Arabic asks for the picker's
   own words in Arabic, and that answer, landing after `since`, read as "the page has asked" before the page had asked
   for a word of Spanish (Dec 12, the third red main from this line). */
const asked = async (p, since, lang) => {
  const end = since + (lang ? 15000 : 8000);
  while (Date.now() < end && (lang ? (p.askedAt[lang] ?? 0) < since : !p.pending && p.lastAt < since)) await p.waitForTimeout(100);
  if (process.env.LOCALE_SHOW && lang) console.log("     asked:", JSON.stringify({ waited: Date.now() - since, askedAt: Object.fromEntries(Object.entries(p.askedAt).map(([k, v]) => [k, v - since])), answeredAfterClick: p.lastAt - since }));
  await settle(p);
};
/** Pieces of text drawn over each other: visible elements with their own words whose boxes cover each other by more
 *  than a third of the smaller one (one inside the other doesn't count). */
const overlaps = p => p.evaluate(() => {
  // text scrolled up behind the pinned header is hidden by it, not drawn over it (2026-12-13: a taller footer left the
  // final heading under the Arabic header's links when the step scrolls to the footer's box)
  let hd = document.querySelector("header");
  while (hd && hd !== document.body && !/fixed|sticky/.test(getComputedStyle(hd).position)) hd = hd.parentElement;
  const hb = hd && hd !== document.body ? hd.getBoundingClientRect().bottom : 0;
  const els = [...document.querySelectorAll("body *")].filter(e => {
    if (e.closest(".pl-locale,script,style,svg,[aria-hidden=true]")) return false;
    if (hb && !hd.contains(e) && e.getBoundingClientRect().top < hb) return false;
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim().length > 1)) return false;
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight && cs.visibility !== "hidden" && +cs.opacity > 0.05;
  }).slice(0, 400);
  const box = els.map(e => e.getBoundingClientRect());
  let n = 0; const ex = [];
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    if (els[i].contains(els[j]) || els[j].contains(els[i])) continue;
    const a = box[i], b = box[j], w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w > 0 && h > 0 && w * h > 0.34 * Math.min(a.width * a.height, b.width * b.height)) { n++; if (ex.length < 4) ex.push([els[i].textContent.trim().slice(0, 30), els[j].textContent.trim().slice(0, 30)]); }
  }
  return { n, ex };
});

// 1. the website: the picker at the foot, bottom right
{
  const p = await page();
  await p.goto(BASE + "/index.html");
  await p.waitForSelector(".pl-locale-btn");
  const hero = await p.locator("h1").first().innerText();
  const baseOverlaps = await overlaps(p), baseLogo = await p.evaluate(() => document.querySelector("header a, nav a").getBoundingClientRect().left);
  const box = await p.evaluate(() => { const b = document.querySelector(".pl-locale-btn").getBoundingClientRect(), l = document.querySelector(".flinks").getBoundingClientRect(), m = document.querySelector(".fbase .fmade").getBoundingClientRect(); return { right: Math.round(l.right - b.right), mid: Math.round((b.top + b.bottom) / 2 - (m.top + m.bottom) / 2), last: document.documentElement.scrollHeight - (b.bottom + scrollY) }; });
  ok(Math.abs(box.right) <= 1 && Math.abs(box.mid) <= 1, "the website's picker sits bottom right, flush with the footer's links, on one line with the small print", box);
  ok((await p.locator(".pl-locale-btn").innerText()).replace(/\s+/g, " ").trim() === "English United States", "it says English, United States");
  ok(!(await p.locator("#lBtn").count()), "the old EN / 中文 menu under the slogan is gone (one language control in the footer)");
  await p.locator(".pl-locale-btn").click();
  ok((await p.locator(".pl-locale-list li[data-code]").count()) === 36, "it lists all 36 languages");
  ok(await p.locator(".pl-locale-q").evaluate(e => document.activeElement === e), "its search box has the focus");
  await p.locator(".pl-locale-q").fill("esp");
  ok((await p.locator(".pl-locale-list li[data-code]").count()) === 2, "searching \"esp\" finds the two Spanish");
  await p.keyboard.press("Enter");
  await settle(p);
  ok(await p.evaluate(() => document.documentElement.lang) === "es-419", "Enter picks the first: <html lang> is es-419");
  await p.waitForFunction(() => ((document.querySelector("h1") || {}).innerText || "").startsWith("[es-419]"), null, { timeout: 10000 }).catch(() => {});
  ok((await p.locator("h1").first().innerText()).startsWith("[es-419]"), "the hero is translated", await p.locator("h1").first().innerText());
  await quiet(p);
  const v = await turned(p, .85);
  ok(v.marked > 40 && v.marked / (v.marked + v.english) > 0.85, `the page's visible text is translated (${v.marked} of ${v.marked + v.english} pieces)`, v);
  ok(p.asked > 0 && p.asked <= 2000, `it asked the server only for catalog templates (${p.asked})`);
  // the sign over the shop: the page's own two words there are a picture, in English and in Chinese. In any other language they are
  // built by the sign's maker, as a name is: "Your brand" hung in English over a page in Japanese (2026-12-26)
  const hung = () => p.waitForFunction(() => { const n = document.getElementById("sgN"), z = n.querySelectorAll(".sg-z"); return n.classList.contains("own") && z.length === 2 && !z[1].style.getPropertyValue("--a"); }, null, { timeout: 12000 }).then(() => 1, () => 0);
  const sign = () => p.evaluate(() => {
    const l = document.getElementById("sgL"), n = document.getElementById("sgN"), z = n.querySelector(".sg-z"), R = e => e.getBoundingClientRect(); let a = 0, b = 0;
    if (z && z.width) { const d = z.getContext("2d").getImageData(0, 0, z.width, z.height).data; a = z.width; for (let i = 0; i < z.height; i++) for (let j = 0; j < z.width; j++) if (d[(i * z.width + j) * 4 + 3] > 251) { if (j < a) a = j; if (j > b) b = j; } }
    const k = z && z.width ? R(z).width / z.width : 0;
    return { words: l.textContent.replace(/\u200b/g, ""), picture: getComputedStyle(document.querySelector(".sg-y")).display, built: k ? +((b - a) * k / R(l).width).toFixed(2) : 0, inside: k > 0 && R(z).left + a * k > R(n).left && R(z).left + b * k < R(n).right, box: document.getElementById("sgM").textContent };
  });
  const said = await hung() && await sign();
  ok(said && said.words === "[es-419] Your brand" && said.picture === "none" && Math.abs(said.built - 1) < .14 && said.inside && said.box === "[", "the sign over the shop says it in the language, built as a name is, and so does the light box by the door", said);
  await p.evaluate(() => document.getElementById("sgI").focus({ preventScroll: true })); await p.waitForTimeout(250); const bare = await sign();
  await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(60); const again = await hung() && await sign();
  ok(bare.words === "" && !bare.built && bare.picture === "none" && again && again.words === "[es-419] Your brand" && Math.abs(again.built - 1) < .14, "opened and left with nothing written, it says so again, and never in English", { bare, again });
  ok((await p.locator(".pl-locale-btn").innerText()).replace(/\s+/g, " ").trim() === "Español Latinoamérica", "the picker shows the language in its own words");
  ok(await p.evaluate(() => [PlacettaLocale.translate("Dec 9, 2026"), PlacettaLocale.translate("December 2026"), PlacettaLocale.translate("Sat")].every(x => x && !/Dec|Sat/.test(x))), "dates and days are written as the language writes them", await p.evaluate(() => [PlacettaLocale.translate("Dec 9, 2026"), PlacettaLocale.translate("December 2026"), PlacettaLocale.translate("Sat")]));
  await p.evaluate(() => PlacettaLocale.translate("“Placetta got it done in 2 weeks instead of 4 months.”")); await p.waitForTimeout(1500);
  const quoted = await p.evaluate(() => PlacettaLocale.translate("“Placetta got it done in 2 weeks instead of 4 months.”"));
  ok(/^“\[es-419\].*”$/.test(quoted || ""), "a quotation in “ ” is translated inside its own marks", quoted);
  const parts = ["Statement of Information (California LLC): Does not expire.", "Does not expire. Often issued the same day."];
  await p.evaluate(ps => ps.forEach(x => PlacettaLocale.translate(x)), parts); await p.waitForTimeout(1500);
  const joined = await p.evaluate(ps => ps.map(x => PlacettaLocale.translate(x)), parts);
  const slot = "Licenses and permits to open an auto repair shop in Irvine";
  await p.evaluate(x => PlacettaLocale.translate(x), slot); await p.waitForTimeout(1500);
  await p.evaluate(x => PlacettaLocale.translate(x), slot); await p.waitForTimeout(1500);
  const slotted = await p.evaluate(x => PlacettaLocale.translate(x), slot);
  ok(/^\[es-419\]/.test(slotted || "") && /\[es-419\] auto repair shop/.test(slotted) && !/\ban\b/.test(slotted), "a template's slot is translated too, and a bare English article dropped", slotted);
  ok(/^\[es-419\].*: \[es-419\]/.test(joined[0] || "") && /^\[es-419\].* \[es-419\]/.test(joined[1] || ""), "a line put together from two of the catalog's (\"Name: detail\", two sentences) is translated part by part", joined);
  ok(await p.locator("#fask").evaluate(e => e.value === ""), "what a person types is never touched");
  await p.locator("#fask").fill("Need a permit");
  await settle(p);
  ok(await p.locator("#fask").inputValue() === "Need a permit", "and their words stay theirs");
  // carried over a reload
  await p.reload(); await settle(p);
  await p.waitForFunction(() => ((document.querySelector("h1") || {}).innerText || "").startsWith("[es-419]"), null, { timeout: 10000 }).catch(() => {});
  ok((await p.locator("h1").first().innerText()).startsWith("[es-419]"), "after a reload it's still Spanish");
  // Arabic: right to left. The street isn't turned around: the film, the sign, the light box and the snow's edge stand where they do in Spanish
  const street = () => p.evaluate(() => { const m = document.querySelector(".sg-w").getBoundingClientRect(), mid = (m.left + m.right) / 2; return [".sg-v", "#hVid", "#sgN", "#sgM", "#sgTop"].map(q => Math.round(document.querySelector(q).getBoundingClientRect().left - mid)).join(); }), before = await street();
  await p.locator(".pl-locale-btn").click(); await p.locator(".pl-locale-q").fill("arab"); await p.keyboard.press("Enter"); await settle(p);
  // the direction turns at once; the words come from the server a moment later (on a slow CI machine, more than a settle)
  await p.waitForFunction(() => /[\u0600-\u06FF]/.test((document.querySelector("h1") || {}).innerText || ""), null, { timeout: 10000 }).catch(() => {});
  ok(await p.evaluate(() => document.documentElement.dir) === "rtl" && /[\u0600-\u06FF]/.test(await p.locator("h1").first().innerText()), "Arabic reads right to left");
  ok(await p.evaluate(() => document.querySelectorAll("style[data-pl-rtl]").length > 1 && [...document.querySelectorAll('link[rel~=stylesheet]')].filter(l => new URL(l.href).origin === location.origin).every(l => l.media === "not all")), "every stylesheet is mirrored, the originals switched off");
  const after = await street(); ok(after === before, "the shop on the first screen stands where it stood: a street has no reading direction", { before, after });
  const logoAr = await p.evaluate(() => { const r = document.querySelector("header a, nav a").getBoundingClientRect(); return { l: r.left, r: innerWidth - r.right }; });
  ok(logoAr.r < logoAr.l, "the logo moves to the right, as an Arabic page reads", logoAr);
  const ovAr = await overlaps(p);
  ok(ovAr.n <= baseOverlaps.n + 1, `no text drawn over other text that English doesn't have (${ovAr.n}, English ${baseOverlaps.n})`, ovAr);
  ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), "and nothing scrolls sideways");
  // the header's 中文 wins
  await p.locator("header [data-lang=zh], nav [data-lang=zh]").first().click(); await settle(p);
  const zh = await p.locator("h1").first().innerText();
  ok(/[一-鿿]/.test(zh) && !zh.startsWith("["), "the header's 中文 shows the page's own Chinese, nothing translated over it", zh);
  ok(await p.evaluate(() => document.documentElement.dir) === "ltr" && (await p.locator(".pl-locale-btn").innerText()).includes("简体中文"), "left to right again, and the picker says 简体中文");
  // English: exactly as it was
  await p.locator(".pl-locale-btn").click(); await p.locator(".pl-locale-q").fill("english"); await p.keyboard.press("Enter"); await settle(p);
  ok(await p.locator("h1").first().innerText() === hero, "English: the page exactly as it was", { hero, now: await p.locator("h1").first().innerText() });
  const back = await visible(p);
  ok(back.marked === 0, "nothing translated is left on screen", back);
  ok(await p.evaluate(() => document.documentElement.dir === "ltr" && document.querySelectorAll("style[data-pl-rtl]:not([data-pl-locale])").length === 0 && [...document.querySelectorAll('link[rel~=stylesheet]')].every(l => l.media !== "not all")), "after Arabic, the page's own stylesheets are back, none mirrored");
  ok(Math.abs(await p.evaluate(() => document.querySelector("header a, nav a").getBoundingClientRect().left) - baseLogo) < 1, "and the logo is exactly where it was");
  // a part above that gets its real height while the list is open doesn't close it, with the browser's own scroll anchoring and
  // without it (an older iPhone); a person who scrolls does (2026-12-31)
  for (const anchor of ["auto", "none"]) {
    await p.evaluate(a => { document.documentElement.style.overflowAnchor = a; document.body.style.overflowAnchor = a; }, anchor);
    await p.locator(".pl-locale-btn").click(); await p.waitForTimeout(150);
    const by = () => p.evaluate(() => { const b = document.querySelector(".pl-locale-btn").getBoundingClientRect(), o = document.querySelector(".pl-locale-pop"), r = o.getBoundingClientRect(); return { open: !o.hidden, at: Math.round(b.top), gap: o.hidden ? -1 : Math.round(Math.min(Math.abs(b.top - r.bottom), Math.abs(r.top - b.bottom))) }; }), was = await by();
    const grown = [];
    for (const px of [320, 0]) { await p.evaluate(px => { let d = document.getElementById("t-grow"); if (!d) { d = document.createElement("div"); d.id = "t-grow"; document.querySelector("main, body").prepend(d); } d.style.height = px + "px"; }, px); await p.waitForTimeout(400); grown.push(await by()); }
    ok(was.open && grown.every(g => g.open && g.gap <= 9 && Math.abs(g.at - was.at) <= 1), `the page grows and shrinks above the open list (anchoring ${anchor}): it stays open, by its button`, { was, grown });
    await p.mouse.move(300, 200); await p.mouse.wheel(0, -400); await p.waitForTimeout(500);
    ok(!(await by()).open, `and a person who scrolls away closes it (anchoring ${anchor})`);
    await p.evaluate(() => { document.getElementById("t-grow").remove(); document.documentElement.style.overflowAnchor = document.body.style.overflowAnchor = ""; });
  }
  // 繁
  await p.locator(".pl-locale-btn").click(); await p.locator(".pl-locale-q").fill("繁"); await p.keyboard.press("Enter"); await p.waitForTimeout(2500);
  ok(await p.evaluate(() => /^zh/.test(document.documentElement.lang) && localStorage.getItem("placetta-zh-script") === "hant"), "繁體中文 picks the page's Chinese in Traditional characters");
  ok(!p.errors.length, "no error on the page", p.errors);
  await p.context().close();
}

// 2. a phone: the picker fits, its list opens on screen
{
  const p = await page(375, 760);
  await p.goto(BASE + "/index.html"); await p.waitForSelector(".pl-locale-btn");
  await p.locator(".pl-locale-btn").scrollIntoViewIfNeeded(); await p.locator(".pl-locale-btn").click();
  const r = await p.locator(".pl-locale-pop").boundingBox();
  ok(r && r.x >= 0 && r.x + r.width <= 375 && r.y >= 0 && r.y + r.height <= 760, "on a phone the list opens fully on screen", r);
  ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), "and nothing scrolls sideways");
  await p.context().close();
}

// what is said in a picture is said by who stands there: on /door the inspector and the person at the counter kept their places in Arabic, and
// each other's words (2026-12-27)
{
  const where = async code => { const p = await page(1280, 900); await p.goto(BASE + "/index.html"); await p.evaluate(c => { localStorage.setItem("placetta-speak", c); localStorage.setItem("placetta-lang", "en"); }, code); await p.goto(BASE + "/door.html"); await p.waitForFunction(d => document.documentElement.dir === d || !d, code === "ar" ? "rtl" : "", { timeout: 10000 }).catch(() => {}); await settle(p);
    const at = await p.evaluate(() => { const b = document.querySelector(".sc-shop .sc-img").getBoundingClientRect(); return [".dg-they", ".dg-we"].map(q => { const r = document.querySelector(".sc-shop " + q).getBoundingClientRect(); return [Math.round((r.left - b.left) / b.width * 100), Math.round((r.top - b.top) / b.height * 100)]; }).join(" ") + " " + document.documentElement.dir; }); await p.context().close(); return at; };
  const en = await where("en-US"), ar = await where("ar"); ok(ar.endsWith("rtl") && ar.replace(/ rtl$/, "") === en.replace(/ \w*$/, ""), "on /door, in Arabic too, each line is said by the person who says it", { en, ar });
}

// a line that counts or moves is put when it changes, not every time it is drawn. Two on the home page were compared with their English, so in 33 languages the
// English went back sixty times a second and was translated again each time (2026-12-27)
// (a receipt with a line for each of thirty days says "Rent $227" on thirty lines, each put once: that is counted against how many lines say it, 2026-12-30)
for (const [where, parts] of [["/index.html", ["#someday", "#how", "#does .ft-ldg", "#does .ft-rp"]], ["/more.html", ["#fill"]]]) {
  const p = await page(1280, 900); await p.goto(BASE + where); await p.evaluate(() => { localStorage.setItem("placetta-speak", "de-DE"); localStorage.setItem("placetta-lang", "en"); }); const at = Date.now(); await p.goto(BASE + where); await asked(p, at, "de-DE");
  await p.evaluate(() => { const n = window.__put = new Map(); new MutationObserver(l => { for (const m of l) { const e = m.target.nodeType === 3 ? m.target.parentElement : m.target, t = (e && e.textContent || "").replace(/^\[[\w-]+\] /, "").trim().slice(0, 50); if (/[A-Za-z]{3}/.test(t)) n.set(t, (n.get(t) || 0) + 1); } }).observe(document.body, { childList: true, characterData: true, subtree: true }); });
  const busy = [], away = []; for (const q of parts) { if (!(await p.locator(q).count())) { away.push(q); continue; } await p.evaluate(q => { document.querySelector(q).scrollIntoView({ block: "center", behavior: "instant" }); }, q); await settle(p); await p.evaluate(() => window.__put.clear()); await p.waitForTimeout(2200); busy.push(...await p.evaluate(() => [...window.__put].filter(x => { if (x[1] <= 20) return false; let many = 0; for (const e of document.querySelectorAll("body *")) if (!e.firstElementChild && (e.textContent || "").replace(/^\[[\w-]+\] /, "").trim().slice(0, 50) === x[0]) many++; return x[1] > many * 2; }).map(x => `${x[1]} times: ${x[0]}`))); }
  ok(!away.length && !busy.length, `on ${where}, in another language, no line is written over and over`, { away, busy }); await p.context().close();
}

// 3. every page: the website's other pages and a guide load the translator and show the picker at their foot
for (const path of ["about.html", "help/index.html", "customers.html", "privacy.html", "guides/irvine/index.html"]) {
  if (!existsSync(join(dir, path)) && !existsSync(join(ROOT, "site", path))) { console.log(`skip ${path} (not built here)`); continue; }
  // the last pass is the first page again with its catalog held 2.5 s: a wait that counts time, not the page's first
  // question, reads it as "0 of 68" there, as GitHub's runner did twice (cdb6b3164, 609b56118)
  for (const [code, w, late] of [["ja-JP", 1280], ["ar", 1280], ["ar", 375], ...(path === "about.html" ? [["ar", 1280, 2500]] : [])]) {
    const p = await page(w, 900, late);
    await p.goto(BASE + "/index.html"); await p.evaluate(c => { localStorage.setItem("placetta-speak", c); localStorage.setItem("placetta-lang", "en"); }, code);
    const t0 = Date.now();
    await p.goto(BASE + "/" + path); await asked(p, t0);
    const v = await turned(p, .6), ov = await overlaps(p);
    const st = await p.evaluate(() => ({ picker: !!document.querySelector(".pl-locale-btn"), lang: document.documentElement.lang, dir: document.documentElement.dir, sideways: document.documentElement.scrollWidth > innerWidth + 1 }));
    ok(st.picker, `${path}: the language picker is on the page`);
    ok(st.lang === code && st.dir === (code === "ar" ? "rtl" : "ltr") && !st.sideways, `${path} in ${code} at ${w}: the page's language and direction, nothing sideways`, st);
    ok(v.marked > 3 && v.marked / (v.marked + v.english) > 0.6, `${path} in ${code}${late ? `, its catalog ${late} ms late` : ""}: translated (${v.marked} of ${v.marked + v.english})`, v);
    if (code === "ar") ok(ov.n <= 2, `${path} in Arabic at ${w}: no text drawn over other text (${ov.n})`, ov);
    // arrows point the way the line reads: an arrow icon is turned, a text arrow in translated words is turned
    if (code === "ar") {
      const ar = await p.evaluate(() => { const s = [...document.querySelectorAll("svg")].filter(x => x.querySelector('path[d="M15 18l-6-6 6-6"],path[d="M5 12h14M13 6l6 6-6 6"],path[d="M4 10h11m-4-4 4 4-4 4"]')); return { n: s.length, turned: s.filter(x => getComputedStyle(x).scale === "-1 1").length, text: window.PlacettaLocale && PlacettaLocale.translate("Start here →") }; });
      ok(ar.n === ar.turned, `${path} in Arabic: its ${ar.n} arrow icons point right to left`, ar);
    }
    ok(!p.errors.length, `${path} in ${code}: no error`, p.errors);
    // words that aren't English any more say which language they are in, for a screen reader's voice; and none is left saying so in English
    if (!late && w === 1280) {
      const says = () => p.evaluate(() => { let is = 0, en = 0, odd = 0; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement, l = e && e.closest("[lang]"); if (!n.data.trim() || !l || e.closest("script,style,.pl-locale")) continue; const its = l.lang; if (/\[(ja-JP|es-419|de-DE)\]|[\u0600-\u06FF\u3040-\u30ff]/.test(n.data)) (/^en/.test(its) ? en++ : is++); else if (/^(ja|ar)/.test(its) && document.documentElement.lang === "en") odd++; } return { is, en, odd }; });
      const said = await says(); ok(said.is > 3 && !said.en, `${path} in ${code}: every translated word says its language (${said.is})`, said);
    }
    // Japanese in Japanese letters: the Chinese typefaces the pages name stand for Japanese ones while the page is in Japanese, and only then
    if (path === "about.html" && !late && w === 1280) {
      const named = () => p.evaluate(() => [...new Set([...document.fonts].map(f => f.family.replace(/"/g, "")).filter(f => /^(Songti SC|PingFang SC|STSong)$/.test(f)))].sort().join()), now = await named(), sheets = await p.evaluate(() => document.querySelectorAll('link[href*="fonts-zh"]').length); await p.evaluate(() => PlacettaLocale.set("en-US")); const after = await named();
      ok(now === (code === "ja-JP" ? "PingFang SC,STSong,Songti SC" : "") && after === "", `${path} in ${code}: a page in Japanese is set in Japanese typefaces, and only that one`, { now, after });
      ok(!sheets, `${path} in ${code}: and it fetches no Chinese typeface`, sheets);
    }
    await p.context().close();
  }
}

// what a list offers is translated, and what it sends isn't: the two lists a visitor chooses from on the page where people pay were in English in
// every language until 2026-12-27. The travel page's lists keep their English, which its own pickers search by
{
  const p = await page(); await p.goto(BASE + "/start.html"); await p.waitForSelector(".pl-locale-btn"); await p.waitForFunction(() => document.querySelector("[data-kind]").options.length > 5);
  const lists = () => p.evaluate(() => { const o = [...document.querySelectorAll("article:not([hidden]) [data-kind] option, article:not([hidden]) [data-city] option")]; return { n: o.length, said: o.filter(x => x.text.startsWith("[es-419]")).length, values: o.map(x => x.value).join() }; }), was = await lists();
  await p.evaluate(() => window.PlacettaLocale.set("es-419")); await p.waitForFunction(() => /^\[es-419\]/.test(document.querySelector("[data-kind]").options[1].text), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1500); const now = await lists(); await p.evaluate(() => window.PlacettaLocale.set("en-US")); const back = await lists();
  ok(was.n > 100 && now.said > now.n * .9 && now.values === was.values && !was.said && !back.said, `the lists on the page where people pay: ${now.said} of ${now.n} choices translated, what each sends unchanged, and in English again after`, { n: [was.n, now.n], said: [was.said, now.said, back.said], same: now.values === was.values });
  await p.goto(BASE + "/visas.html"); await p.waitForSelector("[data-visa] [data-to]", { state: "attached" }); await p.evaluate(() => window.PlacettaLocale.set("es-419")); await p.waitForTimeout(2500); const kept = await p.evaluate(() => [...document.querySelector("[data-visa] [data-to]").options].some(o => o.text === "Japan")); ok(kept, "the travel page's pickers still find Japan by its English name");
  ok(!p.errors.length, "the lists: no error", p.errors); await p.context().close();
}

// 4. the app: the language carried from the website, Settings > Language, and every view after it
{
  const p = await page();
  await p.goto(BASE + "/index.html"); await p.waitForSelector(".pl-locale-btn");
  await p.evaluate(() => window.PlacettaLocale.set("de-DE"));
  const t1 = Date.now();
  await p.goto(BASE + "/app/"); await p.waitForSelector("#root > *"); await asked(p, t1);
  ok(await p.evaluate(() => document.documentElement.lang) === "de-DE", "the website's choice carries into the app");
  let v = await turned(p, .8);
  ok(v.marked > 15 && v.marked / (v.marked + v.english) > 0.8, `the app's first screen is translated (${v.marked} of ${v.marked + v.english})`, v);
  for (const path of ["permits", "settings", "deadlines", "documents", "stores"]) {
    await p.evaluate(x => { history.pushState({}, "", location.pathname.replace(/\/?(permits|settings|deadlines|documents|stores)?$/, "/") + x); dispatchEvent(new PopStateEvent("popstate")); }, path);
    await settle(p);
    v = await turned(p, .7);
    ok(v.marked > 5 && v.marked / (v.marked + v.english) > 0.7, `${path}: what React draws next is translated too (${v.marked} of ${v.marked + v.english})`, v);
    if (process.env.LOCALE_SHOW) console.log("     left in English:", JSON.stringify(v.samples));
  }
  // Arabic in the app: mirrored, nothing drawn over anything
  await p.evaluate(() => window.PlacettaLocale.set("ar")); await p.waitForTimeout(1800);
  const appAr = await p.evaluate(() => ({ dir: document.documentElement.dir, mirrored: document.querySelectorAll("style[data-pl-rtl]").length }));
  ok(appAr.dir === "rtl" && appAr.mirrored > 1, "Arabic in the app: right to left, its stylesheets mirrored", appAr);
  const appOv = await overlaps(p);
  ok(appOv.n <= 3, `Arabic in the app: no text drawn over other text (${appOv.n})`, appOv);
  // Settings > Language: Español (España)
  await p.evaluate(() => { history.pushState({}, "", location.pathname.replace(/\/[^/]*$/, "/") + "settings"); dispatchEvent(new PopStateEvent("popstate")); }); await settle(p);
  const change = p.locator("#set-language button.sg-link").first();
  ok(await change.count() > 0, "Settings has its Language row");
  if (await change.count()) {
    const t0 = Date.now();
    await change.click(); await p.locator(".langpick input").fill("españa"); await p.locator(".langpick [role=option]").first().click(); await asked(p, t0, "es-ES");
    ok(await p.evaluate(() => document.documentElement.lang) === "es-ES" && (await visible(p)).marked > 10, "Settings > Language > Español (España): the whole app follows");
    // 中文 from Settings
    await p.locator("#set-language button.sg-link").first().click(); await p.locator(".langpick input").fill("简体"); await p.locator(".langpick [role=option]").first().click(); await settle(p);
    const t = await p.evaluate(() => document.body.innerText.slice(0, 4000));
    ok(/[一-鿿]{6}/.test(t) && !/\[[\w-]+\] /.test(t), "Settings > Language > 简体中文: the app's own Chinese, nothing translated over it");
    // English from Settings
    await p.locator("#set-language button.sg-link").first().click(); await p.locator(".langpick input").fill("english"); await p.locator(".langpick [role=option]").first().click(); await settle(p);
    const e = await visible(p);
    ok(e.marked === 0 && e.english > 20 && await p.evaluate(() => document.documentElement.lang) === "en", "Settings > Language > English: the app's English, every word back", e);
  }
  ok(!p.errors.length, "no error in the app", p.errors);
  await p.context().close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
