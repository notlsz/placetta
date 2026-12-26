#!/usr/bin/env node
/* Phone check: what an iPhone does to the app that a desktop test browser never shows.

   Why (Dec 4, the founder: the phone at 9.5, like Anthropic's and OpenAI's apps): the checks we had ran Chromium at
   phone widths, which reads like a phone but behaves like a desktop. Safari on an iPhone zooms the page into any field
   set under 16px the moment it is tapped, and doesn't zoom back; 100vh is taller than what shows under its toolbar;
   a fixed bar sits under the home indicator unless it pads by the safe area; a tapped link flashes a grey box; text
   is inflated when the phone turns. Claude's and ChatGPT's apps do none of these. This finds each one.

   Build and serve the sample app first (as for scripts/fit-check.mjs), then:
     node scripts/phone-check.mjs --url http://localhost:4921/app/
   Options: --device "iPhone 13" (a Playwright device name)  --only <page substring>
   Playwright: set PLAYWRIGHT to its index.mjs if `import("playwright")` can't find it.

   On each page, as a touch screen:
     zoom       a field the owner can type in (input, textarea, select, contenteditable) whose text is under 16px:
                Safari zooms the page in when it is tapped
     small      visible text under 11px (Apple's smallest, caption 2, is 11pt)
   Once, for the app:
     viewport   the viewport tag: device width, initial scale 1, viewport-fit=cover (the safe areas are ours to pad),
                and never maximum-scale or user-scalable=no (the owner may always pinch to zoom)
     home       what a phone needs to keep it on the home screen: a manifest, its icons, a theme color that matches
                the page behind the status bar
     touch      the root sets no tap flash (-webkit-tap-highlight-color), keeps text its size when the phone turns
                (-webkit-text-size-adjust), and doesn't wait for a second tap (touch-action: manipulation)
     vh         a height, min-height or max-height in vh in what the page loads (the built stylesheets): on Safari it
                is the screen with the toolbar hidden, so it reaches under the toolbar that shows. The build adds a
                dvh twin to each (vite.config.ts, dvhTwin); one left means that broke
     keys       the box Odelia is asked in sends on return, so its key says "send" (enterkeyhint)
     typing     a dialog keeps the field it opened on while you type: the language search, a key at a time
   In the stylesheets (src/*.css):
     safe       a rule that fixes something to the bottom of the screen with no safe-area inset in it or in another
                rule for the same selector (backdrops and layers whose own bottom row pads are listed in LAYER_OK)
   Exits 1 when anything is found. */

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; };
const URL_ = opt("url", "http://localhost:4921/app/").replace(/\/?$/, "/");
const DEVICE = opt("device", "iPhone 13");
const ONLY = opt("only", "");

const PAGES = ["", "permits", "permits/filed", "permits/review", "permits/documents", "permits/deadlines", "permits/find", "stores", "door",
  "odelia", "odelia/work", "odelia/leads", "odelia/playbooks", "odelia/updates", "headquarters",
  ...["general", "facts", "team", "odelia", "connections", "billing", "security", "privacy", "activity", "help"].map(s => "settings/" + s)]
  .filter(p => !ONLY || (p || "home").includes(ONLY));

const found = [];
const say = (kind, where, what) => { found.push({ kind, where, what }); console.log(`${kind.padEnd(9)}${where}: ${what}`); };

/* ---------------------------------------------------------------- the stylesheets */
const css = readdirSync("src", { recursive: true }).filter(f => f.endsWith(".css")).sort().map(f => [f, readFileSync(join("src", f), "utf8")]);
const rules = []; // [file, selector, body, line]
for (const [f, text] of css) {
  const t = text.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, " "));
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(t))) {
    const sel = m[1].trim(); if (sel.startsWith("@")) continue;
    rules.push([f, sel.replace(/\s+/g, " "), m[2], t.slice(0, m.index + m[1].length).split("\n").length]);
  }
}
/** Layers fixed over the whole screen that need no inset of their own, each with why. A layer whose bottom row pads
 *  names that row, and the row's own rules are checked for the inset: the reason is checked, not trusted. */
