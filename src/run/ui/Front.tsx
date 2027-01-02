/* A shop, painted while you watch: the wall is the brand's color, the awning is its stripe, the window holds what it sells and
   empties as the day goes, and everybody the forecast says is coming walks up to the door. Two canvases: the building, drawn
   again only when something on it changes, and the street in front of it, drawn every frame. Where things are is src/run/
   front.ts; the photographs are scripts/art/run/front.py's. */
import { useEffect, useRef } from "react";
import type { Bi } from "../../bi";
import { CELL } from "../../line/crowd";
import { clamp, dark, type Flow, PIC, place, seenAt, step, street } from "../front";
import { type Band, contrast, INK, mixed } from "../look";
import type { Ware } from "../sample";
import { load, still, useSay, type Worn, paints } from "./kit";

export type Scene = { name: string; worn: Worn; wares: Ware[]; /** how full each ware's part of the window is, 0 to 1 */ stock: number[]; hour: number; flow: Flow };
type Box = { x0: number; y0: number; x1: number; y1: number };
const SERIF = '"Newsreader","Newsreader Georgia","Newsreader Times","Iowan Old Style","Georgia","Noto Serif SC","Songti SC","STSong",serif';
/** Where something stands in its own picture: its shadow isn't it. */
const edges = new Map<string, Box>();
function boundsOf(k: string, i: HTMLImageElement | HTMLCanvasElement): Box { const had = edges.get(k); if (had) return had; const n = 64, c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d", { willReadFrequently: true })!; g.drawImage(i, 0, 0, n, n); const b = { x0: 1, y0: 1, x1: 0, y1: 0 }; try { const d = g.getImageData(0, 0, n, n).data; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 190) { b.x0 = Math.min(b.x0, x / n); b.x1 = Math.max(b.x1, (x + 1) / n); b.y0 = Math.min(b.y0, y / n); b.y1 = Math.max(b.y1, (y + 1) / n); } } catch { /* read from another host */ } const out = b.x1 > b.x0 ? b : { x0: 0, y0: 0, x1: 1, y1: 1 }; edges.set(k, out); return out; }

const ROWS = [[0, 2], [1, 3], [4, 5]];
/** Six in front and five behind, two things a shelf, the best seller on the lowest: [ware, x, shelf, behind]. */
function spots(n: number): [number, number, number, boolean][] { const out: [number, number, number, boolean][] = []; ROWS.forEach((r, s) => { const [a, b] = r.map(i => (i < n ? i : i % Math.max(1, n))); for (let i = 0; i < 5; i++) out.push([i < 3 ? a : b, (i + 1) / 6, s, true]); for (let i = 0; i < 6; i++) out.push([i < 3 ? a : b, (i + .5) / 6, s, false]); }); return out; }

class Stage {
  W = 0; H = 0; D = 1; P = { x: 0, y: 0, w: 1, h: 1 }; s!: Scene; ready = false; night = -1; key = ""; shown: number[] = []; pops = new Map<number, number>(); door = 0; wide = 0; last = 0; id = 0; on = true; t = 0;
  st = street(11); pics: Record<string, HTMLImageElement | HTMLCanvasElement | null> = {}; cloth = document.createElement("canvas"); carton = document.createElement("canvas"); herd = document.createElement("canvas"); at: [number, number, number, boolean][] = [];
  readonly under: HTMLCanvasElement; readonly over: HTMLCanvasElement; readonly share?: number;
  constructor(under: HTMLCanvasElement, over: HTMLCanvasElement, share?: number) { this.under = under; this.over = over; this.share = share; }
  size(W: number, H: number) { if (!W || !H || (W === this.W && H === this.H)) return; this.W = W; this.H = H; this.D = Math.min(2, window.devicePixelRatio || 1); this.P = place(W, H, this.share); for (const [c, h] of [[this.under, H], [this.over, this.tall()]] as const) { c.width = Math.round(W * this.D); c.height = Math.round(h * this.D); c.style.height = `${h}px`; } this.st.left = -(this.P.x + this.P.w * this.mid()) / this.m(); this.night = -1; this.key = ""; void this.fetch(); }
  m() { return this.P.w * PIC.metre; } mid() { return (PIC.door.x0 + PIC.door.x1) / 2; } tall() { return Math.ceil(this.P.h * .47); }
  async fetch() { const big = this.P.w * this.D > 940 ? "" : "-m", want = { front: `img/run/front${big}.webp`, awning: `img/run/awning${big}.webp`, crowd: "media/plan/line.webp" }; await Promise.all([...Object.entries(want).map(async ([k, p]) => { this.pics[k] = await load(p); }), this.food()]); await (document.fonts?.load?.('600 60px "Newsreader"', this.s.name || "A").catch(() => null) ?? null); this.ready = !!this.pics.front && !!this.pics.awning; this.night = -1; this.key = ""; this.paint(); this.tick(0, true); this.under.dataset.on = this.over.dataset.on = this.ready ? "1" : ""; if (this.ready) this.under.dispatchEvent(new CustomEvent("rn:ready", { bubbles: true })); }
  async food() { await Promise.all(this.s.wares.map(async w => { const i = await paints(w.pic); this.pics[w.pic] = i; if (i) boundsOf(w.pic, i); })); this.at = spots(this.s.wares.length); this.shown = this.fill(); }
  fill() { const by = new Map<number, number>(); return this.at.map(([w, , , ], i) => { const k = by.get(w) ?? 0; by.set(w, k + 1); const all = this.at.filter(a => a[0] === w).length, order = this.at.map((a, j) => [a, j] as const).filter(([a]) => a[0] === w).sort((a, b) => Number(a[0][3]) - Number(b[0][3]) || a[1] - b[1]).findIndex(([, j]) => j === i); return order < Math.ceil(clamp(this.s.stock[w] ?? 1) * all - .25) ? 1 : 0; }); }
  set(s: Scene) { const first = !this.s, wares = this.s?.wares; this.s = s; if (first) return; if (wares !== s.wares) { void this.food().then(() => { this.key = ""; this.paint(); }); return; } const now = this.fill(); now.forEach((v, i) => { if (v && !this.shown[i]) this.pops.set(i, performance.now() + (i % 11) * 34); else if (!v) this.pops.delete(i); }); const moved = now.some((v, i) => v !== this.shown[i]); this.shown = now; this.paint(); if (moved && !this.pops.size) this.window(); }

  /** The awning in its stripe: each band drawn over the slope and the lip, then lit by the photograph of a white one. */
  dye(b: Band[]) { const c = this.cloth, w = this.under.width, k = this.D, { x, y, w: pw, h: ph } = this.P, a = this.pics.awning; c.width = w; c.height = Math.round((y + ph * .46) * k); const g = c.getContext("2d")!; if (!a) return; g.setTransform(k, 0, 0, k, 0, 0); const sum = b.reduce((s, v) => s + v.w, 0) || 1, X = (v: number) => x + v * pw, Y = (v: number) => y + v * ph;
    for (const q of [PIC.slope, PIC.lip]) { let at = 0; for (const v of b) { const l = at, r = at += v.w / sum, p = (i: number, j: number, t: number) => [X(q[i][0] + (q[j][0] - q[i][0]) * t), Y(q[i][1] + (q[j][1] - q[i][1]) * t)] as const, [ax, ay] = p(0, 1, l), [bx, by] = p(0, 1, r), [cx, cy] = p(3, 2, r), [dx, dy] = p(3, 2, l); g.fillStyle = v.c; g.beginPath(); g.moveTo(ax - .3, ay - 2); g.lineTo(bx + .3, by - 2); g.lineTo(cx + .3, cy + 2); g.lineTo(dx - .3, dy + 2); g.fill(); } }
    g.globalCompositeOperation = "multiply"; g.drawImage(a, x, y, pw, ph); g.globalAlpha = .6; g.drawImage(a, x, y, pw, ph); g.globalAlpha = 1; g.fillStyle = "rgba(92,40,52,.10)"; g.fillRect(0, Y(PIC.lip[0][1]), this.W, ph); g.globalCompositeOperation = "destination-in"; g.drawImage(a, x, y, pw, ph); if (this.night > .02) { g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(34,36,82,${(this.night * .36).toFixed(3)})`; g.fillRect(0, 0, this.W, this.H); } g.globalCompositeOperation = "source-over"; }

  paint() {
    if (!this.ready) return; const n = Math.round(dark(this.s.hour) * 24) / 24, key = [this.s.name, this.s.worn.look.wall, this.s.worn.bands.map(b => b.c + b.w.toFixed(3)).join(), n].join("|"); if (key === this.key) return; this.key = key; this.night = n; const g = this.under.getContext("2d")!, { W, H, D } = this, { x, y, w, h } = this.P, f = this.pics.front!, wall = this.s.worn.look.wall, pave = y + h * PIC.pave;
    this.dye(this.s.worn.bands); this.tie(this.s.worn.bands); g.setTransform(D, 0, 0, D, 0, 0); g.globalCompositeOperation = "source-over"; g.fillStyle = wall; g.fillRect(0, 0, W, H);
    // the pavement goes on past the picture, its joints with it
    if (x > 0) { g.save(); g.beginPath(); g.rect(0, pave - 2, x + 1, H - pave + 2); g.clip(); g.drawImage(f, 1, f.height * PIC.pave + 3, 1, f.height * (1 - PIC.pave) - 4, 0, pave, x + 1, H - pave); g.strokeStyle = "rgba(150,138,120,.5)"; g.lineWidth = Math.max(1, w * .0012); for (let k = -2; k > -14; k--) { g.beginPath(); g.moveTo(x + w * (.5 + k * .2159), pave); g.lineTo(x + w * (.5 + k * .2598), H); g.stroke(); } g.restore(); }
    g.drawImage(f, x, y, w, h);
    if (n > .01) {
      g.globalCompositeOperation = "multiply"; g.fillStyle = mixed("#FFFFFF", "#7376B4", n * .82); g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over";
      // a lamp gives the wall its own color back, a little warmer; then the lamp itself again, over its light
      const lit = mixed(wall, "#FFE3B4", .34), [lr, lg, lb] = [1, 3, 5].map(i => parseInt(lit.slice(i, i + 2), 16)), at = (a: number) => `rgba(${lr},${lg},${lb},${(a * n).toFixed(3)})`; for (const [lx, ly] of PIC.lamps) { g.save(); g.translate(x + lx * w, y + (ly + .10) * h); g.scale(1.25, .62); const r = w * .19, l = g.createRadialGradient(0, -r * .42, 0, 0, 0, r); l.addColorStop(0, at(.95)); l.addColorStop(.3, at(.62)); l.addColorStop(.65, at(.2)); l.addColorStop(1, at(0)); g.fillStyle = l; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); const a = .0165, t = .046, q = .096; g.drawImage(f, f.width * (lx - a), f.height * t, f.width * a * 2, f.height * (q - t), x + (lx - a) * w, y + t * h, a * 2 * w, (q - t) * h); } g.globalCompositeOperation = "screen";
      for (const [lx, r, a] of [[(PIC.glass.x0 + PIC.glass.x1) / 2, .3, .5], [this.mid(), .15, .6]] as const) { g.save(); g.translate(x + lx * w, pave + h * .012); g.scale(1, .2); const R = w * r, l = g.createRadialGradient(0, 0, 0, 0, 0, R); l.addColorStop(0, `rgba(255,196,120,${(a * n).toFixed(3)})`); l.addColorStop(1, "rgba(255,186,110,0)"); g.fillStyle = l; g.fillRect(-R, 0, R * 2, R * 2); g.restore(); }
      g.globalCompositeOperation = "source-over";
    }
    this.sign(g, n); this.window(); this.leaf(); this.dress(n);
  }
  /** The name, in letters that stand off the wall. */
  sign(g: CanvasRenderingContext2D, n: number) {
    const s = this.s.name.trim(); if (!s) return; const { x, y, w, h } = this.P, b = PIC.sign, bw = (b.x1 - b.x0) * w * .94, bh = (b.y1 - b.y0) * h, wall = this.s.worn.look.wall, pale = contrast("#FFFFFF", wall) >= 1.75; let px = bh * 1.14; g.save(); g.textAlign = "center"; g.textBaseline = "alphabetic"; g.font = `600 ${px}px ${SERIF}`; try { (g as unknown as { letterSpacing: string }).letterSpacing = "-.012em"; } catch { /* older Safari */ } const wide = g.measureText(s).width; if (wide > bw) { px *= bw / wide; g.font = `600 ${px}px ${SERIF}`; }
    const m = g.measureText(s), cx = x + (b.x0 + b.x1) / 2 * w, cy = y + (b.y0 + b.y1) / 2 * h + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2, deep = Math.max(2, px * .055), face = pale ? mixed("#FFFFFF", "#C9CBEA", n * .25) : mixed(INK, "#FFFFFF", 0), side = pale ? mixed("#D8CEC9", "#6E6C96", n * .5) : "#4A4E58";
    g.fillStyle = mixed(wall, "#2A1230", .62); g.globalAlpha = .55 * (1 - n * .3); g.filter = "none"; g.shadowColor = mixed(wall, "#2A1230", .72); g.shadowBlur = px * .1 * this.D; g.shadowOffsetX = px * .10 * this.D; g.shadowOffsetY = px * .13 * this.D; g.fillText(s, cx, cy); g.shadowColor = "transparent"; g.globalAlpha = 1;
    g.fillStyle = side; for (let i = deep; i > .5; i -= .75) g.fillText(s, cx + i * .62, cy + i * .8); g.fillStyle = face; g.fillText(s, cx, cy); g.restore();
  }
  /** What is in the window. It is lit from inside, so the night leaves it alone. */
  window() {
    if (!this.ready) return; const g = this.under.getContext("2d")!, { x, y, w, h } = this.P, G = PIC.glass, f = this.pics.front!, now = performance.now(), gx = x + G.x0 * w, gy = y + G.y0 * h, gw = (G.x1 - G.x0) * w, gh = (G.y1 - G.y0) * h; g.setTransform(this.D, 0, 0, this.D, 0, 0); g.save(); /* on whole dots: a row half covered keeps a little of every picture ever drawn in it */ const k0 = this.D, rx = Math.ceil(gx * k0) / k0, ry = Math.ceil(gy * k0) / k0; g.beginPath(); g.rect(rx, ry, Math.floor((gx + gw) * k0) / k0 - rx, Math.floor((gy + gh) * k0) / k0 - ry); g.clip(); g.drawImage(f, f.width * G.x0, f.height * G.y0, f.width * (G.x1 - G.x0), f.height * (G.y1 - G.y0), gx, gy, gw, gh);
    this.at.forEach(([i, u, s, back], k) => { if (!this.shown[k]) return; const ware = this.s.wares[i], pic = ware && this.pics[ware.pic]; if (!pic) return; const b = boundsOf(ware.pic, pic), born = this.pops.get(k), p = born === undefined ? 1 : clamp((now - born) / 420), grow = born === undefined ? 1 : p <= 0 ? 0 : 1 + Math.sin(p * Math.PI) * .22 * (1 - p) - (1 - p) ** 3; if (grow <= 0) return; const size = w * .066 * grow, high = b.y1 - b.y0, wide = b.x1 - b.x0, k2 = size / Math.max(high * 1.18, wide), X = gx + gw * (.035 + .93 * u), Y = y + PIC.shelves[s] * h - (back ? h * .0075 : 0); g.globalAlpha = back ? .92 : 1; g.drawImage(pic, X - (b.x0 + wide / 2) * k2, Y - b.y1 * k2 + h * .003, k2, k2); });
    g.globalAlpha = .13 * (1 - this.night * .8); g.fillStyle = "#FFFFFF"; for (const [a, c] of [[.14, .12], [.3, .045]]) { g.beginPath(); g.moveTo(gx + gw * (a + .16), gy); g.lineTo(gx + gw * (a + c + .16), gy); g.lineTo(gx + gw * (a + c - .1), gy + gh); g.lineTo(gx + gw * (a - .1), gy + gh); g.fill(); } g.restore();
    g.save(); g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0); const k = this.D; g.beginPath(); g.rect(0, 0, this.under.width, (y + h * .46) * k); g.clip(); g.drawImage(this.cloth, 0, 0); g.restore();
  }
  /** The door, as far open as it is: its leaf swings in on its left side. */
  leaf() {
    if (!this.ready) return; const g = this.under.getContext("2d")!, { x, y, w, h } = this.P, d = PIC.door, f = this.pics.front!, L = { x0: .2843, x1: .4239, y0: .4125, y1: .9015 }, X = x + L.x0 * w, Y = y + L.y0 * h, lw = (L.x1 - L.x0) * w, lh = (L.y1 - L.y0) * h, o = this.door, e = o * o * (3 - 2 * o) * 1.16; void d; g.setTransform(this.D, 0, 0, this.D, 0, 0); g.save(); g.beginPath(); g.rect(X, Y, lw, lh); g.clip();
    const tint = (a: number) => { if (this.night > .01) { g.globalCompositeOperation = "multiply"; g.fillStyle = mixed("#FFFFFF", "#7376B4", this.night * .82 * a); g.fillRect(X, Y, lw, lh); g.globalCompositeOperation = "source-over"; } };
    if (o < .01) { g.drawImage(f, f.width * L.x0, f.height * L.y0, f.width * (L.x1 - L.x0), f.height * (L.y1 - L.y0), X, Y, lw, lh); tint(1); const p = PIC.pane; if (this.night > .01) g.drawImage(f, f.width * p.x0, f.height * p.y0, f.width * (p.x1 - p.x0), f.height * (p.y1 - p.y0), x + p.x0 * w, y + p.y0 * h, (p.x1 - p.x0) * w, (p.y1 - p.y0) * h); }
    else {
      g.fillStyle = "#F4D9A6"; g.fillRect(X, Y, lw, lh); g.fillStyle = "#D2A76C"; g.beginPath(); g.moveTo(X, Y + lh); g.lineTo(X + lw * .1, Y + lh * .83); g.lineTo(X + lw, Y + lh * .83); g.lineTo(X + lw, Y + lh); g.fill(); const c = Math.cos(e), s = Math.sin(e), N = 26; for (let i = 0; i < N; i++) { const u = i / N, v = (i + 1) / N, q = (a: number) => 1 / (1 + a * s * .42), px = (a: number) => X + lw * a * c * q(a), k = q((u + v) / 2), sh = lh * k; g.drawImage(f, f.width * (L.x0 + (L.x1 - L.x0) * u), f.height * L.y0, f.width * (L.x1 - L.x0) / N + .6, f.height * (L.y1 - L.y0), px(u), Y + (lh - sh) * .62, Math.max(.7, px(v) - px(u) + .7), sh); }
      g.fillStyle = `rgba(70,40,30,${(.16 * o).toFixed(3)})`; g.fillRect(X, Y, lw * c / (1 + s * .42), lh); tint(.3);
    } g.restore(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect((X - 2) * this.D, 0, (lw + 4) * this.D, (y + h * .46) * this.D); g.clip(); g.drawImage(this.cloth, 0, 0); g.restore();
  }
  /** The ten of them at the size they are drawn at, in this light. */
  dress(n: number) { const p = this.pics.crowd; if (!p) return; const m = this.m() * this.D, w = Math.round(CELL.wide * m), h = Math.round(CELL.high * m), c = this.herd; c.width = w * 10; c.height = h; const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.drawImage(p, 0, 0, CELL.w * 10, CELL.h, 0, 0, w * 10, h); if (n > .02) { g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(36,38,86,${(n * .34).toFixed(3)})`; g.fillRect(0, 0, w * 10, h); } }

  /** What people carry home: a white box tied with the brand's own stripe. */
  tie(b: Band[]) { const c = this.carton, n = Math.max(40, Math.round(.5 * this.m() * this.D * 1.1)); c.width = c.height = n; const g = c.getContext("2d")!; g.scale(n, n); const face = (q: number[][], fill: string) => { g.fillStyle = fill; g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }, sum = b.reduce((s, v) => s + v.w, 0) || 1;
    face([[.10, .40], [.72, .40], [.72, .90], [.10, .90]], "#F7F1E8"); face([[.72, .40], [.92, .28], [.92, .76], [.72, .90]], "#D9CFC2"); face([[.10, .40], [.30, .28], [.92, .28], [.72, .40]], "#FFFDF8"); let at = 0; for (const v of b) { const l = .28 + .26 * at, r = .28 + .26 * (at += v.w / sum); face([[l, .40], [r, .40], [r, .90], [l, .90]], v.c); face([[l, .40], [r, .40], [r + .2, .28], [l + .2, .28]], v.c); }
    face([[.10, .40], [.72, .40], [.72, .425], [.10, .425]], "rgba(70,40,30,.10)"); g.strokeStyle = "#E9DFD2"; g.lineWidth = .045; g.lineCap = "round"; g.beginPath(); g.moveTo(.38, .345); g.quadraticCurveTo(.5, .05, .64, .345); g.stroke(); }

  tick(dt: number, force = false) {
    if (!this.ready) return; this.t += dt; if (dt) step(this.st, this.s.flow, dt); const busy = this.st.all.some(w => w.go === "enter" || (w.go === "out" && w.t < 1)), to = busy ? 1 : 0, was = this.door; this.door = clamp(this.door + Math.sign(to - this.door) * Math.min(Math.abs(to - this.door), dt * (to ? 3.4 : 1.9))); if (Math.abs(this.door - was) > .001 || force) this.leaf();
    if (this.pops.size) { const now = performance.now(); this.window(); for (const [k, b] of this.pops) if (now - b > 430) this.pops.delete(k); if (!this.pops.size) this.window(); }
    const g = this.over.getContext("2d")!, { x, y, w: pw, h } = this.P, m = this.m(), top = this.H - this.tall(), c = this.herd, cw = c.width / 10; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.over.width, this.over.height); if (!c.width) return; g.setTransform(this.D, 0, 0, this.D, 0, -top * this.D);
    for (const a of [...this.st.all].sort((p, q) => p.z - q.z)) {
      const k = 1 + a.z * .09 - a.deep * .12, X = x + this.mid() * pw + a.x * m, Y = y + h * (PIC.ground - .006 + a.z * .062 - a.deep * .05), back = a.go === "out" || a.go === "turn", moving = a.go !== "stand", ph = a.x / .36 * Math.PI + a.phase, hop = moving ? Math.abs(Math.sin(ph)) * .05 : Math.max(0, Math.sin(this.t * 2.1 + a.phase * 3) - .6) * .035, lean = moving ? Math.sin(ph) * .032 + (back ? -.02 : .02) : Math.sin(this.t * 1.3 + a.phase) * .012, W = CELL.wide * m * k, H = CELL.high * m * k; g.globalAlpha = seenAt(a);
      g.fillStyle = "rgba(52,34,40,.20)"; g.beginPath(); g.ellipse(X + .07 * m, Y - .012 * m, .30 * m * k * (1 - hop * 1.4), .062 * m * k, 0, 0, 7); g.fill();
      g.save(); g.translate(X, Y - hop * m); g.scale(back ? -1 : 1, 1); g.rotate(back ? -lean : lean); g.drawImage(c, a.who * cw, 0, cw, c.height, -W / 2, -H + CELL.drop * m * k, W, H); if (a.box) { const s = .5 * m * k; g.drawImage(this.carton, .05 * m, -.70 * m * k, s, s); } g.restore();
    } g.globalAlpha = 1;
  }
  run = (now: number) => { this.id = 0; if (!this.on) return; const dt = this.last ? Math.min(.05, (now - this.last) / 1000) : 0; this.last = now; this.tick(dt); this.id = requestAnimationFrame(this.run); };
  go(on: boolean) { this.on = on; if (on && !this.id && !still()) { this.last = 0; this.id = requestAnimationFrame(this.run); } else if (!on && this.id) { cancelAnimationFrame(this.id); this.id = 0; } }
  /** For somebody who asked for no motion: the street as it stands after a while. */
  freeze() { for (let i = 0; i < 400; i++) step(this.st, this.s.flow, .04); this.tick(0, true); }
}

