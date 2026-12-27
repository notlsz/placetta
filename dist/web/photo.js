/**
 * A photo of a letter, made ready on the phone itself: where the sheet lies, the sheet laid flat, and a picture of it so small that
 * nobody can read a word of it. Nothing in here goes anywhere.
 */

/** The four corners of the brightest calm sheet in the picture, from the top left round to the bottom left, each from 0 to 1. Nothing if there is no sheet to be sure of. `d` is a small picture, four numbers a point. */
export function corners(d, w, h) {
  const n = w * h, v = new Float32Array(n), hist = new Uint32Array(64); let s = 0;
  for (let i = 0; i < n; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], hi = Math.max(r, g, b), lo = Math.min(r, g, b); v[i] = Math.max(0, (.3 * r + .59 * g + .11 * b) - .75 * (hi - lo)); }
  const soft = new Float32Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0, c = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < w && Y < h) { a = Math.max(a, v[Y * w + X] * .97); c += v[Y * w + X] / 9; } } soft[y * w + x] = .55 * a + .45 * c; } // printed lines do not cut the sheet apart
  for (const x of soft) { hist[Math.min(63, x >> 2)]++; s += Math.min(63, x >> 2); }
  let best = 0, cut = 32, wb = 0, sb = 0; for (let t = 0; t < 64; t++) { wb += hist[t]; if (!wb || wb === n) continue; sb += t * hist[t]; const m0 = sb / wb, m1 = (s - sb) / (n - wb), q = wb * (n - wb) * (m0 - m1) ** 2; if (q > best) { best = q; cut = t + 1; } }
  for (const lift of [0, 4, 8]) {
    const on = new Uint8Array(n), lim = (cut + lift) * 4; for (let i = 0; i < n; i++) on[i] = soft[i] >= lim ? 1 : 0; const seen = new Int32Array(n), stack = new Int32Array(n); let id = 0, top = null;
    for (let i0 = 0; i0 < n; i0++) { if (!on[i0] || seen[i0]) continue; id++; let k = 0, c = 0, mid = 0, edge = 0; stack[k++] = i0; seen[i0] = id; while (k) { const i = stack[--k], x = i % w, y = i / w | 0; c++; if (Math.abs(x / w - .5) < .22 && Math.abs(y / h - .5) < .22) mid++; if (!x || !y || x === w - 1 || y === h - 1) edge++; if (x && on[i - 1] && !seen[i - 1]) { seen[i - 1] = id; stack[k++] = i - 1; } if (x < w - 1 && on[i + 1] && !seen[i + 1]) { seen[i + 1] = id; stack[k++] = i + 1; } if (y && on[i - w] && !seen[i - w]) { seen[i - w] = id; stack[k++] = i - w; } if (y < h - 1 && on[i + w] && !seen[i + w]) { seen[i + w] = id; stack[k++] = i + w; } } const q = c + mid * 2 - edge * 6; if (!top || q > top.q) top = { q, id, c }; }
    if (!top || top.c < n * .08) continue; const pts = []; for (let y = 0; y < h; y++) { let a = -1, b = -1; for (let x = 0; x < w; x++) if (seen[y * w + x] === top.id) { if (a < 0) a = x; b = x; } if (a >= 0) pts.push([a, y], [b + 1, y], [a, y + 1], [b + 1, y + 1]); }
    const hull = around(pts), area = size(hull), q = four(hull); if (!q) continue; const a = size(q); if (a < n * .09 || a > n * .97 || a / area < .84 || top.c / area < .72) continue;
    return clockwise(q).map(([x, y]) => [Math.min(1, x / w), Math.min(1, y / h)]);
  } return null;
}
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
function around(p) { p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = l => { const o = []; for (const q of l) { while (o.length > 1 && cross(o.at(-2), o.at(-1), q) <= 0) o.pop(); o.push(q); } o.pop(); return o; }; return [...half(p), ...half(p.reverse())]; }
const size = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
/** The largest shape with four corners inside a round one. */
function four(h) { while (h.length > 22) { let k = 0, m = 1e9; h.forEach((p, i) => { const a = size([h.at(i - 1), p, h[(i + 1) % h.length]]); if (a < m) { m = a; k = i; } }); h.splice(k, 1); } if (h.length < 4) return null; let best = 0, q = null; const n = h.length; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) { const l = [h[a], h[b], h[c], h[d]], s = size(l); if (s > best) { best = s; q = l; } } return q; }
function clockwise(q) { const cx = q.reduce((s, p) => s + p[0], 0) / 4, cy = q.reduce((s, p) => s + p[1], 0) / 4, l = [...q].sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx)); let k = 0; l.forEach((p, i) => { if (p[0] + p[1] < l[k][0] + l[k][1]) k = i; }); return [0, 1, 2, 3].map(i => l[(k + i) % 4]); }

