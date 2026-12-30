#!/usr/bin/env node
/* node scripts/rfp-walk.mjs: the proposal room (/app/rfp) in a browser and by hand, against Supabase's own auth server set as the
   live one is (an account's email is marked confirmed without a mail), every migration, and the function itself. Its models
   are answered on this machine (scripts/e2e/rfp-models.ts); nothing is sent anywhere.

   What it holds:
     nobody signed out, and no account with another address, sees the page, a row of its tables, or an answer from it, and a
     look-alike address or an account that changes its email to a placetta.com one is no different;
     a placetta.com address nobody proved gets a mailed code and not a door: a wrong code, another account's code and a used
     one don't open it, the right one does; once that account's address changes it is out;
     nobody writes to the tables but the function, whoever they are, and its worker's step needs the server's own key;
     a request goes in, is read, judged, drafted and scored; an invented client in the draft is a gap by the time anyone sees it;
     a gap is filled, a section rewritten, the Word file and the checklist come down; every screen fits at 375, 768 and 1280.

   --app <folder> the app built for this stack; --out <folder> screenshots. Needs deno, openssl, Postgres 15 or later and
   Playwright (PLAYWRIGHT). */
import { mkdirSync, mkdtempSync, rmSync, existsSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { authServer, buildApp, serveBoth, startStack, API, ROOT } from "./e2e/local.mjs";
const args = process.argv.slice(2), opt = k => { const i = args.indexOf("--" + k); return i < 0 ? "" : args[i + 1]; };
const WORK = mkdtempSync(join(existsSync("/dev/shm") ? "/dev/shm" : tmpdir(), "rfp-")), OUT = resolve(opt("out") || join(ROOT, "qa-out/rfp-walk")); mkdirSync(OUT, { recursive: true });
const HAND = args.includes("--by-hand"), chromium = HAND ? null : (await import(process.env.PLAYWRIGHT || "playwright")).chromium;   // --by-hand: who gets in and who doesn't, with no browser
let failed = 0; const ok = (n, v, why = "") => { if (!v) { failed++; if (process.env.GITHUB_ACTIONS) console.log(`::error title=${n.replace(/[:,\n]/g, " ").slice(0, 120)}::${String(why).replace(/\s+/g, " ").slice(0, 900)}`); } console.log(`${v ? "ok  " : "FAIL"}  ${n}${v || !why ? "" : `: ${String(why).replace(/\s+/g, " ").slice(0, 300)}`}`); };

const [auth, app] = [await authServer(opt("auth")), HAND ? WORK : opt("app") || buildApp(join(WORK, "app"))], stack = await startStack({ auth, work: WORK, mode: "rfp" }), { env, db } = stack, site = serveBoth({ env, app });
const PW = "a-long-local-password-9", H = t => ({ apikey: env.anon, "content-type": "application/json", ...(t ? { authorization: `Bearer ${t}` } : {}) });
const post = async (path, body, t, method = "POST") => { const r = await fetch(API + path, { method, headers: H(t), body: body === undefined ? undefined : JSON.stringify(body) }); const text = await r.text(); let j; try { j = JSON.parse(text); } catch { j = text; } return { status: r.status, body: j }; };
const join_ = async email => { const r = await post("/auth/v1/signup", { email, password: PW }); if (!r.body?.access_token) throw new Error(`${email}: ${JSON.stringify(r.body)}`); return { id: r.body.user.id, t: r.body.access_token, email, session: r.body }; };
const rfp = (t, action, body = {}, h) => h ? fetch(`${API}/functions/v1/rfp`, { method: "POST", headers: { ...H(t), ...h }, body: JSON.stringify({ action, ...body }) }).then(async r => ({ status: r.status, body: await r.json().catch(() => ({})) })) : post("/functions/v1/rfp", { action, ...body }, t);
const TABLES = ["rfp_facts", "rfp_bids", "rfp_docs", "rfp_items", "rfp_parts", "rfp_calls", "rfp_people", "rfp_codes"];
const reads = async t => { let n = 0; for (const x of TABLES) { const r = await post(`/rest/v1/${x}?select=*&limit=5`, undefined, t, "GET"); if (Array.isArray(r.body)) n += r.body.length; } return n; };
const mails = () => stack.ask("/mail");

try {
  const admin = await join_("admin@placetta.com");
  await db(`insert into public.rfp_people (user_id, email, how) values ('${admin.id}', 'admin@placetta.com', 'named by the founder')`);
  const out = await join_("owner@goldenox.example"), like = await join_("admin@placetta.com.evil.example"), sub = await join_("admin@mail.placetta.com"), fake = await join_("somebody@placetta.com");
  /* ---- by hand ---- */
  ok("admin@placetta.com is in", (await rfp(admin.t, "me")).body.standing === "in" && (await reads(admin.t)) > 0);
  const made = (await rfp(admin.t, "create", { title: "One to look for" })).body.bid;
  ok("signed out: the page's function answers nothing", (await rfp("", "me")).status === 401 && (await rfp("", "create")).status === 401 && (await rfp(env.anon, "me")).status === 401);
  ok("signed out: no table gives a row", (await reads("")) === 0);
  for (const [who, p] of [["an account with another address", out], ["admin@placetta.com.evil.example", like], ["admin@mail.placetta.com", sub], ["a placetta.com address nobody proved", fake]]) {
    const tried = await Promise.all(["create", "add", "see", "start", "go", "save", "fill", "apply", "remove", "fact", "read_facts", "judge", "again", "agree", "mark", "nudge", "stop"].map(a => rfp(p.t, a, { bid: made, part: 1, say: "We have forty clients.", state: "confirmed" })));
    ok(`${who}: every action refused`, tried.every(r => r.status === 403), tried.map(r => r.status).join(" "));
    ok(`${who}: not a row of any table`, (await reads(p.t)) === 0);
    const w = await Promise.all([post("/rest/v1/rfp_facts", { kind: "client", say: "We have forty clients." }, p.t), post("/rest/v1/rfp_people", { user_id: p.id, email: p.email, how: "mailed code" }, p.t), post(`/rest/v1/rfp_bids?id=eq.${made}`, { title: "x" }, p.t, "PATCH"), post("/rest/v1/rpc/rfp_code_check", { p_uid: p.id, p_aal: "aal1", p_hash: "x" }, p.t), post("/rest/v1/rpc/rfp_standing", { p_uid: admin.id, p_aal: "aal1" }, p.t)]);
    ok(`${who}: can't write a row, let themselves in, or ask about another account`, w.every(r => r.status >= 400), w.map(r => r.status).join(" "));
  }
  ok("the person let in can't write to the tables either, only the function can", (await post("/rest/v1/rfp_facts", { kind: "client", say: "We have forty clients." }, admin.t)).status >= 400);
  ok("the worker's step needs the server's own key", (await rfp(admin.t, "step", { bid: made })).status === 401 && (await rfp("", "step", { bid: made }, { "x-monitor-key": "guess" })).status === 401);
  // an outsider's account that takes a placetta.com address afterwards: the address alone still opens nothing
  const moved = await fetch(`${API}/auth/v1/user`, { method: "PUT", headers: H(out.t), body: JSON.stringify({ email: "boss@placetta.com" }) }), again = (await post("/auth/v1/token?grant_type=password", { email: "boss@placetta.com", password: PW })).body.access_token ?? out.t;
  ok("an account that changes its address to a placetta.com one still gets nothing", moved.status < 500 && ["no", "prove"].includes((await rfp(again, "me")).body.standing) && (await rfp(again, "create")).status === 403 && (await reads(again)) === 0);
  // the code
  ok("a code goes to the address on the account, only for one of ours", (await rfp(fake.t, "code")).status === 200 && (await rfp(like.t, "code")).status === 403 && (await rfp(sub.t, "code")).status === 403);
  const m = (await mails()).at(-1), code = /\b\d{6}\b/.exec(m?.text ?? "")?.[0] ?? "", other = await join_("other@placetta.com");
  ok("it went to that address alone", m?.to?.length === 1 && m.to[0] === "somebody@placetta.com" && !!code);
  ok("a wrong code doesn't open it, nor does this one in another account", (await rfp(fake.t, "enter", { code: code === "111111" ? "222222" : "111111" })).status === 403 && (await rfp(other.t, "enter", { code })).status === 403);
  ok("the right one does", (await rfp(fake.t, "enter", { code })).body.standing === "in" && (await rfp(fake.t, "me")).body.standing === "in");
  await db(`update auth.users set email = 'left@placetta.com' where id = '${fake.id}'`);
  ok("and stops the day the account's address changes", (await rfp(fake.t, "create")).status === 403 && (await reads(fake.t)) === 0);
  await db(`update public.rfp_people set removed_at = now() where user_id = '${fake.id}'; update auth.users set email = 'somebody@placetta.com' where id = '${fake.id}'`);
  ok("somebody taken off the list is out, and no new code lets them back", (await rfp(fake.t, "me")).body.standing === "no" && (await rfp(fake.t, "code")).status === 403);
  await rfp(admin.t, "remove", { bid: made });

  /* ---- in a browser ---- */
  if (!HAND) {
  const browser = await chromium.launch({ args: ["--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"], ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}) });
  const open = async (who, width, path = "/app/rfp") => {
    const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 812 : 900 }, locale: "en-US", timezoneId: "America/New_York", reducedMotion: "reduce", acceptDownloads: true, hasTouch: width < 600 });
    await ctx.route(u => new URL(u).hostname !== "127.0.0.1", r => r.abort());
    const p = await ctx.newPage(); p.errors = []; p.on("pageerror", e => p.errors.push(e.message)); p.asked = []; p.on("request", r => p.asked.push(r.url()));
    await p.goto(`${site.base}/app/`); if (who) await p.evaluate(s => localStorage.setItem("sb-127-auth-token", JSON.stringify(s)), who.session);
    await p.goto(site.base + path); return p;
  };
  const appear = (p, sel, ms = 20000) => p.locator(sel).first().waitFor({ timeout: ms }).then(() => true, () => false), age = async p => { if (await appear(p, "#age-date", 4000)) { await p.fill("#age-date", "1990-04-12"); await p.locator("form button[type=submit]").click(); } };
  const shot = async (p, name) => { await p.waitForTimeout(250); const wide = await p.evaluate(() => { const w = innerWidth, off = [...document.querySelectorAll(".rfp *, .rfp-modal *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > w + 1 || r.left < -1) && !e.closest(".rfp-wide, .rfp-paper, .rfp-hide"); }); return [document.documentElement.scrollWidth > w ? "page" : "", ...off.slice(0, 3).map(e => e.className || e.tagName)].filter(Boolean); }); await p.screenshot({ path: join(OUT, `${name}.png`), fullPage: true }); ok(`${name} fits`, !wide.length, wide.join(", ")); };
  const stranger = await open(null, 1280); ok("signed out: the address shows sign-in and none of the room", await appear(stranger, "input[type=email]") && !(await stranger.locator(".rfp").count()) && !stranger.asked.some(u => /\/Room-/.test(u)));
  const guest = await open(like, 1280); await age(guest); await guest.waitForTimeout(2500);
  ok("another account: its own Placetta opens, and the room's code is never fetched", !(await guest.locator(".rfp").count()) && !guest.asked.some(u => /\/Room-/.test(u)) && (await guest.locator("body").innerText()).length > 20);
  const newbie = await open(other, 375); await age(newbie); ok("an unproved address: asked for the code, nothing else", await appear(newbie, ".rfp-prove") && !(await newbie.locator(".rfp-top nav").count())); await shot(newbie, "prove-375"); await newbie.locator("text=Email me a code").click(); await appear(newbie, "#rfp-code"); await newbie.fill("#rfp-code", /\b\d{6}\b/.exec((await mails()).at(-1).text)[0]); await newbie.locator("text=Open the page").click(); ok("and in once it is typed", await appear(newbie, ".rfp-drop"));

  const p = await open(admin, 1280); await age(p);
  ok("the team's page opens", await appear(p, ".rfp-drop")); await shot(p, "new-1280");
  const RFP = "CITY OF EXAMPLETON\nRFP 27-004 Permit tracking software\nProposals are due in twenty days at 5:00 PM.\nThe answer has a limit of 10 pages.\nApproach: 60 points.\nExperience: 40 points.\nThe vendor must show each application on one page.\nThe vendor must train city staff before the start.\nThe vendor must carry general liability insurance of $1,000,000.\nThe vendor shall give two references for similar work.";
  await p.setInputFiles(".rfp-drop input", [{ name: "RFP 27-004.txt", mimeType: "text/plain", buffer: Buffer.from(RFP) }]); await p.locator("text=Start reading").click();
  ok("a request is read, judged and drafted", await appear(p, ".rfp-score", 5000) || await (async () => { await appear(p, ".rfp-tabs"); for (let i = 0; i < 60; i++) { const [b] = await db("select stage, note from public.rfp_bids limit 1"); if (["ready", "failed", "held"].includes(b?.stage)) return b.stage === "ready"; await p.waitForTimeout(1000); } return false; })(), JSON.stringify(await db("select stage, note, tries from public.rfp_bids")));
  await p.waitForTimeout(4000); const at = p.url();
  ok("the open question (insurance) keeps it from being a plain yes", /once these are settled/.test(await p.locator(".rfp-call").innerText()));
  const items = await db("select n, kind, page, quote, answered from public.rfp_items order by n"); ok("every requirement is on the checklist, in the buyer's words", ["train city staff", "liability insurance", "two references", "on one page"].every(w => items.some(x => x.n && x.quote.includes(w))));
  const bodies = (await db("select body from public.rfp_parts order by n")).map(x => x.body).join("\n"); ok("an invented past (“served 412 cities”) never stands: it is a gap", !/^We have served 412 cities/m.test(bodies) && /NEED: proof for this, or cut it: “We have served 412/.test(bodies), bodies);
  await shot(p, "decision-1280"); await p.locator("text=Checklist").click(); await shot(p, "checklist-1280");
  await p.locator(".rfp-check button").first().click(); ok("a line opens the page it came from, with the words marked", await appear(p, ".rfp-paper mark")); await shot(p, "page-1280"); await p.locator(".rfp-modal >> text=Close").click();
  const [sheet] = await Promise.all([p.waitForEvent("download"), p.locator(".rfp-bar .sbtn").click()]); ok("the checklist comes down as a workbook", /checklist\.xlsx$/.test(sheet.suggestedFilename()) && statSync(await sheet.path()).size > 1500);
  await p.locator(".rfp-tabs >> text=Draft").click(); await shot(p, "draft-1280");
  const [doc] = await Promise.all([p.waitForEvent("download"), p.locator("text=Download for Word").click()]); ok("the draft comes down for Word", /proposal\.docx$/.test(doc.suggestedFilename()) && statSync(await doc.path()).size > 3000);
  await p.locator("text=Make them agree").click(); for (let i = 0; i < 40; i++) { await p.waitForTimeout(700); if (i > 3 && (await db("select stage from public.rfp_bids limit 1"))[0].stage === "ready") break; } ok("two sections that disagree are made to agree, and the draft is whole again", (await db("select count(*)::int n from public.rfp_parts where state <> 'done'"))[0].n === 0 && await appear(p, ".rfp-score h2 >> text=/of 100/"));
  await p.locator('.rfp-gap[aria-disabled="false"]', { hasText: "two references" }).click(); await p.fill(".rfp-ask textarea", "Jane Roe, City of Sampleville, 555-0100."); await shot(p, "gap-1280"); await p.locator("text=Use this").click();
  ok("an answered gap is a confirmed fact with a name on it", await appear(p, "text=Update the draft") && (await db("select confirmed_by from public.rfp_facts where say like 'Jane Roe%'"))[0]?.confirmed_by === "admin@placetta.com");
  await p.locator("button:has-text('Update the draft')").click(); for (let i = 0; i < 40; i++) { if ((await db("select stage from public.rfp_bids limit 1"))[0].stage === "ready" && i > 3) break; await p.waitForTimeout(700); } ok("and the draft is worked again", (await db("select count(*)::int n from public.rfp_parts where state <> 'done'"))[0].n === 0);
  await p.locator(".rfp-top >> text=What we can say").click(); ok("what may be said is a list a person keeps", await appear(p, ".rfp-facts")); await shot(p, "facts-1280"); await p.locator(".rfp-h >> text=Add a fact").click(); await shot(p, "fact-1280"); await p.keyboard.press("Escape");
  for (const width of [375, 768]) { const q = await open(admin, width); await age(q); await appear(q, ".rfp-rows"); await shot(q, `list-${width}`); for (const t of ["", "/checklist", "/draft"]) { await q.goto(at.replace(/\/(checklist|draft)$/, "") + t); await appear(q, ".rfp-tabs"); await shot(q, `${t.slice(1) || "decision"}-${width}`); } await q.goto(site.base + "/app/rfp/facts"); await appear(q, ".rfp-facts"); await shot(q, `facts-${width}`); ok(`nothing broke at ${width}`, !q.errors.length, q.errors.join("; ")); }
  await p.goto(site.base + "/app/rfp"); await appear(p, ".rfp-rows"); await shot(p, "list-1280"); ok("nothing broke at 1280", !p.errors.length, p.errors.join("; "));
  await browser.close(); }
  const told = await stack.ask("/paid"); ok("nothing outside was called, and no function broke", !told.calls.length && !told.errors.length, JSON.stringify(told).slice(0, 300));
} catch (e) { failed++; ok("the walk itself", false, e.message.slice(0, 800)); failed--; console.log(stack.log().split("\n").filter(l => !/"level":"(info|warning)"/.test(l)).slice(-8).join("\n")); }
site.close(); await stack.stop(); rmSync(WORK, { recursive: true, force: true });
console.log(failed ? `${failed} failed` : "all passed"); process.exit(failed ? 1 : 0);
