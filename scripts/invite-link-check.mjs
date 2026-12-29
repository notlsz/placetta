#!/usr/bin/env node
/* Invite links, in a real browser that isn't signed in (docs/LESSONS.md, "invited people couldn't get in").
   The lesson's properties prove the address is read right (src/cloud/link.ts); the end-to-end test proves the email
   and the join on the server (scripts/e2e/run.ts, g3). This is the part between: the built app, opened at each shape
   of link, must sign the invited person in, take the token out of the address, offer a password, then ask the server
   to join them before it reads their workspaces. A used link must land on sign-in and say so.

   npm run test:invite builds the app (its backend at an address nothing listens on: every call is answered here),
   serves it, and runs. CI runs it with the other browser checks (Dec 4: the screen after the email link went in, this
   check was only run by hand, and the lapsed-invite case stopped on the new screen unnoticed; docs/LESSONS.md).
   APP=<url> runs it on a build already served instead. Playwright: $PLAYWRIGHT, then the project's, then the filer's
   playwright-core (what CI installs), then a global copy; CHROME to a browser to use. */
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = resolve(new URL("..", import.meta.url).pathname);
const API = (process.env.API || "http://127.0.0.1:54999").replace(/\/$/, "");
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
  .catch(() => import("/home/claude/.npm-global/lib/node_modules/playwright/index.mjs"));

