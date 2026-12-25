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
  /* how the ball is turned: the middle of the picture is this longitude and latitude, and the eye stands `far` radii from the
     ball's middle. Coming closer never makes the ball bigger on the page: less of it is in sight, and what is in sight is larger,
     so a globe a phone wide can show one country and is still a globe. */
  const FAR = 4, NEAR = 1.075;
  const turn = (lng, lat, far) => { const e = clamp(far === undefined ? FAR : far, 1.02, 60), f = Math.sqrt(e * e - 1); return { a: Math.cos(lng * RAD), b: Math.sin(lng * RAD), c: Math.cos(lat * RAD), d: Math.sin(lat * RAD), e, f, h: 1 / e, g: 1 / (1 - 1 / e) }; };
  /* how much larger the middle of the picture is than from FAR away */
  const larger = m => (m.f / (m.e - 1)) / (Math.sqrt(FAR * FAR - 1) / (FAR - 1));
  /* a point of the ball as the eye sees it: right, up (the ball's edge is at 1), and how much it faces the eye: 1 in the middle, 0 at
     the edge, less behind it */
  const see = (v, m) => { const k = m.a * v[0] + m.b * v[1], x = m.a * v[1] - m.b * v[0], y = m.c * v[2] - m.d * k, z = m.d * v[2] + m.c * k, s = m.f / Math.max(0.01, m.e - z); return [x * s, y * s, (z - m.h) * m.g]; };
  /* and back: the longitude and latitude under a point of the picture, or null off the ball */
  const under = (x, y, m) => {
    const r = x * x + y * y; if (!(r <= 1)) return null;
    const q = r / (m.f * m.f), z = (q * m.e + Math.sqrt(Math.max(0, 1 + q - q * m.e * m.e))) / (q + 1), s = (m.e - z) / m.f, X = x * s, Y = y * s, k = m.c * z - m.d * Y;
    return [Math.atan2(m.a * X + m.b * k, m.a * k - m.b * X) / RAD, Math.asin(clamp(m.d * z + m.c * Y, -1, 1)) / RAD];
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
      const px = ring[j], py = ring[j + 1], pz = ring[j + 2], k = m.a * px + m.b * py, z = m.d * pz + m.c * k, q = m.f / (m.e - z);
      X[i] = (m.a * py - m.b * px) * q; Y[i] = (m.c * pz - m.d * k) * q; Z[i] = z - m.h;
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
    air.addColorStop(0, "rgba(120,184,240,.5)"); air.addColorStop(1, "rgba(120,184,240,0)");
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.06, 0, TAU); ctx.fillStyle = air; ctx.fill();
    const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.42, R * 0.1, cx, cy, R);
    g.addColorStop(0, "#8ACBF6"); g.addColorStop(0.62, "#5BAEEC"); g.addColorStop(1, "#4796DD");
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = g; ctx.fill();
  }
  /* the shade of a ball, over the land and under the dots and the faces */
  function shade(ctx, cx, cy, R) {
    const g = ctx.createRadialGradient(cx - R * 0.32, cy - R * 0.36, R * 0.25, cx, cy, R * 1.02);
    g.addColorStop(0, "rgba(14,44,86,0)"); g.addColorStop(0.7, "rgba(14,44,86,.03)"); g.addColorStop(1, "rgba(14,44,86,.2)");
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = g; ctx.fill();
  }

  /* One picture of the globe. `o`: the places, the view, the size, the time, what is picked, the ways being flown, the
     faces, the pictures that stand on it; `sea` and `shade`, those two layers drawn before, for a globe that turns. `lit`: the
     ball itself is already there under this canvas (site/globe-gl.js), and only what stands on it is drawn. */
  function draw(ctx, o) {
    const { places, m, cx, cy, now } = o, R = Math.max(1, sane(o.R, 1)), px = Math.max(0.5, sane(o.px, R / 300)), big_ = clamp(larger(m), 1, 9);
    const moving = [], still = new Map();
    for (const p of Object.values(places)) {
      const t = clamp((now - p.t0) / 420, 0, 1);
      p.now = t >= 1 ? p.to : t <= 0 ? p.from : p.from.map((v, i) => v + (p.to[i] - v) * ease(t));
      if (!o.lit && p.rings.length) { if ((t > 0 && t < 1) || p.cc === o.hot || p.cc === o.at) moving.push([p, t]); else { const k = css(p.now); (still.get(k) || still.set(k, []).get(k)).push(p); } }
    }
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (!o.lit) {
      if (o.sea) ctx.drawImage(o.sea, 0, 0); else sea(ctx, cx, cy, R);
      // the land stands a little above the sea: its shade first, then each color as one path
      ctx.save(); ctx.translate(1.1 * px, 2.2 * px); ctx.beginPath(); for (const p of Object.values(places)) shape(ctx, p, m, cx, cy, R * 0.998);
      ctx.fillStyle = "rgba(43,92,136,.3)"; ctx.fill(); ctx.translate(-1.9 * px, -3.4 * px); ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fill(); ctx.restore();
      const edge = "rgba(255,255,255,.7)";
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
    }
    /* where a place's middle is on the picture, standing on its country's top */
    const spot = (v, up) => { const [x, y, z] = see(up ? [v[0] * (1 + up), v[1] * (1 + up), v[2] * (1 + up)] : v, m); return [cx + x * R, cy - y * R, z]; };
    const top = p => (o.lit ? rises(p, m) : 0);
    // the places a globe this size can't show as a shape
    for (const p of Object.values(places)) {
      if (!p.dot || !p.pin || p.size * big_ > 1.9) continue;
      const [x, y, z] = spot(p.pin, top(p)); if (z < 0.08) continue;
      const big = p.cc === o.at ? 5.4 : p.cc === o.hot ? 4.4 : 2.7, r = Math.max(0.1, big * px * clamp(z * 1.6, 0.35, 1));
      if (o.lit) { ctx.beginPath(); ctx.ellipse(x, y + r * 0.5, r * 1.15, r * 0.85, 0, 0, TAU); ctx.fillStyle = "rgba(9,44,92,.26)"; ctx.fill(); }
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = css(p.now); ctx.fill();
      ctx.strokeStyle = p.cc === o.at || p.cc === o.hot ? "#0F0E0D" : o.lit ? "rgba(255,255,255,.95)" : "rgba(52,98,140,.5)"; ctx.lineWidth = Math.max(0.1, (o.lit ? 1.15 : 0.9) * px); ctx.stroke();
    }
    /* a picture standing on the ball: its feet at a point, its shadow on the ground */
    const stand = (img, x, y, s, t, foot, tilt) => {
      const k = Math.max(0.1, s * t);
      ctx.beginPath(); ctx.ellipse(x, y, k * 0.34, k * 0.105, 0, 0, TAU); ctx.fillStyle = "rgba(10,36,74,.26)"; ctx.fill();
      if (!img || !img.naturalWidth) return;
      ctx.save(); ctx.translate(x, y); if (tilt) ctx.rotate(tilt); try { ctx.drawImage(img, -k / 2, -k * (foot || 0.93), k, k); } catch { /* the picture is still on its way */ } ctx.restore();
    };
    // what lives in the sea, and the pictures that stand on the land: the far ones first
    const things = [];
    for (const c of o.life || []) { const [x, y, z] = spot(c.at_); if (z > 0.05) things.push({ y, f: () => { const hop = c.hop ? Math.max(0, Math.sin(clamp((now - c.hop) / 620, 0, 1) * Math.PI)) : 0, bob = o.calm ? 0 : Math.sin(now / 900 + c.beat) * 0.025; stand(c.img, x, y, c.size * px * clamp(0.62 + z * 0.45, 0.4, 1), clamp(z * 5, 0, 1), 0.86 + hop * 0.55 + bob, o.calm ? 0 : Math.sin(now / 1300 + c.beat) * 0.05 + hop * 0.35); } }); }
    for (const k of o.marks || []) { const p = places[k.cc]; if (!p || !p.pin) continue; const [x, y, z] = spot(p.pin, top(p)); if (z > 0.02 && k.t > 0.01) things.push({ y, f: () => stand(k.img, x, y, (o.mark || 34) * px * clamp(0.66 + z * 0.4, 0.5, 1), o.calm ? 1 : k.t, 0.93) }); }
    things.sort((a, b) => a.y - b.y).forEach(t => t.f());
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
      ctx.setLineDash([]);
      if (o.lit) { ctx.strokeStyle = "rgba(9,44,92,.2)"; ctx.lineWidth = Math.max(0.1, 4.6 * px); ctx.stroke(); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = Math.max(0.1, 2.5 * px); ctx.stroke(); }
      else { ctx.strokeStyle = "rgba(15,14,13,.88)"; ctx.lineWidth = Math.max(0.1, 1.9 * px); ctx.stroke(); }
      if (t < 1) {
        const [x, y, z] = near(see(hop(a.pin, b.pin, g), m)), [x0, y0] = near(see(hop(a.pin, b.pin, Math.max(0, g - 0.03)), m));
        if (z >= 0) { const way = sane(Math.atan2(x - x0, y - y0), 0); if (o.jet && o.jet.naturalWidth) { const s = 34 * px; ctx.save(); ctx.translate(cx + x * R, cy - y * R); ctx.rotate(way - Math.PI / 4); ctx.drawImage(o.jet, -s / 2, -s / 2, s, s); ctx.restore(); } else plane(ctx, cx + x * R, cy - y * R, way, 9.5 * px); }
      }
    }
    // the place picked, unless a picture stands there already
    const b = o.at && places[o.at];
    if (b && b.pin && !(o.marks || []).some(k => k.cc === o.at && k.t > 0.4)) { const [x, y, z] = spot(b.pin, top(b)); if (z > 0.05) { ctx.beginPath(); ctx.arc(x, y, 4.2 * px, 0, TAU); ctx.fillStyle = "#0F0E0D"; ctx.fill(); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 1.8 * px; ctx.stroke(); } }
    // names, once the eye is close enough to read them
    for (const n of o.names || []) {
      if (!(n.t > 0.02) || !Number.isFinite(n.x + n.y)) continue; ctx.globalAlpha = clamp(n.t, 0, 1); ctx.font = `${n.w} ${Math.max(1, n.s * px).toFixed(1)}px ${o.font || "system-ui,sans-serif"}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineWidth = Math.max(0.1, 3 * px); ctx.strokeStyle = "rgba(255,255,255,.92)"; ctx.strokeText(n.text, n.x, n.y); ctx.fillStyle = "#1B1A17"; ctx.fillText(n.text, n.x, n.y); ctx.globalAlpha = 1;
    }
    // everyone, where their passport is from
    const seat = {};
    for (const f of o.faces || []) {
      const p = places[f.cc]; if (!p || !p.pin) continue;
      const k = (seat[f.cc] = (seat[f.cc] || 0) + 1) - 1, [x, y, z] = spot(p.pin, top(p)), t = clamp((now - f.t0) / 520, 0, 1); if (z < 0.04 || t <= 0) continue;
      const s = Math.max(0.1, (o.face || 40) * px * clamp(0.55 + z * 0.6, 0.55, 1) * (o.calm ? 1 : spring(t))), X0 = x + k * s * 0.62;
      ctx.beginPath(); ctx.ellipse(X0, y + s * 0.04, s * 0.26, s * 0.08, 0, 0, TAU); ctx.fillStyle = "rgba(18,46,82,.24)"; ctx.fill();
      if (f.img && f.img.naturalWidth) { try { ctx.drawImage(f.img, X0 - s / 2, y - s * 0.94, s, s); } catch { /* the picture is still on its way */ } }
    }
    // clouds, high over it all; they thin out as the eye comes down through them
    const thin = clamp(1.7 - big_, 0, 1); if (thin > 0) for (const c of o.clouds || []) {
      if (!c.img || !c.img.naturalWidth) continue; const w = o.calm ? 0 : now / 1000 * c.pace, v = unit(sane(c.lng + w, 0), sane(c.lat, 0)), [x, y, z] = see([v[0] * 1.075, v[1] * 1.075, v[2] * 1.075], m); if (z < 0.1) continue;
      const [gx, gy] = spot(v), s = c.size * px * clamp(0.7 + z * 0.35, 0.5, 1.05); ctx.globalAlpha = thin * clamp((z - 0.1) * 4, 0, 1);
      ctx.beginPath(); ctx.ellipse(gx + s * 0.12, gy + s * 0.18, s * 0.4, s * 0.17, 0, 0, TAU); ctx.fillStyle = "rgba(10,40,84,.13)"; ctx.fill(); ctx.drawImage(c.img, cx + x * R - s / 2, cy - y * R - s / 2, s, s); ctx.globalAlpha = 1;
    }
    // paper in the air, where a spin of the globe has landed
    for (const c of o.party || []) {
      const t = (now - c.t0) / 1000; if (!(t > 0) || t > 1.5) continue; const x = cx + c.vx * px * t * 60, y = cy - R * 0.06 + (c.vy * t + 4.6 * t * t) * px * 60, s = c.s * px; ctx.save(); ctx.globalAlpha = clamp((1.5 - t) * 2.4, 0, 1); ctx.translate(x, y); ctx.rotate(c.r + t * c.vr); ctx.scale(1, Math.cos(t * c.vr * 1.3)); ctx.fillStyle = c.c; ctx.fillRect(-s / 2, -s * 0.3, s, s * 0.6); ctx.restore();
    }
  }
  const spring = t => { t = clamp(t, 0, 1); return Math.max(0, 1 - Math.cos(t * 9.4) * Math.exp(-5.2 * t) * (1 - t)); };
  /* how high the land stands, in radii: the same number the lit globe uses. Close up a wall a hand high would hide the next country */
  const rises = (p, m) => { const t = clamp(see(p.pin, m)[2] / 0.24, 0, 1); return sane(p.up, 0) * HIGH * lift(m) * t * t * (3 - 2 * t); };
  const HIGH = 0.04, lift = m => 1 / Math.pow(clamp(larger(m), 0.5, 40), 0.85);
  function plane(ctx, x, y, a, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s / 10, s / 10); ctx.beginPath();
    ctx.moveTo(0, -11); ctx.quadraticCurveTo(1.9, -9.6, 1.9, -6); ctx.lineTo(1.9, -2.6); ctx.lineTo(10.5, 3.4); ctx.lineTo(10.5, 5.6); ctx.lineTo(1.9, 3); ctx.lineTo(1.5, 8); ctx.lineTo(4.4, 10.2); ctx.lineTo(4.4, 11.8); ctx.lineTo(0, 10.6);
    ctx.lineTo(-4.4, 11.8); ctx.lineTo(-4.4, 10.2); ctx.lineTo(-1.5, 8); ctx.lineTo(-1.9, 3); ctx.lineTo(-10.5, 5.6); ctx.lineTo(-10.5, 3.4); ctx.lineTo(-1.9, -2.6); ctx.lineTo(-1.9, -6); ctx.quadraticCurveTo(-1.9, -9.6, 0, -11);
    ctx.closePath(); ctx.fillStyle = "#0F0E0D"; ctx.fill(); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 1.3; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore();
  }

  /* What lives in the sea and on the ice: [picture, longitude, latitude, how large]. They bob, and hop when they're tapped. */
  const LIFE = [["whale", -158, 30, 40], ["boat", -36, 37, 34], ["turtle", 77, -13, 32], ["dolphin", -17, -24, 32], ["penguin", 24, -72, 32], ["bear", -8, 83.5, 32]];
  const CLOUDS = [[-134, 6, 74, 0.8], [-30, 2, 58, 0.65], [66, -34, 66, 0.7], [168, 42, 62, 0.55], [-88, -40, 60, 0.75], [-28, 58, 50, 0.6]];
  /* the same meanings on the lit globe, where the light and the hills do the rest: [color, how high it stands] */
  const LIT = { free: [[62, 204, 120], 0.38], easy: [[168, 235, 192], 0.21], first: [[255, 251, 244], 0.1], open: [[236, 240, 245], 0.08], no: [[203, 213, 224], 0.07], home: [[255, 205, 64], 0.38], dim: [[243, 245, 248], 0.06] };
  /* how close: 1 is the whole ball, 7 is one country. The eye's distance from it, in radii */
  const MOST = 7, stand_ = z => { const q = clamp(z, 1, MOST) ** 2 * (FAR + 1) / (FAR - 1); return (q + 1) / (q - 1); };

  /* The globe on the page. on.pick(cc or null) a place was tapped; on.hover(cc or null) the mouse is over it; on.picture(cc) the
     address of the picture that stands for a place, or nothing; on.name(cc) what to call it; on.close(z) the eye moved;
     on.life(name) something in the sea was tapped. */
  function globe(canvas, w, on) {
    const ctx = canvas.getContext("2d"), places = build(w), box = canvas.parentElement || canvas, calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    const s = { lng: -40, lat: 22, z: 1, to: 1, W: 0, H: 0, B: 0, X: 0, Y: 0, hot: null, at: null, ways: [], faces: [], go: null, drift: 0, hand: null, pinch: null, spin: true, seen: false, raf: 0, last: 0, until: 0, quiet: 0, q: 1, slow: 0, odd: false,
      rank: [], marks: new Map(), names: new Map(), told: 0, party: [], life: [], clouds: [], jet: null, lit: null, under: null, fade: 0, cap: 2.5, colors: COLOR, wheel: null, met: false };
    const R = () => Math.max(1, s.B / 2 / 1.07), mid = () => [s.X, s.Y], view = () => turn(s.lng, s.lat, stand_(s.z)), small = () => s.B < 480;
    const more = ms => { s.until = Math.max(s.until, performance.now() + ms); wake(); };
    const pics = new Map(), pic = u => { if (!u) return null; let i = pics.get(u); if (!i) { i = new Image(); i.decoding = "async"; i.onload = () => more(80); i.src = u; pics.set(u, i); } return i; };
    function size() {
      const r = canvas.getBoundingClientRect(), b = box.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height), B = Math.round(Math.min(b.width, b.height || b.width));
      if (!W || !H || (W === s.W && H === s.H && B === s.B)) return;
      // the canvas reaches past the ball's box, further above it than beside it: a face at the top of the ball has ears
      s.W = W; s.H = H; s.B = B; s.X = b.left - r.left + b.width / 2; s.Y = b.top - r.top + b.height / 2; s.told = 0; more(60);
    }
    const layers = new Map();   // the sea and the shade, once for each size it is drawn at
    function layer(d) {
      const k = s.W + "x" + s.H + "x" + s.B + "@" + d; if (layers.has(k)) return layers.get(k);
      const make = f => { const c = document.createElement("canvas"); c.width = Math.round(s.W * d); c.height = Math.round(s.H * d); f(c.getContext("2d"), s.X * d, s.Y * d, R() * d); return c; };
      if (layers.size > 3) layers.clear();
      const l = { sea: make(sea), shade: make(shade) }; layers.set(k, l); return l;
    }
    /* sharp at rest. On a machine that can't keep up it is a little softer while somebody turns it, and doesn't drift by itself:
       an ornament that stutters, or is never sharp, is worse than one that holds still. One screen dot for each is as far as it goes
       on an ordinary screen: half of that is a globe made of squares. */
    const least = () => (window.devicePixelRatio || 1) < 1.5 ? 0.75 : 0.5;
    /* how high each country stands now: it springs to where it belongs, the picked one highest */
    function rise(now) {
      for (const p of Object.values(places)) {
        const t = clamp((now - p.t0) / 760, 0, 1), base = p.upFrom + (p.upTo - p.upFrom) * (calm || t >= 1 ? t : 1 - Math.cos(t * 8.4) * Math.exp(-4.6 * t) * (1 - t)), lift_ = p.cc === s.at ? 0.5 : p.cc === s.hot ? 0.2 : 0;
        p.more += (lift_ - p.more) * (calm ? 1 : 0.24); if (Math.abs(lift_ - p.more) < 0.004) p.more = lift_; p.up = clamp(sane(base, 0) + p.more, 0.02, 1) * (p.size > 4 || !p.rings.length ? 1 : 0.45 + p.size * 0.1375);   // a speck stands lower: as tall as the rest it is a stick
      }
    }
    const codes = Object.keys(places), row = Object.fromEntries(codes.map((c, i) => [c, i])), dots = new Uint8Array(1024);
    const paintbox = () => { codes.forEach((c, i) => { const p = places[c], k = p.now; dots[i * 4] = k[0]; dots[i * 4 + 1] = k[1]; dots[i * 4 + 2] = k[2]; dots[i * 4 + 3] = Math.round(p.up * 255); }); return dots; };
    /* which pictures stand and which names are read: as many as have room, the best known first, and those already there keep their
       place, so nothing flickers while the globe turns */
    function arrange(now) {
      const m = view(), r = R(), big = clamp(larger(m), 1, 9), taken = [], face = small() ? 64 : 48, mark = small() ? 34 : 40;
      const seat = {}; for (const f of s.faces) { const p = places[f.cc]; if (!p || !p.pin) continue; const k = (seat[f.cc] = (seat[f.cc] || 0) + 1) - 1, [x, y, z] = see(p.pin, m); if (z > 0) taken.push([x * r + k * face * 0.62, -y * r - face * 0.45, face * 0.42]); }
      const most = s.spun ? 0 : Math.round((small() ? 8 : 13) * clamp(big, 1, 3)), want = new Set(), mine = new Set(s.faces.map(f => f.cc));
      const line = [...new Set([...(s.at ? [s.at] : []), ...s.rank.filter(c => s.marks.get(c) && s.marks.get(c).on), ...s.rank])];
      for (const c of line) {
        if (want.size >= most) break; const p = places[c]; if (!p || !p.pin || mine.has(c) || !on.picture || !on.picture(c)) continue;
        const [x, y, z] = see(p.pin, m); if (z < (s.marks.get(c) && s.marks.get(c).on ? 0.1 : 0.2)) continue; const X = x * r, Y = -y * r - mark * 0.45;
        if (c !== s.at && taken.some(([a, b, q]) => Math.hypot(a - X, b - Y) < mark * 0.6 + q)) continue; want.add(c); taken.push([X, Y, mark * 0.5]);
      }
      for (const c of want) { const k = s.marks.get(c); if (!k) s.marks.set(c, { cc: c, img: pic(on.picture(c)), on: true, t0: now + Math.random() * 160 }); else if (!k.on) { k.on = true; k.t0 = now; } }
      for (const k of s.marks.values()) if (k.on && !want.has(k.cc)) { k.on = false; k.t0 = now; }
      // names
      const read = new Set(), boxes = taken.map(([x, y, q]) => [x - q, y - q, x + q, y + q]), S = small() ? 12 : 13;
      if (big > 1.75 && on.name && !s.spun) {
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `600 ${S}px ${font()}`;
        const list = Object.values(places).filter(p => p.pin && p.cc !== "-").map(p => { const [x, y, z] = see(p.pin, m); return { p, x: x * r, y: -y * r, z, wide: p.size * RAD * r * larger(m) * 1.29 }; }).filter(a => a.z > 0.24).sort((a, b) => (want.has(b.p.cc) - want.has(a.p.cc)) || b.wide - a.wide);
        for (const a of list) {
          if (read.size > (small() ? 16 : 28)) break; const text = on.name(a.p.cc); if (!text) continue; const had = s.names.get(a.p.cc), W = had && had.text === text ? had.W : ctx.measureText(text).width, stood = want.has(a.p.cc);
          if (!stood && a.p.cc !== s.at && a.wide < W * 0.42) continue; const y = a.y + (stood || mine.has(a.p.cc) ? S * 0.95 : 0), b = [a.x - W / 2 - 4, y - S * 0.62, a.x + W / 2 + 4, y + S * 0.62];
          if (Math.hypot(a.x, y) + W / 2 > r * 1.02 || boxes.some(q => q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1])) continue; boxes.push(b); read.add(a.p.cc);
          if (!had) s.names.set(a.p.cc, { cc: a.p.cc, text, W, t: 0, s: S, w: 600, down: stood || mine.has(a.p.cc) ? S * 0.95 : 0 }); else Object.assign(had, { text, W, down: stood || mine.has(a.p.cc) ? S * 0.95 : 0 });
        }
        ctx.restore();
      }
      for (const n of s.names.values()) n.on = read.has(n.cc);
    }
    const font = () => (document.documentElement.lang || "").startsWith("zh") ? '"PingFang SC","Noto Sans SC",sans-serif' : '-apple-system,"SF Pro Text",Inter,system-ui,sans-serif';
    function picture(now, moving) {
      const lit = s.lit, d = Math.round(clamp(window.devicePixelRatio || 1, 1, lit ? s.cap : 2) * (moving && !lit ? s.q : 1) * 100) / 100, [cx, cy] = mid(), W = Math.round(s.W * d), H = Math.round(s.H * d), m = view();
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      if (now - s.told > (moving ? 140 : 60)) { s.told = now; arrange(now); }
      rise(now);
      const marks = []; for (const k of s.marks.values()) { const a = (now - k.t0) / 1000; k.t = k.on ? (a <= 0 ? 0 : calm ? 1 : spring(a / 0.62)) : 1 - a / 0.16; if (k.t > 0) marks.push(k); else if (!k.on) s.marks.delete(k.cc); if (a < 0.7) s.until = Math.max(s.until, now + 60); }
      const names = []; for (const n of s.names.values()) { n.t = clamp(n.t + (n.on ? 0.12 : -0.2), 0, 1); if (n.t <= 0 && !n.on) { s.names.delete(n.cc); continue; } if (n.t < 1) s.until = Math.max(s.until, now + 60); const p = places[n.cc], up = 1 + (lit ? rises(p, m) : 0), [x, y] = see([p.pin[0] * up, p.pin[1] * up, p.pin[2] * up], m); names.push({ ...n, x: (cx + x * R()) * d, y: (cy - y * R() + n.down) * d }); }
      const o = { places, m, cx: cx * d, cy: cy * d, R: R() * d, W, H, px: d * clamp(s.B / 640, 0.86, 1.1), now, hot: s.hot, at: s.at, ways: s.ways, faces: s.faces, face: small() ? 64 : 48, mark: small() ? 36 : 40, marks, names, life: s.life, clouds: s.clouds, party: s.party, jet: s.jet, font: font(), calm };
      if (s.party.length && now - s.party[0].t0 > 1700) s.party = [];
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
      if (lit) {
        for (const p of Object.values(places)) { const t = clamp((now - p.t0) / 420, 0, 1); p.now = t >= 1 ? p.to : t <= 0 ? p.from : p.from.map((v, i) => v + (p.to[i] - v) * ease(t)); }
        const ok = lit.draw({ m, D: m.e, R: o.R, cx: o.cx, cy: o.cy, W, H, paint: paintbox(), lift: lift(m), line: 1.05 * o.px, pick: row[s.at] ?? -1, near: row[s.hot] ?? -1 });
        if (!ok) { dark(); return picture(now, moving); }
        // the plain globe fades from over the lit one, once
        if (s.fade > now) { ctx.globalAlpha = clamp((s.fade - now) / 520, 0, 1); draw(ctx, { ...layer(d), ...o, faces: [], marks: [], names: [], life: [], clouds: [], ways: [], party: [], at: null, hot: null }); ctx.globalAlpha = 1; s.until = Math.max(s.until, now + 80); }
        draw(ctx, { ...o, lit: true });
      } else draw(ctx, { ...layer(d), ...o });
    }
    function frame(now) {
      s.raf = 0;
      if (!s.seen || document.hidden || !s.W) return;
      const dt = clamp((now - s.last) / 1000, 0, 0.05); s.last = now;
      if (s.spun) {   // spun by a button: round and round, slower and slower, and there
        const g = s.spun, t = clamp((now - g.t0) / g.ms, 0, 1), e = 1 - (1 - t) ** 3.4; s.lng = wrap(g.lng0 + g.round * e); s.lat = clamp(g.lat0 + (g.lat1 - g.lat0) * swing(t), -70, 78);
        if (t >= 1) { s.spun = null; s.told = 0; const done = g.done; party(); if (done) done(); }
      } else if (s.go) {   // turning to a place
        const g = s.go, t = clamp((now - g.t0) / g.ms, 0, 1), e = swing(t);
        s.lng = wrap(g.lng0 + wrap(g.lng1 - g.lng0) * e); s.lat = clamp(g.lat0 + (g.lat1 - g.lat0) * e, -70, 78); if (t >= 1) s.go = null;
      } else if (!s.hand && Math.abs(s.drift) > 1) { s.lng = wrap(s.lng + s.drift * dt); s.drift *= Math.exp(-2.1 * dt); }
      else if (spinning(now)) s.lng = wrap(s.lng + 5.5 * dt);
      if (s.z !== s.to) { s.z += (s.to - s.z) * (calm ? 1 : 1 - Math.exp(-11 * Math.max(dt, 0.008))); if (Math.abs(s.to - s.z) < 0.004) s.z = s.to; s.until = Math.max(s.until, now + 60); }
      const on_ = s.spun || s.go || s.hand || s.pinch || Math.abs(s.drift) > 1 || now < s.until, idle = !on_ && spinning(now);
      // only drifting: every other frame is plenty
      s.odd = !s.odd;
      if (!(idle && s.odd)) picture(now, on_);
      if (on_ || idle) {
        if (s.lit) { if (dt > 0) { s.slow = s.slow * 0.92 + (dt > 0.036 ? 0.08 : 0); if (s.slow > 0.6 && now > s.fade + 900) { s.slow = 0; if (s.cap > 1.3) s.cap = s.cap > 1.8 ? 1.6 : 1.2; else dark(); } } }
        else if (dt > 0 && s.q > least()) { s.slow = s.slow * 0.9 + (dt > 0.034 ? 0.1 : 0); if (s.slow > 0.55) { s.q = Math.max(least(), s.q - (1 - least()) / 2); s.slow = 0; } }
        s.raf = requestAnimationFrame(frame);
      } else if (s.q < 1) picture(now, false);
    }
    const spinning = now => s.spin && !calm && s.q > least() && !s.at && !s.hot && !s.hand && !s.pinch && s.z < 1.06 && s.to < 1.06 && now > s.quiet;
    function wake() { if (!s.raf && s.seen && !document.hidden) { s.last = performance.now(); s.raf = requestAnimationFrame(frame); } }
    function party() {
      if (calm) return; const now = performance.now(), C = ["#34C46E", "#FFCB38", "#2F8FE8", "#FF6B5E", "#FFFFFF"];
      s.party = [...Array(46)].map((_, i) => ({ t0: now + i * 5, vx: (Math.random() - 0.5) * 7.4, vy: -3.2 - Math.random() * 3.6, s: 7 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 12, c: C[i % C.length] })); more(1700);
      try { if (navigator.vibrate) navigator.vibrate(12); } catch { /* not on this phone */ }
    }

    /* ---- the lit globe (site/globe-gl.js) under this one, when the machine has a card for it: fetched after this one is on the
       screen, faded in once, and put away for good if it can't keep up */
    function light() {
      if (s.met || !window.WebGL2RenderingContext || (navigator.connection && navigator.connection.saveData)) return; s.met = true;
      const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true"); c.className = "wd-lit";
      const script = window.plGlobeGL ? Promise.resolve() : new Promise((ok, no) => { const x = document.createElement("script"); x.src = "/globe-gl.js"; x.onload = ok; x.onerror = no; document.head.append(x); });
      script.then(() => window.plGlobeGL(c, codes, { force: !!window.plGlobe.force })).then(g => {
        box.insertBefore(c, canvas); s.lit = g; s.under = c; s.fade = performance.now() + 520; dress(LIT); c.addEventListener("webglcontextlost", e => { e.preventDefault(); dark(); }); box.classList.add("wd-is-lit"); more(900);
      }).catch(() => { /* the plain one stays */ });
    }
    function dark() { const g = s.lit; if (!g) return; s.lit = null; if (s.under) s.under.remove(); s.under = null; dress(COLOR); box.classList.remove("wd-is-lit"); try { g.lose(); } catch { /* gone already */ } more(80); }
    const tint = k => { const c = s.colors[k] || s.colors.open; return Array.isArray(c[0]) ? c[0] : c; }, high = k => (LIT[k] || LIT.open)[1];
    function dress(colors) { s.colors = colors; for (const p of Object.values(places)) { p.from = p.to = p.now = tint(p.key); p.t0 = 0; } }
    for (const p of Object.values(places)) Object.assign(p, { key: "open", up: 0.05, upFrom: 0.05, upTo: 0.05, more: 0 });

    /* where a hand takes hold of it: the ball and nothing round it, so what stands beside or above it can be pressed (the canvas is
       wider than the ball, for the ears and the mountains at its edge) */
    const hand = document.createElement("div"); hand.className = "wd-hand"; hand.setAttribute("aria-hidden", "true"); canvas.after(hand);
    const spot = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const inside = (x, y, far) => ((x - s.X) / R()) ** 2 + ((y - s.Y) / R()) ** 2 <= (far || 1.05);
    const below = (x, y) => under((x - s.X) / R(), -(y - s.Y) / R(), view());
    /* the place under a finger or the mouse: a picture standing on it, then a dot (it is small and on top), then the shape, then a dot
       close by */
    function find(x, y, reach) {
      const [cx, cy] = mid(), r = R(), m = view(); let near = null, best = reach;
      const mark = small() ? 36 : 40; let over = null, low = -Infinity;
      for (const k of s.marks.values()) { const p = places[k.cc]; if (!k.on || !p) continue; const [a, b, z] = see(p.pin, m), X = cx + a * r, Y = cy - b * r; if (z > 0.05 && Math.abs(x - X) < mark * 0.46 && y > Y - mark * 0.95 && y < Y + 5 && Y > low) { over = k.cc; low = Y; } }
      if (over) return over;
      if (!inside(x, y, 1.02)) return null;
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
    /* something in the sea under the finger: it hops */
    function pet(x, y) { const m = view(), r = R(); for (const c of s.life) { const [a, b, z] = see(c.at_, m); if (z > 0.08 && Math.abs(s.X + a * r - x) < c.size * 0.6 && Math.abs(s.Y - b * r - c.size * 0.4 - y) < c.size * 0.65) { c.hop = performance.now(); more(700); return c.name; } } return null; }
    /* closer or further: past 1 one finger turns it every way, and the page is scrolled beside it */
    function near(z, sharp) { s.to = clamp(z, 1, MOST); if (s.to < 1.04) s.to = 1; if (sharp) s.z = s.to; const c = s.to > 1.12; if (c !== s.close) { s.close = c; hand.style.touchAction = c ? "none" : ""; } if (on.close) on.close(s.to); s.quiet = performance.now() + 9000; more(120); }
    const fingers = new Map();
    hand.addEventListener("pointerdown", e => {
      if (e.button) return;
      const [x, y] = spot(e); if (!inside(x, y) && !fingers.size) return;
      fingers.set(e.pointerId, [x, y]); s.go = null; s.drift = 0; s.spun = null;
      if (fingers.size === 2) { const [a, b] = [...fingers.values()]; s.pinch = { d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), z: s.z, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; s.hand = null; }
      else if (fingers.size === 1) s.hand = { id: e.pointerId, x, y, moved: 0, at: performance.now(), v: 0, touch: e.pointerType === "touch" };
      try { hand.setPointerCapture(e.pointerId); } catch { /* a mouse that let go already */ }
      wake();
    });
    const drag = (x0, y0, x1, y1, flat) => { const a = below(x0, y0), b = below(x1, y1), k = 1 / (R() * RAD * larger(view()) * 1.29); let dx = a && b ? wrap(b[0] - a[0]) : (x1 - x0) * k, dy = a && b ? b[1] - a[1] : -(y1 - y0) * k; const cap = 26 * k; dx = clamp(dx, -cap - Math.abs(x1 - x0) * k * 2, cap + Math.abs(x1 - x0) * k * 2); s.lng = wrap(s.lng - dx); if (!flat) s.lat = clamp(s.lat - clamp(dy, -cap - Math.abs(y1 - y0) * k * 2, cap + Math.abs(y1 - y0) * k * 2), -70, 78); return -dx; };
    hand.addEventListener("pointermove", e => {
      const [x, y] = spot(e), h = s.hand; if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [x, y]);
      if (s.pinch && fingers.size === 2) {
        const [a, b] = [...fingers.values()], d = Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), X = (a[0] + b[0]) / 2, Y = (a[1] + b[1]) / 2; near(s.pinch.z * d / s.pinch.d, true); drag(s.pinch.x, s.pinch.y, X, Y); s.pinch.x = X; s.pinch.y = Y; return;
      }
      if (!h) { if (e.pointerType === "mouse") { const cc = find(x, y, 9); if (cc !== s.hot) { s.hot = cc; hand.style.cursor = cc ? "pointer" : ""; on.hover && on.hover(cc); more(320); } } return; }
      if (h.id !== e.pointerId) return;
      const now = performance.now(), x0 = h.x, y0 = h.y; h.moved += Math.abs(x - x0) + Math.abs(y - y0); h.x = x; h.y = y;
      if (h.moved < 7) return;
      if (s.hot) { s.hot = null; on.hover && on.hover(null); }
      hand.style.cursor = "grabbing";
      const by = drag(x0, y0, x, y, h.touch && s.z < 1.12), dt = Math.max(1, now - h.at); h.v = h.v * 0.6 + (by / dt * 1000) * 0.4; h.at = now; more(80);
    });
    let tapped = null;
    const end = e => {
      const had = fingers.delete(e.pointerId); if (s.pinch && fingers.size < 2) { s.pinch = null; s.quiet = performance.now() + 9000; more(80); rest(); return; }
      const h = s.hand; if (!h || h.id !== e.pointerId || !had) return;
      s.hand = null; hand.style.cursor = ""; s.quiet = performance.now() + 9000;
      if (e.type === "pointerup" && h.moved < 7) {
        const now = performance.now(), again = tapped && now - tapped.t < 320 && Math.hypot(tapped.x - h.x, tapped.y - h.y) < 26; tapped = again ? null : { t: now, x: h.x, y: h.y };
        if (again) { const u = below(h.x, h.y); if (s.to > MOST * 0.8) near(1); else { if (u) s.go = { t0: now, ms: 420, lng0: s.lng, lat0: s.lat, lng1: s.lng + wrap(u[0] - s.lng) * 0.7, lat1: clamp(s.lat + (u[1] - s.lat) * 0.7, -70, 78) }; near(s.to * 2); } }
        else { const pet_ = pet(h.x, h.y); if (pet_) { on.life && on.life(pet_); } else { const cc = find(h.x, h.y, h.touch ? 22 : 12); on.pick && on.pick(cc); } }
      } else if (e.type === "pointerup" && performance.now() - h.at < 90) s.drift = clamp(h.v, -420, 420) * (s.z > 1.12 ? 0.5 : 1);
      more(80); rest();
    };
    hand.addEventListener("pointerup", end); hand.addEventListener("pointercancel", end);
    hand.addEventListener("pointerleave", () => { if (s.hot) { s.hot = null; on.hover && on.hover(null); more(320); rest(); } });
    // two fingers on a laptop's pad (a browser says it as a wheel with Ctrl), and Ctrl with a mouse's wheel. The wheel alone is the page's
    hand.addEventListener("wheel", e => { if (!e.ctrlKey) return; const [x, y] = spot(e); if (!inside(x, y)) return; e.preventDefault(); near(s.to * Math.exp(-clamp(e.deltaY, -60, 60) * 0.012)); rest(); }, { passive: false });
    // Safari: two fingers that start to move down together would scroll the page; and on a Mac's pad it says a pinch its own way
    hand.addEventListener("touchmove", e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
    let from_ = 1; hand.addEventListener("gesturestart", e => { if (fingers.size) return; e.preventDefault(); from_ = s.to; }); hand.addEventListener("gesturechange", e => { if (fingers.size) return; e.preventDefault(); near(from_ * (e.scale || 1)); rest(); });
    let restT = 0; const rest = () => { clearTimeout(restT); restT = setTimeout(wake, 9100); };   // it turns again after a while
    new IntersectionObserver(es => {
      s.seen = es[es.length - 1].isIntersecting; if (!s.seen) { if (s.to > 1) near(1, true); return; }
      size(); setTimeout(light, 120);
      // the first time somebody comes to it, it turns to meet them
      if (!s.greeted) { s.greeted = true; if (!calm && !s.go && !s.at) { const now = performance.now(); s.go = { t0: now, ms: 1500, lng0: wrap(s.lng - 74), lat0: s.lat * 0.4, lng1: s.lng, lat1: s.lat }; s.lng = wrap(s.lng - 74); s.quiet = now + 6000; more(1700); } }
      wake();
    }, { rootMargin: "0px" }).observe(canvas);
    new ResizeObserver(size).observe(canvas);
    document.addEventListener("visibilitychange", wake);
    const art = "/img/globe/";
    s.life = LIFE.map(([name, lng, lat, size_], i) => ({ name, at_: unit(lng, lat), size: size_, beat: i * 1.7, hop: 0, img: pic(art + name + ".webp") }));
    s.clouds = CLOUDS.map(([lng, lat, size_, pace]) => ({ lng, lat, size: size_, pace, img: pic(art + "cloud.webp") }));
    s.jet = pic(art + "jet.webp");

    return {
      places, wake: () => more(80),
      /* color every place by what it asks ("free", "easy", "first"...) and stand it as high; the change runs out from where someone lives */
      paint(state, from, only) {
        const now = performance.now(), o = places[from] && places[from].pin;
        for (const p of Object.values(places)) {
          const k = state[p.cc] || "open", key = only && k !== only && k !== "home" ? "dim" : k, to = tint(key), up = high(key);
          if (key === p.key && to === p.to) continue;
          p.key = key; p.from = p.now; p.to = to; p.upFrom = p.up === undefined ? up : p.up - p.more; p.upTo = up; p.t0 = calm || !s.seen ? 0 : now + (o && p.pin ? apart(o, p.pin) / Math.PI * 1300 : 0);
        }
        s.told = 0; more(calm ? 80 : 2300);
      },
      /* the places a picture may stand on, the best known first */
      stand(list) { s.rank = list; s.told = 0; more(700); },
      faces(list) { const now = performance.now(), had = s.faces; s.faces = list.map(f => { const h = had.find(x => x.key === f.key && x.cc === f.cc); return { ...f, t0: h ? h.t0 : calm ? 0 : now + 160 }; }); s.told = 0; more(900); },
      /* turn to a place, and have everyone fly there */
      go(cc, from) {
        const p = places[cc]; s.at = p ? cc : null; s.ways = []; s.drift = 0; s.told = 0; s.quiet = performance.now() + 9000;
        if (!p) { more(420); rest(); return; }
        const now = performance.now(), low = clamp(p.lat - (small() ? 6 : 12) / s.to, -60, 66), there = !s.spun && Math.abs(wrap(p.lng - s.lng)) < 0.5 && Math.abs(low - s.lat) < 0.5;
        if (calm) { s.lng = p.lng; s.lat = low; } else if (!there) s.go = { t0: now, ms: 900, lng0: s.lng, lat0: s.lat, lng1: p.lng, lat1: low };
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
        s.at = null; s.ways = []; s.drift = 0; s.told = 0;
        if (calm || fast || !s.seen) { s.lng = wrap(lng); s.lat = lat; more(80); } else { s.go = { t0: performance.now(), ms: 1000, lng0: s.lng, lat0: s.lat, lng1: lng, lat1: lat }; s.quiet = performance.now() + 5000; more(1100); rest(); }
      },
      /* spin it, and let it come to rest on a place */
      whirl(cc, done) {
        const p = places[cc]; if (!p) return; s.at = null; s.ways = []; s.drift = 0; s.go = null; s.told = 0; near(1); if (on.hover) on.hover(null);
        const low = clamp(p.lat - (small() ? 6 : 12), -60, 66); if (calm || !s.seen) { s.lng = p.lng; s.lat = low; more(80); done && done(); return; }
        s.spun = { t0: performance.now(), ms: 2700, lng0: s.lng, round: 720 + ((wrap(p.lng - s.lng) + 360) % 360), lat0: s.lat, lat1: low, done }; s.quiet = performance.now() + 14000; more(2800); rest();
      },
      close: z => near(z), closer: by => near(s.to * by), depth: () => s.to,
      hold(on_) { s.spin = !on_; wake(); },
      /* the same globe on another canvas: the picture people save (site/world.js) */
      shot(c, cx, cy, r, v) {
        const m = turn(v.lng, v.lat), at = v.at || null, held = { lng: s.lng, lat: s.lat, z: s.z, B: s.B, W: s.W, H: s.H, at: s.at, marks: s.marks, names: s.names, spun: s.spun }, now = performance.now();
        // the pictures that have room on this side of it, all standing already
        Object.assign(s, { lng: v.lng, lat: v.lat, z: 1, B: r * 2.14, W: r * 2.14, H: r * 2.14, at, marks: new Map(), names: new Map(), spun: null }); arrange(now - 9000); const marks = [...s.marks.values()].filter(k => k.img && k.img.naturalWidth).map(k => ({ ...k, t: 1 })); Object.assign(s, held);
        let lit = false; if (s.lit) { const S = Math.ceil(r * 2.5); lit = s.lit.draw({ m, D: m.e, R: r, cx: S / 2, cy: S / 2, W: S, H: S, paint: paintbox(), lift: 1, line: 1.5, pick: row[at] ?? -1, near: -1 }); if (lit) c.drawImage(s.under, cx - S / 2, cy - S / 2); more(80); }
        draw(c, { places, m, cx, cy, R: r, W: r * 2, H: r * 2, px: r / 300, now: now + 1e6, hot: null, at, ways: (v.from || []).map(x => ({ from: x, to: v.at, t0: 0, ms: 1 })), faces: s.faces.map(f => ({ ...f, t0: 0 })), face: 66, mark: 56, marks, life: s.life.filter(x => x.img.naturalWidth), clouds: s.clouds, lit, calm: true });
      },
      side: (codes_, also) => side(codes_.map(c => places[c]).filter(Boolean), (also || []).map(c => places[c]).filter(Boolean)),
      view: () => ({ lng: s.lng, lat: s.lat, close: s.to, lit: !!s.lit, marks: [...s.marks.values()].filter(k => k.on).map(k => k.cc), names: [...s.names.values()].filter(n => n.on).map(n => n.cc) }),
    };
  }

  const math = { sane, clamp, sea, shade, ease, swing, wrap, unit, apart, turn, see, under, larger, lift, build, trace, shape, hop, side, draw, spring, COLOR, LIT, HIGH, stand: stand_ };
  if (typeof document === "undefined") globalThis.__globe = math; else window.plGlobe = Object.assign(globe, { math });
})();
