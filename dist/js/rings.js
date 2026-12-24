/* Draws a file as a slice of a tree. Each ring is one batch of typing, and its area is how much text that batch left. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.Rings = make(); })(typeof self !== "undefined" ? self : this, function () {
  const OAK = { wood: ["#ffe3ad", "#ffd694", "#fdca7e"], line: "#b8662c", bark: "#7a4526", side: "#54301b", rim: "#e09a52", crack: "#8a4a22", leaf: ["#37c871", "#1f9d57"], hot: "#ffffff" };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), MIX = new Map(), mix = (a, b, k) => { k = Math.round(k * 20) / 20; const q = a + b + k; let v = MIX.get(q); if (!v) { const A = hex(a), B = hex(b); v = "#" + A.map((x, i) => Math.round(x * k + B[i] * (1 - k)).toString(16).padStart(2, "0")).join(""); MIX.set(q, v); } return v; };
  const rand = seed => { let a = seed >>> 0 || 1; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const seedOf = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const N = 220;
  /* sizes: letters per ring, from the first words of the text to the last. The file's own numbers shape the slice, so it always comes out the same. */
  function plan(sizes, key) {
    const seed = typeof key === "number" ? key >>> 0 : seedOf(key || sizes.join()), r = rand(seed), sum = sizes.reduce((a, b) => a + b, 0) || 1, t = []; let c = 0;
    for (const n of sizes) { c += n; t.push(Math.sqrt(c / sum)); }
    const wave = [2, 3, 5, 7, 11].map((k, i) => ({ k, a: [.034, .024, .011, .007, .004][i] * (.6 + r() * .8), p: r() * 6.283 }));
    const edge = [17, 23, 31].map((k, i) => ({ k, a: [.006, .005, .004][i], p: r() * 6.283 }));
    const off = { a: r() * 6.283, d: .05 + r() * .07 }, tone = sizes.map(() => Math.floor(r() * 3));
    const crack = { a: r() * 6.283, l: .34 + r() * .26 };
    const shape = Array.from({ length: N }, (_, i) => { const th = i / N * 6.28318; return { x: Math.cos(th), y: Math.sin(th), w: wave.reduce((s, q) => s + q.a * Math.sin(q.k * th + q.p), 0), e: edge.reduce((s, q) => s + q.a * Math.sin(q.k * th + q.p), 0) }; });
    /* A long file has more rings than the eye can follow. The biggest batch in each stretch gets a strong line, and stretches of small batches run darker, the way slow years do in a real tree. */
    const n = sizes.length, bold = new Uint8Array(n), long = n > 130;
    if (long) { const best = new Map(); t.forEach((v, i) => { const b = Math.floor(v * 84), j = best.get(b); if (j === undefined || sizes[i] > sizes[j]) best.set(b, i); }); best.forEach(i => { bold[i] = 1; });
      const lg = sizes.map(v => Math.log(v + 1)), k = Math.max(3, Math.round(n / 46)), sm = []; let a = 0; for (let i = 0; i < n + k; i++) { if (i < n) a += lg[i]; if (i - 2 * k - 1 >= 0) a -= lg[i - 2 * k - 1]; if (i >= k) sm[i - k] = a / (Math.min(n - 1, i) - Math.max(0, i - 2 * k) + 1); }
      const lo = Math.min(...sm.slice().sort((x, y) => x - y).slice(Math.floor(n * .06), Math.floor(n * .06) + 1)), hi = sm.slice().sort((x, y) => y - x)[Math.floor(n * .06)], span = Math.max(1e-6, hi - lo); for (let i = 0; i < n; i++) tone[i] = Math.max(0, Math.min(4, Math.floor((1 - (sm[i] - lo) / span) * 5))); }
    return { t, off, tone, crack, shape, seed, bold, long, n };
  }
  const at = (p, i, t, extra) => { const s = p.shape[i % N], k = 1 + s.w * (.35 + .65 * t) + (extra ? s.e * extra : 0), dx = Math.cos(p.off.a) * p.off.d * (1 - t), dy = Math.sin(p.off.a) * p.off.d * (1 - t); return [dx + s.x * t * k, dy + s.y * t * k]; };
  /* A book can hold thousands of rings, more than a printer can draw. Neighbours are joined until they fit, and the count on the page stays the real one. */
  function squeeze(sizes, max) { let a = sizes.slice(); while (a.length > max) { const out = [], need = a.length - max, pairs = Math.min(need, a.length >> 1), every = a.length / pairs; let next = 0, made = 0; for (let i = 0; i < a.length; i++) { if (made < pairs && i >= Math.floor(next) && i + 1 < a.length) { out.push(a[i] + a[i + 1]); i++; made++; next += every; } else out.push(a[i]); } a = out; } return a; }
  function path(c, p, t, x, y, R, extra, more) { if (!more) c.beginPath(); for (let i = 0; i <= N; i++) { const [a, b] = at(p, i, t, extra); i ? c.lineTo(x + a * R, y + b * R) : c.moveTo(x + a * R, y + b * R); } c.closePath(); }
  /* o: { x, y, R, grow 0..1, hot: ring index, sprig: bool, pal: colors }. c is a canvas, or the pen in poster.js that writes a PDF. */
  function draw(c, p, o) {
    const { x, y, R } = o, C = o.pal ? { ...OAK, ...o.pal } : OAK, grow = o.grow ?? 1, g = Math.max(.02, grow), H = R * .1;
    c.save(); c.lineJoin = "round";
    if (o.sprig && g > .55) { const a = o.sprigAt ?? -.86, i = Math.round((a < 0 ? a + 6.28318 : a) / 6.28318 * N) % N, [u, v] = at(p, i, 1.0, 1); sprig(c, x + u * R * g, y + v * R * g, R * .46 * Math.min(1, (g - .55) / .45), a + 1.5708, o.leaf || C.leaf); }
    /* the side of the slice, then its bark */
    c.fillStyle = C.side; for (let k = 6; k >= 1; k--) { path(c, p, 1.065 * g, x, y + H * k / 6 * g, R, 1.6); c.fill(); }
    c.fillStyle = C.bark; path(c, p, 1.065 * g, x, y, R, 1.6); c.fill();
    c.fillStyle = C.rim; path(c, p, 1.012 * g, x, y, R, .5); c.fill();
    const T = p.t, last = T.length - 1, wood = p.long ? [...C.wood, mix(C.line, C.wood[2], .1), mix(C.line, C.wood[2], .2)] : C.wood; c.fillStyle = C.wood[1]; path(c, p, g, x, y, R); c.fill();
    /* which outer lines to draw: all of them while there is room, then as many as the paper or screen can hold (o.gap, in radii) */
    const gap = o.gap || .004, line = new Uint8Array(last + 1); if (p.long) { let was = 2; for (let i = last - 1; i >= 0; i--) if (p.bold[i]) line[i] = 2; for (let i = last - 1; i >= 0; i--) { if (line[i] === 2) { was = T[i]; continue; } let next = 0; for (let k = i - 1; k >= 0 && T[i] - T[k] < gap; k--) if (line[k] === 2) { next = 1; break; } if (was - T[i] >= gap && !next) { line[i] = 1; was = T[i]; } } } else line.fill(2);
    const pen = (i, w) => { if (p.long) { const b = line[i] === 2; c.lineWidth = b ? R * .0042 : Math.min(R * .0016, Math.max(R * .0006, gap * R * .3)); c.strokeStyle = mix(C.line, C.wood[1], b ? .9 : .5); } else { c.lineWidth = Math.min(R * .0085, Math.max(R * .0009, w * .34)); c.strokeStyle = mix(C.line, C.wood[1], Math.min(1, .28 + w / (R * .012))); } };
    let run = 0; for (let i = last; i >= 0; i = run) {
      /* rings with no line between them share one shape, so a book draws as fast as a letter */
      run = i - 1; while (run >= 0 && !line[run] && p.tone[run] === p.tone[i] && o.hot !== i && o.hot !== run) run--;
      const inner = run >= 0 ? T[run] : 0, w = (T[i] - inner) * R; if (inner > g) continue;
      const lined = (i < last && line[i]) || (g < 1 && T[i] >= g); c.fillStyle = o.hot === i ? C.hot : wood[p.tone[i]]; if (lined) pen(i, w);
      path(c, p, Math.min(T[i], g), x, y, R); if (c.pen) { c.paint(lined); continue; }
      if (run >= 0) path(c, p, inner, x, y, R, 0, true); c.fill("evenodd");
    }
    /* the outer line of each ring sits on top of the ring outside it */
    if (!c.pen) for (let i = last; i >= 0; i--) { const inner = i ? T[i - 1] : 0; if (inner > g || !((i < last && line[i]) || (g < 1 && T[i] >= g))) continue; path(c, p, Math.min(T[i], g), x, y, R); pen(i, (T[i] - inner) * R); c.stroke(); }
    /* a ring too thin to see still lights up when it is touched */
    if (o.hot >= 0 && !c.pen && T[o.hot] !== undefined) { const a = o.hot ? T[o.hot - 1] : 0; if (T[o.hot] - a < .012) { path(c, p, (T[o.hot] + a) / 2, x, y, R); c.lineWidth = R * .014; c.strokeStyle = C.hot; c.stroke(); } }
    if (o.crack !== false && g > .9) { const L = p.crack.l, a = p.crack.a, ox = x + Math.cos(p.off.a) * p.off.d * R, oy = y + Math.sin(p.off.a) * p.off.d * R, q = [Math.cos(a), Math.sin(a)], n = [-q[1], q[0]], W = R * .016; c.fillStyle = C.crack; c.beginPath(); c.moveTo(ox - q[0] * R * .03, oy - q[1] * R * .03); c.quadraticCurveTo(ox + q[0] * R * L * .45 + n[0] * W * 1.3, oy + q[1] * R * L * .45 + n[1] * W * 1.3, ox + q[0] * R * L, oy + q[1] * R * L); c.quadraticCurveTo(ox + q[0] * R * L * .5 - n[0] * W * .3, oy + q[1] * R * L * .5 - n[1] * W * .3, ox - q[0] * R * .03, oy - q[1] * R * .03); c.fill(); }
    c.restore();
  }
  /* two leaves on a short stem. x, y is where the stem meets the bark, and turn leans it away from upright */
  function sprig(c, x, y, s, turn, leaf) {
    const [A, B] = leaf || OAK.leaf; c.save(); c.translate(x, y); c.rotate(Math.max(-1, Math.min(1, turn * .55)));
    c.strokeStyle = B; c.lineWidth = s * .09; c.lineCap = "round"; c.beginPath(); c.moveTo(0, s * .2); c.quadraticCurveTo(s * .03, -s * .05, 0, -s * .24); c.stroke(); c.translate(0, -s * .2);
    const L = (rot, k) => { c.save(); c.rotate(rot); c.scale(k, k); c.fillStyle = A; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-s * .34, -s * .2, -s * .3, -s * .58, 0, -s * .8); c.bezierCurveTo(s * .3, -s * .58, s * .34, -s * .2, 0, 0); c.fill(); c.fillStyle = B; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * .34, -s * .2, s * .3, -s * .58, 0, -s * .8); c.closePath(); c.fill(); c.restore(); };
    L(-.72, .84); L(.5, 1); c.restore();
  }
  /* which ring is under a point given in radii from the middle */
  function hit(p, u, v) { const inside = t => { let w = false; for (let i = 0, j = N - 1; i < N; j = i++) { const [xi, yi] = at(p, i, t), [xj, yj] = at(p, j, t); if (yi > v !== yj > v && u < (xj - xi) * (v - yi) / (yj - yi) + xi) w = !w; } return w; }; let a = 0, b = p.t.length - 1; if (!p.t.length || !inside(1)) return -1; while (a < b) { const m = a + b >> 1; inside(p.t[m]) ? b = m : a = m + 1; } return a; }
  return { plan, draw, hit, sprig, seedOf, squeeze, OAK };
});
