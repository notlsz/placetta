// Odelia by text and phone: the database side shared by odelia-sms, odelia-voice and agent-run. Every function here
// runs with the service role, so callers have already decided who the person is.
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.117.2";
import { BLOCKED_BY_STOP, type Channel, type Env, type Lang, randomCode, sendSms, smsReady } from "./odelia.ts";
import { routeFor, takesIMessage } from "./deliver.ts";
import { WA_WINDOW_CLOSED, waTemplate, waTemplateReady, waText, waWindowOpen, whatsappReady } from "./whatsapp.ts";
import { LINQ_LINE_RESTRICTED, LINQ_OPTED_OUT, LINQ_TEXT_FIRST, linqLines, linqReady, linqSend, pickLine } from "./linq.ts";
import { storageName } from "../../../src/storageKey.ts";

export type Link = {
  user_id: string; number: string; verified_at: string | null; texts_on: boolean; calls_on: boolean; quiet_start: string; quiet_end: string;
  tz: string; lang: Lang; last_workspace_id: string | null; opted_out_at: string | null; line?: string | null;
  /** The way they last texted Odelia: "whatsapp", "sms" (Odelia's Telnyx number), or null (an iMessage line, or never).
   *  Answers go back there. */
  via?: string | null; wa_last_in?: string | null;
  /** Whether the phone takes iMessage, as Linq last said (null: not known yet). Updates to a phone that doesn't go by
   *  Telnyx SMS (deliver.ts routeFor). */
  imessage?: boolean | null;
};
export const LINK_COLS = "user_id, number, verified_at, texts_on, calls_on, quiet_start, quiet_end, tz, lang, last_workspace_id, opted_out_at, line, via, wa_last_in, imessage";

/** The person who verified this number, or null. */
export async function linkByNumber(admin: SupabaseClient, number: string): Promise<Link | null> {
  const { data } = await admin.from("phone_links").select(LINK_COLS).eq("number", number).not("verified_at", "is", null).maybeSingle();
  return (data as Link | null) ?? null;
}
export async function linkOf(admin: SupabaseClient, userId: string): Promise<Link | null> {
  const { data } = await admin.from("phone_links").select(LINK_COLS).eq("user_id", userId).maybeSingle();
  return (data as Link | null) ?? null;
}

export type Kind = "chat" | "ack" | "reply" | "code" | "update" | "urgent" | "system" | "call" | "missed";
/** Log one text or call. Returns the row's id, or null when it's already logged (Telnyx retried a webhook) or failed. */
export async function logMessage(admin: SupabaseClient, row: { user_id: string | null; workspace_id?: string | null; direction: "in" | "out"; channel: Channel | "email"; kind: Kind; body: string; provider_id?: string | null; run_id?: string | null; line?: string | null; service?: string | null; subject?: string | null }): Promise<number | null> {
  const { data, error } = await admin.from("odelia_messages").insert({ ...row, body: row.body.slice(0, 2000), workspace_id: row.workspace_id ?? null, provider_id: row.provider_id ?? null, run_id: row.run_id ?? null, line: row.line ?? null, service: row.service ?? null, ...(row.subject != null ? { subject: row.subject.slice(0, 300) } : {}) }).select("id").maybeSingle();
  if (error && error.code !== "23505") console.error("odelia log", error.code);
  return error ? null : (data?.id as number | undefined) ?? null;
}

/* ------------------------------ which way a text goes ------------------------------ */

/** Texting works when either Linq (iMessage, falling back to RCS and SMS) or Telnyx (SMS) is set up. */
export const textingReady = (env: Env) => linqReady(env) || smsReady(env) || whatsappReady(env);

