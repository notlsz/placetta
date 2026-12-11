// npm run test:team: Settings, Team, end to end on this machine (the same local stack as test:e2e: a throwaway Postgres
// with every migration, PostgREST, the stand-in Supabase gateway and the real team, file and billing functions, with mail
// going to a local Resend stub that keeps every email). It walks what the Team page says, as each role would:
//   "Owners approve filings, payments and messages, and manage billing. Admins invite people, change roles and set up
//    single sign-on and SCIM. Members do the day-to-day work with Odelia. Viewers can read everything and change
//    nothing. Every role change goes in the audit trail."
// An invite is sent, its email read, its link followed the way the app follows it, and the invited person signs in and
// lands in the workspace with the role they were given. Then every role is tried against what it may and may not do,
// roles change and people leave (each in the audit trail), and the edges: an invite to someone with an account, to
// someone already on the team, the same email twice, in another case, canceled, expired, and a link that would send
// people to another site. One line per check; exits 1 on any failure.
import { signJwt, startStack, userJwt, type Stack } from "./infra.ts";

const out = (s: string) => Deno.stdout.writeSync(new TextEncoder().encode(s + "\n"));
const VERBOSE = Deno.env.get("E2E_VERBOSE") === "1";
for (const k of ["log", "error", "warn", "info"] as const) {
  const orig = console[k].bind(console);
  console[k] = (...a: unknown[]) => { if (VERBOSE) orig(...a); };
}

const APP = "https://app.placetta.test";
const SERVICE_KEY = await signJwt({ role: "service_role" }), ANON_KEY = await signJwt({ role: "anon" });
const ENV: Record<string, string> = {
  SUPABASE_URL: "http://127.0.0.1:54321", SUPABASE_SERVICE_ROLE_KEY: SERVICE_KEY, SUPABASE_ANON_KEY: ANON_KEY,
  APP_ORIGINS: APP, RESEND_API_KEY: "re_e2e", MAIL_FROM: "Placetta <hello@placetta.test>", RECORDS: "off",
  STRIPE_SECRET_KEY: "sk_test_e2e", STRIPE_WEBHOOK_SECRET: "whsec_e2e", ANTHROPIC_API_KEY: "sk-ant-e2e",
};
for (const [k, v] of Object.entries(ENV)) Deno.env.set(k, v);

const stubs = await import("./stubs.ts");
stubs.patchFetch((u) => u.hostname === "127.0.0.1" || u.hostname === "localhost");
const gw = await import("./gateway.ts");
const { GATEWAY } = gw;
const { recorded } = stubs;

/* ------------------------------ checks ------------------------------ */

const results: { name: string; ok: boolean }[] = [];
let group = "";
function check(name: string, ok: unknown, detail?: unknown) {
  const pass = !!ok;
  results.push({ name: `${group}: ${name}`, ok: pass });
  out(`${pass ? "  pass" : "  FAIL"}  ${group}: ${name}${pass ? "" : `\n          ${String(typeof detail === "string" ? detail : JSON.stringify(detail) ?? "").slice(0, 700)}`}`);
}
async function scenario(name: string, f: () => Promise<void>) {
  group = name;
  out(`\n${name}`);
  const before = gw.fnErrors.length + stubs.stubErrors.length + stubs.blockedHosts.length;
  try { await f(); await gw.settle(); } catch (e) { check("ran to the end", false, (e as Error)?.stack ?? String(e)); }
  const errs = [...gw.fnErrors, ...stubs.stubErrors, ...stubs.blockedHosts.map((h) => `blocked request to ${h}`)];
  if (errs.length > before) check("no function crashed and nothing left the sandbox", false, errs.slice(before).join("\n"));
}

/* ------------------------------ helpers ------------------------------ */

