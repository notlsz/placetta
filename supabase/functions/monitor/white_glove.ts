// White glove on time (the founder, 2026-12-05: "dont make it day late make everything on time"). A white-glove
// handoff (file/index.ts toWhiteGlove) carries when a specialist starts on it (file/logic.ts whiteGloveDue). Each monitor
// run (every 9 minutes) climbs one rung of this ladder for a handoff nobody has started yet: the team is reminded 40
// minutes before (so at least 30 minutes' notice between runs), and everyone on the team is told at the time. Once a
// specialist starts the filing (its status leaves "requested", or someone is assigned), nothing more is sent.
export type WhiteGloveTask = { id: string; title: string; detail: { white_glove?: boolean; due_at?: string | null; reminded_at?: string | null; escalated_at?: string | null } | null };
export type Rung = "remind" | "escalate";
export const REMIND_BEFORE_MIN = 40;

export function rungOf(t: WhiteGloveTask, started: boolean, now: number): Rung | null {
  const d = t.detail;
  if (!d?.white_glove || started || !d.due_at) return null;
  const due = Date.parse(d.due_at);
  if (isNaN(due)) return null;
  if (now >= due) return d.escalated_at ? null : "escalate";
  if (now >= due - REMIND_BEFORE_MIN * 60e3) return d.reminded_at ? null : "remind";
  return null;
}

/** The email for a rung: the form, the business, when it is due (New York time) and the queue. */
export function rungMail(r: Rung, title: string, business: string, dueIso: string, app: string): { subject: string; text: string } {
  const at = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", minute: "2-digit" }).format(new Date(dueIso));
  const what = `${title} (${business || "a customer"})`;
  const queue = app ? `\n\nFiling queue: ${app}/app/queue` : "";
  return r === "remind"
    ? { subject: `Start by ${at} ET: ${what}`, text: `A white-glove filing nobody has started yet. Start it by ${at} ET so the customer's time holds: open it, press "Start this filing", then Placetta Fill on the agency's page.${queue}` }
    : { subject: `Due now, not started: ${what}`, text: `The customer was told a specialist starts by ${at} ET, and nobody has. Whoever is free: open it and press "Start this filing" now.${queue}` };
}
