import { Bits, W, H, clamp, inked, mix, near, put, small, spring, wide, words } from './beast.js';
/** Everything you see while a letter is being dealt with. It is told what happened and draws it, live, in a replay and in the film, the same every time. */
export const HANDS = ['sky', 'sun', 'rose', 'leaf'], INK = { sky: '#0b63d1', sun: '#c2410c', rose: '#d61f7a', leaf: '#0a7d3c', iris: '#5b2fe0', clay: '#c2410c', reef: '#0b7d75' }, STAGE = { sun: '#ffc61a', sky: '#2f9bff', rose: '#ff6fae', leaf: '#2cc069', clay: '#ff7a2f', iris: '#8a63ff', reef: '#12bfb2' };
const OUT = 2.5;
export class Scene {
  /** say: { stamps, now, title, url, end }. people: names and colors of friends, by number. photo: the room it lay in, blurred, with `hole` where it was. */
  constructor({ beast, big = false, photo = null, hole = null, color = 'sky', say = {}, people = null, hear = null, still = false, many = false }) { Object.assign(this, { beast, big, photo, hole, color, say, people, hear, still, many, hands: [], marks: [], pops: [], bits: new Bits(), shake: 0, flash: 0, bite: null, combo: 0, comboT: 9, out: 0, n: 0, last: 0, look: [0, 40], blow: null, big0: 0 }); }
  hue(who) { return this.people ? this.people[who]?.color ?? 'sky' : HANDS[this.n % 4]; }
  word(i) { const l = this.say.stamps ?? ['OK']; return l[i % l.length]; }
  /** What has just happened. */
  react(events, f) {
    for (const e of events) {
      if (e.e === 'hit' || e.e === 'down' || e.e === 'miss') {
        const c = this.hue(e.who), side = e.x < W / 2 ? -1 : 1, i = this.n++; if (!e.last) this.hands.push({ x: e.x, y: e.y, t: 0, c, side, name: this.people?.[e.who]?.name, miss: e.e === 'miss' }); if (this.hands.length > (this.many ? 22 : 9)) this.hands.shift(); if (e.e === 'miss') { this.hear?.('miss'); continue; }
        this.combo = f.combo; this.comboT = 0; const boss = e.kind === 'boss', b = f.boss; if (boss && !e.last) this.mark(e, b, this.word(i), INK[c], ((i * 37) % 60 - 30) / 90, e.wide ? 1.25 : 1);
        this.shake = Math.max(this.shake, e.wide ? 13 : boss ? 7 : 5); this.bits.burst(e.x, e.y, e.e === 'down' ? 16 : 6, e.e === 'down' ? 1 : .6, e.kind === 'fine' ? ['#ffc61a', '#15181f'] : ['#ffffff', '#dfe6f2']); this.hear?.(e.e === 'down' ? 'pop' : e.wide ? 'big' : 'stamp', Math.min(14, f.combo));
        if (e.e === 'down' && !e.last) this.pops.push({ x: e.x, y: e.y, t: 0, kind: e.kind, id: e.id, k: near(e.z), word: this.word(i), color: INK[c], side: side * (1 + (i % 3) * .3) }); if (e.wide) this.flash = .35;
      }
      if (e.e === 'bite') { this.bite = { x: e.x, y: e.y, t: 0 }; this.shake = 26; this.combo = 0; this.hear?.('bite'); } if (e.e === 'come' && e.kind === 'wad') this.hear?.('spit'); if (e.e === 'phase') { if (e.v === 'boss') this.hear?.('roar'); if (e.v === 'hold') { this.hear?.('grab'); this.shake = 16; } } if (e.e === 'gone') this.bits.burst(e.x, e.y, 10, .8);
      if (e.e === 'over' && f.phase === 'hold') { this.blow = { t: 0, word: this.word(0), color: INK[this.people ? this.hue(events.find(x => x.last)?.who) : 'rose'] }; this.hear?.('blow'); }
    }
  }
  /** A stamp on the big one, in its own coordinates. */
  mark(e, b, word, color, rot, k) { const s = this.size(b); if (!this.big) { const { w, h } = this.beast; return this.beast.stamp(word, .5 + (e.x - b.x) / s / w, .5 + (e.y - b.y) / s / h, color, rot, k); } this.marks.push({ x: clamp((e.x - b.x) / s, -118, 118), y: clamp((e.y - b.y) / s, -128, 178), word, color, rot, k }); if (this.marks.length > 60) this.marks.shift(); }
  size(b) { return this.big ? (1.02 + (.2 - b.z) * .5) : (1.02 + (.2 - b.z) * .5); }
  step(dt) {
    this.last += dt; for (const h of this.hands) h.t += dt; for (const p of this.pops) p.t += dt; this.hands = this.hands.filter(h => h.t < .36); this.pops = this.pops.filter(p => p.t < .55); this.bits.step(dt); this.shake *= Math.exp(-dt * 11); this.flash = Math.max(0, this.flash - dt * 3); this.comboT += dt; if (this.bite && (this.bite.t += dt) > .7) this.bite = null;
    if (this.blow) { const t0 = this.blow.t; this.blow.t += dt; if (t0 < .16 && this.blow.t >= .16) { this.shake = 40; this.flash = 1; this.bits.burst(W / 2, 600, 90, 1.5, ['#ffffff', '#ffc61a', '#2f9bff', '#ff6fae', '#2cc069']); } if (t0 < 1.02 && this.blow.t >= 1.02) this.hear?.('crumple'); if (t0 < 1.75 && this.blow.t >= 1.75) this.hear?.('tada'); }
  }
  get done() { return !!this.blow && this.blow.t >= OUT; }

