#!/usr/bin/env node
/* npm run test:pay: a stranger pays for the store plan, from the website to an open workspace, in a browser, against
   Supabase's own auth server, every migration, the real functions and a Stripe on this machine that checks each request
   the way Stripe does and sends signed webhooks (scripts/e2e/stripe.ts). No money, no account anywhere.

   What it holds:
     from the homepage to Stripe is four screens, the free plan's own page among them; the pay page shows their own store; a press before the renewal
     box is ticked says so at the box and goes on once it is; the price at Stripe is src/pricing.ts's and the terms are
     kept with the payment; after paying, a password opens a workspace with the store in it and the plan on;
     in Chinese too, by the month, for two stores; paid from the app's own pay screen; by a wallet on the page itself;
     what they typed on the plan's own forms is in the account, when they asked for Odelia there; from a guide in one press; an address mistyped at Stripe is put right before an account is made on it; someone who has
     paid is never held at early access;
     leaving Stripe keeps what was chosen; a webhook that never came, a bank that sends the money later and a Stripe that
     doesn't answer each end well; a paid link opens one workspace, once; an account that already exists gets the plan
     there; a browser that has paid is shown the way in, not the price; a pay page left open for hours still pays;
     no screen is wider than its window, from 320 px up.

   --app <folder>  the app built for this stack (scripts/e2e/local.mjs buildApp); made here if absent
   --auth <folder> the auth server; fetched from ghcr.io if absent
   Needs the guides (npm run guides:build), deno, openssl, Postgres 15 or later and Playwright (PLAYWRIGHT). */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { authServer, buildApp, ROOT, serveBoth, startStack } from "./e2e/local.mjs";
