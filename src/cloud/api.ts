import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import type { Audit, Bi, Workspace } from "../model";
import type { Reply, Step } from "../core";
import type { HqLink, HqRow } from "../hq";
import type { Quote } from "../overage.ts";
import type { ModuleQuote } from "../modules.ts";
import type { LicenseQuote, RejectionReason, SIMPLE, SimpleItem } from "../pricing.ts";
import { readSSE } from "../../supabase/functions/_shared/stream.ts";
import { tempChat } from "../odeliaMemory/tempChat";
import { storageName } from "../storageKey";
import { humanToken, isCaptchaError } from "./human";
import { planLink, withoutLink } from "./link";
import type { Pushed } from "./runFeed";
import { NO_EARS, SERVER_EARS, type Ear, type Ears } from "../speech";
import type { WorldRow } from "../world/columns";

/* ------------------------------------------------------------------ *
 * Placetta's backend (Supabase): accounts, saved workspaces, private
 * documents, the filing queue the team works from, the append-only
 * audit log, billing, integrations and the agency-login vault.
 * Configured at build time with VITE_SUPABASE_URL and VITE_SUPABASE_KEY
 * (the publishable key, safe in the browser). Without them the app runs
 * the sample workspace as a demo.
 * ------------------------------------------------------------------ */

const URL_ = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? "";
const KEY = (import.meta.env.VITE_SUPABASE_KEY as string | undefined) ?? "";
export const cloudConfigured = !!(URL_ && KEY);
export const LEGAL_BASE = (import.meta.env.VITE_LEGAL_BASE as string | undefined) ?? "https://placetta.com";

/** The artifact preview runs the real app against a stand-in backend in the browser (src/cloud/preview.ts). */
export const PREVIEW = !!import.meta.env.VITE_PREVIEW;
let previewFetch: typeof fetch | null = null;
export async function preparePreview() { if (PREVIEW && !previewFetch) previewFetch = (await import("./preview")).previewFetch as typeof fetch; }
/** fetch, or the preview backend. */
const net: typeof fetch = (input, init) => (previewFetch ? previewFetch(input, init) : fetch(input, init));
/* Session storage that survives a browser with storage turned off (the preview frame). */
const mem = new Map<string, string>();
const store = {
  getItem: (k: string) => { try { return localStorage.getItem(k); } catch { return mem.get(k) ?? null; } },
  setItem: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { mem.set(k, v); } },
  removeItem: (k: string) => { try { localStorage.removeItem(k); } catch { mem.delete(k); } },
};

let sb: SupabaseClient | null = null;
export const supabase = () => (sb ??= createClient(URL_, KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: !PREVIEW, flowType: "pkce", storage: store },
  global: { fetch: net },
}));

/** message is English; message_zh, when the server sent one, is the same in Chinese. */
export type ApiError = { code: string; message: string; message_zh?: string };
const err = (code: string, message: string, message_zh?: string): ApiError => ({ code, message, ...(message_zh ? { message_zh } : {}) });
const fromPg = (e: { message?: string; code?: string } | null): ApiError => err(e?.code ?? "db_error", (e?.message ?? "Something went wrong.").replace(/^.*?:\s/, ""));

export type FilingStatus = "requested" | "in_progress" | "needs_info" | "submitted" | "accepted" | "rejected" | "canceled";
export type Filing = {
  id: string; workspace_id: string; app_id: string; title: Bi; agency: Bi | null; portal_url: string | null; fee_estimate: number;
  payload: FilingPayload; status: FilingStatus; approved_at: string; requirements_checked: boolean; confirmation_number: string | null;
  fee_paid: number | null; receipt_path: string | null; note: string | null; payment_url: string | null; customer_paid_at: string | null;
  submitted_at: string | null; decided_at: string | null; updated_at: string;
  channel?: FilingChannel | null; agent_state?: AgentState | null; agent_log?: AgentLogEntry[]; handoff_url?: string | null;
  submit_clicked_at?: string | null; attempts?: number;
  /** While agent_state is "held" (the undo window): when it goes, unless an owner undoes it. */
  send_after?: string | null;
};
export type FilingChannel = "email" | "fax" | "mail" | "portal" | "team";
export type AgentState = "queued" | "running" | "needs_you" | "done" | "failed" | "handoff" | "held";
export type AgentLogEntry = { at?: string; en: string; zh: string; kind: string; ref?: string; value?: string; spot?: number[] };   // value: what was entered (sensitive numbers masked)
export type FilingPayload = {
  form?: Bi; fields: { label: Bi; value: string; from?: Bi }[]; checklist: { label: Bi; state: string; doc?: string }[];
  attachments: { name: string; path: string }[]; does: Bi[]; source?: { label: string; url: string };
  official?: string; pdf_path?: string;                          // the official form id and the filled (signed) PDF
  signature?: { name: string; title?: string; signed_at: string; kind: "typed" | "drawn" };
  version?: number; answers_hash?: string;                       // the filled form's version it files, and its answers' fingerprint
  // the agency's expedite the owner chose on the card (src/expedite.ts): what the team asks for, its time, the agency's
  // own fee (paid to the agency, never marked up; null when the agency sets it) and the page that says so
  expedite?: { id: string; label: Bi; turnaround: Bi; fee_usd: number | null; how?: "form" | "team"; source: string };
  // what the check before approval found (src/risk.ts riskFlags): kinds and severities only, and the owner's "send it
  // anyway" on a High risk. The file function keeps them so the agency's decision teaches the next card.
  risk?: import("../risk").RiskFlags;
};
export type QueueRow = Filing & { business: string; approver_email: string | null; assignee_email: string | null; assigned_to: string | null };
export type Billing = {
  workspace_id: string; entry_markets: number; entry_paid_at: string | null; subscription_status: string | null;
  subscription_plan: string | null; current_period_end: string | null; comped: boolean; stripe_customer_id: string | null;
  /** Payments aren't switched on yet (no Stripe): everything is open, as the database's plan_of() says. */
  free?: boolean;
  /** legacy: a customer from before the simple model, on its old plan; simple: per license (src/pricing.ts SIMPLE) */
  price_model?: "legacy" | "simple";
  /** Stripe couldn't collect the last invoice and it's still unpaid (the dunning notice); null once it's paid */
  payment_issue_at?: string | null;
};
/** What to tell an owner about a payment, in English and Chinese, or null: a card that failed (Stripe retries), or a
 *  plan that ended. Nothing is deleted either way. */
export function dunningOf(b: Billing | null): { en: string; zh: string } | null {
  if (!b || b.comped) return null;
  if (b.payment_issue_at || b.subscription_status === "past_due" || b.subscription_status === "unpaid")
    return { en: "Your last payment didn't go through. Stripe tries again over the next few days; update your card in Manage billing. Nothing is deleted; until it's paid, the plan's Odelia allowance and included renewals pause.",
      zh: "您最近一笔付款未成功。Stripe 会在接下来几天自动重试；请在“管理账单”中更新银行卡。任何内容都不会被删除；付款完成前，方案内的 Odelia 额度和包含的续期将暂停。" };
  if (b.subscription_status === "canceled" || b.subscription_status === "incomplete_expired")
    return { en: "Your store plan has ended. Everything you saved stays; renewal monitoring and the plan's Odelia allowance stop until you start a plan again.",
      zh: "您的门店方案已结束。您保存的一切都会保留；续期监控和方案内的 Odelia 额度将暂停，直到您重新开通方案。" };
  return null;
}
/** simple: the simple model with no chain plan, so each filing is paid for on its own when it's approved. */
export type Plan = "none" | "entry" | "monthly" | "simple";
export const planOf = (b: Billing | null): Plan =>
  !b ? "none" : b.free || b.comped || b.subscription_status === "active" || b.subscription_status === "trialing" ? "monthly" : b.price_model === "simple" ? "simple" : b.entry_markets > 0 ? "entry" : "none";
export type DocRow = { id: string; workspace_id: string; app_id: string | null; filing_id: string | null; name: string; path: string; size: number; mime: string | null; source: string; created_at: string };
export type Integration = { id: string; kind: IntegrationKind; account: string | null; status: "connected" | "error"; error: string | null; meta: Record<string, unknown>; connected_at: string; last_used_at: string | null };
export type IntegrationKind = "gmail" | "gcal" | "gdrive" | "outlook_mail" | "outlook_cal" | "dropbox" | "quickbooks" | "slack" | "lark" | "wecom" | "dingtalk" | "teams" | "slack_bot" | "lark_bot" | "wechat_bot" | "teams_bot" | "telegram_bot" | "square" | "toast" | "webhook" | "gbp" | "clover" | "shopify" | "xero" | "dropbox_sign" | "mailbox";
/** Team chats linked by pasting a group's incoming-webhook link. */
export type HookKind = "slack" | "lark" | "wecom" | "dingtalk" | "teams" | "webhook";
/** The business's own Slack or Lark bot, or its own WeChat Official Account: talk to Odelia there. */
export type BotKind = "slack_bot" | "lark_bot" | "wechat_bot" | "teams_bot" | "telegram_bot";
/** What to set up before connecting a bot: its event address, Slack's manifest, and for WeChat a Token and
 *  EncodingAESKey to use and any server addresses to whitelist. */
export type BotSetup = { events_url: string; manifest?: string; token?: string; aes_key?: string; ips?: string[] };
/** Which sign-in connections the server can offer now. */
export type Availability = { google: boolean; microsoft: boolean; dropbox: boolean; quickbooks: boolean; slack: boolean; square: boolean; toast: boolean;
  gbp?: boolean; clover?: boolean; shopify?: boolean; xero?: boolean; dropbox_sign?: boolean; mailbox?: boolean };
/** A member's own WeChat link to the workspace's WeChat Official Account. */
export type WechatLink = { connected: boolean; linked: boolean; linked_at: string | null; waiting: boolean };
export type AgencyLogin = { id: string; agency: string; url: string | null; username: string; note: string | null; created_at: string; last_opened_at: string | null };
/** Workspace roles. Owners approve filings, payments and messages; admins manage people, sign-in and SCIM; members work
 *  in the workspace; viewers read it. The database enforces each (supabase/migrations/20261022000000_enterprise_access.sql). */
export type Role = "owner" | "admin" | "member" | "viewer";
export const ROLES: Role[] = ["owner", "admin", "member", "viewer"];
export type WorkspaceRow = { id: string; name: string; state: Partial<Workspace>; authorized_at: string | null; created_at: string; role: Role };
type AuditRow = { id: number; client_id: string | null; actor: Audit["actor"] | "team"; action: Bi; object: Bi; detail: Bi | null; created_at: string };

/* ------------------------------ session ------------------------------ */

export const getSession = async () => (await supabase().auth.getSession()).data.session;
/** What an email link brought: a session (invite, sign-in link, confirmation), a spent or expired link, or nothing. */
export type LinkResult = { kind: "none" } | { kind: "session"; type: string } | { kind: "error"; code: string; message: string };
/**
 * Redeems the sign-in an email link carries, before anything reads the session. The app signs in with PKCE, so the
 * library only handles ?code= links. Two other shapes arrive too:
 *  - ?token_hash=…&type=… from our own invite email (supabase/functions/team): redeemed here with verifyOtp;
 *  - #access_token=…&refresh_token=…&type=… from Supabase's own emails (its invite and admin sign-in links use the
 *    implicit flow): the library refuses those in PKCE mode and keeps whatever session the browser already had, so the
 *    invited person was signed out, or stayed signed in as someone else (Nov 2026). Adopted here with setSession.
 * A link that was already used or has expired comes back as #error_code=otp_expired: reported so the sign-in screen
 * can say so and offer a code. The link's parameters are removed from the address either way.
 */
let linkOnce: Promise<LinkResult> | null = null;
/** Once per page load: a one-time token can be redeemed only once. */
export const linkFromUrl = (): Promise<LinkResult> => (linkOnce ??= readLink());
async function readLink(): Promise<LinkResult> {
  if (PREVIEW || typeof window === "undefined") return { kind: "none" };
  const plan = planLink(location.search, location.hash);   // src/cloud/link.ts: every shape a link can take
  if (plan.do === "none") return { kind: "none" };
  const strip = () => history.replaceState(null, "", withoutLink(location.pathname, location.search, location.hash, plan.strip));
  if (plan.do === "error") { strip(); return { kind: "error", code: plan.code, message: plan.message }; }
  if (plan.do === "verify") {
    const { error } = await supabase().auth.verifyOtp({ token_hash: plan.token_hash, type: plan.type });
    strip();
    if (error) return { kind: "error", code: error.code ?? "otp_expired", message: error.message ?? "" };
    return { kind: "session", type: plan.type };
  }
  const { error } = await supabase().auth.setSession({ access_token: plan.access_token, refresh_token: plan.refresh_token });
  strip();
  if (error) return { kind: "error", code: error.code ?? "bad_link", message: error.message ?? "" };
  return { kind: "session", type: plan.type };
}
export const onAuth = (fn: (s: Session | null, event: string) => void) => supabase().auth.onAuthStateChange((e, s) => fn(s, e)).data.subscription;
/** The human check's token for a Supabase Auth call (src/cloud/human.ts): nothing when the check is off. */
const human = async (a: Parameters<typeof humanToken>[0]) => { const captchaToken = await humanToken(a); return captchaToken ? { captchaToken } : {}; };
/** Supabase refused the call because the human check failed (missing, used or wrong token). */
const captcha = (e: { code?: string; message?: string }) => err("captcha", e.message ?? "captcha failed");
/** lang: the language a new account's emails go out in (user_metadata.lang, which scripts/auth-emails.mjs reads). */
export async function sendSignIn(email: string, lang?: "en" | "zh") {
  const { error } = await supabase().auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: appHome(), ...(lang ? { data: { lang } } : {}), ...(await human("code")) } });
  if (error) throw isCaptchaError(error) ? captcha(error) : err(error.status === 429 ? "rate_limited" : "auth", error.message);
}
/** Email and password: works without any email being sent once "Confirm email" is off in Supabase. */
export async function signInPassword(email: string, password: string) {
  const { error } = await supabase().auth.signInWithPassword({ email, password, options: await human("signin") });
  if (error) throw isCaptchaError(error) ? captcha(error) : err(error.code === "invalid_credentials" ? "bad_login" : error.status === 429 ? "rate_limited" : "auth", error.message);
}
/** Creates the account. `confirm` is true when Supabase still wants the email confirmed before the first sign-in. */
/* ------------------------------ settings PIN ------------------------------ */
/** A 6-digit PIN that locks sensitive settings. Kept hashed on the server; 5 wrong tries lock it for 15 minutes. */
export type PinStatus = { on: boolean; unlocked_until: string | null; locked_until: string | null };
async function pinRpc(fn: string, args: Record<string, unknown> = {}): Promise<PinStatus> {
  const { data, error } = await supabase().rpc(fn, args);
  if (error) {
    const m = error.message ?? "", h = (error as { hint?: string }).hint ?? "";
    if (/pin_wrong/.test(m)) throw err("pin_wrong", h);
    if (/pin_locked/.test(m)) throw err("pin_locked", h);
    if (/pin_format/.test(m)) throw err("pin_format", m);
    throw fromPg(error);
  }
  // a wrong PIN comes back as data, not an error, so the server keeps its count of tries
  const d = data as PinStatus & { error?: string; hint?: string };
  if (d?.error === "pin_wrong" || d?.error === "pin_locked") throw err(d.error, d.hint ?? "");
  return d;
}
export const pinStatus = () => pinRpc("pin_status");
export const pinSet = (pin: string, current?: string) => pinRpc("pin_set", { p_pin: pin, p_current: current ?? null });
export const pinUnlock = (pin: string) => pinRpc("pin_unlock", { p_pin: pin });
export const pinClear = (pin: string) => pinRpc("pin_clear", { p_pin: pin });
export const pinLock = () => pinRpc("pin_lock");

