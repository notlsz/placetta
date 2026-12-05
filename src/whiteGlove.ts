import { B, type Bi } from "./bi";

/* White glove (supabase/functions/file/index.ts toWhiteGlove): a filing with no route Odelia may use, which a specialist
   files by hand. Its task carries when a specialist starts on it (one business day, New York time); the queue shows that
   in place of the age, and marks it late once it has passed. */
export type WhiteGloveDetail = { white_glove?: boolean; due_at?: string | null };
export const taskKind = (t: { kind: string; detail: unknown }) => ((t.detail as WhiteGloveDetail | null)?.white_glove ? "white_glove" : t.kind);
export function startsBy(t: { detail: unknown }, now = Date.now()): { text: Bi; late: boolean } | null {
  const d = t.detail as WhiteGloveDetail | null;
  if (!d?.white_glove || !d.due_at || isNaN(Date.parse(d.due_at))) return null;
  const at = new Date(d.due_at), late = at.getTime() < now, NY = "America/New_York";
  const en = new Intl.DateTimeFormat("en-US", { timeZone: NY, weekday: "short", hour: "numeric", minute: "2-digit" }).format(at);
  const zh = new Intl.DateTimeFormat("zh-CN", { timeZone: NY, weekday: "short", hour: "numeric", minute: "2-digit", hourCycle: "h23" }).format(at);
  return { late, text: late ? B(`late since ${en} ET`, `美东 ${zh} 起已逾期`) : B(`start by ${en} ET`, `美东 ${zh} 前开始`) };
}

