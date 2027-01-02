#!/usr/bin/env node
/* npm run test:crash: the built app in a real browser, talking to Odelia, must never throw or go blank.

   Why: once a turn of the plush bot's head made a negative ellipse radius, the canvas threw, and the page went white
   right after someone talked to Odelia. Unit tests never draw a real canvas, so only a browser catches that kind of
   thing (docs/LESSONS.md). Any change to the chat or the bot must pass this.

   What it does: builds the app in sample mode (the demo workspace at /app, no backend) into a temporary folder, serves
   it with python3 -m http.server, and for each screen (1440 wide, 390 wide with a mouse so the live canvas draws, and
   390 on a touch phone, and 1440 and the touch phone again with the bots in their Christmas hats) it opens /app, sends Odelia several messages, and watches for about 20 seconds while she works,
   finishes and goes idle. Every 1.5 seconds it also pokes each bot (a hop with a full turn of the head), which drives
   the animation through its extremes. It fails on any uncaught error in the page, on a console error from a canvas
   (IndexSizeError and the like), on the app's own "Something on this page broke" message, or on a blank #root.

   Options: --dir <folder>   serve an existing sample build (the folder that holds app/) instead of building one
            --seconds <n>    how long to watch after the messages (default 20)
            --runs <n>       repeat the whole check n times (default 1)
   Playwright: set PLAYWRIGHT to its index.mjs if import("playwright") can't find it. */

import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, existsSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
/** A step that failed, in one line: what Playwright says first, and from its log what stood in the way (what covered the
 *  button, or that it was hidden, moving or not there). CI's one failure in a night said only "Timeout 30000ms exceeded"
 *  (2026-12-24), and 26 more tries here never showed why. */
const why = e => {
  const [first, ...log] = String(e?.message ?? e).replace(/\u001b\[\d+m/g, "").split("\n").map(l => l.replace(/^\s*-?\s*/, "").trim()).filter(Boolean);
  const said = [...new Set(log.filter(l => /intercepts pointer events|not (visible|stable|enabled|attached)|outside of the viewport|resolved to|waiting for|detached/.test(l)))].slice(-4);
  return first + (said.length ? ` [${said.join("; ").slice(0, 500)}]` : "");
};

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; };
const SECONDS = Number(opt("seconds", "20"));
const RUNS = Number(opt("runs", "1"));

// Playwright: $PLAYWRIGHT, then the project's, then the filer's playwright-core (what CI installs), then a global copy
const ROOT = resolve(new URL("..", import.meta.url).pathname);
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
  .catch(() => import("/home/claude/.npm-global/lib/node_modules/playwright/index.mjs"));

let dir = opt("dir", ""), made = "";
if (!dir) {
  made = dir = mkdtempSync(join(tmpdir(), "placetta-crash-"));
  console.log("Building the sample app ...");
  const b = spawnSync("npx", ["vite", "build", "--mode", "sample", "--outDir", join(dir, "app"), "--emptyOutDir", "--logLevel", "error"], { stdio: "inherit", cwd: ROOT });
  if (b.status !== 0) { console.error("test:crash: the sample build failed"); process.exit(1); }
}
dir = resolve(dir);
if (!existsSync(join(dir, "app", "index.html"))) { console.error(`test:crash: no app/index.html in ${dir}`); process.exit(2); }

const port = await new Promise(ok => { const s = createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => ok(p)); }); });
const server = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", dir], { stdio: "ignore" });
const cleanup = () => { server.kill(); if (made) rmSync(made, { recursive: true, force: true }); };
process.on("exit", cleanup);
const BASE = `http://127.0.0.1:${port}/app/`;
for (let i = 0; i < 50; i++) { try { if ((await fetch(BASE)).ok) break; } catch { /* not up yet */ } await new Promise(r => setTimeout(r, 100)); }

