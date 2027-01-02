/* The shopfront, without its drawing: where things are in the photograph of it, who walks where, and what is left on a shelf at
   any minute of the day. Every number here comes from scripts/art/run/front.py, which wrote them beside the pictures; all of it
   is held inside its picture whatever it is given. Pure (scripts/run-test.ts). */
import type { Plan } from "./bake";
import { dice } from "./look";
import { kindOf } from "../line/crowd";

/** Fractions of the picture, which is 1760 by 1094. */
export const PIC = { w: 1760, h: 1094, ratio: 1094 / 1760, slope: [[.18214, .26443], [.91786, .26443], [.94631, .36776], [.1605, .36776]], lip: [[.1605, .36776], [.94631, .36776], [.94631, .42913], [.1605, .42913]], glass: { x0: .5086, y0: .38562, x1: .89864, y1: .75934 }, shelves: [.75597, .62659, .49948], door: { x0: .28429, y0: .41611, x1: .42429, y1: .92173 }, pane: { x0: .3025, y0: .44, x1: .4065, y1: .712 }, sign: { x0: .18214, y0: .11275, x1: .91786, y1: .22306 }, lamps: [[.3312, .088], [.7689, .088]], ground: .94392, pave: .9225, metre: .15137 } as const;
export const clamp = (v: number, a = 0, b = 1) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a);

/** Where the picture stands on a page `W` by `H`: always on the ground, its right edge on the page's, never so large that the sign
 *  leaves it. `share`: how much of the page it may take, where words stand beside it. On a phone it is the door and the window that matter, so it is drawn wider than the page. */
export function place(W: number, H: number, share?: number): { x: number; y: number; w: number; h: number } { const tall = H * .985 / PIC.ratio, w = W < 720 ? Math.min(W * 1.165, tall) : Math.min(W * (share ?? (W < 1100 ? .86 : .64)), tall, 1500); return { x: W - w, y: H - w * PIC.ratio, w, h: w * PIC.ratio }; }

/** How dark it is, 0 at noon and 1 at night, by the hour. */
export const dark = (hour: number) => { const s = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); }; return clamp(Math.max(1 - s((hour - 5.2) / 2.2), s((hour - 16.6) / 3.2))); };

/** What is on the shelf of one thing at an hour, 0 to 1 of the most there ever is. `sells`: its share of the day by the hour. */
export function shelfAt(p: Plan, sells: number[], hour: number): number {
  const most = Math.max(1, ...p.bakes.map(b => b.upTo)); let left = 0; for (const [i, b] of p.bakes.entries()) { if (hour < b.at - .001) break; const end = Math.min(hour, p.bakes[i + 1]?.at ?? 24); left = Math.max(left, b.upTo); for (let h = Math.floor(b.at); h < end; h++) left -= p.asked * (sells[h] ?? 0) * clamp(end - h) * 1; left = Math.max(0, left); } return clamp(left / most);
}

/* ------------------------------------------------------------------ who walks in */

export type Walker = { id: number; who: number; /** metres from the middle of the door, left is less */ x: number; /** metres nearer than the wall's own ground */ z: number; go: "in" | "stand" | "enter" | "out" | "turn"; /** seconds since that began */ t: number; pace: number; box: boolean; phase: number; /** how far inside the shop, 0 in the doorway and 1 out of sight */ deep: number };
export type Street = { all: Walker[]; next: number; wait: number; spare: number; roll: () => number; came: number; /** how far left the page goes, in metres */ left: number; in: number; lost: number };
export const street = (seed = 7): Street => ({ all: [], next: 1, wait: 0, spare: 0, roll: dice(seed), came: 1, left: -7, in: 0, lost: 0 });
/** The line stands this far apart, and no more than this many fit before people turn round. */
export const GAP = .6, FIRST = -.72, MOST = 8;
export type Flow = { /** how many come, a second */ come: number; /** how many the counter gets through, a second */ serve: number };
/** One step of the street. Somebody comes, walks to the end of the line or straight in, is let in as fast as the counter goes,
 *  and some come out again with a box. When the line is as long as it gets, the next one turns round. */
export function step(s: Street, f: Flow, dt: number): void {
  const d = clamp(dt, 0, .1), come = clamp(f.come, 0, 4), serve = clamp(f.serve, 0, 6); s.spare = Math.min(1, s.spare + serve * d); s.wait -= d * come;
  if (s.wait <= 0 && come > 0 && s.all.length < 46) { s.wait = -Math.log(1 - s.roll() * .92) * .75 + .2; s.all.push({ id: s.next++, who: kindOf(s.came++), x: s.left - .5 - s.roll() * .5, z: .14 + s.roll() * .1, go: "in", t: 0, pace: 1.35 + s.roll() * .4, box: false, phase: s.roll() * 6, deep: 0 }); }
  const line = s.all.filter(w => w.go === "in" || w.go === "stand").sort((a, b) => b.x - a.x);
  line.forEach((w, i) => {
    const spot = FIRST - GAP * i; w.t += d;
    if (i >= MOST && w.x > spot - 1.2) { w.go = "turn"; w.t = 0; s.lost++; return; }
    if (i === 0 && w.x >= FIRST - .25 && s.spare >= 1) { s.spare -= 1; w.go = "enter"; w.t = 0; s.in++; return; }
    if (w.x < spot - .02) { w.go = "in"; w.x = Math.min(spot, w.x + w.pace * d); } else if (w.go !== "stand") { w.go = "stand"; w.t = 0; }
  });
  for (const w of s.all) if (w.go === "enter") { w.t += d; w.x = Math.min(.02, w.x + w.pace * .9 * d); if (w.x >= -.06) w.deep = Math.min(1, w.deep + d / .5); } else if (w.go === "out" && w.deep > 0) { w.t += d; w.deep = Math.max(0, w.deep - d / .4); } else if (w.go === "out" || w.go === "turn") { w.t += d; w.z = Math.min(w.go === "out" ? .62 : .5, w.z + d * .7); w.x -= w.pace * .92 * d; }
  for (const w of [...s.all]) { if (w.go === "enter" && w.deep >= 1) { s.all.splice(s.all.indexOf(w), 1); if (s.roll() < .5) s.all.push({ ...w, id: s.next++, go: "out", t: 0, x: 0, z: .06, box: true, pace: 1.25 + s.roll() * .3 }); } else if ((w.go === "out" || w.go === "turn") && w.x < s.left - 1) s.all.splice(s.all.indexOf(w), 1); }
}
/** How solid somebody is: fading in through the door and out of it. */
export const seenAt = (w: Walker) => 1 - clamp((w.deep - .25) / .75);
