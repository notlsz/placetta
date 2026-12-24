import { KINDS, nearest, open, toLine, type Place, type Way } from "./place.ts";
import { car, carMid, type CarType } from "./car.ts";
import { M, Mesh, bench, bin, carFar, dims, hex, hydrant, kind, lamp, palm, put, random, rgb, signal, tree, type At, type V3 } from "./mesh.ts";

/* Builds a store's own street from its place (place.ts): every wall stands where a real one does, as tall as it is, the
   road runs where the road runs, and the bus stops, bins and kinds of shops are the ones on the map. What the map
   doesn't hold is drawn to suit the place: brick and iron stairs in New York, stucco and palms in California, blade
   signs in Asia. Pure: a Place in, arrays out (scripts/road-test.ts runs it in Node). gl.ts puts it on the screen.

   Metres, right-handed: x east, y up, z south. The stretch in front of the store is a line, `s` metres on. */

// ------------------------------------------------------------------ the stretch of street in front of it

export type Path = { x: Float32Array; z: Float32Array; yaw: Float32Array; lane: number; half: number; length: number };
/** Where the drive is, s metres on (before its start and past its end it runs straight), side metres to its right. */
export function along(p: Path, s: number, side = 0): At {
  const n = p.x.length - 1, i = Math.max(0, Math.min(n - 1, Math.floor(s))), t = Math.max(0, Math.min(1, s - i)), a = p.yaw[i], d = ((p.yaw[i + 1] - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI, yaw = a + d * t, off = s < 0 ? s : s > n ? s - n : 0;
  const x = p.x[i] + (p.x[i + 1] - p.x[i]) * t - Math.sin(yaw) * off, z = p.z[i] + (p.z[i + 1] - p.z[i]) * t - Math.cos(yaw) * off, o = side + p.lane;
  return { x: x + Math.cos(yaw) * o, z: z - Math.sin(yaw) * o, yaw };
}

type Block = { h: number; low: number; rings: number[][]; box: [number, number, number, number]; seed: number; area: number; mine?: boolean };
const boxOf = (p: number[]): Block["box"] => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); b = Math.min(b, p[i + 1]); c = Math.max(c, p[i]); d = Math.max(d, p[i + 1]); } return [a, b, c, d]; };
const inRing = (p: number[], x: number, z: number) => { let o = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) o = !o; return o; };
export const ringArea = (p: number[]) => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return a / 2; };

/** Buildings, found by where they stand. */
class City {
  all: Block[] = []; grid = new Map<number, number[]>();
  add(b: Block) { const n = this.all.push(b) - 1, [x0, z0, x1, z1] = b.box; for (let x = Math.floor(x0 / 24); x <= Math.floor(x1 / 24); x++) for (let z = Math.floor(z0 / 24); z <= Math.floor(z1 / 24); z++) { const k = x * 4096 + z, g = this.grid.get(k); if (g) g.push(n); else this.grid.set(k, [n]); } }
  /** The tallest building over a point, or -1. */
  hit(x: number, z: number, not = -1): number { let best = -1; for (const i of this.grid.get(Math.floor(x / 24) * 4096 + Math.floor(z / 24)) ?? []) { if (i === not) continue; const b = this.all[i], q = b.box; if (x < q[0] || x > q[2] || z < q[1] || z > q[3] || b.low > 3) continue; if (inRing(b.rings[0], x, z) && !b.rings.slice(1).some(r => inRing(r, x, z)) && (best < 0 || b.h > this.all[best].h)) best = i; } return best; }
}

/** From a point on a street outward along the streets, straight on where it can, for as many metres as asked. */
function wander(r: Way[], from: Way, s0: number, dir: 1 | -1, need: number): { p: number[]; got: number } {
  const p: number[] = []; let way = from, d: 1 | -1 = dir, s = s0, got = 0; const at = (w: Way, q: number): [number, number, number] => { let run = 0; for (let i = 0; i + 3 < w.p.length; i += 2) { const l = Math.hypot(w.p[i + 2] - w.p[i], w.p[i + 3] - w.p[i + 1]); if (q <= run + l || i + 5 >= w.p.length) { const t = l ? Math.max(0, Math.min(1, (q - run) / l)) : 0; return [w.p[i] + (w.p[i + 2] - w.p[i]) * t, w.p[i + 1] + (w.p[i + 3] - w.p[i + 1]) * t, i]; } run += l; } return [w.p[0], w.p[1], 0]; };
  const [x0, z0] = at(way, s); p.push(x0, z0);
  for (let hop = 0; hop < 60 && got < need; hop++) {
    const w = way.p; let run = 0; const marks: number[] = [0]; for (let i = 0; i + 3 < w.length; i += 2) marks.push(run += Math.hypot(w[i + 2] - w[i], w[i + 3] - w[i + 1]));
    const idx = marks.map((m, i) => [m, i] as const).filter(([m]) => (d > 0 ? m > s + .3 : m < s - .3)); if (d < 0) idx.reverse();
    for (const [, i] of idx) { const n = p.length, l = Math.hypot(w[i * 2] - p[n - 2], w[i * 2 + 1] - p[n - 1]); p.push(w[i * 2], w[i * 2 + 1]); got += l; if (got >= need) return { p, got }; }
    const n = p.length; if (n < 4) { if (!idx.length && hop) break; } const ex = p[n - 2], ez = p[n - 1], hx = n >= 4 ? ex - p[n - 4] : 0, hz = n >= 4 ? ez - p[n - 3] : 0, hl = Math.hypot(hx, hz) || 1;
    let best: { w: Way; s: number; d: 1 | -1 } | null = null, bend = 1.15; for (const o of r) { if (o === way || !"abc".includes(o.c)) continue; const q = toLine(o.p, ex, ez); if (q.d > 2.4) continue; const l = Math.hypot(o.p[q.i + 2] - o.p[q.i], o.p[q.i + 3] - o.p[q.i + 1]) || 1, ux = (o.p[q.i + 2] - o.p[q.i]) / l, uz = (o.p[q.i + 3] - o.p[q.i + 1]) / l; let total = 0; for (let i = 0; i + 3 < o.p.length; i += 2) total += Math.hypot(o.p[i + 2] - o.p[i], o.p[i + 3] - o.p[i + 1]); for (const e of [1, -1] as const) { if (e > 0 ? total - q.s < 3 : q.s < 3) continue; const turn = Math.acos(Math.max(-1, Math.min(1, e * (ux * hx + uz * hz) / hl))) - (o.n && o.n === way.n ? .45 : 0); if (turn < bend) { bend = turn; best = { w: o, s: q.s, d: e }; } } }
    if (!best) break; way = best.w; s = best.s; d = best.d;
  }
  return { p, got };
}

/** A line walked again a metre at a time, its corners rounded the way a car takes them. */
function smooth(p: number[], lane: number, half: number): Path {
  const q: number[] = []; for (let i = 0; i + 3 < p.length; i += 2) { const l = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), n = Math.max(1, Math.round(l)); for (let k = 0; k < n; k++) q.push(p[i] + (p[i + 2] - p[i]) * k / n, p[i + 1] + (p[i + 3] - p[i + 1]) * k / n); } q.push(p[p.length - 2], p[p.length - 1]);
  const n = q.length / 2, a = new Float32Array(n), b = new Float32Array(n); for (let i = 0; i < n; i++) { const r = Math.min(7, i, n - 1 - i); let x = 0, z = 0; for (let k = -r; k <= r; k++) { x += q[(i + k) * 2]; z += q[(i + k) * 2 + 1]; } a[i] = x / (2 * r + 1); b[i] = z / (2 * r + 1); }
  // the same length step to step, so `s` is metres
  const X: number[] = [a[0]], Z: number[] = [b[0]]; let left = 1; for (let i = 0; i + 1 < n; i++) { let x = a[i], z = b[i]; const l = Math.hypot(a[i + 1] - x, b[i + 1] - z); if (l < 1e-6) continue; let run = 0; while (run + left <= l) { run += left; x = a[i] + (a[i + 1] - a[i]) * run / l; z = b[i] + (b[i + 1] - b[i]) * run / l; X.push(x); Z.push(z); left = 1; } left -= l - run; }
  if (X.length < 2) { X.push(X[0]); Z.push(Z[0] - 1); }
  const m = X.length, yaw = new Float32Array(m); for (let i = 0; i < m; i++) { const u = Math.max(0, i - 3), v = Math.min(m - 1, i + 3); yaw[i] = Math.atan2(X[u] - X[v], Z[u] - Z[v]); }
  return { x: new Float32Array(X), z: new Float32Array(Z), yaw, lane, half, length: m - 1 };
}

// ------------------------------------------------------------------ the ground, as a picture the shader reads

/** A square of the ground, seen from above. Per point: metres to the road's edge (inside is below zero), metres from the
 *  road's middle (below zero on its left), where in a dash it is (ten less where it's one way), and metres to the nearest crossing. */
export type Ground = { n: number; x: number; z: number; size: number; data: Float32Array };
type Seg = { ax: number; az: number; bx: number; bz: number; l: number; ux: number; uz: number; half: number; one: boolean; s: number };
const segs = (r: Way[]): Seg[] => r.flatMap(w => { if ("trs".includes(w.c)) return []; const o: Seg[] = []; let s = 0; for (let i = 0; i + 3 < w.p.length; i += 2) { const dx = w.p[i + 2] - w.p[i], dz = w.p[i + 3] - w.p[i + 1], l = Math.hypot(dx, dz); if (l < .05) continue; o.push({ ax: w.p[i], az: w.p[i + 1], bx: w.p[i + 2], bz: w.p[i + 3], l, ux: dx / l, uz: dz / l, half: w.w / 2, one: !!w.one || w.c === "w", s }); s += l; } return o; });
const DASH = 9;
type Cross = { x: number; z: number; half: number; arms: { ux: number; uz: number; w: Way }[] };

