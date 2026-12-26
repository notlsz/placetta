/* The picture of somebody's store before it exists (/plan and the picture they send, src/site/plan.ts): a front photographed
   once by a light simulator (scripts/store-photo/, "poster"), straight on, at dusk, twice: shut, with paper on its glass
   and the light on behind it, and open. Here a name goes on its sign, words on the wall over it, and a sheet of paper
   comes down for what is done. Two pictures and some arithmetic: nothing is rendered on anybody's phone, and standing
   still costs nothing. Drawn on a canvas, so what they see on the page is what they send. */
import { SIGNS } from "./planLink.ts";

/** Every photograph's own size. */
export const W = 1200, H = 1600;
/* Where the photographer stood (scripts/store-photo/views.json, "poster"): 14 metres off, 1.62 up, a lens 38.2 degrees
   tall raised to 4.15. So any point of the front, in metres, is a point of the photograph. */
const EYE = 1.62, FAR = 14, F = H / 2 / Math.tan((38.2 / 2) * Math.PI / 180), UP = ((4.15 - EYE) * F) / FAR;
export type Rect = readonly [number, number, number, number];
export const at = (x: number, y: number, z: number): readonly [number, number] => { const k = F / (FAR - z); return [W / 2 + x * k, H / 2 - ((y - EYE) * k - UP)]; };
const rect = (x0: number, x1: number, y0: number, y1: number, z: number): Rect => { const [l, b] = at(x0, y0, z), [r, t] = at(x1, y1, z); return [l, t, r - l, b - t]; };

/** The face of the sign. */
export const SIGN = rect(-3.2, 3.2, 2.98, 3.72, 0.1);
const TOP = at(0, 3.78, 0.16)[1];
/** What comes away, first to last. A shop: six sheets of paper from the sides in, then the panes over them, then the door.
 *  A garage: its door goes up a panel at a time. Each piece uncovers the open photograph under it. */
const sheet = (x0: number) => [rect(x0, x0 + 0.765, 0.405, 2.325, -0.135)], over = (x0: number, x1: number) => rect(x0, x1, 2.385, 2.885, -0.13);
export const PIECES: Record<"shop" | "garage", Rect[][]> = {
  shop: [sheet(-2.93), sheet(2.165), sheet(-2.165), sheet(1.4), sheet(-1.4), sheet(0.635), [over(-2.93, -0.635), over(-0.565, 0.565), over(0.635, 2.93)], [rect(-0.565, 0.565, -0.02, 2.325, -0.1)]],
  garage: Array.from({ length: 8 }, (_, i) => [rect(-2.2, 2.2, (i * 2.75) / 8 - (i ? 0 : 0.03), ((i + 1) * 2.75) / 8, -0.1)]),
};

export type Words = { big: string; small: string };
export type Look = { shut: CanvasImageSource; open?: CanvasImageSource | null; scene: "shop" | "garage"; name: string; hint?: boolean; sign: number; /** how far off each piece is, 0 to 1 */ off: readonly number[]; /** all of the open photograph, 0 to 1 */ whole: number; words: Words; zh: boolean };

