import AT from './fightart.js';
import { canvas } from './photo.js';
import { W, H, near } from '../core/fight.js';
/** The drawing side of the fight: one sheet of clay pictures, a letter that comes to life, and stamps that stay where they hit. */
/** Where the pictures are: next to this file on a computer, one floor up on a website. */
export const ART = new URL(/\/web\/[^/]*$/.test(import.meta.url) ? '../art/' : './art/', import.meta.url).href;
let sheet = null; export const art = () => sheet ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => { sheet.im = i; ok(i); }; i.onerror = no; i.src = `${ART}fight.webp`; });
/** A picture, by the middle of the frame it was drawn in. */
export function put(g, name, x, y, k = 1, rot = 0, { flip = 1, sx = 1, sy = 1, alpha = 1 } = {}) {
  const a = AT[name], im = sheet?.im; if (!a || !im || alpha <= 0) return; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(k * sx * flip, k * sy); if (alpha < 1) g.globalAlpha *= alpha; g.drawImage(im, a[0], a[1], a[2], a[3], a[4] - a[6] / 2, a[5] - a[7] / 2, a[2], a[3]); g.restore();
}
/** The headline letters of the page in the language it is in. */
let FONT = ''; export const type = () => { FONT = getComputedStyle(document.documentElement).getPropertyValue('--head').trim() || 'system-ui, sans-serif'; };
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)); export { mix, clamp };
/** Goes past the mark and comes back, the way something with weight does. */
export const spring = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.cos(t * Math.PI * 2.4) * Math.exp(-t * 5.2);

