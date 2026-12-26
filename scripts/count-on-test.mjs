#!/usr/bin/env node
/* npm run test:count-on: the Customers page moves as claude.com/customers does (site/count-on.js), in a real browser.

   Why (docs/LESSONS.md, 2026-12-07, "the Customers hero copied claude.com's last frame, not its motion"): the hero was
   built from a still of Anthropic's, so it showed their final frame and none of their motion, and its "Count on"
   ending was a card. A still can't fail on motion, so this renders the motion at set times and checks each beat.

   What it does: serves site/ (or --dir dist, under vercel.json's Content-Security-Policy, as production serves it) and
   opens /customers at 1280x800 and 375x812, in English and Chinese, then checks:
     1. the hero is ready with no error; the first panel's arrival has its beats: at 0.3s the first line is drawn and
        the name isn't; when the sky has started it sits between the bottom and the seam; finished, every line is
        drawn with no filter, the seam is on the name's baseline and the sky's edge and the clip of the words on the
        sky are on the seam;
     2. a wheel flick at the top turns to the next panel without scrolling the page, every panel can be reached, and
        the flick after the last one scrolls the page;
     3. the closing band: its heading fits on one line, it meets the footer with no gap, its words wait out of view
        and are all drawn at their own weight with no filter 1.6s after it comes into view;
     4. with reduced motion: nothing hidden, nothing moved, no filter, and the wheel scrolls the page as usual;
     5. nobody is stuck in the hero (Dec 12): in a window shorter than it, the wheel scrolls the page until its bottom
        edge is on screen, stops there, turns the panels from there and then lets the page go, and the wheel up is the
        page's; a finger on a phone on its side does the same; and at a 1.5 pixel ratio (150% zoom), where a mouse
        wheel's notch is 67px, one notch still turns one panel.
   Exits 1 on any failure. Playwright as scripts/site-links-test.mjs finds it. */
import { createServer } from "node:http";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import { exitWhenWritten } from "./exit-when-written.mjs";

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; };
const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = resolve(ROOT, opt("dir", "site")), BUILT = SITE !== join(ROOT, "site");
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
  .catch(() => import("/home/claude/.npm-global/lib/node_modules/playwright/index.mjs"));

let fails = 0;
const fail = (what, detail = "") => { fails++; console.log(`FAIL ${what}${detail ? ": " + detail : ""}`); };
const ok = what => console.log(`ok   ${what}`);
const check = (cond, what, detail) => cond ? ok(what) : fail(what, detail);

