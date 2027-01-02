/* How many hands, where, and when. Guests come in clumps, so a counter that is exactly busy enough has a line out of the door:
   how many people it takes for nobody to wait longer than they should is the queue's own arithmetic (Erlang, 1917), not a
   percentage of sales. Worked out for each place in the shop and each hour, from how many are coming (forecast.ts) and how long
   each thing takes this crew (strengths.ts measures it). Pure (scripts/run-test.ts). */

/** One place somebody stands. `secs`: how long a guest takes there; `share`: how many of the guests pass it; `wait`: how long
 *  anybody should wait for it, in seconds, on average. */
export type Station = { id: string; secs: number; share: number; wait: number; least: number };

/** The chance of having to wait at all, with `c` people and `a` of them kept busy on average. */
export function erlangC(c: number, a: number): number { if (a >= c) return 1; let t = 1, s = 1; for (let k = 1; k < c; k++) { t *= a / k; s += t; } const top = t * a / c * (c / (c - a)); return top / (s + top); }
/** The average wait in seconds, when `guests` an hour come to `c` people who take `secs` each. */
export const waitOf = (guests: number, secs: number, c: number) => { const a = guests * secs / 3600; return !guests ? 0 : a >= c ? Infinity : erlangC(c, a) * secs / (c - a); };
/** The fewest people who keep that wait. */
export function needed(guests: number, s: Station): number { const g = guests * s.share; let c = Math.max(s.least, Math.ceil(g * s.secs / 3600 + 1e-9)); while (c < 200 && waitOf(g, s.secs, c) > s.wait) c++; return c; }
/** Every hour of a day: how many at each place. An hour nobody comes has the least. */
export const crewOf = (hours: number[], st: Station[]) => hours.map(h => Object.fromEntries(st.map(s => [s.id, h ? needed(h, s) : 0])) as Record<string, number>);

export type Shift = { from: number; to: number; /** when the meal is, on the hour or the half */ meal?: number };
/** Shifts that cover the hours: as few people as it takes, four to eight hours each, the long ones with a meal in the quietest
 *  half hour the law leaves. `mealBy`: California's first meal starts before the end of the fifth hour (Labor Code 512). */
export function shiftsOf(need: number[], o: { least?: number; most?: number; mealAfter?: number; mealBy?: number } = {}): Shift[] {
  const least = o.least ?? 4, most = o.most ?? 8, left = need.map(Math.ceil), out: Shift[] = [], last = left.length - 1 - [...left].reverse().findIndex(v => v > 0);
  for (let guard = 0; guard < 400 && left.some(v => v > 0); guard++) {
    const from = left.findIndex(v => v > 0); let to = from; while (to < left.length && left[to] > 0 && to - from < most) to++; if (to - from < least) to = Math.min(last + 1, from + least); const start = to - from < least ? Math.max(0, to - least) : from; for (let h = start; h < to; h++) left[h]--; out.push({ from: start, to });
  }
  return out.map(s => { if (s.to - s.from <= (o.mealAfter ?? 5)) return s; let best = s.from + 3, low = Infinity; for (let t = s.from + 2.5; t <= s.from + (o.mealBy ?? 5) - .5 && t <= s.to - 1.5; t += .5) { const v = need[Math.floor(t)] ?? 0; if (v < low) { low = v; best = t; } } return { ...s, meal: best }; });
}
