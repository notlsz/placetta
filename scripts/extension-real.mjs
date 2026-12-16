// Spectre on REAL agency pages, read only, by hand and never in CI: each page is loaded once, the network is cut, and
// what she reads and would do without a model is written down. Nothing is typed, nothing is sent. Pages read
// 2026-12-16: secure.alhambraca.gov/BusinessLicenseApplication, etaxstatement.sfgov.org/NewBusinessRegistration,
// latax.lacity.org (moved to mytaxla.lacity.gov), njportal.com/DOR/BusinessFormation, register.food.gov.uk/new.
// node scripts/extension-real.mjs <out> <url>...
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const ROOT = resolve(new URL("..", import.meta.url).pathname), EXT = join(ROOT, "extension");
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright");
const { build } = await import(join(ROOT, "node_modules/esbuild/lib/main.js"));
const out = process.argv[2];
// STRIP: selectors removed from the loaded page, in this browser only and after the network is cut, to read what lies behind a dialog
const STRIP = (process.env.STRIP || "").split("|").filter(Boolean), urls = process.argv.slice(3);
mkdirSync(out, { recursive: true });
const pol = join(mkdtempSync(join(tmpdir(), "odelia-policy-")), "policy.mjs");
await build({ entryPoints: [join(ROOT, "supabase/functions/browser-step/policy.ts")], bundle: true, format: "esm", platform: "node", outfile: pol, logLevel: "silent" });
const P = await import(pathToFileURL(pol).href);
const FACTS = { business: "Moonleaf Tea LLC", facts: [{ label: { en: "Legal name" }, value: { en: "Moonleaf Tea LLC" } }, { label: { en: "Trade name" }, value: { en: "Moonleaf Tea" } }, { label: { en: "EIN" }, value: { en: "88-1234471" } }, { label: { en: "Email" }, value: { en: "owner@moonleaftea.example" } }], stores: [{ name: { en: "San Jose" }, address: "100 N First St, San Jose, CA 95113", phone: "(408) 555-0142" }] };
const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), "odelia-real-")), { headless: true, channel: "chromium", viewport: { width: 1280, height: 900 }, args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`] });
let [sw] = ctx.serviceWorkers(); sw ??= await ctx.waitForEvent("serviceworker", { timeout: 10000 });
const call = (name, ...args) => sw.evaluate(async ([name, args]) => {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
  const [r] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: (n, a) => window.__odelia[n](...a), args: [name, args.map((x) => x ?? null)] });
  return r.result;
}, [name, args]);
const rows = [];
for (const url of urls) {
  const p = await ctx.newPage();
  const row = { url };
  try {
    const resp = await p.goto(url, { timeout: 45000, waitUntil: "domcontentloaded" });
    row.status = resp ? resp.status() : 0;
    await p.waitForLoadState("networkidle", { timeout: 9000 }).catch(() => {});
    await p.waitForTimeout(1200);
    row.final = p.url(); row.title = await p.title();
    await ctx.setOffline(true);                       // from here on nothing can leave this machine
    await p.bringToFront();
    if (STRIP.length) await p.evaluate((sels) => { for (const s of sels) document.querySelectorAll(s).forEach((e) => e.remove()); }, STRIP);
    const tag = new URL(row.final).host.replace(/[^a-z0-9.]/gi, "_");
    await p.screenshot({ path: join(out, tag + ".png") }).catch(() => {});
    const s = await call("read");
    const page = P.readPage(s);
    const fields = s.els.filter((e) => /^(input|select|textarea)$/.test(e.tag) && !/^(button|submit|reset|image)$/.test(e.type || ""));
    const raw = (l) => !l || l === "(no label)" || /[$]|ctl\d\d|^[a-z]+[A-Z][A-Za-z]+\d*$|^[a-z0-9_.:\[\]-]{3,}$/.test(l.replace(/ options: .*$/, ""));
    const quick = page ? P.judgeQuick(P.quickSteps(page, FACTS), page) : [];
    row.els = s.els.length; row.fields = fields.length;
    row.unnamed = fields.filter((e) => raw(e.label)).map((e) => `${e.tag}${e.type ? ":" + e.type : ""} ${JSON.stringify(e.label.slice(0, 60))}`);
    row.radios = fields.filter((e) => e.type === "radio" || e.type === "checkbox").map((e) => e.label.slice(0, 50));
    row.quick = quick.map((v) => ({ ...v.go, label: (s.els.find((e) => e.i === v.go.i) || {}).label }));
    row.commit = s.els.filter((e) => P.commitEl(e)).map((e) => e.label.slice(0, 60));
    row.secret = s.els.filter((e) => P.secretEl(e)).map((e) => e.label.slice(0, 60));
    row.captcha = s.markers; row.frames = s.frames.slice(0, 6); row.embeds = s.embeds;
    row.offLimits = P.offLimits(row.final);
    row.labels = fields.map((e) => `${e.tag}${e.type ? ":" + e.type : ""} | ${e.label.slice(0, 90)}`);
    row.buttons = s.els.filter((e) => e.tag === "button" || /^(button|submit)$/.test(e.type || "") || e.role === "button").map((e) => e.label.slice(0, 50)).slice(0, 30);
    row.text = s.text.slice(0, 600);
    writeFileSync(join(out, tag + ".json"), JSON.stringify({ row, read: s }, null, 1));
  } catch (e) { row.error = String(e).slice(0, 300); }
  await ctx.setOffline(false);
  await p.close().catch(() => {});
  rows.push(row);
  console.log(`\n== ${url}\n   ${row.error ? "ERROR " + row.error : `HTTP ${row.status} -> ${row.final}\n   "${row.title}"  els ${row.els}, fields ${row.fields}, unnamed ${row.unnamed.length}, instant ${row.quick.length}, commit ${JSON.stringify(row.commit)}, secret ${JSON.stringify(row.secret)}, captcha ${JSON.stringify(row.captcha)}, frames ${row.frames.length}`}`);
}
writeFileSync(join(out, "rows.json"), JSON.stringify(rows, null, 1));
await ctx.close();
