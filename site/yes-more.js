/* What a yes smells, sounds, tastes, feels and looks like, and five thousand of them (2026-12-30; the first screen is site/yes.js).

   Five photographs, each alive where its sense is and still everywhere else: steam goes on rising off the bread and gives way to a
   hand, telephones flash, a candle burns, two hands meet, three hundred red lights blink together as the aviation rules have them do.
   Only what is on the screen is drawn, thirty times a second, and nothing at all where less motion is asked for. No flash is
   brighter than the photograph's own, none covers more than a tenth of it, and never more than two in a second.

   Below: one small sheet a store. As the number rises they turn over from the middle out, and together they are one picture. */
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), fin = v => (Number.isFinite(v) ? v : 0), clamp = (v, a, b) => (v > a ? (v < b ? v : b) : a), TAU = 6.2831853, rnd = (a, b) => a + Math.random() * (b - a);
  const track = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event }, more)); } catch { /* counting never stops the page */ } };
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  /** A round glow, warm or red, brightest in its middle. */
  const glow = (rgb, core = .12) => { const c = canvas(128, 128), g = c.getContext("2d"), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(core, `rgba(${rgb},.72)`); q.addColorStop(.42, `rgba(${rgb},.16)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return c; };
  /** A puff of steam: a soft round eaten into by noise, no two alike. */
  const puff = seed => { const s = 96, c = canvas(s, s), g = c.getContext("2d"), im = g.createImageData(s, s), h = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); }, n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, u = f * f * (3 - 2 * f), w = k * k * (3 - 2 * k); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - w) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * w; };
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const u = x / s * 2 - 1, v = y / s * 2 - 1, r = Math.hypot(u, v), f = n(x / 17, y / 26) * .55 + n(x / 8, y / 13) * .3 + n(x / 4, y / 6) * .15, a = clamp((1 - r) * 1.5, 0, 1) * clamp((f - .34) * 2.7, 0, 1), i = (y * s + x) * 4; im.data[i] = im.data[i + 1] = 236; im.data[i + 2] = 240; im.data[i + 3] = 255 * a * a; } g.putImageData(im, 0, 0); return c; };

  /* ---- each sense: draw(g, w, h, t, dt) on a canvas laid over its photograph; places are parts of the picture ---- */
  const SENSE = {
    smell(box) {
      const P = [0, 1, 2, 3].map(puff), FROM = [[.25, .66], [.33, .64], [.12, .66], [.40, .69], [.05, .74], [.22, .90]], all = [], hand = { x: -9, y: -9, u: 0, v: 0 }; let due = 0;
      box.addEventListener("pointermove", e => { const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; hand.u = clamp((x - hand.x) * 6, -1.4, 1.4); hand.v = clamp((y - hand.y) * 6, -1.4, 1.4); hand.x = x; hand.y = y; }, { passive: true }); box.addEventListener("pointerleave", () => { hand.x = hand.y = -9; });
      return (g, w, h, t, dt) => { due -= dt; if (due <= 0 && all.length < 34) { due = .16; const f = FROM[Math.floor(Math.random() * FROM.length)]; all.push({ x: f[0] + rnd(-.03, .03), y: f[1], u: 0, v: 0, a: rnd(0, TAU), s: rnd(.12, .2), t: 0, life: rnd(3.4, 5.6), k: P[Math.floor(Math.random() * 4)], w: rnd(-.25, .25) }); }
        for (let i = all.length - 1; i >= 0; i--) { const q = all[i]; q.t += dt; const age = q.t / q.life; if (age >= 1) { all.splice(i, 1); continue; } const dx = q.x - hand.x, dy = q.y - hand.y, near = Math.exp(-(dx * dx + dy * dy) / .016); q.u += (hand.u * near * 2.2 + Math.sin(q.y * 9 + t * .7 + q.a) * .05 - q.u * 1.1) * dt; q.v += (hand.v * near * 1.6 - .16 - q.v * 1.0) * dt; q.x += q.u * dt; q.y += q.v * dt;
          const s = q.s * (.7 + age * 1.9), a = Math.sin(Math.min(1, age * 5) * 1.5708) * Math.pow(1 - age, 1.25) * .34; g.save(); g.globalAlpha = clamp(fin(a), 0, 1); g.translate(fin(q.x * w), fin(q.y * h)); g.rotate(q.a + q.t * q.w); g.drawImage(q.k, -s * w / 2, -s * w * .75, s * w, s * w * 1.5); g.restore(); } hand.u *= .9; hand.v *= .9; };
    },
    hear(box) {
      const W = glow("255,252,244", .06), AT = [[.165, .315], [.225, .375], [.245, .265], [.73, .335], [.815, .405], [.785, .205]], on = []; let due = 1.2;
      return (g, w, h, t, dt) => { due -= dt; if (due <= 0) { due = box.dataset.loud ? rnd(.5, .75) : rnd(1.3, 2.9); const p = AT[Math.floor(Math.random() * AT.length)]; on.push({ x: p[0], y: p[1], t: 0 }); }
        for (let i = on.length - 1; i >= 0; i--) { const f = on[i]; f.t += dt; const a = f.t < .05 ? f.t / .05 : Math.exp(-(f.t - .05) * 9); if (f.t > .6) { on.splice(i, 1); continue; } g.globalAlpha = clamp(a, 0, 1); let s = w * .30; g.drawImage(W, f.x * w - s / 2, f.y * h - s / 2, s, s); g.globalAlpha = clamp(a * .10, 0, 1); s = w * 1.5; g.drawImage(W, f.x * w - s / 2, f.y * h - s / 2, s, s); } g.globalAlpha = 1; };
    },
    taste() {
      const F = glow("255,196,110", .2), C = glow("255,236,190", .3); let k = 1, to = 1, due = 0;
      return (g, w, h, t, dt) => { due -= dt; if (due <= 0) { due = rnd(.05, .16); to = rnd(.72, 1.12); } k += (to - k) * Math.min(1, dt * 16); const x = .2325 * w, y = .708 * h; g.globalAlpha = clamp(.30 * k, 0, 1); let s = w * .62; g.drawImage(F, x - s / 2, y - s / 2, s, s); g.globalAlpha = clamp(.8 * k, 0, 1); s = w * .075; const hgt = s * (1.5 + .25 * k); g.drawImage(C, x - s / 2 + Math.sin(t * 7) * w * .0012, y - hgt * .62, s, hgt); g.globalAlpha = 1; };
    },
    feel(box) {
      const W = glow("255,238,210", .2), bits = [], X = .592, Y = .285; let ring = 9, first = false;
      const hit = by => { ring = 0; for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), v = rnd(.18, .75); bits.push({ x: X, y: Y, u: Math.cos(a) * v, v: Math.sin(a) * v * .75 - .1, t: 0, life: rnd(.45, 1.1), s: rnd(.006, .018) }); } box.classList.remove("hit"); void box.offsetWidth; box.classList.add("hit"); if (by) { try { navigator.vibrate && navigator.vibrate([28, 30, 60]); } catch { /* no such thing here */ } } };
      box.addEventListener("ys-hit", () => hit(true));
      return (g, w, h, t, dt) => { if (!first) { first = true; setTimeout(() => hit(false), 500); } ring += dt; if (ring < .5) { const a = 1 - ring / .5; g.globalAlpha = a * .8; let s = w * (.12 + ring * .9); g.drawImage(W, X * w - s / 2, Y * h - s / 2, s, s); g.globalAlpha = a * .55; g.strokeStyle = "#FFF1DC"; g.lineWidth = Math.max(.5, w * .006 * a); g.beginPath(); g.arc(X * w, Y * h, Math.max(0, fin(w * (.03 + ring * .62))), 0, TAU); g.stroke(); }
        for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t > b.life) { bits.splice(i, 1); continue; } b.v += .9 * dt; b.x += b.u * dt; b.y += b.v * dt * w / h; g.globalAlpha = clamp((1 - b.t / b.life) * .9, 0, 1); const s = b.s * w * 2; g.drawImage(W, b.x * w - s / 2, b.y * h - s / 2, s, s); } g.globalAlpha = 1; };
    },
    see() {
      // one light a turbine; in the picture each is lit, so the dark between two blinks is painted: the night sky's own color there
      const R_ = glow("255,40,28", .16), AT = [[.1655, .1035, 1.25], [.444, .161, .8], [.5355, .1775, .72], [.6105, .19, .62], [.6835, .2015, .6], [.752, .208, .58], [.825, .214, .52], [.902, .2195, .5]], dark = glow("22,20,32", .5);
      return (g, w, h, t) => { const p = (t % 2.6) / 2.6, on = p < .46 ? Math.min(1, p / .05) : Math.max(0, 1 - (p - .46) / .12); for (const [x, y, k] of AT) { let s = w * .040 * k; if (on < 1) { g.globalAlpha = 1 - on; g.drawImage(dark, x * w - s / 2, y * h - s / 2, s, s); g.drawImage(dark, x * w - s / 2, y * h - s / 2, s, s); } g.globalAlpha = clamp(on, 0, 1) * .95; s = w * .105 * k; g.drawImage(R_, x * w - s / 2, y * h - s / 2, s, s); } g.globalAlpha = 1; };
    },
  };
  const live = []; let raf = 0, last = 0;
  function frame(now) { raf = 0; if (document.hidden || !live.some(s => s.on)) return; raf = requestAnimationFrame(frame); if (now - last < 31) return; const dt = Math.min(.08, (now - last) / 1000); last = now;
    for (const s of live) if (s.on) { const k = Math.min(1.5, devicePixelRatio || 1), w = Math.round(s.box.clientWidth * k), h = Math.round(s.box.clientHeight * k); if (s.cv.width !== w || s.cv.height !== h) { s.cv.width = w; s.cv.height = h; } s.g.clearRect(0, 0, w, h); s.t += dt; s.draw(s.g, w, h, s.t, dt); } }
  const wake = () => { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }; document.addEventListener("visibilitychange", wake);
  const see = "IntersectionObserver" in window ? new IntersectionObserver(es => { for (const e of es) { const s = live.find(x => x.box === e.target); if (s) s.on = e.isIntersecting; } wake(); }, { threshold: .15 }) : null;
  if (see && !calm.matches) for (const row of document.querySelectorAll(".ys-sr[data-sense]")) { const box = row.querySelector(".ys-sp"), make = SENSE[row.dataset.sense]; if (!box || !make) continue; const cv = canvas(1, 1), g = cv.getContext("2d"); if (!g) break; cv.setAttribute("aria-hidden", "true"); box.querySelector("picture").after(cv); live.push({ box, cv, g, draw: make(box), t: 0, on: false }); see.observe(box); }

  /* ---- hear it: rain, a bell, her voice, and everybody she knows (scripts/voice/README.md) ---- */
  const hb = document.querySelector("[data-hear]"); let au = null;
  if (hb) hb.addEventListener("click", () => { const box = hb.closest(".ys-sp"); if (!au) { au = new Audio("/say/first-bcb70f82.mp3"); au.addEventListener("ended", () => { delete box.dataset.loud; hb.setAttribute("aria-pressed", "false"); }); au.addEventListener("pause", () => { delete box.dataset.loud; hb.setAttribute("aria-pressed", "false"); }); } if (!au.paused) { au.pause(); au.currentTime = 0; return; } au.currentTime = 0; au.play().then(() => { box.dataset.loud = "1"; hb.setAttribute("aria-pressed", "true"); track("yes_hear", {}); }).catch(() => { /* sound is off here */ }); });
  const fb = document.querySelector("[data-feel]"); if (fb) fb.addEventListener("click", () => { fb.closest(".ys-sp").dispatchEvent(new Event("ys-hit")); track("yes_feel", {}); });

  /* ---- five thousand ---- */
  const M = document.querySelector("[data-mosaic]"), rg = document.getElementById("ys5R"), out = document.querySelector("[data-out]"); if (!M || !rg || !out) return;
  const GROUND = "#DCD7CA", cv = M.querySelector("canvas"), g = cv.getContext("2d"), MOST = 5000, im = new Image(); let cols = 0, rows = 0, cell = 0, order = [], turned = null, moving = new Map(), want = 1, w = 0, h = 0, k = 1, loop = 0, begun = false, own = false;
  const num = n => n.toLocaleString(document.documentElement.lang || "en"), of = v => Math.round(Math.exp(Math.log(MOST) * clamp(v, 0, 100) / 100)), back = n => Math.log(Math.max(1, n)) / Math.log(MOST) * 100;
  function lay() { const r = M.getBoundingClientRect(); if (!r.width) return; k = Math.min(2, devicePixelRatio || 1); w = Math.round(r.width * k); h = Math.round(r.height * k); if (cv.width === w && cv.height === h && cols) return; cv.width = w; cv.height = h; const a = w / h; rows = Math.max(1, Math.round(Math.sqrt(MOST / a))); cols = Math.ceil(MOST / rows); cell = w / cols;
    const cx = (cols - 1) * .5, cy = (rows - 1) * .5, jag = i => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5; return v - Math.floor(v); }; order = [...Array(cols * rows).keys()].sort((p, q) => { const d = i => Math.hypot((i % cols - cx) / a * 1.25, Math.floor(i / cols) - cy) + jag(i) * rows * .16; return d(p) - d(q); }); turned = new Uint8Array(cols * rows); moving.clear(); g.fillStyle = GROUND; g.fillRect(0, 0, w, h); for (let i = 0; i < cols * rows; i++) sheetAt(i, 1); const n = shown(); for (let j = 0; j < n; j++) { turned[order[j]] = 1; photoAt(order[j], 1); } }
  const shown = () => Math.round((want - 1) / (MOST - 1) * (cols * rows - 1)) + 1, gap = () => Math.max(1, Math.round(cell * .10));
  function bare(x, y) { g.fillStyle = GROUND; g.fillRect(x, y, Math.ceil(cell) + 1, Math.ceil(h / rows) + 1); }
  function sheetAt(i, q) { const x = i % cols * cell, H = h / rows, y = Math.floor(i / cols) * H, p = gap(), W = (cell - p) * q; bare(x, y); g.fillStyle = "#FFFEFA"; g.fillRect(x + (cell - W) / 2, y + p / 2, W, H - p); if (cell > 9 && q > .5) { g.fillStyle = "#BDB7A8"; const L = Math.max(1, Math.round(k * .7)); for (let j = 1; j < 4; j++) g.fillRect(x + (cell - W) / 2 + W * .18, y + p / 2 + (H - p) * (.12 + j * .19), W * (j === 3 ? .36 : .64), L); } }
  function photoAt(i, q) { const c = i % cols, r = Math.floor(i / cols), x = c * cell, H = h / rows, y = r * H, full = want >= MOST && !moving.size ? 0 : gap(), W = (cell - full) * q; if (!im.naturalWidth) return; const ia = im.naturalWidth / im.naturalHeight, a = w / h, sw = ia > a ? im.naturalHeight * a : im.naturalWidth, sh = ia > a ? im.naturalHeight : im.naturalWidth / a, sx = (im.naturalWidth - sw) * (a < 1.4 ? .78 : .5),   // on a phone, the people rather than the truck
     sy = (im.naturalHeight - sh) / 2; bare(x, y); g.drawImage(im, sx + c / cols * sw, sy + r / rows * sh, sw / cols, sh / rows, x + (cell - W) / 2, y + full / 2, W + (full ? 0 : .8), H - full + (full ? 0 : .8)); }
  function turn(now) { loop = 0; for (const [i, m] of moving) { const q = (now - m.t) / 300; if (q < 0) continue; if (q >= 1) { moving.delete(i); m.on ? photoAt(i, 1) : sheetAt(i, 1); continue; } const e = Math.abs(Math.cos(q * Math.PI)); (q > .5) === m.on ? photoAt(i, e) : sheetAt(i, e); } if (moving.size) loop = requestAnimationFrame(turn); else if (want >= MOST) for (let i = 0; i < cols * rows; i++) photoAt(i, 1); }
  function set(n, quick) { const was = want; want = clamp(n, 1, MOST); out.textContent = num(want); rg.style.setProperty("--p", back(want) + "%"); rg.setAttribute("aria-valuetext", num(want)); if (!cols || !im.naturalWidth) return; const N_ = shown(), now = performance.now(); if (was >= MOST && want < MOST) for (let j = 0; j < order.length; j++) if (turned[order[j]] && !moving.has(order[j])) photoAt(order[j], 1);
    for (let j = 0; j < order.length; j++) { const i = order[j], on = j < N_; if (!!turned[i] === on) continue; turned[i] = on ? 1 : 0; if (quick) on ? photoAt(i, 1) : sheetAt(i, 1); else moving.set(i, { on, t: now + Math.random() * 90 }); } if (quick && want >= MOST) for (let i = 0; i < cols * rows; i++) photoAt(i, 1); if (!loop && moving.size) loop = requestAnimationFrame(turn); }
  const run = () => { if (begun) return; begun = true; if (calm.matches) { rg.value = 100; set(MOST, true); return; } const t0 = performance.now(), go = now => { if (own) return; const q = clamp((now - t0) / 4200, 0, 1), e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; rg.value = e * 100; set(of(e * 100)); if (q < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); };
  rg.addEventListener("input", () => { own = true; set(of(+rg.value)); }); rg.addEventListener("change", () => track("yes_scale", { stores: want })); addEventListener("resize", () => { if (cols) lay(); }, { passive: true });
  if ("IntersectionObserver" in window) { new IntersectionObserver((es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect(); im.onload = () => { lay(); new IntersectionObserver((a, p) => { if (a.some(e => e.isIntersecting)) { p.disconnect(); run(); } }, { threshold: .45 }).observe(M); }; im.onerror = () => { M.hidden = true; }; im.src = "/img/yes/scale.webp"; }, { rootMargin: "700px 0px" }).observe(M); }
})();
