/* The one thing worth doing in each store this week. Not a dashboard: a store has dozens of numbers and its lead has one
   morning. What is furthest behind its sisters is the thing, unless nothing is, and then the thing is to show the others. It is
   priced only where the price is arithmetic (what was thrown away costs what it cost; what ran out would have earned what it
   earns); a wait, a wrong order and a guest who doesn't come back are given as what they are. Pure (scripts/run-test.ts). */
import { dayAt } from "./day";
import type { Chain, Shop } from "./sample";
import { MADE_AT, MEASURES } from "./sample";
import { type Lesson, lessons, type Standing, standings } from "./strengths";

export type Note = { store: string; measure: string; show: boolean; value: number; typical: number; /** dollars a week, when it can be worked out */ week: number | null; /** the two hours it matters most */ from: number; to: number; lead: string };
export const standingsOf = (c: Chain): Standing[] => standings(c.shops.flatMap(s => s.marks), MEASURES);
export const lessonsOf = (c: Chain): Lesson[] => lessons(standingsOf(c), c.shops.flatMap(s => s.hands), MADE_AT);
/** What a store's baking costs in a week, and what it earns, from its last four. */
export function weekOf(c: Chain, s: Shop): { cost: number; margin: number; guests: number } { const d = s.days.slice(-28), w = c.wares.filter(x => x.shelf), sum = (f: (id: string) => number) => d.reduce((a, x) => a + w.reduce((b, y) => b + (x.items[y.id] ?? 0) * f(y.id), 0), 0) / 4, of = new Map(w.map(x => [x.id, x])); return { cost: sum(id => of.get(id)!.cost), margin: sum(id => of.get(id)!.price - of.get(id)!.cost), guests: d.reduce((a, x) => a + x.n, 0) / 4 }; }
export function noteOf(c: Chain, s: Shop, st: Standing[], date: string): Note {
  const mine = st.filter(x => x.store === s.id), worst = [...mine].sort((a, b) => a.z - b.z)[0], best = [...mine].sort((a, b) => b.z - a.z)[0], show = worst.z > -.75, k = show ? best : worst, w = weekOf(c, s), d = dayAt(c, s, date), over = k.value - k.typical, week = show ? null : k.measure === "waste" ? over / (1 - k.value) * w.cost : k.measure === "gone" ? over / (1 - k.value) * w.margin : null;
  const busy = d ? d.hours.map((v, h) => [v + (d.hours[h + 1] ?? 0), h] as const).sort((a, b) => b[0] - a[0])[0][1] : 9; return { store: s.id, measure: k.measure, show, value: k.value, typical: k.typical, week: week && week > 0 ? Math.round(week / 10) * 10 : null, from: busy, to: busy + 2, lead: s.hands[0].name };
}