type Who = { id: string; email: string; jwt: string };
// deno-lint-ignore no-explicit-any
type Res = { status: number; data: any };
async function call(name: string, body: unknown, jwt?: string): Promise<Res> {
  const res = await fetch(`${GATEWAY}/functions/v1/${name}`, {
    method: "POST", body: JSON.stringify(body),
    headers: { "Content-Type": "application/json", apikey: ANON_KEY, ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}) },
  });
  const text = await res.text();
  let data: unknown = text;
  try { data = JSON.parse(text); } catch { /* text */ }
  return { status: res.status, data };
}
async function rest(path: string, o: { jwt?: string; method?: string; body?: unknown; prefer?: string } = {}): Promise<Res> {
  const res = await fetch(`${GATEWAY}/rest/v1/${path}`, {
    method: o.method ?? "GET", body: o.body === undefined ? undefined : JSON.stringify(o.body),
    headers: { apikey: ANON_KEY, Authorization: `Bearer ${o.jwt ?? ANON_KEY}`, "Content-Type": "application/json", ...(o.prefer ? { Prefer: o.prefer } : {}) },
  });
  const text = await res.text();
  let data: unknown = text;
  try { data = text ? JSON.parse(text) : null; } catch { /* text */ }
  return { status: res.status, data };
}
const rpc = (fn: string, args: Record<string, unknown>, jwt: string) => rest(`rpc/${fn}`, { method: "POST", body: args, jwt });
const emails = (m: number) => recorded.slice(m).filter((r) => r.service === "resend");
const mailTo = (m: number, to: string) => emails(m).filter((e) => (e.body.to ?? []).map((x: string) => x.toLowerCase()).includes(to.toLowerCase()));
const linkIn = (mail: { body: { text?: string } } | undefined) => {
  const href = /https?:\/\/[^\s"<]+token_hash=[0-9a-f]+[^\s"<]*/.exec(String(mail?.body.text ?? ""))?.[0] ?? "";
  return href ? new URL(href) : null;
};

/* ------------------------------ the run ------------------------------ */

