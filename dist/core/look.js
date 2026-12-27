/**
 * What a player sees, and how it finds things in it. The picture is always 640 points wide, whatever the window is, so a
 * place found today is the same place tomorrow. Colors are [red, green, blue], 0 to 255. Areas are [x, y, width, height].
 */
export class Look {
  constructor(w = 640) { this.W = w; this.H = 0; this.n = 0; this.kept = new Map(); }
  /** Takes the next picture in: { w, h, data } with four numbers a point, any size. */
  set({ w, h, data }) {
    const W = this.W, H = Math.round(h * W / w); if (H !== this.H) { this.H = H; this.d = new Uint8ClampedArray(W * H * 4); this.was = new Uint8ClampedArray(W * H * 4); this.done = new Uint8Array(W * H); this.stack = new Int32Array(W * H); this.first = true; } else { const s = this.was; this.was = this.d; this.d = s; this.first = false; } const o = this.d; this.n++;
    if (w === W) o.set(data.subarray(0, o.length)); else if (w === W * 2 && h === H * 2) { const a = new Uint32Array(1); for (let y = 0, j = 0; y < H; y++) { let i = y * 2 * w * 4, k = i + w * 4; for (let x = 0; x < W; x++, i += 8, k += 8, j += 4) { o[j] = data[i] + data[i + 4] + data[k] + data[k + 4] + 2 >> 2; o[j + 1] = data[i + 1] + data[i + 5] + data[k + 1] + data[k + 5] + 2 >> 2; o[j + 2] = data[i + 2] + data[i + 6] + data[k + 2] + data[k + 6] + 2 >> 2; o[j + 3] = 255; } } }
    else for (let y = 0; y < H; y++) { const y0 = Math.floor(y * h / H), y1 = Math.max(y0 + 1, Math.floor((y + 1) * h / H)); for (let x = 0; x < W; x++) { const x0 = Math.floor(x * w / W), x1 = Math.max(x0 + 1, Math.floor((x + 1) * w / W)); let r = 0, g = 0, b = 0, c = 0; for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) { const i = (v * w + u) * 4; r += data[i]; g += data[i + 1]; b += data[i + 2]; c++; } const j = (y * W + x) * 4; o[j] = r / c; o[j + 1] = g / c; o[j + 2] = b / c; o[j + 3] = 255; } }
    if (this.first) this.was.set(o); return this;
  }
  /** The color at a place. */
  at(x, y) { x = x < 0 ? 0 : x >= this.W ? this.W - 1 : x | 0; y = y < 0 ? 0 : y >= this.H ? this.H - 1 : y | 0; const i = (y * this.W + x) * 4; return [this.d[i], this.d[i + 1], this.d[i + 2]]; }
  /** Whether the color at a place is about this one. */
  is(x, y, c, tol = 40) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.W || y >= this.H) return false; const i = (y * this.W + x) * 4, d = this.d; return Math.abs(d[i] - c[0]) <= tol && Math.abs(d[i + 1] - c[1]) <= tol && Math.abs(d[i + 2] - c[2]) <= tol; }
  #area(a) { if (!a) return [0, 0, this.W, this.H]; const x = Math.max(0, Math.round(a[0])), y = Math.max(0, Math.round(a[1])); return [x, y, Math.min(this.W, Math.round(a[0] + a[2])), Math.min(this.H, Math.round(a[1] + a[3]))]; }
  /** How many points of an area have about this color, as a share of the area. */
  share(c, a, tol = 40) { const [x0, y0, x1, y1] = this.#area(a), d = this.d; let n = 0; for (let y = y0; y < y1; y++) for (let x = x0, i = (y * this.W + x0) * 4; x < x1; x++, i += 4) if (Math.abs(d[i] - c[0]) <= tol && Math.abs(d[i + 1] - c[1]) <= tol && Math.abs(d[i + 2] - c[2]) <= tol) n++; return n / Math.max(1, (x1 - x0) * (y1 - y0)); }
  /** The average color of an area. */
  mean(a) { const [x0, y0, x1, y1] = this.#area(a), d = this.d; let r = 0, g = 0, b = 0, n = 0; for (let y = y0; y < y1; y++) for (let x = x0, i = (y * this.W + x0) * 4; x < x1; x++, i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } return n ? [r / n, g / n, b / n] : [0, 0, 0]; }
  /** Pieces of one color, the largest first: { x, y, w, h, cx, cy, n }. A color can also be a test, (r, g, b) => true or false. */
  find(c, { tol = 40, in: a, min = 12, gap = 0 } = {}) {
    if (typeof c === 'function') return this.#pieces(a, min, gap, i => c(this.d[i], this.d[i + 1], this.d[i + 2]));
    const d = this.d, [r, g, b] = c; return this.#pieces(a, min, gap, i => Math.abs(d[i] - r) <= tol && Math.abs(d[i + 1] - g) <= tol && Math.abs(d[i + 2] - b) <= tol);
  }
  /** Everything that is not one of these background colors. Without a color, the commonest one of the area is the background. */
  things({ bg, tol = 36, in: a, min = 12, gap = 0 } = {}) { const l = (bg ? typeof bg[0] === 'number' ? [bg] : bg : [this.common(a)]), d = this.d; return this.#pieces(a, min, gap, i => { for (const c of l) if (Math.abs(d[i] - c[0]) <= tol && Math.abs(d[i + 1] - c[1]) <= tol && Math.abs(d[i + 2] - c[2]) <= tol) return false; return true; }); }
  /** What changed since the picture before. */
  moved({ tol = 28, in: a, min = 12, gap = 1 } = {}) { const d = this.d, w = this.was; return this.#pieces(a, min, gap, i => Math.abs(d[i] - w[i]) + Math.abs(d[i + 1] - w[i + 1]) + Math.abs(d[i + 2] - w[i + 2]) > tol); }
  /** How many points changed since the picture before, as a share. */
  change(a, tol = 28) { const [x0, y0, x1, y1] = this.#area(a), d = this.d, w = this.was; let n = 0, m = 0; for (let y = y0; y < y1; y += 2) for (let x = x0, i = (y * this.W + x0) * 4; x < x1; x += 2, i += 8) { m++; if (Math.abs(d[i] - w[i]) + Math.abs(d[i + 1] - w[i + 1]) + Math.abs(d[i + 2] - w[i + 2]) > tol) n++; } return n / Math.max(1, m); }
  // Row by row: stretches of points that count, joined to the stretches they touch in the rows just above.
  #pieces(a, min, gap, yes) {
    const [x0, y0, x1, y1] = this.#area(a), W = this.W, d = this.d, g = gap + 1; let F = this.runsF ??= new Int32Array(4096), T = this.runsT ??= new Int32Array(4096), P = this.runsP ??= new Int32Array(4096), n = 0; const start = [], S = []; const top = i => { while (P[i] !== i) { P[i] = P[P[i]]; i = P[i]; } return i; };
    for (let y = y0; y < y1; y++) { start.push(n); const o = y * W, back = Math.max(0, start.length - 1 - g); let x = x0;
      while (x < x1) { while (x < x1 && !yes((o + x) * 4)) x++; if (x >= x1) break; const f = x; let sx = 0, r = 0, gg = 0, b = 0; while (x < x1 && yes((o + x) * 4)) { const i = (o + x) * 4; r += d[i]; gg += d[i + 1]; b += d[i + 2]; sx += x; x++; } if (n === F.length) { const m = v => { const q = new Int32Array(v.length * 2); q.set(v); return q; }; F = this.runsF = m(F); T = this.runsT = m(T); P = this.runsP = m(P); } F[n] = f; T[n] = x - 1; P[n] = n; S.push([y, sx, r, gg, b]);
        if (n > start[start.length - 1] && f - T[n - 1] <= g) { const q = top(n - 1); if (q !== n) P[n] = q; } n++; }
      const s = start[start.length - 1]; for (let r = back; r < start.length - 1; r++) { let j = start[r]; const e = start[r + 1]; for (let i = s; i < n && j < e; i++) { while (j < e && T[j] < F[i] - g) j++; for (let q = j; q < e && F[q] <= T[i] + g; q++) { const u = top(i), v = top(q); if (u !== v) { if (u < v) P[v] = u; else P[u] = v; } } } } }
    const m = new Map(); for (let i = 0; i < n; i++) { const t = top(i), [y, sx, r, gg, b] = S[i], c = T[i] - F[i] + 1; let e = m.get(t); if (!e) m.set(t, e = { l: 1e9, r: -1, t: y, b: y, n: 0, sx: 0, sy: 0, cr: 0, cg: 0, cb: 0 }); if (F[i] < e.l) e.l = F[i]; if (T[i] > e.r) e.r = T[i]; e.b = y; e.n += c; e.sx += sx; e.sy += y * c; e.cr += r; e.cg += gg; e.cb += b; }
    const out = []; for (const e of m.values()) if (e.n >= min) out.push({ x: e.l, y: e.t, w: e.r - e.l + 1, h: e.b - e.t + 1, cx: e.sx / e.n, cy: e.sy / e.n, n: e.n, color: [e.cr / e.n, e.cg / e.n, e.cb / e.n] }); return out.sort((p, q) => q.n - p.n);
  }
  /** The commonest color of an area. */
  common(a) { const [x0, y0, x1, y1] = this.#area(a), m = new Map(), d = this.d; for (let y = y0; y < y1; y += 2) for (let x = x0, i = (y * this.W + x0) * 4; x < x1; x += 2, i += 8) { const k = (d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | d[i + 2] >> 4; m.set(k, (m.get(k) ?? 0) + 1); } let best = 0, n = 0; for (const [k, v] of m) if (v > n) { n = v; best = k; } let r = 0, g = 0, b = 0, c = 0; for (let y = y0; y < y1; y += 2) for (let x = x0, i = (y * this.W + x0) * 4; x < x1; x += 2, i += 8) if (((d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | d[i + 2] >> 4) === best) { r += d[i]; g += d[i + 1]; b += d[i + 2]; c++; } return c ? [r / c, g / c, b / c] : [0, 0, 0]; }
  /** A board of squares, read row by row: the average color of the middle of each. */
  cells([x, y, w, h], cols, rows, part = .5) { const out = [], cw = w / cols, ch = h / rows; for (let r = 0; r < rows; r++) { const l = []; for (let c = 0; c < cols; c++) l.push(this.mean([x + (c + .5 - part / 2) * cw, y + (r + .5 - part / 2) * ch, Math.max(1, cw * part), Math.max(1, ch * part)])); out.push(l); } return out; }
  /** Along a line, one entry for every stretch of the same color: { from, to, color }. */
  runs(x0, y0, x1, y1, tol = 30) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0, out = []; let c = null, from = 0; for (let i = 0; i <= n; i++) { const p = this.at(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); if (!c || Math.abs(p[0] - c[0]) > tol || Math.abs(p[1] - c[1]) > tol || Math.abs(p[2] - c[2]) > tol) { if (c) out.push({ from, to: i - 1, color: c }); c = p; from = i; } } out.push({ from, to: n, color: c }); return out; }
  /** Remembers a piece of the picture under a name, to look for it later with match(). */
  keep(name, a) { const [x0, y0, x1, y1] = this.#area(a), w = x1 - x0, h = y1 - y0, p = new Uint8Array(w * h * 3); for (let y = 0, j = 0; y < h; y++) for (let x = 0, i = ((y + y0) * this.W + x0) * 4; x < w; x++, i += 4) { p[j++] = this.d[i]; p[j++] = this.d[i + 1]; p[j++] = this.d[i + 2]; } this.kept.set(name, { w, h, p }); return this; }
  /** Where a remembered piece is now: { x, y, w, h, cx, cy, off }, or null. off is how different it looks, 0 is the same. */
  match(name, { in: a, tol = 26, step = 2 } = {}) {
    const k = typeof name === 'string' ? this.kept.get(name) : name; if (!k) return null; const [x0, y0, x1, y1] = this.#area(a), { w, h, p } = k, d = this.d, W = this.W, pts = []; for (let i = 0; i < 48; i++) pts.push([(i * 0.618034 % 1) * w | 0, (i + .5) / 48 * h | 0]);
    let best = null, off = tol * 3; const test = (x, y, stop) => { let s = 0; for (let i = 0; i < 48; i++) { const u = pts[i][0], v = pts[i][1], q = ((y + v) * W + x + u) * 4, j = (v * w + u) * 3; s += Math.abs(d[q] - p[j]) + Math.abs(d[q + 1] - p[j + 1]) + Math.abs(d[q + 2] - p[j + 2]); if (s > stop * 48) return 1e9; } return s / 48; };
    for (let y = y0; y + h <= y1; y += step) for (let x = x0; x + w <= x1; x += step) { const s = test(x, y, off + 24); if (s < off + 24) for (let v = Math.max(y0, y - step + 1); v < y + step && v + h <= y1; v++) for (let u = Math.max(x0, x - step + 1); u < x + step && u + w <= x1; u++) { const t = test(u, v, off); if (t < off) { off = t; best = [u, v]; } } }
    return best && { x: best[0], y: best[1], w, h, cx: best[0] + w / 2, cy: best[1] + h / 2, off: off / 3 };
  }
  /** How far the whole scene slid since the picture before: [right, down]. */
  slid(a, most = 24) { const [x0, y0, x1, y1] = this.#area(a), W = this.W, d = this.d, w = this.was, X = x1 - x0, Y = y1 - y0; const line = (p, along) => { const o = new Float32Array(along ? X : Y); for (let y = y0; y < y1; y += along ? 2 : 1) for (let x = x0; x < x1; x += along ? 1 : 2) { const i = (y * W + x) * 4; o[along ? x - x0 : y - y0] += p[i] + p[i + 1] * 2 + p[i + 2]; } return o; };
    const by = along => { const p = line(w, along), q = line(d, along), n = p.length; let best = 0, low = 1e18; for (let s = -most; s <= most; s++) { let e = 0, c = 0; for (let i = Math.max(0, s); i < Math.min(n, n + s); i++) { const v = q[i] - p[i - s]; e += v * v; c++; } e = e / c * (1 + Math.abs(s) * .0005); if (e < low) { low = e; best = s; } } return best; }; return [by(true), by(false)]; }
}
export const like = (a, b, tol = 40) => Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol && Math.abs(a[2] - b[2]) <= tol;
