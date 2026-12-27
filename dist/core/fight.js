/**
 * The fight against paperwork, without a single picture: who comes, how it moves, what a tap does. The same number and the same
 * taps always give the very same fight, so a friend's turn can be played again, a film can be cut from it, and nobody has to trust anybody.
 * The stage is 720 wide and 1280 high, sixty steps a second. Depth goes from 1, far away, to 0, in your face.
 */
export const W = 720, H = 1280, HZ = 60;
/** hp: taps it takes. r: how far from its middle a tap still counts. secs: how long until it reaches you. */
export const FOES = {
  letter: { hp: 1, r: 118, secs: [2.5, 3.3], weave: [50, 130] }, fine: { hp: 2, r: 112, secs: [3, 3.8], weave: [120, 210] }, gym: { hp: 5, r: 150, secs: [4.6, 5.4], weave: [30, 70] }, wad: { hp: 1, r: 80, secs: [1.15, 1.4], weave: [0, 20] },
  boss: { hp: 36, r: 205, secs: [1, 1], weave: [0, 0] },
};
const WAKE = 1.7, SMALL = 13, TURN = 15, HOLD = 15;
/** Numbers that look random and are not. */
export function dice(seed) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** How large something looks at a depth. */
export const near = z => .52 + .68 * Math.max(0, 1 - z) ** 1.4;
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export class Fight {
  /** @param o.turn a friend's turn: straight to the big one, fifteen seconds, and what counts is how much you take off. @param o.straight everybody's last fight: also straight to it, for `secs` seconds. */
  constructor({ seed = 1, turn = false, straight = false, secs = HOLD, hp, sway = 128, crowd = ['letter', 'letter', 'fine'], heavy = 'gym' } = {}) {
    if (turn) sway = 84; /* the same for everybody, or their taps would not count the same */ Object.assign(this, { seed, turn, straight, secs, sway, crowd, heavy, n: 0, t: 0, phase: 'wake', since: 0, foes: [], events: [], log: [], hits: 0, taps: 0, struck: 0, down: 0, bites: 0, combo: 0, best: 0, over: false, ids: 0, next: 0, sent: 0, big: false }); this.r = dice(seed);
    const max = hp ?? (turn ? 1e6 : FOES.boss.hp); this.boss = { id: ++this.ids, kind: 'boss', x: W / 2, y: 600, z: .16, hp: max, max, t: 0, hurt: 9, open: 0, off: 0, hop: 0, away: 0 }; this.foes.push(this.boss);
  }
  say(e, o = {}) { this.events.push({ e, ...o }); }
  to(phase) { this.phase = phase; this.since = 0; this.say('phase', { v: phase }); }
  come(kind) {
    const f = FOES[kind], r = this.r, x = mix(150, W - 150, r()), secs = mix(...f.secs, r()); const o = { id: ++this.ids, kind, x, y: 470, z: 1, x0: x, x1: mix(130, W - 130, r()), hp: f.hp, max: f.hp, t: 0, secs, amp: mix(...f.weave, r()), hz: mix(.8, 1.7, r()), ph: r() * 6.28, y1: mix(740, 960, r()), hurt: 9, open: 0 };
    if (kind === 'wad') { o.x0 = this.boss.x; o.y0 = this.boss.y + 40; o.z = .55; o.from = .55; } this.foes.push(o); this.say('come', { id: o.id, kind }); return o;
  }
  /** One sixtieth of a second. `taps` are the places touched since the last one. */
  tick(taps = []) {
    this.events = []; if (this.over) return this.events; this.n++; this.t = this.n / HZ; this.since += 1 / HZ; for (const f of this.foes) { f.t += 1 / HZ; f.hurt += 1 / HZ; }
    const b = this.boss, r = this.r;
    if (this.phase === 'wake' && this.since >= WAKE) this.to(this.turn || this.straight ? 'boss' : 'small');
    if (this.phase === 'small') {
      b.away = Math.min(1, b.away + .035); if (this.since > this.next && this.since < SMALL - 2.4 && this.foes.length < 5) { const k = this.since / SMALL; if (!this.big && k > .52) { this.big = true; this.come(this.heavy); } else this.come(this.crowd[Math.floor(r() * (k < .22 ? 2 : this.crowd.length))]); this.next = this.since + mix(1.05, .5, k) * mix(.8, 1.2, r()); }
      if (this.since >= SMALL || (this.since > SMALL - 2.4 && this.foes.length === 1)) this.to('boss');
    }
    if (this.phase === 'boss') {
      b.away = Math.max(0, b.away - .06); const s = this.since; b.x = W / 2 + Math.sin(s * 1.25) * this.sway + b.hop * this.sway * .7; b.y = 600 + Math.sin(s * 2.3) * 38; b.hop *= .93; b.z = .16 + Math.sin(s * .9) * .05;
      const roar = (s * .42) % 1; b.open = roar > .62 && roar < .95 ? Math.sin((roar - .62) / .33 * Math.PI) : Math.max(0, b.open - .08);
      if (s > 1 && s - (this.thrown ?? 0) > (this.turn ? 1.7 : 1.5) && this.foes.length < 4 && !this.straight) { this.thrown = s; this.come('wad'); }
      if (this.turn ? s >= TURN : s >= this.secs || b.hp <= 1) { if (this.turn) { this.over = true; this.say('over'); return this.events; } b.hp = 1; for (const f of this.foes) if (f !== b) this.gone(f); this.foes = [b]; this.to('hold'); }
    }
    if (this.phase === 'hold') { b.x = mix(b.x, W / 2, .12); b.y = mix(b.y, 600, .12); b.z = mix(b.z, .08, .1); b.open = Math.abs(Math.sin(this.since * 9)) * .5 + .3; b.hop = 0; if (this.since > 9) taps = [...taps, [b.x, b.y]]; }
    for (const f of [...this.foes]) {
      if (f === b) continue; f.z = (f.from ?? 1) * (1 - f.t / f.secs); const k = 1 - f.z / (f.from ?? 1); if (f.kind === 'wad') { f.x = mix(f.x0, f.x1, k); f.y = mix(f.y0, f.y1, k) - Math.sin(k * Math.PI) * 120; } else { f.x = clamp(mix(f.x0, f.x1, k) + Math.sin(f.t * f.hz * 6.28 + f.ph) * f.amp * (.35 + k * .65), 90, W - 90); f.y = mix(470, f.y1, k ** 1.4) + Math.sin(f.t * 5 + f.ph) * 10; f.open = clamp((k - .55) * 2.4, 0, 1); }
      if (f.z <= 0) { this.foes.splice(this.foes.indexOf(f), 1); this.bites++; this.combo = 0; this.say('bite', { x: f.x, y: f.y, kind: f.kind }); }
    }
    for (const [x, y, who = 0] of taps) this.tap(x, y, who); return this.events;
  }
  gone(f) { this.say('gone', { x: f.x, y: f.y, kind: f.kind }); }
  /** The nearest one under the finger takes it. */
  tap(x, y, who = 0) {
    x = Math.round(x); y = Math.round(y); this.log.push([this.n, x, y, who]); this.taps++; if (this.phase === 'wake' || (this.phase === 'small' && this.boss.away > .5 && this.foes.length === 1)) return this.say('miss', { x, y, who });
    const f = this.foes.filter(f => (f !== this.boss || this.boss.away < .5) && Math.hypot(f.x - x, (f.y - y) * .92) < FOES[f.kind].r * near(f.z) + 34).sort((a, b) => (a === this.boss) - (b === this.boss) || a.z - b.z)[0]; if (!f) { this.combo = 0; return this.say('miss', { x, y, who }); }
    const wide = f === this.boss && this.phase === 'boss' && f.open > .45 && Math.hypot(f.x - x, f.y + 60 * near(f.z) - y) < 120, n = wide ? 3 : 1; f.hp -= n; f.hurt = 0; this.hits += n; this.struck++; this.combo++; this.best = Math.max(this.best, this.combo);
    if (f === this.boss) { f.hop = clamp(f.hop + (x < f.x ? .5 : -.5), -1, 1); if (this.phase === 'hold') { f.hp = 0; this.down++; this.over = true; this.say('down', { x: f.x, y: f.y, kind: 'boss', id: f.id, who, last: true }); return this.say('over'); } if (!this.turn) f.hp = Math.max(1, f.hp); return this.say('hit', { x, y, kind: 'boss', id: f.id, n, who, wide }); }
    if (f.hp > 0) return this.say('hit', { x, y, kind: f.kind, id: f.id, n, who }); this.foes.splice(this.foes.indexOf(f), 1); this.down++; this.say('down', { x: f.x, y: f.y, z: f.z, kind: f.kind, id: f.id, who });
  }
  /** What there is to tell afterwards. */
  get result() { return { secs: Math.round(this.t * 10) / 10, down: this.down, hits: this.hits, bites: this.bites, best: this.best, taps: this.taps, sure: this.taps ? Math.round(this.struck / this.taps * 100) : 0 }; }
}
/** Plays a finished fight again from its taps, step by step. */
export function* again(o, log) { const f = new Fight(o); let i = 0; while (!f.over) { const now = []; while (i < log.length && log[i][0] === f.n + 1) { now.push([log[i][1], log[i][2], log[i][3]]); i++; } f.tick(now); yield f; if (f.n > HZ * 90) return; } }
/** The best few seconds for a film: how it wakes, the busiest moment, and the end. Gives the steps to show, as [from, to]. */
export function cuts(o, log, { wake = 1.9, busy = 3.4, end = 3.2 } = {}) {
  const at = []; let last = 0, small = 0, big = 0; for (const f of again(o, log)) { for (const e of f.events) { if (e.e === 'down' || e.e === 'hit') at.push(f.n); if (e.e === 'phase' && e.v === 'small') small = f.n; if (e.e === 'phase' && e.v === 'boss') big = f.n; } last = f.n; }
  const w = busy * HZ; let top = small || Math.round(wake * HZ), most = -1; for (let a = small || 0; a + w < last - end * HZ; a += 12) { const n = at.filter(x => x >= a && x < a + w).length; if (n > most) { most = n; top = a; } } const from = Math.max(top + w, last - Math.round(end * HZ));
  return [[0, Math.round(wake * HZ)], [Math.max(top, Math.round(wake * HZ)), Math.round(Math.max(top, wake * HZ) + w)], [from, last]].filter(([a, b]) => b > a);
}