const SAID: Bi = { en: "A shopfront in your color, its awning striped with what it sells, and people walking in", zh: "您颜色的店面，雨棚的条纹来自您卖的东西，人们正走进店里" };
export function Front(p: Scene & { className?: string; share?: number }) {
  const { b } = useSay(), box = useRef<HTMLDivElement>(null), under = useRef<HTMLCanvasElement>(null), over = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null), now = useRef<Scene>(p); now.current = p;
  useEffect(() => {
    const el = box.current, u = under.current, o = over.current; if (!el || !u || !o) return; const s = new Stage(u, o, p.share); stage.current = s; s.set(now.current); const fit = () => s.size(el.clientWidth, el.clientHeight); fit(); let near = true; const look = () => s.go(near && !document.hidden); if (still()) setTimeout(() => s.freeze(), 900); else look();
    const r = new ResizeObserver(fit), i = new IntersectionObserver(e => { near = e.some(x => x.isIntersecting); look(); }, { rootMargin: "80px" }); r.observe(el); i.observe(el); document.addEventListener("visibilitychange", look); return () => { s.go(false); r.disconnect(); i.disconnect(); document.removeEventListener("visibilitychange", look); stage.current = null; };
  }, []);
  useEffect(() => { stage.current?.set(now.current); if (still()) stage.current?.freeze(); }, [p.name, p.worn, p.wares, p.stock, p.hour, p.flow]);
  return <div ref={box} className={"rn-front" + (p.className ? " " + p.className : "")} role="img" aria-label={b(SAID)}><canvas ref={under} /><canvas ref={over} className="rn-st" /></div>;
}
