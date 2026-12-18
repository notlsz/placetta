// An owner's reply to an agency, with files, sent from Odelia's address as the business's agent (docs/AUTONOMY.md item 22).
//
// Before: a reply card that carried files waited until the owner connected their own mailbox, since only it could carry
// them. Now the owner's one tap on that card queues it in the agency outbox (agency_outbox_add): held for the undo
// window, on the filing's timeline with its Undo, and sent by the outbox's sender. Nothing here widens what goes unasked:
// the tap is the owner's approval, and the database still refuses a filing that didn't go in under the business's live
// agent authorization, or one it no longer covers (agent_act_ok).
//
// What this file decides, with no database: the reply goes only back to an address the agency wrote from about this very
// filing (its own verified mail, agency_mail, not held back for instructions aimed at an AI), on the agency's own domain
// or a government sender, the same bar Odelia's own answers meet (carry.ts answerRoute's agencyAddress); and it carries
// only files from this workspace's Documents. Anything else is refused with why, and the card stays for the mailbox path.
import { agencyDomains, fromDomain, govSender } from "../_shared/carry.ts";

export type AgencyMailRow = { from_addr: string | null; message_id: string | null; held: boolean | null; created_at?: string | null };
export type ReplyAsk = { to: string; subject: string; body: string; paths: string[] };
export type ReplyPlan = { to: string; subject: string; body: string; inReplyTo: string | null; attachments: { name: string; path: string }[] };
export type ReplyRefusal = "no_recipient" | "not_the_agency" | "no_files" | "not_in_documents" | "empty" | "agent_scope" | "stopped";

const ADDR = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[a-z]{2,}$/i;
const clean = (s: string) => s.trim().toLowerCase();

/** Read the owner's request: one address, a subject and body of bounded size, the files by their Documents path. */
export function readReplyAsk(b: Record<string, unknown>): ReplyAsk {
  const paths = Array.isArray(b.paths) ? b.paths.filter((p): p is string => typeof p === "string").map((p) => p.slice(0, 500)).slice(0, 10) : [];
  return { to: String(b.to ?? "").slice(0, 320), subject: String(b.subject ?? "").replace(/[\r\n]+/g, " ").slice(0, 300), body: String(b.body ?? "").slice(0, 8000), paths };
}

/** Whether the reply may go from Odelia's address as the agent, and what goes. Pure: the caller reads the rows. */
export function planReply(ask: ReplyAsk, o: { ws: string; mail: AgencyMailRow[]; domains: string[]; docs: { name: string; path: string }[] }): { ok: true; plan: ReplyPlan } | { ok: false; why: ReplyRefusal } {
  const to = clean(ask.to);
  if (!ADDR.test(to)) return { ok: false, why: "no_recipient" };
  if (!ask.body.trim()) return { ok: false, why: "empty" };
  // the agency's own mail about this filing, from that very address, read and not held back
  const theirs = o.mail.filter((m) => m.held !== true && m.from_addr && clean(m.from_addr) === to);
  if (!theirs.length || !(fromDomain(to, o.domains) || govSender(to))) return { ok: false, why: "not_the_agency" };
  if (!ask.paths.length) return { ok: false, why: "no_files" };
  const files: { name: string; path: string }[] = [];
  for (const p of [...new Set(ask.paths)]) {
    const d = p.startsWith(`${o.ws}/`) ? o.docs.find((x) => x.path === p) : undefined;
    if (!d) return { ok: false, why: "not_in_documents" };
    files.push({ name: d.name, path: d.path });
  }
  const last = [...theirs].sort((a, b) => String(b.created_at ?? "").localeCompare(String(a.created_at ?? "")))[0];
  const inReplyTo = last.message_id ? last.message_id.replace(/^mail:/, "").slice(0, 400) || null : null;
  return { ok: true, plan: { to, subject: ask.subject.trim() || "Re: your request", body: ask.body, inReplyTo, attachments: files } };
}

/** The owner's words for each refusal: the card stays, and their own mailbox still sends it. */
export const REPLY_SAID: Record<ReplyRefusal | "agent_scope", { en: string; zh: string }> = {
  no_recipient: { en: "There's no email address to send it to.", zh: "没有收件邮箱。" },
  empty: { en: "The message is empty.", zh: "消息为空。" },
  not_the_agency: { en: "Odelia sends as your agent only to the agency's own address that wrote about this filing.", zh: "Odelia 只会以您的代理人身份回复就此申请来信的机构本身的邮箱。" },
  no_files: { en: "This one carries no files.", zh: "这封邮件没有附件。" },
  not_in_documents: { en: "A file it sends is no longer in Documents. Ask Odelia to draft it again.", zh: "要发送的文件已不在“文件”中。请让 Odelia 重新起草。" },
  agent_scope: { en: "This filing didn't go in under your agent authorization, so Odelia can't send for you.", zh: "这份申请不是在代理授权下提交的，Odelia 无法代您发送。" },
  stopped: { en: "This filing was stopped.", zh: "这份申请已停止。" },
};

