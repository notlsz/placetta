/* npm run test:lit: the sign over the shop on the first screen is built and lit as a real one is (src/site/lit.ts, src/site/sign.ts).

   Why: the founder, 2026-12-26: "Just the sign right now it doesnt look realistic. Make it 100,000x better like its a real sign".
   It had been letters with a glow round them. What makes a sign look real can be measured, so it is, on plain shapes:
     1. it has sides, and they are seen from where the film's camera stood: from below, and from the left or the right of it;
     2. its light falls on the wall behind it, strongest beside the letters and gone a hand's breadth further, shows the wall's
        own seams, and stops before the picture does;
     3. unlit, it is a dull thing that keeps the street's light off the wall;
     4. a brand's colours are kept, black on nothing is lit white, and black beside something lighter stays black;
     5. small letters are built shallower; the same sign is the same at any size of screen; and it is made quickly enough to
        follow a hand that types.
   The pictures made ahead (site/img/sign) are held to the same maker in a real browser by scripts/doors-test.mjs. */
import { BOX, FOOT, MID, ROOM, light, wall, type Shape, type Wall } from "../src/site/lit";
(globalThis as { window?: object }).window ??= {};
const { shine, solid } = await import("../src/site/sign");
let pass = 0, fail = 0; const ok = (c: unknown, m: string, more: unknown = "") => { if (c) pass++; else { fail++; console.log("FAIL " + m + "  -> " + String(more).slice(0, 300)); } };
const WALL = [56, 79, 84];
/** A block on the wall, its middle at x, y (the frame's dots), w by h. */
const block = (x: number, y: number, w: number, h: number, k = 1.6, more: Partial<Shape> = {}): Shape => { const W = Math.round(BOX.w * k), H = Math.round(BOX.h * k), cover = new Uint8ClampedArray(W * H); for (let j = Math.round((y - h / 2 - BOX.y) * k); j < (y + h / 2 - BOX.y) * k; j++) for (let i = Math.round((x - w / 2 - BOX.x) * k); i < (x + w / 2 - BOX.x) * k; i++) cover[j * W + i] = 255; return { w: W, h: H, k, cover, ...more }; };
/** What is seen at a place of the frame, lit or not, over a plain wall or the one given. */
function look(s: Shape, b: Wall | null = null) { const r = light(s, b); return { r, at: (x: number, y: number, on = true) => { const i = Math.round((x - BOX.x) * s.k), j = Math.round((y - BOX.y) * s.k), p = (j * s.w + i) * 4, o = [0, 1, 2].map(n => (b ? b.dot[p + n] : WALL[n]) * (1 - r.off[p + 3] / 255) + r.off[p + n] * r.off[p + 3] / 255); return on ? o.map((v, n) => v * (1 - r.on[p + 3] / 255) + r.on[p + n] * r.on[p + 3] / 255) : o; } }; }
const lum = (c: number[]) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
/** How much of a side is seen beyond a face, going one way from `from` to `to` dots from its middle: the dots that are darker than
 *  the face before them and than the lit wall after them. */
const side = (l: ReturnType<typeof look>, x: number, y: number, dx: number, dy: number, from: number, to: number) => { const v: number[] = []; for (let t = from; t <= to; t += 0.5) v.push(lum(l.at(x + dx * t, y + dy * t))); let n = 0; for (let i = 1; i < v.length - 1; i++) if (v[i] < 0.75 * Math.min(v[0], Math.max(...v.slice(i + 1)))) n++; return n / 2; };

/* 1. sides */
{ const l = look(block(MID.x, MID.y, 160, 66)), down = side(l, MID.x, MID.y, 0, 1, 26, 50), up = side(l, MID.x, MID.y, 0, -1, 26, 50); ok(down >= 1 && down <= 6 && up === 0, "seen from the street, a sign shows its underside and not its top", [down, up]);
  const at = (x: number) => { const m = look(block(x, MID.y, 120, 66)); return [side(m, x, MID.y, -1, 0, 48, 76), side(m, x, MID.y, 1, 0, 48, 76)]; }, [l1, r1] = at(1050), [l2, r2] = at(400); ok(l1 >= 1.5 && r1 === 0, "a sign to the right of the camera shows its left side", [l1, r1]); ok(r2 >= 1 && l2 === 0, "and one to the left of it, its right side", [l2, r2]);
  ok(FOOT[0] > 420 && FOOT[0] < MID.x && FOOT[1] > MID.y + 60, "the camera stands below the sign and a little to its left", FOOT); }
