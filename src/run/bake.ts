/* What to make, and when. A tray too many goes in the bin; a tray too few is a guest who leaves without what they came for.
   Both cost money, and not the same: so each thing is made up to the point where one more would be as likely to cost as to
   earn (the newsvendor rule), from how many people are coming (forecast.ts), how many of them take one, and how far off that
   has been before. Then it is cut into bakes, because what is baked at two is fresher than what was baked at six, and because
   a later bake can be right: count the shelf, and fill it up to the number on the plan. Anybody can do that.
   With a till that says what has sold so far, that number moves with the day (`upTo`). Pure (scripts/run-test.ts). */
import { type Guess, plus, stamp, weekday } from "./forecast";

export type Item = {
  id: string;
  /** how many on a tray, or in a batch */ tray: number;
  /** what one sells for, and what one costs to make (ingredients and the hands that shape it) */ price: number; cost: number;
  /** what one left over at closing is still worth: day-old bags, staff meal. 0 when it is thrown away */ left?: number;
  /** the hours it can come out of the oven, first one before opening */ bakes: number[];
};
/** What was sold of everything on one day, and when, if the till says: 24 counts an item. */
export type Sold = { date: string; n: number; items: Record<string, number>; hours?: Record<string, number[]> };
export type Bake = { /** ready by this hour */ at: number; /** how many should be on the shelf then, what is left and what is new together */ upTo: number; /** what that comes to if the day goes as we think */ trays: number; pieces: number };
export type Plan = { id: string; /** how many we think are asked for */ asked: number; /** how many to make in all */ make: number; bakes: Bake[]; /** how often it is meant to be enough */ sure: number };

