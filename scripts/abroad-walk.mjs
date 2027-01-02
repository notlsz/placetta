#!/usr/bin/env node
/* npm run test:abroad: sign-up in Hong Kong, Macau, Shenzhen, Shanghai and Wuhan, and in two countries the registry
   holds nothing for, in a real browser.

   Why: on 2026-12-03 the four were made to work (docs/LESSONS.md, "nobody could start an account in Hong Kong, and
   Macau was Missouri") and checked by the walk's accounts, which call sign-up's own code. Nobody had typed the line
   into the first screen: it sits behind sign-in. The way past it without touching production is the preview build
   (VITE_PREVIEW=1, src/cloud/preview.ts): the whole app with its backend kept in the browser, where a new email and
   the code 123456 sign in. Nothing here reaches the live backend; a request that tries is a failure.

   What it does: builds the preview, serves it, and for each place, in English and in Chinese (Simplified for the
   mainland, Traditional for Hong Kong and Macau), at 375, 768 and 1280 wide: signs a new account up, types the line a
   person would ("Opening a restaurant in Hong Kong", "在澳門開奶茶店"), goes on to Home and to Licenses, and checks
     the first screen never asks for a US state and shows no error,
     Licenses names that place's own licences and nothing from the United States (no EIN, no Missouri),
     the place is said once, and the first application Home offers is not one handed in at a counter,
     no uncaught error, no console error, no blank page, nothing wider than the screen.
   A screenshot of the first screen, Home and Licenses is kept for every run.

   Options: --dir <folder>  serve an existing preview build (the folder that holds app/)   --out <dir>  screenshots
            (default abroad-out)   --only <text>  only the cases whose line or place has this text   --jobs 6
            --drawers  keep a screenshot of every licence's drawer, not only the first
   Playwright: set PLAYWRIGHT to its index.mjs if import("playwright") can't find it. */

import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, existsSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { exitWhenWritten } from "./exit-when-written.mjs";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; };
const ROOT = resolve(new URL("..", import.meta.url).pathname);
const OUT = resolve(opt("out", "abroad-out"));
const ONLY = opt("only", "");
const JOBS = Number(opt("jobs", "6"));
const DRAWERS = args.includes("--drawers");   // a screenshot of every licence's drawer, not only the first
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
  .catch(() => import("/home/claude/.npm-global/lib/node_modules/playwright/index.mjs"));

/* Each place: the line typed, the language of the screen, the licences its plan must name there (in that language) and
   how the place itself is written on the page. */
