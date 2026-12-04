#!/usr/bin/env node
/* npm run test:touch: Updates on a touch phone, the way a thumb uses it.

   Why (Dec 4): Updates copies Duet's swipe (right approves, left sets aside, src/Swipe.tsx). A swipe has to be a swipe
   and nothing else: a scroll must stay a scroll, a short drag must spring back, a mouse must never swipe, and both ways
   must be easy to take back. Only real touch events in a browser show that, so this sends them (Chrome's own touch
   input, as a phone sends it) to the sample workspace's Updates.

   What it checks, on an iPhone 13 screen:
     1. a short drag left springs back and sets nothing aside
     2. a drag down scrolls the page and moves no row sideways
     3. a full swipe left sets the message aside, says so with Undo, and the count drops by one
     4. Undo puts it back, and the count is what it was
     5. a full swipe right approves it: it leaves the list and waits in the undo window at the top of Updates
     6. with a mouse (a laptop), dragging the row moves nothing
   And the page under the day's name: with updates from more than one day, each day is named. Then, on the same build,
   scripts/phone-check.mjs (what Safari does: fields that zoom, vh, safe areas, tap flash, the home screen) and
   scripts/hit-check.mjs (every text link takes a 44px tap) on every page.

   Options: --url <app url>   check an app already served (the sample build), instead of building one
   Playwright: set PLAYWRIGHT to its index.mjs if import("playwright") can't find it. */

import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, cpSync, existsSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; };
const ROOT = resolve(new URL("..", import.meta.url).pathname);
const pw = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
  .catch(() => import("/opt/npm-tools/node_modules/playwright/index.mjs"));
const { chromium, devices } = pw.default ?? pw;

let url = opt("url", ""), made = "", server = null;
if (!url) {
  made = mkdtempSync(join(tmpdir(), "placetta-touch-"));
  console.log("Building the sample app ...");
  const r = spawnSync("npx", ["vite", "build", "--mode", "sample", "--outDir", join(made, "app"), "--logLevel", "error"], { cwd: ROOT, stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
  // what the site serves beside the app: its fonts, and the manifest and icons a phone keeps on the home screen
  for (const f of ["fonts", "site.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon.ico", "favicon.svg"])
    if (existsSync(join(ROOT, "site", f))) cpSync(join(ROOT, "site", f), join(made, f), { recursive: true });
  const port = await new Promise(res => { const s = createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => res(p)); }); });
  server = spawn("python3", ["-m", "http.server", String(port)], { cwd: made, stdio: "ignore" });
  url = `http://localhost:${port}/app/`;
  for (let i = 0; i < 50; i++) { try { if ((await fetch(url)).ok) break; } catch { /* not up yet */ } await new Promise(r => setTimeout(r, 200)); }
}
url = url.replace(/\/?$/, "/");

let failed = 0;
const ok = (cond, what) => { console.log(`${cond ? "ok  " : "FAIL"} ${what}`); if (!cond) failed++; };

const browser = await chromium.launch();
async function openUpdates(ctxOpts) {
  const ctx = await browser.newContext(ctxOpts);
  await ctx.route(u => u.href.startsWith(url), async r => r.request().resourceType() !== "document" ? r.continue() : r.fulfill({ response: await r.fetch({ url }) }));
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(String(e)));
  await page.goto(url + "odelia/updates", { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".nn", { timeout: 15000 });
  await page.waitForTimeout(800);
  return { ctx, page, errors };
}
const count = page => page.evaluate(() => (document.querySelector(".nn-h h2")?.textContent ?? "").match(/\d+/)?.[0] ?? "0").then(Number);
const swipeRow = page => page.locator(".nn-sw").first();
const rowTitle = page => page.locator(".nn-sw .nn-t").first().textContent().then(t => (t ?? "").trim());

