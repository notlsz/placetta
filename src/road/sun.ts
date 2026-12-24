/* Where the sun stands over a place at a moment (NOAA's low-precision formulas: good to a hundredth of a degree this
   century), as a direction in the street's own axes: x east, y up, z south. Pure (scripts/road-test.ts). */
export function sunAt(lat: number, lon: number, when: Date): { dir: [number, number, number]; alt: number } {
  const d = when.getTime() / 86_400_000 - 10_957.5, r = Math.PI / 180, g = (357.529 + .98560028 * d) * r, q = 280.459 + .98564736 * d, L = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * r, e = (23.439 - 3.6e-7 * d) * r;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L)), gmst = (18.697374558 + 24.06570982441908 * d) % 24, h = (gmst * 15 + lon) * r - ra, la = lat * r;
  const up = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(h), east = -Math.cos(dec) * Math.sin(h), north = Math.sin(dec) * Math.cos(la) - Math.cos(dec) * Math.cos(h) * Math.sin(la);
  return { dir: [east, up, -north], alt: Math.asin(Math.max(-1, Math.min(1, up))) / r };
}

/* The same air as the sky's shader (paint.ts, SKY), for the few numbers everything else is set by: how bright the sun
   and the sky are, and so how long the picture is exposed. */
type C3 = [number, number, number];
const RE = 6360e3, RA = 6420e3, R3: C3 = [5.802e-6, 13.558e-6, 33.1e-6], O3: C3 = [.65e-6, 1.881e-6, .085e-6], ME = 4.44e-6, MS = 3.996e-6;
const dens = (h: number): C3 => { const x = Math.max(0, h); return [Math.exp(-x / 8000), Math.exp(-x / 1200), Math.max(0, 1 - Math.abs(x - 25000) / 15000)]; }, dot = (a: C3, b: C3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const leave = (p: C3, d: C3) => { const b = dot(p, d), h = b * b - (dot(p, p) - RA * RA); return h < 0 ? 0 : -b + Math.sqrt(h); }, hits = (p: C3, d: C3) => { const b = dot(p, d), h = b * b - (dot(p, p) - RE * RE); return h >= 0 && b <= 0; }, thru = (d: C3): C3 => [0, 1, 2].map(i => Math.exp(-(R3[i] * d[0] + ME * d[1] + O3[i] * d[2]))) as C3;
const toSun = (p: C3, s: C3): C3 => { const t = leave(p, s) / 10, a: C3 = [0, 0, 0]; for (let i = 0; i < 10; i++) { const x: C3 = [p[0] + s[0] * (i + .5) * t, p[1] + s[1] * (i + .5) * t, p[2] + s[2] * (i + .5) * t], n = dens(Math.hypot(...x) - RE); for (let k = 0; k < 3; k++) a[k] += n[k] * t; } return thru(a); };
const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function air(d: C3, s: C3): C3 {
  const p: C3 = [0, RE + 120, 0], t = leave(p, d), dt = t / 28, mu = dot(d, s), od: C3 = [0, 0, 0], R: C3 = [0, 0, 0], M: C3 = [0, 0, 0];
  for (let i = 0; i < 28; i++) { const x: C3 = [d[0] * (i + .5) * dt, p[1] + d[1] * (i + .5) * dt, d[2] * (i + .5) * dt], n = dens(Math.hypot(...x) - RE).map(v => v * dt) as C3; for (let k = 0; k < 3; k++) od[k] += n[k] * .5; const lit = !hits(x, s), a = thru(od), b = lit ? toSun(x, s) : null; for (let k = 0; k < 3; k++) { const T = b ? a[k] * b[k] : a[k] * [.05, .052, .075][k] * Math.exp(Math.min(0, s[1] + .05) * 17); R[k] += T * n[0]; if (b) M[k] += T * n[1]; od[k] += n[k] * .5; } }
  const g = .78, pr = .0596831 * (1 + mu * mu), pm = .1193662 * ((1 - g * g) * (1 + mu * mu)) / ((2 + g * g) * (1 + g * g - 2 * g * mu) ** 1.5); return [0, 1, 2].map(k => 20 * (R[k] * R3[k] * (pr + .022) + M[k] * MS * (pm + .02))) as C3;
}
export type Day = { sun: C3; alt: number; night: number; sunC: C3; sky: C3; wall: C3; low: C3; exposure: number };
/** Everything about the light at a place and a moment. After dark the lamps carry it. */
export function dayAt(lat: number, lon: number, when: Date): Day {
  const { dir, alt } = sunAt(lat, lon, when), night = 1 - smooth(-4.5, 3.5, alt), up = smooth(-.012, .03, dir[1]), T = toSun([0, RE + 120, 0], [dir[0], Math.max(dir[1], 0), dir[2]]), mean = T[0] * .3 + T[1] * .59 + T[2] * .11, pale = .42 * (1 - smooth(0, 7, alt)), sunC = T.map((v, k) => (v + (mean * [1.3, 1, .7][k] - v) * pale) * 20 * up) as C3,   // the last red minutes, as an eye sees them and not a meter
    sky: C3 = [0, 0, 0]; let w = 0;
  for (const h of [.18, .42, .7, .94]) for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * Math.PI, r = Math.sqrt(1 - h * h), c = air([Math.cos(a) * r, h, Math.sin(a) * r], dir); for (let k = 0; k < 3; k++) sky[k] += c[k] * h; w += h; } for (let k = 0; k < 3; k++) sky[k] = sky[k] / w + night * [.012, .011, .013][k];
  const E = [0, 1, 2].map(k => sunC[k] * Math.max(0, dir[1]) / Math.PI + sky[k]) as C3, side = [0, 1, 2].map(k => sunC[k] * .16 / Math.PI * 1.3 + sky[k] * .55) as C3, tone: C3 = [.36, .32, .28], lum = E[0] * .3 + E[1] * .59 + E[2] * .11;
  return { sun: dir, alt, night, sunC, sky, wall: [0, 1, 2].map(k => tone[k] * side[k] + night * [.03, .024, .018][k]) as C3, low: E.map((v, k) => v * .13 + night * [.016, .013, .01][k]) as C3, exposure: .98 / (lum + side[1] * .5 + .46 * night) };
}