function* ground(r: Way[], crosses: Cross[], x: number, z: number, size: number, n: number): Generator<void, Ground> {
  const all = segs(r), data = new Float32Array(n * n * 4), k = size / n, first = new Float32Array(n * n).fill(60), who = new Int16Array(n * n).fill(-1), second = new Float32Array(n * n).fill(60);
  for (const pass of [0, 1]) for (let i = 0; i < all.length; i++) {
    const g = all[i]; if (i % 90 === 89) yield;
    const pad = g.half + (pass ? 7 : 16), x0 = Math.max(0, Math.floor((Math.min(g.ax, g.bx) - pad - x) / k)), x1 = Math.min(n - 1, Math.ceil((Math.max(g.ax, g.bx) + pad - x) / k)), z0 = Math.max(0, Math.floor((Math.min(g.az, g.bz) - pad - z) / k)), z1 = Math.min(n - 1, Math.ceil((Math.max(g.az, g.bz) + pad - z) / k));
    for (let j = z0; j <= z1; j++) { const pz = z + (j + .5) * k - g.az; for (let c = x0; c <= x1; c++) {
      const px = x + (c + .5) * k - g.ax, side = px * g.uz - pz * g.ux; if (side > pad || side < -pad) continue; const t = px * g.ux + pz * g.uz, over = t < 0 ? -t : t > g.l ? t - g.l : 0, d = (over ? Math.hypot(side, over) : Math.abs(side)) - g.half, q = j * n + c;
      if (!pass) { if (d < first[q]) { first[q] = d; who[q] = i; const a = (g.s + Math.max(0, Math.min(g.l, t))) / DASH; data[q * 4 + 1] = (over ? Math.hypot(side, over) : Math.abs(side)) * (side < 0 ? -1 : 1); data[q * 4 + 2] = Math.abs(a - Math.floor(a) - .5) * DASH - (g.one ? 10 : 0); } }
      else if (d < second[q] && who[q] >= 0) { const w = all[who[q]]; if (Math.abs(w.ux * g.ux + w.uz * g.uz) < .82) second[q] = d; }
    } }
  }
  yield;
  for (let q = 0; q < n * n; q++) { // where two streets meet, the curb turns the corner in a curve
    const a = first[q], b = second[q], R = 5, h = Math.max(0, R - Math.abs(a - b)) / R; data[q * 4] = who[q] < 0 ? 40 : Math.min(a, b) - h * h * R * .25; data[q * 4 + 3] = 60;
  }
  for (const c of crosses) { const rad = c.half + 46, x0 = Math.max(0, Math.floor((c.x - rad - x) / k)), x1 = Math.min(n - 1, Math.ceil((c.x + rad - x) / k)), z0 = Math.max(0, Math.floor((c.z - rad - z) / k)), z1 = Math.min(n - 1, Math.ceil((c.z + rad - z) / k)); for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) { const d = Math.hypot(x + (i + .5) * k - c.x, z + (j + .5) * k - c.z) - c.half - 5.4, q = (j * n + i) * 4 + 3; if (d < data[q]) data[q] = d; } }
  return { n, x, z, size, data };
}
export function onGround(g: Ground, x: number, z: number, c: 0 | 1 | 2 | 3): number { const u = Math.max(0, Math.min(g.n - 1.001, (x - g.x) / g.size * g.n - .5)), v = Math.max(0, Math.min(g.n - 1.001, (z - g.z) / g.size * g.n - .5)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, at = (p: number, q: number) => g.data[(q * g.n + p) * 4 + c]; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; }

/** Where streets meet, and which way each leaves. */
function crossings(r: Way[], keep: (x: number, z: number) => boolean): Cross[] {
  const ways = r.filter(w => "abc".includes(w.c)), found: [number, number][] = [], S = ways.flatMap((w, i) => segs([w]).map(g => ({ g, i })));
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
    const a = S[i].g, b = S[j].g; if (S[i].i === S[j].i || Math.max(a.ax, a.bx) + 2 < Math.min(b.ax, b.bx) || Math.max(b.ax, b.bx) + 2 < Math.min(a.ax, a.bx) || Math.max(a.az, a.bz) + 2 < Math.min(b.az, b.bz) || Math.max(b.az, b.bz) + 2 < Math.min(a.az, a.bz)) continue; const det = a.ux * b.uz - a.uz * b.ux; if (Math.abs(det) < .3) continue;
    const t = ((b.ax - a.ax) * b.uz - (b.az - a.az) * b.ux) / det, u = ((b.ax - a.ax) * a.uz - (b.az - a.az) * a.ux) / det; if (t < -2 || t > a.l + 2 || u < -2 || u > b.l + 2) continue; found.push([a.ax + a.ux * t, a.az + a.uz * t]);
  }
  const out: Cross[] = [];
  for (const [x, z] of found) { if (!keep(x, z)) continue; const o = out.find(c => Math.hypot(c.x - x, c.z - z) < 11); if (!o) out.push({ x, z, half: 0, arms: [] }); }
  for (const c of out) {
    for (const w of ways) { const q = toLine(w.p, c.x, c.z); if (q.d > 6) continue; c.half = Math.max(c.half, w.w / 2); let run = 0, L = 0; for (let i = 0; i + 3 < w.p.length; i += 2) L += Math.hypot(w.p[i + 2] - w.p[i], w.p[i + 3] - w.p[i + 1]); for (const e of [1, -1]) { const s = q.s + e * 16; if (s < 0 || s > L) continue; run = 0; for (let i = 0; i + 3 < w.p.length; i += 2) { const l = Math.hypot(w.p[i + 2] - w.p[i], w.p[i + 3] - w.p[i + 1]); if (s <= run + l) { const t = (s - run) / l, x = w.p[i] + (w.p[i + 2] - w.p[i]) * t - c.x, z = w.p[i + 1] + (w.p[i + 3] - w.p[i + 1]) * t - c.z, h = Math.hypot(x, z) || 1; if (!c.arms.some(a => a.ux * x / h + a.uz * z / h > .9)) c.arms.push({ ux: x / h, uz: z / h, w }); break; } run += l; } } }
  }
  return out.filter(c => c.arms.length > 2);
}

/** How much sky the ground sees, and how tall it is around, 0 to 255 each. */
function openness(city: City, g: Ground, n: number): Uint8Array {
  const H = new Float32Array(n * n), k = g.size / n, out = new Uint8Array(n * n * 2);
  for (const b of city.all) { if (b.low > 3) continue; const x0 = Math.max(0, Math.floor((b.box[0] - g.x) / k)), x1 = Math.min(n - 1, Math.ceil((b.box[2] - g.x) / k)), z0 = Math.max(0, Math.floor((b.box[1] - g.z) / k)), z1 = Math.min(n - 1, Math.ceil((b.box[3] - g.z) / k)); for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) { const q = j * n + i; if (b.h > H[q] && inRing(b.rings[0], g.x + (i + .5) * k, g.z + (j + .5) * k)) H[q] = b.h; } }
  const D = 12, R = [3, 6, 10, 15, 22, 32, 46, 66, 95].map(r => r / k), dir = Array.from({ length: D }, (_, i) => [Math.cos(i / D * 6.2832), Math.sin(i / D * 6.2832)]);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let see = 0, tall = 0; for (const [c, s] of dir) { let m = 0; for (let q = 0; q < R.length; q++) { const x = Math.round(i + c * R[q]), z = Math.round(j + s * R[q]); if (x < 0 || z < 0 || x >= n || z >= n) break; const h = H[z * n + x]; if (h) { const t = h / (R[q] * k); if (t > m) m = t; if (q > 1 && q < 6) tall = Math.max(tall, h * (1 - q * .06)); } } see += 1 / (1 + m * m); } const q = (j * n + i) * 2; out[q] = Math.round(see / D * 255); out[q + 1] = Math.min(255, Math.round(tall * 2)); }
  return out;
}

// ------------------------------------------------------------------ what a place looks like

