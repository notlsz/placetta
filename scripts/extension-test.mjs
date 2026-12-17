/* Odelia in Chrome (extension/): the extension loads in Chromium, and in a page it reads what can be clicked or typed
   (never a password's or a card's value), types into a box, chooses an option, clicks, refuses to type into a secret
   box, sees a CAPTCHA, and draws and removes its border. The rules on the server are tested in
   supabase/functions/browser-step/policy_test.ts. npm run test:extension. Exits 1 on any failure.

   Live (2026-12-15): a run of steps from one look is done back to back; a button whose words changed after it was
   judged is never pressed; the owner's click, key or scroll ends a run at once and Esc twice stops the task; a moving
   mouse makes her wait; the owner sees her cursor, a frame and one line with Stop, none of which she ever reads back
   as part of the page. Then the count the change was made for: the same twelve-box form walked one step a look and
   with runs, through the server's own rules (policy.ts, bundled here) and a scripted stand-in for the model.

   Spectre (2026-12-16): what she types is read back; a list is chosen by its exact words or value; a button drawn from
   its value is read by it (and so waits for Approve); a page that grows a part is noticed. In the panel: instant fill
   starts before the model has answered and its plan is used only when what it assumed is what was done; a run never
   presses on past a box that appeared; Stop in the panel ends a run at once; a word from the owner mid-run is heard;
   Show me hands every step to the owner (or does one for them); a box only the owner types is framed and waited for;
   leaving the site waits for a yes; a site that forbids automated tools is never read; what the owner wants every
   time goes with each look; the meter; the microphone (a stand-in recognizer); the stop key.

   Live by voice (2026-12-17), on a page shaped like NYC's food service permit application (fixtures/extension/aca.html):
   read() says what is required, what the site marked wrong, its errors and each box's section; a live step through run()
   types, chooses and ticks with her cursor, and the page refuses the owner's own steps (attest, sign, file, a Social
   Security number) whatever is asked; hold frames Pay Fees with a note and presses nothing; secret and file boxes are
   blurred before a picture; watch() says when the page changed and when the owner's hands are on it. The live session
   itself is tested in scripts/extension-live-test.mjs. */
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
check(manifest.description.length <= 132 && manifest.commands && manifest.commands._execute_action && manifest.commands.stop, "manifest: a description Chrome accepts (132 characters), a key to open Spectre and a key to stop her", String(manifest.description.length));
check(/connect-src [^;]*https:\/\/api\.openai\.com/.test(manifest.content_security_policy.extension_pages) && !/unsafe/.test(manifest.content_security_policy.extension_pages), "manifest: the panel may reach Placetta and OpenAI's realtime voice, and run only its own scripts");
const shipped = ["background.js", "content.js", "sidepanel.js", "sidepanel.html", "mic.js", "mic.html", "live.js", "panel-live.js", "policy.js"].map((f) => readFileSync(join(EXT, f), "utf8")).join("\n");
check(!/service_role|sk-ant-|ANTHROPIC|You are Odelia/i.test(shipped), "no key and none of Odelia's instructions ship in the extension");
check(!/[·•—]/.test(shipped.replace(/\/\*[\s\S]*?\*\//g, "")), "no dot separators or em dashes in what the owner reads");

const fx = (f) => readFileSync(join(ROOT, "scripts/fixtures/extension", f));
const page = fx("form.html"), long1 = fx("long-form.html"), long2 = fx("long-form-2.html"), odd = fx("odd-form.html"), cond = fx("cond-form.html"), shadow = fx("shadow-form.html"), agency = fx("agency-form.html"), aca = fx("aca.html");
const server = createServer((q, r) => { r.writeHead(200, { "content-type": "text/html" }); r.end(/[?&]p=2/.test(q.url) ? long2 : q.url.startsWith("/long") ? long1 : q.url.startsWith("/cond") ? cond : q.url.startsWith("/odd") ? odd : q.url.startsWith("/shadow") ? shadow : q.url.startsWith("/agency") ? agency : q.url.startsWith("/aca") ? aca : page); }).listen(0);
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
  // ---- accuracy: what a real portal does to a careless hand ----
  await p.goto(url + "odd"); await p.bringToFront();
  let o = await run("read");
  const ob = (re) => o.els.find((e) => re.test(e.label));
  check(ob(/^Pay now$/) && ob(/^Pay now$/).tag === "input" && ob(/^File the return$/), "read: a button drawn from its value is read by that value", JSON.stringify(o.els.map((e) => e.label)));
  check(ob(/^Notes for the clerk$/), "read: a box's own contents are never its label");
  const bySt = await run("act", { kind: "select", i: ob(/^State/).i, option: "CA" });
  check(bySt.ok && (await p.evaluate(() => document.getElementById("st").selectedOptions[0].text)) === "California", "act: a list is chosen by its exact value: CA is California, never the first option with those letters");
  const vague = await run("act", { kind: "select", i: ob(/^State/).i, option: "a" });
  check(!vague.ok && /More than one/.test(vague.error) && (await p.evaluate(() => document.getElementById("st").value)) === "CA", "act: words that fit several options choose none of them", JSON.stringify(vague));
  const oneFit = await run("act", { kind: "select", i: ob(/^State/).i, option: "north" });
  check(oneFit.ok && (await p.evaluate(() => document.getElementById("st").value)) === "NC", "act: words that fit one option choose it");
  const ph = await run("act", { kind: "type", i: ob(/^Business phone$/).i, text: "4085550142" });
  check(ph.ok && ph.now === "(408) 555-0142", "act: what the box holds after typing is read back when the site reformats it", JSON.stringify(ph));
  const refused = await run("act", { kind: "type", i: ob(/^Promo code$/).i, text: "SAVE10" });
  check(!refused.ok && /didn't keep/.test(refused.error), "act: a box that doesn't keep what was typed is an error, not a guess", JSON.stringify(refused));
  check((await run("changed")) === false, "changed: typing and choosing leave the page as it was read");
  await run("act", { kind: "select", i: ob(/^Entity type/).i, option: "LLC" });
  check((await run("changed")) === true, "changed: a box that appears after a choice is noticed");
  o = await run("read");
  check(ob(/^Managing member name$/) && (await run("changed")) === false, "changed: and once read, the page is as read again");
  // a typed note keeps the box's label, so the step after it still finds its box
  const noteBox = await run("act", { kind: "type", i: ob(/^Notes for the clerk$/).i, text: "Call before 5." });
  const mmBox = await run("act", { kind: "type", i: ob(/^Managing member name$/).i, text: "Mei Lin" });
  check(noteBox.ok && mmBox.ok && (await run("changed")) === false, "act: a box that was typed into is still the box that was read");
  // ---- reach: boxes inside web components, and a form inside a frame ----
  await p.goto(url + "shadow"); await p.bringToFront();
  await run("glow", true); await run("caption", "Reading the page", "think", null);
  let sh = await run("read");
  const sb = (re) => sh.els.find((e) => re.test(e.label));
  check(sb(/^Legal business name$/) && sb(/^Business phone$/) && sb(/^Website/) && sb(/^Check address$/), "read: boxes inside web components are read, in an open root, a closed one and one on a plain element", JSON.stringify(sh.els.map((e) => e.label)));
  check(/Shown on your certificate\./.test(sh.text) && !sh.els.some((e) => e.label === "Stop" || e.label === "Odelia") && !/Reading the page/.test(sh.text), "read: their words too, and never her own line, which lives in a root of its own");
  check(sh.embeds.length === 1 && /\/long$/.test(sh.embeds[0]), "read: a large frame's address goes along (she can't read inside it); a one-pixel frame doesn't", JSON.stringify(sh.embeds));
  const inOpen = await run("act", { kind: "type", i: sb(/^Legal business name$/).i, text: "Lotus Tea LLC" }), inClosed = await run("act", { kind: "type", i: sb(/^Business phone$/).i, text: "(408) 555-0142" });
  const held = await p.evaluate(() => [document.getElementById("v1").box.value, document.getElementById("v2").box.value]);
  check(inOpen.ok && inClosed.ok && held.join("|") === "Lotus Tea LLC|(408) 555-0142", "act: she types into a box inside a web component, open or closed", JSON.stringify([inOpen, inClosed, held]));
  let inShadow = run("guide", { kind: "type", i: sb(/^Website/).i, text: "lotustea.example" }, { words: { gType: "Type {v} into {n}", yours: "Your turn", doIt: "Do it for me", stop: "Stop" }, was: "" });
  await p.waitForTimeout(250); await p.click("#plain #w"); await p.keyboard.type("lotustea.example");
  let gotShadow = await inShadow;
  check(gotShadow.ok && gotShadow.by === "owner", "guide: the owner's typing inside a web component is seen", JSON.stringify(gotShadow));
  inShadow = run("guide", { kind: "click", i: sb(/^Check address$/).i }, { words: { gClick: "Click {n}", yours: "Your turn", doIt: "Do it for me", stop: "Stop" } });
  await p.waitForTimeout(250); await p.click("#plain #b");
  gotShadow = await inShadow;
  check(gotShadow.ok && gotShadow.by === "owner" && (await p.evaluate(() => document.body.dataset.checked)) === "1", "guide: and so is their click on a button inside one", JSON.stringify(gotShadow));
  await run("glow", false);
  // ---- live: a run of steps, and the owner first ----
  const WORDS = { type: "Typing into ", select: "Choosing in ", tick: "Ticking ", click: "Clicking ", moving: "Waiting while you move the mouse", took: "The page is yours. Odelia is paused.", stop: "Stop", resume: "Resume", esc: "Esc twice stops",
    gType: "Type {v} into {n}", gPick: "Choose {v} in {n}", gTick: "Tick {n}", gClick: "Click {n}", gOwn: "Type this one yourself: {n}", yours: "Your turn", doIt: "Do it for me" };
  const VALUES = { "Legal business name": "Lotus Tea LLC", "Doing business as": "Lotus Tea", "Street address": "100 N First St", City: "San Jose", State: "California", "ZIP code": "95113", "Business phone": "(408) 555-0142",
    "Employer Identification Number (EIN)": "88-1234471", "Entity type": "LLC", "Number of employees": "6", "Managing member name": "Mei Lin", "Mailing address is the same as the street address": true, "Food is prepared on site": true };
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
  // ---- Show me, in the page: one step that is the owner's to do ----
  pg = await open(); await run("glow", true);
  const tick = pg.els.find((e) => /^Mailing address is the same/.test(e.label)), cityG = pg.els.find((e) => e.label === "City"), nextG = pg.els.find((e) => e.label === "Next page");
  let gd = run("guide", { kind: "click", i: tick.i }, { words: WORDS, was: "unchecked" });
  await p.waitForTimeout(300); pk = await run("peek");
  check(pk.mode === "guide" && pk.caption === "Tick Mailing address is the same as the street address" && pk.button2 === "Do it for me" && pk.note === "Your turn" && pk.framed, "guide: the step is framed with Your turn, said in one line, with Do it for me", JSON.stringify(pk));
  const st1 = await run("stamp");
  await p.mouse.click(600, 20); await p.waitForTimeout(200); pk = await run("peek");
  check(pk.mode === "guide" && (await run("stamp")) !== st1, "guide: a click elsewhere is no takeover (her line stays), though the page's stamp still moves");
  await p.check("#a11");
  let gr = await gd;
  check(gr.ok && gr.by === "owner", "guide: the owner ticks it, and the step is done", JSON.stringify(gr));
  gr = await run("guide", { kind: "click", i: tick.i }, { words: WORDS, was: "unchecked" });
  check(gr.ok && gr.by === "owner", "guide: a step the owner already did since the page was read is done at once", JSON.stringify(gr));
  gd = run("guide", { kind: "type", i: cityG.i, text: "San Jose" }, { words: WORDS, was: "" }); await p.waitForTimeout(250); await run("nudge", "skip"); gr = await gd;
  check(!gr.ok && gr.skipped && (await p.evaluate(() => document.getElementById("a4").value)) === "", "guide: Skip leaves the box as it was", JSON.stringify(gr));
  gd = run("guide", { kind: "type", i: cityG.i, text: "San Jose" }, { words: WORDS, was: "" }); await p.waitForTimeout(250); await run("nudge", "do"); gr = await gd;
  check(gr.ok && gr.by === "odelia" && (await p.evaluate(() => document.getElementById("a4").value)) === "San Jose", "guide: Do it for me has her do that one step", JSON.stringify(gr));
  gd = run("guide", { kind: "click", i: nextG.i }, { words: WORDS, own: true }); await p.waitForTimeout(250); pk = await run("peek"); await run("nudge", "do"); await p.waitForTimeout(250);
  check(pk.caption === "Click Next page" && pk.button2 === "" && !/p=2/.test(p.url()), "guide: a step that is the owner's alone is never done for them, whatever she is told", JSON.stringify(pk));
  await p.keyboard.press("Escape"); await p.waitForTimeout(120); await p.keyboard.press("Escape"); gr = await gd;
  check(gr.stopped === "stop", "guide: Esc twice stops a step that is waiting", JSON.stringify(gr));
  // a step waits in short stretches: one that runs out says so, and the next picks up what the owner did in between
  pg = await open(); await run("glow", true);
  const zipG = pg.els.find((e) => e.label === "ZIP code");
  gr = await run("guide", { kind: "type", i: zipG.i, text: "95113" }, { words: WORDS, was: "", wait: 400 });
  check(gr.waiting === true && (await run("peek")).mode === "guide", "guide: a wait that runs out says it is still waiting, and the step stays on the page", JSON.stringify(gr));
  await p.click("#a6"); await p.keyboard.type("95113");
  gr = await run("guide", { kind: "type", i: zipG.i, text: "95113" }, { words: WORDS, was: "", more: true });
  check(gr.ok && gr.by === "owner", "guide: asked again, it counts what the owner did in between", JSON.stringify(gr));
  // the panel says it is still there; when it stops, everything she drew goes
  pg = await open(); await run("glow", true); await run("caption", "Reading the page", "think", WORDS);
  await run("beat", 900);
  for (let k = 0; k < 4; k++) { await p.waitForTimeout(350); await run("beat", 900); }
  pk = await run("peek");
  const alive = pk.on && pk.ring;
  await p.waitForTimeout(1800); pk = await run("peek");
  check(alive && !pk.on && !pk.ring, "beat: while the panel says it is there her line stays; when it stops, the border and the line go", JSON.stringify(pk));
  // the panel's Stop reaches a run in the page: it ends there, not after the boxes it had left
  pg = await open(); await run("glow", true);
  going = run("run", plan(pg).slice(0, -1), slow); await p.waitForTimeout(700); await run("nudge", "stop");
  res = await going;
  check(res.stopped === "stop" && res.results.length < 12, "nudge: Stop from the panel ends a run at once", JSON.stringify({ stopped: res.stopped, done: res.results.length }));
  pg = await open(); await run("glow", true);
  going = run("run", plan(pg).slice(0, -1), slow); await p.waitForTimeout(700); await run("nudge", "note");
  res = await going;
  check(res.stopped === "note" && res.results.length < 12 && res.results.every((r) => r.ok), "nudge: a word from the owner ends a run where it stands", JSON.stringify({ stopped: res.stopped, done: res.results.length }));
  check((await run("settle", 400)).ok, "settle: says when the page has stopped changing");
  await run("glow", false); pk = await run("peek");
  check(!pk.on && !pk.ring, "glow off: her cursor, frame and line go with the border");

  // ---- the count: one step a look, and a run a look, through the server's own rules ----
  const { build } = await import("esbuild");
  const out = join(mkdtempSync(join(tmpdir(), "odelia-policy-")), "policy.mjs");
  await build({ entryPoints: [join(ROOT, "supabase/functions/browser-step/policy.ts")], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "silent" });
  const { judge, judgeRun, judgeQuick, quickSteps, withQuick, wantsFilling, arrived, commitEl, secretEl, pageForModel, readPage, staysOnPage } = await import(pathToFileURL(out).href);
  // the hole this closed: <input type=button value="Pay now"> read as "(no label)" and needed no approval
  await p.goto(url + "odd"); await p.bringToFront();
  const oddPg = await run("read"), payB = oddPg.els.find((e) => e.label === "Pay now"), outA = oddPg.els.find((e) => /county's site/.test(e.label));
  const payV = judge({ kind: "click", i: payB.i }, readPage(oddPg)), outV = judge({ kind: "click", i: outA.i }, readPage(oddPg));
  check(commitEl(payB) && payV.approve && /Pay now/.test(payV.why.en), "a button drawn from its value waits for Approve like any other that pays", JSON.stringify(payV));
  check(outV.approve && outV.leave === "https://county.example.test/pay" && /from 127\.0\.0\.1 to example\.test\./.test(outV.why.en), "a link that leaves the site waits for the owner's yes, and says where it leads", JSON.stringify(outV));
  // ---- the ways agencies' own pages are built (read on real pages 2026-12-16, scripts/extension-real.mjs) ----
  await p.goto(url + "agency"); await p.bringToFront();
  let ag = await run("read");
  const names = (pg) => pg.els.map((e) => e.label.replace(/ options: .*$/, ""));
  check(ag.dialog === true && names(ag).join("|") === "Out of City Contractors|Home Based License|In City License", "a dialog over the form: only what is in it is read, its drawn buttons included, and the page says a dialog is open", JSON.stringify(names(ag)));
  check(/<dialog_open>/.test(pageForModel(readPage(ag))) && !/<dialog_open>/.test(pageForModel(readPage(oddPg))), "the model is told a dialog is open, and only then");
  const pick = await run("act", { kind: "click", i: ag.els.find((e) => e.label === "In City License").i });
  check(pick.ok && (await p.evaluate(() => document.body.dataset.kind)) === "In City" && !staysOnPage({ kind: "click", i: ag.els[2].i }, readPage(ag)), "a button the site drew itself (a focusable span) is pressed, and the page is read again after it");
  ag = await run("read");
  const an = names(ag), agBy = (l) => ag.els.find((e) => e.label === l);
  check(!ag.dialog && ["Business Name", "Business Address", "City", "State", "Zip", "Business Phone", "E-Mail Address"].every((l) => an.includes(l)) && !an.some((l) => /AccountName|BusinessCity|Fein|DL1|___/.test(l)),
    "a box the page ties no name to is named by the words beside it, never by the programmer's name or a pattern", JSON.stringify(an));
  check(an.includes("Federal Tax ID") && an.includes("State Sales Tax Number") && an.includes("Describe the business operation - be specific"), "in a table: the cell before the box names it, or the cell above it", JSON.stringify(an));
  check(an.filter((l) => l === "Name").length === 2 && an.filter((l) => l === "Title").length === 2 && an.filter((l) => l === "Driver's License #").length === 2, "in a grid: each box takes its column's heading", JSON.stringify(an));
  check(["Is this a change of ownership for an existing business? Yes", "Is this a change of ownership for an existing business? No", "Is this business a non-profit? Yes", "Is this business a non-profit? No"].every((l) => an.includes(l)), "a Yes or a No carries the question it answers, from a legend or from the words before the first of them", JSON.stringify(an.filter((l) => /Yes|No$/.test(l))));
  const sameBox = agBy("Mailing address is the same as the business address");
  const ticked = sameBox ? await run("act", { kind: "click", i: sameBox.i }) : { ok: false };
  check(sameBox && sameBox.value === "unchecked" && ticked.ok && (await p.evaluate(() => document.getElementById("same").checked)), "a tick box the site hides to draw its own is read and ticked", JSON.stringify([sameBox, ticked]));
  const agPg = readPage(ag), dl = ag.els.filter((e) => e.label === "Driver's License #");
  const dlV = judge({ kind: "type", i: dl[0].i, text: "D1234567" }, agPg);
  check(dl.every((e) => secretEl(e)) && dlV.stop && dlV.reason === "secret", "and so a box for an ID number is known for what it is: read as \"DL1\" she would have typed into it", JSON.stringify(dlV));
  const agFacts = { business: "Lotus Tea LLC", facts: [{ label: { en: "Legal name" }, value: { en: "Lotus Tea LLC" } }, { label: { en: "EIN" }, value: { en: "88-1234471" } }], stores: [{ name: { en: "San Jose" }, address: "100 N First St, San Jose, CA 95113", phone: "(408) 555-0142" }] };
  const agQuick = judgeQuick(quickSteps(agPg, agFacts), agPg).map((v) => [ag.els.find((e) => e.i === v.go.i).label, v.go.text]);
  check(JSON.stringify(agQuick.filter(([l]) => /Business Address|Business Phone|Federal Tax ID/.test(l))) === JSON.stringify([["Business Address", "100 N First St"], ["Business Phone", "(408) 555-0142"], ["Federal Tax ID", "88-1234471"]]) && !agQuick.some(([l]) => /^(Name|Title|Business Name|State Sales Tax Number)$/.test(l)),
    "with real names on the boxes, the ones that are plainly the business's are filled with no model, and a person's are not", JSON.stringify(agQuick));
  const sig = ag.els.find((e) => /signature/.test(e.label)), sigV = sig ? judge({ kind: "type", i: sig.i, text: "Mei Lin" }, agPg) : {}, sigA = sig ? await run("act", { kind: "type", i: sig.i, text: "Mei Lin" }) : { ok: true };
  check(an.includes("Start date") && an.includes("Organization") && sig && sigV.reason === "secret" && !sigA.ok, "a widget's coded name gives way to the words beside it, a box inside a widget's own table is named from outside it, and a line signed by typing a name is the owner's to type", JSON.stringify([an.slice(-8), sigV, sigA]));
  // something lying over a box is in her way as it would be in a person's
  await p.evaluate(() => { document.getElementById("notice").hidden = false; });
  const blocked = await run("act", { kind: "type", i: agBy("Business Name").i, text: "Lotus Tea LLC" });
  const heldBack = await p.evaluate(() => document.getElementById("AccountName").value);
  await p.evaluate(() => { document.getElementById("notice").hidden = true; });
  const freed = await run("act", { kind: "type", i: agBy("Business Name").i, text: "Lotus Tea LLC" });
  check(!blocked.ok && /covering/.test(blocked.error) && heldBack === "" && freed.ok && (await p.evaluate(() => document.getElementById("AccountName").value)) === "Lotus Tea LLC", "a box with something lying over it is not typed into; once it is clear, it is", JSON.stringify([blocked, heldBack, freed]));
  await p.evaluate(() => document.getElementById("terms").showModal());
  const inTerms = await run("read");
  check(inTerms.dialog === true && names(inTerms).join("|") === "Close", "a page's own modal dialog: only what is in it is read", JSON.stringify(names(inTerms)));
  await p.evaluate(() => document.getElementById("terms").close());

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

  // ---------------------------------------------------------------- live by voice, on the permit application
  await p.goto(url + "aca");
  const LV = await run("read");
  const at = (re) => LV.els.find((e) => re.test(e.label));
  check(at(/Business Name/).required && at(/Business Name/).invalid && at(/Business Name/).section === "Business Information" && LV.errors.includes("Business Name is required."), "live read: required, invalid, its section, and the page's error", JSON.stringify(at(/Business Name/)) + JSON.stringify(LV.errors));
  const one_ = (a) => run("run", [{ ...a, live: true }], { glide: 0, dwell: 0 }).then((r) => (r.results || [])[0] || { ok: false, stopped: r.stopped });
  const typedL = await one_({ kind: "type", i: at(/Business Name/).i, text: "Lotus Tea LLC" });
  const choseL = await one_({ kind: "select", i: at(/Permit Type/).i, option: "Food Service Establishment (General)" });
  const seatL = await one_({ kind: "click", i: at(/outdoor/).i });
  const lv = await p.evaluate(() => ({ bn: document.getElementById("bn").value, pt: document.getElementById("pt").value, out: document.getElementById("out").checked }));
  const shownLive = await run("peek");
  check(typedL.ok && choseL.ok && seatL.ok && lv.bn === "Lotus Tea LLC" && lv.pt === "Food Service Establishment (General)" && lv.out && shownLive.cursor, "live: a step goes through run(), with her cursor; she types, chooses and ticks", JSON.stringify([lv, shownLive.cursor]));
  const liveRefused = [];
  for (const [what, a] of [["attest", { kind: "click", i: at(/accepted the above terms/).i }], ["signature", { kind: "type", i: at(/Signature/).i, text: "Mei Chen" }], ["file", { kind: "click", i: at(/Upload/).i }], ["ssn", { kind: "type", i: at(/Social Security/).i, text: "000" }]]) {
    if ((await one_(a)).ok) liveRefused.push(what);
  }
  const ownersL = await p.evaluate(() => ({ att: document.getElementById("att").checked, sig: document.getElementById("sig").value, ssn: document.getElementById("ssn").value }));
  check(!liveRefused.length && !ownersL.att && ownersL.sig === "" && ownersL.ssn === "123-45-6789" && at(/Social Security/).value === "filled", "live: the page itself refuses the owner's steps (attest, sign, file, a Social Security number), whatever is asked", liveRefused.join(", ") + JSON.stringify(ownersL));
  await run("hold", at(/Pay Fees/).i, true, "Check the fee, then press Pay Fees yourself.");
  const heldLive = await run("peek"), paidL = await p.evaluate(() => document.body.dataset.paid || "");
  await run("hold", 0, false);
  const unheldL = await run("peek");
  check(heldLive.framed && heldLive.note === "Check the fee, then press Pay Fees yourself." && !paidL && !unheldL.framed, "live: a step that is the owner's is framed with a note, nothing pressed, and the frame goes after", JSON.stringify(heldLive));
  await run("veil", true);
  const blurL = await p.evaluate(() => [getComputedStyle(document.getElementById("ssn")).filter, getComputedStyle(document.getElementById("doc")).filter, getComputedStyle(document.getElementById("bn")).filter]);
  await run("veil", false);
  const unblurL = await p.evaluate(() => getComputedStyle(document.getElementById("ssn")).filter);
  check(/blur/.test(blurL[0]) && /blur/.test(blurL[1]) && blurL[2] === "none" && unblurL === "none", "live: secret and file boxes are blurred before a picture of the tab, and back after", JSON.stringify(blurL));
  await sw.evaluate(() => { globalThis.__heard = []; chrome.runtime.onMessage.addListener((m) => { if (m && m.odelia) globalThis.__heard.push(m.odelia); }); });
  await run("glow", true); await run("watch", true);
  await p.evaluate(() => { const d = document.createElement("p"); d.textContent = "Step 2: Documents"; document.body.appendChild(d); });
  await p.waitForTimeout(800);
  await p.mouse.click(5, 300);
  await p.keyboard.press("Escape"); await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  const heardL = await sw.evaluate(() => globalThis.__heard);
  check(heardL.includes("changed") && heardL.includes("took") && heardL.includes("stop"), "live: the page tells the panel it changed, the owner's hands are on it, and Esc twice", JSON.stringify(heardL));
  await run("watch", false); await run("glow", false);

  const panel = await ctx.newPage(); const errs = []; panel.on("pageerror", (e) => errs.push(e.message));
  // a stand-in for Chrome's speech recognition (no microphone and no speech service here): it hears one sentence, or
  // says the microphone isn't allowed
  await panel.addInitScript(() => {
    class Ear {
      static async available() { return window.__earLocal ? "available" : "unavailable"; }
      start() { window.__earLast = this; setTimeout(() => {
        if (window.__ear === "deny") { if (this.onerror) this.onerror({ error: "not-allowed" }); if (this.onend) this.onend(); return; }
        if (this.onresult) this.onresult({ results: [Object.assign([{ transcript: "Fill in the renewal on this page" }], { isFinal: true })] });
      }, 30); }
      stop() { setTimeout(() => { if (this.onend) this.onend(); }, 10); }
      abort() { this.stop(); }
    }
    window.SpeechRecognition = window.webkitSpeechRecognition = Ear;
  });
  await panel.goto(sw.url().replace("background.js", "sidepanel.html")); await panel.waitForTimeout(500);
  check(!errs.length && await panel.locator("#signin").isVisible(), "the side panel opens on sign-in with no error", errs.join(" | "));
  check(await panel.locator("#liveGo").count() === 1 && await panel.locator("#liveIdea").count() === 1 && await panel.evaluate(() => !!window.odeliaPanel && !!window.odeliaLive && !window.odeliaLive.on()), "the side panel loads live by voice (its module and the bundled rules), off until Live is pressed");
  const seen = () => panel.evaluate(() => Object.fromEntries(["signin", "emailForm", "codeForm", "work", "hello", "card", "taskForm", "mode", "speed", "prefs", "gear", "mic", "stop", "out"].map((id) => { const e = document.getElementById(id), r = e.getBoundingClientRect(); return [id, r.width > 0 && r.height > 0]; })));
  let vis = await seen();
  check(vis.signin && vis.emailForm && !vis.codeForm && !vis.work && !vis.card && !vis.taskForm && !vis.out && !vis.gear, "signed out: only the email form shows (what is marked hidden is not drawn)", JSON.stringify(vis));

  // every string in both languages: the same names in each, Chinese in every Chinese one, and the panel opens in Chinese
  const named = (pg) => pg.evaluate(() => ({ keys: [...Object.keys(T), ...Object.keys(T.words).map((k) => "words." + k)].sort().join(","), plain: [...Object.entries(T), ...Object.entries(T.words)].filter(([, v]) => typeof v === "string" && !/[\u4e00-\u9fff]/.test(v)).map(([k]) => k) }));
  const en = await named(panel);
  const zhPanel = await ctx.newPage(); const zhErrs = []; zhPanel.on("pageerror", (e) => zhErrs.push(e.message));
  await zhPanel.addInitScript(() => { try { Object.defineProperty(chrome.i18n, "getUILanguage", { value: () => "zh-CN" }); } catch { /* not the panel */ } });
  await zhPanel.goto(sw.url().replace("background.js", "sidepanel.html")); await zhPanel.waitForTimeout(400);
  const zhT = await named(zhPanel);
  check(en.keys === zhT.keys && !zhT.plain.length && !zhErrs.length && (await zhPanel.textContent("#signin h1")) === "在当前网页上与 Odelia 一起办事" && (await zhPanel.evaluate(() => document.documentElement.lang)) === "zh-CN", "every string the panel shows exists in English and in Chinese, and the panel opens in Chinese with no error", JSON.stringify([zhT.plain, zhErrs]));
  await zhPanel.close();

  // ---- the side panel's own loop, end to end: the real panel, the real page script, the server's own rules. Only the
  //      model (plan) and Placetta's server (answered here the way supabase/functions/browser-step answers, never
  //      reached) are stand-ins ----
  const FACTS = { business: "Lotus Tea LLC",
    facts: [{ label: { en: "Legal name" }, value: { en: "Lotus Tea LLC" } }, { label: { en: "Trade name" }, value: { en: "Lotus Tea" } }, { label: { en: "EIN" }, value: { en: "88-1234471" } }, { label: { en: "Storefront" }, value: { en: "100 N First St, San Jose, CA 95113" } }],
    stores: [{ name: { en: "San Jose" }, address: "100 N First St, San Jose, CA 95113", phone: "(408) 555-0142" }] };
  const calls = {};
  const reset = (over = {}) => Object.assign(calls, { looks: 0, quick: 0, asked: [], bodies: [], planned: [], mode: "run", delay: { quick: 0, plan: 0 }, planAt: 0, secret: false, plan: null }, over);
  reset();
  const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  /* what the model would answer for the page as it will read, plus two things a real one does: it hands a box only the
     owner may type to the owner, and it says so when the owner has pressed the last button themselves */
  const planFor = (pg, body) => {
    if (calls.plan) return calls.plan(pg, body);
    if (/p=2/.test(pg.url) && (body.steps || []).some((x) => x.action && x.action.kind === "click" && /^the owner did it/.test(String(x.result)))) return [{ kind: "done", summary: "You submitted it yourself." }];
    const acts = plan(pg), pw = calls.secret && pg.els.find((e) => /Portal password/.test(e.label) && !e.value);
    if (pw) acts.splice(acts.length - 1, 0, { kind: "type", i: pw.i, text: "" });
    return acts;
  };
  await panel.route("https://esquxzcfsylffuijvzec.supabase.co/**", async (route) => {
    const u = route.request().url();
    if (/\/rest\/v1\/workspaces/.test(u)) return route.fulfill({ json: [{ id: "w1", name: "Lotus Tea" }] });
    if (!/\/functions\/v1\/browser-step/.test(u)) return route.fulfill({ status: 404, json: { message: "not in this test" } });
    const body = route.request().postDataJSON(), pgN = readPage(body.page);
    calls.bodies.push(body);
    const seenAs = () => calls.asked.push({ run: body.run, assume: !!body.assume, steps: (body.steps || []).length, url: body.page.url, standing: body.standing || "", history: body.steps || [], home: body.home || "", allowed: body.allowed || [] });
    // a server from before instant fill: it answers whatever it is asked with its one next step
    if (calls.mode === "old") { if (body.quick) calls.quick++; else { calls.looks++; seenAs(); } return route.fulfill({ json: { verdict: judge(plan(body.page)[0], pgN) } }); }
    const sites = [body.home, ...(body.allowed || [])].filter(Boolean), elsewhere = arrived(pgN, sites), spoke = (body.steps || []).some((x) => typeof x.owner === "string");
    const instant = calls.mode !== "noquick" && !elsewhere && wantsFilling(body.task) && !body.standing && !spoke && (body.quick || body.assume) ? judgeQuick(quickSteps(pgN, FACTS), pgN).map((v) => v.go) : [];
    if (body.quick) {
      calls.quick++;
      if (calls.mode === "quickfail") return route.abort();
      await nap(calls.delay.quick);
      return route.fulfill({ json: { quick: instant.map((go) => ({ go })), usage: { used: 40000 * calls.looks, limit: 2000000 } } });
    }
    calls.looks++; seenAs();
    const usage = { used: 40000 * calls.looks, limit: 2000000 };
    // the day's allowance is used up: no model is asked
    if (calls.mode === "capped") return route.fulfill({ status: 429, json: { error: { code: "rate_limited", message: "Today's limit for Odelia is reached." } } });
    // a site the owner hasn't said yes to: nothing is planned there
    if (elsewhere) return route.fulfill({ json: { verdict: elsewhere, run: [elsewhere], usage } });
    calls.planned.push(pgN.url);
    const judged = judgeRun(planFor(instant.length ? withQuick(pgN, instant) : pgN, body), pgN, sites);
    await nap(calls.delay.plan);
    calls.planAt = calls.planAt || Date.now();
    // "skew": the two requests read different records (a fact changed between them), so what the plan assumed is not what was typed
    const assumed = calls.mode === "skew" && calls.looks === 1 ? instant.map((a, n) => (n ? a : { ...a, text: "Lotus Tea Holdings LLC" })) : instant;
    return route.fulfill({ json: { verdict: judged[0], run: judged, say: "Filling in the renewal from your business facts.", ...(body.assume ? { assumed } : {}), usage: { used: 40000 * calls.looks, limit: 2000000 } } });
  });
  const signIn = async (speed, more = {}) => {
    await panel.evaluate(async ([speed, more]) => { await chrome.storage.local.clear(); await chrome.storage.local.set({ s: { access_token: "t", refresh_token: "r", expires_at: Date.now() + 3600e3, email: "owner@example.test" }, speed, ...more }); }, [speed, more]);
    await panel.reload(); await panel.waitForSelector("#work:not([hidden])", { timeout: 5000 });
  };
  const TASK = "Fill in the license renewal on this page and let me check before it is submitted.";
  const tell = (text) => panel.evaluate((text) => { document.getElementById("task").value = text; document.getElementById("taskForm").requestSubmit(); }, text);
  const startTask = () => tell(TASK);
  const card = () => panel.evaluate(() => (document.getElementById("card").hidden ? "" : document.getElementById("cardText").textContent));
  const buttons = () => panel.evaluate(() => ["yes", "no"].map((id) => { const b = document.getElementById(id); return b.hidden ? "" : b.textContent; }));
  const log = () => panel.evaluate(() => [...document.querySelectorAll("#log li")].map((li) => li.textContent));
  const until = async (f, ms = 12000, every = 100) => { const t = Date.now(); for (;;) { const v = await f(); if (v) return v; if (Date.now() - t > ms) return v; await new Promise((r) => setTimeout(r, every)); } };
  const press = (id) => panel.evaluate((id) => document.getElementById(id).click(), id);
  const atSubmit = (ms = 30000) => until(async () => /Submit renewal/.test(await card()) && (await card()), ms);
  const stopIt = async () => { await press("stop"); return until(async () => (await log()).some((l) => l === "Stopped.")); };
  // a look at the page that may land while it is loading another: then there is nothing to see yet, not a failure
  const pv = (f) => p.evaluate(f).catch(() => null);
  const working = () => until(async () => (await run("peek").catch(() => ({}))).mode === "run" && (await pv(() => document.getElementById("a1") && document.getElementById("a1").value)));
  const texts = () => pv(() => [...document.querySelectorAll("#f input[type=text]")].filter((e) => e.value).length);

  await signIn("fast");
  vis = await seen();
  check(!vis.signin && !vis.emailForm && !vis.codeForm && vis.work && vis.hello && vis.taskForm && vis.mode && vis.gear && vis.mic && !vis.prefs && !vis.speed && !vis.card && !vis.stop && vis.out, "signed in: the box at the foot, Do it or Show me, the microphone; no sign-in form, no empty card, no Stop until a task runs", JSON.stringify(vis));
  await p.goto(url + "long"); await p.bringToFront();
  reset();
  await startTask();
  let asked = await atSubmit(12000);
  if (!asked) console.log("     the panel's log: " + JSON.stringify(await log()) + " tabs: " + JSON.stringify(await sw.evaluate(async () => (await chrome.tabs.query({})).map((t) => [t.active, t.windowId, (t.url || "").slice(0, 40)]))) + " active: " + JSON.stringify(await sw.evaluate(async () => (await chrome.tabs.query({ active: true, lastFocusedWindow: true })).map((t) => (t.url || "").slice(0, 40)))));
  const at2 = /p=2/.test(p.url()), vals = decodeURIComponent(p.url());
  check(/Submit renewal/.test(asked) && at2 && /a1=Lotus\+Tea\+LLC/.test(p.url()) && /a9=LLC/.test(vals) && /c=true,true/.test(vals), "the panel: one task fills the form, goes to the review page and stops at Submit for Approve", JSON.stringify([asked, p.url().slice(-140)]));
  check(calls.looks === 2 && calls.asked.every((c) => c.run === true), "the panel: two looks at the page for it, each asking for a run", JSON.stringify(calls.asked.map((c) => [c.run, c.steps])));
  check(calls.quick === 2 && calls.asked[0].assume && (await log()).some((l) => l === "Filling 8 boxes straight from your business facts."), "the panel: the eight boxes that need no thinking were asked for apart from the model, once for each page", JSON.stringify([calls.quick, await log()]));
  check(/a2=Lotus\+Tea&a3=100\+N\+First\+St&a4=San\+Jose&a5=California&a6=95113&a7=%28408%29\+555-0142&a8=88-1234471/.test(p.url()), "the panel: and each holds what the workspace has on record", p.url().slice(-220));
  pk = await run("peek");
  check(pk.framed && pk.note === "Waiting for your yes" && pk.mode === "wait", "the panel: the Submit button is framed on the page while it asks", JSON.stringify(pk));
  check((await log()).some((l) => /Filling in the renewal/.test(l)), "the panel: it says what the run is for");
  check(/^Today: \d+% of Odelia's daily allowance used$/.test(await panel.textContent("#meter")), "the panel: the meter says how much of today's allowance is used", await panel.textContent("#meter"));
  vis = await seen();
  check(vis.card && vis.stop && !vis.signin && !vis.hello, "the panel: the card and Stop show while it asks", JSON.stringify(vis));
  await stopIt();
  pk = await run("peek");
  check(!(await p.evaluate(() => document.body.dataset.sent)) && !pk.on && !pk.ring, "the panel: Stop ends the task, clears the page, and nothing was submitted", JSON.stringify(pk));
  check((await log()).some((l) => /^13 steps in 2 looks at the page, \d+ seconds?$/.test(l)), "the panel: and it says what the task took: steps, looks, seconds", JSON.stringify(await log()));

  // ---- instant fill: typing starts before the model has answered ----
  const timed = async (mode) => {
    await signIn("fast"); await p.goto(url + "long"); await p.bringToFront();
    reset({ mode, delay: { quick: 40, plan: 2000 } });
    const t0 = Date.now(); await startTask();
    const first = await until(async () => (/p=2/.test(p.url()) || (await pv(() => !!(document.getElementById("a1") && document.getElementById("a1").value)))) && Date.now() - t0, 15000, 20);
    // without instant fill the twelve boxes and the click that moves on come in one breath: the review page counts as "all in"
    const eight = await until(async () => (/p=2/.test(p.url()) || (await pv(() => ["a1", "a2", "a3", "a4", "a6", "a7", "a8"].every((id) => document.getElementById(id) && document.getElementById(id).value) && document.getElementById("a5").value === "California"))) && Date.now() - t0, 15000, 20);
    const ok = await atSubmit();
    const out = { first, eight, answered: calls.planAt - t0, all: Date.now() - t0, ok: /Submit renewal/.test(ok) && /a1=Lotus\+Tea\+LLC/.test(p.url()) && /c=true,true/.test(decodeURIComponent(p.url())) };
    await stopIt();
    return out;
  };
  const fastFill = await timed("run"), slowFill = await timed("noquick");
  check(fastFill.ok && slowFill.ok, "instant fill: with it and without it the form ends the same, at Submit, with the same boxes");
  check(fastFill.eight < fastFill.answered && fastFill.first < 1500, "instant fill: all eight boxes are in before the model has answered", JSON.stringify(fastFill));
  check(slowFill.first > slowFill.answered, "instant fill: without it nothing is typed until the model answers", JSON.stringify(slowFill));
  console.log(`     with a stand-in model that takes 2.0 s to answer: the first box is filled ${fastFill.first} ms after Start with instant fill (all eight by ${fastFill.eight} ms), ${slowFill.first} ms without`);

  // the plan is used only when what it assumed is what was done
  for (const [mode, what] of [["quickfail", "the instant answer never arrived"], ["skew", "the plan assumed another value than was typed"]]) {
    await signIn("fast"); await p.goto(url + "long"); await p.bringToFront();
    reset({ mode });
    await startTask();
    asked = await atSubmit();
    const v2 = decodeURIComponent(p.url());
    check(/Submit renewal/.test(asked) && calls.looks === 3 && /a1=Lotus\+Tea\+LLC/.test(p.url()) && /a4=San\+Jose/.test(p.url()) && /a8=88-1234471/.test(p.url()) && /a9=LLC/.test(v2) && /a10=6/.test(v2) && /c=true,true/.test(v2),
      `instant fill: when ${what}, the plan is thrown away and the page read again: every box is still filled`, JSON.stringify([calls.looks, p.url().slice(-200)]));
    await stopIt();
  }

  // she never presses on past a part of the page she hasn't read
  await signIn("fast"); await p.goto(url + "cond"); await p.bringToFront();
  reset();
  await startTask();
  asked = await atSubmit();
  check(/Submit renewal/.test(asked) && /mm=Mei\+Lin/.test(p.url()) && calls.looks === 3 && (await log()).some((l) => /Something new appeared/.test(l)), "a box that appears after a choice is read before she moves on: it is filled, at the cost of one more look", JSON.stringify([calls.looks, p.url().slice(-120), await log()]));
  await stopIt();

  // the owner takes the page mid-run: the panel waits for Resume, then carries on from a fresh look
  await signIn("careful");
  await p.goto(url + "long"); await p.bringToFront();
  reset();
  await startTask();
  await working();
  await p.mouse.click(600, 20);
  asked = await until(async () => /page is yours/.test(await card()) && (await card()));
  const filledAtPause = await texts();
  check(/page is yours/.test(asked) && filledAtPause >= 1 && filledAtPause < 8, "the panel: a click on the page pauses her, and the panel offers Resume", JSON.stringify([asked, filledAtPause]));
  await p.waitForTimeout(900);
  check((await texts()) === filledAtPause, "the panel: while paused she does nothing");
  await panel.evaluate(() => chrome.storage.local.set({ speed: "fast" }));   // the rest at full speed
  await press("yes");
  asked = await atSubmit();
  check(/Submit renewal/.test(asked) && /p=2/.test(p.url()), "the panel: Resume carries on from a fresh look, to the same stop at Submit", JSON.stringify([asked, calls.asked.map((c) => c.steps)]));
  check(calls.asked.some((c) => c.steps > 0 && c.steps < 12), "the panel: the look after Resume knows what was already done");
  await stopIt();

  // Stop in the panel ends a run at once (it used to finish the run it was on first)
  await signIn("careful");
  await p.goto(url + "long"); await p.bringToFront();
  reset();
  await startTask();
  await working();
  await press("stop"); await p.waitForTimeout(300);
  const atStop = await texts(); await p.waitForTimeout(1700);
  check((await texts()) === atStop && atStop < 7 && (await log()).some((l) => l === "Stopped."), "the panel: Stop ends the run in the page at once, not after the boxes it had left", JSON.stringify([atStop, await texts()]));

  // Esc twice on the page stops the task from the panel's side too
  await signIn("careful");
  await p.goto(url + "long"); await p.bringToFront();
  reset();
  await startTask();
  await working();
  await p.keyboard.press("Escape"); await p.waitForTimeout(120); await p.keyboard.press("Escape");
  const stoppedByEsc = await until(async () => (await log()).some((l) => l === "Stopped."));
  check(stoppedByEsc && !/p=2/.test(p.url()), "the panel: Esc twice on the page stops the task");

  // the stop key, from anywhere in Chrome: only the extension's own worker can send it
  const keys = await sw.evaluate(() => chrome.commands.getAll());
  check(keys.some((c) => c.name === "_execute_action") && keys.some((c) => c.name === "stop"), "the keys: one opens Spectre, one stops her", JSON.stringify(keys));
  await signIn("careful");
  await p.goto(url + "long"); await p.bringToFront();
  reset();
  await startTask();
  await working();
  await sw.evaluate(async () => { const [tab] = await chrome.tabs.query({ url: "http://127.0.0.1/*", active: true }); await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => { chrome.runtime.sendMessage({ key: "stop" }).catch(() => {}); } }); });
  await p.waitForTimeout(500);
  check(!(await log()).some((l) => l === "Stopped."), "the stop key: the same message from a tab is not the key");
  await sw.evaluate(() => { chrome.runtime.sendMessage({ key: "stop" }).catch(() => {}); });
  check(await until(async () => (await log()).some((l) => l === "Stopped.")), "the stop key: from the extension's own worker it stops her");

  // say something while she works: she stops where she is, and the next look carries the words
  await signIn("careful");
  await p.goto(url + "long"); await p.bringToFront();
  reset();
  await startTask();
  await working();
  const WORD = "The city on the lease is Santa Clara, check it.";
  await tell(WORD);
  const heard = await until(async () => calls.asked.find((c) => c.history.some((x) => x.owner === WORD)), 15000);
  const whenHeard = await texts();
  check(!!heard && whenHeard < 7 && (await log()).includes(WORD) && !(await log()).some((l) => l === "Stopped."), "a word from the owner mid-run: she stops where she is and reads the page again with it", JSON.stringify([whenHeard, calls.asked.map((c) => c.steps)]));
  await panel.evaluate(() => chrome.storage.local.set({ speed: "fast" }));
  asked = await atSubmit();
  check(/Submit renewal/.test(asked), "and then carries on to the same stop at Submit");
  // a word instead of a yes is not a yes
  await tell("Wait, don't submit yet.");
  await until(async () => calls.asked.some((c) => c.history.some((x) => x.owner === "Wait, don't submit yet.")));
  check(!(await p.evaluate(() => document.body.dataset.sent)) && calls.asked[calls.asked.length - 1].history.some((x) => /not done: the owner said something/.test(String(x.result))), "a word instead of Approve is not an approval: nothing is submitted, and she is told what was said");
  await stopIt();

  // the task stays in the tab it was started in: the owner opens another tab, and she never reads or touches it
  await signIn("careful");
  await p.goto(url + "long"); await p.bringToFront();
  reset();
  await startTask();
  await working();
  const other = await ctx.newPage(); await other.goto(url + "long?other=1"); await other.bringToFront();
  await panel.evaluate(() => chrome.storage.local.set({ speed: "fast" }));
  asked = await atSubmit();
  const otherState = await other.evaluate(() => ({ filled: [...document.querySelectorAll("#f input[type=text]")].filter((e) => e.value).length, drawn: !!document.querySelector("odelia-live"), url: location.href }));
  check(/Submit renewal/.test(asked) && /p=2/.test(p.url()), "the panel: with another tab in front, the task carries on in its own tab", JSON.stringify([asked, p.url().slice(-60)]));
  check(otherState.filled === 0 && !otherState.drawn && /other=1/.test(otherState.url) && calls.bodies.every((b) => !/other=1/.test(b.page.url)), "the panel: the tab the owner switched to is never read, drawn on or typed into", JSON.stringify([otherState, calls.asked.map((c) => c.url.slice(-30))]));
  await stopIt();
  await other.close(); await p.bringToFront();

  // ---- Show me: the same steps, the owner's hands ----
  await signIn("normal", { mode: "show" });
  await p.goto(url + "long"); await p.bringToFront();
  reset();
  await startTask();
  const turn = (re) => until(async () => { const k = await run("peek"); return k.mode === "guide" && re.test(k.caption) && k; }, 8000);
  pk = await turn(/^Type Lotus Tea LLC into Legal business name$/);
  check(pk && pk.framed && pk.note === "Your turn" && pk.button2 === "Do it for me" && pk.button === "Stop", "Show me: the box is framed with what to type, and she offers to do it", JSON.stringify(pk));
  check((await card()) === "Type Lotus Tea LLC into Legal business name" && (await buttons()).join("|") === "Do it for me|Skip" && calls.quick === 0, "Show me: the panel says the same step, with Do it for me and Skip, and nothing was typed for the owner first", JSON.stringify([await card(), await buttons(), calls.quick]));
  await p.click("#a1"); await p.keyboard.type("Lotus Tea LLC");
  pk = await turn(/^Type Lotus Tea into Doing business as$/);
  check(pk && !/page is yours/.test(await card()) && (await p.evaluate(() => document.getElementById("a1").value)) === "Lotus Tea LLC", "Show me: the owner types it, and she moves to the next step (their hands on the page are no takeover)", JSON.stringify([pk, await card()]));
  await run("press2");
  pk = await turn(/^Type 100 N First St into Street address$/);
  check(pk && (await p.evaluate(() => document.getElementById("a2").value)) === "Lotus Tea", "Show me: Do it for me on the page hands that one step to her");
  await press("yes");
  pk = await turn(/^Type San Jose into City$/);
  check(pk && (await p.evaluate(() => document.getElementById("a3").value)) === "100 N First St", "Show me: Do it for me in the panel does the same");
  await press("no");
  pk = await turn(/^Choose California in State$/);
  check(pk && (await p.evaluate(() => document.getElementById("a4").value)) === "", "Show me: Skip leaves the box alone and moves on");
  await p.selectOption("#a5", "California");
  pk = await turn(/^Type 95113 into ZIP code$/);
  check(!!pk, "Show me: the owner chooses from the list, and she moves on");
  await p.click("#a6"); await p.keyboard.type("95112"); await p.keyboard.press("Tab");
  pk = await turn(/^Type \(408\) 555-0142 into Business phone$/);
  check(!!pk, "Show me: the owner types their own value and leaves the box, and she moves on");
  await tell("That's enough for now, what's left?");
  const told = await until(async () => calls.asked.find((c) => c.history.some((x) => x.owner)), 10000);
  const hist = told ? told.history.map((x) => String(x.result || x.owner || x.note || "")) : [];
  check(told && hist[0] === "the owner did it" && hist[1] === "ok" && hist[2] === "ok" && hist[3] === "the owner skipped this" && hist[4] === "the owner did it" && hist[5] === "the owner did it, the box now reads: 95112" && /what's left/.test(hist[6]),
    "Show me: what each step came to is told to the model: who did it, what was skipped, what the owner typed instead", JSON.stringify(hist));
  await stopIt();
  // the step that files is the owner's own click: she never offers to do that one
  await signIn("normal", { mode: "show" });
  await p.goto(url + "long?p=2&a1=Lotus+Tea+LLC"); await p.bringToFront();
  reset();
  await startTask();
  pk = await turn(/^Click Submit renewal$/);
  check(pk && pk.button2 === "" && (await buttons()).join("|") === "Skip|", "Show me: a button that files is shown, never offered: no Do it for me, on the page or in the panel", JSON.stringify([pk, await buttons()]));
  await run("press2"); await p.waitForTimeout(300);
  check(!(await p.evaluate(() => document.body.dataset.sent)), "Show me: and there is nothing to press that would have her do it");
  await p.click("#send");
  const ended = await until(async () => (await log()).some((l) => l === "Done: You submitted it yourself."), 10000);
  check(ended && (await p.evaluate(() => document.body.dataset.sent)) === "1" && !(await log()).some((l) => l === "Stopped."), "Show me: the owner's own click is the one that submits, and she says it is done", JSON.stringify(await log()));

  // ---- a box only the owner may type: framed, waited for, never read ----
  await signIn("fast");
  await p.goto(url + "long"); await p.bringToFront();
  reset({ secret: true });
  await startTask();
  pk = await turn(/^Type this one yourself: Portal password$/);
  check(pk && pk.button2 === "" && pk.note === "Your turn" && (await card()) === "Type this one yourself: Portal password" && (await buttons()).join("|") === "Skip|", "a password box: framed on the page for the owner and said once on the card, with nothing that would have her type it", JSON.stringify([pk, await card(), await buttons()]));
  await p.click("#pw"); await p.keyboard.type("s3cret-typed-by-owner"); await p.keyboard.press("Tab");
  asked = await atSubmit();
  check(/Submit renewal/.test(asked) && calls.looks === 3 && !JSON.stringify(calls.bodies).includes("s3cret-typed-by-owner"), "a password box: once the owner has typed it she carries on by herself, and what they typed is never sent", JSON.stringify([calls.looks, asked]));
  check(calls.asked[1].history.some((x) => /the owner typed that box themselves/.test(String(x.note))), "a password box: the model is told it is filled, not what is in it");
  await stopIt();

  // ---- leaving the site waits for a yes, once ----
  await ctx.route("https://county.example.test/**", (route) => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>County payments (a page of this test)</title><h1>County payments</h1><p>A stand-in page: nothing here is real.</p>" }));
  await signIn("fast");
  await p.goto(url + "odd"); await p.bringToFront();
  reset({ plan: (pg) => { const a = pg.els.find((e) => /county's site/.test(e.label)); return a ? [{ kind: "click", i: a.i }] : [{ kind: "done", summary: "This is the county's page." }]; } });
  await startTask();
  const leaveCard = () => until(async () => /wants to go from 127\.0\.0\.1 to example\.test\./.test(await card()) && (await card()));
  asked = await leaveCard();
  check(!!asked && /Say yes only if you expect/.test(asked) && /\/odd$/.test(p.url()), "leaving the site: she asks first, and says from where to where", JSON.stringify([asked, p.url()]));
  await press("no");
  await until(async () => calls.asked.some((c) => c.history.some((x) => x.result === "the owner said no")));
  asked = await leaveCard();
  check(!!asked && /\/odd$/.test(p.url()), "leaving the site: Skip keeps her where she is");
  await press("yes");
  const there = await until(async () => (await log()).some((l) => l === "Done: This is the county's page."), 10000);
  const last = calls.asked[calls.asked.length - 1];
  check(there && /^https:\/\/county\.example\.test\/pay/.test(p.url()) && last.allowed.includes("https://county.example.test/pay") && /127\.0\.0\.1/.test(last.home), "leaving the site: after a yes she goes, and the yes is remembered for the task (with where it started)", JSON.stringify([p.url(), last.allowed, last.home]));

  // a button with no address of its own takes the tab to another site: nothing is done there until the owner says so
  await ctx.route("https://county.example.test/**", (route) => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>County portal (a page of this test)</title><h1>County portal</h1><label>Legal business name <input id=cn></label><label>Employer Identification Number (EIN) <input id=ce></label>" }));
  await signIn("fast");
  await p.goto(url + "odd"); await p.bringToFront();
  reset({ plan: (pg) => { const b = pg.els.find((e) => e.label === "Open the county portal"); return b ? [{ kind: "click", i: b.i }] : [{ kind: "done", summary: "This is the county's portal." }]; } });
  await startTask();
  asked = await until(async () => /brought you to example\.test/.test(await card()) && (await card()));
  const typedThere = await p.evaluate(() => [...document.querySelectorAll("input")].map((e) => e.value).join(""));
  check(!!asked && /^https:\/\/county\.example\.test\/portal/.test(p.url()) && !calls.planned.some((u) => /county/.test(u)) && typedThere === "" && (await buttons()).join("|") === "Continue|Stop", "brought to another site by a button: she says where she is and does nothing there, not even the boxes that need no thinking", JSON.stringify([asked, p.url(), calls.planned, typedThere]));
  await press("yes");
  const onward = await until(async () => (await log()).some((l) => l === "Done: This is the county's portal."), 10000);
  check(onward && calls.asked[calls.asked.length - 1].allowed.some((u) => /^https:\/\/county\.example\.test\/portal/.test(u)), "brought to another site: after Continue she carries on there, and the yes is remembered", JSON.stringify([await log(), calls.asked.map((c) => c.allowed)]));

  // the day's allowance is used up: she says so plainly, and the meter is full
  await signIn("fast");
  await p.goto(url + "long"); await p.bringToFront();
  reset({ mode: "capped" });
  await startTask();
  const cappedSaid = await until(async () => (await log()).some((l) => /used today's allowance/.test(l)), 8000);
  check(cappedSaid && (await panel.textContent("#meter")) === "Today: 100% of Odelia's daily allowance used" && !(await log()).some((l) => /Something went wrong/.test(l)) && !(await seen()).stop, "the day's allowance: when it is used up she says so plainly, the meter is full, and the task ends", JSON.stringify([await log(), await panel.textContent("#meter")]));

  // ---- a site whose terms forbid automated tools is never read ----
  check(await sw.evaluate(() => ["https://www.america.gov/answers", "https://america.gov", "http://beta.america.gov:8080/x"].every((u) => OFF_LIMITS.test(u)) && ["https://www.usa.gov/", "https://america.gov.example.com/", "https://notamerica.gov/", "https://example.com/?to=america.gov/"].every((u) => !OFF_LIMITS.test(u))), "off limits: America.gov and its own hosts, and no look-alike");
  await ctx.route(/^https:\/\/www\.america\.gov\//, (route) => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>A stand-in page (this test never reaches the real site)</title><h1>Stand-in</h1><label>Legal business name <input></label>" }));
  await signIn("fast");
  await p.goto("https://www.america.gov/answers/stand-in"); await p.bringToFront();
  reset();
  await startTask();
  const refusedSite = await until(async () => (await log()).some((l) => /terms don't allow automated tools/.test(l)), 8000);
  const untouched = await p.evaluate(() => ({ drawn: !!document.querySelector("odelia-live"), typed: document.querySelector("input").value, rings: [...document.querySelectorAll("div[aria-hidden=true]")].length }));
  check(refusedSite && calls.bodies.length === 0 && !untouched.drawn && !untouched.typed && !untouched.rings, "off limits: on such a site she says why, and nothing is read, drawn or sent", JSON.stringify([await log(), calls.bodies.length, untouched]));
  await ctx.unroute(/^https:\/\/www\.america\.gov\//);

  // ---- what the owner wants every time, and the settings ----
  await signIn("fast", { standing: "Never tick marketing boxes." });
  await p.goto(url + "long"); await p.bringToFront();
  reset();
  await startTask();
  asked = await atSubmit();
  check(/Submit renewal/.test(asked) && calls.asked.length === 2 && calls.asked.every((c) => c.standing === "Never tick marketing boxes."), "every time: what the owner asked for once goes with each look", JSON.stringify(calls.asked.map((c) => c.standing)));
  check(calls.quick === 0 && !(await log()).some((l) => /straight from your business facts/.test(l)) && /a1=Lotus\+Tea\+LLC/.test(p.url()), "every time: with a standing instruction nothing is typed before she has read it: the whole page is planned with it", JSON.stringify([calls.quick, await log()]));
  await stopIt();
  await press("gear");
  vis = await seen();
  check(vis.prefs && vis.speed && (await panel.inputValue("#standing")) === "Never tick marketing boxes.", "settings: the speed and what she does every time", JSON.stringify(vis));
  await panel.fill("#standing", "Use the store's address for mail."); await press("saveStanding");
  check((await panel.evaluate(() => chrome.storage.local.get("standing"))).standing === "Use the store's address for mail." && (await panel.textContent("#standingSaid")) === "Saved.", "settings: Save keeps it in this browser");
  await press("clearStanding");
  check((await panel.evaluate(() => chrome.storage.local.get("standing"))).standing === undefined && (await panel.inputValue("#standing")) === "" && (await panel.textContent("#standingSaid")) === "Cleared.", "settings: Clear forgets it");
  check(/opens Spectre|chrome:\/\/extensions\/shortcuts/.test(await panel.textContent("#keys")), "settings: the keys Chrome really gave", await panel.textContent("#keys"));
  await p.goto(url + "long"); await p.bringToFront();
  reset();
  await startTask();
  await atSubmit();
  check(calls.asked.every((c) => c.standing === ""), "every time: once cleared, nothing goes with the next task");
  await stopIt();

  // ---- one tap: the two things to ask for ----
  await signIn("fast");
  await p.goto(url + "long"); await p.bringToFront();
  reset();
  await panel.evaluate(() => document.querySelector('.idea[data-idea="do"]').click());
  asked = await atSubmit();
  check(/Submit renewal/.test(asked) && calls.quick === 2 && /Stop before anything is submitted or paid/.test(calls.bodies[0].task), "one tap: Fill in this page for me fills it and stops at Submit", JSON.stringify([asked, calls.quick]));
  await stopIt();
  await signIn("fast");
  await p.goto(url + "long"); await p.bringToFront();
  reset();
  await panel.evaluate(() => document.querySelector('.idea[data-idea="show"]').click());
  pk = await turn(/^Type Lotus Tea LLC into Legal business name$/);
  check(pk && (await panel.evaluate(() => chrome.storage.local.get("mode"))).mode === "show" && calls.quick === 0, "one tap: Show me how to fill it in shows the first step and types nothing");
  await stopIt();

  // ---- speaking: the same box, the same words (a stand-in recognizer; no microphone here) ----
  await signIn("fast");
  await p.goto(url + "long"); await p.bringToFront();
  reset();
  await press("mic");
  const spoken = await until(async () => (await panel.inputValue("#task")) === "Fill in the renewal on this page");
  check(spoken && (await panel.getAttribute("#mic", "aria-pressed")) === "true" && (await panel.locator("#micNote").isVisible()) && /may send the audio to Google/.test(await panel.textContent("#micNote")), "speaking: the words land in the box to be read first, and the first time the panel says where the audio goes", JSON.stringify([await panel.inputValue("#task"), await panel.textContent("#micNote")]));
  check(calls.bodies.length === 0, "speaking: nothing is sent until the owner sends it");
  await press("go");
  asked = await atSubmit();
  check(/Submit renewal/.test(asked) && calls.bodies[0].task === "Fill in the renewal on this page" && (await panel.getAttribute("#mic", "aria-pressed")) === "false", "speaking: sent, the spoken task runs like a typed one, and the microphone is off", JSON.stringify([asked, calls.bodies[0] && calls.bodies[0].task]));
  await stopIt();
  // where Chrome has the language on this computer, the audio stays here, and the panel says that instead
  await panel.evaluate(() => { window.__earLocal = true; document.getElementById("micNote").hidden = true; });
  await press("mic");
  await until(async () => (await panel.getAttribute("#mic", "aria-pressed")) === "true");
  check((await panel.evaluate(() => window.__earLast.processLocally)) === true && (await panel.locator("#micNote").isVisible()) && /on this computer/.test(await panel.textContent("#micNote")), "speaking: when Chrome has the language on this computer the audio stays here, and the panel says so", await panel.textContent("#micNote"));
  await press("mic"); await until(async () => (await panel.getAttribute("#mic", "aria-pressed")) === "false");
  await panel.evaluate(() => { document.getElementById("task").value = ""; window.__earLocal = false; });
  await panel.evaluate(() => { window.__ear = "deny"; });
  await press("mic");
  const micTab = await until(async () => ctx.pages().find((x) => /mic\.html$/.test(x.url())), 8000);
  check(!!micTab && (await log()).some((l) => /Chrome needs your OK to use the microphone/.test(l)), "speaking: when Chrome hasn't allowed the microphone, a tab opens to ask, and the panel says so");
  if (micTab) {
    const micErrs = []; micTab.on("pageerror", (e) => micErrs.push(e.message));
    await micTab.waitForSelector("#allow"); await micTab.click("#allow");
    const saidMic = await until(async () => (await micTab.textContent("#said")), 8000);
    check((await micTab.textContent("#h")) === "Let Odelia hear you" && /Go back to Spectre|didn't allow the microphone/.test(saidMic) && !micErrs.length, "speaking: the page that asks says what happened either way", JSON.stringify([saidMic, micErrs]));
    await micTab.close(); await p.bringToFront();
  }

  // a server that still answers one step at a time: the same panel works, a look a step
  await signIn("fast");
  await p.goto(url + "long"); await p.bringToFront();
  reset({ mode: "old" });
  await startTask();
  asked = await atSubmit(40000);
  check(/Submit renewal/.test(asked) && calls.looks === 14 && calls.quick === 1, "the panel against an older server: the same result, one look a step, and instant fill is asked for once and dropped", JSON.stringify([asked, calls.looks, calls.quick]));
  await stopIt();
  check(!(await p.evaluate(() => document.body.dataset.sent)), "nothing was ever submitted by her");
} catch (e) { fails++; console.log("FAIL the extension could be tested: " + e.message.split("\n")[0]); }
await ctx.close(); server.close();
console.log(fails ? `\ntest:extension: ${fails} failed` : "\ntest:extension: all passed");
process.exit(fails ? 1 : 0);
