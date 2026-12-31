/* A city of lit stores, as many as somebody says (/pricing, 2026-12-30): one store, ten, five thousand, standing on one grid of streets and seen from further away the more there
   are. Every store drawn is one they asked for: the count on the page and the count in the picture are the same. The sixteen shops are ours (scripts/art/shops/city.cjs), drawn once
   at night on nothing; the name on every board is the visitor's own, and it stays on their machine.
     plCity(canvas, { n, name, mid: [x, y], box: [w, h], max }) → { set(n, now), sign(name), size(), n }
       mid: the middle of the room the stores may take, box: how much of the canvas that is; max: dots a unit at most
     plDial(root, { n, change(n, by) }) → { set(n, by), run(city), stop(), n }
       the count beside it: a number to type ([data-count]), a slider that goes up by times ([data-range]) and marks to press ([data-to])
   Nothing here runs by itself: it draws while something moves, and then stops. */
(() => {
  const W = 510, H = 378, K = 44, X0 = -5.8, Y1 = 5.7, COLS = 4, KINDS = 16, DX = 8.9, DY = 7.7, YAW = -29 * Math.PI / 180, SP = .5, C = Math.cos(YAW), S = Math.sin(YAW);
  // each board: its top left, top right and bottom left corners, in units from the picture's own corner (city.cjs prints them)
  const BOARD = [[5.116,4.603,7.775,3.866,5.116,4.915],[2.919,4.983,4.226,4.732,2.919,5.278],[5.702,4.265,7.058,3.889,5.702,4.49],[5.155,4.535,7.814,3.798,5.155,4.847],[5.297,4.509,7.606,3.869,5.297,4.821],[5.846,4.157,7.508,3.696,5.846,4.52],[5.079,3.427,7.178,2.845,5.079,3.791],[5.364,4.143,6.807,3.743,5.364,4.507],[2.948,5.085,4.566,4.636,2.948,5.466],[5.588,4.674,7.25,4.213,5.588,4.986],[5.576,4.262,7.229,3.803,5.576,4.573],[5.506,3.925,7.43,3.392,5.506,4.306],[5.107,4.578,7.241,3.986,5.107,4.89],[5.627,4.162,7.813,3.556,5.627,4.56],[5.844,4.112,7.506,3.651,5.844,4.476],[5.23,3.459,7.241,2.901,5.23,3.857]];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches, hash = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  // the colour of each shop's light from far away, and the four that stand nearest the first, which have a picture for looking at closely
  const LIT = [0, 0, 0, 1, 1, 2, 0, 1, 0, 3, 0, 0, 3, 0, 0, 1], NEAR = [0, 4, 10, 12], GLOW = [["255,214,150", "255,176,96"], ["255,176,100", "255,120,64"], ["255,140,110", "255,84,64"], ["176,232,255", "96,190,220"]];
  let sheets = null, coming = null, closer = null, near_ = null; const glow = [];
  /** The picture, at its own size and at half of it four times over: a store the size of a fingernail is drawn from a picture that size. */
  const load = () => coming || (coming = new Promise((ok, no) => { const i = new Image(); i.onload = () => { const out = [i]; let from = i, w = i.width, h = i.height; for (let k = 0; k < 4; k++) { w = Math.ceil(w / 2); h = Math.ceil(h / 2); const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(from, 0, 0, w, h); out.push(c); from = c; } sheets = out; ok(); }; i.onerror = no; i.src = "/img/shops/city.webp"; }));
  const come = () => { if (near_) return; near_ = new Image(); near_.onload = () => { closer = near_; for (const f of all) f(); }; near_.src = "/img/shops/city-near.webp"; }, all = new Set();
  const lamp = c => { if (glow[c]) return glow[c]; const e = glow[c] = document.createElement("canvas"); e.width = e.height = 48; const x = e.getContext("2d"), r = x.createRadialGradient(24, 24, 0, 24, 24, 24); r.addColorStop(0, `rgba(${GLOW[c][0]},1)`); r.addColorStop(.18, `rgba(${GLOW[c][0]},.62)`); r.addColorStop(.42, `rgba(${GLOW[c][1]},.16)`); r.addColorStop(1, `rgba(${GLOW[c][1]},0)`); x.fillStyle = r; x.fillRect(0, 0, 48, 48); return e; };
  /** Which corner of the grid each store takes: outward from the first, in the shape of the room there is, with an avenue every few streets and an edge nobody drew with a compass.
   *  Each one: right, down, which shop, and its place in the order they are painted in, the furthest first. */
  const plots = new Map(), MOST = 5000, plot = ratio => {
    const key = Math.round(ratio * 5), had = plots.get(key); if (had) return had; const q = key / 5, r = Math.ceil(Math.sqrt(MOST) * .95 * Math.max(Math.sqrt(q), 1 / Math.sqrt(q))) + 6, out = [];
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const x = i * DX + Math.floor((i + 3) / 6) * 5, y = j * DY + Math.floor((j + 4) / 8) * 5, sx = C * x + S * y, sy = SP * S * x - SP * C * y, d = Math.hypot(sx / Math.sqrt(q), sy * Math.sqrt(q)), a = Math.atan2(sy, sx); if (i > -5 && i < 5 || d < 1e4) out.push([sx, sy, i || j ? Math.floor(hash(i * 31 + j * 17) * KINDS) : 0, d * (1 + .10 * Math.sin(a * 3 + 1) + .06 * Math.sin(a * 7) + .05 * (hash(i * 7 - j * 13) - .5))]); }
    out.sort((m, n) => m[3] - n[3]); out.length = MOST; const deep = out.map((p, i) => i).sort((m, n) => out[m][1] - out[n][1]); // how far the first so many reach, each way, so the camera can hold exactly them
    const reach = new Float32Array(MOST * 4); let l = 0, r2 = 0, t = 0, b = 0; out.forEach((p, i) => { l = Math.min(l, p[0]); r2 = Math.max(r2, p[0]); t = Math.min(t, p[1]); b = Math.max(b, p[1]); reach.set([l, r2, t, b], i * 4); }); const made = { at: out, deep, reach }; plots.set(key, made); return made; };

  window.plCity = (cv, o = {}) => {
    const g = cv.getContext("2d"); let w = 0, h = 0, dpr = 1, n = o.n || 1, at = n, k = 0, ox = 0, oy = 0, name = o.name || "", raf = 0, last = 0, shown = 0;
    const mid = () => (typeof o.mid === "function" ? o.mid() : o.mid) || [.5, .5], box = () => (typeof o.box === "function" ? o.box() : o.box) || [.9, .8];
    /** Where the camera is for so many: over the middle of them, and as near as their edges allow. A store is 11.6 across and 8.6 tall. */
    const view = q => { const [bw, bh] = box(), A = w * bw, B = h * bh, P = plot(clamp(A / B, .4, 3)), i = clamp(q, 1, MOST) - 1, lo = Math.floor(i), f = i - lo, hi = Math.min(MOST - 1, lo + 1), e = j => P.reach[lo * 4 + j] * (1 - f) + P.reach[hi * 4 + j] * f, [l, r, t, b] = [e(0) + X0, e(1) - X0, e(2) - Y1, e(3) + H / K - Y1], z = Math.min(A / (r - l), B / (b - t), o.max || 46); return [z, (l + r) / 2, (t + b) / 2]; };
    /** The name on a board: its three corners say how the board leans, and the letters lean with it. */
    const text = (kind, x, y, z) => { const b = BOARD[kind], bw = Math.hypot(b[2] - b[0], b[3] - b[1]) * z, bh = Math.abs(b[5] - b[1]) * z; if (bh < 5 || !name) return; const T = 100, L = T * bw / bh; g.save(); g.setTransform(dpr * (b[2] - b[0]) * z / L, dpr * (b[3] - b[1]) * z / L, 0, dpr * (b[5] - b[1]) * z / T, dpr * (x + b[0] * z), dpr * (y + b[1] * z)); let s = 66; const font = v => { g.font = `600 ${v}px Newsreader,"Noto Serif SC",Georgia,serif`; }; font(s); const need = g.measureText(name).width; if (need > L * .88) font(s = Math.max(12, s * L * .88 / need)); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#FFF3D6"; g.fillText(name, L / 2, T * .54); g.restore(); };
    const draw = () => {
      if (!sheets || !w) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = "high";
      const [bw, bh] = box(), P = plot(clamp(w * bw / (h * bh), .4, 3)), [mx, my] = mid(), cx = w * mx - ox * k, cy = h * my - oy * k, lod = clamp(Math.floor(Math.log2(K / (k * dpr)) + .15), 0, 4), sh = sheets[lod], f = 1 / (1 << lod), dw = W / K * k, dh = H / K * k, far = clamp((11 - k) / 8, 0, 1), dim = 1 - .62 * far;
      for (const i of P.deep) { if (i >= at) continue; const p = P.at[i], up = clamp(at - i, 0, 1), x = cx + (p[0] + X0) * k, y = cy + (p[1] - Y1) * k + (1 - up) * 5 * k, kind = p[2]; if (x > w || y > h || x + dw < 0 || y + dh < 0) continue; g.globalAlpha = up * dim; const big = closer && NEAR.indexOf(kind); if (k * dpr > 52 && big >= 0 && closer) g.drawImage(closer, (big % 2) * closer.width / 2, Math.floor(big / 2) * closer.height / 2, closer.width / 2, closer.height / 2, x, y, dw, dh); else g.drawImage(sh, (kind % COLS) * W * f, Math.floor(kind / COLS) * H * f, W * f, H * f, x, y, dw, dh); if (up === 1) text(kind, x, y, k); }
      // from far away a store is its lights
      if (far > 0) { const r = Math.max(6.5, 7.2 * k), wide = 74 * k; g.globalCompositeOperation = "lighter"; g.globalAlpha = .085 * far; for (let i = 0; i < at - 1; i += 13) { const p = P.at[i]; g.drawImage(lamp(1), cx + p[0] * k - wide / 2, cy + p[1] * k - wide / 2, wide, wide); } for (let c = 0; c < 4; c++) { const L = lamp(c); g.globalAlpha = far * [1, .95, .8, .7][c]; for (let i = 0; i < at - 1; i++) { if (LIT[P.at[i][2]] !== c) continue; const p = P.at[i], z = r * (.5 + .9 * hash(i * 3)); g.drawImage(L, cx + (p[0] + .7) * k - z / 2, cy + (p[1] - .7) * k - z / 2, z, z); } } g.globalCompositeOperation = "source-over"; } g.globalAlpha = 1; shown++; if (k * dpr > 52 && n < 9) come();
    };
    const stand = () => { [k, ox, oy] = view(Math.max(at, 1)); };
    const step = now => { raf = 0; const dt = Math.min(.05, (now - (last || now - 16)) / 1000); last = now; at += (n - at) * (1 - Math.exp(-dt * 7)); if (Math.abs(n - at) < (n > 50 ? .5 : .02)) at = n; const [kt, xt, yt] = view(Math.max(at, 1)), e = 1 - Math.exp(-dt * 11); k += (kt - k) * e; ox += (xt - ox) * e; oy += (yt - oy) * e; const there = at === n && Math.abs(kt - k) < kt * .002; if (there) stand(); draw(); if (there) last = 0; else raf = requestAnimationFrame(step); };
    const go = () => { if (!raf && sheets) raf = requestAnimationFrame(step); };
    const me = { get n() { return n; }, get drawn() { return shown; }, get ready() { return !!sheets && w > 0; },
      size() { const b = cv.getBoundingClientRect(); if (!b.width) return; w = b.width; h = b.height; dpr = clamp(devicePixelRatio || 1, 1, 2); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); stand(); draw(); },
      set(v, now) { n = clamp(Math.round(v) || 1, 1, 5000); if (now || calm()) { at = n; stand(); draw(); } else go(); }, sign(s) { name = String(s || "").slice(0, 24); if (!raf) draw(); } };
    all.add(() => { if (!raf) draw(); }); load().then(() => { me.size(); cv.classList.add("on"); }).catch(() => { /* the page says it in words */ });
    new ResizeObserver(() => me.size()).observe(cv); if (document.fonts) document.fonts.load('600 30px Newsreader').then(() => { if (!raf) draw(); }).catch(() => {});
    return me;
  };

  const MANY = 5000, toT = n => Math.round(Math.log(n) / Math.log(MANY) * 1000), toN = t => { const v = Math.exp(Math.log(MANY) * t / 1000), k = v < 20 ? 1 : v < 100 ? 5 : v < 500 ? 10 : v < 1000 ? 50 : 100; return clamp(Math.round(v / k) * k, 1, MANY); }, num = n => n.toLocaleString("en-US");
  window.plDial = (root, o) => {
    const box = root.querySelector("[data-count]"), bar = root.querySelector("[data-range]"), marks = [...root.querySelectorAll("[data-to]")], unit = root.querySelector("[data-loc]"), said = n => (unit ? unit.dataset[n === 1 ? "one" : "many"] || unit.textContent : ""); let n = o.n, sweep = 0;
    const show = () => { if (document.activeElement !== box) box.value = num(n); box.style.setProperty("--c", String(n).length + (n > 999 ? .5 : 0)); const t = toT(n); bar.value = t; bar.style.setProperty("--p", `calc(${t / 10}% + ${(15 - t * .03).toFixed(1)}px)`); bar.setAttribute("aria-valuetext", `${num(n)} ${said(n)}`); if (unit) unit.textContent = said(n); marks.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.to === n))); };
    const stop = () => { if (sweep) cancelAnimationFrame(sweep); sweep = 0; }, set = (v, by) => { n = clamp(Math.round(v) || 1, 1, MANY); show(); o.change(n, by || ""); };
    bar.addEventListener("input", () => { stop(); set(toN(+bar.value), "slider"); }); marks.forEach(b => { b.style.setProperty("--at", toT(+b.dataset.to) / 10 + "%"); b.addEventListener("click", () => { stop(); set(+b.dataset.to, "mark"); }); });
    box.addEventListener("focus", () => { stop(); box.select(); }); box.addEventListener("input", () => { const v = +box.value.replace(/\D/g, "") || 0; if (v) set(v, "typed"); box.style.setProperty("--c", Math.max(1, box.value.length)); }); box.addEventListener("blur", () => { box.value = num(n); show(); }); show();
    /** What the page does first: from one store to as many as it opens on, once. A hand on anything ends it. */
    const run = city => { const end = n; if (calm()) return; let t0 = 0; const go = now => { if (!city.ready) { sweep = requestAnimationFrame(go); return; } t0 = t0 || now + 650; const q = clamp((now - t0) / 2300, 0, 1), e = q * q * (3 - 2 * q); set(Math.exp(Math.log(end) * e), "run"); sweep = q < 1 ? requestAnimationFrame(go) : 0; }; city.set(1, true); set(1, "run"); sweep = requestAnimationFrame(go); };
    return { set, stop, run, show, get n() { return n; } };
  };
})();
