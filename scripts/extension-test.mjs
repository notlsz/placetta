/* Odelia in Chrome (extension/): the extension loads in Chromium, and in a page it reads what can be clicked or typed
   (never a password's or a card's value), types into a box, chooses an option, clicks, refuses to type into a secret
   box, sees a CAPTCHA, and draws and removes its border. The rules on the server are tested in
   supabase/functions/browser-step/policy_test.ts. npm run test:extension. Exits 1 on any failure.

   Live (2026-12-15): a run of steps from one look is done back to back; a button whose words changed after it was
   judged is never pressed; the owner's click, key or scroll ends a run at once and Esc twice stops the task; a moving
   mouse makes her wait; the owner sees her cursor, a frame and one line with Stop, none of which she ever reads back
   as part of the page. Then the count the change was made for: the same twelve-box form walked one step a look and
   with runs, through the server's own rules (policy.ts, bundled here) and a scripted stand-in for the model. */
import { createServer } from "node:http";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const ROOT = resolve(new URL("..", import.meta.url).pathname), EXT = join(ROOT, "extension");
// the filer's Playwright and the Chromium CI installs for it, as scripts/keyframes-test.mjs (the app job has no playwright)
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
let fails = 0;
const check = (c, what, d = "") => { if (c) console.log("ok   " + what); else { fails++; console.log(`FAIL ${what}${d ? ": " + d : ""}`); } };

