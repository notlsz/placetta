/* Four sheets of paper a store's walls need, from any printer: the sign for the register, the crew's month of animals, the line-up (src/run/lineup.ts), and the
   sign by the staff door.
   Each is one page, Letter in North America and A4 everywhere else. */
import { LOCKUP_EN } from "../lockup";
import { CELL, TALL } from "../line/crowd";
import { sheet } from "../line/draw";
import { qrMatrix } from "../qr";
import { awning, frame, hang, type Row } from "./scarf";
import { BEASTS, type Lang, TAG, WORDS } from "./words";

const SANS = '"Inter","PingFang SC","PingFang TC","Hiragino Sans","Apple SD Gothic Neo","Noto Sans SC","Noto Sans CJK SC",sans-serif', SERIF = '"Newsreader","Songti SC","Hiragino Mincho ProN","AppleMyungjo","Noto Serif SC","Noto Serif CJK SC",Georgia,serif', WIDE = /[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff]/, INK = "#14171B", SOFT = "#4A525C";
const paper = (letter: boolean) => { const c = document.createElement("canvas"); c.width = 1700; c.height = letter ? 2200 : 2404; const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.textAlign = "center"; g.textBaseline = "alphabetic"; return { c, g, w: c.width, h: c.height }; };
const words = (g: CanvasRenderingContext2D, t: string, x: number, y: number, most: number, wide: number, o: { serif?: boolean; color?: string; weight?: number } = {}) => { const cjk = WIDE.test(t), f = (px: number) => `${o.weight ?? (cjk ? 600 : o.serif ? 400 : 500)} ${px}px ${o.serif && !cjk ? SERIF : SANS}`; let px = cjk ? most * .8 : most; g.font = f(px); while (g.measureText(t).width > wide && px > 22) { px -= 2; g.font = f(px); } g.fillStyle = o.color ?? INK; g.fillText(t, x, y); return px; };
const fonts = (t: string) => Promise.race([Promise.all(['600 60px "Inter"', '400 120px "Newsreader"'].map(x => document.fonts.load(x, t))), new Promise(r => setTimeout(r, 1500))]).catch(() => undefined);
const ours = (g: CanvasRenderingContext2D, w: number, y: number) => { const k = 30 / 406, p = new Path2D(LOCKUP_EN.d); g.save(); g.translate(w / 2 - (LOCKUP_EN.right - 43) * k / 2 - 43 * k, y); g.scale(k, k); g.fillStyle = "#8A9099"; g.fill(p, "evenodd"); g.restore(); };

/** Words broken into lines no wider than `wide`: between words, or anywhere in a script that has none, but never between a number and what it counts. The lines come out about as
 *  long as one another, so that no word stands alone under them. */
const broken = (g: CanvasRenderingContext2D, t: string, wide: number): string[] => { const all = cutAt(g, t, wide); let best = all; for (let k = wide * .96; k > wide * .5 && all.length > 1; k *= .96) { const x = cutAt(g, t, k); if (x.length > all.length) break; best = x; } return best; };
const cutAt = (g: CanvasRenderingContext2D, t: string, wide: number) => { const bits = WIDE.test(t) ? t.match(/[\x21-\x7e]+(?:\u00a0[^\x21-\x7e\s][，。：、”？！]*)?|\s|[^\x21-\x7e\s][，。：、”？！]*/g) ?? [] : t.split(" ").map((x, i, all) => x + (i < all.length - 1 ? " " : "")), out: string[] = []; let was = ""; for (const x of bits) { if (was && g.measureText((was + x).trimEnd()).width > wide) { out.push(was.trim()); was = x.trimStart(); } else was += x; } if (was.trim()) out.push(was.trim()); return out; };

const code = (g: CanvasRenderingContext2D, url: string, x: number, y: number, size: number) => { const m = qrMatrix(url), u = Math.floor(size / m.length); g.fillStyle = INK; m.forEach((r, j) => r.forEach((on, i) => { if (on) g.fillRect(x + i * u, y + j * u, u, u); })); return u * m.length; };
/** The sign by the staff door: the code to the crew's games, in the three languages they are in, and five of the ten on their way to work. */
export async function crewCanvas(o: { name: string; stripe: [string, number][]; url: string; letter: boolean }): Promise<HTMLCanvasElement> {
  const say = ["Half a minute before your shift", "Medio minuto antes de tu turno", "上班前，玩半分钟"]; await fonts(o.name + say.join("")); const { c, g, w, h } = paper(o.letter), art = await sheet(); awning(g, w, 250, o.stripe.length ? o.stripe : [[INK, 1]]);
  words(g, o.name, w / 2, 400, 96, 1480, { serif: true, color: SOFT }); words(g, say[0], w / 2, 552, 116, 1540, { serif: true }); words(g, say[1], w / 2, 654, 66, 1500, { serif: true, color: SOFT }); words(g, say[2], w / 2, 748, 72, 1500, { color: SOFT });
  const size = 800, was = qrMatrix(o.url).length, real = Math.floor(size / was) * was; code(g, o.url, (w - real) / 2, 830, size);
  if (art) [5, 3, 8, 6, 4].forEach((k, i) => { const wide = 250, tall = wide * CELL.h / CELL.w; g.drawImage(art, k * CELL.w, 0, CELL.w, CELL.h, w / 2 + (i - 2) * 270 - wide / 2, h - 130 - tall, wide, tall); });
  ours(g, w, h - 84); return c;
}

