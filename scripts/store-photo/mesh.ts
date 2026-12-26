/* Triangles, packed small: 36 bytes a corner (position, normal, metres across and up, what it's made of, its color and
   the size of the wall it's on). And the things a street is full of, made here from numbers: cars, people, trees, lamps,
   signals. No model files and no pictures. Pure (scripts/road-test.ts). paint.ts says what each material looks like. */
export type V3 = [number, number, number];
export const STRIDE = 36;
/** What a surface is made of. The shaders read the same numbers (paint.ts). */
export const M = { matte: 0, wall: 1, roof: 2, paint: 5, glass: 6, light: 7, sign: 8, leaf: 9, bark: 10, metal: 11, body: 12, cloth: 13, tyre: 14, shell: 16, face: 17, rail: 18, shop: 19, wood: 20 } as const;
export const kind = (m: number, a = 0, b = 0, c = 0) => ((m & 255) | (a & 255) << 8 | (b & 255) << 16 | (c & 255) << 24) >>> 0;
export const rgb = (r: number, g: number, b: number, a = 255) => ((r & 255) | (g & 255) << 8 | (b & 255) << 16 | (a & 255) << 24) >>> 0;
export const hex = (h: string) => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16 & 255, n >> 8 & 255, n & 255); };
const size = (l: number, h: number) => ((Math.max(0, Math.min(65535, Math.round(l * 100))) | Math.max(0, Math.min(65535, Math.round(h * 100))) << 16) >>> 0);
const pack = (n: V3, w: number) => ((Math.round(n[0] * 127) & 255) | (Math.round(n[1] * 127) & 255) << 8 | (Math.round(n[2] * 127) & 255) << 16 | (w & 255) << 24) >>> 0;
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Somewhere to stand, turned by yaw: local x along the front, z toward whoever faces it. */
export type At = { x: number; z: number; yaw: number; y?: number };
export const HERE: At = { x: 0, z: 0, yaw: 0 };
export const put = (at: At, x: number, y: number, z: number): V3 => { const c = Math.cos(at.yaw), s = Math.sin(at.yaw); return [at.x + x * c + z * s, y + (at.y ?? 0), at.z - x * s + z * c]; };
const turn = (at: At, n: V3): V3 => { const c = Math.cos(at.yaw), s = Math.sin(at.yaw); return [n[0] * c + n[2] * s, n[1], -n[0] * s + n[2] * c]; };

