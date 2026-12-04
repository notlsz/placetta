/* Reading a connected calendar (Dec 4, "make everything 9.5": Odelia read an exported .ics file, and could add to a
   connected calendar, but couldn't read one). The events between two days, from Google Calendar or Outlook, as plain
   rows for her read_calendar tool (src/live.ts). Pure: index.ts calls the API with the scopes the connection already
   holds (calendar.events, Calendars.ReadWrite), and this reads what came back. */

/** One event: a timed one starts and ends at a UTC minute ("2026-12-08T15:00Z"), an all-day one on its days. */
export type CalEvent = { title: string; start: string; end?: string; all_day: boolean; location?: string };

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const isDay = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
/** "2026-12-08T10:00:00-05:00" or "2026-12-08T15:00:00.0000000" (Graph's UTC, with no zone) to "2026-12-08T15:00Z". */
export function utcMinute(s: unknown, assumeUtc = false): string {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return "";
  const t = new Date(assumeUtc && !/(Z|[+-]\d{2}:?\d{2})$/.test(s) ? s.replace(/(\.\d+)?$/, "Z") : s);
  return Number.isNaN(t.getTime()) ? "" : t.toISOString().slice(0, 16) + "Z";
}
/** The day before: an all-day event's end is the day after its last (both APIs). */
export function dayBefore(d: string): string {
  const [y, m, n] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, n - 1)).toISOString().slice(0, 10);
}

type GTime = { date?: string; dateTime?: string };
type GEvent = { status?: string; summary?: string; location?: string; start?: GTime; end?: GTime };
/** Google Calendar's events list (singleEvents=true, so a repeating event comes as each of its days). */
export function googleEvents(j: { items?: GEvent[] } | null | undefined): CalEvent[] {
  const out: CalEvent[] = [];
  for (const e of j?.items ?? []) {
    if (!e || e.status === "cancelled") continue;
    const allDay = isDay(e.start?.date);
    const start = allDay ? e.start!.date! : utcMinute(e.start?.dateTime);
    if (!start) continue;
    const endDay = allDay && isDay(e.end?.date) ? dayBefore(e.end!.date!) : "";
    const end = allDay ? (endDay && endDay > start ? endDay : "") : utcMinute(e.end?.dateTime);
    out.push({ title: clip((e.summary ?? "").trim() || "(no title)", 300), start, ...(end ? { end } : {}), all_day: allDay, ...(e.location?.trim() ? { location: clip(e.location.trim(), 300) } : {}) });
  }
  return out;
}

type MTime = { dateTime?: string; timeZone?: string };
type MEvent = { subject?: string; isAllDay?: boolean; isCancelled?: boolean; location?: { displayName?: string }; start?: MTime; end?: MTime };
/** Microsoft Graph's calendarView, asked for in UTC (Prefer: outlook.timezone="UTC"). */
export function graphEvents(j: { value?: MEvent[] } | null | undefined): CalEvent[] {
  const out: CalEvent[] = [];
  for (const e of j?.value ?? []) {
    if (!e || e.isCancelled) continue;
    const s = utcMinute(e.start?.dateTime, true), f = utcMinute(e.end?.dateTime, true);
    if (!s) continue;
    const allDay = !!e.isAllDay, start = allDay ? s.slice(0, 10) : s;
    const endDay = allDay && f ? dayBefore(f.slice(0, 10)) : "";
    const end = allDay ? (endDay && endDay > start ? endDay : "") : f;
    const where = e.location?.displayName?.trim();
    out.push({ title: clip((e.subject ?? "").trim() || "(no title)", 300), start, ...(end ? { end } : {}), all_day: allDay, ...(where ? { location: clip(where, 300) } : {}) });
  }
  return out;
}

/** Events whose title or place holds every word asked for ("health inspection"), in any case. */
export function withWords(events: CalEvent[], words: string | undefined): CalEvent[] {
  const ws = (words ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  return ws.length ? events.filter(e => { const t = `${e.title} ${e.location ?? ""}`.toLowerCase(); return ws.every(w => t.includes(w)); }) : events;
}

/** The days asked for: from and to (to defaults to from), at most 92 days apart, to never before from. */
export function rangeOf(from: unknown, to: unknown): { from: string; to: string } | string {
  if (!isDay(from)) return "from must be YYYY-MM-DD.";
  const t = to === undefined || to === null || to === "" ? from : to;
  if (!isDay(t)) return "to must be YYYY-MM-DD.";
  const real = (d: string) => { const [y, m, n] = d.split("-").map(Number); const x = new Date(Date.UTC(y, m - 1, n)); return x.getUTCFullYear() === y && x.getUTCMonth() === m - 1 && x.getUTCDate() === n; };
  if (!real(from)) return "from is not a real date.";
  if (!real(t)) return "to is not a real date.";
  if (t < from) return `to (${t}) is before from (${from}).`;
  const days = (Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10)) - Date.UTC(+from.slice(0, 4), +from.slice(5, 7) - 1, +from.slice(8, 10))) / 86_400_000;
  if (days > 92) return "At most 92 days at a time.";
  return { from, to: t };
}
