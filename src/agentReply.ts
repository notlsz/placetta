import type { Approval, Doc } from "./model";
import { B, type Bi } from "./bi";

/* ------------------------------------------------------------------ *
 * A reply card that carries files, approved by an owner with no mailbox
 * connected (docs/AUTONOMY.md item 22). Only their own mailbox used to
 * carry files, so the card waited. Now, when the filing it answers went
 * in under the business's agent authorization, the tap sends it from
 * Odelia's address as their agent: the file function's reply action
 * queues it in the agency outbox, held for the undo window with Undo on
 * the filing's timeline, and only back to the agency's own address that
 * wrote about that filing (supabase/functions/file/reply.ts). Anything
 * the server refuses leaves the card, with why, for the mailbox path.
 * ------------------------------------------------------------------ */

type FilingLite = { id: string; app_id: string; status: string; updated_at?: string | null };

/** The filing a reply card answers: the newest live one for its application. None when the card names no application
 *  or every filing for it was stopped. */
export function replyFiling(a: Pick<Approval, "app">, filings: FilingLite[]): string | null {
  if (!a.app) return null;
  const live = filings.filter(f => f.app_id === a.app && f.status !== "canceled").sort((x, y) => String(y.updated_at ?? "").localeCompare(String(x.updated_at ?? "")));
  return live[0]?.id ?? null;
}

/** What the reply action takes: the card's own words as approved, and each file by its stored path. Null when a file
 *  has no stored copy (a sample's), which only a mailbox could carry. */
export function replyBody(a: Pick<Approval, "id" | "title" | "data">, files: Pick<Doc, "path">[]): { to: string; subject: string; body: string; paths: string[]; card: string } | null {
  if (!files.length || files.some(d => !d.path)) return null;
  const v = (id: string) => a.data?.find(f => f.id === id)?.value ?? "";
  // the address in a line like "Planning Division <permits@sanjoseca.gov>"; two addresses go as written, and the server
  // refuses them (one reply, to the one agency address that wrote)
  const said = v("to").trim(), emails = said.match(/[^\s<>,;"]+@[^\s<>,;"]+\.[a-z]{2,}/gi) ?? [];
  return { to: emails.length === 1 ? emails[0] : said, subject: v("subject") || a.title.en, body: v("msg"), paths: files.map(d => d.path!), card: a.id };
}

/** Said after the tap: from whose address, to whom, and how long Undo lasts. */
export function replySaid(r: { to: string; minutes: number; files: number; queued: boolean }): Bi {
  if (!r.queued) return B("That reply is already on its way to the agency. Its Undo is on the filing.", "这封回复已在发往机构的途中，可在该申请中撤销。");
  const n = r.files === 1 ? "the file" : `${r.files} files`, zn = r.files === 1 ? "该文件" : `${r.files} 个文件`;
  return B(`Odelia sends it with ${n} to ${r.to} from her address as your agent in ${r.minutes} minutes. You can undo it on the filing until then.`,
    `Odelia 将在 ${r.minutes} 分钟后以您的代理人身份从她的邮箱发送至 ${r.to}，附${zn}。在此之前可在该申请中撤销。`);
}

/** The card stays: why the agent path didn't take it, then the mailbox path. */
export function replyRefused(why: Bi | null, names: string[]): Bi {
  const en = `This one carries ${names.join(", ")}. Connect your email in Settings, then approve it. Nothing was sent.`;
  const zh = `这封邮件附有${names.join("、")}。请先在“设置”中连接邮箱，然后再批准。尚未发送任何内容。`;
  return why ? B(`${why.en} ${en}`, `${why.zh}${zh}`) : B(en, zh);
}
