/* What goes on the sign of the first screen, and the picture of the shop people keep or send (site/landing.js, "The sign").
   The sign is built and lit by lit.ts; here are the two things that can hang on it: letters, cut from the page's own typeface,
   and a logo, from any picture file. Built by `npm run site:check` into site/sign.js, and fetched when somebody first writes on
   the sign or in the box under it, or left a name or a logo there last time: the page's own two words are pictures made ahead
   by the same maker (scripts/lit-pictures.mjs). Nothing here leaves the browser. */
import { qrMatrix } from "../qr";
import { BOX, MID, ROOM, light, wall, type Shape, type Sign, type Wall } from "./lit";

/** A logo as it is built for the wall: art, each dot in the colour it shines in and as solid as the logo is there; dark, the same printed on the light box by the door. */
export type Art = { v: 2; art: string; dark: string; ratio: number };
const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const ctx = (c: HTMLCanvasElement) => { const g = c.getContext("2d", { willReadFrequently: true })!; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; return g; };
const decode = (url: string) => new Promise<HTMLImageElement | null>(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });

/** The commonest colour among some pixels: [r, g, b, its share]. */
function commonest(px: Uint8ClampedArray, idx: number[], skip?: (i: number) => boolean): [number, number, number, number] {
  const n = new Map<number, number[]>(); let all = 0; for (const i of idx) { if (skip?.(i)) continue; all++; const k = ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4), v = n.get(k) ?? [0, 0, 0, 0]; v[0]++; v[1] += px[i]; v[2] += px[i + 1]; v[3] += px[i + 2]; n.set(k, v); }
  const l = [...n.values()].sort((a, b) => b[0] - a[0]); if (!l.length) return [0, 0, 0, 0]; const b = l[0], c = [b[1] / b[0], b[2] / b[0], b[3] / b[0]]; let near = 0; for (const v of l) if (Math.hypot(v[1] / v[0] - c[0], v[2] / v[0] - c[1], v[3] / v[0] - c[2]) < 40) near += v[0]; return [c[0], c[1], c[2], near / Math.max(1, all)];
}
const rise = (d: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (d - a) / (b - a))); return t * t * (3 - 2 * t); }, linear = (c: number) => (c <= 10 ? c / 3295 : ((c / 255 + 0.055) / 1.055) ** 2.4), coded = (x: number) => (x <= 0.0031308 ? x * 3295 : (1.055 * Math.min(1, x) ** (1 / 2.4) - 0.055) * 255);
/** What a logo is made of, dot by dot: how solid it is there. What is round it (nothing, or one plain colour) is not part of it. null: a photograph, or nothing at all. */
export function solid(px: Uint8ClampedArray, w: number, h: number): Float32Array | null {
  const v = new Float32Array(w * h), every: number[] = [], edge: number[] = []; let clear = 0, full = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (px[i + 3] < 24) clear++; else if (px[i + 3] >= 200) full++; if ((x + y) % 2 === 0) every.push(i); if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) edge.push(i); }
  if (clear >= w * h * 0.03) { if (!full) return null; for (let p = 0; p < v.length; p++) v[p] = px[p * 4 + 3] / 255; return v; }
  const g = commonest(px, edge), far = (i: number) => Math.hypot(px[i] - g[0], px[i + 1] - g[1], px[i + 2] - g[2]); if (g[3] < 0.55) return null; const ds: number[] = []; for (const i of every) { const d = far(i); if (d > 40) ds.push(d); } if (ds.length < every.length * 0.002) return null;
  ds.sort((a, b) => a - b); const top = Math.max(60, ds[Math.floor(ds.length * 0.9)]); for (let p = 0; p < v.length; p++) v[p] = rise(far(p * 4), Math.min(26, top * 0.25), Math.min(120, top * 0.7)); return v;
}
const PRINT = [74, 64, 56], WARM = [0.91, 0.783, 0.566];                                                  // the white of the letters, as light (lit.ts, FACE)
/** The colour each dot shines in. A sign maker keeps a brand's colours and gives up its black: black doesn't shine, so black on nothing is lit white, and black beside a lighter part of the same logo stays dark, as printed film does. */
export function shine(px: Uint8ClampedArray, v: Float32Array, w: number, h: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(w * h * 4), top = (i: number) => Math.max(linear(px[i]), linear(px[i + 1]), linear(px[i + 2])); let rim = 0, beside = 0;
  for (let y = 3; y < h - 3; y += 2) for (let x = 3; x < w - 3; x += 2) { const p = y * w + x; if (v[p] < 0.9 || top(p * 4) > 0.09) continue; for (const q of [p - 3, p + 3, p - 3 * w, p + 3 * w]) { if (v[q] > 0.9 && top(q * 4) <= 0.09) continue; rim++; if (v[q] > 0.9 && top(q * 4) > 0.3) beside++; } }
  const film = beside > rim * 0.25;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = y * w + x; if (v[p] < 0.02) continue; let at = p; if (v[p] < 0.95) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const q = p + j * w + i; if (x + i >= 0 && x + i < w && q >= 0 && q < v.length && v[q] > v[at] + 0.02) at = q; }      // a soft edge is as bright as what it is the edge of
    const r = linear(px[at * 4]), g = linear(px[at * 4 + 1]), b = linear(px[at * 4 + 2]), hi = Math.max(r, g, b), lo = Math.min(r, g, b), y0 = 0.2126 * r + 0.7152 * g + 0.0722 * b, own = rise(hi ? (hi - lo) / hi : 0, 0.3, 0.6) * rise(hi, 0.07, 0.17), up = Math.min(6, 0.42 / Math.max(0.01, y0), 0.8 / Math.max(0.01, hi)), dim = film ? rise(hi, 0.02, 0.16) : 1;
    [r, g, b].forEach((c, n) => { out[p * 4 + n] = coded((WARM[n] * (1 - own) + (c * up + 0.006) * own) * (0.03 + 0.97 * (film && own < 1 ? Math.max(dim, own) : 1))); }); out[p * 4 + 3] = Math.round(v[p] * 255);
  }
  return out;
}
/** Any picture file, as a logo on the wall. null when there is no logo in it to build. */
export async function logo(file: Blob): Promise<Art | null> {
  if (file.size > 25e6) return null; const url = URL.createObjectURL(file);
  try {
    const i = await decode(url); if (!i) return null; const nw = i.naturalWidth || 1000, nh = i.naturalHeight || 1000, svg = /svg/.test(file.type), k = Math.min(svg ? 9 : 1.6, 900 / Math.max(nw, nh)), w = Math.max(8, Math.round(nw * k)), h = Math.max(8, Math.round(nh * k)), c = canvas(w, h), g = ctx(c); g.drawImage(i, 0, 0, w, h);
    const px = g.getImageData(0, 0, w, h).data, v = solid(px, w, h); if (!v) return null; let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (v[y * w + x] > 0.12) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1; if (bw < 4 || bh < 4) return null; const lit = shine(px, v, w, h), ink = new Uint8ClampedArray(w * h * 4);
    // on the light box it is printed: in its own colours where they are dark enough to see on a lit white sheet, in a dark ink where they aren't; and never darker than 52, as light comes through any print, and as whoever walks past in front of it is darker than that (site/landing.css, .sg-m)
    for (let p = 0; p < v.length; p++) { if (v[p] < 0.02) continue; const y = 0.2126 * linear(px[p * 4]) + 0.7152 * linear(px[p * 4 + 1]) + 0.0722 * linear(px[p * 4 + 2]), t = rise(y, 0.3, 0.55); for (let n = 0; n < 3; n++) ink[p * 4 + n] = Math.max(52, px[p * 4 + n] * (1 - t) + PRINT[n] * t); ink[p * 4 + 3] = v[p] * 255; }
    let pale = 0, all = 0; for (let p = 0; p < v.length; p++) if (v[p] > 0.9) { all++; if (0.2126 * linear(px[p * 4]) + 0.7152 * linear(px[p * 4 + 1]) + 0.0722 * linear(px[p * 4 + 2]) > 0.55) pale++; } if (pale < all * 0.8) for (let p = 0; p < v.length; p++) { const y = 0.2126 * linear(px[p * 4]) + 0.7152 * linear(px[p * 4 + 1]) + 0.0722 * linear(px[p * 4 + 2]); if (y > 0.6) ink[p * 4 + 3] *= 1 - rise(y, 0.6, 0.8); }    // white inside a coloured logo is the sheet itself
    const ratio = bw / bh, cut = (d: Uint8ClampedArray, tall: number, wide: number) => { const a = canvas(w, h); ctx(a).putImageData(new ImageData(d as Uint8ClampedArray<ArrayBuffer>, w, h), 0, 0); const H = Math.max(4, Math.round(Math.min(tall, wide / ratio))), o = canvas(H * ratio, H); ctx(o).drawImage(a, x0, y0, bw, bh, 0, 0, o.width, o.height); return o.toDataURL("image/png"); };
    return { v: 2, art: cut(lit, 210, 1400), dark: cut(ink, 240, 240), ratio };
  } catch { return null; } finally { URL.revokeObjectURL(url); }
}

