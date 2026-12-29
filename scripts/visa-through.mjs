#!/usr/bin/env node
/* npm run test:visa-through: a visa order, whole, from the Pay button to the government's decision, and every way it goes
   wrong (docs/VISAS.md, "From paid to decided").

   Why: each part had its own test and the whole had none. The page's button that types the answers was wiped by a build
   for days, a payment made just after a price changed was dropped, and refunds the page promised waited for a person;
   every part's own test passed. So this runs the real page, the real visa function (visa/handler.ts), the real webhook
   (stripe-webhook/handler.ts) and the real database, and only Stripe, the mail and the government's site are played here.
   No key, no charge, no email, no application: nothing leaves this machine.

   Needs a local Postgres (PGHOST, PGPORT, PGUSER, as scripts/test-db.sh), a built site (npm run beam && npm run site:check
   && npm run seo) and Playwright, as scripts/visas-page-test.mjs. SHOTS=<folder> keeps a picture of every state at 375,
   768 and 1280. KEEP_DB=1 leaves the database for the next run, which then starts at once. Exits 1 on any failure. */
import { execFileSync, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { handle as visa } from "../supabase/functions/visa/handler.ts";
import { visaHooks } from "../supabase/functions/visa/hooks.ts";
import { handle as webhook, sign } from "../supabase/functions/stripe-webhook/handler.ts";
import { client } from "../supabase/functions/_shared/stripe_catalog.ts";
import { visaOrder } from "../supabase/functions/visa/order.ts";
import DATA from "../site/data/visas.json" with { type: "json" };

const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site"), DB = process.env.TEST_DB || "placetta_visa";
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
let bad = 0, good = 0;
const ok = (c, what, got) => { if (c) { good++; console.log("  ok  " + what); } else { bad++; console.error("  FAIL  " + what + (got === undefined ? "" : `\n        ${typeof got === "string" ? got : JSON.stringify(got)}`.slice(0, 900))); } };

/* ---- the database: every migration, on a Postgres of its own ---- */
const psql = (sql, db = DB) => { const r = spawnSync("psql", ["-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-d", db, "-f", "-"], { input: sql, encoding: "utf8", maxBuffer: 1 << 26 }); if (r.status) throw new Error(r.stderr.replace(/^psql:\S+\s*/, "").trim()); return r.stdout.trim(); };
const there = psql(`select count(*) from pg_database where datname = '${DB}'`, "postgres") === "1";
if (!there || !process.env.KEEP_DB) {
  psql(`drop database if exists ${DB}`, "postgres"); psql(`create database ${DB}`, "postgres");
  execFileSync("bash", ["-c", `set -euo pipefail; psql -q -d ${DB} -v ON_ERROR_STOP=1 -f supabase/tests/supabase_stubs.sql; for f in $(ls supabase/migrations/*.sql | sort); do sed '/create extension if not exists pg_net/d' "$f"; echo ';'; done | psql -q -d ${DB} -v ON_ERROR_STOP=1 -f - >/dev/null`], { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, PGOPTIONS: "-c client_min_messages=warning" } });
}
psql("delete from public.team_tasks where kind = 'visa_order'; delete from public.visa_orders; delete from public.stripe_events; delete from vault.secrets where name = 'monitor_key'; insert into vault.secrets(name, secret) values ('monitor_key', 'k-through-0123456789abcdef0123456789');");
const lit = (v) => v === null || v === undefined ? "null" : typeof v === "number" || typeof v === "boolean" ? String(v) : `'${(typeof v === "object" ? JSON.stringify(v) : String(v)).replace(/'/g, "''")}'`;
const db = { rpc: async (fn, a = {}) => { try { const out = psql(`select to_jsonb(public.${fn}(${Object.entries(a).map(([k, v]) => `${k} := ${lit(v)}`).join(", ")}))`); return { data: out ? JSON.parse(out) : null, error: null }; } catch (e) { return { data: null, error: { message: e.message } }; } } };
const row = (sid) => JSON.parse(psql(`select to_jsonb(o) from public.visa_orders o where stripe_session = '${sid}'`) || "null");
/** The clock moved on for one order: every time it carries, that much earlier; its day, too. */
const later = (sid, by) => psql(`update public.visa_orders set created_at = created_at - interval '${by}', due = (due - interval '${by}')::date, details_at = details_at - interval '${by}', prepared_at = prepared_at - interval '${by}', mailed_at = mailed_at - interval '${by}', swept_at = swept_at - interval '${by}', submitted_at = submitted_at - interval '${by}', reminded_at = reminded_at - interval '${by}', check_at = check_at - interval '${by}' where stripe_session = '${sid}'`);

