/* Before and after (2026-12-30). The founder: "a 100,000x better before/after comparison".

   Before is the wall of whoever opens a shop by hand: the agencies' forms, the notes they left themselves, the opening date crossed
   out twice, and one string that runs from each to the next, because each waits on another. Pull the string: the pins go one after
   the other, everything comes down, and the only thing still on the wall is the shop, open. What was on the notes is beside it, line by line,
   with what Odelia does instead. The two pictures of the shop are the plan page's own, one place, shut and open.

   The string is a chain of points that keep their distance (Verlet); a pin holds the point it's on. Nothing runs when nothing moves. */
(() => {
  const box = document.getElementById("before-after"), { t, track } = window.placettaPage || {}; if (!box || !t) return;
  const $ = s => box.querySelector(s), wall = $("[data-pl-wall]"), cv = $("[data-pl-rope]"), g = cv.getContext("2d"), tag = $("[data-pl-tag]"), shop = $("[data-pl-shop]"), again = $("[data-pl-again]"), all = [...wall.querySelectorAll(".pl-i")], calm = matchMedia("(prefers-reduced-motion:reduce)");
  if (!g) return; if (calm.matches) { box.classList.add("on", "pl-done"); again.hidden = true; return; }
  const M = 9, OUT = 60, clamp = (v, a, b) => v > a ? (v < b ? v : b) : a, num = v => Number.isFinite(v) ? v : 0;
  let W = 0, H = 0, D = 1, room = 0, P = [], pins = [], fall = [], raf = 0, last = 0, hold = null, pull = 0, near = false, still = 0, up = false, order = [];
  /** The order the string takes: across the wall and back, and through the shop, as a hand would have strung it. */
  const string = () => { const phone = innerWidth < 768, by = phone ? [3, 0, 1, 2, "s", 5, 7, 9, 6] : [3, 0, 1, 2, 4, 5, "s", 7, 9, 6, 10, 8]; return by.filter(i => i === "s" || (all[i] && getComputedStyle(all[i]).display !== "none")); };
  const pinAt = e => { const x = e.offsetLeft + e.offsetWidth / 2, a = (parseFloat(getComputedStyle(e).getPropertyValue("--r")) || 0) * Math.PI / 180; void a; return { x, y: e.offsetTop + 10 }; };
  function hang() {
    W = wall.clientWidth; H = wall.clientHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = (W + OUT * 2) * D; cv.height = (H + OUT * 2) * D; Object.assign(cv.style, { left: -OUT + "px", top: -OUT + "px", width: W + OUT * 2 + "px", height: H + OUT * 2 + "px" });
    order = string(); pins = order.map(i => { const e = i === "s" ? shop : all[i]; return { ...pinAt(e), e, shop: i === "s", held: true }; }); P = [];
    // from the first pin to the last, then a loose end with the tag on it
    const put = (x, y, pin = -1) => P.push({ x, y, u: x, v: y, pin, d: 0 });
    pins.forEach((p, k) => { if (k) { const q = pins[k - 1], far = Math.hypot(p.x - q.x, p.y - q.y); for (let i = 1; i < M; i++) { const u = i / M; put(q.x + (p.x - q.x) * u, q.y + (p.y - q.y) * u + Math.sin(u * Math.PI) * far * .12); } } put(p.x, p.y, k); });
    room = W - tag.offsetWidth + 6; const e = pins[pins.length - 1], n = 12, to = innerWidth < 768 ? { x: W - tag.offsetWidth * 1.02, y: H - 86 } : { x: W - tag.offsetWidth * .84, y: H - 96 }; for (let i = 1; i <= n; i++) put(e.x + (to.x - e.x) * i / n, e.y + (to.y - e.y) * i / n);
    for (let i = 1; i < P.length; i++) P[i].d = Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y) * (i > P.length - n ? 1 : 1.015); fall = []; still = 0; up = true; all.forEach(x => { x.style.transform = ""; x.style.visibility = ""; });
  }
  const paint = () => {
    g.setTransform(D, 0, 0, D, OUT * D, OUT * D); g.clearRect(-OUT, -OUT, W + OUT * 2, H + OUT * 2); g.lineCap = g.lineJoin = "round";
    const way = (dx, dy) => { g.beginPath(); g.moveTo(num(P[0].x) + dx, num(P[0].y) + dy); for (let i = 1; i < P.length - 1; i++) g.quadraticCurveTo(num(P[i].x) + dx, num(P[i].y) + dy, num((P[i].x + P[i + 1].x) / 2) + dx, num((P[i].y + P[i + 1].y) / 2) + dy); const z = P[P.length - 1]; g.lineTo(num(z.x) + dx, num(z.y) + dy); };
    way(3, 7); g.strokeStyle = "rgba(60,40,14,.16)"; g.lineWidth = 3; g.stroke(); way(0, 0); g.strokeStyle = "#B92B1C"; g.lineWidth = 2.6; g.stroke(); g.setLineDash([2.5, 4]); way(-.4, -.5); g.strokeStyle = "rgba(255,150,130,.75)"; g.lineWidth = 1; g.stroke(); g.setLineDash([]);
    const z = P[P.length - 1], y = P[P.length - 4], a = Math.atan2(z.y - y.y, z.x - y.x); tag.style.transform = `translate3d(${num(z.x - 14).toFixed(1)}px,${num(z.y - 26).toFixed(1)}px,0) rotate(${clamp(num(a) * 57.3 - 62, -46, 46).toFixed(1)}deg)`;
  };
  function step(dt) {
    const k = P.length - 1, z = P[k]; let e = 0;
    for (const p of P) { if (p.pin >= 0 && pins[p.pin].held) continue; const u = (p.x - p.u) * .982, v = (p.y - p.v) * .982; p.u = p.x; p.v = p.y; p.x += u; p.y += v + 1500 * dt * dt; e += Math.abs(u) + Math.abs(v); }
    if (hold) { z.x += (hold.x - z.x) * .6; z.y += (hold.y - z.y) * .6; } else if (!pull && z.x > room) z.x = room;                              // the whole tag stays on the wall, however long its word is
    if (pull) { // the hand goes on, out of the picture, and the string goes with it
      pull += dt; const s = pull * pull; z.x += (90 + 5200 * s) * dt; z.y += (260 + 3600 * s) * dt; const go = Math.floor(pull / .06); for (let i = pins.length - 1, n = 0; i >= 0 && n < go; i--, n++) if (pins[i].held) { pins[i].held = false; if (!pins[i].shop) fall.push({ e: pins[i].e, x: 0, y: 0, a: 0, u: 60 + Math.random() * 190 * (n % 2 ? 1 : -.7), v: -90 - Math.random() * 120, w: (Math.random() - .5) * 150, s: Math.random() * 7, r: parseFloat(getComputedStyle(pins[i].e).getPropertyValue("--r")) || 0 }); }
    }
    for (let n = 0; n < 14; n++) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], x = b.x - a.x, y = b.y - a.y, far = Math.hypot(x, y) || 1, over = far - b.d; if (over <= 0 && !(a.pin >= 0 || b.pin >= 0)) { if (over > -b.d * .3) continue; } const fa = a.pin >= 0 && pins[a.pin].held ? 0 : 1, fb = (b.pin >= 0 && pins[b.pin].held) || (hold && i === k) || (pull && i === k) ? 0 : 1, s = fa + fb; if (!s || over < 0) continue; const m = over / far / s; a.x += x * m * fa; a.y += y * m * fa; b.x -= x * m * fb; b.y -= y * m * fb; }
    for (const f of fall) { f.v += 2100 * dt; f.v *= 1 - .5 * dt; f.u *= 1 - .7 * dt; f.s += dt * 7; f.x += (f.u + Math.sin(f.s) * 90) * dt; f.y += f.v * dt; f.a += (f.w + Math.sin(f.s) * 60) * dt; f.e.style.transform = `translate3d(${num(f.x).toFixed(1)}px,${num(f.y).toFixed(1)}px,0) rotate(${num(f.r + f.a).toFixed(1)}deg)`; }
    return e / P.length;
  }
  const beat = now => { raf = 0; if (!near && !pull) return; const dt = clamp((now - (last || now)) / 1000, .004, .024); last = now; const e = step(dt); paint(); still = e < .03 && !hold && !pull ? still + 1 : 0; if (pull > 1.55 && fall.every(f => f.y > H * .9 + 260 || f.y > innerHeight)) return done(); if (still < 40) raf = requestAnimationFrame(beat); };
  const wake = () => { if (!raf && up) { last = 0; still = 0; raf = requestAnimationFrame(beat); } };
  const go = how => { if (pull) return; hold = null; pull = .001; track("before_pull", { how }); wake(); };
  const done = () => { up = false; pull = 0; all.forEach(e => { e.style.visibility = "hidden"; }); box.classList.add("pl-done"); };
  tag.addEventListener("pointerdown", e => { if (e.button || pull) return; e.preventDefault(); const r = wall.getBoundingClientRect(); hold = { x: e.clientX - r.left, y: e.clientY - r.top, x0: e.clientX, y0: e.clientY, far: 0 }; tag.setPointerCapture(e.pointerId); wake(); });
  tag.addEventListener("pointermove", e => { if (!hold) return; const r = wall.getBoundingClientRect(); hold.x = e.clientX - r.left; hold.y = e.clientY - r.top; hold.far = Math.max(hold.far, Math.hypot(e.clientX - hold.x0, e.clientY - hold.y0)); if (hold.far > 84) go("drag"); });
  const drop = e => { if (!hold) return; const h = hold; hold = null; if (e.type === "pointerup" && h.far < 8) go("press"); else wake(); }; tag.addEventListener("pointerup", drop); tag.addEventListener("pointercancel", drop); tag.addEventListener("click", e => { if (!e.detail) go("key"); });
  // a hand that brushes the string moves it
  let mx = 0, my = 0; wall.addEventListener("pointermove", e => { if (!up || pull || hold || e.pointerType === "touch") return; const r = wall.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, u = clamp(x - mx, -24, 24), v = clamp(y - my, -24, 24); mx = x; my = y; let hit = false; for (const p of P) { if (Math.hypot(p.x - x, p.y - y) < 30) { p.u -= u * .16; p.v -= v * .16; hit = true; } } if (hit) wake(); }, { passive: true });
  again.addEventListener("click", () => { box.classList.remove("pl-done"); hang(); paint(); wake(); tag.focus({ preventScroll: true }); });
  box.classList.add("on"); hang(); paint(); let w0 = innerWidth; addEventListener("resize", () => { if (innerWidth === w0 || !up || pull) return; w0 = innerWidth; hang(); paint(); wake(); });
  new IntersectionObserver(es => { near = es[es.length - 1].isIntersecting; if (near) wake(); }, { rootMargin: "80px 0px" }).observe(wall);
})();
