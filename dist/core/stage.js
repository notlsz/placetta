/**
 * Where the game is inside a window. Most games on the web sit in the middle of a plain page. So: what color is the
 * page around the edges, and what is the biggest thing that is not that color? `d` has four bytes a point.
 * Returns shares of the window, or all of it when nothing stands out.
 */
export function stage(d, w, h) {
  const k = Math.max(1, Math.round(w / 200)), W = w / k | 0, H = h / k | 0, col = (x, y) => { const i = (Math.min(h - 1, y * k + (k >> 1)) * w + Math.min(w - 1, x * k + (k >> 1))) * 4; return [d[i], d[i + 1], d[i + 2]]; }, count = new Map(), note = c => { const q = c.map(v => v >> 4).join(), o = count.get(q); if (o) o.n++; else count.set(q, { n: 1, c }); };
  for (let y = H * .3 | 0; y < H - 1; y++) { note(col(1, y)); note(col(W - 2, y)); } for (let x = 1; x < W - 1; x += 2) note(col(x, H - 2)); const bg = [...count.values()].sort((a, b) => b.n - a.n)[0]?.c, all = { x: 0, y: 0, w: 1, h: 1 }; if (!bg) return all;
  const m = new Uint8Array(W * H), q = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = col(x, y); if (Math.abs(c[0] - bg[0]) + Math.abs(c[1] - bg[1]) + Math.abs(c[2] - bg[2]) > 30) m[y * W + x] = 1; }
  let best = null; for (let s = 0; s < m.length; s++) { if (m[s] !== 1) continue; let a = W, b = 0, c = H, e = 0, n = 0; q.push(s); m[s] = 2; while (q.length) { const p = q.pop(), x = p % W, y = p / W | 0; n++; if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > e) e = y; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const X = x + u, Y = y + v; if (X >= 0 && Y >= 0 && X < W && Y < H && m[Y * W + X] === 1) { m[Y * W + X] = 2; q.push(Y * W + X); } } }
    const r = { x: a / W, y: c / H, w: (b - a + 1) / W, h: (e - c + 1) / H, n }; if (r.w < .16 || r.h < .2 || r.w * r.h < .06 || r.w > .97 && r.h < .5) continue; if (!best || r.w * r.h > best.w * best.h) best = r; }
  return best && best.w * best.h < .93 ? { x: best.x, y: best.y, w: best.w, h: best.h, full: best.n / (best.w * W * best.h * H) } : all;
}
/**
 * The same for a whole window. Its thin frame is left out. A thicker one makes the page inside look like the game, so
 * what fills the width is looked at once more: a big, solid box in it is the game. `look(a)` gives the picture of a part, as { d, w, h }.
 */
export function framed(look, a) {
  const into = (p, q) => ({ x: p.x + q.x * p.w, y: p.y + q.y * p.h, w: q.w * p.w, h: q.h * p.h }), at = p => { const { d, w, h } = look(p); return stage(d, w, h); }, most = into(a, { x: .01, y: 0, w: .98, h: .985 }), one = at(most), out = into(most, one); if (!one.full) return a; if (one.w < .94) return out;
  const page = into(out, { x: .012, y: .02, w: .976, h: .97 }), two = at(page); return two.full > .55 && two.w > .25 && two.h > .35 ? into(page, two) : out;
}