/** What the faces of the buildings are made of there, and what hangs on them. */
export type Look = { brick: number; stucco: number; stone: number; glass: number; iron: boolean; /** long iron balconies */ rails: boolean; tanks: boolean; palms: number; blades: number; cooler: number; bare: number; yellow: boolean };
export function lookOf(cc: string | undefined, lat: number, lon: number, month: number): Look {
  const us = cc === "US" || cc === "CA" || (!cc && lon < -50), east = us && lon > -91 && lat > 36, west = us && lon < -110, asia = lon > 95 && lon < 150 && lat > -12 && lat < 46 && !us, europe = lon > -12 && lon < 40 && lat > 35, north = lat > 0 ? month >= 11 || month <= 3 : month >= 5 && month <= 9, a = Math.abs(lat);
  const own = ({ FR: [.04, .12, .88], GB: [.74, .3, .4], IE: [.7, .3, .4], NL: [.82, .2, .2], BE: [.66, .3, .4], DE: [.16, .66, .4], AT: [.06, .7, .5], CH: [.06, .7, .5], IT: [.08, .74, .5], ES: [.14, .66, .46], PT: [.05, .8, .4], MX: [.1, .84, .2], BR: [.1, .8, .2], JP: [.08, .5, .2], KR: [.26, .4, .3], HK: [.05, .5, .2], CN: [.12, .5, .3], AE: [.02, .8, .5], SA: [.02, .8, .5] } as Record<string, [number, number, number]>)[cc ?? ""];
  return { brick: own?.[0] ?? (east ? .72 : europe ? .34 : asia ? .14 : west ? .22 : .4), stucco: own?.[1] ?? (west ? .62 : europe ? .5 : asia ? .5 : .3), stone: own?.[2] ?? (europe ? .5 : east ? .3 : .18), rails: cc === "FR" || cc === "ES" || cc === "IT", glass: asia ? .5 : .55, iron: east && lat > 39 && lon > -78, tanks: east && lon > -78, palms: west && lat < 38.6 ? .22 : a < 27 ? .5 : 0, blades: asia ? .7 : .22, cooler: asia ? .55 : east ? .35 : .06, bare: north ? (a > 38.6 ? .9 : a > 31 ? .42 : 0) : 0, yellow: east };
}
// the walls a building can have. The shader draws each (paint.ts, `skin`)
export const S = { brick: 0, tan: 1, stucco: 2, office: 3, glass: 4, stone: 5, panel: 6, plain: 7 } as const;
const TINT: Record<number, string[]> = {
  0: ["#83574A", "#74483D", "#8E6652", "#6A443B", "#977059", "#7F5C4D", "#5C423B"], 1: ["#C2A886", "#B99B78", "#D3C2A6", "#A98F72", "#CDB79A", "#D8CDB9"], 2: ["#E4DACA", "#D9C6A8", "#CBB69A", "#E8E2D6", "#C99E7C", "#B9C2B8", "#D8B79A", "#EFE8DA", "#A9B4BA", "#C8A78C"], 3: ["#B7B2A8", "#A8A59E", "#C6C0B4", "#97938C", "#D0CABF"], 4: ["#7F97A4", "#6E8A98", "#8DA0A6", "#728C8A", "#64798A"], 5: ["#CFC3AD", "#C2B59E", "#D8CFBE", "#B8AC98", "#DCD6C8"], 6: ["#8E8E8A", "#B26A44", "#5E666C", "#D8D4CA", "#7D8A78", "#A48A66"], 7: ["#8D8278", "#9A6A54", "#A79C8E", "#7E5648"] };
const BAY: Record<number, [number, number, number]> = { 0: [2.7, 3.35, .9], 1: [3.4, 2.95, .9], 2: [4.4, 3.7, 1], 3: [3.6, 3.8, 1.1], 4: [1.55, 3.9, .3], 5: [2.9, 3.75, 1.5], 6: [3.1, 3.1, .8], 7: [4, 3.4, 1] };   // a bay across, a floor up, what is left over at the top
export const SHOP = 4.35, UNIT = 6.4;   // how tall a shop floor is, and about how wide one shop

/** How a wall's windows are set out: the shader is told the counts, and divides the wall by them. */
export function layout(style: number, L: number, H: number, base: number, seed: number): { bays: number; floors: number } {
  const [bw, fh, top] = BAY[style] ?? BAY[0], low = base ? SHOP : .5, wide = bw * (.9 + (seed & 31) / 155); return { bays: L < 2.2 ? 0 : Math.max(1, Math.min(250, Math.floor((L - .7) / wide))), floors: Math.max(0, Math.min(250, Math.round((H - low - top) / fh))) };
}

// what a shop writes over its door there, in the order of KINDS. The kinds are the map's; no real shop is named
const SAY: Record<string, string> = {
  en: "RESTAURANT|Burgers & Fries|Coffee|Bar & Grill|Bakery|PHARMACY|BANK|Fashion|MARKET|Hair Salon|Jewelers|Phone Repair|Dry Cleaners|Books|Flowers|Dental Clinic|HOTEL|Learning Center|Post & Parcel|Gifts|Travel",
  e2: "Noodle House|Dumplings|Tea House|TAPROOM|Fresh Bread|Drugs & Vitamins|Savings|Tailor|Fruit & Produce|NAILS|Watches|Electronics|LAUNDROMAT|Stationery|Florist|Optical|Rooms|Music School|Shipping|Hardware|Law Office",
  zt: "餐廳|小吃|咖啡|酒吧|餅店|藥房|銀行|服裝|超市|美容|珠寶|手機|洗衣|書店|花店|診所|酒店|補習|郵政|百貨|旅行社", zh: "餐厅|小吃|咖啡|酒吧|面包房|药店|银行|服装|超市|美发|珠宝|手机|洗衣|书店|花店|诊所|酒店|培训|快递|百货|旅行社",
  ja: "食堂|ラーメン|喫茶|居酒屋|パン|薬局|銀行|洋服|スーパー|美容室|時計|携帯|クリーニング|書店|花屋|歯科|ホテル|学習塾|郵便|雑貨|旅行", ko: "식당|분식|커피|호프|빵집|약국|은행|옷가게|마트|미용실|금은방|휴대폰|세탁소|서점|꽃집|치과|호텔|학원|우편|잡화|여행사",
  fr: "RESTAURANT|Sandwicherie|Café|Bar|Boulangerie|PHARMACIE|BANQUE|Mode|Épicerie|Coiffeur|Bijouterie|Téléphonie|Pressing|Librairie|Fleuriste|Dentiste|HÔTEL|École|Courrier|Cadeaux|Voyages", de: "RESTAURANT|Imbiss|Café|Kneipe|Bäckerei|APOTHEKE|BANK|Mode|Markt|Friseur|Juwelier|Handys|Reinigung|Bücher|Blumen|Zahnarzt|HOTEL|Sprachschule|Pakete|Geschenke|Reisen",
  es: "RESTAURANTE|Tacos|Café|Bar|Panadería|FARMACIA|BANCO|Moda|Mercado|Peluquería|Joyería|Celulares|Tintorería|Librería|Flores|Dentista|HOTEL|Academia|Paquetería|Regalos|Viajes", it: "RISTORANTE|Pizza al taglio|Caffè|Bar|Panificio|FARMACIA|BANCA|Moda|Alimentari|Parrucchiere|Gioielleria|Telefonia|Lavanderia|Libreria|Fiori|Dentista|HOTEL|Scuola|Spedizioni|Regali|Viaggi",
  pt: "RESTAURANTE|Lanches|Café|Bar|Padaria|FARMÁCIA|BANCO|Moda|Mercado|Cabeleireiro|Joalheria|Celulares|Lavanderia|Livraria|Flores|Dentista|HOTEL|Escola|Encomendas|Presentes|Viagens", nl: "RESTAURANT|Snackbar|Koffie|Café|Bakkerij|APOTHEEK|BANK|Mode|Markt|Kapper|Juwelier|Telefoons|Stomerij|Boeken|Bloemen|Tandarts|HOTEL|School|Pakketten|Cadeaus|Reizen",
  th: "ร้านอาหาร|ก๋วยเตี๋ยว|กาแฟ|บาร์|เบเกอรี่|ร้านขายยา|ธนาคาร|เสื้อผ้า|ตลาด|เสริมสวย|เครื่องประดับ|มือถือ|ซักรีด|หนังสือ|ดอกไม้|ทันตกรรม|โรงแรม|กวดวิชา|พัสดุ|ของขวัญ|ท่องเที่ยว", vi: "NHÀ HÀNG|Phở|Cà phê|Quán bia|Bánh mì|NHÀ THUỐC|NGÂN HÀNG|Thời trang|Siêu thị|Làm tóc|Trang sức|Điện thoại|Giặt ủi|Nhà sách|Hoa tươi|Nha khoa|KHÁCH SẠN|Trung tâm|Bưu phẩm|Quà tặng|Du lịch",
  id: "RUMAH MAKAN|Bakso|Kopi|Bar|Roti|APOTEK|BANK|Busana|Pasar|Salon|Perhiasan|Ponsel|Binatu|Buku|Bunga|Klinik Gigi|HOTEL|Kursus|Paket|Hadiah|Wisata", ar: "مطعم|شاورما|قهوة|شاي|مخبز|صيدلية|بنك|أزياء|سوق|صالون|مجوهرات|هواتف|مصبغة|مكتبة|زهور|عيادة|فندق|معهد|بريد|هدايا|سفريات", tr: "LOKANTA|Döner|Kahve|Bar|Fırın|ECZANE|BANKA|Moda|Market|Kuaför|Kuyumcu|Telefon|Kuru Temizleme|Kitabevi|Çiçekçi|Diş Kliniği|OTEL|Kurs|Kargo|Hediyelik|Turizm",
};
const TONGUE: Record<string, string> = { CN: "zh", SG: "en", HK: "zt", MO: "zt", TW: "zt", JP: "ja", KR: "ko", FR: "fr", BE: "fr", DE: "de", AT: "de", CH: "de", ES: "es", MX: "es", AR: "es", CL: "es", CO: "es", PE: "es", IT: "it", PT: "pt", BR: "pt", NL: "nl", TH: "th", VN: "vi", ID: "id", MY: "id", AE: "ar", SA: "ar", QA: "ar", KW: "ar", EG: "ar", TR: "tr" };
/** The words over the doors of a place: its own, and the second language its shops write in. */
export const doorWords = (cc: string | undefined, also: readonly string[]): { own: string[][]; second: string[] | null } => { const t = TONGUE[cc ?? ""] ?? "en", w = (k: string) => SAY[k].split("|"), two = also.map(k => (k === "zh" ? "zt" : k)).find(k => SAY[k] && k !== t && !(k === "zt" && t === "zh")); return { own: t === "en" ? [w("en"), w("e2")] : [w(t)], second: t === "ar" || t === "zt" ? w("en") : t === "en" && two ? w(two) : null }; };
const COLORS = ["#B3261E|#FFF6DC", "#F4F1EA|#1E2A38", "#14532D|#F3F0E2", "#1B1D20|#F1E6CC", "#17407A|#FFFFFF", "#E9B824|#231A10", "#F6F3EC|#A3201B", "#3B2A20|#E8C98B", "#0E5A63|#F4F4EE", "#EDE6D6|#23402F", "#7A1F3D|#FBEFE6", "#FFFFFF|#0D5EAF"];

