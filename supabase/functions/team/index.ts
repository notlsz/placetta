// team: invite people to a workspace and email them, and pass a question to a person on the Placetta team.
// POST {workspace_id, action, ...}.
//   invite {email, role: "owner" | "admin" | "member" | "viewer", return_url?}
//                                                           owners and admins: records the invite (the database checks who
//                                                           may invite which role, and audits it), then emails it
//   resend {id, return_url?}                                owners and admins: emails an open invite again
//   remove {user_id}                                        owners remove anyone, admins anyone but owners; anyone can leave
//   delete_account {confirm: "DELETE"}                      no workspace_id: deletes the caller's account (see deleteAccount)
//   ask {question, context?, lang?}                         owners and members: a person on the Placetta team replies in Updates (askPerson)
//   notify                                                  no workspace_id: sends the mention notices the caller's own comments
//                                                           and assignments just made, by each person's channel (_shared/notices.ts)
// The invite is accepted when that email signs in (accept_invites in the database), so the email only has to get them to sign in:
// new people get Supabase's invite email, people with an account get a sign-in link.
import { createClient, type User } from "npm:@supabase/supabase-js@2.117.2";
import {
  aalOf,
  admin,
  allowedReturn,
  appOrigins,
  audit,
  HttpError,
  json,
  ok,
  readBody,
  requireAccess,
  requireUser,
  same,
  serve,
  SUPABASE_URL,
  text,
  userClient,
  uuidParam,
} from "./shared.ts";
import { deliverNotices, noticeDb, outboxText } from "../_shared/notices.ts";
import { sendEmail, systemMailReady } from "../_shared/email.ts";
import { suppressedIn } from "../_shared/suppression.ts";
import { receiptDb, sendReceipts } from "../_shared/signing_receipt.ts";
const menv = (k: string) => Deno.env.get(k);

const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

/** Who invited them and to what, for the email. */
type InviteFrom = { workspace: string; by: string };

const esc = (x: string) => x.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

/**
 * Our own invite email (when Placetta's mail is set up): a link that carries a one-time token_hash the app redeems itself
 * (verifyOtp in src/cloud/api.ts linkFromUrl). Nothing redeems it on the way, so a mail scanner that opens links can't
 * use it up, and it works with the app's PKCE sign-in. Supabase's own invite email (the fallback) sends people back with
 * the session in the address's #fragment, which a PKCE client ignores: that left invited people signed out, or still in
 * whoever was signed in on that browser, with the link already spent (Nov 2026).
 */