// Several kinds of request, so she searches, writes, files and answers: each step dresses the bot differently
const MESSAGES = [
  "What licenses do I need for a bubble tea shop at 150 N First St, San Jose?",
  "Check the status of my Business Tax Certificate",
  "Draft the LLC Statement of Information",
  "File the sign permit",
  "What is due this month?",
];
// Each screen out of season and, the bots dressed for the holidays (src/season.ts), in it, whatever today's date is
const SCREENS = [
  { name: "desktop 1440", viewport: { width: 1440, height: 900 } },
  { name: "mobile 390 (mouse, live canvas)", viewport: { width: 390, height: 844 } },
  { name: "mobile 390 (touch)", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { name: "desktop 1440, the holidays", viewport: { width: 1440, height: 900 }, xmas: true },
  { name: "mobile 390 (touch), the holidays", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, xmas: true },
];

async function check(browser, screen) {
  const problems = [];
  const ctx = await browser.newContext({ viewport: screen.viewport, isMobile: !!screen.isMobile, hasTouch: !!screen.hasTouch, locale: "en-US" });
  const page = await ctx.newPage();
  page.on("pageerror", e => problems.push(`uncaught: ${e.message}`));
  page.on("console", m => { if (m.type() === "error" && /IndexSizeError|CanvasRenderingContext2D|Path2D|a part of the page failed/i.test(m.text())) problems.push(`console: ${m.text().slice(0, 300)}`); });
  const blank = async (when) => {
    const r = await page.evaluate(() => {
      const root = document.getElementById("root");
      return { kids: root ? root.childElementCount : -1, text: root ? root.innerText.trim().length : 0, broke: !!document.querySelector('[role="alert"]') && /Something on this page broke|页面出了点问题/.test(document.body.innerText) };
    }).catch(e => ({ kids: -1, text: 0, broke: false, err: String(e) }));
    if (r.kids < 1 || r.text < 20) problems.push(`#root is blank ${when}`);
    if (r.broke) problems.push(`the app showed "Something on this page broke" ${when}`);
  };
  // poke every bot on the page: a hop with a full turn of the head, the motion that once made a negative radius
  const poke = () => page.evaluate(() => { let n = 0; for (const c of document.querySelectorAll("canvas")) { const a = c.__pcAnim; if (a && a.poke) { a.poke(); n++; } } return n; }).catch(() => 0);

  await page.goto(BASE + (screen.xmas ? "?xmas=1" : "?xmas=0"));
  await page.waitForSelector("#root > *", { timeout: 15000 });
  await page.waitForTimeout(1500);
  await blank("on load");
  // the first-run walkthrough, if it shows, is set aside
  for (let i = 0; i < 3; i++) { const s = page.getByRole("button", { name: /^(Skip|Skip tour|跳过)$/ }).first(); if (await s.isVisible().catch(() => false)) { await s.click(); await page.waitForTimeout(300); } else break; }
  // Dec 3: an ask from a page is answered on that page now (src/OdeliaHere.tsx), so the chat is opened first: this test
  // is about the chat's thread of live bots, and each message has to stay on screen to be checked at the end
  const toChat = page.locator('a[href$="/app/odelia"]').first();
  if (await toChat.isVisible().catch(() => false)) { await toChat.click(); await page.waitForTimeout(800); }
  const box = page.getByPlaceholder(/Ask Odelia/).first();
  await box.waitFor({ state: "visible", timeout: 10000 });
  let poked = 0, canvases = 0;
  for (const msg of MESSAGES) {
    await box.click();
    await box.fill(msg);
    await box.press("Enter");
    for (let t = 0; t < 4; t++) { await page.waitForTimeout(500); poked += await poke(); }
    await blank(`after sending "${msg}"`);
  }
  const until = Date.now() + SECONDS * 1000;
  while (Date.now() < until) {
    await page.waitForTimeout(1500);
    poked += await poke();
    canvases = Math.max(canvases, await page.evaluate(() => document.querySelectorAll("canvas").length).catch(() => 0));
    await blank("while she worked");
    if (problems.length) break;
  }
  await blank("at the end");
  const sent = await page.evaluate(m => document.body.innerText.includes(m), MESSAGES[0]);
  if (!sent) problems.push("the first message never showed in the chat (the test didn't reach Odelia)");
  await ctx.close();
  return { problems, poked, canvases };
}

/* Business facts reads a PDF (2026-12-03). The reader threw on every PDF once it had read it (a call pdf.js no longer
   has), the page caught it and said "a scan or a photo", and no test opened a PDF in a browser. This drops a real one:
   a Chinese letter that names a standard character map, the kind that also needs the maps the build ships. */
async function facts(browser, viewport) {
  const problems = [];
  const ctx = await browser.newContext({ viewport, locale: "en-US" });
  const page = await ctx.newPage();
  page.on("pageerror", e => problems.push(`uncaught: ${e.message}`));
  await page.goto(BASE);
  await page.waitForSelector("#root > *", { timeout: 15000 });
  await page.evaluate(() => { history.pushState({}, "", location.pathname.replace(/\/?$/, "/") + "settings/facts"); dispatchEvent(new PopStateEvent("popstate")); });
  const input = page.locator(".fact-imp input[type=file]");
  await input.waitFor({ state: "attached", timeout: 10000 }).catch(() => problems.push("Business facts has no file box"));
  if (!problems.length) {
    await input.setInputFiles(join(ROOT, "scripts/fixtures/cjk-standard-cmap.pdf"));
    // the file stands as its name and what it would change, never as a wall of its text
    const read = await page.waitForFunction(() => [...document.querySelectorAll(".fact-chg li")].some(li => li.textContent.includes("Qingchuan Tea LLC")), null, { timeout: 15000 }).then(() => true, () => false);
    const got = await page.evaluate(() => ({ chip: document.querySelector(".fi-file b")?.textContent ?? "", offers: [...document.querySelectorAll(".fact-chg li")].map(li => li.textContent).join(" | "), note: document.querySelector(".fact-imp-act small")?.textContent ?? "", box: document.querySelector(".fact-imp textarea")?.value ?? "" }));
    if (!read) problems.push(`the PDF's words were not read (the page said: "${got.note}")`);
    else {
      if (!got.offers.includes("加州洛杉矶市春街")) problems.push("the PDF's English was read but not its Chinese: the address under 地址 was not offered (the character maps didn't load, or the Chinese label wasn't read)");
      if (got.chip !== "cjk-standard-cmap.pdf") problems.push(`the file read doesn't show as its name (shows "${got.chip}")`);
      if (got.box.length > 0) problems.push("the PDF's text was poured into the box");
      await page.locator(".fact-imp-act .pill").first().click();
      const saved = await page.waitForFunction(() => [...document.querySelectorAll(".row.fact")].some(r => r.querySelector(".fact-v")?.textContent === "Qingchuan Tea LLC" && r.querySelector(".fact-src")?.textContent === "cjk-standard-cmap.pdf"), null, { timeout: 5000 }).then(() => true, () => false);
      if (!saved) problems.push("Update all didn't save the legal name with the file as its source");
    }
  }
  await ctx.close();
  return problems;
}

/** Documents takes any file with any name, shows each the moment it is picked, says why one can't be kept without
 *  stopping the others, and renames one in any language (docs/LESSONS.md, 2026-12-03). */
async function documents(browser, viewport) {
  const problems = [];
  const ctx = await browser.newContext({ viewport, locale: "en-US" });
  const page = await ctx.newPage();
  page.on("pageerror", e => problems.push(`uncaught: ${e.message}`));
  await page.goto(BASE);
  await page.waitForSelector("#root > *", { timeout: 15000 });
  await page.evaluate(() => { history.pushState({}, "", location.pathname.replace(/\/?$/, "/") + "documents"); dispatchEvent(new PopStateEvent("popstate")); });
  const input = page.locator(".tab-act input[type=file]");
  await input.waitFor({ state: "attached", timeout: 10000 }).catch(() => problems.push("Documents has no upload box"));
  if (problems.length) { await ctx.close(); return problems; }
  const pdf = readFileSync(join(ROOT, "scripts/fixtures/cjk-standard-cmap.pdf"));
  // the refused file comes first: before 2026-12-03 the first refusal dropped every file behind it
  await input.setInputFiles([
    { name: "backup.zip", mimeType: "application/zip", buffer: Buffer.from("PK") },
    { name: "营业执照 2026.pdf", mimeType: "application/pdf", buffer: pdf },
    { name: "عقد الإيجار.pdf", mimeType: "", buffer: pdf },   // no type from the phone: the extension says what it is
    { name: "賃貸契約書 🍵.pdf", mimeType: "application/pdf", buffer: pdf },
  ]);
  const names = () => page.evaluate(() => [...document.querySelectorAll(".files.grid > .file:not(.up) .fmeta b")].map(e => e.textContent));
  await page.waitForFunction(() => document.querySelectorAll(".files.grid > .file:not(.up) .frn").length >= 3, null, { timeout: 10000 }).catch(() => undefined);
  const got = await names();
  for (const n of ["营业执照 2026.pdf", "عقد الإيجار.pdf", "賃貸契約書 🍵.pdf"]) if (!got.includes(n)) problems.push(`${n} was not added (a refused file ahead of it must not stop it)`);
  const why = await page.evaluate(() => document.querySelector(".file.up-failed .up-why")?.textContent ?? "");
  if (!/doesn't keep this kind of file/.test(why)) problems.push(`the file that can't be kept doesn't say why on its card (says "${why}")`);
  const rename = page.locator('button[aria-label="Rename 营业执照 2026.pdf"]');
  if (!(await rename.count())) problems.push("an uploaded file has no rename button");
  else {
    await rename.click();
    const box = page.locator(".frename input");
    if ((await box.inputValue().catch(() => "")) !== "营业执照 2026") problems.push("the rename box doesn't open on the name without its extension");
    await box.fill("사업자등록증 서울 – Đà Nẵng"); await box.press("Enter");
    await page.waitForFunction(() => [...document.querySelectorAll(".files.grid > .file .fmeta b")].some(e => e.textContent === "사업자등록증 서울 – Đà Nẵng.pdf"), null, { timeout: 5000 }).catch(() => problems.push("a name in Korean and Vietnamese was not saved with its extension kept"));
    if ((await names()).includes("营业执照 2026.pdf")) problems.push("the old name is still listed after a rename");
  }
  if (await page.locator('button[aria-label^="Rename DE 1"]').count()) problems.push("a form Placetta prepared can be renamed (only the business's own uploads can)");
  await ctx.close();
  return problems;
}

/** Dictation keeps the whole take (docs/LESSONS.md, 2026-12-06): with a stand-in for the browser's recognizer, driven by
 *  hand, a session the browser ends on its own is started again and keeps what it heard; Done waits for the last phrase
 *  to settle and the box gets the settled words, not the half-heard ones; three guesses a phrase are asked for; and
 *  Auto listens in the language the person writes in (Mandarin after a message in Chinese, on an English page). */
async function dictation(viewport) {
  const problems = [];
  const mic = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  const ctx = await mic.newContext({ viewport, locale: "en-US", permissions: ["microphone"] });
  await ctx.addInitScript(() => {
    const recs = [];
    window.__recs = recs;
    window.webkitSpeechRecognition = class {
      constructor() { this.lang = ""; this.maxAlternatives = 1; this.onresult = this.onend = this.onerror = null; recs.push(this); }
      // a recognizer that can't take the words to expect says so as it starts (window.__noPhrases)
      start() { this.started = true; if (window.__noPhrases && this.phrases?.length) setTimeout(() => { this.onerror?.({ error: "phrases-not-supported" }); this.onend?.(); }, 0); }
      stop() { setTimeout(() => { this.onStop?.(); this.onend?.(); }, 250); }
      abort() { this.onend?.(); }
      emit(list) { this.onresult?.({ results: list.map(r => Object.assign(r.alts.map(t => ({ transcript: t })), { isFinal: r.isFinal })) }); }
    };
    window.SpeechRecognition = undefined;
    window.SpeechRecognitionPhrase = class { constructor(phrase, boost) { this.phrase = phrase; this.boost = boost; } };
  });
  const page = await ctx.newPage();
  page.on("pageerror", e => problems.push(`uncaught: ${e.message}`));
  await page.goto(BASE);
  await page.waitForSelector("#root > *", { timeout: 15000 });
  await page.waitForTimeout(1200);
  const box = page.getByPlaceholder(/Ask Odelia/).first();
  await box.waitFor({ state: "visible", timeout: 10000 });
  const last = (f) => page.evaluate(f);
  // one take in English: a phrase settles, the browser stops on its own, the take goes on, Done waits for the last words
  await box.click(); await page.keyboard.press("Control+Shift+Space");
  // waits on what happened, not on a clock: CI runs this beside other suites
  const opened = await page.waitForFunction(() => window.__recs.length > 0 && !!document.querySelector(".voice"), null, { timeout: 15000 }).then(() => true, () => false);
  if (!opened) { problems.push("the listening screen didn't open"); await mic.close(); return problems; }
  const first = await last(() => ({ n: window.__recs.length, lang: window.__recs.at(-1)?.lang, alts: window.__recs.at(-1)?.maxAlternatives }));
  if (first.alts !== 3) problems.push(`the recognizer is asked for ${first.alts} guesses a phrase, not 3`);
  if (first.lang !== "en-US") problems.push(`Auto on an English page with nothing written listens in ${first.lang}, not en-US`);
  // the words to expect (Chrome 140+): the business's and Odelia's, each with a boost
  const ph = await last(() => (window.__recs.at(-1)?.phrases ?? []).map(p => `${p.phrase}:${p.boost}`));
  if (!ph.some(p => p.startsWith("Moonleaf Tea:")) || !ph.some(p => p.startsWith("Odelia:"))) problems.push(`the recognizer isn't told the business's words to expect (phrases: ${ph.slice(0, 4).join(", ") || "none"})`);
  await last(() => window.__recs.at(-1).emit([{ isFinal: true, alts: ["file my sellers permit", "file my seller's permit"] }]));
  await last(() => window.__recs.at(-1).onend());
  await page.waitForFunction(n => window.__recs.length > n, first.n, { timeout: 5000 }).catch(() => undefined);
  const again = await last(() => ({ n: window.__recs.length, started: !!window.__recs.at(-1)?.started }));
  if (again.n !== first.n + 1 || !again.started) problems.push("a session the browser ended on its own wasn't started again");
  await last(() => { const r = window.__recs.at(-1); r.emit([{ isFinal: false, alts: ["at the flushing stor"] }]); r.onStop = () => r.emit([{ isFinal: true, alts: ["at the flushing store"] }]); });
  await page.waitForTimeout(200);
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => !document.querySelector(".voice"), null, { timeout: 8000 }).catch(() => undefined);
  await page.waitForFunction(() => [...document.querySelectorAll("textarea")].some(t => t.value.trim()), null, { timeout: 5000 }).catch(() => undefined);
  const said = await box.inputValue();
  // the whole take, its last phrase settled, and the business's permit as the business spells it (snapWords)
  if (said.trim() !== "File my Seller's permit at the flushing store") problems.push(`the box got "${said}", not the whole take with its last phrase settled and the business's words put back`);
  // Auto after a message in Chinese: Mandarin, though the page is in English
  await box.fill("帮我查一下卫生许可什么时候到期"); await box.press("Enter");
  // the microphone waits while she answers: try until a new take starts
  const before = await last(() => window.__recs.length);
  for (let i = 0; i < 20 && (await last(() => window.__recs.length)) === before; i++) {
    await page.waitForTimeout(1000);
    await box.click().catch(() => {}); await page.keyboard.press("Control+Shift+Space"); await page.waitForTimeout(600);
  }
  const zh = (await last(() => window.__recs.length)) === before ? "no new take" : await last(() => window.__recs.at(-1)?.lang);
  if (zh !== "zh-CN") problems.push(`Auto after a message in Chinese listens in ${zh}, not zh-CN`);
  await page.keyboard.press("Escape");
  // a recognizer that can't take the words to expect: the take goes on without them, and of a phrase's guesses the
  // one holding the business's name is taken (moon lead tea is no sound-alike snapWords would put back)
  await page.waitForFunction(() => !document.querySelector(".voice"), null, { timeout: 8000 }).catch(() => undefined);
  await box.fill("").catch(() => undefined);
  await last(() => { window.__noPhrases = true; });
  const n0 = await last(() => window.__recs.length);
  for (let i = 0; i < 10 && (await last(() => window.__recs.length)) === n0; i++) {
    await box.click().catch(() => {}); await page.keyboard.press("Control+Shift+Space"); await page.waitForTimeout(600);
  }
  const went = await page.waitForFunction(n => window.__recs.length >= n + 2 && window.__recs.at(-1).started && !(window.__recs.at(-1).phrases?.length), n0, { timeout: 8000 }).then(() => true, () => false);
  if (!went) problems.push("a recognizer that can't take the words to expect ended the take instead of going on without them");
  else {
    await last(() => { const r = window.__recs.at(-1); r.onStop = () => r.emit([{ isFinal: true, alts: ["renew the sign for moon lead tea", "renew the sign for Moonleaf Tea"] }]); });
    await page.keyboard.press("Enter");
    const got = await page.waitForFunction(() => [...document.querySelectorAll("textarea")].some(t => t.value.trim()), null, { timeout: 8000 }).then(() => box.inputValue(), () => "");
    if (got.trim() !== "Renew the sign for Moonleaf Tea") problems.push(`after phrases-not-supported the box got "${got}", not the guess holding the business's name`);
  }
  // every correction makes the next dictation right (src/speech.ts learnFixes): a name heard as three words and
  // corrected twice in the box is written right the third time, before any model
  for (let k = 0; k < 3; k++) {
    await page.waitForFunction(() => !document.querySelector(".voice"), null, { timeout: 8000 }).catch(() => undefined);
    await box.fill("").catch(() => undefined);
    const n1 = await last(() => window.__recs.length);
    for (let i = 0; i < 12 && (await last(() => window.__recs.length)) === n1; i++) {
      // pressed only while nothing listens: a second press would end the take it started
      if (!(await page.locator(".voice").count())) { await box.click().catch(() => {}); await page.keyboard.press("Control+Shift+Space"); }
      await page.waitForFunction(n => window.__recs.length > n, n1, { timeout: 1500 }).catch(() => undefined);
    }
    if ((await last(() => window.__recs.length)) === n1) { problems.push(`take ${k + 1} of the learning check didn't start`); break; }
    await page.waitForFunction(() => !!document.querySelector(".voice"), null, { timeout: 8000 }).catch(() => undefined);
    await page.waitForTimeout(300);
    await last(() => { const r = window.__recs.at(-1); r.onStop = () => r.emit([{ isFinal: true, alts: ["is chen pin soon open"] }]); });
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => [...document.querySelectorAll("textarea")].some(t => t.value.trim()), null, { timeout: 8000 }).catch(() => undefined);
    const got = (await box.inputValue()).trim();
    if (k < 2) {
      if (got !== "Is chen pin soon open") { problems.push(`take ${k + 1}: the box got "${got}" before anything was learned`); break; }
      await box.fill("Is Chenpincun open"); await box.press("Enter");
    } else if (got !== "Is Chenpincun open") problems.push(`after the same correction twice, the third take still came out "${got}"`);
  }
  await mic.close();
  return problems;
}

