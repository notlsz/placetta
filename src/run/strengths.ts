/* What each store is best at, where it is behind, and who could show whom. A store is only ever held against its own sisters, on
   things that can be counted, and a number made of a few days is pulled towards the middle: nobody is called slow for a bad
   Tuesday. What comes out is never a ranking of people. For a person it says what they are good at, which anybody may see, and
   what to practice next, which is between them and whoever they work for; who stays and who goes is a question this doesn't
   answer and says so (docs/RUN.md, "What it won't do"). Pure (scripts/run-test.ts). */

/** Something that can be counted in every store. `up`: more is better. `worth`: what one of it is worth a week, in dollars, for a
 *  store that size, when that is known. */
export type Measure = { id: string; up: boolean; /** the spread of a single day, to know how much a few days can say */ noise: number };
export type Mark = { store: string; measure: string; value: number; /** how many days it is made of */ days: number };
export type Standing = { store: string; measure: string; value: number; typical: number; /** in spreads of the chain: +1 is clearly better than most */ z: number };

/** Every store on every measure, against the chain's middle. */
export function standings(marks: Mark[], measures: Measure[]): Standing[] {
  return measures.flatMap(m => {
    const mine = marks.filter(x => x.measure === m.id && x.days > 0); if (mine.length < 2) return []; const s = mine.map(x => x.value).sort((a, b) => a - b), typical = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2, spread = Math.max(Math.sqrt(mine.reduce((a, x) => a + (x.value - typical) ** 2, 0) / mine.length), m.noise / 6, 1e-6);
    // what a few days can't know: chance alone, against how far apart the stores really are
    return mine.map(x => { const sure = spread ** 2 / (spread ** 2 + m.noise ** 2 / x.days), v = typical + (x.value - typical) * sure; return { store: x.store, measure: m.id, value: x.value, typical, z: (v - typical) / spread * (m.up ? 1 : -1) }; });
  });
}
export const bestOf = (st: Standing[], store: string) => st.filter(x => x.store === store).sort((a, b) => b.z - a.z)[0];
export const behindOf = (st: Standing[], store: string) => st.filter(x => x.store === store).sort((a, b) => a.z - b.z)[0];

/** Somebody on a crew, and how they do at each place: seconds for one, or the share they get right. Measured at work or at practice. */
export type Hand = { id: string; name: string; store: string; at: Record<string, { value: number; times: number }> };
export type Lesson = { from: string; to: string; measure: string; /** who goes */ who: string; /** how much better they are than that store's middle, as a share */ by: number };
/** Who could show whom. Somebody clearly good at it, from a store that is good at it and isn't left without anybody who is; sent
 *  to the store furthest behind. One visit a store, nobody twice. `skill`: which place a measure is made at. */
export function lessons(st: Standing[], hands: Hand[], skill: Record<string, { at: string; up: boolean }>): Lesson[] {
  const out: Lesson[] = [], used = new Set<string>(), behind = [...new Set(st.map(x => x.store))].map(s => st.filter(x => x.store === s && skill[x.measure]).sort((a, b) => a.z - b.z)[0]).filter(x => x && x.z < -.6).sort((a, b) => a.z - b.z);
  for (const b of behind) {
    const k = skill[b.measure], good = (h: Hand) => h.at[k.at], val = (h: Hand) => good(h).value * (k.up ? 1 : -1), there = hands.filter(h => h.store === b.store && good(h)?.times >= 5), mid = there.map(h => good(h).value).sort((x, y) => x - y)[Math.floor(there.length / 2)];
    const can = hands.filter(h => h.store !== b.store && !used.has(h.id) && good(h)?.times >= 10 && (st.find(x => x.store === h.store && x.measure === b.measure)?.z ?? -1) > .2 && hands.filter(o => o.store === h.store && o.id !== h.id && good(o)?.times >= 5 && val(o) >= val(h) - Math.abs(val(h)) * .15).length > 0).sort((x, y) => val(y) - val(x))[0]; if (!can) continue;
    const v = good(can).value, by = mid ? Math.abs(v - mid) / mid : 0; if (by < .08 || (k.up ? v <= mid : v >= mid)) continue; used.add(can.id); out.push({ from: can.store, to: b.store, measure: b.measure, who: can.id, by });
  } return out;
}
