/* An old phone over the door, counting who walks in. It looks at the picture, never at a person: what moved against what was
   there before, in shades of gray, at the size of a stamp. Nobody's face is in a picture this small, no picture is kept, and
   nothing but the two numbers ever leaves the phone. No model is downloaded and nothing is asked of a server, so it works
   where there is no signal, and on a phone somebody would have thrown away.

   Every frame: take out what the light did, mark what isn't the floor, gather it into bodies, follow each body to where it was
   expected, and count it when it has gone all the way across the line. Somebody who stands on the line isn't counted twice, and
   two who walk in side by side are two. Tried on public footage of people walking under a camera (docs/RUN.md). Pure. */

export type Setup = { /** how far down the line is, 0 at the top */ line: number; /** how wide somebody is at the line, as a share of the picture */ size: number; /** people walking up the picture are coming in */ upIsIn: boolean };
export const SETUP: Setup = { line: .58, size: .16, upIsIn: true };
export const WIDE = 128, HIGH = 72;
type Body = { x: number; y: number; w: number; h: number };
export type Track = { id: number; /** where it was first seen, up and down */ born: number; /** how wide it was, each time nobody else was in the picture, and how tall for that width */ alone: number[]; high: number[]; x: number; y: number; vx: number; vy: number; w: number; h: number; seen: number; lost: number; side: number; crossed: number };
export type Eye = { set: Setup; /** what is there when nobody is */ floor: Float32Array; /** the same, from before anything stood still on it */ deep: Float32Array; near: Float32Array; last: Float32Array; still: Uint16Array; frames: number; /** how wide people really are here, against `set.size`: it learns from whoever walks in alone */ fit: number; /** and how tall for their width */ tall: number; tracks: Track[]; next: number; in: number; out: number; /** what this frame marked, for whoever is setting it up */ mark: Uint8Array };
export const open = (set: Partial<Setup> = {}): Eye => ({ set: { ...SETUP, ...set }, floor: new Float32Array(WIDE * HIGH), deep: new Float32Array(WIDE * HIGH), last: new Float32Array(WIDE * HIGH), still: new Uint16Array(WIDE * HIGH), near: new Float32Array(WIDE * HIGH).fill(6), frames: 0, fit: 1, tall: 2.6, tracks: [], next: 1, in: 0, out: 0, mark: new Uint8Array(WIDE * HIGH) });

/** RGBA of any size to the stamp it works on. */
export function gray(px: Uint8ClampedArray | Uint8Array, w: number, h: number, step = 4): Float32Array {
  const out = new Float32Array(WIDE * HIGH); for (let y = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++) { const x0 = Math.floor(x * w / WIDE), x1 = Math.max(x0 + 1, Math.floor((x + 1) * w / WIDE)), y0 = Math.floor(y * h / HIGH), y1 = Math.max(y0 + 1, Math.floor((y + 1) * h / HIGH)), sx = Math.max(1, Math.floor((x1 - x0) / 3)), sy = Math.max(1, Math.floor((y1 - y0) / 3)); let s = 0, n = 0; for (let j = y0; j < y1; j += sy) for (let i = x0; i < x1; i += sx) { const k = (j * w + i) * step; s += step === 1 ? px[k] : px[k] * .299 + px[k + 1] * .587 + px[k + 2] * .114; n++; } out[y * WIDE + x] = s / n; } return out;
}
/** How wide somebody is this far down the picture: further away is smaller, and further away is higher up. */
const wideAt = (e: Eye, y: number) => e.set.size * e.fit * WIDE * Math.max(.45, Math.min(1.7, 1 + 1.1 * (y / HIGH - e.set.line)));