/** Lines Linq has scored CRITICAL: outbound pauses there (replies still go). Read from odelia_lines, kept a minute. */
let critical: { at: number; set: Set<string> } | null = null;
export const forgetCriticalLines = () => { critical = null; };
export async function criticalLines(admin: SupabaseClient): Promise<Set<string>> {
  if (critical && Date.now() - critical.at < 60e3) return critical.set;
  const { data } = await admin.from("odelia_lines").select("number").eq("reputation", "CRITICAL");
  critical = { at: Date.now(), set: new Set((data ?? []).map((r) => String(r.number))) };
  return critical.set;
}

export type Sent = { ok: boolean; status: number; code?: string; detail?: string; id?: string; line: string | null; service: string; chat?: string };

/**
 * One text to one number. With Linq set up it goes from one of Odelia's iMessage lines (the one they use, so it stays
 * one conversation); a line Linq has restricted is skipped for another, and with no usable line it goes by Telnyx SMS
 * when that's set up. Opt-outs come back as BLOCKED_BY_STOP whichever way it went.
 */
export async function sendText(admin: SupabaseClient, env: Env, o: { to: string; text: string; line?: string | null; reply?: boolean; courtesy?: boolean; key?: string; smsOnly?: boolean; whatsapp?: { open: boolean; lang: Lang } }, f: typeof fetch = fetch): Promise<Sent> {
  // Someone who texts Odelia on WhatsApp hears back there: free-form inside their 24-hour window, the update template
  // outside it. If WhatsApp can't take it, it goes by iMessage or SMS instead.
  if (o.whatsapp && whatsappReady(env) && !o.smsOnly) {
    let r = o.whatsapp.open ? await waText(env, o.to, o.text, f) : waTemplateReady(env) ? await waTemplate(env, o.to, o.text, o.whatsapp.lang, f) : null;
    if (r && !r.ok && r.code === WA_WINDOW_CLOSED && o.whatsapp.open && waTemplateReady(env)) r = await waTemplate(env, o.to, o.text, o.whatsapp.lang, f);
    if (r?.ok) return { ok: true, status: r.status, id: r.id ? `wa:${r.id}` : undefined, line: null, service: "WhatsApp" };
    if (r) console.error("odelia whatsapp", r.status, r.code, r.detail);
  }
  if (linqReady(env) && !o.smsOnly) {
    const lines = linqLines(env), bad = new Set(await criticalLines(admin));
    for (let tries = 0; tries < lines.length; tries++) {
      const line = pickLine(lines, { stored: tries ? null : o.line, number: o.to, critical: bad, reply: o.reply });
      if (!line) break;
      const r = await linqSend(env, { from: line, to: o.to, text: o.text, key: o.key, courtesy: o.courtesy }, f);
      if (r.ok) return { ok: true, status: r.status, id: r.id ? `linq:${r.id}` : undefined, line, service: r.service ?? "iMessage", chat: r.chat };
      if (r.code === LINQ_OPTED_OUT) return { ok: false, status: r.status, code: BLOCKED_BY_STOP, detail: r.detail, line, service: "iMessage" };
      // A free-tier line can only answer people who wrote first: SMS takes it when it's set up.
      if (r.code === LINQ_TEXT_FIRST) { if (smsReady(env)) break; return { ok: false, status: r.status, code: "text_first", detail: r.detail, line, service: "iMessage" }; }
      // That line is restricted or down: try the next one.
      if (r.code === LINQ_LINE_RESTRICTED || r.code === 4002 || r.code === 4008) { bad.add(line); continue; }
      return { ok: false, status: r.status, code: String(r.code ?? r.status), detail: r.detail, line, service: "iMessage" };
    }
    if (!smsReady(env)) return { ok: false, status: 503, code: "no_line", line: null, service: "iMessage" };
  }
  if (!smsReady(env)) return { ok: false, status: 503, code: "not_configured", line: null, service: "SMS" };
  const r = await sendSms(env, o.to, o.text, f);
  return { ok: r.ok, status: r.status, code: r.code, detail: r.detail, id: r.id, line: null, service: "SMS" };
}

