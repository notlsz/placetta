/* What goes on the sign of the first screen besides letters, and the picture of the shop people keep or send (site/landing.js,
   "The sign"). Built by `npm run site:check` into site/sign.js, and fetched the first time somebody adds a logo or asks for
   the picture: most visitors do neither. Nothing here leaves the browser. */
import { qrMatrix } from "../qr";

/** A logo as the sign shows it: one lit picture with its glow in it, the same shape in dark for the light box by the door, and how far the glow reaches past the shape. */
export type Lit = { lit: string; dark: string; ratio: number; padX: number; padY: number };
const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const ctx = (c: HTMLCanvasElement) => { const g = c.getContext("2d", { willReadFrequently: true })!; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; return g; };
const decode = (url: string) => new Promise<HTMLImageElement | null>(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });

/** Three box blurs, which is as good as a true one and needs no filter (Safari draws none on a canvas). */
function blur(a: Float32Array, w: number, h: number, r: number): Float32Array {
  let s = a.slice(), d = new Float32Array(a.length); const k = Math.max(1, Math.round(r / 1.7)), pass = (n: number, m: number, at: (i: number, j: number) => number) => { for (let i = 0; i < n; i++) { let sum = 0; for (let j = -k; j <= k; j++) sum += j >= 0 && j < m ? s[at(i, j)] : 0; for (let j = 0; j < m; j++) { d[at(i, j)] = sum / (2 * k + 1); const out = j - k, inn = j + k + 1; sum += (inn < m ? s[at(i, inn)] : 0) - (out >= 0 ? s[at(i, out)] : 0); } } [s, d] = [d, s]; };
  for (let n = 0; n < 3; n++) { pass(h, w, (i, j) => i * w + j); pass(w, h, (i, j) => j * w + i); } return s;
}
/** The commonest colour among some pixels: [r, g, b, its share]. */
function commonest(px: Uint8ClampedArray, idx: number[], skip?: (i: number) => boolean): [number, number, number, number] {
  const n = new Map<number, number[]>(); let all = 0; for (const i of idx) { if (skip?.(i)) continue; all++; const k = ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4), v = n.get(k) ?? [0, 0, 0, 0]; v[0]++; v[1] += px[i]; v[2] += px[i + 1]; v[3] += px[i + 2]; n.set(k, v); }
  const l = [...n.values()].sort((a, b) => b[0] - a[0]); if (!l.length) return [0, 0, 0, 0]; const b = l[0], c = [b[1] / b[0], b[2] / b[0], b[3] / b[0]]; let near = 0; for (const v of l) if (Math.hypot(v[1] / v[0] - c[0], v[2] / v[0] - c[1], v[3] / v[0] - c[2]) < 40) near += v[0]; return [c[0], c[1], c[2], near / Math.max(1, all)];
}
/** How strongly each pixel of a logo shines, 0 to 1. What is round it (nothing, or one plain colour) is dark; a mark cut out of a
 *  plate, a white letter in a red disc, is what shines, and its plate only glimmers. null: a photograph, or nothing at all. */