import { MAX } from "./seo/start-page.mjs";
const args = process.argv.slice(2), opt = k => { const i = args.indexOf("--" + k); return i < 0 ? "" : args[i + 1]; }, only = opt("only");
const WORK = mkdtempSync(join(existsSync("/dev/shm") ? "/dev/shm" : tmpdir(), "pay-")), OUT = resolve(opt("out") || join(ROOT, "qa-out/pay-walk")); mkdirSync(OUT, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").then(m => m.default ?? m);
if (!existsSync(join(ROOT, "site/guides/plan/index.json"))) { console.error("Run npm run guides:build first: the pay page reads the guides' plans."); process.exit(2); }

let failed = 0, passed = 0; const ok = (n, v, why = "") => { if (v) passed++; else failed++; console.log(`${v ? "ok  " : "FAIL"}  ${n}${v || !why ? "" : `: ${String(why).replace(/\s+/g, " ").slice(0, 420)}`}`); return !!v; };
const auth = await authServer(opt("auth")), app = opt("app") ? resolve(opt("app")) : buildApp(join(WORK, "app"));
const { env, db, ask, stop } = await startStack({ auth, work: WORK, mode: "pay" }), { base, close } = serveBoth({ env, app });
const stripe = b => ask("/stripe", b ?? {});
const browser = await chromium.launch({ args: ["--no-proxy-server"] });

/** Stripe's own script, as far as the pay page uses it (docs.stripe.com, Express Checkout Element with a Checkout Session). */
const STRIPE_JS = `window.Stripe = pk => ({ initCheckoutElementsSdk: ({ clientSecret }) => {
  if (!/^pk_(live|test)_/.test(pk) || !/^cs_\\w+_secret_/.test(clientSecret)) throw new Error("bad key or secret");
  const id = clientSecret.replace(/_secret_.*$/, "");
  return { loadActions: async () => ({ type: "success", actions: { confirm: async ({ expressCheckoutConfirmEvent }) => {
      if (!expressCheckoutConfirmEvent) throw new Error("confirm needs its event");
      location.assign(await window.payByWallet(id)); return new Promise(() => {}); } } }),
    createExpressCheckoutElement: o => { const on = {}; return { on: (k, f) => { on[k] = f; }, mount: box => { const b = document.createElement("button"); b.type = "button"; b.id = "wallet"; b.textContent = "Pay with a wallet"; b.style.cssText = "width:100%;height:" + o.buttonHeight + "px";
      b.onclick = () => on.confirm({ expressPaymentType: "apple_pay" }); box.append(b); setTimeout(() => on.availablepaymentmethodschange({ paymentMethods: { applePay: true } }), 30); } }; } }; } });`;

let people = 0;   // each on an address of their own: the buy function lets one address ask 40 times a minute
async function person({ lang = "en", width = 390, wallet = false } = {}) {
  const ctx = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": `10.0.0.${++people}` }, viewport: { width, height: width < 700 ? 844 : 800 }, isMobile: width < 700, hasTouch: width < 700, locale: lang === "zh" ? "zh-CN" : "en-US", timezoneId: "America/Los_Angeles", reducedMotion: "reduce" });
  await ctx.addInitScript(l => { if (!localStorage.getItem("placetta-agent-lang")) { localStorage.setItem("placetta-agent-lang", l); localStorage.setItem("placetta-tour-1", "1"); } }, lang);
  await ctx.route(u => new URL(u).hostname !== "127.0.0.1", r => (wallet && r.request().url().startsWith("https://js.stripe.com/") ? r.fulfill({ contentType: "text/javascript", body: STRIPE_JS }) : r.abort()));
  if (wallet) await ctx.exposeFunction("payByWallet", async id => (await stripe({ pay: id, email: "wallet@example.com" })).to);
  const p = await ctx.newPage(); p.errors = []; p.screens = []; p.on("pageerror", e => p.errors.push(e.message));
  p.on("framenavigated", f => { if (f === p.mainFrame()) p.screens.push(new URL(f.url()).pathname); });
  return { ctx, p, end: async name => { ok(`${name}: no error on any page`, !p.errors.length, p.errors.join(" | ")); await ctx.close(); } };
}
const text = p => p.locator("body").innerText(), shot = (p, n) => p.screenshot({ path: join(OUT, n + ".png") });
const appear = (p, sel, ms = 20000) => p.locator(sel).first().waitFor({ timeout: ms }).then(() => true, () => false);
const V = "[data-start]:visible ", BAR = "[data-block]:not([hidden]) .st-bar.on";   // the page holds both languages; the one on the screen
const session = p => p.evaluate(() => { const k = Object.keys(localStorage).find(x => /-auth-token$/.test(x)); return k ? JSON.parse(localStorage.getItem(k)) : null; });
const last = async () => (await stripe()).sessions.at(-1);
/** The homepage's line opens the free plan's own page (/plan); its first button is the pay page with their store on it. */
async function fromHome(p, say, lang = "en") {
  await p.goto(base + (lang === "zh" ? "/zh" : "/")); await p.locator("#st-hero").fill(say); await p.locator("#st-hero").press("Enter");
  if (!(await appear(p, ".pn-i"))) return false;
  await p.locator(".pn-offer [data-hire]").click(); await p.waitForURL(/\/start/); return appear(p, V + ".st-row");
}
/** Tick the terms and press Pay: Stripe's page. */
async function toStripe(p) { await p.locator(V + "[data-tick]").check(); await p.locator(V + "[data-go]").click(); return p.waitForURL(/\/stripe\//, { timeout: 25000 }).then(() => true, () => false); }
async function payAt(p, email) { if (email) await p.fill("input[name=email]", email); await p.click("button[name=go]"); await p.waitForURL(/\/app\//); }
/** On the app's first screen after paying: a password, the Terms, the age question, then whatever opens. */
async function setPassword(p, password = "a-long-passphrase-9") {
  if (!(await appear(p, "#gate-pw", 25000))) return false;
  await p.fill("#gate-pw", password); if (await p.locator("#gate-agree").count()) await p.locator("#gate-agree").check(); await p.locator("form button[type=submit]").click();
  return inside(p);
}
async function inside(p, ms = 30000) {
  for (const end = Date.now() + ms; Date.now() < end; await p.waitForTimeout(250)) {
    if (await p.locator("#age-date").count()) { await p.fill("#age-date", "1990-04-12"); await p.locator("form button[type=submit]").click(); await p.waitForTimeout(400); }
    if (await p.locator("main.content h1").count()) return true;
  }
  return false;
}
const owned = async email => (await db(`select w.id, w.name, b.subscription_status status, b.subscription_plan plan, b.stores_bought bought, public.plan_paid(w.id) paid from auth.users u join public.workspace_members m on m.user_id = u.id join public.workspaces w on w.id = m.workspace_id left join public.billing b on b.workspace_id = w.id where u.email = '${email}' order by w.created_at`));
const wide = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

const WALKS = {
  async stranger() {   // on a phone, in English, from what they typed on the homepage
    const { p, end } = await person(), mail = "stranger@goldenox.example";
    ok("stranger: the homepage's plan offers to have it done, and the pay page shows that store", await fromHome(p, "Milk tea shop in Los Angeles"), (await text(p)).slice(0, 200));
    ok("stranger: the headline is their store's", /Your milk tea shop, open in Los Angeles\./.test(await p.locator(V + "h1").innerText()), await p.locator(V + "h1").innerText());
    ok("stranger: the price, what's due and the license fee are beside the button", /\$149/.test(await p.locator(V + "[data-pay]").innerText()) && await p.locator(V + "input[value=month]").isChecked() && /Due today\s*\$149/.test(await p.locator(V + "[data-pay]").innerText()) && /Plus each new license, from \$149/.test(await p.locator(V + "[data-pay]").innerText()));
    ok("stranger: on a phone, the price and Pay are at the thumb before any scroll", await p.locator(BAR).isVisible()); await shot(p, "1-start");
    const before = (await stripe()).sessions.length;
    await p.locator(BAR + " [data-bar-go]").click(); await p.waitForTimeout(400);
    ok("stranger: Pay before the terms are ticked goes nowhere and says why, at the box", (await stripe()).sessions.length === before && await p.locator(V + "[data-ask]").isVisible() && await p.evaluate(() => document.activeElement?.matches("[data-tick]") && document.activeElement.getBoundingClientRect().top > 0 && document.activeElement.getBoundingClientRect().bottom < innerHeight), (await text(p)).slice(0, 200)); await shot(p, "2-tick");
    await p.locator(V + "[data-tick]").check();
    ok("stranger: ticking it goes straight to Stripe", await p.waitForURL(/\/stripe\//, { timeout: 25000 }).then(() => true, () => false));
    const seen = [...new Set(p.screens.map(x => x.replace(/^\/stripe\/.*/, "Stripe").replace(/^about:blank$/, "")).filter(x => x && x !== "blank"))];
    ok(`stranger: from the homepage to Stripe is four screens (${seen.join(", ")})`, seen.length <= 4, seen.join());
    const s = await last(), li = Object.values(s.line_items ?? {});
    const asked = (await stripe()).asked.filter(x => x.path === "checkout/sessions" && x.method === "POST").at(-1).body;
    ok("stranger: Stripe is asked for one store at the approved monthly price", Object.values(asked.line_items).map(x => `${x.price} ${x.quantity}`).join() === "price_planMonthly 1" && asked.mode === "subscription", JSON.stringify(asked.line_items) + li.length);
    ok("stranger: Stripe's page carries Placetta's name, whatever the account behind it is called", asked.branding_settings?.display_name === "Placetta", JSON.stringify(asked.branding_settings));
    ok("stranger: the renewal terms and when they were agreed to are kept with the payment", /Renews every month/.test(s.metadata.renewal_terms) && Math.abs(Date.now() - Date.parse(s.metadata.renewal_consent)) < 120000, JSON.stringify(s.metadata));
    ok("stranger: Stripe's own page says the price of one store first", /\$149 a store/.test(await p.locator("#msg").innerText()), await p.locator("#msg").innerText());
    await payAt(p, mail);
    ok("stranger: after paying, the app knows who they are and what they're opening", await appear(p, "#gate-pw", 25000) && (await text(p)).includes(mail) && /Milk tea shop in Los Angeles, CA/.test(await text(p)), (await text(p)).slice(0, 400));
    ok("stranger: the payment's key is off the address", !/paid=|cs_/.test(p.url()), p.url());
    ok("stranger: a press with no password says so", await p.locator("form button[type=submit]").click().then(() => appear(p, "text=/at least 8 characters/i", 3000)));
    await p.fill("#gate-pw", "a-long-passphrase-9"); await p.locator("form button[type=submit]").click();
    ok("stranger: a press before the Terms are ticked says so at the box", await appear(p, ".terms-ask", 3000)); await shot(p, "3-password");
    const t = Date.now(); await p.locator("#gate-agree").check();
    ok("stranger: ticking them opens the workspace", await inside(p), (await text(p)).slice(0, 400)); console.log(`      ${((Date.now() - t) / 1000).toFixed(1)} seconds from the last tick to the open workspace`); await p.waitForTimeout(700); await shot(p, "4-workspace");
    const [w, more] = await owned(mail);
    ok("stranger: one workspace, named for the store, with the plan on", w && !more && w.paid === true && w.plan === "store_monthly" && w.status === "active" && /milk tea/i.test(w.name), JSON.stringify([w, more]));
    ok("stranger: the agreement to the Terms and the Filing Authorization are recorded", (await db(`select count(*)::int n from public.terms_acceptances where workspace_id = '${w.id}'`))[0].n >= 1 && !!(await db(`select state->'meta'->>'authorizedAt' a, authorized_at from public.workspaces where id = '${w.id}'`))[0].authorized_at);
    const got = (await ask("/mail")).filter(m => m.to.includes(mail));
    ok("stranger: one email came, with the way in and how to stop", got.filter(m => /store plan is paid/.test(m.subject)).length === 1 && /\/app\/\?paid=cs_/.test(got[0].text) && /Settings, Billing/.test(got[0].text), JSON.stringify(got.map(m => m.subject)));
    // the link in that email, opened again: the same workspace, nothing claimed twice
    await p.goto(/http\S+\/app\/\?paid=\S+/.exec(got[0].text)[0]); ok("stranger: their emailed link opens the same workspace again", await inside(p) && (await owned(mail)).length === 1, (await text(p)).slice(0, 200));
    await p.goto(base + "/start"); ok("stranger: the pay page is there for a next store", await appear(p, V + "[data-go]"));
    await end("stranger"); return { link: /http\S+\/app\/\?paid=\S+/.exec(got[0].text)[0] };
  },
  async chinese() {   // on a laptop, in Chinese: a town the reader didn't know until 2026-12-24, two stores, by the year
    const { p, end } = await person({ lang: "zh", width: 1280 }), mail = "li@harborcafe.example";
    ok("chinese: 泽西市 is read on the homepage and the pay page", await fromHome(p, "在泽西市开奶茶店", "zh") && /把奶茶店开到泽西市/.test(await p.locator(V + "h1").innerText()), (await text(p)).slice(0, 200));
    await p.locator(V + "input[value=year]").check(); await p.locator(V + '[data-step="1"]').click();
    ok("chinese: two stores by the year are $2,980 today, and the terms say so", (await p.locator(V + "[data-due]").innerText()) === "$2,980" && /2 家门店：每年 2,980 美元/.test(await p.locator(V + "[data-terms]").innerText()), await p.locator(V + "[data-pay]").innerText()); await shot(p, "5-chinese");
    ok("chinese: to Stripe", await toStripe(p)); const s = await last();
    ok("chinese: Stripe is asked for two, in Chinese", s.metadata.stores === "2" && s.metadata.interval === "year" && s.metadata.lang === "zh" && (await p.locator("#qty").innerText()) === "2" && /每家门店每年 1,490 美元/.test(await p.locator("#msg").innerText()), JSON.stringify(s.metadata));
    await payAt(p, mail); ok("chinese: a password opens the workspace", await setPassword(p), (await text(p)).slice(0, 400));
    const [w] = await owned(mail);
    ok("chinese: it's named for the shop, in Jersey City, with both stores paid", w?.paid === true && w.plan === "store" && w.bought === 2 && /奶茶店/.test(w.name) && !/市奶茶店$/.test(w.name.replace("泽西市", "")), JSON.stringify(w));
    ok("chinese: the email is in Chinese", /门店方案已付款/.test((await ask("/mail")).filter(m => m.to.includes(mail)).map(m => m.subject).join()));
    await p.waitForTimeout(1500); const sub = (await stripe()).subs.at(-1);
    ok("chinese: opening one store doesn't take the second off the plan", sub.items.data[0].quantity === 2, JSON.stringify(sub.items.data[0].quantity)); await end("chinese");
  },
  async headquarters() {   // a franchisor from /franchise: every store's invite in one press, a franchisee in before anything asks it to pay, then headquarters pays for all of them
    const h = await person({ width: 1280 }), hq = h.p, mail = "ops@moonleaf.example", list = { v: 1, at: Date.now(), brand: "Moonleaf", what: "Milk tea shops", mine: true, month: 7500, stores: [["Austin, TX", 2, 30.267, -97.743], ["Denver, CO", 1, 39.739, -104.99]] };
    // the map over it (src/HqNight.tsx): what it says of every store, as attributes, whether or not this machine can draw it
    const night = p => p.evaluate(() => { const n = document.querySelector(".hq-night"); return n ? [n.dataset.n, n.dataset.out, n.dataset.in, n.dataset.open].join("/") : ""; });
    const join = async (p, as) => { await p.fill("#gate-email", as); await p.locator("form button[type=submit]").click(); await appear(p, "#gate-pw"); await p.fill("#gate-pw", "a-long-passphrase-9"); if (await p.locator("#gate-agree").count()) await p.locator("#gate-agree").check(); await p.locator("form button[type=submit]").click(); };
    const until = async (p, sel) => { for (const end = Date.now() + 40000; Date.now() < end; await p.waitForTimeout(250)) {
      if (await p.locator(sel).count()) return true;
      if (await p.locator("#age-date").count()) { await p.fill("#age-date", "1990-04-12"); await p.locator("form button[type=submit]").click(); }
      else if (await p.locator("#onb-line").count()) { if (await p.locator("#onb-agree").count()) await p.locator("#onb-agree").check(); await p.click("form.onb button[type=submit]"); }
      else if (await p.locator("#onb-legal").count()) await p.locator(".onb-skipall").click().catch(() => p.click("form.onb button[type=submit]"));
      else if (await p.locator("#onb-q").count()) await p.locator(".onb-act3 .sbtn.line").click();
      else if (await p.locator("[data-plan-skip]").count()) await p.locator("[data-plan-skip]").first().click();
      await p.waitForTimeout(350); } return false; };
    await hq.goto(base + "/app/"); await hq.evaluate(l => localStorage.setItem("placetta-franchise", JSON.stringify(l)), list); await hq.goto(base + "/app/?start=franchise");
    ok("headquarters: the way in says what's inside", await appear(hq, "#gate-email") && /Create headquarters' account/.test(await text(hq)) && /Your 3 stores are waiting inside/.test(await text(hq)), (await text(hq)).slice(0, 200)); await shot(hq, "hq-1-in");
    await join(hq, mail);
    ok("headquarters: it opens on its own stores, never on What are you opening", await until(hq, "[data-brought=ready]") && /One link for each of your 3 stores/.test(await text(hq)) && !(await hq.locator("#onb-line").count()), (await text(hq)).slice(0, 300)); await hq.waitForTimeout(1500); await shot(hq, "hq-2-stores");
    ok("headquarters: each of them is on its map, waiting", await night(hq) === "3/3/0/0", await night(hq));
    await hq.locator(".hq-payer .lnk").click(); ok("headquarters: who pays is one line, turned around with a press", await appear(hq, ".hq-payer[data-payer=hq]") && /You pay for all of them, from \$25,000 a year, once the first store has joined/.test(await hq.locator(".hq-payer").innerText()), await hq.locator(".hq-payer").innerText()); await hq.locator("[data-brought=ready] .sbtn.ink").click();
    ok("headquarters: one press makes an invite a store", await appear(hq, "[data-brought=made]") && await hq.locator(".hq-links li").count() === 3 && await night(hq) === "3/3/0/0", (await text(hq)).slice(0, 300)); await shot(hq, "hq-3-made");
    const links = await hq.evaluate(() => JSON.parse(sessionStorage.getItem("placetta-hq-links")));
    const kept = await db(`select label, code_hash from public.hq_invites where hq_email = '${mail}' order by created_at`);
    ok("headquarters: each is its store's, and the server keeps none of the codes", kept.map(k => k.label).join("|") === "Austin, TX|Austin, TX 2|Denver, CO" && !links.some(l => kept.some(k => l.link.includes(k.code_hash))) && (await db(`select brand, bill_to from public.hq_plans where hq_email = '${mail}'`))[0].bill_to === "hq", JSON.stringify(kept));
    // the franchisee, on a phone: the store's own plan, then the brand before the price
    const store = async (link, as, name) => {
      const f = await person(), p = f.p; await p.goto(link.replace(/^https?:\/\/[^/]+/, base));
      ok(`headquarters: ${name}'s link opens on that store's plan, before any account`, await appear(p, "[data-plan-next], [data-plan-start]", 30000) && (await text(p)).includes(`licenses to open in ${name}`), (await text(p)).slice(0, 200));
      await p.locator("[data-plan-start], [data-plan-next]").first().click(); await appear(p, "#gate-email"); await join(p, as);
      ok(`headquarters: ${name} meets its brand's invite beside its plan`, await until(p, ".pay-brand[data-brand=invited]") && /Never your documents, logins, chats or staff/.test(await p.locator(".pay-brand").innerText()), (await text(p)).slice(0, 300));
      // what's written under each license stays under it: at 60 px a column "3 of 24 lines" ran into its neighbour (2027-01-01)
      const touch = await p.evaluate(() => { const l = [...document.querySelectorAll(".dk-sheet:not(.is-far)")].flatMap(s => [".dk-name > span", ".dk-st"].map(q => s.querySelector(q)).filter(e => e && e.getClientRects().length).map(e => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return { s, t: e.textContent, l: b.left, r: b.right, a: b.top, b: b.bottom }; })); return l.flatMap((x, i) => l.slice(i + 1).filter(y => x.s !== y.s && x.l < y.r - 1 && y.l < x.r - 1 && x.a < y.b - 1 && y.a < x.b - 1).map(y => `${x.t} / ${y.t}`)); });
      ok(`headquarters: ${name}: no license's words run into another's`, !touch.length, touch.slice(0, 3).join("; "));
      await p.locator(".pay-brand .sbtn.ink").click(); return f;
    };
    const f1 = await store(links[2].link, "denver@moonleaf-denver.example", "Denver, CO");
    ok("headquarters: joined, that owner is asked for nothing while headquarters hasn't paid", await appear(f1.p, ".pay-brand[data-brand=waiting]") && /Moonleaf pays for this store/.test(await text(f1.p)) && !(await f1.p.locator("[data-pay-start]").count()) && !/\$1[47]9/.test(await f1.p.locator(".pay").innerText()), await f1.p.locator(".pay").innerText()); await f1.p.locator(".pay-brand").scrollIntoViewIfNeeded(); await shot(f1.p, "hq-4-joined");
    await hq.goto(base + "/app/"); await appear(hq, ".hq-rollout input[type=checkbox]", 30000);
    ok("headquarters: it sees the store, and reads the whole year's price before it agrees", /Every store across 1 franchisee/.test(await text(hq)) && /one year at \$25,000 a year, for the 1 location/.test(await hq.locator(".hq-rollout").innerText()) && /Pay \$25,000 a year/.test(await hq.locator(".hq-rollout").innerText()), await hq.locator(".hq-rollout").innerText()); await shot(hq, "hq-5-price");
    ok("headquarters: the store that joined says so beside its link, and comes on over it", await night(hq) === "3/2/1/0" && /Joined/.test(await hq.locator(".hq-links").innerText()), `${await night(hq)} ${await hq.locator(".hq-night").innerText()}`);
    await hq.locator(".hq-do .sbtn.ink").click(); await hq.locator(".hq-do .sbtn", { hasText: "Done" }).click();
    ok("headquarters: done with the links, it's told how its stores stand, what came on since, and what waiting costs", /1 of 3 has joined\./.test(await hq.locator(".hq-night").innerText()) && /Since you were last here: Denver, CO joined\./.test(await hq.locator(".hq-night").innerText()) && /3 aren't open yet: \$22,500 a month in royalties that isn't arriving/.test(await hq.locator(".hq-night").innerText()), await hq.locator(".hq-night").innerText()); await hq.waitForTimeout(1200); await shot(hq, "hq-5-night");
    await hq.locator(".hq-rollout input[type=checkbox]").check(); await hq.locator(".hq-rollout .sg-form .sbtn.ink", { hasText: "Pay $25,000" }).click(); await hq.waitForURL(/\/stripe\//, { timeout: 25000 }).catch(() => {});
    ok("headquarters: Stripe's page asks for the same $25,000", (await hq.locator("#total").innerText()) === "$25,000", await text(hq)); await hq.click("button[name=go]"); await hq.waitForURL(/\/app\//);
    ok("headquarters: back from Stripe, it's paid, and nothing offers to pay again", await appear(hq, "text=/Paid, renews/") && !(await hq.locator(".sbtn", { hasText: "Pay $" }).count()), await hq.locator(".hq-rollout").innerText().catch(() => "")); await shot(hq, "hq-6-paid");
    await f1.p.locator(".pay-brand .sbtn.ink").click();
    ok("headquarters: the franchisee's store opens, without paying", await inside(f1.p) && (await owned("denver@moonleaf-denver.example"))[0].paid === true, (await text(f1.p)).slice(0, 300)); await shot(f1.p, "hq-7-open");
    const f2 = await store(links[0].link, "austin@moonleaf-austin.example", "Austin, TX");
    ok("headquarters: the next store to join is covered at once", await inside(f2.p) && (await owned("austin@moonleaf-austin.example"))[0].paid === true, (await text(f2.p)).slice(0, 300));
    await hq.goto(base + "/app/"); await hq.locator(".sbtn", { hasText: "Update the location count" }).click(); await appear(hq, "text=/Location count updated/");
    const sub = (await stripe()).subs.find(x => x.metadata.hq_email === mail), year = sub.items.data.reduce((n, i) => n + i.quantity * i.price.unit_amount, 0) / 100;
    ok("headquarters: two stores are still $25,000, because the minimum gives way as stores join", sub.items.data[0].quantity === 2 && year === 25000, JSON.stringify(sub.items.data.map(i => [i.quantity, i.price.unit_amount])));
    await hq.locator(".sbtn", { hasText: "Invoices, card or cancel" }).click(); await hq.waitForURL(/\/stripe\/portal/, { timeout: 15000 }).catch(() => {});
    ok("headquarters: and its own way to stop is one press", /\/stripe\/portal\?customer=cus_/.test(hq.url()), hq.url());
    await stripe({ cancel: (await stripe()).sessions.find(x => x.subscription === sub.id).id });
    ok("headquarters: when it ends, its stores are no longer covered", (await owned("denver@moonleaf-denver.example"))[0].paid === false, JSON.stringify(await owned("denver@moonleaf-denver.example")));
    await f1.end("headquarters, Denver"); await f2.end("headquarters, Austin"); await h.end("headquarters");
  },
  async leaves() {   // back from Stripe without paying, by its link and by the browser's Back
    const { p, end } = await person({ width: 1280 }); await fromHome(p, "Restaurant in New York City"); await p.locator(V + '[data-step="1"]').click(); await p.locator(V + '[data-step="1"]').click();
    ok("leaves: to Stripe", await toStripe(p)); await p.click("#back"); await p.waitForURL(/\/start/);
    ok("leaves: Stripe's back link keeps the store and says nothing was charged", await appear(p, V + ".st-row") && /Your restaurant, open in New York City/.test(await p.locator(V + "h1").innerText()) && (await p.locator(V + "[data-stores]").innerText()) === "3" && /Nothing was charged/.test(await p.locator(V + "[data-back]").innerText()), (await text(p)).slice(0, 300)); await shot(p, "6-back");
    ok("leaves: and asks for the terms again", !(await p.locator(V + "[data-tick]").isChecked()) && !/back=/.test(p.url()), p.url());
    ok("leaves: a second try goes to Stripe", await toStripe(p)); await p.goBack(); await appear(p, V + "[data-go]"); await p.waitForTimeout(300);
    ok("leaves: the browser's Back finds the button ready", await p.locator(V + "[data-go]").isEnabled() && /^Pay \$/.test(await p.locator(V + "[data-go]").innerText()), await p.locator(V + "[data-go]").innerText());
    ok("leaves: nothing was recorded", !(await db("select count(*)::int n from public.store_starts where line ilike '%restaurant%new york%'"))[0].n); await end("leaves");
  },
  async lost() {   // the webhook never comes: the payer arriving is enough
    await stripe({ set: { webhooks: "off" } });
    const { p, end } = await person(), mail = "lost@goldenox.example"; await fromHome(p, "Coffee shop in Seattle"); await toStripe(p); await payAt(p, mail);
    ok("lost webhook: the payer still sets a password and gets in, with the plan on", await setPassword(p) && (await owned(mail))[0]?.paid === true, (await text(p)).slice(0, 300)); await stripe({ set: { webhooks: "on" } }); await end("lost webhook");
  },
  async bank() {   // a bank debit: Stripe's checkout is complete, the money comes later
    await stripe({ set: { clears: "later" } });
    const { p, end } = await person(), mail = "bank@goldenox.example"; await fromHome(p, "Bakery in Houston"); await toStripe(p); await payAt(p, mail); const s = await last();
    ok("bank: until the money comes, no workspace is on the plan and the screen says it's on its way", await appear(p, "text=/bank is still sending/i", 25000), (await text(p)).slice(0, 400)); await shot(p, "7-bank");
    ok("bank: who they are and their store are known all the same", (await text(p)).includes(mail), (await text(p)).slice(0, 300));
    await p.fill("#gate-pw", "a-long-passphrase-9"); await p.locator("#gate-agree").check(); await p.locator("form button[type=submit]").click();
    for (let i = 0; i < 60 && !(await p.locator(".pay").count()); i++) { if (await p.locator("#age-date").count()) { await p.fill("#age-date", "1990-04-12"); await p.locator("form button[type=submit]").click(); } await p.waitForTimeout(300); }
    ok("bank: they wait on the pay screen, unpaid", await appear(p, ".pay") && (await owned(mail))[0]?.paid === false, (await text(p)).slice(0, 300));
    await stripe({ set: { clears: "now" }, clears: s.id });
    ok("bank: when it arrives, the workspace opens by itself", await inside(p, 45000) && (await owned(mail))[0]?.paid === true, (await text(p)).slice(0, 300)); await end("bank");
  },
  async twice(first) {   // the stranger's paid link in someone else's hands
    const { p, end } = await person({ width: 1280 }), mail = "someone.else@example.com"; await p.goto(first.link);
    ok("a used link: says the plan is open already, and doesn't say whose", await p.waitForTimeout(2500).then(async () => !(await text(p)).includes("stranger@goldenox.example")), (await text(p)).slice(0, 300));
    const s = await session(p); ok("a used link: signs no one in", !s);
    const r = await (await fetch(`http://127.0.0.1:24321/auth/v1/signup`, { method: "POST", headers: { apikey: env.anon, "content-type": "application/json" }, body: JSON.stringify({ email: mail, password: "a-long-passphrase-9" }) })).json();
    const call = (path, body) => fetch(`http://127.0.0.1:24321${path}`, { method: "POST", headers: { apikey: env.anon, authorization: `Bearer ${r.access_token}`, "content-type": "application/json" }, body: JSON.stringify(body) }).then(async x => ({ status: x.status, j: await x.json().catch(() => null) }));
    await call("/rest/v1/rpc/confirm_age", { p_adult: true }).catch(() => null);
    const w = await call("/rest/v1/rpc/create_workspace", { p_name: "Thief", p_state: {}, p_authorized: true }), ws = w.j?.id ?? w.j;
    const c = await call("/functions/v1/buy", { action: "claim", session_id: new URL(first.link).searchParams.get("paid"), workspace_id: typeof ws === "string" ? ws : "00000000-0000-4000-8000-000000000000" });
    ok("a used link: can't put the plan on another workspace", c.status >= 400 && !(await owned(mail)).some(x => x.paid), JSON.stringify(c)); await end("a used link");
  },
  async guide() {   // from a guide, in one press; and an address mistyped on Stripe's page
    const { p, end } = await person(); await p.goto(base + "/guides/san-jose/restaurant.html"); await p.locator(".promise a[data-track=hero_plan]").click();
    ok("guide: one press on a guide opens that store's plan, with no account", await appear(p, ".pn-i") && /\/plan\?kind=restaurant&city=san-jose$/.test(p.url()) && !(await p.locator("#gate-email, #gate-pw, input[type=email]").count()), p.url());
    await p.locator("[data-name]").fill("Harbor Bowl");   // what they call it, typed on the sign over the plan (src/site/plan.ts)
    await p.locator(".pn-offer [data-hire]").click(); await p.waitForURL(/\/start/); ok("guide: and its button opens the pay page on that store, by the name they gave it", await appear(p, V + ".st-row") && /^Harbor Bowl, open in San Jose\.$/.test(await p.locator(V + "h1").innerText()), await p.locator(V + "h1").innerText());
    ok("guide: to Stripe", await toStripe(p)); await payAt(p, "jane.typo@gmail.con");
    ok("guide: back from Stripe, the mistyped address is asked about before an account is made on it", await appear(p, "#gate-pw", 25000) && /Did you mean jane\.typo@gmail\.com/.test(await text(p)), (await text(p)).slice(0, 400)); await shot(p, "15-mistyped");
    await p.locator(".email-fix button").click(); ok("guide: one tap, a password, and the workspace opens on the right one", await setPassword(p) && (await owned("jane.typo@gmail.com"))[0]?.paid === true && !(await owned("jane.typo@gmail.con")).length, (await text(p)).slice(0, 300));
    ok("guide: and the workspace has the name they put on the sign, not one made from their words", (await owned("jane.typo@gmail.com"))[0]?.name === "Harbor Bowl", JSON.stringify(await owned("jane.typo@gmail.com")));
    ok("guide: Stripe is told the right one too, so the receipts and renewal notices arrive", (await stripe()).asked.some(x => x.method === "POST" && /^customers\//.test(x.path) && x.body.email === "jane.typo@gmail.com")); await end("guide");
  },
  async typed() {   // they filled in the plan's own forms, free, and asked Odelia to take it from there: nobody asks them twice
    const { p, end } = await person(), mail = "typed.once@goldenox.example", SAY = { made: "no", legal: "Lucky Leaf Tea", brand: "Lucky Leaf", who: "Mei Chen", street: "417 Juniper St", unit: "8", zip: "90012", phone: "2135550142", email: "mei@luckyleaf.example", from: "10:00", to: "21:00", space: "new", sqft: "1200", seats: "20", people: "6", owners: "1", abroad: "no", run: "owners", hs: "22 Oak Ave", hc: "Pasadena, CA 91101", agent: "owner" };
    await p.goto(base + "/plan?kind=milk-tea-shop&city=los-angeles&forms=1"); await appear(p, ".dk .dk-form");
    for (let i = 0; i < 12 && !(await p.locator(".dk[data-view=end]").count()); i++) {
      for (const done = new Set(); ;) { const k = await p.evaluate(d => [...document.querySelectorAll(".dk-form [data-k]")].map(e => e.dataset.k).find(x => !d.includes(x)), [...done]); if (!k) break; done.add(k); const v = SAY[k], el = p.locator(`.dk-form [data-k="${k}"]`); if (v) await ((await el.evaluate(e => e.tagName)) === "DIV" ? el.locator(`[data-v="${v}"]`).click() : el.fill(v)); }
      await p.locator(".dk-next").click(); await p.waitForTimeout(80);
    }
    await appear(p, ".dk-end [data-go]"); ok("typed: the button that hands them over says what goes with it", /She takes these answers/.test(await p.locator(".dk-say").innerText()) && !(await p.evaluate(() => localStorage.getItem("placetta-handoff"))), await p.locator(".dk-say").innerText());
    await p.locator(".dk-end [data-go]").click(); await p.waitForURL(/\/start/); ok("typed: the pay page has their store, by the name on its sign", await appear(p, V + ".st-row") && /^Lucky Leaf, open in Los Angeles\.$/.test(await p.locator(V + "h1").innerText()) && !/Mei|Juniper/.test(p.url()), await p.locator(V + "h1").innerText());
    await toStripe(p); await payAt(p, mail); ok("typed: paid, and in", await setPassword(p) && (await owned(mail))[0]?.paid === true, (await text(p)).slice(0, 300));
    const w = (await db(`select w.state from auth.users u join public.workspace_members m on m.user_id = u.id join public.workspaces w on w.id = m.workspace_id where u.email = '${mail}'`))[0]?.state ?? {}, fact = re => (w.facts ?? []).find(f => re.test(f.label.en))?.value.en, on = id => (w.apps ?? []).find(a => a.official === id)?.fields?.map(f => f.value).join(" | ") ?? "";
    ok("typed: the company, its owner, the address, the phone and the hours are the account's from the start", fact(/^Planned company name$/) === "Lucky Leaf Tea LLC" && fact(/^Owner$/) === "Mei Chen" && fact(/^Storefront$/) === "417 Juniper St, Suite 8, Los Angeles, CA 90012" && fact(/^Business phone$/) === "(213) 555-0142" && /10:00 AM to 9:00 PM/.test(fact(/^Hours$/) ?? "") && fact(/^Floor area$/) === "1200 sq ft", JSON.stringify((w.facts ?? []).map(f => [f.label.en, f.value.en])));
    // (the EIN form takes the company's name once the state has formed it; the paper that forms it has it now)
    ok("typed: and on the forms already", ["Lucky Leaf Tea LLC", "Mei Chen", "417 Juniper St, Suite 8"].every(x => on("ca-llc-1").includes(x)) && ["Mei Chen", "417 Juniper St, Suite 8", "Los Angeles County, CA"].every(x => on("irs-ss4").includes(x)), `${on("ca-llc-1")} // ${on("irs-ss4")}`); ok("typed: what waited in the browser is gone", !(await p.evaluate(() => localStorage.getItem("placetta-handoff")))); await shot(p, "16-typed-once"); await end("typed once");
  },
  async held() {   // early access is on: whoever hasn't paid waits, and whoever has doesn't
    await db("update public.app_settings set early_access = true where id returning 1");
    try {
      const { p, end } = await person(); await p.goto(base + "/start?kind=coffee-shop&city=seattle"); await appear(p, V + ".st-row"); await toStripe(p); await payAt(p, "early.payer@goldenox.example");
      ok("early access: someone who paid is let in, with their plan on", await setPassword(p) && (await owned("early.payer@goldenox.example"))[0]?.paid === true, (await text(p)).slice(0, 300)); await end("early access, paid");
      const q = await person(); await q.p.goto(base + "/app/?account=1"); await q.p.fill("#gate-email", "early.free@goldenox.example"); await q.p.locator("form button[type=submit]").first().click(); await appear(q.p, "#gate-pw");
      await q.p.getByRole("button", { name: "Create an account", exact: true }).click(); await q.p.fill("#gate-pw", "a-long-passphrase-9"); await q.p.locator("#gate-agree").check(); await q.p.locator("form button[type=submit]").click();
      for (let i = 0; i < 40 && !/early access/i.test(await text(q.p)); i++) { if (await q.p.locator("#age-date").count()) { await q.p.fill("#age-date", "1990-04-12"); await q.p.locator("form button[type=submit]").click(); } else if (await q.p.locator("[data-verified] .sbtn").count()) await q.p.locator("[data-verified] .sbtn").first().click(); await q.p.waitForTimeout(400); }
      ok("early access: someone who hasn't is asked for a code", /early access/i.test(await text(q.p)) && !(await owned("early.free@goldenox.example")).length, (await text(q.p)).slice(0, 300)); await q.end("early access, not paid");
    } finally { await db("update public.app_settings set early_access = false where id returning 1"); }
  },
  async exists() {   // they already have an account, with a workspace and no plan
    const mail = "early.owner@goldenox.example", { p, end } = await person({ width: 1280 });
    await onboardFree(p, mail); ok("existing account: a free workspace, on the pay screen", (await owned(mail))[0]?.paid === false && await appear(p, ".pay"), (await text(p)).slice(0, 300));
    ok("in the app, on a laptop: what it costs and Start are beside the plan, on the first screen", await p.evaluate(() => { const c = document.querySelector(".pay").getBoundingClientRect(), t = document.querySelector(".pv h1").getBoundingClientRect(), g = document.querySelector("[data-pay-start]").getBoundingClientRect(), h = document.querySelector("#pay-h").getBoundingClientRect(); return c.left > t.right - 40 && g.bottom < innerHeight && Math.abs(h.top - t.top) < 6 && !document.querySelector(".pay-bar"); }), JSON.stringify(await p.evaluate(() => ["#pay-h", ".pv h1", "[data-pay-start]"].map(q => { const b = document.querySelector(q).getBoundingClientRect(); return [q, Math.round(b.top), Math.round(b.bottom)]; })))); await shot(p, "13-app-1280");
    await p.setViewportSize({ width: 1366, height: 657 }); await p.waitForTimeout(300); const reach = await p.locator(".pay-bar").isVisible(); await shot(p, "13-app-short"); await p.mouse.wheel(0, 420); await p.waitForTimeout(400);
    ok("in the app, in a short window: the price bar until Start is on the screen, then Start", reach && await p.evaluate(() => { const g = document.querySelector("[data-pay-start]").getBoundingClientRect(); return g.top > 0 && g.bottom < innerHeight; }));
    for (const width of [320, 375, 768, 1080, 1600]) { await p.setViewportSize({ width, height: 800 }); await p.waitForTimeout(200); const over = await wide(p); ok(`in the app: the pay screen fits ${width} px`, over <= 0, `${over} px over`); if (width === 768) await shot(p, "14-app-768"); }
    await end("existing account, first visit");
    const again = await person(); await fromHome(again.p, "Coffee shop in Austin"); await toStripe(again.p); await payAt(again.p, mail); await appear(again.p, "#gate-pw", 25000);
    await again.p.fill("#gate-pw", "a-long-passphrase-9"); if (await again.p.locator("#gate-agree").count()) await again.p.locator("#gate-agree").check(); await again.p.locator("form button[type=submit]").click();
    ok("existing account: told to sign in instead", await appear(again.p, "text=/already have an account with this email/i"), (await text(again.p)).slice(0, 300)); await again.p.fill("#gate-pw", "a-long-passphrase-9"); await again.p.locator("form button[type=submit]").click();
    ok("existing account: the plan goes on the workspace they had", await inside(again.p) && (await owned(mail)).length === 1 && (await owned(mail))[0].paid === true, JSON.stringify(await owned(mail)) + (await text(again.p)).slice(0, 200)); await again.end("existing account");
  },
  async paidhere() {   // paid, then back to the website before opening the workspace
    const { p, end } = await person(); await fromHome(p, "Dessert shop in Boston"); await toStripe(p); await payAt(p, "sweet@goldenox.example"); await appear(p, "#gate-pw", 25000); await p.goto(base + "/start?kind=dessert-shop&city=boston"); await p.waitForTimeout(500);
    ok("paid already: the pay page shows the way in, not the price", await p.locator(V + "[data-paid]").isVisible() && !(await p.locator(V + "[data-pay]").isVisible()) && !(await p.locator(BAR).count()), (await text(p)).slice(0, 200)); await shot(p, "8-paid-already");
    await p.locator(V + "[data-open]").click(); ok("paid already: and it opens", await setPassword(p) && (await owned("sweet@goldenox.example"))[0]?.paid === true, (await text(p)).slice(0, 300)); await end("paid already");
  },
  async canceled() {   // paid, then canceled at Stripe before it was ever opened
    const { p, end } = await person(); await fromHome(p, "Toy store in Chicago"); await toStripe(p); await payAt(p, "gone@goldenox.example"); await appear(p, "#gate-pw", 25000); await stripe({ cancel: (await last()).id });
    await p.fill("#gate-pw", "a-long-passphrase-9"); await p.locator("#gate-agree").check(); await p.locator("form button[type=submit]").click(); for (let i = 0; i < 30 && !(await p.locator(".pay, #onb-line, main.content h1").count()); i++) { if (await p.locator("#age-date").count()) { await p.fill("#age-date", "1990-04-12"); await p.locator("form button[type=submit]").click(); } await p.waitForTimeout(400); }
    ok("canceled: a plan canceled before it was opened turns nothing on", !(await owned("gone@goldenox.example")).some(x => x.paid) && !(await p.locator("main.content h1").count()), (await text(p)).slice(0, 300)); await end("canceled");
  },
  async down() {   // Stripe isn't answering
    const { p, end } = await person(); await fromHome(p, "Grocery store in Atlanta"); await stripe({ set: { down: true } }); await p.locator(V + "[data-tick]").check(); await p.locator(V + "[data-go]").click();
    ok("Stripe down: says nothing was charged, and the button works again", await appear(p, V + ".st-status.bad") && /Nothing was charged/.test(await p.locator(V + "[data-status]").innerText()) && await p.locator(V + "[data-go]").isEnabled(), (await text(p)).slice(0, 200)); await shot(p, "9-down");
    ok("Stripe down: our server said so itself, so no other way is offered (it asks the same Stripe)", !(await p.locator(V + "[data-other]").isVisible()));
    await stripe({ set: { down: false } }); await p.locator(V + "[data-go]").click(); ok("Stripe down: the next press works", await p.waitForURL(/\/stripe\//, { timeout: 25000 }).then(() => true, () => false)); await end("Stripe down");
  },
  /* Our own payment function isn't there: the website goes live minutes after a push and the functions wait for CI, about 40
     minutes (deploy-functions.yml), or it can't be reached. The account and the app's pay screen don't need it. */
  async nofunction() {
    const { p, end } = await person(); await p.route("**/functions/v1/buy", r => r.fulfill({ status: 404, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: JSON.stringify({ code: "NOT_FOUND", message: "Requested function was not found" }) }));
    await fromHome(p, "Grocery store in Atlanta"); ok("no function: nothing is offered before it's needed", !(await p.locator(V + "[data-other]").isVisible())); await p.locator(V + "[data-tick]").check(); await p.locator(V + "[data-go]").click();
    ok("no function: says nothing was charged, and offers the account instead", await appear(p, V + "[data-other] a") && /Nothing was charged/.test(await p.locator(V + "[data-status]").innerText()), (await text(p)).slice(0, 200)); await shot(p, "9-no-function");
    await p.locator(V + "[data-other] a").click();
    ok("no function: the app opens on making the account, not on the plan that led back here", await appear(p, "#gate-email, #gate-pw") && !(await p.locator("[data-plan-next]").count()), (await text(p)).slice(0, 300)); await shot(p, "9-no-function-account");
    ok("no function: and says they pay inside, not that it's free", /Create your account/.test(await text(p)) && /You pay once you're in/.test(await text(p)) && !/no card/i.test(await text(p)), (await text(p)).slice(0, 300));
    await onboardFree(p, "other@goldenox.example", true);
    ok("no function: their store is made without asking for it again, and the pay screen opens", await appear(p, ".pay", 25000) && !p.askedStore && /Atlanta/.test((await owned("other@goldenox.example"))[0]?.name ?? ""), (await text(p)).slice(0, 300) + JSON.stringify(await owned("other@goldenox.example")));
    await p.locator(".pay-agree input").check(); await p.locator("[data-pay-start]").click();
    ok("no function: and Stripe opens from there", await p.waitForURL(/\/stripe\//, { timeout: 25000 }).then(() => true, () => false), (await text(p)).slice(0, 300)); await end("no function");
  },
  async wallet() {   // Apple Pay, Google Pay or Link, on the page itself
    const { p, end } = await person({ wallet: true }); await fromHome(p, "Hair salon in San Diego"); await p.waitForTimeout(900);
    ok("wallet: not offered before the terms are ticked", !(await p.locator("#wallet").count())); await p.locator(V + "input[value=year]").check(); await p.locator(V + "[data-tick]").check();
    ok("wallet: offered once they are, without moving the Pay button", await appear(p, V + "[data-wallets] #wallet") && await p.evaluate(() => { const r = [...document.querySelectorAll("[data-start]")].find(x => x.offsetParent); return r.querySelector("[data-go]").getBoundingClientRect().bottom <= r.querySelector("[data-wallets]").getBoundingClientRect().top; })); await shot(p, "10-wallet");
    await p.locator("#wallet").click(); await p.waitForURL(/\/app\//); ok("wallet: one tap pays, and a password opens the workspace", await setPassword(p) && (await owned("wallet@example.com"))[0]?.paid === true, (await text(p)).slice(0, 300));
    ok("wallet: the same price and terms as the button's", (await last()).metadata.via === "express" && /Renews every year/.test((await last()).metadata.renewal_terms)); await end("wallet");
  },
  async inapp() {   // the app's own pay screen, reached through the free plan, on a phone; left open for hours
    const { p, end } = await person(), mail = "free.first@goldenox.example"; await p.clock.install(); p.fake = true; await onboardFree(p, mail);
    ok("in the app: the price and Start are on the first screen, on Monthly as on the website", await p.locator(".pay-bar").isVisible() && /\$149 a store a month/.test(await p.locator(".pay-bar").innerText()), (await text(p)).slice(0, 200)); await shot(p, "11-app-pay");
    const before = (await stripe()).sessions.length; await p.locator("[data-pay-bar]").click(); await p.clock.runFor(1200); await p.locator("[data-pay-start]").click();
    ok("in the app: Start before the box is ticked says so at the box and sends nothing", await appear(p, "#pay-ask", 4000) && (await stripe()).sessions.length === before); await shot(p, "12-app-tick");
    await p.clock.fastForward("02:30:00"); await p.locator(".pay-agree input").check();
    ok("in the app: hours later, ticking it still goes to Stripe", await p.waitForURL(/\/stripe\//, { timeout: 30000 }).then(() => true, () => false), (await text(p)).slice(-400)); await p.click("button[name=go]"); await p.waitForURL(/\/app\//);
    for (let i = 0; i < 40 && !(await p.locator("main.content h1").count()); i++) { await p.clock.runFor(3000).catch(() => {}); await p.waitForTimeout(250); }
    ok("in the app: back from Stripe, the workspace opens on the plan", !!(await p.locator("main.content h1").count()) && (await owned(mail))[0]?.paid === true, (await text(p)).slice(0, 300)); await end("in the app");
  },
  async page() {   // the page by itself: links that name a store, its limits, and its width
    const { p, end } = await person({ width: 1280 });
    await p.goto(base + "/start?for=hot%20pot%20restaurant%20in%20houston&stores=10&billing=month"); await appear(p, V + ".st-row");
    ok("the page: a link in a chat opens on the store it names", /Your hot pot restaurant, open in Houston/.test(await p.locator(V + "h1").innerText()) && (await p.locator(V + "[data-due]").innerText()) === "$1,490", await p.locator(V + "h1").innerText());
    ok("the page: at ten stores every new license is included", /Every new license is included\./.test(await p.locator(V + "[data-plus]").innerText()));
    for (let i = 0; i < 45; i++) await p.locator(V + '[data-step="1"]').click({ force: true }).catch(() => {});
    ok(`the page: stops at ${MAX} stores, as the server does`, (await p.locator(V + "[data-stores]").innerText()) === String(MAX) && new RegExp(`MAX_STORES = ${MAX};`).test(readFileSync(join(ROOT, "supabase/functions/buy/logic.ts"), "utf8")));
    // the same line goes with a plan kept for later (/plan's own form) and with the payment
    for (const [say, want] of [["milk tea shop in tampa", "milk tea shop in tampa, FL"], ["Milk tea shop in Los Angeles, CA 90012, 20 seats", "Milk tea shop in Los Angeles, CA 90012, 20 seats"], ["boba in nyc", "Milk tea shop in New York City, NY"], ["Restaurant in Toronto", "Restaurant in Toronto, Canada"]]) {
      await p.goto(base + "/"); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.locator("#st-hero").fill(say); await p.locator("#st-hero").press("Enter"); await appear(p, ".pn-i");
      await p.fill("[data-contact]", "line@goldenox.example"); await p.locator("[data-keep] button[type=submit]").click(); await p.waitForFunction(() => localStorage.getItem("placetta-handoff")); const home = await p.evaluate(() => JSON.parse(localStorage.getItem("placetta-handoff")).line);
      await p.evaluate(() => localStorage.clear()); await p.goto(base + "/"); await p.locator("#st-hero").fill(say); await p.locator("#st-hero").press("Enter"); await appear(p, ".pn-i"); await p.locator(".pn-offer [data-hire]").click(); await p.waitForURL(/\/start/); await appear(p, V + ".st-row"); await p.locator(V + "[data-tick]").check(); await p.locator(V + "[data-go]").click(); await p.waitForURL(/\/stripe\//); const paid = (await last()).metadata.line;
      ok(`the page: "${say}" is kept as "${want}", on both`, home === want && paid === want, JSON.stringify({ home, paid }));
    }
    for (const [width, height] of [[375, 667], [768, 1024], [1280, 620], [1366, 657], [1440, 789], [1920, 950]]) {   // Pay is on the screen, or its bar is, wherever they are
      await p.setViewportSize({ width, height }); await p.goto(base + "/start?kind=milk-tea-shop&city=los-angeles&lang=en"); await appear(p, V + ".st-row"); const seen = [];
      for (let y = 0; y <= 900; y += 300) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(350); seen.push(await p.evaluate(() => { const r = [...document.querySelectorAll("[data-start]")].find(x => x.offsetParent), g = r.querySelector("[data-go]").getBoundingClientRect(); return (g.top >= 58 && g.bottom <= innerHeight + 6) || r.parentElement.querySelector("[data-bar]").classList.contains("on"); })); }
      ok(`the page: Pay is within reach at every scroll, ${width} by ${height}`, seen.every(Boolean), seen.join());
    }
    for (const width of [320, 375, 768, 1000, 1280, 1600]) for (const lang of ["en", "zh"]) { await p.setViewportSize({ width, height: 800 }); await p.goto(`${base}/start?kind=importer-ecommerce&city=san-pedro-garza-garcia&lang=${lang}`); await appear(p, V + "[data-go]"); await p.waitForTimeout(250); const over = await wide(p); ok(`the page: fits ${width} px in ${lang}`, over <= 0, `${over} px over`); }
    await end("the page");
  },
};
/** The free way in: an account by email, the store, its plan, then the pay screen. <here>: they're on the sign-in screen already. */
async function onboardFree(p, mail, here = false) {
  if (!here) await p.goto(base + "/app/"); await p.fill("#gate-email", mail); await p.locator("form button[type=submit]").first().click(); await appear(p, "#gate-pw");
  if (await p.getByRole("button", { name: "Create an account", exact: true }).count()) await p.getByRole("button", { name: "Create an account", exact: true }).click();
  await p.fill("#gate-pw", "a-long-passphrase-9"); await p.locator("#gate-agree").check(); await p.locator("form button[type=submit]").click();
  for (let i = 0; i < 80 && !(await p.locator(".pay").count()); i++) {
    if (p.fake) await p.clock.runFor(500).catch(() => {});
    if (await p.locator("#age-date").count()) { await p.fill("#age-date", "1990-04-12"); await p.locator("form button[type=submit]").click(); }
    else if (await p.locator("[data-verified] .sbtn").count()) await p.locator("[data-verified] .sbtn").first().click();
    else if (await p.locator("#onb-line").count()) { p.askedStore = true; await p.fill("#onb-line", "Milk tea shop in San Jose, CA"); await p.locator("form.onb button[type=submit]").click(); }
    else if (await p.locator(".onb-skipall").count()) await p.locator(".onb-skipall").click();
    else if (await p.locator("#onb-q").count()) await p.locator(".onb-act3 .sbtn.line").click();
    else if (await p.locator("[data-plan-next]").count()) await p.locator("[data-plan-next]").first().click();
    await p.waitForTimeout(300);
  }
  return p.locator(".pay").count();
}

let first = null;
for (const [name, walk] of Object.entries(WALKS)) {
  if (only && !only.split(",").includes(name) && !(name === "stranger" && only.includes("twice"))) continue;
  try { const r = await walk(first); if (name === "stranger") first = r; } catch (e) { failed++; console.log(`FAIL  ${name}: the walk stopped: ${(e.stack || String(e)).slice(0, 700)}`); await stripe({ set: { webhooks: "on", clears: "now", down: false } }).catch(() => null); }
}
const f = await ask("/paid"); ok("no server function failed", !f.errors.length, f.errors.join(" | "));
await browser.close(); close(); await stop(); rmSync(WORK, { recursive: true, force: true });
console.log(`${failed ? "FAIL" : "ok"}: ${passed} passed, ${failed} failed; pictures in ${OUT}`);
process.exit(failed ? 1 : 0);
