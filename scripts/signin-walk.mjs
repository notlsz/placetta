#!/usr/bin/env node
/* npm run test:signin: Continue with Google, Continue with Microsoft and Continue with phone, each from the button to the
   paywall, in a browser, against Supabase's own auth server and every migration (scripts/e2e/signin.ts). Google,
   Microsoft and Twilio Verify are answered on this machine; no account is made anywhere and nothing is sent.

   What it holds, for each way in:
     the button shows and signs a new person in; the age question comes; they set up a workspace; the paywall is the
     only screen, after a reload too; stopping the paywall's request doesn't open the workspace;
     their own session can't mark the workspace paid, file, run Odelia, use her in the browser, or use her voice, and no
     paid service is called for them; once the plan is on (as Stripe's webhook sets it), the workspace opens;
     the same person signs in again to the same account.
   And: canceling at Google says so; a wrong code says so; a number that can't be texted says so; a stranger who made a
   password account on someone's email is out once its owner comes in with Google; a Microsoft account that claims an
   email Microsoft doesn't vouch for never gets into the account that has it.

   --app <folder>  a build made for this stack (VITE_SUPABASE_URL=http://127.0.0.1:54321); made here if absent
   --auth <folder> the auth server (bin/auth and etc/auth/migrations); fetched from ghcr.io if absent
   Needs deno, openssl, Postgres 15 or later and Playwright (PLAYWRIGHT). */