const SANS = '"Inter","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC",system-ui,sans-serif', SERIF = '"Newsreader","Songti SC","Noto Serif SC","Noto Serif CJK SC","Source Han Serif SC",Georgia,serif';
const CJK = /[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/;
/** The largest a line may be set and still fit. */
function fit(g: CanvasRenderingContext2D, text: string, font: (px: number) => string, most: number, wide: number): number { g.font = font(most); const w = g.measureText(text).width; return w > wide ? Math.floor((most * wide) / w) : most; }

let felt: HTMLCanvasElement | null = null;
/** The front, on a canvas already turned to the photograph's own pixels. */
export function front(g: CanvasRenderingContext2D, l: Look, wall: readonly [number, number]): void {
  g.drawImage(l.shut, 0, 0, W, H);
  if (l.open) {
    if (l.whole < 1) l.off.forEach((k, i) => { if (k <= 0) return; for (const [x, y, w, h] of PIECES[l.scene][i] ?? []) {
      // paper is pulled down off the glass; a garage door goes up into its box
      const d = Math.min(1, k) * h, y0 = l.scene === "shop" ? y : y + h - d; g.drawImage(l.open!, x, y0, w, d, x, y0, w, d);
    } });
    if (l.whole > 0) { g.globalAlpha = Math.min(1, l.whole); g.drawImage(l.open, 0, 0, W, H); g.globalAlpha = 1; }
  }
  sign(g, l); painted(g, l, wall);
}

/** The sign in its color, lit by the strip over it, and the name on it. */
function sign(g: CanvasRenderingContext2D, l: Look): void {
  const [x, y, w, h] = SIGN, [color, lit] = SIGNS[l.sign] ?? SIGNS[1];
  // the sign was photographed white: a color laid over it by multiplying keeps the light
  // that falls on it. The evening's blue is taken down first: under it a yellow sign went olive
  g.save(); g.fillStyle = "rgba(255,249,238,.42)"; g.fillRect(x - 1, y - 7, w + 2, h + 8); g.globalCompositeOperation = "multiply"; g.fillStyle = color; g.fillRect(x - 1, y - 7, w + 2, h + 8); g.restore();
  const cjk = CJK.test(l.name), font = (px: number) => `${cjk ? 600 : 600} ${px}px ${SANS}`, px = fit(g, l.name, font, cjk ? 72 : 76, w * 0.88);
  g.save(); g.font = font(px); g.textAlign = "center"; g.textBaseline = "alphabetic"; if ("letterSpacing" in g) (g as unknown as { letterSpacing: string }).letterSpacing = cjk ? `${Math.round(px * 0.08)}px` : `${(-px * 0.012).toFixed(1)}px`;
  const m = g.measureText(cjk ? "国" : "H"), up = m.actualBoundingBoxAscent, base = y + h / 2 + (up - (cjk ? m.actualBoundingBoxDescent : 0)) / 2 + 1, cx = x + w / 2; g.globalAlpha = l.hint ? 0.46 : 1;
  if (lit) {   // letters lit from inside: their light on the board behind them, then the letters
    g.fillStyle = "#FFF4DF"; if (!l.hint) { g.shadowColor = "rgba(255,208,140,.75)"; g.shadowBlur = 34; g.fillText(l.name, cx, base); g.shadowBlur = 12; g.shadowColor = "rgba(255,226,176,.8)"; } g.fillText(l.name, cx, base);
  } else { g.fillStyle = "#23262B"; g.shadowColor = "rgba(20,24,34,.35)"; g.shadowBlur = 5; g.shadowOffsetY = 3; g.fillText(l.name, cx, base); }
  g.restore();
}

/** Words painted on the brick: the photograph's own wall, made lighter where the letters are, so every joint and stain of
 *  it goes through them. wall: the piece of it that is in sight, top and bottom. */
function painted(g: CanvasRenderingContext2D, l: Look, [t, b]: readonly [number, number]): void {
  const c = (felt ??= document.createElement("canvas")), high = Math.ceil(b - t); if (high < 60) return; if (c.width !== W || c.height !== high) { c.width = W; c.height = high; }
  const p = c.getContext("2d"); if (!p) return; p.setTransform(1, 0, 0, 1, 0, -t); p.globalCompositeOperation = "source-over"; p.clearRect(0, t, W, high);
  const cjk = CJK.test(l.words.big), big = (px: number) => `${cjk ? 700 : 400} ${px}px ${cjk ? SANS : SERIF}`, small = (px: number) => `${cjk ? 500 : 400} ${px}px ${CJK.test(l.words.small) ? SANS : SERIF}`;
  const room = high - 40, a = fit(p, l.words.big, big, Math.min(cjk ? 132 : 168, room * 0.52), W * 0.86), z = fit(p, l.words.small, small, Math.min(cjk ? 58 : 74, room * 0.25), W * 0.8), gap = z * (cjk ? 0.85 : 0.5), tall = a * 0.74 + gap + z * 0.8, y = t + (high - tall) / 2 + a * 0.74;
  p.fillStyle = "#FBF8F0"; p.textAlign = "center"; p.textBaseline = "alphabetic"; if ("letterSpacing" in p) (p as unknown as { letterSpacing: string }).letterSpacing = cjk ? `${Math.round(a * 0.06)}px` : `${(-a * 0.02).toFixed(1)}px`;
  p.font = big(a); p.fillText(l.words.big, W / 2, y); if ("letterSpacing" in p) (p as unknown as { letterSpacing: string }).letterSpacing = cjk ? "4px" : "-0.5px"; p.font = small(z); p.fillText(l.words.small, W / 2, y + gap + z * 0.8);
  // the brick through the paint: the letters take the wall's own light and dark
  p.globalCompositeOperation = "source-atop"; p.globalAlpha = 0.2; p.drawImage(l.shut, 0, 0, W, H); p.globalAlpha = 1;
  g.save(); g.globalAlpha = 0.95; g.drawImage(c, 0, 0, W, high, 0, t, W, high); g.restore();
}

/** The front as the page shows it: a square, the store whole and as much of its wall as fits over it. */
export function square(c: HTMLCanvasElement, l: Look, px: number): void {
  if (c.width !== px || c.height !== px) { c.width = px; c.height = px; } const g = c.getContext("2d"); if (!g) return; const k = px / W;
  g.setTransform(k, 0, 0, k, 0, -(H - W) * k); g.imageSmoothingQuality = "high"; front(g, l, [H - W + 24, TOP - 14]);
}

export type Foot = { lead: string; site: string; qr: boolean[][] | null };
/** The size of the picture they send: three by four, as WeChat, Instagram and Xiaohongshu show one whole. */
export const SEND = { w: 1080, h: 1440, foot: 208 } as const;
/** The picture they send: the front, and under it a strip with what it is, where, and the code that opens the plan. */
export function poster(l: Look, f: Foot): HTMLCanvasElement {
  const c = document.createElement("canvas"), { w, h, foot } = SEND; c.width = w; c.height = h; const g = c.getContext("2d")!; g.imageSmoothingQuality = "high";
  const k = w / W, tall = h - foot, top = H - tall / k; g.save(); g.beginPath(); g.rect(0, 0, w, tall); g.clip(); g.setTransform(k, 0, 0, k, 0, -top * k); front(g, l, [top + 30, TOP - 14]); g.restore();
  g.fillStyle = "#FAFAF9"; g.fillRect(0, tall, w, foot); const cjk = CJK.test(f.lead), mid = tall + foot / 2; g.fillStyle = "#141413"; g.textBaseline = "alphabetic";
  const wide = w - 56 * 2 - (f.qr ? foot : 0), lead = (px: number) => `${cjk ? 600 : 400} ${px}px ${cjk ? SANS : SERIF}`, a = fit(g, f.lead, lead, cjk ? 42 : 50, wide); g.font = lead(a); g.fillText(f.lead, 56, mid - 5);
  g.fillStyle = "#5E5D59"; g.font = `500 30px ${SANS}`; g.fillText(f.site, 56, mid + 44);
  if (f.qr) {   // whole pixels for every square of the code, so a phone reads it off another phone's screen
    const n = f.qr.length, u = Math.floor((foot - 24) / n), s = u * n, x = w - 44 - s, y = Math.round(mid - s / 2); g.fillStyle = "#141413"; f.qr.forEach((row, j) => row.forEach((on, i) => { if (on) g.fillRect(x + i * u, y + j * u, u, u); }));
  }
  return c;
}
