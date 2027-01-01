/* npm run test:steady: how many of the screen's pixels a machine is given (src/site/steady.ts), on machines made of numbers.
   What the founder saw (2026-12-30): one slow second while the page opened, and the picture was blurred from then on. */
import { Steady } from "../src/site/steady";
let good = 0, bad = 0; const ok = (c: boolean, m: string, more = "") => { if (c) good++; else { bad++; console.log(`FAIL ${m}${more ? `  -> ${more}` : ""}`); } };
/** Runs a machine for so many seconds: `ms` says how long a frame takes with this share of the pixels, at this moment. */
function run(ms: (k: number, t: number) => number, secs: number, screen = 1000 / 60, s = new Steady()): { s: Steady; seen: number[]; at: [number, number][] } { let t = 0; const seen: number[] = [], at: [number, number][] = []; while (t < secs) { const own = ms(s.k, t), shown = Math.max(screen, Math.ceil(own / screen - .02) * screen) / 1000; t += shown; if (s.tick(shown)) at.push([+t.toFixed(1), s.k]); seen.push(s.k); } return { s, seen, at }; }
const least = (l: number[]) => Math.min(...l);
{ const r = run(() => 7, 60); ok(least(r.seen) === 1, "a machine that keeps up is never given less", String(least(r.seen))); }
{ const r = run(() => 7, 60, 1000 / 120); ok(least(r.seen) === 1, "nor on a screen that shows 120 a second"); }
{ const r = run((_, t) => (t < .9 ? 140 : 7), 60); ok(least(r.seen) === 1, "a slow second while the page opens takes nothing away", JSON.stringify(r.at)); }
{ const r = run((_, t) => (t % 7 < .15 ? 90 : 9), 120); ok(least(r.seen) === 1, "nor does a stutter now and then", JSON.stringify(r.at)); }
{ const r = run((k) => 4 + 30 * k * k, 60); ok(r.s.k < 1 && 4 + 30 * r.s.k ** 2 <= 1000 / 60 + .4, "a machine the pixels are too many for is given fewer, until it keeps up", JSON.stringify(r.at)); ok(r.at.filter(([t]) => t > 25).length <= 4, "and isn't moved up and down for ever after", JSON.stringify(r.at)); }
{ const r = run((k) => 20 + 140 * k * k, 30); ok(r.s.k <= .5, "a very slow one soon has as few as it can", JSON.stringify(r.at)); }
{ const r = run(() => 33.3, 60); ok(r.s.k === 1 && r.seen.slice(-400).every((k) => k === 1), "a phone that shows 30 a second whatever it's given keeps all of them", JSON.stringify(r.at)); }
{ const r = run((k, t) => (t < 12 ? 4 + 30 * k * k : 4 + 6 * k * k), 90); ok(r.s.k === 1, "when there's time again, they all come back", JSON.stringify(r.at)); }
{ const s = new Steady(); for (let i = 0; i < 200; i++) s.tick(1 / 60); s.rest(); for (let i = 0; i < 18; i++) s.tick(.12); for (let i = 0; i < 60; i++) s.tick(1 / 60); ok(s.k === 1, "what happens just after a rest isn't counted"); s.tick(4); ok(s.k === 1, "nor is a tab that was away"); }
console.log(`test:steady: ${good} checks passed, ${bad} failed`); process.exit(bad ? 1 : 0);