async function ownInvite(email: string, redirectTo: string | undefined, from: InviteFrom, wsId: string): Promise<"invite" | "sign_in_link" | null> {
  if (!systemMailReady(menv)) return null;
  const home = redirectTo ?? `${appOrigins()[0] ?? "https://www.placetta.com"}/app/`;
  // new to Placetta: an invite (creates the account); has one: a sign-in link. Either way signing in accepts the invite.
  let kind: "invite" | "magiclink" = "invite";
  let r = await admin.auth.admin.generateLink({ type: "invite", email, options: { redirectTo: home } });
  if (r.error && /already|registered|exists/i.test(r.error.message ?? "")) {
    kind = "magiclink";
    r = await admin.auth.admin.generateLink({ type: "magiclink", email, options: { redirectTo: home } });
  }
  const hash = r.data?.properties?.hashed_token;
  if (r.error || !hash) {
    console.error("invite link failed:", r.error?.status ?? "", (r.error?.message ?? "").slice(0, 160));
    return null;
  }
  const u = new URL(home);
  u.searchParams.set("token_hash", hash);
  u.searchParams.set("type", kind);
  // the workspace they're invited to: the app opens it after sign-in (src/cloud/Root.tsx). Without it, someone who
  // already had a workspace of their own landed in that one, with only a line saying they'd joined another (Dec 2026).
  u.searchParams.set("ws", wsId);
  const link = u.toString();
  const ws = from.workspace || "a Placetta workspace";
  const by = from.by || "A teammate";
  const subject = `${by} invited you to ${ws} on Placetta / 邀请您加入快哉工作区`;
  const text = `${by} invited you to join ${ws} on Placetta.\n\nOpen this link to ${kind === "invite" ? "create your account" : "sign in"} and join:\n${link}\n\n` +
    `The link works once. If it no longer works, go to ${new URL(home).origin}/app/ and sign in with this email to get a code.\n\n` +
    `${by} 邀请您加入快哉上的“${ws}”。\n打开此链接即可${kind === "invite" ? "创建账户" : "登录"}并加入：\n${link}\n链接仅可使用一次。如链接失效，请前往 ${new URL(home).origin}/app/，用此邮箱登录获取验证码。\n`;
  const btn = (label: string) => `<p><a href="${esc(link)}" style="display:inline-block;background:#0f1b33;color:#fff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:600">${label}</a></p>`;
  const html = `<div style="font:15px/1.55 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#0f1b33;max-width:520px">` +
    `<p>${esc(by)} invited you to join <b>${esc(ws)}</b> on Placetta.</p>${btn(kind === "invite" ? "Accept the invite" : "Sign in and join")}` +
    `<p style="color:#5b6577;font-size:13px">The link works once. If it no longer works, go to ${esc(new URL(home).origin)}/app/ and sign in with this email to get a code.</p>` +
    `<hr style="border:0;border-top:1px solid #eef0f3;margin:20px 0">` +
    `<p>${esc(by)} 邀请您加入快哉上的“${esc(ws)}”。</p>${btn(kind === "invite" ? "接受邀请" : "登录并加入")}` +
    `<p style="color:#5b6577;font-size:13px">链接仅可使用一次。如链接失效，请前往 ${esc(new URL(home).origin)}/app/，用此邮箱登录获取验证码。</p></div>`;
  const sent = await sendEmail(menv, { from: menv("MAIL_FROM") ?? "", to: [email], subject, text, html }, { suppressed: suppressedIn(admin) });
  if (!sent.ok) {
    console.error("invite mail failed:", sent.status, sent.detail ?? "");
    return null;
  }
  return kind === "invite" ? "invite" : "sign_in_link";
}