/** Set a new password for the signed-in person. Works for accounts made with a code too (it adds a password). */
export async function changePassword(password: string) {
  const { error } = await supabase().auth.updateUser({ password });
  if (error) throw err(error.code === "weak_password" ? "weak" : error.code === "same_password" ? "same" : error.code === "reauthentication_needed" ? "reauth" : error.status === 429 ? "rate_limited" : "auth", error.message);
}
export async function signUpPassword(email: string, password: string, lang?: "en" | "zh"): Promise<{ confirm: boolean }> {
  const { data, error } = await supabase().auth.signUp({ email, password, options: { emailRedirectTo: appHome(), ...(lang ? { data: { lang } } : {}), ...(await human("signup")) } });
  if (error) throw isCaptchaError(error) ? captcha(error) : err(error.code === "user_already_exists" ? "exists" : error.code === "weak_password" ? "weak" : error.status === 429 ? "rate_limited" : "auth", error.message);
  // an existing email comes back with no identities and no session (Supabase hides that the account exists)
  if (!data.session && data.user && (data.user.identities ?? []).length === 0) throw err("exists", "An account with this email already exists.");
  return { confirm: !data.session };
}
/** The language the sign-in emails go out in, kept in step with the app's (an account made before user_metadata.lang
 *  was set, or one that switched): best effort, never in the way. */
export async function rememberLang(lang: "en" | "zh") {
  if (PREVIEW) return;
  const s = await getSession().catch(() => null);
  if (!s || (s.user.user_metadata as { lang?: unknown } | undefined)?.lang === lang) return;
  await supabase().auth.updateUser({ data: { lang } }).catch(() => undefined);
}
/** Early access (migration 20261205030000_early_access): may this person start a workspace, and are they on the
 *  waitlist. Open when the database can't say: it holds the line itself (public.create_workspace). */
export async function accessStatus(): Promise<{ open: boolean; waitlisted: boolean }> {
  try {
    const { data, error } = await supabase().rpc("access_status");
    if (error) return { open: true, waitlisted: false };
    const d = data as { open?: unknown; waitlisted?: unknown } | null;
    return { open: d?.open !== false, waitlisted: d?.waitlisted === true };
  } catch { return { open: true, waitlisted: false }; }
}
/** An access code: ok, or why not ("invalid": wrong, used up or expired; "too_many": ten wrong in an hour). */
export async function redeemAccessCode(code: string): Promise<{ ok: boolean; reason?: "invalid" | "too_many" }> {
  try {
    const { data, error } = await supabase().rpc("redeem_access_code", { p_code: code.slice(0, 40) });
    if (error) return { ok: false, reason: "invalid" };
    const d = data as { ok?: unknown; reason?: unknown } | null;
    return d?.ok === true ? { ok: true } : { ok: false, reason: d?.reason === "too_many" ? "too_many" : "invalid" };
  } catch { return { ok: false, reason: "invalid" }; }
}
/** Early access is on and this person has paid on /start: the checkout they came back with lets them in (store_start_admit). */
export async function admitPaid(session: string | null): Promise<boolean> {
  if (!session) return false;
  try { return (await supabase().rpc("store_start_admit", { p_session: session })).data === true; } catch { return false; }
}
/** The waitlist, with an optional line about what they're opening; how many are ahead of them. */
export async function joinWaitlist(note: string, lang: string): Promise<{ ok: boolean; ahead: number }> {
  try {
    const { data, error } = await supabase().rpc("join_waitlist", { p_note: note.slice(0, 300), p_lang: lang === "zh" ? "zh" : "en" });
    if (error) return { ok: false, ahead: 0 };
    const d = data as { ok?: unknown; ahead?: unknown } | null;
    return { ok: d?.ok === true, ahead: typeof d?.ahead === "number" ? d.ahead : 0 };
  } catch { return { ok: false, ahead: 0 }; }
}
/** Staff, from the Ops queue (migration 20261205060000): where early access stands, who is waiting, codes, letting
 *  someone in, turning it on or off. The database allows each only to staff signed in with two steps. */
export type EarlyAdmin = { on: boolean; waiting: { email: string; note: string | null; lang: string; at: string }[]; waiting_count: number; let_in: number;
  codes: number; uses_left: number; redeemed: number; changed: { on: boolean; at: string } | null };
export const earlyAccessAdmin = () => rpcData<EarlyAdmin>("early_access_admin", {});
export const setEarlyAccess = (on: boolean) => rpcData<boolean>("set_early_access", { p_on: on });
export const makeAccessCodes = (n: number, uses: number, note: string) => rpcData<string[]>("make_access_codes", { n, p_max_uses: uses, p_note: note.trim() || null });
export const letIn = (email: string) => rpcData<boolean>("let_in", { p_email: email });
/** Whether this workspace may use Placetta beyond its free plan preview (public.paywall_status, migration
 *  20261204150000_paid_only), and when its notice ends if it's inside one. However someone signed in, it's asked of the
 *  workspace. The database and the server enforce it either way; here, a check that can't be made is tried again and
 *  then says so ("Try again"), and never opens the workspace on a doubt: until 2026-12-23 any failure answered paid, so
 *  stopping one request was enough to get past this screen. The preview answers it too (/app/?paywall). */
export async function paywallStatus(ws: string): Promise<{ paid: boolean; grace_until: string | null }> {
  let why: { message?: string; code?: string } | null = null;
  for (let i = 0; i < 3; i++) {
    if (i) await new Promise(r => setTimeout(r, 400 * i));
    try {
      const { data, error } = await supabase().rpc("paywall_status", { ws });
      const d = data as { paid?: unknown; grace_until?: unknown } | null;
      if (!error && typeof d?.paid === "boolean") return { paid: d.paid, grace_until: typeof d.grace_until === "string" ? d.grace_until : null };
      why = error;
    } catch (e) { why = e as { message?: string }; }
  }
  console.error("paywall_status", why?.message ?? "no answer");
  throw err("plan_check", "We couldn't check your plan just now. Try again in a moment.", "暂时无法查询您的方案，请稍候重试。");
}
export async function verifyCode(email: string, token: string) {
  const { error } = await supabase().auth.verifyOtp({ email, token, type: "email" });
  if (error) throw err("auth", error.message);
}
/** Phone: a one-time code by text message. Needs an SMS provider (e.g. Twilio) set in Supabase, Authentication, Phone. */
export async function sendPhoneCode(phone: string) {
  const { error } = await supabase().auth.signInWithOtp({ phone, options: { shouldCreateUser: true, channel: "sms", ...(await human("phone")) } });
  if (error) {
    if (isCaptchaError(error)) throw captcha(error);
    const m = error.message ?? "";
    throw err(error.status === 429 ? "rate_limited" : /provider|disabled|not enabled|unsupported/i.test(m) ? "phone_off"
      // the text service refused it: a country it doesn't text, or a number that can't be texted
      : error.code === "sms_send_failed" ? "sms_failed" : /invalid|phone/i.test(m) ? "bad_phone" : "auth", m);
  }
}
export async function verifyPhoneCode(phone: string, token: string) {
  const { error } = await supabase().auth.verifyOtp({ phone, token, type: "sms" });
  if (error) throw err(error.status === 429 ? "rate_limited" : /expired|invalid/i.test(`${error.code} ${error.message}`) ? "bad_code" : "auth", error.message);
}
/** Someone who signed in by phone has no email, and renewal notices go by email: the one they give, saved on their
 *  account. `sent` when Supabase wants it confirmed first (a link goes to it). */
export async function addEmail(email: string): Promise<{ sent: boolean }> {
  const { data, error } = await supabase().auth.updateUser({ email }, { emailRedirectTo: appHome() });
  if (error) throw err(error.code === "email_exists" ? "exists" : error.status === 429 ? "rate_limited" : /invalid/i.test(error.message) ? "bad_email" : "auth", error.message);
  return { sent: (data.user?.email ?? "").toLowerCase() !== email.toLowerCase() };
}
/** Emails a link to set a new password. The link opens the app with a recovery session (the PASSWORD_RECOVERY event). */
export async function sendPasswordReset(email: string) {
  const { error } = await supabase().auth.resetPasswordForEmail(email, { redirectTo: appHome(), ...(await human("reset")) });
  if (error) throw isCaptchaError(error) ? captcha(error) : err(error.status === 429 ? "rate_limited" : "auth", error.message);
}
/** Sign out here, or on every device (revokes every session's refresh token). */
export const signOut = (everywhere = false) => supabase().auth.signOut({ scope: everywhere ? "global" : "local" });

export type Me = { id: string; email: string; staff: boolean; staff_email: boolean; two_step: boolean; aal: string };
export async function whoami(): Promise<Me> {
  const { data, error } = await supabase().rpc("whoami");
  if (error) throw fromPg(error);
  const d = data as Partial<Me> & { id: string; email: string | null; staff: boolean };
  // people who signed in by text message have a phone and no email
  let email = d.email ?? "";
  if (!email) { const ph = (await getSession())?.user.phone; if (ph) email = "+" + ph.replace(/^\+/, ""); }
  return { staff_email: d.staff, two_step: false, aal: "aal1", ...d, email };
}

/* ------------------------------ single sign-on ------------------------------ */

/** Whether this email's company requires single sign-on, and how (saml, google, azure or custom:<id>). */
export async function ssoForEmail(email: string): Promise<{ required: boolean; method?: string; domain?: string }> {
  const { data, error } = await supabase().rpc("sso_for_email", { p_email: email });
  if (error) return { required: false };
  return data as { required: boolean; method?: string; domain?: string };
}
/** SAML single sign-on by the email's domain: Supabase Auth sends the browser to the company's identity provider
    (registered by Placetta with `supabase sso add`). */
export async function signInWithSso(email: string) {
  const domain = email.trim().toLowerCase().split("@")[1] ?? "";
  if (!domain) throw err("auth", "Enter your work email.");
  const { data, error } = await supabase().auth.signInWithSSO({ domain, options: { redirectTo: appHome() } });
  if (error) throw err(/not found|no sso provider/i.test(error.message) ? "sso_none" : "auth", error.message);
  if (data?.url) location.assign(data.url);
}

/* Sign in with Google, Microsoft or a phone number. Each shows only when it's turned on in Supabase (Authentication, Providers);
   phone also needs an SMS provider there. Anything the settings don't confirm stays hidden. */
export type Provider = "google" | "azure" | `custom:${string}`;
export type SignInOptions = Record<"google" | "azure" | "phone" | "saml", boolean>;
export async function authProviders(): Promise<SignInOptions> {
  try {
    const res = await net(`${URL_}/auth/v1/settings`, { headers: { apikey: KEY } });
    const j = await res.json() as { external?: Record<string, boolean>; saml_enabled?: boolean };
    return { google: !!j.external?.google, azure: !!j.external?.azure, phone: j.external?.phone === true, saml: j.saml_enabled === true };
  } catch { return { google: false, azure: false, phone: false, saml: false }; }
}
/** What the access token says about this session: how it signed in (amr), and whether a second step was taken (aal). */
async function claims(): Promise<{ amr?: unknown; aal?: unknown }> {
  const t = (await getSession())?.access_token ?? "";
  try { const part = t.split(".")[1] ?? ""; return JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(part.length / 4) * 4, "="))) as { amr?: unknown; aal?: unknown }; }
  catch { return {}; }
}
/** How this session signed in (the access token's amr claim): "password", "otp", "oauth", "sso/saml", "totp"... */
export async function sessionMethods(): Promise<string[]> {
  const { amr } = await claims();
  return Array.isArray(amr) ? amr.map(x => (x && typeof x === "object" ? String((x as { method?: unknown }).method ?? "") : String(x))) : [];
}
/** Two-step sign-in is on and this session hasn't taken the second step, as far as this browser knows without asking. */
export const secondStepDue = async (): Promise<boolean> => !!(await getSession())?.user.factors?.some(f => f.status === "verified") && (await claims()).aal !== "aal2";
/** Whether this session meets the sign-in rule its email's domain sets (the database checks it on every request too). */
export const meetsSso = (rule: { required: boolean; method?: string }, methods: string[]) =>
  !rule.required || (rule.method === "saml" ? methods.includes("sso/saml") : methods.includes("oauth"));
/** Where accounts and data live (the Supabase project's region). */
export const REGION = { id: "us", label: { en: "United States", zh: "美国" } } as const;
export async function signInWith(provider: Provider) {
  const { error } = await supabase().auth.signInWithOAuth({
    provider,
    options: { redirectTo: appHome(), ...(provider === "azure" ? { scopes: "email openid profile" } : {}) },
  });
  if (error) throw err("auth", error.message);
}

/* Two-step sign-in with an authenticator app (TOTP). Once it's on, the account reaches nothing until the code is entered. */
export type TwoStep = { current: string; next: string; factorId: string | null };
export async function twoStepStatus(): Promise<TwoStep> {
  const a = supabase().auth.mfa;
  const [{ data: lvl }, { data: f }] = await Promise.all([a.getAuthenticatorAssuranceLevel(), a.listFactors()]);
  const verified = (f?.totp ?? []).find(x => x.status === "verified");
  return { current: lvl?.currentLevel ?? "aal1", next: lvl?.nextLevel ?? "aal1", factorId: verified?.id ?? null };
}
export async function twoStepEnroll(): Promise<{ id: string; qr: string; secret: string }> {
  const a = supabase().auth.mfa;
  // A setup that was started and never finished blocks a new one: clear it first.
  const { data: f } = await a.listFactors();
  for (const x of (f?.all ?? []).filter(x => x.status !== "verified")) await a.unenroll({ factorId: x.id });
  const { data, error } = await a.enroll({ factorType: "totp", friendlyName: "Authenticator " + new Date().toISOString().slice(0, 10) });
  if (error || !data) throw err("auth", error?.message ?? "Couldn't start two-step sign-in.");
  // The QR code arrives as an SVG data URI that may not be URL-encoded; encode it so every browser draws it.
  const raw = data.totp.qr_code, i = raw.indexOf(",");
  const svg = i > 0 && raw.slice(i + 1).trimStart().startsWith("<") ? raw.slice(i + 1) : null;
  const qr = svg ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg) : raw;
  return { id: data.id, qr, secret: data.totp.secret };
}
export async function twoStepVerify(factorId: string, code: string) {
  const { error } = await supabase().auth.mfa.challengeAndVerify({ factorId, code });
  if (error) throw err("auth", /invalid|expired/i.test(error.message) ? "That code didn't work. Use the newest code from the app." : error.message);
}
export async function twoStepOff(factorId: string) {
  const { error } = await supabase().auth.mfa.unenroll({ factorId });
  if (error) throw err("auth", error.message);
  await supabase().auth.refreshSession();
}

/* ------------------------------ workspaces ------------------------------ */

export async function myWorkspaces(): Promise<WorkspaceRow[]> {
  const { data, error } = await supabase().rpc("my_workspaces");
  if (!error) return (data ?? []) as WorkspaceRow[];
  if (error.code !== "PGRST202") throw fromPg(error);
  // Before the teams migration: every member is an owner.
  const old = await supabase().from("workspaces").select("id, name, state, authorized_at, created_at").order("created_at");
  if (old.error) throw fromPg(old.error);
  return ((old.data ?? []) as WorkspaceRow[]).map(r => ({ ...r, role: "owner" as const }));
}
/** Join every workspace this email was invited to, or that its company's identity provider provisioned (SCIM).
    Returns how many. */
/** This account was created by a team invite (Supabase stamps invited_at on it). */
export const wasInvited = async (): Promise<boolean> => !!((await getSession())?.user as { invited_at?: string } | undefined)?.invited_at;
export async function acceptInvites(): Promise<number> {
  const { data, error } = await supabase().rpc("accept_invites");
  if (error) { if (error.code === "PGRST202") return 0; throw fromPg(error); }
  const scim = await supabase().rpc("scim_claim");
  return ((data as number) ?? 0) + (scim.error ? 0 : ((scim.data as number) ?? 0));
}
/** A "Signed in" line in each of this person's workspaces' audit trails, once per session (how, from the session). */
export async function recordSignIn(): Promise<void> {
  await supabase().rpc("audit_sign_in").then(() => undefined, () => undefined);
}
export async function createWorkspace(name: string, state: Workspace): Promise<string> {
  const { data, error } = await supabase().rpc("create_workspace", { p_name: name, p_state: strip(state), p_authorized: true });
  if (error) throw fromPg(error);
  return data as string;
}

/* ------------------------------ age (18 or older; src/age.ts) ------------------------------ */

/** Whether this person confirmed they are 18 or older. null before the privacy migration is applied (nothing to ask). */
export async function ageStatus(): Promise<{ confirmed: boolean; at: string | null } | null> {
  const { data, error } = await supabase().rpc("age_status");
  if (error) { if (error.code === "PGRST202") return null; throw fromPg(error); }
  return data as { confirmed: boolean; at: string | null };
}
/** An adult's date of birth: checked again by the server, which keeps only that they confirmed, and when. */
export async function confirmAge(birthdate: string): Promise<{ ok: boolean; code?: string; deleted?: boolean }> {
  const { data, error } = await supabase().rpc("confirm_age", { p_birthdate: birthdate });
  if (error) throw fromPg(error);
  return data as { ok: boolean; code?: string; deleted?: boolean };
}
/** Under 18: no date is sent. The account made at sign-in is deleted with nothing kept (or, if it already belongs to a
 *  workspace, left with no access). */