const CASES = [
  { place: "Hong Kong", lang: "en", line: "Opening a restaurant in Hong Kong", has: ["Business registration with the Inland Revenue Department", "Restaurant licence"], at: /Hong Kong/ },
  { place: "Hong Kong", lang: "zh", line: "我想在香港開火鍋店", has: ["商业登记", "食肆牌照"], at: /香港/ },
  // the licence follows the kind of business (2026-12-03: a bakery was given the restaurant licence, a bar no liquor licence)
  { place: "Hong Kong", lang: "en", line: "Bakery in Hong Kong", has: ["Bakery licence"], hasNot: ["Restaurant licence"], at: /Hong Kong/, widths: [375] },
  { place: "Hong Kong", lang: "zh", line: "在香港開酒吧", has: ["食肆牌照", "酒牌"], at: /香港/, widths: [1280] },
  { place: "Macau", lang: "en", line: "Milk tea shop in Macau", has: ["Business tax registration (Form M/1)", "Food and beverage establishment licence"], at: /Macau/ },
  { place: "Macau", lang: "zh", line: "在澳門開奶茶店", has: ["营业税开业申报", "饮食场所牌照"], at: /澳门/ },
  { place: "Shenzhen", lang: "en", line: "Coffee shop in Shenzhen", has: ["Company registration and business license", "Food business license", "Shenzhen's one-stop portal"], at: /Shenzhen/ },
  { place: "Shenzhen", lang: "zh", line: "在深圳开奶茶店", has: ["营业执照", "食品经营许可证", "深圳"], at: /深圳/ },
  { place: "Shanghai", lang: "en", line: "Restaurant in Shanghai", has: ["Company registration and business license", "Food business license", "Shanghai's one-stop portal"], at: /Shanghai/ },
  { place: "Shanghai", lang: "zh", line: "在上海开火锅店", has: ["营业执照", "食品经营许可证", "上海"], at: /上海/ },
  { place: "Wuhan", lang: "en", line: "Coffee shop in Wuhan", has: ["Company registration and business license", "Food business license", "Wuhan's one-stop portal"], at: /Wuhan/ },
  { place: "Wuhan", lang: "zh", line: "我想在武汉开火锅店", has: ["营业执照", "食品经营许可证", "武汉"], at: /武汉/ },
  // two countries the registry holds nothing for, standing for the rest of the world: the plan names the steps there,
  // claims none of them, and is never the United States' (until 2026-12-03 it was, with an IRS employer number)
  // since 2026-12-23 a step there may say what that government's own page says (src/world/facts.json), opened at the
  // sentence: that link, and no other, may be in its drawer; the plan still states no date and fills nothing
  { place: "Iceland", lang: "en", line: "Restaurant in Reykjavik, Iceland", has: ["Company or business registration", "Tax registration", "Food business licence or registration"], at: /Reykjavik|Iceland/, unread: "IS" },
  { place: "South Korea", lang: "zh", line: "在韩国首尔开奶茶店", has: ["公司或商业登记", "税务登记", "食品经营许可或登记"], at: /首尔|韩国|Seoul/, unread: "KR" },
].filter(c => !ONLY || c.line.includes(ONLY) || c.place.includes(ONLY));
const WIDTHS = [375, 768, 1280];
/** The government pages read for each country (src/world/facts.json: code, topic, ..., the page sixth), by country. */
const TOLD = {};
for (const r of JSON.parse(readFileSync(join(ROOT, "src/world/facts.json"), "utf8"))) (TOLD[r[0]] ??= new Set()).add(r[5].split("#")[0]);
/** Nothing from the United States belongs in a plan abroad. */
const NOT_HERE = /\bEIN\b|Employer Identification|Internal Revenue Service|Missouri|Secretary of State|seller's permit|sales tax|销售税|雇主识别号|密苏里/i;
/** The steps handed in at a counter in these four places: the owner's own (src/firstRun.ts whoFiles). */
const IN_PERSON = /Restaurant licence|食肆牌照|Company registration \(Commerce|公司登记（商业|Form M\/1|M\/1 表格/;
/** The first screen asking for what a US address has. */
const ASKS_STATE = /Add the city and state|请填写城市和州/;
const LIVE = /supabase\.co|placetta\.com\/(functions|rest|auth)/;

let dir = opt("dir", ""), made = "";
if (!dir) {
  made = dir = mkdtempSync(join(tmpdir(), "placetta-abroad-"));
  console.log("Building the preview app ...");
  const b = spawnSync("npx", ["vite", "build", "--outDir", join(dir, "app"), "--emptyOutDir", "--logLevel", "error"], { stdio: "inherit", cwd: ROOT, env: { ...process.env, VITE_PREVIEW: "1" } });
  if (b.status !== 0) { console.error("test:abroad: the preview build failed"); process.exit(1); }
}
dir = resolve(dir);
if (!existsSync(join(dir, "app", "index.html"))) { console.error(`test:abroad: no app/index.html in ${dir}`); process.exit(2); }
mkdirSync(OUT, { recursive: true });

const port = await new Promise(ok => { const s = createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => ok(p)); }); });
const server = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", dir], { stdio: "ignore" });
const cleanup = () => { server.kill(); if (made) rmSync(made, { recursive: true, force: true }); };
process.on("exit", cleanup);
const BASE = `http://127.0.0.1:${port}/app/`;
for (let i = 0; i < 50; i++) { try { if ((await fetch(BASE)).ok) break; } catch { /* not up yet */ } await new Promise(r => setTimeout(r, 100)); }

