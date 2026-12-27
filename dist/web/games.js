// Two small games to play together, to watch, and to teach it with. Each one is only a picture and a few keys.
export const W = 640, H = 800;
const N = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392, A: 440, B: 493.88, c: 523.25 }, TUNE = ('FG '.repeat(6) + 'EG '.repeat(6) + 'DB DB DB DB EA DB Cc Cc Cc Cc DB EA ').trim().split(' ');
const TINT = ['#2f9bff', '#ffc61a', '#ff6fae', '#2cc069'], X = [.125, .375, .625, .875], LINE = .66;
const pic = f => { const i = new Image(); i.src = `./art/${f}.webp`; return i; };
class Game {
  audio = null; hits = [0, 0]; miss = [0, 0]; t = 0; pop = [];
  ring(f, { v = .16, long = .75, type = 'triangle' } = {}) { const a = this.audio; if (!a) return; const now = a.currentTime, g = a.createGain(); g.connect(a.destination); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(v, now + .006); g.gain.exponentialRampToValueAtTime(.001, now + long); for (const [m, k] of [[1, 1], [2, .35], [3, .12]]) { const o = a.createOscillator(), n = a.createGain(); o.type = m === 1 ? type : 'sine'; o.frequency.value = f * m; n.gain.value = k; o.connect(n).connect(g); o.start(now); o.stop(now + long + .05); } }
}

