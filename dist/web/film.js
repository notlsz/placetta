import { Fight, HZ, cuts } from '../core/fight.js';
import { ART, H, W, clamp, inked, put, spring, wide, words } from './beast.js';
import { STAGE } from './scene.js';
/** The film of a fight: the same fight stepped again from its taps, cut to its best ten seconds, with a card at the end. Upright, the way phones are held. */
const CARD = 1.9;
export class Film {
  /** make: a fresh scene. o, log: the fight. say: { head, under, big, small, url, stamp }. */
  constructor({ make, o, log, say, noise }) { Object.assign(this, { make, o, log, say, noise }); this.start(); }
  start() { this.f = new Fight(this.o); this.s = this.make(); this.i = 0; this.k = 0; this.card = 0; this.acc = 0; this.cut = this.o.turn ? [[0, 114], [200, 200 + 5 * HZ]] : cuts(this.o, this.log, { busy: 3.1, end: 2.7 }); this.done = false; }
  tick(quiet) { const { f, s, log } = this, hear = s.hear; if (quiet) s.hear = null; if (!f.over) { const now = []; while (this.i < log.length && log[this.i][0] <= f.n + 1) { now.push(log[this.i].slice(1)); this.i++; } s.react(f.tick(now), f); } s.step(1 / HZ); s.hear = hear; }
  run(dt) {
    if (this.done) return; this.acc = Math.min(.12, this.acc + dt); while (this.acc >= 1 / HZ) {
      this.acc -= 1 / HZ; const { f, s } = this, c = this.cut[this.k], next = this.cut[this.k + 1]; if (this.card > 0 || (this.o.turn ? !next && f.n >= c[1] : f.over && s.done)) { if (!this.card) this.noise?.play('tada'); this.card += 1 / HZ; if (this.card >= CARD) { this.done = true; return; } continue; }
      this.tick(); if (next && f.n >= c[1]) { this.k++; if (next[0] > f.n) { while (f.n < next[0] && !f.over) this.tick(true); s.flash = .45; } }
    }
  }
  draw(g) {
    g.setTransform(1, 0, 0, 1, 0, 0); if (this.card > 0) return this.end(g); this.s.draw(g, this.f, { hud: false }); const { say, f, s } = this;
    if (say.head) { const a = 1; g.save(); g.globalAlpha = a; words(g, say.head, W / 2, 128, 620, 96, 74, { color: '#fff', edge: 15, rows: 1 }); if (say.under) words(g, say.under, W / 2, 206, 560, 60, 50, { color: '#fff', edge: 12, rows: 1 }); g.restore(); }
    if (s.combo > 4 && s.comboT < .9 && !s.blow) { const k = 1 + Math.exp(-s.comboT * 16) * .3; g.save(); g.translate(W / 2, 1012); g.rotate(-.06); g.scale(k, k); g.direction = "ltr"; words(g, `×${s.combo}`, 0, 0, 400, 110, 100, { color: '#fff', edge: 18 }); g.restore(); } brand(g, say.url, 1196, .8, true); void f;
  }
  end(g) {
    const t = this.card, { say, s } = this, e = spring(clamp(t / .5)); g.fillStyle = STAGE[s.color] ?? s.color; g.fillRect(0, 0, W, H); const dark = '#10141d';
    if (say.head) words(g, say.head, W / 2, 210, 620, 130, 64, { color: dark, rows: 2 }); if (say.head && say.under) words(g, say.under, W / 2, 308, 560, 56, 44, { color: dark, rows: 1, weight: 700 });
    g.save(); g.translate(W / 2, 470); g.scale(e, e); words(g, say.big, 0, 0, 620, 220, 190, { color: dark, rows: 1 }); g.restore(); if (say.small && say.small !== say.head) words(g, say.small, W / 2, 616, 620, 110, 54, { color: dark, rows: 2, weight: 800 });
    if (say.stamp && t > .35) { const k = 1 + Math.exp(-(t - .35) * 16) * .9; g.save(); g.translate(W / 2, 768); g.rotate(-.1); inked(g, say.stamp, 0, 0, 380 * k, dark); g.restore(); }
    ['sky', 'sun', 'rose', 'leaf'].forEach((c, i) => put(g, `thumb-${c}`, 120 + i * 160, 1290 - 170 * spring(clamp((t - .15 - i * .06) / .45)), .78, (i - 1.5) * .07)); brand(g, say.url, 960, 1.25);
  }
}
let logo = null; export const loadLogo = () => logo ??= new Promise(ok => { const i = new Image(); i.onload = () => { logo.im = i; ok(i); }; i.onerror = () => ok(null); i.src = `${ART}logo.webp`; });
/** Whose it is, small enough not to be in the way. */
function brand(g, url, y, k = 1, light = false) { const im = logo?.im, name = 'meg', c = light ? '#fff' : '#10141d'; g.save(); g.translate(W / 2, y); g.scale(k, k); const w = wide(g, name, 56), all = (im ? 66 : 0) + w; if (im) g.drawImage(im, -all / 2, -32, 58, 58); words(g, name, -all / 2 + (im ? 66 : 0) + w / 2, 0, 300, 60, 56, { color: c, edge: light ? 10 : 0, rows: 1 }); if (url) words(g, url, 0, 54, 620, 40, 30, { color: c, edge: light ? 8 : 0, rows: 1, weight: 700 }); g.restore(); }

/** Writes down what a canvas shows and what is heard, as a video file. */
const KINDS = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
export const canFilm = () => typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream && KINDS.some(k => MediaRecorder.isTypeSupported(k));
export function record(canvas, noise) {
  const type = KINDS.find(k => MediaRecorder.isTypeSupported(k)), stream = canvas.captureStream(30), sound = noise?.track(); if (sound) stream.addTrack(sound.track); const r = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 5.5e6, audioBitsPerSecond: 128e3 }), bits = []; r.ondataavailable = e => e.data.size && bits.push(e.data); r.start(500);
  return { stop: () => new Promise(ok => { r.onstop = () => { sound?.drop(); stream.getTracks().forEach(x => x.stop()); const kind = type.split(';')[0]; ok(new File(bits, `meg.${kind === 'video/mp4' ? 'mp4' : 'webm'}`, { type: kind })); }; r.state === 'inactive' ? r.onstop() : r.stop(); }) };
}
