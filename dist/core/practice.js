import { Arcade } from './arcade.js';
import { KINDS } from './kinds.js';
import { Gamer, Habits, LASTS, Player, WAYS, spell } from './player.js';
/**
 * Practice. She plays games made on the spot, many times faster than life, and changes one small habit at a time: press a
 * little sooner, turn more readily, go by what she measured instead of what she guesses. The changed player and the old one
 * get the very same fresh games. A change that did better has to do better a second time, on games neither has seen.
 * Only then it stays. Most changes do not.
 */
const SORTS = ['run', 'flap', 'pong', 'brick', 'snake', 'dodge', 'arena', 'lanes', 'catch', 'invade', 'shmup', 'hop', 'drop', 'aim', 'beat', 'timing', 'cross', 'maze', 'plat', 'road', 'rocks'], SECS = 24, TRY = 10, SURE = 24;
const mean = l => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length);
/** How much better, as a share of how good it was, and how sure that is. */
export function compare(was, now) { const m = mean(was), d = now.map((x, i) => x - was[i]), a = mean(d), s = Math.sqrt(mean(d.map(x => (x - a) ** 2)) / Math.max(1, d.length - 1)); return { gain: m > 0 ? a / m : 0, sure: s > 0 ? a / s : a > 0 ? 9 : a < 0 ? -9 : 0 }; }
export class Practice {
  static async load(state) { const [a, p] = await Promise.all([Arcade.load(), Player.load()]); return new Practice(a, p, state); }
  /** `state` is all there is to keep: the habits that stayed, and an honest count. */
  constructor(a, p, state) { Object.assign(this, { a, p }); this.s = { id: 'games', tuned: {}, best: {}, games: 0, lessons: 0, kept: 0, ms: 0, seed: Math.random() * 4e9 >>> 0, turn: 0, line: [[0, 100]], ...structuredClone(state ?? {}) }; }
  /** One game with these habits, from the first picture to the end. */
  play(kind, seed, habit) {
    const a = this.a; a.start(seed, KINDS.indexOf(kind)); const g = new Gamer(this.p, { uses: spell(a.scheme), kind }); g.habits = new Habits(habit); let keys = {}, i = 0, at = 0;
    while (at < SECS * 1000 && !a.over) { const o = g.act(a.picture(), at), next = g.steps(o); next.hit = o.taps.length || o.point; for (let n = i % 2 ? 2 : 1; n-- && !a.over;) a.tick(keys); at += 25; keys = next; i++; } this.s.games++; return LASTS.has(kind) ? a.secs : a.score;
  }
  #next() { return this.s.seed = (Math.imul(this.s.seed, 1664525) + 1013904223) >>> 0; }
  now(kind) { return { way: WAYS[kind]?.[0] ?? 'net', t: 0, turn: 0, ...this.s.tuned[kind] }; }
  /** One small change to a habit. */
  #change(kind) {
    const c = this.now(kind), r = () => this.#next() / 4294967296, step = l => l[r() * l.length | 0], what = [c.way !== 'ball' && c.way !== 'board' && c.way !== 'clear' && 't', c.way === 'net' && 'turn', (WAYS[kind]?.length ?? 1) > 1 && 'way'].filter(Boolean), w = step(what.length ? what : ['turn']);
    if (w === 'way') return { ...c, way: step(WAYS[kind].filter(x => x !== c.way)), t: 0, turn: 0 }; return w === 't' ? { ...c, t: Math.max(-10, Math.min(10, c.t + step([-3, -1.5, -.7, .7, 1.5, 3]))) } : { ...c, turn: Math.round(Math.max(-1.5, Math.min(2.1, c.turn + step([-.8, -.4, -.2, .2, .4, .8]))) * 100) / 100 };
  }
  /** One lesson. Returns what was tried and whether it stayed. `rest` lets a page breathe between games. */
  async lesson(rest) {
    const s = this.s, t0 = performance.now(), kind = SORTS[s.turn++ % SORTS.length], c = this.now(kind), next = this.#change(kind), round = async (n, was = [], now = []) => { for (let i = 0; i < n; i++) { const seed = this.#next(); was.push(this.play(kind, seed, c)); await rest?.(); now.push(this.play(kind, seed, next)); await rest?.(); } return compare(was, now); };
    let kept = false, r = await round(TRY), gain = 0; if (r.gain > .01 && r.sure > .8) { r = await round(SURE); kept = r.gain > .01 && r.sure > 1.7; gain = r.gain; } s.lessons++; if (kept) { s.kept++; s.tuned[kind] = next; s.best[kind] = (s.best[kind] ?? 1) * (1 + gain); }
    s.ms += performance.now() - t0; const line = Math.round(mean(SORTS.map(k => s.best[k] ?? 1)) * 1000) / 10; if (kept || s.games - s.line.at(-1)[0] > 400) { if (s.line.length > 2 && s.line.at(-1)[1] === line && s.line.at(-2)[1] === line) s.line.pop(); s.line.push([s.games, line]); if (s.line.length > 240) s.line = s.line.filter((_, i) => i % 2 === 0 || i > s.line.length - 20); } s.last = { kind, kept, gain }; return s.last;
  }
}
/** Practises for as long as you let it, next to whatever else is going on. `tell` hears about every lesson. */
export function practising({ state, tell, worker }) {
  let w = null, stop = false; const here = async () => { const p = await Practice.load(state); let t = performance.now(); const rest = async () => { if (performance.now() - t > 24) { await new Promise(ok => setTimeout(ok, 6)); t = performance.now(); } }; while (!stop) { await p.lesson(rest); tell(p.s); } };
  try { w = worker(); w.onmessage = ({ data }) => { if (data.up) { w.up = true; return; } if (!stop) tell(data.s); }; w.onerror = e => { e.preventDefault?.(); w.terminate(); if (!w.up && !stop) here(); }; w.postMessage({ state }); } catch { here(); }
  return () => { stop = true; w?.terminate(); };
}
