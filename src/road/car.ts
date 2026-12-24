/* Cars, from curves: four shapes (a saloon, a tall one, a van, a small one), each one smooth skin laid over its own
   lines, in any fineness. The skin carries how far up from the belt line and how far in from the roof rail each point
   is; the shader paints the rest on it (paint.ts, BODY): glass with a cabin behind it, lamps, doors, trims. No model
   files. Pure (scripts/road-test.ts). Everything heads to -z. */
import { HERE, M, Mesh, cross, kind, rgb, sub, unit, type V3 } from "./mesh.ts";

type Line = [number, number][];
/** Lengths in metres: z runs from the nose (-) to the tail. top is the outline seen from the side, belt where the glass starts, rail and drop where the roof turns down. */
type Lines = { L: number; hw: number; r: number; lo: number; axles: [number, number]; top: Line; belt: Line; rail: Line; drop: Line; /** the foot and the head of the windscreen, then of the rear glass */ glass: [number, number, number, number]; /** the front door's front edge, the pillar, the last door's back edge */ doors: [number, number, number]; /** where the side glass ends at the belt, and how far it leans */ end: [number, number]; /** heights of the front and rear lamps and the rear plate */ lamps: [number, number, number] };
export type CarType = 0 | 1 | 2 | 3;
export const LINES: Lines[] = [
  { L: 4.78, hw: .925, r: .34, lo: .19, axles: [-1.48, 1.4], top: [[-2.39, .62], [-2.2, .735], [-1.9, .825], [-1.47, .9], [-.95, .985], [-.5, 1.215], [-.02, 1.39], [.4, 1.44], [.8, 1.425], [1.08, 1.375], [1.45, 1.225], [1.82, 1.09], [2.1, 1.07], [2.3, 1.05], [2.39, .96]], belt: [[-2.39, .6], [-2.2, .7], [-1.9, .785], [-1.47, .85], [-.9, .905], [0, .93], [.9, .96], [1.5, .985], [2.1, .985], [2.39, .91]], rail: [[-2.39, .5], [-1.9, .62], [-.95, .74], [-.5, .67], [-.02, .605], [.4, .585], [1.08, .59], [1.45, .635], [1.82, .7], [2.39, .64]], drop: [[-2.39, .02], [-.95, .035], [-.5, .06], [-.02, .085], [.4, .09], [1.08, .085], [1.45, .06], [1.82, .03], [2.39, .02]], glass: [-.95, -.02, 1.08, 1.8], doors: [-.86, .2, 1.17], end: [1.44, 1.15], lamps: [.665, .84, .665] },
  { L: 4.72, hw: .955, r: .375, lo: .25, axles: [-1.45, 1.38], top: [[-2.36, .74], [-2.2, .87], [-1.9, .965], [-1.45, 1.025], [-1.02, 1.085], [-.55, 1.35], [-.1, 1.575], [.35, 1.665], [1.05, 1.655], [1.78, 1.6], [2.05, 1.37], [2.24, 1.13], [2.31, 1.05], [2.36, .95]], belt: [[-2.36, .7], [-2.2, .81], [-1.9, .895], [-1.45, .95], [-.9, 1], [0, 1.03], [1, 1.06], [1.8, 1.09], [2.2, 1.07], [2.36, .92]], rail: [[-2.36, .54], [-1.9, .68], [-1.02, .77], [-.55, .71], [-.1, .66], [.35, .645], [1.2, .64], [1.78, .645], [2.05, .7], [2.24, .76], [2.36, .7]], drop: [[-2.36, .02], [-1.02, .035], [-.55, .06], [-.1, .085], [.35, .09], [1.78, .085], [2.05, .055], [2.24, .03], [2.36, .02]], glass: [-1.02, -.1, 1.8, 2.23], doors: [-.9, .22, 1.24], end: [1.98, .55], lamps: [.78, .96, .8] },
  { L: 5.2, hw: 1, r: .35, lo: .24, axles: [-1.7, 1.5], top: [[-2.6, .82], [-2.45, 1], [-2.2, 1.11], [-1.95, 1.2], [-1.5, 1.61], [-1.15, 1.9], [-.8, 2.02], [.3, 2.05], [2.2, 2.03], [2.48, 1.99], [2.56, 1.9], [2.6, 1.72]], belt: [[-2.6, .78], [-2.45, .93], [-2.2, 1.02], [-1.7, 1.08], [-1.2, 1.12], [0, 1.12], [2.3, 1.12], [2.6, 1.1]], rail: [[-2.6, .62], [-1.95, .84], [-1.5, .82], [-1.15, .8], [0, .81], [2.4, .81], [2.6, .78]], drop: [[-2.6, .02], [-1.95, .04], [-1.5, .07], [-1.15, .1], [0, .1], [2.4, .1], [2.6, .08]], glass: [-1.95, -1.15, 9, 9], doors: [-1.62, -.62, .72], end: [-.68, .05], lamps: [.86, 1.12, .7] },
  { L: 4.08, hw: .885, r: .325, lo: .2, axles: [-1.27, 1.29], top: [[-2.04, .68], [-1.9, .81], [-1.6, .9], [-1.27, .95], [-.9, 1.01], [-.42, 1.255], [-.02, 1.42], [.4, 1.485], [1, 1.47], [1.52, 1.4], [1.79, 1.2], [1.93, 1.03], [1.99, .96], [2.04, .86]], belt: [[-2.04, .64], [-1.9, .755], [-1.6, .83], [-1.27, .875], [-.8, .925], [0, .95], [1, .985], [1.6, 1], [1.93, .97], [2.04, .83]], rail: [[-2.04, .48], [-1.6, .62], [-.9, .7], [-.42, .645], [-.02, .6], [.4, .585], [1.2, .585], [1.52, .605], [1.93, .68], [2.04, .62]], drop: [[-2.04, .02], [-.9, .035], [-.42, .06], [-.02, .08], [.4, .085], [1.52, .08], [1.79, .05], [1.93, .03], [2.04, .02]], glass: [-.9, -.02, 1.53, 1.92], doors: [-.8, .24, 1.12], end: [1.5, .7], lamps: [.72, .88, .72] },
];