  /** vw, vh: the whole canvas in the measure of the stage, so tall phones see more of the room and nothing is stretched. */
  draw(g, f, { vw = W, vh = H, hud = true, film = false, finger = null } = {}) {
    const ox = (vw - W) / 2, oy = (vh - H) / 2, t = f.t, b = f.boss, waking = f.phase === 'wake', up = waking ? clamp((f.since - .28) / 1.1) : 1; g.save(); g.fillStyle = STAGE[this.color] ?? this.color; g.fillRect(0, 0, vw, vh); const q = this.shake * (this.still ? 0 : 1); g.translate(ox + Math.sin(this.last * 71) * q, oy + Math.cos(this.last * 83) * q);
    if (this.photo) this.room(g, vw, vh, ox, oy, waking ? clamp(f.since / .7) : 1);
    const at = this.place(f, up), tgt = finger ?? (this.hands.at(-1) ? [this.hands.at(-1).x, this.hands.at(-1).y] : [W / 2 + Math.sin(t * 1.3) * 260, 900]); this.look = [mix(this.look[0], tgt[0] - at.x, .2), mix(this.look[1], tgt[1] - at.y + 100, .2)];
    if (!this.photo || up > .3) { g.fillStyle = 'rgba(16,24,44,.17)'; g.beginPath(); g.ellipse(at.x, at.y + 372 * at.k, 230 * at.k * (this.big ? 1.25 : 1) * (up || .01), 34 * at.k * (up || .01), 0, 0, 7); g.fill(); }
    if (!this.blow || this.blow.t < 1.02) this.boss(g, f, at, up, t); else this.ball(g, at);
    const l = f.foes.filter(x => x !== b).sort((p, r) => r.z - p.z); for (const x of l) { const k = near(x.z); if (x.kind !== 'wad') { g.fillStyle = 'rgba(16,24,44,.13)'; g.beginPath(); g.ellipse(x.x, x.y + 190 * k, 110 * k, 15 * k, 0, 0, 7); g.fill(); } small(g, x, t); }
    for (const p of this.pops) this.pop(g, p); this.bits.draw(g); if (f.phase === 'hold' || this.blow) this.grip(g, f, at); for (const h of this.hands) this.hand(g, h); if (this.blow) this.last1(g);
    g.restore(); if (this.flash > 0) { g.fillStyle = `rgba(255,255,255,${this.flash * .75})`; g.fillRect(0, 0, vw, vh); } if (this.bite) this.teeth(g, vw, vh); g.save(); g.translate(ox, oy); if (hud) this.hud(g, f, oy, vh); g.restore();
  }
  /** Where the big one is. It starts where the sheet lay in the photo. */
  place(f, up) { const b = f.boss, k = this.size(b) * (1 - b.away * .42), e = spring(up), lift = b.away * 215; const to = { x: b.x, y: b.y - lift, k, r: 0 }; if (!this.hole || up >= 1) return { ...to, k: k * (this.hole ? 1 : mix(.8, 1, e)) }; const h = this.hole; return { x: mix(h.x, to.x, e), y: mix(h.y, to.y, e), k: mix(h.k, to.k, e), r: mix(h.r, 0, e) }; }
  room(g, vw, vh, ox, oy, k) { const p = this.photo, s = Math.max(vw / p.sharp.width, vh / p.sharp.height); for (const [im, a] of k < 1 ? [[p.sharp, 1], [p.soft, k]] : [[p.soft, 1]]) { g.globalAlpha = a; g.drawImage(im, -ox + (vw - p.sharp.width * s) / 2, -oy + (vh - p.sharp.height * s) / 2, p.sharp.width * s, p.sharp.height * s); } g.globalAlpha = 1; g.fillStyle = `rgba(12,18,34,${.2 * k})`; g.fillRect(-ox - 60, -oy - 60, vw + 120, vh + 120); }
  boss(g, f, at, up, t) {
    const b = f.boss, held = f.phase === 'hold' ? clamp(f.since * 4) : 0, blow = this.blow?.t ?? 0, open = this.blow ? .9 : f.phase === 'wake' ? (f.since > .95 ? clamp(Math.sin((f.since - .95) / .75 * Math.PI) * 1.25) : 0) : b.away > .1 ? .15 + Math.abs(Math.sin(t * 7)) * .3 : b.open; const crush = blow > .75 ? clamp((blow - .75) / .27) : 0; if (f.phase === 'wake' && f.since > .95 && !this.roared) { this.roared = 1; this.shake = 18; this.hear?.('roar'); } if (f.phase === 'wake' && f.since > .3 && !this.woke) { this.woke = 1; this.hear?.('wake'); }
    g.save(); g.translate(at.x, at.y); g.rotate(at.r ?? 0); if (blow > .16) { const s = 1 - Math.exp(-(blow - .16) * 9) * .0; g.scale(s * (1 + Math.exp(-(blow - .16) * 10) * .22), s * (1 - Math.exp(-(blow - .16) * 10) * .3)); } if (crush) { g.rotate(crush * 1.6); g.scale(1 - crush * .78, 1 - crush * .8); }
    if (this.big) {
      const i = open > .75 ? 3 : open > .45 ? 2 : open > .12 ? 1 : 0, hit = Math.exp(-b.hurt * 13), e = spring(up) || .01, own = f => { g.save(); g.scale(at.k * 1.28 * e * (1 + hit * .07), at.k * 1.28 * e * (1 - hit * .09)); g.rotate(Math.sin(t * 2.6) * .03); f(); g.restore(); };
      own(() => { put(g, `tax${i}`, 0, 0); if (this.say.title) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect?.(-128, 82, 256, 62, 12); g.fill(); words(g, this.say.title, 0, 114, 236, 54, 34, { color: '#15181f', rows: 2 }); } });
      this.marks.slice(-22).forEach((m, n, l) => { g.save(); g.globalAlpha *= Math.min(1, (n + 26 - l.length) / 8); g.scale(at.k * e, at.k * e); g.translate(m.x, m.y); g.rotate(m.rot); inked(g, m.word, 0, 0, 176 * m.k, m.color); g.restore(); });
      own(() => { const y = [-35.5, -41, -63.3, -82][i], L = Math.hypot(...this.look) || 1, r = Math.min(1, L / 90) * 11; for (const s of [-1, 1]) { const x = s * 43.8; put(g, 'ball', x, y, .49 * (1 + hit * .18)); put(g, 'pupil', x + this.look[0] / L * r, y + this.look[1] / L * r, .5 * (1 - hit * .35 - held * .25)); put(g, 'brow', x - s * 4, y - 27 - (hit > .3 || held > .5 ? 6 : 0), .5, hit > .3 || held > .5 ? s * .3 : -s * .5, { flip: s }); } });
    }
    else this.beast.draw(g, 0, 0, at.k, t, { open, look: this.look, up, hurt: b.hurt, held, blink: this.blow ? 0 : f.phase === 'wake' ? (f.since > .62 && f.since < .72 ? 1 : 0) : (t % 3.1) < .1 ? 1 : 0, limbs: f.phase === 'wake' ? clamp((f.since - .85) / .55) : 1 });
    if (blow > .16) { const s = 1 + Math.exp(-(blow - .16) * 18) * .5; g.rotate(-.16); inked(g, this.blow.word, 0, -10, 560 * s * at.k, this.blow.color); } g.restore();
  }
  /** Rolled up and thrown away. */
  ball(g, at) { const t = this.blow.t - 1.02, x = at.x + t * 250, y = at.y - 420 * t + 1500 * t * t; if (y < H + 300) put(g, 'wad', x, y, 1.5, t * 10); }
  pop(g, p) { const k = p.t / .55, y = p.y - 60 * k + 700 * k * k, x = p.x + p.side * 150 * k; g.save(); g.globalAlpha = 1 - clamp(k * 1.5 - .5); g.translate(x, y); g.rotate(p.side * k * 2.6); g.scale(1 - k * .3, 1 - k * .3); small(g, { kind: p.kind, id: p.id, x: 0, y: 0, z: 1 - ((p.k - .52) / .68) ** (1 / 1.4), t: 1, hurt: p.t * .4 }, 0); inked(g, p.word, 0, 10, 210 * p.k, p.color); g.restore(); }
  /** A hand comes up with the stamp, hits and is gone again. */
  hand(g, h) { const a = h.t < .05 ? 1 - h.t / .05 : 0, z = clamp((h.t - .11) / .25), r = h.side * -.34, d = 90 * a + 760 * z * z, k = (this.many ? .8 : .98) + a * .12, X = h.x - Math.sin(r) * -(150 * k + d), Y = h.y + Math.cos(r) * (150 * k + d); put(g, `stamp-${h.c}`, X, Y, k, r, { alpha: 1 - clamp(z * 1.6 - .6) }); if (h.name && z < .7) tag(g, h.name, X, Y + 118 * k, STAGE[h.c], 1 - z); }
  /** Meg's hands hold it still for the last one. */
  grip(g, f, at) { const e = this.blow ? 1 - clamp((this.blow.t - .5) / .3) : spring(clamp(f.since * 3)), off = (1 - e) * 460, bw = (this.big ? 172 : this.beast.w / 2 - 6) * at.k; [['sun', -1, -120], ['leaf', -1, 150], ['rose', 1, -130], ['sky', 1, 140]].forEach(([c, s, y]) => { const wig = Math.sin(this.last * 34 + y) * 5 * (this.blow ? 0 : 1); put(g, `thumb-${c}`, at.x + s * (bw + 34 + off) + wig, at.y + y * at.k + wig, .78, -s * 1.32, { flip: -s }); }); }
  last1(g) { const t = this.blow.t, a = t < .16 ? 1 - t / .16 : 0, z = clamp((t - .42) / .4); if (z < 1) put(g, `stamp-${this.people ? this.hue(this.people.length - 1) : 'rose'}`, W / 2 + 40, 600 + 330 + 620 * a + 1000 * z * z, 2.1 + a * .5, .12); }
  /** What happens to the screen when one gets through. */
  teeth(g, vw, vh) { const k = this.bite.t / .7, d = 150 * Math.sin(Math.min(1, k * 2.4) * Math.PI / 2) * (1 - clamp(k * 2 - 1)), n = 7, w = vw / n; g.fillStyle = '#fff'; for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(i * w, -4); g.lineTo((i + 1) * w, -4); g.lineTo((i + .5) * w, d * 1.25); g.fill(); g.beginPath(); g.moveTo(i * w, vh + 4); g.lineTo((i + 1) * w, vh + 4); g.lineTo((i + .5) * w, vh - d * 1.25); g.fill(); } g.fillStyle = `rgba(214,31,60,${.3 * (1 - k)})`; g.fillRect(0, 0, vw, vh); }
  hud(g, f, oy, vh) {
    const b = f.boss, top = Math.max(-oy + 34, 34 - Math.min(oy, 60)); if (this.combo > 2 && this.comboT < .9 && f.phase !== 'hold') { const s = 1 + Math.exp(-this.comboT * 16) * .35, a = 1 - clamp((this.comboT - .5) / .4); g.save(); g.globalAlpha = a; g.translate(W / 2, 1010); g.rotate(-.06); g.scale(s, s); g.direction = "ltr"; words(g, `×${this.combo}`, 0, 0, 400, 130, 118, { color: '#fff', edge: 20 }); g.restore(); }
    if (f.phase === 'hold' && !this.blow) { const s = 1 + Math.sin(this.last * 12) * .05; g.save(); g.translate(W / 2, 1050); g.scale(s, s); words(g, this.say.now ?? '!', 0, 0, 620, 150, 108, { color: '#fff', edge: 20, rows: 2 }); g.restore(); }
    if (!this.blow && this.say.title && !f.turn) { const left = f.phase === 'boss' ? b.hp / b.max : f.phase === 'hold' ? 0 : 1, w = 420; g.fillStyle = 'rgba(0,0,0,.82)'; g.beginPath(); g.roundRect?.(W / 2 - w / 2, top, w, 74, 37); g.fill(); words(g, this.say.title, W / 2, top + 27, w - 60, 34, 28, { color: '#fff', weight: 800, rows: 1 }); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.roundRect?.(W / 2 - w / 2 + 28, top + 50, w - 56, 9, 5); g.fill(); g.fillStyle = '#ff4d4d'; g.beginPath(); g.roundRect?.(W / 2 - w / 2 + 28, top + 50, Math.max(9, (w - 56) * left), 9, 5); g.fill(); }
  }
}
/** A name under a hand. */
export function tag(g, name, x, y, color, alpha = 1) { g.save(); g.globalAlpha *= alpha; const text = String(name).slice(0, 14); const w = wide(g, text, 30, 800) + 34; g.fillStyle = '#fff'; g.beginPath(); g.roundRect?.(x - w / 2, y - 23, w, 46, 23); g.fill(); words(g, text, x, y + 1, 300, 40, 30, { color: '#15181f', rows: 1, weight: 800 }); g.restore(); }
