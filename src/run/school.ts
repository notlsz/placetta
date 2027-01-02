/* How anybody learns to do it the way the best store does. Nobody reads a binder: they do the thing, half a minute at a time, on
   their own phone, in their own language, and what they get wrong comes back sooner than what they get right. Five kinds of
   practice, each of them a game with the brand's own products in it. What is remembered for how long follows the boxes Sebastian
   Leitner drew in 1972; what is practiced before a shift is what that day will ask for. Pure (scripts/run-test.ts). */
import { plus, stamp } from "./forecast";
import { dice, seedOf } from "./look";

export type Game = "pack" | "spot" | "guest" | "first" | "keep";
/** Something everybody does the same way. `when`: the kind of day it matters most. */
export type Standard = { id: string; game: Game; at: string; when?: "busy" | "rain" | "hot" | "holiday" | "late" };
export const STANDARDS: Standard[] = [
  { id: "dozen", game: "pack", at: "box", when: "busy" }, { id: "gift", game: "pack", at: "box", when: "holiday" }, { id: "goesout", game: "spot", at: "oven" }, { id: "golden", game: "spot", at: "oven", when: "rain" },
  { id: "short", game: "guest", at: "counter" }, { id: "allergy", game: "guest", at: "counter" }, { id: "longline", game: "guest", at: "counter", when: "busy" }, { id: "soldout", game: "guest", at: "counter", when: "late" },
  { id: "rush", game: "first", at: "counter", when: "busy" }, { id: "close", game: "first", at: "oven", when: "late" }, { id: "cold", game: "keep", at: "oven", when: "hot" }, { id: "hot", game: "keep", at: "oven" },
];
/** How one person stands with one standard: which box it is in, when it was last done and how it went. */
export type Done = { id: string; box: number; on: string; times: number; right: number; best?: number };
/** Days until it comes back, by its box. */
export const AGAIN = [0, 1, 3, 7, 16, 40];
export const due = (d: Done) => plus(d.on, AGAIN[d.box] ?? 40);
/** After a go: right moves it a box up, wrong puts it back in the first. */
export function after(was: Done | undefined, id: string, right: boolean, on: string, secs?: number): Done { const b = was?.box ?? 0; return { id, on, times: (was?.times ?? 0) + 1, right: (was?.right ?? 0) + (right ? 1 : 0), box: right ? Math.min(5, was && was.on === on && b > 0 ? b : b + 1) : 1, ...(secs !== undefined && right ? { best: Math.min(was?.best ?? Infinity, secs) } : was?.best !== undefined ? { best: was.best } : {}) }; }
/** How much of a standard somebody still has in them today, 0 to 1: all of it the day it was done, half of it when it is due twice over. */
export function kept(d: Done | undefined, today: string): number { if (!d || !d.right) return 0; const gone = stamp(today) - stamp(d.on), lasts = Math.max(1, AGAIN[d.box] ?? 40) * 2; return Math.max(0, Math.min(1, .5 ** (gone / lasts))) * (d.box ? 1 : .4); }
/** How ready somebody is for a place in the shop: the middle of what they keep of everything done there. `of`: what there is to practice, where not all of it is. */
export const ready = (done: Done[], at: string, today: string, of: Standard[] = STANDARDS) => { const mine = of.filter(s => s.at === at); return mine.reduce((n, s) => n + kept(done.find(d => d.id === s.id), today), 0) / (mine.length || 1); };

export type Day = { busy: boolean; rain: boolean; hot: boolean; holiday: boolean; late: boolean };
/** What to practice before this shift: what they know least of, what the day will ask for, and not the same as everybody else. */
export function practice(who: string, done: Done[], at: string[], today: string, day: Day, n = 2): Standard[] {
  const r = dice(seedOf(`${who} ${today}`)); return STANDARDS.filter(s => at.includes(s.at)).map(s => { const d = done.find(x => x.id === s.id), k = kept(d, today), over = d ? Math.max(0, stamp(today) - stamp(due(d))) : 3; return { s, v: (1 - k) * 2 + Math.min(1, over / 5) + (s.when && day[s.when] ? 1.2 : 0) + (d ? 0 : .6) + r() * .15 }; }).sort((a, b) => b.v - a.v).filter((x, i, all) => all.findIndex(y => y.s.game === x.s.game) === i).slice(0, n).map(x => x.s);
}