/* ───────────── a friend's turn, on the way back: small enough for a letter */
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
/** Where a finger counts: in cells of twelve points, so that what is played, what is sent and what is counted are the same thing. */
export const cell = (x, y) => [clamp(Math.round(x / 12), 0, 63) * 12, clamp(Math.round(y / 12), 0, 127) * 12];
/** Taps as text: steps since the last one, and where. */
export const packTaps = log => log.slice(0, 400).map(([n, x, y], i, l) => { const d = Math.min(4095, n - (i ? l[i - 1][0] : 0)), X = clamp(Math.round(x / 12), 0, 63), Y = clamp(Math.round(y / 12), 0, 127); return A[d >> 6] + A[d & 63] + A[X] + A[Y >> 1] + (Y & 1 ? '1' : '0'); }).join('');
export function readTaps(s) { const l = []; let n = 0; if (typeof s !== 'string' || s.length % 5 || s.length > 2000) return []; for (let i = 0; i < s.length; i += 5) { const v = [0, 1, 2, 3].map(k => A.indexOf(s[i + k])); if (v.some(x => x < 0)) return []; n += v[0] * 64 + v[1]; l.push([n, v[2] * 12, (v[3] * 2 + (s[i + 4] === '1' ? 1 : 0)) * 12, 0]); } return l; }
/** How much a turn really took off: played again here, so that nobody can simply write a large number into the letter. */
export function worth(seed, log) { const f = new Fight({ seed, turn: true }); let i = 0; while (!f.over && f.n < HZ * 20) { const now = []; while (i < log.length && log[i][0] <= f.n + 1) { if (now.length < 3) now.push([log[i][1], log[i][2]]); i++; } f.tick(now); } return f.hits; }