/* ------------------------------------------------------------ a phone */
{
  const { ctx, page, errors } = await openUpdates({ ...devices["iPhone 13"], deviceScaleFactor: 1 });
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: Math.round(x), y: Math.round(y) }] });
  async function drag(dx, dy, steps = 12) {
    const row = swipeRow(page);
    await row.evaluate(e => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(150);
    const b = await row.boundingBox();
    const x0 = b.x + b.width / 2, y0 = b.y + Math.min(24, b.height / 2);
    await touch("touchStart", x0, y0);
    for (let i = 1; i <= steps; i++) { await touch("touchMove", x0 + (dx * i) / steps, y0 + (dy * i) / steps); await page.waitForTimeout(16); }
    await touch("touchEnd");
    await page.waitForTimeout(450);
  }

  ok(await swipeRow(page).count() > 0, "Updates has a row that passed every check, to swipe");
  const n0 = await count(page), title = await rowTitle(page);

  await drag(-60, 0);
  ok((await count(page)) === n0 && (await page.locator(".nn-undo").count()) === 0, `a short drag left (60px) springs back: still ${n0} waiting, nothing set aside`);
  const at = await swipeRow(page).locator(".swr-top").evaluate(e => getComputedStyle(e).transform);
  ok(at === "none" || /matrix\(1, 0, 0, 1, 0, 0\)/.test(at), "and the row is back in its place");

  const scroller = await page.evaluate(() => { let e = document.querySelector(".nn"); while (e && !(e.scrollHeight > e.clientHeight && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return e ? "found" : "document"; });
  const before = await page.evaluate(() => { let e = document.querySelector(".nn"); while (e && !(e.scrollHeight > e.clientHeight && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return (e ?? document.scrollingElement).scrollTop; });
  await drag(4, -160);
  const after = await page.evaluate(() => { let e = document.querySelector(".nn"); while (e && !(e.scrollHeight > e.clientHeight && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return (e ?? document.scrollingElement).scrollTop; });
  ok(after !== before && (await count(page)) === n0, `a drag up scrolls the page (${scroller}: ${before} to ${after}) and sets nothing aside`);

  await drag(-260, 0);
  const undoRow = page.locator(".nn-undo");
  ok((await undoRow.count()) === 1 && (await undoRow.textContent()).includes(title), `a full swipe left sets "${title}" aside and says so`);
  ok((await count(page)) === n0 - 1, `the count drops to ${n0 - 1}`);

  await undoRow.getByRole("button").click();
  await page.waitForTimeout(400);
  ok((await count(page)) === n0 && (await page.locator(".nn-undo").count()) === 0 && (await rowTitle(page)) === title, `Undo puts it back: ${n0} waiting, "${title}" first again`);

  await drag(260, 0);
  await page.waitForTimeout(400);
  const held = await page.locator(".held-list").textContent().catch(() => "");
  ok((await count(page)) === n0 - 1, `a full swipe right approves it: ${n0 - 1} left waiting`);
  ok(held.includes(title) && /undo/i.test(held), "and it waits in the undo window at the top of Updates, with Undo");

  const days = await page.locator(".upd-dh").allTextContents();
  ok(days.length !== 1, days.length ? `updates under their day: ${days.join(", ")}` : "updates from one day carry no day name");
  ok(!errors.length, errors.length ? `no error in the page: ${errors[0]}` : "no error in the page");
  await ctx.close();
}

/* ------------------------------------------------------------ a laptop */
{
  const { ctx, page } = await openUpdates({ viewport: { width: 1280, height: 900 } });
  const n0 = await count(page);
  const b = await swipeRow(page).boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + 20); await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 - 300, b.y + 20, { steps: 12 }); await page.mouse.up();
  await page.waitForTimeout(400);
  ok((await count(page)) === n0 && (await page.locator(".nn-undo").count()) === 0, "with a mouse, dragging a row moves nothing and sets nothing aside");
  await ctx.close();
}

await browser.close();

/* ------------------------------------------------------------ the same build, as an iPhone and a thumb see every page */
for (const script of ["scripts/phone-check.mjs", "scripts/hit-check.mjs"]) {
  console.log(`\n${script}`);
  const r = spawnSync("node", [join(ROOT, script), "--url", url], { cwd: ROOT, stdio: "inherit" });
  ok(r.status === 0, `${script.replace("scripts/", "")} finds nothing`);
}
if (server) server.kill();
if (made) rmSync(made, { recursive: true, force: true });
console.log(failed ? `\ntest:touch: ${failed} failed` : "\ntest:touch: all passed");
process.exit(failed ? 1 : 0);
