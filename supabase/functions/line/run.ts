/* The line outside a store that hasn't opened (placetta.com/line): what it can be asked, and what it answers. Pure but for the two
   ways to the database that index.ts hands in, so run_test.ts holds all of it.
     see    what the page shows, and this phone's place if it has one
     join   the next place in line, or the one this phone has
     feed   the opening as a calendar other calendars follow: the owner moves the date, and everybody's moves
   Nobody is asked who they are. A phone makes up a word (who), we keep only its hash, and that is the whole of an account. */
export type Line = { code: string; name: string; name_zh: string; place: string; opens: string; opened: boolean; way: string; sign: number; paper: number; gift: string; shut: boolean; total: number };
export type Deps = { line: (code: string) => Promise<Line | null>; place: (code: string, who: string) => Promise<{ n: number; brought: number } | null>; join: (code: string, who: string, by: number | null) => Promise<{ n: number; new: boolean } | null>; hit: (key: string, limit: number, seconds: number) => Promise<boolean>; ip: string; now: () => number };
export class Refused extends Error { constructor(public code: string, public status: number) { super(code); } }

export const CODE = /^[a-hjkmnp-z2-9]{7}$/, WHO = /^[0-9a-f]{32}$/;
export async function hash(s: string): Promise<string> { const b = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))); return [...b].map(x => x.toString(16).padStart(2, "0")).join(""); }
const shown = (l: Line) => ({ name: l.name, name_zh: l.name_zh, place: l.place, opens: l.opens, opened: l.opened, way: l.way, sign: l.sign, paper: l.paper, gift: l.gift, shut: l.shut, total: l.total });

export async function answer(b: Record<string, unknown>, d: Deps): Promise<Record<string, unknown>> {
  const s = String(b.s ?? ""), raw = String(b.who ?? ""), who = WHO.test(raw) ? await hash("line:" + raw) : null, by = Number.isInteger(b.by) && Number(b.by) > 0 && Number(b.by) < 1e6 ? Number(b.by) : null, at = (await hash("line:" + d.ip)).slice(0, 20);
  if (b.do !== "see" && b.do !== "join") throw new Refused("ask", 400); if (!CODE.test(s)) throw new Refused("none", 404);
  if (!(await d.hit(`line:${b.do}:${at}`, b.do === "see" ? 300 : 30, 3600))) throw new Refused("slow", 429);
  if (b.do === "join") {
    if (!who) throw new Refused("who", 400); if (!(await d.hit(`line:all:${s}`, 3000, 86400))) throw new Refused("slow", 429);
    const got = await d.join(s, who, by); if (!got) { const l = await d.line(s); throw new Refused(l ? (l.opened ? "opened" : "shut") : "none", l ? 409 : 404); }
  }
  const [l, mine] = await Promise.all([d.line(s), who ? d.place(s, who) : Promise.resolve(null)]); if (!l) throw new Refused("none", 404);
  return { line: shown(l), ...(mine ? { mine } : {}) };
}

/* ---- the calendar ---- */
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
/** A calendar's line is 75 bytes at most; what is left goes on the next, after a space, and no character is cut in two. */
export function fold(line: string): string { const e = new TextEncoder(); let out = "", n = 0; for (const ch of line) { const k = e.encode(ch).length; if (n + k > 74) { out += "\r\n "; n = 1; } out += ch; n += k; } return out; }
const SAY: Record<string, { day: string; month: string; n: string; body: string; map: string }> = {
  en: { day: "{s} opens today", month: "{s} opens this month", n: "You're number {n} in line.", body: "The date moves with the store's own: nothing to change here.", map: "Your place" },
  zh: { day: "{s} 今天开业", month: "{s} 本月开业", n: "您排第 {n} 位。", body: "店家改期，这里会跟着改，您不用动。", map: "您的位置" },
  hant: { day: "{s} 今天開業", month: "{s} 本月開業", n: "您排第 {n} 位。", body: "店家改期，這裡會跟著改，您不用動。", map: "您的位置" },
  es: { day: "{s} abre hoy", month: "{s} abre este mes", n: "Tienes el número {n} en la fila.", body: "Si la tienda cambia la fecha, aquí cambia sola.", map: "Tu lugar" },
};
export function feed(l: Line, n: number | null, lang: string, now: number): string {
  const w = SAY[lang] ?? SAY.en, zh = lang === "zh" || lang === "hant", name = (zh && l.name_zh) || l.name, day = l.opens.length === 10, first = l.opens ? (day ? l.opens : l.opens + "-01") : "", stamp = new Date(now).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z", next = (d: string) => new Date(Date.parse(d + "T12:00:00Z") + 864e5).toISOString().slice(0, 10).replace(/-/g, ""), url = `https://www.placetta.com/line?s=${l.code}`;
  const head = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Placetta//Line//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${esc(name)}`, "REFRESH-INTERVAL;VALUE=DURATION:PT12H", "X-PUBLISHED-TTL:PT12H"];
  const event = !first || l.shut ? [] : ["BEGIN:VEVENT", `UID:line-${l.code}@placetta.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${first.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${next(first)}`, `SUMMARY:${esc((day ? w.day : w.month).replace("{s}", name))}`, `DESCRIPTION:${esc([n ? w.n.replace("{n}", String(n)) : "", l.gift, w.body, `${w.map}: ${url}`].filter(Boolean).join("\n"))}`, ...(l.place ? [`LOCATION:${esc(`${name}, ${l.place}`)}`] : []), `URL:${url}`, "TRANSP:TRANSPARENT", ...(day ? ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(w.day.replace("{s}", name))}`, "TRIGGER:PT9H", "END:VALARM"] : []), "END:VEVENT"];
  return [...head, ...event, "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
