import { B, type Bi } from "./bi";

/* White glove (supabase/functions/file/index.ts toWhiteGlove): a filing with no route Odelia may use, which a specialist
   files by hand. Its task carries when a specialist starts on it (within the business hour, or 10am the next business
   morning: file/logic.ts whiteGloveDue). The queue shows that time in place of the age; from 40 minutes before (when the
   monitor reminds the team) it is marked, and once it's due it says to start now (and the monitor has told everyone). */
export type WhiteGloveDetail = { white_glove?: boolean; due_at?: string | null };
export const taskKind = (t: { kind: string; detail: unknown }) => ((t.detail as WhiteGloveDetail | null)?.white_glove ? "white_glove" : t.kind);
export function startsBy(t: { detail: unknown }, now = Date.now()): { text: Bi; soon: boolean } | null {
  const d = t.detail as WhiteGloveDetail | null;
  if (!d?.white_glove || !d.due_at || isNaN(Date.parse(d.due_at))) return null;
  const at = new Date(d.due_at), left = at.getTime() - now, NY = "America/New_York";
  if (left <= 0) return { soon: true, text: B("start now", "立即开始") };
  const en = new Intl.DateTimeFormat("en-US", { timeZone: NY, weekday: "short", hour: "numeric", minute: "2-digit" }).format(at);
  const zh = new Intl.DateTimeFormat("zh-CN", { timeZone: NY, weekday: "short", hour: "numeric", minute: "2-digit", hourCycle: "h23" }).format(at);
  return { soon: left <= 40 * 60e3, text: B(`start by ${en} ET`, `美东 ${zh} 前开始`) };
}

/** Who has a filing on the "team" channel: a Placetta specialist, or the owner with their packet, by the last word on it. Until
 *  2026-12-24 every one of them read "sent by you", a specialist's too. */
export function byHand(f: { channel?: string | null; agent_log?: { kind: string; ref?: string }[] | null }): boolean {
  if ((f.channel ?? "team") !== "team") return false;
  const last = [...(f.agent_log ?? [])].reverse().find(e => ["white_glove", "as_agent", "take_over", "you_sent", "needs_you", "wet_signature"].includes(e.kind));
  return !!last && ["white_glove", "as_agent", "take_over"].includes(last.kind);
}
