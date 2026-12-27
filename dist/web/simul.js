import { ART, html, me, t, useEffect, useLayoutEffect, useRef, useState } from './lib.js';
/**
 * The wall: 604 games of chess that she played at once, every move of every one of them. They were really played, by dev/six04.mjs, and lie
 * in simul.data.js. The wall shows them in the order in which she went from board to board. A tap on a board opens that game.
 */
export const SHAPES = { wide: { cols: 38, rows: 18, hole: [20, 4] }, tall: { cols: 22, rows: 34, hole: [18, 8] } };
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', NO = new Map([...A].map((c, i) => [c, i])), PROMO = { '.': 5, ',': 4, ';': 3, ':': 2 };
/** Pieces are 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king, and minus the same for Black. Square 0 is a1, 63 is h8. */
const BACK = [4, 2, 3, 5, 6, 3, 2, 4], fresh = () => { const b = new Int8Array(64); BACK.forEach((p, i) => { b[i] = p; b[56 + i] = -p; b[8 + i] = 1; b[48 + i] = -1; }); return b; };
/** @returns [{ elo, end: 'w'|'d'|'l', moves: [[from, to, promotion]] }] */
export const games = text => text.split(' ').map(g => { const [, elo, end, m] = /^(\d+)([wdl])(.*)$/.exec(g), moves = []; for (let i = 0; i < m.length;) { const a = NO.get(m[i]), b = NO.get(m[i + 1]), p = PROMO[m[i + 2]] ?? 0; moves.push([a, b, p]); i += p ? 3 : 2; } return { elo: +elo, end, moves }; });
/** One move on a board, with castling, en passant and promotion. Returns the squares that look different now. */
export function step(b, [from, to, up]) {
  const p = b[from], s = Math.sign(p), k = Math.abs(p), seen = [from, to]; if (k === 1 && (to - from) % 8 && !b[to]) { b[to - 8 * s] = 0; seen.push(to - 8 * s); } b[to] = up ? up * s : p; b[from] = 0;
  if (k === 6 && Math.abs(to - from) === 2) { const [r, n] = to > from ? [from + 3, from + 1] : [from - 4, from - 1]; b[n] = b[r]; b[r] = 0; seen.push(r, n); } return seen;
}
/** Which board hangs where: row by row, around the place for the clock in the middle. */
export function places({ cols, rows, hole: [w, h] }) { const x0 = (cols - w) / 2, y0 = (rows - h) / 2, l = []; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (x < x0 || x >= x0 + w || y < y0 || y >= y0 + h) l.push([x, y]); return l; }
const LOOK = { '': ['#c4d6ee', '#a9c1e2'], w: ['#ffd84d', '#ffc61a'], d: ['#d9dfe8', '#c5cdd9'], l: ['#3b4458', '#2a3143'] }, WHITE = '#ffffff', BLACK = '#1b2333', LIT = '#fff3b8';
/** How far she is after a part of the time: slowly at first, so that one can follow, and slowly again when the last boards fall. */
export const pace = x => x >= 1 ? 1 : x <= 0 ? 0 : x * x * (3 - 2 * x);
/** Draws the wall and plays it. Its own small world, so that a film can move it on frame by frame. */
export class Wall {
  constructor(canvas, list, shape) { this.c = canvas; this.g = canvas.getContext('2d', { alpha: false }); this.list = list; this.shape = shape; this.at = places(shape); this.order = []; for (let r = 0, left = list.map((_, i) => i); left.length; r++) { for (const i of left) this.order.push(i); left = left.filter(i => list[i].moves.length > 2 * (r + 1)); } this.reset(); }
  reset() { this.boards = this.list.map(fresh); this.turn = new Int16Array(this.list.length); this.ended = this.list.map(() => ''); this.lit = []; this.n = 0; this.sum = { w: 0, d: 0, l: 0 }; }
  /** Every square is a whole number of dots, so that nothing is blurred. What is over goes between the boards. @param width room in points  @param dpr how many dots a point has */
  size(width, dpr = 1) { const { cols, rows } = this.shape, room = Math.floor((width * dpr + 4) / cols), q = Math.max(2, Math.floor(room / 8.6)), gap = Math.max(2, Math.min(room - 8 * q, Math.round(q * 1.4))); this.rim = gap > 3 ? 1 : 0; this.q = q; this.gap = gap; this.cell = 8 * q + gap; this.dpr = dpr; this.c.width = cols * this.cell - gap + 2 * this.rim; this.c.height = rows * this.cell - gap + 2 * this.rim; this.c.style.width = `${this.c.width / dpr}px`; this.c.style.height = `${this.c.height / dpr}px`; this.all(); }
  all() { const { g } = this; g.fillStyle = this.ground ?? '#fff'; g.fillRect(0, 0, this.c.width, this.c.height); this.list.forEach((_, i) => this.board(i)); }
  board(i) { if (this.rim) { const [x, y] = this.at[i], w = 8 * this.q + 2; this.g.fillStyle = LOOK[this.ended[i]][1]; this.g.fillRect(x * this.cell, y * this.cell, w, w); } for (let s = 0; s < 64; s++) this.square(i, s); }
  square(i, s, lit) { const { g, q } = this, x = this.at[i][0] * this.cell + this.rim, y = this.at[i][1] * this.cell + this.rim, f = s & 7, r = s >> 3, p = this.boards[i][s]; g.fillStyle = p ? p > 0 ? WHITE : BLACK : lit ? LIT : LOOK[this.ended[i]][(f + r) & 1 ? 0 : 1]; g.fillRect(x + f * q, y + (7 - r) * q, q, q); if (p && lit) { g.fillStyle = LIT; const e = Math.max(1, q / 4 | 0); g.fillRect(x + f * q, y + (7 - r) * q + q - e, q, e); } }
  /** One visit to one board: they have answered, she moves. */
  visit(now) { const i = this.order[this.n++], { moves, end } = this.list[i], b = this.boards[i], k = this.turn[i]; let seen = []; for (const m of [moves[k - 1], moves[k]]) if (m) seen = seen.concat(step(b, m)); this.turn[i] = k + 2; if (k + 1 >= moves.length - 1) { if (moves[k + 1]) step(b, moves[k + 1]); this.ended[i] = end; this.sum[end]++; this.board(i); return; } for (const s of seen) this.square(i, s, true); this.lit.push([now + 260, i, seen]); }
  /** Goes on to a part of the way, 0 to 1. */
  to(part, now) { const n = Math.round(part * this.order.length); while (this.n < n) this.visit(now); while (this.lit.length && (this.lit[0][0] <= now || part >= 1)) { const [, i, seen] = this.lit.shift(); if (!this.ended[i]) for (const s of seen) this.square(i, s); } return this.n / this.order.length; }
  /** Which board is under a point of the canvas. */
  under(x, y) { const u = Math.floor(x * this.dpr / this.cell), v = Math.floor(y * this.dpr / this.cell); return this.at.findIndex(([a, b]) => a === u && b === v); }
}
const clock = ms => `${Math.floor(ms / 6e4)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`, still = () => matchMedia('(prefers-reduced-motion: reduce)').matches, num = n => new Intl.NumberFormat(me().lang ?? 'en').format(n);
const NAME = ['', 'p', 'n', 'b', 'r', 'q', 'k'];
/** One of the games, big enough to follow. It plays by itself, and the line under it goes to any move. */
function Game({ g, n, close }) {
  const [k, setK] = useState(0), [on, setOn] = useState(true), box = useRef(), end = g.moves.length; useEffect(() => { box.current.focus(); const key = e => { if (e.key === 'Escape') close(); }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, []); useEffect(() => { if (!on || k >= end) return; const id = setTimeout(() => setK(k + 1), k ? Math.max(90, Math.min(520, 12000 / end)) : 700); return () => clearTimeout(id); }, [k, on]);
  const b = fresh(); let last = []; for (let i = 0; i < k; i++) last = step(b, g.moves[i]).slice(0, 2);
  return html`<div class="simulgame" onClick=${e => { if (e.target === e.currentTarget) close(); }}><div class="card1" role="dialog" aria-modal="true" tabindex="-1" ref=${box} aria-label=${t('wl.one', { n: n + 1, e: num(g.elo) })}><div class="mini8" onClick=${() => setOn(o => !o)}>${Array.from({ length: 64 }, (_, i) => { const s = (7 - (i >> 3)) * 8 + (i & 7), p = b[s]; return html`<i key=${i} class=${`${((i >> 3) + i) & 1 ? 'dark' : ''} ${last.includes(s) ? 'was' : ''}`}>${p ? html`<img src=${`${ART}c-${p > 0 ? 'w' : 'b'}${NAME[Math.abs(p)]}.webp`} alt="" />` : ''}</i>`; })}</div>
    <input type="range" min="0" max=${end} value=${k} style=${{ '--at': `${k / end * 100}%` }} aria-label=${t('ch.curve')} onInput=${e => { setOn(false); setK(+e.target.value); }} /><div class="row"><p><b>${t('wl.one', { n: n + 1, e: num(g.elo) })}</b><span>${k < end ? ' ' : t({ w: 'wl.won1', d: 'wl.even1', l: 'wl.lost1' }[g.end])}</span></p><button type="button" class="alt" onClick=${k >= end ? () => { setK(0); setOn(true); } : close}>${t(k >= end ? 'p.again' : 'close')}</button></div></div></div>`;
}
/** @param play what the button does that lets you play her  @param secs how long the whole of it takes on the screen */
export function Games604({ play, secs = 12 }) {
  const box = useRef(), cv = useRef(), W = useRef(), [d, setD] = useState(null), [v, setV] = useState({ ms: 0, w: 0, d: 0, l: 0, done: false }), [open, setOpen] = useState(-1), run = useRef(0);
  useEffect(() => { const el = box.current, near = new IntersectionObserver(async l => { if (!l.some(e => e.isIntersecting)) return; near.disconnect(); const m = await import('./simul.data.js'); setD({ list: games(m.default), r: m.RESULT }); }, { rootMargin: '900px' }); near.observe(el); return () => near.disconnect(); }, []);
  const show = part => { const w = W.current; setV({ ms: d.r.ms * part, ...w.sum, done: part >= 1 }); };
  const go = () => { const w = W.current, id = ++run.current; w.reset(); w.all(); if (still()) { w.to(1, 0); show(1); return; } let t0 = 0; const tick = now => { if (id !== run.current) return; t0 ||= now; const part = w.to(pace((now - t0) / 1000 / secs), now); show(part); if (part < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
  useLayoutEffect(() => { if (!d) return; const el = box.current, fit = () => { const all = el.clientWidth, shape = all < 640 ? SHAPES.tall : SHAPES.wide, wide = all < 640 ? all : Math.min(all, Math.max(640, innerHeight * .8 * shape.cols / shape.rows)), dpr = Math.min(3, devicePixelRatio || 1), old = W.current; if (old?.shape === shape && old.wide === wide) return; if (old?.shape === shape) { old.wide = wide; old.size(wide, dpr); return; } const w = W.current = new Wall(cv.current, d.list, shape), bg = getComputedStyle(document.body).backgroundColor; w.ground = /^rgba\(.*, 0\)$|^transparent$/.test(bg) ? '#fff' : bg; w.wide = wide; w.size(wide, dpr); el.style.setProperty('--hole', `${(shape.hole[0] * w.cell - w.gap) / dpr}px`); if (old) { run.current++; w.to(1, 0); w.all(); show(1); } }; fit(); const see = new IntersectionObserver(l => { if (l.some(e => e.isIntersecting)) { see.disconnect(); go(); } }, { threshold: .35 }), ro = new ResizeObserver(fit); see.observe(cv.current); ro.observe(el); return () => { run.current++; see.disconnect(); ro.disconnect(); }; }, [d]);
  const tap = e => { const r = cv.current.getBoundingClientRect(), i = W.current?.under(e.clientX - r.left, e.clientY - r.top) ?? -1; if (i >= 0) setOpen(i); };
  return html`<div class=${`simul ${v.done ? 'done' : ''}`} ref=${box}><div class="hang"><canvas ref=${cv} role="img" aria-label=${t('wl.h')} onClick=${tap}></canvas><div class="mid"><div><b>${num(v.w)}</b><span>${t('wl.w')}</span></div><div><b>${num(v.d)}</b><span>${t('wl.d')}</span></div><div><b>${num(v.l)}</b><span>${t('wl.l')}</span></div><div class="time"><b>${clock(v.ms)}</b><span>${t('wl.m')}</span></div></div></div>
    <div class="row wrap do"><p>${t('wl.tap')}</p><button type="button" class="alt" onClick=${go} disabled=${!d}>${t('p.again')}</button>${play && html`<button type="button" class="go" onClick=${play}>${t('wl.play')}</button>`}</div>${open >= 0 && html`<${Game} g=${d.list[open]} n=${open} close=${() => setOpen(-1)} />`}</div>`;
}