const LAYER_OK = [
  [/^\.(scrim|navscrim|cmdk-back|pk-scrim)$/, "a backdrop: it covers the screen and holds nothing"],
  [/^\.voice$/, "its bottom row (.vbar) pads by the safe area", ".vbar"],
  [/^\.fin-ob$/, "Finances' full-screen steps: the bottom row with the action (.fin-ob-foot) pads by the safe area", ".fin-ob-foot"],
  [/^\.dn$/, "Someone's here: the phone's own screen, whose bottom row (.dr-foot, src/door/door.css) pads by the safe area", ".dr-foot"],
];
/** Fixed with its bottom edge at 0: "bottom: 0", or an inset whose bottom value is 0 (1 to 4 values, as in CSS). */
function pinnedToBottom(body) {
  if (/(?:^|[;\s{])bottom\s*:\s*0(?:px)?\s*(?:!important\s*)?(?:;|$)/.test(body)) return true;
  const m = body.match(/(?:^|[;\s{])inset\s*:\s*([^;]+)/); if (!m) return false;
  const v = m[1].replace(/!important/, "").trim().split(/\s+(?![^(]*\))/);
  const bottom = v.length === 1 ? v[0] : v.length === 2 ? v[0] : v[2];
  return /^0(px)?$/.test(bottom);
}
const bySel = new Map();
for (const r of rules) for (const s of r[1].split(",").map(x => x.trim())) { if (!bySel.has(s)) bySel.set(s, []); bySel.get(s).push(r); }
for (const [f, sel, body, line] of rules) {
  if (!/position\s*:\s*fixed/.test(body) || !pinnedToBottom(body)) continue;
  const ok = LAYER_OK.find(([re]) => re.test(sel));
  if (ok?.[2]) {
    if (!(bySel.get(ok[2]) ?? []).some(r => /safe-area-inset-bottom/.test(r[2]))) say("safe", `${f}:${line}`, `${sel.slice(0, 70)} is fixed to the bottom and its bottom row ${ok[2]} has no safe-area inset`);
  } else if (!ok) {
    const same = sel.split(",").map(x => x.trim()).flatMap(s => bySel.get(s) ?? []);
    if (!same.some(r => /safe-area-inset-bottom/.test(r[2]))) say("safe", `${f}:${line}`, `${sel.slice(0, 70)} is fixed to the bottom with no safe-area inset`);
  }
}

/* ---------------------------------------------------------------- the page itself */
// Playwright: $PLAYWRIGHT, the project's, the filer's playwright-core (what CI installs), then a global copy
const pw = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(new URL("../worker/filer/node_modules/playwright-core/index.mjs", import.meta.url).href))
  .catch(() => import("/opt/npm-tools/node_modules/playwright/index.mjs"));
const { chromium, devices } = pw.default ?? pw;
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices[DEVICE], deviceScaleFactor: 1 });
await ctx.route(u => u.href.startsWith(URL_), async r => r.request().resourceType() !== "document" ? r.continue()
  : r.fulfill({ response: await r.fetch({ url: URL_ }) }));
const page = await ctx.newPage();

async function open(path) {
  await page.goto(URL_ + path, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1600);
}

await open("");
const head = await page.evaluate(async () => {
  const meta = n => document.querySelector(`meta[name="${n}"]`)?.getAttribute("content") ?? null;
  const man = document.querySelector('link[rel="manifest"]')?.getAttribute("href") ?? null;
  let manifest = null;
  if (man) { try { manifest = await (await fetch(new URL(man, location.href))).json(); } catch { manifest = "unreadable"; } }
  const root = getComputedStyle(document.documentElement), body = getComputedStyle(document.body);
  return {
    viewport: meta("viewport"), theme: meta("theme-color"), themes: [...document.querySelectorAll('meta[name="theme-color"]')].map(m => [m.getAttribute("content"), m.getAttribute("media")]),
    touchIcon: !!document.querySelector('link[rel="apple-touch-icon"]'), manifest, title: meta("apple-mobile-web-app-title"),
    tap: root.webkitTapHighlightColor + " / " + body.webkitTapHighlightColor, adjust: root.webkitTextSizeAdjust ?? root.textSizeAdjust, action: root.touchAction,
    bg: getComputedStyle(document.querySelector(".app, #root > div, body") || document.body).backgroundColor, bodyBg: body.backgroundColor,
  };
});
const vp = head.viewport ?? "";
if (!/width=device-width/.test(vp) || !/initial-scale=1/.test(vp)) say("viewport", "index.html", `"${vp}": width=device-width and initial-scale=1 are both needed`);
if (!/viewport-fit=cover/.test(vp)) say("viewport", "index.html", `"${vp}": no viewport-fit=cover`);
if (/maximum-scale|user-scalable\s*=\s*(no|0)/.test(vp)) say("viewport", "index.html", `"${vp}" stops the owner zooming`);
if (!head.manifest) say("home", "index.html", "no web app manifest: kept on the home screen it opens as a browser tab, with no name or icon of its own");
else if (head.manifest === "unreadable") say("home", "index.html", "the manifest link doesn't load as JSON");
else {
  const m = head.manifest;
  if (!m.name || !m.short_name) say("home", "manifest", "a name and a short name are both needed");
  if (!(m.icons ?? []).some(i => /\b(192|512)x\1\b/.test(i.sizes ?? ""))) say("home", "manifest", "no 192px or 512px icon");
  if (!m.display || m.display === "browser") say("home", "manifest", `display "${m.display ?? "unset"}": standalone opens it like an app`);
  if (!m.start_url) say("home", "manifest", "no start_url");
}
if (!head.touchIcon) say("home", "index.html", "no apple-touch-icon");
const rgb = s => (s.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
const hex = h => { const x = h.replace("#", ""); const f = x.length === 3 ? x.split("").map(c => c + c).join("") : x; return [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16)); };
if (!head.theme) say("home", "index.html", "no theme-color: Safari tints its bar from a guess");
else if (/^#[0-9a-f]{3,6}$/i.test(head.theme)) {
  const [a, b] = [hex(head.theme), rgb(head.bodyBg)];
  if (a.some((v, i) => Math.abs(v - b[i]) > 3)) say("home", "index.html", `theme-color ${head.theme} is not the page behind it (${head.bodyBg}): a band of another color under the status bar`);
}
if (!/rgba\(0, 0, 0, 0\)|transparent/.test(head.tap.split(" / ")[0])) say("touch", "root", `a tapped link or button flashes ${head.tap.split(" / ")[0]}`);
if (!head.adjust || /auto/.test(head.adjust)) say("touch", "root", `-webkit-text-size-adjust is ${head.adjust || "unset"}: text grows when the phone turns`);
if (!/manipulation/.test(head.action)) say("touch", "root", `touch-action is ${head.action}: a quick second tap zooms instead of tapping`);