/**
 * Text someone on their verified number, one message per segment, each logged. Never to a number that texted STOP;
 * if the provider says it's blocked, that's recorded so nothing else is tried. Replies (to something they texted)
 * always go back on the line they wrote to.
 */
export async function textUser(admin: SupabaseClient, env: Env, o: { link: Link; workspace_id?: string | null; segments: string[]; kind: Kind; run_id?: string | null; logBody?: string }): Promise<{ ok: boolean; sent: number; code?: string }> {
  if (o.link.opted_out_at) return { ok: false, sent: 0, code: "opted_out" };
  const reply = ["reply", "ack", "system", "chat", "missed"].includes(o.kind);
  let sent = 0, line = o.link.line ?? null;
  // the way this text goes (deliver.ts): back the way they wrote, else the cheapest way that reaches them
  const route = routeFor({ via: o.link.via, line, imessage: o.link.imessage, reply, linq: linqReady(env), sms: smsReady(env), whatsapp: whatsappReady(env) });
  const whatsapp = route === "whatsapp" ? { open: waWindowOpen(o.link.wa_last_in), lang: o.link.lang } : undefined;
  const smsOnly = route === "sms";
  // WhatsApp has no SMS-sized parts, and each message counts against the month's free replies: one message.
  const segments = whatsapp && o.segments.length > 1 ? [o.segments.join("\n\n")] : o.segments;
  for (const text of segments) {
    const r = await sendText(admin, env, { to: o.link.number, text, line, reply, whatsapp, smsOnly });
    if (!r.ok) {
      console.error("odelia text", r.status, r.code, r.detail);
      if (r.code === BLOCKED_BY_STOP) await admin.from("phone_links").update({ opted_out_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("user_id", o.link.user_id);
      return { ok: false, sent, code: r.code };
    }
    sent++;
    // the line they're on, and whether their phone takes iMessage (Linq says which service each message went by)
    const im = r.line ? takesIMessage(r.service) : null;
    if ((r.line && r.line !== line) || (im !== null && im !== (o.link.imessage ?? null))) {
      line = r.line ?? line;
      if (im !== null) o.link.imessage = im;
      await admin.from("phone_links").update({ line, ...(im !== null ? { imessage: im } : {}), updated_at: new Date().toISOString() }).eq("user_id", o.link.user_id);
    }
    await logMessage(admin, { user_id: o.link.user_id, workspace_id: o.workspace_id, direction: "out", channel: "sms", kind: o.kind, body: o.logBody ?? text, provider_id: r.id, run_id: o.run_id, line: r.line, service: r.service });
  }
  return { ok: true, sent };
}

/** A 4-digit code that lets this owner approve this card by text (text_approval.ts), or null when they aren't an owner
 *  of the workspace or it couldn't be saved. Only a hash is kept; the code itself goes in the text. */
export async function approvalCode(admin: SupabaseClient, userId: string, ws: string, approval: string): Promise<string | null> {
  const code = randomCode(4);
  const { data, error } = await admin.rpc("text_approval_set", { p_user: userId, p_ws: ws, p_approval: approval, p_code: code });
  if (error) { if (error.code !== "PGRST202") console.error("approval code", error.code); return null; }
  return data === true ? code : null;
}

export type Ws = { id: string; name: string; role: string };
/** The workspaces this person is on, newest first. */
export async function workspacesOf(admin: SupabaseClient, userId: string): Promise<Ws[]> {
  const { data } = await admin.from("workspace_members").select("role, workspaces(id, name, created_at)").eq("user_id", userId);
  return ((data ?? []) as unknown as { role: string; workspaces: { id: string; name: string; created_at: string } | null }[])
    .filter((m) => m.workspaces).sort((a, b) => (b.workspaces!.created_at ?? "").localeCompare(a.workspaces!.created_at ?? ""))
    .map((m) => ({ id: m.workspaces!.id, name: String(m.workspaces!.name ?? ""), role: m.role }));
}

/** Which workspace a text or call is about: the one they used last by phone, else the one they last asked the agent in, else their newest. */
export async function currentWorkspace(admin: SupabaseClient, link: Link): Promise<{ ws: Ws | null; all: Ws[] }> {
  const all = await workspacesOf(admin, link.user_id);
  if (!all.length) return { ws: null, all };
  let ws = all.find((w) => w.id === link.last_workspace_id) ?? null;
  if (!ws && all.length > 1) {
    const { data } = await admin.from("agent_runs").select("workspace_id").eq("created_by", link.user_id).order("created_at", { ascending: false }).limit(1);
    ws = all.find((w) => w.id === data?.[0]?.workspace_id) ?? null;
  }
  return { ws: ws ?? all[0], all };
}

/** Whether this person may use the agent in this workspace right now: still a member (not staff by email alone), with a plan. */
export async function mayUseAgent(admin: SupabaseClient, ws: string, userId: string): Promise<"ok" | "not_member" | "no_plan"> {
  // A verified phone stands in for the second step, so two-step accounts aren't refused here; staff access never comes by phone.
  const { data: access, error } = await admin.rpc("access_for", { ws, uid: userId, p_aal: "aal2" });
  // (no session claims here: someone whose email domain requires SSO gets "sso_required" and can't use these channels)
  if (error || (access !== "owner" && access !== "admin" && access !== "member")) return "not_member";
  const { data: plan } = await admin.rpc("plan_of", { ws });
  if (plan === "none") return "no_plan";
  // plan_of calls a workspace on today's prices "simple" whether it pays or not; plan_paid says whether it does. A
  // check that fails refuses: a call or a text costs money.
  const { data: paid } = await admin.rpc("plan_paid", { ws });
  return paid === true ? "ok" : "no_plan";
}

/* ------------------------------ files people send ------------------------------ */

export const DOC_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/jpg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "application/pdf": "pdf" };
export const DOC_MAX = 10 * 1024 * 1024;

/** Stores photos and PDFs someone sent Odelia (by text, WhatsApp or email) in the workspace's Documents: storage, the
 *  documents table, and the workspace's own list the agent reads from. Returns what was saved. */
export async function storeDocs(admin: SupabaseClient, ws: string, uid: string, files: { name: string; mime: string; bytes: Uint8Array }[], o: { folder: string; tag: { en: string; zh: string } }) {
  const out: { name: string; path: string; size: number; mime: string }[] = [];
  for (const f of files.slice(0, 5)) {
    if (!DOC_TYPES[f.mime] || !f.bytes.length || f.bytes.length > DOC_MAX) continue;
    try {
      const path = `${ws}/${o.folder}/${crypto.randomUUID()}/${storageName(f.name)}`;
      const up = await admin.storage.from("documents").upload(path, new Blob([f.bytes as BlobPart], { type: f.mime }), { contentType: f.mime, upsert: false });
      if (up.error) continue;
      const { error } = await admin.from("documents").insert({ workspace_id: ws, name: f.name, path, size: f.bytes.length, mime: f.mime, source: "customer", uploaded_by: uid });
      if (error) { await admin.storage.from("documents").remove([path]); continue; }
      out.push({ name: f.name, path, size: f.bytes.length, mime: f.mime });
    } catch (e) { console.error("store doc", String(e).slice(0, 160)); }
  }
  if (out.length) {
    const { data } = await admin.from("workspaces").select("state").eq("id", ws).maybeSingle();
    const state = (data?.state ?? {}) as { docs?: unknown[] };
    const docs = Array.isArray(state.docs) ? state.docs : [];
    const at = new Date().toISOString();
    const added = out.map((f) => ({ id: "d-" + crypto.randomUUID().slice(0, 8), name: f.name, kind: f.mime === "application/pdf" ? "pdf" : "jpg", size: f.size, by: "you", at, tag: o.tag, path: f.path }));
    await admin.from("workspaces").update({ state: { ...state, docs: [...added, ...docs] } }).eq("id", ws);
  }
  return out;
}
