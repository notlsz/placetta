/* A guest's card: a scarf with one line a visit (docs/CARDS.md). What a card earns, and when, in one place: the server
   (supabase/functions/card) decides with it, and the guest's page (src/site/card.ts) and the owner's (src/run) say the same thing.
   Pure, and nothing here is ever chance: a prize somebody wins by buying is a lottery, which a store may not run
   (docs/LESSONS.md, 2027-01-01). Held by scripts/card-test.mjs. */
export type Kind = "had" | "gold" | "white";
/** One line: what they had, one the crew gave them because they felt like it (gold), or one for coming with somebody (white). */
export type Line = { k: Kind; /** which of the brand's things */ w?: string; /** the store's own day */ d: string; /** which of its stores */ s?: string };
/** How a brand's card works. `count`: something at these many lines, and round again. `week`: once a week, for what they have
 *  most. `season`: so many lines between two days, some of them of the season's own things. */
export type Plan = { way: "count" | "week" | "season"; at: number[]; /** what is given at each, in the owner's own words */ gives: string[]; /** for both, when somebody brings somebody */ bring?: string; /** on the day the first line is a year old, and a month after */ year?: string; from?: string; to?: string; of?: string[]; need?: number };
/** Something that is theirs now. `key` is given once and never again; `line` is where on the scarf it hangs, from 1. */
export type Due = { key: string; say: string; line: number };

const day = (d: string) => Date.parse(d + "T12:00:00Z"), iso = (t: number) => new Date(t).toISOString().slice(0, 10);
export const isDay = (d: unknown): d is string => typeof d === "string" && /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d) && iso(day(d)) === d;
/** The week a day is in, as ISO counts them: 2026-12-31 and 2027-01-01 are both in 2026-W53. */
export function weekOf(d: string): string { const t = day(d), wd = (new Date(t).getUTCDay() + 6) % 7, th = t + (3 - wd) * 864e5, y = new Date(th).getUTCFullYear(), n = Math.round((th - Date.UTC(y, 0, 4, 12)) / 864e5 + ((new Date(Date.UTC(y, 0, 4)).getUTCDay() + 6) % 7) - 3) / 7 + 1; return `${y}-w${String(Math.floor(n)).padStart(2, "0")}`; }
/** What they have had most, and how often: their usual. */
export function usual(lines: Line[]): string | null { const n = new Map<string, number>(); for (const l of lines) if (l.k === "had" && l.w) n.set(l.w, (n.get(l.w) ?? 0) + 1); let best: string | null = null, most = 0; for (const [w, c] of n) if (c > most) { best = w; most = c; } return best; }
const inSeason = (p: Plan, l: Line) => !!p.from && !!p.to && l.d >= p.from && l.d <= p.to;

/** Everything a card has earned and hasn't been given yet, the oldest first. Nothing earned ever runs out, but for a week's own. */
export function due(p: Plan, lines: Line[], given: readonly string[], today: string): Due[] {
  const had = new Set(given), out: Due[] = [], put = (key: string, say: string | undefined, line: number) => { if (say && !had.has(key)) out.push({ key, say, line }); }, n = lines.length; if (!n) return out;
  if (p.way === "count" && p.at.length) { const top = p.at[p.at.length - 1]; for (let r = 0; r * top < n; r++) p.at.forEach((a, i) => { const k = r * top + a; if (k <= n) put(String(k), p.gives[i] ?? p.gives[p.gives.length - 1], k); }); }
  if (p.way === "week") put(weekOf(today), p.gives[0], n);
  if (p.way === "season" && p.from) { const own = lines.filter(l => inSeason(p, l)), special = own.filter(l => l.w && p.of?.includes(l.w)).length, want = p.at[0] ?? 0; if (want && own.length >= want && special >= (p.of?.length ? p.need ?? 0 : 0)) put(`s${p.from}`, p.gives[0], n); }
  let w = 0; lines.forEach((l, i) => { if (l.k === "white") put(`f${++w}`, p.bring, i + 1); });
  const first = lines.find(l => isDay(l.d))?.d; if (first) { const y = Number(today.slice(0, 4)) - Number(first.slice(0, 4)), at = `${today.slice(0, 4)}${first.slice(4) === "-02-29" ? "-02-28" : first.slice(4)}`; if (y > 0 && today >= at && day(today) - day(at) <= 30 * 864e5) put(`y${y}`, p.year, n); }
  return out.sort((a, b) => a.line - b.line);
}
/** How many more lines until something, and what. Null where nothing waits on a number of lines. */
export function next(p: Plan, lines: Line[]): { left: number; say: string } | null {
  if (p.way === "count" && p.at.length) { const n = lines.length, top = p.at[p.at.length - 1], k = n % top, i = p.at.findIndex(a => a > k); return i < 0 ? { left: p.at[0], say: p.gives[0] ?? "" } : { left: p.at[i] - k, say: p.gives[i] ?? p.gives[p.gives.length - 1] ?? "" }; }
  if (p.way === "season") { const own = lines.filter(l => inSeason(p, l)), special = own.filter(l => l.w && p.of?.includes(l.w)).length, left = Math.max((p.at[0] ?? 0) - own.length, (p.of?.length ? p.need ?? 0 : 0) - special, 0); return left ? { left, say: p.gives[0] ?? "" } : null; }
  return null;
}
/** A plan as somebody typed it, made into one that can be kept: numbers that rise, words that are words, or null. */
export function planOf(x: unknown): Plan | null {
  const o = (x ?? {}) as Record<string, unknown>, way = o.way === "week" || o.way === "season" ? o.way : o.way === "count" ? "count" : null; if (!way) return null;
  const say = (v: unknown) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]|https?:\/\/|\bwww\./gi, " ").replace(/\s+/g, " ").trim().slice(0, 80), at = [...new Set((Array.isArray(o.at) ? o.at : []).map(Number).filter(n => Number.isInteger(n) && n > 0 && n <= 200))].sort((a, b) => a - b).slice(0, 5), gives = (Array.isArray(o.gives) ? o.gives : []).map(say).slice(0, 5);
  if (way === "week" ? !gives[0] : !at.length || gives.filter(Boolean).length < at.length) return null; const p: Plan = { way, at, gives: way === "week" ? gives.slice(0, 1) : gives.slice(0, at.length) }; if (say(o.bring)) p.bring = say(o.bring); if (say(o.year)) p.year = say(o.year);
  if (way === "season") { if (!isDay(o.from) || !isDay(o.to) || o.to <= o.from) return null; p.from = o.from; p.to = o.to; const of = (Array.isArray(o.of) ? o.of : []).map(String).filter(w => WARE.test(w)).slice(0, 12), need = Number(o.need); if (of.length && Number.isInteger(need) && need > 0 && need <= at[0]) { p.of = of; p.need = need; } }
  return p;
}
export const WARE = /^[a-z0-9_-]{1,40}$/i, CODE = /^[a-hjkmnp-z2-9]{7}$/, WHO = /^[0-9a-f]{32}$/;
/** Between two lines of one card: a visit, not a second tap. And so many in one day. */
export const GAP_MINUTES = 150, A_DAY = 3;
/** The ten animals: who a guest is, and the word of the day behind the counter. */
export const ANIMALS = ["bear", "rabbit", "cat", "fox", "frog", "penguin", "panda", "koala", "pig", "chick"] as const;