/** The line-up (src/run/lineup.ts), for the wall by the back door: big enough to read from where the crew stands. */
export async function lineCanvas(o: { name: string; date: string; stripe: [string, number][]; calls: { say: string; pic: CanvasImageSource | null }[]; /** the game of the day: a code to scan where the sheet hangs */ play?: { url: string; say: string }; letter: boolean }): Promise<HTMLCanvasElement> {
  await fonts(o.name + o.date + o.calls.map(x => x.say).join("")); const { c, g, w, h } = paper(o.letter); awning(g, w, 210, o.stripe.length ? o.stripe : [[INK, 1]]);
  words(g, o.name, w / 2, 340, 78, 1480, { serif: true, color: SOFT }); words(g, o.date, w / 2, 460, 104, 1480, { serif: true });
  const top = 540, room = h - (o.play ? 430 : 130) - top, cjk = o.calls.some(x => WIDE.test(x.say)); let px = 54, rows: string[][] = []; for (; px > 30; px -= 2) { g.font = `${cjk ? 500 : 400} ${px}px ${SANS}`; rows = o.calls.map(x => broken(g, x.say, 1230)); if (rows.reduce((n, r) => n + Math.max(150, r.length * px * 1.34), 0) + (rows.length - 1) * 34 <= room) break; }
  const tall = rows.map(r => Math.max(150, r.length * px * 1.34)), gap = Math.min(64, (room - tall.reduce((a, b) => a + b, 0)) / Math.max(1, rows.length - 1)); let y = top; g.textAlign = "left"; g.fillStyle = INK;
  rows.forEach((r, i) => { const p = o.calls[i].pic, mid = y + tall[i] / 2; if (p) g.drawImage(p, 130, mid - 75, 150, 150); r.forEach((t, k) => g.fillText(t, 330, mid + (k - (r.length - 1) / 2) * px * 1.34 + px * .35)); y += tall[i] + gap; });
  if (o.play) { const q = code(g, o.play.url, 130, h - 400, 280); g.font = `500 42px ${SANS}`; g.fillStyle = INK; g.textAlign = "left"; const t = broken(g, o.play.say, 900); t.forEach((x, k) => g.fillText(x, 130 + q + 50, h - 400 + q / 2 + (k - (t.length - 1) / 2) * 56 + 15)); }
  ours(g, w, h - 90); return c;
}