/** Approving by voice (src/voiceApprove.ts): "approve" dictated with several waiting approves nothing and says to say
 *  "approve all"; "approve all" reads back each one that passed every check, then approves them through the button's
 *  own path, so they wait out the undo window like a tap; "don't approve" goes to Odelia as a message. */
async function voiceApproval(viewport) {
  const problems = [];
  const mic = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  const ctx = await mic.newContext({ viewport, locale: "en-US", permissions: ["microphone"] });
  await ctx.addInitScript(() => {
    const recs = [];
    window.__recs = recs;
    window.webkitSpeechRecognition = class {
      constructor() { this.lang = ""; this.onresult = this.onend = this.onerror = null; recs.push(this); }
      start() { this.started = true; }
      stop() { setTimeout(() => { this.onStop?.(); this.onend?.(); }, 250); }
      abort() { this.onend?.(); }
      emit(list) { this.onresult?.({ results: list.map(r => Object.assign(r.alts.map(t => ({ transcript: t })), { isFinal: r.isFinal })) }); }
    };
    window.SpeechRecognition = undefined;
  });
  const page = await ctx.newPage();
  page.on("pageerror", e => problems.push(`uncaught: ${e.message}`));
  await page.goto(BASE);
  await page.waitForSelector("#root > *", { timeout: 15000 });
  await page.waitForTimeout(1200);
  const box = page.getByPlaceholder(/Ask Odelia/).first();
  await box.waitFor({ state: "visible", timeout: 10000 });
  const last = (f, a) => page.evaluate(f, a);
  const say = async words => {
    await page.waitForFunction(() => !document.querySelector(".voice"), null, { timeout: 8000 }).catch(() => undefined);
    await box.fill("").catch(() => undefined);
    const n = await last(() => window.__recs.length);
    for (let i = 0; i < 12 && (await last(() => window.__recs.length)) === n; i++) {
      if (!(await page.locator(".voice").count())) { await box.click().catch(() => {}); await page.keyboard.press("Control+Shift+Space"); }
      await page.waitForFunction(k => window.__recs.length > k, n, { timeout: 1500 }).catch(() => undefined);
    }
    if ((await last(() => window.__recs.length)) === n) { problems.push(`the take for "${words}" didn't start`); return false; }
    await page.waitForFunction(() => !!document.querySelector(".voice"), null, { timeout: 8000 }).catch(() => undefined);
    await page.waitForTimeout(300);
    await last(w => { const r = window.__recs.at(-1); r.onStop = () => r.emit([{ isFinal: true, alts: [w] }]); }, words);
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => [...document.querySelectorAll("textarea")].some(t => t.value.trim()), null, { timeout: 8000 }).catch(() => undefined);
    await box.press("Enter");
    return true;
  };
  const text = () => last(() => document.body.innerText);
  const waiting0 = await last(() => document.body.innerText.match(/(\d+) things? (are|is) waiting/)?.[1] ?? null);
  if (!(await say("approve"))) { await mic.close(); return problems; }
  const asked = await page.waitForFunction(() => /things are waiting: .*Say "approve all"|Nothing is waiting|I've opened it/.test(document.body.innerText), null, { timeout: 8000 }).then(() => true, () => false);
  if (!asked) problems.push(`"approve" said aloud got no readback (${(await text()).slice(-300).replace(/\s+/g, " ")})`);
  if (/Sending in|Filing in \d+ minutes/.test(await text())) problems.push(`"approve" with several waiting approved something without saying which`);
  if (!(await say("approve all"))) { await mic.close(); return problems; }
  const read = await page.waitForFunction(() => /Approving( \d+)?:/.test(document.body.innerText), null, { timeout: 8000 }).then(() => true, () => false);
  if (!read) problems.push(`"approve all" said aloud read nothing back (${(await text()).slice(-300).replace(/\s+/g, " ")})`);
  const held = await page.waitForFunction(() => /Filing in \d+ minutes|Sending in|You can undo it/.test(document.body.innerText), null, { timeout: 15000 }).then(() => true, () => false);
  if (process.env.VOICE_SHOTS) await page.screenshot({ path: `${process.env.VOICE_SHOTS}/voice-approve-${viewport.width}.png` });
  if (!held) problems.push(`"approve all" said aloud didn't approve into the undo window (${(await text()).slice(-300).replace(/\s+/g, " ")}; waiting before: ${waiting0})`);
  // taken back aloud (src/voiceUndo.ts): the countdown is gone, nothing went, and she says so; the approvals are back
  if (held) {
    // each send's countdown on this page, as "Sending in 9:58"
    const counting = () => last(() => (document.body.innerText.match(/Sending in \d/g) ?? []).length);
const back1 = () => last(() => /Taken back:/.test(document.body.innerText));
    await page.waitForTimeout(1500);
    const n0 = await counting();
    if (!(await say("undo"))) { await mic.close(); return problems; }
    const back = await page.waitForFunction(() => /Taken back: [^]*Nothing was sent\./.test(document.body.innerText), null, { timeout: 8000 }).then(() => true, () => false);
    if (!back) problems.push(`"undo" said aloud in the undo window took nothing back (${(await text()).slice(-300).replace(/\s+/g, " ")})`);
    if (process.env.VOICE_SHOTS) await page.screenshot({ path: `${process.env.VOICE_SHOTS}/voice-undo-${viewport.width}.png` });
    await page.waitForTimeout(600);
    if (n0 && (await counting()) >= n0) problems.push(`after "undo" ${await counting()} sends are still counting down, ${n0} before`);
    if (/Sending in \d+ minutes|Filing in \d+ minutes/.test(await text())) problems.push(`"Sending in 10 minutes" still shows after it was taken back`);
    // and "stop" while nothing is held is an ordinary message, never a second undo (the dock now shows its answer)
    if (!(await say("stop"))) { await mic.close(); return problems; }
    await page.waitForTimeout(1200);
    if (await back1()) problems.push(`"stop" with nothing approved aloud took something back`);
  }
  await mic.close();
  return problems;
}

