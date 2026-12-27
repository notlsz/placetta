import * as X from './exact.js';
import { Player } from './player.js';
/**
 * A robot arm. It has three motors and a gripper, and nobody tells her "a bit to the left": she only gets one small picture, twenty times a
 * second, and says for each motor whether it should turn one way, the other way, or stand still. The network is the same as the one for
 * games. It practised on arms with other lengths, speeds and colours, thousands of them (train/ladder), so it has to look every time.
 */
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), M = Math, env = { sinf: X.sin, cosf: X.cos, tanf: X.tan, atanf: X.atan, expf: X.exp, logf: X.log, atan2f: X.atan2, hypotf: X.hypot, fmodf: (a, b) => a - b * M.trunc(a / b), remainderf: (a, b) => a - b * M.round(a / b) }; let mod;
export const JOBS = ['follow', 'press', 'push', 'lift']; const KIND = 0;
export class Robot {
  static async load() { mod ??= import('./robot.wasm.js').then(m => WebAssembly.compile(bytes(m.default))); const r = new Robot(); r.e = (await WebAssembly.instantiate(await mod, { env })).exports; return r; }
  begin(job, look = 1) { this.job = job; this.e.begin(JOBS.indexOf(job), look >>> 0); this.score = 0; return this; }
  /** One sixtieth of a second. Each motor gets -1, 0 or 1. Says whether something was finished just now. */
  tick({ a = 0, b = 0, c = 0, grip = 0 } = {}) { const done = !!this.e.tick(a, b, c, grip ? 1 : 0); if (done) this.score++; return done; }
  /** A finger moves the ball, the block (0) or the box (1). */
  place(i, x, y) { this.e.place(i, x, y); }
  hold(on) { this.e.hold(on ? 1 : 0); }
  picture() { return new Uint8ClampedArray(this.e.memory.buffer, this.e.show(), 288 * 288 * 4); }
  /** The same picture as small as she gets it. Call picture() first. */
  small() { return new Uint8Array(this.e.memory.buffer, this.e.small(), 96 * 96 * 3); }
  get scheme() { return this.e.scheme(); }
  pose() { const p = new Float32Array(this.e.memory.buffer, this.e.poses(), 48); return { base: [p[0], p[1]], len: [p[2], p[3], p[4]], a: [p[5], p[6], p[7]], grip: p[8], turn: p[9], floor: p[10], on: p[11] > 0, things: Array.from({ length: p[12] }, (_, i) => [...p.subarray(13 + i * 5, 18 + i * 5)]) }; }
  /** The answer an ordinary robot would calculate. Only for tests: she never sees it. */
  teacher() { const t = this.e.teacher(); return { a: (t & 3) - 1, b: (t >> 2 & 3) - 1, c: (t >> 4 & 3) - 1, grip: t >> 6 & 1 }; }
}
/** The network that looks and turns the motors. */
export class Arm {
  static async load(weights) { const a = new Arm(); a.p = await Player.load(weights ?? bytes((await import('./robot.data.js')).default)); return a; }
  fresh() { this.p.fresh(); return this; }
  /** One look, one answer: which way each motor turns now. */
  look(picture, scheme) { const { p } = this, o = p.out, r = p.look(picture, { scheme, kind: KIND, raw: true }), best = i => o[i + 1] >= o[i] && o[i + 1] >= o[i + 2] ? 0 : o[i] > o[i + 2] ? -1 : 1, m = { a: best(0), b: best(3), c: best(7), grip: scheme & 4 && o[6] > 0 ? 1 : 0, ms: r.ms, me: r.me, to: r.to }; p.did({ x: m.a, y: m.b, a: m.grip }); return m; }
}