/** How much wider than the middle of what was seen somebody is taken to be: they swing their arms. */
const FULL = 1.08;
function bodies(e: Eye, f: Float32Array): Body[] {
  const n = WIDE * HIGH, off = new Float32Array(n); for (let i = 0; i < n; i++) off[i] = f[i] - e.floor[i];
  // a cloud, a lamp: what the whole floor did at once isn't somebody
  const some: number[] = []; for (let i = 0; i < n; i += 7) some.push(off[i]); some.sort((a, b) => a - b); const sky = some[some.length >> 1], raw = new Uint8Array(n); let lit = 0; for (let i = 0; i < n; i++) { const d = Math.abs(off[i] - sky); if (d > Math.max(13, e.near[i] * 3.2)) { raw[i] = 1; lit++; } }
  const m = e.mark; for (let y = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++) { let c = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = x + i, b = y + j; if (a >= 0 && b >= 0 && a < WIDE && b < HIGH) c += raw[b * WIDE + a]; } m[y * WIDE + x] = c >= 4 ? 1 : 0; }
  // the floor learns: quickly at first, then slowly, and never from somebody standing on it. What hasn't moved at all for a
  // minute is a chair, and becomes floor; taken away again, what was under it is remembered. All of it moved: somebody moved the phone
  const all = lit / n > .6, young = e.frames < 12, rate = all ? .5 : young ? .25 : .03;
  for (let i = 0; i < n; i++) {
    const v = f[i] - sky; e.still[i] = Math.abs(f[i] - e.last[i]) < Math.max(3.5, e.near[i] * 2.6) ? Math.min(60_000, e.still[i] + 1) : 0; e.last[i] = f[i];
    if (!m[i] || all || young) { e.floor[i] += off[i] * rate; e.deep[i] += (f[i] - e.deep[i]) * (all || young ? rate : .01); e.near[i] += (Math.min(20, Math.abs(off[i] - sky)) - e.near[i]) * .03; }
    else if (Math.abs(v - e.deep[i]) < 9) e.floor[i] = e.deep[i] + sky; else if (e.still[i] > 300) e.floor[i] += off[i] * .05;
  } if (all || e.frames < 6) return [];
  const lab = new Int32Array(n).fill(-1), found: (Body & { n: number; x0: number; x1: number; y0: number; y1: number })[] = [], q: number[] = [];
  for (let s = 0; s < n; s++) { if (!m[s] || lab[s] >= 0) continue; const b = { x: 0, y: 0, w: 0, h: 0, n: 0, x0: WIDE, x1: 0, y0: HIGH, y1: 0 }; q.length = 0; q.push(s); lab[s] = found.length; while (q.length) { const i = q.pop()!, x = i % WIDE, y = (i - x) / WIDE; b.n++; b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y); for (const [a, c] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { const k = c * WIDE + a; if (a >= 0 && c >= 0 && a < WIDE && c < HIGH && m[k] && lab[k] < 0) { lab[k] = found.length; q.push(k); } } } if (b.n >= 6) found.push(b); }
  // a white shirt on a white wall comes apart into a head and two legs: pieces over one another are one body
  for (let again = true; again;) { again = false; outer: for (let i = 0; i < found.length; i++) for (let j = i + 1; j < found.length; j++) { const a = found[i], b = found[j], w = wideAt(e, Math.max(a.y1, b.y1)), gap = Math.max(0, Math.max(a.y0, b.y0) - Math.min(a.y1, b.y1)), side = Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1), both = Math.max(a.x1, b.x1) - Math.min(a.x0, b.x0); if (gap < w * .9 && side < w * .12 && both < w * 1.5 && Math.max(a.y1, b.y1) - Math.min(a.y0, b.y0) < w * e.tall * 1.12) { a.n += b.n; a.x0 = Math.min(a.x0, b.x0); a.x1 = Math.max(a.x1, b.x1); a.y0 = Math.min(a.y0, b.y0); a.y1 = Math.max(a.y1, b.y1); found.splice(j, 1); again = true; break outer; } } }
  const out: Body[] = []; for (const b of found) { const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, one = wideAt(e, b.y1); if (b.n < one * one * .28 || h < one * .45) continue; const k = Math.max(1, Math.min(4, Math.round(w / one - .22))); for (let i = 0; i < k; i++) out.push({ x: b.x0 + w * (i + .5) / k, y: b.y0 + h / 2, w: w / k, h }); } return out;
}