/** "Stop" sent while she works (src/voiceStop.ts): it stops the job at once, as the Stop button does, and she says how
 *  far it got; until 2026-12-16 it was queued behind the job it meant to stop ("Queued. Odelia starts it when ..."). */
async function stopWhileWorking(browser, viewport) {
  const problems = [];
  const ctx = await browser.newContext({ viewport, locale: "en-US" });
  const page = await ctx.newPage();
  page.on("pageerror", e => problems.push(`uncaught: ${e.message}`));
  await page.goto(BASE + "?xmas=0");
  await page.waitForSelector("#root > *", { timeout: 15000 });
  await page.waitForTimeout(1200);
  for (let i = 0; i < 3; i++) { const s = page.getByRole("button", { name: /^(Skip|Skip tour|跳过)$/ }).first(); if (await s.isVisible().catch(() => false)) { await s.click(); await page.waitForTimeout(300); } else break; }
  const toChat = page.locator('a[href$="/app/odelia"]').first();
  if (await toChat.isVisible().catch(() => false)) { await toChat.click(); await page.waitForTimeout(800); }
  const box = page.getByPlaceholder(/Ask Odelia/).first();
  await box.waitFor({ state: "visible", timeout: 10000 });
  await box.click(); await box.fill(MESSAGES[0]); await box.press("Enter");
  const working = await page.locator(".sendb.stop").first().waitFor({ state: "visible", timeout: 8000 }).then(() => true, () => false);
  if (!working) { problems.push("she never started working on the first message"); await ctx.close(); return problems; }
  await page.waitForTimeout(700);
  await box.click(); await box.fill("stop"); await box.press("Enter");
  const said = await page.waitForFunction(() => /Stopped (after \d+ steps?\. The last: |before the first step\.)/.test(document.body.innerText), null, { timeout: 8000 }).then(() => true, () => false);
  if (!said) problems.push(`"stop" sent while she worked didn't stop her and say where it stood (${(await page.evaluate(() => document.body.innerText)).slice(-300).replace(/\s+/g, " ")})`);
  if (await page.evaluate(() => /Queued\. Odelia starts it/.test(document.body.innerText))) problems.push(`"stop" was queued behind the job it meant to stop`);
  const idle = await page.locator(".sendb.stop").first().waitFor({ state: "hidden", timeout: 8000 }).then(() => true, () => false);
  if (!idle) problems.push("she was still working after \"stop\"");
  if (process.env.VOICE_SHOTS) await page.screenshot({ path: `${process.env.VOICE_SHOTS}/stop-${viewport.width}.png` });
  // and nothing she was working on carried on: no answer to the first message arrives later
  const before = await page.evaluate(() => document.body.innerText.length);
  await page.waitForTimeout(3000);
  const after = await page.evaluate(() => document.body.innerText);
  if (/Stopped/.test(after) && after.length > before + 400) problems.push("more of the stopped job's answer appeared after it was stopped");
  await ctx.close();
  return problems;
}

/** Shanghainese (the founder, Dec 6: "also allow 上海language"): chosen, it's heard where a browser can hear it and
 *  said plainly where it can't. Chrome's recognizer has no Wu, so the take listens for Mandarin and the screen says so;
 *  Apple's lists wuu-CN, and where it turns it down after all the take goes on in Mandarin, said the same way. */
async function shanghainese(viewport) {
  const problems = [];
  for (const apple of [false, true]) {
    const mic = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
    const ctx = await mic.newContext({ viewport, locale: "en-US", permissions: ["microphone"] });
    await ctx.addInitScript(isApple => {
      try { localStorage.setItem("placetta-voice-lang", "wuu"); } catch { /* none */ }
      if (isApple) Object.defineProperty(Navigator.prototype, "vendor", { get: () => "Apple Computer, Inc." });
      const recs = [];
      window.__recs = recs;
      window.webkitSpeechRecognition = class {
        constructor() { this.lang = ""; this.onresult = this.onend = this.onerror = null; recs.push(this); }
        // a recognizer that turns Wu down says so as it starts
        start() { this.started = true; if (this.lang === "wuu-CN" && window.__refuseWu) setTimeout(() => { this.onerror?.({ error: "language-not-supported" }); this.onend?.(); }, 0); }
        stop() { setTimeout(() => { this.onStop?.(); this.onend?.(); }, 250); }
        abort() { this.onend?.(); }
        emit(list) { this.onresult?.({ results: list.map(r => Object.assign(r.alts.map(t => ({ transcript: t })), { isFinal: r.isFinal })) }); }
      };
      window.SpeechRecognition = undefined;
      window.__refuseWu = isApple;
    }, apple);
    const page = await ctx.newPage();
    page.on("pageerror", e => problems.push(`uncaught: ${e.message}`));
    await page.goto(BASE);
    await page.waitForSelector("#root > *", { timeout: 15000 });
    await page.waitForTimeout(1200);
    const box = page.getByPlaceholder(/Ask Odelia/).first();
    await box.waitFor({ state: "visible", timeout: 10000 });
    await box.click(); await page.keyboard.press("Control+Shift+Space");
    const opened = await page.waitForFunction(() => window.__recs.length > 0 && !!document.querySelector(".voice"), null, { timeout: 15000 }).then(() => true, () => false);
    if (!opened) { problems.push(`${apple ? "Safari" : "Chrome"}: the listening screen didn't open`); await mic.close(); continue; }
    const who = apple ? "Safari" : "Chrome";
    if (apple) {
      const first = await page.evaluate(() => window.__recs[0]?.lang);
      if (first !== "wuu-CN") problems.push(`${who}: Shanghainese asked Apple's recognizer for ${first}, not wuu-CN`);
      await page.waitForFunction(() => window.__recs.length > 1 && window.__recs.at(-1).started, null, { timeout: 5000 }).catch(() => undefined);
    }
    const lang = await page.evaluate(() => window.__recs.at(-1)?.lang);
    if (lang !== "zh-CN") problems.push(`${who}: Shanghainese it can't hear is heard as ${lang}, not Mandarin (zh-CN)`);
    const note = await page.waitForFunction(() => /can't hear Shanghainese/.test(document.querySelector(".voice")?.textContent ?? ""), null, { timeout: 5000 }).then(() => true, () => false);
    if (!note) problems.push(`${who}: the screen doesn't say Shanghainese is being heard as Mandarin`);
    // and the take goes on: what's said reaches the box
    await page.evaluate(() => { const r = window.__recs.at(-1); r.onStop = () => r.emit([{ isFinal: true, alts: ["帮我查一下营业执照"] }]); });
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => [...document.querySelectorAll("textarea")].some(t => t.value.trim()), null, { timeout: 8000 }).catch(() => undefined);
    const said = (await box.inputValue()).trim();
    if (said !== "帮我查一下营业执照") problems.push(`${who}: the box got "${said}" after a Shanghainese take`);
    await mic.close();
  }
  return problems;
}

