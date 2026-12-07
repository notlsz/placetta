// Odelia's frame on a saved picture of an agency page (worker/filer/src/spot.ts logs where she filled or pressed, as
// fractions of the whole page). The picture is shown cropped to its box from the top (object-fit: cover) or whole
// (contain); this works out how far to slide it so her spot is in view, and where the frame sits in the box.
// Pure, clamped where it is computed, and tested at its extremes (scripts/presence-test.ts): a picture that hasn't
// loaded, a zero-size box, NaN, or a spot outside 0 to 1 gives no frame, never one in the wrong place.

export type Spot = [number, number, number, number];
/** The picture's own size and the box it is shown in. */
export type Fit = { iw: number; ih: number; cw: number; ch: number; contain?: boolean };
/** posY: object-position's vertical percent; the rest in pixels inside the box. */
export type Placed = { posY: number; left: number; top: number; width: number; height: number };

const fin = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);
const clamp = (n: number, lo: number, hi: number) => (hi < lo ? lo : Math.min(hi, Math.max(lo, n)));

/** A spot as logged, or null: four finite numbers, inside the page, with some size. */
export function okSpot(v: unknown): Spot | null {
  if (!Array.isArray(v) || v.length !== 4 || !v.every(fin)) return null;
  const [x, y, w, h] = v as number[];
  if (x < 0 || y < 0 || w <= 0 || h <= 0 || x > 1 || y > 1 || x + w > 1.0005 || y + h > 1.0005) return null;
  return [x, y, Math.min(w, 1 - x), Math.min(h, 1 - y)];
}

/** Where the frame goes. The picture fills the box's width (cover) and is slid up so the spot sits about two fifths
 *  down the box, never past the picture's own ends; shown whole (contain) it isn't slid at all. */
export function placeSpot(spot: Spot | null | undefined, f: Fit | null | undefined): Placed | null {
  const s = okSpot(spot);
  if (!s || !f || ![f.iw, f.ih, f.cw, f.ch].every(fin) || f.iw <= 0 || f.ih <= 0 || f.cw <= 0 || f.ch <= 0) return null;
  const scale = f.contain ? Math.min(f.cw / f.iw, f.ch / f.ih) : Math.max(f.cw / f.iw, f.ch / f.ih);
  const W = f.iw * scale, H = f.ih * scale;
  // sideways the picture is centered (object-position 50%); a cover picture wider than its box loses both edges evenly
  const offX = (W - f.cw) / 2;
  const over = Math.max(0, H - f.ch);
  const mid = (s[1] + s[3] / 2) * H;
  const slide = f.contain ? (H - f.ch) / 2 : clamp(mid - f.ch * 0.4, 0, over);
  const posY = f.contain || over <= 0 ? 50 : clamp((slide / over) * 100, 0, 100);
  const left = s[0] * W - offX, top = s[1] * H - slide, width = s[2] * W, height = s[3] * H;
  // nothing of it inside the box: no frame
  if (left + width <= 0 || top + height <= 0 || left >= f.cw || top >= f.ch) return null;
  const l = clamp(left, 0, f.cw), t = clamp(top, 0, f.ch);
  return { posY: Math.round(posY * 100) / 100, left: l, top: t, width: clamp(left + width, 0, f.cw) - l, height: clamp(top + height, 0, f.ch) - t };
}