/* ------------------------------------------------------------ on the wall */
/** What to hang: a name in a typeface, or a logo; k: dots to one of the film's; was: how many of its letters stood there already; plain: for a file (lit.ts). */
export type Hang = { name: string; logo: Art | null; k: number; font: string; was?: number; plain?: boolean };
export type Hung = { off: HTMLCanvasElement; on: HTMLCanvasElement; from: number };
let walls: Record<string, Wall> = {};
/** The bare wall, from the still the page already shows. It is drawn whole and the wall's part kept: an <img> with a srcset gives its width in the page's pixels, not the file's, so a part asked for by the file's own numbers is another part. */
async function behind(k: number): Promise<Wall | null> {
  const on = document.querySelector<HTMLImageElement>(".sg-s"), name = String(k); if (walls[name]) return walls[name]; const i = on && on.complete && on.naturalWidth ? on : await decode("/media/street.webp"); if (!i) return null;
  try { const w = Math.round(BOX.w * k), h = Math.round(BOX.h * k), g = ctx(canvas(w, h)); g.drawImage(i, -BOX.x * k, -BOX.y * k, 1600 * k, 900 * k); const b = wall(g.getImageData(0, 0, w, h).data, w, h, k); walls = { [name]: b }; return b; } catch { return null; }
}
const HAN = /[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/;
/** Letters, cut for the wall: as tall as it takes, a hair stouter than on paper (nobody bends metal round a hairline), their corners rounded as a router leaves them. */
async function letters(o: Hang): Promise<(Shape & { from: number }) | null> {
  const { k, name } = o, w = Math.round(BOX.w * k), h = Math.round(BOX.h * k), g = ctx(canvas(w, h)), han = HAN.test(name), font = (px: number) => `${han ? 700 : 500} ${px}px ${o.font}`; if (document.fonts && !document.fonts.check(font(96), name)) await document.fonts.load(font(96), name).catch(() => []);
  const spaced = g as unknown as { letterSpacing?: string }, set = (px: number) => { g.font = font(px); if ("letterSpacing" in g) spaced.letterSpacing = `${(px * (han ? 0.04 : 0.004)).toFixed(2)}px`; }; let px = 96.3 * k; set(px); let m = g.measureText(name); const tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; px *= Math.min(1, (ROOM.w * k) / Math.max(1, m.width), (ROOM.h * k) / Math.max(1, tall)); set(px); m = g.measureText(name);
  const cap = g.measureText("H").actualBoundingBoxAscent, mid = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2, x = (MID.x - BOX.x) * k - m.width / 2, y = (MID.y - BOX.y) * k + (/[A-Za-z\u00c0-\u052f]/.test(name) && !han ? cap / 4 + mid / 2 : mid);
  g.textBaseline = "alphabetic"; g.textAlign = "left"; g.fillStyle = g.strokeStyle = "#fff"; g.lineJoin = "round"; g.lineWidth = px * (han ? 0.006 : 0.012); g.fillText(name, x, y); g.strokeText(name, x, y);
  const d = g.getImageData(0, 0, w, h).data, cover = new Uint8ClampedArray(w * h); for (let p = 0; p < cover.length; p++) cover[p] = d[p * 4 + 3]; return { w, h, k, cover, deep: px / (96.3 * k), from: (x + g.measureText(name.slice(0, o.was ?? 0)).width) / w };
}
async function built(o: Hang, a: Art): Promise<(Shape & { from: number }) | null> {
  const i = await decode(a.art); if (!i) return null; const { k } = o, w = Math.round(BOX.w * k), h = Math.round(BOX.h * k), g = ctx(canvas(w, h)), H = Math.min(ROOM.h, (ROOM.w * 0.98) / a.ratio) * k, W = H * a.ratio; g.drawImage(i, (MID.x - BOX.x) * k - W / 2, (MID.y - BOX.y) * k - H / 2, W, H);
  const ink = g.getImageData(0, 0, w, h).data, cover = new Uint8ClampedArray(w * h); for (let p = 0; p < cover.length; p++) cover[p] = ink[p * 4 + 3]; return { w, h, k, cover, ink, deep: 0.85, from: 0 };
}
/** The sign as two pictures to lay on the film over BOX: as it hangs there unlit, and its light. */
export async function draw(o: Hang): Promise<Hung | null> {
  const s = await (o.logo ? built(o, o.logo) : letters(o)); if (!s) return null; const lit: Sign = light({ ...s, plain: o.plain }, await behind(o.k)), put = (d: Uint8ClampedArray) => { const c = canvas(lit.w, lit.h); ctx(c).putImageData(new ImageData(d as Uint8ClampedArray<ArrayBuffer>, lit.w, lit.h), 0, 0); return c; }; return { off: put(lit.off), on: put(lit.on), from: s.from };
}

/** What the picture shows: the sign (their logo, or a name), the line under the shop, one more line, and the code that opens the same shop. */
export type Shop = { name: string; logo: Art | null; line: string; small: string; site: string; link: string; zh: boolean; fonts: { sign: string; line: string; text: string } };
const SIZE = { w: 1080, h: 1440 } as const;
/** The first screen as a picture, three by four, as WeChat, Instagram and Messages show one whole. */
export async function picture(s: Shop): Promise<Blob | null> {
  const c = canvas(SIZE.w, SIZE.h), g = ctx(c), { w, h } = SIZE, street = (await decode("/media/street-l.webp")) ?? (await decode("/media/street.webp")); if (!street) return null;
  await Promise.all([[`600 80px ${s.fonts.sign}`, s.name || "A"], [`${s.zh ? "" : "italic "}400 80px ${s.fonts.line}`, s.line], [`400 30px ${s.fonts.text}`, s.small]].map(([f, t]) => document.fonts?.load(f, t).catch(() => [])));
  // the street, laid as it is on a phone: the shop from edge to edge, and the night closing in under it
  const sh = w * 0.836, sw = (sh * 16) / 9, x0 = w / 2 - sw * 0.481, y0 = -sh * 0.055; g.fillStyle = "#0C0B0A"; g.fillRect(0, 0, w, h); g.drawImage(street, x0, y0, sw, sh);
  const shade = (y: number, tall: number, stops: [number, number][]) => { const l = g.createLinearGradient(0, y, 0, y + tall); for (const [p, a] of stops) l.addColorStop(p, `rgba(12,11,10,${a})`); g.fillStyle = l; g.fillRect(0, y, w, tall); };
  shade(0, sh * 0.16, [[0, 0.62], [0.7, 0.16], [1, 0]]); shade(y0 + sh * 0.7, sh * 0.31, [[0, 0], [0.24, 0.25], [0.5, 0.64], [0.72, 0.93], [0.86, 1], [1, 1]]); g.fillStyle = "#0C0B0A"; g.fillRect(0, y0 + sh * 0.99, w, h);
  // the sign, built as it is on the page
  const f = sh / 900, hung = s.logo || s.name ? await draw({ name: s.name, logo: s.logo, k: 1.6, font: s.fonts.sign }) : null; if (hung) for (const c of [hung.off, hung.on]) g.drawImage(c, x0 + BOX.x * f, y0 + BOX.y * f, BOX.w * f, BOX.h * f);
  g.textAlign = "center"; g.textBaseline = "alphabetic"; const cx = w / 2;
  const fit = (text: string, font: (px: number) => string, px: number, max: number) => { g.font = font(px); const wide = g.measureText(text).width; if (wide > max) px = Math.max(14, (px * max) / wide); g.font = font(px); return px; };
  // the light box by the door: the logo when its shape fits there, else the name's first letter, printed on it as on the page (site/landing.css, .sg-m)
  const small = s.logo && s.logo.ratio < 1.9 && s.logo.ratio > 0.4 ? await decode(s.logo.dark) : null, one = [...s.name.trim()][0]?.toUpperCase(); g.save(); g.globalCompositeOperation = "darken"; g.translate(x0 + sw * 0.1739, y0 + sh * 0.4895); g.scale(0.865, 1);
  if (small && s.logo) { const bw = sw * 0.055 * 0.76, bh = bw / s.logo.ratio; g.globalAlpha = 0.94; g.drawImage(small, -bw / 2, -bh / 2, bw, bh); }
  else if (one) { g.fillStyle = `rgb(${PRINT})`; fit(one, p => `600 ${p}px ${s.fonts.sign}`, sh * 0.084, sw * 0.05); g.fillText(one, 0, sh * 0.0275); }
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
(window as unknown as { PlacettaSign: object }).PlacettaSign = { logo, draw, picture };
