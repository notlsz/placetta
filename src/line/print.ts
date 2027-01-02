/* The sign for the papered window: the name, the day, one large code, and the animals along the foot of it, on a white sheet that
   any printer takes. A PDF of one page, Letter in North America and A4 everywhere else. */
import { LOCKUP_EN, LOCKUP_ZH } from "../lockup";
import { qrMatrix } from "../qr";
import { CELL, KINDS } from "./crowd";
import { sheet } from "./draw";

export type Sign = { url: string; /** the lines over the code, large then small, one pair a language */ name: string; opens: string[]; say: string[]; fine: string[]; /** Letter, or A4 */ letter: boolean; zh: boolean };
const SANS = '"Inter","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC",sans-serif', SERIF = '"Newsreader","Songti SC","Noto Serif SC","Noto Serif CJK SC",Georgia,serif', CJK = /[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff]/;
export async function signCanvas(s: Sign): Promise<HTMLCanvasElement> {
  await Promise.race([Promise.all(['600 60px "Inter"', '400 120px "Newsreader"'].map(x => document.fonts.load(x, "April"))), new Promise(r => setTimeout(r, 1500))]).catch(() => undefined);
  const c = document.createElement("canvas"), w = (c.width = 1700), h = (c.height = s.letter ? 2200 : 2404), g = c.getContext("2d")!, ink = "#14171B"; g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = ink;
  const line = (t: string, y: number, most: number, wide: number, serif = true, color = ink) => { const cjk = CJK.test(t), f = (px: number) => `${cjk ? 600 : serif ? 400 : 500} ${px}px ${serif ? (cjk ? SANS : SERIF) : SANS}`; let px = cjk ? most * .84 : most; g.font = f(px); while (g.measureText(t).width > wide && px > 24) { px -= 2; g.font = f(px); } g.fillStyle = color; g.fillText(t, w / 2, y); return px; };
  line(s.name, 190, 92, 1400, true, "#4A525C"); let y = 190; s.opens.forEach((t, i) => { y += i ? 120 : 190; line(t, y, i ? 84 : 190, 1540); });
  // one code, in whole dots, big enough to read from the curb
  const m = qrMatrix(s.url), side = s.letter ? 860 : 960, u = Math.floor(side / m.length), q = u * m.length, x0 = Math.round((w - q) / 2), y0 = y + 90; g.fillStyle = ink; m.forEach((row, j) => row.forEach((on, i) => { if (on) g.fillRect(x0 + i * u, y0 + j * u, u, u); }));
  y = y0 + q; s.say.forEach((t, i) => { y += i ? 74 : 116; line(t, y, i ? 54 : 92, 1540, !i, i ? "#4A525C" : ink); }); y += 62; line(s.fine.join(s.zh ? "　" : "  "), y, 36, 1540, false, "#626B76");
  const art = await sheet(), foot = h - 96, M = 262; if (art) { const n = KINDS.length, gap = (w - 170) / n; for (let i = 0; i < n; i++) { const cx = 85 + gap * (i + .5), k = (i * 7 + 3) % 10, wv = i === n - 1 || i === 3; g.drawImage(art, k * CELL.w, wv ? CELL.h : 0, CELL.w, CELL.h, cx - CELL.wide * M / 2, foot - (CELL.high - CELL.drop) * M, CELL.wide * M, CELL.high * M); } }
  const L = s.zh ? LOCKUP_ZH : LOCKUP_EN, k = 34 / 406, p = new Path2D(L.d); g.save(); g.translate(w / 2 - (L.right - 43) * k / 2 - 43 * k, h - 52 - 51 * k); g.scale(k, k); g.fillStyle = "#8A9099"; g.fill(p, "evenodd"); g.restore(); return c;
}
export async function signPdf(s: Sign): Promise<Blob> {
  const c = await signCanvas(s), jpg = await new Promise<Blob>((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error("no picture"))), "image/jpeg", .93)), { PDFDocument } = await import("pdf-lib"), d = await PDFDocument.create(), i = await d.embedJpg(await jpg.arrayBuffer()), w = s.letter ? 612 : 595.28, h = s.letter ? 792 : 841.89; d.setTitle(s.name); d.addPage([w, h]).drawImage(i, { x: 0, y: 0, width: w, height: h }); return new Blob([(await d.save()) as BlobPart], { type: "application/pdf" });
}
