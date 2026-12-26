import { SIGN } from "./data";
import { doorLink, type Door } from "./link";
import { qrMatrix } from "../qr";
import HANT from "./hant.json";

/* The sign by the register: the shop's own front, with the code as the glass in its door. Drawn on a canvas, so the
   preview, the print and the picture someone sends to a print shop are the same drawing, and the code never leaves the
   page for a service that makes codes. Letter paper, upright. Black on white where it's read by a phone, one solid
   colour for the door. */

export const PAINTS: { id: string; name: { en: string; es: string; zh: string }; c: string }[] = [
  { id: "blue", name: { en: "Blue", es: "Azul", zh: "蓝色" }, c: "#1B3FC4" }, { id: "red", name: { en: "Red", es: "Rojo", zh: "红色" }, c: "#B9281B" }, { id: "green", name: { en: "Green", es: "Verde", zh: "绿色" }, c: "#1D6B47" },
  { id: "orange", name: { en: "Orange", es: "Naranja", zh: "橙色" }, c: "#D9530F" }, { id: "black", name: { en: "Black", es: "Negro", zh: "黑色" }, c: "#17191D" },
];
export const W = 816, H = 1056;   // 8.5 by 11 inches at 96 to the inch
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
  const mid = W / 2;

  // what it says, in three languages
  text(SIGN.h.en, mid, 128, 92, SERIF, 500, INK, 700);
  text(SIGN.h.es, mid - 8, 184, 33, SANS, 600, INK, 360); const es = c.measureText(SIGN.h.es).width;
  c.font = `600 33px ${SANS}`; const zhT = zh(SIGN.h.zh), zw = c.measureText(zhT).width, gap = 34, total = es + gap + zw, left = mid - total / 2;
  c.fillStyle = "#fff"; c.fillRect(0, 150, W, 48); c.fillStyle = INK; c.textAlign = "left"; c.fillText(SIGN.h.es, left, 184); c.fillText(zhT, left + es + gap, 184); c.textAlign = "center";

  // the shop: its name over the awning, the awning, the door
  const fx = 128, fw = 560, fy = 226;
  box(fx, fy, fw, 62, 8, INK); text(d.store || "Your shop", mid, fy + 42, 32, SERIF, 500, "#fff", fw - 48);
  const stripes = 10, sw = (fw + 48) / stripes, ay = fy + 62, ah = 62;
  for (let i = 0; i < stripes; i++) { const x = fx - 24 + i * sw; c.fillStyle = i % 2 ? "#fff" : paint; c.beginPath(); c.moveTo(x, ay); c.lineTo(x + sw, ay); c.lineTo(x + sw, ay + ah - sw / 2); c.arc(x + sw / 2, ay + ah - sw / 2, sw / 2, 0, Math.PI); c.closePath(); c.fill(); }
  c.strokeStyle = paint; c.lineWidth = 2; for (let i = 1; i < stripes; i += 2) { const x = fx - 24 + i * sw; c.beginPath(); c.moveTo(x, ay); c.lineTo(x, ay + ah - sw / 2); c.arc(x + sw / 2, ay + ah - sw / 2, sw / 2, Math.PI, 0, true); c.lineTo(x + sw, ay); c.stroke(); }

  const dx = 183, dw = 450, dy = 366, dh = 588;
  box(dx - 14, dy - 14, dw + 28, dh + 14, 10, INK); box(dx, dy, dw, dh, 4, paint);
  // the glass, and the code in it: white all round, as a phone's camera needs
  const gw = 398, gx = mid - gw / 2, gy = dy + 26; box(gx, gy, gw, gw, 10, "#fff");
  const q = qrMatrix(doorLink(d)), n = q.length, raw = ((gw - 44) * k) / n, cell = (raw >= 4 ? Math.floor(raw) : raw) / k, side = cell * n, qx = mid - side / 2, qy = gy + (gw - side) / 2;
  c.fillStyle = "#000"; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q[y][x]) c.fillRect(qx + x * cell, qy + y * cell, cell + (raw >= 4 ? .02 : .08), cell + (raw >= 4 ? .02 : .08));
  // what happens when it's scanned, on the door under the glass, and the handle
  const lines = [SIGN.p.en, SIGN.p.es, zh(SIGN.p.zh)]; let y = gy + gw + 40;
  c.textAlign = "left"; c.fillStyle = "#fff";
  for (const [i, s] of lines.entries()) for (const l of wrap(c, s, dw - 96, i === 2 ? `600 18px ${SANS}` : `600 17px ${SANS}`)) { c.fillText(l, gx, y); y += 24; }
  c.textAlign = "center"; c.fillStyle = "#F6E09A"; c.beginPath(); c.arc(dx + dw - 32, gy + gw + 70, 13, 0, Math.PI * 2); c.fill();
  box(92, dy + dh, W - 184, 13, 3, INK);
  // life first, then who made it
  text([SIGN.hurt.en, SIGN.hurt.es, zh(SIGN.hurt.zh)].join("   "), mid, 1004, 19, SANS, 650, "#B9281B", 700);
  text("placetta.com/door", mid, 1032, 14, SANS, 500, "#626B76", 400);
}
function wrap(c: CanvasRenderingContext2D, s: string, max: number, font: string): string[] {
  c.font = font; const out: string[] = []; let at = "";
  for (const w of /[㐀-鿿]/.test(s) ? s.match(/[A-Za-z0-9]+|./g) ?? [] : s.match(/\S+\s*/g) ?? []) { if (c.measureText(at + w).width > max && at) { out.push(at.trim()); at = w; } else at += w; }
  if (at.trim()) out.push(at.trim()); return out;
}
/** Waits for the fonts the drawing uses, so the first one isn't drawn in a stand-in. */
export const signFonts = (): Promise<unknown> => (typeof document === "undefined" || !document.fonts ? Promise.resolve() : Promise.all([document.fonts.load(`500 92px Newsreader`), document.fonts.load(`600 18px Inter`)]).catch(() => { /* drawn in the fallback */ }));