/** The numbers that carry a flat W by H sheet onto four corners. */
export function onto(q, W, H) {
  const m = [], r = []; [[0, 0], [W, 0], [W, H], [0, H]].forEach(([x, y], i) => { const [u, v] = q[i]; m.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]); r.push(u, v); });
  for (let i = 0; i < 8; i++) { let p = i; for (let j = i + 1; j < 8; j++) if (Math.abs(m[j][i]) > Math.abs(m[p][i])) p = j; [m[i], m[p]] = [m[p], m[i]]; [r[i], r[p]] = [r[p], r[i]]; for (let j = 0; j < 8; j++) if (j !== i) { const f = m[j][i] / m[i][i]; for (let k = i; k < 8; k++) m[j][k] -= f * m[i][k]; r[j] -= f * r[i]; } } return r.map((x, i) => x / m[i][i]);
}
/** The sheet laid flat, with the light of the room taken out so that white paper is white. `q` are corners in points of the picture. */
export function flat(d, w, h, q, W, H) {
  const o = new Uint8ClampedArray(W * H * 4), k = onto(q, W, H), lum = new Uint32Array(256);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const z = k[6] * x + k[7] * y + 1, u = Math.min(w - 1.001, Math.max(0, (k[0] * x + k[1] * y + k[2]) / z)), v = Math.min(h - 1.001, Math.max(0, (k[3] * x + k[4] * y + k[5]) / z)), a = u | 0, b = v | 0, fx = u - a, fy = v - b, i = (b * w + a) * 4, j = (y * W + x) * 4; for (let c = 0; c < 3; c++) o[j + c] = (d[i + c] * (1 - fx) + d[i + 4 + c] * fx) * (1 - fy) + (d[i + w * 4 + c] * (1 - fx) + d[i + w * 4 + 4 + c] * fx) * fy; o[j + 3] = 255; lum[(o[j] * 77 + o[j + 1] * 150 + o[j + 2] * 29) >> 8]++; }
  let c = 0, white = 255; while (white > 60 && (c += lum[white]) < W * H * .25) white--; const s = Math.min(2.2, 246 / white); for (let i = 0; i < o.length; i++) if (i % 4 < 3) o[i] = o[i] * s; return o;
}

/* ───────────── the picture that may travel */
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'; export const TINY = { w: 20, h: 28 };
const code = b => { let s = ''; for (let i = 0; i < b.length; i += 3) { const n = b[i] << 16 | (b[i + 1] ?? 0) << 8 | (b[i + 2] ?? 0); s += ABC[n >> 18] + ABC[n >> 12 & 63] + (i + 1 < b.length ? ABC[n >> 6 & 63] : '') + (i + 2 < b.length ? ABC[n & 63] : ''); } return s; };
const read = s => { const o = []; for (let i = 0; i < s.length; i += 4) { const v = [0, 1, 2, 3].map(k => ABC.indexOf(s[i + k])); if (v[0] < 0 || v[1] < 0) return null; const n = v[0] << 18 | v[1] << 12 | Math.max(0, v[2]) << 6 | Math.max(0, v[3]); o.push(n >> 16); if (s[i + 2]) o.push(n >> 8 & 255); if (s[i + 3]) o.push(n & 255); } return Uint8Array.from(o); };
/** Twenty by twenty-eight points in eight colors: enough to know it again, not enough to read. `d` has exactly that size. */
export function pack(d) {
  const n = TINY.w * TINY.h, P = Array.from({ length: n }, (_, i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]), far = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; const C = [P[0]]; while (C.length < 8) { let b = 0, k = 0; P.forEach((p, i) => { const m = Math.min(...C.map(c => far(c, p))); if (m > b) { b = m; k = i; } }); C.push([...P[k]]); }
  let who = []; for (let r = 0; r < 6; r++) { who = P.map(p => { let b = 1e9, k = 0; C.forEach((c, i) => { const f = far(c, p); if (f < b) { b = f; k = i; } }); return k; }); C.forEach((c, i) => { const l = P.filter((_, j) => who[j] === i); if (l.length) for (let q = 0; q < 3; q++) c[q] = Math.round(l.reduce((s, p) => s + p[q], 0) / l.length); }); }
  const out = []; for (const c of C) { const v = c[0] >> 3 << 11 | c[1] >> 2 << 5 | c[2] >> 3; out.push(v >> 8, v & 255); } let acc = 0, bits = 0; for (const k of who) { acc = acc << 3 | k; bits += 3; while (bits >= 8) { out.push(acc >> (bits -= 8) & 255); acc &= (1 << bits) - 1; } } if (bits) out.push(acc << 8 - bits & 255); return code(out);
}
export function unpack(s) { const b = typeof s === 'string' && /^[\w-]{302}$/.test(s) ? read(s) : null; if (!b) return null; const n = TINY.w * TINY.h, C = Array.from({ length: 8 }, (_, i) => { const v = b[i * 2] << 8 | b[i * 2 + 1]; return [(v >> 11) * 255 / 31, (v >> 5 & 63) * 255 / 63, (v & 31) * 255 / 31]; }), o = new Uint8ClampedArray(n * 4); for (let i = 0; i < n; i++) { const at = i * 3, k = ((b[16 + (at >> 3)] << 8 | (b[17 + (at >> 3)] ?? 0)) >> (13 - at % 8)) & 7; o.set([...C[k], 255], i * 4); } return o; }

