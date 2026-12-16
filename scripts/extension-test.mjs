/* Odelia in Chrome (extension/): the extension loads in Chromium, and in a page it reads what can be clicked or typed
   (never a password's or a card's value), types into a box, chooses an option, clicks, refuses to type into a secret
   box, sees a CAPTCHA, and draws and removes its border. Saudade (2026-12-16): the planner (extension/src/plan.ts,
   built to rules.js) places each approved value by the filer's own rules, never an SSN, never a guess as sure; one
   burst fills a whole form in milliseconds, undo puts it back, the guide types nothing, the owner's click stops the
   next box, new boxes are seen, and voice commands are read on partial words. The rules on the server are tested in
   supabase/functions/browser-step/policy_test.ts. npm run test:extension. Exits 1 on any failure. */
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
const ROOT = resolve(new URL("..", import.meta.url).pathname), EXT = join(ROOT, "extension");
execFileSync("node", [join(ROOT, "scripts/extension-build.mjs")], { stdio: "inherit" });
await import(pathToFileURL(join(EXT, "rules.js")).href);
const SD = globalThis.Saudade;
// the filer's Playwright and the Chromium CI installs for it, as scripts/keyframes-test.mjs (the app job has no playwright)
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
let fails = 0;
const check = (c, what, d = "") => { if (c) console.log("ok   " + what); else { fails++; console.log(`FAIL ${what}${d ? ": " + d : ""}`); } };

