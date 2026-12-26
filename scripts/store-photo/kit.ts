/* What the inside of a store is built with: boxes with eased edges, turned shapes, tubes, cushions and bent sheets, each
   with its own patch of the light picture. The light in the room is worked out once, offline, by a light simulator
   (scripts/store-light/), and kept as a picture; every corner here knows where on that picture it stands. So the shapes
   come from code, the light from physics, and a visitor downloads only the picture. Pure (scripts/road-test.ts). */
import { HERE, Mesh, cross, kind, sub, unit, type At, type V3 } from "./mesh.ts";

/** What things in the room are made of. The room's shader reads the same numbers (indoor.ts); they start past the street's. */
export const S = { paint: 32, floor: 33, oak: 34, stone: 35, tile: 36, steel: 37, iron: 38, brass: 39, cloth: 40, leaf: 41, clay: 42, plastic: 43, screen: 44, glow: 45, paper: 46, soil: 47, food: 48, label: 49, rubber: 50 } as const;
export type Look = { m: number; c: number; /** a second number the paint may use: which picture, how rough */ v?: number };
type Chart = { w: number; h: number; x: number; y: number };
/** How far apart the patches stand on the light picture, so one never bleeds into the next. */
const PAD = 2;
/** Which way a place on something faces when the thing itself is turned. */
export const face = (at: At, n: V3): V3 => { const c = Math.cos(at.yaw), s = Math.sin(at.yaw); return [n[0] * c + n[2] * s, n[1], -n[0] * s + n[2] * c]; };
export const at = (x: number, z: number, yaw = 0, y = 0): At => ({ x, z, yaw, y });
/** Somewhere on something: its own axes to the room's. */
export const on = (a: At, x: number, y: number, z: number): V3 => { const c = Math.cos(a.yaw), s = Math.sin(a.yaw); return [a.x + x * c + z * s, y + (a.y ?? 0), a.z - x * s + z * c]; };

