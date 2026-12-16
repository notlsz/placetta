/* Odelia in Chrome (extension/): the extension loads in Chromium, and in a page it reads what can be clicked or typed
   (never a password's or a card's value), types into a box, chooses an option, clicks, refuses to type into a secret
   box, sees a CAPTCHA, and draws and removes its border. Live mode, on a page shaped like NYC's food service permit
   application (fixtures/extension/aca.html): her cursor and typing, the page refusing the owner's own steps even if
   asked, guide mode's ring, blurring secret boxes before a picture, and the page telling the panel when the owner takes
   the mouse or presses Esc twice. The rules are tested in supabase/functions/browser-step/policy_test.ts, the live
   session in scripts/extension-live-test.mjs. npm run test:extension. Exits 1 on any failure. */
import { createServer } from "node:http";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
const ROOT = resolve(new URL("..", import.meta.url).pathname), EXT = join(ROOT, "extension");
// the filer's Playwright and the Chromium CI installs for it, as scripts/keyframes-test.mjs (the app job has no playwright)
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
let fails = 0;
const check = (c, what, d = "") => { if (c) console.log("ok   " + what); else { fails++; console.log(`FAIL ${what}${d ? ": " + d : ""}`); } };

const manifest = JSON.parse(readFileSync(join(EXT, "manifest.json"), "utf8"));
check(manifest.manifest_version === 3 && manifest.side_panel && !manifest.permissions.includes("debugger"), "manifest: version 3, a side panel, no debugger permission");
check(/connect-src [^;]*https:\/\/api\.openai\.com/.test(manifest.content_security_policy.extension_pages) && !/unsafe/.test(manifest.content_security_policy.extension_pages), "manifest: the panel may reach Placetta and OpenAI's realtime voice, and run only its own scripts");
check(manifest.description.length <= 132, "manifest: the description fits the Chrome Web Store's 132 characters");
const shipped = ["background.js", "content.js", "sidepanel.js", "sidepanel.html", "live.js", "panel-live.js", "mic.html", "mic.js", "policy.js"].map((f) => readFileSync(join(EXT, f), "utf8")).join("\n");
check(!/service_role|sk-ant-|ANTHROPIC|You are Odelia/i.test(shipped), "no key and none of Odelia's instructions ship in the extension");
check(!/[·•—]/.test(shipped.replace(/\/\*[\s\S]*?\*\//g, "")), "no dot separators or em dashes in what the owner reads");

const page = readFileSync(join(ROOT, "scripts/fixtures/extension/form.html")), aca = readFileSync(join(ROOT, "scripts/fixtures/extension/aca.html"));
const server = createServer((q, r) => { r.writeHead(200, { "content-type": "text/html" }); r.end(q.url.startsWith("/aca") ? aca : page); }).listen(0);
const url = `http://127.0.0.1:${server.address().port}/`;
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
  // ---------------------------------------------------------------- live mode, on the permit application
  await p.goto(url + "aca");
  const L = await run("read");
  const at = (re) => L.els.find((e) => re.test(e.label));
  check(at(/Business Name/).required && at(/Business Name/).invalid && at(/Business Name/).section === "Business Information" && L.errors.includes("Business Name is required."), "live read: required, invalid, its section, and the page's error", JSON.stringify(at(/Business Name/)) + JSON.stringify(L.errors));
  const typed = await run("live", { kind: "type", i: at(/Business Name/).i, text: "Lotus Tea LLC" });
  const chose = await run("live", { kind: "select", i: at(/Permit Type/).i, option: "Food Service Establishment (General)" });
  const seat = await run("live", { kind: "check", i: at(/outdoor/).i, on: true });
  const L2 = await run("read");
  check(L2.els.find((e) => e.label === at(/Business Name/).label).i === at(/Business Name/).i, "live read: an element keeps its number when the page is read again");
  const v = await p.evaluate(() => ({ bn: document.getElementById("bn").value, pt: document.getElementById("pt").value, out: document.getElementById("out").checked, cursor: !!document.querySelector("[data-odelia=cursor]") }));
  check(typed.ok && chose.ok && seat.ok && v.bn === "Lotus Tea LLC" && v.pt === "Food Service Establishment (General)" && v.out && v.cursor, "live: her cursor moves to each field; she types, chooses and ticks", JSON.stringify(v));
  const refused = [];
  for (const [what, a] of [["attest box", { kind: "check", i: at(/accepted the above terms/).i, on: true }], ["attest click", { kind: "click", i: at(/accepted the above terms/).i }], ["signature", { kind: "type", i: at(/Signature/).i, text: "Mei Chen" }], ["file", { kind: "click", i: at(/Upload/).i }]]) {
    const r = await run("live", a); if (r.ok) refused.push(what);
  }
  const owners = await p.evaluate(() => ({ att: document.getElementById("att").checked, sig: document.getElementById("sig").value }));
  check(!refused.length && !owners.att && owners.sig === "", "live: the page itself refuses the owner's steps (attest, sign, file), whatever is asked", refused.join(", ") + JSON.stringify(owners));
  const ssnTry = await run("live", { kind: "type", i: at(/Social Security/).i, text: "000" });
  check(!ssnTry.ok && await p.evaluate(() => document.getElementById("ssn").value) === "123-45-6789" && at(/Social Security/).value === "filled", "live: a Social Security number is never read or typed");
  await run("point", { i: at(/Pay Fees/).i, note: "Check the fee, then press Pay Fees yourself." });
  const ringOn = await p.evaluate(() => ({ ring: !!document.querySelector("[data-odelia=ring]"), note: (document.querySelector("[data-odelia=note]") || {}).textContent, paid: document.body.dataset.paid }));
  await run("unpoint");
  const ringOff = await p.evaluate(() => !document.querySelector("[data-odelia=ring]") && !document.querySelector("[data-odelia=note]"));
  check(ringOn.ring && ringOn.note === "Check the fee, then press Pay Fees yourself." && !ringOn.paid && ringOff, "guide mode: a ring and a note on Pay Fees, nothing pressed, and gone after", JSON.stringify(ringOn));
  await run("veil", true);
  const blur = await p.evaluate(() => [getComputedStyle(document.getElementById("ssn")).filter, getComputedStyle(document.getElementById("doc")).filter, getComputedStyle(document.getElementById("bn")).filter]);
  await run("veil", false);
  const unblur = await p.evaluate(() => getComputedStyle(document.getElementById("ssn")).filter);
  check(/blur/.test(blur[0]) && /blur/.test(blur[1]) && blur[2] === "none" && unblur === "none", "a picture of the tab: secret and file boxes are blurred first, and back after", JSON.stringify(blur));
  await sw.evaluate(() => { globalThis.__got = []; chrome.runtime.onMessage.addListener((m) => { if (m && m.odelia) globalThis.__got.push(m.odelia); }); });
  await run("watch", true);
  await p.evaluate(() => { const d = document.createElement("p"); d.textContent = "Step 2: Documents"; document.body.appendChild(d); });
  await p.waitForTimeout(800);
  await p.keyboard.press("Escape"); await p.keyboard.press("Escape");
  await p.mouse.move(10, 10); await p.mouse.move(220, 220, { steps: 6 });
  await p.waitForTimeout(300);
  const got = await sw.evaluate(() => globalThis.__got);
  check(got.includes("changed") && got.includes("esc2") && got.includes("owner"), "watch: the page tells the panel it changed, Esc was pressed twice, and the owner moved the mouse", JSON.stringify(got));
  await run("watch", false);
  const cleared = await p.evaluate(() => !document.querySelector("[data-odelia=cursor]"));
  check(cleared, "watch off: her cursor is gone");
  const mic = await ctx.newPage(); const micErrs = []; mic.on("pageerror", (e) => micErrs.push(e.message));
  await mic.goto(sw.url().replace("background.js", "mic.html")); await mic.waitForTimeout(300);
  check(!micErrs.length && (await mic.locator("#b").textContent()).length > 3, "the microphone page opens with no error", micErrs.join(" | "));

  const panel = await ctx.newPage(); const errs = []; panel.on("pageerror", (e) => errs.push(e.message));
  await panel.goto(sw.url().replace("background.js", "sidepanel.html")); await panel.waitForTimeout(500);
  check(!errs.length && await panel.locator("#signin").isVisible(), "the side panel opens on sign-in with no error", errs.join(" | "));
  check(await panel.locator("#liveGo").count() === 1 && (await panel.locator("#liveGo").textContent()).trim().length > 0 && await panel.evaluate(() => !!window.odeliaPanel), "the side panel loads live mode (its module and the bundled rules)");
} catch (e) { fails++; console.log("FAIL the extension could be tested: " + e.message.split("\n")[0]); }
await ctx.close(); server.close();
console.log(fails ? `\ntest:extension: ${fails} failed` : "\ntest:extension: all passed");
process.exit(fails ? 1 : 0);