export class Mesh {
  f = new Float32Array(9 << 12); u = new Uint32Array(this.f.buffer); n = 0;
  v(p: V3, n: V3, u: number, v: number, k: number, c: number, e = 0, w = 0) {
    if ((this.n + 1) * 9 > this.f.length) { const f = new Float32Array(this.f.length * 2); f.set(this.f); this.f = f; this.u = new Uint32Array(f.buffer); }
    const i = this.n++ * 9, f = this.f, q = this.u; f[i] = p[0]; f[i + 1] = p[1]; f[i + 2] = p[2]; q[i + 3] = pack(n, w); f[i + 4] = u; f[i + 5] = v; q[i + 6] = k; q[i + 7] = c; q[i + 8] = e;
  }
  /** Four corners, counter-clockwise from outside; u and v run over it. */
  quad(a: V3, b: V3, c: V3, d: V3, k: number, col: number, uv: [number, number, number, number] = [0, 0, 1, 1], e = 0, w = 0, n = unit(cross(sub(b, a), sub(c, a)))) {
    this.v(a, n, uv[0], uv[1], k, col, e, w); this.v(b, n, uv[2], uv[1], k, col, e, w); this.v(c, n, uv[2], uv[3], k, col, e, w);
    this.v(a, n, uv[0], uv[1], k, col, e, w); this.v(c, n, uv[2], uv[3], k, col, e, w); this.v(d, n, uv[0], uv[3], k, col, e, w);
  }
  /** A box standing on y0, its middle at cx, cz. */
  box(at: At, cx: number, y0: number, cz: number, w: number, h: number, d: number, k: number, col: number, o: { under?: boolean; front?: [number, number] } = {}) {
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, y1 = y0 + h, P = (x: number, y: number, z: number) => put(at, x, y, z);
    this.quad(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), o.front?.[0] ?? k, o.front?.[1] ?? col, [0, 0, w, h], size(w, h));
    this.quad(P(x1, y0, z0), P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0), k, col, [0, 0, w, h], size(w, h));
    this.quad(P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), k, col, [0, 0, d, h], size(d, h));
    this.quad(P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0), k, col, [0, 0, d, h], size(d, h));
    this.quad(P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0), k, col, [0, 0, w, d], size(w, d));
    if (o.under) this.quad(P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), k, col, [0, 0, w, d], size(w, d));
  }
  /** A round bar from one point to another, thinner or thicker at its end. */
  bar(a: V3, b: V3, r0: number, r1: number, sides: number, k: number, col: number, w = 0) {
    const d = unit(sub(b, a)), x = unit(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), y = cross(d, x), l = Math.hypot(...sub(b, a));
    const N = (i: number): V3 => { const t = i / sides * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t); return [x[0] * c + y[0] * s, x[1] * c + y[1] * s, x[2] * c + y[2] * s]; }, P = (o: V3, n: V3, r: number): V3 => [o[0] + n[0] * r, o[1] + n[1] * r, o[2] + n[2] * r];
    for (let i = 0; i < sides; i++) {
      const n = N(i), m = N(i + 1), p = P(a, n, r0), q = P(a, m, r0), s = P(b, m, r1), t = P(b, n, r1), u = i / sides, u1 = (i + 1) / sides;
      this.v(p, n, u, 0, k, col, 0, w); this.v(s, m, u1, l, k, col, 0, w); this.v(q, m, u1, 0, k, col, 0, w); this.v(p, n, u, 0, k, col, 0, w); this.v(t, n, u, l, k, col, 0, w); this.v(s, m, u1, l, k, col, 0, w);
    }
  }
  /** A skin over rows of points, smooth across them. which: another material for some of its faces. */
  loft(rows: V3[][], k: number, col: number, o: { which?: (r: number, c: number) => [number, number] | null; w?: number; flip?: boolean } = {}) {
    const R = rows.length, C = rows[0].length, N: V3[][] = rows.map((row, r) => row.map((_, c) => { const a = rows[Math.max(0, r - 1)][c], b = rows[Math.min(R - 1, r + 1)][c], p = row[Math.max(0, c - 1)], q = row[Math.min(C - 1, c + 1)]; const n = unit(cross(sub(q, p), sub(b, a))); return o.flip ? [-n[0], -n[1], -n[2]] as V3 : n; }));
    for (let r = 0; r + 1 < R; r++) for (let c = 0; c + 1 < C; c++) {
      const [kk, cc] = o.which?.(r, c) ?? [k, col], P = [[r, c], [r, c + 1], [r + 1, c + 1], [r + 1, c]], T = o.flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
      for (const t of T) { const [i, j] = P[t]; this.v(rows[i][j], N[i][j], j / (C - 1), i / (R - 1), kk, cc, 0, o.w ?? 0); }
    }
  }
  ball(at: At, x: number, y: number, z: number, r: V3, k: number, col: number, fine = 8, w = 0) {
    const rows: V3[][] = []; for (let i = 0; i <= fine; i++) { const a = i / fine * Math.PI, row: V3[] = []; for (let j = 0; j <= fine * 2; j++) { const b = j / fine * Math.PI; row.push([Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]); } rows.push(row); }
    const P = (n: V3) => put(at, x + n[0] * r[0], y + n[1] * r[1], z + n[2] * r[2]), Nn = (n: V3) => turn(at, unit([n[0] / r[0], n[1] / r[1], n[2] / r[2]]));
    for (let i = 0; i < fine; i++) for (let j = 0; j < fine * 2; j++) { const a = rows[i][j], b = rows[i][j + 1], c = rows[i + 1][j + 1], d = rows[i + 1][j]; for (const t of [a, b, c, a, c, d]) this.v(P(t), Nn(t), t[0], t[1], k, col, 0, w); }
  }
  get data() { return new Uint8Array(this.f.buffer, 0, this.n * STRIDE); }
}
export const dims = size;

