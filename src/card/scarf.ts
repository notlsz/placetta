/* A guest's scarf, as it hangs on the wall of the page (src/site/card.ts): one of the ten animals behind a wooden rail, and over
   the rail everything they have knitted, the newest line at the top. A line is a visit, in the color of what they had; gold is
   from the crew and white is for coming with somebody. Drawn once, and again only for a line that is being knitted. */
import { GOLD, mixed, WHITE } from "../run/look";
import { CELL } from "../line/crowd";
import type { Kind } from "../../supabase/functions/_shared/cards.ts";

export type Row = { c: string; k: Kind };
/** Stitches across, and two courses of them to a line. */
export const COLS = 13;
/** How high above its feet the rail crosses each of the ten, in metres of theirs: under every chin, and a chick is short. */
const CHEST = [.6, .6, .6, .62, .58, .62, .6, .6, .58, .44];
export type Frame = { /** the canvas, in its own units */ w: number; h: number; /** how wide the scarf is, and where it starts */ wide: number; x: number; /** the rail's middle */ rail: number; /** a line, top to bottom */ row: number; /** how large the animal is: units a metre */ m: number };
export const FRINGE = 30, OVER = 13;
/** Where everything is on a canvas this wide, for a scarf this long. */
export function frame(w: number, lines: number, o: { row?: number; wide?: number; m?: number; rail?: number } = {}): Frame { const row = o.row ?? 26, wide = Math.round(o.wide ?? Math.min(226, w * .56)), m = o.m ?? 250, rail = o.rail ?? 236; return { w, h: Math.round(rail + OVER + Math.max(lines * row + FRINGE, .62 * m) + 26), wide, x: Math.round((w - wide) / 2), rail, row, m }; }
const sway = (f: Frame, y: number) => Math.sin((y - f.rail) * .0112) * f.wide * .012;

/** One line, from the left to where the needles are: `born` 0 to 1. */
function line(g: CanvasRenderingContext2D, f: Frame, r: Row, y: number, born: number): void {
  const cell = f.wide / COLS, half = f.row / 2, n = Math.ceil(COLS * born), back = mixed(r.c, "#1C0A14", .3), lit = mixed(r.c, "#FFFFFF", r.k === "had" ? .07 : .2);
  for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) {
    const yy = y + half * k, x = f.x + cell * i + sway(f, yy); g.fillStyle = back; g.fillRect(x - .3, yy - .4, cell + .6, half + .8); g.fillStyle = (i + k) % 2 ? r.c : lit;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + cell * (.5 + s * .235), yy + half * .5, cell * .25, half * .66, s * .44, 0, 7); g.fill(); }
    if (r.k !== "had" && !k) { g.fillStyle = "rgba(255,255,255,.4)"; g.beginPath(); g.ellipse(x + cell * .27, yy + half * .42, cell * .07, half * .3, -.44, 0, 7); g.fill(); }
  }
}
function fringe(g: CanvasRenderingContext2D, f: Frame, c: string, y: number): void { const cell = f.wide / COLS; for (let i = 0; i < COLS; i++) { const x = f.x + cell * (i + .5) + sway(f, y), s = Math.sin(i * 2.3) * 3; g.strokeStyle = i % 2 ? c : mixed(c, "#000000", .14); g.lineWidth = cell * .36; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y - 2); g.quadraticCurveTo(x + s, y + FRINGE * .5, x + s * .6, y + FRINGE - 6 + s); g.stroke(); } }
/** The rail: a round stick of beech, a shade darker below, and its ends. */
function rail(g: CanvasRenderingContext2D, f: Frame): void { const over = Math.min(34, f.x * .5), x0 = f.x - over, w = f.wide + over * 2, y = f.rail; g.fillStyle = "rgba(30,14,20,.16)"; g.beginPath(); g.roundRect(x0 + 5, y - 3, w, 15, 8); g.fill(); for (const [dy, h, c] of [[-7, 15, "#B98449"], [-7, 11, "#D3A063"], [-5.5, 4, "#E8BF88"]] as const) { g.fillStyle = c; g.beginPath(); g.roundRect(x0, y + dy, w, h, h / 2); g.fill(); } }