export async function ageRefused(): Promise<{ deleted: boolean }> {
  const { data, error } = await supabase().rpc("age_refused");
  if (error) throw fromPg(error);
  return data as { deleted: boolean };
}

/* ------------------------------ recording a person (src/recordingConsent.ts) ------------------------------ */

/** Where this person opens the app from (country and state only), for the recording rules. The site's middleware reads
 *  Vercel's x-vercel-ip-country and x-vercel-ip-country-region (middleware.js, /app/region.json). Best effort. */
export async function noteRegion(): Promise<void> {
  if (PREVIEW) return;
  try {
    const r = await fetch("/app/region.json", { cache: "no-store" });
    if (!r.ok) return;
    const j = await r.json() as { country?: string | null; region?: string | null };
    if (!j.country) return;
    await supabase().rpc("note_my_region", { p_country: j.country, p_region: j.region ?? null });
  } catch { /* nothing to note */ }
}
export type RecordingPolicy = { states: string[]; strict: boolean; version: string; consents: Partial<Record<"screen" | "teach" | "call", string>> };
/** null before the privacy migration is applied. */
export async function recordingPolicy(ws: string): Promise<RecordingPolicy | null> {
  const { data, error } = await supabase().rpc("recording_policy", { p_ws: ws });
  if (error) { if (error.code === "PGRST202") return null; throw fromPg(error); }
  return data as RecordingPolicy | null;
}
/** The server stores its own copy of the words for this kind and language, with the time. */
export async function giveRecordingConsent(ws: string, kind: "screen" | "teach" | "call", lang: "en" | "zh"): Promise<void> {
  const { error } = await supabase().rpc("give_recording_consent", { p_ws: ws, p_kind: kind, p_lang: lang });
  if (error) throw fromPg(error);
}
export async function withdrawRecordingConsent(ws: string, kind: "screen" | "teach" | "call"): Promise<void> {
  const { error } = await supabase().rpc("withdraw_recording_consent", { p_ws: ws, p_kind: kind });
  if (error) throw fromPg(error);
}

/* ------------------------------ terms acceptance (clickwrap) ------------------------------ */

/** Which version of the Terms of Service and Privacy Policy this person last accepted, and the current one. */
export type TermsStatus = { accepted: boolean; version: string | null; current: string };
/** null before the terms migration is applied (nothing to ask yet). */
export async function termsStatus(): Promise<TermsStatus | null> {
  const { data, error } = await supabase().rpc("terms_status");
  if (error) { if (error.code === "PGRST202") return null; throw fromPg(error); }
  return data as TermsStatus;
}
/** Records that this person accepted `version` (the one they were shown) of the Terms and Privacy Policy. The server
 *  refuses any version but the current one: "terms_version", with the current version as the message. */
export async function acceptTerms(version: string, ws?: string): Promise<TermsStatus | null> {
  const { data, error } = await supabase().rpc("accept_terms", { p_version: version, p_workspace: ws ?? null });
  if (error) {
    if (error.code === "PGRST202") return null;
    if (/terms_version/.test(error.message ?? "")) throw err("terms_version", (error as { hint?: string }).hint ?? "");
    throw fromPg(error);
  }
  return data as TermsStatus;
}
/* Autopilot (20261103090000_autopilot.sql, src/autopilot.ts): an owner signs the standing authorization once, with the
   version of the Filing Authorization they read; the database records the time, IP and browser, keeps the adopted
   signature in the vault, and returns the workspace's copy. Revoking is one call. */
type GrantRow = { id: string; by: string; title?: string; at: string; expires: string; ip?: string; version: string; scope: { stores: string[]; agencies: string[]; forms: string[] }; capFiling: number | string; capMonth: number | string; sig: "typed" | "drawn"; revokedAt?: string; record?: string; seal?: string };
const grantOf = (r: GrantRow) => ({ ...r, capFiling: Number(r.capFiling), capMonth: Number(r.capMonth) });
export async function autopilotGrant(ws: string, o: { name: string; title?: string; agree: boolean; version: string; scope: { stores: string[]; agencies: string[]; forms: string[] }; capFiling: number; capMonth: number; sig: "typed" | "drawn"; drawn?: string; evidence?: Record<string, unknown> }) {
  const args = { p_ws: ws, p_name: o.name, p_title: o.title ?? null, p_agree: o.agree, p_version: o.version, p_scope: o.scope,
    p_cap_filing: o.capFiling, p_cap_month: o.capMonth, p_sig_kind: o.sig, p_signature: o.sig === "drawn" ? o.drawn ?? null : null };
  // what the signing sheet saw (src/signingRecord.ts) goes on the signing record; a database that hasn't had the
  // signing-records migration yet doesn't know the argument, and signs without it
  let { data, error } = await supabase().rpc("autopilot_grant", { ...args, p_evidence: o.evidence ?? null });
  if (error && (error.code === "PGRST202" || /could not find the function/i.test(error.message ?? ""))) ({ data, error } = await supabase().rpc("autopilot_grant", args));
  if (error) {
    if (/terms_version/.test(error.message ?? "")) throw err("terms_version", "The Filing Authorization was just updated. Reload to read the current version.");
    const m = /autopilot_\w+:\s*(.+)$/.exec(error.message ?? "");
    if (m) throw err("autopilot", m[1].charAt(0).toUpperCase() + m[1].slice(1));
    throw fromPg(error);
  }
  return grantOf(data as GrantRow);
}
export async function autopilotRevoke(ws: string): Promise<{ revoked: boolean; stopped: number }> {
  const { data, error } = await supabase().rpc("autopilot_revoke", { p_ws: ws, p_why: "revoked in Settings" });
  if (error) throw fromPg(error);
  return data as { revoked: boolean; stopped: number };
}
/* The signing record (src/signingRecord.ts, migration 20261203090000): every record of one grant (the signing, each
   emailed copy, turning it off), whether it still matches its seal, and the email that sends the copy. */
export async function signingRecords(ws: string, grant: string): Promise<import("../signingRecord").SigningRecord[]> {
  const { data, error } = await supabase().from("signing_records").select("*").eq("workspace_id", ws).eq("grant_id", grant).order("seq", { ascending: true });
  if (error) throw fromPg(error);
  return (data ?? []) as import("../signingRecord").SigningRecord[];
}
export async function signingVerify(id: string): Promise<import("../signingRecord").Verified> {
  const { data, error } = await supabase().rpc("signing_record_verify", { p_id: id });
  if (error) throw fromPg(error);
  return data as import("../signingRecord").Verified;
}
/** Email the record and its seal to the signer and every owner, now (the daily monitor sends any this misses). */
export const signingReceipt = (ws: string) => fn<{ sent: number; failed: number }>("team", { action: "signing_receipt", workspace_id: ws });
/** Replicate a store (src/replicate.ts): the owner's one approval, kept as a record (migration 20261105091500). */
export async function recordReplication(ws: string, source: string, places: string[]): Promise<string> {
  const { data, error } = await supabase().rpc("store_replication_record", { p_ws: ws, p_source: source, p_places: places });
  if (error) throw fromPg(error);
  return data as string;
}
/** Sign-up asks for agreement before there's a session to record it with: kept here until the first sign-in. */
const TERMS_AGREED = "placetta-terms-agreed";
export const termsAgreed = {
  set: (version: string) => { try { localStorage.setItem(TERMS_AGREED, version); } catch { /* storage blocked */ } },
  take: () => { try { const v = localStorage.getItem(TERMS_AGREED); localStorage.removeItem(TERMS_AGREED); return v; } catch { return null; } },
};

/** The Filing Authorization's note was beside the button that made this account (src/cloud/Root.tsx): its workspace can
 *  open at once from the line they already gave. Kept like the Terms, until the first sign-in. */
const FILING_AGREED = "placetta-filing-agreed";
export const filingAgreed = {
  set: (version: string) => { try { localStorage.setItem(FILING_AGREED, version); } catch { /* storage blocked */ } },
  take: () => { try { const v = localStorage.getItem(FILING_AGREED); localStorage.removeItem(FILING_AGREED); return v; } catch { return null; } },
};

/** What's saved: the workspace minus the audit trail (kept server side) and anything derived from filings. */
import { stripState as strip } from "../core";

/** Where sign-in links, invites and checkout come back to: the app's home address, whatever page it was opened from
    (deep addresses like /app/settings/billing aren't on the sign-in redirect allow list). */
const appHome = () => location.origin + (import.meta.env.BASE_URL.startsWith("/") ? import.meta.env.BASE_URL : location.pathname);
export { strip };
export async function saveState(id: string, w: Workspace) {
  const { error } = await supabase().from("workspaces").update({ state: strip(w), name: w.business.en.slice(0, 120) || "Workspace" }).eq("id", id);
  if (error) throw fromPg(error);
}

/* ------------------------------ audit ------------------------------ */

export async function listAudit(ws: string): Promise<Audit[]> {
  const { data, error } = await supabase().from("audit_log").select("id, client_id, actor, action, object, detail, created_at").eq("workspace_id", ws).order("created_at", { ascending: false }).limit(500);
  if (error) throw fromPg(error);
  return ((data ?? []) as AuditRow[]).map(r => ({
    id: r.client_id ?? "s" + r.id, at: r.created_at, actor: r.actor === "team" ? "team" : r.actor,
    action: r.action, object: r.object, detail: r.detail ?? undefined,
  })) as Audit[];
}
/* The database accepts only the member's own actions from the app (actor "you"); the agent's entries are written by
   the server. Sending an "agent" row would fail the whole batch. */
export async function logAudit(ws: string, uid: string, entries: Audit[]) {
  const rows = entries.filter(a => a.actor === "you").map(a => ({
    workspace_id: ws, client_id: a.id, actor: a.actor, actor_id: uid, action: a.action, object: a.object, detail: a.detail ?? null,
  }));
  if (!rows.length) return;
  const { error } = await supabase().from("audit_log").upsert(rows, { onConflict: "workspace_id,client_id", ignoreDuplicates: true });
  if (error) throw fromPg(error);
}

/* ------------------------------ filings ------------------------------ */

const BASE_COLS = "id, workspace_id, app_id, title, agency, portal_url, fee_estimate, payload, status, approved_at, requirements_checked, confirmation_number, fee_paid, receipt_path, note, payment_url, customer_paid_at, submitted_at, decided_at, updated_at";
const AGENT_COLS = BASE_COLS + ", channel, agent_state, agent_log, handoff_url, submit_clicked_at, attempts";
/* Until the self-filing migration is applied the agent columns don't exist (42703): fall back to the base columns. */
let agentCols = true, holdCols = true;
const missingCol = (e: { code?: string } | null) => e?.code === "42703" || e?.code === "PGRST204";
export async function listFilings(ws: string): Promise<Filing[]> {
  const q = (cols: string) => supabase().from("filings").select(cols).eq("workspace_id", ws).order("approved_at", { ascending: false });
  let { data, error } = await q(agentCols ? (holdCols ? AGENT_COLS + ", send_after" : AGENT_COLS) : BASE_COLS);
  // before the undo window's migration there's no send_after: keep the agent columns without it
  if (agentCols && holdCols && missingCol(error)) { holdCols = false; ({ data, error } = await q(AGENT_COLS)); }
  if (agentCols && missingCol(error)) { agentCols = false; ({ data, error } = await q(BASE_COLS)); }
  if (error) throw fromPg(error);
  return (data ?? []) as unknown as Filing[];
}
export async function requestFiling(ws: string, f: { app_id: string; title: Bi; agency?: Bi; portal_url?: string; fee_estimate: number; payload: FilingPayload }) {
  let { data, error } = await supabase().from("filings").insert({ workspace_id: ws, ...f }).select(agentCols ? AGENT_COLS : BASE_COLS).single();
  if (agentCols && missingCol(error)) {
    // the insert itself may have happened; read it back rather than inserting twice
    agentCols = false;
    ({ data, error } = await supabase().from("filings").select(BASE_COLS).eq("workspace_id", ws).eq("app_id", f.app_id).order("approved_at", { ascending: false }).limit(1).single());
  }
  if (error) throw error.code === "42501" ? err("plan_required", "Filing by the Placetta team is part of the monthly plan.") : fromPg(error);
  return data as unknown as Filing;
}
export async function cancelFiling(id: string) {
  const { error } = await supabase().from("filings").update({ status: "canceled" }).eq("id", id);
  if (error) throw fromPg(error);
}
export async function markPaid(id: string) {
  const { error } = await supabase().from("filings").update({ status: "in_progress" }).eq("id", id);
  if (error) throw fromPg(error);
}

/** One filing's timeline (migration 20261026120000_status_tracking): every event with its source, time and confidence,
    newest first, and when the daily status check last looked. Null before the migration is applied. */
export type TimelineEvent = { at: string; kind: string; status: string | null; title: Bi; source: string; confidence: number | null; url: string | null; call_id?: string | null };

/* ------------------------------ voice: talking with Odelia, agency calls, listening back ------------------------------ */

export type VoiceMode = "talk" | "interpreter" | "rehearse";
/** What the browser gets to talk to the voice brain: a short-lived key and where to connect, never the instructions. */
export type VoiceSession = { call_id: string; secret: string; connect: { kind: "webrtc" | "websocket"; url: string }; max_minutes: number };
export type CallLine = { who: string; at: number; text?: string; said?: string; translated?: string; lang?: "en" | "zh"; missing_terms?: string[] };
export type CallAction = { kind?: string; at?: string; title?: Bi };
export type VoiceCall = {
  id: string; kind: string; direction: string; filing_id: string | null; lang: "en" | "zh"; status: string; consent: string; recorded: boolean;
  transcript: CallLine[]; summary: Bi | null; actions: CallAction[]; flags: string[]; started_at: string; ended_at: string | null; seconds: number; agency_key: string | null;
};
export type Said = { en: string; zh: string };
/** Which live voice modes can start in this workspace (the server's keys and data rules), without starting one. Any
 *  failure reads as not ready, so a button is never shown that opens onto "isn't set up". */
export type VoiceReady = { talk: boolean; interpreter: boolean; rehearse: boolean };
export const voiceReady = (ws: string): Promise<VoiceReady> =>
  fn<VoiceReady>("voice", { action: "ready", workspace_id: ws }).then(r => ({ talk: !!r?.talk, interpreter: !!r?.interpreter, rehearse: !!r?.rehearse }))
    .catch(() => ({ talk: false, interpreter: false, rehearse: false }));
export const voiceSession = (ws: string, mode: VoiceMode, lang: "en" | "zh", filingId?: string) => fn<VoiceSession>("voice", { action: "session", workspace_id: ws, mode, lang, ...(filingId ? { filing_id: filingId } : {}) });
export const voiceEnd = (ws: string, callId: string, seconds: number, transcript: CallLine[]) => fn<{ ok: boolean; summary: Bi }>("voice", { action: "end", workspace_id: ws, call_id: callId, seconds, transcript });
export const voiceTool = (ws: string, callId: string, name: string, args: Record<string, unknown>) => fn<{ ok: boolean; result: string; start?: string }>("voice", { action: "tool", workspace_id: ws, call_id: callId, name, args });
export const voiceCalls = (ws: string, filingId?: string) => fn<{ calls: VoiceCall[] }>("voice", { action: "list", workspace_id: ws, ...(filingId ? { filing_id: filingId } : {}) });
export const callMedia = (ws: string, callId: string) => fn<{ url: string; expires_in: number }>("voice", { action: "media", workspace_id: ws, call_id: callId });
/** Odelia phones the agency (or brings it into a three-way interpreted call). A refusal says what happens instead. */
export async function agencyCall(ws: string, filingId: string, lang: "en" | "zh", action: "agency_call" | "interpret_call" = "agency_call"): Promise<{ ok: boolean; say?: Said }> {
  try { return await fn<{ ok: boolean; say?: Said }>("voice", { action, workspace_id: ws, filing_id: filingId, lang }); }
  catch (e) { const x = e as ApiError; return { ok: false, say: { en: x.message, zh: x.message_zh ?? x.message } }; }
}
/** The issued license on a filing (migration 20261105090300_carry_to_approval): the PDF in Documents, its number and expiry. */
export type License = { path: string | null; number: string | null; expires: string | null; decided_at: string | null; shown_at: string | null };
/** What Odelia wrote an agency as the business's agent: held for the undo window, then sent. */
export type OutboxSend = { id: string; kind: "rfi_answer" | "status_inquiry" | "inspection_booking" | "inspection_reschedule"; to: string; subject: string; body: string; status: "held" | "sending" | "sent" | "undone" | "failed"; send_after: string; sent_at: string | null };
export type AgencyMail = { at: string; kind: string; from: string; subject: string | null; action: string | null };
export type Timeline = { events: TimelineEvent[]; tracking: { last_checked_at: string | null; next_check_at: string | null; agency_status: string | null; agency_norm: string | null; last_movement_at: string | null; escalated_at: string | null } | null;
  license?: License | null; outbox?: OutboxSend[]; mail?: AgencyMail[] };
