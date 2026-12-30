#!/usr/bin/env node
/* npm run test:buy: every way in to a visitor's own plan, and from it to the pay page, walked in a real browser.

   Why (docs/LESSONS.md, 2026-12-24): the plan a visitor asked for on a guide, or through a link that carried their own
   words, opened as a password form, because the website handed over "San Jose" and the app reads "San Jose, CA"; so did
   the app opened with nothing. Each page passed its own tests. What was never walked is the way from one to the next.
   npm run test:pay (scripts/pay-walk.mjs) goes on from the pay page to an open workspace, with the real functions.

   What it holds:
     1. every way in ends on the plan, with no account and its price and "Have Odelia file them" on it, and that button
        opens the pay page on the same store: the free plan's own page (/plan) from the home page, a business's guide,
        a city's guide, a guide's form with a full address, with a neighborhood, a page in Japanese; counted in presses;
     2. a link that carries someone's words (/app/?line=: an AI assistant's answer, a partner's plan box, a message from
        us) and the app opened with nothing at all end on the plan too, never on a password form; what was said there is
        kept for the account that opens later;
     3. a mistyped email address is caught on every page that has a box for one, one tap puts it right, and an address that
        can't exist is never sent.
   The app is the preview build (VITE_PREVIEW=1: its backend stays in the browser). The website is site/, under
   vercel.json's Content-Security-Policy. Nothing leaves this machine.

   A page that asks for an address after something else is walked that far first (`office`, for /government).
   Before it: npm run beam && npm run site:check && npm run guides:build && npm run seo.
   --dir <folder>  an existing preview build (the folder that holds app/)   --out <folder>  keep a screenshot of each step
   --only <words>  only the visits whose name matches (a pattern) */
import { spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import { SIMPLE } from "../src/pricing.ts";

const args = process.argv.slice(2), opt = k => { const i = args.indexOf("--" + k); return i < 0 ? "" : args[i + 1]; };
const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site"), OUT = opt("out") && resolve(opt("out"));
if (OUT) mkdirSync(OUT, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
let dir = opt("dir") && resolve(opt("dir"));
if (!dir) {
  dir = mkdtempSync(join(tmpdir(), "buy-"));
  const b = spawnSync("npx", ["vite", "build", "--outDir", join(dir, "app"), "--emptyOutDir", "--logLevel", "error"], { stdio: "inherit", cwd: ROOT, env: { ...process.env, VITE_PREVIEW: "1" } });
  if (b.status !== 0) process.exit(1);
}
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".wasm": "application/wasm" };
const CSP = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8")).headers.find(h => h.source === "/((?!app/).*)").headers.find(h => h.key === "Content-Security-Policy").value
  // site/ keeps its small scripts inside the page; the build moves each to a file of its own (vite.config.ts), so only here may they run inline
  .replace("script-src 'self'", "script-src 'self' 'unsafe-inline'");
const server = createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, "http://x").pathname), app = u === "/app" || u.startsWith("/app/");
  // a page's name without .html, as the host serves it; the app's own files from the preview build, everything else from site/
  const at = [join(app ? dir : SITE, u), join(app ? dir : SITE, u + ".html"), join(app ? dir : SITE, u, "index.html"), ...(app ? [join(dir, "app/index.html")] : [join(dir, u)])].find(f => existsSync(f) && !statSync(f).isDirectory());
  if (!at) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(at)] || "application/octet-stream", ...(!app && at.endsWith(".html") ? { "content-security-policy": CSP } : {}) }); res.end(readFileSync(at));
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;
const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
let pass = 0, fail = 0;
const ok = (c, m, more = "") => { if (c) pass++; else fail++; if (!c || process.env.VERBOSE) console.log((c ? "ok   " : "FAIL ") + m + (c || !more ? "" : "  -> " + String(more).slice(0, 400))); };

