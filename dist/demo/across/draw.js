// The printed page: drawn at 300 dots an inch in the browser, then wrapped in a PDF. Works for any alphabet the phone can show.
import { cells, clue } from "./weave.js";
export const SIZE = { letter: { w: 2550, h: 3300, pt: [612, 792] }, a4: { w: 2480, h: 3508, pt: [595.28, 841.89] }, frame: { w: 2400, h: 3000, pt: [576, 720] } };
const F = (w, s) => `${w} ${s}px Franklin, "Helvetica Neue", Arial, sans-serif`;
function wrap(g, t, w) { const out = []; let l = ""; for (const x of t.split(/[ \n\t]+/)) { const n = l ? l + " " + x : x; if (g.measureText(n).width <= w || !l) { l = n; while (g.measureText(l).width > w && l.length > 1) { let k = l.length - 1; while (k > 1 && g.measureText(l.slice(0, k)).width > w) k--; out.push(l.slice(0, k)); l = l.slice(k); } } else { out.push(l); l = x; } } if (l) out.push(l); return out; }
export function grid(g, p, x, y, s, letters) { g.textBaseline = "alphabetic"; for (const [k, c] of cells(p)) { const [a, b] = k.split(",").map(Number), X = x + a * s, Y = y + b * s; g.fillStyle = "#fff"; g.fillRect(X, Y, s, s); g.strokeStyle = "#101010"; g.lineWidth = Math.max(3, s * 0.035); g.strokeRect(X, Y, s, s); g.fillStyle = "#101010"; if (c.n) { g.font = F(600, s * 0.25); g.textAlign = "left"; g.fillText(c.n, X + s * 0.09, Y + s * 0.28); } if (letters) { g.font = F(800, s * 0.6); g.textAlign = "center"; g.fillText(c.a, X + s / 2, Y + s * 0.82); } } }
/** One page as a canvas. answers: the solved grid instead of the empty one. */
export async function page(p, { size = "letter", answers = false } = {}) {
  await Promise.all([600, 700, 800, 900].map((w) => document.fonts.load(F(w, 40), "Aa1"))).catch(() => {});
  const { w: W, h: H } = SIZE[size], c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), m = 200, iw = W - m * 2; g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.fillStyle = "#101010";
  let ts = 190; const title = answers ? "Answers" : p.title || "A crossword"; g.textAlign = "center"; let tl; do { g.font = F(900, ts); tl = wrap(g, title, iw); } while ((tl.length > 2 || tl.some((l) => g.measureText(l).width > iw)) && (ts -= 8) > 60);
  if (tl.length === 2) { const ws = title.split(/[ \n\t]+/); let bw = Infinity; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(" "), b = ws.slice(i).join(" "), w = Math.max(g.measureText(a).width, g.measureText(b).width); if (w < bw && w <= iw) (bw = w), (tl = [a, b]); } } // two even lines, never a lonely last word
  let y = m + ts * 0.72; for (const l of tl) { g.fillText(l, W / 2, y); y += ts * 1.02; } y -= ts * 1.02; if (p.from && !answers) { y += 84; g.font = F(600, 54); g.fillText(`Made by ${p.from}`, W / 2, y); }
  const top = y + 120, bottom = H - m, cols = [p.words.filter((x) => !x.down), p.words.filter((x) => x.down)], gap = 110, cw = (iw - gap) / 2;
  const lay = (f) => cols.map((ws) => { let h = f * 1.9; const L = ws.map((x) => { g.font = F(500, f); const ls = wrap(g, answers ? x.a : clue(x), cw - f * 1.75); h += ls.length * f * 1.26 + f * 0.42; return [x, ls]; }); return { h, L }; });
  let s = Math.min(168, iw / p.w, (bottom - top) * 0.56 / p.h), f = 58, L = lay(f); while (top + p.h * s + 130 + Math.max(...L.map((x) => x.h)) > bottom) { if (f > 40) f -= 2; else if (s > 78) s *= 0.96; else if (f > 24) f -= 1; else break; L = lay(f); }
  const room = bottom - (top + p.h * s + 130 + Math.max(...L.map((x) => x.h))), gy = top + Math.max(0, room * 0.18); grid(g, p, (W - p.w * s) / 2, gy, s, answers); const cy = gy + p.h * s + 130 + Math.max(0, room * 0.12);
  L.forEach(({ L: ws }, i) => { let yy = cy + f, x = m + i * (cw + gap); g.textAlign = "left"; g.fillStyle = "#101010"; g.font = F(900, f * 1.35); g.fillText(i ? "Down" : "Across", x, yy); yy += f * 1.75; for (const [q, ls] of ws) { g.font = F(800, f); g.fillText(q.n, x, yy); g.font = F(500, f); for (const l of ls) { g.fillText(l, x + f * 1.75, yy); yy += f * 1.26; } yy += f * 0.42; } });
  return c;
}
const even = (g, t, iw) => { const ws = t.split(/[ \n\t]+/); let best = null, bw = Infinity; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(" "), b = ws.slice(i).join(" "), w = Math.max(g.measureText(a).width, g.measureText(b).width); if (w < bw && w <= iw) (bw = w), (best = [a, b]); } return best; };
/** The solved puzzle on colored paper, 8 by 10 inches, for a frame. */
export async function keepsake(p, { paper = "#a6efc2" } = {}) {
  await Promise.all([600, 800, 900].map((w) => document.fonts.load(F(w, 40), "Aa1"))).catch(() => {});
  const { w: W, h: H } = SIZE.frame, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), m = 210, iw = W - m * 2; g.fillStyle = paper; g.fillRect(0, 0, W, H); g.fillStyle = "#101010"; g.textAlign = "center";
  let ts = 250, tl; const t = p.title || "A crossword"; do { g.font = F(900, ts); tl = g.measureText(t).width <= iw ? [t] : even(g, t, iw); } while (!tl && (ts -= 8) > 70); tl ??= wrap(g, t, iw);
  let y = m + ts * 0.74; for (const l of tl) { g.fillText(l, W / 2, y); y += ts * 0.98; } y -= ts * 0.98; const by = p.from ? H - m : H - m + 40, room = [y + 150, by - (p.from ? 150 : 40)], s = Math.min(190, iw / p.w, (room[1] - room[0]) / p.h);
  grid(g, p, (W - p.w * s) / 2, room[0] + (room[1] - room[0] - p.h * s) / 2, s, true); if (p.from) { g.fillStyle = "#101010"; g.textAlign = "center"; g.font = F(700, 62); g.fillText(`From ${p.from}`, W / 2, by); } return c;
}
/** Canvases to a PDF, one page each. */
export async function pdf(list, size) {
  const [pw, ph] = SIZE[size].pt, enc = new TextEncoder(), out = [], at = []; let n = 0; const add = (x) => { const u = typeof x === "string" ? enc.encode(x) : x; out.push(u); n += u.length; }, obj = (i, s) => { at[i] = n; add(`${i} 0 obj\n${s}\nendobj\n`); };
  add("%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n"); obj(1, "<</Type/Catalog/Pages 2 0 R>>"); obj(2, `<</Type/Pages/Count ${list.length}/Kids[${list.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}]>>`);
  for (const [i, c] of list.entries()) { const a = 3 + i * 3, j = new Uint8Array(await (await new Promise((r) => c.toBlob(r, "image/jpeg", 0.93))).arrayBuffer()), s = `q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`; obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pw} ${ph}]/Resources<</XObject<</I ${a + 1} 0 R>>>>/Contents ${a + 2} 0 R>>`); at[a + 1] = n; add(`${a + 1} 0 obj\n<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`); add(j); add("\nendstream\nendobj\n"); obj(a + 2, `<</Length ${s.length}>>\nstream\n${s}\nendstream`); }
  const x = n; add(`xref\n0 ${at.length}\n0000000000 65535 f \n${at.slice(1).map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<</Size ${at.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(out, { type: "application/pdf" });
}
/** The grid as squares on a web page. */
export function board(el, p, letters = true) { el.style.setProperty("--w", p.w); el.innerHTML = [...cells(p)].map(([k, c]) => { const [x, y] = k.split(","); return `<div class="c" data-k="${k}" style="grid-area:${+y + 1}/${+x + 1}">${c.n ? `<i>${c.n}</i>` : ""}<b>${letters ? c.a : ""}</b></div>`; }).join(""); }
