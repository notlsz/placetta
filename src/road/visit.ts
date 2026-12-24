import { put, type V3 } from "./mesh.ts";
import type { Spot } from "./parts.ts";
import { ROOM } from "./shop.ts";
import type { Town } from "./town.ts";

/* How you are shown round. The first look comes down over the real block to the store's front, goes in at the door and
   stops where the whole room can be seen; after that each license is a short walk to where it lives. The camera is a
   photographer's: eye height, walls upright, one thing sharp. It goes round walls and through doors, never through a
   wall or a counter. Every number is clamped where it is made, so a frame that comes a minute late never throws it off
   (docs/LESSONS.md: animation math is clamped where it is computed; scripts/road-test.ts runs its extremes). */
export const clamp = (x: number, a: number, b: number) => (Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : a);
const soft = (x: number) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); }, ease = (x: number) => { const t = clamp(x, 0, 1); return t * t * t * (t * (6 * t - 15) + 10); };
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], gap = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), unit = (v: V3): V3 => { const l = Math.hypot(...v); return l > 1e-6 ? [v[0] / l, v[1] / l, v[2] / l] : [0, 0, -1]; };

/** Where the eye is: over the block, on the pavement, in the room, in the passage beside the counter, behind the counter, in the kitchen. */
export type Zone = "sky" | "street" | "room" | "passage" | "counter" | "kitchen";
export const zoneOf = (p: V3): Zone => (p[1] > 4 ? "sky" : p[2] > -.2 ? "street" : p[2] > -5.4 ? "room" : p[0] > -1.36 && p[2] < -7.72 || p[0] > -1.75 && p[2] < -8.1 ? "kitchen" : p[0] > -1.36 && p[2] < -6.3 ? "counter" : "passage");
/** The way out of each toward the room: out of the door's reach, round the end of the counter, past the partition. */
const OUT: Partial<Record<Zone, [Zone, V3[]]>> = { street: ["room", [[.08, 1.56, 1.7], [.1, 1.52, -.55]]], passage: ["room", [[-2.05, 1.52, -6.2], [-1.7, 1.52, -4.9]]], counter: ["passage", [[-1.05, 1.52, -6.72], [-1.75, 1.52, -6.66]]], kitchen: ["passage", [[-1.72, 1.58, -8.34], [-1.95, 1.55, -7.7]]] };
const home = (z: Zone): { zones: Zone[]; by: V3[][] } => { const zones = [z], by: V3[][] = []; for (let o = OUT[z]; o; o = OUT[o[0]]) { zones.push(o[0]); by.push(o[1]); } return { zones, by }; };
// the door itself stands open into the room, and is gone round, not through
const LEAF = [-.62, 0, -.14, -1.56] as const, ROUND: V3 = [-.12, 1.52, -1.78];
const across = (a: V3, b: V3) => { const [x0, z0, x1, z1] = LEAF, s = (px: number, pz: number, qx: number, qz: number, rx: number, rz: number) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px); return s(a[0], a[2], b[0], b[2], x0, z0) * s(a[0], a[2], b[0], b[2], x1, z1) < 0 && s(x0, z0, x1, z1, a[0], a[2]) * s(x0, z0, x1, z1, b[0], b[2]) < 0; };
/** What to pass on the way from one place to another. */
export function between(from: V3, to: V3): V3[] {
  const sky = zoneOf(from) === "sky", a = home(sky ? "street" : zoneOf(from)), b = home(zoneOf(to)), meet = a.zones.findIndex(z => b.zones.includes(z)), way: V3[] = [];
  // from over the block: down the middle of the street, then level with the door
  if (sky) way.push([from[0] * .36, from[1] * .27 + 1.6, from[2]], [Math.sign(from[0]) * 2.4, 2.35, Math.min(6.4, from[2] * .8)]);
  way.push(...a.by.slice(0, meet).flat(), ...b.by.slice(0, b.zones.indexOf(a.zones[meet])).flat().reverse());
  const all = [from, ...way, to], out: V3[] = []; for (let k = 0; k + 1 < all.length; k++) { if (k) out.push(all[k]); if (across(all[k], all[k + 1])) out.push(ROUND); } return out;
}

export type View = { eye: V3; look: V3; fov: number; level: number; focus: number };
export type Visit = { now: View; from: View; to: View; path: V3[]; run: number[]; t: number; long: number; turn: number; time: number };
const RAD = Math.PI / 180;
/** What one stands for: its view, with the picture's own shape allowed for. aspect: how wide the picture is for its height. */
export function viewOf(s: Spot, aspect: number): View {
  // a narrow picture opens its lens upward and sees a little less to the sides, instead of a sliver of the room
  const f = clamp(s.fov, 10, 90) * RAD, wide = Math.tan(f / 2) * 1.6, a = clamp(aspect, .35, 3.2), keep = clamp(.62 + (a - .6) * .38, .56, 1), v = a >= 1.6 ? f : 2 * Math.atan(wide * keep / a);
  return { eye: [...s.eye], look: [...s.look], fov: clamp(v, 12 * RAD, 84 * RAD), level: 1, focus: Math.max(.4, gap(s.eye, s.look)) };
}
/** Over the block, along the street, before the first look comes down. room: how far the street is clear in front of the store. */
export const above = (side: number, room = 12): View => ({ eye: [(side < 0 ? -1 : 1) * 42, 56, clamp(room * .72, 4.5, 11)], look: [(side < 0 ? -1 : 1) * 2, 0, 2], fov: .74, level: 0, focus: 60 });