/** What stands by the register: the brand's own awning, somebody with a long scarf, and the code. */
export async function signCanvas(o: { name: string; stripe: [string, number][]; rows: Row[]; url: string; lang: Lang; also?: Lang; letter: boolean }): Promise<HTMLCanvasElement> {
  await fonts(o.name + WORDS[o.lang].sign); const { c, g, w, h } = paper(o.letter), a = WORDS[o.lang], b = o.also ? WORDS[o.also] : null, art = await sheet(); awning(g, w, 250, o.stripe.length ? o.stripe : [[INK, 1]]);
  words(g, o.name, w / 2, 400, 104, 1480, { serif: true, color: SOFT }); let y = 400 + 158; words(g, a.sign, w / 2, y, 132, 1540, { serif: true }); if (b) { y += 92; words(g, b.sign, w / 2, y, 66, 1540, { serif: true, color: SOFT }); }
  // the scarf down the left, as long as the page lets it be, and the code beside it
  const top = y + 40, n = o.rows.length, row = Math.min(80, (h - top - 640) / Math.max(1, n)), f = frame(760, n, { row, wide: 440, m: 440, rail: 420 }); g.save(); g.translate(60, top); hang(g, f, o.rows, { animal: 3, sheet: art }); g.restore();
  const m = qrMatrix(o.url), u = Math.floor(740 / m.length), q = u * m.length, x0 = 860, y0 = top + 190; g.fillStyle = INK; m.forEach((r, j) => r.forEach((on, i) => { if (on) g.fillRect(x0 + i * u, y0 + j * u, u, u); })); const cx = x0 + q / 2; let yy = y0 + q + 92;
  const wrap = (t: string, px: number, color: string) => { const cjk = WIDE.test(t), size = cjk ? px * .92 : px, parts = cjk ? [...t] : t.split(" "), gap = cjk ? "" : " "; g.font = `500 ${size}px ${SANS}`; let l = ""; for (const p of [...parts, null]) { const next = p === null ? null : l ? l + gap + p : p; if (next === null || (g.measureText(next).width > 740 && !/^[，。、．,.!?！？]$/.test(p!))) { g.fillStyle = color; g.fillText(l, cx, yy); yy += size * 1.34; l = p ?? ""; } else l = next; } };
  wrap(a.firstsub, 46, INK); yy += 10; wrap(a.signfine, 38, SOFT); if (b) { yy += 22; wrap(b.firstsub, 36, SOFT); } ours(g, w, h - 84); return c;
}
/** The crew's page: which animal it is on each day. For the wall behind the counter, never in front of it. */
export async function monthCanvas(o: { animals: number[]; from: string; zh: boolean; letter: boolean }): Promise<HTMLCanvasElement> {
  await fonts("Today"); const { c, g, w, h } = paper(o.letter), art = await sheet(), lang: Lang = o.zh ? "zh" : "en", cols = 7, t0 = Date.parse(o.from + "T12:00:00Z"), lead = (new Date(t0).getUTCDay() + 6) % 7, rows = Math.ceil((lead + o.animals.length) / cols), x0 = 90, cw = (w - 180) / cols, y0 = 560, ch = Math.min(290, (h - y0 - 150) / rows);
  words(g, o.zh ? "今天是哪只动物" : "Which animal is it today", w / 2, 190, 112, 1500, { serif: true }); words(g, o.zh ? "只给店员看，请贴在柜台后面" : "For the crew only. Put it up behind the counter", w / 2, 272, 46, 1500, { color: SOFT });
  words(g, o.zh ? "客人的围巾上挂着金色吊牌时：按住他们手机上的按钮，再点今天的动物，然后把东西给他们。" : "When a guest shows you a gold tag: hold the button on their phone, tap today's animal, and hand it over.", w / 2, 366, 36, 1560); words(g, o.zh ? "想送谁一行金线，也是这样。不需要理由。" : "To give somebody a gold line because you feel like it, do the same. No reason needed.", w / 2, 424, 36, 1560);
  for (let i = 0; i < 7; i++) words(g, new Date(Date.UTC(2026, 0, 5 + i, 12)).toLocaleDateString(TAG[lang], { weekday: "short", timeZone: "UTC" }), x0 + cw * (i + .5), y0 - 34, 38, cw, { color: SOFT });
  o.animals.forEach((k, i) => { const p = lead + i, x = x0 + cw * (p % cols), y = y0 + ch * Math.floor(p / cols), d = new Date(t0 + i * 864e5), S = 190, s = Math.min(cw - 50, ch - 110), top = (CELL.high - CELL.drop - TALL[k]) * (CELL.h / CELL.high) + (k === 1 ? 84 : k === 9 ? 24 : 8); g.fillStyle = "#F6F4EF"; g.beginPath(); g.roundRect(x + 7, y + 7, cw - 14, ch - 14, 22); g.fill();
    words(g, d.toLocaleDateString(TAG[lang], { month: "short", day: "numeric", timeZone: "UTC" }), x + cw / 2, y + 48, 32, cw - 24, { color: SOFT }); if (art) { g.save(); g.beginPath(); g.roundRect(x + (cw - s) / 2, y + 60, s, s, 24); g.clip(); g.drawImage(art, k * CELL.w + CELL.w / 2 - S / 2, CELL.h + top, S, S, x + (cw - s) / 2, y + 60, s, s); g.restore(); } words(g, BEASTS[lang][k], x + cw / 2, y + ch - 24, 34, cw - 24, { weight: 600 }); });
  ours(g, w, h - 74); return c;
}
export async function pagePdf(c: HTMLCanvasElement, title: string, letter: boolean): Promise<Blob> { const jpg = await new Promise<Blob>((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error("no picture"))), "image/jpeg", .93)), { PDFDocument } = await import("pdf-lib"), d = await PDFDocument.create(), i = await d.embedJpg(await jpg.arrayBuffer()), w = letter ? 612 : 595.28, h = letter ? 792 : 841.89; d.setTitle(title); d.addPage([w, h]).drawImage(i, { x: 0, y: 0, width: w, height: h }); return new Blob([(await d.save()) as BlobPart], { type: "application/pdf" }); }
/** Hands somebody the page as a file. */
export function give(pdf: Blob, name: string) { const a = document.createElement("a"), u = URL.createObjectURL(pdf); a.href = u; a.download = `${name.replace(/[^\p{L}\p{N} _.-]+/gu, " ").replace(/\s+/g, " ").trim()}.pdf`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60_000); }