/** A visitor on a phone or a laptop. What the page would send to Placetta's servers is answered here and kept. */
async function visitor(w, name, f) {
  if (opt("only") && !new RegExp(opt("only")).test(name)) return;
  const c = await b.newContext({ viewport: { width: w, height: w < 500 ? 844 : 860 }, reducedMotion: "reduce" }), p = await c.newPage(), errs = [], sent = { leads: [] };
  p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error" && /Content Security Policy|Refused to/.test(m.text())) errs.push(m.text()); });
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
  await p.route(u => !u.href.startsWith(BASE), async r => {
    const u = r.request().url(), body = () => { try { return r.request().postDataJSON(); } catch { return null; } };
    if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
    if (/\/rest\/v1\/plan_requests/.test(u)) { sent.leads.push(body()); return r.fulfill({ status: 201, headers: cors, body: "" }); }
    return r.abort();
  });
  let n = 0; const shot = async s => { if (OUT) await p.screenshot({ path: join(OUT, `${name.replace(/\W+/g, "-")}-${w}-${++n}-${s}.png`) }); };
  const open = async u => { await p.goto(BASE + u, { waitUntil: "load" }); await p.waitForTimeout(350); };
  try { await f(p, { sent, shot, open }); } catch (e) { ok(false, `${name} at ${w}: walked to the end`, e.message.split("\n")[0]); await shot("stopped"); }
  ok(!errs.length, `${name} at ${w}: no error on the page, and nothing its own security policy refuses`, errs[0]);
  await c.close();
}
/** Nothing past the right edge of the screen. */
const fits = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

/* 1. every way in ends on the plan, with its price and the pay page one press away, and no account asked for */
const plan = async (p, name, presses, most, want) => {
  await p.locator("[data-plan-build=done]").waitFor({ timeout: 15000 });
  const h = await p.locator("h1").first().innerText(), hint = await p.locator(".pv-hint").innerText();
  ok(want.test(h) && hint.includes(String(SIMPLE.planStoreMonthUsd)) && await p.locator("[data-plan-start]").isVisible() && presses <= most, `${name}: the plan for that place, with its price and the way to pay, in ${most} press${most === 1 ? "" : "es"} or fewer`, `${presses}: ${h} | ${hint}`);
  ok(await fits(p) <= 0, `${name}: the plan fits the screen`, await fits(p));
};
/** The free plan's own page (/plan, scripts/plan-page-test.mjs holds the rest of it): every filing, the price, the pay page. */
const page = async (p, name, presses, most, want, say = "") => {
  await p.locator(".pn-i").first().waitFor({ timeout: 15000 }); const h = await p.locator("[data-h]").evaluate(e => { const c = e.cloneNode(true); c.querySelectorAll("select").forEach(x => x.remove()); return c.textContent; }), offer = p.locator(".pn-offer");
  ok(want.test(h) && await p.locator(".pn-i").count() > 2 && (await offer.innerText()).includes(String(SIMPLE.planStoreMonthUsd)) && await offer.locator("[data-hire]").isVisible() && presses <= most && !(await p.locator("input[type=email], input[type=password]").count()), `${name}: the plan for that place, with its price and the way to pay, in ${most} press${most === 1 ? "" : "es"} or fewer`, `${presses}: ${h}`);
  if (say) ok(await p.locator("[data-name]").inputValue() === say, `${name}: with the name they typed on its sign`, await p.locator("[data-name]").inputValue()); ok(await fits(p) <= 0, `${name}: the plan fits the screen`, await fits(p));
};
const hire = async (p, name, store) => {
  await p.locator(".pn-offer [data-hire]").click(); await p.waitForURL(/\/start/, { timeout: 8000 }); const V = "[data-start]:visible "; await p.locator(V + ".st-row").first().waitFor({ timeout: 8000 }).catch(() => undefined);
  const h = await p.locator(V + "h1").innerText(); ok(store.test(h) && await p.locator(V + "[data-go]").count() === 1, `${name}: the pay page opens on that store`, h); ok(!/[?&](for|line|n)=/.test(p.url()), `${name}: what they typed stays out of the address`, p.url());
};
/** The app's plan, its first button: the pay page, with the same store on it. */
const toPay = async (p, name, store) => {
  await p.locator("[data-plan-start]").click(); await p.waitForURL(/\/start/, { timeout: 8000 }); const V = "[data-start]:visible ";
  await p.locator(V + ".st-row").first().waitFor({ timeout: 8000 }).catch(() => undefined);
  const h = await p.locator(V + "h1").innerText(); ok(store.test(h) && await p.locator(V + "[data-go]").count() === 1, `${name}: the pay page opens on that store`, h);
  ok(!/[?&](for|line)=/.test(p.url()), `${name}: what they typed stays out of the address`, p.url());
};
const line = async (p, s) => { await p.fill("#st-hero", s); await p.keyboard.press("Enter"); await p.waitForURL(/\/plan\?/, { timeout: 8000 }); };
const keep = async (p, who) => { await p.fill("[data-contact]", who); await p.locator("[data-keep] button[type=submit]").click(); await p.waitForTimeout(400); };
await visitor(390, "home, an email", async (p, { open, sent, shot }) => {
  await open("/"); await line(p, "Petal nail salon in Houston"); await page(p, "home, one line", 1, 1, /nail salon.*Houston/, "Petal nail salon"); await shot("plan"); await keep(p, "owner@shop.example");
  ok(sent.leads.length === 1 && sent.leads[0].email === "owner@shop.example" && sent.leads[0].company === "Petal nail salon", "home, someone who isn't ready: the team has their address and their store's name", JSON.stringify(sent.leads)); await hire(p, "home, one line", /nail salon, open in Houston/);
});
await visitor(1280, "home zh, WeChat", async (p, { open, sent, shot }) => {
  await open("/zh"); await line(p, "法拉盛 火锅店"); await page(p, "home in Chinese", 1, 1, /纽约.*火锅店/); await keep(p, "lin_hotpot88"); await shot("saved");
  ok(sent.leads.length === 1 && sent.leads[0].wechat === "lin_hotpot88", "home in Chinese, a WeChat ID: the team has it", JSON.stringify(sent.leads)); await hire(p, "home in Chinese", /火锅店开到/);
});
await visitor(390, "home, a Chinese keyboard's address", async (p, { open, sent }) => {
  await open("/zh"); await line(p, "洛杉矶 奶茶店"); await p.locator(".pn-i").first().waitFor({ timeout: 15000 }); await keep(p, "lin＠qq。com");
  ok(sent.leads.length === 1 && sent.leads[0].email === "lin@qq.com", "home, an address typed on a Chinese keyboard is saved as it was meant", JSON.stringify(sent.leads));
});
/* a business and a city with no ready list of ours together (a nail salon in Chicago), and a town that isn't one of ours: one
   press all the same, onto the app's own plan, never the same question again (docs/LESSONS.md, 2026-12-24) */