export function random(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const seedOf = (id: string) => { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return h >>> 0; };

// ------------------------------------------------------------------ what stands and moves on a street. Everything heads to -z

const DARK = rgb(22, 23, 25), WHITE = rgb(255, 255, 255);
/** A car seen from far off (car.ts has the rest): a body, a cabin and four dark wheels. */
export function carFar(type: 0 | 1 | 2 | 3): Mesh {
  const g = new Mesh(), tall = type === 1 || type === 2, L = [4.78, 4.72, 5.2, 4.08][type], w = [1.8, 1.86, 1.96, 1.72][type], H = [1.44, 1.67, 2.05, 1.48][type], B = [.9, 1.02, 1.12, .92][type], f = -L / 2, b = L / 2, k = kind(M.body, 9), glass = kind(M.glass), dark = rgb(26, 30, 34), y = B - .06;
  const ring = (z: number, lo: number, hi: number, x: number): V3[] => [[x * .92, lo, z], [x, (lo + hi) / 2, z], [x * .9, hi, z], [0, hi + .03, z], [-x * .9, hi, z], [-x, (lo + hi) / 2, z], [-x * .92, lo, z]]; g.loft([ring(f, .44, B - .24, w * .42), ring(f + .4, .3, B - .12, w * .5), ring(0, .28, B, w * .5), ring(b - .4, .3, B, w * .49), ring(b, .44, B - .16, w * .42)], k, WHITE);
  const z0 = type === 2 ? f + 1.05 : f + 1.3, z1 = type === 2 ? f + 1.9 : f + 2.3, z2 = tall ? b - .6 : type === 3 ? b - .55 : b - 1.35, z3 = tall ? b - .08 : type === 3 ? b - .12 : b - .5, a = w * .43, c = w * .34, P = (x: number, h: number, z: number): V3 => [x, h, z];
  g.quad(P(-c, H, z1), P(c, H, z1), P(a, y, z0), P(-a, y, z0), glass, dark); g.quad(P(c, H, z2), P(-c, H, z2), P(-a, y, z3), P(a, y, z3), glass, dark); g.quad(P(c, H, z1), P(-c, H, z1), P(-c, H, z2), P(c, H, z2), k, WHITE);
  for (const s of [1, -1]) { const q: V3[] = [P(s * a, y, z0), P(s * a, y, z3), P(s * c, H, z2), P(s * c, H, z1)]; g.quad(...(s > 0 ? [q[1], q[0], q[3], q[2]] : q) as [V3, V3, V3, V3], glass, dark); for (const z of [f + .86, b - .86]) g.box(HERE, s * (w / 2 - .1), 0, z, .2, .62, .62, kind(M.tyre), DARK); g.box(HERE, s * w * .33, B - .25, b - .055, .32, .13, .12, kind(M.light, 2), rgb(188, 26, 20)); g.box(HERE, s * w * .3, B - .34, f + .06, .3, .12, .14, kind(M.light, 1), rgb(255, 250, 238)); }
  return g;
}

/** A street tree: its branches grown from the trunk up, and leaves where it keeps them. plain: the same tree, for when it stands across the street, without its twigs. */
export function tree(seed: number, leafy: boolean, fine: boolean, plain = false): Mesh {
  const g = new Mesh(), r = random(seed), tips: V3[] = [], bark = rgb(92, 84, 74);
  const grow = (p: V3, d: V3, len: number, rad: number, n: number) => {
    const q: V3 = [p[0] + d[0] * len, p[1] + d[1] * len, p[2] + d[2] * len], sides = plain ? n < 2 ? 5 : 3 : n === 0 ? 7 : n < 3 ? 5 : 3; if (n < (plain ? 5 : fine ? 7 : 5)) g.bar(p, q, rad, rad * .74, sides, kind(M.bark), bark);
    if (n >= (fine ? 6 : 4)) { tips.push(q); return; }
    const kids = n < 2 ? 3 : r() < .3 ? 3 : 2, spin = r() * 6.28; for (let i = 0; i < kids; i++) { const a = spin + i / kids * 6.28 + (r() - .5) * .9, bend = (n === 0 ? .42 : .5) + (r() - .5) * .3, x = unit(cross(d, Math.abs(d[1]) > .95 ? [1, 0, 0] : [0, 1, 0])), y = cross(d, x), s = Math.sin(bend), c = Math.cos(bend); grow(q, unit([d[0] * c + (x[0] * Math.cos(a) + y[0] * Math.sin(a)) * s, d[1] * c + (x[1] * Math.cos(a) + y[1] * Math.sin(a)) * s + .1, d[2] * c + (x[2] * Math.cos(a) + y[2] * Math.sin(a)) * s]), len * (n === 0 ? .5 : .74 + r() * .12), rad * (kids === 3 ? .6 : .68), n + 1); }
  };
  grow([0, 0, 0], unit([(r() - .5) * .08, 1, (r() - .5) * .08]), 2.7, .13, 0);
  if (leafy) {
    let cx = 0, cy = 0, cz = 0; for (const t of tips) { cx += t[0]; cy += t[1]; cz += t[2]; } const n = tips.length || 1; cx /= n; cy /= n; cz /= n; const every = Math.max(1, Math.floor(n / (fine ? 210 : 90))) * (plain ? 2 : 1);
    tips.forEach((t, i) => { if (i % every) return; const s = (plain ? .86 : fine ? .62 : .95) + r() * .4, a = r() * 6.28, b = (r() - .5) * 1.6, u: V3 = [Math.cos(a) * s, 0, Math.sin(a) * s], v: V3 = [-Math.sin(a) * Math.sin(b) * s, Math.cos(b) * s, Math.cos(a) * Math.sin(b) * s], out = unit([t[0] - cx, (t[1] - cy) * 1.2 + .5, t[2] - cz]), P = (x: number, y: number): V3 => [t[0] + u[0] * x + v[0] * y, t[1] + u[1] * x + v[1] * y, t[2] + u[2] * x + v[2] * y]; g.quad(P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), kind(M.leaf, Math.floor(r() * 255)), WHITE, [0, 0, 1, 1], 0, 0, out); });
  }
  return g;
}
/** A palm: a tall bare trunk and a head of long leaves. */
export function palm(seed: number): Mesh {
  const g = new Mesh(), r = random(seed), H = 9 + r() * 4; let p: V3 = [0, 0, 0]; for (let i = 0; i < 6; i++) { const q: V3 = [(r() - .5) * .1 + p[0], H * (i + 1) / 6, (r() - .5) * .1 + p[2]]; g.bar(p, q, .165 - i * .009, .156 - i * .009, 8, kind(M.bark), rgb(128, 112, 92)); p = q; }
  for (let i = 0; i < 26; i++) { const a = i * 2.4, up = .9 - i / 26 * 1.5, L = 2.3 + r() * .5, rows: V3[][] = []; for (let k = 0; k <= 5; k++) { const t = k / 5, x = L * t, y = p[1] + Math.sin(up) * x - 1.05 * t * t * L * .5, w = .3 * Math.sin(Math.min(1, t * 1.15 + .12) * Math.PI) + .02, c = Math.cos(a), s = Math.sin(a), h = x * Math.cos(up * .8); rows.push([[p[0] + c * h - s * w, y - w * .35, p[2] + s * h + c * w], [p[0] + c * h, y, p[2] + s * h], [p[0] + c * h + s * w, y - w * .35, p[2] + s * h - c * w]]); } g.loft(rows, kind(M.leaf, 255, 1), WHITE); }
  return g;
}
export function lamp(): Mesh {
  const g = new Mesh(), m = kind(M.metal, 120), c = rgb(58, 60, 62); g.bar([0, 0, 0], [0, .5, 0], .15, .11, 10, m, c); g.bar([0, .5, 0], [0, 7.6, 0], .085, .055, 8, m, c); g.bar([0, 7.55, 0], [0, 8.05, -.75], .045, .04, 6, m, c); g.bar([0, 8.05, -.75], [0, 8.16, -1.75], .04, .036, 6, m, c);
  g.box(HERE, 0, 8.08, -2.05, .26, .1, .72, m, c, { under: false }); g.quad([-.11, 8.075, -2.36], [.11, 8.075, -2.36], [.11, 8.075, -1.74], [-.11, 8.075, -1.74], kind(M.light, 3), rgb(255, 214, 160)); return g;
}
/** A traffic signal on its arm, reaching over the road to -x. */
export function signal(reach: number, yellow: boolean): Mesh {
  const g = new Mesh(), m = kind(M.metal, 110), c = yellow ? rgb(64, 66, 66) : rgb(96, 98, 100), house = yellow ? rgb(214, 158, 34) : rgb(28, 30, 32); g.bar([0, 0, 0], [0, 6.2, 0], .12, .08, 8, m, c); g.bar([0, 5.7, 0], [-reach, 6.1, 0], .07, .05, 6, m, c);
  const head = (x: number, y: number) => { g.box(HERE, x, y, .1, .36, 1.06, .26, kind(M.matte, 120), house); for (let i = 0; i < 3; i++) { g.box(HERE, x, y + .72 - i * .33, .3, .26, .03, .18, kind(M.matte, 120), house); g.quad([x - .11, y + .72 - i * .33 - .24, .236], [x + .11, y + .72 - i * .33 - .24, .236], [x + .11, y + .72 - i * .33 - .02, .236], [x - .11, y + .72 - i * .33 - .02, .236], kind(M.light, 4 + i), [rgb(255, 40, 24), rgb(255, 176, 30), rgb(40, 255, 150)][i]); } };
  head(-reach + .1, 5.05); if (reach > 5) head(-reach + 3.2, 5.0); head(.02, 2.6); return g;
}
export function hydrant(): Mesh { const g = new Mesh(), m = kind(M.metal, 90), c = rgb(178, 40, 30); g.bar([0, 0, 0], [0, .08, 0], .19, .19, 10, m, c); g.bar([0, .08, 0], [0, .56, 0], .12, .12, 10, m, c); g.ball(HERE, 0, .56, 0, [.14, .14, .14], m, rgb(196, 196, 190), 5); g.bar([-.2, .42, 0], [.2, .42, 0], .055, .055, 7, m, rgb(196, 196, 190)); g.bar([0, .4, 0], [0, .4, -.22], .075, .075, 7, m, rgb(196, 196, 190)); return g; }
export function bin(): Mesh { const g = new Mesh(), m = kind(M.metal, 110), c = rgb(40, 58, 48); g.bar([0, .05, 0], [0, .86, 0], .27, .31, 12, m, c); g.bar([0, .86, 0], [0, .98, 0], .33, .26, 12, m, c); g.bar([0, .98, 0], [0, 1, 0], .26, .1, 12, m, rgb(20, 22, 22)); return g; }
export function bench(): Mesh { const g = new Mesh(), w = kind(M.wood), c = rgb(122, 82, 50), m = kind(M.metal, 110), d = rgb(40, 42, 44); for (let i = 0; i < 4; i++) g.box(HERE, 0, .42, -.2 + i * .13, 1.7, .035, .1, w, c); for (let i = 0; i < 3; i++) g.box(HERE, 0, .56 + i * .13, .3 + i * .03, 1.7, .09, .03, w, c); for (const x of [-.7, .7]) { g.box(HERE, x, 0, 0, .06, .42, .5, m, d); g.box(HERE, x, .42, .32, .05, .5, .05, m, d); } return g; }