/* site/, served as vercel.json routes it (a file first, then the rewrites) */
const cfg = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".ico": "image/x-icon" };
const fileAt = p => { const f = join(SITE, p); if (!f.startsWith(SITE)) return null; if (existsSync(f) && statSync(f).isFile()) return f; const i = join(f, "index.html"); return existsSync(i) ? i : null; };
const patternOf = src => new RegExp("^" + src.replace(/\//g, "\\/").replace(/:([a-zA-Z]+)(\([^)]*\))?([+*])?/g, (m, n, rx, q) => rx ? rx : q === "+" ? "(.+)" : q === "*" ? "(.*)" : "([^/]+)") + "\\/?$");
function route(path) {
  const f = fileAt(path); if (f) return f;
  for (const r of cfg.rewrites) {
    if (r.has || /^https?:/.test(r.destination)) continue;
    const m = path.match(patternOf(r.source)); if (!m) continue;
    let d = r.destination; [...r.source.matchAll(/:([a-zA-Z]+)/g)].forEach((x, k) => { d = d.replace(":" + x[1], m[k + 1]); });
    const g = fileAt(d); if (g) return g;
  }
  return null;
}
const CSP = BUILT ? cfg.headers.find(h => h.source === "/((?!app/).*)")?.headers.find(x => x.key === "Content-Security-Policy")?.value : null;
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname), f = route(path);
  if (!f) { res.writeHead(404, { "content-type": "text/plain" }); res.end("404"); return; }
  res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream", ...(CSP && f.endsWith(".html") ? { "content-security-policy": CSP } : {}) }); res.end(readFileSync(f));
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
async function open(w, h, lang, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...extra });
  const p = await ctx.newPage(), errs = [];
  p.on("pageerror", e => errs.push(e.message));
  p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await p.addInitScript(l => { try { localStorage.setItem("placetta-lang", l); } catch (e) { /* none */ } }, lang);
  await p.goto(BASE + "/customers", { waitUntil: "networkidle" });
  await p.waitForFunction(() => document.getElementById("band")?.getAttribute("data-ready") === "1" && document.getElementById("count-on")?.getAttribute("data-ready") !== null, null, { timeout: 10000 }).catch(() => {});
  return { p, ctx, errs };
}
/* the first panel, drawn at t seconds into its arrival */
const at = (p, t) => p.evaluate(t => {
  const band = document.getElementById("band"), dur = band.coh.debug.at(0, t === null ? Infinity : t);
  const panel = band.querySelector(".panel"), top = panel.getBoundingClientRect().top;
  const rows = sel => [...panel.querySelectorAll(sel)].filter(r => !r.classList.contains("off")).map(r => r.querySelector(".ln"));
  const drawn = l => +(l.style.opacity || getComputedStyle(l).opacity);
  const lead = rows(".la .r-lead"), name = panel.querySelector(".la .r-name .ln"), tail = rows(".lb .r-tail");
  const geo = band.coh.debug.geometry()[0], sk = panel.querySelector(".sk").getBoundingClientRect().top - top;
  const bl = name.querySelector(".bl").getBoundingClientRect().top - top;
  const clip = (panel.querySelector(".lb").style.clipPath.match(/polygon\(0(?:px)? ([\d.]+)px/) || [])[1];
  return { dur, H: panel.getBoundingClientRect().height, seam: geo.seam, sky: sk, baseline: bl, clip: clip === undefined ? null : +clip,
    lead: lead.map(drawn), name: drawn(name), tail: tail.map(drawn),
    filters: [...panel.querySelectorAll(".ln")].filter(l => l.style.filter).length };
}, t);

for (const [w, h] of [[1280, 800], [375, 812]]) for (const lang of ["en", "zh"]) {
  const tag = `${w} ${lang}`, { p, ctx, errs } = await open(w, h, lang);
  const ready = await p.evaluate(() => document.getElementById("band")?.getAttribute("data-ready") === "1" && !!document.getElementById("band").coh);
  check(ready, `${tag}: the hero is ready`);
  if (!ready) { await ctx.close(); continue; }
  // 1. the beats of an arrival
  const a = await at(p, .3);
  check(a.lead[0] > .9 && a.name < .01, `${tag}: at 0.3s the first line is drawn and the name isn't yet`, JSON.stringify({ lead: a.lead, name: a.name }));
  const fin = await at(p, null);
  const ts = await p.evaluate(() => { const g = document.getElementById("band").coh.debug.geometry()[0]; return g; });
  let mid = null;
  for (let t = .9; t < fin.dur; t += .1) { const s = await at(p, t); if (s.sky < s.H - 1 && s.sky > s.seam + 1) { mid = s; break; } }
  check(!!mid, `${tag}: the sky rises from below the panel toward the seam`, mid ? "" : "never seen between the bottom and the seam");
  check(fin.lead.every(o => o === 1) && fin.name === 1 && fin.tail.every(o => o === 1), `${tag}: finished, every line is drawn`, JSON.stringify(fin));
  check(fin.filters === 0, `${tag}: finished, no line keeps an ink filter`, String(fin.filters));
  check(Math.abs(fin.baseline - fin.seam) <= 1, `${tag}: the seam is on the name's baseline`, `${fin.baseline} vs ${fin.seam}`);
  check(Math.abs(fin.sky - fin.seam) <= 1 && fin.clip !== null && Math.abs(fin.clip - fin.seam) <= 1, `${tag}: the sky's edge and the words on it start at the seam`, `sky ${fin.sky}, clip ${fin.clip}, seam ${fin.seam} (cross ${ts.cross})`);
  // 2. the wheel at the top turns the panels, and lets the page go after the last (the frames above stopped the loop)
  await p.reload({ waitUntil: "networkidle" });
  await p.waitForFunction(() => document.getElementById("band")?.getAttribute("data-ready") === "1");
  const n = await p.evaluate(() => document.querySelectorAll("#band .panel").length);
  await p.waitForTimeout(3700);   // the first panel's arrival
  await p.mouse.move(w / 2, h / 2);
  // the first push brings the hero up to fill the window under the header and turns no panel (the founder, 2026-12-19:
  // "center the section fully and lock the users here until they scroll past each")
  await p.mouse.wheel(0, 120);
  await p.waitForTimeout(1200);
  const L = await p.evaluate(() => { const b = document.getElementById("band").getBoundingClientRect(), hd = (document.querySelector(".snw") || document.querySelector("header")).getBoundingClientRect(); return { y: Math.round(scrollY), k: document.getElementById("band").coh.k, top: Math.round(b.top), hdr: Math.round(hd.bottom), bottom: Math.round(b.bottom), h: innerHeight }; });
  check(L.y > 0 && L.k === 0 && Math.abs(L.top - L.hdr) <= 2 && Math.abs(L.bottom - L.h) <= 2, `${tag}: the first push brings the hero up to fill the window under the header, on its first panel`, JSON.stringify(L));
  await p.waitForTimeout(1000);
  let k = 0, y = L.y;
  for (let i = 1; i < n; i++) {
    await p.mouse.wheel(0, 120);
    await p.waitForTimeout(1500);
    ({ k, y } = await p.evaluate(() => ({ k: document.getElementById("band").coh.k, y: Math.round(scrollY) })));
    if (k !== i || y !== L.y) break;
    if (i < n - 1) await p.waitForTimeout(2600);   // its arrival
  }
  check(k === n - 1 && y === L.y, `${tag}: from there each flick turns one panel and the page stays put`, `panel ${k} of ${n - 1}, scrollY ${y}`);
  // a flick while the last sentence is still arriving plays the rest of it first (theirs too); the next one lets go
  await p.mouse.wheel(0, 300);
  await p.waitForTimeout(1200);
  const y1 = await p.evaluate(() => ({ y: Math.round(scrollY), done: !document.getElementById("band").coh.can(1) }));
  check(y1.y === L.y && y1.done, `${tag}: a flick during the last arrival finishes the sentence first`, JSON.stringify(y1));
  await p.mouse.wheel(0, 300);
  await p.waitForTimeout(700);
  const y2 = await p.evaluate(() => scrollY);
  check(y2 > L.y, `${tag}: the next flick scrolls the page`, `scrollY ${y2}`);
  // 3. the closing band
  const geo = await p.evaluate(() => {
    const s = document.getElementById("count-on"), h2 = s.querySelector("h2"), f = document.querySelector("footer");
    const words = [...s.querySelectorAll("[data-line], [data-sub], [data-cta]")].map(e => +getComputedStyle(e).opacity);
    return { fits: h2.scrollWidth <= h2.clientWidth + 1 && h2.getBoundingClientRect().height < parseFloat(getComputedStyle(h2).fontSize) * 1.5,
      inside: h2.getBoundingClientRect().left >= 0 && h2.getBoundingClientRect().right <= innerWidth,
      gap: Math.round(f.getBoundingClientRect().top - s.getBoundingClientRect().bottom), below: s.getBoundingClientRect().top > innerHeight, words };
  });
  check(geo.fits && geo.inside, `${tag}: "Count on Placetta" fits on one line`, JSON.stringify(geo));
  check(geo.gap === 0, `${tag}: the band meets the footer`, `gap ${geo.gap}px`);
  check(!geo.below || geo.words.every(o => o === 0), `${tag}: the band's words wait until it's in view`, JSON.stringify(geo.words));
  await p.evaluate(() => document.getElementById("count-on").scrollIntoView({ block: "center" }));
  await p.waitForTimeout(1600);
  const end = await p.evaluate(() => {
    const s = document.getElementById("count-on");
    return { words: [...s.querySelectorAll("[data-line], [data-mark], [data-sub], [data-cta]")].map(e => +getComputedStyle(e).opacity),
      weights: [...s.querySelectorAll("[data-line]")].map(e => Math.round(parseFloat(getComputedStyle(e).fontWeight))),
      filters: [...s.querySelectorAll("[data-line]")].filter(e => e.style.filter).length };
  });
  const W = lang === "zh" ? 500 : 400;
  check(end.words.every(o => o === 1) && end.weights.every(x => x === W) && end.filters === 0, `${tag}: in view, the band's words arrive at their own weight`, JSON.stringify(end));
  check(!errs.length, `${tag}: no error in the console`, errs.join(" | "));
  await ctx.close();
}

// 4. reduced motion: everything as it ends, and the page scrolls as usual
try {
  const { p, ctx, errs } = await open(1280, 800, "en", { reducedMotion: "reduce" });
  const s = await p.evaluate(() => {
    const band = document.getElementById("band"), lines = [...band.querySelectorAll(".panel:first-child .ln")], coc = document.getElementById("count-on");
    return { mode: band.dataset.mode, moved: lines.filter(l => l.style.transform || l.style.opacity || l.style.filter).length,
      coc: coc.dataset.mode, cocWords: [...coc.querySelectorAll("[data-line], [data-sub], [data-cta]")].map(e => +getComputedStyle(e).opacity) };
  });
  check(s.mode === "static" && s.moved === 0, "reduced motion: the hero is drawn finished and nothing moves", JSON.stringify(s));
  check(s.coc === "static" && s.cocWords.every(o => o === 1), "reduced motion: the band's words are there from the start", JSON.stringify(s));
  await p.mouse.move(640, 400);
  await p.mouse.wheel(0, 300);
  await p.waitForTimeout(600);
  const y = await p.evaluate(() => ({ y: scrollY, k: document.getElementById("band").coh.k }));
  check(y.y > 0 && y.k === 0, "reduced motion: the wheel scrolls the page", JSON.stringify(y));
  check(!errs.length, "reduced motion: no error in the console", errs.join(" | "));
  await ctx.close();
} catch (e) { fail("reduced motion: the page could be read", e.message.split("\n")[0]); }

/* 5. Nobody is stuck in the hero (docs/LESSONS.md, 2026-12-12, "the hero took every scroll"). */
const where = p => p.evaluate(() => { const b = document.getElementById("band"), r = b.getBoundingClientRect(); return { y: Math.round(scrollY), k: b.coh.k, below: Math.round(r.bottom - innerHeight), n: b.querySelectorAll(".panel").length }; });
try {
  // a window shorter than the hero: 447 tall, the hero 540 from 118 down, so 211px of it start below the fold
  const { p, ctx, errs } = await open(1002, 447, "en");
  await p.waitForTimeout(3700); await p.mouse.move(500, 220);
  const s0 = await where(p);
  check(s0.y === 0 && s0.below > 100, "short window: the hero's lower part starts below the fold", JSON.stringify(s0));
  await p.mouse.wheel(0, 100); await p.waitForTimeout(700);
  const s1 = await where(p);
  check(s1.y > 50 && s1.k === 0, "short window: the wheel scrolls the page to show it, and turns no panel", JSON.stringify(s1));
  for (let i = 0; i < 3; i++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(250); }
  await p.waitForTimeout(900);
  const s2 = await where(p);
  check(Math.abs(s2.below) <= 2 && s2.k === 0, "short window: the page stops where the hero's bottom edge meets the window's, still on the first panel", JSON.stringify(s2));
  let s = s2;
  for (let i = 1; i < s2.n; i++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(1500); s = await where(p); if (s.k !== i || s.y !== s2.y) break; if (i < s2.n - 1) await p.waitForTimeout(2600); }
  check(s.k === s2.n - 1 && s.y === s2.y, "short window: from there each push turns one panel and the page stays put", JSON.stringify(s));
  await p.waitForTimeout(4200);
  await p.mouse.wheel(0, 100); await p.waitForTimeout(700);
  const s3 = await where(p);
  check(s3.y > s2.y, "short window: after the last panel the page scrolls on", JSON.stringify(s3));
  await p.mouse.wheel(0, -100); await p.waitForTimeout(400); await p.mouse.wheel(0, -100); await p.waitForTimeout(700);
  const s4 = await where(p);
  check(Math.abs(s4.y - s2.y) <= 2 && s4.k >= s2.n - 2, "short window: on the way back up the page stops on the line, with the panels to see again", JSON.stringify(s4));
  await p.waitForTimeout(3000); await p.mouse.wheel(0, -100); await p.waitForTimeout(1500);
  const s5 = await where(p);
  check(Math.abs(s5.y - s2.y) <= 2 && s5.k === s4.k - 1, "short window: from there the wheel up turns the panels back, one a push", JSON.stringify(s5));
  check(!errs.length, "short window: no error in the console", errs.join(" | "));
  await ctx.close();
} catch (e) { fail("short window: the page could be read", e.message.split("\n")[0]); }
try {
  // a mouse at 150%: the page sees 67px for a notch, under the 70px a push is read at
  const { p, ctx } = await open(1280, 800, "en", { deviceScaleFactor: 1.5 });
  await p.waitForTimeout(3700); await p.mouse.move(640, 400);
  // the delta the page is handed: the test is only a test if it is under 70
  await p.evaluate(() => { window.__dy = null; addEventListener("wheel", e => { window.__dy = e.deltaY; }, { once: true, capture: true }); });
  await p.mouse.wheel(0, 100); await p.waitForTimeout(1500);
  const a0 = await where(p);
  await p.mouse.wheel(0, 100); await p.waitForTimeout(1500);
  const a = await where(p);
  const dy = await p.evaluate(() => window.__dy);
  check(dy > 30 && dy < 70, "150% zoom: the page is handed less than 70px for a notch", String(dy));
  check(a0.k === 0 && a0.y > 0, "150% zoom: the first notch brings the hero up under the header", JSON.stringify(a0));
  check(a.k === 1 && a.y === a0.y, "150% zoom: the next notch turns one panel", JSON.stringify(a));
  await ctx.close();
} catch (e) { fail("150% zoom: the page could be read", e.message.split("\n")[0]); }
try {
  // a phone on its side, by touch: the finger scrolls the page as far as the line, and the next swipe turns a panel
  const ctx = await browser.newContext({ viewport: { width: 812, height: 375 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  await p.goto(BASE + "/customers", { waitUntil: "networkidle" });
  await p.waitForFunction(() => document.getElementById("band")?.getAttribute("data-ready") === "1", null, { timeout: 10000 }).catch(() => {});
  await p.waitForTimeout(3700);
  const cdp = await ctx.newCDPSession(p);
  const swipe = async dy => {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 400, y: 300 }] });
    for (let i = 1; i <= 8; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 400, y: 300 - dy * i / 8 }] }); await p.waitForTimeout(16); }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await p.waitForTimeout(1500);
    return where(p);
  };
  const t1 = await swipe(200);
  check(t1.y > 100 && t1.k === 0 && t1.below >= -2, "phone on its side: a swipe scrolls the page into the hero, no further than its bottom edge", JSON.stringify(t1));
  let t = t1;
  for (let i = 0; i < 3 && t.below > 2; i++) t = await swipe(200);
  check(Math.abs(t.below) <= 2 && t.k === 0, "phone on its side: the page stops where the hero's bottom edge meets the window's", JSON.stringify(t));
  const t2 = await swipe(200);
  check(t2.k === 1 && t2.y === t.y, "phone on its side: the next swipe turns a panel", JSON.stringify(t2));
  await ctx.close();
} catch (e) { fail("phone on its side: the page could be read", e.message.split("\n")[0]); }