export const arrive = (v: View): Visit => ({ now: v, from: v, to: v, path: [v.eye, v.eye], run: [0, 0], t: 1, long: 1, turn: 0, time: 0 });
/** Off to another place from wherever the eye is now. A way already begun turns into the new one without a jump. */
export function go(v: Visit, to: View): Visit {
  const p = [v.now.eye, ...between(v.now.eye, to.eye), to.eye].filter((q, i, l) => !i || i === l.length - 1 || Math.min(gap(q, l[0]), gap(q, l[l.length - 1])) > .35), fine: V3[] = [];
  // a smooth line through those points, no lower and no higher than they are
  for (let i = 0; i + 1 < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], n = 14; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; fine.push([0, 1, 2].map(j => b[j] + .5 * ((c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3) * .72 + (c[j] - b[j]) * t * .28) as V3); const e = fine[fine.length - 1]; e[1] = clamp(e[1], Math.min(b[1], c[1]) - .03, Math.max(b[1], c[1]) + .03); } }
  fine.push(p[p.length - 1]); let s = 0; const run = fine.map((q, i) => (s += i ? gap(q, fine[i - 1]) : 0)), sky = zoneOf(v.now.eye) === "sky";
  return { ...v, from: v.now, to, path: fine, run, t: 0, long: sky ? 6.2 : clamp(Math.max(.85 + s * .3, .85 * Math.abs(wrap(facing(to)[0] - facing(v.now)[0]))), 1, 3.8) };   // as long as the walk takes, or the turn
}
const wrap = (a: number) => { const q = a % (2 * Math.PI); return q > Math.PI ? q - 2 * Math.PI : q < -Math.PI ? q + 2 * Math.PI : q; };
/** Which way a view faces, and how far up or down. */
const facing = (w: Pick<View, "eye" | "look">): [number, number] => { const d = unit([w.look[0] - w.eye[0], w.look[1] - w.eye[1], w.look[2] - w.eye[2]]); return [Math.atan2(d[0], -d[2]), Math.asin(clamp(d[1], -1, 1))]; };
const along = (v: Visit, d: number): V3 => { let i = 0; while (i < v.run.length - 2 && v.run[i + 1] < d) i++; const h = v.run[i + 1] - v.run[i]; return h > 1e-6 ? mix(v.path[i], v.path[i + 1], clamp((d - v.run[i]) / h, 0, 1)) : [...v.path[i + 1]] as V3; };
/** The middle of the store. */
const HEART: V3 = [0, 1.5, -5];
/** One step on by dt seconds. held: how far a finger is turning the view. */
export function step(v: Visit, dt: number, held: number | null): Visit {
  const h = clamp(dt, 0, .1), t = clamp(v.t + h / Math.max(.2, v.long), 0, 1), turn = clamp(v.turn + ((held ?? 0) - v.turn) * (1 - Math.exp(-h * (held === null ? 4 : 14))), -.7, .7), time = v.time + h;
  if (t >= 1) return { ...v, now: v.to, t: 1, turn: Math.abs(turn) < 1e-4 && held === null ? 0 : turn, time };
  const eye = along(v, v.run[v.run.length - 1] * ease(t)), k = soft((t - .06) / .88), focus = v.from.focus + (v.to.focus - v.from.focus) * k; let yaw: number, tilt: number;
  // it turns the way a head does, heading and tilt apart and the short way round: out of a door it walks backwards, still
  // facing the store. Coming down from over the block it keeps the store in sight all the way, and looks round once inside
  if (zoneOf(v.from.eye) === "sky") [yaw, tilt] = facing({ eye, look: mix(mix(v.from.look, HEART, soft(t / .4)), v.to.look, soft((t - .72) / .27)) }); else { const a = facing(v.from), b = facing(v.to); yaw = a[0] + wrap(b[0] - a[0]) * k; tilt = a[1] + (b[1] - a[1]) * k; }
  const dir: V3 = [Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), -Math.cos(yaw) * Math.cos(tilt)];
  return { ...v, now: { eye, look: [eye[0] + dir[0] * focus, eye[1] + dir[1] * focus, eye[2] + dir[2] * focus], fov: v.from.fov + (v.to.fov - v.from.fov) * k, level: v.from.level + (v.to.level - v.from.level) * soft((t - .55) / .4), focus }, t, turn, time };
}
/** Whether anything is still on its way. */
export const moving = (v: Visit) => v.t < 1 || Math.abs(v.turn) > .001;