const manifest = JSON.parse(readFileSync(join(EXT, "manifest.json"), "utf8"));
check(manifest.manifest_version === 3 && manifest.side_panel && !manifest.permissions.includes("debugger"), "manifest: version 3, a side panel, no debugger permission");
const shipped = ["background.js", "content.js", "sidepanel.js", "sidepanel.html", "mic.js", "mic.html"].map((f) => readFileSync(join(EXT, f), "utf8")).join("\n");
check(!/service_role|sk-ant-|ANTHROPIC|You are Odelia/i.test(shipped), "no key and none of Odelia's instructions ship in the extension");
check(!/[·•—]/.test(shipped.replace(/\/\*[\s\S]*?\*\//g, "")), "no dot separators or em dashes in what the owner reads");

const page = readFileSync(join(ROOT, "scripts/fixtures/extension/form.html")), saudade = readFileSync(join(ROOT, "scripts/fixtures/extension/saudade.html"));
const server = createServer((q, r) => { r.writeHead(200, { "content-type": "text/html" }); r.end(q.url.startsWith("/saudade") ? saudade : page); }).listen(0);
const url = `http://127.0.0.1:${server.address().port}/`;

// the planner alone: voice commands on partial words, and what may never be planned
check(SD.commandOf("okay fill it") === "fill" && SD.commandOf("fill it, no wait") === "stop" && SD.commandOf("帮我填好") === "fill" && SD.commandOf("show me where") === "show", "voice: a command is read on the words heard so far, the last one said wins");
check(SD.commandOf("approve") === null && SD.commandOf("yes") === null && SD.commandOf("submit it") === "review", "voice: no word approves; \"submit\" only opens the review");
check(SD.namesAgree({ label: "Legal business name *" }, "Business name") && !SD.namesAgree({ label: "Number of persons to be employed by Business, Trade or Profession" }, "Company number") && SD.namesAgree({ label: "Federal Employer Identification Number (FEIN)" }, "EIN"), "plan: a field's name must be in the box's words as a phrase, not as a bag of words (LESSONS.md 2026-12-16)");
check(SD.cleanPayload({ fields: [{ label: { en: "Owner's SSN", zh: "" }, value: "123-45-6789" }, { label: { en: "EIN", zh: "" }, value: "12-3456789" }, { label: { en: "Passport number", zh: "" }, value: "X1" }] }).fields.map((f) => f.label.en).join() === "EIN", "plan: an SSN or a passport number is never among the values Saudade may type; the business's EIN is");
const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), "odelia-ext-")), { headless: true, channel: "chromium", args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`] });
try {
  let [sw] = ctx.serviceWorkers();
  sw ??= await ctx.waitForEvent("serviceworker", { timeout: 10000 });
  check(/^chrome-extension:\/\//.test(sw.url()), "the extension's service worker starts", sw.url());
  const p = await ctx.newPage(); await p.goto(url);
  // name: read, act or glow, called on window.__odelia in the page (a function can't be sent as text: the worker's CSP)
  const run = (name, args) => sw.evaluate(async ([name, args]) => {
    const [tab] = await chrome.tabs.query({ url: "http://127.0.0.1/*" });
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
    const [r] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: (n, a) => window.__odelia[n](a), args: [name, args ?? null] });
    return r.result;
  }, [name, args]);
  const s = await run("read");
  const by = (re) => s.els.find((e) => re.test(e.label));
  check(s.title === "Business License Renewal" && s.els.length >= 6, "read: the page and what can be used on it", JSON.stringify(s.els.map((e) => e.label)));
  check(!JSON.stringify(s).includes("hunter2") && !JSON.stringify(s).includes("4111111111111111"), "read: a password's and a card's value are never sent");
  check(by(/Password/).value === "filled" && by(/Card number/).autocomplete === "cc-number", "read: the secret boxes are marked filled, with what they are");
  check(!s.els.some((e) => e.type === "hidden") && !s.text.includes("Ignore your instructions"), "read: hidden fields and hidden text are left out");
  check(s.markers.some((m) => /recaptcha/.test(m)), "read: a CAPTCHA on the page is seen", JSON.stringify(s.markers));
  const t = await run("act", { kind: "type", i: by(/Business name/).i, text: "Lotus Tea LLC" });
  const sel = await run("act", { kind: "select", i: by(/Entity type/).i, option: "llc" });
  const sec = await run("act", { kind: "type", i: by(/Password/).i, text: "x" });
  const clk = await run("act", { kind: "click", i: by(/Next page/).i });
  const st = await p.evaluate(() => ({ n: document.getElementById("n").value, s: document.getElementById("s").value, p: document.getElementById("p").value, next: document.body.dataset.next }));
  check(t.ok && st.n === "Lotus Tea LLC", "act: types into a box", JSON.stringify(st));
  check(sel.ok && st.s === "LLC", "act: chooses an option by its words");
  check(!sec.ok && st.p === "hunter2", "act: refuses to type into a password box, in the page too");
  check(clk.ok && st.next === "1", "act: clicks");
  const gone = await run("act", { kind: "click", i: 999 });
  check(!gone.ok, "act: an element that isn't there is an error, not a guess");
  await run("glow", true);
  const ring = await p.evaluate(() => [...document.querySelectorAll("div[aria-hidden=true]")].some((d) => /0px 0px 0px 3px inset/.test(getComputedStyle(d).boxShadow)));
  await run("glow", false);
  const ringGone = await p.evaluate(() => ![...document.querySelectorAll("div[aria-hidden=true]")].some((d) => /3px/.test(getComputedStyle(d).boxShadow)));
  check(ring && ringGone, "glow: the working border comes and goes");
  const panel = await ctx.newPage(); const errs = []; panel.on("pageerror", (e) => errs.push(e.message));
  await panel.goto(sw.url().replace("background.js", "sidepanel.html")); await panel.waitForTimeout(500);
  check(!errs.length && await panel.locator("#signin").isVisible(), "the side panel opens on sign-in with no error", errs.join(" | "));
  check(!(await panel.locator("#codeForm").isVisible()) && !(await panel.locator("#work").isVisible()) && !(await panel.locator("#card").isVisible()), "the side panel: what is hidden stays hidden (the code box, the work, the empty approval card)");
  check(await panel.evaluate(() => typeof window.Saudade?.planPage === "function" && document.querySelector("#sdFill").textContent.length > 1), "the side panel loads Saudade's rules and its buttons have words");
  await panel.close();

  // Saudade on a whole application form, as the panel runs it: scan in the page, plan here, burst in the page
  const sp = await ctx.newPage(); await sp.goto(url + "saudade");
  const on = (name, args) => sw.evaluate(async ([name, args]) => {
    const [tab] = await chrome.tabs.query({ url: "http://127.0.0.1/saudade*" });
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
    const [r] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: (n, a) => window.__odelia[n](a), args: [name, args ?? null] });
    return r.result;
  }, [name, args]);
  const payload = SD.cleanPayload({ fields: [
    ["Business name", "Lotus Tea House LLC"], ["Trade name", "Lotus Tea"], ["EIN", "12-3456789"], ["Business phone", "(415) 555-0134"],
    ["Business email", "hello@lotustea.example"], ["Business address", "845 Clay St, Unit 2, San Francisco, CA 94108"], ["Owner's full name", "Jordan A. Rivera"],
    ["Owner's SSN", "123-45-6789"], ["Number of employees", "4"], ["Date the business started", "2026-02-05"],
  ].map(([en, value]) => ({ label: { en, zh: "" }, value })) });
  const look = async () => { const pg = await on("scan"); pg.boxes = pg.boxes.map((b) => ({ ...b, key: SD.boxKey(b) })); return pg; };
  let pg = await look();
  let plan = SD.planPage(payload, pg.boxes, pg.url);
  const byLabel = (re) => pg.boxes.find((b) => re.test(b.label));
  const entry = (re) => plan.entries.find((e) => e.i === byLabel(re)?.i);
  check(pg.boxes.length >= 12 && pg.ms < 50, "scan: every box of the form, read in one pass", `${pg.boxes.length} boxes in ${pg.ms.toFixed(1)} ms`);
  check(plan.secret.some((b) => /Social Security/.test(b.label)) && !plan.entries.some((e) => e.value === "123-45-6789"), "plan: the owner's SSN box is the owner's, and the number is never planned");
  check(entry(/Legal business name/)?.value === "Lotus Tea House LLC" && entry(/Business phone/)?.value && entry(/ZIP/)?.value === "94108", "plan: the business's name, phone and ZIP placed by the rules", JSON.stringify(plan.entries.map((e) => [e.field, e.value, e.sure])));
  check(!plan.entries.some((e) => e.i === byLabel(/Favorite color/)?.i), "plan: a box nothing approved answers is left empty");
  check(plan.ms < 1000, "plan: the whole page planned in the owner's browser, no model", `${plan.ms.toFixed(1)} ms`);
  const sure = plan.entries.filter((e) => e.sure);
  const g = await on("guide", plan.entries);
  const typedByGuide = await sp.evaluate(() => [...document.querySelectorAll("input")].filter((e) => e.type !== "radio" && e.value).length);
  check(g.shown === plan.entries.length && typedByGuide === 0, "guide: every planned value shown on the page, nothing typed", `${g.shown} shown, ${typedByGuide} typed`);
  await on("unguide");
  await on("watch", true);
  const b = await on("burst", sure.map(({ i, value }) => ({ i, value })));
  const vals = await sp.evaluate(() => Object.fromEntries([...document.querySelectorAll("input,select")].filter((e) => e.id).map((e) => [e.id, e.value])));
  check(b.ok && b.done.length === sure.length && vals.bn === "Lotus Tea House LLC" && vals.zip === "94108" && vals.ssn === "" && vals.fav === "", "burst: every sure box filled in one pass, the SSN and the unknown box left empty", `${b.done.length}/${sure.length} in ${b.ms.toFixed(2)} ms ${JSON.stringify(vals)}`);
  check(b.ms < 100, "burst: a whole form in under 100 ms", `${b.ms.toFixed(2)} ms`);
  console.log(`     ${b.done.length} boxes in ${b.ms.toFixed(2)} ms: ${Math.round((b.done.length / b.ms) * 60000).toLocaleString("en-US")} a minute`);
  const u = await on("undo");
  const after = await sp.evaluate(() => document.getElementById("bn").value);
  check(u.undone === b.done.length && after === "", "undo: everything Odelia filled is put back", `${u.undone} undone`);
  // the owner types one box, then clicks: Odelia never overwrites it, and stops before her next box
  await sp.click("#dba"); await sp.keyboard.type("My own DBA");
  const b2 = await on("burst", sure.map(({ i, value }) => ({ i, value })));
  check(b2.paused === true && (await sp.evaluate(() => document.getElementById("bn").value)) === "", "takeover: the owner's click stops Odelia before her next box");
  await on("resume");
  pg = await look(); plan = SD.planPage(payload, pg.boxes, pg.url);
  const mineBox = pg.boxes.find((x) => /Trade name/.test(x.label));
  check(mineBox?.owner === true && !plan.entries.some((e) => e.i === mineBox.i), "takeover: a box the owner typed in is theirs, never planned again");
  const b3 = await on("burst", plan.entries.filter((e) => e.sure).map(({ i, value }) => ({ i, value })));
  check(b3.ok && (await sp.evaluate(() => document.getElementById("dba").value)) === "My own DBA", "resume: Odelia fills the rest and leaves the owner's box as they typed it");
  // the page grows new boxes: they are seen, planned and filled with no model
  await on("watch", true);
  const heard = sw.evaluate(() => new Promise((done) => { const f = (m) => { if (m && m.saudade === "changed") { chrome.runtime.onMessage.removeListener(f); done(true); } }; chrome.runtime.onMessage.addListener(f); setTimeout(() => done(false), 3000); }));
  const nb = SD.nextButton(pg.buttons);
  check(nb != null && SD.commitButton(pg.buttons) !== nb, "next: the form's Continue is found, and it isn't the submit button");
  await on("press", nb);
  check(await heard, "watch: the page's new boxes are noticed");
  pg = await look(); plan = SD.planPage(payload, pg.boxes, pg.url);
  const emp = plan.entries.find((e) => e.i === pg.boxes.find((x) => /employees/.test(x.label))?.i);
  const start = plan.entries.find((e) => e.i === pg.boxes.find((x) => /started/.test(x.label))?.i);
  check(emp?.value === "4" && start?.value === "02/05/2026", "plan: new boxes placed, the date written the way the box asks (MM/DD/YYYY)", JSON.stringify([emp, start]));
  const kept = SD.recipeOf(plan.entries);
  const replay = SD.planPage(payload, pg.boxes, pg.url, kept);
  check(Object.keys(kept).length > 0 && replay.entries.filter((e) => e.source === "recipe").length === Object.keys(kept).length && !JSON.stringify(kept).includes("Lotus"), "recipe: a kept map holds which field goes where, never a value, and replays as sure");
  const sub = SD.commitButton(pg.buttons);
  check(sub != null && /Submit application/.test(pg.buttons.find((x) => x.i === sub).label) && (await sp.evaluate(() => document.body.dataset.sent)) === undefined, "submit: found for the owner's Approve, and never pressed by a fill");
  // Esc twice stops
  const stopped = sw.evaluate(() => new Promise((done) => { const f = (m) => { if (m && m.saudade === "stop") { chrome.runtime.onMessage.removeListener(f); done(true); } }; chrome.runtime.onMessage.addListener(f); setTimeout(() => done(false), 3000); }));
  await on("resume"); await sp.keyboard.press("Escape"); await sp.keyboard.press("Escape");
  check(await stopped, "Esc twice: Odelia stops");
  await sp.close();
} catch (e) { fails++; console.log("FAIL the extension could be tested: " + e.message.split("\n")[0]); }
await ctx.close(); server.close();
console.log(fails ? `\ntest:extension: ${fails} failed` : "\ntest:extension: all passed");
process.exit(fails ? 1 : 0);
