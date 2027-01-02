/* People walking under a camera, made up, with the truth known: for trying the door counter (src/run/count.ts) where no film says
   how many there were. Each is a head, a body and two legs in one gray, on a tiled floor, larger as they come nearer. Pure. */
import { HIGH, WIDE } from "../../src/run/count";
import { dice } from "../../src/run/look";

type P = { x: number; y: number; v: number; up: boolean; c: number; s: number; n: number };
export type Street = { /** people a second */ busy: number; seconds: number; seed: number; /** how wide somebody is at the line, as a share of the picture */ size: number; line: number; /** how near one may follow another, in body lengths */ close: number };
/** Every frame, ten a second, and how many really crossed. */
export function* street(o: Street): Generator<{ f: Float32Array; in: number; out: number }> {
  const r = dice(o.seed), RATIO = o.size > .13 ? 1.75 : 2.25, all: P[] = []; let next = 3, came = 0, went = 0, n = 0; const floor = new Float32Array(WIDE * HIGH); for (let y = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++) floor[y * WIDE + x] = 150 + ((x % 16 === 0 || y % 14 === 0) ? -14 : 0) + (r() - .5) * 4;
  const k = (y: number) => Math.max(.45, Math.min(1.7, 1 + 1.1 * (y / HIGH - o.line))), tall = (p: P) => o.size * WIDE * RATIO * p.s * k(p.y), wide = (p: P) => o.size * WIDE * p.s * k(p.y);
  for (let t = 0; t < o.seconds * 10; t++) {
    next -= .1; if (next <= 0) { const up = r() < .62, x = WIDE * (.28 + r() * .44), y = up ? HIGH + o.size * WIDE * RATIO * 1.12 * 1.7 : HIGH * .02, free = all.every(p => Math.abs(p.x - x) > wide(p) * 1.35 || (p.up === up && Math.abs(p.y - y) > tall(p) * (1 + o.close))); if (free) { all.push({ x, y, v: (.17 + r() * .07) * HIGH, up, c: r() < .5 ? 30 + r() * 70 : 195 + r() * 50, s: .88 + r() * .24, n: n++ }); next = -Math.log(1 - r() * .95) / o.busy; } else next = .2; }
    const f = Float32Array.from(floor, v => v + (r() - .5) * 5);
    for (const p of all) { const was = p.y - tall(p) / 2; const ahead = all.find(q => q !== p && q.up === p.up && Math.abs(q.x - p.x) < wide(p) && (p.up ? q.y < p.y && p.y - q.y < tall(p) * (1 + o.close) : q.y > p.y && q.y - p.y < tall(p) * (1 + o.close))); p.y += (p.up ? -1 : 1) * Math.min(p.v, ahead ? ahead.v : 9) * .1 * k(p.y); const now = p.y - tall(p) / 2, L = o.line * HIGH; if (p.up && was > L && now <= L) came++; if (!p.up && was < L && now >= L) went++; }
    for (const p of [...all].sort((a, b) => a.y - b.y)) { const w = wide(p), h = tall(p), step = Math.sin(t * .9 + p.n) * w * .12; for (let y = Math.max(0, Math.floor(p.y - h)); y < Math.min(HIGH, p.y); y++) { const q = (p.y - y) / h, half = q > .78 ? w * .24 : q > .42 ? w * .5 : w * .4; for (let x = Math.max(0, Math.round(p.x - half)); x < Math.min(WIDE, p.x + half); x++) { if (q <= .42 && Math.abs(x - p.x - step) < w * .08) continue; f[y * WIDE + x] = (q > .78 ? 110 : p.c) + (r() - .5) * 8; } } }
    for (let i = all.length - 1; i >= 0; i--) if (all[i].up ? all[i].y < HIGH * .02 : all[i].y - tall(all[i]) > HIGH) all.splice(i, 1); yield { f, in: came, out: went };
  }
}