/** One frame. Ten a second is plenty: a step takes half a second. Answers who crossed in it. */
export function look(e: Eye, f: Float32Array): { in: number; out: number } {
  if (!e.frames) { e.floor.set(f); e.deep.set(f); e.last.set(f); } const seen = bodies(e, f), was = { in: e.in, out: e.out }, L = e.set.line * HIGH; e.frames++;
  for (const t of e.tracks) { t.x += t.vx; t.y += t.vy; t.lost++; }
  const pairs: [number, Track, Body][] = []; for (const t of e.tracks) for (const b of seen) { const d = Math.hypot(t.x - b.x, (t.y - b.y) * .8), w = wideAt(e, b.y + b.h / 2); if (d < w * (1.1 + Math.min(1, t.lost * .15))) pairs.push([d / w, t, b]); } pairs.sort((a, b) => a[0] - b[0]); const taken = new Set<Body>(), fed = new Set<Track>();
  for (const [, t, b] of pairs) { if (taken.has(b) || fed.has(t)) continue; taken.add(b); fed.add(t); const ox = t.x - t.vx, oy = t.y - t.vy, n = Math.max(1, t.lost); t.vx = t.vx * .6 + (b.x - ox) / n * .4; t.vy = t.vy * .6 + (b.y - oy) / n * .4; t.x = b.x; t.y = b.y; t.w = b.w; t.h = b.h; t.seen++; t.lost = 0; if (seen.length === 1 && b.y - b.h / 2 > 1 && b.y + b.h / 2 < HIGH - 2) { t.alone.push(b.w / wideAt(e, b.y + b.h / 2)); t.high.push(b.h / b.w); } }
  // somebody who comes in over an edge comes from beyond it, however much of them is in the picture when they are first seen
  const edge = (b: Body) => { const lo = b.y + b.h / 2 >= HIGH - 1.5, hi = b.y - b.h / 2 <= .5; return lo === hi ? b.y : lo ? HIGH : 0; };
  for (const b of seen) if (!taken.has(b)) e.tracks.push({ id: e.next++, alone: [], high: [], born: edge(b), x: b.x, y: b.y, vx: 0, vy: 0, w: b.w, h: b.h, seen: 1, lost: 0, side: 0, crossed: 0 });
  // across means from clearly one side to clearly the other, by the middle of the body: swaying on the line is neither
  const far = HIGH * .05, at = (y: number) => (y < L - far ? -1 : y > L + far ? 1 : 0); for (const t of e.tracks) { if (t.lost || t.seen < 3) continue; if (!t.side) t.side = at(t.born); const s = at(t.y); if (!s || s === t.side) continue; if (t.side) { const up = s < 0; if (up === e.set.upIsIn) e.in++; else e.out++; t.crossed++; if (t.alone.length >= 4 && t.crossed === 1) { const w = t.alone.sort((a, b) => a - b)[t.alone.length >> 1]; if (w > .45 && w < 1.45) { e.fit = Math.max(.45, Math.min(1.6, e.fit * (1 + (w * FULL - 1) * .6))); const h = t.high.sort((a, b) => a - b)[t.high.length >> 1]; e.tall = Math.max(1.3, Math.min(3.2, e.tall + (h - e.tall) * .6)); } } } t.side = s; }
  // and somebody last seen going out over the far edge has gone across, also when they were too near for their middle to
  for (const t of e.tracks) if (t.side && !t.crossed && t.seen > 8 && t.lost === 8) { const s = at(edge(t)); if (s && s === -t.side && edge(t) !== t.y) { if (s < 0 === e.set.upIsIn) e.in++; else e.out++; t.crossed++; t.side = s; } }
  e.tracks = e.tracks.filter(t => t.lost < (t.seen > 6 ? 9 : 3)); return { in: e.in - was.in, out: e.out - was.out };
}
