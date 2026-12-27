/* The sign over the shop on the first screen, lit as a real one is (site/landing.js, "The sign"; site/landing.css).

   A real sign of this kind is a set of boxes: a lit acrylic face, metal sides as deep as a hand, and lamps at the back that
   throw light on the wall a hand's breadth behind it. That is what is drawn here, for any name or logo, on the visitor's own
   machine, in the film's own frame (1600 by 900 dots) and from where the film's camera stood:

   - each dot of the picture is followed into the wall. It meets a face, a side, or the wall between and behind them;
   - the light on the wall is what a flat lamp throws on a wall `BACK` dots behind it, laid over that wall's own panels, so
     their seams show through it;
   - where the letters stand in the street's light, they keep it off the wall;
   - it is all added up as light and only then turned into a picture's numbers, as a camera does it.

   The numbers in here aren't taste. They were measured on the same sign built in Blender and photographed by its light
   simulator (scripts/art/lit), and `npm run test:lit` holds what makes it look real. sign.ts hangs names and logos with it;
   both are built by `npm run site:check` into site/sign.js, and no picture, name or logo leaves the browser. */

/** The part of the film's frame that the sign can touch, in its dots, and where the middle of a sign goes. */
export const BOX = { x: 240, y: 110, w: 1060, h: 250 } as const;
export const MID = { x: 769.6, y: 236 } as const;
/** How wide and how tall a sign may be on that wall. */
export const ROOM = { w: 850, h: 116 } as const;
/** What is on the sign: how solid each dot is, for a logo the colour it shines in (sRGB), how deep it is built (1: letters as tall as the wall takes; small ones are shallower), and plain: without the hair of noise that a file has to pay for. */
export type Shape = { w: number; h: number; k: number; cover: Uint8ClampedArray; ink?: Uint8ClampedArray; deep?: number; plain?: boolean };
/** Two pictures to lay on the film, one over the other: the letters as they hang there, and their light. */
export type Sign = { w: number; h: number; k: number; off: Uint8ClampedArray; on: Uint8ClampedArray };

// from a dot of the frame to a dot of the wall as it would be seen from straight in front of it (the camera, scripts/art/lit/camera.py)
const TO = [0.8804727346, -0.03758509429, 48.53790767, -0.01805126846, 0.9246457191, 15.63168186, -7.889459734e-5, -3.079047079e-5];
export const FOOT = [652.6, 392.84]; const FRONT = 0.0221343, BACK = 0.0062429;   // where the camera stands before that wall, and how far a face and a back are pulled towards it
// the light: the backs on the wall, as three round spreads (dots, share), and the colour of each lamp, red as 1
const THROW = [[3.1, 0.237], [8.75, 0.322], [28, 0.075]] as const, LAMP = [3.4, 2.5, 1.42] as const, FACE = [1.26, 1.07, 0.755] as const, BRIGHT = 1.4;
const SIDE = [1, 0.7, 0.42] as const, DULL = [0.07, 0.083, 0.072] as const, SHADE = [0.0028, 0.0034, 0.0032] as const;