/** Odelia's presence (src/presence.ts, the founder Dec 7: "make sure it also has a nametag next to the border ... you
 *  can see the different buttons it pressed to get there"). Asked where dark mode is, her cursor presses the menu's
 *  Settings (a phone's menu first), and Appearance ends up ringed with her name on the ring's corner; every press leaves
 *  a footprint; nothing of hers takes a click; it all fades. In her browser the window is ringed with her name while
 *  she fills the agency's form, and with "You" once the person takes control. */
async function presence(browser, viewport) {
  const problems = [];
  const ctx = await browser.newContext({ viewport, locale: "en-US", ...(viewport.width < 500 ? { isMobile: true, hasTouch: true } : {}) });
  // what happened during her walk, seen as it happens (the cursor and footprints come and go)
  await ctx.addInitScript(() => {
    window.__od = { cursor: false, prints: 0, tags: [] };
    new MutationObserver(() => {
      if (document.querySelector(".od-cur.od-on")) window.__od.cursor = true;
      window.__od.prints = Math.max(window.__od.prints, document.querySelectorAll(".od-print").length);
      for (const t of document.querySelectorAll(".od-tag")) if (!window.__od.tags.includes(t.textContent)) window.__od.tags.push(t.textContent);
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  });
  const page = await ctx.newPage();
  page.on("pageerror", e => problems.push(`uncaught: ${e.message}`));
  await page.goto(BASE);
  await page.waitForSelector("#root > *", { timeout: 15000 });
  await page.waitForTimeout(1000);
  const box = page.locator(".composer textarea").first();
  await box.click(); await box.fill("how do I turn on dark mode"); await page.keyboard.press("Enter");
  const framed = await page.waitForFunction(() => {
    const tag = [...document.querySelectorAll(".od-frame:not(.od-out) .od-tag")].find(t => t.textContent === "Odelia");
    const sec = document.querySelector("#set-appearance");
    if (!tag || !sec) return false;
    const f = tag.parentElement.getBoundingClientRect(), s = sec.getBoundingClientRect();
    return f.left <= s.left && f.top <= s.top && f.right >= s.right && f.bottom >= s.bottom;
  }, null, { timeout: 9000 }).then(() => true, () => false);
  if (!framed) problems.push("Appearance wasn't ringed with her name after she was asked where dark mode is");
  if (!/\/settings/.test(new URL(page.url()).pathname)) problems.push(`she didn't press her way to Settings (at ${new URL(page.url()).pathname})`);
  const seen = await page.evaluate(() => window.__od);
  if (!seen.cursor) problems.push("her cursor never showed");
  if (seen.prints < 1) problems.push("no button she pressed kept a footprint");
  // nothing of hers takes a click: what's under the middle of her frame is the page's own
  const through = await page.evaluate(() => {
    const layer = document.querySelector(".od-layer"), sec = document.querySelector("#set-appearance");
    if (!layer || !sec) return "no layer";
    const r = sec.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(20, r.height / 2));
    return getComputedStyle(layer).pointerEvents === "none" && !!hit && !layer.contains(hit) ? "" : "her layer is in the way of a click";
  });
  if (through) problems.push(through);
  // and it all fades: frame and cursor gone a few seconds on
  await page.waitForTimeout(7000);
  const left = await page.evaluate(() => ({ frames: document.querySelectorAll(".od-frame:not(.od-out)").length, cursor: !!document.querySelector(".od-cur.od-on") }));
  if (left.frames || left.cursor) problems.push(`still on the screen after she's done: ${left.frames} frame(s)${left.cursor ? " and her cursor" : ""}`);
  // her browser: filed from the sample, opened while she fills; ringed with her name, then the person's
  await page.goto(BASE);
  await page.waitForSelector("#root > *", { timeout: 15000 });
  await page.waitForTimeout(1000);
  await box.click(); await box.fill("File the employer registration with the EDD"); await page.keyboard.press("Enter");
  const approve = page.locator(".here button", { hasText: /^Approve/ }).first();
  if (await approve.waitFor({ timeout: 8000 }).then(() => true, () => false)) {
    await approve.click();
    await page.locator("button", { hasText: /^Approve & file$/ }).first().click({ timeout: 8000 }).catch(() => problems.push("no Approve & file"));
    await page.locator("button", { hasText: /^Send now$/ }).first().click({ timeout: 8000 }).catch(() => problems.push("no Send now"));
    const live = page.locator("button.fl-live").first();
    if (await live.waitFor({ timeout: 12000 }).then(() => true, () => false)) {
      await live.click();
      const hers = await page.waitForFunction(() => {
        // her pill on the window's top edge (Dec 22): her name and what she's doing, and her cursor on the page
        const win = document.querySelector(".obr-win"), pill = document.querySelector(".obr-who:not(.you)");
        if (!win || !pill || !/Odelia/.test(pill.textContent) || !pill.querySelector(".obr-st")?.textContent.trim()) return false;
        const p = pill.getBoundingClientRect(), w = win.getBoundingClientRect();
        return p.top < w.top && p.bottom > w.top && Math.abs((p.left + p.right) / 2 - (w.left + w.right) / 2) < 2 && !!document.querySelector(".od-cur.od-on");
      }, null, { timeout: 8000 }).then(() => true, () => false);
      if (!hers) problems.push("her browser didn't show her pill on its top edge, saying what she's doing, with her cursor on the page, while she filled");
      const take = page.locator(".obr button", { hasText: /^Take control$/ }).first();
      if (await take.count()) {
        await take.click();
        const yours = await page.waitForFunction(() => /You're in control/.test(document.querySelector(".obr-who.you")?.textContent ?? "") && !document.querySelector(".od-cur.od-on"), null, { timeout: 6000 }).then(() => true, () => false);
        if (!yours) problems.push("taking control didn't turn her pill to \"You're in control\" and send her cursor away");
      }
    } else problems.push("the live filing never offered her browser");
  } else problems.push("couldn't reach her browser in the sample (no filing to approve)");
  await ctx.close();
  return problems;
}

/** The license report (src/LicenseReport.tsx): nothing on it is ruled or boxed, nothing runs off the screen, its one
 *  bar adds up, and on every license the badge and the line with it sit where the design puts them, in English,
 *  Chinese and both (docs/LESSONS.md, 2026-12-03: "no horizontal line", "only bare minimum"). */
async function report(browser, viewport) {
  const problems = [];
  const ctx = await browser.newContext({ viewport, locale: "en-US" });
  const page = await ctx.newPage();
  page.on("pageerror", e => problems.push(`uncaught: ${e.message}`));
  await page.goto(BASE);
  await page.waitForSelector("#root > *", { timeout: 15000 });
  await page.evaluate(() => { history.pushState({}, "", location.pathname.replace(/\/?$/, "/") + "permits"); dispatchEvent(new PopStateEvent("popstate")); });
  const open = page.getByRole("button", { name: "License report" }).first();
  await open.waitFor({ timeout: 10000 }).catch(() => problems.push("Licenses has no License report button"));
  if (problems.length) { await ctx.close(); return problems; }
  // the Licenses page's summary (Dec 17): the five counts add up to the rows, the bar is those counts, and a count
  // pressed shows only its rows and pressed again shows them all
  const sum = await page.evaluate(async () => {
    const out = [], q = s => [...document.querySelectorAll(".page.permits " + s)], rows = () => new Set(q(".lg-row").map(r => r.dataset.key.split(":")[0])).size;
    const keys = q(".lg-key"), n = keys.map(k => +k.querySelector("b").textContent), all = rows();
    // four views: all, and the three that split it (needs you, in progress, approved)
    if (keys.length !== 4 || n[0] !== all || n[1] + n[2] + n[3] !== all) out.push(`the views' counts (${n.join(", ")}) don't split the ${all} licenses on the page`);
    const segs = q(".lg-bar i").map(i => +i.style.flexGrow);
    if (segs.reduce((a, b) => a + b, 0) !== all) out.push("the bar isn't drawn from the counts");
    if (!/^\d+ of \d+ approved\.|^All \d+ approved\./.test(q(".lg-sum-big")[0]?.textContent ?? "")) out.push("the summary doesn't say how many are approved");
    const k = keys.slice(1).find(x => !x.disabled && +x.querySelector("b").textContent < all);
    if (k) {
      k.click(); await new Promise(r => setTimeout(r, 150));
      if (rows() !== +k.querySelector("b").textContent || k.getAttribute("aria-selected") !== "true") out.push("a view chosen doesn't show only its licenses");
      keys[0].click(); await new Promise(r => setTimeout(r, 150));
      if (rows() !== all) out.push("All doesn't bring every license back");
    }
    return out;
  });
  problems.push(...sum);
  await open.click();
  await page.waitForSelector(".lr-root .lr-row", { timeout: 10000 }).catch(() => problems.push("the report opened with no license on it"));
  for (const mode of ["English", "中文", "EN + 中文"]) {
    if (problems.length) break;
    await page.getByRole("button", { name: mode, exact: true }).click();
    await page.waitForTimeout(250);
    const found = await page.evaluate(() => {
      const out = [], W = innerWidth, root = document.querySelector(".lr-root");
      if (root.scrollWidth > W + 1) out.push("the report scrolls sideways");
      for (const e of root.querySelectorAll("*")) {
        const x = e.getBoundingClientRect(), cs = getComputedStyle(e);
        if (x.width && x.height && (x.right > W + 1 || x.left < -1)) { out.push(`off the screen: .${e.className}`); break; }
        // a rule is a border on the top or bottom of anything that isn't a control, or an <hr>
        if (e.tagName === "HR" || (!e.closest("input, select, button, .select") && ["Top", "Bottom"].some(s => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== "none"))) { out.push(`ruled: ${e.tagName.toLowerCase()}.${e.className}`); break; }
      }
      // one cover and nothing else boxed (Dec 17): no card behind a license or a section, and one progress bar that adds up
      for (const sel of [".lr-sum", ".lr-row", ".lr-lv", ".lr-after"]) { const cs = getComputedStyle(root.querySelector(sel)); if (cs.backgroundColor !== "rgba(0, 0, 0, 0)" || cs.boxShadow !== "none") out.push(`${sel} has a box behind it`); }
      const cover = root.querySelector(".lr-cover"), cv = cover && cover.getBoundingClientRect(), paperL = root.querySelector(".lr-after").getBoundingClientRect().left;
      // the report is a white sheet on a grey desk (Dec 17, second pass): the paper is white, the desk around it isn't
      const sheet = getComputedStyle(root.querySelector(".lr-paper")).backgroundColor, desk = getComputedStyle(root).backgroundColor;
      if (sheet !== "rgb(255, 255, 255)" || desk === sheet) out.push("the report isn't a white sheet on its desk");
      if (!cover || getComputedStyle(cover).backgroundColor !== "rgba(0, 0, 0, 0)") out.push("the top of the sheet has a block of its own");
      else if (!cover.contains(root.querySelector("h1")) || !cover.contains(root.querySelector(".lr-figs"))) out.push("the cover doesn't hold the business and the four numbers");
      else if (Math.abs(root.querySelector("h1").getBoundingClientRect().left - paperL) > 1) out.push("the sheet's title doesn't start on its text's left edge");
      else if (cv.left < 0 || cv.right > W) out.push("the cover runs off the screen");
      const segs = [...root.querySelectorAll(".lr-prog i")], bar = root.querySelector(".lr-prog")?.getBoundingClientRect(), fig = root.querySelector(".lr-figs").getBoundingClientRect();
      if (!bar || segs.length < 1 || bar.height < 4 || Math.abs(bar.left - fig.left) > 1 || Math.abs(bar.right - fig.right) > 1) out.push("the progress bar is missing, thin, or off the numbers' edges");
      else if (segs.some(e => e.getBoundingClientRect().width < 5)) out.push("a part of the progress bar is too small to see");
      const wide = W > 720;
      for (const row of root.querySelectorAll(".lr-row")) {
        const c = row.querySelector(".lr-chip")?.getBoundingClientRect(), f = row.querySelector(".lr-fee")?.getBoundingClientRect(), m = row.querySelector(".lr-main").getBoundingClientRect(), name = row.querySelector("h3").textContent.slice(0, 32);
        if (!c || !f) { out.push(`${name}: no badge or no line beside it`); continue; }
        // a license is one line across: the badge in its own column, the fee ending on the paper's edge, both on the row's middle
        const mid = (x) => (x.top + x.bottom) / 2, rr = row.getBoundingClientRect();
        if (wide ? m.right > c.left - 8 || c.right > f.left - 4 || Math.abs(f.right - rr.right) > 1 || Math.abs(mid(c) - mid(f)) > 2 || Math.abs(mid(c) - mid(rr)) > 2
          : Math.abs(c.left - m.left) > 1 || (f.height < 30 && Math.abs(mid(c) - mid(f)) > 2)) out.push(`${name}: the badge and the line with it are out of place`);
      }
      if (wide && new Set([...root.querySelectorAll(".lr-row .lr-chip")].map(e => Math.round(e.getBoundingClientRect().left))).size !== 1) out.push("the badges don't line up down the page");
      const dd = [...root.querySelectorAll(".lr-figs dd")];
      if (dd.length !== 4 || new Set(dd.map(e => getComputedStyle(e).fontSize)).size !== 1 || new Set(dd.map(e => Math.round(e.parentElement.getBoundingClientRect().width))).size !== 1) out.push("the four numbers aren't four of one size in columns of one width");
      const shown = [...root.querySelectorAll(".lr-dl")].filter(e => e.getBoundingClientRect().width > 0).length;
      if (shown !== 2) out.push(`${shown} download buttons show (two should: the spreadsheet and the PDF)`);
      return out;
    });
    for (const f of [...new Set(found)].slice(0, 5)) problems.push(`${mode}: ${f}`);
  }
  await ctx.close();
  return problems;
}

/** Status pages in the sample (src/sampleTrust.ts): the sheet makes a link and its QR code, the link opens a page that
 *  asks for its password, shows what the owner chose, takes a request for documents that lands in the owner's sheet,
 *  follows a change at once and stops when revoked. Before 2026-12-03 the sample's sheet did nothing. */
async function statusPage(browser, viewport) {
  const problems = [];
  const ctx = await browser.newContext({ viewport, locale: "en-US" });
  // the sample build is served as plain files: a status page's address is answered with the app, as the site does
  await ctx.route("**/app/trust/**", r => r.fulfill({ path: join(dir, "app", "index.html"), contentType: "text/html" }));
  const page = await ctx.newPage();
  page.on("pageerror", e => problems.push(`uncaught: ${e.message}`));
  await page.goto(BASE);
  await page.waitForSelector("#root > *", { timeout: 15000 });
  await page.evaluate(() => { history.pushState({}, "", location.pathname.replace(/\/?$/, "/") + "stores"); dispatchEvent(new PopStateEvent("popstate")); });
  const step = async (what, f) => { if (problems.length) return; try { await f(); } catch (e) { problems.push(`${what}: ${why(e)}`); } };
  let url = "", viewer;
  await step("opening the sheet", async () => {
    await page.getByRole("button", { name: "Store tools" }).click();
    await page.locator('.stl-own[data-open="share"]').click();
    await page.locator(".ts-form").waitFor({ timeout: 8000 });
  });
  await step("making a link", async () => {
    await page.fill(".ts-form input[type=text]", "Landlord, Westfield");
    // what it shows, how long and a password fold under Options (Dec 4: one field and one button by default)
    await page.locator(".ts-more > summary").click();
    await page.locator(".ts-form .ts-switch", { hasText: "Let them ask for documents" }).locator("input").check();
    await page.getByRole("button", { name: "30 days" }).click();
    await page.fill(".ts-form input[type=password]", "tea-leaf-88");
    await page.getByRole("button", { name: "Make the link and QR code" }).click();
    await page.locator(".ts-new code").waitFor({ timeout: 5000 });
    url = await page.locator(".ts-new code").textContent();
    if (!/\/app\/trust\/sample-[a-z0-9-]+\.[A-Za-z0-9_-]+$/.test(url)) throw new Error(`the link is not a status page's address: ${url}`);
    if (!(await page.locator(".ts-qr svg").count())) throw new Error("no QR code beside the link");
    if (!(await page.locator(".ts-link").count())) throw new Error("the new link isn't listed under the ones shared");
  });
  await step("the viewer's page", async () => {
    viewer = await ctx.newPage();
    viewer.on("pageerror", e => problems.push(`uncaught on the status page: ${e.message}`));
    await viewer.goto(url);
    await viewer.locator(".tp-lock input").waitFor({ timeout: 10000 });
    await viewer.fill(".tp-lock input", "not-the-one"); await viewer.click(".tp-lock button");
    await viewer.locator(".tp-err").waitFor({ timeout: 3000 });
    if (await viewer.locator(".tp-row").count()) throw new Error("a wrong password showed the page");
    await viewer.fill(".tp-lock input", "tea-leaf-88"); await viewer.click(".tp-lock button");
    await viewer.locator(".tp-row").first().waitFor({ timeout: 5000 });
    await viewer.click(".tp-lang button:not([data-lang=en])");
    if (!/状态页|狀態頁/.test(await viewer.locator(".tp-brand").textContent())) throw new Error("the page's language buttons do nothing");
    await viewer.click(".tp-lang button[data-lang=en]");
    await viewer.fill(".tp-ask input[autocomplete=name]", "Dana Reyes"); await viewer.fill(".tp-ask input[type=email]", "dana@westfield.example"); await viewer.fill(".tp-ask textarea", "A copy of the seller's permit");
    await viewer.click(".tp-ask button[type=submit]");
    await viewer.locator(".tp-sent").waitFor({ timeout: 3000 });
  });
  await step("the owner's side", async () => {
    await page.bringToFront();
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await page.locator(".ts-req", { hasText: "Dana Reyes" }).waitFor({ timeout: 4000 });
    if (!/Opened 1 time/.test(await page.locator(".ts-link").first().innerText())) throw new Error("the open wasn't counted");
    await page.getByRole("button", { name: "Decline" }).click();
    await page.locator(".ts-req").waitFor({ state: "detached", timeout: 3000 });
    await page.locator(".ts-link details summary").first().click();
    await page.locator(".ts-link details .ts-switch", { hasText: "Store address" }).locator("input").uncheck();
    await page.waitForTimeout(300);
    await viewer.reload(); await viewer.fill(".tp-lock input", "tea-leaf-88"); await viewer.click(".tp-lock button");
    await viewer.locator(".tp-row").first().waitFor({ timeout: 5000 });
    if (await viewer.locator(".tp-addr").count()) throw new Error("the address still shows after the owner turned it off");
    await page.getByRole("button", { name: "Revoke" }).first().click();
    await page.waitForTimeout(300);
    await viewer.reload();
    await viewer.locator(".tp-gone").waitFor({ timeout: 5000 });
  });
  await ctx.close();
  return problems;
}

/** The store in photographs (src/road): led in from its street, through opening day, to today, never cut short by news about
 *  something else, then every license in its place, a thing touched in the picture, and nothing at all running once it
 *  stands still. */
async function stepInside(browser, viewport) {
  const problems = [], ctx = await browser.newContext({ viewport, locale: "en-US", reducedMotion: "no-preference" }), page = await ctx.newPage();
  page.on("pageerror", e => problems.push(`uncaught: ${e.message}`)); page.on("console", m => { if (m.type() === "error" && /\[placetta\]/.test(m.text())) problems.push(m.text().slice(0, 200)); });
  await page.addInitScript(() => { window.__seen = []; window.__gl = 0; const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { if (/webgl/.test(k) && this.closest?.(".rd")) window.__gl++; return get.call(this, k, ...a); }; new MutationObserver(l => { for (const m of l) for (const e of m.addedNodes) if (e.classList?.contains("rd-cam")) window.__seen.push(`${e.dataset.view}${e.dataset.day ? `, ${e.dataset.day}` : ""}`); }).observe(document, { childList: true, subtree: true }); });
  await page.goto(BASE); await page.waitForSelector("#root > *", { timeout: 15000 });
  // Home has a photograph of the store too, so what the store's own view shows is counted from the moment it is asked for
  await page.evaluate(() => { window.__seen = []; history.pushState({}, "", location.pathname.replace(/\/?$/, "/") + "stores"); dispatchEvent(new PopStateEvent("popstate")); });
  try {
    await page.locator(".rd-stage").scrollIntoViewIfNeeded({ timeout: 15000 }); await page.waitForFunction(() => window.__seen.at(-1) === "whole, today", null, { timeout: 30000 });
    const seen = (await page.evaluate(() => window.__seen)).join(" > "); // its street in one picture or two (one that comes after the store is left out), then opening day, then today, each once
    if (!/^(photo > ){1,2}whole, opening > whole, today$/.test(seen)) problems.push(`the way in was ${seen}`);
    const still = async what => { await page.waitForTimeout(1100); const s = await page.evaluate(() => ({ layers: document.querySelectorAll(".rd-cam").length, moving: document.querySelector(".rd-stage").getAnimations({ subtree: true }).length })); if (s.layers !== 1 || s.moving) problems.push(`${what}: ${s.layers} pictures and ${s.moving} movements left standing still`); };
    await still("in the store"); const n = await page.locator(".rd-seg").count();
    for (let i = 0; i < n; i++) { await page.locator(".rd-seg").nth(i).click(); await page.waitForTimeout(140); } await still("after going through every license fast");
    await page.locator(".rd-step.next").click(); await page.waitForFunction(() => window.__seen.at(-1) === "open, opening", null, { timeout: 8000 }); if (!(await page.locator(".rd-behind").count())) problems.push("behind the counter, the street isn't in the window");
    await page.locator(".rd-back").click(); await page.waitForFunction(() => /^whole/.test(window.__seen.at(-1)), null, { timeout: 8000 }); await still("back in the whole store");
    // the counter, a little left of the middle and below it: at any width that is the counter or the seats, and both have a license
    const box = await page.locator(".rd-host").boundingBox(); await page.mouse.click(box.x + box.width * .62, box.y + box.height * .72); await page.waitForTimeout(900); if (await page.locator(".rd-back").count() === 0) problems.push("touching the counter leads nowhere");
    if (await page.evaluate(() => window.__gl)) problems.push("something in the view asked for a graphics card");
  } catch (e) { problems.push(`${e.message.split("\n")[0]} (seen: ${await page.evaluate(() => window.__seen?.join(" > ")).catch(() => "?")})`); }
  await ctx.close(); return problems;
}

/* A press on the stores map always gets an answer (docs/LESSONS.md, 2026-12-27): on a state it could go without one, however often it
   was repeated. The list of cities comes the first time the map is touched; when it hadn't come, or never did, a press said nothing,
   and a list that failed once was kept empty for the rest of the visit. */
async function mapPress(browser, viewport) {
  const problems = [], ctx = await browser.newContext({ viewport, locale: "en-US" }), page = await ctx.newPage(), LIST = "**/data/map-cities-v1.json";
  page.on("pageerror", e => problems.push(`uncaught: ${e.message}`));
  const card = () => page.evaluate(() => document.querySelector(".wm-card")?.innerText.replace(/\s+/g, " ").trim() ?? "");
  const press = async state => { const at = await page.evaluate(name => { const r = [...document.querySelectorAll(".wm-region")].find(x => x.querySelector("title")?.textContent === name); r?.scrollIntoView({ block: "center" }); const b = r?.getBoundingClientRect(); return b && [b.x + b.width / 2, b.y + b.height / 2]; }, state); if (!at) throw new Error(`no ${state} on the map`); await page.mouse.click(...at); };
  try {
    let asked = 0; await page.route(LIST, r => { asked++; return r.fulfill({ status: 503, body: "" }); });
    await page.goto(BASE); await page.waitForSelector("#root > *", { timeout: 15000 });
    await page.evaluate(() => { history.pushState({}, "", location.pathname.replace(/\/?$/, "/") + "stores"); dispatchEvent(new PopStateEvent("popstate")); });
    await page.locator(".wm-frame").scrollIntoViewIfNeeded({ timeout: 15000 }); await page.waitForSelector(".wm-region", { timeout: 15000 }); await page.waitForTimeout(900);
    await press("New Mexico"); const said = await page.waitForFunction(() => /New Mexico/.test(document.querySelector(".wm-card")?.innerText ?? "") && /didn't load/.test(document.querySelector(".wm-card").innerText), null, { timeout: 4000 }).then(() => true, () => false);
    if (!said) problems.push(`the list of cities didn't load and the press said: "${await card()}"`);
    await page.unroute(LIST); await page.route(LIST, async r => { asked++; await new Promise(k => setTimeout(k, 1500)); return r.fallback(); });
    const again = page.locator(".wm-card .wm-go"); if (await again.count()) await again.click(); await page.waitForTimeout(250); const looking = await card();
    if (!/New Mexico/.test(looking) || !/Finding the nearest city/.test(looking)) problems.push(`a quarter of a second after pressing again it said: "${looking}"`);
    // closed before the answer came: the answer doesn't open it again
    await page.locator(".wm-card .wm-x").click(); await page.waitForTimeout(2200); if (await card()) problems.push(`closed while it was looking, and it opened by itself: "${await card()}"`);
    await press("New Mexico"); await page.waitForTimeout(400); const city = await card(); if (!/Albuquerque|Santa Fe|Las Cruces|Rio Rancho|Roswell/.test(city) || !/New Mexico/.test(city)) problems.push(`once the cities are here, New Mexico is: "${city.slice(0, 160)}"`);
    if (asked < 2) problems.push(`the list was asked for ${asked} time`);
  } catch (e) { problems.push(e.message.split("\n")[0]); }
  await ctx.close(); return problems;
}

/** Home's store on a sharp screen: the shade under the words is drawn to both edges of the picture, and nothing that stands in the
 *  room, its shadow either, hangs out under it (docs/LESSONS.md, 2027-01-01). The picture is made white first, so that what is
 *  read is the shade alone, whatever the hour. */
async function sharp(browser, viewport) {
  const problems = [], ctx = await browser.newContext({ viewport, locale: "en-US", deviceScaleFactor: 2, reducedMotion: "reduce" }), page = await ctx.newPage();
  try {
    await page.goto(BASE); await page.waitForSelector(".dk-room[data-ready]", { timeout: 20000 });
    await page.addStyleTag({ content: ".dk-room{background:#fff!important}.rm-host,.rm-from,.rm-tip{visibility:hidden!important}.dk-shelf{visibility:hidden!important}" }); await page.waitForTimeout(700);
    const shot = (await page.screenshot({ type: "png" })).toString("base64"), r = await page.evaluate(async d => {
      const i = new Image(); i.src = "data:image/png;base64," + d; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d"); x.drawImage(i, 0, 0);
      const k = i.width / innerWidth, q = document.querySelector(".dk-room").getBoundingClientRect(), row = y => { const a = x.getImageData(Math.round(q.left * k), Math.round(y * k), Math.round(q.width * k), 1).data; return Array.from({ length: a.length / 4 }, (_, j) => a[j * 4]); };
      const low = Math.min(q.bottom, innerHeight) - 30, a = row(low), step = (from, to) => { let m = 0, at = 0; for (let j = from + 1; j < to; j++) if (Math.abs(a[j] - a[j - 1]) > m) { m = Math.abs(a[j] - a[j - 1]); at = j; } return [m, Math.round((a.length - at) / k)]; };
      const under = q.bottom + 6 < innerHeight ? row(q.bottom + 6) : []; return { right: step(a.length - Math.round(34 * k), a.length - 2), left: step(2, Math.round(20 * k)), under: under.length ? Math.max(...under) - Math.min(...under) : 0, low: Math.min(...a) };
    }, shot);
    if (r.right[0] > 8) problems.push(`the shade ends ${r.right[1]}px before the picture does, at its right`); if (r.left[0] > 8) problems.push("the shade doesn't begin where the picture does, at its left");
    if (r.low > 200) problems.push("no shade was found under the words at all"); if (r.under > 6) problems.push(`something in the room shows under it (${r.under} levels on the page's own ground)`);
  } catch (e) { problems.push(e.message.split("\n")[0]); }
  await ctx.close(); return problems;
}

const browser = await chromium.launch();
let failed = 0;
for (let run = 1; run <= RUNS; run++) {
  const results = await Promise.all(SCREENS.map(s => check(browser, s).then(r => ({ s, r }), e => ({ s, r: { problems: [`the check itself failed: ${why(e)}`], poked: 0, canvases: 0 } }))));
  for (const { s, r } of results) {
    const ok = r.problems.length === 0;
    if (!ok) failed++;
    console.log(`${RUNS > 1 ? `run ${run}  ` : ""}${ok ? "ok  " : "FAIL"}  ${s.name}: ${r.canvases} canvas, ${r.poked} pokes${ok ? "" : "\n      " + [...new Set(r.problems)].slice(0, 8).join("\n      ")}`);
  }
}
for (const [name, viewport] of [["desktop 1440", { width: 1440, height: 900 }], ["mobile 390", { width: 390, height: 844 }]]) {
  const problems = await facts(browser, viewport).catch(e => [`the check itself failed: ${why(e)}`]);
  if (problems.length) failed++;
  console.log(`${problems.length ? "FAIL" : "ok  "}  Business facts reads a PDF, ${name}${problems.length ? "\n      " + problems.join("\n      ") : ""}`);
}
for (const [name, viewport] of [["desktop 1280", { width: 1280, height: 800 }], ["mobile 375", { width: 375, height: 812 }]]) {
  const problems = await statusPage(browser, viewport).catch(e => [`the check itself failed: ${why(e)}`]);
  if (problems.length) failed++;
  console.log(`${problems.length ? "FAIL" : "ok  "}  Status pages work in the sample: link, password, request, change, revoke, ${name}${problems.length ? "\n      " + problems.join("\n      ") : ""}`);
}
for (const [name, viewport] of [["desktop 1280", { width: 1280, height: 800 }], ["tablet 768", { width: 768, height: 1024 }], ["mobile 375", { width: 375, height: 812 }]]) {
  const problems = await report(browser, viewport).catch(e => [`the check itself failed: ${why(e)}`]);
  if (problems.length) failed++;
  console.log(`${problems.length ? "FAIL" : "ok  "}  Licenses and its report: the summary adds up, the report a white sheet, nothing on it ruled or boxed, everything in place, ${name}${problems.length ? "\n      " + problems.join("\n      ") : ""}`);
}
for (const [name, viewport] of [["desktop 1440", { width: 1440, height: 900 }], ["mobile 390", { width: 390, height: 844 }]]) {
  const problems = await documents(browser, viewport).catch(e => [`the check itself failed: ${why(e)}`]);
  if (problems.length) failed++;
  console.log(`${problems.length ? "FAIL" : "ok  "}  Documents takes any file and renames it, ${name}${problems.length ? "\n      " + problems.join("\n      ") : ""}`);
}
for (const [name, viewport] of [["desktop 1440", { width: 1440, height: 900 }], ["mobile 390", { width: 390, height: 844 }]]) {
  const problems = await dictation(viewport).catch(e => [`the check itself failed: ${why(e)}`]);
  if (problems.length) failed++;
  console.log(`${problems.length ? "FAIL" : "ok  "}  Dictation keeps the whole take, listens in the language written, and learns from corrections, ${name}${problems.length ? "\n      " + problems.join("\n      ") : ""}`);
}
for (const [name, viewport] of [["desktop 1280", { width: 1280, height: 800 }], ["tablet 768", { width: 768, height: 1024 }], ["mobile 375", { width: 375, height: 812 }]]) {
  const problems = await voiceApproval(viewport).catch(e => [`the check itself failed: ${why(e)}`]);
  if (problems.length) failed++;
  console.log(`${problems.length ? "FAIL" : "ok  "}  "Approve" said aloud reads back, then approves through the button's path, ${name}${problems.length ? "\n      " + problems.join("\n      ") : ""}`);
}
for (const [name, viewport] of [["desktop 1280", { width: 1280, height: 800 }], ["tablet 768", { width: 768, height: 1024 }], ["mobile 375", { width: 375, height: 812 }]]) {
  const problems = await stopWhileWorking(browser, viewport).catch(e => [`the check itself failed: ${why(e)}`]);
  if (problems.length) failed++;
  console.log(`${problems.length ? "FAIL" : "ok  "}  "Stop" sent while she works stops the job at once and says where it stands, ${name}${problems.length ? "\n      " + problems.join("\n      ") : ""}`);
}
for (const [name, viewport] of [["desktop 1440", { width: 1440, height: 900 }], ["mobile 390", { width: 390, height: 844 }]]) {
  const problems = await shanghainese(viewport).catch(e => [`the check itself failed: ${why(e)}`]);
  if (problems.length) failed++;
  console.log(`${problems.length ? "FAIL" : "ok  "}  Shanghainese is heard where a browser can, and said plainly where it can't, ${name}${problems.length ? "\n      " + problems.join("\n      ") : ""}`);
}
for (const [name, viewport] of [["desktop 1280", { width: 1280, height: 860 }], ["mobile 390", { width: 390, height: 844 }]]) {
  const problems = await presence(browser, viewport).catch(e => [`the check itself failed: ${why(e)}`]);
  if (problems.length) failed++;
  console.log(`${problems.length ? "FAIL" : "ok  "}  Odelia's cursor presses her way there, her name on what she works on, and lets go, ${name}${problems.length ? "\n      " + problems.join("\n      ") : ""}`);
}
for (const [name, viewport] of [["desktop 1280", { width: 1280, height: 900 }], ["tablet 768", { width: 768, height: 1024 }], ["mobile 375", { width: 375, height: 812 }]]) {
  const problems = await stepInside(browser, viewport).catch(e => [`the check itself failed: ${e.message.split("\n")[0]}`]);
  if (problems.length) failed++;
  console.log(`${problems.length ? "FAIL" : "ok  "}  Into the store from its street, through every license, and still when it stands still, ${name}${problems.length ? "\n      " + problems.join("\n      ") : ""}`);
}
for (const [name, viewport] of [["laptop 1280", { width: 1280, height: 760 }], ["desktop 1512", { width: 1512, height: 982 }]]) {
  const problems = await sharp(browser, viewport).catch(e => [`the check itself failed: ${why(e)}`]);
  if (problems.length) failed++;
  console.log(`${problems.length ? "FAIL" : "ok  "}  Home's store is whole to its edges on a sharp screen, ${name}${problems.length ? "\n      " + problems.join("\n      ") : ""}`);
}
for (const [name, viewport] of [["desktop 1280", { width: 1280, height: 900 }], ["mobile 375", { width: 375, height: 812 }]]) {
  const problems = await mapPress(browser, viewport).catch(e => [`the check itself failed: ${why(e)}`]);
  if (problems.length) failed++;
  console.log(`${problems.length ? "FAIL" : "ok  "}  A press on the stores map is answered at once, and again when the list of cities didn't load, ${name}${problems.length ? "\n      " + problems.join("\n      ") : ""}`);
}
await browser.close();
console.log(failed ? `\ntest:crash FAILED (${failed})` : "\ntest:crash: no error and no blank page");
process.exit(failed ? 1 : 0);
