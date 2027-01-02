#!/usr/bin/env node
/* Hit check: on a phone, does every text link take a tap 44 by 44px around it (Apple's minimum), and did making it
   so move anything on the page?

   Why (Dec 4): the text links in the app were 19 to 24px tall to a thumb. src/fine.css draws an empty layer over each
   one on touch screens; this taps the edges of the 44px square centred on each link and says which miss.

   Build and serve the sample app first (as for scripts/fit-check.mjs):
     npx vite build --mode sample --outDir /tmp/fit-sample/app && (cd /tmp/fit-sample && python3 -m http.server 4921)
   Then:
     node scripts/hit-check.mjs --url http://localhost:4921/app/
     node scripts/hit-check.mjs --url http://localhost:4921/app/ --before http://localhost:4922/app/
       --before: a build without the change, served the same way. Every element in the main column is compared by
       its place in the page; any that moved more than half a pixel is listed.
   Options: --device "iPhone 13" (a Playwright device name)  --only <page substring>  --out <dir> (screenshots of misses)
   Playwright: set PLAYWRIGHT to its index.mjs if `import("playwright")` can't find it.

   A tap point fails when what is under it is not the link. When it is another control, it is listed as shared
   (two targets closer than 44px), which is reported and not failed: a row of links can be that tight on purpose.
   Exits 1 when a link misses, or when --before shows anything moved. */

import { mkdirSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; };
const URL_ = opt("url", "http://localhost:4921/app/").replace(/\/?$/, "/");
const BEFORE = opt("before", "") && opt("before").replace(/\/?$/, "/");
const DEVICE = opt("device", "iPhone 13");
const ONLY = opt("only", "");
const OUT = opt("out", "");
const MIN = 44;

const PAGES = ["", "permits", "permits/filed", "permits/review", "permits/documents", "permits/deadlines", "permits/find", "stores", "door",
  "odelia", "odelia/work", "odelia/leads", "odelia/playbooks", "odelia/updates", "headquarters",
  ...["general", "facts", "team", "odelia", "connections", "billing", "security", "privacy", "activity", "help"].map(s => "settings/" + s)]
  .filter(p => !ONLY || (p || "home").includes(ONLY));

// Playwright: $PLAYWRIGHT, the project's, the filer's playwright-core (what CI installs), then a global copy
const pw = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(new URL("../worker/filer/node_modules/playwright-core/index.mjs", import.meta.url).href))
  .catch(() => import("/opt/npm-tools/node_modules/playwright/index.mjs"));
const { chromium, devices } = pw.default ?? pw;
const browser = await chromium.launch();

async function context(base) {
  const c = await browser.newContext({ ...devices[DEVICE], deviceScaleFactor: 1 });
  // the app is a single page: every address under its base is the same document
  await c.route(u => u.href.startsWith(base), async r => r.request().resourceType() !== "document" ? r.continue()
    : r.fulfill({ response: await r.fetch({ url: base }) }));
  return c;
}
async function open(p, base, path) {
  await p.goto(base + path, { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(1600);
  // finish what animates in (an endless one, like a spinner, is left running)
  await p.evaluate(() => document.getAnimations?.().forEach(a => { try { a.finish(); } catch {} }));
}

/** Where every element in the main column sits, in page order (page coordinates, so scrolling doesn't count). */
// (inside a drawing, things move on their own: Odelia's face blinks and floats, so svg contents are left out)
const layout = p => p.evaluate(() => [...document.querySelectorAll("main *")].filter(e => !e.closest("svg") || e.tagName.toLowerCase() === "svg").map(e => {
  const r = e.getBoundingClientRect();
  return [e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).join(".") : ""),
    Math.round((r.x + scrollX) * 2) / 2, Math.round((r.y + scrollY) * 2) / 2, Math.round(r.width * 2) / 2, Math.round(r.height * 2) / 2];
}));