const manifest = JSON.parse(readFileSync(join(EXT, "manifest.json"), "utf8"));
check(manifest.manifest_version === 3 && manifest.side_panel && !manifest.permissions.includes("debugger"), "manifest: version 3, a side panel, no debugger permission");
const shipped = ["background.js", "content.js", "sidepanel.js", "sidepanel.html"].map((f) => readFileSync(join(EXT, f), "utf8")).join("\n");
check(!/service_role|sk-ant-|ANTHROPIC|You are Odelia/i.test(shipped), "no key and none of Odelia's instructions ship in the extension");
check(!/[·•—]/.test(shipped.replace(/\/\*[\s\S]*?\*\//g, "")), "no dot separators or em dashes in what the owner reads");

const fx = (f) => readFileSync(join(ROOT, "scripts/fixtures/extension", f));
const page = fx("form.html"), long1 = fx("long-form.html"), long2 = fx("long-form-2.html");
const server = createServer((q, r) => { r.writeHead(200, { "content-type": "text/html" }); r.end(q.url.startsWith("/long") ? (/[?&]p=2/.test(q.url) ? long2 : long1) : page); }).listen(0);
const url = `http://127.0.0.1:${server.address().port}/`;
const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), "odelia-ext-")), { headless: true, channel: "chromium", args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`] });
try {
  let [sw] = ctx.serviceWorkers();
  sw ??= await ctx.waitForEvent("serviceworker", { timeout: 10000 });
  check(/^chrome-extension:\/\//.test(sw.url()), "the extension's service worker starts", sw.url());
  const p = await ctx.newPage(); await p.goto(url);
  // name: read, act or glow, called on window.__odelia in the page (a function can't be sent as text: the worker's CSP)
  const run = (name, ...args) => sw.evaluate(async ([name, args]) => {
    const [tab] = await chrome.tabs.query({ url: "http://127.0.0.1/*", active: true });
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
    const [r] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: (n, a) => window.__odelia[n](...a), args: [name, args.map((x) => x ?? null)] });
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
  // ---- live: a run of steps, and the owner first ----
  const WORDS = { type: "Typing into ", select: "Choosing in ", tick: "Ticking ", click: "Clicking ", moving: "Waiting while you move the mouse", took: "The page is yours. Odelia is paused.", stop: "Stop", resume: "Resume", esc: "Esc twice stops" };
  const VALUES = { "Legal business name": "Lotus Tea LLC", "Doing business as": "Lotus Tea", "Street address": "100 N First St", City: "San Jose", State: "California", "ZIP code": "95113", "Business phone": "(408) 555-0142",
    "Employer Identification Number (EIN)": "88-1234471", "Entity type": "LLC", "Number of employees": "6", "Mailing address is the same as the street address": true, "Food is prepared on site": true };
  /* what a model would answer for this page, from the values above: every box it has a value for, then the click that
     moves on. A stand-in for the model, so the count below is the loop's and the rules', not a model's mood. */
  const plan = (pg) => {
    const out = [];
    for (const e of pg.els) {
      const name = e.label.replace(/ options: .*$/, ""), v = VALUES[name];
      if (v === undefined) continue;
      if (e.tag === "select") { if (!e.value || /^choose$/i.test(e.value)) out.push({ kind: "select", i: e.i, option: v }); }
      else if (e.type === "checkbox") { if (e.value === "unchecked") out.push({ kind: "click", i: e.i }); }
      else if (!e.value) out.push({ kind: "type", i: e.i, text: v });
    }
    const next = pg.els.find((e) => /^(Next page|Submit renewal)$/.test(e.label));
    if (next) out.push({ kind: "click", i: next.i });
    return out.length ? out : [{ kind: "done", summary: "Nothing left to do." }];
  };
  const open = async () => { await p.goto(url + "long"); await p.bringToFront(); return run("read"); };
  let pg = await open();
  const fills = plan(pg).slice(0, -1);
  check(fills.length === 12, "the long form: twelve boxes to fill", String(fills.length));
  await run("glow", true);
  let t0 = Date.now();
  let res = await run("run", fills, { glide: 0, dwell: 0, words: WORDS });
  const fastMs = Date.now() - t0;
  const got = await p.evaluate(() => [...document.querySelectorAll("#f input[type=text], #f select")].map((e) => e.value).concat([...document.querySelectorAll("#f input[type=checkbox]")].map((e) => String(e.checked))));
  check(res.results.length === 12 && res.results.every((r) => r.ok) && !res.stopped, "run: twelve steps from one look, back to back", JSON.stringify(res));
  check(got.join("|") === "Lotus Tea LLC|Lotus Tea|100 N First St|San Jose|California|95113|(408) 555-0142|88-1234471|LLC|6|true|true", "run: every box holds what was planned for it", got.join("|"));
  let pk = await run("peek");
  check(pk.on && pk.ring && pk.framed && /translate\(\d+px, ?\d+px\)/.test(pk.cursor) && pk.button === "Stop" && /^Ticking Food is prepared on site/.test(pk.caption), "run: her cursor, a frame, and one line that says the step, with Stop", JSON.stringify(pk));
  const again = await run("read");
  check(!JSON.stringify(again.els).includes("Esc twice") && !again.text.includes("Esc twice") && !again.els.some((e) => e.label === "Stop" || e.label === "Odelia") && !again.text.includes("Ticking Food"), "read: what she draws for the owner is never read back as the page");
  // a box that takes a secret ends a run where it stands: nothing after it is done
  pg = await open();
  const pw = pg.els.find((e) => /Portal password/.test(e.label)), city = pg.els.find((e) => e.label === "City"), zip = pg.els.find((e) => e.label === "ZIP code");
  res = await run("run", [{ kind: "type", i: city.i, text: "San Jose" }, { kind: "type", i: pw.i, text: "hunter2" }, { kind: "type", i: zip.i, text: "95113" }], { words: WORDS });
  const after = await p.evaluate(() => [document.getElementById("a4").value, document.getElementById("pw").value, document.getElementById("a6").value]);
  check(res.results.length === 2 && res.results[0].ok && !res.results[1].ok && after.join("|") === "San Jose||", "run: a password box stops the run in the page too, and the step after it isn't done", JSON.stringify([res, after]));
  // the words she was judged on are the words she presses
  pg = await open();
  const nextB = pg.els.find((e) => e.label === "Next page");
  await p.evaluate(() => { document.getElementById("next").textContent = "Pay $445 now"; });
  const drift = await run("act", { kind: "click", i: nextB.i });
  check(!drift.ok && /changed/.test(drift.error) && !/p=2/.test(p.url()), "act: a button whose words changed after it was read is not pressed", JSON.stringify(drift));
  // the owner comes first: a click on the page ends the run and hands the page back
  pg = await open(); await run("glow", true);
  const slow = { glide: 300, dwell: 250, words: WORDS };
  const st0 = await run("stamp");
  let going = run("run", plan(pg).slice(0, -1), slow);
  await p.waitForTimeout(900); await p.mouse.click(600, 20);
  res = await going; pk = await run("peek");
  check(res.stopped === "took" && res.results.length < 12 && res.results.every((r) => r.ok), "the owner clicks the page: the run stops there", JSON.stringify({ stopped: res.stopped, done: res.results.length }));
  check(pk.mode === "took" && pk.button === "Resume" && pk.caption === WORDS.took && !pk.framed && !pk.cursor, "and the line says the page is theirs, with Resume; her cursor and frame step aside", JSON.stringify(pk));
  check((await run("stamp")) !== st0, "and the page's stamp moved, so a plan made before the touch is thrown away");
  // a key and a scroll are the owner's too; Esc twice stops the task
  for (const [what, doIt] of [["types a key", () => p.keyboard.press("a")], ["scrolls", () => p.mouse.wheel(0, 200)]]) {
    pg = await open(); await run("glow", true);
    going = run("run", plan(pg).slice(0, -1), slow); await p.waitForTimeout(700); await doIt();
    res = await going;
    check(res.stopped === "took" && res.results.length < 12, `the owner ${what}: the run stops there`, JSON.stringify({ stopped: res.stopped, done: res.results.length }));
  }
  pg = await open(); await run("glow", true);
  going = run("run", plan(pg).slice(0, -1), slow); await p.waitForTimeout(700); await p.keyboard.press("Escape"); await p.waitForTimeout(120); await p.keyboard.press("Escape");
  res = await going;
  check(res.stopped === "stop" && res.results.length < 12, "Esc twice stops the run", JSON.stringify({ stopped: res.stopped, done: res.results.length }));
  pg = await open(); await run("glow", true);
  going = run("run", plan(pg).slice(0, 3), slow); await p.waitForTimeout(400); await p.keyboard.press("Escape");
  res = await going;
  check(!res.stopped && res.results.length === 3, "Esc once stops nothing (a page uses it too)", JSON.stringify(res));
  // a moving mouse makes her wait, and she carries on by herself when it rests
  pg = await open(); await run("glow", true);
  t0 = Date.now(); going = run("run", plan(pg).slice(0, 3), { glide: 0, dwell: 0, words: WORDS });
  const moving = (async () => { for (let k = 0; k < 6; k++) { await p.mouse.move(100 + k * 60, 300 + (k % 2) * 50); await p.waitForTimeout(40); } })();
  await p.mouse.move(40, 40); await p.mouse.move(200, 200);   // the first move sets where the mouse is; the second is a move
  res = await going; await moving;
  check(!res.stopped && res.results.length === 3 && res.results.every((r) => r.ok), "a moving mouse stops nothing: she waits, then does every step", JSON.stringify(res));
  // the button she wants to press, framed and named while the owner decides
  pg = await open(); await run("glow", true);
  await run("hold", pg.els.find((e) => e.label === "Next page").i, true, "Waiting for your yes");
  pk = await run("peek");
  check(pk.framed && pk.note === "Waiting for your yes" && /translate/.test(pk.cursor), "hold: the button waiting for the owner's yes is framed and named, her cursor on it", JSON.stringify(pk));
  await run("hold", 0, false, ""); pk = await run("peek");
  check(!pk.framed && pk.note === "", "hold: and let go");
  check((await run("settle", 400)).ok, "settle: says when the page has stopped changing");
  await run("glow", false); pk = await run("peek");
  check(!pk.on && !pk.ring, "glow off: her cursor, frame and line go with the border");

  // ---- the count: one step a look, and a run a look, through the server's own rules ----
  const { build } = await import("esbuild");
  const out = join(mkdtempSync(join(tmpdir(), "odelia-policy-")), "policy.mjs");
  await build({ entryPoints: [join(ROOT, "supabase/functions/browser-step/policy.ts")], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "silent" });
  const { judge, judgeRun, readPage, staysOnPage } = await import(pathToFileURL(out).href);
  /* the panel's loop (extension/sidepanel.js), with the model replaced by plan(): how many looks at the page until the
     step that needs the owner's yes */
  const walk = async (runs) => {
    await p.goto(url + "long"); await p.bringToFront();
    let looks = 0, steps = 0, held = null; const t = Date.now();
    for (let n = 0; n < 40 && !held; n++) {
      const pgN = await run("read"); looks++;
      const judged = runs ? judgeRun(plan(pgN), readPage(pgN)) : [judge(plan(pgN)[0], readPage(pgN))];
      let k = 0; const batch = [];
      while (k < judged.length && judged[k].go && judged[k].more) batch.push(judged[k++].go);
      if (batch.length) { const r = await run("run", batch, { glide: 0, dwell: 0, words: WORDS }); steps += r.results.filter((x) => x.ok).length; }
      const v = judged[k];
      if (!v) continue;
      if (v.approve) { held = v; break; }
      if (v.stop || v.go.kind === "done") break;
      const before = p.url();
      const r = await run("act", v.go); if (r.ok) steps++;
      if (!staysOnPage(v.go, readPage(pgN))) await p.waitForURL((u) => u.href !== before, { timeout: 1500 }).catch(() => {});
    }
    return { looks, steps, held, ms: Date.now() - t, sent: await p.evaluate(() => document.body.dataset.sent || ""), url: p.url() };
  };
  const one = await walk(false), many = await walk(true);
  check(one.steps === 13 && many.steps === 13 && /p=2/.test(one.url) && /p=2/.test(many.url) && /a1=Lotus\+Tea\+LLC/.test(many.url) && /c=true(,|%2C)true/.test(many.url), "both ways fill the same twelve boxes and reach the review page", JSON.stringify([one.steps, many.steps, many.url.slice(-120)]));
  check(one.held && many.held && /Submit renewal/.test(many.held.why.en) && !one.sent && !many.sent, "both ways stop at Submit for the owner's Approve, and nothing is submitted");
  check(one.looks === 14 && many.looks === 2, `the same form: ${one.looks} looks one step at a time, ${many.looks} with runs`, JSON.stringify([one.looks, many.looks]));
  // each look is one answer from the model, which is where the seconds go; the work in the page is small either way
  console.log(`     in the page itself: ${one.ms} ms one step at a time, ${many.ms} ms with runs (the twelve boxes alone: ${fastMs} ms)`);

  const panel = await ctx.newPage(); const errs = []; panel.on("pageerror", (e) => errs.push(e.message));
  await panel.goto(sw.url().replace("background.js", "sidepanel.html")); await panel.waitForTimeout(500);
  check(!errs.length && await panel.locator("#signin").isVisible(), "the side panel opens on sign-in with no error", errs.join(" | "));
  const seen = () => panel.evaluate(() => Object.fromEntries(["signin", "emailForm", "codeForm", "work", "card", "taskForm", "speed", "stop", "out"].map((id) => { const e = document.getElementById(id), r = e.getBoundingClientRect(); return [id, r.width > 0 && r.height > 0]; })));
  let vis = await seen();
  check(vis.signin && vis.emailForm && !vis.codeForm && !vis.work && !vis.card && !vis.taskForm && !vis.out, "signed out: only the email form shows (what is marked hidden is not drawn)", JSON.stringify(vis));

  // ---- the side panel's own loop, end to end: the real panel, the real page script, the server's own rules; only the
  //      model (plan) and Placetta's server (answered here, never reached) are stand-ins ----
  const calls = { looks: 0, asked: [], mode: "run" };
  await panel.route("https://esquxzcfsylffuijvzec.supabase.co/**", async (route) => {
    const u = route.request().url();
    if (/\/rest\/v1\/workspaces/.test(u)) return route.fulfill({ json: [{ id: "w1", name: "Lotus Tea" }] });
    if (/\/functions\/v1\/browser-step/.test(u)) {
      const body = route.request().postDataJSON(); calls.looks++; calls.asked.push({ run: body.run, steps: (body.steps || []).length, url: body.page.url });
      const pgN = readPage(body.page), acts = plan(body.page);
      if (calls.mode === "old") return route.fulfill({ json: { verdict: judge(acts[0], pgN) } });   // a server that sends one step
      const judged = judgeRun(acts, pgN);
      return route.fulfill({ json: { verdict: judged[0], run: judged, say: "Filling in the renewal from your business facts." } });
    }
    return route.fulfill({ status: 404, json: { message: "not in this test" } });
  });
  const signIn = async (speed) => {
    await panel.evaluate((speed) => chrome.storage.local.set({ s: { access_token: "t", refresh_token: "r", expires_at: Date.now() + 3600e3, email: "owner@example.test" }, speed }), speed);
    await panel.reload(); await panel.waitForSelector("#work:not([hidden])", { timeout: 5000 });
  };
  const startTask = () => panel.evaluate(() => { document.getElementById("task").value = "Fill in the license renewal on this page and let me check before it is submitted."; document.getElementById("taskForm").requestSubmit(); });
  const card = () => panel.evaluate(() => (document.getElementById("card").hidden ? "" : document.getElementById("cardText").textContent));
  const log = () => panel.evaluate(() => [...document.querySelectorAll("#log li")].map((li) => li.textContent));
  const until = async (f, ms = 12000) => { const t = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t > ms) return v; await new Promise((r) => setTimeout(r, 100)); } };
  const press = (id) => panel.evaluate((id) => document.getElementById(id).click(), id);

  await signIn("fast");
  vis = await seen();
  check(!vis.signin && !vis.emailForm && !vis.codeForm && vis.work && vis.taskForm && vis.speed && !vis.card && !vis.stop && vis.out, "signed in: the task box and the speed, no sign-in form, no empty card, no Stop until a task runs", JSON.stringify(vis));
  await p.goto(url + "long"); await p.bringToFront();
  calls.looks = 0; calls.asked = [];
  await startTask();
  let asked = await until(async () => /Submit renewal/.test(await card()) && (await card()));
  if (!asked) console.log("     the panel's log: " + JSON.stringify(await log()) + " tabs: " + JSON.stringify(await sw.evaluate(async () => (await chrome.tabs.query({})).map((t) => [t.active, t.windowId, (t.url || "").slice(0, 40)]))) + " active: " + JSON.stringify(await sw.evaluate(async () => (await chrome.tabs.query({ active: true, lastFocusedWindow: true })).map((t) => (t.url || "").slice(0, 40)))));
  const at2 = /p=2/.test(p.url()), vals = decodeURIComponent(p.url());
  check(/Submit renewal/.test(asked) && at2 && /a1=Lotus\+Tea\+LLC/.test(p.url()) && /a9=LLC/.test(vals) && /c=true,true/.test(vals), "the panel: one task fills the form, goes to the review page and stops at Submit for Approve", JSON.stringify([asked, p.url().slice(-140)]));
  check(calls.looks === 2 && calls.asked.every((c) => c.run === true), "the panel: two looks at the page for it, each asking for a run", JSON.stringify(calls.asked));
  pk = await run("peek");
  check(pk.framed && pk.note === "Waiting for your yes" && pk.mode === "wait", "the panel: the Submit button is framed on the page while it asks", JSON.stringify(pk));
  check((await log()).some((l) => /Filling in the renewal/.test(l)), "the panel: it says what the run is for");
  vis = await seen();
  check(vis.card && vis.stop && !vis.signin, "the panel: the card and Stop show while it asks", JSON.stringify(vis));
  await press("stop");
  await until(async () => (await log()).some((l) => l === "Stopped."));
  pk = await run("peek");
  check(!(await p.evaluate(() => document.body.dataset.sent)) && !pk.on && !pk.ring, "the panel: Stop ends the task, clears the page, and nothing was submitted", JSON.stringify(pk));

  // the owner takes the page mid-run: the panel waits for Resume, then carries on from a fresh look
  await signIn("careful");
  await p.goto(url + "long"); await p.bringToFront();
  calls.looks = 0; calls.asked = [];
  await startTask();
  await until(async () => (await run("peek")).mode === "run" && (await p.evaluate(() => document.getElementById("a1").value)));
  await p.mouse.click(600, 20);
  asked = await until(async () => /page is yours/.test(await card()) && (await card()));
  const filledAtPause = await p.evaluate(() => [...document.querySelectorAll("#f input[type=text]")].filter((e) => e.value).length);
  check(/page is yours/.test(asked) && filledAtPause >= 1 && filledAtPause < 8, "the panel: a click on the page pauses her, and the panel offers Resume", JSON.stringify([asked, filledAtPause]));
  await p.waitForTimeout(900);
  check((await p.evaluate(() => [...document.querySelectorAll("#f input[type=text]")].filter((e) => e.value).length)) === filledAtPause, "the panel: while paused she does nothing");
  await panel.evaluate(() => chrome.storage.local.set({ speed: "fast" }));   // the rest at full speed
  await press("yes");
  asked = await until(async () => /Submit renewal/.test(await card()) && (await card()), 30000);
  check(/Submit renewal/.test(asked) && /p=2/.test(p.url()), "the panel: Resume carries on from a fresh look, to the same stop at Submit", JSON.stringify([asked, calls.asked]));
  check(calls.asked.some((c) => c.steps > 0 && c.steps < 12), "the panel: the look after Resume knows what was already done");
  await press("stop"); await until(async () => (await log()).some((l) => l === "Stopped."));

  // Esc twice on the page stops the task from the panel's side too
  await signIn("careful");
  await p.goto(url + "long"); await p.bringToFront();
  await startTask();
  await until(async () => (await run("peek")).mode === "run" && (await p.evaluate(() => document.getElementById("a1").value)));
  await p.keyboard.press("Escape"); await p.waitForTimeout(120); await p.keyboard.press("Escape");
  const stoppedByEsc = await until(async () => (await log()).some((l) => l === "Stopped."));
  check(stoppedByEsc && !/p=2/.test(p.url()), "the panel: Esc twice on the page stops the task");

  // the task stays in the tab it was started in: the owner opens another tab, and she never reads or touches it
  await signIn("careful");
  await p.goto(url + "long"); await p.bringToFront();
  calls.looks = 0; calls.asked = []; 
  await startTask();
  await until(async () => (await run("peek")).mode === "run" && (await p.evaluate(() => document.getElementById("a1").value)));
  const other = await ctx.newPage(); await other.goto(url + "long?other=1"); await other.bringToFront();
  await panel.evaluate(() => chrome.storage.local.set({ speed: "fast" }));
  asked = await until(async () => /Submit renewal/.test(await card()) && (await card()), 30000);
  const otherState = await other.evaluate(() => ({ filled: [...document.querySelectorAll("#f input[type=text]")].filter((e) => e.value).length, drawn: !!document.querySelector("odelia-live"), url: location.href }));
  check(/Submit renewal/.test(asked) && /p=2/.test(p.url()), "the panel: with another tab in front, the task carries on in its own tab", JSON.stringify([asked, p.url().slice(-60)]));
  check(otherState.filled === 0 && !otherState.drawn && /other=1/.test(otherState.url) && calls.asked.every((c) => !/other=1/.test(c.url)), "the panel: the tab the owner switched to is never read, drawn on or typed into", JSON.stringify([otherState, calls.asked.map((c) => c.url.slice(-30))]));
  await press("stop"); await until(async () => (await log()).some((l) => l === "Stopped."));
  await other.close(); await p.bringToFront();

  // a server that still answers one step at a time: the same panel works, a look a step
  await signIn("fast");
  await p.goto(url + "long"); await p.bringToFront();
  calls.looks = 0; calls.asked = []; calls.mode = "old";
  await startTask();
  asked = await until(async () => /Submit renewal/.test(await card()) && (await card()), 40000);
  check(/Submit renewal/.test(asked) && calls.looks === 14, "the panel against an older server: the same result, one look a step", JSON.stringify([asked, calls.looks]));
  await press("stop"); await until(async () => (await log()).some((l) => l === "Stopped."));
  check(!(await p.evaluate(() => document.body.dataset.sent)), "nothing was ever submitted");
} catch (e) { fails++; console.log("FAIL the extension could be tested: " + e.message.split("\n")[0]); }
await ctx.close(); server.close();
console.log(fails ? `\ntest:extension: ${fails} failed` : "\ntest:extension: all passed");
process.exit(fails ? 1 : 0);