/** Four lanes, four hands, one keyboard. The tune is the Celebrated Chop Waltz, written in 1877 and known to everyone who ever sat two to a piano as Chopsticks. Every beat has one note on each side, so it takes two. */
export class Chop extends Game {
  static id = 'sticks'; keys = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
  constructor(x) { super(); this.x = x; this.art = ['sky', 'sun', 'rose', 'leaf'].map(c => pic(`${c}-play`)); this.reset(); }
  reset(mode = 'watch', endless = false) { Object.assign(this, { mode, endless, t: 0, hits: [0, 0], miss: [0, 0], held: [0, 0, 0, 0], glow: [0, 0, 0, 0], pop: [], over: false, speed: .62, notes: [] }); this.#score(2.2); }
  #score(at) { let beat = .5; for (let r = 0; r < 3; r++) { for (const [i, p] of TUNE.entries()) { this.notes.push({ at, lane: i % 2 ? 1 : 0, f: N[p[0]] }, { at, lane: 2 + (i % 2 ? 0 : 1), f: N[p[1]] }); at += beat; } beat *= .82; } this.end = at + 1.4; }
  side(l) { return this.mode === 'duet' ? (l < 2 ? 0 : 1) : this.mode === 'solo' ? 0 : 1; }
  mine(mode = this.mode) { return mode === 'duet' ? this.keys.slice(2) : this.keys; }
  press(k) { const l = this.keys.indexOf(k); if (l < 0) return; this.held[l] = 1; const n = this.notes.filter(n => n.lane === l && !n.hit && !n.gone && Math.abs(n.at - this.t) < .17).sort((a, b) => Math.abs(a.at - this.t) - Math.abs(b.at - this.t))[0]; if (!n) return; n.hit = true; this.hits[this.side(l)]++; this.glow[l] = 1; this.pop.push({ l, t: 0 }); this.ring(n.f); }
  release(k) { this.held[this.keys.indexOf(k)] = 0; }
  tick(dt) { this.t += dt; for (const n of this.notes) if (!n.hit && !n.gone && this.t - n.at > .17) { n.gone = true; this.miss[this.side(n.lane)]++; } this.glow = this.glow.map(g => Math.max(0, g - dt * 4)); this.pop = this.pop.filter(p => (p.t += dt) < .35); if (this.t > this.end) { if (this.endless) { this.notes = []; this.#score(this.t + 1.2); } else this.over = true; } }
  draw() {
    const x = this.x, y0 = LINE * H; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    for (const n of this.notes) { if (n.hit) continue; const y = y0 - (n.at - this.t) * this.speed * H; if (y < -80 || y > y0 + 70) continue; x.fillStyle = TINT[n.lane]; x.globalAlpha = n.gone ? .25 : 1; x.beginPath(); x.roundRect(X[n.lane] * W - 62, y - 62, 124, 66, 20); x.fill(); } x.globalAlpha = 1;
    for (let l = 0; l < 4; l++) { const d = this.held[l] ? 9 : 0; x.fillStyle = '#dfe6ee'; x.beginPath(); x.roundRect(X[l] * W - 70, y0 + 34, 140, 92, 22); x.fill(); x.fillStyle = this.held[l] ? TINT[l] : '#f2f5f9'; x.beginPath(); x.roundRect(X[l] * W - 70, y0 + 24 + d, 140, 84, 22); x.fill(); const im = this.art[l]; if (im.complete && im.naturalWidth) x.drawImage(im, X[l] * W - 78, y0 + 66 + d * 1.6 - this.glow[l] * 5, 156, 156 * im.naturalHeight / im.naturalWidth); }
    for (const p of this.pop) { x.strokeStyle = TINT[p.l]; x.lineWidth = 8 * (1 - p.t / .35); x.beginPath(); x.arc(X[p.l] * W, y0 + 46, 50 + p.t * 190, Math.PI, 2 * Math.PI); x.stroke(); }
  }
  /** Where a finger lands on the picture, as a key. */
  at(fx) { return this.keys[Math.min(3, Math.max(0, Math.floor(fx * 4)))]; }
}
/** What a model writes for it on the first try: look just above the line, press when something is there. */
export const FIRST = `const lanes = [.125, .375, .625, .875], keys = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
return { keys: keys.filter((k, i) => !see.is(lanes[i], ${LINE}, [255, 255, 255], 90)) };`;

/** Catch what is meant for you, let the alarms go by. Nobody wrote a player for this one: it only plays after you have shown it how. */
export class Catch extends Game {
  static id = 'catch'; keys = ['ArrowLeft', 'ArrowRight'];
  constructor(x) { super(); this.x = x; this.hand = pic('sky-play'); this.good = ['i-mail', 'i-cal', 'i-chat', 'i-file'].map(pic); this.bell = pic('i-bell'); this.reset(); }
  reset(mode = 'watch', endless = false) { Object.assign(this, { mode, endless, t: 0, hits: [0, 0], miss: [0, 0], held: [0, 0], px: .5, drops: [], next: .5, last: .5, row: 0, pop: [], shake: 0, over: false, end: 45 }); }
  mine() { return this.keys; }
  press(k) { const i = this.keys.indexOf(k); if (i >= 0) this.held[i] = 1; } release(k) { const i = this.keys.indexOf(k); if (i >= 0) this.held[i] = 0; }
  tick(dt) {
    this.t += dt; const who = this.mode === 'solo' ? 0 : 1, hard = Math.min(1, this.t / 40); this.px = Math.min(.9, Math.max(.1, this.px + (this.held[1] - this.held[0]) * .82 * dt)); this.shake = Math.max(0, this.shake - dt * 3);
    if (this.t > this.next && (this.endless || this.t < this.end - 2)) { let at; do at = .12 + Math.random() * .76; while (Math.abs(at - this.last) > .62); const bad = this.row > 0 && Math.random() < .3; this.row = bad ? 0 : this.row + 1; this.last = at; this.drops.push({ x: at, y: -.08, bad, n: Math.random() * 4 | 0, tilt: Math.random() * .3 - .15 }); this.next = this.t + 1.05 - .25 * hard; }
    for (const d of this.drops) { d.y += (.4 + .1 * hard) * dt; if (!d.out && d.y > .69 && d.y < .8 && Math.abs(d.x - this.px) < .115) { d.out = true; if (d.bad) { this.miss[who]++; this.shake = 1; this.ring(110, { v: .2, long: .4, type: 'square' }); } else { this.hits[who]++; this.pop.push({ x: d.x, t: 0 }); this.ring([523.25, 587.33, 659.25, 783.99, 880][this.hits[who] % 5]); } } else if (!d.out && d.y > .84) { d.out = true; d.gone = true; if (!d.bad) this.miss[who]++; } }
    this.drops = this.drops.filter(d => d.y < 1.1 && !(d.out && !d.gone)); this.pop = this.pop.filter(p => (p.t += dt) < .4); if (this.t > this.end && !this.endless) this.over = true;
  }
  draw() {
    const x = this.x; x.fillStyle = '#dff0ff'; x.fillRect(0, 0, W, H); const h = this.hand, s = Math.sin(this.t * 60) * 8 * this.shake; if (h.complete && h.naturalWidth) x.drawImage(h, this.px * W - 88 + s, .7 * H, 176, 176 * h.naturalHeight / h.naturalWidth);
    for (const d of this.drops) { const im = d.bad ? this.bell : this.good[d.n]; if (!im.complete || !im.naturalWidth) continue; x.save(); x.translate(d.x * W, d.y * H); x.rotate(d.tilt); x.globalAlpha = d.gone ? .35 : 1; x.drawImage(im, -56, -56, 112, 112); x.restore(); }
    for (const p of this.pop) { x.strokeStyle = '#2f9bff'; x.lineWidth = 9 * (1 - p.t / .4); x.beginPath(); x.arc(p.x * W, .74 * H, 54 + p.t * 170, Math.PI, 2 * Math.PI); x.stroke(); }
  }
  at(fx) { return this.keys[fx < .5 ? 0 : 1]; }
}
