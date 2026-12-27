import WASM from './net.wasm.js';

/**
 * A small network that learns a game by watching you play it. Pictures in, keys and mouse out.
 *
 * It is the same idea as the big ones: a few layers that look for shapes and movement, then a layer that decides.
 * It is small enough to learn from a few minutes of play on an ordinary computer, and to think in about a millisecond.
 */
export const SIZE = 80, BINS = 24, PX = SIZE * SIZE * 3;
/** How long ago the two older pictures are, in milliseconds. */
const AGO = [100, 250];
/** It learns what you will do this many milliseconds after a picture, and then does it that much later. */
const LEAD = 100;
const SHAPE = [[8, 4, 16], [4, 2, 32], [3, 1, 32]], WIDE = 160, C = 5;
let ready; const load = () => ready ??= (async () => { const s = atob(WASM), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new WebAssembly.Module(b); })();
/** Repeatable randomness, so the same practice gives the same player. */
const dice = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sig = z => 1 / (1 + Math.exp(-z));

export class Net {
  static async make({ keys = [], mouse = false, drags = false, seed = 7 } = {}) { const n = new Net(); n.x = (await WebAssembly.instantiate(await load(), {})).exports; Object.assign(n, { keys, mouse, drags, seed, step: 0, bar: keys.map(() => .5) }); n.#build(); return n; }
  #room(n) { const p = this.x.room(n); if (!p) throw new Error('Not enough memory to learn here.'); return p; }
  #f(p, n) { return new Float32Array(this.x.memory.buffer, p, n); }
  #build() {
    const r = dice(this.seed), gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); this.params = [];
    const param = (n, sd) => { n = Math.ceil(n / 4) * 4; const p = { n, w: this.#room(n), g: this.#room(n), m: this.#room(n), v: this.#room(n) }; const w = this.#f(p.w, n); for (let i = 0; i < n; i++) w[i] = sd ? gauss() * sd : 0; this.params.push(p); return p; };
    this.in = this.#room(SIZE * SIZE * C); this.now = this.#room(SIZE * SIZE); this.pa = this.#room(SIZE * SIZE); this.pb = this.#room(SIZE * SIZE); this.layers = []; let h = SIZE, c = C, at = this.in;
    for (const [s, st, f] of SHAPE) { const o = (h - s) / st + 1 | 0, l = { h, c, s, st, f, o, x: at, k: param(s * s * c * f, Math.sqrt(2 / (s * s * c))), b: param(f, 0), y: this.#room(o * o * f), d: this.#room(o * o * f) }; this.layers.push(l); at = l.y; h = o; c = f; }
    this.flat = h * h * c; this.outs = this.keys.length + (this.mouse ? BINS * 2 + 1 : 0); this.wide = { k: param(this.flat * WIDE, Math.sqrt(2 / this.flat)), b: param(WIDE, 0), y: this.#room(WIDE), d: this.#room(WIDE) }; this.top = { k: param(WIDE * this.outs, .01), b: param(this.outs, 0), y: this.#room(this.outs), d: this.#room(this.outs) };
  }
  /** How many numbers it is made of. */
  get size() { return this.params.reduce((a, p) => a + p.n, 0); }
  #forward() { const { x: X, wide: w, top: t } = this; for (const l of this.layers) X.conv(l.x, l.h, l.h, l.c, l.k.w, l.b.w, l.s, l.st, l.f, l.y); X.dense(this.layers.at(-1).y, this.flat, w.k.w, w.b.w, WIDE, 1, w.y); X.dense(w.y, WIDE, t.k.w, t.b.w, this.outs, 0, t.y); return this.#f(t.y, this.outs); }
  #back() { const { x: X, wide: w, top: t, layers: L } = this; X.dense_back(w.y, WIDE, t.k.w, this.outs, 0, t.y, t.d, t.k.g, t.b.g, w.d); X.dense_back(L.at(-1).y, this.flat, w.k.w, WIDE, 1, w.y, w.d, w.k.g, w.b.g, L.at(-1).d); for (let i = L.length - 1; i >= 0; i--) { const l = L[i]; X.conv_back(l.x, l.h, l.h, l.c, l.k.w, l.s, l.st, l.f, l.y, l.d, l.k.g, l.b.g, i ? L[i - 1].d : 0); } }
  #see(now, a, b, sx = 0, sy = 0, gain = 1, flip = 0) { const u = new Uint8Array(this.x.memory.buffer); u.set(now, this.now); u.set(a, this.pa); u.set(b, this.pb); this.x.look(this.now, this.pa, this.pb, SIZE, sx, sy, flip, gain, this.in); }
  /** One moment: the picture now and the two before it. Says what it would press, and how sure it is. */
  think(now, a, b) { this.#see(now, a, b); const y = this.#forward(), k = this.keys.length, sure = Array.from({ length: k }, (_, i) => sig(y[i])), o = { keys: this.keys.filter((_, i) => sure[i] > this.bar[i]), sure }; if (this.mouse) { const pos = from => { let m = -1e9, at = 0; for (let i = 0; i < BINS; i++) if (y[from + i] > m) { m = y[from + i]; at = i; } let s = 0, w = 0; for (let i = Math.max(0, at - 1); i <= Math.min(BINS - 1, at + 1); i++) { const e = Math.exp(y[from + i] - m); s += e * (i + .5) / BINS; w += e; } return s / w; }; o.mouse = { x: pos(k), y: pos(k + BINS), down: sig(y[k + 2 * BINS]) > (this.click ?? .5) }; } return o; }

  /**
   * Learns from recorded play. `clip` holds small pictures, when each was taken, and what was held down.
   * It shows itself every moment several times, nudged a little each time so it learns the game and not the exact
   * pixels. Two times out of three it is not told what just moved: otherwise it learns to repeat itself instead of to look.
   */
  async learn(clip, { passes = Math.min(40, Math.max(8, Math.round(86000 / clip.n))), batch = 32, lr = 1e-3, onStep, signal, patience } = {}) {
    const k = this.keys.length, N = clip.n, past = pasts(clip), r = dice(this.seed + this.step + 1), on = new Float32Array(k); for (let i = 0; i < N; i++) for (let j = 0; j < k; j++) on[j] += clip.keys[i] >> j & 1; const lift = Array.from(on, n => Math.min(6, Math.max(1, Math.sqrt((N - n) / Math.max(1, n))))), clicks = clip.down.reduce((a, b) => a + b, 0), liftC = Math.min(6, Math.max(1, Math.sqrt((N - clicks) / Math.max(1, clicks))));
    // The last stretch is kept back. It is only used to check what was really learned.
    const cut = Math.floor(N * .9), train = [], held = []; for (let i = 0; i < N; i++) (i < cut ? train : held).push(i); const swap = this.mouse || this.noflip ? null : mirror(this.keys), total = Math.ceil(train.length / batch) * passes, end = performance.now() + (patience ?? 1e12); let seen = 0, loss = 0, n = 0, last = performance.now();
    for (let p = 0; p < passes; p++) {
      for (let i = train.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [train[i], train[j]] = [train[j], train[i]]; }
      for (let s = 0; s < train.length; s += batch) {
        if (signal?.aborted || performance.now() > end) { p = passes; break; } const g = Math.min(batch, train.length - s);
        for (let q = 0; q < g; q++) { const i = train[s + q]; const blind = r() < (this.blind ?? .65), flip = swap && r() < .5 ? 1 : 0; this.#see(pic(clip, i), pic(clip, blind ? i : past[i * 2]), pic(clip, blind ? i : past[i * 2 + 1]), (r() * 5 | 0) - 2, (r() * 5 | 0) - 2, .85 + r() * .3, flip); const y = this.#forward(), d = this.#f(this.top.d, this.outs); loss += this.#error(clip, i, y, d, lift, liftC, g, flip ? swap : null); n++; this.#back(); }
        this.step++; const warm = Math.min(1, this.step / 30), cool = .5 * (1 + Math.cos(Math.PI * Math.min(1, seen / total))) * .95 + .05, c1 = 1 - .9 ** this.step, c2 = 1 - .999 ** this.step; for (const w of this.params) this.x.adam(w.w, w.g, w.m, w.v, w.n, lr * warm * cool, c1, c2, 1e-3); seen++;
        if (performance.now() - last > 120) { onStep?.({ done: seen / total, loss: loss / n }); loss = 0; n = 0; last = performance.now(); await new Promise(x => setTimeout(x, 0)); }
      }

    }
    const list = held.length > 40 ? held : train.slice(0, 600); this.#tune(clip, list, past); const score = this.check(clip, list, past); onStep?.({ done: 1, score }); return score;
  }
  #error(clip, i, y, d, lift, liftC, g, swap) {
    const k = this.keys.length; let e = 0; for (let j = 0; j < k; j++) { const t = clip.keys[i] >> (swap ? swap[j] : j) & 1, p = sig(y[j]), w = (t ? lift[j] : 1) * (clip.turn[i] ? this.turn ?? 3 : 1); d[j] = (p - t) * w / g; e -= w * Math.log((t ? p : 1 - p) + 1e-7); }
    if (this.mouse) { for (const [from, v] of [[k, clip.mx[i]], [k + BINS, clip.my[i]]]) { let m = -1e9, z = 0; for (let b = 0; b < BINS; b++) m = Math.max(m, y[from + b]); for (let b = 0; b < BINS; b++) z += Math.exp(y[from + b] - m); const c = Math.min(BINS - .5, Math.max(-.5, v * BINS - .5)), lo = Math.floor(c), f = c - lo; for (let b = 0; b < BINS; b++) { const p = Math.exp(y[from + b] - m) / z, t = b === Math.max(0, lo) ? lo < 0 ? 1 : 1 - f : b === Math.min(BINS - 1, lo + 1) && lo + 1 < BINS ? f : 0; d[from + b] = (p - t) * .5 / g; if (t) e -= .5 * t * Math.log(p + 1e-7); } } const t = clip.down[i], p = sig(y[k + 2 * BINS]), w = t ? liftC : 1; d[k + 2 * BINS] = (p - t) * w / g; e -= w * Math.log((t ? p : 1 - p) + 1e-7); }
    return e;
  }
  /** Picks, for each key, how sure is sure enough: the point where it presses about as often as you did. */
  #tune(clip, list, past) { const k = this.keys.length, all = Array.from({ length: k + 1 }, () => []); for (const i of list) { this.#see(pic(clip, i), pic(clip, past[i * 2]), pic(clip, past[i * 2 + 1])); const y = this.#forward(); for (let j = 0; j < k; j++) all[j].push([sig(y[j]), clip.keys[i] >> j & 1]); if (this.mouse) all[k].push([sig(y[k + 2 * BINS]), clip.down[i]]); } const pick = a => { let best = .5, top = -1; for (let t = .15; t < .9; t += .05) { let tp = 0, fp = 0, fn = 0; for (const [p, y] of a) { if (p > t) y ? tp++ : fp++; else if (y) fn++; } const f = 2 * tp / (2 * tp + fp + fn || 1); if (f > top + 1e-3) { top = f; best = t; } } return top > 0 ? best : .5; }; this.bar = all.slice(0, k).map(pick); if (this.mouse) this.click = pick(all[k]); }
  /** How often it would have done what you did, on moments it never practised. */
  check(clip, list, past = pasts(clip)) { const k = this.keys.length; let tp = 0, fp = 0, fn = 0, dist = 0; for (const i of list) { const o = this.think(pic(clip, i), pic(clip, past[i * 2]), pic(clip, past[i * 2 + 1])); this.keys.forEach((key, j) => { const t = clip.keys[i] >> j & 1, p = o.keys.includes(key); if (p && t) tp++; else if (p) fp++; else if (t) fn++; }); if (this.mouse) dist += Math.hypot(o.mouse.x - clip.mx[i], o.mouse.y - clip.my[i]); } return { same: k ? 2 * tp / (2 * tp + fp + fn || 1) : null, off: this.mouse ? dist / list.length : null }; }

  /** To a file and back. About 550 KB. */
  save() { const out = new Float32Array(this.params.reduce((a, p) => a + p.n, 0)); let i = 0; for (const p of this.params) { out.set(this.#f(p.w, p.n), i); i += p.n; } const half = new Uint16Array(out.length); for (let j = 0; j < out.length; j++) half[j] = toHalf(out[j]); return { meg: 'net', v: 1, keys: this.keys, mouse: this.mouse, drags: this.drags, bar: this.bar, click: this.click, step: this.step, w: b64(new Uint8Array(half.buffer)) }; }
  static async load(o) { if ((o?.meg ?? o?.fourhands) !== 'net' || o.v !== 1) throw new Error('That is not a Meg player.'); const n = await Net.make({ keys: o.keys.map(String).slice(0, 16), mouse: !!o.mouse, drags: !!o.drags }), h = new Uint16Array(bytes(o.w).buffer); if (h.length !== n.size) throw new Error('That player does not fit this version.'); let i = 0; for (const p of n.params) { const w = n.#f(p.w, p.n); for (let j = 0; j < p.n; j++) w[j] = fromHalf(h[i++]); } n.bar = o.bar; n.click = o.click; n.step = o.step ?? 0; return n; }
}
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
const toHalf = v => { f32[0] = v; const x = u32[0], s = x >>> 16 & 0x8000, e = (x >>> 23 & 255) - 112, m = x & 0x7fffff; return e <= 0 ? e < -10 ? s : s | (m | 0x800000) >>> 14 - e : e >= 31 ? s | 0x7bff : s | e << 10 | m >>> 13; };
const fromHalf = h => { const s = h & 0x8000 ? -1 : 1, e = h >> 10 & 31, m = h & 1023; return e ? s * 2 ** (e - 15) * (1 + m / 1024) : s * m * 2 ** -24; };
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, bytes = s => { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b; };

/** Left in the mirror is right. Worth a second lesson for free, when the keys come in pairs. */
const PAIRS = [['ArrowLeft', 'ArrowRight'], ['KeyA', 'KeyD'], ['KeyQ', 'KeyE']], mirror = keys => { const m = keys.map((k, i) => { const p = PAIRS.find(p => p.includes(k)); return p ? keys.indexOf(p[1 - p.indexOf(k)]) : i; }); return m.includes(-1) || m.every((v, i) => v === i) ? null : m; };
const pic = (c, i) => c.frames.subarray(i * PX, i * PX + PX);
/** For every moment, which earlier pictures are closest to a tenth and a quarter of a second ago. A clip can be several rounds, so never looks across a gap. */
function pasts(c) { const o = new Uint32Array(c.n * 2); for (let q = 0; q < 2; q++) for (let i = 0, j = 0; i < c.n; i++) { if (i && (c.at[i] < c.at[i - 1] || c.at[i] - c.at[i - 1] > 500)) j = i; while (j < i && Math.abs(c.at[i] - AGO[q] - c.at[j + 1]) <= Math.abs(c.at[i] - AGO[q] - c.at[j])) j++; o[i * 2 + q] = j; } return o; }
/** Its short memory while playing: the last third of a second. */
export class Eye { #r = []; clear() { this.#r = []; } see(small, at) { const r = this.#r; if (r.length && at < r.at(-1).at) r.length = 0; r.push({ small, at }); while (r.length > 2 && at - r[1].at > AGO[1]) r.shift(); const old = d => r.reduce((a, b) => Math.abs(b.at - at + d) <= Math.abs(a.at - at + d) ? b : a).small; return [small, old(AGO[0]), old(AGO[1])]; } }
/**
 * A trained network at the controls. Presses the way a person does: a click goes down and comes up again, and a new
 * place gets a new click. Steering is smoothed a little, jumping to a target is not.
 */
export class Player {
  constructor(net) { this.net = net; this.eye = new Eye(); this.reset(); }
  reset() { this.eye.clear(); this.q = []; this.p = null; this.down = null; this.up = -1e9; }
  act(small, at) {
    const o = this.net.think(...this.eye.see(small, at)), q = this.q; if (q.length && at < q.at(-1).at) q.length = 0; q.push({ at, keys: o.keys }); while (q.length > 1 && q[1].at <= at - (this.net.wait ?? LEAD) + 12) q.shift(); if (q[0].at <= at - (this.net.wait ?? LEAD) + 12) o.keys = q[0].keys; else o.keys = []; if (!o.mouse) return o; const m = o.mouse, p = this.p, far = !p || Math.hypot(m.x - p.x, m.y - p.y) > .06; this.p = far ? { x: m.x, y: m.y } : { x: p.x + (m.x - p.x) * .5, y: p.y + (m.y - p.y) * .5 }; let down = m.down;
    if (!this.net.drags) { if (this.down) { if (far || at - this.down > 60) { this.down = null; this.up = at; down = false; } else down = true; } else if (down && at - this.up > 70) this.down = at; else down = false; }
    return { ...o, mouse: { ...this.p, down } };
  }
}
/** RGBA from a canvas to the RGB the network reads. */
export const rgb = (d, out = new Uint8Array(PX)) => { for (let i = 0, j = 0; j < PX; i += 4) { out[j++] = d[i]; out[j++] = d[i + 1]; out[j++] = d[i + 2]; } return out; };

/** Records somebody playing: small pictures, keys and mouse, about twenty times a second. */
export class Tape {
  constructor(max = 6000) { this.max = max; this.clear(); }
  clear() { this.n = 0; this.size = 256; this.f = new Uint8Array(this.size * PX); this.at = []; this.held = []; this.mouse = []; this.names = []; this.presses = {}; this.was = []; }
  /** `held` is every key that was down at any time since the last picture, so a quick tap is never missed. */
  add(small, at, held = [], mouse = null) { if (this.n >= this.max) return false; if (this.n === this.size) { const f = new Uint8Array(Math.min(this.max, this.size * 2) * PX); f.set(this.f); this.f = f; this.size = f.length / PX; } this.f.set(small, this.n * PX); this.at.push(at); for (const k of held) { if (!this.names.includes(k)) this.names.push(k); if (!this.was.includes(k)) this.presses[k] = (this.presses[k] ?? 0) + 1; } this.was = [...held]; this.held.push(this.was); this.mouse.push(mouse); this.n++; return true; }
  /** What was used enough to learn: keys pressed at least three times, and the mouse if it moved around or clicked. */
  get uses() { const keys = this.names.filter(k => this.presses[k] > 2).sort((a, b) => this.presses[b] - this.presses[a]).slice(0, 12).sort(), m = this.mouse.filter(Boolean), sd = f => { const a = m.reduce((s, p) => s + p[f], 0) / m.length; return Math.sqrt(m.reduce((s, p) => s + (p[f] - a) ** 2, 0) / m.length); }; let clicks = 0; m.forEach((p, i) => { if (p.down && !m[i - 1]?.down) clicks++; }); let far = 0, from = null; m.forEach((p, i) => { if (!p.down) from = null; else if (!from) from = p; else if (!from.far && Math.hypot(p.x - from.x, p.y - from.y) > .05) { far++; from = { ...from, far: 1 }; } }); return { keys, drags: far > clicks * .3, mouse: m.length > this.n / 2 && (Math.max(sd('x'), sd('y')) > .05 && (clicks > 2 || !keys.length)) }; }
  /**
   * What the picture is paired with matters more than anything else. Keys are paired with what you did a moment AFTER
   * the picture: a picture taken while a key is down often shows that it is down, and then all it learns is to copy
   * itself. The moments where you changed what you were doing count most. The pointer is paired with where you were
   * heading: your next click if there is one soon, otherwise a moment ahead.
   */
  clip(keys = this.uses.keys) {
    const n = this.n, now = new Uint16Array(n), c = { n, frames: this.f.slice(0, n * PX), at: Float64Array.from(this.at), keys: new Uint16Array(n), turn: new Uint8Array(n), mx: new Float32Array(n), my: new Float32Array(n), down: new Uint8Array(n) }, x = new Float32Array(n), y = new Float32Array(n), d = new Uint8Array(n);
    for (let i = 0; i < n; i++) { for (const k of this.held[i]) { const j = keys.indexOf(k); if (j >= 0) now[i] |= 1 << j; } const m = this.mouse[i]; x[i] = m?.x ?? x[i - 1] ?? .5; y[i] = m?.y ?? y[i - 1] ?? .5; d[i] = m?.down ? 1 : 0; }
    for (let i = n - 1, hit = -1, a = n - 1, b = n - 1; i >= 0; i--) { while (a > i && c.at[a - 1] - c.at[i] >= LEAD - 10) a--; while (b > i && c.at[b] - c.at[i] > 130) b--; const j = Math.max(i, a); c.keys[i] = now[j]; c.turn[i] = now[j] !== now[i] ? 1 : 0; c.down[i] = d[j]; if (d[i] && !d[i - 1]) hit = i; const g = hit >= 0 && c.at[hit] - c.at[i] < 900 ? hit : b; c.mx[i] = x[g]; c.my[i] = y[g]; }
    return c;
  }
}