/** What the renderer needs, in the town's own axes. */
export type Shot = View & { near: number; inside: number };
export function shot(v: Visit, t: Pick<Town, "shop">): Shot {
  const at = { ...t.shop, y: .15 }, { eye, look } = v.now, dx = look[0] - eye[0], dz = look[2] - eye[2], c = Math.cos(v.turn), s = Math.sin(v.turn), turned: V3 = [eye[0] + dx * c + dz * s, look[1], eye[2] - dx * s + dz * c], home = clamp((.35 - eye[2]) / .5, 0, 1) * (eye[1] < 4 ? 1 : 0);
  return { ...v.now, eye: put(at, ...eye), look: put(at, ...turned), near: clamp(1 - (Math.hypot(eye[0], eye[2]) - 12) / 30, 0, 1), inside: home };
}

/** Where she floats: at a point of the store, or in a corner of the view the thing itself leaves free, and never in a wall. */
export type Her = { x: number; y: number; z: number; yaw: number; k: number; floor: number };
const placed = (v: Visit, by: Spot["by"], aspect: number): { p: V3; k: number } => {
  const w = v.now, d = unit([w.look[0] - w.eye[0], 0, w.look[2] - w.eye[2]]); if (by.length === 3) return { p: [...by], k: clamp(gap(by, w.eye) * .036, .045, .19) };
  const ez = w.eye[2], out = ez > -.2, dist = clamp(w.focus * .6, .9, 3.4 + 1.8 * soft((ez + 1.2) / 1.8)), high = dist * Math.tan(clamp(w.fov, .2, 1.5) / 2), side = high * clamp(aspect, .4, 2.2) * by[0], rise = (w.look[1] - w.eye[1]) / Math.max(.3, Math.hypot(w.look[0] - w.eye[0], w.look[2] - w.eye[2])) * dist * w.level, p: V3 = [w.eye[0] + d[0] * dist - d[2] * side, w.eye[1] + rise + high * by[1], w.eye[2] + d[2] * dist + d[0] * side];
  // outside she stays on the pavement, inside in the room; within a few steps of the door she may go through it, as the eye does
  const W = ROOM.w / 2 - .3, kept: V3 = out ? [p[0], clamp(p[1], .55, 40), Math.max(p[2], .7)] : [clamp(p[0], -W, W), clamp(p[1], .4, 2.9), clamp(p[2], -ROOM.d + .4, -.5)]; return { p: mix(p, kept, out ? soft((ez - .4) / 3.2) : soft((-.6 - ez) / 2.2)), k: clamp(dist * .05, .045, .24) }; };
/** How far to the side of where you look: a place behind you counts as less and less, so passing behind your back is no jump. */
const inSight = (w: number) => (Math.abs(w) < 1.1 ? w : Math.sign(w) * 1.1 * (1 - soft((Math.abs(w) - 1.1) / (Math.PI - 1.1))));
/** was: where she kept to before this way was begun. She floats over from there, round you and never
 *  through you, as the eye goes. */
export function beside(v: Visit, by: Spot["by"], was: Spot["by"], aspect: number, still: boolean, t: Pick<Town, "shop">): Her {
  const a = placed(v, by, aspect), b = v.t < 1 ? placed(v, was, aspect) : a, f = soft((v.t - .2) / .7), E = v.now.eye, ahead = Math.atan2(v.now.look[0] - E[0], v.now.look[2] - E[2]), round = (q: V3): V3 => [inSight(wrap(Math.atan2(q[0] - E[0], q[2] - E[2]) - ahead)), q[1], Math.max(.95, Math.hypot(q[0] - E[0], q[2] - E[2]))], [w0, y0, r0] = round(b.p), [w1, y1, r1] = round(a.p), w = ahead + w0 + (w1 - w0) * f, r = r0 + (r1 - r0) * f, p: V3 = v.t < 1 ? [E[0] + Math.sin(w) * r, y0 + (y1 - y0) * f, E[2] + Math.cos(w) * r] : a.p, k = b.k + (a.k - b.k) * f, bob = still ? 0 : .018 * Math.sin((v.time % 1000) * 1.9), at = { ...t.shop, y: .15 }, q = put(at, p[0], p[1] + bob, p[2]), e = put(at, ...v.now.eye); return { x: q[0], y: q[1], z: q[2], yaw: Math.atan2(e[0] - q[0], e[2] - q[2]), k, floor: p[2] > .3 ? .14 : -9 };
}

/** Parts turning from a drawing into the thing itself, or back, one after another. */
export type Growing = { from: number[]; to: number[]; wait: number[]; t: number };
export const GROW = .8;
export const settled = (to: number[]): Growing => ({ from: [...to], to: [...to], wait: to.map(() => 0), t: 99 });
export const grown = (g: Growing, i: number) => { const a = g.from[i] ?? 1, b = g.to[i] ?? 1; return a + (b - a) * soft((g.t - (g.wait[i] ?? 0)) / GROW); };
export const growing = (g: Growing) => g.t < GROW + Math.max(0, ...g.wait);
export const grow = (g: Growing, to: number[], order: number[]): Growing => ({ from: to.map((_, i) => grown(g, i)), to: [...to], wait: to.map((_, i) => clamp((order[i] ?? 0) * .09, 0, 1.6)), t: 0 });