export async function filingTimeline(filingId: string): Promise<Timeline | null> {
  const { data, error } = await supabase().rpc("filing_timeline", { p_filing: filingId });
  if (error) { if (error.code === "PGRST202" || error.code === "42883") return null; throw fromPg(error); }
  return (data ?? null) as Timeline | null;
}
/** Undo a message to the agency while it waits out the undo window. False when it already went. */
export async function outboxUndo(id: string): Promise<boolean> {
  const { data, error } = await supabase().rpc("agency_outbox_undo", { p_id: id });
  if (error) throw fromPg(error);
  return data === true;
}
/** The owner opened their approved license: on the timeline, once. */
export async function licenseSeen(filingId: string): Promise<void> {
  const { error } = await supabase().rpc("filing_license_seen", { p_filing: filingId });
  if (error && error.code !== "PGRST202") throw fromPg(error);
}

/* ------------------------------ documents ------------------------------ */

/** What a person reads when the storage refuses a file: never its raw answer, which names the key (the workspace's id
 *  and the path) and says nothing they can act on. The raw answer goes to the console for whoever is debugging. */
const uploadFailed = (name: string, raw: string): ApiError => {
  console.warn("upload failed:", raw);
  const big = /too large|exceed|maximum allowed size|payload/i.test(raw), short = name.length > 60 ? name.slice(0, 57) + "..." : name;
  if (/mime type|not supported|invalid_mime/i.test(raw)) return err("upload", `${short} is a kind of file Placetta doesn't keep. It keeps PDFs, photos, Word, Excel, PowerPoint and text files.`, `快哉不保存 ${short} 这类文件。可以保存 PDF、照片、Word、Excel、PowerPoint 和文本文件。`);
  if (/row-level security|unauthorized|not allowed|403/i.test(raw)) return err("upload", `Your role in this business can't add files. Ask an owner to add ${short}, or to change your role.`, `您在该企业中的角色不能添加文件。请让所有者添加 ${short}，或调整您的角色。`);
  if (/failed to fetch|network|load failed|timeout/i.test(raw)) return err("upload", `The connection dropped while sending ${short}. Try again.`, `发送 ${short} 时网络中断，请重试。`);
  return big ? err("upload", `${short} is too large to upload. Send a smaller copy.`, `${short} 文件过大，无法上传。请换一个较小的版本。`)
    : err("upload", `Couldn't upload ${short}. Try again.`, `${short} 上传失败，请重试。`);
};
export async function uploadDoc(ws: string, file: File, appId?: string): Promise<DocRow> {
  const path = `${ws}/${crypto.randomUUID()}/${storageName(file.name)}`;
  const up = await supabase().storage.from("documents").upload(path, file, { contentType: file.type || undefined, upsert: false });
  if (up.error) throw uploadFailed(file.name, up.error.message);
  const { data, error } = await supabase().from("documents").insert({ workspace_id: ws, app_id: appId ?? null, name: file.name.slice(0, 200), path, size: file.size, mime: file.type || null, source: "customer" }).select("*").single();
  if (error) throw fromPg(error);
  return data as DocRow;
}
/** Rename a file the business uploaded, in any language (supabase/migrations/20261203100000_rename_document.sql): only
 *  the name people read changes. `ref` is the row's id, or the stored path when the app holds the document by its path.
 *  Returns the name as saved. */
export async function renameDoc(ref: { id?: string; path?: string }, name: string): Promise<string> {
  let id = ref.id;
  if (!id && ref.path) {
    const row = await supabase().from("documents").select("id").eq("path", ref.path).maybeSingle();
    if (row.error) throw fromPg(row.error);
    id = (row.data as { id: string } | null)?.id;
  }
  if (!id) throw err("rename", "That file isn't in Documents any more.", "这个文件已不在“文件”中。");
  const { data, error } = await supabase().rpc("rename_document", { p_id: id, p_name: name });
  if (error) {
    if (error.code === "42501") throw err("rename", "Only a file you uploaded can be renamed.", "只能重命名您自己上传的文件。");
    if (error.code === "22023") throw err("rename", "A name is 1 to 200 characters, with no slash.", "名称为 1 到 200 个字符，不能包含斜杠。");
    if (error.code === "P0002") throw err("rename", "That file isn't in Documents any more.", "这个文件已不在“文件”中。");
    throw fromPg(error);
  }
  return String(data);
}
export async function listDocs(ws: string): Promise<DocRow[]> {
  const { data, error } = await supabase().from("documents").select("*").eq("workspace_id", ws).order("created_at", { ascending: false });
  if (error) throw fromPg(error);
  return (data ?? []) as DocRow[];
}
/** The open web for the agent in this browser (src/webTools.ts), and for the person watching her page: read, follow,
 *  check, use, and take the page or hand it back (supabase/functions/browse). */
export const browse = <T = Record<string, unknown>>(ws: string, body: Record<string, unknown>) => fn<T>("browse", { ...body, workspace_id: ws });
let woken = 0;
/** The chat is open: her browser, asleep when nobody needs it, is woken while the person types (a minute the first time).
 *  Asked again only after nine minutes, and nothing waits for it. */
export function wakeHerBrowser(ws: string): void {
  if (PREVIEW || Date.now() - woken < 9 * 60_000) return;
  woken = Date.now(); void browse(ws, { action: "warm" }).catch(() => undefined);
}
/** What a country's own government says (world_facts, src/world/facts.ts): the sentences that stand on its pages today. */
export async function worldFacts(cc: string): Promise<WorldRow[]> {
  const { data, error } = await supabase().rpc("world_says", { p_cc: cc });
  if (error) throw error;
  return (data ?? []) as WorldRow[];
}

/** The agency's own PDF of an official form (only .gov hosts), passed through Placetta's server. */
export async function officialForm(url: string): Promise<Blob> {
  const { data, error } = await supabase().functions.invoke("forms", { body: { url } });
  if (error || !data) {
    let message = "Couldn't get the official form. Open it from the agency's page.", zh = "无法获取官方表格。请从机构页面打开。";
    try {
      const j = await (error as { context?: Response })?.context?.json();
      if (j?.error?.message) { message = j.error.message; zh = typeof j.error.message_zh === "string" ? j.error.message_zh : zh; }
    } catch { /* not JSON */ }
    throw err("download", message, zh);
  }
  return data instanceof Blob ? data : new Blob([data as BlobPart], { type: "application/pdf" });
}

export async function downloadDoc(path: string): Promise<Blob> {
  const { data, error } = await supabase().storage.from("documents").download(path);
  if (error || !data) throw err("download", error?.message ?? "Couldn't download the file.");
  return data;
}
/** A filled form's short link from a text or chat (supabase/migrations/20261018090000_form_links.sql): for a member of
 *  its workspace, which application and version it shows; expired once its week is up. */
export async function openFormLink(token: string): Promise<{ app_id: string; version: number; path: string | null; name: string; expired: boolean }> {
  const { data, error } = await supabase().rpc("open_form_link", { p_token: token });
  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row) throw err("not_found", "That link is gone, or it isn't for this workspace.", "这个链接已失效，或不属于这个工作区。");
  return row as { app_id: string; version: number; path: string | null; name: string; expired: boolean };
}

/* ------------------------------ agent runs ------------------------------ */

/** The agent working on the server: it carries on if the app is closed. */
/** queued: a store's run waiting its turn; waiting: a run that split work across stores, waiting for their runs
 *  (children) before it writes one summary. */
export type RunRow = { id: string; kind: "task" | "watch"; prompt: string; status: "running" | "queued" | "waiting" | "done" | "failed" | "stopped"; steps: Step[]; draft: string | null; reply: Reply | null; error: string | null; created_at: string; updated_at: string; seen_at?: string | null;
  parent_run?: string | null; job_id?: string | null; store_id?: string | null; children?: { id: string; status: RunRow["status"]; job_id: string | null; store_id: string | null; updated_at: string }[] };
/** Start a task on the server. null when this server doesn't run the agent itself (an older deploy): the app runs it in the browser. */
export async function startRun(ws: string, o: { prompt: string; history: { role: string; content: string }[]; lang: string; deep: boolean }): Promise<string | null> {
  // "don't remember this chat" (src/odeliaMemory/tempChat.ts): the run reads and saves no memory
  const { data, error } = await supabase().functions.invoke("agent-run", { body: { action: "start", workspace_id: ws, ...o, ...(tempChat() ? { no_memory: true } : {}) } });
  if (!error) return (data as { id: string }).id;
  const ctx = (error as { context?: Response }).context;
  if (ctx?.status === 404) return null;
  let e: ApiError = err("upstream_error", "Couldn't reach Placetta. Try again.");
  try { const j = await ctx?.json(); if (j?.error?.code) e = err(j.error.code, j.error.message); } catch { /* not JSON */ }
  if (ctx?.status === 402 && !LIMITS.includes(e.code)) e = err("payment_required", e.message);
  throw e;
}
/** Odelia's allowance and rate limits: the server's own words go to the person, with the way to keep going. */
export const LIMITS = ["over_budget", "plan_required", "entry_ended", "rate_limited", "paused", "task_limit"];
export async function pollRun(id: string): Promise<RunRow> {
  const { data, error } = await supabase().rpc("poll_agent_run", { p_id: id });
  if (error) throw fromPg(error);
  return data as RunRow;
}
/** Live updates for a run on the server, on its private Realtime channel (supabase/functions/agent-run/push.ts; only
 *  the workspace's members may listen). live() is whether the channel is connected; the caller keeps polling either
 *  way, more slowly while it is. Off in the preview.
 *  resume: called when the stream comes back after a gap (the channel rejoins after a dropped connection, the device
 *  is back online, or the tab is shown again), so the caller reads the row at once and picks up where it left off, as
 *  Claude Code and ChatGPT resume a stream after a reconnect. The row is the truth, so nothing is lost meanwhile. */
export type RunWatch = { live(): boolean; close(): void };
export function watchRun(id: string, on: { progress(u: Pushed): void; end(): void; resume?(): void }): RunWatch {
  if (PREVIEW || !cloudConfigured) return { live: () => false, close() {} };
  let ok = false, lost = false;
  const back = () => { if (typeof document === "undefined" || document.visibilityState !== "hidden") on.resume?.(); };
  const onVis = () => { if (document.visibilityState === "visible") back(); };
  try {
    const sb = supabase();
    const ch = sb.channel(`run:${id}`, { config: { private: true } })
      .on("broadcast", { event: "progress" }, m => {
        const p = (m.payload ?? {}) as Record<string, unknown>;
        on.progress({ from: Number(p.from) || 0, steps: Array.isArray(p.steps) ? p.steps as Step[] : [], draft: typeof p.draft === "string" ? p.draft : null, at: String(p.at ?? "") });
      })
      .on("broadcast", { event: "end" }, () => on.end())
      .subscribe(st => {
        ok = st === "SUBSCRIBED";
        if (!ok && st !== "CLOSED") lost = true;
        else if (ok && lost) { lost = false; back(); }
      });
    if (typeof window !== "undefined") { window.addEventListener("online", back); document.addEventListener("visibilitychange", onVis); }
    return { live: () => ok, close() {
      ok = false;
      if (typeof window !== "undefined") { window.removeEventListener("online", back); document.removeEventListener("visibilitychange", onVis); }
      void sb.removeChannel(ch).catch(() => undefined);
    } };
  } catch { return { live: () => false, close() {} }; }
}
export async function stopRun(id: string) {
  const { error } = await supabase().rpc("stop_agent_run", { p_id: id });
  if (error) throw fromPg(error);
}
/** The last day's tasks: one still running to follow again, or one that finished while the app was closed. */
export async function recentRuns(ws: string): Promise<RunRow[]> {
  // the person's own tasks: a store's run belongs to the run that split the work, which the app follows instead
  const { data, error } = await supabase().from("agent_runs").select("id, kind, prompt, status, steps, draft, reply, error, created_at, updated_at, seen_at")
    .eq("workspace_id", ws).eq("kind", "task").is("parent_run", null).gt("created_at", new Date(Date.now() - 864e5).toISOString()).order("created_at", { ascending: false }).limit(3);
  if (error) throw fromPg(error);
  return (data ?? []) as RunRow[];
}
/** The background runs of the last five weeks (routines, renewals, chases), newest first: what Scheduled reads to say
 *  when a routine last ran and whether that run failed (src/taskBoard.ts routineState). Row-level security keeps it to
 *  the person's own workspaces. */
export async function watchRuns(ws: string): Promise<{ prompt: string; status: RunRow["status"]; error: string | null; created_at: string }[]> {
  const { data, error } = await supabase().from("agent_runs").select("prompt, status, error, created_at")
    .eq("workspace_id", ws).eq("kind", "watch").gt("created_at", new Date(Date.now() - 37 * 864e5).toISOString()).order("created_at", { ascending: false }).limit(200);
  if (error) throw fromPg(error);
  return (data ?? []) as { prompt: string; status: RunRow["status"]; error: string | null; created_at: string }[];
}
/** One past conversation, opened from a link Odelia gave when she searched past chats (/app/?run=<id>,
 *  src/odeliaMemory/retrieve.ts). Row-level security keeps it to the person's own workspaces. */
export async function pastRun(ws: string, id: string): Promise<RunRow | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await supabase().from("agent_runs").select("id, kind, prompt, status, steps, draft, reply, error, created_at, updated_at, seen_at")
    .eq("workspace_id", ws).eq("id", id).eq("status", "done").maybeSingle();
  if (error) throw fromPg(error);
  return (data ?? null) as RunRow | null;
}
/** The moments of these runs, for a job's replay (src/replay.ts): each run's steps, its store when it was a store's bot,
 *  and its job. */
export async function runMoments(ids: string[]): Promise<{ id: string; at: string; bot?: string; job?: string; steps: Step[] }[]> {
  const uuids = ids.filter(id => /^[0-9a-f-]{36}$/i.test(id)).slice(0, 40);
  if (!uuids.length) return [];
  const { data, error } = await supabase().from("agent_runs").select("id, created_at, steps, store_id, job_id").in("id", uuids);
  if (error) throw fromPg(error);
  return ((data ?? []) as { id: string; created_at: string; steps: Step[] | null; store_id: string | null; job_id: string | null }[])
    .map(r => ({ id: r.id, at: r.created_at, ...(r.store_id ? { bot: r.store_id } : {}), ...(r.job_id ? { job: r.job_id } : {}), steps: Array.isArray(r.steps) ? r.steps : [] }));
}
export async function loadWorkspace(ws: string): Promise<{ name: string; state: Partial<Workspace> }> {
  const { data, error } = await supabase().from("workspaces").select("name, state").eq("id", ws).single();
  if (error) throw fromPg(error);
  return data as { name: string; state: Partial<Workspace> };
}

/* ------------------------------ updates ------------------------------ */

export type UpdateRow = { id: string; kind: "deadline" | "renewal" | "filing" | "payment" | "team" | "mail"; title: Bi; body: Bi | null; app_id: string | null; created_at: string; read_at: string | null;
  /** A Hands-off ask still in its undo window (migration 20261105100100_chase_hold): the ask's id, for Undo. */
  undo?: string;
  /** The monitor's key for what it is about (src/notice.ts folds repeats by it). */
  dedupe?: string };