/** All of it. `rows`: the newest first. `born`: how much of the newest is knitted, and how far the rest has moved down for it. */
export function hang(g: CanvasRenderingContext2D, f: Frame, rows: Row[], o: { animal?: number; sheet?: CanvasImageSource | null; born?: number; up?: number } = {}): void {
  const n = rows.length, born = o.born ?? 1, down = Math.min(1, born * 1.6), top = f.rail + OVER - 6, first = born < 1 ? f.row * down : f.row, end = top + (n ? first + (n - 1) * f.row : 0);
  if (o.sheet != null && o.animal != null) { const k = ((o.animal % 10) + 10) % 10, W = CELL.wide * f.m, H = CELL.high * f.m, feet = f.rail + CHEST[k] * f.m - (o.up ?? 0) * 14; g.drawImage(o.sheet, k * CELL.w, CELL.h, CELL.w, CELL.h, f.w / 2 - W / 2 - f.m * .02, feet - H + CELL.drop * f.m, W, H); }
  if (n) { g.fillStyle = "rgba(40,16,28,.15)"; g.beginPath(); g.moveTo(f.x + 12, f.rail + 8); for (let y = f.rail + 8; y <= end + 12; y += 8) g.lineTo(f.x + f.wide + 11 + sway(f, y), y); for (let y = end + 12; y >= f.rail + 8; y -= 8) g.lineTo(f.x + 12 + sway(f, y), y); g.fill(); }
  rail(g, f); if (!n) return;
  // over the rail and down: the piece on top of it is the same line, seen from above
  let y = top; rows.forEach((r, i) => { const h = i ? f.row : first; if (i || born >= 1) line(g, f, r, y, 1); else { g.save(); g.beginPath(); g.rect(0, y, f.w, h); g.clip(); line(g, f, r, y, born); g.restore(); } y += h; }); fringe(g, f, rows[n - 1].c, y);
  const c = rows[born < 1 && n > 1 ? 1 : 0].c, cell = f.wide / COLS; for (let i = 0; i < COLS; i++) { const x = f.x + cell * (i + .5), s = i % 2 ? c : mixed(c, "#FFFFFF", .1); g.fillStyle = mixed(c, "#1C0A14", .3); g.beginPath(); g.roundRect(x - cell / 2 - .3, f.rail - 11, cell + .6, 20, 5); g.fill(); g.fillStyle = s; g.beginPath(); g.ellipse(x, f.rail - 1, cell * .46, 9.5, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.22)"; g.beginPath(); g.ellipse(x - cell * .08, f.rail - 5, cell * .2, 3, 0, 0, 7); g.fill(); }
}
export const colorOf = (k: Kind, c: string) => (k === "gold" ? GOLD : k === "white" ? WHITE : c);
/** A small piece of knitting in one color, for a thing that has no picture. */
export function swatch(c: string, side = 56): HTMLCanvasElement { const cv = document.createElement("canvas"), D = 2; cv.width = cv.height = side * D; const g = cv.getContext("2d")!; g.scale(D, D); g.beginPath(); g.roundRect(4, 4, side - 8, side - 8, 9); g.clip(); const f: Frame = { w: side, h: side, wide: side * 1.2, x: -side * .1, rail: 0, row: side / 3.1, m: 1 }; for (let i = 0; i < 4; i++) line(g, f, { c, k: "had" }, i * f.row - 2, 1); return cv; }
/** What hangs off a line that earned something: a gold tag on its string, a heart on it. */
export const TAG_SVG = `<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M6 8c14-6 30 2 36 20" fill="none" stroke="#B87A22" stroke-width="3.4" stroke-linecap="round"/><g transform="rotate(9 50 56)"><path d="M43 23h17a7 7 0 0 1 5.2 2.3l9 10A7 7 0 0 1 76 40v44a8 8 0 0 1-8 8H35a8 8 0 0 1-8-8V40a7 7 0 0 1 1.8-4.7l9-10A7 7 0 0 1 43 23z" fill="#B87A22"/><path d="M42 20h17a7 7 0 0 1 5.2 2.3l9 10A7 7 0 0 1 75 37v44a8 8 0 0 1-8 8H34a8 8 0 0 1-8-8V37a7 7 0 0 1 1.8-4.7l9-10A7 7 0 0 1 42 20z" fill="#EFB63A"/><path d="M42 20h17a7 7 0 0 1 5.2 2.3l9 10A7 7 0 0 1 75 37v3L64.600 28.300A7 7 0 0 0 59.400 26H41.600a7 7 0 0 0-5.200 2.300L26 40v-3a7 7 0 0 1 1.800-4.700l9-10A7 7 0 0 1 42 20z" fill="#FFD97A"/><circle cx="50.500" cy="33" r="6" fill="#B87A22"/><circle cx="50.500" cy="33" r="3.400" fill="#7A4D12"/><path d="M50.500 78C37 69 33 62.500 33 56.500 33 51 37 47.500 41.600 47.500c3.700 0 7 2.100 8.900 5.300 1.900-3.200 5.200-5.300 8.900-5.300C64 47.500 68 51 68 56.500 68 62.500 64 69 50.500 78z" fill="#FFF8E8"/></g></svg>`;
/** The awning: the brand's stripe, with its scalloped edge. Returns how far down it reaches. */
export function awning(g: CanvasRenderingContext2D, w: number, h: number, stripe: [string, number][]): number { const all = stripe.reduce((s, x) => s + x[1], 0) || 1, n = Math.max(5, Math.round(w / 52)), r = w / n / 2; g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h - r); for (let i = n - 1; i >= 0; i--) g.arc(r + i * 2 * r, h - r, r, 0, Math.PI); g.closePath(); g.clip(); let x = 0; for (const [c, k] of stripe) { const q = k / all * w; g.fillStyle = c; g.fillRect(x - .5, 0, q + 1, h); x += q; } g.fillStyle = "rgba(20,8,14,.10)"; g.fillRect(0, h - r - h * .2, w, h); g.restore(); return h; }
