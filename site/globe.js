/* The globe on /visas and /together: every country as a shape you can touch, colored by whether the travelers chosen need a
   visa there. A plain canvas, no library. The shapes are Natural Earth's (scripts/world-shapes.mjs writes
   site/data/world.json); what the colors mean and everything around the globe is site/world.js.

   How it stays light: each border is kept as points on a unit ball, so turning the globe is nine multiplications a point
   and no trigonometry; places that share a color are filled as one path; nothing is drawn while the globe is off the
   screen, the tab is hidden or nothing moves. With reduced motion it neither spins nor flies: it is there, turned.

   Every number that reaches the canvas is made sane where it is computed (a radius is never negative, an angle never NaN):
   docs/LESSONS.md, rule 2. scripts/globe-test.mjs draws it at its extremes on a canvas that throws. */
(() => {
  const RAD = Math.PI / 180, TAU = Math.PI * 2;
  const sane = (x, d) => (Number.isFinite(x) ? x : d);
  const clamp = (x, a, b) => { x = sane(x, a); return x < a ? a : x > b ? b : x; };
  const ease = t => { t = clamp(t, 0, 1); return 1 - (1 - t) ** 3; };
  const swing = t => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; };
  const wrap = a => { a = sane(a, 0) % 360; return a > 180 ? a - 360 : a <= -180 ? a + 360 : a; };
  const unit = (lng, lat) => { const c = Math.cos(lat * RAD); return [c * Math.cos(lng * RAD), c * Math.sin(lng * RAD), Math.sin(lat * RAD)]; };
  const apart = (a, b) => Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1));
  /* how the ball is turned: the middle of the picture is this longitude and latitude */
  const turn = (lng, lat) => ({ a: Math.cos(lng * RAD), b: Math.sin(lng * RAD), c: Math.cos(lat * RAD), d: Math.sin(lat * RAD) });
  /* a point of the ball as the eye sees it: right, up, and toward the eye (behind the globe when that is 0 or less) */
  const see = (v, m) => { const k = m.a * v[0] + m.b * v[1]; return [m.a * v[1] - m.b * v[0], m.c * v[2] - m.d * k, m.d * v[2] + m.c * k]; };
  /* and back: the longitude and latitude under a point of the picture, or null off the ball */
  const under = (x, y, m) => {
    const q = 1 - x * x - y * y; if (!(q >= 0)) return null;
    const z = Math.sqrt(q), k = m.c * z - m.d * y, pz = m.d * z + m.c * y;
    return [Math.atan2(m.a * x + m.b * k, m.a * k - m.b * x) / RAD, Math.asin(clamp(pz, -1, 1)) / RAD];
  };

  /* A place's color says what its visitors need; the page's own words say it too, so nobody has to tell green from white. */
  const COLOR = { free: [45, 178, 104], easy: [159, 224, 184], first: [255, 255, 255], open: [232, 238, 243], no: [206, 214, 222], home: [255, 203, 61], dim: [239, 245, 250] };
  const css = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;

  /* site/data/world.json, as rings of points on the ball. A long straight border (the 49th parallel) gets points along it,
     so it bends with the globe instead of cutting through it. */
  function build(w) {
    const lines = w.arcs.map(a => {
      const p = []; let x = 0, y = 0;
      for (let i = 0; i < a.length; i += 2) {
        const X = x + a[i], Y = y + a[i + 1];
        if (i) { const n = Math.ceil(Math.max(Math.abs(X - x) * Math.cos(Y / w.q * RAD), Math.abs(Y - y)) / w.q / 4); for (let k = 1; k < n; k++) p.push(unit((x + (X - x) * k / n) / w.q, (y + (Y - y) * k / n) / w.q)); }
        p.push(unit(X / w.q, Y / w.q)); x = X; y = Y;
      }
      return p;
    });
    const places = {};
    const at = cc => places[cc] || (places[cc] = { cc, rings: [], pin: null, size: 0, now: COLOR.first, from: COLOR.first, to: COLOR.first, t0: 0, dot: true });
    for (const [cc, polys] of Object.entries(w.shapes)) {
      const p = at(cc);
      for (const poly of polys) p.rings.push(poly.map(ring => {
        const pts = []; for (const i of ring) { const l = i < 0 ? [...lines[~i]].reverse() : lines[i]; for (let k = 0; k < l.length - 1; k++) pts.push(l[k]); }
        const f = new Float32Array(pts.length * 3); pts.forEach((v, k) => f.set(v, k * 3)); return f;
      }));
    }
    for (const [cc, [lng, lat, size]] of Object.entries(w.pins)) { const p = at(cc); p.pin = unit(lng, lat); p.lng = lng; p.lat = lat; p.size = size; }
    for (const p of Object.values(places)) p.dot = !p.rings.length || p.size < 1.1;   // too small to see as a shape: a dot too
    return places;
  }

  const X = new Float32Array(6000), Y = new Float32Array(6000), Z = new Float32Array(6000);
  /* One ring, onto the canvas's current path. Where it goes behind the globe it follows the globe's edge to where it comes
     back. Answers whether any of it is in sight. */
  function trace(ctx, ring, m, cx, cy, R) {
    const n = Math.min(ring.length / 3, 6000); let any = false, all = true;
    for (let i = 0, j = 0; i < n; i++, j += 3) {
      const px = ring[j], py = ring[j + 1], pz = ring[j + 2], k = m.a * px + m.b * py;
      X[i] = m.a * py - m.b * px; Y[i] = m.c * pz - m.d * k; Z[i] = m.d * pz + m.c * k;
      if (Z[i] > 0) any = true; else all = false;
    }
    if (!any || n < 3) return false;
    if (all) { ctx.moveTo(cx + X[0] * R, cy - Y[0] * R); for (let i = 1; i < n; i++) ctx.lineTo(cx + X[i] * R, cy - Y[i] * R); ctx.closePath(); return true; }
    const rim = (i, j) => { const t = Z[i] / (Z[i] - Z[j]); return Math.atan2(-(Y[i] + (Y[j] - Y[i]) * t), X[i] + (X[j] - X[i]) * t); };
    const round = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; ctx.arc(cx, cy, R, a, a + d, d < 0); };
    let s = 0; while (s < n && !(Z[s] <= 0 && Z[(s + 1) % n] > 0)) s++;
    let left = null, begin = 0;
    for (let k = 0; k < n; k++) {
      const i = (s + k) % n, j = (i + 1) % n;
      if (Z[i] <= 0 && Z[j] > 0) {
        const e = sane(rim(i, j), 0);
        if (left === null) { begin = e; ctx.moveTo(cx + Math.cos(e) * R, cy + Math.sin(e) * R); } else round(left, e);
        ctx.lineTo(cx + X[j] * R, cy - Y[j] * R);
      } else if (Z[i] > 0 && Z[j] > 0) ctx.lineTo(cx + X[j] * R, cy - Y[j] * R);
      else if (Z[i] > 0) { left = sane(rim(i, j), 0); ctx.lineTo(cx + Math.cos(left) * R, cy + Math.sin(left) * R); }
    }
    if (left !== null) round(left, begin);
    ctx.closePath();
    return true;
  }
  const shape = (ctx, p, m, cx, cy, R, least) => { let any = false; for (const poly of p.rings) for (const ring of poly) if (!(ring.length < least)) any = trace(ctx, ring, m, cx, cy, R) || any; return any; };

  /* The way between two places: the shortest one on the ball, lifted off it in the middle. */
  function hop(a, b, t) {
    const w = apart(a, b), s = Math.sin(w), high = 1 + clamp(0.06 + w * 0.13, 0, 0.36) * Math.sin(Math.PI * clamp(t, 0, 1));
    const p = s < 1e-4 ? 1 - t : Math.sin((1 - t) * w) / s, q = s < 1e-4 ? t : Math.sin(t * w) / s;
    return [(a[0] * p + b[0] * q) * high, (a[1] * p + b[1] * q) * high, (a[2] * p + b[2] * q) * high];
  }

  /* The side of the globe that shows the most of some places (big ones count for more, up to a point), and with them a few that
     must be seen if they can be: the picture people send faces what its number is about. */
  function side(some, also) {
    const all = [...some.map(p => [p, 3 + Math.min(p.size || 0, 14) ** 1.5]), ...(also || []).map(p => [p, 26])].filter(([p]) => p && p.pin); let top = { n: 0, lng: 0, lat: 10 };
    for (let lat = -20; lat <= 40; lat += 10) for (let lng = -180; lng < 180; lng += 10) {
      const v = unit(lng, lat); let n = 0; for (const [p, w] of all) { const d = p.pin[0] * v[0] + p.pin[1] * v[1] + p.pin[2] * v[2]; if (d > 0.25) n += d * w; }
      if (n > top.n) top = { n, lng, lat };
    }
    return top;
  }

  /* where a point of a flight is drawn: it may stand a little off the globe's edge, never out of the picture */
  const near = ([x, y, z]) => { const r = Math.hypot(x, y); return r > 1.045 ? [x / r * 1.045, y / r * 1.045, z] : [x, y, z]; };

  /* the air around it and the sea, lit from the top left */
  function sea(ctx, cx, cy, R) {
    const air = ctx.createRadialGradient(cx, cy, R * 0.98, cx, cy, R * 1.06);
    air.addColorStop(0, "rgba(163,203,234,.5)"); air.addColorStop(1, "rgba(163,203,234,0)");
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.06, 0, TAU); ctx.fillStyle = air; ctx.fill();
    const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.42, R * 0.1, cx, cy, R);
    g.addColorStop(0, "#D9ECFB"); g.addColorStop(0.62, "#BEDCF4"); g.addColorStop(1, "#A3CBEA");
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = g; ctx.fill();
  }
  /* the shade of a ball, over the land and under the dots and the faces */
  function shade(ctx, cx, cy, R) {
    const g = ctx.createRadialGradient(cx - R * 0.32, cy - R * 0.36, R * 0.25, cx, cy, R * 1.02);
    g.addColorStop(0, "rgba(14,44,86,0)"); g.addColorStop(0.7, "rgba(14,44,86,.03)"); g.addColorStop(1, "rgba(14,44,86,.2)");
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = g; ctx.fill();
  }

  /* One picture of the globe. `o`: the places, the view, the size, the time, what is picked, the ways being flown, the
     faces; `sea` and `shade`, those two layers drawn before, for a globe that turns. */
  function draw(ctx, o) {
    const { places, m, cx, cy, now } = o, R = Math.max(1, sane(o.R, 1)), px = Math.max(0.5, R / 300);
    if (o.sea) ctx.drawImage(o.sea, 0, 0); else sea(ctx, cx, cy, R);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    // the land stands a little above the sea: its shade first, then each color as one path
    const moving = [], still = new Map();
    for (const p of Object.values(places)) {
      const t = clamp((now - p.t0) / 420, 0, 1);
      p.now = t >= 1 ? p.to : t <= 0 ? p.from : p.from.map((v, i) => v + (p.to[i] - v) * ease(t));
      if (p.rings.length) { if ((t > 0 && t < 1) || p.cc === o.hot || p.cc === o.at) moving.push([p, t]); else { const k = css(p.now); (still.get(k) || still.set(k, []).get(k)).push(p); } }
    }
    ctx.save(); ctx.translate(1.1 * px, 2.2 * px); ctx.beginPath(); for (const p of Object.values(places)) shape(ctx, p, m, cx, cy, R * 0.998);
    ctx.fillStyle = "rgba(43,92,136,.3)"; ctx.fill(); ctx.translate(-1.9 * px, -3.4 * px); ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fill(); ctx.restore();
    const edge = "rgba(74,120,160,.34)";
    const fill = (c, w) => { ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = w * px; ctx.stroke(); };
    for (const [k, list] of still) { ctx.beginPath(); for (const p of list) shape(ctx, p, m, cx, cy, R); fill(k, 0.8); }
    for (const [p, t] of moving) {
      const up = (p.cc === o.at ? 4 : p.cc === o.hot ? 2 : 0) * px + (t > 0 && t < 1 && !o.calm ? Math.sin(t * Math.PI) * 5 * px : 0);
      ctx.save();
      if (up) { ctx.beginPath(); ctx.translate(0.6 * up, up * 0.9); shape(ctx, p, m, cx, cy, R); ctx.fillStyle = "rgba(24,62,100,.2)"; ctx.fill(); ctx.translate(-0.6 * up, -up * 0.9 - up * 0.6); }
      ctx.beginPath(); shape(ctx, p, m, cx, cy, R); fill(css(p.now), 0.8);
      // the one picked or pointed at gets a line around it, and its smallest islands don't: a line would swallow them
      if (p.cc === o.at || p.cc === o.hot) { ctx.beginPath(); shape(ctx, p, m, cx, cy, R, 24); ctx.strokeStyle = "rgba(15,14,13,.86)"; ctx.lineWidth = (p.cc === o.at ? 1.15 : 0.9) * px; ctx.stroke(); }
      ctx.restore();
    }
    if (o.shade) ctx.drawImage(o.shade, 0, 0); else shade(ctx, cx, cy, R);
    // the places a globe this size can't show as a shape
    for (const p of Object.values(places)) {
      if (!p.dot || !p.pin) continue;
      const [x, y, z] = see(p.pin, m); if (z < 0.08) continue;
      const big = p.cc === o.at ? 5.4 : p.cc === o.hot ? 4.4 : 2.7, r = Math.max(0.1, big * px * clamp(z * 1.6, 0.35, 1));
      ctx.beginPath(); ctx.arc(cx + x * R, cy - y * R, r, 0, TAU); ctx.fillStyle = css(p.now); ctx.fill();
      ctx.strokeStyle = p.cc === o.at || p.cc === o.hot ? "#0F0E0D" : "rgba(52,98,140,.5)"; ctx.lineWidth = Math.max(0.1, 0.9 * px); ctx.stroke();
    }
    // everyone on their way there, each from where they live
    for (const w of o.ways || []) {
      const t = clamp((now - w.t0) / w.ms, 0, 1), a = places[w.from], b = places[w.to]; if (t <= 0 || !a || !b || !a.pin || !b.pin) continue;
      // from the far side it comes into sight where it crosses the edge, never along it
      const g = swing(t), N = 60, stop = Math.max(1, Math.round(N * g)); let pen = false, hid = see(a.pin, m)[2] < 0;
      ctx.beginPath();
      for (let i = 0; i <= stop; i++) {
        const v = see(hop(a.pin, b.pin, Math.min(g, i / N)), m), [x, y, z] = near(v);
        if (hid && z >= 0 && Math.hypot(v[0], v[1]) <= 1.045) hid = false;
        if (z < 0 || hid) { pen = false; continue; }
        if (pen) ctx.lineTo(cx + x * R, cy - y * R); else ctx.moveTo(cx + x * R, cy - y * R); pen = true;
      }
      ctx.strokeStyle = "rgba(15,14,13,.88)"; ctx.lineWidth = Math.max(0.1, 1.9 * px); ctx.setLineDash([]); ctx.stroke();
      if (t < 1) {
        const [x, y, z] = near(see(hop(a.pin, b.pin, g), m)), [x0, y0] = near(see(hop(a.pin, b.pin, Math.max(0, g - 0.03)), m));
        if (z >= 0) plane(ctx, cx + x * R, cy - y * R, sane(Math.atan2(x - x0, y - y0), 0), 9.5 * px);
      }
    }
    // the place picked
    const b = o.at && places[o.at];
    if (b && b.pin) { const [x, y, z] = see(b.pin, m); if (z > 0.05) { ctx.beginPath(); ctx.arc(cx + x * R, cy - y * R, 4.2 * px, 0, TAU); ctx.fillStyle = "#0F0E0D"; ctx.fill(); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 1.8 * px; ctx.stroke(); } }
    // everyone, where their passport is from
    const seat = {};
    for (const f of o.faces || []) {
      const p = places[f.cc]; if (!p || !p.pin) continue;
      const k = (seat[f.cc] = (seat[f.cc] || 0) + 1) - 1, [x, y, z] = see(p.pin, m), t = clamp((now - f.t0) / 520, 0, 1); if (z < 0.04 || t <= 0) continue;
      const s = Math.max(0.1, (o.face || 40) * px * clamp(0.55 + z * 0.6, 0.55, 1) * (o.calm ? 1 : spring(t))), X0 = cx + x * R + k * s * 0.62, Y0 = cy - y * R;
      ctx.beginPath(); ctx.ellipse(X0, Y0 + s * 0.04, s * 0.26, s * 0.08, 0, 0, TAU); ctx.fillStyle = "rgba(18,46,82,.24)"; ctx.fill();
      if (f.img && f.img.naturalWidth) { try { ctx.drawImage(f.img, X0 - s / 2, Y0 - s * 0.94, s, s); } catch { /* the picture is still on its way */ } }
    }
  }
  const spring = t => { t = clamp(t, 0, 1); return Math.max(0, 1 - Math.cos(t * 9.4) * Math.exp(-5.2 * t) * (1 - t)); };
  function plane(ctx, x, y, a, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s / 10, s / 10); ctx.beginPath();
    ctx.moveTo(0, -11); ctx.quadraticCurveTo(1.9, -9.6, 1.9, -6); ctx.lineTo(1.9, -2.6); ctx.lineTo(10.5, 3.4); ctx.lineTo(10.5, 5.6); ctx.lineTo(1.9, 3); ctx.lineTo(1.5, 8); ctx.lineTo(4.4, 10.2); ctx.lineTo(4.4, 11.8); ctx.lineTo(0, 10.6);
    ctx.lineTo(-4.4, 11.8); ctx.lineTo(-4.4, 10.2); ctx.lineTo(-1.5, 8); ctx.lineTo(-1.9, 3); ctx.lineTo(-10.5, 5.6); ctx.lineTo(-10.5, 3.4); ctx.lineTo(-1.9, -2.6); ctx.lineTo(-1.9, -6); ctx.quadraticCurveTo(-1.9, -9.6, 0, -11);
    ctx.closePath(); ctx.fillStyle = "#0F0E0D"; ctx.fill(); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 1.3; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore();
  }

  /* The globe on the page. on.pick(cc or null) a place was tapped; on.hover(cc or null) the mouse is over it. */
  function globe(canvas, w, on) {
    const ctx = canvas.getContext("2d"), places = build(w), calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    const s = { lng: -40, lat: 22, W: 0, H: 0, hot: null, at: null, ways: [], faces: [], go: null, drift: 0, hand: null, spin: true, seen: false, raf: 0, last: 0, until: 0, quiet: 0, q: 1, slow: 0, odd: false };
    const R = () => Math.max(1, Math.min(s.W, s.H) / 2 / 1.07), mid = () => [s.W / 2, s.H / 2];
    const more = ms => { s.until = Math.max(s.until, performance.now() + ms); wake(); };
    function size() {
      const r = canvas.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height);
      if (!W || !H || (W === s.W && H === s.H)) return;
      s.W = W; s.H = H; more(60);
    }
    const layers = new Map();   // the sea and the shade, once for each size it is drawn at
    function layer(d) {
      const k = s.W + "x" + s.H + "@" + d; if (layers.has(k)) return layers.get(k);
      const make = f => { const c = document.createElement("canvas"); c.width = Math.round(s.W * d); c.height = Math.round(s.H * d); f(c.getContext("2d"), s.W / 2 * d, s.H / 2 * d, R() * d); return c; };
      if (layers.size > 3) layers.clear();
      const l = { sea: make(sea), shade: make(shade) }; layers.set(k, l); return l;
    }
    /* sharp at rest. On a machine that can't keep up it is a little softer while somebody turns it, and doesn't drift by itself:
       an ornament that stutters, or is never sharp, is worse than one that holds still. One screen dot for each is as far as it goes
       on an ordinary screen: half of that is a globe made of squares. */
    const least = () => (window.devicePixelRatio || 1) < 1.5 ? 0.75 : 0.5;
    function picture(now, moving) {
      const d = Math.round(clamp(window.devicePixelRatio || 1, 1, 2) * (moving ? s.q : 1) * 100) / 100, [cx, cy] = mid(), W = Math.round(s.W * d), H = Math.round(s.H * d);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
      draw(ctx, { ...layer(d), places, m: turn(s.lng, s.lat), cx: cx * d, cy: cy * d, R: R() * d, now, hot: s.hot, at: s.at, ways: s.ways, faces: s.faces, face: s.W < 480 ? 64 : 48, calm });
    }
    function frame(now) {
      s.raf = 0;
      if (!s.seen || document.hidden || !s.W) return;
      const dt = clamp((now - s.last) / 1000, 0, 0.05); s.last = now;
      if (s.go) {   // turning to a place
        const g = s.go, t = clamp((now - g.t0) / g.ms, 0, 1), e = swing(t);
        s.lng = wrap(g.lng0 + wrap(g.lng1 - g.lng0) * e); s.lat = clamp(g.lat0 + (g.lat1 - g.lat0) * e, -70, 78); if (t >= 1) s.go = null;
      } else if (!s.hand && Math.abs(s.drift) > 1) { s.lng = wrap(s.lng + s.drift * dt); s.drift *= Math.exp(-2.6 * dt); }
      else if (spinning(now)) s.lng = wrap(s.lng + 5.5 * dt);
      const on_ = s.go || s.hand || Math.abs(s.drift) > 1 || now < s.until, idle = !on_ && spinning(now);
      // only drifting: every other frame is plenty
      s.odd = !s.odd;
      if (!(idle && s.odd)) picture(now, on_);
      if (on_ || idle) {
        if (dt > 0 && s.q > least()) { s.slow = s.slow * 0.9 + (dt > 0.034 ? 0.1 : 0); if (s.slow > 0.55) { s.q = Math.max(least(), s.q - (1 - least()) / 2); s.slow = 0; } }
        s.raf = requestAnimationFrame(frame);
      } else if (s.q < 1) picture(now, false);
    }
    const spinning = now => s.spin && !calm && s.q > least() && !s.at && !s.hot && !s.hand && now > s.quiet;
    function wake() { if (!s.raf && s.seen && !document.hidden) { s.last = performance.now(); s.raf = requestAnimationFrame(frame); } }

    const spot = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    /* the place under a finger or the mouse: a dot first (it is small and on top), then the shape, then a dot close by */
    function find(x, y, reach) {
      const [cx, cy] = mid(), r = R(), m = turn(s.lng, s.lat); let near = null, best = reach;
      if (((x - cx) / r) ** 2 + ((y - cy) / r) ** 2 > 1.02) return null;
      for (const p of Object.values(places)) {
        if (!p.dot || !p.pin) continue;
        const [a, b, z] = see(p.pin, m); if (z < 0.08) continue;
        const d = Math.hypot(cx + a * r - x, cy - b * r - y); if (d < best) { best = d; near = p.cc; }
      }
      if (near && best < reach * 0.55) return near;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); let hit = null;
      for (const p of Object.values(places)) { if (!p.rings.length || p.cc === "-" || p.cc === "AQ") continue; ctx.beginPath(); if (shape(ctx, p, m, cx, cy, r) && ctx.isPointInPath(x, y)) { hit = p.cc; break; } }
      ctx.restore();
      return hit || near;
    }
    canvas.addEventListener("pointerdown", e => {
      if (e.button) return;
      const [x, y] = spot(e); if (((x - s.W / 2) / R()) ** 2 + ((y - s.H / 2) / R()) ** 2 > 1.05) return;
      s.hand = { id: e.pointerId, x, y, x0: x, y0: y, moved: 0, at: performance.now(), v: 0, touch: e.pointerType === "touch" }; s.go = null; s.drift = 0;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* a mouse that let go already */ }
      wake();
    });
    canvas.addEventListener("pointermove", e => {
      const [x, y] = spot(e), h = s.hand;
      if (!h) { if (e.pointerType === "mouse") { const cc = find(x, y, 9); if (cc !== s.hot) { s.hot = cc; canvas.style.cursor = cc ? "pointer" : ""; on.hover && on.hover(cc); more(80); } } return; }
      if (h.id !== e.pointerId) return;
      const dx = x - h.x, dy = y - h.y, now = performance.now(), k = 1 / (R() * RAD);
      h.moved += Math.abs(dx) + Math.abs(dy); h.x = x; h.y = y;
      if (h.moved < 7) return;
      if (s.hot) { s.hot = null; on.hover && on.hover(null); }
      canvas.style.cursor = "grabbing";
      s.lng = wrap(s.lng - dx * k); if (!h.touch) s.lat = clamp(s.lat + dy * k, -70, 78);
      const dt = Math.max(1, now - h.at); h.v = h.v * 0.6 + (-dx * k / dt * 1000) * 0.4; h.at = now; more(80);
    });
    const end = e => {
      const h = s.hand; if (!h || h.id !== e.pointerId) return;
      s.hand = null; canvas.style.cursor = ""; s.quiet = performance.now() + 9000;
      if (e.type === "pointerup" && h.moved < 7) { const cc = find(h.x, h.y, h.touch ? 22 : 12); on.pick && on.pick(cc); }
      else if (e.type === "pointerup" && performance.now() - h.at < 90) s.drift = clamp(h.v, -260, 260);
      more(80); rest();
    };
    canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
    canvas.addEventListener("pointerleave", () => { if (s.hot) { s.hot = null; on.hover && on.hover(null); more(80); rest(); } });
    let restT = 0; const rest = () => { clearTimeout(restT); restT = setTimeout(wake, 9100); };   // it turns again after a while
    new IntersectionObserver(es => { s.seen = es[es.length - 1].isIntersecting; if (s.seen) { size(); wake(); } }, { rootMargin: "80px" }).observe(canvas);
    new ResizeObserver(size).observe(canvas);
    document.addEventListener("visibilitychange", wake);

    return {
      places, wake: () => more(80),
      /* color every place by what it asks ("free", "easy", "first"...); the change runs out from where someone lives */
      paint(state, from, only) {
        const now = performance.now(), o = places[from] && places[from].pin;
        for (const p of Object.values(places)) {
          const k = state[p.cc] || "open", to = only && k !== only && k !== "home" ? COLOR.dim : COLOR[k] || COLOR.open;
          if (to === p.to) continue;
          p.from = p.now; p.to = to; p.t0 = calm || !s.seen ? 0 : now + (o && p.pin ? apart(o, p.pin) / Math.PI * 1100 : 0);
        }
        more(calm ? 80 : 1700);
      },
      faces(list) { const now = performance.now(), had = s.faces; s.faces = list.map(f => { const h = had.find(x => x.key === f.key && x.cc === f.cc); return { ...f, t0: h ? h.t0 : calm ? 0 : now + 160 }; }); more(900); },
      /* turn to a place, and have everyone fly there */
      go(cc, from) {
        const p = places[cc]; s.at = p ? cc : null; s.ways = []; s.drift = 0; s.quiet = performance.now() + 9000;
        if (!p) { more(80); rest(); return; }
        const now = performance.now(), low = clamp(p.lat - (s.W < 700 ? 6 : 12), -60, 66);
        if (calm) { s.lng = p.lng; s.lat = low; } else s.go = { t0: now, ms: 900, lng0: s.lng, lat0: s.lat, lng1: p.lng, lat1: low };
        s.ways = (from || []).filter((x, i, l) => x !== cc && places[x] && l.indexOf(x) === i).map((x, i) => ({ from: x, to: cc, t0: calm ? -1e9 : now + 260 + i * 130, ms: 1150 }));
        more(2400);
      },
/* turn to where somebody lives, or to the middle of where several do */
      look(cc, fast) {
        const v = [0, 0, 0]; for (const c of [].concat(cc)) { const p = places[c]; if (p && p.pin) for (let i = 0; i < 3; i++) v[i] += p.pin[i]; }
        const n = Math.hypot(v[0], v[1], v[2]); if (n < 0.05) return;
        this.turn({ lng: Math.atan2(v[1], v[0]) / RAD, lat: clamp(Math.asin(clamp(v[2] / n, -1, 1)) / RAD * 0.55 + 8, -40, 50) }, fast);
      },
      turn({ lng, lat }, fast) {
        s.at = null; s.ways = []; s.drift = 0;
        if (calm || fast || !s.seen) { s.lng = wrap(lng); s.lat = lat; more(80); } else { s.go = { t0: performance.now(), ms: 1000, lng0: s.lng, lat0: s.lat, lng1: lng, lat1: lat }; s.quiet = performance.now() + 5000; more(1100); rest(); }
      },
      hold(on_) { s.spin = !on_; wake(); },
      /* the same globe on another canvas: the picture people save (site/world.js) */
      shot(c, cx, cy, r, v) { draw(c, { places, m: turn(v.lng, v.lat), cx, cy, R: r, now: performance.now() + 1e6, hot: null, at: v.at || null, ways: (v.from || []).map(x => ({ from: x, to: v.at, t0: 0, ms: 1 })), faces: s.faces.map(f => ({ ...f, t0: 0 })), face: 52, calm: true }); },
      side: (codes, also) => side(codes.map(c => places[c]).filter(Boolean), (also || []).map(c => places[c]).filter(Boolean)),
      view: () => ({ lng: s.lng, lat: s.lat }),
    };
  }

  const math = { sane, clamp, sea, shade, ease, swing, wrap, unit, apart, turn, see, under, build, trace, shape, hop, side, draw, spring, COLOR };
  if (typeof document === "undefined") globalThis.__globe = math; else window.plGlobe = Object.assign(globe, { math });
})();
