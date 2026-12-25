import type { Place } from "./parts";

/* How a photograph of the store lies on the page: which piece of it fills the stage, where a license's name hangs over
   it, how a word is laid on a sign in it, and how much of the finished store each of its pixels shows. Numbers in,
   numbers out; the page only moves pictures (stage.ts). Pure (scripts/road-test.ts). */

/** Every photograph is this wide and high, whatever size of it is loaded (scripts/store-photo/). */
export const W = 1640, H = 1080;
/** Left, top, right, bottom, from 0 to 1 of a photograph. */
export type Box = readonly [number, number, number, number];
/** Top left, top right, bottom right, bottom left, from 0 to 1 of a photograph. */
export type Quad = readonly (readonly number[])[];
/** How large a photograph is on the stage, and where its top left corner is. */
export type Frame = { k: number; x: number; y: number };
/** What marks.py found in one photograph: where each part of the store is in it and how many pixels it has, the height of
 *  the horizon, and the flat things words go on. */
export type About = { parts: Record<string, { box: readonly number[] }>; horizon: number; sign?: Quad; menu?: Quad; /** as much of the screen as no lamp hangs before, as a path in the photograph's pixels */ clear?: string; frames?: Quad[]; paper?: string[] };

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** The photograph laid so this piece of it is in the middle and as large as it may be: never past `most` times the
 *  size that just fills the stage, and never with an edge of it in sight. */
export function aim(box: Box, w: number, h: number, most = 1, ih = H): Frame {
  const fill = Math.max(w / W, h / ih), [l, t, r, b] = box, k = clamp(Math.min(w / Math.max(1, (r - l) * W), h / Math.max(1, (b - t) * ih)), fill * 1.04, fill * Math.max(1.04, most));
  return { k, x: clamp(w / 2 - (l + r) / 2 * W * k, w - W * k, 0), y: clamp(h / 2 - (t + b) / 2 * ih * k, h - ih * k, 0) };
}
/** A frame a step back from this one, around the middle of the stage, still with no edge in sight. */
export function back(f: Frame, w: number, h: number, by: number, ih = H): Frame { const k = Math.max(f.k / by, w / W, h / ih), s = k / f.k; return { k, x: clamp(w / 2 - (w / 2 - f.x) * s, w - W * k, 0), y: clamp(h / 2 - (h / 2 - f.y) * s, h - ih * k, 0) }; }
/** A frame a step closer to a point of the stage: what walking up to it does to the picture. */
export function closer(f: Frame, x: number, y: number, by: number): Frame { return { k: f.k * by, x: x - (x - f.x) * by, y: y - (y - f.y) * by }; }
export const css = (f: Frame) => `translate3d(${f.x.toFixed(2)}px, ${f.y.toFixed(2)}px, 0) scale(${f.k.toFixed(5)})`;

/** The glass of the shop front as it is seen from behind the counter: what of that photograph is the street's to fill. */
export const GLASS: Box = [.16, .23, .815, .73];
/** The street behind the glass: its horizon on the room's own, as far away as it can stand and still fill every pane.
 *  look: how far across the photograph the window faces, 0 to 1; its middle if nobody said. */
export function behind(p: { w: number; h: number; eye: number; look?: number }, horizon: number): Frame {
  const [l, t, r, b] = GLASS, k = Math.max(1.05 * H / p.h, (r - l) * W / p.w, (horizon - t) * H / (p.eye * p.h), (b - horizon) * H / ((1 - p.eye) * p.h)); return { k, x: clamp((l + r) / 2 * W - p.w * k * (p.look ?? .5), r * W - p.w * k, l * W), y: horizon * H - p.eye * p.h * k };
}

/** The matrix that lays a w by h box on four corners of a photograph, as CSS writes it. */
export function onto(w: number, h: number, q: Quad): string {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q.map(p => [p[0] * W, p[1] * H]), dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / d, i = (dx1 * dy3 - dx3 * dy1) / d;
  const m = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + i * x3) / h, (y3 - y0 + i * y3) / h, 0, i / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.map(v => +v.toPrecision(9)).join(",")})`;
}
/** Which way round a quad's corners go, and that it has any size: a word is never laid on the back of a thing. */
export const faces = (q: Quad) => q.reduce((s, p, i) => { const n = q[(i + 1) % q.length]; return s + (n[0] - p[0]) * W * (p[1] + n[1]) / 2 * H; }, 0) < -40;

/** How much of a thing shows while it is still a drawing: a trace of it, under its lines. */
export const TRACE = .16;

/** Where each license's name hangs: over the thing it allows, whole on the stage, never one over another. first: the one
 *  that must have its place. sizes: how wide each label is. What finds no room isn't shown. */
export function hang(at: (readonly [number, number] | null)[], sizes: number[], w: number, h: number, first: number): (readonly [number, number] | null)[] {
  const out: (readonly [number, number] | null)[] = at.map(() => null), taken: [number, number, number][] = [], order = at.map((_, i) => i).sort((a, b) => Number(b === first) - Number(a === first) || a - b);
  for (const i of order) {
    const p = at[i]; if (!p) continue; const long = sizes[i], x = clamp(p[0], long / 2 + 8, Math.max(long / 2 + 8, w - long / 2 - 8)), home = clamp(p[1], 92, Math.max(92, h - 66));
    const y = [0, -36, 36, -72, 72, -108, 108].map(d => home + d).find(v => v >= 90 && v <= h - 62 && !taken.some(([tx, ty, tw]) => Math.abs(tx - x) < (tw + long) / 2 + 6 && Math.abs(ty - v) < 35)); if (y === undefined) continue; taken.push([x, y, long]); out[i] = [x, y];
  }
  return out;
}
/** The point of a photograph a license's name belongs to: the top of its part, or null where that isn't in it. */
export function tagOf(p: Place, a: About): readonly [number, number] | null { const b = a.parts[p.part]?.box; return b && b[4] > 220 ? [(b[0] + b[2]) / 2, Math.max(.02, b[1])] : null; }
/** The piece of a photograph to look at for one license: its part with room around it, or the whole of it. */
export function lookAt(p: Place, a: About, home: Box): Box {
  const b = a.parts[p.part]?.box; if (!b || p.near <= 1) return home; const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, s = Math.max((b[2] - b[0]) * .5, (b[3] - b[1]) * .5 * H / W * 1.2, .12) * 1.5, t = s * W / H * .62; return [cx - s, cy - t, cx + s, cy + t];
}