import { spawn, execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf("--" + k); return i < 0 ? "" : args[i + 1]; };
const ROOT = resolve(new URL("..", import.meta.url).pathname), WORK = mkdtempSync(join(existsSync("/dev/shm") ? "/dev/shm" : tmpdir(), "signin-"));
const OUT = resolve(opt("out") || join(ROOT, "qa-out/signin-walk")); mkdirSync(OUT, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright");

const GOTRUE = "v2.188.1";
async function authServer() {
  if (opt("auth")) return opt("auth");
  const dir = join(ROOT, "node_modules/.cache/placetta-e2e", `gotrue-${GOTRUE}`);
  if (existsSync(join(dir, "bin/auth"))) return dir;
  const get = async (u, h) => { const r = await fetch(u, { headers: h }); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r; };
  const { token } = await (await get("https://ghcr.io/token?scope=repository:supabase/gotrue:pull")).json();
  const H = { Authorization: `Bearer ${token}`, Accept: "application/vnd.oci.image.index.v1+json,application/vnd.oci.image.manifest.v1+json" }, B = "https://ghcr.io/v2/supabase/gotrue/";
  let m = await (await get(`${B}manifests/${GOTRUE}`, H)).json();
  if (m.manifests) m = await (await get(`${B}manifests/${m.manifests.find(x => x.platform.architecture === (process.arch === "arm64" ? "arm64" : "amd64")).digest}`, H)).json();
  mkdirSync(dir, { recursive: true });
  for (const l of m.layers) {
    const b = Buffer.from(await (await get(`${B}blobs/${l.digest}`, H)).arrayBuffer());
    try { execFileSync("tar", ["-xzf", "-", "-C", dir, "--strip-components=2", "usr/local/bin/auth"], { input: b, stdio: ["pipe", "ignore", "ignore"], maxBuffer: 1 << 28 }); } catch { /* not in this layer */ }
    try { execFileSync("tar", ["-xzf", "-", "-C", dir, "--strip-components=2", "usr/local/etc/auth/migrations"], { input: b, stdio: ["pipe", "ignore", "ignore"], maxBuffer: 1 << 28 }); } catch { /* not in this layer */ }
  }
  if (!existsSync(join(dir, "bin/auth"))) throw new Error("the auth server wasn't in its image");
  return dir;
}

let failed = 0; const ok = (n, v, why = "") => { if (!v) failed++; console.log(`${v ? "ok  " : "FAIL"}  ${n}${v || !why ? "" : `: ${String(why).replace(/\s+/g, " ").slice(0, 300)}`}`); };
const auth = await authServer();
const stack = spawn("deno", ["run", "-A", "--no-check", "--no-lock", "--node-modules-dir=none", join(ROOT, "scripts/e2e/signin.ts"), auth, WORK], { stdio: ["pipe", "pipe", "pipe"] });
let log = ""; stack.stderr.on("data", d => (log += d));
const env = await new Promise((yes, no) => { let b = ""; stack.stdout.on("data", d => { b += d; const m = /READY (\{.*\})/.exec(b); if (m) yes(JSON.parse(m[1])); }); stack.on("exit", () => no(new Error("the stack didn't start:\n" + log.slice(-3000)))); });
const API = "http://127.0.0.1:54321", APP = `http://127.0.0.1:${env.app}`;
const db = async q => { const r = await (await fetch(`http://127.0.0.1:${env.control}/sql`, { method: "POST", body: q })).json(); if (r.error) throw new Error(r.error); return r; };
const paid = async () => (await fetch(`http://127.0.0.1:${env.control}/paid`)).json();
const as = async w => (await fetch(`http://127.0.0.1:${env.providers}/as`, { method: "POST", body: JSON.stringify(w) })).json();

let appDir = opt("app");
if (!appDir) {
  appDir = join(WORK, "site");
  execFileSync("npx", ["vite", "build", "--outDir", join(appDir, "app"), "--emptyOutDir", "--logLevel", "error"], { cwd: ROOT, stdio: "inherit", env: { ...process.env, VITE_SUPABASE_URL: API, VITE_SUPABASE_KEY: "e2e-anon", VITE_TURNSTILE_SITE_KEY: "" } });
}
const TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2", ".avif": "image/avif" };
const site = createServer((q, r) => {
  const path = decodeURIComponent(q.url.split("?")[0]); let f = join(appDir, path);
  if (!existsSync(f) || statSync(f).isDirectory()) f = /\.\w+$/.test(path) ? "" : join(appDir, "app/index.html");
  if (!f || !existsSync(f)) { r.writeHead(404); return r.end(); }
  let b = readFileSync(f); if (/\.js$/.test(f) && b.includes("e2e-anon")) b = Buffer.from(b.toString().replaceAll("e2e-anon", env.anon));
  r.writeHead(200, { "content-type": TYPE[extname(f)] ?? "application/octet-stream" }); r.end(b);
}).listen(env.app, "127.0.0.1");

const browser = await chromium.launch({ args: ["--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"] });
const back = (url, q) => { const u = new URL(url), r = new URL(u.searchParams.get("redirect_uri")); r.searchParams.set("state", u.searchParams.get("state")); for (const [k, v] of Object.entries(q)) r.searchParams.set(k, v); return r.href; };
async function person({ lang = "en", width = 1280, cancel = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 840 }, locale: lang === "zh" ? "zh-CN" : "en-US", timezoneId: "America/New_York", reducedMotion: "reduce" });
  await ctx.addInitScript(l => { localStorage.setItem("placetta-lang", l); localStorage.setItem("placetta-agent-lang", l); localStorage.setItem("placetta-tour-1", "1"); }, lang);
  await ctx.route(u => new URL(u).hostname !== "127.0.0.1", r => r.abort());
  // the hop to Google or Microsoft: where the auth server sends the browser is kept, and the person comes straight back
  const seen = [];
  await ctx.route(u => new URL(u).pathname === "/auth/v1/authorize", async r => {
    const to = (await fetch(r.request().url(), { redirect: "manual" })).headers.get("location") ?? ""; seen.push(to);
    return r.fulfill({ status: 302, headers: { location: back(to, cancel ? { error: "access_denied", error_description: "The user denied access" } : { code: "one-time" }) } });
  });
  const p = await ctx.newPage(); p.errors = []; p.on("pageerror", e => p.errors.push(e.message)); p.on("console", m => { if (/ErrorBoundary|broke|Cannot read/.test(m.text())) p.errors.push(m.text().slice(0, 700)); });
  return { ctx, p, seen };
}
const text = p => p.locator("body").innerText();
const appear = (p, sel, ms = 20000) => p.locator(sel).first().waitFor({ timeout: ms }).then(() => true, () => false);
const session = p => p.evaluate(() => { const k = Object.keys(localStorage).find(x => /-auth-token$/.test(x)); return k ? JSON.parse(localStorage.getItem(k)) : null; });
const call = async (t, path, body, method = "POST", extra = {}) => { const r = await fetch(API + path, { method, headers: { apikey: env.anon, authorization: `Bearer ${t}`, "content-type": "application/json", ...extra }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, body: await r.text() }; };
async function setUp(p) {
  if (await appear(p, "#age-date")) { await p.fill("#age-date", "1990-04-12"); await p.locator("form button[type=submit]").click(); }
}
async function onboard(p) {
  if (await appear(p, "[data-verified] .sbtn", 1500)) await p.click("[data-verified] .sbtn");
  if (!(await appear(p, "#onb-line"))) return false;
  await p.fill("#onb-line", "Coffee shop in Austin, TX"); await p.locator("#onb-agree").check(); await p.waitForTimeout(300); await p.click("form.onb button[type=submit]");
  for (let i = 0; i < 25 && !(await p.locator(".pay").count()); i++) {
    if (await p.locator("#onb-legal").count()) await p.locator(".onb-skipall").click().catch(() => p.click("form.onb button[type=submit]"));
    else if (await p.locator("#onb-q").count()) await p.locator(".onb-act3 .sbtn.line").click();
    else if (await p.locator("[data-plan-next]").count()) await p.locator("[data-plan-next]").first().click();
    await p.waitForTimeout(400);
  }
  return appear(p, ".pay");
}

/** Everything someone who hasn't paid could try with their own session. */
async function cantSkip(name, p) {
  const s = await session(p), t = s.access_token, uid = s.user.id, before = (await paid()).calls.length;
  const [w] = await db(`select w.id from public.workspaces w join public.workspace_members m on m.workspace_id = w.id where m.user_id = '${uid}'`);
  ok(`${name}: the database says unpaid`, (await db(`select public.plan_paid('${w.id}') v`))[0].v === false);
  await p.reload(); ok(`${name}: a reload stays on the paywall`, await appear(p, ".pay"));
  await p.route("**/rest/v1/rpc/paywall_status", r => r.abort()); await p.reload();
  const held = await appear(p, "text=/couldn't check your plan|无法查询您的方案/"); await p.waitForTimeout(500);
  ok(`${name}: stopping the paywall's request doesn't open the workspace`, held && !(await p.locator("main.content").count()), await text(p));
  await p.unroute("**/rest/v1/rpc/paywall_status"); await p.reload(); await appear(p, ".pay");
  for (const [what, r] of [
    ["mark the workspace paid", await call(t, `/rest/v1/billing?workspace_id=eq.${w.id}`, { subscription_status: "active", comped: true }, "PATCH", { prefer: "return=representation" })],
    ["add a paid billing row", await call(t, "/rest/v1/billing", { workspace_id: w.id, subscription_status: "active", comped: true })],
    ["file an application", await call(t, "/rest/v1/filings", { workspace_id: w.id, app_id: "x", title: { en: "x" }, agency: { en: "x" }, payload: {} })],
    ["ask Odelia", await call(t, "/functions/v1/agent-run", { action: "start", workspace_id: w.id, text: "File my permits", prompt: "File my permits", lang: "en", mode: "chat" })],
    ["use Odelia in the browser", await call(t, "/functions/v1/browser-step", { workspace_id: w.id, task: "Fill this form in", home: "https://example.gov/form", page: { url: "https://example.gov/form", title: "Form", text: "Name", elements: [{ i: 0, tag: "input", type: "text", label: "Name" }] } })],
    ["have a reply read aloud", await call(t, "/functions/v1/tts", { workspace_id: w.id, text: "Hello", lang: "en" })],
    ["have a dictation edited", await call(t, "/functions/v1/tts", { action: "polish", workspace_id: w.id, text: "open a shop um in austin", lang: "en" })],
    ["talk with Odelia", await call(t, "/functions/v1/voice", { action: "session", workspace_id: w.id, lang: "en" })],
  ]) ok(`${name}: can't ${what} (${r.status})`, r.status >= 400 || r.body === "[]", r.body);
  const after = await paid();
  ok(`${name}: no paid service was called`, after.calls.length === before, after.calls.slice(before).join(", "));
  ok(`${name}: still unpaid after all of it`, (await db(`select public.plan_paid('${w.id}') v`))[0].v === false);
  return { ws: w.id, uid };
}
async function pays(name, p, ws) {
  await db(`update public.billing set subscription_status = 'active', subscription_plan = 'store', paid_locations = 1 where workspace_id = '${ws}'`);   // what the Stripe webhook writes
  await p.reload(); ok(`${name}: with the plan on, the workspace opens`, await appear(p, "main.content h1", 30000), (await text(p)).slice(0, 200));
}

try {
  /* ---- Google and Microsoft ---- */
  for (const [name, key, button, who, lang, width] of [
    ["Google", "google", /Continue with Google/, { sub: "g-1", email: "mei@goldenox.example", name: "Mei Chen" }, "en", 1280],
    ["Microsoft", "microsoft", /使用 Microsoft 继续/, { sub: "m-1", email: "li@harborcafe.example", name: "Li Wei", verified: true }, "zh", 375],
  ]) {
    await as({ [key]: who });
    const { ctx, p, seen } = await person({ lang, width });
    await p.goto(`${APP}/app/`); const b = p.getByRole("button", { name: button });
    ok(`${name}: the button shows`, await b.waitFor({ timeout: 20000 }).then(() => true, () => false));
    await p.screenshot({ path: `${OUT}/${key}-1-signin.png` });
    await b.click(); await setUp(p);
    const s = await session(p);
    ok(`${name}: signed in as the person who came back`, s?.user?.email === who.email, JSON.stringify(s?.user?.email));
    ok(`${name}: asked only for who they are`, seen.length === 1 && /^https:\/\/(accounts\.google\.com|login\.microsoftonline\.com)\//.test(seen[0]) && /scope=[^&]*email/.test(seen[0]) && !/drive|gmail|mail\.read|files/i.test(seen[0]), seen[0]);
    ok(`${name}: sets up a workspace and lands on the paywall`, await onboard(p), (await text(p)).slice(0, 300));
    await p.screenshot({ path: `${OUT}/${key}-2-paywall.png` });
    const { ws, uid } = await cantSkip(name, p); await pays(name, p, ws);
    await p.screenshot({ path: `${OUT}/${key}-3-workspace.png` });
    ok(`${name}: no error on any page`, !p.errors.length, p.errors.join(" | ")); await ctx.close();
    const again = await person({ lang, width }); await again.p.goto(`${APP}/app/`); await again.p.getByRole("button", { name: button }).click();
    ok(`${name}: signing in again opens the same workspace`, await appear(again.p, "main.content h1", 30000) && (await session(again.p)).user.id === uid); await again.ctx.close();
  }
  { const { ctx, p } = await person({ cancel: true }); await p.goto(`${APP}/app/`); await p.getByRole("button", { name: /Continue with Google/ }).click();
    ok("canceling at Google says so, on the sign-in screen", await appear(p, "text=/Sign-in was canceled/") && await p.locator("#gate-email").isVisible(), (await text(p)).slice(0, 300)); await ctx.close(); }

  /* ---- phone ---- */
  { const { ctx, p } = await person({ width: 375 }); const go = async () => { await p.goto(`${APP}/app/`); await p.getByRole("button", { name: /Continue with phone/ }).click(); };
    await go(); await p.screenshot({ path: `${OUT}/phone-1-number.png` });
    await p.fill("#gate-phone", "(212) 555-0142"); await p.getByRole("button", { name: "Send code" }).click();
    ok("phone: the code screen comes", await appear(p, "#gate-pcode"), await text(p));
    ok("phone: one text went, to that number", (await as({})).texts.map(t => t.to.replace(/\D/g, "")).join() === "12125550142", JSON.stringify((await as({})).texts));
    await p.fill("#gate-pcode", "111111"); await p.getByRole("button", { name: "Sign in", exact: true }).click();
    ok("phone: a wrong code says so and lets no one in", await appear(p, "text=/wrong or has expired/") && !(await session(p)), await text(p));
    await p.fill("#gate-pcode", "246810"); await p.getByRole("button", { name: "Sign in", exact: true }).click(); await setUp(p);
    ok("phone: asked once for an email, for renewal notices", await appear(p, "#gate-add-email"), (await text(p)).slice(0, 200)); await p.screenshot({ path: `${OUT}/phone-2-email.png` });
    await p.fill("#gate-add-email", "mei@goldenox.example"); await p.getByRole("button", { name: "Continue" }).click();
    ok("phone: an email that has an account is refused", await appear(p, "text=/already has a Placetta account/"), await text(p));
    await p.fill("#gate-add-email", "phone.owner@goldenox.example"); await p.getByRole("button", { name: "Continue" }).click();
    ok("phone: a new email gets a link to confirm it, and they can go on", await appear(p, "text=/Open the link we sent/"), await text(p)); await p.getByRole("button", { name: "Continue" }).click();
    ok("phone: sets up a workspace and lands on the paywall", await onboard(p), (await text(p)).slice(0, 300)); await p.screenshot({ path: `${OUT}/phone-3-paywall.png` });
    const { ws, uid } = await cantSkip("phone", p);
    ok("phone: the email waits on the account to be confirmed", (await db(`select email_change from auth.users where id = '${uid}'`))[0].email_change === "phone.owner@goldenox.example");
    await pays("phone", p, ws); ok("phone: no error on any page", !p.errors.length, p.errors.join(" | ")); await ctx.close();
    const x = await person(); await x.p.goto(`${APP}/app/`); await x.p.getByRole("button", { name: /Continue with phone/ }).click(); await x.p.fill("#gate-phone", "212 555 0142");
    await x.p.waitForTimeout(1200); await x.p.getByRole("button", { name: "Send code" }).click(); await appear(x.p, "#gate-pcode"); await x.p.fill("#gate-pcode", "246810"); await x.p.getByRole("button", { name: "Sign in", exact: true }).click();
    ok("phone: signing in again opens the same workspace", await appear(x.p, "main.content h1", 30000) && (await session(x.p)).user.id === uid && !x.p.errors.length, x.p.errors.join(" | ") + (await text(x.p)).slice(0, 200)); await x.ctx.close(); }

  /* ---- someone else's email ---- */
  const pw = { email: "victim@gmail.example", password: "the-stranger-chose-this" };
  const signUp = JSON.parse((await call(env.anon, "/auth/v1/signup", pw)).body), stranger = signUp.user?.id;
  ok("(a stranger can make a password account on an email while Confirm email is off)", !!signUp.access_token && !!stranger, JSON.stringify(signUp));
  await as({ google: { sub: "g-victim", email: pw.email, name: "The Owner" } });
  { const { ctx, p } = await person(); await p.goto(`${APP}/app/`); await p.getByRole("button", { name: /Continue with Google/ }).click(); await appear(p, "#age-date");
    const s = await session(p); ok("the email's owner comes in with Google", s?.user?.email === pw.email, JSON.stringify(s?.user));
    const again = await call(env.anon, "/auth/v1/token?grant_type=password", pw); ok("the stranger's password no longer works", again.status === 400, again.body);
    const old = await call(env.anon, "/auth/v1/token?grant_type=refresh_token", { refresh_token: signUp.refresh_token }); ok("the stranger's session is over", old.status >= 400, old.body);
    ok("the owner stays signed in", (await call(s.access_token, "/auth/v1/user", null, "GET")).status === 200); await ctx.close(); }
  // Microsoft's token with no word on the email (the optional claim isn't turned on), and with a plain no
  for (const [how, more] of [["says nothing of", {}], ["doesn't vouch for", { edov: false }]]) {
  await as({ microsoft: { sub: "m-liar", email: "mei@goldenox.example", name: "Not Mei", ...more } });
  { const { ctx, p } = await person(); await p.goto(`${APP}/app/`); await p.getByRole("button", { name: /Continue with Microsoft/ }).click(); await p.waitForTimeout(4000);
    const s = await session(p), [mei] = await db("select user_id from auth.identities where provider = 'google' and provider_id = 'g-1'");
    ok(`a Microsoft account whose email Microsoft ${how} doesn't reach the account that has it`, s?.user?.id !== mei.user_id, (await text(p)).slice(0, 200));
    ok("and is told to sign in the way they did before", !s && await appear(p, "text=/Sign in the way you did before/", 5000), (await text(p)).slice(0, 300)); await ctx.close(); } }
  // an email Microsoft made up first, then its owner with Google
  await as({ microsoft: { sub: "m-early", email: "early@gmail.example", name: "Early" }, google: { sub: "g-early", email: "early@gmail.example", name: "The Owner" } });
  { const one = await person(); await one.p.goto(`${APP}/app/`); await one.p.getByRole("button", { name: /Continue with Microsoft/ }).click(); await appear(one.p, "#age-date"); const a1 = await session(one.p);
    ok("a Microsoft account on an email no one has gets its own account, not proof of the email", !!a1 && (await db(`select public.email_proven('${a1?.user.id}') v`))[0].v === false);
    const two = await person(); await two.p.goto(`${APP}/app/`); await two.p.getByRole("button", { name: /Continue with Google/ }).click(); await appear(two.p, "#age-date"); const a2 = await session(two.p);
    ok("the owner, with Google, gets in and the Microsoft account is cut off", a2?.user?.email === "early@gmail.example" && (await db(`select count(*)::int n from auth.identities where user_id = '${a2.user.id}' and provider = 'azure'`))[0].n === 0
      && (await call(env.anon, "/auth/v1/token?grant_type=refresh_token", { refresh_token: a1.refresh_token })).status >= 400);
    await one.ctx.close(); await two.ctx.close(); }
  const u = await as({}); ok("the auth server asked for nothing unexpected", !u.unknown.length, u.unknown.join(", "));
  const f = await paid(); ok("no server function failed", !f.errors.length, f.errors.join(" | "));
} catch (e) { failed++; console.log("FAIL  the walk stopped: " + (e.stack || e)); }
await browser.close(); site.close(); stack.stdin.end(); await new Promise(r => { stack.on("exit", r); setTimeout(r, 8000); });
rmSync(WORK, { recursive: true, force: true });
if (failed) console.log(log.split("\n").filter(l => /"level":"(error|warning)"/.test(l) && !/DEPREC/.test(l)).slice(-8).join("\n"));
console.log(failed ? `\n${failed} failed` : "\nGoogle, Microsoft and phone all sign in, and none gets past the paywall.");
process.exit(failed ? 1 : 0);
