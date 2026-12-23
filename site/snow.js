/* Snow, while the holidays last (the same days as Odelia's hat: src/season.ts, site/crew.js). It falls past the hero,
   settles on the box where a visitor starts and on the card under it, and can be swept away with a cursor or a finger.
   Odelia sleds along the card's drift.

   The founder asked for it on 2026-12-23, after the drift on Claude's own home page, to be fun and to help people start.
   So it is drawn to serve the box, never to cover it:
     - the drift stands on the box's top edge, in the gap above it, and is never taller than that gap: no word of the page
       and no part of a button is ever behind it (scripts/snow-test.mjs measures);
     - a person who goes to type gets a clean box: the drift slides off the moment the box is entered;
     - pressing Odelia as she passes puts the cursor in the box.
   It costs nothing it doesn't have to: it is fetched after the page has loaded and only in season (site/crew.js), it is one
   canvas that takes no pointer, it stops when it is off the screen or the tab is hidden, it draws fewer flakes when a
   frame runs long and stands still if that isn't enough, and it is off where the visitor asked for less motion or to
   save data. The snowflake button turns it off and on, and the choice is kept.

   The app's home uses the same file (src/Snow.tsx): placettaSnow.start({ ... }) draws on any page.
   All the numbers that reach the canvas go through fin() or clamp() (docs/LESSONS.md: a canvas throws on a bad radius). */