/* 2. light on the wall */
{ const l = look(block(MID.x, MID.y, 160, 66)), y0 = MID.y + 33, v = [6, 10, 16, 24, 34, 46, 60].map(d => lum(l.at(MID.x, y0 + d))); ok(v.every((x, i) => !i || x < v[i - 1] + 0.6), "the light on the wall only fades with the distance", v.map(Math.round)); ok(v[0] > lum(WALL) * 1.6, "it is strong beside the letters", v[0]);
  const c = l.at(MID.x, MID.y), w = l.at(MID.x, y0 + 8); ok(c[0] > 236 && c[1] > 226 && c[2] > 196 && c[0] >= c[1] && c[1] > c[2], "a face is a warm white, not a blank one", c.map(Math.round)); ok(w[0] - WALL[0] > w[2] - WALL[2] + 20, "and what falls on the wall is warmer still", w.map(Math.round));
  const e = l.at(MID.x + 2, MID.y - 36); ok(c[2] - e[2] > 4 && lum(c) > lum(e), "a stroke is dimmer towards its edge", [c, e]);
  const big = light(block(MID.x, MID.y, ROOM.w, ROOM.h), null), W = big.w, H = big.h; let most = 0; for (const a of [big.off, big.on]) { for (let x = 0; x < W; x++) most = Math.max(most, a[x * 4 + 3], a[((H - 1) * W + x) * 4 + 3]); for (let y = 0; y < H; y++) most = Math.max(most, a[y * W * 4 + 3], a[(y * W + W - 1) * 4 + 3]); } ok(most <= 14, "the largest sign's light is gone before the picture ends, so no edge of it shows", most); }
{ // the wall's own seams show through it
  const s = block(MID.x, MID.y, 160, 66), dot = new Uint8ClampedArray(s.w * s.h * 4), at = Math.round((MID.x + 30 - BOX.x) * s.k); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const p = (y * s.w + x) * 4, d = Math.abs(x - at) < 2 ? 0.35 : 1; for (let n = 0; n < 3; n++) dot[p + n] = WALL[n] * d; dot[p + 3] = 255; }
  const l = look(s, wall(dot, s.w, s.h, s.k)), seam = lum(l.at(MID.x + 30, MID.y + 43)), by = lum(l.at(MID.x + 38, MID.y + 43)); ok(seam < by * 0.8 && by > lum(WALL) * 1.3, "a seam in the wall stays a seam in the light", [seam, by]); }
/* 3. unlit */
{ const l = look(block(MID.x, MID.y, 160, 66)), f = lum(l.at(MID.x, MID.y, false)); ok(f < 110 && f > 40 && lum(l.at(MID.x, MID.y)) - f > 120, "unlit, a face is dull", f); ok(lum(l.at(MID.x + 20, MID.y + 42, false)) < lum(WALL) - 6, "and it shades the wall", lum(l.at(MID.x + 20, MID.y + 42, false)));
  const none = light(block(MID.x, MID.y, 0, 0), null); ok(!none.off.some(Boolean) && !none.on.some(Boolean), "with nothing on it the wall is left alone"); }
