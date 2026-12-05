/* Placetta Fill in a real browser (src/placettaFill.ts): an agency page built the ways agency pages are (a label's for,
   a wrapping label, a placeholder alone, a table row, a select, a radio group, a date, a field a framework controls, a
   same-site frame), filled from a filing's approved values. It must fill what fits, leave a field that fits two values
   empty and named, never fill a passport or bank field, never tick a box, never write over what's there, and never press
   submit. Run: npm run test:fill (the filer's Playwright and Chromium, as test:crash). */
import { build } from "esbuild";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(mkdtempSync(join(tmpdir(), "fill-")), "fill.mjs");
await build({ entryPoints: [join(ROOT, "src/placettaFill.ts")], bundle: true, format: "esm", platform: "neutral", outfile: out, logLevel: "error", target: "es2020", minify: true });
const { fillEntries, fillScript, fillBookmarklet } = await import(pathToFileURL(out).href);
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
  .catch(() => import("/home/claude/.npm-global/lib/node_modules/playwright/index.mjs"));

let fails = 0;
const ok = (c, what, got) => { if (c) console.log("ok   " + what); else { fails++; console.log("FAIL " + what + (got === undefined ? "" : ` (got ${JSON.stringify(got)})`)); } };

const B = (en, zh) => ({ en, zh });
const fields = [
  { label: B("Business name", "企业名称"), value: "Jade Garden LLC" },
  { label: B("Principal office address", "主要办公地址"), value: "100 Main St" },
  { label: B("City", "城市"), value: "Columbus" },
  { label: B("State", "州"), value: "Ohio" },
  { label: B("ZIP code", "邮编"), value: "43215" },
  { label: B("Email", "电子邮件"), value: "owner@jadegarden.example" },
  { label: B("Phone", "电话"), value: "614-555-0100" },
  { label: B("Management", "管理方式"), value: "Member" },
  { label: B("Effective date", "生效日期"), value: "12/15/2026" },
  { label: B("Organizer first name", "组织者名"), value: "Mei" },
  { label: B("Registered agent first name", "注册代理人名"), value: "Tom" },
  { label: B("Passport number", "护照号码"), value: "E12345678" },
  { label: B("Purpose", "经营目的"), value: "Restaurant" },
  { label: B("NAICS code", "NAICS 代码"), value: "722511" },
];
const entries = fillEntries(fields);
ok(!entries.some(e => e.value === "E12345678"), "a passport number never leaves the filing");
ok(entries.length === fields.length - 1, "every other approved value goes", entries.length);

const page = `<!doctype html><html><body><h1>Articles of Organization</h1><form onsubmit="window.__submitted=true;return false">
<p><label for="bn">Name of the Limited Liability Company *</label><input id="bn" name="bizName"></p>
<p><label>Principal Office Address <input name="addr1"></label></p>
<p><input name="c" placeholder="City"></p>
<table><tr><th>State</th><td><select name="st"><option value="">Select</option><option value="OH">Ohio</option><option value="MI">Michigan</option></select></td></tr>
<tr><th>Zip Code</th><td><input name="zip"></td></tr></table>
<p><label for="em">E-mail address</label><input id="em" type="email"></p>
<p><label for="ph">Telephone</label><input id="ph" type="tel" value="000"></p>
<fieldset><legend>Management</legend><label><input type="radio" name="mg" value="1"> Member</label><label><input type="radio" name="mg" value="2"> Manager</label></fieldset>
<p><label for="ed">Effective Date</label><input id="ed" type="date"></p>
<p><label for="fn">First name</label><input id="fn"></p>
<p><label for="pp">Passport No.</label><input id="pp"></p>
<p><label><input type="checkbox" id="agree"> I agree the information is true</label></p>
<p><label for="purpose">Purpose</label><input id="purpose"></p>
<p id="react-row"><span>NAICS Code</span><input id="naics"></p>
<iframe id="fr" srcdoc="<label for=x>Email</label><input id=x>"></iframe>
<button type="submit" onclick="window.__clicked=true">Submit</button></form>
<script>
  // a field a framework controls: it keeps its own copy, updated only by input events (as React does)
  window.__naics = ""; document.getElementById("naics").addEventListener("input", e => { window.__naics = e.target.value; });
</script></body></html>`;