function light(px: Uint8ClampedArray, w: number, h: number): Float32Array | null {
  const v = new Float32Array(w * h), every: number[] = [], edge: number[] = []; let clear = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (px[i + 3] < 24) clear++; if ((x + y) % 2 === 0) every.push(i); if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) edge.push(i); }
  const far = (i: number, c: number[]) => Math.hypot(px[i] - c[0], px[i + 1] - c[1], px[i + 2] - c[2]), rise = (d: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (d - a) / (b - a))); return t * t * (3 - 2 * t); };
  if (clear < w * h * 0.03) { // on a plain ground
    const g = commonest(px, edge); if (g[3] < 0.55) return null; const ds: number[] = []; for (const i of every) { const d = far(i, g); if (d > 40) ds.push(d); } if (ds.length < every.length * 0.002) return null; ds.sort((a, b) => a - b); const top = Math.max(60, ds[Math.floor(ds.length * 0.9)]);
    for (let p = 0; p < v.length; p++) v[p] = rise(far(p * 4, g), Math.min(26, top * 0.25), Math.min(120, top * 0.7)); return v;
  }
  // on nothing: its colours, commonest first, and which of them lie inside another (a letter in a disc) and not beside it (a red dot after a black word)
  const inks: number[][] = [], seen = (i: number) => px[i + 3] < 200 || inks.some(k => far(i, k) < 80); let solid = 0; for (const i of every) if (px[i + 3] >= 200) solid++; if (!solid) return null;
  for (let n = 0; n < 5; n++) { const k = commonest(px, every, seen); if (!k[3]) break; let near = 0; for (const i of every) if (px[i + 3] >= 200 && !inks.some(q => far(i, q) < 80) && far(i, k) < 80) near++; if (n && near < solid * 0.012) break; inks.push(k.slice(0, 3)); }
  const nearest = (i: number) => { let b = 0, d = 1e9; for (let k = 0; k < inks.length; k++) { const q = far(i, inks[k]); if (q < d) { d = q; b = k; } } return b; }, own = new Uint8Array(w * h); for (let p = 0; p < own.length; p++) own[p] = px[p * 4 + 3] > 200 ? nearest(p * 4) + 1 : 0;
  const within = inks.map(() => 0), rim = inks.map(() => 0); if (inks.length > 1) for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const p = y * w + x, k = own[p]; if (!k) continue; for (const q of [p - 2, p + 2, p - 2 * w, p + 2 * w]) if (own[q] !== k) { rim[k - 1]++; if (own[q]) within[k - 1]++; } }
  const cut = inks.map((_, k) => k > 0 && within[k] > rim[k] * 0.6), n = cut.filter(Boolean).length, lum = (i: number) => px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11;
  if (n > 1) { const ls = every.filter(i => px[i + 3] >= 200).map(lum).sort((a, b) => a - b), lo = ls[Math.floor(ls.length * 0.05)], hi = Math.max(lo + 60, ls[Math.floor(ls.length * 0.95)]); for (let p = 0; p < v.length; p++) v[p] = (px[p * 4 + 3] / 255) * (0.16 + 0.84 * rise(lum(p * 4), lo, hi)); return v; }      // a drawing: its lights and its darks
  for (let p = 0; p < v.length; p++) { const a = px[p * 4 + 3] / 255; if (!n) { v[p] = a; continue; } let d1 = 1e9, d2 = 1e9; for (let k = 0; k < inks.length; k++) { const d = far(p * 4, inks[k]); if (cut[k]) d2 = Math.min(d2, d); else d1 = Math.min(d1, d); } v[p] = a * (0.13 + 0.87 * rise(d1 / Math.max(1, d1 + d2), 0.3, 0.7)); } return v;
}
/** Any picture file, as light on the sign. null when there is no logo in it to light. */
export async function logo(file: Blob): Promise<Lit | null> {
  if (file.size > 25e6) return null; const url = URL.createObjectURL(file);
  try {
    const i = await decode(url); if (!i) return null; const nw = i.naturalWidth || 1000, nh = i.naturalHeight || 1000, svg = /svg/.test(file.type), k = Math.min(svg ? 9 : 1.6, 900 / Math.max(nw, nh)), w = Math.max(8, Math.round(nw * k)), h = Math.max(8, Math.round(nh * k)), c = canvas(w, h), g = ctx(c); g.drawImage(i, 0, 0, w, h);
    const v = light(g.getImageData(0, 0, w, h).data, w, h); if (!v) return null; let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (v[y * w + x] > 0.12) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1; if (bw < 4 || bh < 4) return null;
    // the shape alone, then at the size a sign needs, then with its glow round it
    const m = canvas(bw, bh), mg = ctx(m), md = mg.createImageData(bw, bh); for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const p = (y * bw + x) * 4; md.data[p] = md.data[p + 1] = md.data[p + 2] = 255; md.data[p + 3] = Math.round(v[(y + y0) * w + x + x0] * 255); } mg.putImageData(md, 0, 0);
    const ratio = bw / bh, H = Math.round(Math.min(230, 1180 / ratio)), W = Math.max(8, Math.round(H * ratio)), pad = Math.round(Math.max(26, H * 0.42)), cw = W + 2 * pad, ch = H + 2 * pad, a = canvas(cw, ch), ag = ctx(a); ag.drawImage(m, pad, pad, W, H);
    const raw = ag.getImageData(0, 0, cw, ch), s = new Float32Array(cw * ch); for (let p = 0; p < s.length; p++) s[p] = raw.data[p * 4 + 3] / 255; const u = Math.max(40, Math.min(H, W * 0.6)), halo = [[blur(s, cw, ch, u * 0.26), 255, 150, 62, 0.62], [blur(s, cw, ch, u * 0.085), 255, 184, 92, 0.72], [blur(s, cw, ch, u * 0.026), 255, 222, 160, 0.85]] as const;
    for (let p = 0; p < s.length; p++) { let r = 0, gg = 0, b = 0, o = 0; const over = (cr: number, cg: number, cb: number, ca: number) => { const n = ca + o * (1 - ca); if (n <= 0) return; r = (cr * ca + r * o * (1 - ca)) / n; gg = (cg * ca + gg * o * (1 - ca)) / n; b = (cb * ca + b * o * (1 - ca)) / n; o = n; }; for (const [f, cr, cg, cb, ca] of halo) over(cr, cg, cb, Math.min(1, f[p] * 1.25) * ca); over(255, 246, 226, s[p]); raw.data[p * 4] = r; raw.data[p * 4 + 1] = gg; raw.data[p * 4 + 2] = b; raw.data[p * 4 + 3] = o * 255; }
    ag.putImageData(raw, 0, 0); const dk = canvas(Math.min(240, 240 * ratio), Math.min(240, 240 / ratio)), dg = ctx(dk); dg.drawImage(m, 0, 0, dk.width, dk.height); dg.globalCompositeOperation = "source-in"; dg.fillStyle = "#3A2C1C"; dg.fillRect(0, 0, dk.width, dk.height);
    return { lit: a.toDataURL("image/png"), dark: dk.toDataURL("image/png"), ratio, padX: pad / W, padY: pad / H };
  } catch { return null; } finally { URL.revokeObjectURL(url); }
}