export async function listUpdates(ws: string): Promise<UpdateRow[]> {
  const { data, error } = await supabase().from("updates").select("id, kind, title, body, app_id, created_at, read_at, dedupe").eq("workspace_id", ws).order("created_at", { ascending: false }).limit(120);   // older daily repeats are folded in the app (src/notice.ts); 60 of them hid a month
  if (error) throw fromPg(error);
  const rows = (data ?? []) as (UpdateRow & { dedupe?: string | null })[];
  // an Update about a held ask offers Undo while the ask is still held
  const held = new Map<string, string>();
  if (rows.some(r => r.dedupe?.startsWith("chase-hold:"))) {
    const { data: asks } = await supabase().from("odelia_chases").select("id, key, n").eq("workspace_id", ws).eq("hold_state", "held");
    for (const a of (asks ?? []) as { id: string; key: string; n: number }[]) held.set(`chase-hold:${a.key}:${a.n}`, a.id);
  }
  return rows.map(({ dedupe, ...r }) => ({ ...r, ...(dedupe ? { dedupe } : {}), ...(dedupe && held.has(dedupe) ? { undo: held.get(dedupe)! } : {}) }));
}
/** Undo a Hands-off ask while it's held: true when it was stopped, false when it already went. */
export async function chaseUndo(id: string): Promise<boolean> {
  const { data, error } = await supabase().rpc("chase_undo", { p_id: id });
  if (error) throw fromPg(error);
  return data === true;
}
/** Live: calls back when the workspace gets a new Update or one of its filings changes stage (migration
 *  20261024120000_stage_alerts adds both tables to Realtime; row level security decides who hears what). The caller
 *  still polls, so nothing is lost while the connection is down. */