type Res = { data: unknown; error: { code?: string; message?: string } | null };
type Q = PromiseLike<Res> & { select(c: string): Q; eq(c: string, v: unknown): Q; in(c: string, v: unknown[]): Q; order(c: string, o: { ascending: boolean }): Q; limit(n: number): Q; insert(v: Record<string, unknown>): PromiseLike<Res> };
/** The slice of supabase-js this needs (the file function's admin client; _shared/fakedb_testkit.ts in the test). */
export type ReplyDb = { from(t: string): Q; rpc(name: string, args: Record<string, unknown>): PromiseLike<Res> };
type FilingLite = { id: string; workspace_id: string; title: unknown; portal_url: string | null; payload?: { official?: string } | null };
export type ReplyQueued = { id: string | null; to: string; minutes: number; files: number; queued: boolean };

/** Read the agency's mail and the workspace's Documents, check, and queue it in the agency outbox (agency_outbox_add,
 *  which refuses a filing with no live agent authorization), with the owner's approval on the audit trail. */
export async function queueReply(db: ReplyDb, f: FilingLite, body: Record<string, unknown>, o: { card: string; by: string; userId: string; minutes: number; dest?: { email?: string; portal?: string; source?: string } }):
  Promise<{ ok: true; reply: ReplyQueued } | { ok: false; why: ReplyRefusal }> {
  const ask = readReplyAsk(body);
  const [mail, docs] = await Promise.all([
    db.from("agency_mail").select("from_addr, message_id, held, created_at").eq("filing_id", f.id).eq("workspace_id", f.workspace_id).order("created_at", { ascending: false }).limit(50),
    ask.paths.length ? db.from("documents").select("name, path").eq("workspace_id", f.workspace_id).in("path", ask.paths) : Promise.resolve({ data: [], error: null } as Res),
  ]);
  if (mail.error || docs.error) throw new Error(`reply lookup failed: ${(mail.error ?? docs.error)?.code ?? ""}`);
  const domains = agencyDomains({ email: o.dest?.email, portal: o.dest?.portal, urls: [f.portal_url, o.dest?.source] });
  const r = planReply(ask, { ws: f.workspace_id, mail: (mail.data ?? []) as AgencyMailRow[], domains, docs: (docs.data ?? []) as { name: string; path: string }[] });
  if (!r.ok) return r;
  const p = r.plan;
  const { data: id, error } = await db.rpc("agency_outbox_add", { p_ws: f.workspace_id, p_filing: f.id, p_kind: "rfi_answer", p_to: p.to, p_subject: p.subject, p_body: p.body,
    p_attachments: p.attachments, p_in_reply_to: p.inReplyTo, p_minutes: o.minutes, p_dedupe: `owner-reply:${f.id}:${o.card || p.subject}`.slice(0, 300) });
  if (error) {
    // the database's reason: no agent authorization on this filing, or it no longer covers the form or the agency
    if (/agent_scope|agent_act|authoriz/i.test(error.message ?? "")) return { ok: false, why: "agent_scope" };
    if (/filing_stopped/.test(error.message ?? "")) return { ok: false, why: "stopped" };
    throw new Error(`reply queue failed: ${error.code ?? ""}`);
  }
  const n = p.attachments.length;
  if (id) {
    const { error: ae } = await db.from("audit_log").insert({ workspace_id: f.workspace_id, actor: "you", actor_id: o.userId, action: { en: "Approved a reply Odelia sends as your agent", zh: "批准了 Odelia 以代理人身份发送的回复" }, object: f.title,
      detail: { en: `To ${p.to} with ${n} file${n === 1 ? "" : "s"}, in ${o.minutes} minutes unless you undo it (${o.by})`, zh: `${o.minutes} 分钟后发送至 ${p.to}，附 ${n} 个文件，在此之前可以撤销（${o.by}）` } });
    if (ae) console.error("reply audit", ae.code ?? "");
  }
  return { ok: true, reply: { id: (id as string | null) ?? null, to: p.to, minutes: o.minutes, files: n, queued: id != null } };
}