const SIDES: [V3, V3, V3][] = [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]];
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export class Kit {
  /** One mesh a part, so a part can be real while another is still a drawing. */
  parts = new Map<number, { mesh: Mesh; ref: number[] }>(); /** out on the pavement: lit by the day, not by the picture */ outside = false; charts: Chart[] = []; /** a drawing of each part: ax ay az bx by bz */ lines = new Map<number, number[]>(); part = 0; /** drawn after everything solid, and seen through */ clear = new Mesh(); private grain = 0; size: [number, number] = [0, 0];
  private get now() { let p = this.parts.get(this.part); if (!p) this.parts.set(this.part, p = { mesh: new Mesh(), ref: [] }); return p; }
  chart(w: number, h: number, den: number) { if (this.outside) den = .001; this.charts.push({ w: Math.max(1, Math.round(w * den)), h: Math.max(1, Math.round(h * den)), x: 0, y: 0 }); return this.charts.length - 1; }
  private corner(p: V3, n: V3, u: number, v: number, l: Look, ch: number, cu: number, cv: number) { const q = this.now; q.mesh.v(p, n, u, v, kind(l.m, this.part, l.v ?? 0, this.outside ? 1 : 0), l.c); q.ref.push(ch, cu, cv); }
  line(a: V3, b: V3) { let l = this.lines.get(this.part); if (!l) this.lines.set(this.part, l = []); l.push(...a, ...b); }
  /** Another stretch of the same material: no two boards show the same grain. */
  private fresh() { this.grain = (this.grain * 1.61803 + .377) % 1; return this.grain * 7; }

  /** A box standing on y0 with its edges eased, the way anything made is. skip: sides nobody sees (0 front, 1 back, 2 right, 3 left, 4 top, 5 under). */
  box(a: At, cx: number, y0: number, cz: number, w: number, h: number, d: number, l: Look, o: { r?: number; den?: number; skip?: number[]; quiet?: boolean; tilt?: number } = {}) {
    const H: V3 = [w / 2, h / 2, d / 2], r = Math.min(o.r ?? .004, H[0] * .98, H[1] * .98, H[2] * .98), den = o.den ?? 40, g = this.fresh(), ct = Math.cos(o.tilt ?? 0), st = Math.sin(o.tilt ?? 0);
    const spin = (p: V3): V3 => [p[0], p[1] * ct - p[2] * st, p[1] * st + p[2] * ct], P = (p: V3) => { const q = spin(p); return on(a, cx + q[0], y0 + H[1] + q[1], cz + q[2]); }, F = (n: V3) => face(a, spin(n)), half = (v: V3) => Math.abs(v[0]) * H[0] + Math.abs(v[1]) * H[1] + Math.abs(v[2]) * H[2];
    const edge = new Map<string, number>(), key = (n: V3, m: V3) => [n, m].map(x => x.join()).sort().join("|");
    SIDES.forEach(([n, u, v], i) => {
      if (o.skip?.includes(i)) return; const hu = half(u), hv = half(v), hn = half(n), ch = this.chart(hu * 2, hv * 2, den), C = (su: number, sv: number, ru = r, rv = r, rn = 0): V3 => add(add([n[0] * (hn - rn), n[1] * (hn - rn), n[2] * (hn - rn)], u, su * (hu - ru)), v, sv * (hv - rv));
      const tall = hv > hu * 1.02, put = (p: V3, m: V3, su: number, sv: number) => this.corner(P(p), F(m), (tall ? sv * hv : su * hu) + g, (tall ? su * hu : sv * hv) + g * 3, l, ch, (su + 1) / 2, (sv + 1) / 2), ku = 1 - r / hu, kv = 1 - r / hv;
      for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) put(C(su, sv), n, su * ku, sv * kv);
      if (r < .0008) return;
      // the eased edge to each neighbour, once; its light is this side's
      for (const [m, along, s] of [[u, v, 1], [u, v, -1], [v, u, 1], [v, u, -1]] as [V3, V3, number][]) {
        const q: V3 = [m[0] * s, m[1] * s, m[2] * s], k = key(n, q); if (edge.has(k)) continue; edge.set(k, 1); const isU = m === u, A = (e: number): [V3, number, number] => isU ? [C(s, e), s * ku, e * kv] : [C(e, s), e * ku, s * kv], B = (e: number): [V3, number, number] => isU ? [C(s, e, 0, r, r), s, e * kv] : [C(e, s, r, 0, r), e * ku, s];
        const [a0, b0] = [A(-1), B(-1)], [a1, b1] = [A(1), B(1)], out = dot(cross(sub(a1[0], a0[0]), sub(b0[0], a0[0])), add(n, q)) > 0, tri: [[V3, number, number], V3][] = out ? [[a0, n], [a1, n], [b1, q], [a0, n], [b1, q], [b0, q]] : [[a0, n], [b1, q], [a1, n], [a0, n], [b0, q], [b1, q]];
        for (const [[p, x, y], m2] of tri) put(p, m2, x, y); void along;
      }
      if (i < 2) for (const su of [-1, 1]) for (const sv of [-1, 1]) { const x: V3 = [u[0] * su, u[1] * su, u[2] * su], y: V3 = [v[0] * sv, v[1] * sv, v[2] * sv], p0 = C(su, sv), p1 = C(su, sv, 0, r, r), p2 = C(su, sv, r, 0, r), out = dot(cross(sub(p1, p0), sub(p2, p0)), add(add(n, x), y)) > 0; for (const [p, m] of (out ? [[p0, n], [p1, x], [p2, y]] : [[p0, n], [p2, y], [p1, x]]) as [V3, V3][]) put(p, m, su, sv); }
    });
    if (!o.quiet) { const c = (x: number, y: number, z: number) => P([x * (H[0] - r * .3), y * (H[1] - r * .3), z * (H[2] - r * .3)]); for (const s of [-1, 1]) for (const e of [-1, 1]) { this.line(c(-1, s, e), c(1, s, e)); this.line(c(s, -1, e), c(s, 1, e)); this.line(c(s, e, -1), c(s, e, 1)); } }
  }

  /** A flat piece with four corners, counter-clockwise from the side it's seen from. uv: the metres its paint is laid by, or a picture's 0 to 1. */
  flat(q: [V3, V3, V3, V3], l: Look, o: { den?: number; uv?: [number, number, number, number]; quiet?: boolean } = {}) {
    const w = Math.hypot(...sub(q[1], q[0])), h = Math.hypot(...sub(q[3], q[0])), ch = this.chart(w, h, o.den ?? 40), n = unit(cross(sub(q[1], q[0]), sub(q[2], q[0]))), [u0, v0, u1, v1] = o.uv ?? [0, 0, w, h];
    for (const [i, x, y] of [[0, 0, 0], [1, 1, 0], [2, 1, 1], [0, 0, 0], [2, 1, 1], [3, 0, 1]]) this.corner(q[i], n, u0 + (u1 - u0) * x, v0 + (v1 - v0) * y, l, ch, x, y);
    if (!o.quiet) for (let i = 0; i < 4; i++) this.line(q[i], q[(i + 1) % 4]);
  }

  /** A turned shape: a line of [radius, height] spun round. Where the line bends hard, so does the light on it. */
  turned(a: At, x: number, z: number, prof: [number, number][], n: number, l: Look, o: { den?: number; quiet?: boolean; arc?: number } = {}) {
    let len = 0; const L = prof.map((p, i) => (len += i ? Math.hypot(p[0] - prof[i - 1][0], p[1] - prof[i - 1][1]) : 0)), big = Math.max(...prof.map(p => p[0])), arc = o.arc ?? 2 * Math.PI, ch = this.chart(arc * big, len, o.den ?? 40), g = this.fresh();
    const nor = (i: number): [number, number] => { const d = Math.hypot(prof[i + 1][0] - prof[i][0], prof[i + 1][1] - prof[i][1]) || 1; return [(prof[i + 1][1] - prof[i][1]) / d, -(prof[i + 1][0] - prof[i][0]) / d]; }, bent = (i: number) => { const p = nor(i - 1), q = nor(i); return p[0] * q[0] + p[1] * q[1] < .82; };
    const N = (i: number, end: 0 | 1): [number, number] => { const j = i + end, own = nor(i); if (j === 0 || j === prof.length - 1 || bent(j)) return own; const other = nor(end ? i + 1 : i - 1), s: [number, number] = [own[0] + other[0], own[1] + other[1]], d = Math.hypot(...s) || 1; return [s[0] / d, s[1] / d]; };
    for (let i = 0; i + 1 < prof.length; i++) { const R = Math.max(prof[i][0], prof[i + 1][0]), flat = Math.abs(prof[i][1] - prof[i + 1][1]) < .12 * Math.abs(prof[i][0] - prof[i + 1][0]) + 1e-6 && R > .05 && !o.arc ? this.chart(2 * R, 2 * R, o.den ?? 40) : -1;   // a flat or slightly dished round top is one disc, lit and cut as one
      for (let j = 0; j < n; j++) for (const [e, f] of [[0, 0], [1, 1], [0, 1], [0, 0], [1, 0], [1, 1]] as [0 | 1, 0 | 1][]) { const p = prof[i + e], m = N(i, e), t = (j + f) / n * arc, c = Math.cos(t), s = Math.sin(t); if (p[0] < 1e-6 && prof[i + 1 - e][0] < 1e-6) continue; if (flat >= 0) { this.corner(on(a, x + c * p[0], p[1], z + s * p[0]), face(a, [c * m[0], m[1], s * m[0]]), c * p[0] + g, s * p[0] + g, l, flat, .5 + c * p[0] / (2 * R), .5 + s * p[0] / (2 * R)); continue; } this.corner(on(a, x + c * p[0], p[1], z + s * p[0]), face(a, [c * m[0], m[1], s * m[0]]), L[i + e] + g, (j + f) / n * arc * big + g * 3, l, ch, (j + f) / n, L[i + e] / (len || 1)); } }
    if (!o.quiet) prof.forEach((p, i) => { if (p[0] < .012 || !(i === 0 || i === prof.length - 1 || bent(i))) return; for (let j = 0; j < 20; j++) { const q = (k: number): V3 => on(a, x + Math.cos(k / 20 * arc) * p[0], p[1], z + Math.sin(k / 20 * arc) * p[0]); this.line(q(j), q(j + 1)); } });
  }

  /** A round bar along points, thinner or thicker as it goes. */
  tube(path: V3[], r: number | number[], n: number, l: Look, o: { den?: number; quiet?: boolean } = {}) {
    const R = (i: number) => (typeof r === "number" ? r : r[Math.min(i, r.length - 1)]), T = path.map((_, i) => unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]))); let len = 0; const L = path.map((p, i) => (len += i ? Math.hypot(...sub(p, path[i - 1])) : 0)), ch = this.chart(len, Math.max(.03, 2 * Math.PI * R(0)), o.den ?? 28), g = this.fresh();
    let x = unit(cross(T[0], Math.abs(T[0][1]) > .9 ? [1, 0, 0] : [0, 1, 0])); const X = T.map(t => { x = unit(add(x, t, -dot(x, t))); return x; }), Y = T.map((t, i) => cross(t, X[i])), nn = (i: number, j: number): V3 => { const w = j / n * 2 * Math.PI; return add([X[i][0] * Math.cos(w), X[i][1] * Math.cos(w), X[i][2] * Math.cos(w)], Y[i], Math.sin(w)); };
    for (let i = 0; i + 1 < path.length; i++) for (let j = 0; j < n; j++) for (const [e, f] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const m = nn(i + e, j + f); this.corner(add(path[i + e], m, R(i + e)), m, L[i + e] + g, (j + f) / n * 2 * Math.PI * R(0) + g, l, ch, L[i + e] / (len || 1), (j + f) / n); }
    for (const [i, s] of [[0, -1], [path.length - 1, 1]] as const) for (let j = 0; j < n; j++) { const t: V3 = [T[i][0] * s, T[i][1] * s, T[i][2] * s], p = add(path[i], nn(i, j), R(i)), q = add(path[i], nn(i, j + 1), R(i)); for (const v of s > 0 ? [path[i], p, q] : [path[i], q, p]) this.corner(v, t, 0, 0, l, ch, s > 0 ? 1 : 0, .5); }
    if (!o.quiet) for (let i = 0; i + 1 < path.length; i++) this.line(path[i], path[i + 1]);
  }

  /** A soft block: a rounded outline, w by d, h high, its upper and lower edges rolled by re. Cushions, seats, trays, screens. */
  soft(a: At, cx: number, y0: number, cz: number, w: number, h: number, d: number, rc: number, re: number, l: Look, o: { den?: number; tilt?: number; crown?: number; quiet?: boolean; fine?: number } = {}) {
    const m = o.fine ?? 6, r = Math.min(rc, w / 2, d / 2), e = Math.min(re, h / 2, r), out: [number, number, number, number][] = [], ct = Math.cos(o.tilt ?? 0), st = Math.sin(o.tilt ?? 0), crown = o.crown ?? 0, g = this.fresh(); for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= m; i++) { const t = (a0 + i / m) * Math.PI / 2; out.push([sx * (w / 2 - r), sz * (d / 2 - r), Math.cos(t), Math.sin(t)]); }
    const K = 4, rows: { y: number; k: number; ny: number; nr: number }[] = []; for (let i = 0; i <= K; i++) { const t = i / K * Math.PI / 2; rows.push({ y: e - Math.cos(t) * e, k: -e + Math.sin(t) * e, ny: -Math.cos(t), nr: Math.sin(t) }); } for (let i = 0; i <= K; i++) { const t = i / K * Math.PI / 2; rows.push({ y: h - e + Math.sin(t) * e, k: -e + Math.cos(t) * e, ny: Math.sin(t), nr: Math.cos(t) }); }
    const B = out.length, spin = (p: V3): V3 => { const y = p[1] - h / 2; return [p[0], h / 2 + y * ct - p[2] * st, y * st + p[2] * ct]; }, P = (x: number, y: number, z: number) => { const q = spin([x, y, z]); return on(a, cx + q[0], y0 + q[1], cz + q[2]); }, F = (v: V3): V3 => face(a, [v[0], v[1] * ct - v[2] * st, v[1] * st + v[2] * ct]), rim = 2 * (w + d), side = this.chart(rim, h, o.den ?? 40), top = this.chart(w, d, o.den ?? 40), under = this.chart(w, d, (o.den ?? 40) * .4), up = (x: number, z: number) => crown * Math.max(0, 1 - (2 * x / w) ** 2) * Math.max(0, 1 - (2 * z / d) ** 2);
    const at2 = (i: number, j: number) => { const [x, z, c, s] = out[j % B], q = rows[i]; return { p: P(x + c * (r + q.k), q.y, z + s * (r + q.k)), n: F(unit([c * q.nr, q.ny, s * q.nr])) }; };
    for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j < B; j++) for (const [x, y] of [[0, 0], [1, 1], [0, 1], [0, 0], [1, 0], [1, 1]]) { const q = at2(i + x, j + y); this.corner(q.p, q.n, (j + y) / B * rim + g, rows[i + x].y + g, l, side, (j + y) / B, rows[i + x].y / h); }
    // the top, a few rings to its middle, so a cushion can swell
    const R = crown ? 4 : 1; for (const s of [1, -1]) for (let q = 0; q < (s > 0 ? R : 1); q++) for (let j = 0; j < B; j++) { const ring = (k: number, jj: number) => { const [x, z, c, sn] = out[jj % B], f = 1 - k / (s > 0 ? R : 1), X = (x + c * (r - e)) * f, Z = (z + sn * (r - e)) * f; const y = s > 0 ? h + up(X, Z) : 0; return { p: P(X, y, Z), n: F(s > 0 && crown ? unit([crown * 8 * X / (w * w), 1, crown * 8 * Z / (d * d)]) : [0, s, 0]), X, Z }; }, q0 = ring(q, j), q1 = ring(q, j + 1), q2 = ring(q + 1, j + 1), q3 = ring(q + 1, j); for (const v of s > 0 ? [q0, q2, q1, q0, q3, q2] : [q0, q1, q2, q0, q2, q3]) this.corner(v.p, v.n, v.X + g, v.Z + g, l, s > 0 ? top : under, v.X / w + .5, v.Z / d + .5); }
    if (!o.quiet) for (const i of [K - 1, rows.length - 2]) for (let j = 0; j < B; j++) this.line(at2(i, j).p, at2(i, j + 1).p);
  }

  /** A bent sheet: a point for every u and v from 0 to 1. Cloth, leaves, a chair's back. */
  sheet(f: (u: number, v: number) => V3, nu: number, nv: number, w: number, h: number, l: Look, o: { den?: number; quiet?: boolean } = {}) {
    const ch = this.chart(w, h, o.den ?? 32), g = this.fresh(), e = .002, nor = (u: number, v: number): V3 => unit(cross(sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), sub(f(u, Math.min(1, v + e)), f(u, Math.max(0, v - e)))));
    const G = Array.from({ length: nv + 1 }, (_, j) => Array.from({ length: nu + 1 }, (_, i) => ({ p: f(i / nu, j / nv), n: nor(i / nu, j / nv), u: i / nu, v: j / nv })));
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const q = G[j + y][i + x]; this.corner(q.p, q.n, q.u * w + g, q.v * h + g, l, ch, q.u, q.v); }
    if (!o.quiet) { for (let i = 0; i < nu; i++) { this.line(G[0][i].p, G[0][i + 1].p); this.line(G[nv][i].p, G[nv][i + 1].p); } for (let j = 0; j < nv; j++) { this.line(G[j][0].p, G[j + 1][0].p); this.line(G[j][nu].p, G[j + 1][nu].p); } }
  }

  /** Something to see through: glass. It is drawn last and has no light of its own. */
  pane(q: [V3, V3, V3, V3], v = 0) { const n = unit(cross(sub(q[1], q[0]), sub(q[2], q[0]))); this.clear.quad(q[0], q[1], q[2], q[3], kind(0, this.part, v), 0xffffffff, [0, 0, Math.hypot(...sub(q[1], q[0])), Math.hypot(...sub(q[3], q[0]))], 0, 0, n); }
  bowl(a: At, x: number, z: number, prof: [number, number][], n: number, v = 1) { const p = (i: number, j: number) => { const t = j / n * 2 * Math.PI, d = i + 1 < prof.length ? i : i - 1, nx = prof[d + 1][1] - prof[d][1], ny = prof[d][0] - prof[d + 1][0], l = Math.hypot(nx, ny) || 1; return { p: on(a, x + Math.cos(t) * prof[i][0], prof[i][1], z + Math.sin(t) * prof[i][0]), n: face(a, [Math.cos(t) * nx / l, ny / l, Math.sin(t) * nx / l]) }; }; for (let i = 0; i + 1 < prof.length; i++) for (let j = 0; j < n; j++) for (const [e, f] of [[0, 0], [1, 1], [0, 1], [0, 0], [1, 0], [1, 1]]) { const q = p(i + e, j + f); this.clear.v(q.p, q.n, 0, 0, kind(0, this.part, v), 0xffffffff); } }

  /** Every patch gets its place on the light picture, tallest first, each as low as it will go. Whole numbers only, so every browser agrees. */
  pack(width: number) {
    const o = this.charts.map((_, i) => i).sort((a, b) => this.charts[b].h - this.charts[a].h || this.charts[b].w - this.charts[a].w || a - b), U = 4, n = width / U, top = new Int32Array(n), q = new Int32Array(n); let tall = 0;
    for (const i of o) {
      const c = this.charts[i], w = Math.ceil((c.w + PAD * 2) / U); let best = 0, low = Infinity, head = 0, tail = 0;   // the lowest stretch of the skyline it fits on
      for (let x = 0; x < n; x++) { while (tail > head && top[q[tail - 1]] <= top[x]) tail--; q[tail++] = x; if (q[head] <= x - w) head++; if (x >= w - 1 && top[q[head]] < low) { low = top[q[head]]; best = x - w + 1; } }
      c.x = best * U + PAD; c.y = low + PAD; const y = low + c.h + PAD * 2; for (let x = best; x < best + w; x++) top[x] = y; tall = Math.max(tall, y);
    }
    this.size = [width, Math.ceil(tall / U) * U];
    for (const { mesh, ref } of this.parts.values()) for (let i = 0; i < mesh.n; i++) { const c = this.charts[ref[i * 3]]; mesh.u[i * 9 + 8] = (Math.round((c.x + ref[i * 3 + 1] * c.w) * 16) | Math.round((c.y + ref[i * 3 + 2] * c.h) * 16) << 16) >>> 0; }
    return this.size;
  }
  /** What the light was worked out for, in a word: every corner indoors, to a tenth of a millimetre, and its place on the
   *  light picture. Move a chair and it's another word, and the old light is not used for it (light.ts). */
  mark(): string {
    let h = 2166136261; const mix = (x: number) => { h = Math.imul(h ^ (x & 0xffff), 16777619); h = Math.imul(h ^ (x >>> 16), 16777619); };
    for (const [id, { mesh }] of [...this.parts].sort((a, b) => a[0] - b[0])) for (let i = 0; i < mesh.n; i++) { const q = i * 9; if (mesh.u[q + 6] >>> 24) continue; for (let k = 0; k < 3; k++) mix(Math.round(mesh.f[q + k] * 1e4) | 0); mix(mesh.u[q + 8]); if (!i) mix(id); }
    return (h >>> 0).toString(36);
  }
  /** Where the light's color is known: a few points to a patch, for the color of light in a room changes slowly across a
   *  surface. x and y on the light picture, and the triangles between them (scripts/store-light/clean.py counts the same way). */
  tints(): { at: Float32Array; index: Uint16Array; n: number } {
    const at: number[] = [], index: number[] = []; for (const c of this.charts) { const nx = cells(c.w), ny = cells(c.h), first = at.length / 2, edge = (i: number, n: number, from: number, size: number) => from + size * i / n + (i === 0 ? -PAD : i === n ? PAD : 0);
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) at.push(edge(i, nx, c.x, c.w), edge(j, ny, c.y, c.h)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = first + j * (nx + 1) + i; index.push(q, q + 1, q + nx + 2, q, q + nx + 2, q + nx + 1); } }
    return { at: Float32Array.from(at), index: Uint16Array.from(index), n: at.length / 2 };
  }
}
const cells = (n: number) => Math.max(1, Math.ceil(n / 24));
export { HERE, add, mix };