export function watchWorkspace(ws: string, changed: (what: "update" | "filing") => void): () => void {
  if (PREVIEW || !cloudConfigured) return () => {};
  try {
    const sb = supabase();
    const ch = sb.channel(`ws:${ws}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "updates", filter: `workspace_id=eq.${ws}` }, () => changed("update"))
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "filings", filter: `workspace_id=eq.${ws}` }, () => changed("filing"))
      .subscribe();
    return () => { void sb.removeChannel(ch); };
  } catch { return () => {}; }
}
export const readUpdates = (ws: string) => supabase().rpc("read_updates", { ws }).then(({ error }) => { if (error) throw fromPg(error); });

/* ------------------------------ billing ------------------------------ */

export async function getBilling(ws: string): Promise<Billing | null> {
  const cols = "workspace_id, entry_markets, entry_paid_at, subscription_status, subscription_plan, current_period_end, comped, stripe_customer_id";
  const row = async (): Promise<{ data: unknown; error: { code?: string; message: string } | null }> => {
    // price_model (migration 20261023120000): before it runs, every workspace is on the plans it had ('legacy')
    // payment_issue_at (migration 20261101120000): the dunning notice; without it, no notice
    const n = await supabase().from("billing").select(`${cols}, price_model, payment_issue_at`).eq("workspace_id", ws).maybeSingle();
    if (n.error?.code !== "42703") return n;
    const r = await supabase().from("billing").select(`${cols}, price_model`).eq("workspace_id", ws).maybeSingle();
    if (r.error?.code !== "42703") return r;
    const x = await supabase().from("billing").select(cols).eq("workspace_id", ws).maybeSingle();
    return { data: x.data ? { ...(x.data as object), price_model: "legacy" } : x.data, error: x.error };
  };
  const [{ data, error }, settings] = await Promise.all([
    row(),
    // No settings row (an older database, or the preview) means plans apply as before.
    supabase().from("app_settings").select("payments_on").maybeSingle().then(r => r, () => ({ data: null })),
  ]);
  if (error) throw fromPg(error as Parameters<typeof fromPg>[0]);
  return data ? { ...(data as Billing), free: (settings.data as { payments_on?: boolean } | null)?.payments_on === false } : null;
}

/* ------------------------------ edge functions ------------------------------ */

/* Self-filing: the file function checks an approved filing and submits it by email, fax, mail or the agency's site. */
type FileView = { filing: Pick<Filing, "id" | "status" | "channel" | "agent_state" | "agent_log" | "handoff_url" | "confirmation_number" | "submit_clicked_at"> };
export const fileNow = (ws: string, filingId: string) => fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action: "start" });
/** Carry on after a hand-back. resubmit: the person confirmed sending again a filing the same as one they already sent. */
/** Take control of Odelia's browser while she files (file function take_control): she hands it over at her next step
 *  with the live view; Hand back is resumeFiling. */
export const takeControl = (ws: string, filingId: string, at?: [number, number]) => fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action: "take_control", ...(at ? { at } : {}) });
export const resumeFiling = (ws: string, filingId: string, resubmit = false, confirmation = "") =>
  fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action: "resume", ...(resubmit ? { resubmit: true } : {}), ...(confirmation.trim() ? { confirmation: confirmation.trim() } : {}) });
/** The agency's confirmation number for a filing the business sent itself, added after "I've sent it". */
export const addConfirmation = (ws: string, filingId: string, confirmation: string) =>
  fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action: "confirmation", confirmation: confirmation.trim() });
/** "I'll send it now": a filing a specialist has and hasn't started on comes back to its owner, with the packet. */
export const mineFiling = (ws: string, filingId: string) => fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action: "mine" });
/** "Show Odelia how": the person files it in the live browser while the portal worker records the steps (teach mode). */
export const teachFiling = (ws: string, filingId: string) => fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action: "teach" });
/** The owner's answer about an agency site's "prove you're human" check: me (one tap), team, route (another way) or ask
 *  (each time). Saved as the workspace's default for that site (captcha_preferences). */
export const captchaChoice = (ws: string, filingId: string, choice: "me" | "team" | "route" | "ask" | "team_month") =>
  fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action: "captcha_choice", choice });
/** The 30-day arrangement (captcha_standing): Placetta's team does every agency site's human check until `until`.
 *  Null when it isn't on. Any member may read it; an owner turns it on (30 days from now) or off. */
export type CaptchaStanding = { until: string } | null;
/** "none": this database doesn't have the arrangement yet (the app can reach a project a step behind its code), so the
 *  switch and the button aren't offered rather than offered and failing. */
export async function captchaStanding(ws: string): Promise<CaptchaStanding | "none"> {
  const { data, error } = await supabase().from("captcha_standing").select("until, ended_at").eq("workspace_id", ws).maybeSingle();
  if (error) return "none";
  if (!data || data.ended_at || Date.parse(data.until) <= Date.now()) return null;
  return { until: data.until as string };
}
export async function setCaptchaStanding(ws: string, on: boolean): Promise<CaptchaStanding> {
  const { data, error } = await supabase().rpc("captcha_standing_set", { ws, p_on: on });
  if (error) throw fromPg(error);
  const r = data as { on: boolean; until?: string };
  return r.on && r.until ? { until: r.until } : null;
}
/** The hand-signed copy of a wet-signature form, already in Documents: Placetta faxes it. */
export const signedCopy = (ws: string, filingId: string, path: string) => fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action: "signed", path });
/** "Mail me the page": Placetta prints a form that needs ink and mails it to this address (with a return envelope to
 *  the agency when it wants the original). Held for the undo window; kitUndo cancels it before it's printed. */
export type KitAddress = { name: string; line1: string; line2?: string; city: string; state: string; zip: string };
export const kitFiling = (ws: string, filingId: string, address: KitAddress) => fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action: "kit", address });
export const kitUndo = (ws: string, filingId: string) => fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action: "kit_undo" });
/** Stop a filing before anything has left for the agency. Refused once Placetta has pressed submit or sent it. */
/** An owner's reply with files, from Odelia's address as their agent, held for the undo window (file/reply.ts). */
export type ReplyQueued = { id: string | null; to: string; minutes: number; files: number; queued: boolean };
export const replyAsAgent = (ws: string, filingId: string, r: { to: string; subject: string; body: string; paths: string[]; card: string }) =>
  fn<{ reply: ReplyQueued }>("file", { workspace_id: ws, filing_id: filingId, action: "reply", ...r });
export const stopFiling = (ws: string, filingId: string) => fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action: "stop" });
export const filingStatus = (ws: string, filingId: string) => fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action: "status" });
/** Is online filing live: the portal worker beating and the portal channel on (supabase/functions/file action worker). */
export type WorkerStatus = { state: "live" | "asleep" | "off" | "down" | "not_set_up"; seen_at: string | null };
export const portalWorker = (ws: string) => fn<{ worker: WorkerStatus }>("file", { workspace_id: ws, action: "worker" }).then((r) => r.worker);
/** The undo window: take a held filing back (nothing has left), or end the wait and send it now. */
export const undoFiling = (ws: string, filingId: string) => fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action: "undo" });
export const sendFilingNow = (ws: string, filingId: string) => fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action: "send_now" });
/** Ask a person on the Placetta team; their reply comes to Updates. Three a day per workspace. */
export const askPerson = (ws: string, question: string, context: Record<string, unknown>, lang: string) => fn<{ id: string }>("team", { action: "ask", workspace_id: ws, question, context, lang });
/** The team's reply to a customer's question (staff with two-step). */
export async function answerPerson(id: string, reply: string) {
  const { error } = await supabase().rpc("answer_person", { p_id: id, p_reply: reply });
  if (error) throw fromPg(error);
}
export const teamFiling = (ws: string, filingId: string, action: "team_approve" | "take_over") => fn<FileView>("file", { workspace_id: ws, filing_id: filingId, action });
/** Upload the filled official form for a filing before it's approved, so its path can go in the frozen payload. */
export async function uploadForm(ws: string, appId: string, name: string, bytes: Blob): Promise<string> {
  const path = `${ws}/filings/${appId}-${Date.now()}-${storageName(name)}`;
  const up = await supabase().storage.from("documents").upload(path, bytes, { contentType: "application/pdf", upsert: false });
  if (up.error) throw err("upload_failed", "Couldn't save the filled form. Try again.");
  const { error } = await supabase().from("documents").insert({ workspace_id: ws, app_id: appId, name, path, size: bytes.size, mime: "application/pdf", source: "agent" });
  if (error) throw fromPg(error);
  return path;
}

/** The real street around an address, read once from the open map by the server and kept there (src/road/place.ts). */
export const streetOf = (address: string) => fn<{ place: unknown }>("street", { address }).then(x => x.place);

async function fn<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase().functions.invoke(name, { body });
  if (error) {
    const ctx = (error as { context?: Response }).context;
    let e: ApiError = err("upstream_error", "Couldn't reach Placetta. Try again.", "无法连接快哉，请重试。");
    try { const j = await ctx?.json(); if (j?.error?.code) e = err(j.error.code, j.error.message, typeof j.error.message_zh === "string" ? j.error.message_zh : undefined); } catch { /* not JSON */ }
    if (ctx?.status === 402 && !LIMITS.includes(e.code)) e = err("payment_required", e.message, e.message_zh);
    throw e;
  }
  return data as T;
}
/* ------------------------------ security: SSO, SCIM, the audit export ------------------------------ */

export type ScimGroup = { id: string; name: string; role: Exclude<Role, "owner"> | null; members: number };
export type Security = {
  domain: string | null; txt_name: string | null; txt_value: string | null; verified_at: string | null;
  method: string; enforced: boolean; my_domain: string; session_ok: boolean | null;
  scim: { prefix: string; created_at: string; last_used_at: string | null } | null; scim_users: number; groups: ScimGroup[];
};
/** What Supabase Auth has on: null where Placetta couldn't check. */
export type AuthStatus = { saml_enabled: boolean | null; providers: Record<string, boolean> | null; saml_registered: boolean | null };
async function rpcData<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase().rpc(name, args);
  if (error) throw fromPg(error);
  return data as T;
}
export const securitySettings = (ws: string) => rpcData<Security>("security_settings", { ws });
export const ssoStatus = (ws: string) => fn<{ settings: Security; auth: AuthStatus }>("sso", { action: "status", workspace_id: ws });
export const ssoVerify = (ws: string) =>
  fn<{ verified: boolean; reason?: "not_found" | "dns_unavailable"; found?: string[]; settings: Security }>("sso", { action: "verify", workspace_id: ws });
export const ssoSetDomain = (ws: string, domain: string) => rpcData<Security>("sso_set_domain", { ws, p_domain: domain });
export const ssoSetEnforced = (ws: string, on: boolean, method: string) => rpcData<Security>("sso_set_enforced", { ws, p_on: on, p_method: method });
/** A new SCIM token (the old one stops working). The token is in the answer once and never again. */
export const scimTokenCreate = (ws: string) => rpcData<{ prefix: string; token: string }>("scim_token_create", { ws });
export const scimTokenRevoke = (ws: string) => rpcVoid("scim_token_revoke", { ws });
export const scimGroupRole = (ws: string, group: string, role: ScimGroup["role"]) => rpcVoid("scim_group_role", { ws, p_group: group, p_role: role });
/** Placetta's own MCP server (supabase/functions/mcp): workspace tokens for Claude, ChatGPT and other assistants. Owners
 *  and admins make, list and revoke them; a new token is in the answer once and never again. */
export type McpScope = "status" | "deadlines" | "readiness" | "plan" | "filings";
export type McpToken = { id: string; label: string; prefix: string; scopes: McpScope[]; created_at: string; last_used_at: string | null; revoked_at: string | null; oauth?: boolean };
/** OAuth sign-in from an assistant (supabase/functions/mcp/oauth.ts): the request the consent screen gets, the assistant's name
 *  and whether its redirect is one it registered, and the one-time code once the person allows it. */
export type McpAuthRequest = { client_id: string; redirect_uri: string; scope: string; state: string; code_challenge: string; resource: string; iss: string };
export const mcpOauthClient = (clientId: string, redirect: string) => rpcData<{ name: string; redirect_ok: boolean } | null>("mcp_oauth_client", { p_client_id: clientId, p_redirect: redirect });
export const mcpOauthApprove = (ws: string, r: McpAuthRequest, scopes: McpScope[]) => rpcData<string>("mcp_oauth_approve", { ws, p_client_id: r.client_id, p_redirect: r.redirect_uri, p_scopes: scopes, p_challenge: r.code_challenge, p_resource: r.resource || null });
export const mcpTokenCreate = (ws: string, label: string, scopes: McpScope[]) => rpcData<{ id: string; prefix: string; token: string }>("mcp_token_create", { ws, p_label: label, p_scopes: scopes });
/** How long the workspace keeps Odelia's conversations (null: Placetta's default). Everyone reads it; owners set it. */
export const retentionGet = (ws: string) => rpcData<{ run_days: number | null; set_at: string | null }>("retention_get", { ws });
export const retentionSet = (ws: string, days: number | null) => rpcData<{ run_days: number | null; set_at: string | null }>("retention_set", { ws, p_days: days });
export const mcpTokenList = (ws: string) => rpcData<McpToken[]>("mcp_token_list", { ws });
export const mcpTokenRevoke = (id: string) => rpcVoid("mcp_token_revoke", { p_id: id });
/* ---- the line outside a store before it opens (src/line, 20261231233000_door_lines.sql) ---- */
export async function linesMine(ws: string, since: string): Promise<import("../line/owner").OwnerLine[]> { const { data, error } = await supabase().rpc("door_lines_mine", { p_ws: ws, p_since: since }); if (error) throw fromPg(error); return Array.isArray(data) ? data as import("../line/owner").OwnerLine[] : []; }
/** Starts one (open: true), or changes what it says; null where there is none to change. */
export async function lineKeep(ws: string, store: string, p: Record<string, unknown>): Promise<import("../line/owner").OwnerLine | null> { const { data, error } = await supabase().rpc("door_line_keep", { p_ws: ws, p_store: store, p }); if (error) throw fromPg(error); return (data ?? null) as import("../line/owner").OwnerLine | null; }

/* ---- the cards a store's guests have (src/card, 20270101120000_guest_cards.sql): counts, never a guest ---- */
export async function cardsMine(ws: string): Promise<import("../card/owner").Cards | null> { const { data, error } = await supabase().rpc("card_mine", { p_ws: ws }); if (error) throw fromPg(error); return (data ?? null) as import("../card/owner").Cards | null; }
/** Hands them out at a store (open: true), or changes what they are; null where there are none to change. */
export async function cardsKeep(ws: string, store: string, p: Record<string, unknown>): Promise<import("../card/owner").Cards | null> { const { data, error } = await supabase().rpc("card_keep", { p_ws: ws, p_store: store, p }); if (error) throw fromPg(error); return (data ?? null) as import("../card/owner").Cards | null; }

/* ---- a store's days, for its forecast (src/run, 20270101090000_run_days.sql) ---- */
export async function runDays(ws: string): Promise<import("../run/own").Kept[]> { const out: import("../run/own").Kept[] = []; for (let from = 0; from < 12000; from += 1000) { const { data, error } = await supabase().from("run_days").select("store_id, day, kind, n, unit, hours, items, source, cur").eq("workspace_id", ws).order("day", { ascending: false }).order("store_id").order("kind").range(from, from + 999); if (error) throw fromPg(error); out.push(...(data ?? []).map(r => ({ ...r, n: Number(r.n) })) as import("../run/own").Kept[]); if ((data ?? []).length < 1000) break; } return out; }
export async function runKeep(ws: string, store: string, kind: "sales" | "door", source: string, rows: { day: string; n: number; unit?: string; hours?: number[] | null; items?: Record<string, number>; cur?: string }[]): Promise<number> { let kept = 0; for (let i = 0; i < rows.length; i += 400) { const { data, error } = await supabase().rpc("run_days_keep", { p_ws: ws, p_store: store, p_kind: kind, p_source: source, p_rows: rows.slice(i, i + 400) }); if (error) throw fromPg(error); kept += Number(data) || 0; } return kept; }
export const runForget = (ws: string, store: string) => rpcData<number>("run_days_forget", { p_ws: ws, p_store: store });
export const tillDays = (ws: string, from: string, to: string) => integration<{ source: "square" | "toast"; rows: { location_id: string; location: string; address?: string; day: string; n: number; unit: "orders" | "guests"; hours: number[]; items: Record<string, number> }[]; complete: boolean }>(ws, "pos_days", { from, to });
export const skyOf = (address: string) => fn<{ sky: import("../run/own").Skies | null }>("street", { address, want: "sky" }).then(x => x.sky);

/** The MCP server's address. */
/** An address a person sees or pastes somewhere (an assistant's connector, a calendar, an identity provider, a shared
 *  proof): Placetta's own on placetta.com, where vercel.json sends each path to its server function; the function's
 *  own address anywhere else (a preview, local development). The server names the same ones (PUBLIC_FUNCTIONS_URL). */
const pub = (path: string) => (typeof location !== "undefined" && /(^|\.)placetta\.com$/.test(location.hostname) ? "https://www.placetta.com" : `${URL_.replace(/\/+$/, "")}/functions/v1`) + "/" + path;
export const mcpUrl = () => pub("mcp");
/** A shared proof link's document, through the proof function (supabase/functions/proof): a 5-minute signed address. */
export const proofDocUrl = (token: string, doc: string) => `${pub("proof")}?t=${encodeURIComponent(token)}&d=${encodeURIComponent(doc)}`;
/** SCIM's base URL for the identity provider. */
export const scimUrl = () => pub("scim/v2");

export type AuditExportRow = {
  id: number; created_at: string; actor: string; actor_email: string | null; action_en: string; action_zh: string | null;
  object_en: string | null; object_zh: string | null; detail_en: string | null; detail_zh: string | null;
};
/** The whole audit trail, for owners and admins; the server records the export first. */
export const auditExport = (ws: string, from?: string, to?: string) => rpcData<AuditExportRow[]>("audit_export", { ws, p_from: from ?? null, p_to: to ?? null });
/** Records a data download in the audit trail before the app saves it. */
export const recordExport = (ws: string, kind: "workspace_data" | "documents" | "filings") => rpcVoid("audit_record_export", { ws, p_kind: kind });

/* ------------------------------ team ------------------------------ */

export type Member = { user_id: string; email: string; role: Role; joined_at: string; you: boolean; two_step: boolean; scim?: boolean };
export type Invite = { id: string; email: string; role: Role; created_at: string; expires_at: string };
export type Team = { me: Role | null; members: Member[]; invites: Invite[] };
export async function teamList(ws: string): Promise<Team> {
  const { data, error } = await supabase().rpc("team_list", { ws });
  if (error) throw fromPg(error);
  const t = data as Team;
  // someone who signed in by phone has no email (the database names them by number since 20261223090000)
  return { ...t, members: t.members.map(m => ({ ...m, email: m.email ?? "" })) };
}
/** Records the invite and emails it. sent: "invite" (new person), "sign_in_link" (has an account) or "not_sent". */
export const invite = (ws: string, email: string, role: Role) =>
  fn<{ id: string; sent: "invite" | "sign_in_link" | "not_sent" }>("team", { action: "invite", workspace_id: ws, email, role, return_url: appHome() });
export const resendInvite = (ws: string, id: string) =>
  fn<{ id: string; sent: "invite" | "sign_in_link" | "not_sent" }>("team", { action: "resend", workspace_id: ws, id, return_url: appHome() });
async function rpcVoid(name: string, args: Record<string, unknown>) {
  const { error } = await supabase().rpc(name, args);
  if (error) throw fromPg(error);
}
export const revokeInvite = (id: string) => rpcVoid("revoke_invite", { p_id: id });
export const setRole = (ws: string, user: string, role: Role) => rpcVoid("set_member_role", { ws, p_user: user, p_role: role });
export const removeMember = (ws: string, user: string) => fn<{ removed: string }>("team", { action: "remove", workspace_id: ws, user_id: user });
/** Deletes the signed-in account: workspaces it owns alone go with it, other memberships end. Refused while one of those
   workspaces has a paid plan running (code subscription_active), and needs two-step first when it's on (mfa_required). */
export const deleteAccount = () => fn<{ deleted: true; workspaces: number }>("team", { action: "delete_account", confirm: "DELETE" });

/* ------------------------------ headquarters ------------------------------ */

/** Every franchisee that shared its stores with this account's (proven) email. [] before the migration is applied. */
export async function hqStores(): Promise<HqRow[]> {
  const { data, error } = await supabase().rpc("hq_stores");
  if (error) { if (error.code === "PGRST202" || error.code === "42883") return []; throw fromPg(error); }
  return ((data ?? []) as HqRow[]).map(r => ({ ...r, stores: Array.isArray(r.stores) ? r.stores : [] }));
}
/** The headquarters emails this workspace shares with. */
export async function hqLinks(ws: string): Promise<HqLink[]> {
  const { data, error } = await supabase().rpc("hq_links_for", { ws });
  if (error) { if (error.code === "PGRST202" || error.code === "42883") return []; throw fromPg(error); }
  return (data ?? []) as HqLink[];
}
export async function hqShare(ws: string, email: string, brand?: string): Promise<string> {
  const { data, error } = await supabase().rpc("hq_share", { ws, p_email: email, p_brand: brand?.trim() || null });
  if (error) throw fromPg(error);
  return data as string;
}
export const hqUnshare = (id: string) => rpcVoid("hq_unshare", { p_id: id });

export type LocationPrice ={ amount: number; currency: string; interval: string | null; interval_count: number | null };
export type PlanPrices = { location: LocationPrice | null; pro?: LocationPrice | null; opening: LocationPrice | null; opening_food?: LocationPrice | null; guarantee?: LocationPrice | null; pack?: LocationPrice | null;
  /** which two and three year terms can be bought online (their approved Stripe price is set); else the team quotes */
  terms?: Record<"essentials" | "pro", Record<string, boolean>>;
  /** which model this workspace is on; on the simple model only `simple` is sent: the list, and which items can be bought online */
  model?: "legacy" | "simple";
  simple?: { prices: typeof SIMPLE; online: Record<SimpleItem, boolean> } };
export const locationPrices = (ws: string) => fn<PlanPrices>("billing", { action: "prices", workspace_id: ws, return_url: appHome() });

/* ------------------------------ the simple model: per license ------------------------------ */
/** What a filing costs, from the billing function, shown to an owner before approving it (src/pricing.ts LicenseQuote). */
export const licenseQuote = (ws: string, ref: string) => fn<{ ok: true; quote: LicenseQuote }>("billing", { action: "license_quote", workspace_id: ws, ref, return_url: appHome() });
/** The filing approved at the price shown: paid now (a renewal on the saved card, free, or included), or a Stripe
 *  Checkout to pay by card; the filing goes in once it's paid. */
export const licensePay = (ws: string, ref: string, shown: { tier: string; cents: number }) =>
  fn<{ ok: true; paid: boolean; included?: boolean; url?: string; cents?: number; /** outcome pricing: card saved, nothing charged; the filing may go in */ authorized?: boolean }>("billing", { action: "license_pay", workspace_id: ws, ref, shown_tier: shown.tier, shown_cents: shown.cents, return_url: appHome() });
/** The store plan for every store, billed yearly or month to month, after the renewal terms were agreed to next to the button. */
/** Redeem a Placetta gift card on this workspace: its value becomes credit Stripe uses before any card (billing/gift.ts). */
export const giftRedeem = (ws: string, code: string) => fn<{ cents: number }>("billing", { action: "gift_redeem", workspace_id: ws, code });
/** `lang`: the language Stripe's page says the price of one store in, above its button (src/pricing.ts planCheckoutText). */
export const planCheckout = (ws: string, stores: number, interval: "year" | "month" = "year", lang: "en" | "zh" = "en") => fn<{ url: string; stores: number }>("billing", { action: "plan_checkout", workspace_id: ws, shown_stores: stores, interval, lang, renewal_consent: true, return_url: appHome() });
export const syncLocations = (ws: string) => fn<{ synced: boolean }>("billing", { action: "sync_locations", workspace_id: ws, return_url: appHome() });
/** Back from Stripe Checkout: the billing function applies what Stripe says now, so the plan shows at once. */
/** AWS Marketplace (supabase/functions/aws-marketplace): links the AWS license behind the one-time code AWS's
 *  fulfillment URL handed the browser to this workspace (owners only). Answers what happened, never throws. */
export async function awsLink(ws: string, code: string): Promise<{ ok: boolean; code?: string; stores?: number }> {
  const { data, error } = await supabase().functions.invoke("aws-marketplace/link", { body: { workspace_id: ws, code } });
  if (!error) return data as { ok: boolean; stores?: number };
  try { const j = await (error as { context?: Response }).context?.json(); return { ok: false, code: String(j?.code ?? "failed") }; } catch { return { ok: false, code: "failed" }; }
}
export const confirmCheckout = (ws: string, sessionId: string) => fn<{ applied: boolean }>("billing", { action: "confirm", workspace_id: ws, session_id: sessionId, return_url: appHome() });
/** Staff only, with two-step: the Stripe setup checked (and the webhook made or repaired) now. */
export type BillingHealth = {
  ok: boolean; checked_at: string; key: { set: boolean; mode: "live" | "test" | null };
  webhook: { exists: boolean; id: string | null; status: string | null; missing_events: string[]; how: string | null; error?: string };
  secret: { stored: boolean; env: boolean }; prices: { item: string; lookup: string; found: boolean; ok: boolean; id: string | null }[];
  legacy_active: string[]; tax: string; problems: string[];
};
export const billingHealth = () => fn<{ health: BillingHealth }>("billing", { action: "health", return_url: appHome() });
export const billingPortal = (ws: string) => fn<{ url: string }>("billing", { action: "portal", workspace_id: ws, return_url: appHome() });

/* ------------------------------ growth: the cap, modules, the term, the brand plan ------------------------------ */

/** The growth columns of billing (migration 20261022140000_growth_mechanics). Null before it's applied. */
export type Growth = { modules: string[]; modules_requested: string[]; module_qty?: Record<string, number>; abroad_countries?: string[]; filing_cap_cents: number; term_years: number; term_started: string | null; auto_renew: boolean; renewal_notice_for: string | null; hq_paid_by: string | null; current_period_end: string | null; paid_locations: number };
export async function growth(ws: string): Promise<Growth | null> {
  if (PREVIEW) return null;
  const { data, error } = await supabase().from("billing").select("modules, modules_requested, module_qty, abroad_countries, filing_cap_cents, term_years, term_started, auto_renew, renewal_notice_for, hq_paid_by, current_period_end, paid_locations").eq("workspace_id", ws).maybeSingle();
  if (error) return null;
  return (data as Growth | null) ?? null;
}
/** This month's filings past the plan: how many, what was charged, the cap. */
export type FilingMonth = { month: string; locations: number; used: number; assisted?: number; charged_cents: number; cap_cents: number; paid: boolean };
export async function filingMonth(ws: string): Promise<FilingMonth | null> {
  if (PREVIEW) return null;
  const { data, error } = await supabase().rpc("filing_month", { ws });
  return error ? null : (data as FilingMonth);
}
export const setFilingCap = (ws: string, usd: number) => rpcData<number>("filing_cap_set", { ws, p_cents: Math.round(usd) * 100 });
/** What a filing past the plan costs, from the server (owners only): automated or assisted, and the price. */
export const filingQuote = (ws: string, ref: string) => fn<{ ok: true; quote: Quote }>("billing", { action: "filing_quote", workspace_id: ws, ref, return_url: appHome() });
/** A filing past the plan, approved at the price and kind of work shown (0 within the allowance). */
export const filingCharge = (ws: string, o: { ref: string; mode: string; shown_cents: number }) =>
  fn<{ ok: true; kind: "plan" | "allowance" | "charge"; cents: number; again?: boolean }>("billing", { action: "filing_charge", workspace_id: ws, ...o, return_url: appHome() });
/** A module's units from the workspace's facts and what adding it charges now (owners only). */
export const moduleQuote = (ws: string, module: string) => fn<{ ok: true; quote: ModuleQuote; quote_at: number }>("billing", { action: "module_quote", workspace_id: ws, module, return_url: appHome() });
/** Add a module (or change its units) at the quote shown: the same units and cents, or the server refuses. */
export const addModule = (ws: string, module: string, shown: { qty: number; cents: number; at: number }) =>
  fn<{ ok: true; module: string; state: "on" | "requested" }>("billing", { action: "add_module", workspace_id: ws, module, shown_qty: shown.qty, shown_cents: shown.cents, quote_at: shown.at, return_url: appHome() });
/** Off is the online cancel of auto-renew; on turns it back on. */
export const setAutoRenew = (ws: string, on: boolean) => fn<{ ok: true; auto_renew: boolean }>("billing", { action: "auto_renew", workspace_id: ws, on, return_url: appHome() });

export type HqPlanView = {
  plan: { brand: string | null; bill_to: "hq" | "franchisee"; tier: "essentials" | "pro"; status: string | null; period_end: string | null } | null;
  counts: { workspaces: number; locations: number; people: number };
  invites: { id: string; label: string | null; created_at: string; expires_at: string; used_at: string | null; workspace: string | null; revoked: boolean }[];
};
export async function hqPlanView(): Promise<HqPlanView | null> {
  const { data, error } = await supabase().rpc("hq_plan_view");
  if (error) { if (error.code === "PGRST202" || error.code === "42883") return null; throw fromPg(error); }
  return data as HqPlanView | null;
}
export const hqPlanSet = (brand: string, billTo: "hq" | "franchisee", tier: "essentials" | "pro") => rpcData<HqPlanView>("hq_plan_set", { p_brand: brand, p_bill_to: billTo, p_tier: tier });
export const hqInviteCreate = (label: string) => rpcData<string>("hq_invite_create", { p_label: label });
export const hqInviteRevoke = (id: string) => rpcVoid("hq_invite_revoke", { p_id: id });
export const hqInviteRedeem = (ws: string, code: string) => rpcData<{ hq_email: string; brand: string | null; bill_to: "hq" | "franchisee" }>("hq_invite_redeem", { ws, p_code: code });
export const hqCheckout = () => fn<{ url: string }>("billing", { action: "hq_checkout", renewal_consent: true, return_url: appHome() });
/** Stripe's page for headquarters: its card, its invoices, and the end of the plan. */
export const hqPortal = () => fn<{ url: string }>("billing", { action: "hq_portal", return_url: appHome() });
export const hqSync = () => fn<{ covered: number }>("billing", { action: "hq_sync", return_url: appHome() });
/** An Odelia pack: more AI allowance, carried over until it's used. */
export const buyPack = (ws: string, packs = 1) => fn<{ url: string }>("billing", { action: "pack", workspace_id: ws, packs, return_url: appHome() });
/** How much of this period's Odelia allowance is used. */
export type AiStatus = { plan: "none" | "entry" | "entry_ended" | "monthly" | "comped" | "simple"; used_pct: number; resets_at: string | null; has_credit: boolean; /** saver mode is on (past 60% of the allowance, or throttled for the day) */ saver?: boolean; saver_at_pct?: number };
export async function aiStatus(ws: string): Promise<AiStatus | null> {
  if (PREVIEW) return null;
  const { data, error } = await supabase().rpc("ai_status", { ws });
  if (error) return null;   // an older database without budgets: nothing to show
  return data as AiStatus;
}

/** The agent's model call through the server (company keys, the role's route, research tools, plan and usage checks).
 *  saver and renews_at come back when the workspace is in saver mode (past 60% of its allowance). With onText the
 *  answer streams: onText gets the whole text so far as the model writes it, and the same complete answer comes back. */
type AgentAnswer = { content: { type: string; text?: string; id?: string; name?: string; input?: Record<string, unknown>; citations?: { url?: string; title?: string }[] }[]; stop_reason: string; saver?: boolean; renews_at?: string | null };
export const agentCall = (ws: string, request: Record<string, unknown>, o: { deep?: boolean; research?: boolean; role?: string; location?: { city: string; region?: string }; onText?: (text: string) => void } = {}) => {
  const { onText, ...rest } = o;
  return onText ? agentStream({ workspace_id: ws, request, ...rest, stream: true }, onText) : fn<AgentAnswer>("agent", { workspace_id: ws, request, ...rest });
};
/** The streamed call: server-sent events from the agent function ("text" pieces, then "message" or "error"). An older
 *  server that answers in one piece is read the same way as fn would. */
async function agentStream(body: Record<string, unknown>, onText: (text: string) => void): Promise<AgentAnswer> {
  const s = await getSession();
  if (!s) throw err("unauthorized", "Sign in again.", "请重新登录。");
  let res: Response;
  try {
    res = await net(`${URL_}/functions/v1/agent`, { method: "POST", headers: { "content-type": "application/json", apikey: KEY, Authorization: `Bearer ${s.access_token}` }, body: JSON.stringify(body) });
  } catch { throw err("upstream_error", "Couldn't reach Placetta. Try again.", "无法连接快哉，请重试。"); }
  if (!res.ok) {
    let e: ApiError = err("upstream_error", "Couldn't reach Placetta. Try again.", "无法连接快哉，请重试。");
    try { const j = await res.json(); if (j?.error?.code) e = err(j.error.code, j.error.message, typeof j.error.message_zh === "string" ? j.error.message_zh : undefined); } catch { /* not JSON */ }
    if (res.status === 402 && !LIMITS.includes(e.code)) e = err("payment_required", e.message, e.message_zh);
    throw e;
  }
  if (!/text\/event-stream/i.test(res.headers.get("content-type") ?? "") || !res.body) return res.json() as Promise<AgentAnswer>;
  let text = "", done: AgentAnswer | null = null, failed: ApiError | null = null;
  await readSSE(res.body, (event, data) => {
    let d: Record<string, unknown>;
    try { d = JSON.parse(data); } catch { return; }
    if (event === "text") { text = d.reset ? String(d.d ?? "") : text + String(d.d ?? ""); onText(text); }
    else if (event === "message") done = d as unknown as AgentAnswer;
    else if (event === "error") { const x = (d.error ?? {}) as { code?: string; message?: string }; failed = err(x.code ?? "upstream_error", x.message ?? "Couldn't reach the agent's model. Try again."); }
  });
  if (failed) throw failed;
  if (!done) throw err("upstream_error", "The answer stopped partway. Try again.", "回答中途中断，请重试。");
  return done;
}

export async function ttsAudio(ws: string, text: string, lang: string): Promise<ArrayBuffer | null> {
  const s = await getSession(); if (!s) return null;
  const res = await net(`${URL_}/functions/v1/tts`, { method: "POST", headers: { "content-type": "application/json", apikey: KEY, Authorization: `Bearer ${s.access_token}` }, body: JSON.stringify({ workspace_id: ws, text, lang: lang.startsWith("zh") ? "zh" : lang.startsWith("en") ? "en" : lang }) });
  if (!res.ok) return null;
  return res.arrayBuffer();
}

/** Dictation, Wispr Flow's way (supabase/functions/tts and _shared/dictation.ts): a recorded clip to the text the person
 *  meant to write, heard by Wispr Flow's API or Whisper and edited by a small model; lang auto detects (mixed Chinese and
 *  English, Cantonese); words: the business's own names and terms; before: what's already in the box. null when it
 *  can't be done here; the caller says so. */
export type Dictated = { text: string; raw: string; by?: string; edited?: boolean };
/** seconds: how long the clip is (the day's voice budget counts seconds); live: whether this browser can hear on its
 *  own ("0" lets the server use any ear it has). A clip the day's budget can't take comes back as "limit": the app
 *  hears with the browser from then on. */
export async function transcribe(ws: string, clip: Blob, o: { lang: "auto" | "en" | "zh" | "yue" | "wuu"; words?: string[]; before?: string; seconds?: number; live?: boolean; context?: string; fixes?: { from: string; to: string }[] }): Promise<Dictated | "limit" | null> {
  const s = await getSession(); if (!s) return null;
  const form = new FormData();
  form.set("workspace_id", ws); form.set("lang", o.lang); form.set("words", (o.words ?? []).join("\n")); form.set("before", (o.before ?? "").slice(-1000));
  if (o.seconds) form.set("seconds", String(Math.round(o.seconds)));
  if (o.context) form.set("context", o.context.slice(-400));
  if (o.fixes?.length) form.set("fixes", JSON.stringify(o.fixes.slice(0, 20)));
  form.set("live", o.live === false ? "0" : "1");
  form.set("audio", clip, "clip." + (/wav/.test(clip.type) ? "wav" : /mp4/.test(clip.type) ? "mp4" : /ogg/.test(clip.type) ? "ogg" : "webm"));
  const res = await net(`${URL_}/functions/v1/tts`, { method: "POST", headers: { apikey: KEY, Authorization: `Bearer ${s.access_token}` }, body: form }).catch(() => null);
  if (res?.status === 429) return "limit";
  if (!res?.ok) return null;
  const j = await res.json().catch(() => null) as { text?: string; raw?: string; by?: string; edited?: boolean } | null;
  return typeof j?.text === "string" ? { text: j.text, raw: typeof j.raw === "string" ? j.raw : j.text, by: j.by, ...(typeof j.edited === "boolean" ? { edited: j.edited } : {}) } : null;
}
/** What the browser's own recognizer heard, edited the same way: the text, and whether the editor edited it (false: the
 *  business's words were put back but no model answered). null when the server can't be reached: keep what was heard. */
export async function polishSpeech(ws: string, text: string, o: { lang: "auto" | "en" | "zh" | "yue" | "wuu"; words?: string[]; before?: string; alts?: string[]; context?: string; fixes?: { from: string; to: string }[] }, signal?: AbortSignal): Promise<{ text: string; edited: boolean } | null> {
  const s = await getSession(); if (!s) return null;
  const res = await net(`${URL_}/functions/v1/tts`, { method: "POST", signal, headers: { "content-type": "application/json", apikey: KEY, Authorization: `Bearer ${s.access_token}` },
    body: JSON.stringify({ action: "polish", workspace_id: ws, text, lang: o.lang, words: o.words ?? [], before: (o.before ?? "").slice(-1000), alts: (o.alts ?? []).slice(0, 8), context: (o.context ?? "").slice(-400), fixes: (o.fixes ?? []).slice(0, 20) }) }).catch(() => null);
  if (!res?.ok) return null;
  const j = await res.json().catch(() => null) as { text?: string; edited?: boolean } | null;
  return typeof j?.text === "string" && j.text.trim() ? { text: j.text, edited: j.edited !== false } : null;
}
/** Which ear the server hears each language with (src/speech.ts Ears): asked once a visit. */
let earP: Promise<Ears> | null = null;
const EAR_NAMES = new Set<string>(SERVER_EARS);
export function voiceEar(): Promise<Ears> {
  earP ??= (async () => {
    const s = await getSession(); if (!s) return NO_EARS;
    const res = await net(`${URL_}/functions/v1/tts`, { method: "POST", headers: { "content-type": "application/json", apikey: KEY, Authorization: `Bearer ${s.access_token}` }, body: JSON.stringify({ action: "voice_config" }) }).catch(() => null);
    const j = res?.ok ? await res.json().catch(() => null) as { stt?: string; ears?: Record<string, string | null>; any?: string | null } | null : null;
    if (!j) { earP = null; return NO_EARS; }
    const one = (v: unknown): Ear | null => (typeof v === "string" && EAR_NAMES.has(v) ? v as Ear : null);
    // a server from before the ears were per language answered {stt} alone: that ear heard auto and Cantonese
    const ears = j.ears ? { auto: one(j.ears.auto), en: one(j.ears.en), zh: one(j.ears.zh), yue: one(j.ears.yue), wuu: one(j.ears.wuu) } : { auto: one(j.stt), yue: one(j.stt) };
    return { ears, any: one(j.any) ?? one(j.stt) };
  })();
  return earP;
}

/* ------------------------------ integrations ------------------------------ */

export async function listIntegrations(ws: string): Promise<Integration[]> {
  const { data, error } = await supabase().from("integrations").select("id, kind, account, status, error, meta, connected_at, last_used_at").eq("workspace_id", ws);
  if (error) throw fromPg(error);
  return (data ?? []) as Integration[];
}
export const integration = <T>(ws: string, action: string, body: Record<string, unknown> = {}) => fn<T>("integrations", { workspace_id: ws, action, ...body });

/* ---------- banks through Plaid, read only (supabase/functions/integrations/plaid.ts), owners only ---------- */
export type BankAccount = { id: string; name: string; mask: string | null; type: string; subtype: string | null; current: number | null; available: number | null; currency: string | null };
export type BankLink = { id: string; institution: string | null; accounts: BankAccount[]; status: "linked" | "relink"; linked_at: string };
export type BankTxn = { id: string; account: string; link?: string; date: string; name: string; amount: number; currency: string | null; pending: boolean; category: string | null };
export const bankLinkToken = (ws: string, lang: string, linkId?: string) => integration<{ link_token: string }>(ws, "bank_link_token", { lang, ...(linkId ? { link_id: linkId } : {}) });
export const bankExchange = (ws: string, publicToken: string) => integration<{ link: BankLink }>(ws, "bank_exchange", { public_token: publicToken });
export const bankAccounts = (ws: string) => integration<{ available: boolean; links: BankLink[] }>(ws, "bank_accounts");
export const bankTransactions = (ws: string, days = 30) => integration<{ days: number; waiting: boolean; transactions: BankTxn[] }>(ws, "bank_transactions", { days });
export const bankUnlink = (ws: string, linkId: string) => integration(ws, "bank_unlink", { link_id: linkId });
/** The company's business account through a bank partner (supabase/functions/bank, src/banking.ts). */
export type BankState = { provider: "stripe" | "airwallex" | "packet"; status: string; label: { en: string; zh: string }; last4: string | null; missing: { en: string; zh: string }[];
  packet: { have: { en: string; zh: string }[]; bring: { en: string; zh: string }[] }; partnerDue: string[] };
export const bankGet = (ws: string) => fn<BankState>("bank", { workspace_id: ws, action: "get" });
export const bankApply = (ws: string, termsAgreed = false) => fn<{ provider: string; status: string; url?: string }>("bank", { workspace_id: ws, action: "apply", approved: true, terms_agreed: termsAgreed });
export const bankLink = (ws: string) => fn<{ url: string }>("bank", { workspace_id: ws, action: "link" });
/** A connected mailbox swept for government documents (integrations inbox_docs.ts): how far back it has read, what it saved. */
export type InboxSweep = { integration_id: string; off_at: string | null; cursor_at: string; backfill_done_at: string | null; last_run_at: string | null; last_error: string | null; saved: number; unverified: number };
export async function inboxSweeps(ws: string): Promise<InboxSweep[]> {
  const { data, error } = await supabase().from("inbox_sweeps").select("integration_id, off_at, cursor_at, backfill_done_at, last_run_at, last_error, saved, unverified").eq("workspace_id", ws);
  if (error) throw fromPg(error);
  return (data ?? []) as InboxSweep[];
}
/** The server address WeChat's Message push points at for this workspace (chat-events checks every request). */
export const wechatServerUrl = (ws: string) => pub(`chat-events/wechat/${ws}`);
/** Link my WeChat: whether I'm linked, a code to send the workspace's WeChat account, or unlink. */
export const wechatLinkStatus = (ws: string) => integration<WechatLink>(ws, "wechat_link_status");
export const wechatLinkCode = (ws: string) => integration<{ code: string; expires_at: string; account: string | null }>(ws, "wechat_link");
export const wechatUnlink = (ws: string) => integration<{ linked: false }>(ws, "wechat_unlink");
/** The same for Telegram: the code (and a t.me link that carries it) goes to the workspace's own bot. */
export const telegramLinkStatus = (ws: string) => integration<WechatLink>(ws, "telegram_link_status");
export const telegramLinkCode = (ws: string) => integration<{ code: string; expires_at: string; account: string | null; link: string | null }>(ws, "telegram_link");
export const telegramUnlink = (ws: string) => integration<{ linked: false }>(ws, "telegram_unlink");
/** The code an owner types into Toast so Placetta finds their locations. */
export const toastCode = (ws: string) => integration<{ code: string }>(ws, "toast_setup");

/* ------------------------------ spending: what Odelia may buy, and every purchase ------------------------------ */
export type SpendState = { policy: import("../spend.ts").SpendPolicy; purchases: import("../spend.ts").Purchase[] };
export const spend = <T>(ws: string, action: string, body: Record<string, unknown> = {}) => fn<T>("spend", { workspace_id: ws, action, ...body });
export const spendGet = (ws: string) => (PREVIEW ? Promise.resolve(null) : spend<SpendState>(ws, "get").catch(() => null));
export const connectUrl = (ws: string, kind: IntegrationKind, extra: { shop?: string } = {}) => integration<{ url: string }>(ws, "connect", { kind, return_to: appHome(), ...extra });
/** E-signature with the business's own Dropbox Sign account: connect with its API key, send a document from Documents
 *  for signature (an owner's click is the approval), and read where each signer stands. */
export type SignRequest = { id: string; title: string; complete: boolean; declined: boolean; signers: { email: string; status: string; signed_at: string | null }[] };
export const esignConnect = (ws: string, api_key: string) => integration<{ kind: "dropbox_sign"; account: string | null }>(ws, "esign_connect", { api_key });
/** A mailbox by its address and authorization code (QQ, 163, Yahoo, company mail...). The server signs in to SMTP and
 *  IMAP before keeping the code; the code never comes back to the browser. */
export type MailboxInput = { provider: import("../mailboxPresets").MailboxProvider; address: string; code: string; smtp_host?: string; imap_host?: string };
export const mailboxConnect = (ws: string, m: MailboxInput) => integration<{ kind: "mailbox"; account: string; provider: string }>(ws, "mailbox_connect", m);
export const esignSend = (ws: string, o: { path: string; title: string; message?: string; signers: { name: string; email: string }[] }) => integration<{ request: SignRequest; test_mode: boolean }>(ws, "esign_send", o);
export const esignStatus = (ws: string, id: string) => integration<{ request: SignRequest }>(ws, "esign_status", { id });

/* ------------------------------ agency logins ------------------------------ */

export async function listLogins(ws: string): Promise<AgencyLogin[]> {
  const { data, error } = await supabase().from("agency_logins").select("id, agency, url, username, note, created_at, last_opened_at").eq("workspace_id", ws).order("created_at");
  if (error) throw fromPg(error);
  return (data ?? []) as AgencyLogin[];
}
export const saveLogin = (ws: string, l: { id?: string; agency: string; url?: string; username: string; password?: string; note?: string }) => fn<{ login: AgencyLogin }>("logins", { workspace_id: ws, action: "save", ...l });
export const removeLogin = (ws: string, id: string) => fn<{ ok: true }>("logins", { workspace_id: ws, action: "delete", id });
export const revealLogin = (ws: string, id: string) => fn<{ agency: string; url: string | null; username: string; password: string }>("logins", { workspace_id: ws, action: "reveal", id });

/* ------------------------------ team ------------------------------ */

export async function queue(): Promise<QueueRow[]> {
  const v3 = await supabase().rpc("filing_queue_v3");
  if (!v3.error) return (v3.data ?? []) as QueueRow[];
  const { data, error } = await supabase().rpc("filing_queue_v2");
  if (error) throw fromPg(error);
  return (data ?? []) as QueueRow[];
}
export type TeamTask = { id: string; kind: string; filing_id: string | null; workspace_id: string | null; business: string | null; title: string; detail: unknown; created_at: string };
export async function teamTasks(): Promise<TeamTask[]> {
  const { data, error } = await supabase().rpc("team_tasks_open");
  if (error) return [];   // before the migration, or not staff: show nothing rather than fail the queue
  return (data ?? []) as TeamTask[];
}
/** How many of them are open, for the count beside Queue: 0 for anyone not on the team (20261224050000_specialist_late). */
export async function teamWaiting(): Promise<number> {
  const { data, error } = await supabase().rpc("team_waiting");
  return error ? 0 : Number(data) || 0;
}
/* What Odelia did this month, measured (src/monthly.ts; odelia_month_* in the 20261017200000_odelia_metrics migration).
   null when the server is older than these numbers, or in the preview: the card then uses the workspace here. */
export async function odeliaMonth(ws: string, month?: string): Promise<import("../monthly").MonthMetrics | null> {
  if (PREVIEW) return null;
  const { data, error } = await supabase().rpc("odelia_month_detail", { ws, ...(month ? { p_month: month } : {}) });
  return error || !data ? null : data as import("../monthly").MonthMetrics;
}
/** Headquarters: every franchisee that shared with this email. */
export async function odeliaMonthHq(month?: string): Promise<import("../monthly").MonthAcross | null> {
  if (PREVIEW) return null;
  const { data, error } = await supabase().rpc("odelia_month_hq", month ? { p_month: month } : {});
  return error || !data ? null : data as import("../monthly").MonthAcross;
}
/** The Placetta team: every workspace. Staff only. */
export async function odeliaMonthCompany(month?: string): Promise<import("../monthly").MonthAcross | null> {
  if (PREVIEW) return null;
  const { data, error } = await supabase().rpc("odelia_month_company", month ? { p_month: month } : {});
  return error || !data ? null : data as import("../monthly").MonthAcross;
}

/** What Odelia's models cost the company this month against plan revenue (public.ai_margin_company). Staff only. */
export type AiMarginRow = { workspace_id: string; name: string | null; ai_cost_usd: number; revenue_usd: number; allowance_usd: number; cost_pct: number | null; calls: number; top_roles: { role: string; cost_usd: number; calls: number }[] };
export type AiMargin = { month: string; ai_cost_usd: number; mrr_usd: number; cost_pct: number | null; gross_margin_pct: number | null; workspaces_using_ai: number; calls: number; top: AiMarginRow[]; by_role: { role: string; cost_usd: number; calls: number }[]; by_vendor: { provider: string; cost_usd: number; calls: number }[] };
export async function aiMarginCompany(month?: string): Promise<AiMargin | null> {
  const { data, error } = await supabase().rpc("ai_margin_company", month ? { p_month: month } : {});
  if (error) return null;   // before the migration, or not staff
  return data as AiMargin;
}
export async function finishTeamTask(id: string) {
  const { error } = await supabase().rpc("finish_team_task", { p_id: id });
  if (error) throw fromPg(error);
}
/** A human check (a visible CAPTCHA) the portal worker gave the team (20261102090200_human_checks.sql): the live view of
 *  that one page, after the owner's audit trail records who opened it. Staff with two-step sign-in only. */
export async function takeHumanCheck(id: string): Promise<string> {
  const { data, error } = await supabase().rpc("human_check_take", { p_id: id });
  if (error) throw fromPg(error);
  if (typeof data !== "string" || !/^https:\/\//.test(data)) throw err("db_error", "That live view has ended.");
  return data;
}
/** Give the human check to the owner now: the worker hands them the page on its next look. */
export async function passHumanCheck(id: string): Promise<boolean> {
  const { data, error } = await supabase().rpc("human_check_pass", { p_id: id });
  if (error) throw fromPg(error);
  return data === true;
}
export async function updateFiling(id: string, patch: Partial<Pick<Filing, "status" | "requirements_checked" | "confirmation_number" | "fee_paid" | "receipt_path" | "note" | "payment_url">> & { assigned_to?: string | null; rejection_reason?: RejectionReason | null; rejection_note?: string | null }) {
  const { error } = await supabase().from("filings").update(patch).eq("id", id);
  if (error) throw fromPg(error);
}
/* Outcome pricing (migration 20261105091200): why the agency rejected a filing, as the team marked it, and the owner's
   one-tap dispute. Placetta's fault: nothing is charged, anything paid is refunded and the team pays back an agency fee it cost; any other reason: the license
   price is charged when the reason is marked (src/pricing.ts REJECTION_REASONS). */
export type Rejection = { reason: RejectionReason | null; fault: "placetta" | "not_placetta" | null; note: string | null; marked_at: string | null;
  dispute: { note: string | null; created_at: string; resolved_at: string | null } | null };
export async function filingRejection(id: string): Promise<Rejection | null> {
  const { data, error } = await supabase().from("filings").select("rejection_reason, rejection_fault, rejection_note, rejection_marked_at").eq("id", id).maybeSingle();
  if (error || !data) return null;
  const { data: d } = await supabase().from("rejection_disputes").select("note, created_at, resolved_at").eq("filing_id", id).maybeSingle();
  const r = data as { rejection_reason: RejectionReason | null; rejection_fault: Rejection["fault"]; rejection_note: string | null; rejection_marked_at: string | null };
  return { reason: r.rejection_reason, fault: r.rejection_fault, note: r.rejection_note, marked_at: r.rejection_marked_at, dispute: (d as Rejection["dispute"]) ?? null };
}
export async function disputeRejection(id: string, note?: string): Promise<void> {
  const { error } = await supabase().rpc("filing_dispute_rejection", { p_id: id, p_note: note ?? null });
  if (error) throw fromPg(error);
}

/** Staff add the minutes they spent on a filing (migration 20261025090000_margin_guard); past its budget, a staff alert. */
export async function addTeamMinutes(id: string, minutes: number): Promise<{ minutes: number; budget: number; tier: string; over: boolean }> {
  const { data, error } = await supabase().rpc("filing_add_team_minutes", { p_id: id, p_minutes: minutes });
  if (error) throw fromPg(error);
  return data as { minutes: number; budget: number; tier: string; over: boolean };
}
export async function uploadReceipt(f: QueueRow, file: File): Promise<string> {
  const path = `${f.workspace_id}/receipts/${f.id}/${storageName(file.name)}`;
  const up = await supabase().storage.from("documents").upload(path, file, { upsert: true, contentType: file.type || undefined });
  if (up.error) throw uploadFailed(file.name, up.error.message);
  const { error } = await supabase().from("documents").insert({ workspace_id: f.workspace_id, app_id: f.app_id, filing_id: f.id, name: file.name.slice(0, 200), path, size: file.size, mime: file.type || null, source: "agency" });
  if (error && !/duplicate/i.test(error.message)) throw fromPg(error);
  await updateFiling(f.id, { receipt_path: path });
  return path;
}

/* What Placetta has learned from real filings: per official form, how long the agency took and how often it bounced
   one back. The server returns a form only once 3 or more filings of it were decided. */
export async function filingStats(): Promise<import("../plan").FormStat[]> {
  const { data, error } = await supabase().rpc("filing_stats");
  if (error) return [];
  return (data ?? []) as import("../plan").FormStat[];
}
/* Each agency's observed time from submission to approval on Placetta's filings: only agencies with 5 or more. */
export async function agencyTimes(): Promise<import("../plan").AgencyStat[]> {
  const { data, error } = await supabase().rpc("agency_times");
  if (error) return [];
  return (data ?? []) as import("../plan").AgencyStat[];
}

/* ------------------------------ text and call Odelia ------------------------------ */
/** The phone this person linked to text and call Odelia, and what they want to hear about and when. */
export type PhoneLink = {
  number: string; verified: boolean; verified_at: string | null; texts_on: boolean; calls_on: boolean; quiet_start: string; quiet_end: string;
  tz: string; lang: "en" | "zh"; opted_out: boolean; last_error: string | null; code_pending: boolean;
  /** A code is waiting to be texted to Odelia from this number (linking by texting her first). */
  text_in_pending?: boolean;
  /** The iMessage line this person texts Odelia on (each person keeps one, so it stays one conversation). */
  line?: string | null;
};
export type PhoneLogRow = { id: number; direction: "in" | "out"; channel: "sms" | "voice" | "email"; kind: string; body: string; service?: "iMessage" | "RCS" | "SMS" | null; created_at: string };
export type PhoneStatus = { link: PhoneLink | null; log: PhoneLogRow[]; error?: string; text_code?: string; text_code_expires_at?: string };
/** Whether texting and calls are set up on the server, and Odelia's number. With iMessage (Linq) the number is an
 *  iMessage line that falls back to SMS for Android; calls may go to a different number (call_number). */
export type OdeliaLine = { configured: boolean; imessage?: boolean; sms?: boolean; voice: boolean; number: string | null; display: string | null; call_number?: string | null; call_display?: string | null;
  /** Odelia's WhatsApp number, when WhatsApp is set up. */
  whatsapp?: string | null;
  /** Odelia's email address, when email is set up: write or forward to it from the address you sign in with. */
  email?: string | null };
const PHONE_CODES = ["pin_required", "phone_format", "phone_country", "phone_taken", "phone_rate_limited", "phone_busy", "phone_none", "mfa_required", "time_format"];
async function phoneRpc(name: string, args: Record<string, unknown> = {}): Promise<PhoneStatus> {
  const { data, error } = await supabase().rpc(name, args);
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") throw err("not_configured", "Texting Odelia isn't set up yet.");
    const code = PHONE_CODES.find(c => (error.message ?? "").includes(c));
    throw code ? err(code, error.message) : fromPg(error);
  }
  const d = data as PhoneStatus;
  return { link: d?.link ?? null, log: Array.isArray(d?.log) ? d.log : [], error: d?.error, text_code: d?.text_code, text_code_expires_at: d?.text_code_expires_at };
}
export const phoneStatus = () => phoneRpc("phone_status");
/** Texts a 6-digit code to the number (the settings PIN must be unlocked when it's on). */
export const phoneStart = (number: string, tz: string, lang: "en" | "zh") => phoneRpc("phone_link_start", { p_number: number, p_tz: tz, p_lang: lang });
/** Link by texting Odelia: returns a 6-digit code for the person to text to her from that number (iMessage lines
 *  answer people who wrote first). The code is only in this answer. */
export const phoneTextIn = (number: string, tz: string, lang: "en" | "zh") => phoneRpc("phone_link_text_in", { p_number: number, p_tz: tz, p_lang: lang });
/** A wrong code comes back as { error: "code_wrong" | "code_locked" | "code_expired" }, not a thrown error. */
export const phoneConfirm = (code: string) => phoneRpc("phone_link_confirm", { p_code: code });
export const phoneRemove = () => phoneRpc("phone_link_remove");
export const phonePrefs = (p: { texts?: boolean; calls?: boolean; quietStart?: string; quietEnd?: string; tz?: string; lang?: "en" | "zh" }) =>
  phoneRpc("phone_prefs", { p_texts: p.texts ?? null, p_calls: p.calls ?? null, p_quiet_start: p.quietStart ?? null, p_quiet_end: p.quietEnd ?? null, p_tz: p.tz ?? null, p_lang: p.lang ?? null });
export const odeliaLine = (): Promise<OdeliaLine> =>
  fn<OdeliaLine>("odelia-sms", { action: "line" }).catch(() => ({ configured: false, voice: false, number: null, display: null }));

/** The network for this workspace: live lessons for its places, agencies and forms, the network's size, the weekly
 *  first-try pass rate and agency timings (src/learning.ts). */
export async function networkView(ws: string, keys: string[]): Promise<import("../learning").NetworkView> {
  const { data, error } = await supabase().rpc("network_view", { p_ws: ws, p_keys: keys });
  if (error) throw fromPg(error);
  const d = (data ?? {}) as Partial<import("../learning").NetworkView>;
  return { lessons: d.lessons ?? [], curve: d.curve ?? [], businesses: d.businesses ?? 0, live: d.live ?? 0, forms: d.forms ?? [] };
}

/* Placetta as your agent (20261103090100_agent_authority.sql, src/agentPacket.ts): an owner signs the packet once, in one
   session; the database records it with the time, IP and browser and returns the workspace's copy. Revoking is one
   call, and turning Autopilot off revokes it too. */
type AgentRow = { id: string; by: string; at: string; expires: string; version: string; agencies: string[]; forms: string[]; items: { id: string; form?: string; agency?: string; sig: "esign" | "hand"; at: string; expires?: string; doc?: string }[]; agent: string; apEmail?: string; revokedAt?: string };
export async function agentAuthorize(ws: string, o: { name: string; title?: string; agree: boolean; version: string; agencies: string[]; forms: string[];
  items: { id: string; form?: string; agency?: string; sig: "esign" | "hand"; months?: number | null; names_agent: boolean; doc?: string }[]; apEmail?: string }): Promise<AgentRow> {
  const { data, error } = await supabase().rpc("agent_authorize", { p_ws: ws, p_name: o.name, p_title: o.title ?? null, p_agree: o.agree, p_version: o.version,
    p_agencies: o.agencies, p_forms: o.forms, p_items: o.items, p_ap_email: o.apEmail ?? null });
  if (error) {
    if (/terms_version/.test(error.message ?? "")) throw err("terms_version", "The Filing Authorization was just updated. Reload to read the current version.");
    const m = /agent_\w+:\s*(.+)$/.exec(error.message ?? "");
    if (m) throw err("agent", m[1].charAt(0).toUpperCase() + m[1].slice(1));
    throw fromPg(error);
  }
  return data as AgentRow;
}
/* Sign once (20261105090200_sign_once_paper.sql, src/esignDisclosure.ts): an owner adopts one signature, typed or drawn,
   with the disclosure version they read and the three consents; the database keeps it in the vault and returns the
   workspace's copy (never the image). signatureMine gives the signer alone their own image, for the one-tap approval
   card; signatureStamped records each placement. */
export async function signatureAdopt(ws: string, o: { name: string; title?: string; kind: "typed" | "drawn"; drawn?: string; version: string; records: boolean; sign: boolean; apply: boolean; demonstrated: boolean }) {
  const { data, error } = await supabase().rpc("signature_adopt", { p_ws: ws, p_name: o.name, p_title: o.title ?? null, p_kind: o.kind, p_signature: o.kind === "drawn" ? o.drawn ?? null : null,
    p_version: o.version, p_records: o.records, p_sign: o.sign, p_apply: o.apply, p_demonstrated: o.demonstrated });
  if (error) {
    if (/esign_version/.test(error.message ?? "")) throw err("esign_version", "The electronic records disclosure was just updated. Reload to read the current version.");
    const m = /esign_\w+:\s*(.+)$/.exec(error.message ?? "");
    if (m) throw err("esign", m[1].charAt(0).toUpperCase() + m[1].slice(1));
    throw fromPg(error);
  }
  return data as import("../esignDisclosure").AdoptedSignature;
}
export async function signatureMine(ws: string): Promise<(import("../esignDisclosure").AdoptedSignature & { image?: string }) | null> {
  const { data, error } = await supabase().rpc("signature_mine", { p_ws: ws });
  if (error) { if (error.code === "PGRST202") return null; throw fromPg(error); }
  return (data as (import("../esignDisclosure").AdoptedSignature & { image?: string }) | null) ?? null;
}
/** One placement of the adopted signature, after the owner's tap on the approval card. Never blocks the filing. */
export async function signatureStamped(ws: string, o: { signature: string; filing: string; form: string; sha256: string }) {
  const { error } = await supabase().rpc("signature_stamp_log", { p_ws: ws, p_signature: o.signature, p_filing: o.filing, p_form: o.form, p_pdf_sha256: o.sha256, p_asked_by: "owner_tap" });
  if (error && error.code !== "PGRST202") console.warn("signature stamp log:", error.code ?? "");
}
export async function agentRevoke(ws: string): Promise<{ revoked: boolean; stopped: number }> {
  const { data, error } = await supabase().rpc("agent_revoke", { p_ws: ws, p_why: "revoked in Settings" });
  if (error) throw fromPg(error);
  return data as { revoked: boolean; stopped: number };
}
/** Placetta's agent of record, as the founder set it (app_settings): the name the forms carry. null until it's set. */
export async function agentOfRecord(): Promise<{ name: string; title: string; phone: string; fax?: string; email: string } | null> {
  const { data, error } = await supabase().from("app_settings").select("agent_of_record").maybeSingle();
  if (error) return null;
  return (data?.agent_of_record as { name: string; title: string; phone: string; fax?: string; email: string } | null) ?? null;
}