await visitor(390, "home, no ready list", async (p, { open, shot }) => {
  await open("/"); await p.fill("#st-hero", "nail salon in Chicago"); await p.keyboard.press("Enter"); await p.waitForURL(/\/app\//, { timeout: 8000 }); await plan(p, "a pair with no ready list", 1, 1, /Chicago, IL/); await shot("plan"); await toPay(p, "a pair with no ready list", /nail salon in Chicago, IL|nail salon, open in Chicago/i);
  await open("/"); await p.fill("#st-hero", "nail salon in Boise, ID"); await p.keyboard.press("Enter"); await p.waitForURL(/\/app\//, { timeout: 8000 }); await plan(p, "a town that isn't one of ours", 1, 1, /Boise, ID/); await shot("boise");
  await open("/plan?kind=nail-salon"); await p.fill("[data-find]", "Boise"); await p.locator("[data-none] a").click(); await p.waitForURL(/\/app\//, { timeout: 8000 }); await p.locator("[data-plan-ask], [data-plan-build=done]").first().waitFor({ timeout: 15000 }); await shot("boise-alone"); ok(!(await p.locator("#gate-email, #gate-pw").count()), "a town typed on the plan's own page: the app goes on from it, with no account");
});
await visitor(1280, "home zh, no ready list", async (p, { open, shot }) => { await open("/zh"); await p.fill("#st-hero", "芝加哥 美甲店"); await p.keyboard.press("Enter"); await p.waitForURL(/\/app\//, { timeout: 8000 }); await plan(p, "a pair with no ready list, in Chinese", 1, 1, /Chicago, IL|芝加哥/); await shot("plan"); });
await visitor(390, "a business's guide", async (p, { open, shot }) => {
  await open("/guides/houston/restaurant.html"); ok(!(await p.locator(".dock").isVisible()), "a guide's first screen: the floating button stays away while the page's own is there"); await shot("guide");
  await p.evaluate(() => scrollTo(0, 1600)); await p.waitForTimeout(350); ok(await p.locator(".dock").isVisible(), "and comes once the page's own has scrolled away");
  await p.click(".dock"); await page(p, "a business's guide", 1, 1, /restaurant.*Houston/); await hire(p, "a business's guide", /restaurant, open in Houston/);
});
await visitor(1280, "a business's guide zh", async (p, { open }) => { await open("/guides/zh/houston/hot-pot-restaurant.html"); await p.locator(".promise a[data-track=hero_plan]").click(); await page(p, "a business's guide in Chinese", 1, 1, /休斯顿.*火锅店/); await hire(p, "a business's guide in Chinese", /休斯顿/); });
await visitor(390, "a city's guide", async (p, { open, shot }) => {
  await open("/guides/san-jose/index.html"); await p.locator(".promise a[data-track=hero_plan]").click(); await p.getByText("What are you opening in San Jose?").waitFor({ timeout: 15000 }); await shot("ask");
  ok(!(await p.locator("[data-where]").isVisible()), "a city's guide: asked only what they are opening, never where again"); await p.locator('[data-k="restaurant"]').click(); await page(p, "a city's guide", 2, 2, /restaurant.*San Jose/); await hire(p, "a city's guide", /San Jose/);
});
await visitor(1280, "a guide's form, an address", async (p, { open, sent }) => {
  await open("/guides/san-jose/restaurant.html"); await p.fill("form[data-lead] [name=address]", "150 N First St, San Jose, CA 95113"); await p.click("form[data-lead] [type=submit]"); await plan(p, "a guide's form with a full address and no email", 1, 1, /San Jose, CA/);
  ok(!sent.leads.length, "and with no email given, no request is made in their name");
});
await visitor(390, "a guide's form, a neighborhood", async (p, { open, sent }) => {
  await open("/guides/houston/restaurant.html"); await p.fill("form[data-lead] [name=address]", "Midtown"); await p.fill("form[data-lead] [name=email]", "owner@shop.example"); await p.click("form[data-lead] [type=submit]"); await plan(p, "a guide's form with a neighborhood", 1, 1, /Houston, TX/);
  ok(sent.leads.length === 1 && /Midtown/.test(sent.leads[0].market), "and the team hears of it, with the neighborhood as typed", JSON.stringify(sent.leads));
});
await visitor(390, "a page in Japanese", async (p, { open }) => {
  await open("/guides/ja/beikoku-shohyo-toroku.html"); await p.evaluate(() => scrollTo(0, 900)); await p.waitForTimeout(350); await p.locator("a.dock").click(); await p.locator("[data-plan-ask]").waitFor({ timeout: 15000 });
  ok(await p.evaluate(() => localStorage.getItem("placetta-speak")) === "ja-JP", "a page in Japanese: the app opens in Japanese"); await p.fill("#ask-what", "bakery in Portland, OR"); await p.keyboard.press("Enter"); await plan(p, "a page about no place", 2, 2, /Portland, OR/);
});

/* 2. a link with someone's own words in it, and the app with none: the plan, before any account */
await visitor(390, "a link with their words", async (p, { open, shot }) => {
  await open("/app/?line=Bakery+in+Houston%2C+TX&ref=PARTNER1"); await plan(p, "a link with their words", 0, 0, /Houston, TX/); await shot("line");
  ok(!/line=/.test(p.url()), "a link with their words: the address is tidied", p.url());
  await open("/app/?line=" + encodeURIComponent("洛杉矶 餐厅")); await plan(p, "a newer link, in Chinese", 0, 0, /Los Angeles, CA|洛杉矶/);
});
await visitor(390, "a link in words of its own", async (p, { open, shot }) => {
  await open("/app/?line=" + encodeURIComponent("Boba shop in Tampa, FL")); await plan(p, "a boba shop", 0, 0, /Tampa, FL/);
  // their own store on the day it opens, over the list: the name goes up on the sign as it's typed, and on to the account
  await p.locator('.rd-ahead .rd-cam[data-day="opening"] .rd-sign').waitFor({ timeout: 15000 }); await p.fill(".rd-name", "Lucky Panda Tea"); await p.waitForTimeout(150); const sign = await p.locator(".rd-ahead .rd-cam").last().locator(".rd-sign").innerText(), kept = await p.evaluate(() => JSON.parse(localStorage.getItem("placetta-handoff") || "{}").company);
  ok(sign === "Lucky Panda Tea" && kept === sign && await fits(p) <= 0, "a boba shop: the name they type is on the sign over the door, and kept for the account", `${sign} | ${kept}`); await shot("sign"); await toPay(p, "a boba shop", /^Lucky Panda Tea, open in Tampa\.$/);   // the page they pay on is that store's, by the name they gave it
  await open("/app/?line=" + encodeURIComponent("Packaging factory in Fresno, CA")); await plan(p, "a business with no guide", 0, 0, /Fresno, CA/); ok(!(await p.locator(".rd-ahead").count()), "a factory: no picture of somebody else's shop"); await p.locator("[data-plan-start]").click(); await p.waitForURL(/\/start/);
  await p.waitForFunction(() => [...document.querySelectorAll("[data-start] [data-title]")].some(x => x.offsetParent && /Packaging factory in Fresno, CA/.test(x.textContent)), null, { timeout: 8000 }); ok(true, "a business with no guide, in a town with none: their own words are over the price");
});
/* in the seconds after a new version goes live, its page can be there before all of its parts are (docs/LESSONS.md, 2026-12-24) */
await visitor(390, "a part of the app that isn't there yet", async (p, { open, shot }) => {
  let first = 0, turned = 0; await p.route(/\/assets\/After-[^/]+\.js/, r => { first ||= Date.now(); if (Date.now() - first < 5000) { turned++; return r.fulfill({ status: 404, contentType: "text/html", body: "not found" }); } return r.fallback(); });
  await open("/app/?line=" + encodeURIComponent("Boba shop in Tampa, FL")); const waiting = await p.locator("[role=alert]").count(); await shot("waiting"); await plan(p, "a part that arrives late", 0, 0, /Tampa, FL/);
  ok(!waiting && turned >= 3 && !(await p.locator("[role=alert]").count()), "a part that takes five seconds to arrive: the page waits for it, opens on the plan, and never says it broke", `turned away ${turned} times`);
});
await visitor(390, "a part of the app that never comes", async (p, { open, shot }) => {
  await p.route(/\/assets\/After-[^/]+\.js/, r => r.fulfill({ status: 404, contentType: "text/html", body: "not found" }));
  await open("/app/?line=" + encodeURIComponent("Boba shop in Tampa, FL")); const said = await p.getByText("Something on this page broke").waitFor({ timeout: 40000 }).then(() => true, () => false); await shot("broke");
  ok(said, "a part that never comes: after half a minute it says so, with a way to reload, and doesn't reload for ever");
});
/* and the script the whole app starts from: none of the app is running then, so the page's own small guard does it (site/app-boot.js) */
const GONE = { status: 404, contentType: "text/html", body: "not found" }, ENTRY = /\/app\/assets\/index-[^/]+\.js/;
await visitor(390, "the app's own script isn't there yet", async (p, { open, shot }) => {
  let first = 0, turned = 0; await p.route(ENTRY, r => { first ||= Date.now(); if (Date.now() - first < 2500) { turned++; return r.fulfill(GONE); } return r.fallback(); });
  await open("/app/?line=" + encodeURIComponent("Boba shop in Tampa, FL")); await plan(p, "a script that arrives late", 0, 0, /Tampa, FL/); await shot("opened");
  ok(turned >= 2 && turned <= 4, "the app's script takes two and a half seconds to be there: the page opens on the plan by itself", `turned away ${turned} times`);
});
/* the host puts a counter of its own on every page, and the page's policy refuses it (docs/LESSONS.md, 2026-12-26) */
await visitor(390, "somebody else's script is refused", async (p, { open }) => {
  let pages = 0; p.on("framenavigated", f => { if (f === p.mainFrame()) pages++; });
  await p.route(/\/app\/(\?.*)?$/, async r => { const a = await r.fetch(); return r.fulfill({ response: a, body: (await a.text()).replace("</body>", '<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js/test"></script></body>') }); });
  await p.route(/static\.cloudflareinsights\.com/, r => r.abort("blockedbyclient"));
  await open("/app/"); await p.locator("[data-plan-first]").waitFor({ timeout: 15000 }); const first = pages; await p.locator("#gate-email").fill("someone@example.com"); await p.waitForTimeout(9000);
  ok(first === 1 && pages === 1 && await p.locator("#gate-email").inputValue() === "someone@example.com", "the host's own counter is refused: the app opens once, and what they typed is still there nine seconds later", `${pages} pages`);
});
for (const [w, speak, words, again] of [[320, "", /^This is taking longer than usual\.$/, "Try again"], [390, "zh-TW", /^比平常要久一些。$/, "重試"], [1280, "ar", /^يستغرق هذا/, "أعد المحاولة"]]) await visitor(w, `the app's own script never comes${speak && ", " + speak}`, async (p, { open, shot }) => {
  let turned = 0; await p.route(ENTRY, r => { turned++; return r.fulfill(GONE); }); if (speak) await p.addInitScript(x => localStorage.setItem("placetta-speak", x), speak);
  const box = q => p.evaluate(x => { const r = document.querySelector(x).getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, h: r.height }; }, q);
  await open("/app/"); const before = await box("#boot svg"); await p.locator("#boot button").waitFor({ timeout: 9000 }); const mark = await box("#boot svg"), b = await box("#boot button"); await shot("says-so");
  ok(words.test(await p.locator("#boot p").innerText()) && await p.locator("#boot button").innerText() === again && turned === 2, `${w}, ${speak || "en"}: from the second try on it says so, in the language they picked, with a button`, `${turned} | ${await p.locator("#boot").innerText()}`);
  ok(mark.x === before.x && mark.y === before.y && b.y > mark.y + mark.h && b.h >= 44 && b.x >= 0 && b.r <= w && await fits(p) <= 0, `${w}: under the mark, which stays where it was, and a thumb can press it`, JSON.stringify([before, mark, b]));
  await p.unroute(ENTRY); await p.locator("#boot button").click(); await p.locator("[data-plan-first]").waitFor({ timeout: 15000 }); ok(!(await p.locator("#boot").isVisible()), `${w}: pressed once the script is there, it opens the app, and the words are gone`);
});
await visitor(1280, "a link that only names a city", async (p, { open }) => {
  await open("/app/?line=Los+Angeles%2C+CA"); await p.locator("[data-plan-ask]").waitFor({ timeout: 15000 });
  ok(/Los Angeles/.test(await p.locator("h1").first().innerText()) && !(await p.locator("#ask-where").count()), "a link that only names a city: asked what, not where", await p.locator("h1").first().innerText());
  await p.locator(".chips.ex .chip").first().click(); await plan(p, "a link that only names a city", 1, 1, /Los Angeles, CA/);
});
await visitor(390, "the app with nothing said", async (p, { open, shot }) => {
  await open("/app/"); await p.locator("[data-plan-first]").waitFor({ timeout: 15000 }); await shot("signin"); await p.click("[data-plan-first]"); await p.locator("[data-plan-ask]").waitFor({ timeout: 15000 });
  await p.fill("#ask-what", "nail salon in Austin, TX"); await p.keyboard.press("Enter"); await plan(p, "the app with nothing said", 2, 2, /Austin, TX/);
  await p.locator("[data-plan-next]").click(); await p.locator("#gate-email").waitFor({ timeout: 8000 });
  ok(/nail salon in Austin, TX/i.test(await p.evaluate(() => JSON.parse(localStorage.getItem("placetta-handoff") || "{}").line || "")) && /Save your license plan/.test(await p.locator("h1").first().innerText()), "and saving it free keeps what they said for the workspace", await p.evaluate(() => localStorage.getItem("placetta-handoff")));
});

/* 3. a mistyped address, on every page that has a box for one: the site's own forms ask under the box (src/site/
   email-check.ts), the home page and the guides when the button is pressed (mailSlip), and each asks once */
{ const pages = [...readdirSync(SITE).filter(f => f.endsWith(".html")), "guides/index.html", "guides/houston/restaurant.html", "guides/zh/houston/index.html", "guides/ja/beikoku-shohyo-toroku.html"].filter(f => existsSync(join(SITE, f)));
  const scripts = f => [...readFileSync(join(SITE, f), "utf8").matchAll(/<(?:script|link)[^>]*(?:src|href)="([^"?]+\.js)/g)].map(([, u]) => join(SITE, u.startsWith("/") ? u : join(f, "..", u))).filter(existsSync).map(at => readFileSync(at, "utf8"));
  const how = f => { const js = scripts(f); return [js.some(x => x.includes("/email-check.js")), js.some(x => /mailSlip/.test(x))]; }, boxed = pages.filter(f => /type="?email/.test(readFileSync(join(SITE, f), "utf8")) || how(f)[1]);
  ok(boxed.length >= 7 && boxed.every(f => how(f).filter(Boolean).length === 1), `every page with an email box asks about a slip, one way only (${boxed.length} pages)`, boxed.filter(f => how(f).filter(Boolean).length !== 1).map(f => `${f} ${how(f)}`)); }
/* /government asks for an address once it has something to give: an office is found first, and its quote is behind the box */
/* since 2026-12-26 the three pages for offices, schools and nonprofits end in a letter with blanks: a name, a choice and an address */
const choose = async p => { await p.locator("article:not([hidden]) form.bk .bk-tray label").first().click(); };
const office = async p => { await p.fill("article:not([hidden]) [role=combobox]", "San Jose"); await p.locator("article:not([hidden]) [role=option]").first().waitFor({ timeout: 8000 }); await p.keyboard.press("Enter"); await p.locator("article:not([hidden]) form[data-gov-quick]").waitFor({ timeout: 8000 }); };
for (const w of [390, 1280]) for (const [u, form, extra, first] of [["/partners", "form[data-pt-form], form", {}], ["/sponsor", "form[data-sp-quick]", {}], ["/government", "form[data-gov-quick]", {}, office], ["/government", "form[data-gov-form]", { agency: "Test Office" }, choose], ["/universities", "form[data-uni-form]", { org: "Test College" }, choose], ["/nonprofits", "form[data-np-form]", { org: "Test Pantry" }, choose]]) await visitor(w, `a mistyped address on ${u}`, async (p, { open, sent, shot }) => {
  await open(u); if (first) await first(p); const f = p.locator(form).filter({ has: p.locator("input[type=email]") }).first(), box = f.locator("input[type=email]");
  if (!(await box.isVisible())) { ok(false, `${u} at ${w}: an email box in view`); return; }
  for (const [k, v] of Object.entries(extra)) await f.locator(`[name=${k}]`).fill(v);
  const before = p.url(), hint = p.locator(".em-fix"); await box.click();
  // the check is fetched when somebody steps into the box: it is waited for, not guessed at (a busy machine took longer than a quarter second)
  await p.waitForFunction(() => performance.getEntriesByType("resource").some(r => /\/email-check\.js/.test(r.name) && r.responseEnd > 0), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(250);
  await box.fill("jane@gmail.con"); await box.blur(); await hint.first().waitFor({ timeout: 2000 }).catch(() => {});
  ok(await hint.count() === 1 && /jane@gmail\.com/.test(await hint.innerText()), `${u} at ${w}: "gmail.con" is asked about under the box`, await hint.count());
  await shot("asked");
  const at = await p.evaluate(() => { const h = document.querySelector(".em-fix").getBoundingClientRect(), i = [...document.querySelectorAll("input[type=email]")].find(x => x.value).getBoundingClientRect(); return { below: h.top - i.bottom, over: document.documentElement.scrollWidth - innerWidth, tap: document.querySelector(".em-fix button").getBoundingClientRect().height }; });
  ok(at.below >= 4 && at.below <= 12 && at.over <= 0 && at.tap >= 24, `${u} at ${w}: right under it, on the screen`, JSON.stringify(at));
  await f.locator("[type=submit]").first().click(); await p.waitForTimeout(200);
  ok(!sent.leads.length && p.url() === before, `${u} at ${w}: an address that can't exist is never sent`, JSON.stringify(sent.leads));
  await hint.locator("button").click(); ok(await box.inputValue() === "jane@gmail.com" && !(await hint.count()), `${u} at ${w}: one tap puts it right`, await box.inputValue());
  await box.fill("＠"); await box.fill("lin＠qq。com"); await box.blur(); await p.waitForTimeout(80); ok(await box.inputValue() === "lin@qq.com" && !(await hint.count()), `${u} at ${w}: a Chinese keyboard's ＠ and 。 are put right without asking`, await box.inputValue());
});
for (const w of [390, 1280]) await visitor(w, "a slip on a guide", async (p, { open, sent, shot }) => {
  await open("/guides/houston/restaurant.html"); const f = p.locator("form[data-lead]"), go = f.locator("[type=submit]"); await f.locator("[name=address]").fill("12 Main St, Houston, TX"); await f.locator("[name=email]").fill("jane@gmail.con"); await go.click(); await p.waitForTimeout(250); await shot("asked");
  ok(!sent.leads.length && /\/guides\//.test(p.url()) && await p.locator(".cv-fix").count() === 1 && !(await p.locator(".em-fix").count()), `a slip on a guide at ${w}: asked about, once, before anything is sent`, JSON.stringify(sent.leads));
  await p.click(".cv-fix"); await plan(p, `a slip on a guide at ${w}`, 2, 2, /Houston, TX/); ok(sent.leads.length === 1 && sent.leads[0].email === "jane@gmail.com", `a slip on a guide at ${w}: one tap sends the right address`, JSON.stringify(sent.leads));
});
for (const w of [390, 1280]) await visitor(w, "a likely slip", async (p, { open, sent }) => {
  await open("/sponsor"); const f = p.locator("form[data-sp-quick]").first(), box = f.locator("input[type=email]"), go = f.locator("[type=submit]");
  await box.click(); await p.waitForTimeout(250); await box.fill("jane@gmial.com"); await go.click(); await p.waitForTimeout(800);
  ok(!sent.leads.length && await p.locator(".em-fix").count() === 1, `a likely slip at ${w}: asked about once before it goes`); await go.click(); await p.waitForTimeout(300);
  ok(sent.leads.length === 1 && sent.leads[0].email === "jane@gmial.com", `a likely slip at ${w}: sent as typed on the next press: it is theirs to say`, JSON.stringify(sent.leads));
  await box.click(); await box.fill("jane@gmail.com"); await go.click(); await p.waitForTimeout(300); ok(sent.leads.length === 2, `an address that reads right at ${w}: one press`, sent.leads.length);
});
await visitor(390, "signing in with a slip", async (p, { open, shot }) => {
  await open("/app/"); await p.locator("#gate-email").waitFor({ timeout: 15000 }); await p.fill("#gate-email", "jane@gmail.con"); await p.keyboard.press("Enter"); await p.waitForTimeout(200); await shot("asked");
  ok(await p.locator(".email-fix").count() === 1 && await p.locator("#gate-email").count() === 1, "signing in: asked before the password"); await p.locator(".email-fix button").click();
  ok(await p.inputValue("#gate-email") === "jane@gmail.com", "signing in: one tap puts it right"); await p.keyboard.press("Enter"); await p.click("button[type=submit]"); await p.locator("#gate-pw").waitFor({ timeout: 8000 });
  ok(/jane@gmail\.com/.test(await p.locator(".gate-id").innerText()), "and the password screen is for the right address", await p.locator(".gate-id").innerText());
});

await b.close(); server.close();
console.log(`${pass} checks passed${fail ? `, ${fail} failed` : ""}`);
process.exit(fail ? 1 : 0);
