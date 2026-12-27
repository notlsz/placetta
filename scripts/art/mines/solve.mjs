/* What can be known from the numbers on a board, and what is likeliest when nothing can. grid: -1 covered, 0..8 a number. */
export function solve(g, W, H, M) {
  const N = W * H, nb = near(W, H), safe = new Set(), mines = new Set();
  // one number at a time, and then two against each other, until nothing changes
  const cons = []; for (let i = 0; i < N; i++) if (g[i] > 0) { const u = nb[i].filter(j => g[j] === -1); if (u.length) cons.push([u, g[i]]); }
  let live = cons.map(([u, n]) => [new Set(u), n]), moved = true;
  const settle = () => { let any = false; for (const c of live) { for (const j of [...c[0]]) { if (mines.has(j)) { c[0].delete(j); c[1]--; any = true; } else if (safe.has(j)) { c[0].delete(j); any = true; } } if (!c[0].size) continue; if (c[1] === 0) { c[0].forEach(j => safe.add(j)); any = true; } else if (c[1] === c[0].size) { c[0].forEach(j => mines.add(j)); any = true; } } live = live.filter(c => c[0].size); return any; };
  while (moved) { moved = false; while (settle()) moved = true;
    for (const a of live) for (const b of live) { if (a === b || a[0].size >= b[0].size) continue; let sub = true; for (const j of a[0]) if (!b[0].has(j)) { sub = false; break; } if (!sub) continue; for (const j of a[0]) b[0].delete(j); b[1] -= a[1]; moved = true; } if (moved) continue; }
  if (safe.size) return { safe: [...safe], mines: [...mines] };
  // every way the edge could be, joined up piece by piece, each weighed by how many ways the rest could be
  const edge = [...new Set(live.flatMap(c => [...c[0]]))], at = new Map(edge.map((j, i) => [j, i])), par = edge.map((_, i) => i), root = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }; for (const c of live) { const [f, ...r] = [...c[0]].map(j => at.get(j)); r.forEach(k => { par[root(k)] = root(f); }); }
  const parts = new Map(); edge.forEach((j, i) => { const r = root(i); (parts.get(r) || parts.set(r, []).get(r)).push(j); });
  const covered = []; for (let i = 0; i < N; i++) if (g[i] === -1 && !mines.has(i)) covered.push(i); const free = covered.length - edge.length, rest = M - mines.size;
  const tables = []; for (const cells of parts.values()) { const cs = live.filter(c => cells.includes([...c[0]][0])), order = sortBy(cells, cs), touch = order.map(j => cs.map((c, k) => (c[0].has(j) ? k : -1)).filter(k => k >= 0)), need = cs.map(c => c[1]), room = cs.map(c => c[0].size), total = new Map(), per = order.map(() => new Map()), pick = []; let steps = 0;
    const go = (i, m) => { if (++steps > 4e5) return; if (i === order.length) { total.set(m, (total.get(m) || 0) + 1); pick.forEach((v, k) => { if (v) per[k].set(m, (per[k].get(m) || 0) + 1); }); return; } for (const v of [0, 1]) { let ok = true; for (const k of touch[i]) { need[k] -= v; room[k]--; if (need[k] < 0 || need[k] > room[k]) ok = false; } if (ok) { pick[i] = v; go(i + 1, m + v); } for (const k of touch[i]) { need[k] += v; room[k]++; } } }; go(0, 0); if (steps > 4e5) return guess(); tables.push({ order, total, per }); }
  function guess() { const p = M / Math.max(1, covered.length); return { safe: [], mines: [...mines], best: covered.find(i => !at.has(i)) ?? covered[0], p }; }
  // log binomials: how many ways the mines that are left can lie in the squares nothing is known about
  const lf = [0]; for (let i = 1; i <= N; i++) lf[i] = lf[i - 1] + Math.log(i); const lc = (n, k) => k < 0 || k > n ? -Infinity : lf[n] - lf[k] - lf[n - k];
  const conv = (a, b) => { const o = new Map(); for (const [i, v] of a) for (const [j, w] of b) o.set(i + j, (o.get(i + j) || 0) + v * w); return o; }, one = new Map([[0, 1]]), base = Math.max(...[...tables.reduce((s, t) => conv(s, t.total), one).keys()].map(m => lc(free, rest - m)));
  const weigh = t => { let s = 0; for (const [m, v] of t) { const l = lc(free, rest - m); if (l > -Infinity) s += v * Math.exp(l - base); } return s; }, all = weigh(tables.reduce((s, t) => conv(s, t.total), one)), prob = new Map(); let open = 0;
  tables.forEach((t, i) => { const others = tables.reduce((s, u, k) => k === i ? s : conv(s, u.total), one); t.order.forEach((j, k) => prob.set(j, weigh(conv(t.per[k], others)) / all)); });
  if (free > 0) { let s = 0; for (const [m, v] of tables.reduce((a, t) => conv(a, t.total), one)) { const l = lc(free, rest - m); if (l > -Infinity) s += v * Math.exp(l - base) * (rest - m) / free; } open = s / all; }
  const sure = [...prob].filter(([, p]) => p < 1e-9).map(([j]) => j); if (free > 0 && open < 1e-9) sure.push(...covered.filter(i => !at.has(i))); [...prob].forEach(([j, p]) => { if (p > 1 - 1e-9) mines.add(j); }); if (sure.length) return { safe: sure, mines: [...mines], prob };
  // nothing is certain: the least likely mine, and among equals the one that tells most (fewest covered neighbors, a corner first)
  let best = -1, bp = 2, bs = 99; for (const i of covered) { const p = prob.has(i) ? prob.get(i) : open, s = nb[i].filter(j => g[j] === -1).length; if (p < bp - 1e-6 || p < bp + 1e-6 && s < bs) { best = i; bp = p; bs = s; } } return { safe: [], mines: [...mines], best, p: bp, prob };
}
const NB = {}; export function near(W, H) { const k = W + "x" + H; if (NB[k]) return NB[k]; const o = []; for (let i = 0; i < W * H; i++) { const a = i % W, b = i / W | 0, r = []; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) if ((p || q) && a + p >= 0 && a + p < W && b + q >= 0 && b + q < H) r.push(i + p + q * W); o.push(r); } return NB[k] = o; }
function sortBy(cells, cs) { const left = new Set(cells), out = [], q = [cells[0]]; while (left.size) { const j = q.find(k => left.has(k)) ?? [...left][0]; left.delete(j); out.push(j); for (const c of cs) if (c[0].has(j)) for (const k of c[0]) if (left.has(k)) q.unshift(k); } return out; }
