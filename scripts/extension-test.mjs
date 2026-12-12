/* Odelia in Chrome (extension/): the extension loads in Chromium, and in a page it reads what can be clicked or typed
   (never a password's or a card's value), types into a box, chooses an option, clicks, refuses to type into a secret
   box, sees a CAPTCHA, and draws and removes its border. The rules on the server are tested in
   supabase/functions/browser-step/policy_test.ts. npm run test:extension. Exits 1 on any failure. */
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
const shipped = ["background.js", "content.js", "sidepanel.js", "sidepanel.html"].map((f) => readFileSync(join(EXT, f), "utf8")).join("\n");
check(!/service_role|sk-ant-|ANTHROPIC|You are Odelia/i.test(shipped), "no key and none of Odelia's instructions ship in the extension");
check(!/[·•—]/.test(shipped.replace(/\/\*[\s\S]*?\*\//g, "")), "no dot separators or em dashes in what the owner reads");

const page = readFileSync(join(ROOT, "scripts/fixtures/extension/form.html"));
const server = createServer((q, r) => { r.writeHead(200, { "content-type": "text/html" }); r.end(page); }).listen(0);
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
  const panel = await ctx.newPage(); const errs = []; panel.on("pageerror", (e) => errs.push(e.message));
  await panel.goto(sw.url().replace("background.js", "sidepanel.html")); await panel.waitForTimeout(500);
  check(!errs.length && await panel.locator("#signin").isVisible(), "the side panel opens on sign-in with no error", errs.join(" | "));
} catch (e) { fails++; console.log("FAIL the extension could be tested: " + e.message.split("\n")[0]); }
await ctx.close(); server.close();
console.log(fails ? `\ntest:extension: ${fails} failed` : "\ntest:extension: all passed");
process.exit(fails ? 1 : 0);