/* 4. a brand's colours */
{ const dye = (r: number, g: number, b: number) => { const s = block(MID.x, MID.y, 160, 66), ink = new Uint8ClampedArray(s.w * s.h * 4); for (let p = 0; p < s.cover.length; p++) if (s.cover[p]) { ink[p * 4] = r; ink[p * 4 + 1] = g; ink[p * 4 + 2] = b; ink[p * 4 + 3] = 255; } return look({ ...s, ink }); };
  const red = dye(230, 30, 40), c = red.at(MID.x, MID.y), u = red.at(MID.x, MID.y, false); ok(c[0] > 215 && c[1] < 105 && c[2] < 110, "a red sign shines red", c.map(Math.round)); ok(u[0] > u[1] * 1.6 && u[0] < 120, "and is a dark red one unlit", u.map(Math.round)); const film = dye(6, 5, 4).at(MID.x, MID.y); ok(lum(film) < 62, "a part printed black lets no light out", film.map(Math.round)); }
{ // what a picture file becomes: how solid, and in what colour it shines
  const W = 240, H = 160, draw = (ground: number[] | null, ...parts: [(x: number, y: number) => boolean, number[]][]) => { const px = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y * W + x) * 4; let c = ground; for (const [is, of] of parts) if (is(x, y)) c = of; if (c) { px.set(c, p); px[p + 3] = 255; } } const v = solid(px, W, H); return v && { v, out: shine(px, v, W, H), at(x: number, y: number) { const p = (y * W + x) * 4; return [...this.out.slice(p, p + 4)]; } }; };
  const word = (x: number, y: number) => x > 30 && x < 150 && y > 50 && y < 110 && (x % 24 < 12 || y < 62), dot = (x: number, y: number) => Math.hypot(x - 190, y - 95) < 16, disc = (r: number) => (x: number, y: number) => Math.hypot(x - 120, y - 80) < r, bar = (x: number, y: number) => x > 95 && x < 145 && y > 72 && y < 88, WHITE = [255, 255, 255], BLACK = [16, 16, 18], RED = [196, 30, 45];
  const white = (c: number[]) => c[3] > 200 && c[0] > 225 && c[2] > 170, red = (c: number[]) => c[3] > 200 && c[0] > 190 && c[1] < 90 && c[2] < 110, dark = (c: number[]) => c[3] > 200 && Math.max(c[0], c[1], c[2]) < 90, gone = (c: number[]) => c[3] < 20;
  const a = draw(WHITE, [word, BLACK], [dot, RED])!; ok(white(a.at(54, 80)) && red(a.at(190, 95)) && gone(a.at(4, 4)), "a black word with a red dot, on white: lit white, and its dot red", [a.at(54, 80), a.at(190, 95)]);
  const b = draw(null, [disc(70), BLACK], [disc(58), RED], [bar, WHITE])!; ok(dark(b.at(120, 16)) && red(b.at(120, 40)) && white(b.at(120, 80)), "a black ring round a red disc with white letters, on nothing: each stays itself", [b.at(120, 16), b.at(120, 40), b.at(120, 80)]);
  const c = draw(null, [disc(70), WHITE], [bar, BLACK])!; ok(white(c.at(120, 40)) && dark(c.at(120, 80)), "black letters on a white plate stay black, as printed film does", [c.at(120, 40), c.at(120, 80)]);
  const d = draw(null, [word, BLACK])!; ok(white(d.at(54, 80)), "black letters on nothing are lit white: black doesn't shine", d.at(54, 80)); const e = draw([17, 17, 17], [word, [58, 240, 210]])!, m = e.at(54, 80); ok(m[1] > 180 && m[0] < 100, "a colour on black keeps its colour", m);
  const n = draw(null, [word, [28, 61, 90]])!.at(54, 80); ok(n[3] > 200 && Math.max(n[0], n[1], n[2]) > 150, "a dark blue is bright enough to read", n);
  let seed = 7; const noise = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % 256, photo = new Uint8ClampedArray(W * H * 4).map((_, i) => (i % 4 === 3 ? 255 : noise())); ok(solid(photo, W, H) === null, "a photograph is no logo"); ok(solid(new Uint8ClampedArray(W * H * 4), W, H) === null, "nor is an empty picture"); }
/* 5. size and speed */
{ const deep = side(look(block(MID.x, MID.y, 160, 40)), MID.x, MID.y, 0, 1, 14, 34), low = side(look(block(MID.x, MID.y, 160, 40, 1.6, { deep: 0.35 })), MID.x, MID.y, 0, 1, 14, 34); ok(low < deep, "small letters are built shallower", [low, deep]);
  const span = (k: number) => { const l = look(block(MID.x, MID.y, 160, 66, k)); let x0 = 0, x1 = 0; for (let x = MID.x - 120; x < MID.x; x += 0.5) if (lum(l.at(x, MID.y)) > 200) { x0 = x; break; } for (let x = MID.x + 120; x > MID.x; x -= 0.5) if (lum(l.at(x, MID.y)) > 200) { x1 = x; break; } return [x0, x1, lum(l.at(MID.x, MID.y + 44))]; }, a = span(1), b = span(1.6); ok(a.every((v, i) => Math.abs(v - b[i]) < (i < 2 ? 1.6 : 7)), "the same sign on a phone and on a laptop", [a, b].map(x => x.map(Math.round)));
  const took: number[] = [], s = block(MID.x, MID.y, 560, 66); for (let i = 0; i < 7; i++) { const t = performance.now(); light(s, null); took.push(performance.now() - t); } took.sort((x, y) => x - y); ok(took[0] < 200, "it is made while a finger is still on its way to the next key", took.map(Math.round)); console.log(`one sign takes ${Math.round(took[0])} ms here`); }
console.log(`${pass} checks passed, ${fail} failed`); process.exit(fail ? 1 : 0);
