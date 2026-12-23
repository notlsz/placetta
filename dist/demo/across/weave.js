// The puzzle maker: turns a list of answers into one interlocking crossword. No server, no AI, nothing leaves the browser.
/** "Santa Cruz" -> "SANTACRUZ". Accents come off; letters and digits stay. */
export const clean = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[øØ]/g, "o").replace(/[łŁ]/g, "l").replace(/[æÆ]/g, "ae").toUpperCase().replace(/[^A-Z0-9]/g, "");
/** How many words the answer was, so the clue can say so. */
export const parts = (s) => String(s ?? "").trim().split(/[\s\-–]+/).filter((x) => clean(x)).length;
const rng = (a) => () => ((a = (a + 0x6d2b79f5) | 0), (a = Math.imul(a ^ (a >>> 15), 1 | a)), (a = (a + Math.imul(a ^ (a >>> 7), 61 | a)) ^ a), ((a ^ (a >>> 14)) >>> 0) / 4294967296);
export const MAX = 17; // widest a grid may be: it still reads on a phone and prints large enough for grandparents

/** words: cleaned answers. Returns the best grid found: {w, h, placed: [{i, x, y, down, n}], left: [i]}. */
export function weave(words, { ms = 260, seed = 7, max = MAX } = {}) {
  const N = 2 * max + 3, R = rng(seed), end = Date.now() + ms, ok = words.map((w, i) => i).filter((i) => words[i].length > 1 && words[i].length <= max); let best = null, round = 0;
  while (ok.length && (round < 12 || Date.now() < end) && round < 4000) {
    round++; const g = new Array(N * N).fill(""), at = [], order = ok.map((i) => [words[i].length + R() * (round % 3 ? 5 : 1.5), i]).sort((a, b) => b[0] - a[0]).map((a) => a[1]); let x0 = N, y0 = N, x1 = -1, y1 = -1, cross = 0;
    const G = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? "" : g[y * N + x]);
    const put = (i, x, y, d) => { const w = words[i]; for (let k = 0; k < w.length; k++) g[(y + (d ? k : 0)) * N + x + (d ? 0 : k)] = w[k]; at.push({ i, x, y, down: d }); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + (d ? 0 : w.length - 1)); y1 = Math.max(y1, y + (d ? w.length - 1 : 0)); };
    const fits = (w, x, y, d) => { // the same rule newspapers use: words may cross, never just touch
      if (x < 1 || y < 1 || x + (d ? 0 : w.length) >= N - 1 || y + (d ? w.length : 0) >= N - 1) return 0; if (d ? G(x, y - 1) || G(x, y + w.length) : G(x - 1, y) || G(x + w.length, y)) return 0; let c = 0;
      for (let k = 0; k < w.length; k++) { const cx = x + (d ? 0 : k), cy = y + (d ? k : 0), a = G(cx, cy); if (a) { if (a !== w[k]) return 0; c++; } else if (d ? G(cx - 1, cy) || G(cx + 1, cy) : G(cx, cy - 1) || G(cx, cy + 1)) return 0; } return c === w.length ? 0 : c; };
    const first = order.shift(), d0 = R() < 0.35; put(first, d0 ? max + 1 : max + 1 - (words[first].length >> 1), d0 ? max + 1 - (words[first].length >> 1) : max + 1, d0);
    for (let more = true, rest = order; more && rest.length; ) { more = false; const again = [];
      for (const i of rest) { const w = words[i]; let top = null, ts = -1e9;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const a = g[y * N + x]; if (!a) continue; for (let k = w.indexOf(a); k >= 0; k = w.indexOf(a, k + 1)) for (const d of [true, false]) { const px = d ? x : x - k, py = d ? y - k : y, c = fits(w, px, py, d); if (!c) continue; const W = Math.max(x1, px + (d ? 0 : w.length - 1)) - Math.min(x0, px) + 1, H = Math.max(y1, py + (d ? w.length - 1 : 0)) - Math.min(y0, py) + 1; if (W > max || H > max) continue; const s = c * 14 - W * H * 0.22 - Math.abs(W - H) * 1.2 + R() * 9; if (s > ts) (ts = s), (top = [i, px, py, d, c]); } }
        if (top) { put(...top.slice(0, 4)); cross += top[4]; more = true; } else again.push(i); } rest = again; }
    const W = x1 - x0 + 1, H = y1 - y0 + 1, s = at.length * 1000 + cross * 26 - Math.max(W, H) ** 2 * 0.9 - Math.abs(W - H) * 5; if (!best || s > best.s) best = { s, W, H, x0, y0, at };
  }
  if (!best) return { w: 0, h: 0, placed: [], left: words.map((_, i) => i) };
  const placed = best.at.map((p) => ({ i: p.i, x: p.x - best.x0, y: p.y - best.y0, down: p.down })), nums = new Map(); [...new Set(placed.map((p) => p.y * 1000 + p.x))].sort((a, b) => a - b).forEach((k, n) => nums.set(k, n + 1));
  placed.forEach((p) => (p.n = nums.get(p.y * 1000 + p.x))); placed.sort((a, b) => a.down - b.down || a.n - b.n); const got = new Set(placed.map((p) => p.i));
  return { w: best.W, h: best.H, placed, left: words.map((_, i) => i).filter((i) => !got.has(i) && words[i]) };
}
/** The letters by position: Map of "x,y" -> {a: letter, n: number}. */
export function cells(p) { const m = new Map(); for (const q of p.words) for (let k = 0; k < q.a.length; k++) { const key = `${q.x + (q.down ? 0 : k)},${q.y + (q.down ? k : 0)}`, c = m.get(key) ?? { a: q.a[k], n: 0 }; if (!k) c.n = q.n; m.set(key, c); } return m; }
/** rows: [{a: answer, c: clue}] -> the finished puzzle, ready to draw, play or pack into a link. */
export function puzzle({ title, from, note, rows }, opts) {
  const list = rows.map((r) => ({ a: clean(r.a), c: String(r.c ?? "").trim(), k: parts(r.a) })), seen = new Set(), use = list.map((r) => (r.a.length > 1 && !seen.has(r.a) && seen.add(r.a) ? r.a : "")), g = weave(use, opts);
  return { title: String(title ?? "").trim(), from: String(from ?? "").trim(), note: String(note ?? "").trim(), w: g.w, h: g.h, left: g.left, words: g.placed.map((p) => ({ n: p.n, x: p.x, y: p.y, down: p.down, a: use[p.i], c: list[p.i].c, k: list[p.i].k, i: p.i })) };
}
export const clue = (w) => (w.c || "?") + (w.k > 1 ? ` (${w.k}\u00a0words)` : "");

// a puzzle in a link: squeezed, then written in letters a web address can carry
const b64 = (u8) => btoa(Array.from(u8, (b) => String.fromCharCode(b)).join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), un64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const pipe = async (u8, t) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(t)).arrayBuffer());
export async function pack(p) { return b64(await pipe(new TextEncoder().encode(JSON.stringify([1, p.title, p.from, p.note, p.w, p.h, p.words.map((w) => [w.n, w.x, w.y, w.down ? 1 : 0, w.a, w.c, w.k])])), new CompressionStream("deflate-raw"))); }
export async function unpack(s) { const [v, title, from, note, w, h, ws] = JSON.parse(new TextDecoder().decode(await pipe(un64(s), new DecompressionStream("deflate-raw")))); if (v !== 1) throw new Error("version"); return { title, from, note, w, h, left: [], words: ws.map(([n, x, y, d, a, c, k]) => ({ n, x, y, down: !!d, a, c, k })) }; }