let APP = process.env.APP ? process.env.APP.replace(/\/?$/, "/") : "";
if (!APP) {
  const dir = mkdtempSync(join(tmpdir(), "placetta-invite-"));
  console.log("Building the app ...");
  const b = spawnSync("npx", ["vite", "build", "--outDir", join(dir, "app"), "--emptyOutDir", "--logLevel", "error"], { stdio: "inherit", cwd: ROOT,
    env: { ...process.env, VITE_SUPABASE_URL: API, VITE_SUPABASE_KEY: "sb_publishable_test", VITE_PREVIEW: "", VITE_TURNSTILE_SITE_KEY: "" } });
  if (b.status !== 0 || !existsSync(join(dir, "app", "index.html"))) { console.error("test:invite: the build failed"); process.exit(1); }
  const port = await new Promise(ok => { const sv = createServer(); sv.listen(0, () => { const n = sv.address().port; sv.close(() => ok(n)); }); });
  const server = spawn("python3", ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", dir], { stdio: "ignore" });
  process.on("exit", () => { server.kill(); rmSync(dir, { recursive: true, force: true }); });
  cpSync(join(ROOT, "site", "app-boot.js"), join(dir, "app-boot.js"));   // the page's own guard, which draws the frame, as the site serves it
  APP = `http://127.0.0.1:${port}/app/`;
  for (let i = 0; i < 50; i++) { try { if ((await fetch(APP)).ok) break; } catch { /* not up yet */ } await new Promise(r => setTimeout(r, 100)); }
}

const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const jwt = (sub, email) => `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub, email, aud: "authenticated", role: "authenticated", aal: "aal1", amr: [{ method: "otp", timestamp: 1 }], session_id: sub, exp: Math.floor(Date.now() / 1000) + 3600 })}.sig`;
const person = (id, email) => ({ id, aud: "authenticated", role: "authenticated", email, email_confirmed_at: "2026-12-01T00:00:00Z", app_metadata: { provider: "email", providers: ["email"] }, user_metadata: {}, identities: [], factors: [], created_at: "2026-12-01T00:00:00Z" });
const session = u => ({ access_token: jwt(u.id, u.email), refresh_token: "refresh-" + u.id, token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: u });
const INVITEE = { ...person("11111111-1111-4111-8111-111111111111", "invitee@example.com"), invited_at: "2026-12-01T00:00:00Z" };
const INVITER = person("22222222-2222-4222-8222-222222222222", "owner@example.com");
const WS = "33333333-3333-4333-8333-333333333333";

let failed = 0;
const check = (name, ok, detail) => { console.log(`  ${ok ? "pass" : "FAIL"}  ${name}${ok || detail === undefined ? "" : "  " + JSON.stringify(detail)}`); if (!ok) failed++; };

/** A fresh browser profile with the backend answered here. `calls` is every request to it, in order. */
async function open(browser, url, { before, lapsed, slow = 0, rows, joins = { n: 0 } } = {}) {
  const ctx = await browser.newContext({ viewport: { width: Number(process.env.W || 1280), height: 800 }, locale: "en-US" });
  const page = await ctx.newPage();
  const calls = [], errors = [];
  let joined = false;
  page.on("pageerror", e => errors.push(String(e)));
  await ctx.route(API + "/**", async route => {
    const req = route.request(), u = new URL(req.url()), path = u.pathname;
    const body = (() => { try { return req.postDataJSON() ?? {}; } catch { return {}; } })();
    const who = (() => { try { return JSON.parse(Buffer.from((req.headers().authorization ?? "").split(".")[1] ?? "", "base64url").toString()); } catch { return null; } })();
    if (req.method() !== "OPTIONS") calls.push({ method: req.method(), path, body, sub: who?.sub ?? null, at: Date.now() });
    const json = async (data, status = 200) => { if (slow) await new Promise(r => setTimeout(r, slow)); return route.fulfill({ status, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(data) }).catch(() => undefined); };
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" } });
    if (path === "/auth/v1/verify") return body.token_hash === "good-token" ? json(session(INVITEE)) : json({ code: 403, error_code: "otp_expired", msg: "Email link is invalid or has expired" }, 403);
    if (path === "/auth/v1/user") return json(who?.sub === INVITER.id ? INVITER : INVITEE);
    if (path === "/auth/v1/token") return json(session(who?.sub === INVITER.id ? INVITER : INVITEE));
    if (path.startsWith("/auth/v1/")) return json({});
    if (path === "/rest/v1/rpc/accept_invites" && rows) { const n = joins.n; joins.n = 0; if (n) rows.push(joins.row); return json(n); }
    if (path === "/rest/v1/rpc/accept_invites") { joined = !lapsed; return json(lapsed ? 0 : 1); }
    if (path === "/rest/v1/rpc/my_workspaces" && rows) return json(rows);
    if (path === "/rest/v1/rpc/paywall_status" && rows) return json({ paid: true, grace_until: null });
    if (path === "/rest/v1/rpc/my_workspaces") return json(joined ? [{ id: WS, name: "Golden Bowl", state: {}, authorized_at: null, created_at: "2026-12-01T00:00:00Z", role: "viewer" }] : []);
    if (path === "/rest/v1/rpc/age_status") return json({ confirmed: true, at: "2026-12-01T00:00:00Z" });
    if (path === "/rest/v1/rpc/sso_for_email") return json({ required: false });
    if (path === "/rest/v1/rpc/whoami") return json({ id: who?.sub ?? INVITEE.id, email: who?.email ?? INVITEE.email, staff: false, staff_email: false });
    if (path.startsWith("/rest/v1/rpc/")) return json(null);
    if (path.startsWith("/rest/v1/")) return json([]);
    return json({});
  });
  if (before) await before(page);
  await page.goto(url, { waitUntil: "domcontentloaded" });
  return { ctx, page, calls, errors };
}
const settle = (page, fn, ms = 15000) => page.waitForFunction(fn, null, { timeout: ms }).then(() => true, () => false);
const text = page => page.evaluate(() => document.body.innerText);

const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}) });
try {
  /* 1. our own invite email: ?token_hash=…&type=invite */
  console.log("our invite email (?token_hash)");
  {
    const { ctx, page, calls, errors } = await open(browser, `${APP}?token_hash=good-token&type=invite`);
    const shown = await settle(page, () => document.querySelectorAll("input[type=password]").length >= 2);
    const verify = calls.filter(c => c.path === "/auth/v1/verify");
    check("the token is redeemed once, as an invite", verify.length === 1 && verify[0].body.token_hash === "good-token" && verify[0].body.type === "invite", verify);
    check("the invited person lands on the set-a-password step, signed in", shown, (await text(page)).slice(0, 200));
    check("the token is gone from the address", !/token_hash|good-token|type=invite/.test(page.url()), page.url());
    check("nothing has joined them yet (the password step comes first)", !calls.some(c => c.path.endsWith("/accept_invites")));
    // skip the password: the second button of the step ("Not now")
    const skipped = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find(x => /not now|skip|later/i.test(x.textContent ?? "")); b?.click(); return !!b; });
    check("the password can be skipped", skipped, await text(page));
    await settle(page, () => !document.querySelector("input[type=password]"));
    await page.waitForTimeout(1500);
    // everything is asked for at once (src/cloud/askAll.ts), the workspaces too: what counts is that they're read again once the join has answered
    const i = calls.findIndex(c => c.path.endsWith("/accept_invites")), w = calls.findIndex((c, k) => k > i && c.path.endsWith("/my_workspaces"));
    check("the app asks the server to join them", i >= 0 && calls[i].sub === INVITEE.id, calls.filter(c => c.path.includes("/rpc/")).map(c => c.path.split("/").pop()));
    check("and reads their workspaces after it", i >= 0 && w > i, { accept: i, workspaces: w });
    const t = await text(page);
    check("they aren't asked to set up a new workspace", !/Set up your workspace|What are you opening|创建工作区/i.test(t), t.slice(0, 240));
    check("no error on the page", errors.length === 0, errors.slice(0, 2));
    await ctx.close();
  }

  /* 2. Supabase's own invite email: #access_token=…&refresh_token=…&type=invite */
  console.log("Supabase's own invite email (#access_token)");
  {
    const s = session(INVITEE);
    const { ctx, page, calls } = await open(browser, `${APP}#access_token=${s.access_token}&expires_in=3600&refresh_token=${s.refresh_token}&token_type=bearer&type=invite`);
    const shown = await settle(page, () => document.querySelectorAll("input[type=password]").length >= 2);
    check("the session in the address is adopted", shown, (await text(page)).slice(0, 200));
    check("without redeeming anything", !calls.some(c => c.path === "/auth/v1/verify"));
    check("the tokens are gone from the address", !/access_token|refresh_token/.test(page.url()), page.url());
    await ctx.close();
  }

  /* 3. the inviter opens the invitee's link on their own browser: the invitee's session wins */
  console.log("an invite link opened where someone else is signed in");
  {
    const key = `sb-${new URL(API).hostname.split(".")[0]}-auth-token`;
    const { ctx, page, calls } = await open(browser, `${APP}?token_hash=good-token&type=invite`, { before: async p => { await p.addInitScript(([k, v]) => { if (!sessionStorage.getItem("seeded")) { localStorage.setItem(k, v); sessionStorage.setItem("seeded", "1"); } }, [key, JSON.stringify(session(INVITER))]); } });
    await settle(page, () => document.querySelectorAll("input[type=password]").length >= 2);
    const stored = await page.evaluate(k => localStorage.getItem(k) ?? "", key);
    check("the invited person is the one signed in", stored.includes(INVITEE.id) && !stored.includes(INVITER.id), stored.slice(0, 120));
    check("nothing was read as the other person after the link", !calls.slice(calls.findIndex(c => c.path === "/auth/v1/verify") + 1).some(c => c.sub === INVITER.id && c.path.startsWith("/rest/")));
    await ctx.close();
  }

  /* 4. a link that was already used: sign-in, with a way forward */
  console.log("a used or expired link");
  for (const [name, url] of [["Supabase's (#error_code)", `${APP}#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired`], ["ours (?token_hash, refused)", `${APP}?token_hash=spent-token&type=invite`]]) {
    const { ctx, page } = await open(browser, url);
    const said = await settle(page, () => /already used or has expired/i.test(document.body.innerText));
    const t = await text(page);
    check(`${name}: the sign-in screen says the link is spent`, said, t.slice(0, 240));
    check(`${name}: and offers a code by email`, /code/i.test(t) && !!(await page.$("input[type=email]")), t.slice(0, 240));
    check(`${name}: the address is clean`, !/error_code|token_hash/.test(page.url()), page.url());
    await ctx.close();
  }

  /* 5. the invite ran out or was withdrawn before they opened it: they're told, not dropped on a blank setup */
  console.log("an invite that lapsed before they signed in");
  {
    const s = session(INVITEE);
    const { ctx, page, calls, errors } = await open(browser, `${APP}#access_token=${s.access_token}&expires_in=3600&refresh_token=${s.refresh_token}&token_type=bearer&type=magiclink`, { lapsed: true });
    // after an email link, the screen that says who signed in comes first (src/cloud/Paywall.tsx Verified, Abridge's
    // "Sign-in Successful"), as the other walks click through it (scripts/qa-walk.mjs); then the app opens and says it
    await settle(page, () => !!document.querySelector("[data-verified]") || /invite has expired or was withdrawn/i.test(document.body.innerText));
    if (await page.$("[data-verified]")) {
      const v = await text(page);
      check("the screen after the link names who signed in", v.includes(INVITEE.email), v.slice(0, 200));
      await page.click("[data-verified] .sbtn");
    }
    const said = await settle(page, () => /invite has expired or was withdrawn/i.test(document.body.innerText));
    const t = await text(page);
    check("they're told the invite lapsed and what to do", said && /send it again/i.test(t), t.slice(0, 300));
    check("and can still set up a workspace of their own", /What are you opening/i.test(t), t.slice(0, 300));
    check("the join was tried first", calls.some(c => c.path.endsWith("/accept_invites")));
    check("no error on the page", errors.length === 0, errors.slice(0, 2));
    await page.screenshot({ path: process.env.SHOT || "/tmp/invite-lapsed.png" });
    await ctx.close();
  }

  /* 6. somebody signed in here opens the app on a slow line: each answer takes 0.7 s. Their workspace's frame is there from
     the first moment, everything is asked for at once, and nothing that is drawn waits for a third answer (it was ten in a
     row, three to four seconds on a good line; docs/LESSONS.md, 2026-12-27) */
  console.log("opening a workspace on a slow line");
  {
    const key = `sb-${new URL(API).hostname.split(".")[0]}-auth-token`, SLOW = 700, mine = [{ id: WS, name: "Golden Bowl", state: {}, authorized_at: "2026-12-01T00:00:00Z", created_at: "2026-12-01T00:00:00Z", role: "owner" }];
    const before = async p => { await p.addInitScript(([k, v]) => { localStorage.setItem(k, v);
      const look = () => { const T = (window.__t ??= {}); if (!T.frame && document.querySelector("#boot.in .bs u")) T.frame = Date.now(); if (!T.app && document.querySelector(".shell .side")) T.app = Date.now(); if (document.querySelector(".gate-card")) T.card = true; requestAnimationFrame(look); }; requestAnimationFrame(look); }, [key, JSON.stringify(session(INVITER))]); };
    const joins = { n: 0, row: { ...mine[0], id: "44444444-4444-4444-8444-444444444444", name: "Lucky Star" } };
    const { ctx, page, calls, errors } = await open(browser, APP, { slow: SLOW, rows: mine, joins, before });
    const drew = () => settle(page, () => !!window.__t?.app, 30000), names = l => l.map(c => c.path.split("/").pop());
    /** What the first screen is made of, and how many answers of it stood one behind another: one that left after another's answer had come waited for it. */
    const PART = ["sso_for_email", "age_status", "whoami", "my_workspaces", "hq_stores", "paywall_status", "audit_log", "billing", "filings", "documents", "integrations", "agency_logins", "terms_status"];
    const turns = (list, to) => { let n = 0, end = 0; for (const c of list.filter(x => x.at <= to && PART.includes(x.path.split("/").pop()))) if (c.at >= end) { n++; end = c.at + SLOW; } return n; };
    const first = await drew(), t1 = await page.evaluate(() => window.__t), n1 = turns(calls, t1.app), lead = names(calls.filter(c => c.at < calls[0].at + SLOW * .8));
    check("the first time: two turns, not ten", first && n1 <= 2, { turns: n1, calls: names(calls).join(" ") });
    check("who they are, their age, their company's rule and their workspaces leave together", ["whoami", "age_status", "sso_for_email", "my_workspaces", "hq_stores"].every(x => lead.includes(x)), lead);
    check("their workspace's frame stands there before the first answer, and no other screen comes between", t1.frame < calls[0].at + SLOW && !t1.card, { frame: t1.frame - calls[0].at, card: !!t1.card });
    await page.waitForTimeout(SLOW * 2); calls.length = 0; await page.reload({ waitUntil: "domcontentloaded" }); const second = await drew(), t2 = await page.evaluate(() => window.__t), n2 = turns(calls, t2.app);
    check("the next time one: the workspace open here before is asked for with the rest, each part once", second && n2 === 1 && PART.every(x => names(calls).filter(y => y === x).length === 1), { turns: n2, calls: names(calls).join(" ") });
    // a team's invite that is found meanwhile: the workspace they're in stays as it is, with what they were typing, and it's said
    joins.n = 1; await page.waitForTimeout(SLOW * 2); await page.reload({ waitUntil: "domcontentloaded" }); await drew();
    const box = page.locator(".composer textarea").first(); await box.fill("the lease is signed"); let opened = 0; page.on("framenavigated", f => { if (f === page.mainFrame()) opened++; });
    const told = await settle(page, () => /You joined 1 team workspace/.test(document.body.innerText), 9000);
    check("an invite found meanwhile is said, and nothing they were doing moves", told && !opened && await box.inputValue() === "the lease is signed" && !(await page.evaluate(() => window.__t.card)), { told, opened, box: await box.inputValue().catch(() => "gone") });
    // and with nobody there it holds still: a glow that didn't show wrote forty styles a frame, on every page, for as long as the app was
    // open (docs/LESSONS.md, 2026-12-27). Out of the holidays' snow, which stops when the page is left
    joins.n = 0; await page.evaluate(() => sessionStorage.setItem("placetta-xmas", "0")); await page.reload({ waitUntil: "domcontentloaded" }); await drew(); await page.waitForTimeout(7000);
    const wrote = await page.evaluate(() => new Promise(done => { const P = CSSStyleDeclaration.prototype, was = P.setProperty; let n = 0; P.setProperty = function (k, ...a) { if (String(k).startsWith("--vb-")) n++; return was.call(this, k, ...a); }; setTimeout(() => { P.setProperty = was; done(n); }, 3000); }));
    check("with nobody touching it the page is left alone: the glow round the box writes nothing while it doesn't show", wrote === 0, { wrote });
    check("no error on the page", errors.length === 0, errors.slice(0, 2));
    await ctx.close();
  }
} finally { await browser.close(); }
console.log(failed ? `\n${failed} check(s) failed.` : "\nAll invite link checks passed.");
process.exit(failed ? 1 : 0);