let stack: Stack | null = null;
let gateway: { stop: () => Promise<void> } | null = null;
const t0 = Date.now();
out("Placetta team test");
try {
  stack = await startStack((s) => out(`  ${s}`));
  const sql = stack.sql;
  await gw.loadFunctions(["team", "file", "billing", "scim", "sso"]);
  gateway = gw.startGateway(sql, stack.restPort);

  const mkUser = async (email: string, o: { confirmed?: boolean } = {}) => {
    const id = crypto.randomUUID();
    await sql`insert into auth.users (id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
              values (${id}, 'authenticated', 'authenticated', ${email}, ${o.confirmed === false ? null : new Date()}, now(), now(), ${sql.json({ provider: "email", providers: ["email"] })}, '{}')`;
    await sql`insert into auth.identities (user_id, provider) values (${id}, 'email')`;
    return id;
  };
  const who = async (email: string): Promise<Who> => { const id = await mkUser(email); return { id, email, jwt: await userJwt({ id, email }) }; };
  /** What following the email's link does: the app redeems the one-time token (verifyOtp), which confirms the email and
   *  signs them in as the account the token was made for; then the app opens and accepts their invites. */
  const followLink = async (url: URL | null): Promise<Who | null> => {
    const hash = url?.searchParams.get("token_hash");
    const l = gw.authLinks.find((x) => x.hash === hash);
    if (!l) return null;
    await sql`update auth.users set email_confirmed_at = coalesce(email_confirmed_at, now()), last_sign_in_at = now() where id = ${l.userId}`;
    const [u] = await sql`select email from auth.users where id = ${l.userId}`;
    return { id: l.userId, email: String(u.email), jwt: await userJwt({ id: l.userId, email: String(u.email) }) };
  };

  const owner = await who("admin@teamtest.example");
  let ws = "";
  const roleOf = async (uid: string) => ((await sql`select role from public.workspace_members where workspace_id = ${ws} and user_id = ${uid}`)[0]?.role as string | undefined);
  /** Audit lines since a mark: what each says, in English. */
  const auditSince = async (fromId: number) =>
    (await sql`select id, actor, actor_id, action->>'en' as action, object->>'en' as object, detail->>'en' as detail from public.audit_log where workspace_id = ${ws} and id > ${fromId} order by id`) as unknown as
      { id: number; actor: string; actor_id: string | null; action: string; object: string; detail: string | null }[];
  const auditMark = async () => Number((await sql`select coalesce(max(id), 0) as m from public.audit_log where workspace_id = ${ws}`)[0].m);

  await scenario("setup", async () => {
    const r = await rpc("create_workspace", { p_name: "Teamtest Tea", p_state: { business: { en: "Teamtest Tea", zh: "茶" } }, p_authorized: true }, owner.jwt);
    check("the owner has a workspace", r.status === 200 && typeof r.data === "string", r);
    ws = r.data;
    await sql`update public.billing set comped = true where workspace_id = ${ws}`;
    const t = await rpc("team_list", { ws }, owner.jwt);
    check("the Team page lists them as the owner, marked as you", t.status === 200 && t.data?.me === "owner" && t.data.members.length === 1 && t.data.members[0].you === true && t.data.members[0].email === owner.email, t);
  });

  /* ---------------- 1. a new person, from the invite to signing in ---------------- */
  let member: Who | null = null;
  await scenario("1. invite a new person", async () => {
    const markMail = recorded.length, markAudit = await auditMark();
    // typed as people type: spaces and capitals
    const inv = await call("team", { action: "invite", workspace_id: ws, email: "  Jo.Rivera@Example.COM ", role: "member", return_url: `${APP}/app/` }, owner.jwt);
    check("the owner invites a teammate as a member", inv.status === 200 && typeof inv.data?.id === "string" && inv.data?.sent === "invite", inv);
    const mail = mailTo(markMail, "jo.rivera@example.com");
    check("one email goes out, to the address in lower case", mail.length === 1 && mail[0].body.to[0] === "jo.rivera@example.com", mail.map((m) => m.body.to));
    check("it's from Placetta's address and says who invited them to which workspace",
      /hello@placetta\.test/.test(String(mail[0]?.body.from)) && String(mail[0]?.body.subject).includes(owner.email) && String(mail[0]?.body.subject).includes("Teamtest Tea"), mail[0]?.body.subject);
    const url = linkIn(mail[0]);
    check("its link goes to the app's own address, /app/, with a one-time token", url?.origin === APP && url.pathname === "/app/" && !!url.searchParams.get("token_hash") && url.searchParams.get("type") === "invite", url?.toString());
    check("and names the workspace, so the app opens that one after sign-in", url?.searchParams.get("ws") === ws, url?.toString());
    check("the same link is behind the button in the HTML email", !!url && String(mail[0]?.body.html ?? "").includes(url.searchParams.get("token_hash")!));
    const t = await rpc("team_list", { ws }, owner.jwt);
    check("the Team page shows the invite as waiting, as a member", t.data?.invites?.length === 1 && t.data.invites[0].email === "jo.rivera@example.com" && t.data.invites[0].role === "member", t.data);
    const a = await auditSince(markAudit);
    check("the invite is in the audit trail, with the role", a.some((x) => x.action === "Invited someone" && x.object === "jo.rivera@example.com" && x.detail === "As Member" && x.actor_id === owner.id), a);

    member = await followLink(url);
    check("following the link signs them in as the invited email", member?.email === "jo.rivera@example.com", member);
    check("before the app accepts, they're not on the workspace", member && await roleOf(member.id) === undefined);
    const access = await rpc("access_status", {}, member!.jwt);
    check("early access doesn't stop them: an open invite lets them in", access.status === 200 && access.data?.open === true, access);
    const joined = await rpc("accept_invites", {}, member!.jwt);
    check("signing in joins them with the role they were invited as", joined.data === 1 && await roleOf(member!.id) === "member", joined);
    const mine = await rpc("my_workspaces", {}, member!.jwt);
    check("the workspace they land in is the one they were invited to, as a member", mine.data?.length === 1 && mine.data[0].id === ws && mine.data[0].role === "member", mine.data);
    const t2 = await rpc("team_list", { ws }, owner.jwt);
    check("the Team page now lists them and no longer shows the invite", t2.data?.members?.some((m: { email: string; role: string }) => m.email === "jo.rivera@example.com" && m.role === "member") && t2.data.invites.length === 0, t2.data);
    const a2 = await auditSince(markAudit);
    check("their joining is in the audit trail", a2.some((x) => x.action === "Joined the workspace" && x.object === "jo.rivera@example.com" && x.actor_id === member!.id), a2);
    check("the link works once: signing in again joins nothing more", (await rpc("accept_invites", {}, member!.jwt)).data === 0);
  });

  /* ---------------- 2. someone who already has a Placetta account ---------------- */
  let admin: Who | null = null, viewer: Who | null = null;
  await scenario("2. invite people who already have accounts", async () => {
    // an account kept with capitals (an old sign-up or SSO); the invite is typed in lower case
    const id = await mkUser("Ada.Admin@Example.com");
    admin = { id, email: "Ada.Admin@Example.com", jwt: "" };
    const markMail = recorded.length, links = gw.authLinks.length;
    const inv = await call("team", { action: "invite", workspace_id: ws, email: "ada.admin@example.com", role: "admin", return_url: `${APP}/app/` }, owner.jwt);
    const mail = mailTo(markMail, "ada.admin@example.com");
    const url = linkIn(mail[0]);
    check("someone with an account gets a sign-in link, not a second account", inv.status === 200 && inv.data?.sent === "sign_in_link" && url?.searchParams.get("type") === "magiclink" && gw.authLinks.slice(links).every((l) => l.userId === id), { inv, url: url?.toString() });
    check("the sign-in link goes to the app's own address too, naming the workspace", url?.origin === APP && url.pathname === "/app/" && url.searchParams.get("ws") === ws, url?.toString());
    const signed = await followLink(url);
    check("its link signs them in to their own account", signed?.id === id, signed);
    admin.jwt = signed!.jwt;
    check("signing in joins them as an admin, though the account's email has capitals", (await rpc("accept_invites", {}, admin.jwt)).data === 1 && await roleOf(id) === "admin");

    viewer = await who("vic.viewer@example.com");
    await call("team", { action: "invite", workspace_id: ws, email: viewer.email, role: "viewer" }, owner.jwt);
    check("a viewer joins as a viewer", (await rpc("accept_invites", {}, viewer.jwt)).data === 1 && await roleOf(viewer.id) === "viewer");
    const t = await rpc("team_list", { ws }, viewer.jwt);
    check("a viewer sees the team but no invites", t.status === 200 && t.data?.me === "viewer" && t.data.members.length === 4 && t.data.invites.length === 0, t.data);
  });

  /* ---------------- 3. what each role may do ---------------- */
  await scenario("3. owners approve, admins manage people, members work, viewers read", async () => {
    const m = member!, a = admin!, v = viewer!;
    // reading: everyone on the workspace, viewers included
    for (const [name, p] of [["owner", owner], ["admin", a], ["member", m], ["viewer", v]] as const) {
      const r = await rest(`workspaces?id=eq.${ws}&select=id,name`, { jwt: p.jwt });
      const au = await rest(`audit_log?workspace_id=eq.${ws}&select=id&limit=1`, { jwt: p.jwt });
      check(`the ${name} reads the workspace and its audit trail`, r.status === 200 && r.data?.length === 1 && au.status === 200 && au.data?.length === 1, { r, au });
    }
    // the day-to-day work: members and up change the workspace; viewers can't
    const state = (await sql`select state from public.workspaces where id = ${ws}`)[0].state;
    for (const [name, p, may] of [["member", m, true], ["admin", a, true], ["viewer", v, false]] as const) {
      const r = await rest(`workspaces?id=eq.${ws}`, { method: "PATCH", jwt: p.jwt, body: { state: { ...state, note: `by ${name}` } }, prefer: "return=representation" });
      const saved = (await sql`select state->>'note' as n from public.workspaces where id = ${ws}`)[0].n;
      check(may ? `a ${name} can change the workspace` : `a ${name} can't change the workspace`, may ? r.status < 300 && saved === `by ${name}` : (r.data?.length ?? 0) === 0 && saved !== `by ${name}`, { r, saved });
    }
    // approving a filing is the owner's alone
    const filing = { workspace_id: ws, app_id: "app-x", title: { en: "Permit", zh: "许可" }, fee_estimate: 0, payload: { fields: [] } };
    for (const [name, p] of [["admin", a], ["member", m], ["viewer", v]] as const) {
      const r = await rest("filings", { method: "POST", jwt: p.jwt, body: filing, prefer: "return=representation" });
      check(`a ${name} can't approve a filing`, r.status >= 400, r);
    }
    const ok = await rest("filings", { method: "POST", jwt: owner.jwt, body: filing, prefer: "return=representation" });
    check("the owner approves a filing", ok.status < 300 && ok.data?.[0]?.approved_by === owner.id, ok);
    for (const [name, p] of [["admin", a], ["member", m]] as const) {
      const send = await call("file", { workspace_id: ws, filing_id: ok.data?.[0]?.id, action: "start" }, p.jwt);
      check(`a ${name} can't send a filing`, send.status === 403, send);
    }
    // billing is the owner's
    for (const [name, p] of [["admin", a], ["member", m], ["viewer", v]] as const) {
      const b = await call("billing", { action: "portal", workspace_id: ws }, p.jwt);
      check(`a ${name} can't manage billing`, b.status === 403 && /owner/i.test(b.data?.error?.message ?? ""), b);
    }
    // people: owners and admins
    for (const [name, p] of [["member", m], ["viewer", v]] as const) {
      const inv = await call("team", { action: "invite", workspace_id: ws, email: `from.${name}@example.com`, role: "member" }, p.jwt);
      const role = await rpc("set_member_role", { ws, p_user: owner.id, p_role: "viewer" }, p.jwt);
      const rm = await call("team", { action: "remove", workspace_id: ws, user_id: a.id }, p.jwt);
      check(`a ${name} can't invite, change a role or remove anyone`, inv.status === 403 && role.status >= 400 && rm.status >= 400 && await roleOf(owner.id) === "owner" && await roleOf(a.id) === "admin", { inv, role, rm });
    }
    const aInv = await call("team", { action: "invite", workspace_id: ws, email: "new.hire@example.com", role: "member" }, a.jwt);
    check("an admin invites people", aInv.status === 200, aInv);
    const aOwner = await call("team", { action: "invite", workspace_id: ws, email: "boss@example.com", role: "owner" }, a.jwt);
    check("but not as an owner", aOwner.status === 400 && /owner/i.test(aOwner.data?.error?.message ?? ""), aOwner);
    const aDemote = await rpc("set_member_role", { ws, p_user: owner.id, p_role: "member" }, a.jwt);
    const aRemove = await call("team", { action: "remove", workspace_id: ws, user_id: owner.id }, a.jwt);
    check("an admin can't demote or remove an owner", aDemote.status >= 400 && aRemove.status >= 400 && await roleOf(owner.id) === "owner", { aDemote, aRemove });
    const aPromote = await rpc("set_member_role", { ws, p_user: m.id, p_role: "owner" }, a.jwt);
    check("an admin can't make an owner", aPromote.status >= 400 && await roleOf(m.id) === "member", aPromote);
    // single sign-on and SCIM: owners and admins
    for (const [name, p, may] of [["admin", a, true], ["member", m, false], ["viewer", v, false]] as const) {
      const s = await rpc("security_settings", { ws }, p.jwt);
      check(may ? `an ${name} opens single sign-on and SCIM settings` : `a ${name} can't open single sign-on and SCIM settings`, may ? s.status === 200 : s.status >= 400, s);
    }
    const tok = await rpc("scim_token_create", { ws }, a.jwt);
    check("an admin makes a SCIM token", /^scim_/.test(String(tok.data?.token ?? "")), tok);
    check("a member can't", (await rpc("scim_token_create", { ws }, m.jwt)).status >= 400);
    // the audit export: owners and admins
    check("an admin exports the audit trail; a member can't", (await rpc("audit_export", { ws, p_from: null, p_to: null }, a.jwt)).status === 200 && (await rpc("audit_export", { ws, p_from: null, p_to: null }, m.jwt)).status >= 400);
  });

  /* ---------------- 4. role changes and removal, each in the audit trail ---------------- */
  await scenario("4. role changes and removal go in the audit trail", async () => {
    const m = member!, a = admin!, v = viewer!;
    const mark = await auditMark();
    const r1 = await rpc("set_member_role", { ws, p_user: v.id, p_role: "member" }, a.jwt);
    check("an admin makes the viewer a member", r1.status < 300 && await roleOf(v.id) === "member", r1);
    const r2 = await rpc("set_member_role", { ws, p_user: m.id, p_role: "owner" }, owner.jwt);
    check("the owner makes a member an owner", r2.status < 300 && await roleOf(m.id) === "owner", r2);
    const r3 = await rpc("set_member_role", { ws, p_user: m.id, p_role: "admin" }, owner.jwt);
    check("and back to admin", r3.status < 300 && await roleOf(m.id) === "admin", r3);
    const same = await rpc("set_member_role", { ws, p_user: m.id, p_role: "admin" }, owner.jwt);
    const a1 = await auditSince(mark);
    check("each change is one line, with who and from what to what", same.status < 300
      && a1.filter((x) => x.action === "Changed a role").length === 3
      && a1.some((x) => x.action === "Changed a role" && x.object === v.email && x.detail === "Viewer to Member" && x.actor_id === a.id)
      && a1.some((x) => x.action === "Changed a role" && x.object === m.email && x.detail === "Member to Owner" && x.actor_id === owner.id)
      && a1.some((x) => x.action === "Changed a role" && x.object === m.email && x.detail === "Owner to Admin"), a1);
    const last = await rpc("set_member_role", { ws, p_user: owner.id, p_role: "admin" }, owner.jwt);
    check("the last owner can't step down", last.status >= 400 && /another owner/.test(last.data?.message ?? "") && await roleOf(owner.id) === "owner", last);
    const lastOut = await call("team", { action: "remove", workspace_id: ws, user_id: owner.id }, owner.jwt);
    check("or leave", lastOut.status === 400 && await roleOf(owner.id) === "owner", lastOut);

    const mark2 = await auditMark();
    const rm = await call("team", { action: "remove", workspace_id: ws, user_id: v.id }, a.jwt);
    check("an admin removes someone", rm.status === 200 && await roleOf(v.id) === undefined, rm);
    const gone = await rest(`workspaces?id=eq.${ws}&select=id`, { jwt: v.jwt });
    const goneTeam = await rpc("team_list", { ws }, v.jwt);
    const goneMine = await rpc("my_workspaces", {}, v.jwt);
    check("the removed person reaches nothing in it from that moment", gone.data?.length === 0 && goneTeam.status >= 400 && !goneMine.data?.some((w: { id: string }) => w.id === ws), { gone, goneTeam, goneMine });
    const left = await call("team", { action: "remove", workspace_id: ws, user_id: m.id }, m.jwt);
    check("anyone can leave", left.status === 200 && await roleOf(m.id) === undefined, left);
    const a2 = await auditSince(mark2);
    check("removal and leaving are in the audit trail", a2.some((x) => x.action === "Removed from the workspace" && x.object === v.email && x.actor_id === a.id)
      && a2.some((x) => x.action === "Left the workspace" && x.object === m.email && x.actor_id === m.id), a2);
    // they come back by a new invite, with the new role
    const back = await call("team", { action: "invite", workspace_id: ws, email: m.email, role: "viewer" }, owner.jwt);
    check("someone who left can be invited back", back.status === 200 && (await rpc("accept_invites", {}, m.jwt)).data === 1 && await roleOf(m.id) === "viewer", back);
  });

  /* ---------------- 5. the edges ---------------- */
  await scenario("5. edges: duplicates, cases, cancels, expiry, links", async () => {
    const a = admin!;
    const t0 = await rpc("team_list", { ws }, owner.jwt);
    const open0 = t0.data?.invites?.length ?? 0;
    // already on the team, in any case
    const dupMember = await call("team", { action: "invite", workspace_id: ws, email: "ADA.ADMIN@example.com", role: "member" }, owner.jwt);
    check("someone already on the team can't be invited again, whatever the case", dupMember.status === 400 && /already on this workspace/.test(dupMember.data?.error?.message ?? "") && await roleOf(a.id) === "admin", dupMember);
    // the same email twice: one invite, the newer role
    const markMail = recorded.length;
    const d1 = await call("team", { action: "invite", workspace_id: ws, email: "twice@example.com", role: "member" }, owner.jwt);
    const d2 = await call("team", { action: "invite", workspace_id: ws, email: "TWICE@example.com", role: "viewer" }, owner.jwt);
    const t1 = await rpc("team_list", { ws }, owner.jwt);
    const twice = (t1.data?.invites ?? []).filter((i: { email: string }) => i.email === "twice@example.com");
    check("inviting the same email twice keeps one invite, with the newer role", d1.status === 200 && d2.status === 200 && d1.data?.id === d2.data?.id && twice.length === 1 && twice[0].role === "viewer", { d1, d2, twice });
    const mails = mailTo(markMail, "twice@example.com");
    check("each invite emails them, still as an invite: they haven't signed in yet", mails.length === 2 && d2.data?.sent === "invite" && linkIn(mails[1])?.searchParams.get("type") === "invite", { n: mails.length, d2 });
    const lastUrl = linkIn(mails[mails.length - 1]);
    const twiceWho = await followLink(lastUrl);
    check("the newest email's link signs them in and joins them with the newer role", !!twiceWho && (await rpc("accept_invites", {}, twiceWho.jwt)).data === 1 && await roleOf(twiceWho.id) === "viewer", lastUrl?.toString());
    // canceled
    const markA = await auditMark();
    const c = await call("team", { action: "invite", workspace_id: ws, email: "cancel.me@example.com", role: "member" }, owner.jwt);
    const cUrl = linkIn(mailTo(markMail, "cancel.me@example.com")[0]);
    const rv = await rpc("revoke_invite", { p_id: c.data?.id }, a.jwt);
    check("an admin cancels an invite", rv.status < 300, rv);
    const t2 = await rpc("team_list", { ws }, owner.jwt);
    check("it leaves the Team page", !(t2.data?.invites ?? []).some((i: { email: string }) => i.email === "cancel.me@example.com"));
    check("canceling is in the audit trail", (await auditSince(markA)).some((x) => x.action === "Canceled an invite" && x.object === "cancel.me@example.com" && x.actor_id === a.id));
    const cWho = await followLink(cUrl);
    check("a canceled invite's link signs them in but joins them to nothing", !!cWho && (await rpc("accept_invites", {}, cWho.jwt)).data === 0 && await roleOf(cWho.id) === undefined, cWho);
    check("and can't be resent", (await call("team", { action: "resend", workspace_id: ws, id: c.data?.id }, owner.jwt)).status === 404);
    check("canceling it twice says it's gone", (await rpc("revoke_invite", { p_id: c.data?.id }, owner.jwt)).status >= 400);
    const again = await call("team", { action: "invite", workspace_id: ws, email: "cancel.me@example.com", role: "member" }, owner.jwt);
    check("inviting them again works, and their next sign-in joins them", again.status === 200 && again.data?.id !== c.data?.id && (await rpc("accept_invites", {}, cWho!.jwt)).data === 1 && await roleOf(cWho!.id) === "member", again);
    // an admin can't cancel an owner's invite
    const oi = await call("team", { action: "invite", workspace_id: ws, email: "co.owner@example.com", role: "owner" }, owner.jwt);
    check("an admin can't cancel an owner's invite", oi.status === 200 && (await rpc("revoke_invite", { p_id: oi.data?.id }, a.jwt)).status >= 400);
    // expired
    const e = await call("team", { action: "invite", workspace_id: ws, email: "late@example.com", role: "member" }, owner.jwt);
    const eUrl = linkIn(mailTo(markMail, "late@example.com")[0]);
    await sql`update public.workspace_invites set expires_at = now() - interval '1 minute' where id = ${e.data?.id}`;
    const t3 = await rpc("team_list", { ws }, owner.jwt);
    check("an expired invite leaves the Team page", !(t3.data?.invites ?? []).some((i: { email: string }) => i.email === "late@example.com"));
    const eWho = await followLink(eUrl);
    check("an expired invite joins them to nothing", !!eWho && (await rpc("accept_invites", {}, eWho.jwt)).data === 0 && await roleOf(eWho.id) === undefined);
    check("resending it says to invite them again", (await call("team", { action: "resend", workspace_id: ws, id: e.data?.id }, owner.jwt)).status === 404);
    const e2 = await call("team", { action: "invite", workspace_id: ws, email: "late@example.com", role: "member" }, owner.jwt);
    check("a new invite to that email works", e2.status === 200 && (await rpc("accept_invites", {}, eWho!.jwt)).data === 1, e2);
    // an unproven email: an account whose email was never confirmed can't take an invite meant for that address
    const unproven = await mkUser("squatter@example.com", { confirmed: false });
    await sql`delete from auth.identities where user_id = ${unproven}`;
    await call("team", { action: "invite", workspace_id: ws, email: "squatter@example.com", role: "member" }, owner.jwt);
    const sq = await rpc("accept_invites", {}, await userJwt({ id: unproven, email: "squatter@example.com" }));
    check("an account that never proved its email can't take the invite", sq.data === 0 && await roleOf(unproven) === undefined, sq);
    // bad input
    const bad = await call("team", { action: "invite", workspace_id: ws, email: "not-an-email", role: "member" }, owner.jwt);
    check("a bad address is refused with a plain message", bad.status === 400 && /valid email/.test(bad.data?.error?.message ?? ""), bad);
    // the link never sends people to another site
    const markEvil = recorded.length;
    const evil = await call("team", { action: "invite", workspace_id: ws, email: "phish.target@example.com", role: "member", return_url: "https://evil.example/app/" }, owner.jwt);
    const evilUrl = linkIn(mailTo(markEvil, "phish.target@example.com")[0]);
    check("a return address on another site is ignored: the link still goes to the app", evil.status === 200 && evilUrl?.origin === APP && !String(mailTo(markEvil, "phish.target@example.com")[0]?.body.html).includes("evil.example"), evilUrl?.toString());
    // resend: too soon, then later
    const soon = await call("team", { action: "resend", workspace_id: ws, id: evil.data?.id }, owner.jwt);
    check("an invite just sent can't be resent for 10 minutes", soon.status === 400 && /10 minutes/.test(soon.data?.error?.message ?? ""), soon);
    await sql`update public.workspace_invites set created_at = now() - interval '1 hour' where id = ${evil.data?.id}`;
    const markR = recorded.length;
    const resent = await call("team", { action: "resend", workspace_id: ws, id: evil.data?.id }, a.jwt);
    const rUrl = linkIn(mailTo(markR, "phish.target@example.com")[0]);
    check("later, an admin resends it, with a fresh link to the app", resent.status === 200 && rUrl?.origin === APP && rUrl.searchParams.get("token_hash") !== evilUrl?.searchParams.get("token_hash"), resent);
    // another workspace's people can't touch this one's team
    const stranger = await who("stranger@example.com");
    const sInv = await call("team", { action: "invite", workspace_id: ws, email: "x@example.com", role: "member" }, stranger.jwt);
    const sRev = await rpc("revoke_invite", { p_id: oi.data?.id }, stranger.jwt);
    const sList = await rpc("team_list", { ws }, stranger.jwt);
    check("someone outside the workspace can't invite, cancel or see the team", sInv.status === 403 && sRev.status >= 400 && sList.status >= 400, { sInv, sRev, sList });
    const t4 = await rpc("team_list", { ws }, owner.jwt);
    // open before this scenario, plus the owner's invite, the never-proven account's and the one resent
    check("open invites listed are exactly the open ones", (t4.data?.invites ?? []).length === open0 + 3, t4.data?.invites);
  });
} catch (e) {
  check("the stack started", false, (e as Error)?.stack ?? String(e));
} finally {
  await gateway?.stop().catch(() => {});
  await stack?.stop().catch(() => {});
}

const failed = results.filter((r) => !r.ok);
out(`\n${results.length - failed.length} of ${results.length} checks passed in ${((Date.now() - t0) / 1000).toFixed(0)}s${failed.length ? `\nFAILED:\n${failed.map((f) => `  ${f.name}`).join("\n")}` : ""}`);
Deno.exit(failed.length ? 1 : 0);