/* ───────────── with a real canvas */
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), px = c => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
/** A photo from the camera or the library, turned the right way up and small enough to work with. */
export async function open(file, most = 1600) { const url = URL.createObjectURL(file); try { const im = new Image(); im.src = url; await im.decode(); const k = Math.min(1, most / Math.max(im.naturalWidth, im.naturalHeight)), c = canvas(Math.max(8, Math.round(im.naturalWidth * k)), Math.max(8, Math.round(im.naturalHeight * k))); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c; } finally { URL.revokeObjectURL(url); } }
/** The sheet in a photo: { sheet: laid flat, q: its corners from 0 to 1, sure: whether it was found }. */
export function sheetOf(photo, most = 520) {
  const k = 168 / Math.max(photo.width, photo.height), s = canvas(Math.round(photo.width * k), Math.round(photo.height * k)); s.getContext('2d', { willReadFrequently: true }).drawImage(photo, 0, 0, s.width, s.height); const a = px(s), found = corners(a.data, a.width, a.height), pad = .07, q = found ?? [[pad, pad], [1 - pad, pad], [1 - pad, 1 - pad], [pad, 1 - pad]], P = q.map(([x, y]) => [x * photo.width, y * photo.height]), len = (i, j) => Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]);
  let r = (len(0, 3) + len(1, 2)) / (len(0, 1) + len(3, 2)); r = Math.min(1.5, Math.max(.62, r)); const W = Math.round(r > 1 ? most / r : most), H = Math.round(r > 1 ? most : most * r), c = canvas(W, H), full = px(photo); c.getContext('2d').putImageData(new ImageData(flat(full.data, photo.width, photo.height, P, W, H), W, H), 0, 0); return { sheet: c, q, sure: !!found };
}
/** So blurred that no word can be read, with the big shapes left. */
export function blurred(c, by = 11) { const s = canvas(Math.max(1, Math.round(c.width / by)), Math.max(1, Math.round(c.height / by))), g = s.getContext('2d'); g.imageSmoothingQuality = 'high'; const half = canvas(Math.round(c.width / 3), Math.round(c.height / 3)), hg = half.getContext('2d'); hg.imageSmoothingQuality = 'high'; hg.drawImage(c, 0, 0, half.width, half.height); g.drawImage(half, 0, 0, s.width, s.height); const o = canvas(c.width, c.height), og = o.getContext('2d'); og.imageSmoothingQuality = 'high'; og.drawImage(s, 0, 0, o.width, o.height); return o; }
/** The room the letter lay in: as it was, but with the letter out of focus, and once more with the letter gone and everything soft. */
export function roomOf(photo, q) {
  const { width: w, height: h } = photo, mid = [0, 1].map(k => q.reduce((s, p) => s + p[k], 0) / 4), out = by => q.map(p => p.map((v, k) => (mid[k] + (v - mid[k]) * by) * (k ? h : w))), path = (g, l) => { g.beginPath(); l.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const sharp = canvas(w, h), g = sharp.getContext('2d'); g.drawImage(photo, 0, 0); g.save(); path(g, out(1.03)); g.clip(); g.drawImage(blurred(photo, Math.max(w, h) / 90), 0, 0); g.restore();
  const bare = canvas(w, h), b = bare.getContext('2d', { willReadFrequently: true }); b.drawImage(photo, 0, 0); const c = [0, 0, 0]; let n = 0; for (const by of [1.12, 1.2]) for (const [x, y] of out(by)) { if (x < 0 || y < 0 || x >= w || y >= h) continue; const d = b.getImageData(x | 0, y | 0, 1, 1).data; n++; for (let k = 0; k < 3; k++) c[k] += d[k]; } b.fillStyle = n ? `rgb(${c.map(v => Math.round(v / n)).join(',')})` : '#39404e'; path(b, out(1.06)); b.fill();
  return { sharp, soft: blurred(bare, Math.max(w, h) / 34) };
}
export function tiny(c) { const s = canvas(TINY.w, TINY.h), g = s.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(blurred(c, 16), 0, 0, TINY.w, TINY.h); return pack(px(s).data); }
export function grown(s, W = 372, H = 520) { const d = unpack(s); if (!d) return null; const c = canvas(TINY.w, TINY.h); c.getContext('2d').putImageData(new ImageData(d, TINY.w, TINY.h), 0, 0); const o = canvas(W, H), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, W, H); return o; }
export { canvas };