const browser = await chromium.launch();
const p = await browser.newPage();
await p.setContent(page);
await p.waitForTimeout(300);
const r = await p.evaluate(fillScript(entries));
const val = sel => p.$eval(sel, e => e.value);
ok(await val("#bn") === "Jade Garden LLC", "a label's for: the company's name", await val("#bn"));
ok(await val("[name=addr1]") === "100 Main St", "a wrapping label: the address", await val("[name=addr1]"));
ok(await val("[name=c]") === "Columbus", "a placeholder alone: the city", await val("[name=c]"));
ok(await val("[name=st]") === "OH", "a select, by the option's words: Ohio", await val("[name=st]"));
ok(await val("[name=zip]") === "43215", "a table row's heading: the ZIP code", await val("[name=zip]"));
ok(await val("#em") === "owner@jadegarden.example", "E-mail and Email are the same word", await val("#em"));
ok(await val("#ph") === "000", "never writes over what's there", await val("#ph"));
ok(await p.$eval("input[name=mg][value='1']", e => e.checked), "a radio group under its question: Member");
ok(await val("#ed") === "2026-12-15", "a date field gets the date its way", await val("#ed"));
ok(await val("#fn") === "", "First name fits the organizer and the agent equally: left empty", await val("#fn"));
ok(r.ambiguous.length === 1, "and named as fitting two", r.ambiguous);
ok(await val("#pp") === "", "a passport field is never filled", await val("#pp"));
ok(r.skippedSecret >= 1, "and counted as left for its owner", r.skippedSecret);
ok(!(await p.$eval("#agree", e => e.checked)), "an agreement box is never ticked");
ok(await val("#purpose") === "Restaurant", "the purpose", await val("#purpose"));
ok(await p.evaluate(() => window.__naics) === "722511", "a framework's field hears the input event", await p.evaluate(() => window.__naics));
ok(await p.$eval("#fr", f => f.contentDocument.querySelector("#x").value) === "owner@jadegarden.example", "a same-site frame is filled too");
ok(!(await p.evaluate(() => window.__submitted || window.__clicked)), "submit is never pressed");
ok(await p.$eval("#placetta-fill", e => /Placetta filled \d+ fields/.test(e.textContent) && /never presses submit/.test(e.textContent)), "the panel says how many and that submit is the specialist's");
ok(await p.$eval("#placetta-fill", e => e.textContent.includes("Phone: 614-555-0100") && e.textContent.includes("Copy")), "what wasn't placed is listed with a copy button (the phone, kept off a filled field)");

// run twice (a second page of the same form): nothing written over, the panel replaced, not stacked
await p.evaluate(fillScript(entries));
ok(await p.$$eval("#placetta-fill", n => n.length) === 1, "a second run replaces the panel");
ok(await val("#bn") === "Jade Garden LLC", "and leaves the first run's values");

// the bookmark form: the same script behind javascript:, under a browser's bookmark length
const bm = fillBookmarklet(entries);
ok(bm.startsWith("javascript:") && bm.length < 65000, "the bookmark is one javascript: link a browser keeps", bm.length);
const p2 = await browser.newPage(); await p2.setContent(page); await p2.waitForTimeout(200);
await p2.evaluate(decodeURIComponent(bm.slice("javascript:".length)));
ok(await p2.$eval("#bn", e => e.value) === "Jade Garden LLC", "the bookmark fills the page the same way");
// a fill link from yesterday fills nothing and says where to get a fresh one
const p3 = await browser.newPage(); await p3.setContent(page); await p3.waitForTimeout(200);
await p3.evaluate(fillScript(entries, Date.now() - 13 * 3600e3));
ok(await p3.$eval("#bn", e => e.value) === "" && await p3.$eval("#placetta-fill", e => /expired/.test(e.textContent)), "after 12 hours a fill link fills nothing and says so");
await browser.close();

console.log(fails ? `\n${fails} failed` : "\ntest:fill: all passed");
process.exit(fails ? 1 : 0);