/* ---- Stripe, the mail and the government's sites, played ---- */
const S = { n: 0, sessions: new Map(), refunds: [], idem: new Map(), refuse: 0, price: null }, mail = [], on = { mail: true, portal: 200, hooks: true };
const bodyOf = (i) => Object.fromEntries(new URLSearchParams(String(i?.body ?? "")));
const meta = (b, k = "metadata") => Object.fromEntries(Object.entries(b).filter(([x]) => x.startsWith(`${k}[`)).map(([x, v]) => [x.slice(k.length + 1, -1), v]));
const out = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { "content-type": "application/json" } });
const no = (message, status = 400) => out({ error: { message } }, status);
const f = async (u, i = {}) => {
  const url = new URL(String(u)), path = url.pathname.replace(/^\/v1\//, "");
  if (url.host === "api.resend.com") { const b = JSON.parse(i.body); mail.push({ to: b.to[0], subject: b.subject, text: b.text }); return out({ id: "m" }); }
  if (url.host !== "api.stripe.com") return new Response("", { status: on.portal });
  if (path === "checkout/sessions" && i.method === "POST") {
    const b = bodyOf(i), id = `cs_test_${String(++S.n).padStart(14, "0")}`, li = Object.entries(b).find(([k]) => /unit_amount/.test(k));
    const s = { id, object: "checkout.session", url: `https://checkout.stripe.com/c/pay/${id}`, status: "open", payment_status: "unpaid", payment_intent: null, amount_total: Number(li?.[1] ?? 0), currency: "usd", metadata: meta(b), customer_details: null, success: b.success_url ?? b.return_url, client_secret: `${id}_secret`, created: Math.floor(Date.now() / 1000) };
    S.sessions.set(id, s); return out(s);
  }
  if (path === "checkout/sessions") { const pi = url.searchParams.get("payment_intent"), all = [...S.sessions.values()]; return out({ data: pi ? all.filter((s) => s.payment_intent === pi) : all.filter((s) => s.status === "complete"), has_more: false }); }
  if (path.startsWith("checkout/sessions/")) { const s = S.sessions.get(path.split("/")[2]); if (!s) return no("No such checkout.session", 404); return out(url.search.includes("payment_intent") ? { ...s, payment_intent: s.payment_intent ? { id: s.payment_intent, status: s.pi_status ?? "succeeded" } : null } : s); }
  if (path.startsWith("payment_intents/")) { const s = [...S.sessions.values()].find((x) => x.payment_intent === path.split("/")[1]); return s ? out({ id: s.payment_intent, metadata: { kind: "visa" } }) : no("No such payment_intent", 404); }
  if (path === "refunds") {
    const b = bodyOf(i), key = i.headers["Idempotency-Key"]; if (S.refuse > 0) { S.refuse--; return no("Stripe is having a moment", 500); }
    if (key && S.idem.has(key)) return out(S.idem.get(key));
    if (S.refunds.some((r) => r.payment_intent === b.payment_intent)) return no("Charge ch_x has already been refunded.");
    const s = [...S.sessions.values()].find((x) => x.payment_intent === b.payment_intent), r = { id: `re_${S.refunds.length + 1}`, payment_intent: b.payment_intent, amount: Number(b.amount ?? s.amount_total), why: b["metadata[why]"] };
    S.refunds.push(r); if (key) S.idem.set(key, r); return out(r);
  }
  return out({ id: "x", data: [] });
};
const SETTINGS = { STRIPE_SECRET_KEY: "sk_test_played", STRIPE_WEBHOOK_SECRET: "whsec_played", MAIL_FROM: "Placetta <hello@placetta.com>", STRIPE_PUBLISHABLE_KEY: "pk_test_played" };
const env = (k) => k === "RESEND_API_KEY" ? (on.mail ? "re_played" : undefined) : SETTINGS[k];
const kept = new Map([["wallet_domains", "1"]]), store = { get: async (k) => kept.get(k) ?? null, set: async (k, v) => void kept.set(k, v) };

/* ---- the site as production serves it, and the function behind it ---- */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const CSP = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8")).headers.find((h) => h.source === "/((?!app/).*)").headers.find((h) => h.key === "Content-Security-Policy").value;
const server = createServer((req, res) => { const u = decodeURIComponent(new URL(req.url, "http://x").pathname); let p = join(SITE, u.endsWith("/") ? u + "index.html" : u); if (!extname(p) && existsSync(p + ".html")) p += ".html";
  if (!p.startsWith(SITE) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[extname(p)] || "application/octet-stream", ...(p.endsWith(".html") ? { "content-security-policy": CSP } : {}) }); res.end(readFileSync(p)); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://localhost:${server.address().port}`, deps = { db, env, store, site: BASE, f };
const call = async (body, headers = {}) => { const r = await visa(new Request(`${BASE}/visa`, { method: "POST", headers: { "content-type": "application/json", origin: BASE, ...headers }, body: JSON.stringify(body) }), deps); return { ...(await r.json()), http: r.status }; };
const sweep = (reconcile = false) => call({ action: "sweep", reconcile }, { "x-monitor-key": "k-through-0123456789abcdef0123456789" });
const events = new Set(), hookDeps = { db: { claimEvent: async (id) => events.has(id) ? "duplicate" : (events.add(id), "new"), doneEvent: async () => {}, releaseEvent: async (id) => void events.delete(id), insert: async () => {} }, env, secret: async () => "whsec_played",
  paymentIntentMeta: async (id) => (await client(env, f).get(`payment_intents/${id}`))?.metadata ?? null, ...visaHooks(db, env, DATA, () => client(env, f), f) };
const stripeSays = async (type, object, id = `evt_1Q${String(events.size).padStart(22, "0")}`) => { const raw = JSON.stringify({ id, type, created: Math.floor(Date.now() / 1000), data: { object } }), t = Math.floor(Date.now() / 1000); return webhook(new Request("http://x", { method: "POST", body: raw, headers: { "stripe-signature": `t=${t},v1=${await sign(raw, "whsec_played", t)}` } }), hookDeps); };
/** The traveler pays on Stripe's page: the session is paid, and its webhook goes out unless this run holds it. */
const paid = async (s, o = {}) => { Object.assign(s, { status: "complete", payment_status: o.clearing ? "unpaid" : "paid", payment_intent: `pi_${s.id.slice(8)}`, pi_status: o.clearing ? "processing" : "succeeded", customer_details: { email: o.email === undefined ? "ada@example.com" : o.email }, ...(o.more ?? {}) }); if (on.hooks && !o.quiet) await stripeSays("checkout.session.completed", s); return s; };
/** A paid order without the page, for the ways that begin after it. */
const order = async (to, from, o = {}) => { const r = await call({ action: "checkout", to, from, route: o.route ?? DATA.places.find((p) => p.code === to)?.routes.find((x) => x.sell && !x.only)?.id ?? "check", tier: o.tier ?? "standard", lang: o.lang ?? "en", ...o.body }); if (!r.url) throw new Error(JSON.stringify(r)); const s = S.sessions.get(r.url.split("/").pop()); return o.unpaid ? s : paid(s, o); };
const TRIP = { surname: "Lovelace", given: "Ada", sex: "female", born: "1990-05-04", phone: "+1 415 555 0100", arrive: "2027-05-10", leave: "2027-05-20", purpose: "tourism", stay: "Central Hotel" };
const FULL = { ...TRIP, pob: "London", issued: "2022-03-01", expires: "2032-02-28", job: "Mathematician", home: "12 St James's Square, London", entry: "Main airport" };
const give = (s, d = TRIP) => call({ action: "details", session_id: s.id, details: d });
const step = (s, k, gov_ref) => call({ action: "step", session_id: s.id, step: k, gov_ref });
const to = (m) => mail.filter((x) => x.to === m);
const sold = (to, route, from) => !("error" in visaOrder({ to, route, from, tier: "standard", lang: "en" }, DATA));
const portals = DATA.places.flatMap((p) => p.routes.filter((r) => r.sell && r.portal && !r.only && !r.business).map((r) => ({ p, r }))), embassies = DATA.places.flatMap((p) => p.routes.filter((r) => r.sell && !r.portal && !r.only).map((r) => ({ p, r })));

/* ---- the browser ---- */
const b = await chromium.launch(), SHOTS = process.env.SHOTS; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const open = async (w = 1280, o = {}) => {
  const ctx = await b.newContext({ viewport: { width: w, height: w < 700 ? 812 : 900 }, reducedMotion: "reduce", acceptDownloads: true, hasTouch: w < 700, isMobile: w < 700 }), p = await ctx.newPage(); p.errs = [];
  if (o.zh) await ctx.addInitScript((h) => { try { localStorage.setItem("placetta-lang", "zh"); if (h) localStorage.setItem("placetta-zh-script", "hant"); } catch { /* none */ } }, o.zh === "hant");
  p.on("pageerror", (e) => p.errs.push(String(e).slice(0, 200)));
  await p.addInitScript(() => { Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (t) => { window.__copied = t; } } }); });
  await ctx.route("**/functions/v1/visa", async (r) => { const res = await visa(new Request("http://x/visa", { method: "POST", headers: { "content-type": "application/json", origin: BASE }, body: r.request().postData() }), deps); await r.fulfill({ status: res.status, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: await res.text() }); });
  await ctx.route("https://checkout.stripe.com/**", (r) => { const id = new URL(r.request().url()).pathname.split("/").pop(); return r.fulfill({ contentType: "text/html", body: `<title>Stripe</title><p id="amt">${S.sessions.get(id)?.amount_total}</p><button id="pay" data-id="${id}">Pay</button>` }); });
  await ctx.route(/supabase\.co\/rest|js\.stripe\.com|googletagmanager|google-analytics/, (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: "{}" }));
  await ctx.route((u) => !/^(localhost|checkout\.stripe\.com|js\.stripe\.com|.*\.supabase\.co|.*google.*)$/.test(u.hostname), (r) => r.fulfill({ contentType: "text/html", body: "<title>Government</title>" }));
  return p;
};
const at = (p, s) => p.goto(`${BASE}/visas-thanks.html?session_id=${s.id ?? s}`, { waitUntil: "networkidle" }).then(() => p.waitForTimeout(350));
const see = (p) => p.evaluate(() => { const r = [...document.querySelectorAll("[data-visa-thanks]")].find((x) => x.offsetParent), v = (s) => { const e = r.querySelector(s); return e && e.checkVisibility() ? e.innerText.trim() : null; };
  return { st: r.dataset.st, h1: v("[data-h1]"), lead: v("[data-status]"), way: [...r.querySelectorAll(".vt-way li.on")].filter((x) => x.checkVisibility()).length, now: v("[data-now-h]"), say: v("[data-now-p]"), acts: [...r.querySelectorAll("[data-now-acts] button")].filter((x) => x.checkVisibility()).map((x) => x.innerText), pay: v("[data-pay-go]"),
    form: v("[data-form-h]"), prep: v("[data-prep] > .vt-h2"), prepLead: v("[data-prep-lead]"), go: v("[data-prep-go]"), fill: v("[data-prep-grab]"), sent: v("[data-sent-go]"), letter: v("[data-letter-t]"), warn: v("[data-prep-warn]"), down: v("[data-prep-down]"), check: v("[data-check-p]"), over: document.documentElement.scrollWidth - innerWidth, all: r.innerText.replace(/\s+/g, " ") }; });
