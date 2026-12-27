import { CELL, HA, HAIM, HTOUCH, HX, HY, KINDS, TUNED, exact, natural } from './kinds.js';
import { Board } from './board.js';
import { Ball, Dodger, Jumper } from './timing.js';
/**
 * One player for games it has never seen. It learned by playing thousands of made-up games (train/), and it never saw a
 * real one. A small picture goes in twenty times a second. Keys, a point or a touch come out a few milliseconds later.
 * It finds its own figure in the picture, remembers where it was, and looks at everything from there. If nobody says what
 * sort of game it is, it works that out by itself while it plays.
 */
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), N = CELL * CELL, soft = v => 1 / (1 + Math.exp(-v)); let mod, data;
/** Unpacks the weights: one byte each, and one scale for every output. */
export function unpack(into, b) { const d = new DataView(b.buffer, b.byteOffset, b.byteLength); let at = 0, o = 0; while (at < b.length) { const n = d.getInt32(at, true), m = d.getInt32(at + 4, true); at += 8; if (!m) { for (let i = 0; i < n; i++) into[o++] = d.getFloat32(at + i * 4, true); at += n * 4; continue; } const s = new Float32Array(m); for (let i = 0; i < m; i++) s[i] = d.getFloat32(at + i * 4, true); at += m * 4; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) into[o++] = d.getInt8(at++) * s[j]; at += -(n * m) & 3; } return o; }
export class Player {
  static async load(weights) {
    mod ??= import('./player.wasm.js').then(m => WebAssembly.compile(bytes(m.default))); const p = new Player(), e = p.e = (await WebAssembly.instantiate(await mod)).exports, b = e.memory.buffer, own = weights ?? (data ??= bytes((await import('./player.data.js')).default));
    if (unpack(new Float32Array(b, e.weights(), e.count()), own) !== e.count()) throw new Error('These weights belong to another version of the player.');
    const view = (at, n) => new Float32Array(b, at, n); Object.assign(p, { pic: new Uint8ClampedArray(b, e.picture(), 288 * 288 * 4), cond: view(e.cond(), 45), out: view(e.outs(), 10), maps: view(e.maps(), N * 4), here: view(e.me(), 2), to: view(e.to(), 3), kinds: view(e.kinds(), 24), spots: new Float32Array(N) }); return p.fresh();
  }
  /** Another game: whatever it remembers of the last one is gone. */
  fresh() { this.e.clear(); this.held = new Int8Array(15); this.belief = new Float32Array(24); this.seen = 0; return this; }
  /** Another round of the same game: it keeps what it found out about the game. */
  again() { this.e.clear(); this.held.fill(0); return this; }
  /** What sort of game it takes this for, and how sure it is. */
  get guess() { let k = 0, s = 0; for (let i = 0; i < 24; i++) { s += this.belief[i]; if (this.belief[i] > this.belief[k]) k = i; } const sure = s ? this.belief[k] / s : 0; return { kind: sure > .3 ? KINDS[k] ?? null : null, sure }; }
  /** The sorts it could be, most likely first, among those that can be played with these keys. What has exactly these keys comes before what it hardly believes in. */
  likely(scheme) { let s = 0; for (const v of this.belief) s += v; return KINDS.map((k, i) => [k, (s ? this.belief[i] / s : 0) + (exact(k, scheme) ? .01 : 0)]).filter(([k, p]) => p > .01 - 1e-9 && natural(k, scheme)).sort((a, b) => b[1] - a[1]).map(([k]) => k); }
  #tell(scheme, k) { const c = this.cond; c.fill(0); for (let i = 0; i < 15; i++) c[i] = this.held[i]; for (let i = 0; i < 6; i++) c[15 + i] = scheme >> i & 1; if (k >= 0) c[21 + k] = 1; }
  /**
   * One look. `picture` is 288 by 288 points with four bytes each. `scheme` says which keys there are, `kind` what sort of
   * game it is, by name, if anybody knows. `keep` marks the looks that count as a new moment, one every 50 ms. `press` and
   * `turn` make it quicker or slower to use the button and the directions.
   */
  look(picture, { scheme = HX, kind = null, keep = true, press = 0, turn = 0, raw = false } = {}) {
    const { e, out, maps } = this, at = performance.now(); this.pic.set(picture); e.see(keep ? 1 : 0); let k = typeof kind === 'number' ? kind : KINDS.indexOf(kind);
    if (k < 0) { if (this.seen < 24 || this.seen % 10 === 0) { this.#tell(scheme, -1); e.run(); let top = -1e9, s = 0; for (const v of this.kinds) top = Math.max(top, v); const p = [...this.kinds].map(v => Math.exp(v - top)); for (const v of p) s += v; for (let i = 0; i < 24; i++) this.belief[i] = this.belief[i] * .96 + p[i] / s; } k = KINDS.indexOf(this.guess.kind); }
    this.#tell(!raw && natural(KINDS[k], scheme) || scheme, k); e.run(); const best = i => { const stay = out[i + 1] - turn; return out[i] > stay && out[i] >= out[i + 2] ? -1 : out[i + 2] > stay ? 1 : 0; }, x = scheme & HX ? best(0) : 0, y = scheme & HY ? best(3) : 0, a = scheme & HA && out[6] + press > 0 ? 1 : 0; if (keep) { e.keep(); this.seen++; }
    let t = 0; for (let i = 0; i < N; i++) { if (maps[i * 4] > maps[t * 4]) t = i; this.spots[i] = soft(maps[i * 4 + 1]); } let sx = 0, sy = 0, s = 0; const cy = t / CELL | 0, cx = t % CELL; for (let v = Math.max(0, cy - 1); v <= Math.min(CELL - 1, cy + 1); v++) for (let u = Math.max(0, cx - 1); u <= Math.min(CELL - 1, cx + 1); u++) { const p = Math.exp(maps[(v * CELL + u) * 4] - maps[t * 4]); s += p; sx += p * (u + .5); sy += p * (v + .5); }
    return { x, y, a, aim: [sx / s / CELL, sy / s / CELL], spots: this.spots, me: [this.here[0], this.here[1]], to: [this.to[0], this.to[1]], danger: soft(out[8]), p: out[6], kind: KINDS[k] ?? null, ms: performance.now() - at };
  }
  /** The places that matter now, the likely ones, each as x, y and how likely. More than one thing can be coming. */
  goals(min = .1) { const m = this.maps, w = this.soft ??= new Float32Array(N), out = []; let top = -1e9, sum = 0; for (let i = 0; i < N; i++) top = Math.max(top, m[i * 4 + 3]); for (let i = 0; i < N; i++) sum += w[i] = Math.exp(m[i * 4 + 3] - top); for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) { const v = w[y * CELL + x]; if (v < sum * min * .3) continue; let s = 0, sx = 0, sy = 0, best = true; for (let q = Math.max(0, y - 1); q <= Math.min(CELL - 1, y + 1); q++) for (let u = Math.max(0, x - 1); u <= Math.min(CELL - 1, x + 1); u++) { const b = w[q * CELL + u]; if (b > v || b === v && q * CELL + u < y * CELL + x) best = false; s += b; sx += b * (u + .5); sy += b * (q + .5); } if (best && s > sum * min) out.push([sx / s / CELL, sy / s / CELL, s / sum]); } return out; }
  /** What was really pressed, once for every kept moment. It needs that to know which of the things it sees is itself. */
  did({ x = 0, y = 0, a = 0 }) { this.held.copyWithin(3, 0, 12); this.held[0] = x; this.held[1] = y; this.held[2] = a; }
}

const NAMED = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', space: 'Space', spacebar: 'Space', enter: 'Enter', return: 'Enter', shift: 'ShiftLeft', ctrl: 'ControlLeft', control: 'ControlLeft', '←': 'ArrowLeft', '→': 'ArrowRight', '↑': 'ArrowUp', '↓': 'ArrowDown' };
/** The words for a set of keys, the other way round. */
export const spell = s => [s & HX ? 'left right' : '', s & HY ? 'up down' : '', s & HA ? 'space' : '', s & HAIM ? 'mouse' : '', s & HTOUCH ? 'tap' : ''].filter(Boolean).join(' ');
/** Reads what a game is played with: "left right space", "w a s d j", "arrows", "click", "mouse", "tap". */
export function controls(text) {
  const words = String(text || 'arrows space').toLowerCase().replace(/arrow ?keys?|arrows?(?=[^a-z]|$)/g, ' left right up down ').replace(/arrow(?=left|right|up|down)/g, '').replace(/\bwasd\b/g, 'w a s d').split(/[^a-z0-9←→↑↓]+/).filter(Boolean), has = w => words.includes(w), code = w => NAMED[w] ?? (/^[a-z]$/.test(w) ? `Key${w.toUpperCase()}` : /^\d$/.test(w) ? `Digit${w}` : null), map = {}, used = new Set(), take = (k, w) => { map[k] = code(w); used.add(w); }; let scheme = 0;
  if (has('left') && has('right')) { take('left', 'left'); take('right', 'right'); } else if (has('a') && has('d')) { take('left', 'a'); take('right', 'd'); } if (map.left) scheme |= HX;
  const w = has('up') || has('↑') ? ['up', 'down'] : has('w') ? ['w', 's'] : has('down') ? ['up', 'down'] : null; if (w && has(w[1])) { if (has(w[0])) take('up', w[0]); take('down', w[1]); scheme |= HY; } else if (w && has(w[0]) && !words.some(q => !used.has(q) && q !== w[0] && code(q))) take('button', w[0]);
  const b = words.find(q => !used.has(q) && code(q)); if (!map.button && b) map.button = code(b); if (has('mouse') || has('point') || has('aim')) scheme |= HAIM; if (has('tap') || has('touch')) scheme |= HTOUCH; if (!map.button && (has('click') || has('press'))) map.button = 'click'; if (map.button) scheme |= HA; return { scheme: scheme || HA, map: scheme || map.button ? map : { button: 'Space' } };
}
/** Kinds where a measured moment beats a guessed one, best way first. The eyes stay the network's, and so does everything else. */
export const WAYS = { flap: ['tap', 'net', 'hold'], run: ['run', 'net'], pong: ['ball', 'net'], brick: ['ball', 'net'], snake: ['board', 'net'], dodge: ['clear', 'net'], arena: ['clear', 'net'], invade: ['clear', 'net'], shmup: ['clear', 'net'] };
/**
 * Small habits it can change from round to round: pressing a little sooner or later, turning more readily, or leaving the
 * moment to what it measured about this game. How a round ended says what to try next: whoever comes down on top of the
 * cactus jumped too soon. What makes rounds last longer stays. It needs no training for that, only a few rounds.
 */
export class Habits {
  constructor(first) { this.all = [{ way: 'net', t: 0, turn: 0, ...first, n: 0, sum: 0 }]; this.fixed = !!first; this.now = this.all[0]; this.top = 1; }
  static mean(h) { return h.n ? h.sum / h.n : 0; }
  /** The habits for this round. In the very first round of a kind it starts with the way that usually works best. */
  for(kind) { const h = this.now; if (!h.n && this.all.length === 1 && !this.fixed && kind !== this.first) { this.first = kind; Object.assign(h, { way: WAYS[kind]?.[0] ?? 'net', t: 0, turn: 0 }, TUNED[kind]); } return h; }
  #add(c) { let x = this.all.find(x => x.way === c.way && x.t === c.t && x.turn === c.turn); if (!x && Math.abs(c.t) < 11 && c.turn < 2.2 && this.all.length < 24) this.all.push(x = { way: c.way, t: c.t, turn: c.turn, n: 0, sum: 0 }); return x; }
  /** A round lasted this long. `late` is 1 if it should have pressed sooner, -1 if it should have waited, 0 if nobody can tell. Picks the habits for the next round. */
  round(secs, { kind, button, turns, late = 0 } = {}) {
    const h = this.now, mean = Habits.mean; h.n++; h.sum += secs; this.top = Math.max(this.top, secs); const total = this.all.reduce((a, x) => a + x.n, 0), untried = (WAYS[kind] ?? []).find(way => !this.all.some(x => x.way === way && x.n));
    /* first every way once, unless one already does well */ if (untried && mean(this.best) < 12) return this.now = this.#add({ way: untried, t: 0, turn: 0 });
    this.same = late && late === this.was ? (this.same ?? 0) + 1 : 0; this.was = late; let next = null; const good = mean(h) >= mean(this.best) * .5;
    /* the same mistake again and again: bigger steps */ if (button && late && good) { const x = this.#add({ ...h, t: h.t + late * (this.same > 1 ? 2 : 1) }) ?? this.#add({ ...h, t: h.t + late }); if (x && !x.n) next = x; } else if (turns && !button && h.way === 'net' && this.best.n >= 2) this.#add({ ...this.best, turn: Math.round((this.best.turn + .7) * 10) / 10 });
    const worth = x => mean(x) / this.top + .25 * Math.sqrt(Math.log(total + 1) / x.n); this.now = next ?? this.all.find(x => !x.n) ?? this.all.reduce((a, b) => worth(b) > worth(a) ? b : a); return this.now;
  }
  get best() { return this.all.reduce((a, b) => b.n && Habits.mean(b) > Habits.mean(a) ? b : a); }
}
/** Games where lasting longer means playing better. In the others habits stay as they are. */
export const LASTS = new Set(['flap', 'run', 'lanes', 'dodge', 'pong', 'brick', 'snake', 'hop', 'drop', 'arena', 'shmup', 'invade']);
/**
 * Keeps the player at a real game: which keys are down after every look, and when a round seems to be over. It remembers a
 * moment every 50 ms, like in training. Looks in between only make it quicker to press.
 * Whoever uses it brings the pictures and presses the keys.
 */
export class Gamer {
  constructor(player, { uses, kind, again } = {}) { Object.assign(this, controls(uses), { p: player.fresh(), kind: KINDS.includes(kind) ? kind : null, again: again ? controls(again).map.button ?? again : null, rounds: [], from: null, still: null, looks: 0, ms: 0, slow: 0, pressed: {}, danger: 0, habits: new Habits(), book: new Map(), trying: null, down: 0, went: false, lively: 0, pressAt: -1e9, jumper: new Jumper(), ball: new Ball(), board: new Board(), dodger: new Dodger() }); this.old = new Uint8Array(96 * 96); }
  #moved(pic) { let n = 0; for (let i = 0; i < 96 * 96; i++) { const p = ((i / 96 | 0) * 3 + 1) * 288 * 4 + (i % 96 * 3 + 1) * 4, l = pic[p] + pic[p + 1] + pic[p + 2] >> 2; if (Math.abs(l - this.old[i]) > 10) n++; this.old[i] = l; } return n; }
  /** The network says what is where. When to press, and where the ball comes down, is worked out from what was measured. */
  #timed(o, h, kind, picture, at) {
    if (WAYS[kind]?.[0] === 'ball') { const b = this.ball, along = b.upright(this.scheme & HX ? 0 : this.scheme & HY ? 1 : null, o.me); if (h.way !== 'ball') return; b.see(picture, o, at / 1000, along); const q = b.move(o.me, along); if (!q) return; if (along) o.y = q.dir; else o.x = q.dir; o.aim = along ? [o.me[0], q.to] : [q.to, o.me[1]]; return; }
    if (kind === 'snake') { const d = h.way === 'board' ? this.board.see(picture) : null; if (d) { o.x = d[0]; o.y = d[1]; this.steer = at; } else if (at - (this.steer ?? -1e9) < 900) o.x = o.y = 0; return; }
    if (WAYS[kind]?.[0] === 'clear') { if (h.way !== 'clear') return; const d = this.dodger, m = this.scheme & HAIM && !(this.scheme & (HX | HY)); d.watch(picture, o, at / 1000, this.gone ?? [0, 0]); const q = d.plan(m || this.scheme & HX, m || this.scheme & HY, o.to, m, kind === 'dodge' || m ? null : [o.x, o.y]); if (q) { if (m) o.aim = q.to; else { o.x = q.x; o.y = q.y; } } this.gone = [o.x, o.y]; return; }
    if (!WAYS[kind]) return; const j = this.jumper; o.goals = kind === 'run' ? this.p.goals() : null; j.see(o, at / 1000, this.went, kind === 'flap' ? picture : null); this.went = false; if (h.way === 'net' || !WAYS[kind].includes(h.way) || h.way === 'run' && !j.ready) return; if (h.way === 'hold') { o.a = j.hold(h.t); return; } o.a = this.down ? 0 : j[h.way](h.t); if (h.way === 'run') { if (this.scheme & HY && j.under) { o.a = 0; o.y = 1; } else o.y = 0; if (o.y) j.bent = at / 1000; }
  }
  /** `at` in milliseconds. Returns the keys that should be down, where the pointer goes, what to tap, and `over` when nothing has moved for a while. */
  act(picture, at) {
    this.from ??= at; const keep = this.kept == null || at - this.kept >= 45, moved = keep ? this.#moved(picture) : 99, h = this.habits.for(this.kind ?? this.trying ?? this.p.guess.kind); if (keep) { if (this.kept != null) this.p.did(this.sum); this.sum = { x: 0, y: 0, a: 0 }; this.kept = at; } const o = this.p.look(picture, { scheme: this.scheme, kind: this.kind ?? this.trying, keep, press: h.way === 'net' ? h.t * .7 : 0, turn: h.turn }), m = this.map, keys = [], kind = this.kind ?? this.trying ?? o.kind; this.looks++; this.ms += o.ms; this.slow = Math.max(this.slow, o.ms); this.danger = this.danger * .8 + o.danger * .2; this.#timed(o, h, kind, picture, at); if (o.a && !this.down) { this.pressAt = at; this.went = true; } /* a jump wants the key held for a moment */ if (kind === 'run' && at - this.pressAt < 120) { o.a = 1; o.y = 0; } this.down = o.a;
    if (o.x) keys.push(o.x < 0 ? m.left : m.right); if (o.y) keys.push(o.y < 0 ? m.up : m.down); if (o.a) keys.push(m.button); const want = keys.filter(Boolean), turning = [m.left, m.right, m.up, m.down], tap = kind === 'snake'; this.sum = { x: o.x || this.sum.x, y: o.y || this.sum.y, a: o.a || this.sum.a }; for (const k of want) this.pressed[k] = (this.pressed[k] ?? 0) + 1;
    /* a small ball is all that moves in some games */ if (moved > (WAYS[kind]?.[0] === 'ball' ? 1 : 12)) { if (keep) { this.still = null; this.lively++; } } else this.still ??= at; const over = this.still != null && at - this.still > 1400, strike = tap ? want.filter(k => turning.includes(k) && (k !== this.last || at - this.lastAt > 400)).slice(0, 1) : []; if (strike.length) { this.last = strike[0]; this.lastAt = at; }
    /* keys: hold these. strike: a short tap, for games that turn when a key goes down or comes up. steady: held keys that a real keyboard would repeat. */
    const out = { keys: want.filter(k => k !== 'click' && !(tap && turning.includes(k))), strike, steady: tap ? [] : want.filter(k => turning.includes(k)), click: want.includes('click'), point: this.scheme & HAIM ? o.aim : null, taps: this.scheme & HTOUCH ? tops(o.spots) : [], me: o.me, kind: o.kind, over };
    if (over) { out.lasted = (this.still - (this.from ?? this.still)) / 1000; this.end(this.still); } return out;
  }
  /** The same answer as plain directions, for games that take those instead of keys. */
  steps(o) { const m = this.map, on = k => !!k && (o.keys.includes(k) || o.strike.includes(k)); return { x: on(m.right) ? 1 : on(m.left) ? -1 : 0, y: on(m.down) ? 1 : on(m.up) ? -1 : 0, a: o.click || on(m.button) ? 1 : 0, aim: o.point ?? undefined, spots: this.scheme & HTOUCH ? this.p.spots : undefined }; }
  /** What it learned about this game so far, so that the next time it goes on from there. */
  get knack() { return { habits: this.habits, book: this.book, trying: this.trying, belief: [...this.p.belief], jumper: this.jumper }; }
  set knack(k) { Object.assign(this, { habits: k.habits, book: k.book, trying: k.trying, jumper: k.jumper ?? this.jumper }); this.jumper.again(); this.p.belief.set(k.belief); }
  /** The same as plain data, to be written down and read again next week. */
  get notes() { const h = x => ({ all: x.all.map(a => ({ ...a })), now: Math.max(0, x.all.indexOf(x.now)), top: x.top }); return { habits: h(this.habits), trying: this.trying, book: [...this.book].map(([k, v]) => [k, { n: v.n, sum: v.sum, habits: h(v.habits) }]), belief: [...this.p.belief].map(v => Math.round(v * 1e4) / 1e4) }; }
  set notes(n) { const h = x => { const o = new Habits(); o.all = x.all.map(a => ({ ...a })); o.now = o.all[x.now] ?? o.all[0]; o.top = x.top; o.fixed = true; return o; }, book = new Map(n.book.map(([k, v]) => [k, { ...v, habits: h(v.habits) }])); Object.assign(this, { book, trying: n.trying, habits: book.get(n.trying)?.habits ?? h(n.habits) }); this.p.belief.set(n.belief); }
  /** Nobody said what sort of game this is: the best guesses take turns, and the one whose rounds last longest stays. */
  #hunch(k, secs) {
    const b = this.book, mean = x => x.sum / x.n; if (!b.has(k)) b.set(k, { habits: this.habits, n: 0, sum: 0 }); const me = b.get(k); me.n++; me.sum += secs; let top = 1, n = 0; for (const x of b.values()) { top = Math.max(top, mean(x)); n += x.n; }
    const fresh = this.p.likely(this.scheme).slice(0, 5).find(c => !b.has(c)); let next = [...b].reduce((p, q) => mean(q[1]) / top + .3 * Math.sqrt(Math.log(n + 1) / q[1].n) > mean(p[1]) / top + .3 * Math.sqrt(Math.log(n + 1) / p[1].n) ? q : p)[0]; if (fresh && me.n >= 2 && top < 10) next = fresh; this.trying = next; this.habits = b.get(next)?.habits ?? new Habits();
  }
  /** That round is over. It remembers how long it was and may change its habits a little. `alive`: somebody else ended it. */
  end(at, alive = false) { const secs = (at - (this.from ?? at)) / 1000; if (secs > .6 || this.lively > 2) { this.rounds.push(Math.round(secs * 10) / 10); const k = this.kind ?? this.trying ?? this.p.guess.kind; if (LASTS.has(k)) this.habits.round(secs, { kind: k, late: !alive && (k === 'run' || k === 'flap') ? this.jumper.late(k) : 0, button: natural(k, this.scheme) & HA, turns: this.scheme & (HX | HY) }); if (!this.kind && k) this.#hunch(k, secs); } this.from = null; this.still = null; this.jumper.again(); this.ball.again(); this.board.again(); this.dodger.again(); this.gone = [0, 0]; this.steer = -1e9; this.down = 0; this.went = false; this.kept = null; this.lively = 0; this.pressAt = -1e9; this.p.again(); }
  get report() { const l = Object.entries(this.pressed).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k.replace(/^(Key|Digit|Arrow)/, '')} ${Math.round(n / Math.max(1, this.looks) * 100)}%`); return { kind: this.kind ?? this.trying ?? this.p.guess.kind, rounds: this.rounds, ms: this.looks ? this.ms / this.looks : 0, slow: this.slow, held: l }; }
}
/** The middles of the spots it wants to touch now. */
export function tops(s, min = .5) { const out = []; for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) { const v = s[y * CELL + x]; if (v < min) continue; let top = true; for (let q = -1; q <= 1 && top; q++) for (let u = -1; u <= 1; u++) { const b = s[(y + q) * CELL + x + u]; if ((q || u) && x + u >= 0 && x + u < CELL && b > v) { top = false; break; } } if (top) out.push([(x + .5) / CELL, (y + .5) / CELL]); } return out.slice(0, 4); }