/** A line through its points that never overshoots them. */
export function through(p: Line): (x: number) => number {
  const d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0])), m = p.map((_, i) => (i === 0 ? d[0] : i === p.length - 1 ? d[i - 1] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])));
  return x => { let i = 0; while (i < p.length - 2 && x > p[i + 1][0]) i++; const h = p[i + 1][0] - p[i][0], t = Math.max(0, Math.min(1, (x - p[i][0]) / h)), a = t * t, b = a * t; return (2 * b - 3 * a + 1) * p[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * p[i + 1][1] + (b - a) * h * m[i + 1]; };
}
const TYRE = rgb(22, 22, 24), WHITE = rgb(255, 255, 255), INK = rgb(12, 12, 13), GAP = .078;
/** How full the body is this far (d) from its end, over D metres: flat in the middle, round at the edge. */
const full = (d: number, D: number, p: number) => { const x = 1 - Math.max(0, Math.min(1, d / D)); return Math.pow(Math.max(0, 1 - Math.pow(x, p)), 1 / p); };

function skin(g: Mesh, l: Lines, t: CarType, fine: boolean) {
  const f = -l.L / 2, b = l.L / 2, R = l.r + GAP, top = through(l.top), belt = through(l.belt), rail = through(l.rail), drop = through(l.drop), zs: number[] = [], ends = fine ? 6 : 3, n = fine ? 8 : 0, step = fine ? .19 : .46;
  for (let i = 0; i <= ends; i++) zs.push(f + .36 * (i / ends) ** 2.1, b - .3 * (i / ends) ** 2.1); for (let z = f + .36 + step; z < b - .3 - step / 2; z += step) if (!n || l.axles.every(a => Math.abs(z - a) > R + step * .3)) zs.push(z);
  if (n) for (const a of l.axles) { for (let i = 0; i <= n; i++) zs.push(a - R * Math.cos(i / n * Math.PI)); zs.push(a - R - .005, a + R + .005); } for (const z of l.glass) if (z < b) zs.push(z);
  zs.sort((x, y) => x - y); const at = zs.filter((z, i) => !i || z - zs[i - 1] > .0035), pick = fine ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [0, 2, 4, 5, 8, 10, 11];
  const rows = at.map(z => {
    const kx = Math.min(full(z - f, .66, 2.8), full(b - z, .44, 3.3)), ky = Math.min(full(z - f, .17, 2.4), full(b - z, .11, 2.6)), w = l.hw * (1 - .02 * Math.abs(z / b) ** 2) * kx; let lo = l.lo + .05 * Math.max(0, Math.abs(z) / b - .8) * 5, in_ = 0;
    if (n) for (const a of l.axles) { const d = Math.abs(z - a); if (d <= R) { lo = l.r + Math.sqrt(Math.max(0, R * R - d * d)); in_ = 1; } }
    const T = top(z), B = Math.min(belt(z), T - .012), xr = Math.min(rail(z) * kx, w * .93), yr = Math.max(B + .004, T - drop(z)), xb = w * .945, H = Math.max(.02, B - lo), lerp = (q: number, r: number, k: number) => q + (r - q) * k;
    const p: [number, number][] = [[w * lerp(.925, .985, in_), lo], [w * lerp(.972, .99, in_), lo + H * .14], [w * .997, lo + H * .42], [w, lo + H * .74], [w * .986, B - H * .07], [xb, B], [lerp(xb, xr, .3) + .012 * kx, lerp(B, yr, .34)], [lerp(xb, xr, .66) + .014 * kx, lerp(B, yr, .7)], [xr, yr], [xr * .9, lerp(yr, T, .5)], [xr * .5, lerp(yr, T, .87)], [0, T]];
    for (const q of p) q[1] = lo + (q[1] - lo) * ky; const arc = [0]; for (let i = 1; i < 12; i++) arc.push(arc[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const side = pick.map(i => ({ p: p[i], up: arc[i] - arc[5], in: arc[8] - arc[i] })); return [...side.map(s => ({ q: [s.p[0], s.p[1], z] as V3, up: s.up, in: s.in })), ...side.slice(0, -1).reverse().map(s => ({ q: [-s.p[0], s.p[1], z] as V3, up: s.up, in: s.in }))];
  });
  const C = rows[0].length, N: V3[][] = rows.map((r, i) => r.map((_, j) => { if (i === 0) return [0, .1, -.995]; if (i === rows.length - 1) return [0, .1, .995]; const n2 = cross(sub(r[Math.min(C - 1, j + 1)].q, r[Math.max(0, j - 1)].q), sub(rows[i + 1][j].q, rows[i - 1][j].q)); return Math.hypot(...n2) < 1e-9 ? [0, 0, z0(i, rows.length)] : unit(n2); })), k = kind(M.body, t);
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < C; j++) for (const [u, v] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const c = rows[i + u][j + v]; g.v(c.q, N[i + u][j + v], c.up, c.in, k, WHITE); }
  // underneath, and over the wheels: dark, and never looked at long
  if (fine) for (let i = 0; i + 1 < rows.length; i++) { const a = rows[i][0].q, c = rows[i + 1][0].q; g.quad([-a[0], a[1], a[2]], [a[0], a[1], a[2]], [c[0], c[1], c[2]], [-c[0], c[1], c[2]], kind(M.matte, 250), INK, [0, 0, 1, 1], 0, 0, [0, -1, 0]); }
}
const z0 = (i: number, n: number) => (i < n / 2 ? -1 : 1);

/** A wheel: the tyre's shoulder and side, and a dished rim the shader cuts its spokes in. */
function wheel(g: Mesh, x: number, r: number, z: number, s: number, n: number) {
  const ring: [number, number, number, number][] = n > 12 ? [[0, -.045, 0, 1], [.6, -.024, -.25, 1], [.668, .004, -.5, 1], [.74, .002, .3, 1], [.87, .012, .2, 1], [.97, -.014, .75, .7], [1, -.055, 1, .1], [1, -.2, 1, 0]] : [[0, -.02, 0, 1], [.68, -.01, 0, 1], [.97, 0, .6, .8], [1, -.06, 1, 0], [1, -.2, 1, 0]];
  const P = (i: number, j: number) => { const [q, o, nr, nx] = ring[i], a = j / n * 2 * Math.PI, c = Math.cos(a), e = Math.sin(a), m = unit([s * nx, e * nr, c * nr]); return { p: [x + s * o, r + e * q * r, z + c * q * r] as V3, n: m, u: c * q, v: e * q }; };
  for (let i = 0; i + 1 < ring.length; i++) { const rim = ring[i + 1][0] < .69, k = rim ? kind(M.metal, 70, 1) : kind(M.tyre), c = rim ? rgb(168, 171, 176) : TYRE; for (let j = 0; j < n; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; for (const e of s > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) g.v(q[e].p, q[e].n, q[e].u, q[e].v, k, c); } }
}
/** A car. Its body takes the color it's given. */
export function car(t: CarType): Mesh {
  const g = new Mesh(), l = LINES[t], belt = through(l.belt); skin(g, l, t, true); for (const s of [-1, 1]) {
    for (const z of l.axles) wheel(g, s * (l.hw - .018), l.r, z, s, 20);
    const z = l.glass[0] + (t === 2 ? .5 : .3), y = belt(z) + .1; g.ball(HERE, s * (l.hw + .085), y, z, [.115, .078, .07], kind(M.body, 9), WHITE, 5); g.bar([s * (l.hw - .07), y - .07, z + .01], [s * (l.hw + .03), y - .03, z], .022, .02, 5, kind(M.matte, 120), INK); g.ball(HERE, s * (l.hw + .087), y + .002, z + .03, [.095, .06, .046], kind(M.glass), rgb(60, 66, 72), 4);
  }
  return g;
}
/** The same car from across the street: fewer corners, the same paint. */
export function carMid(t: CarType): Mesh { const g = new Mesh(), l = LINES[t]; skin(g, l, t, false); for (const s of [-1, 1]) for (const z of l.axles) wheel(g, s * (l.hw + .006), l.r, z, s, 9); return g; }

/** The numbers the shader paints by, from the same lines. */
const list = (name: string, f: (l: Lines) => number) => `const float ${name}[4] = float[4](${LINES.map(l => f(l).toFixed(3)).join(",")});\n`, pair = (name: string, f: (l: Lines) => number[]) => `const vec${f(LINES[0]).length} ${name}[4] = vec${f(LINES[0]).length}[4](${LINES.map(l => `vec${f(l).length}(${f(l).map(v => v.toFixed(3)).join(",")})`).join(",")});\n`;
export const CAR = list("cL", l => l.L / 2) + list("cW", l => l.hw) + list("cR", l => l.r) + list("cLo", l => l.lo) + list("cB", l => through(l.belt)(.2)) + list("cT", l => through(l.top)(.4)) + pair("cAx", l => l.axles) + pair("cGl", l => l.glass) + pair("cDo", l => l.doors) + pair("cEnd", l => l.end) + pair("cLa", l => l.lamps);