/** Words in as few lines as they need, as large as they can be. Japanese and Chinese may break anywhere, everybody else at spaces. */
export function fit(g, text, w, h, most, { weight = 900, lead = 1.08, rows = 3 } = {}) {
  if (!FONT) type();  const cjk = /[\u3040-\u30ff\u3400-\u9fff\u0e00-\u0e7f]/.test(text), list = cjk && /[、，]/.test(text), bits = list ? text.match(/[^、，]+[、，]?/g) : cjk ? [...text] : text.split(' '), glue = cjk ? '' : ' ';
  for (let s = most; s > 10; s *= .94) { g.font = `${weight} ${s}px ${FONT}`; const l = []; let a = ''; for (const b of bits) { const n = a ? a + glue + b : b; if (g.measureText(n).width <= w || !a) a = n; else { l.push(a); a = b; } } l.push(a); if (l.length <= rows && l.length * s * lead <= h && l.every(x => g.measureText(x).width <= w)) return { size: s, lines: l, lead: s * lead }; } return { size: 10, lines: [text], lead: 11 };
}
export function words(g, text, x, y, w, h, most, { color = '#111', weight = 900, rows = 3, edge = 0, edgeColor = '#111', align = 'center' } = {}) { const f = fit(g, text, w, h, most, { weight, rows }); g.font = `${weight} ${f.size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; f.lines.forEach((l, i) => { const Y = y + (i - (f.lines.length - 1) / 2) * f.lead; if (edge) { g.lineJoin = 'round'; g.lineWidth = edge; g.strokeStyle = edgeColor; g.strokeText(l, x, Y); } g.fillText(l, x, Y); }); return f; }
/** How wide a word is at a size. */
export const wide = (g, text, size, weight = 900) => { if (!FONT) type(); g.font = `${weight} ${size}px ${FONT}`; return g.measureText(text).width; };
const round = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };

/** A letter for people who have none at hand: what it is called where they live, and nothing on it that belongs to anybody. */
export function mock(title, color = '#EE3B33', seed = 1) {
  const c = canvas(400, 540), g = c.getContext('2d'); g.fillStyle = '#fbfcff'; g.fillRect(0, 0, 400, 540); g.fillStyle = color; g.fillRect(0, 0, 400, 62); g.fillStyle = 'rgba(255,255,255,.94)'; g.beginPath(); g.arc(44, 31, 17, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(76, 20, 120, 9); g.fillRect(76, 36, 76, 7);
  g.fillStyle = '#c9d2e0'; let r = seed * 7919 % 97; for (let i = 0; i < 9; i++) { r = r * 31 % 97; round(g, 34, 92 + i * 22, i % 4 === 3 ? 150 : 250 + r * .8, 8, 4); g.fill(); } words(g, title, 200, 452, 350, 118, 62, { color: '#15181f', rows: 2 }); return c;
}

/** One letter that has had enough of lying around. */
export class Beast {
  constructor(paper, { own = false } = {}) { const k = 400 / Math.max(paper.width, paper.height * .74); this.w = Math.round(paper.width * k); this.h = Math.round(paper.height * k); this.own = own; this.c = canvas(this.w, this.h); const g = this.c.getContext('2d'); round(g, 0, 0, this.w, this.h, 16); g.clip(); g.drawImage(paper, 0, 0, this.w, this.h); this.marks = 0; }
  /** A stamp, where it hit. It stays on the paper, so by the end you can hardly read who it was from. */
  stamp(text, u, v, color, rot = 0, k = 1) { const g = this.c.getContext('2d'); g.save(); g.globalCompositeOperation = 'source-atop'; g.translate(clamp(u, .1, .9) * this.w, clamp(v, .06, .94) * this.h); g.rotate(rot); inked(g, text, 0, 0, 176 * k, color); g.restore(); this.marks++; }
  /** x, y: its middle. k: how large. o.open: its mouth. o.look: where it looks. o.up: how far it has come to life. o.hurt: seconds since it was hit. */
  draw(g, x, y, k, t, { open = 0, look = [0, 0], up = 1, hurt = 9, held = 0, rot = 0, blink = 0, limbs = up } = {}) {
    const { w, h } = this, hit = Math.exp(-hurt * 13), sx = 1 + hit * .1, sy = 1 - hit * .12, wob = up * (1 - held * .6); g.save(); g.translate(x, y); g.rotate(rot + Math.sin(t * 3.1) * .035 * wob); g.scale(k * sx, k * sy);
    const seam = .56 * h - h / 2, o = clamp(open) * clamp(up * 1.6 - .5), M = .3 + o * .7, mh = (54 + o * 122) * (w / 300) * clamp(up * 2 - .7), gap = mh * .72, bob = Math.abs(Math.sin(t * 6)) * 5 * wob;
    if (limbs > 0) { const l = spring(clamp(limbs)), step = Math.sin(t * 9) * .16 * (1 - held); for (const s of [-1, 1]) { put(g, 'leg', s * w * .24, h / 2 + gap / 2 + 62 * l - 10 - Math.max(0, s * Math.sin(t * 9)) * 13 * (1 - held), 1.02 * l, s * step * .4, { flip: s }); } for (const s of [-1, 1]) put(g, 'arm', s * (w / 2 + 92 * l), -h * .06 + Math.sin(t * 5 + s) * 9, 1.12 * l, s * (Math.sin(t * 5.2 + s * 1.3) * .16 - .1 + held * .5), { flip: s }); }
    this.half(g, 0, seam + h / 2, -h / 2 - gap / 2 - bob, t, wob, hit, 1); this.half(g, seam + h / 2, h - (seam + h / 2), seam + gap / 2, t, wob, hit, 0);
    if (mh > 6) { const n = o < .22 ? 0 : o < .5 ? 1 : o < .82 ? 2 : 3, a = AT[`maw${n}`]; put(g, `maw${n}`, 0, seam - bob / 2, 1, 0, { sx: w * 1.0 / a[2], sy: mh / a[3] }); }
    const e = spring(clamp(up * 1.7 - .25)), ey = seam - gap / 2 - bob - h * .235, er = w * .155; if (e > 0) for (const s of [-1, 1]) { const ex = s * w * .185, wide = 1 + hit * .22; put(g, 'ball', ex, ey, er / 60 * e, 0, { sx: wide, sy: wide * (1 - blink * .9) }); if (blink < .6) { const l = Math.hypot(look[0], look[1]) || 1, r = Math.min(1, l / 90) * er * .4; put(g, 'pupil', ex + look[0] / l * r, ey + look[1] / l * r, er / 60 * .78 * e * (1 - hit * .35 - held * .25)); } put(g, 'brow', ex - s * w * .012, ey - er * (.98 + hit * .4 + held * .35), w / 330 * 1.02 * e, (hit > .3 || held > .5 ? s * .3 : -s * .4) , { flip: s, sx: 1.05 }); }
    g.restore();
  }
  /** Half the sheet, in strips, so that it moves like paper and not like a board. */
  half(g, from, len, top, t, wob, hit, upper) { const { w } = this, n = 16, s = len / n; for (const pass of [0, 1]) for (let i = 0; i < n; i++) { const y = from + i * s, d = upper ? 1 - i / n : i / n, dx = Math.sin(t * 4 + y * .012) * 7 * wob * d + Math.sin(t * 38) * hit * 7; if (pass) g.drawImage(this.c, 0, y, w, Math.min(s + 1, this.h - y), -w / 2 + dx, top + i * s, w, s + 1); else { g.fillStyle = 'rgba(16,24,44,.32)'; if (i > 0 && i < n - 1) g.fillRect(-w / 2 + dx + 7, top + i * s + 11, w, s + 1); } } }
}

/** The mark a stamp leaves: a frame and a word in one color, thin in places like real ink. */
const inks = new Map(); export function inked(g, text, x, y, w, color) {
  const key = `${text}|${color}`; let c = inks.get(key); if (!c) { c = canvas(400, 150); const q = c.getContext('2d'); q.strokeStyle = q.fillStyle = color; q.lineWidth = 13; round(q, 10, 10, 380, 130, 20); q.stroke(); words(q, text, 200, 80, 336, 96, 92, { color, rows: 1 }); q.globalCompositeOperation = 'destination-out'; let r = 7; for (let i = 0; i < 260; i++) { r = (r * 16807) % 2147483647; const a = r % 400, b = (r >> 9) % 150, s = 1 + (r >> 17) % 4; q.globalAlpha = .55; q.fillRect(a, b, s, s); } inks.set(key, c); } g.drawImage(c, x - w / 2, y - w * .1875, w, w * .375);
}

/** What flies about: scraps of paper, stars when something bursts. All of it follows from the number it began with. */
export class Bits { constructor() { this.l = []; this.r = 1234567; } rnd() { this.r = (this.r * 16807) % 2147483647; return this.r / 2147483647; }
  burst(x, y, n, k = 1, colors = ['#ffffff', '#dfe6f2']) { for (let i = 0; i < n && this.l.length < 260; i++) { const a = this.rnd() * 6.283, v = (180 + this.rnd() * 620) * k; this.l.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260 * k, r: this.rnd() * 6, vr: (this.rnd() - .5) * 16, s: (10 + this.rnd() * 26) * k, t: 0, life: .5 + this.rnd() * .6, c: colors[i % colors.length] }); } }
  step(dt) { for (const p of this.l) { p.t += dt; p.vy += 1500 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; } this.l = this.l.filter(p => p.t < p.life && p.y < H + 80); }
  draw(g) { for (const p of this.l) { g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.cos(p.r * 1.7)); g.fillStyle = p.c; const k = 1 - Math.max(0, p.t / p.life - .7) / .3; g.fillRect(-p.s / 2 * k, -p.s * .35 * k, p.s * k, p.s * .7 * k); g.restore(); } } }

/** The letter fluttering by, for pages that only want the one. */
export const FRAMES = { letter: [0, 1, 2, 3], fine: [0, 1, 2, 3], gym: [0, 1, 2, 3], tax: [0, 1, 2, 1] };
/** One of the small ones, by the depth it is at. */
export function small(g, f, t) { const k = near(f.z), n = FRAMES[f.kind] ?? FRAMES.letter, i = n[Math.floor(t * (f.kind === 'letter' ? 11 : 8) + f.id) % n.length], hit = Math.exp(-f.hurt * 13), fade = clamp(f.t * 6); if (f.kind === 'wad') return put(g, 'wad', f.x, f.y, k * 1.05, f.t * 9, { alpha: fade }); put(g, `${f.kind}${i}`, f.x, f.y, k * (f.kind === 'letter' ? 1.02 : f.kind === 'fine' ? .98 : 1.05), Math.sin(t * 4 + f.id) * .08 + hit * .2, { sx: 1 + hit * .16, sy: 1 - hit * .2, alpha: fade, flip: f.id % 2 ? 1 : -1 }); }
export { W, H, near };
