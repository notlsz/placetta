/* The ones waiting outside a store before it opens: ten small animals, photographed in the light of the front they stand before
   (scripts/store-photo/line.py), put on its pavement at their own size by the same camera (src/site/front.ts). Who somebody is
   comes from their number alone, so a phone, a friend's phone and the owner's page all see the same line. Pure but for drawing. */
import { at, H, W } from "../site/front.ts";

export const KINDS = ["bear", "rabbit", "cat", "fox", "frog", "penguin", "panda", "koala", "pig", "chick"] as const;
/** Which of them stands at a place: never the same as a neighbour, and every ten are all ten. */
export const kindOf = (n: number) => (((n * 7 + 3) % 10) + 10) % 10;
/** One in the sheet: its pixels, and the metres they stand for. The upper row looks to the door, the lower one waves. */
export const CELL = { w: 380, h: 624, wide: 1.06, high: 1.74, drop: .15 } as const;
/** How tall each is, in metres: where the number over its head goes. */
export const TALL = [1.20, 1.43, 1.26, 1.30, 1.19, 1.25, 1.21, 1.19, 1.20, .98];

export type One = { n: number; /** metres along the front, from the middle of the door */ x: number; /** metres from the glass */ z?: number; /** turned round to wave */ wave?: boolean; /** in the air, 0 to 1 */ up?: number; /** leaning, in radians */ lean?: number; tag?: string };
/** How many of a line are in the picture, and where: the last of them, ending where the next one will stand. */
export const SHOWN = 6, GAP = .56, FIRST = .34;
export const placeX = (i: number) => FIRST - GAP * i;
/** The people in the picture: the end of the line, door first. room: leave a place free at its end. */
export function tail(total: number, room = false): One[] { const k = Math.min(total, SHOWN - (room ? 1 : 0)); return Array.from({ length: k }, (_, i) => ({ n: total - k + 1 + i, x: placeX(i) })); }

/** A metre, in the photograph's pixels, this far from the glass. */
const metre = (z: number) => at(1, 0, z)[0] - at(0, 0, z)[0];
export function stand(g: CanvasRenderingContext2D, sheet: CanvasImageSource, o: One): void {
  const z = o.z ?? 1.15, m = metre(z), [x, y] = at(o.x, 0, z), w = CELL.wide * m, h = CELL.high * m, k = kindOf(o.n), up = (o.up ?? 0) * .16 * m;
  g.save(); g.translate(x, y - up); if (o.lean) g.rotate(o.lean); g.drawImage(sheet, k * CELL.w, o.wave ? CELL.h : 0, CELL.w, CELL.h, -w / 2, -h + CELL.drop * m, w, h); g.restore();
}
/** One of them close by, for a picture somebody sends of themselves: waving, from the waist up. x, top: where the head is, in the
 *  canvas's own pixels; m: pixels a metre. Answers where the tag goes. */
export function near(g: CanvasRenderingContext2D, sheet: CanvasImageSource, n: number, x: number, top: number, m: number): void { const k = kindOf(n), w = CELL.wide * m, h = CELL.high * m, feet = top + TALL[k] * m; g.drawImage(sheet, k * CELL.w, CELL.h, CELL.w, CELL.h, x - w / 2, feet - h + CELL.drop * m, w, h); }
/** The number somebody has, on a white tag over their head. s: how large, 1 in the line. */
export function tag(g: CanvasRenderingContext2D, o: One): void { const z = o.z ?? 1.15, m = metre(z), [x, y] = at(o.x, 0, z); label(g, x, y - TALL[kindOf(o.n)] * m - (o.up ?? 0) * .16 * m - 16, o.tag ?? String(o.n)); }
export function label(g: CanvasRenderingContext2D, x: number, top: number, text: string, s = 1): void {
  const px = 40 * s;
  g.save(); g.font = `600 ${px}px "Inter","PingFang SC","Noto Sans SC",system-ui,sans-serif`; const w = Math.max(px * 1.5, g.measureText(text).width + px * .9), h = px * 1.42, r = h / 2; g.fillStyle = "#fff"; g.shadowColor = "rgba(12,16,24,.32)"; g.shadowBlur = 14 * s; g.shadowOffsetY = 4 * s;
  g.beginPath(); g.moveTo(x - 11 * s, top - 1); g.lineTo(x, top + 12 * s); g.lineTo(x + 11 * s, top - 1); g.closePath(); g.fill(); g.beginPath(); g.roundRect(x - w / 2, top - h, w, h, r); g.fill(); g.shadowColor = "transparent"; g.fillStyle = "#14171B"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText(text, x, top - h / 2 + px * .36); g.restore();
}
/** A piece of the photograph, for a camera that moves: the whole front, and close to one of them. */
export type View = { x: number; y: number; w: number };
export const WHOLE = (ratio: number): View => ({ x: 0, y: H - W * ratio, w: W });
export const CLOSE = (x: number, ratio: number): View => { const w = 556; return { x: Math.max(0, Math.min(W - w, at(x, 0, 1.15)[0] - w * .44)), y: H - w * ratio - 14, w }; };
export const between = (a: View, b: View, t: number): View => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t });
