/**
 * Codes you point a camera at. `qr(text)` makes one as rows of true and false. `scan(gray, w, h)` finds and reads one in
 * a grey picture. Written for the one we show ourselves: letters as bytes, up to version 10, medium error correction.
 */
const EXP = new Uint8Array(512), LOG = new Uint8Array(256); for (let i = 0, x = 1; i < 255; i++) { EXP[i] = EXP[i + 255] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
const mul = (a, b) => a && b ? EXP[LOG[a] + LOG[b]] : 0;
/** For versions 1 to 10 at level M: check bytes per block, then [blocks, data bytes] twice. */
const PLAN = [[10, 1, 16], [16, 1, 28], [26, 1, 44], [18, 2, 32], [24, 2, 43], [16, 4, 27], [18, 4, 31], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44]];
const LINES = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const blocksOf = v => { const [ec, a, n, b = 0, m = 0] = PLAN[v - 1]; return { ec, sizes: [...Array(a).fill(n), ...Array(b).fill(m)] }; }, room = v => blocksOf(v).sizes.reduce((a, b) => a + b, 0);
const MASK = [(y, x) => (y + x) % 2, y => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => ((y >> 1) + (x / 3 | 0)) % 2, (y, x) => y * x % 2 + y * x % 3, (y, x) => (y * x % 2 + y * x % 3) % 2, (y, x) => ((y + x) % 2 + y * x % 3) % 2];
const bch = (v, g, n) => { let d = v << n; const top = 31 - Math.clz32(g); while (31 - Math.clz32(d) >= top && d) d ^= g << (31 - Math.clz32(d) - top); return v << n | d; };
const FORMAT = m => bch(0b00 << 3 | m, 0x537, 10) ^ 0x5412;
function check(data, n) { let g = [1]; for (let i = 0; i < n; i++) { const o = new Array(g.length + 1).fill(0); g.forEach((c, j) => { o[j] ^= c; o[j + 1] ^= mul(c, EXP[i]); }); g = o; } const r = [...data, ...Array(n).fill(0)]; for (let i = 0; i < data.length; i++) { const f = r[i]; if (f) g.forEach((c, j) => { r[i + j] ^= mul(c, f); }); } return r.slice(data.length); }
/** The squares that hold no data: corners, lines, format. */
function frame(v) {
  const n = 17 + 4 * v, dark = Array.from({ length: n }, () => Array(n).fill(false)), used = Array.from({ length: n }, () => Array(n).fill(false)), put = (y, x, d) => { if (y >= 0 && x >= 0 && y < n && x < n) { dark[y][x] = !!d; used[y][x] = true; } };
  for (const [cy, cx] of [[3, 3], [3, n - 4], [n - 4, 3]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const r = Math.max(Math.abs(dy), Math.abs(dx)); put(cy + dy, cx + dx, r !== 2 && r !== 4); }
  const P = LINES[v - 1]; for (const y of P) for (const x of P) if (!used[y][x]) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) put(y + dy, x + dx, Math.max(Math.abs(dy), Math.abs(dx)) !== 1);
  for (let i = 8; i < n - 8; i++) { if (!used[6][i]) put(6, i, i % 2 === 0); if (!used[i][6]) put(i, 6, i % 2 === 0); }
  for (let i = 0; i < 9; i++) { used[8][i] = used[i][8] = true; if (i < 8) used[8][n - 1 - i] = used[n - 1 - i][8] = true; } dark[n - 8][8] = true;
  if (v > 6) { const b = bch(v, 0x1f25, 12); for (let i = 0; i < 18; i++) { const a = i / 3 | 0, c = i % 3 + n - 11; put(a, c, b >> i & 1); put(c, a, b >> i & 1); } } return { n, dark, used };
}
function* path(n, used) { for (let x = n - 1, up = true; x > 0; x -= 2, up = !up) { if (x === 6) x--; for (let i = 0; i < n; i++) { const y = up ? n - 1 - i : i; for (const c of [x, x - 1]) if (!used[y][c]) yield [y, c]; } } }
const spots = n => [Array.from({ length: 15 }, (_, i) => i < 6 ? [8, i] : i === 6 ? [8, 7] : i === 7 ? [8, 8] : i === 8 ? [7, 8] : [14 - i, 8]), Array.from({ length: 15 }, (_, i) => i < 7 ? [n - 1 - i, 8] : [8, n - 15 + i])];
export function qr(text) {
  const b = [...new TextEncoder().encode(text)], v = PLAN.findIndex((_, i) => b.length + (i > 8 ? 3 : 2) <= room(i + 1)) + 1; if (!v) throw new Error('Too long for a code.');
  const bits = []; const add = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); }; add(4, 4); add(b.length, v > 9 ? 16 : 8); for (const x of b) add(x, 8); add(0, Math.min(4, room(v) * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, x) => a << 1 | x, 0)); for (let i = 0; data.length < room(v); i++) data.push(i % 2 ? 0x11 : 0xec);
  const { ec, sizes } = blocksOf(v); let at = 0; const D = sizes.map(s => data.slice(at, at += s)), E = D.map(d => check(d, ec)), all = []; for (let i = 0; i < Math.max(...sizes); i++) for (const d of D) if (i < d.length) all.push(d[i]); for (let i = 0; i < ec; i++) for (const e of E) all.push(e[i]);
  const base = frame(v), n = base.n; let best = null, low = Infinity;
  for (let m = 0; m < 8; m++) {
    const g = base.dark.map(r => [...r]); let k = 0; for (const [y, x] of path(n, base.used)) { g[y][x] = !!((all[k >> 3] ?? 0) >> (7 - (k & 7)) & 1) !== (MASK[m](y, x) === 0); k++; }
    const f = FORMAT(m); for (const s of spots(n)) s.forEach(([y, x], i) => { g[y][x] = !!(f >> (14 - i) & 1); }); g[n - 8][8] = true;
    // Long runs, blocks and too much of one colour are harder to read, so the pattern with the fewest wins.
    let p = 0, on = 0; for (let y = 0; y < n; y++) { let r = 1, c = 1; for (let x = 0; x < n; x++) { on += g[y][x]; if (x) { if (g[y][x] === g[y][x - 1]) r++; else { if (r > 4) p += r - 2; r = 1; } if (g[x][y] === g[x - 1][y]) c++; else { if (c > 4) p += c - 2; c = 1; } if (y && g[y][x] === g[y][x - 1] && g[y - 1][x] === g[y][x] && g[y - 1][x - 1] === g[y][x]) p += 3; } } if (r > 4) p += r - 2; if (c > 4) p += c - 2; }
    p += Math.floor(Math.abs(on / n / n * 20 - 10)) * 10; if (p < low) { low = p; best = g; }
  }
  return best;
}