const browser = await chromium.launch();
let fails = 0, n = 0;
const rows = [];
/** One sign-up, start to Licenses: its line in the report. Two minutes at most, so one stuck page never holds the run. */
async function runCase(c, width) {
  const tag = `${c.place.toLowerCase().replace(/\s+/g, "-")}-${c.lang}-${width}`;
  const problems = [];
  const ctx = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : 800 }, reducedMotion: "reduce", locale: c.lang === "zh" ? "zh-CN" : "en-US" });
  await ctx.addInitScript(lang => { try { localStorage.setItem("placetta-lang", lang); localStorage.setItem("placetta-agent-lang", lang); localStorage.setItem("placetta-tour-1", "1"); } catch { /* blocked */ } }, c.lang);
  // the app is one page: any address under it is that page
  await ctx.route(u => u.href.startsWith(BASE), async route => {
    if (route.request().resourceType() !== "document") return route.continue();
    try { return await route.fulfill({ response: await route.fetch({ url: BASE }) }); } catch { return route.abort().catch(() => {}); }
  });
  await ctx.route(LIVE, route => { problems.push(`reached the live backend: ${route.request().url().slice(0, 100)}`); return route.abort(); });
  const p = await ctx.newPage();
  p.on("pageerror", e => problems.push(`page error: ${(e.message || String(e)).split("\n")[0].slice(0, 200)}`));
  p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) problems.push(`console: ${m.text().slice(0, 200)}`); });
  p.on("dialog", d => void d.dismiss().catch(() => {}));
  const appear = (sel, ms = 15000) => p.locator(sel).first().waitFor({ timeout: ms }).then(() => true, () => false);
  const shot = name => p.screenshot({ path: join(OUT, `${tag}-${name}.png`), fullPage: true }).catch(() => {});
  const wide = async where => { const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (over > 1) problems.push(`${where} is ${over}px wider than the screen`); };
  const deadline = new Promise((_, no) => setTimeout(() => no(new Error("not done after three minutes")), 180000));
  try { await Promise.race([deadline, (async () => {
    await p.goto(BASE);
    await appear("#gate-email, #onb-line, main.content");
    if (await p.locator("#gate-email").count()) {
      await p.fill("#gate-email", `abroad-${tag}@example.com`); await p.click("button[type=submit]");
      const code = p.getByText(/Email me a code instead|验证码/).first();
      await code.waitFor({ timeout: 15000 }).catch(() => {});
      await code.click().catch(() => {});
      if (await appear("#gate-code")) { await p.fill("#gate-code", "123456"); await p.click("button[type=submit]"); }
      // a new account's welcome (src/cloud/Paywall.tsx Verified)
      if (await appear("[data-verified] .sbtn", 6000)) await p.click("[data-verified] .sbtn");
    }
    if (!(await appear("#onb-line"))) throw new Error("the first screen never came");
    await p.fill("#onb-line", c.line);
    await p.locator("#onb-agree").check();
    await p.waitForTimeout(300);
    const first = await p.locator("form.onb").innerText().catch(() => "");
    // a place read on its own needs no state: the state box only shows when the place wasn't read
    if (await p.locator("form.onb select").filter({ visible: true }).count()) problems.push("the first screen shows a state box");
    await shot("1-line"); await wide("the first screen");
    await p.click("form.onb button[type=submit]");
    await p.waitForTimeout(400);
    const after = await p.locator("form.onb").innerText().catch(() => "");
    if (ASKS_STATE.test(first + after)) problems.push("the first screen asked for a city and state");
    // the yes-or-no questions answered "Not sure", the plan she builds, then the three answers skipped
    for (let i = 0; i < 10 && !(await p.locator("#onb-legal").count()) && !(await p.locator("main.content h1").count()); i++) {
      if (await p.locator("#onb-q").count()) { await p.locator(".onb-act3 .sbtn.line").click(); await p.waitForTimeout(250); }
      else if (await p.locator("[data-plan-next]").count()) { await shot("2-plan"); await wide("the plan as it builds");
        if (/Hong Kong, Hong Kong|Macau, Macau/.test(await p.locator("body").innerText())) problems.push("the plan says the place twice");
        // a plan in which nothing is confirmed states no opening date and offers confirming, not filling
        if (c.unread && /Opening [A-Z][a-z]{2} \d|预计开业|In about \d+ weeks|约 \d+ 周|Fill my first application|填写第一份申请/.test(await p.locator("body").innerText())) problems.push("a plan with nothing confirmed states an opening date or offers to fill an application"); await p.locator("[data-plan-next]").click(); await p.waitForTimeout(250); }
      else await p.waitForTimeout(400);
    }
    if (await p.locator("#onb-legal").count()) { await p.locator(".onb-skipall").click().catch(() => p.click("form.onb button[type=submit]")); }
    if (!(await appear("main.content h1", 20000))) throw new Error("Home never came after the first screen");
    await p.waitForTimeout(800);
    await shot("3-home"); await wide("Home");
    const home = await p.locator("body").innerText();
    if (!c.at.test(home)) problems.push("Home doesn't name the place");
    // the workspace is named for the business, not for the whole line ("澳门在澳門開奶茶店"). The store's picture (src/road/HomeRoom.tsx,
    // on Home since 2027-01-02) is read apart: the papers framed on its wall are the licences' own names, and Shenzhen's is
    // "在深圳企业开办平台一网通办", which the top of Home now begins with on a phone. What was typed may be nowhere on Home, the
    // picture's sign and papers too; and the top of Home outside the picture is read as it always was.
    const room = await p.locator(".dk-room").first().innerText().catch(() => "");
    const typed = c.line.replace(/^我想/, "");
    if (/在.{1,4}[开開]|Opening a /.test(home.replace(room, "").split("\n").slice(0, 12).join("\n")) || (/在.{1,4}[开開]|Opening a /.test(typed) && home.includes(typed)))
      problems.push("the workspace's name is the whole line, not the business");
    if (room && !home.includes(room)) problems.push("the store's picture on Home can't be told from the rest of Home's words");
    // the first application Home offers is one Odelia takes, never one handed in at a counter
    const firstApp = /(?:Fill your first application: |填写您的第一份申请：)([^\n]+)/.exec(home)?.[1] ?? "";
    if (IN_PERSON.test(firstApp)) problems.push(`Home's first application is an in-person step: "${firstApp}"`);
    if (c.unread && (firstApp || /Opening around|前后开业/.test(home) || !/Confirm your first step|核实您的第一步/.test(home))) problems.push("Home offers to fill an application, or states an opening date, for a plan with nothing confirmed");
    await p.goto(BASE + "permits");
    await appear("main.content h1", 15000);
    await p.waitForTimeout(800);
    await shot("4-licenses"); await wide("Licenses");
    const text = await p.locator("main").innerText();
    for (const h of c.has) if (!text.includes(h)) problems.push(`Licenses doesn't name "${h}"`);
    for (const h of c.hasNot ?? []) if (text.includes(h)) problems.push(`Licenses names "${h}", which this kind of business doesn't need`);
    const us = NOT_HERE.exec(home + "\n" + text);
    if (us) problems.push(`a US filing in the plan: "${us[0]}"`);
    if (/undefined|NaN|\[object Object\]/.test(text)) problems.push("Licenses shows undefined, NaN or [object Object]");
    if (!(await p.locator("#root").innerText()).trim()) problems.push("a blank page");
    // every licence opens: its drawer names an agency, links a government page with the sentence read there (a plan with
    // nothing confirmed links nothing and says so), asks for no US line, and fits the screen
    const rowSel = "main .lg-open, main button.row.arow";   // Licenses is one list (src/LicenseLedger.tsx) since 2026-12-09
    const nRows = await p.locator(rowSel).filter({ visible: true }).count();
    if (!nRows) problems.push("Licenses has no rows to open");
    for (let k = 0; k < nRows; k++) {
      const row = p.locator(rowSel).filter({ visible: true }).nth(k);
      const name = ((await row.innerText().catch(() => "")).split("\n")[0] || `row ${k + 1}`).slice(0, 60);
      await row.scrollIntoViewIfNeeded().catch(() => {});
      await row.click().catch(() => {});
      const dlg = p.locator("[role=dialog]").filter({ visible: true }).first();
      if (!(await dlg.waitFor({ timeout: 6000 }).then(() => true, () => false))) { problems.push(`"${name}" didn't open`); continue; }
      await p.waitForTimeout(350);
      const d = await dlg.innerText();
      if (k === 0) { await shot("5-drawer"); await wide("a licence's drawer"); }
      else if (DRAWERS) await shot(`5-drawer-${k + 1}`);
      if (/undefined|NaN|\[object Object\]/.test(d)) problems.push(`"${name}": its drawer shows undefined, NaN or [object Object]`);
      const usLine = /\bEIN\b|Federal tax ID|State of formation|Social Security (?:number|no\b)|\bSSN\b|ZIP code|联邦税号|成立州/.exec(d);
      if (usLine) problems.push(`"${name}": its drawer asks for a US line ("${usLine[0]}")`);
      // nothing abroad is filed by Odelia (no filing connection to these agencies): no drawer says she files it
      if (/fills and files it|Fill and file|填写并提交|填写和提交由 Odelia 完成|fills it and files it|填好表格并提交。/.test(d)) problems.push(`"${name}": its drawer says Odelia files it`);
      const links = await dlg.locator("a[href^=http]").evaluateAll(as => as.map(a => a.href));
      const gov = links.filter(h => /\.gov(\.[a-z]{2})?\/|\.gov(\.[a-z]{2})?$|gov\.hk|gov\.mo|gov\.cn|\.org\.hk/.test(h));
      // a plan with nothing confirmed links only a page of that country's government the library has read, at its sentence
      const stray = c.unread ? links.filter(h => !/placetta/.test(h) && !(TOLD[c.unread]?.has(h.split("#")[0]) && h.includes("#:~:text="))) : [];
      if (c.unread ? stray.length : !gov.length) problems.push(c.unread ? `"${name}": a plan with nothing confirmed links a page that isn't one read for ${c.place}, at its sentence (${stray[0]})` : `"${name}": its drawer links no government page`);
      await p.keyboard.press("Escape"); await p.waitForTimeout(250);
      if (await dlg.isVisible().catch(() => false)) { await p.locator("[role=dialog] button[aria-label]").first().click().catch(() => {}); await p.waitForTimeout(250); }
    }
  })()]);
  } catch (e) { problems.push((e.message || String(e)).split("\n")[0].slice(0, 200)); await shot("x-stopped"); }
  await ctx.close().catch(() => {});
  return { order: CASES.indexOf(c) * 10 + WIDTHS.indexOf(width) + 1, bad: problems.length > 0,
    row: `${problems.length ? "FAIL" : "ok  "} ${c.place.padEnd(10)} ${c.lang}  ${String(width).padStart(4)}  ${c.line}${problems.length ? "\n       " + [...new Set(problems)].join("\n       ") : ""}` };
}
// several at once (each is its own browser context, with its own account): 24 sign-ups in about four minutes
const todo = CASES.flatMap(c => (c.widths ?? WIDTHS).map(width => [c, width]));
const done = [];
await Promise.all(Array.from({ length: Math.min(JOBS, todo.length) }, async () => {
  for (let job = todo.shift(); job; job = todo.shift()) done.push(await runCase(job[0], job[1]));
}));
for (const d of done.sort((a, b) => a.order - b.order)) { n++; rows.push(d.row); if (d.bad) fails++; }
await browser.close();
console.log(rows.join("\n"));
console.log(`\ntest:abroad: ${n - fails} of ${n} sign-ups reached Home and Licenses with the place's own plan${fails ? `; ${fails} failed` : ""}. Screenshots: ${OUT}`);
exitWhenWritten(fails ? 1 : 0);