async function sendInvite(email: string, redirectTo: string | undefined, from: InviteFrom, ws: string): Promise<"invite" | "sign_in_link" | "not_sent"> {
  const own = await ownInvite(email, redirectTo, from, ws);
  if (own) return own;
  const { error } = await admin.auth.admin.inviteUserByEmail(email, redirectTo ? { redirectTo } : undefined);
  if (!error) return "invite";
  if (!/already|registered|exists/i.test(error.message ?? "")) {
    console.error("invite email failed:", error.status ?? "", (error.message ?? "").slice(0, 160));
    return "not_sent";
  }
  // They already have an account: a sign-in link gets them in, and signing in accepts the invite.
  const anon = createClient(SUPABASE_URL, ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  const { error: linkError } = await anon.auth.signInWithOtp({ email, options: { shouldCreateUser: false, ...(redirectTo ? { emailRedirectTo: redirectTo } : {}) } });
  if (linkError) {
    console.error("sign-in link failed:", linkError.status ?? "", (linkError.message ?? "").slice(0, 160));
    return "not_sent";
  }
  return "sign_in_link";
}

/** The workspace's name and who's inviting, for the invite email. */
async function inviteFrom(ws: string, user: User): Promise<InviteFrom> {
  const { data: w } = await admin.from("workspaces").select("name").eq("id", ws).maybeSingle();
  return { workspace: (w?.name as string | undefined) ?? "", by: user.email ?? "" };
}

/** A paid plan still running (Stripe would keep charging it): the account can't be deleted until it's canceled. */
const PAID = ["active", "trialing", "past_due"];

/** Every stored file under a workspace's folder in the documents bucket (paths are ws/..., at most a few folders deep). */
async function storedFiles(prefix: string, depth = 0, out: string[] = []): Promise<string[]> {
  if (depth > 4 || out.length > 5000) return out;
  const { data, error } = await admin.storage.from("documents").list(prefix, { limit: 1000 });
  if (error) {
    console.error("storage list failed:", (error.message ?? "").slice(0, 160));
    return out;
  }
  for (const o of data ?? []) {
    const path = `${prefix}/${o.name}`;
    if (o.id === null) await storedFiles(path, depth + 1, out); // a folder
    else out.push(path);
  }
  return out;
}

/**
 * delete_account {confirm: "DELETE"}: the signed-in person deletes their account.
 * Workspaces they own alone are deleted with everything in them (refused while one has a paid plan running);
 * on the others they just leave. Then the auth user is deleted. Two-step first when it's on.
 */
async function deleteAccount(user: User, jwt: string, body: Record<string, unknown>): Promise<Response> {
  if (body.confirm !== "DELETE") throw new HttpError("bad_request", "Type DELETE to confirm.");
  const { data: mfa, error: mfaError } = await admin.auth.admin.mfa.listFactors({ userId: user.id });
  const factors = mfaError ? (user.factors ?? []) : (mfa?.factors ?? []);
  if (factors.some((f) => f.status === "verified") && aalOf(jwt) !== "aal2") {
    throw new HttpError("mfa_required", "Finish two-step sign-in to delete your account.");
  }

  const { data: mine, error } = await admin.from("workspace_members").select("workspace_id, role").eq("user_id", user.id);
  if (error) throw new Error(`membership lookup failed: ${error.code ?? ""}`);
  const owned = (mine ?? []).filter((m) => m.role === "owner").map((m) => m.workspace_id as string);
  const others = (mine ?? []).filter((m) => m.role !== "owner").map((m) => m.workspace_id as string);
  // Workspaces where this person is the only owner go with the account; where another owner remains, they just leave.
  const alone: string[] = [];
  if (owned.length) {
    const { data: owners, error: ownersError } = await admin.from("workspace_members").select("workspace_id, user_id").in("workspace_id", owned).eq("role", "owner");
    if (ownersError) throw new Error(`owner lookup failed: ${ownersError.code ?? ""}`);
    for (const ws of owned) {
      if ((owners ?? []).some((o) => o.workspace_id === ws && o.user_id !== user.id)) others.push(ws);
      else alone.push(ws);
    }
  }

  if (alone.length) {
    const { data: paid, error: billingError } = await admin.from("billing").select("workspace_id").in("workspace_id", alone).in("subscription_status", PAID);
    if (billingError) throw new Error(`billing lookup failed: ${billingError.code ?? ""}`);
    if (paid?.length) {
      const { data: names } = await admin.from("workspaces").select("name").in("id", paid.map((p) => p.workspace_id as string));
      const list = (names ?? []).map((n) => n.name as string).join(", ");
      return json({ error: { code: "subscription_active", message: `Cancel the paid plan for ${list || "your workspace"} in Manage billing first, then delete your account.` } }, 409);
    }
  }

  // Leave the shared workspaces, with a line in each audit trail.
  if (others.length) {
    const { error: leaveError } = await admin.from("workspace_members").delete().eq("user_id", user.id).in("workspace_id", others);
    if (leaveError) throw new Error(`leaving workspaces failed: ${leaveError.code ?? ""}`);
    for (const ws of others) {
      await audit({ workspace_id: ws, actor: "you", actor_id: null, action: { en: "Deleted their account and left the workspace", zh: "删除了账户并离开了工作区" }, object: same(user.email ?? user.phone ?? "") });
    }
  }

  // Delete the workspaces they owned alone. Members, billing, filings, documents, the audit trail and the rest cascade.
  if (alone.length) {
    const files = (await Promise.all(alone.map((ws) => storedFiles(ws)))).flat();
    const { error: wsError } = await admin.from("workspaces").delete().in("id", alone);
    if (wsError) throw new Error(`workspace deletion failed: ${wsError.code ?? ""}`);
    for (let i = 0; i < files.length; i += 100) {
      const { error: rmError } = await admin.storage.from("documents").remove(files.slice(i, i + 100));
      if (rmError) console.error("storage remove failed:", (rmError.message ?? "").slice(0, 160));
    }
  }

  const { error: pinError } = await admin.from("account_pins").delete().eq("user_id", user.id);
  if (pinError) console.error("pin removal failed:", pinError.code ?? "");

  // The account itself. A hard delete needs the auth.users references set to "on delete set null"
  // (migration 20261012200000_account_deletion); until that's applied, a soft delete scrubs the account instead.
  const { error: delError } = await admin.auth.admin.deleteUser(user.id);
  if (delError) {
    console.error("hard delete failed, soft deleting:", (delError.message ?? "").slice(0, 160));
    const { error: softError } = await admin.auth.admin.deleteUser(user.id, true);
    if (softError) throw new Error(`account deletion failed: ${(softError.message ?? "").slice(0, 120)}`);
  }
  return ok({ deleted: true, workspaces: alone.length });
}

/* ------------------------------------------------------------------ ask a person
   A member or owner asks the Placetta team instead of Odelia. The database records the request as a team task (with
   what they were looking at), tells them in Updates that a person replies there, and allows three a day per workspace
   (ask_person). Then the team is emailed, so a person sees it the same hour. */
async function askPerson(ws: string, user: User, jwt: string, body: Record<string, unknown>) {
  await requireAccess(ws, user, jwt, "member");
  const question = text(body.question, "question", 2, 2000);
  const lang = body.lang === "zh" ? "zh" : "en";
  const context = body.context && typeof body.context === "object" && !Array.isArray(body.context) ? body.context : {};
  // As the person, so the database checks they belong here and counts the request against the workspace.
  const { data: id, error } = await userClient(jwt).rpc("ask_person", { ws, p_question: question, p_context: context, p_lang: lang });
  if (error) {
    const m = error.message ?? "";
    if (/rate_limited/.test(m)) throw new HttpError("rate_limited", "You've asked the team three times today. They're on it and reply in Updates; ask Odelia for anything else in the meantime.", "今天已向团队求助三次。他们正在处理，会在“动态”中回复；其他事情可以先问 Odelia。");
    if (/forbidden/.test(m)) throw new HttpError("forbidden", "You are not a member of this workspace.", "您不是这个工作区的成员。");
    throw new HttpError("bad_request", "Say what you need help with.", "请写下需要帮助的内容。");
  }
  if (systemMailReady(menv)) {
    const from = menv("MAIL_FROM") ?? "";
    const { data: staff } = await admin.from("staff_emails").select("email");
    const to = (staff ?? []).map((s) => s.email as string).filter(Boolean);
    const { data: w } = await admin.from("workspaces").select("name").eq("id", ws).maybeSingle();
    const app = appOrigins()[0] ?? "";
    if (to.length) {
      const r = await sendEmail(menv, { from, to, subject: `A customer asks for a person: ${(w?.name as string | undefined) ?? "a workspace"}`,
        text: `${user.email ?? "A member"} asks (${lang === "zh" ? "reply in Chinese" : "reply in English"}):\n\n${question}\n\n${app ? `Reply from the filing queue: ${app}/app/` : ""}\n` }, { suppressed: suppressedIn(admin) });
      if (!r.ok) console.error("ask alert failed:", r.status, r.detail ?? "");
    }
  }
  return ok({ id });
}

/* ------------------------------------------------------------------ notify
   A comment or an assignment just made in the app (comment_post, assign_item, hq_ask in the database) wrote a notice
   for each person it names. This sends the ones the caller made, right away, each by that person's own channel; the
   monitor sends anything left each morning. Only notices the caller created, so it can't be used to mail anyone else. */
async function notifyMine(user: User) {
  const from = menv("MAIL_FROM") ?? "";
  const mail = async (to: string, subject: string, body: string, html: string) => {
    if (!systemMailReady(menv)) return false;
    const r = await sendEmail(menv, { from, to: [to], subject, text: body, html }, { suppressed: suppressedIn(admin) });
    if (!r.ok) console.error("notice mail failed:", r.status, r.detail ?? "");
    return r.ok;
  };
  const r = await deliverNotices(noticeDb(admin), { mail, text: outboxText(admin) }, { app: appOrigins()[0] ?? "", today: new Date().toISOString().slice(0, 10), by: user.id, limit: 60 });
  return ok({ sent: r.emailed + r.texted, only_in_app: r.quiet });
}

serve(async (req) => {
  const { user, jwt } = await requireUser(req);
  const body = await readBody(req);
  if (body.action === "delete_account") return await deleteAccount(user, jwt, body);
  if (body.action === "notify") return await notifyMine(user);
  const ws = uuidParam(body.workspace_id, "workspace_id");

  if (body.action === "remove") {
    const target = uuidParam(body.user_id, "user_id");
    // The database checks who may remove whom, keeps the last owner, and writes the audit entry.
    const { data: role, error } = await userClient(jwt).rpc("check_remove_member", { ws, p_user: target });
    if (error) throw new HttpError("bad_request", (error.message ?? "Couldn't remove them.").replace(/^.*?:\s/, ""));
    const { error: delError } = await admin.from("workspace_members").delete().eq("workspace_id", ws).eq("user_id", target);
    if (delError) throw new Error(`member removal failed: ${delError.code ?? ""}`);
    // Two owners removing each other at the same moment could leave none: put this one back if so.
    const { count } = await admin.from("workspace_members").select("user_id", { count: "exact", head: true }).eq("workspace_id", ws).eq("role", "owner");
    if (!count) {
      await admin.from("workspace_members").insert({ workspace_id: ws, user_id: target, role: role ?? "owner" });
      throw new HttpError("bad_request", "Add another owner first. A workspace needs one.");
    }
    return ok({ removed: target });
  }

  if (body.action === "ask") return await askPerson(ws, user, jwt, body);

  // An owner just signed Autopilot on, or turned it off (the database wrote the signing record in that same call): email
  // the record and its seal to the signer and every owner now. The daily monitor sends any this call didn't.
  if (body.action === "signing_receipt") {
    await requireAccess(ws, user, jwt, "member");
    if (!systemMailReady(menv)) return ok({ sent: 0, failed: 0, mail: "off" });
    const from = menv("MAIL_FROM") ?? "";
    const r = await sendReceipts(receiptDb(admin), async (to, subject, text, html) => {
      const res = await sendEmail(menv, { from, to: [to], subject, text, html }, { suppressed: suppressedIn(admin) });
      return { ok: res.ok, detail: res.ok ? `accepted${res.id ? ` ${res.id}` : ""}` : `${res.status ?? ""} ${res.detail ?? ""}`.trim() };
    }, { app: appOrigins()[0] ?? "", ws, limit: 12 });
    return ok(r);
  }

  await requireAccess(ws, user, jwt, "admin");
  const redirectTo = allowedReturn(body.return_url, appOrigins()) ?? undefined;

  if (body.action === "invite") {
    const email = text(body.email, "email", 3, 254).toLowerCase();
    const role = body.role === "owner" || body.role === "admin" || body.role === "viewer" ? body.role : "member";
    // As the signed-in owner or admin, so the database's own checks and audit entry apply.
    const { data: id, error } = await userClient(jwt).rpc("invite_member", { ws, p_email: email, p_role: role });
    if (error) throw new HttpError("bad_request", (error.message ?? "Couldn't invite them.").replace(/^.*?:\s/, ""));
    const sent = await sendInvite(email, redirectTo, await inviteFrom(ws, user), ws);
    return ok({ id, sent });
  }

  if (body.action === "resend") {
    const id = uuidParam(body.id, "id");
    const { data: inv, error } = await admin
      .from("workspace_invites")
      .select("email, created_at")
      .eq("id", id)
      .eq("workspace_id", ws)
      .is("accepted_at", null)
      .is("revoked_at", null)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();
    if (error) throw new Error(`invite lookup failed: ${error.code ?? ""}`);
    if (!inv) throw new HttpError("not_found", "That invite is gone. Invite them again.");
    // One email per invite every 10 minutes, so resend can't be used to flood an inbox.
    if (Date.now() - Date.parse(inv.created_at as string) < 10 * 60_000) throw new HttpError("bad_request", "It was sent a few minutes ago. Try again in 10 minutes.");
    // A resent invite gets its full 14 days again: the new email's link signs them in whenever they open it, and
    // without this an invite resent on day 13 let them in and joined them to nothing a day later (Dec 2026).
    const { error: touchError } = await admin.from("workspace_invites").update({ created_at: new Date().toISOString(), expires_at: new Date(Date.now() + 14 * 86_400_000).toISOString() }).eq("id", id);
    if (touchError) throw new Error(`invite update failed: ${touchError.code ?? ""}`);
    return ok({ id, sent: await sendInvite(inv.email as string, redirectTo, await inviteFrom(ws, user), ws) });
  }

  throw new HttpError("bad_request", "Unknown action. Use invite, resend, remove, ask or notify.");
});