/* 4. Chinese on a device with no Chinese font, its fonts a little late (docs/LESSONS.md, 2026-12-11, "the seam sat 2px
      above the name"): the slices' sheet comes after site/hant.js has asked the device, and a face that arrived 30 to
      200 ms later moved the name's baseline to 350.2 over a seam measured at 348. CI's runner has no Chinese font and
      landed in that window on every run; a session's machine has Noto CJK and never asked for a slice. So this hides
      every font the machine has for Chinese (fontconfig, Linux) and holds each font file back by a set time. */
try {
  let env = null;
  if (process.platform === "linux") {
    const fams = [...new Set(spawnSync("fc-list", [":lang=zh", "family"], { encoding: "utf8" }).stdout.split(/[\n,]/).map(x => x.trim()).filter(Boolean))];
    const dir = mkdtempSync(join(tmpdir(), "count-on-fonts-"));
    writeFileSync(join(dir, "fonts.conf"), `<?xml version="1.0"?>\n<!DOCTYPE fontconfig SYSTEM "fonts.dtd">\n<fontconfig>\n<include ignore_missing="yes">${process.env.FONTCONFIG_FILE || "/etc/fonts/fonts.conf"}</include>\n<cachedir>${join(dir, "cache")}</cachedir>\n<selectfont><rejectfont>\n${fams.map(x => `<pattern><patelt name="family"><string>${x.replace(/[<&]/g, "")}</string></patelt></pattern>`).join("\n")}\n</rejectfont></selectfont>\n</fontconfig>\n`);
    env = { ...process.env, FONTCONFIG_FILE: join(dir, "fonts.conf") };
  }
  const bare = await chromium.launch(env ? { env } : {});
  for (const late of [0, 60, 120, 200]) {
    const ctx = await bare.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.addInitScript(() => { try { localStorage.setItem("placetta-lang", "zh"); } catch (e) { /* none */ } });
    let slices = 0;
    await p.route(/\/fonts\/(?:fonts-zh-web\.css|files\/|hero\/)/, async r => { if (/fonts-zh-web\.css/.test(r.request().url())) slices++; await new Promise(go => setTimeout(go, late)); await r.continue().catch(() => {}); });
    await p.goto(BASE + "/customers", { waitUntil: "networkidle" });
    await p.waitForFunction(() => document.getElementById("band")?.getAttribute("data-ready") === "1", null, { timeout: 10000 }).catch(() => {});
    // the page measures again when a face lands (site/count-on.js, "loadingdone"); on a busy machine that took longer than the
    // 300 ms this once waited (2026-12-25). It is given 3 s to be right, and wrong after that is wrong
    let fin = null; for (let t = 0; t < 12; t++) { await p.waitForTimeout(250); fin = await at(p, null); if (t && Math.abs(fin.baseline - fin.seam) <= 1) break; }
    check(Math.abs(fin.baseline - fin.seam) <= 1, `375 zh, no Chinese font on the device, fonts ${late} ms late: the seam is on the name's baseline`, `${fin.baseline} vs ${fin.seam}`);
    if (late === 0 && env) check(slices > 0, "375 zh, no Chinese font on the device: the page asks for the slices' sheet (the fonts really are hidden)", `${slices} requests`);
    await ctx.close();
  }
  await bare.close();
} catch (e) { fail("no Chinese font on the device: the page could be read", e.message.split("\n")[0]); }

await browser.close();
server.close();
console.log(fails ? `\ntest:count-on: ${fails} failed` : "\ntest:count-on: all passed");
exitWhenWritten(fails ? 1 : 0);