export type Sign = { text: string; bg: string; ink: string; tall?: boolean };
export type Light = { x: number; y: number; z: number; r: number; g: number; b: number; k: number };
export type Set = { mesh: Mesh; at: number[]; /** the same thing with fewer corners, for wherever the camera isn't */ far?: Mesh };   // nine numbers a copy: x y z yaw, r g b seed, scale
export const NEAR = 32;
/** Which copies stand near enough to the eye to be drawn fine, and which don't. */
export function nearby(at: ArrayLike<number>, x: number, z: number, reach = NEAR): [Float32Array, Float32Array] { const a: number[] = [], b: number[] = []; for (let i = 0; i + 8 < at.length; i += 9) { const to = Math.hypot(at[i] - x, at[i + 2] - z) < reach ? a : b; for (let k = 0; k < 9; k++) to.push(at[i + k]); } return [Float32Array.from(a), Float32Array.from(b)]; }
export type Lane = { x: Float32Array; z: Float32Array; n: number; loop: number; speed: number; from: number; seed: number };
export type Town = {
  path: Path; length: number; shop: At & { w: number; room: number; side: number }; street?: string; still: Mesh; floor: Mesh; sets: Record<string, Set>; map: Ground; env: { n: number; data: Uint8Array }; green: { n: number; data: Uint8Array };
  lights: Light[]; signs: Sign[]; cars: Lane[]; walkers: Lane[]; real: boolean; look: Look;
};

// ------------------------------------------------------------------ roofs

/** A flat shape with holes, cut into triangles (ear by ear; a hole is joined to the outline by its nearest seam). */
export function triangles(rings: number[][]): number[] {
  let p = ringArea(rings[0]) < 0 ? flip(rings[0]) : [...rings[0]];
  for (const h of rings.slice(1)) { const q = ringArea(h) > 0 ? flip(h) : h; let bi = 0, bj = 0, d = Infinity; for (let i = 0; i < p.length; i += 2) for (let j = 0; j < q.length; j += 2) { const e = (p[i] - q[j]) ** 2 + (p[i + 1] - q[j + 1]) ** 2; if (e < d) { d = e; bi = i; bj = j; } } p = [...p.slice(0, bi + 2), ...q.slice(bj), ...q.slice(0, bj + 2), ...p.slice(bi)]; }
  const idx = Array.from({ length: p.length / 2 }, (_, i) => i), out: number[] = [], X = (i: number) => p[i * 2], Z = (i: number) => p[i * 2 + 1], turn = (a: number, b: number, c: number) => (X(b) - X(a)) * (Z(c) - Z(a)) - (X(c) - X(a)) * (Z(b) - Z(a));
  let guard = idx.length * idx.length + 9; for (let i = 0; idx.length > 3 && guard-- > 0;) {
    const n = idx.length, a = idx[(i + n - 1) % n], b = idx[i % n], c = idx[(i + 1) % n], t = turn(a, b, c); let ear = t > 1e-7;
    if (ear) for (const q of idx) { if (q === a || q === b || q === c || (X(q) === X(a) && Z(q) === Z(a)) || (X(q) === X(b) && Z(q) === Z(b)) || (X(q) === X(c) && Z(q) === Z(c))) continue; if (turn(a, b, q) >= 0 && turn(b, c, q) >= 0 && turn(c, a, q) >= 0) { ear = false; break; } }
    if (ear || Math.abs(t) <= 1e-7) { if (ear) out.push(X(a), Z(a), X(b), Z(b), X(c), Z(c)); idx.splice(i % n, 1); i = i % Math.max(1, idx.length); } else i = (i + 1) % n;
  }
  if (idx.length === 3) out.push(X(idx[0]), Z(idx[0]), X(idx[1]), Z(idx[1]), X(idx[2]), Z(idx[2])); return out;
}
const flip = (p: number[]) => { const o: number[] = []; for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); return o; };

// ------------------------------------------------------------------ the whole street

export type Ask = { seed: number; cc?: string; left?: boolean; month?: number; brand: string; name: string; light?: boolean; tints?: number[] };
/** How much of its street is dressed closely, in metres: what you can see from its door. */
const WAY = 116;