(() => {
  const clamp = (v, a, b) => (v > a ? (v < b ? v : b) : a);          // NaN falls to a
  const fin = v => (Number.isFinite(v) ? v : 0);
  const STEP = 3, KEY = "placetta-snow";
  const media = q => !!(window.matchMedia && matchMedia(q).matches);
  const kept = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const keep = v => { try { localStorage.setItem(KEY, v); } catch { /* a private window: for this page only */ } };
  const count = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event }, more)); } catch { /* counting never stops the page */ } };
  /** On unless the visitor turned it off, asked for less motion, or is saving data; a choice made here wins. */
  const wanted = () => { const k = kept(); return k ? k === "1" : !media("(prefers-reduced-motion: reduce)") && !(navigator.connection && navigator.connection.saveData); };

  /* o.ledges  [{ el, cap, inset, ride }]  what snow settles on, how deep at most in px, how far in from its corners, and
                whether Odelia sleds there
     o.over    the element the snow falls in front of (its box is the canvas); o.foot: px below it that still show
     o.light   on a white page where people work: a few pale flakes, only over the ledge and only above it; a drift with an edge
     o.fixed   the canvas is the window, and the ledges are followed every frame (the app, whose pages scroll in a part of it)
     o.target  what gets the cursor when Odelia is pressed */
  function start(o) {
    const cv = document.createElement("canvas"), g = cv.getContext("2d");
    if (!g || !(o.over || o.fixed)) return null;
    cv.className = "snow-cv"; cv.setAttribute("aria-hidden", "true");
    const sx = () => (o.fixed ? 0 : scrollX), sy = () => (o.fixed ? 0 : scrollY), px = e => (o.fixed ? e.clientX : e.pageX) - X, py = e => (o.fixed ? e.clientY : e.pageY) - Y;
    cv.style.cssText = "position:" + (o.fixed ? "fixed" : "absolute") + ";left:0;top:0;pointer-events:none;z-index:" + (o.z || 4);
    document.body.appendChild(cv);
    let W = 0, H = 0, X = 0, Y = 0, dpr = 1, flakes = [], bits = [], ledges = [], wind = 0, gust = 0, last = 0, raf = 0, on = true, seen = true, slow = 0, still = false, sled = null, nextSled = 0, sleds = 0, played = false, ptr = null, hit = false, dead = false;
    const od = new Image(); od.src = "/img/snow/odelia.webp";
    const shade = o.light ? ["#FFFFFF", "#E9F0F7", "#C9D8E6"] : ["#FFFFFF", "#EEF4FA", "#C7D6E6"];

    // a soft grain, so the drift reads as snow and not as a white shape
    const grain = document.createElement("canvas"); grain.width = grain.height = 96;
    { const q = grain.getContext("2d"); if (q) for (let i = 0; i < 520; i++) { q.fillStyle = `rgba(${i % 3 ? "120,150,185" : "255,255,255"},${(.05 + Math.random() * .13).toFixed(3)})`; q.fillRect(Math.random() * 96, Math.random() * 96, 1 + Math.random(), 1); } }
    const pattern = g.createPattern(grain, "repeat");

    const flake = top => { const z = Math.random(), L = o.light && ledges[0]; return { x: L ? L.x - 30 + Math.random() * (L.w + 60) : Math.random() * W, y: top ? -8 : Math.random() * (L ? Math.max(1, L.y) : H), z, r: .7 + z * z * 2.5, v: 16 + z * 44, s: Math.random() * 6.28, w: .5 + Math.random() }; };
    const many = () => o.light ? 26 : Math.round(clamp(W * H / 5200, 40, W < 700 ? 90 : 190));

    /* The drift's own shape: full in places, thin in others, nothing at the corners. `grow` is how full it is now. */
    function shape(n, seed, cap) {
      const t = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const u = i / Math.max(1, n - 1), x = i * STEP;
        // long hills with a hollow between them, then smaller ones: a drift the wind made, not an even coat
        const hill = Math.pow(.5 + .5 * Math.sin(x / 88 + seed), 1.5), roll = .2 + .66 * hill + .13 * Math.sin(x / 37 + seed * 2.3) + .05 * Math.sin(x / 15 + seed);
        const ends = clamp(Math.min(u, 1 - u) * (n * STEP) / 34, 0, 1);
        t[i] = clamp(cap * roll * Math.sqrt(ends) * (2 - Math.sqrt(ends)), 0, cap);
      }
      return t;
    }
    function measure() {
      const page = document.documentElement, r = o.fixed ? { left: 0, top: 0, width: page.clientWidth, height: innerHeight } : o.over.getBoundingClientRect();
      const nw = Math.round(Math.min(page.clientWidth, r.width)), nh = Math.round(r.height + (o.foot || 0));
      X = Math.round(r.left + sx()); Y = Math.round(r.top + sy());
      const d = Math.min(2, window.devicePixelRatio || 1);
      if (nw !== W || nh !== H || d !== dpr) {
        W = nw; H = nh; dpr = d;
        cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr)); cv.style.width = W + "px"; cv.style.height = H + "px";
        const n = many(); while (flakes.length < n) flakes.push(flake(false)); flakes.length = Math.min(flakes.length, n);
      }
      cv.style.transform = `translate(${X}px,${Y}px)`;
      const old = ledges, first = !old.length;
      ledges = o.ledges.map((L, k) => {
        const el = typeof L.el === "string" ? document.querySelector(L.el) : L.el, b = el && el.getBoundingClientRect();
        if (!b || b.width < 60 || b.height < 8) return null;
        const inset = L.inset === undefined ? 8 : L.inset, w = b.width - inset * 2, n = Math.max(8, Math.round(w / STEP) + 1), was = old.find(q => q && q.k === k);
        const at = { k, el, L, x: b.left + sx() - X + inset, y: b.top + sy() - Y, w: (n - 1) * STEP, n, cap: L.cap, ride: !!L.ride };
        at.t = was && was.n === n ? was.t : shape(n, 1.7 + k * 2.1, L.cap);
        at.h = was && was.n === n ? was.h : at.t.map(v => v * .6);
        at.busy = was ? was.busy : false;
        return at;
      }).filter(Boolean);
      if (o.light && first && ledges.length) flakes = flakes.map(() => flake(false));
    }

    const puff = (x, y, vx, vy, n) => { for (let i = 0; i < n && bits.length < 160; i++) bits.push({ x: x + (Math.random() - .5) * 14, y: y - Math.random() * 6, vx: vx * (.4 + Math.random() * .8) + (Math.random() - .5) * 50, vy: vy - Math.random() * 60, r: .7 + Math.random() * 2, a: 1 }); };

    /* A hand or a cursor through the drift: what it passes is thrown the way it was going. */
    function sweep(x, y, dx) {
      for (const L of ledges) {
        if (y < L.y - L.cap - 14 || y > L.y + 12 || x < L.x - 30 || x > L.x + L.w + 30) continue;
        const c = (x - L.x) / STEP, R = 9; let gone = 0;
        for (let i = Math.max(0, Math.floor(c - R)); i < Math.min(L.n, c + R); i++) { const k = 1 - Math.abs(i - c) / R, cut = L.h[i] * clamp(k * .9, 0, 1); L.h[i] = clamp(L.h[i] - cut, 0, L.cap); gone += cut; }
        if (gone > 6) {
          puff(x, L.y - 6, clamp(dx * 9, -170, 170), -50, Math.min(9, 2 + gone / 14));
          if (!played) { played = true; count("snow_play"); }
          if (L.ride && !sled && sleds < 6 && L.h.reduce((a, b) => a + b, 0) < L.t.reduce((a, b) => a + b, 0) * .5) go(L);
        }
      }
    }
    /** The drift slides off, all of it: the box is being used. */
    function slide(L) { if (!L || L.busy) return; L.busy = true; for (let i = 0; i < L.n; i += 7) if (L.h[i] > 1) puff(L.x + i * STEP, L.y - L.h[i] / 2, (i / L.n - .5) * 90, -20, 2); for (let i = 0; i < L.n; i++) L.h[i] = 0; }
    function go(L) { if (sled || !od.complete || !od.naturalWidth || W < 300) return; const back = Math.random() < .35; sled = { L, x: back ? L.w + 30 : -30, d: back ? -1 : 1, v: 0, y: 0, a: 0, out: 0, vy: 0, size: W < 700 ? 36 : 44 }; sleds++; }

    const at = (L, x) => { const f = clamp(x / STEP, 0, L.n - 1.001), i = Math.floor(f); return L.h[i] + (L.h[i + 1] - L.h[i]) * (f - i); };

    function step(dt, now) {
      gust *= Math.pow(.25, dt); wind = 9 * Math.sin(now / 5200) + 6 * Math.sin(now / 1900 + 1) + gust;
      for (const f of flakes) {
        f.s += dt * f.w; f.x += (wind * (.35 + f.z) + Math.sin(f.s) * 9) * dt; f.y += f.v * dt;
        if (f.x < -10) f.x += W + 20; else if (f.x > W + 10) f.x -= W + 20;
        for (const L of ledges) if (f.x > L.x && f.x < L.x + L.w) { const top = L.y - at(L, f.x - L.x); if (f.y >= top && f.y - f.v * dt <= top + 2) {
          if (!L.busy) { const c = Math.round((f.x - L.x) / STEP); for (let j = -3; j <= 3; j++) if (c + j >= 0 && c + j < L.n) L.h[c + j] = clamp(L.h[c + j] + f.r * .22 * (1 - Math.abs(j) / 4), 0, Math.min(L.cap, L.t[c + j] + 1.5)); }
          Object.assign(f, flake(true)); break; } }
        if (f.y > (o.light && ledges[0] ? ledges[0].y : H) + 8) Object.assign(f, flake(true));
      }
      for (const L of ledges) {
        if (L.busy) continue;
        // it fills back to its own shape in about forty seconds, and a slope too steep to stand runs down
        for (let i = 0; i < L.n; i++) L.h[i] = clamp(L.h[i] + (L.t[i] - L.h[i]) * dt * .045, 0, L.cap);
        for (let i = 1; i < L.n; i++) { const d = L.h[i] - L.h[i - 1], over = Math.abs(d) - 2.1; if (over > 0) { const m = Math.sign(d) * over * .25; L.h[i] = clamp(L.h[i] - m, 0, L.cap); L.h[i - 1] = clamp(L.h[i - 1] + m, 0, L.cap); } }
      }
      for (const b of bits) { b.vy += 260 * dt; b.vx *= 1 - dt * 1.2; b.x += b.vx * dt; b.y += b.vy * dt; b.a -= dt * 1.15; }
      bits = bits.filter(b => b.a > 0);
      if (sled) {
        const s = sled, live = ledges.find(q => q.k === s.L.k); if (live) s.L = live; const L = s.L; s.v = clamp(s.v + 190 * dt, 0, W < 700 ? 130 : 240); s.x += s.d * s.v * dt;
        if (s.x > 0 && s.x < L.w && !s.out) {
          const y = L.y - at(L, s.x), slope = Math.atan2(at(L, s.x + s.d * 12) - at(L, s.x - s.d * 12), 24); s.y += (y - s.y) * Math.min(1, dt * 16); s.a += (clamp(-slope, -.4, .4) - s.a) * Math.min(1, dt * 9);
          const c = Math.round((s.x - s.d * 14) / STEP); for (let j = -4; j <= 4; j++) if (L.h[c + j] !== undefined) L.h[c + j] = clamp(L.h[c + j] - 9 * dt * (1 - Math.abs(j) / 5), 0, L.cap);
          if (Math.random() < dt * 34) puff(L.x + s.x - s.d * 16, y, -s.d * 60, -30, 1);
        } else if ((s.d > 0 ? s.x >= L.w : s.x <= 0) || s.out) { if (!s.out) { s.out = .001; s.vy = -120; } s.out += dt; s.vy += 520 * dt; s.y += s.vy * dt; s.a += dt * 1.6; if (s.out > 1.1) { sled = null; nextSled = now + 26000; } }
        else s.y = L.y;
      } else if (now > nextSled && sleds < 3) { const L = ledges.find(q => q.ride); if (L) go(L); else nextSled = now + 4000; }
    }

    function heap(L) {
      let most = 0; for (let i = 0; i < L.n; i++) if (L.h[i] > most) most = L.h[i];
      if (most < .6) return;
      // drawn in runs: where the drift was swept away there is nothing, not a white line
      for (let a = 0; a < L.n;) {
        while (a < L.n && L.h[a] <= .35) a++;
        let b = a; while (b < L.n && L.h[b] > .35) b++;
        if (b - a > 2) {
          const x0 = L.x + a * STEP, x1 = L.x + (b - 1) * STEP;
          g.beginPath(); g.moveTo(x0, L.y + 1);
          for (let i = a; i < b; i++) { const x = L.x + i * STEP, y = L.y - L.h[i]; if (i === a) g.lineTo(x, y); else { const px = x - STEP, py = L.y - L.h[i - 1]; g.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); } }
          g.lineTo(x1, L.y + 1);
          // it leans a little over the edge it lies on
          for (let x = x1; x > x0; x -= 9) { const k = clamp(Math.min(x - x0, x1 - x) / 24, 0, 1); g.lineTo(x, L.y + 1 + k * (1.3 + 1.1 * Math.sin(x / 23 + L.k))); }
          g.closePath();
          const q = g.createLinearGradient(0, L.y - most, 0, L.y + 3); q.addColorStop(0, shade[0]); q.addColorStop(.5, shade[1]); q.addColorStop(1, shade[2]);
          g.save(); g.shadowColor = o.light ? "rgba(60,90,125,.28)" : "rgba(8,18,34,.35)"; g.shadowBlur = 5 * dpr; g.shadowOffsetY = 1.5 * dpr; g.fillStyle = q; g.fill(); g.restore();
          if (pattern) { g.fillStyle = pattern; g.fill(); }
        }
        a = b + 1;
      }
    }
    function draw(now) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const ink = o.light ? "158,187,216" : "255,255,255";
      for (const f of flakes) { const low = o.light ? clamp(((ledges[0] ? ledges[0].y : 0) - f.y) / 12, 0, 1) * .8 : clamp((H - f.y) / 46, 0, 1); g.fillStyle = `rgba(${ink},${(fin(.28 + f.z * .55) * low).toFixed(3)})`; g.beginPath(); g.arc(fin(f.x), fin(f.y), clamp(f.r, .3, 5), 0, 6.283); g.fill(); }
      for (const L of ledges) heap(L);
      for (const L of ledges) if (!L.busy) for (let i = 4; i < L.n; i += 23) { const tw = Math.sin(now / 420 + i * 1.7); if (tw > .93 && L.h[i] > 5) { g.fillStyle = `rgba(255,255,255,${((tw - .93) * 14).toFixed(2)})`; const x = L.x + i * STEP, y = L.y - L.h[i] * .62; g.fillRect(x - 2.5, y - .5, 5, 1); g.fillRect(x - .5, y - 2.5, 1, 5); } }
      if (sled) {
        const s = sled, L = s.L, z = s.size, fade = clamp(s.out ? 1.1 - s.out : (s.d > 0 ? s.x + 30 : L.w + 30 - s.x) / 30, 0, 1);
        g.save(); g.globalAlpha = fade; g.translate(fin(L.x + s.x), fin(s.y || L.y)); g.rotate(clamp(fin(s.a) * s.d, -7, 7)); g.scale(s.d, 1);
        // the sled: two runners and a board, then Odelia on it
        g.strokeStyle = "#7A1F33"; g.lineWidth = 2.4; g.lineCap = "round"; g.beginPath(); g.moveTo(-z * .46, -1.5); g.lineTo(z * .4, -1.5); g.quadraticCurveTo(z * .6, -2, z * .56, -z * .2); g.stroke();
        g.lineWidth = 3.4; g.strokeStyle = "#B4783F"; g.beginPath(); g.moveTo(-z * .42, -7); g.lineTo(z * .4, -7); g.stroke();
        g.scale(s.d, 1); g.drawImage(od, -z / 2, -z * 1.02 - 6, z, z * 1.03); g.restore();
      }
      for (const b of bits) { g.fillStyle = `rgba(${o.light ? "214,227,240" : "255,255,255"},${clamp(b.a, 0, 1).toFixed(3)})`; g.beginPath(); g.arc(fin(b.x), fin(b.y), clamp(b.r, .3, 4), 0, 6.283); g.fill(); }
    }
    function frame(now) {
      raf = 0; if (dead || !on || !seen || document.hidden) return;
      const gap = last ? now - last : 16; last = now;
      // a frame that keeps running long: fewer flakes, then none in the air and the drift as it lies
      if (gap < 200) { slow = clamp(slow + (gap > 30 ? 1 : -.5), 0, 60); if (slow >= 45) { slow = 0; if (flakes.length > 30) flakes.length = flakes.length >> 1; else { still = true; flakes.length = 0; bits.length = 0; sled = null; draw(now); return; } } }
      if (o.fixed || Math.random() < .02) measure();   // the page above may have grown
      step(clamp(gap / 1000, 0, .05), now); draw(now); wake();
    }
    const wake = () => { if (!raf && !dead && on && seen && !still && !document.hidden) raf = requestAnimationFrame(frame); };
    const go2 = () => { last = 0; wake(); };

    const move = e => { if (!on || !seen) return; const x = px(e), y = py(e), dx = ptr ? x - ptr.x : 0; if (ptr && y > -40 && y < H) { gust = clamp(gust + dx * .12, -70, 70); const n = Math.min(8, Math.ceil(Math.abs(dx) / 14)); for (let i = 1; i <= n; i++) sweep(ptr.x + dx * i / n, y, dx); } ptr = { x, y }; };
    const press = e => { hit = false; ptr = { x: px(e), y: py(e) }; if (!sled || !on) return; const s = sled, x = s.L.x + s.x, y = s.y - s.size / 2;
      if (Math.hypot(ptr.x - x, ptr.y - y) < s.size * .8 && !(e.target.closest && e.target.closest("a,button,input,select,textarea,label"))) { s.out = s.out || .001; s.vy = -260; puff(x, s.y, 0, -90, 14); count("snow_odelia"); hit = true; } };
    // on the click, not the press: the browser moves the cursor out of any box when a press lands on the page
    const click = () => { if (!hit) return; hit = false; const t = typeof o.target === "string" ? document.querySelector(o.target) : o.target; if (t) t.focus({ preventScroll: true }); };
    const enter = e => { for (const L of ledges) if (L.el.contains(e.target)) slide(L); };
    const leave = () => { for (const L of ledges) if (L.busy && !L.el.contains(document.activeElement)) L.busy = false; };
    const outs = []; const listen = (t, n, f, q) => { t.addEventListener(n, f, q); outs.push(() => t.removeEventListener(n, f, q)); };
    listen(window, "pointermove", move, { passive: true }); listen(window, "touchmove", e => { const t = e.touches[0]; if (t) move(t); }, { passive: true }); listen(window, "touchstart", () => { ptr = null; }, { passive: true });
    listen(document, "pointerdown", press, { passive: true }); listen(document, "click", click); listen(document, "focusin", enter); listen(document, "focusout", () => setTimeout(leave, 0));
    listen(window, "resize", () => { measure(); wake(); }, { passive: true }); listen(document, "visibilitychange", go2);
    const io = "IntersectionObserver" in window ? new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; go2(); }) : null; if (io) io.observe(cv);
    measure(); nextSled = performance.now() + 5200;
    for (const L of ledges) if (L.el.contains(document.activeElement)) slide(L);
    const api = {
      get on() { return on; },
      set(v) { on = !!v; cv.style.display = on ? "" : "none"; if (on) { still = false; slow = 0; measure(); go2(); } },
      stop() { dead = true; cancelAnimationFrame(raf); if (io) io.disconnect(); outs.forEach(f => f()); cv.remove(); },
      /** For scripts/snow-test.mjs: where the drift is, on the page. */
      look: () => ({ ledges: ledges.map(L => ({ x: X + L.x, y: Y + L.y, w: L.w, cap: L.cap, top: Math.max(...L.h), sum: L.h.reduce((a, b) => a + b, 0) })), flakes: flakes.length, sled: sled && { x: X + sled.L.x + sled.x, y: Y + sled.y }, still, running: !!raf }), go: () => { const L = ledges.find(q => q.ride); if (L) go(L); },
    };
    api.set(wanted());
    return api;
  }

  const WORDS = { en: ["Turn the snow off", "Turn the snow on"], zh: ["关闭下雪效果", "打开下雪效果"], hant: ["關閉下雪效果", "打開下雪效果"] };
  // Traditional pages carry their own words: the page is converted before this button is made (site/hant.js)
  const tongue = () => { const l = document.documentElement.lang || ""; return /^zh-(hant|tw|hk|mo)/i.test(l) ? "hant" : /^zh/i.test(l) ? "zh" : "en"; };
  /** The snowflake button, wherever the page puts it. */
  function button(snow, cls) {
    const b = document.createElement("button"); b.type = "button"; b.className = cls;
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8M9.4 4.2L12 6.6l2.6-2.4M9.4 19.8L12 17.4l2.6 2.4M3.6 10.6l3.4-.9-.9-3.4M20.4 13.4l-3.4.9.9 3.4M20.4 10.6l-3.4-.9.9-3.4M3.6 13.4l3.4.9-.9 3.4"/></svg>';
    const say = () => { const t = WORDS[tongue()][snow.on ? 0 : 1]; b.setAttribute("aria-label", t); b.title = t; b.setAttribute("aria-pressed", String(snow.on)); };
    b.addEventListener("click", () => { snow.set(!snow.on); keep(snow.on ? "1" : "0"); say(); count(snow.on ? "snow_on" : "snow_off"); });
    say(); new MutationObserver(say).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return b;
  }
  window.placettaSnow = { start, button };

  // the landing: the start box in the hero, and the sample plan's card under it, which Odelia sleds along
  const hero = document.getElementById("top"), box = document.querySelector("#top .starter"), card = document.getElementById("spCard");
  if (!hero || !box || !hero.classList.contains("hero")) return;
  // never deeper than the room above the box: the words over it stay in the clear
  const room = () => { const a = [...document.querySelectorAll("#top .hsub,#top .hsubm,#top h1")].map(x => x.getBoundingClientRect()).filter(r => r.width && r.bottom <= box.getBoundingClientRect().top + 1 && r.right > box.getBoundingClientRect().left).map(r => r.bottom); return a.length ? box.getBoundingClientRect().top - Math.max(...a) : 20; };
  const snow = start({ over: hero, light: false, target: box.querySelector("input"), z: 4,
    ledges: [{ el: box, cap: clamp(room() - 5, 0, 19), inset: 9 }, ...(card ? [{ el: card, cap: window.innerWidth < 700 ? 26 : 36, inset: 18, ride: true }] : [])] });
  if (!snow) return;
  const b = button(snow, "snow-b"); hero.appendChild(b);
  // on the hero's first line, whatever the width and the language: the snowflake's middle is that line's middle
  const line = document.querySelector("#top .htrust"), place = () => { const r = line && line.getBoundingClientRect(); if (r && r.height) b.style.top = r.top + r.height / 2 - hero.getBoundingClientRect().top - 22 + "px"; };
  place(); addEventListener("resize", place, { passive: true }); new MutationObserver(() => setTimeout(place, 60)).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "class"] }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  window.placettaSnow.page = snow;
})();