/** How sure to be, from what one costs and what one earns: bread that costs little is made with room to spare, a cake isn't. */
export const sureOf = (i: Item) => { const miss = Math.max(0, i.price - i.cost), over = Math.max(.01, i.cost - (i.left ?? 0)); return Math.max(.5, Math.min(.97, miss / (miss + over))); };
/** The standard normal, backwards (Acklam), close enough for trays. */
export function z(p: number): number {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572], c = [-.007784894002430293, -.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [.007784695709041462, .3224671290700398, 2.445134137142996, 3.754408661907416];
  const t = (q: number) => (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); if (p < .02425) return t(Math.sqrt(-2 * Math.log(p))); if (p > .97575) return -t(Math.sqrt(-2 * Math.log(1 - p)));
  const q = p - .5, r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

/** How many of this one person takes on a day like that one, and how much that moves about: the last weeks, the same weekday most. */
export function takes(sold: Sold[], id: string, date: string): { each: number; spread: number } {
  const last = sold.reduce((m, d) => Math.max(m, stamp(d.date)), 0); let a = 0, b = 0, w = 0; const one: [number, number, number][] = [];
  for (const d of sold) { if (!d.n) continue; const age = last - stamp(d.date); if (age > 120) continue; const v = .5 ** (age / 21) * (weekday(d.date) === weekday(date) ? 3 : 1); a += v * (d.items[id] ?? 0); b += v * d.n; w += v; one.push([(d.items[id] ?? 0) / d.n, v, d.n]); }
  if (!b) return { each: 0, spread: 1 }; const each = a / b; let s = 0; for (const [r, v] of one) s += v * (r - each) ** 2; return { each, spread: each ? Math.min(1, Math.sqrt(s / w) / each) : 1 };
}
/** Where in the day it sells: shares by the hour. Without a till that says, the people's own hours. */
export function when(sold: Sold[], id: string, date: string, people: number[]): number[] {
  const last = sold.reduce((m, d) => Math.max(m, stamp(d.date)), 0), t = people.reduce((a, b) => a + b, 0) || 1, out = people.map(p => p / t * 40); let sum = 40;
  for (const d of sold) { const h = d.hours?.[id]; if (!h || last - stamp(d.date) > 90) continue; const v = .5 ** ((last - stamp(d.date)) / 30) * (weekday(d.date) === weekday(date) ? 2 : 1); for (let i = 0; i < 24; i++) { out[i] = (out[i] ?? 0) + h[i] * v; sum += h[i] * v; } } return out.map(v => v / sum);
}

/** What is known of one thing before its day starts. */
export type Need = { asked: number; /** how much that may be off, as a share */ off: number; share: number[]; sure: number };
export function needOf(i: Item, g: Guess, sold: Sold[], people: number[]): Need {
  // what can be off: how many come, how many of those take one. Plain chance comes on top, in `level`
  const t = takes(sold, i.id, g.date), come = Math.log(Math.max(1, g.high) / Math.max(1, g.low)) / 2 / 1.4; return { asked: g.n * t.each, off: Math.sqrt(come ** 2 + t.spread ** 2 / 2), share: when(sold, i.id, g.date, people), sure: sureOf(i) };
}
const between = (n: Need, from: number, to: number) => n.asked * n.share.slice(from, to).reduce((a, b) => a + b, 0);
/** How many have to be on the shelf at `at` to last until `to`, and be right that often. */
const level = (n: Need, at: number, to: number, sure: number) => { const d = between(n, at, to); return Math.max(0, d + z(sure) * Math.sqrt((d * n.off) ** 2 + d)); };
/** How many should be on the shelf at this bake. Until the next one it costs nothing to have too many, so it is made to last;
 *  for the last one, what is left is thrown away. `soFar` is what has sold by now: a morning a fifth busier than we thought
 *  makes most of a fifth more afternoon. */
export function upTo(i: Item, n: Need, k: number, soFar?: number): number {
  const h = i.bakes, at = h[k], next = h[k + 1]; let m = n; if (k && soFar !== undefined) { const was = between(n, 0, at), pace = ((soFar + 6) / (was + 6)) ** .6; m = { ...n, asked: n.asked * Math.max(.5, Math.min(2, pace)), off: n.off * .7 }; }
  const whole = level(m, k ? at : 0, 24, n.sure); return Math.round(next === undefined ? whole : Math.min(whole, level(m, k ? at : 0, next, .96)));
}
export const traysFor = (i: Item, want: number, shelf: number) => Math.max(0, Math.ceil((want - shelf) / i.tray - .2));

/** One thing's day. */
export function planOne(i: Item, g: Guess, sold: Sold[], people: number[]): Plan {
  const n = needOf(i, g, sold, people), bakes: Bake[] = []; if (n.asked < .5) return { id: i.id, asked: Math.round(n.asked), make: 0, bakes, sure: n.sure }; let shelf = 0;
  i.bakes.forEach((at, k) => { const want = upTo(i, n, k), trays = traysFor(i, want, shelf); bakes.push({ at, upTo: want, trays, pieces: trays * i.tray }); shelf = Math.max(0, shelf + trays * i.tray - between(n, k ? at : 0, i.bakes[k + 1] ?? 24)); });
  return { id: i.id, asked: Math.round(n.asked), make: bakes.reduce((s, b) => s + b.pieces, 0), bakes, sure: n.sure };
}
export const plan = (items: Item[], g: Guess, sold: Sold[], people: number[]) => items.map(i => planOne(i, g, sold, people)).sort((a, b) => b.asked - a.asked);

/** What a plan would have cost on a day that has been: thrown away, and asked for but gone. `need` are the hours it was asked
 *  for; `live` moves each later bake with what had sold by then. */
export function outcome(i: Item, p: Plan, need: number[], live?: Need): { made: number; sold: number; left: number; missed: number; cost: number } {
  let shelf = 0, made = 0, sold = 0, missed = 0; for (let h = 0; h < 24; h++) { const k = p.bakes.findIndex(b => b.at === h); if (k >= 0) { const t = traysFor(i, live && k ? upTo(i, live, k, sold + missed) : p.bakes[k].upTo, shelf); shelf += t * i.tray; made += t * i.tray; } const n = need[h] ?? 0, got = Math.min(shelf, n); shelf -= got; sold += got; missed += n - got; }
  return { made, sold, left: shelf, missed, cost: shelf * (i.cost - (i.left ?? 0)) + missed * (i.price - i.cost) };
}
/** The way it is done without this: what sold on the same day last week, and a little over, all made before opening. */
export const byHabit = (i: Item, sold: Sold[], date: string, over = .1): Plan => { const d = sold.find(x => x.date === plus(date, -7)) ?? [...sold].reverse().find(x => x.date < date), q = Math.round((d?.items[i.id] ?? 0) * (1 + over)), trays = Math.ceil(q / i.tray); return { id: i.id, asked: q, make: trays * i.tray, sure: 0, bakes: [{ at: Math.min(...i.bakes), upTo: trays * i.tray, trays, pieces: trays * i.tray }] }; };