/** Taps the four edges of the 44px square centred on each visible text link. */
const taps = p => p.evaluate(async MIN => {
  const out = [], half = MIN / 2 - 1;
  const links = [...document.querySelectorAll("main a.lnk, main button.lnk")].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden");
  const name = e => (e.textContent || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 32);
  const control = e => e && e.closest("a, button, input, select, textarea, label, summary, [role=button], [role=link], [tabindex]");
  for (const e of links) {
    e.scrollIntoView({ block: "center" });
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const f = e.getClientRects()[0], all = e.getBoundingClientRect();
    if (e.getClientRects().length > 1) { // a link that wraps: its own lines are the target
      out.push({ link: name(e), wrapped: true, ok: all.height >= MIN - 2 });
      continue;
    }
    const cx = f.left + f.width / 2, cy = f.top + f.height / 2;
    const pts = { top: [cx, cy - half], bottom: [cx, cy + half], left: [Math.min(cx - half, f.left + 1), cy], right: [Math.max(cx + half, f.right - 1), cy] };
    const miss = [], shared = [];
    for (const [k, [x, y]] of Object.entries(pts)) {
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
      const hit = document.elementFromPoint(x, y);
      if (hit && e.contains(hit)) continue;
      const c = control(hit);
      if (c && c !== e && !e.contains(c)) shared.push(`${k}: ${name(c) || c.tagName.toLowerCase()}`);
      else miss.push(`${k}: ${hit ? hit.tagName.toLowerCase() + (typeof hit.className === "string" && hit.className ? "." + hit.className.trim().split(/\s+/)[0] : "") : "nothing"}`);
    }
    out.push({ link: name(e), h: Math.round(f.height), w: Math.round(f.width), miss, shared });
  }
  return out;
}, MIN);

/** The one button a desk has (src/Desk.tsx) is on the first screen whole, over the chat bar and the tabs, for each thing
 *  that waits: until 2026-12-25, with a browser's bars showing (this phone's 664 px), "Review and approve" sat half under
 *  the chat bar, and the first question's Next was under it altogether. And whatever the title says: the sample's are
 *  short, and the first real workspace's ran three lines and pushed the button back under it, so each thing is measured
 *  again with titles up to the longest one there is (120 letters), in English and Chinese, on four phones. Returns the
 *  ones that aren't. */
const PHONES = [[390, 664], [390, 844], [360, 640], [320, 568]];
const LONG = ["Ask the city for its building permit fees and how long the plan review takes, then send the drawings to the county as well", "请向市政府询问门店装修许可的费用和审核时间，然后把图纸一并寄给县环境卫生部门审核，再确认开业之前还要交哪些费用"];
const roomOf = (p, title) => p.evaluate(title => {
  const q = document.querySelector("#dk-q"), go = document.querySelector(".dk-act .pill.ink"), ready = !!q?.closest(".dk-ready"), was = q && [q.textContent, q.className, document.documentElement.lang];
  if (!go || (title && !ready)) return null;
  if (title) { q.textContent = title; q.className = title.length > (/[㐀-鿿]/.test(title) ? 26 : 60) ? "long" : ""; if (/[㐀-鿿]/.test(title)) document.documentElement.lang = "zh-Hans"; }
  const bar = [...document.querySelectorAll(".dockbar .c-edge")].map(e => e.getBoundingClientRect()).filter(x => x.width > innerWidth * .6 && x.top > innerHeight / 2)[0];
  const over = [...document.querySelectorAll("nav")].map(e => e.getBoundingClientRect()).filter(x => x.width > innerWidth * .6 && x.top > innerHeight / 2).map(x => x.top);
  // over the chat bar the page fades for 24 px: a button in it looks half gone
  const top = Math.min(innerHeight - 8, ...over.map(x => x - 8), ...(bar ? [bar.top - 24] : [])), thing = document.querySelector(".dk-r > :is(.dt, .sv)")?.getBoundingClientRect(), store = document.querySelector(".in-store .dk-room")?.getBoundingClientRect(), first = [...document.querySelectorAll(".dk-l .dk-hi, #dk-q")].map(e => e.getBoundingClientRect()).filter(x => x.height)[0], pills = document.querySelector(".rm-top")?.getBoundingClientRect(), shelf = document.querySelector(".dk-shelf")?.getBoundingClientRect(), act = document.querySelector(".dk-act").getBoundingClientRect();
  const r = { name: go.textContent.trim(), of: q?.textContent.trim() ?? "", room: Math.round(top - go.getBoundingClientRect().bottom), thing: thing ? Math.round(thing.height) : 999, seen: store?.height && first ? Math.round(first.top - store.top) : null, under: !!pills && !!first && first.top < pills.bottom + 4, past: !!pills && !!store?.height && Math.round(pills.right - store.right + 8), clear: !shelf || shelf.top >= act.bottom - 1 };
  if (title) { q.textContent = was[0]; q.className = was[1]; document.documentElement.lang = was[2]; }
  return r;
}, title);
let measured = 0;
const firstScreens = async p => {
  const out = [], size = p.viewportSize();
  for (let i = 0; i < 6; i++) {
    if (i) { const later = p.locator(".dk-act .lnk", { hasText: /^(Later|稍后)/ }).first(); if (!(await later.count())) break; await later.click(); await p.waitForTimeout(450); }
    for (const [w, h] of PHONES) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(120);
      await p.evaluate(() => (document.querySelector("main") ?? document.scrollingElement).scrollTo(0, 0)); await p.waitForTimeout(80);
      for (const title of [null, LONG[0].slice(0, 64), LONG[0].slice(0, 90), LONG[0], LONG[1].slice(0, 27), LONG[1]]) {
        const r = await roomOf(p, title); if (!r) continue; measured++;
        const at = `${w}x${h}, "${r.of.length > 60 ? r.of.slice(0, 57) + "..." : r.of}"`;
        if (r.room < 0) out.push(`${at}: "${r.name}" is ${-r.room}px too low for the first screen`);
        else if (!r.clear) out.push(`${at}: "${r.name}" lies over the small sheets`);
        // Home stands in the store (2027-01-01): there what is seen is the store, and the thing itself is one tap away
        else if (r.seen !== null && r.seen < 90) out.push(`${at}: ${r.seen}px of the store is seen over the words`);
        else if (r.seen !== null && r.under) out.push(`${at}: the words run up behind the switch`);
        else if (r.seen !== null && r.past > 0) out.push(`${at}: the row over the store runs ${r.past}px too far for the picture's edge`);
        else if (r.seen === null && r.thing < 60) out.push(`${at}: what the button is for is ${r.thing}px high`);
      }
    }
  }
  await p.setViewportSize(size);
  return out;
};
let failed = 0, moved = 0, checked = 0;
const ctx = await context(URL_), page = await ctx.newPage();
const ctxB = BEFORE && await context(BEFORE), pageB = ctxB && await ctxB.newPage();
if (OUT) mkdirSync(OUT, { recursive: true });

