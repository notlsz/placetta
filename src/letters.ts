import { B, type Bi } from "./bi";
import type { Approval } from "./model";

/* The words of a message that waits for a yes: which line is its subject, and what's still blank in it. One place, so the
   page on the desk, the check before it goes, Home's own words and what is sent all read it the same way. */

/** A blank left in a draft: "[price per head]", "TBD", "待补充". */
const BLANK = /\[[^\]]{1,40}\]|\{[^}]{1,40}\}|<[^>]{1,40}>|\bTBD\b|\bXXX+\b|待定|待补充/;
export const hasBlank = (t: string): boolean => BLANK.test(t);
/** The text in pieces, every second one a blank: what the desk lights up. */
export const atBlanks = (t: string): string[] => t.split(new RegExp(`(${BLANK.source})`));
/** Each different blank once, in the order they come. */
export const blanksIn = (t: string): string[] => [...new Set(atBlanks(t).filter((_, i) => i % 2))];
/** What's still blank in a message that waits for a yes. */
export const blanksOf = (a: Pick<Approval, "kind" | "data">): string[] => (a.kind === "send" ? blanksIn((a.data ?? []).filter(f => f.id !== "to" && f.id !== "from").map(f => f.value).join("\n")) : []);
/** What the check says about them: "Fill in [price per head], [number] and 5 more first." */
export function fillFirst(blanks: string[]): Bi {
  const [a, b] = blanks, more = blanks.length - 2;
  return more > 0 ? B(`Fill in ${a}, ${b} and ${more} more first.`, `请先填写 ${a}、${b} 等 ${blanks.length} 处。`) : b ? B(`Fill in ${a} and ${b} first.`, `请先填写 ${a} 和 ${b}。`) : B(`Fill in ${a} first.`, `请先填写 ${a}。`);
}

/** "Subject: Group dinners for your members", "**主题：**会员聚餐", on a draft's first line. */
const SUBJECT = /^\s*\**\s*(?:subject(?: line)?|主题|主題|主旨|标题|標題)\s*\**\s*[:：]\s*\**\s*([^\n]*?)\s*\**\s*(?:\n+|$)/i;
/** An email written with its subject as the first line of the message: the two apart. Null when there's no such line, or
 *  nothing under it. */
export function splitSubject(msg: string): { subject: string; msg: string } | null {
  const m = SUBJECT.exec(msg), rest = m ? msg.slice(m[0].length).trim() : "";
  return m && m[1] && rest ? { subject: m[1].slice(0, 200), msg: rest } : null;
}
/** The same email with its subject on its own line. Until 2026-12-25 one drafted that way would have gone out under the
 *  card's title, with "Subject: ..." as the first line of what the other person read. A subject already there is kept;
 *  a text has none. */
export function tidyLetter(a: Approval): Approval {
  if (a.kind !== "send" || !a.data || !/\S@\S/.test(a.data.find(f => f.id === "to")?.value ?? "")) return a;
  const at = a.data.findIndex(f => f.id === "msg"), cut = at < 0 ? null : splitSubject(a.data[at].value);
  if (!cut) return a;
  const had = a.data.some(f => f.id === "subject" && f.value.trim());
  return { ...a, data: a.data.flatMap((f, i) => (i === at ? [...(had ? [] : [{ id: "subject", label: B("Subject", "主题"), value: cut.subject }]), { ...f, value: cut.msg }] : f.id === "subject" && !had ? [] : [f])) };
}