for (const path of PAGES) {
  const label = path || "home";
  await open(path);
  const r = await page.evaluate(() => {
    const vis = e => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
    const name = e => (e.getAttribute("aria-label") || e.getAttribute("placeholder") || e.name || e.id || e.className || e.tagName).toString().slice(0, 40);
    const fields = [...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=hidden]):not([type=color]):not([type=button]):not([type=submit]), textarea, select, [contenteditable=""], [contenteditable=true]')]
      .filter(e => vis(e) && !e.disabled && !e.readOnly)
      .map(e => [name(e), parseFloat(getComputedStyle(e).fontSize)]).filter(([, px]) => px < 16);
    // text under 12px: the smallest element that holds text of its own
    const small = new Map();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const t = n.textContent.trim(); if (!t) continue;
      const e = n.parentElement; if (!e || !vis(e) || e.closest("svg, [aria-hidden=true], .vh, .sr-only")) continue;
      const px = parseFloat(getComputedStyle(e).fontSize);
      if (px < 11) { const k = `${px}px "${t.slice(0, 28)}"`; small.set(k, (small.get(k) ?? 0) + 1); }
    }
    return { fields, small: [...small.keys()].slice(0, 6), more: Math.max(0, small.size - 6) };
  });
  for (const [n, px] of r.fields) say("zoom", label, `"${n}" is ${px}px: Safari zooms in when it is tapped`);
  if (r.small.length) say("small", label, r.small.join(", ") + (r.more ? ` and ${r.more} more` : ""));
}

// the built stylesheets: any height still in vh
const vhLeft = await page.evaluate(() => {
  const out = [];
  const walk = rules => { for (const r of rules) {
    if (r.cssRules && !(r instanceof CSSStyleRule)) { walk(r.cssRules); continue; }
    if (!(r instanceof CSSStyleRule)) continue;
    for (const p of ["height", "min-height", "max-height"]) { const v = r.style.getPropertyValue(p); if (/\d(\.\d+)?vh\b/.test(v)) out.push(`${r.selectorText.slice(0, 60)} { ${p}: ${v} }`); }
    if (r.cssRules?.length) walk(r.cssRules);
  } };
  for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch { /* another origin */ } }
  return out;
});
for (const v of vhLeft) say("vh", "built css", v);

// the composer, opened: what the owner types into most
await open("odelia");
const comp = await page.evaluate(() => {
  const t = document.querySelector("main textarea, .chatbar textarea, textarea");
  return t ? { px: parseFloat(getComputedStyle(t).fontSize), hint: t.getAttribute("enterkeyhint") } : null;
});
if (comp && comp.px < 16) say("zoom", "composer", `the box she is asked in is ${comp.px}px`);
if (comp && comp.hint !== "send") say("keys", "composer", `return sends, and the key says "${comp.hint ?? "return"}"`);

// a dialog keeps the field it opened on while you type (LESSONS 2026-12-06 "a dialog took focus back on every key typed
// into it"): the language search in Settings, a key at a time as a phone's keyboard sends them
await open("settings/general");
const typed = await (async () => {
  const link = page.locator("#set-language .sg-link").first();
  if (!(await link.count())) return { skip: "no Language link in Settings, General" };
  await link.tap(); await page.waitForTimeout(500);
  await page.keyboard.type("japan", { delay: 30 }); await page.waitForTimeout(200);
  return page.evaluate(() => { const i = document.querySelector(".modal input[type=search]"); return { value: i ? i.value : null, focused: !!i && document.activeElement === i }; });
})();
if (typed.skip) say("typing", "settings/general", typed.skip);
else if (typed.value !== "japan" || !typed.focused) say("typing", "language dialog", `typed "japan", the field holds ${JSON.stringify(typed.value)}${typed.focused ? "" : " and doesn't have focus"}`);

await browser.close();
const kinds = [...new Set(found.map(f => f.kind))];
console.log(`\n${found.length ? `${found.length} found (${kinds.map(k => `${k} ${found.filter(f => f.kind === k).length}`).join(", ")})` : "nothing found"} on ${PAGES.length} pages`);
process.exit(found.length ? 1 : 0);