/** A store's own block, in steps, so the page keeps moving while it's made. */
export function* build(raw: Place, o: Ask): Generator<void, Town> {
  const place = open(raw), rnd = random(o.seed), pick = <T,>(x: readonly T[]) => x[Math.floor(rnd() * x.length) % x.length], some = (a: number, b: number) => a + rnd() * (b - a), look = lookOf(o.cc, place.lat, place.lon, o.month ?? 6), city = new City(), hand = o.left ? -1 : 1;
  place.b.forEach(([h, low, ...rings], i) => { const box = boxOf(rings[0]), a = Math.abs(ringArea(rings[0])), seed = Math.imul(i + 7, 2654435761) >>> 24; city.add({ h: h === 5 ? 4.6 + (seed % 7) * .62 : h, low, rings, box, seed, area: a }); });
  yield;

  // the store's own street, the front it stands behind, and the stretch of street that leads up to it
  const main = nearest(place.r, 0, 0)!, way = main.way; let front: { x: number; z: number; nx: number; nz: number; L: number; b: number; t: number } | null = null, score = 34;
  city.all.forEach((b, bi) => { if (b.low > 1 || Math.hypot((b.box[0] + b.box[2]) / 2, (b.box[1] + b.box[3]) / 2) > 90) return; const p = b.rings[0]; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, dx = p[j] - p[i], dz = p[j + 1] - p[i + 1], L = Math.hypot(dx, dz); if (L < 4.6) continue; let nx = dz / L, nz = -dx / L; const mx = (p[i] + p[j]) / 2, mz = (p[i + 1] + p[j + 1]) / 2; if (inRing(p, mx + nx * .1, mz + nz * .1)) { nx = -nx; nz = -nz; } const t = Math.max(3.6 / L, Math.min(1 - 3.6 / L, ((main.at.x - p[i]) * dx + (main.at.z - p[i + 1]) * dz) / (L * L))) || .5, x = p[i] + dx * (L < 7.4 ? .5 : t), z = p[i + 1] + dz * (L < 7.4 ? .5 : t), q = toLine(way.p, x, z), face = ((q.x - x) * nx + (q.z - z) * nz) / (q.d || 1); if (face < .86 || q.d > way.w / 2 + 13 || city.hit(x + nx * 1.5, z + nz * 1.5, bi) >= 0) continue; const e = Math.hypot(x - main.at.x, z - main.at.z) + Math.max(0, 7 - L) * 2 + (b.h > 60 ? 9 : 0); if (e < score) { score = e; front = { x, z, nx, nz, L, b: bi, t }; } } });
  const foot = front ? toLine(way.p, (front as { x: number }).x, (front as { z: number }).z) : main.at, need = WAY;
  const ways = ([1, -1] as const).map(d => { const w = wander(place.r, way, foot.s, d, need + 30); let fronts = 0, seen = 0; for (let i = 0, run = 0; i + 3 < w.p.length && run < need; i += 2) { const dx = w.p[i + 2] - w.p[i], dz = w.p[i + 3] - w.p[i + 1], l = Math.hypot(dx, dz) || 1; for (let s = 4; s < l; s += 8) for (const e of [1, -1]) { seen++; const x = w.p[i] + dx * s / l, z = w.p[i + 1] + dz * s / l; for (const r of [7, 10, 13, 16]) { const b = city.hit(x - dz / l * r * e, z + dx / l * r * e); if (b >= 0) { fronts += Math.min(1.4, .7 + city.all[b].h / 40); break; } } } run += l; } const wrong = way.one && d === 1; return { w, q: fronts / Math.max(1, seen) * Math.min(1, w.got / need) * (wrong ? .75 : 1) }; }).sort((a, b) => b.q - a.q)[0].w;
  let line: number[] = []; for (let i = ways.p.length - 2; i >= 0; i -= 2) line.push(ways.p[i], ways.p[i + 1]);
  if (ways.got < 24) { const dx = -(way.p[2] - way.p[0]), dz = -(way.p[3] - way.p[1]), l = Math.hypot(dx, dz) || 1; line = [foot.x - dx / l * need, foot.z - dz / l * need, foot.x, foot.z]; }
  const half = way.w / 2, laneAt = (h: number, one?: number) => (one ? Math.min(h * .4, 1.9) : Math.max(1.25, (h - (h > 3.9 ? 2.15 : .2)) / 2)), full = smooth(line, hand * laneAt(half, way.one), half), extra = Math.max(0, full.length - need), cut = (a: Float32Array) => a.slice(Math.floor(extra)), path: Path = { ...full, x: cut(full.x), z: cut(full.z), yaw: cut(full.yaw), length: full.length - Math.floor(extra) }, length = path.length;
  // an alley, or a line on the map that runs close by a wall: she keeps clear of the buildings before she keeps to her lane
  { const clash = (lane: number) => { let c = 0; for (let s = -14; s <= length; s += 2) for (const e of [-1.9, 0, 1.9]) { const a = along({ ...path, lane }, s, e); if (city.hit(a.x, a.z) >= 0) c++; } return c; }, first = path.lane; let least = Infinity; for (const k of [1, .7, .4, .15, 0, -.25, -.5]) { const c = clash(first * k); if (c < least) { least = c; path.lane = first * k; } } }
  // no building where the store is: one of its own, on the pavement's far side
  if (!front) { const a = along(path, length, hand * (half + 9.4) - path.lane), yaw = a.yaw + (hand > 0 ? -Math.PI / 2 : Math.PI / 2), c = { ...a, yaw }, q = [[-5.6, 4.6], [5.6, 4.6], [5.6, -4.6], [-5.6, -4.6]].flatMap(([x, z]) => { const v = put(c, x, 0, z); return [v[0], v[2]]; }); city.add({ h: 5.4, low: 0, rings: [q], box: boxOf(q), seed: 40, area: 103, mine: true }); const v = put(c, 0, 0, 4.6); front = { x: v[0], z: v[2], nx: Math.sin(yaw), nz: Math.cos(yaw), L: 11.2, b: city.all.length - 1, t: .5 }; }
  const F = front as { x: number; z: number; nx: number; nz: number; L: number; b: number }, shop = { x: F.x, z: F.z, yaw: Math.atan2(F.nx, F.nz), w: Math.max(4.2, Math.min(8.6, F.L - .5)), room: 15, side: 1 }; city.all[F.b].mine = true;
  // how far back there is to stand and look at it, and which way she came from
  for (let d = 3; d <= 17; d += .5) { shop.room = d; if (city.hit(shop.x + F.nx * (d + 1), shop.z + F.nz * (d + 1)) >= 0) break; } { const a = along(path, length), rx = Math.cos(shop.yaw), rz = -Math.sin(shop.yaw); shop.side = -Math.sin(a.yaw) * rx - Math.cos(a.yaw) * rz > 0 ? -1 : 1; }
  const near = (x: number, z: number) => { let d = Infinity; for (let i = 0; i <= length; i += 3) d = Math.min(d, (path.x[i] - x) ** 2 + (path.z[i] - z) ** 2); return Math.sqrt(Math.min(d, (shop.x - x) ** 2 + (shop.z - z) ** 2)); };
  yield;

  const mid = along(path, length * .62 + 26, -path.lane), size = 512, map0 = { x: mid.x - size / 2, z: mid.z - size / 2 }, crosses = crossings(place.r, (x, z) => x > map0.x && z > map0.z && x < map0.x + size && z < map0.z + size);
  const map = yield* ground(place.r, crosses, map0.x, map0.z, size, 1024); yield;
  const env = { n: 256, data: openness(city, map, 256) }; yield;
  const green = { n: 512, data: new Uint8Array(512 * 512) }; for (const [list, val] of [[place.g, 150], [place.q, 255]] as const) for (const p of list) { const b = boxOf(p), k = size / 512, x0 = Math.max(0, Math.floor((b[0] - map.x) / k)), x1 = Math.min(511, Math.ceil((b[2] - map.x) / k)), z0 = Math.max(0, Math.floor((b[1] - map.z) / k)), z1 = Math.min(511, Math.ceil((b[3] - map.z) / k)); for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) if (inRing(p, map.x + (i + .5) * k, map.z + (j + .5) * k)) green.data[j * 512 + i] = val; }
  const road = (x: number, z: number) => onGround(map, x, z, 0), cross = (x: number, z: number) => onGround(map, x, z, 3);

  // ---- the buildings
  const g = new Mesh(), lights: Light[] = [], signs: Sign[] = [], cells = new Map<string, number>(), sets: Record<string, Set> = {}, set = (name: string, make: () => Mesh, far?: () => Mesh) => (sets[name] ??= { mesh: make(), at: [], far: far?.() }).at;
  const copy = (to: number[], x: number, y: number, z: number, yaw: number, c = "#FFFFFF", seed = rnd(), k = 1) => { const v = parseInt(c.slice(1), 16); to.push(x, y, z, yaw, (v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255, seed, k); };
  signs.push({ text: o.name, bg: o.brand, ink: "#FFFFFF" });
  const cell = (s: Sign) => { const k = `${s.text}|${s.bg}|${s.tall}`, had = cells.get(k); if (had !== undefined) return had; if (signs.length >= 40) { const same = signs.flatMap((q, j) => (j && !!q.tall === !!s.tall ? [j] : [])); return same.length ? same[Math.floor(rnd() * same.length)] : 1; } const i = signs.push(s) - 1; cells.set(k, i); return i; };
  const trades = place.k.filter(k => !["bus", "bin", "bike"].includes(KINDS[k[0]])).map(k => ({ k: KINDS[k[0]], x: k[1], z: k[2], used: 0 })), metal = kind(M.metal, 120), black = rgb(34, 35, 37), han = place.say.some(x => x === "zh" || x === "ja" || x === "ko") || ["CN", "HK", "TW", "MO", "JP", "KR"].includes(o.cc ?? "");
  const words = doorWords(o.cc, place.say), stacked = (w: string) => /^[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]{1,4}$/.test(w);
  const trade = (x: number, z: number): { word: string; tall: string } => { let best: typeof trades[number] | null = null, d = 17; for (const t of trades) { const e = Math.hypot(t.x - x, t.z - z) + t.used * 6; if (e < d) { d = e; best = t; } } const k = KINDS.indexOf(best ? best.k : pick(["cafe", "restaurant", "bakery", "clothes", "shop", "beauty", "books", "phone", "flowers", "grocery"] as const)); if (best) best.used++; const own = pick(words.own)[k] ?? words.own[0][0], two = words.second?.[k], short = two && stacked(two) ? two : stacked(own) ? own : (words.own[0][k] ?? own).toUpperCase().split(" ")[0]; return { word: two && rnd() < .72 ? (stacked(two) ? `${two} ${own}` : `${own} ${two}`) : own, tall: short }; };
  let done = 0;
  for (let bi = 0; bi < city.all.length; bi++) {
    const b = city.all[bi], cx = (b.box[0] + b.box[2]) / 2, cz = (b.box[1] + b.box[3]) / 2, dist = near(cx, cz) - Math.max(b.box[2] - b.box[0], b.box[3] - b.box[1]) / 2, r = random(b.seed * 7919 + bi), H = b.h;
    const style = b.mine ? (H > 24 ? S.stone : look.brick > r() ? S.brick : S.stucco) : H >= 44 ? (r() < look.glass ? S.glass : r() < .55 ? S.office : S.tan) : H >= 17 ? (r() < look.brick * .8 ? (r() < .6 ? S.brick : S.tan) : r() < look.stone ? S.stone : r() < .4 ? S.office : r() < .5 ? S.panel : r() < .5 ? S.glass : S.stucco) : (r() < look.brick ? (r() < .78 ? S.brick : S.tan) : r() < look.stucco + .2 ? S.stucco : r() < .5 ? S.stone : S.office), tint = hex(TINT[style][Math.floor(r() * TINT[style].length)]), lip = H > 6.5 && b.low < 1 ? .75 : 0, deep = dist < 58;
    for (let ri = 0; ri < b.rings.length; ri++) {
      const p = b.rings[ri];
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length; let ax = p[i], az = p[i + 1], bx = p[j], bz = p[j + 1]; const L = Math.hypot(bx - ax, bz - az); if (L < .3) continue; let nx = (bz - az) / L, nz = -(bx - ax) / L; const mx = (ax + bx) / 2, mz = (az + bz) / 2, into = inRing(b.rings[0], mx + nx * .12, mz + nz * .12) && !b.rings.slice(1).some(q => inRing(q, mx + nx * .12, mz + nz * .12)); if (into) { nx = -nx; nz = -nz; }
        // u runs to the right of someone facing the wall
        if ((bx - ax) * nz - (bz - az) * nx < 0) { [ax, bx] = [bx, ax]; [az, bz] = [bz, az]; }
        const other = city.hit(mx + nx * .7, mz + nz * .7, bi), beside = other >= 0 ? city.all[other].h : 0; if (beside >= H - .4) continue;
        const d0 = road(mx + nx * .5, mz + nz * .5), street = !beside && ri === 0 && d0 < 9.5 && (d0 < -1 || road(mx + nx * 3, mz + nz * 3) < d0 - 1.6), trading = street && L > 3.4 && b.low < 1 && (b.mine || trades.some(t => Math.abs(t.x - mx) + Math.abs(t.z - mz) < 30) || way.c !== "c" && dist < 24), base = beside ? 3 : trading ? 1 : street && H > 6 ? 2 : 0, st = beside && !([S.glass, S.office] as number[]).includes(style) ? (r() < .6 ? S.plain : style) : style, y0 = Math.max(b.low, beside ? beside - .8 : 0), at: At = { x: ax, z: az, yaw: Math.atan2(nx, nz) };
        const { bays, floors } = layout(st, L, H, base === 1 || base === 2 ? 1 : 0, b.seed), k = kind(M.wall, b.seed, beside ? 0 : bays, floors), e = dims(L, H), w = st * 4 + base, N: V3 = [nx, 0, nz];
        g.quad([ax, y0, az], [bx, y0, bz], [bx, H, bz], [ax, H, az], k, tint, [0, y0, L, H], e, w, N);
        if (!deep || beside || L < 2.4) continue; const P = (u: number, y: number, z: number): V3 => put(at, u, y, z);
        // the ledges a wall throws its own shade with
        if (st !== S.glass && street) { const big = st === S.brick || st === S.stone, c = st === S.brick ? hex(pick(["#6B5A4C", "#B8AD9A", "#4E4A46", "#8C6A54"])) : tint, up = big ? .55 : .22, out = big ? .5 : .14; g.box(at, L / 2, H - up - .04, out / 2, L + (big ? .3 : 0), up, out, kind(M.matte, 215), c, { under: true }); if (big) { g.box(at, L / 2, H - up - .3, out * .3, L, .22, out * .6, kind(M.matte, 215), c, { under: true }); g.box(at, L / 2, SHOP - .02, .09, L, .2, .24, kind(M.matte, 215), c, { under: true }); if (L < 40) for (let u = .5; u < L; u += .82) g.box(at, u, H - up - .46, .17, .2, .42, .34, kind(M.matte, 215), c); } }
        const bw = (L - .7) / Math.max(1, bays), low = base ? SHOP : .5, fh = (H - low - BAY[st][2]) / Math.max(1, floors);
        if (look.iron && st === S.brick && street && floors >= 2 && floors <= 6 && bays >= 2 && r() < .74) { // iron stairs down the front
          const c0 = Math.min(bays - 2, Math.floor(r() * (bays - 1))), u0 = .35 + bw * c0 + .25, W = bw * 2 - .5, D = 1.05, iron = hex(pick(["#24262A", "#2E3A33", "#5B2E26", "#1E1F22"])), rail = kind(M.rail, 1), grate = kind(M.rail, 2), bar = kind(M.metal, 140);
          for (let f = 0; f < floors; f++) { const y = low + f * fh + .34; g.quad(P(u0, y, D), P(u0 + W, y, D), P(u0 + W, y, .02), P(u0, y, .02), grate, iron, [0, 0, W, D]); g.box(at, u0 + W / 2, y - .07, D, W, .07, .04, bar, iron); for (const [a, q] of [[P(u0, y, D), P(u0 + W, y, D)], [P(u0, y, 0), P(u0, y, D)], [P(u0 + W, y, D), P(u0 + W, y, 0)]] as [V3, V3][]) { const l = Math.hypot(q[0] - a[0], q[2] - a[2]); g.quad(a, q, [q[0], y + .95, q[2]], [a[0], y + .95, a[2]], rail, iron, [0, 0, l, .95]); g.bar([a[0], y + .95, a[2]], [q[0], y + .95, q[2]], .022, .022, 4, bar, iron); }
            if (f + 1 < floors) { const s = f % 2 ? 1 : -1, m = u0 + W / 2, a = P(m - s * W * .34, y, .34), q = P(m + s * W * .3, y + fh, .34), a2 = P(m - s * W * .34, y, .84), q2 = P(m + s * W * .3, y + fh, .84); g.quad(a, a2, q2, q, kind(M.rail, 3), iron, [0, 0, .5, fh * 1.25]); for (const [v, t] of [[a, q], [a2, q2]] as [V3, V3][]) g.bar(v, t, .03, .03, 4, bar, iron); } }
        }
        if (look.rails && (st === S.stone || st === S.stucco) && street && floors > 2 && L < 60) for (const f of st === S.stone ? [1, floors - 1] : [1]) { const y = low + f * fh + .02, W = L - .5, iron = rgb(26, 27, 30); g.box(at, L / 2, y - .14, .34, W, .14, .68, kind(M.matte, 215), tint, { under: true }); g.quad(P(.25, y, .66), P(L - .25, y, .66), P(L - .25, y + .92, .66), P(.25, y + .92, .66), kind(M.rail, 1), iron, [0, 0, W, .92]); g.bar(P(.25, y + .92, .66), P(L - .25, y + .92, .66), .025, .025, 4, metal, iron); }
        if (look.cooler && (st === S.brick || st === S.tan || st === S.stucco) && floors) for (let f = 0; f < floors; f++) for (let q = 0; q < bays; q++) if (r() < look.cooler * .3) { const u = .35 + bw * (q + .5), y = low + f * fh + .82; g.box(at, u, y, .2, .62, .4, .5, kind(M.metal, 170, 2), rgb(206, 204, 196)); }
        if (st === S.tan && floors > 3 && r() < .4) for (let q = 1; q < bays; q += 3) for (let f = 0; f < floors; f++) { const u = .35 + bw * (q + .5), y = low + f * fh + .1; g.box(at, u, y - .16, .62, bw * .92, .16, 1.24, kind(M.matte, 215), rgb(190, 184, 174), { under: true }); g.quad(P(u - bw * .46, y, 1.22), P(u + bw * .46, y, 1.22), P(u + bw * .46, y + 1, 1.22), P(u - bw * .46, y + 1, 1.22), kind(M.rail, 1), black, [0, 0, bw * .92, 1]); }
        // the shops
        if (base === 1) {
          const un = Math.max(1, Math.floor(L / UNIT + .5)), uw = (L - .6) / un;
          for (let q = 0; q < un; q++) {
            const u = .3 + uw * (q + .5), c = P(u, 0, 0), own = Math.hypot(c[0] - shop.x, c[2] - shop.z) < (shop.w + uw) / 2 - .4 && b.mine; const t = trade(c[0], c[2]); if (own) continue; const [bg, ink] = pick(COLORS).split("|"), i2 = cell({ text: t.word, bg, ink }), sg = kind(M.sign, i2, 0), y = 3.28 + r() * .12, ground2 = hex(signs[i2].bg);
            if (r() < .9) g.box(at, u, y, .1, uw - .5, .78, .2, kind(M.metal, 150), ground2, { front: [sg, ground2], under: true });
            const warm = r() < .6; for (let e = -1; e <= 1; e++) { const v = P(u + e * uw * .3, 0, 1.5); lights.push({ x: v[0], y: 2.3, z: v[2], r: warm ? 1 : .8, g: warm ? .74 : .9, b: warm ? .46 : 1, k: .8 }); }
            if (r() < .34) { const col = hex(pick(["#9B2A22", "#1F4E3D", "#23395B", "#C9B48A", "#33363A", "#B4552D"])), aw = uw - .6, a0 = u - aw / 2, a1 = u + aw / 2, out = 1.35, fabric = kind(M.shop, 1, Math.floor(r() * 3)); g.quad(P(a0, 2.72, out), P(a1, 2.72, out), P(a1, 3.26, .06), P(a0, 3.26, .06), fabric, col, [0, 0, aw, 1.45]); g.quad(P(a0, 2.48, out), P(a1, 2.48, out), P(a1, 2.72, out), P(a0, 2.72, out), fabric, col, [0, 0, aw, .24]); for (const e of [a0, a1]) g.quad(P(e, 2.72, .06), P(e, 2.72, out), P(e, 3.26, .06), P(e, 3.26, .06), fabric, col, [0, 0, .4, .4]); }
            if (r() < look.blades + (han ? .3 : 0)) { const h = han ? 1.9 + r() * 1.2 : 1.5 + r() * .7, w2 = .72, y2 = 4.35 + r() * .5, u2 = u + (r() - .5) * uw * .6, [b2, k2] = pick(COLORS).split("|"), i3 = cell({ text: t.tall, bg: b2, ink: k2, tall: true }), b3 = signs[i3].bg, k3 = kind(M.sign, i3, 1), x0 = .22, x1 = x0 + w2, a: V3 = P(u2 - .09, y2, x0), q2: V3 = P(u2 - .09, y2, x1), a2: V3 = P(u2 + .09, y2, x1), q3: V3 = P(u2 + .09, y2, x0), up = (v: V3): V3 => [v[0], v[1] + h, v[2]]; g.quad(a, q2, up(q2), up(a), k3, hex(b3), [0, 0, w2, h], dims(w2, h)); g.quad(a2, q3, up(q3), up(a2), k3, hex(b3), [0, 0, w2, h], dims(w2, h)); g.quad(q2, a2, up(a2), up(q2), metal, hex(b3)); g.quad(up(a), up(q2), up(a2), up(q3), metal, black); g.box(at, u2, y2 + h * .2, .11, .05, .05, .24, metal, black); g.box(at, u2, y2 + h * .8, .11, .05, .05, .24, metal, black); const v = P(u2, 0, .9); lights.push({ x: v[0], y: y2 + h / 2, z: v[2], r: parseInt(b3.slice(1, 3), 16) / 255, g: parseInt(b3.slice(3, 5), 16) / 255, b: parseInt(b3.slice(5, 7), 16) / 255, k: .5 }); }
          }
        }
      }
    }
    // the roof, a little below the top of its walls, and what stands on it
    const T = triangles(b.rings), y = H - lip, rk = kind(M.roof, b.seed), rc = hex(pick(["#8E8C88", "#6B6A68", "#B9B6AF", "#7C7772"])); for (let i = 0; i < T.length; i += 6) for (const q of [0, 4, 2]) g.v([T[i + q], y, T[i + q + 1]], [0, 1, 0], T[i + q], T[i + q + 1], rk, rc);
    if (dist < 150 && b.area > 60 && b.low < 1) {
      const N2 = Math.min(6, 1 + Math.floor(b.area / 190)); for (let i = 0; i < N2; i++) { const x = b.box[0] + (b.box[2] - b.box[0]) * (.2 + r() * .6), z = b.box[1] + (b.box[3] - b.box[1]) * (.2 + r() * .6), w = 1.2 + r() * 2.6, d = 1.2 + r() * 2, yaw = path.yaw[0]; if (![[w, d], [-w, d], [w, -d], [-w, -d]].every(([p, q]) => inRing(b.rings[0], x + p * .8, z + q * .8))) continue; const a: At = { x, z, yaw }, big = i === 0 && H > 12; g.box(a, 0, y, 0, w, big ? 2.7 : .8 + r() * .9, d, big ? kind(M.matte, 220) : kind(M.metal, 160, 2), big ? tint : rgb(168, 170, 170)); }
      if (look.tanks && H > 19 && H < 70 && r() < .55) { const x = cx + (r() - .5) * 5, z = cz + (r() - .5) * 5, wood = kind(M.wood), c = rgb(104, 78, 56); if (inRing(b.rings[0], x + 2, z + 2) && inRing(b.rings[0], x - 2, z - 2)) { for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.bar([x + p, y, z + q], [x + p, y + 3, z + q], .09, .09, 4, metal, black); g.bar([x, y + 3, z], [x, y + 6.2, z], 1.75, 1.68, 16, wood, c); g.bar([x, y + 6.2, z], [x, y + 7.4, z], 1.86, .05, 16, kind(M.matte, 200), rgb(70, 66, 62)); g.quad([x - 1.8, y + 3, z - 1.8], [x + 1.8, y + 3, z - 1.8], [x + 1.8, y + 3, z + 1.8], [x - 1.8, y + 3, z + 1.8], wood, c); } }
    }
    if (++done % 60 === 0) yield;
  }

  // ---- the store itself is built apart (shop.ts); here it only throws its light on the pavement
  { const a = shop, W = a.w; for (let e = -2; e <= 2; e++) { const v = put(a, e * W * .17, 0, 1.2); lights.push({ x: v[0], y: 2.4, z: v[2], r: 1, g: .8, b: .55, k: 2.2 }); } }
  yield;

  // ---- the floor: paint, rails, curbs, tree pits
  const f = new Mesh(), G = (what: number, a = 0) => kind(what, a), paint = (c: V3, ux: number, uz: number, w: number, l: number, what: number, a = 0) => { const sx = -uz * w / 2, sz = ux * w / 2, ex = ux * l / 2, ez = uz * l / 2, y = c[1]; f.quad([c[0] - ex + sx, y, c[2] - ez + sz], [c[0] + ex + sx, y, c[2] + ez + sz], [c[0] + ex - sx, y, c[2] + ez - sz], [c[0] - ex - sx, y, c[2] - ez - sz], G(what, a), 0xffffffff, [0, 0, l, w], 0, 0, [0, 1, 0]); };
  const wide = 900; f.quad([mid.x - wide, 0, mid.z + wide], [mid.x + wide, 0, mid.z + wide], [mid.x + wide, 0, mid.z - wide], [mid.x - wide, 0, mid.z - wide], G(0), 0xffffffff, [0, 0, 1, 1], 0, 0, [0, 1, 0]);
  f.quad([map.x + 1, .14, map.z + size - 1], [map.x + size - 1, .14, map.z + size - 1], [map.x + size - 1, .14, map.z + 1], [map.x + 1, .14, map.z + 1], G(1), 0xffffffff, [0, 0, 1, 1], 0, 0, [0, 1, 0]);
  for (const c of crosses) for (const a of c.arms) {
    const side = c.arms.reduce((m, q) => (Math.abs(q.ux * a.ux + q.uz * a.uz) < .8 ? Math.max(m, q.w.w / 2) : m), 4), D = side + 3.1, W = a.w.w, mx = c.x + a.ux * D, mz = c.z + a.uz * D; if (near(mx, mz) > 190) continue; const q = toLine(a.w.p, mx, mz), px = q.x, pz = q.z;
    for (let u = -W / 2 + .7; u < W / 2 - .4; u += 1.2) paint([px - a.uz * u, .006, pz + a.ux * u], a.ux, a.uz, .56, 3, 2);
    const lanes = a.w.one ? 0 : hand * W / 4; paint([px + a.ux * 2.7 + a.uz * lanes, .006, pz + a.uz * 2.7 - a.ux * lanes], -a.uz, a.ux, .42, a.w.one ? W - 1 : W / 2 - .7, 2);
    if (near(c.x, c.z) < 60 && c.arms.length > 2) { const fx = a.ux, fz = a.uz, yaw = Math.atan2(-fx, -fz), rx = -fz * hand, rz = fx * hand, X = c.x + fx * (side + 1.4) + rx * (W / 2 + .8), Z2 = c.z + fz * (side + 1.4) + rz * (W / 2 + .8), mine = Math.abs(Math.cos(yaw - path.yaw[Math.min(length, Math.max(0, Math.round(length / 2)))])) > .7; if (road(X, Z2) > .3 && city.hit(X, Z2) < 0) copy(set(hand > 0 ? "signal" : "signalL", () => { const m = signal(Math.max(4.4, Math.min(8, W / 2 + .4)), look.yellow); if (hand < 0) for (let i = 0; i < m.n; i++) m.f[i * 9] *= -1; return m; }), X, .14, Z2, yaw, mine ? "#00FF00" : "#FF0000"); }
  }
  for (const w of place.r) if (w.c === "t") for (let i = 0; i + 3 < w.p.length; i += 2) { const dx = w.p[i + 2] - w.p[i], dz = w.p[i + 3] - w.p[i + 1], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, cx = (w.p[i] + w.p[i + 2]) / 2, cz = (w.p[i + 1] + w.p[i + 3]) / 2; if (near(cx, cz) > 260) continue; for (const e of [-.72, .72]) { paint([cx - uz * e, .007, cz + ux * e], ux, uz, .075, l + .1, 3); paint([cx - uz * (e - .1 * Math.sign(e)), .005, cz + ux * (e - .1 * Math.sign(e))], ux, uz, .12, l + .1, 4); } }
  for (const w of place.r) if (w.c === "r") for (let i = 0; i + 3 < w.p.length; i += 2) { // a railway over the street
    const dx = w.p[i + 2] - w.p[i], dz = w.p[i + 3] - w.p[i + 1], l = Math.hypot(dx, dz) || 1, cx = (w.p[i] + w.p[i + 2]) / 2, cz = (w.p[i + 1] + w.p[i + 3]) / 2; if (near(cx, cz) > 200) continue; const a: At = { x: cx, z: cz, yaw: Math.atan2(-dz, dx) }, c = rgb(62, 78, 70), m = kind(M.metal, 170, 3); g.box(a, 0, 5.1, 0, l + .2, .35, 5.4, m, c, { under: true }); for (const e of [-2.7, 2.7]) g.box(a, 0, 4.9, e, l + .2, 1.9, .22, m, c, { under: true }); for (let s = -l / 2 + 6; s < l / 2; s += 14) { const v = put(a, s, 0, 0); if (road(v[0], v[2]) > .6) for (const e of [-2.1, 2.1]) g.box(a, s, 0, e, .5, 5, .5, m, c); } }
  { const N = map.n, k = size / N, D = map.data, at = (i: number, j: number) => D[(j * N + i) * 4]; // the curb: where the road's edge crosses each little square
    for (let j = 1; j < N - 2; j++) for (let i = 1; i < N - 2; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1), s = (a < 0 ? 1 : 0) + (b < 0 ? 1 : 0) + (c < 0 ? 1 : 0) + (d < 0 ? 1 : 0); if (s === 0 || s === 4) continue; const x = map.x + (i + .5) * k, z = map.z + (j + .5) * k; if ((i + j) % 7 === 0 && near(x, z) > 130) { i += 2; continue; } const q: [number, number][] = []; if ((a < 0) !== (b < 0)) q.push([x + k * a / (a - b), z]); if ((b < 0) !== (c < 0)) q.push([x + k, z + k * b / (b - c)]); if ((c < 0) !== (d < 0)) q.push([x + k * d / (d - c), z + k]); if ((d < 0) !== (a < 0)) q.push([x, z + k * a / (a - d)]); for (let m = 0; m + 1 < q.length; m += 2) { let [p0, p1] = [q[m], q[m + 1]]; const gx = b - a + c - d, gz = d - a + c - b, l = Math.hypot(gx, gz) || 1, nn: V3 = [-gx / l, 0, -gz / l]; if ((p1[0] - p0[0]) * nn[2] - (p1[1] - p0[1]) * nn[0] < 0) [p0, p1] = [p1, p0]; f.quad([p0[0], 0, p0[1]], [p1[0], 0, p1[1]], [p1[0], .14, p1[1]], [p0[0], .14, p0[1]], G(5), 0xffffffff, [0, 0, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), .14], 0, 0, nn); } }
  }
  yield;

  // ---- along the curbs: lamps, trees, parked cars
  const big = /^(US|CA|AU|NZ|AE|SA|QA|KW|BH|OM)$/.test(o.cc ?? "US"), motor = (v: number): CarType => (big ? v < .36 ? 0 : v < .82 ? 1 : v < .89 ? 2 : 3 : v < .24 ? 0 : v < .5 ? 1 : v < .6 ? 2 : 3);   // tall cars in America, small ones nearly everywhere else
  const colors = ["#E9EAEC", "#F2F2F0", "#1B1D20", "#2A2D31", "#8D9196", "#B9BDC1", "#5C6166", "#24374F", "#6A2A26", "#A9A497", "#3C4A41", "#D7D9DB"], busy = (x: number, z: number) => Math.hypot(x - shop.x, z - shop.z) < shop.w / 2 + 6, bare = look.bare, mains = place.r.filter(w => "abc".includes(w.c));
  for (const w of mains) { let run = 0; const wr = random(o.seed ^ Math.round(w.p[0] * 10)); for (let i = 0; i + 3 < w.p.length; i += 2) {
    const dx = w.p[i + 2] - w.p[i], dz = w.p[i + 3] - w.p[i + 1], l = Math.hypot(dx, dz) || 1e-6, ux = dx / l, uz = dz / l; const each = (every: number, from: number, f2: (x: number, z: number, d: number) => void, reach: number) => { for (let s = every - ((run + from) % every); s < l; s += every) { const x = w.p[i] + ux * s, z = w.p[i + 1] + uz * s, d = near(x, z); if (d < reach && x > map.x + 4 && z > map.z + 4 && x < map.x + size - 4 && z < map.z + size - 4) f2(x, z, d); } }, h = w.w / 2, yaw = Math.atan2(-ux, -uz);
    for (const e of [1, -1]) { const X = (x: number, o2: number) => x - uz * e * o2, Zz = (z: number, o2: number) => z + ux * e * o2, turnIn = yaw + (e > 0 ? Math.PI / 2 : -Math.PI / 2);
      each(33, e > 0 ? 0 : 16.5, (x, z) => { const a = X(x, h + .75), b = Zz(z, h + .75); if (road(a, b) < .4 || cross(a, b) < 1 || city.hit(a, b) >= 0 || Math.hypot(a - shop.x, b - shop.z) < shop.w / 2 + 5) return; copy(set("lamp", lamp), a, .14, b, turnIn, "#FFFFFF"); const p = 2.05; lights.push({ x: a + uz * e * p, y: 8, z: b - ux * e * p, r: 1, g: .8, b: .56, k: 40 }); }, 210);
      each(8.6, e > 0 ? 3 : 7, (x, z, d) => { const j = (wr() - .5) * 2.4, a = X(x, h + 1.05) + ux * j, b = Zz(z, h + 1.05) + uz * j; if (wr() < .22 || road(a, b) < .7 || cross(a, b) < 3 || city.hit(a, b) >= 0 || city.hit(a - uz * e * 1.6, b + ux * e * 1.6) >= 0 || busy(a, b) || onGround(map, a + uz * e * 1.6, b - ux * e * 1.6, 0) > .6) return; const isPalm = wr() < look.palms && (e !== hand || d > 26), leafy = wr() > bare, v = Math.floor(wr() * 2), far = d > 44, name = isPalm ? "palm" : `${leafy ? "leaf" : "bare"}${far ? "Far" : v}`; copy(set(name, () => (isPalm ? palm(o.seed) : tree(o.seed + v * 77 + (leafy ? 9 : 0), leafy, !far)), isPalm || far ? undefined : () => tree(o.seed + v * 77 + (leafy ? 9 : 0), leafy, true, true)), a, .13, b, wr() * 6.28, "#FFFFFF", wr(), isPalm ? .9 + wr() * .2 : .84 + wr() * .42); paint([a, .147, b], ux, uz, 1.15, 1.5, 6); }, 185);
      if (h > 3.9) each(6.1, e > 0 ? 1 : 4, (x, z, d) => { const a = X(x, h - 1.05), b = Zz(z, h - 1.05); if (wr() < .24 || road(a, b) > -.6 || cross(a, b) < 4 || road(X(x, h + 1.5), Zz(z, h + 1.5)) < .6 || (Math.hypot(a - shop.x, b - shop.z) < 13)) return; if (d > 120 && wr() < .5) return; const t = motor(wr()); copy(d > 90 ? set(`carFar${t}`, () => carFar(t)) : set(`car${t}`, () => car(t), () => carMid(t)), a, 0, b, (w.one ? yaw : e * hand > 0 ? yaw : yaw + Math.PI) + (wr() - .5) * .03, t === 2 ? pick(["#F4F4F2", "#E9EAEC", "#2A2D31"]) : pick(colors)); }, 210);
      each(47, e > 0 ? 11 : 30, (x, z) => { const a = X(x, h + .6), b = Zz(z, h + .6); if (road(a, b) > .3 && cross(a, b) > 1 && city.hit(a, b) < 0) copy(set("hydrant", hydrant), a, .14, b, turnIn); }, 70);
      each(39, e > 0 ? 20 : 5, (x, z) => { const a = X(x, h + 1.7), b = Zz(z, h + 1.7); if (road(a, b) > 1 && cross(a, b) > 3 && city.hit(a, b) < 0 && !busy(a, b)) copy(set("bench", bench), a, .14, b, turnIn + Math.PI); }, 60); }
    run += l;
  } }
    // car parks: the lanes on the map that lead nowhere, with a row of cars either side
  for (const w of place.r) { if (w.c !== "s") continue; for (let i = 0; i + 3 < w.p.length; i += 2) { const dx = w.p[i + 2] - w.p[i], dz = w.p[i + 3] - w.p[i + 1], l = Math.hypot(dx, dz); if (l < 14) continue; const ux = dx / l, uz = dz / l; for (const e of [1, -1]) for (let q = 3; q < l - 2; q += 2.75) { const x = w.p[i] + ux * q - uz * e * 5.3, z = w.p[i + 1] + uz * q + ux * e * 5.3, d = near(x, z); if (d > 150 || rnd() < .42 || road(x, z) < 6 || [[0, 0], [2.6, 0], [-2.6, 0]].some(([a]) => city.hit(x - uz * e * a, z + ux * e * a) >= 0) || onGround(map, x, z, 0) > 39 || green.data[Math.max(0, Math.min(511, Math.floor((z - map.z) / size * 512))) * 512 + Math.max(0, Math.min(511, Math.floor((x - map.x) / size * 512)))]) continue; const t = motor(rnd()); copy(set(`carFar${t}`, () => carFar(t)), x, .13, z, Math.atan2(uz * e, -ux * e) + (rnd() < .5 ? Math.PI : 0) + (rnd() - .5) * .05, pick(colors)); } } }
  for (const [k, x, z] of place.k) { const d = near(x, z); if (d > 80 || road(x, z) < .5 || city.hit(x, z) >= 0) continue; if (KINDS[k] === "bin") copy(set("bin", bin), x, .14, z, rnd() * 6); if (KINDS[k] === "bus" && road(x, z) < 5 && !busy(x, z) && cross(x, z) > 1) { const q = nearest(place.r, x, z); if (q) { const nx = q.at.x - x, nz = q.at.z - z; copy(set("shelter", shelter), x, .14, z, Math.atan2(nx, nz)); lights.push({ x, y: 2.3, z, r: .9, g: .95, b: 1, k: 1.2 }); } } }
  for (const p of place.g) { const b = boxOf(p), N = Math.min(26, Math.floor(Math.abs(ringArea(p)) / 120)); for (let i = 0; i < N; i++) { const x = b[0] + rnd() * (b[2] - b[0]), z = b[1] + rnd() * (b[3] - b[1]), d = near(x, z); if (d > 190 || !inRing(p, x, z) || road(x, z) < 2 || city.hit(x, z) >= 0) continue; const leafy = rnd() > bare, far = d > 40; copy(set(`${leafy ? "leaf" : "bare"}${far ? "Far" : 0}`, () => tree(o.seed + (leafy ? 9 : 0), leafy, !far), far ? undefined : () => tree(o.seed + (leafy ? 9 : 0), leafy, true, true)), x, .1, z, rnd() * 6.28, "#FFFFFF", rnd(), 1.05 + rnd() * .75); } }
  yield;

  // ---- what moves: cars the other way and on the streets she crosses, people on both pavements
  const cars: Lane[] = [], walkers: Lane[] = [], lane = (pts: At[], speed: number, from: number): Lane => { const m = pts.length, L: Lane = { x: new Float32Array(m), z: new Float32Array(m), n: m, loop: 0, speed, from, seed: rnd() }; pts.forEach((p, i) => { L.x[i] = p.x; L.z[i] = p.z; }); L.loop = (m - 1) * 2; return L; };
  if (!way.one) { const pts: At[] = []; for (let s = length + 110; s >= -70; s -= 2) pts.push(along(path, s, -2 * path.lane)); for (let i = 0; i < 6; i++) cars.push(lane(pts, some(7.5, 9.5), (i + rnd() * .5) / 6)); }
  for (const c of crosses) { if (near(c.x, c.z) > 26) continue; for (const w of mains) { const q = toLine(w.p, c.x, c.z); if (q.d > 3) continue; const l = Math.hypot(w.p[q.i + 2] - w.p[q.i], w.p[q.i + 3] - w.p[q.i + 1]) || 1, ux = (w.p[q.i + 2] - w.p[q.i]) / l, uz = (w.p[q.i + 3] - w.p[q.i + 1]) / l, my = path.yaw[Math.max(0, Math.min(length, 0))]; if (Math.abs(ux * -Math.sin(my) + uz * -Math.cos(my)) > .75) continue; for (const e of w.one ? [1] : [1, -1]) { const o2 = w.one ? 0 : hand * w.w / 5, pts: At[] = []; for (let s = -64; s <= 64; s += 2) pts.push({ x: c.x + ux * e * s - uz * e * o2, z: c.z + uz * e * s + ux * e * o2, yaw: 0 }); cars.push(lane(pts, some(7, 9), rnd())); } break; } }
  for (const e of [1, -1]) { // each keeps to a line of their own between the trees and the walls
    const free: number[] = []; for (let s = -30; s <= length + 60; s += 2) { let m = 1.7; for (; m < 5; m += .3) { const p = along(path, s, e * (half + m + .55) - path.lane); if (city.hit(p.x, p.z) >= 0) break; } free.push(Math.max(1.5, m - .3)); }
    const N = Math.min(17, 7 + Math.floor(length / 14)); for (let i = 0; i < N; i++) { const at2 = rnd(), pts: At[] = free.map((_, j) => { let m = 9; for (let q = -3; q <= 3; q++) m = Math.min(m, free[Math.max(0, Math.min(free.length - 1, j + q))]); return along(path, -30 + j * 2, e * (half + 1.5 + Math.max(0, m - 1.5) * at2) - path.lane); }); walkers.push(lane(i % 2 ? pts : pts.reverse(), some(.95, 1.5), (i + rnd()) / N)); } }
  return { path, length, shop, street: place.street, still: g, floor: f, sets, map, env, green, lights, signs, cars, walkers, real: !place.made, look };
}

function shelter(): Mesh { const g = new Mesh(), at: At = { x: 0, z: 0, yaw: 0 }, m = kind(M.metal, 100), c = rgb(70, 74, 78); for (const x of [-1.8, 1.8]) for (const z of [-.6, .6]) g.box(at, x, 0, z, .07, 2.4, .07, m, c); g.box(at, 0, 2.4, 0, 3.9, .09, 1.5, m, c, { under: true }); g.quad([-1.8, .2, -.6], [1.8, .2, -.6], [1.8, 2.3, -.6], [-1.8, 2.3, -.6], kind(M.glass), rgb(120, 134, 138)); g.box(at, 0, .42, -.4, 2.6, .05, .32, m, c); return g; }