const press = async (p, name) => { await p.locator("[data-visa-thanks]:visible").getByRole("button", { name, exact: true }).click(); await p.waitForTimeout(450); };
const shot = async (s, name, langs = ["en"]) => { if (!SHOTS) return; for (const zh of langs) for (const w of [375, 768, 1280]) { const p = await open(w, { zh: zh === "en" ? null : zh }); await at(p, s); await p.screenshot({ path: join(SHOTS, `${name}-${zh}-${w}.jpg`), type: "jpeg", quality: 62, fullPage: true }); const v = await see(p); if (v.over > 0) ok(false, `${name} at ${w}: nothing past the screen`, v.over); await p.context().close(); } };

const only = process.env.ONLY, part = async (k, name, run) => { if (only && !only.split(",").includes(k)) return; console.log(`\n${k}. ${name}`); mail.length = 0; Object.assign(on, { mail: true, portal: 200, hooks: true }); await run(); };

await part("1", "from the Pay button to an approved visa, on an online form", async () => {
  const p = await open(1280); await p.goto(`${BASE}/visas.html?to=ke&from=us`, { waitUntil: "networkidle" }); await p.waitForTimeout(300);
  await Promise.all([p.waitForURL(/checkout\.stripe\.com/), p.click('article[data-block="en"] [data-out] .vz-pay')]);
  const s = S.sessions.get(await p.getAttribute("#pay", "data-id")), n = S.sessions.size;
  await paid(s, { email: "one@example.com" }); await stripeSays("checkout.session.completed", s); await stripeSays("checkout.session.async_payment_succeeded", s);
  ok(psql(`select count(*) from public.visa_orders where stripe_session = '${s.id}'`) === "1" && to("one@example.com").length === 1, "paid: one order and one email, though Stripe told us three times", to("one@example.com").map((x) => x.subject));
  await at(p, s); let v = await see(p);
  ok(v.st === "paid" && v.way === 1 && v.form === "Tell us your trip" && /You're going to Kenya\./.test(v.all), "back from Stripe: the order, step one of four, and the trip to give", v);
  await shot(s, "1-paid", ["en", "zh", "hant"]);
  const form = p.locator("[data-trip-form]:visible"); for (const [k, x] of Object.entries(TRIP)) if (k === "sex") await form.locator(".vt-seg label").first().click(); else if (k !== "purpose") await form.locator(`[name=${k}]`).fill(x);
  await form.locator("[type=submit]").click(); await p.waitForTimeout(700); v = await see(p);
  ok(row(s.id).status === "ready" && v.st === "prepared" && v.way === 2 && v.prep === "Your application is ready to send" && /answered 11 of 17 lines/.test(v.prepLead) && !v.form, "seven answers: prepared on the spot, ready, with nobody in it", [row(s.id).status, v.prep, v.prepLead]);
  ok(v.fill === "Fill my visa form" && v.go === "Open the government's form" && v.sent === "I've sent it", "on a computer: the button that types the answers, the government's form, and where to say it was sent", [v.fill, v.go, v.sent]);
  ok(/^javascript:/.test(await p.locator("[data-prep-grab]:visible").getAttribute("href")), "and that button carries the answers");
  const got = to("one@example.com"); ok(got.length === 2 && /ready to send/.test(got[1].subject) && got[1].text.includes(`session_id=${s.id}`), "the application is in the inbox, with the way back", got.map((x) => x.subject));
  ok(!/team/i.test(v.all.replace(/support@\S+/g, "")), "nothing on the page waits for a team");
  await shot(s, "2-ready", ["en", "zh"]);
  // the lines nobody gave, added where they are seen; a wrong one put right
  await p.locator("[data-prep]:visible").getByRole("button", { name: "Add Place of birth" }).click(); await p.waitForTimeout(300); v = await see(p);
  ok(v.form === "Change your answers" && await form.locator("[name=surname]").inputValue() === "LOVELACE" && await form.locator("[name=pob]").evaluate((e) => e === document.activeElement), "a line left blank: one press opens the form on it, with every answer still there", v.form);
  await shot(s, "3-edit");
  for (const k of ["pob", "issued", "expires", "job", "home", "entry"]) await form.locator(`[name=${k}]`).fill(FULL[k]); await form.locator("[name=stay]").fill("Nairobi Serena Hotel");
  await form.locator("[type=submit]").click(); await p.waitForTimeout(700); v = await see(p);
  ok(/Every line is answered/.test(v.prepLead) && /Nairobi Serena Hotel/.test(v.all) && row(s.id).edits === 1 && to("one@example.com").length === 3, "corrected: made again and mailed again", [v.prepLead, row(s.id).edits, to("one@example.com").length]);
  // another device: the same link, nothing kept there
  const q = await open(375); await at(q, s); v = await see(q); ok(v.st === "prepared" && !v.fill && /On a computer, one button types all of this/.test(v.all) && v.over <= 0, "the same link on a phone: the same application, and where the button is", [v.st, v.fill, v.over]);
  // back from the government's tab: the box that says it was sent comes first
  const [tab] = await Promise.all([p.context().waitForEvent("page"), p.locator("[data-prep-go]:visible").click()]); ok(/etakenya\.go\.ke/.test(tab.url()), "the form opened is the government's own", tab.url()); await tab.close(); await at(p, s);
  ok(await p.evaluate(() => { const r = [...document.querySelectorAll("[data-prep]")].find((x) => x.offsetParent); return r.firstElementChild.matches("[data-sent]"); }), "after their form was opened, \"Sent it?\" is first on the application");
  await p.locator("[data-sent-ref]:visible").fill("KE-2027/00412"); await press(p, "I've sent it"); v = await see(p);
  ok(row(s.id).status === "submitted" && row(s.id).gov_ref === "KE-2027/00412" && v.st === "submitted" && v.way === 3 && /KE-2027\/00412/.test(v.say) && v.acts.join() === "It's approved,It was refused" && !v.go, "sent: the date and the number kept, and the two things that can happen next", [row(s.id).status, v]);
  await shot(s, "4-sent", ["en", "zh"]);
  await press(p, "I haven't sent it yet"); ok(row(s.id).status === "ready" && (await see(p)).st === "prepared", "pressed too soon: taken back"); await press(p, "I've sent it");
  later(s.id, "4 days"); await sweep(); await sweep(); const ask = to("one@example.com").filter((x) => /Any news/.test(x.subject)); ok(ask.length === 1, "three days on, asked once whether there is a decision", to("one@example.com").map((x) => x.subject));
  await at(p, s); await press(p, "It's approved"); v = await see(p);
  ok(row(s.id).status === "approved" && v.h1 === "Your visa is approved" && v.way === 4 && v.acts.join() === "Add the trip to my calendar" && !v.prep, "approved: what to check before flying, and the trip for the calendar", v);
  const [ics] = await Promise.all([p.waitForEvent("download"), press(p, "Add the trip to my calendar")]), cal = readFileSync(await ics.path(), "utf8");
  ok(/DTSTART;VALUE=DATE:20270510/.test(cal) && /DTEND;VALUE=DATE:20270521/.test(cal) && /TRIGGER:-P3D/.test(cal) && /SUMMARY:Trip to Kenya/.test(cal), "the calendar file holds the trip and a reminder three days before", cal);
  await shot(s, "5-approved", ["en", "zh"]);
  psql(`update public.visa_orders set details = details || jsonb_build_object('arrive', to_char(now() + interval '2 days', 'YYYY-MM-DD')) where stripe_session = '${s.id}'`); later(s.id, "10 minutes"); await sweep(); later(s.id, "10 minutes"); await sweep();
  ok(to("one@example.com").filter((x) => /Before you fly/.test(x.subject)).length === 1, "two days before the flight, one last email");
  ok(S.sessions.size === n && S.refunds.length === 0 && p.errs.length === 0, "one charge in all of it, no refund, no script error", [S.sessions.size - n, S.refunds, p.errs]);
  await p.context().close(); await q.context().close();
});

await part("2", "paid twice for one trip", async () => {
  const a = await order("KE", "US", { email: "two@example.com" }), c = await order("KE", "US", { email: "two@example.com" }), n = S.refunds.length, p = await open(1280);
  await at(p, a); ok((await see(p)).st === "paid", "the first is an order like any other");
  await at(p, c); let v = await see(p); ok(v.st === "twin" && v.now === "You've already paid for this trip" && v.say.includes(row(a.id).ref) && !v.form, "the second says so, with the first one's number", v); await shot(c, "6-twice", ["en", "zh"]);
  await press(p, "No, refund $29"); v = await see(p);
  ok(S.refunds.length === n + 1 && S.refunds.at(-1).amount === 2900 && S.refunds.at(-1).payment_intent === c.payment_intent && row(c.id).status === "refunded" && v.st === "refunded", "one press: that one's whole fee goes back", [S.refunds, v.now]);
  ok(row(a.id).status === "paid" && to("two@example.com").filter((x) => /^Refunded/.test(x.subject)).length === 1, "the first order is untouched, and the refund is said once");
  await call({ action: "refund", session_id: c.id, reason: "duplicate" }); await stripeSays("charge.refunded", { id: "ch_1", payment_intent: c.payment_intent, amount: 2900, amount_refunded: 2900, refunded: true, metadata: {} }); later(c.id, "10 minutes"); await sweep();
  ok(S.refunds.length === n + 1 && to("two@example.com").filter((x) => /^Refunded/.test(x.subject)).length === 1, "pressed again, told again by Stripe, swept again: still one refund and one email");
  const no2 = await call({ action: "refund", session_id: a.id, reason: "duplicate" }); ok(no2.http === 409 && S.refunds.length === n + 1, "the order that isn't a second one can't be refunded this way", no2);
  const d = await order("KE", "US", { email: "two@example.com" }); await at(p, d); await press(p, "Yes, another traveler"); v = await see(p); ok(v.form === "Tell us your trip", "or it is for somebody else, and carries on"); await give(d, { ...TRIP, given: "Annabella" }); ok(row(d.id).status === "ready", "with a trip of its own");
  await shot(c, "7-refunded", ["en", "zh"]); ok(!p.errs.length, "no script error", p.errs); await p.context().close();
});

await part("3", "the tab closed right after paying, and the webhook lost", async () => {
  const s = await order("VN", "US", { email: "three@example.com" }); later(s.id, "61 minutes"); await sweep(); await sweep();
  ok(to("three@example.com").filter((x) => /One step left/.test(x.subject)).length === 1, "an hour later, one reminder with the way back", to("three@example.com").map((x) => x.subject));
  on.hooks = false; const t = await order("VN", "US", { email: "lost@example.com" }); ok(!row(t.id), "a payment whose webhook never came"); const r = await sweep(true); ok(row(t.id)?.status === "paid" && r.reconciled >= 1 && to("lost@example.com").length === 1, "is found in Stripe within the hour and becomes an order", r);
  // details in, function dies before the email: the sweep finishes it
  await db.rpc("visa_order_details", { p_session: t.id, p_details: { ...TRIP, name: "Ada Lovelace" } }); later(t.id, "5 minutes"); await sweep(); ok(row(t.id).status === "ready" && to("lost@example.com").some((x) => /ready to send/.test(x.subject)), "a trip that came in and was never prepared is prepared by itself");
  const p = await open(375); await at(p, s); await p.goto(`${BASE}/visas.html`, { waitUntil: "networkidle" }); await p.waitForTimeout(200); const m = p.locator("[data-my-order]:visible"); ok(await m.count() === 1 && (await m.innerText()) === "Continue your Vietnam visa order" && (await m.getAttribute("href")).endsWith(s.id), "the visas page shows the way back to it", await m.allInnerTexts());
  if (SHOTS) await p.screenshot({ path: join(SHOTS, "8-visas-mine-en-375.jpg"), type: "jpeg", quality: 62 }); await p.context().close();
});

await part("4", "the price changed while a checkout was open; a payment that matches nothing", async () => {
  const s = await order("KE", "US", { unpaid: true, email: "x@example.com" }); s.metadata.usd = "39"; s.amount_total = 3900; await paid(s, { email: "price@example.com" });
  ok(row(s.id)?.cents === 3900, "paid at the price it opened with: an order at that price", row(s.id));
  const u = await order("KE", "US", { unpaid: true }); u.amount_total = 100; await paid(u); ok(!row(u.id) && JSON.parse((await db.rpc("people_waiting")).data ? JSON.stringify((await db.rpc("people_waiting")).data) : "[]").some((x) => /matches no order/.test(x.what)), "a paid checkout no order can be made of is on the team's list, not lost");
  const p = await open(375); await at(p, u); ok((await see(p)).h1 === "Your payment is in", "and the page says the payment is in"); await p.context().close(); psql("update public.team_tasks set done_at = now() where detail ? 'unmatched'");
});

await part("5", "an embassy's visa", async () => {
  const { p: pl, r } = embassies.find((x) => x.p.code === "FR") ?? embassies[0], s = await order(pl.code, "CN", { route: r.id, email: "five@example.com" }), g = await give(s, FULL), p = await open(1280); await at(p, s); const v = await see(p);
  ok(g.http === 200 && row(s.id).status === "ready" && v.go === "Read the government's page" && !v.fill && /To the visa officer/.test(v.letter) && /ADA LOVELACE/.test(v.letter) && !/\d{8}/.test(v.letter), "prepared the same way, with a cover letter to sign and no passport number in it", [row(s.id).status, v.go, v.letter]);
  await press(p, "Copy the letter"); ok(await p.evaluate(() => window.__copied.startsWith("To the visa officer,")), "the letter copies whole"); ok(to("five@example.com").at(-1).text.includes("To the visa officer,"), "and is in the email");
  await shot(s, "9-embassy", ["en", "zh"]); await p.context().close();
});

await part("6", "a rule nobody could confirm, and Stripe down when the fee is due back", async () => {
  const s = await order("KW", "CN", { route: "check", email: "six@example.com" }); await give(s); const p = await open(1280); await at(p, s); let v = await see(p);
  ok(v.st === "prepared" && !v.go && !v.sent && v.prep === "Your answers are ready", "before the rule is read: the answers kept, and nobody told to apply", v); await shot(s, "10-reading");
  psql(`update public.visa_orders set checks = 3, check_at = now() - interval '10 minutes' where stripe_session = '${s.id}'`); await at(p, s); v = await see(p); ok(/your fee comes back in full by itself/.test(v.check), "not confirmed: the page says the day the fee comes back", v.check); await shot(s, "11-unconfirmed", ["en", "zh"]);
  const n = S.refunds.length; await sweep(); ok(S.refunds.length === n, "nothing goes back before its day");
  later(s.id, "9 days"); S.refuse = 2; await sweep(); ok(row(s.id).refund_state === "asked" && row(s.id).refund_tries === 1 && S.refunds.length === n, "its day passed and Stripe is down: asked for, and remembered", row(s.id).note);
  later(s.id, "10 minutes"); await sweep(); later(s.id, "10 minutes"); await sweep(); later(s.id, "10 minutes"); await sweep();
  ok(row(s.id).status === "refunded" && S.refunds.length === n + 1 && S.refunds.at(-1).amount === row(s.id).cents && to("six@example.com").filter((x) => /^Refunded/.test(x.subject)).length === 1, "Stripe back: the whole fee once, and one email", [row(s.id).status, S.refunds.length - n]);
  await at(p, s); v = await see(p); ok(v.st === "refunded" && /couldn't confirm the rule/.test(v.say) && !v.form && !v.prep, "and the page says why", v.say);
  // she reads that no visa is needed: the fee back at once, with that government's own words; not where the trip is longer
  const said = (way) => ({ at: "2026-12-24T00:00:00Z", page: "https://www.moi.gov.kw/visas", way, facts: [{ kind: "rule", say_en: "Chinese citizens can stay 30 days without a visa.", say_zh: "中国公民可免签停留 30 天。", quote: "x", url: "https://www.moi.gov.kw/visas", agency_en: "MOI", agency_zh: "内政部", answers: true }] });
  const z = await order("KW", "CN", { route: "check", email: "free@example.com" }), k = S.refunds.length; await give(z); await db.rpc("visa_order_checked", { p_session: z.id, p_checked: said({ k: "free", days: 30 }) }); await at(p, z); v = await see(p);
  ok(S.refunds.length === k + 1 && row(z.id).refund_reason === "unneeded" && v.h1 === "No visa to apply for" && /30 days without a visa/.test(v.all) && !v.go && to("free@example.com").some((x) => /^Refunded/.test(x.subject) && /30 days without a visa\. https:/.test(x.text)), "no visa needed after all: the fee goes back at once, with the rule and its page", [row(z.id).refund_reason, v.h1, S.refunds.length - k]); await shot(z, "11b-no-visa", ["en", "zh"]);
  const y = await order("KW", "CN", { route: "check", email: "long@example.com" }); await give(y, { ...TRIP, leave: "2027-07-20" }); await db.rpc("visa_order_checked", { p_session: y.id, p_checked: said({ k: "free", days: 30 }) }); await at(p, y); v = await see(p); ok(S.refunds.length === k + 1 && /up to 30 days, and your trip is 72/.test(v.warn ?? ""), "a trip longer than that: no refund, and the page says so", v.warn);
  // confirmed in time: no refund
  const c = await order("KW", "CN", { route: "check", email: "sixb@example.com" }); await give(c); await db.rpc("visa_order_checked", { p_session: c.id, p_checked: { at: "2026-12-24T00:00:00Z", page: "https://www.moi.gov.kw/visas", facts: [{ kind: "rule", say_en: "Chinese citizens need a visa.", say_zh: "中国公民需要签证。", quote: "x", url: "https://www.moi.gov.kw/visas", agency_en: "MOI", agency_zh: "内政部", answers: true }] } });
  later(c.id, "5 minutes"); await sweep(); ok(row(c.id).status === "ready" && to("sixb@example.com").some((x) => /ready to send/.test(x.subject)), "read in time: the application goes out with the rule in it", row(c.id).status); later(c.id, "20 days"); await sweep(); ok(row(c.id).status === "ready", "and an order that was prepared is never refunded by itself");
  await p.context().close();
});

await part("7", "a reason for going this visa may not cover", async () => {
  const { p: pl, r } = portals.find((x) => !/business/i.test(x.r.name[0]) && sold(x.p.code, x.r.id, "US")), s = await order(pl.code, "US", { route: r.id, email: "seven@example.com" }); await give(s, { ...FULL, purpose: "business" }); const p = await open(1280); await at(p, s); let v = await see(p);
  ok(row(s.id).status === "preparing" && v.now === "One thing to settle first" && v.acts.length === 2 && !v.go && !v.sent, `${r.id}, for business: one thing to settle, on the page`, v); await shot(s, "12-settle", ["en", "zh"]);
  await press(p, "Change why I'm going"); const form = p.locator("[data-trip-form]:visible"); await form.locator(".vt-chips label").first().click(); await form.locator("[type=submit]").click(); await p.waitForTimeout(700); v = await see(p); ok(row(s.id).status === "ready" && v.go, "another reason: ready at once", row(s.id).status);
  const t = await order(pl.code, "US", { route: r.id, email: "sevenb@example.com" }), n = S.refunds.length; await give(t, { ...FULL, purpose: "study" }); await at(p, t); await press(p, `Refund my $${t.amount_total / 100}`); ok(S.refunds.length === n + 1 && row(t.id).status === "refunded", "or the fee back, one press");
  const w = await call({ action: "refund", session_id: s.id, reason: "purpose" }); ok(w.http === 409 && S.refunds.length === n + 1, "a visa that covers the trip isn't refunded this way", w); await p.context().close();
});

await part("8", "refused, put right and sent again", async () => {
  const s = await order("VN", "US", { email: "eight@example.com" }); await give(s, FULL); await step(s, "submitted", "VN1"); const p = await open(375); await at(p, s); await press(p, "It was refused"); let v = await see(p);
  ok(row(s.id).status === "refused" && v.h1 === "Your visa was refused" && v.acts.join() === "Fix my answers and send again", "refused: what to read first, and the way to send it again", v); await shot(s, "13-refused", ["en", "zh"]);
  later(s.id, "30 days"); const k = mail.length; await sweep(); ok(mail.length === k, "nobody is written to about a refused visa");
  await press(p, "Fix my answers and send again"); v = await see(p); ok(v.form === "Change your answers" && row(s.id).status === "ready", "the form is open on every answer"); await p.locator("[data-form-back]:visible").click(); await p.waitForTimeout(300); ok((await see(p)).sent === "I've sent it", "and it can be sent again, with nothing more to pay"); await p.context().close();
});

await part("9", "money that hasn't arrived, ran out, was disputed, or was refunded by hand", async () => {
  const p = await open(375), c = await order("KE", "US", { clearing: true, quiet: true }); await at(p, c); let v = await see(p); ok(v.h1 === "Your bank is still sending the payment" && !row(c.id), "a bank transfer on its way: said, and nothing asked twice", v.h1); await p.screenshot(SHOTS ? { path: join(SHOTS, "14-clearing-en-375.jpg"), type: "jpeg", quality: 62 } : {});
  Object.assign(c, { payment_status: "paid", pi_status: "succeeded" }); await stripeSays("checkout.session.async_payment_succeeded", c); await p.waitForTimeout(6500); v = await see(p); ok(v.st === "paid" && v.h1 === "Your visa order is confirmed" && v.form, "and the page fills in by itself when it lands", v.h1);
  const f1 = await order("KE", "US", { clearing: true, quiet: true }); f1.pi_status = "requires_payment_method"; await at(p, f1); v = await see(p); ok(v.h1 === "Your bank didn't send the payment" && v.pay === "Start again", "a transfer that failed: said, with the way to start again", v.h1);
  const o = await order("KE", "US", { unpaid: true }); await at(p, o); v = await see(p); ok(v.h1 === "You haven't paid yet" && v.pay === "Finish paying" && (await p.locator("[data-pay-go]:visible").getAttribute("href")) === o.url, "not paid: back to the same checkout", v.pay);
  o.status = "expired"; await at(p, o); v = await see(p); ok(v.h1 === "This checkout ran out" && (await p.locator("[data-pay-go]:visible").getAttribute("href")) === "/visas#to=KE&from=US", "ran out: the same trip, ready to start again", v.h1);
  const d = await order("KE", "US", { email: "nine@example.com" }); await stripeSays("charge.dispute.created", { id: "dp_1", payment_intent: d.payment_intent, amount: 2900 }); later(d.id, "2 days"); const k = to("nine@example.com").length; await sweep(); ok(row(d.id).disputed_at && to("nine@example.com").length === k && (await db.rpc("people_waiting")).data.some((x) => /disputes/.test(x.what)), "a bank's dispute: no more emails, and a person is told");
  const n = S.refunds.length; later(d.id, "20 days"); await sweep(); ok(S.refunds.length === n, "and never a refund on top of it");
  const h = await order("KE", "US", { email: "hand@example.com" }); await stripeSays("charge.refunded", { id: "ch_2", payment_intent: h.payment_intent, amount: 2900, amount_refunded: 1000, refunded: false, metadata: {} }); ok(row(h.id).status === "paid", "part of it sent back by hand: still an order"); await stripeSays("charge.refunded", { id: "ch_2", payment_intent: h.payment_intent, amount: 2900, amount_refunded: 2900, refunded: true, metadata: {} }); later(h.id, "10 minutes"); await sweep(); ok(row(h.id).status === "refunded" && to("hand@example.com").some((x) => /^Refunded/.test(x.subject)), "all of it: closed, and the traveler told");
  ok(!p.errs.length, "no script error", p.errs); await p.context().close();
});

await part("10", "no mail, and a government's site that is down", async () => {
  on.mail = false; on.portal = 503; const { p: pl, r } = portals.findLast((x) => sold(x.p.code, x.r.id, "US")), s = await order(pl.code, "US", { route: r.id, email: "ten@example.com" }); await give(s, FULL); const p = await open(1280); await at(p, s); await p.waitForTimeout(500); const v = await see(p);
  ok(row(s.id).status === "ready" && v.prep === "Your application is ready to send" && !/inbox/.test(v.all) && /Save it somewhere now/.test(v.all), "with the mail off the page alone carries it, and says to keep its link", v.all.slice(-400));
  ok(/isn't answering right now/.test(v.down ?? ""), "the government's site is down: said beside its button, with the answers kept", v.down);
  await press(p, "Copy the link"); ok(await p.evaluate(() => window.__copied) === `${BASE}/visas-thanks.html?session_id=${s.id}`, "the link copies"); await shot(s, "15-down");
  later(s.id, "2 hours"); await sweep(); ok(!to("ten@example.com").length); on.mail = true; later(s.id, "2 hours"); await sweep(); ok(to("ten@example.com").some((x) => /ready to send/.test(x.subject)), "and the email goes when mail comes on"); await p.context().close();
});

await part("11", "every visa on sale is prepared, and nothing in it waits for a person", async () => {
  const off = []; let n = 0; const { preparedFor } = await import("../supabase/functions/visa/order.ts");
  for (const pl of DATA.places) for (const r of pl.routes.filter((x) => x.sell)) { n++; const from = r.only?.[0] ?? "US", x = preparedFor({ route: r.id, to: pl.code, from }, { ...TRIP, name: "Ada Lovelace" }, DATA, "a@b.co"); if (!x?.ready || !x.where.url.startsWith("https://") || (!r.portal && !x.letter) || /team/i.test(JSON.stringify(x))) off.push(r.id); }
  ok(n > 100 && !off.length, `${n} visas on sale: each ready from the seven answers, with the government's page and a letter where it's an embassy's`, off);
  ok((await db.rpc("people_waiting")).data.filter((x) => x.where === "visa_orders").length === 0, "after all of the above, no visa order waits for a person", (await db.rpc("people_waiting")).data);
});

await b.close(); server.close(); if (!process.env.KEEP_DB) psql(`drop database ${DB} with (force)`, "postgres");
console.log(bad ? `\nFAILED ${bad} of ${good + bad}` : `\nvisa-through: ${good} checks passed`); process.exit(bad ? 1 : 0);