for (const path of PAGES) {
  const label = path || "home";
  await open(page, URL_, path);
  if (pageB) {
    await open(pageB, BEFORE, path);
    let [a, b] = [await layout(page), await layout(pageB)];
    // a page still filling in (a list that loads after the first paint): once more, a moment later
    if (a.length !== b.length) { await page.waitForTimeout(2000); await pageB.waitForTimeout(2000); [a, b] = [await layout(page), await layout(pageB)]; }
    if (a.length !== b.length) { moved++; console.log(`${label}: ${a.length} elements now, ${b.length} before (not the same page state)`); }
    else {
      const diffs = a.map((x, i) => [x, b[i]]).filter(([x, y]) => x[0] !== y[0] || [1, 2, 3, 4].some(k => Math.abs(x[k] - y[k]) > 0.5));
      if (diffs.length) { moved += diffs.length; console.log(`${label}: ${diffs.length} moved, first ${JSON.stringify(diffs[0])}`); }
    }
  }
  await page.evaluate(() => scrollTo(0, 0));
  const rows = await taps(page);
  if (!path) { const low = await firstScreens(page); failed += low.length; for (const l of low) console.log(`home: ${l}`); }
  checked += rows.length;
  const bad = rows.filter(r => r.wrapped ? !r.ok : r.miss.length);
  const tight = rows.filter(r => r.shared?.length);
  if (bad.length) {
    failed += bad.length;
    for (const r of bad) console.log(`${label}: "${r.link}" ${r.wrapped ? "wraps and is under 44px" : `${r.w}x${r.h}px, misses ${r.miss.join(", ")}`}`);
    if (OUT) await page.screenshot({ path: join(OUT, `${label.replace(/\//g, "-")}.png`), fullPage: true });
  }
  for (const r of tight) console.log(`${label}: "${r.link}" shares its square with ${r.shared.join(", ")} (reported, not failed)`);
  if (!bad.length && !tight.length) console.log(`${label}: ${rows.length} link${rows.length === 1 ? "" : "s"}, every one takes a 44px tap`);
}
await browser.close();
if (measured) console.log(`\nthe one button on Home: ${measured} first screens measured`);
console.log(`\n${checked} links on ${PAGES.length} pages: ${failed ? failed + " miss" : "none miss"}${BEFORE ? `; ${moved ? moved + " moved" : "nothing moved"}` : ""}`);
process.exit(failed || moved ? 1 : 0);