/** What the picture shows: the sign (their logo, or a name), the line under the shop, one more line, and the code that opens the same shop. */
export type Shop = { name: string; logo: Lit | null; line: string; small: string; site: string; link: string; zh: boolean; fonts: { sign: string; line: string; text: string } };
const SIZE = { w: 1080, h: 1440 } as const;
/** The first screen as a picture, three by four, as WeChat, Instagram and Messages show one whole. */
export async function picture(s: Shop): Promise<Blob | null> {
  const c = canvas(SIZE.w, SIZE.h), g = ctx(c), { w, h } = SIZE, street = (await decode("/media/street-l.webp")) ?? (await decode("/media/street.webp")); if (!street) return null;
  await Promise.all([[`500 80px ${s.fonts.sign}`, s.name || "A"], [`${s.zh ? "" : "italic "}400 80px ${s.fonts.line}`, s.line], [`400 30px ${s.fonts.text}`, s.small]].map(([f, t]) => document.fonts?.load(f, t).catch(() => [])));
  // the street, laid as it is on a phone: the shop from edge to edge, and the night closing in under it
  const sh = w * 0.836, sw = (sh * 16) / 9, x0 = w / 2 - sw * 0.481, y0 = -sh * 0.055; g.fillStyle = "#0C0B0A"; g.fillRect(0, 0, w, h); g.drawImage(street, x0, y0, sw, sh);
  const shade = (y: number, tall: number, stops: [number, number][]) => { const l = g.createLinearGradient(0, y, 0, y + tall); for (const [p, a] of stops) l.addColorStop(p, `rgba(12,11,10,${a})`); g.fillStyle = l; g.fillRect(0, y, w, tall); };
  shade(0, sh * 0.16, [[0, 0.62], [0.7, 0.16], [1, 0]]); shade(y0 + sh * 0.7, sh * 0.31, [[0, 0], [0.24, 0.25], [0.5, 0.64], [0.72, 0.93], [0.86, 1], [1, 1]]); g.fillStyle = "#0C0B0A"; g.fillRect(0, y0 + sh * 0.99, w, h);
  // the sign: the wall over the shop, from 160 to 305 of the frame's 900
  const cx = w / 2, top = y0 + sh * 0.178, tall = sh * 0.161, room = sw * 0.5875; g.textAlign = "center"; g.textBaseline = "alphabetic";
  const fit = (text: string, font: (px: number) => string, px: number, max: number) => { g.font = font(px); const wide = g.measureText(text).width; if (wide > max) px = Math.max(14, (px * max) / wide); g.font = font(px); return px; };
  if (s.logo) { const i = await decode(s.logo.lit); if (i) { const { ratio, padX, padY } = s.logo, lh = Math.min(tall * 0.8, (room * 0.9) / ratio), lw = lh * ratio; g.drawImage(i, cx - lw * (0.5 + padX), top + tall / 2 - lh * (0.5 + padY), lw * (1 + 2 * padX), lh * (1 + 2 * padY)); } }
  else if (s.name) { const px = fit(s.name, p => `500 ${p}px ${s.fonts.sign}`, sh * 0.107, room * 0.92), y = top + tall / 2 + px * 0.34; for (const [r, col] of [[0.85, "rgba(255,150,62,.42)"], [0.3, "rgba(255,184,92,.6)"], [0.09, "rgba(255,222,160,.95)"], [0, "#FFF6E2"]] as const) { g.shadowColor = r ? col : "transparent"; g.shadowBlur = r * px * 1.6; g.fillStyle = "#FFF6E2"; g.fillText(s.name, cx, y); } g.shadowColor = "transparent"; g.shadowBlur = 0; }
  // the light box by the door: the logo when its shape fits there, else the name's first letter, as on the page
  const small = s.logo && s.logo.ratio < 1.9 && s.logo.ratio > 0.4 ? await decode(s.logo.dark) : null, one = [...s.name.trim()][0]?.toUpperCase(); g.save(); g.globalCompositeOperation = "multiply";
  if (small && s.logo) { const bw = sw * 0.036, bh = bw / s.logo.ratio; g.globalAlpha = 0.9; g.drawImage(small, x0 + sw * 0.174 - bw / 2, y0 + sh * 0.4885 - bh / 2, bw, bh); }
  else if (one) { g.globalAlpha = 0.92; g.fillStyle = "#3A2C1C"; fit(one, p => `600 ${p}px ${s.fonts.sign}`, sh * 0.08, sw * 0.042); g.fillText(one, x0 + sw * 0.174, y0 + sh * 0.515); }
  g.restore();
  // what is said under it
  g.fillStyle = "#fff"; const it = s.zh ? "" : "italic ", big = fit(s.line, p => `${it}400 ${p}px ${s.fonts.line}`, s.zh ? 84 : 104, w - 128); let y = y0 + sh * 0.995 + big * 0.5; g.fillText(s.line, cx, y); y += big * 0.36 + 34;
  g.fillStyle = "rgba(255,255,255,.8)"; g.font = `400 33px ${s.fonts.text}`; const lines: string[] = [""]; for (const x of s.zh ? s.small.match(/[^，。]+[，。]?/g) ?? [] : s.small.split(" ").map(z => z + " ")) { const t = lines[lines.length - 1] + x; if (g.measureText(t.trim()).width > w - 180 && lines[lines.length - 1]) lines.push(x); else lines[lines.length - 1] = t; } for (const l of lines) { y += 46; g.fillText(l.trim(), cx, y); }
  // whose picture it is, and the code that opens the same shop on another phone
  const qr = qrMatrix(s.link), n = qr.length, u = Math.floor(196 / n), q = u * n, m = 20, qx = w - 64 - q - m, qy = h - 64 - q - m; g.fillStyle = "#fff"; g.beginPath(); g.moveTo(qx - m + 22, qy - m); for (const [a, b, d, e] of [[q + 2 * m, 0, q + 2 * m, q + 2 * m], [q + 2 * m, q + 2 * m, 0, q + 2 * m], [0, q + 2 * m, 0, 0], [0, 0, q + 2 * m, 0]]) g.arcTo(qx - m + a, qy - m + b, qx - m + d, qy - m + e, 22); g.closePath(); g.fill(); g.fillStyle = "#0C0B0A"; qr.forEach((row, j) => row.forEach((on, i) => { if (on) g.fillRect(qx + i * u, qy + j * u, u, u); }));
  const mark = document.querySelector(s.zh ? "#hdr .wm-zh" : "#hdr .wm-en"), box = mark?.getAttribute("viewBox")?.split(/\s+/).map(Number); g.textAlign = "left"; const base = h - 64; if (mark && box) { const mh = 54, k = mh / box[3]; g.save(); g.translate(64 - box[0] * k, base - 58 - mh - box[1] * k); g.scale(k, k); g.fillStyle = "#fff"; for (const e of mark.querySelectorAll("path")) g.fill(new Path2D(e.getAttribute("d") ?? ""), e.getAttribute("fill-rule") === "evenodd" ? "evenodd" : "nonzero"); g.restore(); }
  g.fillStyle = "rgba(255,255,255,.72)"; g.font = `400 31px ${s.fonts.text}`; g.fillText(s.site, 64, base - 8);
  return new Promise(ok => c.toBlob(ok, "image/jpeg", 0.92));
}
(window as unknown as { PlacettaSign: object }).PlacettaSign = { logo, picture };
