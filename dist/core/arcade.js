import * as X from './exact.js';
import { CELL, SIZE } from './kinds.js';
/** Games nobody has ever seen: new rules, new speeds, a new look, all from one number. Each is only a picture and a few keys. */
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)); let mod;
const M = Math, env = { sinf: X.sin, cosf: X.cos, tanf: X.tan, atanf: X.atan, expf: X.exp, logf: X.log, atan2f: X.atan2, hypotf: X.hypot, fmodf: (a, b) => a - b * M.trunc(a / b), remainderf: (a, b) => a - b * M.round(a / b) };
export class Arcade {
  static async load() { mod ??= import('./arcade.wasm.js').then(m => WebAssembly.compile(bytes(m.default))); const a = new Arcade(); a.e = (await WebAssembly.instantiate(await mod, { env })).exports; const b = a.e.memory.buffer; a.spots = new Float32Array(b, a.e.spot(), CELL * CELL); a.aimed = new Float32Array(b, a.e.aim(), 2); a.held = new Int8Array(b, a.e.held(), 15); return a; }
  /** The same number always makes the same game, so two can play the very same one and compare. */
  start(seed, kind = -1, style = 1) { this.e.game(kind, seed >>> 0, style); this.seed = seed; this.over = false; this.last = 0; return this; }
  get kind() { return this.e.family(); } get scheme() { return this.e.scheme(); } get secs() { return this.e.secs(); }
  get score() { return Math.max(0, Math.round(this.e.score())); }
  /** One sixtieth of a second with these keys held. x and y are -1, 0 or 1. */
  tick({ x = 0, y = 0, a = 0, aim, spots, poke } = {}) { if (aim) this.aimed.set(aim); if (spots) this.spots.set(spots); else { this.spots.fill(0); if (poke) this.spots[Math.min(23, poke[1] * CELL | 0) * CELL + Math.min(23, poke[0] * CELL | 0)] = 1; } this.over = !!this.e.tick(x, y, a ? 1 : 0); return this.over; }
  /** What anybody sees of it: 288 by 288 points, four bytes each. */
  picture() { return new Uint8ClampedArray(this.e.memory.buffer, this.e.show(), SIZE * SIZE * 4); }
  /** The answer of the teacher who may look behind the picture. Only for tests. */
  teacher() { const t = this.e.teacher(); return { x: (t & 3) - 1, y: (t >> 2 & 3) - 1, a: t >> 4 & 1, aim: [...this.aimed] }; }
}