/** Repairs one block. Up to half as many wrong bytes as there are check bytes can be put right. */
function repair(c, ec) {
  const syn = Array.from({ length: ec }, (_, i) => c.reduce((a, x) => mul(a, EXP[i]) ^ x, 0)); if (syn.every(s => !s)) return c;
  let L = [1], B = [1], d = 1, m = 1, l = 0; for (let n = 0; n < ec; n++) { let e = syn[n]; for (let i = 1; i <= l; i++) e ^= mul(L[i] ?? 0, syn[n - i]); if (!e) { m++; continue; } const T = [...L], f = mul(e, EXP[255 - LOG[d]]); B.forEach((b, i) => { L[i + m] = (L[i + m] ?? 0) ^ mul(f, b); }); for (let i = 0; i < L.length; i++) L[i] ??= 0; if (2 * l <= n) { l = n + 1 - l; B = T; d = e; m = 1; } else m++; }
  if (l > ec / 2) return null; const out = [...c], N = c.length, om = Array.from({ length: ec }, (_, i) => L.reduce((a, x, j) => j <= i ? a ^ mul(x, syn[i - j]) : a, 0)); let found = 0;
  for (let i = 0; i < N; i++) { const p = N - 1 - i, inv = EXP[(255 - p % 255) % 255]; let v = 0, pw = 1; for (const x of L) { v ^= mul(x, pw); pw = mul(pw, inv); } if (v) continue; found++; let o = 0; pw = 1; for (const x of om) { o ^= mul(x, pw); pw = mul(pw, inv); } let dv = 0; pw = 1; for (let k = 1; k < L.length; k += 2) { dv ^= mul(L[k], pw); pw = mul(pw, mul(inv, inv)); } if (!dv) return null; out[i] ^= mul(mul(o, EXP[p % 255]), EXP[255 - LOG[dv]]); }
  return found === l ? out : null;
}
function read(at, n) {
  const v = (n - 17) / 4; let m = -1; for (const s of spots(n)) { const f = s.reduce((a, [y, x]) => a << 1 | (at(y, x) ? 1 : 0), 0); for (let k = 0; k < 8; k++) { let d = f ^ FORMAT(k), c = 0; while (d) { c += d & 1; d >>= 1; } if (c < 4) m = k; } if (m >= 0) break; } if (m < 0) return null;
  const { used } = frame(v), { ec, sizes } = blocksOf(v), total = room(v) + ec * sizes.length, all = new Array(total).fill(0); let k = 0; for (const [y, x] of path(n, used)) { if (k >= total * 8) break; if (at(y, x) !== (MASK[m](y, x) === 0)) all[k >> 3] |= 128 >> (k & 7); k++; }
  const D = sizes.map(() => []); let i = 0; for (let c = 0; c < Math.max(...sizes); c++) for (let b = 0; b < sizes.length; b++) if (c < sizes[b]) D[b].push(all[i++]); for (let c = 0; c < ec; c++) for (const d of D) d.push(all[i++]);
  const data = []; for (const [b, d] of D.entries()) { const r = repair(d, ec); if (!r) return null; data.push(...r.slice(0, sizes[b])); }
  let p = 0; const take = c => { let x = 0; while (c--) { x = x << 1 | (data[p >> 3] >> (7 - (p & 7)) & 1); p++; } return x; }; if (take(4) !== 4) return null; const len = take(v > 9 ? 16 : 8); return new TextDecoder().decode(Uint8Array.from({ length: Math.min(len, data.length) }, () => take(8)));
}
/** Four points here, four points there: how to get from the flat square to the tilted one. */
function tilt(s, d) { const A = [], b = []; for (let i = 0; i < 4; i++) { const [x, y] = s[i], [u, v] = d[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(u, v); } for (let i = 0; i < 8; i++) { let p = i; for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; if (Math.abs(A[i][i]) < 1e-9) return null; for (let r = 0; r < 8; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c < 8; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } } const h = b.map((x, i) => x / A[i][i]); return (x, y) => { const w = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; }; }

export function scan(gray, w, h) {
  // Dark or light, compared with the neighbourhood, so a shadow across the screen does not matter.
  const S = new Float64Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) { let r = 0; for (let x = 0; x < w; x++) { r += gray[y * w + x]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + r; } }
  const R = Math.max(12, Math.min(w, h) >> 3), D = new Uint8Array(w * h); for (let y = 0; y < h; y++) { const a = Math.max(0, y - R), b = Math.min(h, y + R); for (let x = 0; x < w; x++) { const c = Math.max(0, x - R), d = Math.min(w, x + R), m = (S[b * (w + 1) + d] - S[a * (w + 1) + d] - S[b * (w + 1) + c] + S[a * (w + 1) + c]) / ((b - a) * (d - c)); D[y * w + x] = gray[y * w + x] < m - 6 ? 1 : 0; } }
  const good = r => { const t = r[0] + r[1] + r[2] + r[3] + r[4], u = t / 7; return t > 6 && Math.abs(r[0] - u) < u * .75 && Math.abs(r[1] - u) < u * .75 && Math.abs(r[2] - 3 * u) < u * 1.5 && Math.abs(r[3] - u) < u * .75 && Math.abs(r[4] - u) < u * .75; };
  /** From a point inside a corner: how far the rings reach along one direction, or nothing when it is not a corner. */
  const cross = (cx, cy, dx, dy) => { const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h ? D[y * w + x] : -1, walk = (x, y, s) => [1, 0, 1].map(want => { let n = 0; while (on(x, y) === want) { n++; x += s * dx; y += s * dy; } return n; }), a = walk(cx, cy, -1), b = walk(cx + dx, cy + dy, 1), r = [a[2], a[1], a[0] + b[0], b[1], b[2]]; return good(r) ? { mid: (dx ? cx : cy) + (b[0] - a[0]) / 2 + 1, u: r.reduce((x, y) => x + y) / 7 } : null; };
  const seen = []; for (let y = 1; y < h; y += 2) {
    const from = [0]; for (let x = 1; x < w; x++) if (D[y * w + x] !== D[y * w + x - 1]) from.push(x); from.push(w);
    for (let i = D[y * w] ? 0 : 1; i + 5 < from.length; i += 2) {
      const r = [0, 1, 2, 3, 4].map(k => from[i + k + 1] - from[i + k]); if (!good(r)) continue; const cx = from[i + 2] + (r[2] >> 1), up = cross(cx, y, 0, 1); if (!up) continue; const side = cross(cx, Math.floor(up.mid), 1, 0); if (!side) continue;
      const p = { x: side.mid, y: up.mid, u: (up.u + side.u) / 2, n: 1 }, o = seen.find(s => Math.hypot(s.x - p.x, s.y - p.y) < p.u * 3); if (o) { for (const k of ['x', 'y', 'u']) o[k] = (o[k] * o.n + p[k]) / (o.n + 1); o.n++; } else seen.push(p);
    }
  }
  const F = seen.filter(s => s.n > 1).sort((a, b) => b.n - a.n).slice(0, 8), at = (x, y) => { const a = Math.round(x - .5), b = Math.round(y - .5); return a >= 0 && b >= 0 && a < w && b < h && D[b * w + a] === 1; };
  for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) for (let k = j + 1; k < F.length; k++) {
    let [A, B, C] = [F[i], F[j], F[k]]; const d = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), l = [[d(B, C), A, B, C], [d(A, C), B, A, C], [d(A, B), C, A, B]].sort((x, y) => y[0] - x[0])[0]; [, A, B, C] = l; if (Math.max(A.u, B.u, C.u) > 1.7 * Math.min(A.u, B.u, C.u)) continue; if ((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) < 0) [B, C] = [C, B];
    const guess = Math.round(((d(A, B) + d(A, C)) / 2 / ((A.u + B.u + C.u) / 3) + 7 - 17) / 4);
    for (const v of [guess, guess + 1, guess - 1, guess + 2, guess - 2]) {
      if (v < 1 || v > 10) continue; const n = 17 + 4 * v, far = { x: B.x + C.x - A.x, y: B.y + C.y - A.y }, four = p => tilt([[3.5, 3.5], [n - 3.5, 3.5], [3.5, n - 3.5], v > 1 ? [n - 6.5, n - 6.5] : [n - 3.5, n - 3.5]], [[A.x, A.y], [B.x, B.y], [C.x, C.y], p]);
      const g = tilt([[3.5, 3.5], [n - 3.5, 3.5], [3.5, n - 3.5], [n - 3.5, n - 3.5]], [[A.x, A.y], [B.x, B.y], [C.x, C.y], [far.x, far.y]]); if (!g) continue; const tries = [];
      // The small square near the fourth corner tells how the code is tilted. Look for it around where it should be.
      if (v > 1) { const [ex, ey] = g(n - 6.5, n - 6.5), u = (A.u + B.u + C.u) / 3, hits = []; for (let dy = -6; dy <= 6; dy += .5) for (let dx = -6; dx <= 6; dx += .5) { const x = ex + dx * u, y = ey + dy * u; let s = at(x, y) ? 1 : 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { s += !at(x + a * u, y + b * u); s += at(x + 2 * a * u, y + 2 * b * u); } hits.push([s - Math.hypot(dx, dy) * .12, x, y]); } hits.sort((a, b) => b[0] - a[0]); for (const x of hits.slice(0, 3)) tries.push([x[1], x[2]]); } tries.push(v > 1 ? g(n - 6.5, n - 6.5) : [far.x, far.y]);
      for (const p of tries) { const f = four(p); if (!f) continue; const t = read((y, x) => at(...f(x + .5, y + .5)), n); if (t) return t; }
    }
  }
  return null;
}