const LIN = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; LIN[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
/** The film's camera: straight in the dark, and rolling over to white where it is bright. Light in 4096ths in, the screen's 0 to 1 out. For a file it is sixteen times finer: on a wall this dark a 4096th is a step an eye can't see and a file pays for. */
const FINE = 4096, camera = (fine: number) => { const t = new Float32Array(5 * fine + 1); for (let i = 0; i < t.length; i++) { const x = i / fine, k = 0.62, y = x < k ? x : k + (1 - k) * (1 - Math.exp((k - x) / (1 - k))); t[i] = y <= 0.0031308 ? y * 12.92 : 1.055 * y ** (1 / 2.4) - 0.055; } return t; }, SEEN = camera(FINE);

/** A round blur in place (Young and van Vliet's recursive one: as quick for a wide spread as for a narrow one). */
function spread(a: Float32Array, w: number, h: number, s: number) {
  const q = s >= 2.5 ? 0.98711 * s - 0.9633 : 3.97156 - 4.14554 * Math.sqrt(1 - 0.26891 * Math.max(0.5, s)), b0 = 1.57825 + 2.44413 * q + 1.4281 * q * q + 0.422205 * q ** 3;
  const b1 = (2.44413 * q + 2.85619 * q * q + 1.26661 * q ** 3) / b0, b2 = -(1.4281 * q * q + 1.26661 * q ** 3) / b0, b3 = (0.422205 * q ** 3) / b0, B = 1 - (b1 + b2 + b3);
  const run = (at: number, step: number, n: number) => { let x = 0, y = 0, z = 0; for (let i = 0, p = at; i < n; i++, p += step) { const v = B * a[p] + b1 * x + b2 * y + b3 * z; z = y; y = x; x = v; a[p] = v; } };
  for (let y = 0; y < h; y++) { run(y * w, 1, w); run(y * w + w - 1, -1, w); } for (let x = 0; x < w; x++) { run(x, w, h); run((h - 1) * w + x, -w, h); }
}
/** The wall without a sign: its light, and its own seams and stains with that light taken out. wall: the film's still at BOX, w by h, as a canvas reads it. */
export type Wall = { w: number; h: number; dot: Uint8ClampedArray; grain: Float32Array };
export function wall(dot: Uint8ClampedArray, w: number, h: number, k: number): Wall {
  const g = new Float32Array(w * h); for (let p = 0; p < g.length; p++) g[p] = (LIN[dot[p * 4]] + LIN[dot[p * 4 + 1]] + LIN[dot[p * 4 + 2]]) / 3; const m = g.slice(); spread(m, w, h, 14 * k);
  for (let p = 0; p < g.length; p++) g[p] = Math.min(1.5, Math.max(0.3, g[p] / Math.max(1e-4, m[p]))); return { w, h, dot, grain: g };
}
/** How solid the sign is at a place between its dots. */
function at(cover: Uint8ClampedArray, w: number, h: number, u: number, v: number): number {
  if (u < 0 || v < 0 || u >= w - 1 || v >= h - 1) return 0; const i = u | 0, j = v | 0, p = j * w + i, a0 = cover[p], a1 = cover[p + 1], b0 = cover[p + w], b1 = cover[p + w + 1]; if (a0 === a1 && a0 === b0 && a0 === b1) return a0 / 255;
  const x = u - i, a = a0 + (a1 - a0) * x; return (a + (b0 + (b1 - b0) * x - a) * (v - j)) / 255;
}
/** The sign itself. s: what is on it, seen from straight in front, over BOX; b: the wall behind it, or null for a plain one. */
export function light(s: Shape, b: Wall | null): Sign {
  const { w, h, k, cover, ink } = s, size = Math.min(1, Math.max(0.2, s.deep ?? 1)), pull = Math.max(0.42, size ** 0.8), front = FRONT * pull, back = BACK * pull, off = new Uint8ClampedArray(w * h * 4), on = new Uint8ClampedArray(w * h * 4);
  // the soft part of it is worked out in dots d wide: the shape of the sign, then that shape spread three ways
  const d = Math.max(2, Math.round(k * 2)), lw = Math.ceil(w / d) + 3, lh = Math.ceil(h / d) + 3, foot = new Float32Array(lw * lh), full = d * d * 255; let some = false;
  for (let y = 0; y < h; y++) { const r = (((y / d) | 0) + 1) * lw + 1; for (let x = 0; x < w; x++) { const c = cover[y * w + x]; if (c) { foot[r + ((x / d) | 0)] += c / full; some = true; } } } if (!some) return { w, h, k, off, on };
  const [f1, f2, f3] = THROW.map(([r], n) => { const a = foot.slice(); spread(a, lw, lh, (r * k * (n < 2 ? 0.45 + 0.55 * size : 1)) / d); return a; });
  // the same from where the camera stands: 0 the light on the wall, 1 the shade there, 2 what a lens adds round a bright thing, 3 how far inside a stroke a face is
  const [A, B, C, D, F, G, P, Q] = TO, L = new Float32Array(lw * lh * 4), near = new Uint8Array(lw * lh), reach = Math.ceil((9 * k) / d) + 1; let x0 = lw, x1 = -1, y0 = lh, y1 = -1, p0 = 0, w0 = 0, w1 = 0, w2 = 0, w3 = 0;
  const aim = (u: number, v: number) => { let x = (u + 0.5) / d + 0.5, y = (v + 0.5) / d + 0.5; x = x < 0 ? 0 : x > lw - 1.001 ? lw - 1.001 : x; y = y < 0 ? 0 : y > lh - 1.001 ? lh - 1.001 : y; const i = x | 0, j = y | 0, fx = x - i, fy = y - j; p0 = j * lw + i; w0 = (1 - fx) * (1 - fy); w1 = fx * (1 - fy); w2 = (1 - fx) * fy; w3 = fx * fy; }, low = (a: Float32Array) => a[p0] * w0 + a[p0 + 1] * w1 + a[p0 + lw] * w2 + a[p0 + lw + 1] * w3;
  for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) {
    const X = BOX.x + ((i - 0.5) * d) / k, Y = BOX.y + ((j - 0.5) * d) / k, z = 1 / (P * X + Q * Y + 1), wx = (A * X + B * Y + C) * z, wy = (D * X + F * Y + G) * z, u = (wx - BOX.x) * k - 0.5, v = (wy - BOX.y) * k - 0.5, q = (j * lw + i) * 4;
    aim(u, v); L[q] = THROW[0][1] * low(f1) + THROW[1][1] * low(f2) + THROW[2][1] * low(f3); const touch = low(foot) > 0; aim(u - 5 * k, v + 2.5 * k); L[q + 1] = 1.1 * low(f2) + 0.85 * low(f3); aim(u + (FOOT[0] - wx) * k * front, v + (FOOT[1] - wy) * k * front); const f = low(f1); L[q + 2] = 0.05 * f + 0.035 * low(f2) + 0.03 * low(f3); L[q + 3] = f;
    if (L[q] > 0.0005 || L[q + 1] > 0.005) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
    if (touch) for (let n = Math.max(0, j - reach); n <= Math.min(lh - 1, j + reach); n++) near.fill(1, n * lw + Math.max(0, i - reach), n * lw + Math.min(lw, i + reach + 1));
  }
  // from those wide dots to the picture's own, smoothly (a cubic spline): which four they are, and how much of each
  const four = (n: number, last: number) => { const at = new Int32Array(n), of = new Float32Array(n * 4); for (let x = 0; x < n; x++) { const c = (x + 0.5) / d + 0.5, i = Math.floor(c), t = c - i, r = 1 - t; at[x] = Math.min(last - 4, Math.max(0, i - 1)); of[x * 4] = (r * r * r) / 6; of[x * 4 + 1] = (3 * t * t * t - 6 * t * t + 4) / 6; of[x * 4 + 2] = (3 * r * r * r - 6 * r * r + 4) / 6; of[x * 4 + 3] = (t * t * t) / 6; } return { at, of }; }, across = four(w, lw), down = four(h, lh), xi = across.at, xf = across.of, row = new Float32Array(lw * 4);
  const X0 = Math.max(0, (x0 - 2) * d), X1 = Math.min(w, (x1 + 1) * d), Y0 = Math.max(0, (y0 - 2) * d), Y1 = Math.min(h, (y1 + 1) * d), lamp = new Float32Array(w * 3); for (let x = 0; x < w; x++) { const X = BOX.x + (x + 0.5) / k, c = 0.03 * Math.cos(X * 0.57); lamp[x * 3] = c * Math.cos(X * 0.09); lamp[x * 3 + 1] = c * Math.sin(X * 0.09); }
  const { dot, grain } = b ?? plain(w, h); each({ w, h, k, d, lw, X0, X1, Y0, Y1, front, back, plain: !!s.plain }, cover, ink ?? null, dot, grain, L, near, xi, xf, down.at, down.of, lamp, row, s.plain ? camera(FINE * 16) : SEEN, s.plain ? FINE * 16 : FINE, off, on);
  return { w, h, k, off, on };
}
type Size = { w: number; h: number; k: number; d: number; lw: number; X0: number; X1: number; Y0: number; Y1: number; front: number; back: number; plain: boolean };
/** Dot by dot over the picture. It stands by itself, with all it reads handed to it, because that is what makes it quick enough to follow a typing hand. */
function each(z0: Size, cover: Uint8ClampedArray, ink: Uint8ClampedArray | null, dot: Uint8ClampedArray, grain: Float32Array, L: Float32Array, near: Uint8Array, xi: Int32Array, xf: Float32Array, yi: Int32Array, yf: Float32Array, lamp: Float32Array, row: Float32Array, seen: Float32Array, fine: number, off: Uint8ClampedArray, on: Uint8ClampedArray) {
  const { w, h, k, d, lw, X0, X1, Y0, Y1, front, back, plain } = z0, [A, B, C, D, F, G, P, Q] = TO, FX = FOOT[0], FY = FOOT[1], TOP = seen.length - 1;
  for (let y = Y0; y < Y1; y++) {
    const Y = BOX.y + (y + 0.5) / k, j = yi[y] * lw * 4, v0 = yf[y * 4], v1 = yf[y * 4 + 1], v2 = yf[y * 4 + 2], v3 = yf[y * 4 + 3], nj = (((y / d) | 0) + 1) * lw + 1, wide = lw * 4, lc = Math.cos(Y * 0.6), ls = Math.sin(Y * 0.6); for (let i = 0; i < wide; i++) row[i] = L[j + i] * v0 + L[j + wide + i] * v1 + L[j + 2 * wide + i] * v2 + L[j + 3 * wide + i] * v3;
    for (let x = X0; x < X1; x++) {
      const i = xi[x] * 4, c0 = xf[x * 4], c1 = xf[x * 4 + 1], c2 = xf[x * 4 + 2], c3 = xf[x * 4 + 3], e = row[i] * c0 + row[i + 4] * c1 + row[i + 8] * c2 + row[i + 12] * c3, sh = row[i + 1] * c0 + row[i + 5] * c1 + row[i + 9] * c2 + row[i + 13] * c3; if (e < 0.0005 && sh < 0.005) continue;
      const p = y * w + x, o = p * 4, X = BOX.x + (x + 0.5) / k, glare = row[i + 2] * c0 + row[i + 6] * c1 + row[i + 10] * c2 + row[i + 14] * c3, noise = plain ? 0.45 : (((x * 73 + y * 151 + ((x * y) & 63) * 7) & 127) / 127) * 0.9;
      const s0 = dot[o], s1 = dot[o + 1], s2 = dot[o + 2], r0 = s0 / 255, g0 = s1 / 255, b0 = s2 / 255, dim = sh > 0.88 ? 0.12 : 1 - sh, t = e * grain[p]; let face = 0, all = 0, side = 0, c = -1;
      if (near[nj + ((x / d) | 0)]) {   // the way into the wall: the plane of the faces first, then the depth of a letter, a dot at a time
        const z = 1 / (P * X + Q * Y + 1), wx = (A * X + B * Y + C) * z, wy = (D * X + F * Y + G) * z, u = (wx - BOX.x) * k - 0.5, v = (wy - BOX.y) * k - 0.5, du = (FX - wx) * k, dv = (FY - wy) * k, hu = u + du * front, hv = v + dv * front; face = all = at(cover, w, h, hu, hv); if (ink && face > 0) c = (Math.min(h - 1, Math.max(0, Math.round(hv))) * w + Math.min(w - 1, Math.max(0, Math.round(hu)))) * 4;
        if (all < 0.999) { const n = Math.min(24, Math.ceil(Math.sqrt(du * du + dv * dv) * (front - back) * 1.2) + 1), step = (back - front) / n; for (let m = 1; m <= n; m++) { const g = front + step * m, q = at(cover, w, h, u + du * g, v + dv * g); if (q > all) { const t = m / n; side += (q - all) * (0.012 + 0.075 * t * t); all = q; if (q > 0.999) break; } } }
      }
      let ur = LIN[s0] * dim, ug = LIN[s1] * dim, ub = LIN[s2] * dim, nr = 0, ng = 0, nb = 0;   // unlit, and what the lamps add
      if (all === 0) { nr = t * LAMP[0] + glare * 0.82; ng = t * LAMP[1] + glare * 0.64; nb = t * LAMP[2] + glare * 0.34; }
      else {
        const rest = 1 - all, edge = all - face, own = c >= 0, sd = side * (1.6 + e * 3.5), i0 = own ? LIN[ink![c]] : 1, i1 = own ? LIN[ink![c + 1]] : 1, i2 = own ? LIN[ink![c + 2]] : 1, hold = own ? rest : 1, tint = own ? all * 1.1 : 0;
        ur = ur * rest + SHADE[0] * edge + DULL[0] * face * (own ? Math.min(1, 0.05 + i0 * 1.2) : 1); ug = ug * rest + SHADE[1] * edge + DULL[1] * face * (own ? Math.min(1, 0.05 + i1 * 1.2) : 1); ub = ub * rest + SHADE[2] * edge + DULL[2] * face * (own ? Math.min(1, 0.05 + i2 * 1.2) : 1);
        // a face: dimmer towards the edge of a stroke, and a shade brighter in front of each of the lamps, which stand a hand apart
        const f = face * (0.66 + 0.42 * Math.min(1, (row[i + 3] * c0 + row[i + 7] * c1 + row[i + 11] * c2 + row[i + 15] * c3) * 1.08)) * (1 + lamp[x * 3] * lc - lamp[x * 3 + 1] * ls);
        nr = t * rest * LAMP[0] + sd * SIDE[0] + (own ? i0 * BRIGHT : FACE[0]) * f + glare * 0.82 * (hold + tint * i0); ng = t * rest * LAMP[1] + sd * SIDE[1] + (own ? i1 * BRIGHT : FACE[1]) * f + glare * 0.64 * (hold + tint * i1); nb = t * rest * LAMP[2] + sd * SIDE[2] + (own ? i2 * BRIGHT : FACE[2]) * f + glare * 0.34 * (hold + tint * i2);
      }
      const lip = Y - 313.2 + 0.0074 * X; if (lip > -1 && lip < 3) { const g = glare * 26 * Math.exp(-((lip - 0.9) ** 2) / 0.9); nr += g; ng += g * 0.72; nb += g * 0.42; }      // the edge of the canopy under it, where that light ends
      // each layer is the thinnest that turns the one colour into the other: as it hangs there unlit, over the film, and its light, over that
      let n = (ur * fine + 0.5) | 0; const r1 = seen[n < TOP ? n : TOP]; n = (ug * fine + 0.5) | 0; const g1 = seen[n < TOP ? n : TOP]; n = (ub * fine + 0.5) | 0; const b1 = seen[n < TOP ? n : TOP]; let a = all, q = r1 > r0 ? (r1 - r0) / (1.001 - r0) : (r0 - r1) / (r0 + 0.001); if (q > a) a = q; q = g1 > g0 ? (g1 - g0) / (1.001 - g0) : (g0 - g1) / (g0 + 0.001); if (q > a) a = q; q = b1 > b0 ? (b1 - b0) / (1.001 - b0) : (b0 - b1) / (b0 + 0.001); if (q > a) a = q;
      if (a > 0.003) { if (a > 1) a = 1; const m = 255 / a; off[o] = r0 * 255 + (r1 - r0) * m; off[o + 1] = g0 * 255 + (g1 - g0) * m; off[o + 2] = b0 * 255 + (b1 - b0) * m; off[o + 3] = a * 255 + noise; }      // noise: a hair of it, so a long fade has no steps
      n = ((ur + nr) * fine + 0.5) | 0; const r2 = seen[n < TOP ? n : TOP]; n = ((ug + ng) * fine + 0.5) | 0; const g2 = seen[n < TOP ? n : TOP]; n = ((ub + nb) * fine + 0.5) | 0; const b2 = seen[n < TOP ? n : TOP]; a = all; q = r2 > r1 ? (r2 - r1) / (1.001 - r1) : (r1 - r2) / (r1 + 0.001); if (q > a) a = q; q = g2 > g1 ? (g2 - g1) / (1.001 - g1) : (g1 - g2) / (g1 + 0.001); if (q > a) a = q; q = b2 > b1 ? (b2 - b1) / (1.001 - b1) : (b1 - b2) / (b1 + 0.001); if (q > a) a = q;
      if (a > 0.003) { if (a > 1) a = 1; const m = 255 / a; on[o] = r1 * 255 + (r2 - r1) * m; on[o + 1] = g1 * 255 + (g2 - g1) * m; on[o + 2] = b1 * 255 + (b2 - b1) * m; on[o + 3] = a * 255 + noise; }
    }
  }
}
/** A wall of one colour, for when there is no picture of the real one to read. */
function plain(w: number, h: number): Wall { const dot = new Uint8ClampedArray(w * h * 4), grain = new Float32Array(w * h).fill(1); for (let i = 0; i < dot.length; i += 4) { dot[i] = 56; dot[i + 1] = 79; dot[i + 2] = 84; dot[i + 3] = 255; } return { w, h, dot, grain }; }
