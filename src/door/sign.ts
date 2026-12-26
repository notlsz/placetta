import { SIGN } from "./data";
import { doorLink, type Door } from "./link";
import { qrMatrix } from "../qr";
import HANT from "./hant.json";

/* The sign by the register. One question, big enough to read from the far end of the counter, over a door in the shop's own
   colour: the code is its window. Nothing else is on it but what a phone will do and who to call first if someone is hurt
   (the founder, 2026-12-26: "make inspector here 100,000x better", "more professional not like a childrens toy": the
   awning and the shop front it used to have are gone, and the words are twice the size).
   Drawn on a canvas, so the preview, the print and the picture someone sends to a print shop are the same drawing, and the
   code never leaves the page for a service that makes codes. Letter paper, upright, nothing within 0.4 inches of its edge,
   where a home printer doesn't reach. Black on white where it's read by a phone, one solid colour for the door. */

export const PAINTS: { id: string; name: { en: string; es: string; zh: string }; c: string }[] = [
  { id: "blue", name: { en: "Blue", es: "Azul", zh: "蓝色" }, c: "#1B3FC4" }, { id: "red", name: { en: "Red", es: "Rojo", zh: "红色" }, c: "#B9281B" }, { id: "green", name: { en: "Green", es: "Verde", zh: "绿色" }, c: "#1D6B47" },
  { id: "orange", name: { en: "Orange", es: "Naranja", zh: "橙色" }, c: "#D9530F" }, { id: "black", name: { en: "Black", es: "Negro", zh: "黑色" }, c: "#17191D" },
];
export const W = 816, H = 1056;   // 8.5 by 11 inches at 96 to the inch
/** The door's window, where the code is: its top, its side, and the white inside it round the code (scripts/sign-walk.mjs reads it there). */
export const PANE = { y: 300, w: 504, pad: 48 };
const INK = "#14171B", SANS = 'Inter, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans SC", sans-serif', SERIF = 'Newsreader, Georgia, "Songti SC", "Noto Serif CJK SC", serif';

/** Draws it at `scale` times its size: 3 for paper; for a preview, the dots it is shown at, since a big drawing shown small
 *  comes out jagged. `hant` writes its Chinese in Traditional. */
export function drawSign(canvas: HTMLCanvasElement, d: Door, o: { paint?: string; scale?: number; hant?: boolean } = {}): void {
  const k = o.scale ?? 1, paint = PAINTS.find(p => p.id === o.paint)?.c ?? PAINTS[0].c, zh = (s: string) => (o.hant ? (HANT as Record<string, string>)[s] ?? s : s);
  canvas.width = W * k; canvas.height = H * k;
  const c = canvas.getContext("2d"); if (!c) return;
  c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.textBaseline = "alphabetic"; c.textAlign = "center";
  const box = (x: number, y: number, w: number, h: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  /** One line, made smaller until it fits. */
  const text = (s: string, x: number, y: number, size: number, font: string, weight: number, fill: string, max: number) => { let z = size; do c.font = `${weight} ${z}px ${font}`; while (c.measureText(s).width > max && --z > 9); c.fillStyle = fill; c.fillText(s, x, y); return z; };
  const L = 56, R = W - L, ink = (s: string, x: number, y: number, font: string, fill: string) => { c.font = font; c.fillStyle = fill; c.fillText(s, x, y); return c.measureText(s).width; };
  c.textAlign = "left";

  // what it asks, in three languages: the English as wide as the door
  text(SIGN.h.en, L - 5, 142, 124, SERIF, 500, INK, R - L + 8);
  const ask = `600 34px ${SANS}`, es = ink(SIGN.h.es, L, 194, ask, INK), zhT = zh(SIGN.h.zh); c.textAlign = "right"; ink(zhT, Math.max(R, L + es + 40 + c.measureText(zhT).width), 194, ask, INK); c.textAlign = "left";

  // the door, the shop's name over its window, and the bar you'd pull it by
  const dy = 226, dh = 726, pw = PANE.w, px = (W - pw) / 2, py = PANE.y;
  c.fillStyle = paint; c.beginPath(); c.roundRect(L, dy, R - L, dh, [16, 16, 0, 0]); c.fill();
  c.textAlign = "center"; text(d.store || "Your shop", W / 2, dy + 50, 32, SERIF, 500, "#fff", pw + 60); c.textAlign = "left";
  box(px, py, pw, pw, 12, "#fff"); box(R - 45, py + pw / 2 - 80, 10, 160, 5, "#fff");
  // the code in the window: white all round, as a phone's camera needs
  const q = qrMatrix(doorLink(d)), n = q.length, raw = ((pw - PANE.pad) * k) / n, cell = (raw >= 4 ? Math.floor(raw) : raw) / k, side = cell * n, qx = (W - side) / 2, qy = py + (pw - side) / 2;
  c.fillStyle = "#000"; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q[y][x]) c.fillRect(qx + x * cell, qy + y * cell, cell + (raw >= 4 ? .02 : .08), cell + (raw >= 4 ? .02 : .08));
  // what happens when it's scanned, in each language, and the step the door stands on
  let y = py + pw + 43; c.fillStyle = "#fff";
  for (const [i, s] of [SIGN.p.en, SIGN.p.es, zh(SIGN.p.zh)].entries()) { for (const l of wrap(c, s, R - L - 2 * 40, `600 ${i === 2 ? 23 : 21.5}px ${SANS}`)) { c.fillText(l, L + 40, y); y += 29; } y += 5; }
  box(L - 20, dy + dh, R - L + 40, 10, 0, INK);
  // life first, then who made it
  c.textAlign = "center"; text([SIGN.hurt.en, SIGN.hurt.es, zh(SIGN.hurt.zh)].join("   "), W / 2, 1000, 20, SANS, 650, "#B9281B", R - L);
  text("placetta.com/door", W / 2, 1028, 14, SANS, 500, "#626B76", 400);
}
function wrap(c: CanvasRenderingContext2D, s: string, max: number, font: string): string[] {
  c.font = font; const out: string[] = []; let at = "";
  for (const w of /[㐀-鿿]/.test(s) ? s.match(/[A-Za-z0-9]+|./g) ?? [] : s.match(/\S+\s*/g) ?? []) { if (c.measureText(at + w).width > max && at) { out.push(at.trim()); at = w; } else at += w; }
  if (at.trim()) out.push(at.trim()); return out;
}
/** Waits for the fonts the drawing uses, so the first one isn't drawn in a stand-in. */
export const signFonts = (): Promise<unknown> => (typeof document === "undefined" || !document.fonts ? Promise.resolve() : Promise.all([document.fonts.load(`500 124px Newsreader`), document.fonts.load(`600 18px Inter`)]).catch(() => { /* drawn in the fallback */ }));
