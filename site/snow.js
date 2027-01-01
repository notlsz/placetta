/* Snow, while the holidays last (the same days as Odelia's hat: src/season.ts, site/crew.js).

   The founder asked for it on 2026-12-23, after the drift on Claude's own home page, and on 2026-12-24 for one far
   better: snow with weight, and a real ski run. What Claude's has (it settles on the box you type in, it can be taken
   up and thrown, it comes back) is here in our own drawing, and these are ours:
     - the snow falls in the photograph's street: behind the words, warm where the shop's lamps light it;
     - it lies as snow lies: lit from above, blue underneath, hanging a little over the edge it lies on;
     - Odelia skis the snow that is there. Her speed comes from its slope, and she leaves it wherever it falls away faster
       than she does: heap it up and she goes over the heap. Every pose is a photograph of one model (scripts/art/ski);
     - it is a game for whoever wants one (2026-12-27, the founder: "make it more interactive"): hold and she tucks, let go
       and she jumps, press again in the air for another turn. Land it and the count goes up; land it badly and she sits in
       the snow, shakes her hat and goes on. Nobody has to: left alone she makes one run, throws one flip and waves;
     - a snow lion sits at the end of the run. In the Song dynasty people built lions out of snow, not snowmen.

   It serves the box a visitor starts in and never gets in its way (scripts/snow-test.mjs measures):
     - no flake crosses a word: they fall behind the page's words, and the drift on the box is never taller than the gap
       above it; the run and the lion have the free band over the card;
     - a person who goes to type gets a clean box, and no new run starts;
     - pressing Odelia puts the cursor in the box.
   It costs nothing it doesn't have to: fetched after the page has loaded and only in season, drawn only where something
   moved, stopped off the screen or in a hidden tab, thinner when a frame runs long and still if that isn't enough, and
   off where the visitor asked for less motion or to save data. The snowflake turns it off and on; the choice is kept.

   The app's home uses the same file (src/Snow.tsx): placettaSnow.start({ ... }) lays the drift on any box there.
   Every number that reaches a canvas goes through fin() or clamp() (docs/LESSONS.md: a canvas throws on a bad radius). */
(() => {
  const clamp = (v, a, b) => (v > a ? (v < b ? v : b) : a);          // NaN falls to a
  const fin = v => (Number.isFinite(v) ? v : 0), mix = (a, b, t) => a + (b - a) * t, TAU = 6.2831853, rnd = (a, b) => a + Math.random() * (b - a);
  const STEP = 3, KEY = "placetta-snow";
  const media = q => !!(window.matchMedia && matchMedia(q).matches);
  const kept = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const keep = v => { try { localStorage.setItem(KEY, v); } catch { /* a private window: for this page only */ } };
  const count = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event }, more)); } catch { /* counting never stops the page */ } };
  /** On unless the visitor turned it off, asked for less motion, or is saving data; a choice made here wins. */
  const wanted = () => { const k = kept(); return k ? k === "1" : !media("(prefers-reduced-motion: reduce)") && !(navigator.connection && navigator.connection.saveData); };
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  /* Her run, picture by picture: x, y, w, h in run-<mark>.webp, then how far its corner is from the point on the snow under her
     (scripts/art/ski/pack.py writes this line). U is how many of its pixels make one of the model's units. */
  const U = /*U*/56/**/, F = /*F*/[[577,451,161,133,-72.2,-120.7],[0,587,162,132,-72.2,-122.7],[778,587,162,131,-72.2,-122.7],[1079,587,160,130,-72.2,-121.7],[162,850,159,124,-71.2,-119.7],[322,850,158,124,-71.2,-119.7],[459,720,158,128,-72.2,-120.7],[163,587,158,132,-73.2,-121.7],[1153,310,158,135,-73.2,-122.7],[1312,310,160,135,-73.2,-117.7],[739,451,161,133,-72.2,-112.7],[1101,720,161,126,-71.2,-107.7],[472,976,160,118,-71.2,-105.7],[1273,850,161,120,-73.2,-105.7],[0,850,161,125,-73.2,-109.7],[0,720,160,129,-72.2,-114.7],[901,451,160,133,-71.2,-125.7],[126,451,160,134,-71.2,-126.7],[287,451,157,134,-65.2,-121.7],[695,310,158,137,-62.2,-115.7],[1313,164,165,140,-68.2,-108.7],[1039,0,163,145,-71.2,-110.7],[0,0,143,163,-65.2,-139.7],[519,0,129,153,-50.2,-156.7],[381,0,137,159,-43.2,-154.7],[1149,164,163,141,-77.2,-139.7],[1240,587,152,130,-97.2,-140.7],[411,310,147,138,-94.2,-154.7],[144,0,128,162,-78.2,-145.7],[649,0,127,153,-78.2,-118.7],[640,164,139,143,-93.2,-107.7],[0,310,147,140,-93.2,-110.7],[854,310,159,137,-85.2,-116.7],[1062,451,161,133,-76.2,-121.7],[322,587,159,132,-71.2,-124.7],[1224,451,160,133,-71.2,-125.7],[325,1097,160,110,-71.2,-102.7],[1086,976,160,115,-71.2,-107.7],[802,850,160,123,-71.2,-115.7],[940,720,160,127,-71.2,-119.7],[618,720,160,128,-71.2,-120.7],[156,976,160,119,-72.2,-105.7],[0,1097,160,114,-73.2,-94.7],[161,1097,163,112,-81.2,-88.7],[1247,976,161,115,-92.2,-88.7],[1121,850,151,122,-94.2,-95.7],[1393,587,140,130,-85.2,-106.7],[148,310,119,139,-61.2,-121.7],[1203,0,121,145,-58.2,-127.7],[1325,0,133,145,-59.2,-127.7],[114,164,138,144,-60.2,-126.7],[780,164,132,143,-59.2,-125.7],[1027,164,121,142,-57.2,-124.7],[913,164,113,143,-56.2,-125.7],[253,164,113,144,-55.2,-126.7],[0,164,113,145,-56.2,-127.7],[367,164,117,144,-60.2,-126.7],[0,451,125,135,-63.2,-117.7],[941,587,137,131,-61.2,-111.7],[481,850,159,124,-71.2,-110.7],[641,850,160,124,-73.2,-114.7],[779,720,160,128,-71.2,-120.7],[963,850,157,123,-71.2,-113.7],[790,976,154,117,-70.2,-110.7],[317,976,154,119,-92.2,-108.7],[0,976,155,120,-104.2,-109.7],[945,976,140,117,-88.2,-112.7],[633,976,156,118,-86.2,-115.7],[161,720,157,129,-86.2,-119.7],[485,164,154,144,-81.2,-125.7],[777,0,126,152,-64.2,-127.7],[904,0,134,149,-58.2,-124.7],[559,310,135,138,-59.2,-119.7],[482,587,151,132,-73.2,-116.7],[1263,720,157,126,-79.2,-113.7],[319,720,139,129,-82.2,-106.7],[445,451,131,134,-75.2,-111.7],[634,587,143,132,-83.2,-107.7],[1014,310,138,137,-73.2,-110.7],[268,310,142,139,-72.2,-110.7],[273,0,107,161,-49.2,-141.7]]/**/;
  const CARVE = 0, NC = 16, FLIP = 16, NF = 20, LAND = 36, STOP = 40, WAVE = 48, GO = 56, SPIN = 62, NS = 12, FALL = 74, LION = 80;

  // smooth noise, always the same for the same place: the lumps in the snow don't swim when it is swept
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, u = f * f * (3 - 2 * f), v = k * k * (3 - 2 * k); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
  // snow in light and in its own shade: 0 is the blue underneath, 1 the lit crest
  const RAMP = (() => { const at = [[0, 118, 148, 192], [.22, 158, 184, 217], [.46, 203, 219, 238], [.7, 234, 241, 249], [.88, 251, 253, 255], [1, 255, 255, 255]], out = new Uint8ClampedArray(768); for (let i = 0, k = 0; i < 256; i++) { const v = i / 255; while (k < at.length - 2 && v > at[k + 1][0]) k++; const t = (v - at[k][0]) / (at[k + 1][0] - at[k][0]); for (let c = 0; c < 3; c++) out[i * 3 + c] = mix(at[k][c + 1], at[k + 1][c + 1], t); } return out; })();

  /* ---- small pictures drawn once: a soft flake, a far one out of focus, a crystal, a ball, a glint ---- */
  const soft = (s, rgb, core) => { const c = canvas(s, s), g = c.getContext("2d"), q = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(core, `rgba(${rgb},.86)`); q.addColorStop(Math.min(.99, core + .34), `rgba(${rgb},.26)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, s, s); return c; };
  const crystal = seed => { const s = 64, c = canvas(s, s), g = c.getContext("2d"); g.translate(s / 2, s / 2); g.strokeStyle = "#fff"; g.lineCap = "round"; const a = 7 + (seed % 3) * 3, b = 10 - (seed % 4) * 1.6;
    for (let k = 0; k < 6; k++) { g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -27); g.stroke(); g.lineWidth = 1.9; for (const [y, l] of [[-a - 3, b * .8], [-a - 10, b], [-22, b * .42]]) { g.beginPath(); g.moveTo(-l * .86, y - l * .5); g.lineTo(0, y); g.lineTo(l * .86, y - l * .5); g.stroke(); } g.rotate(TAU / 6); }
    return c; };
  const snowball = () => { const s = 64, c = canvas(s, s), g = c.getContext("2d"), im = g.createImageData(s, s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const u = (x + .5 - s / 2) / (s / 2 - 1), v = (y + .5 - s / 2) / (s / 2 - 1), r = Math.hypot(u, v), edge = 1 + (noise(x / 7, y / 7) - .5) * .07; if (r > edge + .03) continue; const z = Math.sqrt(Math.max(0, 1 - r * r)), l = clamp(.42 + .5 * (-u * .42 - v * .72 + z * .55) + (noise(x / 9, y / 9) - .5) * .28 + (hash(x, y) - .5) * .06, 0, 1), i = (y * s + x) * 4, q = Math.round(l * 255) * 3; im.data[i] = RAMP[q]; im.data[i + 1] = RAMP[q + 1]; im.data[i + 2] = RAMP[q + 2]; im.data[i + 3] = clamp((edge + .03 - r) / .06, 0, 1) * 255; } g.putImageData(im, 0, 0); return c; };
  /** A puff of powder: a round one eaten into by noise, so no two edges are the same. */
  const cloud = seed => { const s = 72, c = canvas(s, s), g = c.getContext("2d"), im = g.createImageData(s, s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const u = (x + .5) / s * 2 - 1, v = (y + .5) / s * 2 - 1, r = Math.hypot(u, v), n = noise(x / 11 + seed * 31, y / 11) * .62 + noise(x / 5 + seed * 17, y / 5 + 9) * .38, a = clamp((1 - r) * 1.7, 0, 1) * clamp((n - .30 - r * .22) * 2.7, 0, 1), l = clamp(.93 + (n - .5) * .3 - v * .1, 0, 1), i = (y * s + x) * 4; im.data[i] = 255 * l; im.data[i + 1] = 255 * Math.min(1, l + .015); im.data[i + 2] = 255; im.data[i + 3] = 235 * a; } g.putImageData(im, 0, 0); return c; };
  let ART = null; const art = () => ART || (ART = { cool: soft(32, "206,222,242", .3), white: soft(32, "255,255,255", .3), warm: soft(32, "255,226,184", .3), far: soft(64, "255,255,255", .06), blue: soft(32, "150,182,216", .28), mist: [0, 1, 2, 3].map(k => cloud(k)), crystals: [crystal(0), crystal(1), crystal(2)], ball: snowball() });

  /* o.ledges  [{ el, cap, inset, ride }]  what snow settles on, how deep at most in px, how far in from its corners, and
                whether Odelia skis there and the lion sits there
     o.stage   the element the moving things are drawn against, and move with (the card; without it, the first ledge)
     o.over    the element the snow falls in (the hero), behind its words: o.behind, a positioned child that holds them
     o.light   on a white page where people work: a few pale flakes over the ledge and only above it, a drift with an edge
     o.fixed   the drift follows its box every frame, drawn over the window (the app, whose pages scroll in a part of it)
     o.target  what gets the cursor when Odelia is pressed */
  function start(o) {
    const pick = e => (typeof e === "string" ? document.querySelector(e) : e), A = art();
    const stage = pick(o.stage) || pick(o.ledges[0] && o.ledges[0].el); if (!stage || !canvas(1, 1).getContext("2d")) return null;
    const over = pick(o.over), behind = pick(o.behind), host = o.fixed ? document.body : stage.parentElement;
    const dpr = clamp(window.devicePixelRatio || 1, 1, 2), fine = clamp(window.devicePixelRatio || 1, 1, 3), made = [], make = (p, z, cls) => { const c = document.createElement("canvas"); c.className = "snow-cv" + (cls ? " " + cls : ""); c.setAttribute("aria-hidden", "true"); c.style.cssText = `position:${o.fixed ? "fixed" : "absolute"};left:0;top:0;pointer-events:none;z-index:${z}`; p.appendChild(c); made.push(c); return c; };
    const size = (c, w, h, dpr_ = dpr) => { const W = Math.max(1, Math.round(w * dpr_)), H = Math.max(1, Math.round(h * dpr_)); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; c.style.width = w + "px"; c.style.height = h + "px"; } };
    // the air behind the words, and the things that move over the card: each is wiped only where it was drawn
    const air = over && behind ? make(behind, -1) : null, ag = air && air.getContext("2d"), front = make(host, (o.z || 4) + 1), fg = front.getContext("2d");
    let W = 0, H = 0, HX = 0, HY = 0, UP = 0, free = 150, left = 0, flakes = [], bits = [], balls = [], glints = [], wiped = [], ledges = [], wind = 0, gust = 0, last = 0, raf = 0, on = true, seen = true, slow = 0, weary = false, still = false, run = null, next = 0, runs = 0, played = false, threw = false, ptr = null, hit = false, dead = false, pale = !!o.light, lion = 0, lionV = 0, light = null, lastY = scrollY, shakeN = 0;
    const small = () => W < 700, sheet = new Image(), piste = o.ledges.find(L => L.ride); // her pictures (300 KB) are asked for on the way down to her card
    if (piste) { const ask = () => { sheet.src = "/img/snow/run-7005f9.webp"; }; if (!("IntersectionObserver" in window)) ask(); else new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); ask(); } }, { rootMargin: "900px 0px" }).observe(piste.el); }
    const ready = () => sheet.complete && sheet.naturalWidth > 0 && F.length > LION;

    /* The drift's own shape: the wind's, not an even coat. On the card it is a run: a hill to come in over, a long ramp that
       ends in a lip, a roller to land behind, on a wide screen a second lip, and a flat place by the lion. Thin at the corners. */
    const jumpAt = w => w * (small() ? .37 : .335), bump = (x, c, a, b) => { const d = x < c ? (x - c) / a : (x - c) / b; return Math.exp(-d * d * 2); }, lip = (x, c, a) => x > c ? clamp(1 - (x - c) / 13, 0, 1) : (q => q * q * (1.6 - .6 * q))(clamp(1 + (x - c) / a, 0, 1));
    function shape(L) {
      L.e = new Float32Array(L.n); const t = new Float32Array(L.n), seed = 1.7 + L.k * 2.1;
      for (let i = 0; i < L.n; i++) {
        const x = i * STEP, u = i / Math.max(1, L.n - 1), hill = Math.pow(.5 + .5 * Math.sin(x / 96 + seed), 1.4), roll = .34 + .46 * hill + .12 * Math.sin(x / 41 + seed * 2.3) + .05 * Math.sin(x / 17 + seed);
        let h = L.cap * roll;
        if (L.ride) { const j = jumpAt(L.w), few = small(), q = L.w; h = L.cap * (.30 + .13 * Math.sin(x / 41 + seed) + .05 * Math.sin(x / 17) + .50 * bump(x, q * .07, q * .06, q * (few ? .13 : .10)) + .66 * lip(x, j, few ? 78 : 150) + (few ? .22 * bump(x, q * .62, q * .09, q * .10) : .26 * bump(x, q * .505, q * .05, q * .06) + .46 * lip(x, q * .685, 110))); }
        const ends = Math.sin(clamp(Math.min(x, L.w - x) / 34, 0, 1) * TAU / 4);
        L.e[i] = (L.most || L.cap) * Math.pow(ends, .8); t[i] = clamp(h * Math.pow(ends, .8), 0, L.cap);
      }
      return t;
    }
    const at = (L, x) => { const f = clamp(x / STEP, 0, L.n - 1.001), i = Math.floor(f); return L.h[i] + (L.h[i + 1] - L.h[i]) * (f - i); };
    const top = (L, x) => L.y + drop(L, x) - at(L, x);                       // where the snow's surface is, on the stage
    const drop = (L, x) => { const r = L.r, e = Math.min(x, L.w - x) + L.inset; return e >= r ? 0 : r - Math.sqrt(Math.max(0, r * r - (r - e) * (r - e))); };   // the box's own round corner

    function measure() {
      const page = document.documentElement, s = stage.getBoundingClientRect(), wrap = o.wrap && pick(o.wrap), base = wrap ? wrap.getBoundingClientRect().top : s.top;
      if (!s.width) return;
      W = page.clientWidth; left = s.left;
      if (over && air) { const r = over.getBoundingClientRect(), b = behind.getBoundingClientRect(); HX = r.left - s.left; HY = r.top - base; H = Math.round(r.height); size(air, Math.min(W, r.width), H); air.style.left = r.left - b.left + "px"; air.style.top = r.top - b.top + "px"; const n = many(); while (flakes.length < n) flakes.push(flake(false)); flakes.length = Math.min(flakes.length, n); look(r); }
      // the free band over the card: down to the lowest thing the section above shows (its forms, or the line under them)
      const over_ = o.clear && pick(o.clear); if (over_) { let low = -1e9; const top_ = s.top; for (const e of over_.querySelectorAll("canvas,img,picture,p,figure,small,span,b,a,button")) { const q = e.getBoundingClientRect(); if (q.width > 1 && q.height > 1 && q.bottom > low && q.bottom <= top_ + 2) low = q.bottom; } free = clamp(top_ - low, 60, 320); }
      UP = o.light ? 150 : Math.min(470, Math.max(150, Math.round(-HY))); size(front, W, UP + 46, fine);
      if (!o.fixed) { const h = host.getBoundingClientRect(); front.style.left = -h.left + "px"; front.style.top = s.top - h.top - UP + "px"; }
      const old = ledges;
      ledges = o.ledges.map((q, k) => {
        const el = pick(q.el), b = el && el.getBoundingClientRect(); if (!b || b.width < 60 || b.height < 8) return null;
        const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, inset = Math.max(q.inset === undefined ? 0 : q.inset, r * .36), n = Math.max(8, Math.round((b.width - inset * 2) / STEP) + 1), was = old.find(L => L && L.k === k);
        const cap = q.cap, most = q.ride ? Math.round(cap * 1.7) : cap, L = { k, el, x: b.left - s.left + inset, y: el === stage ? 0 : b.top - base, w: (n - 1) * STEP, n, cap, most, ride: !!q.ride, r, inset, up: most + 6, down: 18 };
        if (was && was.n === n && was.cap === L.cap) { L.t = was.t; L.h = was.h; L.e = was.e; L.tr = was.tr; } else { L.t = shape(L); L.h = L.t.map(v => v * (o.light ? .6 : L.ride ? .92 : .42)); L.tr = new Float32Array(n); }
        L.busy = !!was && was.busy; L.off = !!was && was.off; if (L.busy) L.h.fill(0); L.cv = was ? was.cv : make(o.fixed || el === stage ? host : behind || host, o.z || 4, "snow-dr" + (q.cls ? " " + q.cls : "")); L.g = L.cv.getContext("2d"); L.dirty = true; L.drawn = 0;
        L.cw = L.w + 24; L.chh = L.up + L.down + Math.ceil(r); size(L.cv, L.cw, L.chh);
        if (!o.fixed) { const p = L.cv.parentElement.getBoundingClientRect(); L.cv.style.left = b.left - p.left + inset - 12 + "px"; L.cv.style.top = b.top - p.top - L.up + "px"; }
        const tw = Math.ceil(L.cw), th = Math.ceil(L.chh); if (!was || !was.tex || was.tex.width !== tw || was.tex.height !== th) { L.tex = canvas(tw, th); L.tg = L.tex.getContext("2d"); L.im = L.tg.createImageData(tw, th); L.lump = new Float32Array(tw * th); L.hang = new Float32Array(tw); for (let x = 0; x < tw; x++) { L.hang[x] = 1.6 + 5.2 * Math.pow(noise(x / 17 + k * 9, 3.3), 2.2) + 1.4 * noise(x / 6, 8.1); for (let y = 0; y < th; y++) L.lump[y * tw + x] = (noise(x / 27, y / 12) - .5) * .2 + (noise(x / 9 + 40, y / 6) - .5) * .12 + (hash(x, y) - .5) * .055 + (hash(x + 7, y * 3) > .988 ? .16 : 0); } }
        else { L.tex = was.tex; L.tg = was.tg; L.im = was.im; L.lump = was.lump; L.hang = was.hang; }
        if (o.hands && !o.fixed) { L.pad = was && was.pad || strip(L, L.cv.parentElement); Object.assign(L.pad.style, { left: L.cv.style.left, top: parseFloat(L.cv.style.top) + 2 + "px", width: L.cw + "px", height: L.up + "px" }); }
        return L;
      }).filter(Boolean);
      for (const L of old) if (!ledges.some(q => q.k === L.k)) { L.cv.remove(); if (L.pad) L.pad.remove(); }
      if (o.light && ledges[0]) {                                          // the words over the box, a little wider than they are: a flake goes out before it reaches one
        rise = clamp(s.top - 62, 40, 146); words = []; const w = document.createTreeWalker(stage.closest(".page") || document.body, NodeFilter.SHOW_TEXT), r = document.createRange();
        for (let n, k = 0; k < 400 && (n = w.nextNode()); k++) if (n.nodeValue.trim()) { r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width && q.bottom > s.top - 160 && q.top < s.top) words.push([q.left - s.left - 9, q.top - s.top - 16, q.right - s.left + 9, q.bottom - s.top + 5]); }
      }
      hero(); place();
    }
    /** In the app the drift follows its box; elsewhere it is part of the page and moves with it. */
    function place() { if (!o.fixed) return; const s = stage.getBoundingClientRect(); left = s.left; front.style.transform = `translate(0,${fin(s.top - UP)}px)`; for (const L of ledges) { const b = L.el.getBoundingClientRect(); L.cv.style.transform = `translate(${fin(b.left + L.inset - 12)}px,${fin(b.top - L.up)}px)`; } }
    /** Over the white page, once the hero has gone by behind it, the drift gets a line of shade so its crest still shows. */
    function hero() { if (o.light || !over) return; const p = over.getBoundingClientRect().bottom < stage.getBoundingClientRect().top - 6; if (p !== pale) { pale = p; for (const L of ledges) if (L.el === stage) L.dirty = true; } }

    /* ---- the air ---- */
    const many = () => Math.round(clamp(W * H / 4300, 50, small() ? 88 : 210));
    // near ones are few, larger, softer and quicker; a handful are crystals, but never over a film: no camera sees one (docs/LESSONS.md, 2026-12-26)
    const flake = up => { const z = Math.pow(Math.random(), 1.7), big = z > .74; return { x: Math.random() * W, y: up ? rnd(-30, -6) : Math.random() * H, z, r: big ? rnd(4.5, 8.5) : .9 + z * 3.1, v: 15 + z * 52, s: Math.random() * TAU, w: rnd(.5, 1.4), a: rnd(.62, 1), q: big && !o.photo && Math.random() < .5 ? 1 + (Math.random() * 3 | 0) : 0, t: Math.random() * TAU, vx: 0, vy: 0, big }; };
    /** How the street is lit, from the hero's own photograph: bright and warm by the shop's window, dim in the dark. */
    function look(r) { if (light || !o.photo) return; light = { w: 0 }; const im = new Image(); im.onload = () => { try { const w = 48, h = 30, c = canvas(w, h), g = c.getContext("2d", { willReadFrequently: true }), k = Math.max(r.width / im.naturalWidth, r.height / im.naturalHeight), sw = r.width / k, sh = r.height / k; g.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; light = { w, h, l: new Float32Array(w * h), warm: new Uint8Array(w * h) }; for (let i = 0; i < w * h; i++) { const R = d[i * 4], G = d[i * 4 + 1], B = d[i * 4 + 2]; light.l[i] = clamp((R * .3 + G * .59 + B * .11) / 150, 0, 1); light.warm[i] = R - B > 38 ? 2 : B - R > 4 ? 0 : 1; } } catch { light = { w: 0 }; } }; im.src = o.photo; }
    function drawAir() {
      ag.setTransform(dpr, 0, 0, dpr, 0, 0); ag.clearRect(0, 0, W, H);
      const L = light && light.w ? light : null;
      for (const f of flakes) {
        let a = .62, s = A.white; if (L) { const i = clamp(f.y / H * L.h | 0, 0, L.h - 1) * L.w + clamp(f.x / W * L.w | 0, 0, L.w - 1); a = .3 + .7 * L.l[i]; s = L.warm[i] === 2 ? A.warm : L.warm[i] === 0 ? A.cool : A.white; }
        a *= f.a * clamp((H - f.y) / 60, 0, 1) * (f.big ? .5 : .5 + f.z * .6); if (a < .02) continue;
        ag.globalAlpha = clamp(fin(a), 0, 1); const d = clamp(fin(f.r), .3, 14) * 2;
        if (f.q) { ag.save(); ag.translate(fin(f.x), fin(f.y)); ag.rotate(fin(f.t)); ag.drawImage(A.crystals[f.q - 1], -d * .62, -d * .62, d * 1.24, d * 1.24); ag.restore(); } else ag.drawImage(f.big ? A.far : s, fin(f.x) - d, fin(f.y) - d, d * 2, d * 2);
      }
      ag.globalAlpha = 1;
    }

    /* ---- the drift, lit: each column of it from its crest to the lip that hangs over the edge ---- */
    function shade(L) {
      const w = L.tex.width, h = L.tex.height, d = L.im.data; d.fill(0);
      for (let x = 0; x < w; x++) {
        const u = x - 12 + .5; if (u < -2 || u > L.w + 2) continue;
        const q = at(L, u); if (q < .04) continue;
        const y0 = L.up + drop(L, clamp(u, 0, L.w)), t = y0 - q, b = y0 + L.hang[x] * clamp(q / 7, 0, 1), T = Math.max(1, b - t), slope = clamp((at(L, u + 3) - at(L, u - 3)) / 6 * .62, -.26, .26), B1 = Math.min(T * .62, 13), B2 = Math.min(T * .55, 10), track = L.ride && q > 5 ? L.tr[clamp(Math.round(u / STEP), 0, L.n - 1)] * clamp((q - 5) / 4, 0, 1) : 0;
        for (let y = Math.max(0, Math.floor(t) - 2), e = Math.min(h - 1, Math.ceil(b) + 2); y <= e; y++) {
          const d1 = clamp(y + .5 - t, 0, T), d2 = T - d1, a = 1 - Math.min(1, d1 / B1), c = 1 - Math.min(1, d2 / B2);
          let v = .77 + .25 * a * a - .5 * c * c + slope * (.3 + .7 * a) + L.lump[y * w + x] * (1 - .45 * a); if (track > .02) v += track * (d1 > 1.6 && d1 < 3.1 ? -.34 : d1 >= 3.1 && d1 < 4 ? .12 : d1 > 4.9 && d1 < 6.2 ? -.26 : d1 >= 6.2 && d1 < 7 ? .1 : 0); if (pale) v -= .34 * clamp(1 - d1 / 1.7, 0, 1);
          const i = (y * w + x) * 4, k = Math.round(clamp(v, 0, 1) * 255) * 3; d[i] = RAMP[k]; d[i + 1] = RAMP[k + 1]; d[i + 2] = RAMP[k + 2]; d[i + 3] = 255;
        }
      }
      L.tg.putImageData(L.im, 0, 0);
    }
    function outline(L) {                                                  // in runs: where it was swept away there is nothing
      const p = new Path2D(), X = i => 12 + i * STEP, B = i => L.up + drop(L, i * STEP), Y = i => fin(B(i) - L.h[i]), low = i => fin(B(i) + L.hang[clamp(Math.round(X(i)), 0, L.hang.length - 1)] * clamp(L.h[i] / 7, 0, 1));
      for (let a = 0; a < L.n;) {
        while (a < L.n && L.h[a] <= .4) a++; let b = a; while (b < L.n && L.h[b] > .4) b++;
        if (b - a > 2) {                                                   // each end runs out to a point on the edge it lies on
          const s = Math.max(0, a - 1), e = Math.min(L.n - 1, b);
          p.moveTo(X(s), B(s)); p.quadraticCurveTo(X(a) - 1, Y(a), X(a), Y(a)); for (let i = a + 1; i < b; i++) p.quadraticCurveTo(X(i - 1), Y(i - 1), (X(i - 1) + X(i)) / 2, (Y(i - 1) + Y(i)) / 2);
          p.lineTo(X(b - 1), Y(b - 1)); p.quadraticCurveTo(X(b - 1) + 1, Y(b - 1), X(e), B(e)); p.lineTo(X(b - 1), low(b - 1)); for (let i = b - 2; i > a; i--) p.quadraticCurveTo(X(i + 1), low(i + 1), (X(i + 1) + X(i)) / 2, (low(i + 1) + low(i)) / 2); p.lineTo(X(a), low(a)); p.closePath();
        }
        a = b + 1;
      }
      return p;
    }
    function lay(L, now) {
      const g = L.g; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, L.cw, L.chh); L.dirty = false; L.drawn = now;
      shade(L); const p = outline(L);
      g.fillStyle = o.light || L.el !== stage ? "rgba(40,66,100,.075)" : "rgba(18,46,38,.085)"; for (const y of [1.2, 2.4, 4]) { g.save(); g.translate(0, y); g.fill(p); g.restore(); }   // its shade on what it lies on
      g.save(); g.clip(p); g.drawImage(L.tex, 0, 0, L.cw, L.chh); g.restore();
    }

    /* ---- hands: sweep it, take some, throw it ---- */
    const puff = (x, y, vx, vy, n, wide = 14) => { for (let i = 0; i < n && bits.length < (small() ? 170 : 320); i++) { const m = Math.random() < .3, k = Math.random(); bits.push({ x: x + rnd(-.5, .5) * wide, y: y - Math.random() * 5, vx: vx * (.25 + k) + rnd(-30, 30), vy: vy * rnd(.3, 1.3) - rnd(0, 26), r: m ? rnd(6, 13) : .5 + Math.pow(Math.random(), 2.4) * 1.9, a: m ? rnd(.55, .95) : rnd(.75, 1), m, q: m ? Math.random() * 4 | 0 : 0, t: m ? Math.random() * TAU : 0, w: m ? rnd(-1.4, 1.4) : 0 }); } };
    const lower = (L, x, r, by) => { const c = x / STEP, R = r / STEP; let gone = 0; for (let i = Math.max(0, Math.ceil(c - R)); i <= Math.min(L.n - 1, c + R); i++) { const cut = L.h[i] * clamp((1 - Math.abs(i - c) / R) * by, 0, 1); L.h[i] = clamp(L.h[i] - cut, 0, L.most); gone += cut; } if (gone > .5) L.dirty = true; return gone; };
    const heap = (L, x, r, by) => { const c = x / STEP, R = Math.max(1, r / STEP); for (let i = Math.max(0, Math.ceil(c - R)); i <= Math.min(L.n - 1, c + R); i++) { const k = 1 - Math.abs(i - c) / R; L.h[i] = clamp(L.h[i] + by * k * k * (3 - 2 * k), 0, L.e[i]); } L.dirty = true; };
    function sweep(x, y, dx) {
      for (const L of ledges) {
        if (L.busy || y < L.y - L.cap - 10 || y > L.y + 10 || x < L.x - 24 || x > L.x + L.w + 24) continue;
        const gone = lower(L, x - L.x, 26, .8); if (gone < 5) continue;
        heap(L, x - L.x + Math.sign(dx) * 34, 22, Math.min(7, gone * .06));                 // it banks up ahead of the hand
        puff(x, L.y - 8, clamp(dx * 9, -190, 190), -58, Math.min(8, 2 + gone / 16)); if (!played) { played = true; count("snow_play"); }
      }
    }
    function strip(L, p) {
      const d = document.createElement("div"); d.className = "snow-hit"; d.setAttribute("aria-hidden", "true"); d.style.cssText = `position:absolute;z-index:${(o.z || 4) + 2};cursor:grab;touch-action:pan-y;-webkit-user-select:none;user-select:none`; made.push(d); p.appendChild(d);
      d.addEventListener("mousedown", e => e.preventDefault()); d.addEventListener("contextmenu", e => { if (e.pointerType !== "mouse") e.preventDefault(); });
      const here = () => ledges.find(m => m.k === L.k), take = (q, id, x, y) => { if (lower(q, x - q.x, 24, .75) < 3) return false; balls.push({ held: true, id, x, y, px: x, py: y, vx: 0, vy: 0, r: 6, a: 0, tr: [[performance.now(), x, y]] }); d.style.cursor = "grabbing"; puff(x, y, 0, -40, 4); return true; };
      d.addEventListener("pointerdown", e => { const q = here(); if (!on || !q || q.busy || over_her(e)) return; const x = px(e), y = py(e); try { d.setPointerCapture(e.pointerId); } catch { /* gone already */ }
        if (!q.ride || !ready()) { take(q, e.pointerId, x, y); go2(); return; } hand = { id: e.pointerId, L: q.k, x, y, x0: x, y0: y, how: "", load: 0 }; hold(true); go2(); });
      const let_go = e => { d.style.cursor = "grab"; if (hand && hand.id === e.pointerId) { const h = hand; hand = null; if (h.how === "heap" && !played) { played = true; count("snow_play"); } if (!h.how) hold(false); go2(); if (h.how !== "ball") return; } const b = balls.find(q => q.held && q.id === e.pointerId); if (!b) return; b.held = false; const t = performance.now(), from = b.tr.find(q => t - q[0] < 90) || b.tr[b.tr.length - 1], dt = Math.max(.016, (t - from[0]) / 1000); let vx = (b.x - from[1]) / dt, vy = (b.y - from[2]) / dt; if (Math.hypot(vx, vy) < 60) { vx = rnd(-60, 60); vy = -330; } const s = Math.hypot(vx, vy), k = Math.min(1, 1500 / s); b.vx = vx * k; b.vy = vy * k; if (!threw) { threw = true; count("snow_throw"); } go2(); };
      d.addEventListener("pointermove", e => { const h = hand, q = here(); if (!h || h.id !== e.pointerId || !q || h.how === "ball") return; const x = px(e), y = py(e), dx = x - h.x;
        const clear = y < q.y - at(q, clamp(x - q.x, 0, q.w)) - (h.how ? 22 : 12);                 // the hand has left the snow, upwards: with a handful of it
        if (clear && h.y0 - y > 16) { drop_it(); h.how = "ball"; if (!take(q, h.id, h.x, h.y0)) { hand = null; } else { const b = balls[balls.length - 1]; b.x = x; b.y = y; } return; }
        if (!h.how && Math.abs(x - h.x0) > 9) { drop_it(); h.how = "heap"; h.x = h.x0; }
        if (h.how === "heap") { const n = Math.max(1, Math.ceil(Math.abs(x - h.x) / 6)), from = h.x; for (let i = 1; i <= n; i++) plow(q, h, from + (x - from) * i / n - q.x, Math.sign(x - from)); h.x = x; h.y = y; go2(); } });
      d.addEventListener("pointerup", let_go); d.addEventListener("pointercancel", let_go); return d;
    }
    /** A hand along the snow pushes it: what is behind the hand goes ahead of it, as high as snow will stand, and none of it is lost. */
    function plow(L, h, x, way) {
      const c = Math.round(x / STEP); let got = h.load; for (let j = -7; j <= 1; j++) { const i = c + j * way, cut = i < 0 || i >= L.n ? 0 : L.h[i] * .42 * Math.max(0, 1 - Math.abs(j + 3) / 6); if (cut > 0) { L.h[i] -= cut; got += cut; L.tr[i] = 0; } }
      for (let k = 0, far = 7; k < 6 && got > .2; k++, far += 6) { const part = got; for (let j = -9; j <= 9; j++) { const i = c + way * far + j, add = i < 0 || i >= L.n ? 0 : Math.min(L.e[i] - L.h[i], part * (1 - Math.abs(j) / 10) / 10, got); if (add > 0) { L.h[i] += add; got -= add; L.tr[i] = 0; } } }
      h.load = clamp(got, 0, L.most * 6); L.dirty = true;
      if (Math.random() < .5) puff(L.x + x + way * 22, L.y - at(L, clamp(x + way * 22, 0, L.w)), way * 70, -50, 1, 10);
    }
    /* a press: on the snow she tucks for as long as it lasts and jumps when it ends; in the air each press is one more turn */
    let hand = null, pressAt = 0; const drop_it = () => { if (run) run.hold = false; };
    function hold(down) {
      if (down) { pressAt = performance.now(); if (!run) return; run.play = true; run.last = pressAt; if (run.s === "snow" || run.s === "land") run.hold = true; else if (run.s === "air") turn_(run); return; }
      const L = ledges.find(q => q.ride); if (!run) { if (L && !L.busy) { go(L, true); if (!played) { played = true; count("snow_play"); } } return; }
      if (run.hold && (run.s === "snow" || run.s === "land")) { run.hold = false; jump(run, clamp((performance.now() - pressAt) / 620, 0, 1)); if (!played) { played = true; count("snow_play"); } } run.hold = false;
    }
    const over_her = e => run && run.s === "wave" && Math.hypot(px(e) - her().x, py(e) - her().y) < K() * 1.6;
    /** The drift slides off, all of it: the box is being used. */
    function slide(L) { if (!L || L.busy) return; L.busy = true; for (let i = 0; i < L.n; i += 6) if (L.h[i] > 1) puff(L.x + i * STEP, L.y - L.h[i] / 2, (i / L.n - .5) * 130, -46, 2); L.h.fill(0); L.dirty = true; }

    /* ---- her run. p is how far along the drift she is, y where her skis are, v how fast; K how many px one of the model's units takes.
       On the snow its slope drives her; where it falls away faster than she would, she is in the air, and there only gravity has her. ---- */
    const K = () => (small() ? 18 : 23), G = 600, cruise = L => (small() ? clamp(L.w * .40, 104, 158) : clamp(L.w * .25, 180, 320)), most_ = L => Math.max(L.cap * 1.05, free - 5 - K() * 3.35);   // how high her skis may go over the card: the hat stays under what stands above it
    const her = () => ({ x: run.L.x + run.p, y: run.y - K() * 1.2 });
    let pops = [];                                                        // the count, rising from where she landed
    function go(L, play) {
      if (run || !ready() || W < 300 || L.busy) return; const v = cruise(L);
      run = { L, s: "in", t: 0, p: -Math.max(44, L.x + left + 46), y: L.y - (small() ? 34 : 56), v, vy: 0, sv: 0, c: 1.2, f: CARVE, a: 0, spray: 0, hit: 0, turns: 0, rot: 0, kind: "flip", hold: false, tuck: 0, play: !!play, n: 0, last: performance.now(), big: runs % 3 === 1 };
      const T = (6 - run.p) / v; run.vy = clamp((top(L, 6) - run.y - G * T * T / 2) / T, -260, 60); runs++;
    }
    const thump = (L, p, n, v = 160) => { const x = L.x + p, y = top(L, clamp(p, 0, L.w)); puff(x, y, v * .5, -112, n, 30); puff(x, y, -v * .4, -104, n, 30); lower(L, p, 24, .3); };
    /** One more turn while she is in the air: over backwards, or about herself, one after the other. */
    function turn_(s) { if (s.turns < 6) { if (!s.turns) s.kind = s.n % 2 ? "spin" : "flip"; s.turns++; s.last = performance.now(); } }
    /** The speed that takes her h higher than she is, and no higher than there is room for. */
    const up = (s, h) => Math.sqrt(2 * G * Math.max(7, Math.min(h, most_(s.L) - (s.L.y - s.y))));
    /** Off the snow, as high as the press was long. */
    function jump(s, k) { s.vy = -up(s, (small() ? 20 : 34) + k * (small() ? 44 : 84) + Math.min(0, s.sv) ** 2 / G / 5); s.s = "air"; s.t = 0; s.rot = 0; s.turns = 0; s.last = performance.now(); if (k > .3) turn_(s); puff(s.L.x + s.p, s.y, -s.v * .2, -90, 14, 14); }
    const TURN = .52;                                                     // the seconds one turn takes
    function ski(dt, now) {
      const s = run, live = ledges.find(q => q.k === s.L.k); if (!live || live.busy) { run = null; return; } s.L = live; const L = live, vm = cruise(L), stop = L.w - (small() ? 104 : 184), e = 7, ground = p => top(L, clamp(p, 0, L.w)), leans = () => clamp(Math.atan2(ground(s.p + e) - ground(s.p - e), e * 2), -.62, .62);
      s.t += dt; s.hit = Math.max(0, s.hit - dt); if (s.play && now - s.last > 14000 && s.s === "snow") s.play = false;   // left alone, she goes back to her own run
      const gone = () => { const again = s.play && now - s.last < 14000; run = null; next = now + (again ? 500 : 21000); keepOn = again ? { n: s.n, last: s.last } : null; };
      if (s.s === "in") { s.p += s.v * dt; s.vy += G * dt; s.y += s.vy * dt; s.a = clamp(s.vy / 900, -.2, .3); s.f = CARVE + 1; if (s.p >= 6 || s.y >= ground(6) && s.p > -4) { s.s = "land"; s.t = 0; s.y = ground(s.p); s.sv = 0; thump(L, 10, 14); } }
      else if (s.s === "snow" || s.s === "land") {
        const slope = leans(); s.tuck += ((s.hold ? 1 : 0) - s.tuck) * Math.min(1, dt * 12);
        s.v = clamp(s.v + (vm * (1 + .3 * s.tuck) - s.v) * dt * 1.9 + G * .62 * Math.sin(slope) * dt, vm * .5, vm * 2); const was = s.y; s.p += s.v * Math.cos(slope) * dt; const y = ground(s.p), fall = was + s.sv * dt + G * dt * dt / 2;
        if (s.p >= L.w - 4) { s.s = "off"; s.vy = Math.min(-70, s.sv); s.t = 0; return; }
        const show = !s.play && !s.shown && s.p >= jumpAt(L.w) - 2;
        if (s.s === "snow" && (s.sv < -20 && y > fall + 1 || show)) { s.y = fall; s.vy = -up(s, Math.max(s.sv * s.sv * 1.5 / 2 / G, !s.play && !s.shown ? 200 : 0)); s.s = "air"; s.t = 0; s.rot = 0; s.turns = 0; if (!s.play && !s.shown) { s.shown = true; turn_(s); if (s.big) turn_(s); } s.hold = false; puff(L.x + s.p, s.y, s.v * .3, -84, 12, 12); return; }
        s.sv += ((y - was) / Math.max(dt, .004) - s.sv) * Math.min(1, dt * 30); s.y = y; s.a += (slope - s.a) * Math.min(1, dt * 15);
        const c = Math.round((s.p - 10) / STEP); for (let j = -2; j <= 2; j++) if (L.tr[c + j] !== undefined) L.tr[c + j] = 1; for (let j = -3; j <= 3; j++) if (L.h[c + j] !== undefined) L.h[c + j] = clamp(L.h[c + j] - 5 * dt * (1 - Math.abs(j) / 4), 0, L.most); L.dirty = true;
        if (s.s === "land") { s.f = LAND + clamp(s.t * 13 | 0, 0, 3); if (s.t > .28) { s.s = "snow"; s.t = 0; } }
        else { s.c += dt * (small() ? 6.2 : 5.2) * (1 - .8 * s.tuck); const q = Math.sin(s.c); s.f = s.tuck > .5 ? LAND + 1 : CARVE + (((s.c / TAU % 1 + 1) % 1) * NC | 0); const n = dt * (26 + 150 * q * q * (1 - s.tuck) + 70 * s.tuck) + s.spray; s.spray = n % 1; puff(L.x + s.p - K() * (.55 + .5 * Math.random()), s.y + 1, -s.v * (.16 + .3 * q * q), -26 - 74 * q * q, n | 0, 10); }
        if (!s.play && s.p > stop - s.v * .28 && s.s === "snow") { s.s = "stop"; s.t = 0; s.v0 = s.v; }
        if (lionAt && !s.met && s.p > lionAt.x - L.x - 14) { s.met = true; lionV += 2.4; } }
      else if (s.s === "air") {
        s.p += s.v * dt; s.vy += G * dt; s.y += s.vy * dt; const want = s.turns * TAU; s.rot = Math.min(want, s.rot + TAU / TURN * (!s.play && s.big ? 1.25 : 1) * dt);
        const part = s.rot / TAU % 1, whole = s.rot >= want - 1e-6; s.f = !s.turns ? LAND + 3 : whole ? (s.kind === "spin" ? SPIN : FLIP + NF - 1) : s.kind === "spin" ? SPIN + clamp(part * NS | 0, 0, NS - 1) : FLIP + clamp(part * (NF - 1) | 0, 0, NF - 1); s.a += (0 - s.a) * Math.min(1, dt * 7);
        if (lionAt && !s.met && s.p > lionAt.x - L.x) { s.met = true; lionHop = 1; }                              // right over the lion: it leaps up too
        if (s.p > L.w - 2) { if (s.y > L.y + 46) gone(); if (L.x + s.p + left > W + 70) gone(); return; }
        const y = ground(s.p); if (s.y >= y && s.vy > 0) {
          const short = want - s.rot; s.y = y; s.sv = 0; s.t = 0;
          if (short > 1.15 && short < TAU - 1.15 || short >= TAU + 1.15) { s.s = "fall"; s.n = 0; thump(L, s.p, 46, s.v); s.rot = 0; s.turns = 0; }
          else { const did = Math.round(s.rot / TAU); s.s = "land"; thump(L, s.p, 18 + Math.min(34, s.vy * .08), s.v); if (did && s.play) { s.n += did; pops.push({ x: L.x + s.p, y: s.y - K() * 3, t: 0, n: s.n }); } s.turns = 0; s.rot = 0; } } }
      else if (s.s === "fall") { s.v *= Math.pow(.05, dt); s.p = Math.min(L.w - 30, s.p + s.v * dt); s.y = ground(s.p); s.a += (leans() - s.a) * Math.min(1, dt * 9); s.f = FALL + clamp(s.t < .5 ? s.t * 6 | 0 : 2 + ((s.t - .5) * 7 | 0) % 4, 0, 5); if (s.t < .4) puff(L.x + s.p, s.y, s.v * .3, -70, Math.round(dt * 90), 26); if (s.t > 1.25) { s.s = "land"; s.t = .14; s.v = vm * .5; s.sv = 0; } }
      else if (s.s === "stop") { const u = clamp(s.t / .58, 0, 1); s.v = s.v0 * (1 - u) * (1 - u); s.p += s.v * dt; s.y = ground(s.p); s.a += (leans() - s.a) * Math.min(1, dt * 13); s.f = STOP + clamp(u * 7.99 | 0, 0, 7); if (u < .62) { puff(L.x + s.p + K() * .5, s.y + 1, 250 * (1 - u) + 40, -170 * (1 - u * .5), Math.round(dt * 300), 20); lower(L, s.p + 6, 12, .05); } if (u >= 1) { s.s = "wave"; s.t = 0; s.v = 0; } }
      else if (s.s === "wave") { s.y = ground(s.p); s.a *= .9; s.f = WAVE + (s.t * 9 | 0) % 8; if (s.t > 2.7 || s.play && s.t > .3) { s.s = "go"; s.t = 0; } }
      else if (s.s === "go") { const u = clamp(s.t / .5, 0, 1); s.v = vm * .75 * u * u; s.p += s.v * dt; s.y = ground(s.p); s.a += (leans() - s.a) * Math.min(1, dt * 13); s.f = GO + clamp(u * 5.99 | 0, 0, 5); if (u > .45 && Math.random() < dt * 40) puff(L.x + s.p - K(), s.y, -60, -40, 1); if (u >= 1) { s.s = "away"; s.c = 0; s.sv = 0; } }
      else if (s.s === "away") { s.v += (vm - s.v) * Math.min(1, dt * 3); s.p += s.v * dt; s.y = ground(s.p); s.a += (leans() - s.a) * Math.min(1, dt * 13); s.c += dt * 5.6; s.f = CARVE + (((s.c / TAU % 1 + 1) % 1) * NC | 0); if (s.p >= L.w - 4) { s.s = "off"; s.vy = -96; s.t = 0; } }
      else { s.p += Math.max(s.v, vm * .8) * dt; s.vy += G * dt; s.y += s.vy * dt; s.a = clamp(s.a + dt * .5, -.4, .5); s.f = CARVE + NC - 1; if (L.x + s.p + left > W + 70 || s.t > 2) gone(); }
      if (run && s.hit > 0 && s.s !== "air") s.f = LAND;
    }
    let keepOn = null, lionHop = 0;

    /* ---- a frame ---- */
    function step(dt, now) {
      gust *= Math.pow(.25, dt); wind = 10 * Math.sin(now / 5200) + 7 * Math.sin(now / 1900 + 1) + gust;
      const card = ledges.find(L => L.el === stage && L.ride) || ledges[0];
      for (const f of flakes) {
        f.s += dt * f.w; f.t += dt * (f.w - .9) * .8; f.vx *= Math.pow(.12, dt); f.vy *= Math.pow(.12, dt); f.x += (wind * (.3 + f.z) + Math.sin(f.s) * (6 + 9 * f.z) + f.vx) * dt; const y = f.y; f.y += (f.v + f.vy) * dt;
        if (f.x < -14) f.x += W + 26; else if (f.x > W + 14) f.x -= W + 26;
        // what falls on a ledge stays there
        for (const L of ledges) { const x = f.x - (L.x - HX); if (x > 0 && x < L.w) { const t = top(L, x) - HY; if (f.y >= t && y <= t + 3) { if (!L.busy) heap(L, x, 9, clamp(f.r, 0, 3) * .3 * clamp((L.t[clamp(Math.round(x / STEP), 0, L.n - 1)] + 2 - at(L, x)) / 3, 0, 1)); Object.assign(f, flake(true)); break; } } }
        if (f.y > H + 12) Object.assign(f, flake(true));
      }
      for (const L of ledges) {
        if (L.busy) continue; let most = 0; if (L.ride) for (let i = 0; i < L.n; i++) if (L.tr[i] > 0) L.tr[i] = Math.max(0, L.tr[i] - dt / 16);
        // it fills back to its own shape in half a minute, and a slope too steep to stand runs down
        for (let i = 0; i < L.n; i++) { const d = L.t[i] - L.h[i]; if (Math.abs(d) > .02) { const v = d * dt * (d < 0 ? .018 : .055) + (d > .4 ? dt * .14 : 0); L.h[i] = clamp(L.h[i] + v, 0, L.most); if (Math.abs(d) > most) most = Math.abs(d); } }
        for (let i = 1; i < L.n; i++) { const d = L.h[i] - L.h[i - 1], too = Math.abs(d) - 3.4; if (too > 0) { const m = Math.sign(d) * too * .2; L.h[i] = clamp(L.h[i] - m, 0, L.most); L.h[i - 1] = clamp(L.h[i - 1] + m, 0, L.e[i - 1]); L.dirty = true; } }
        if (most > .25 && now - L.drawn > 160) L.dirty = true;
      }
      for (const b of bits) { b.vy += (b.m ? 60 : 420) * dt; const k = 1 - dt * (b.m ? 3.4 : 1.1); b.vx *= k; if (b.m) b.vy *= k; b.x += b.vx * dt; b.y += b.vy * dt; b.a -= dt * (b.m ? .8 : 1.25); if (b.m) { b.r += dt * 20; b.t += b.w * dt; } }
      bits = bits.filter(b => b.a > 0 && b.y < 44);
      for (const b of balls) {
        if (b.held) { const L = ledges.find(q => b.y > q.y - q.cap - 6 && b.y < q.y + 8 && b.x > q.x && b.x < q.x + q.w), d = Math.hypot(b.x - b.px, b.y - b.py); if (L && !L.busy && d > .5) b.r = Math.min(14, b.r + lower(L, b.x - L.x, 16, .3) * .02 + d * .012); b.a += (b.x - b.px) / Math.max(6, b.r); b.px = b.x; b.py = b.y; continue; }
        const y = b.y; b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / 18; if (Math.random() < dt * 26) puff(b.x, b.y, b.vx * .1, 0, 1, 6);
        const splat = (n, L) => { b.done = true; puff(b.x, b.y, b.vx * .22, -90, n, b.r * 2); if (L) heap(L, b.x - L.x, 16 + b.r, b.r * .7); };
        for (const L of ledges) { const x = b.x - L.x; if (x > 0 && x < L.w && b.vy > 0) { const t = top(L, x) - b.r * .5; if (b.y >= t && y <= t + 16) { splat(12, L.busy ? null : L); break; } } }
        if (b.done) continue;
        if (lionAt && Math.abs(b.x - lionAt.x) < lionAt.s * .42 && b.y > lionAt.y - lionAt.s && b.y < lionAt.y) { splat(16); lionV += clamp(b.vx * .006, -4, 4) || 2; shakeN++; if (shakeN === 1) count("snow_lion"); }
        else if (run && Math.hypot(b.x - her().x, b.y - her().y) < K() * 1.05 + b.r) { splat(18); run.hit = .42; }
        else if (b.y > 46 || b.x < -left - 40 || b.x > W - left + 40 || b.y < -UP - 160) { b.done = true; }
      }
      balls = balls.filter(b => !b.done);
      lionV += (-lion * 260 - lionV * 7) * dt; lion = clamp(lion + lionV * dt, -.3, .3);
      if (Math.random() < dt * 1.6 && glints.length < 5) { const L = ledges[Math.random() * ledges.length | 0]; if (L && !L.busy) { const x = Math.random() * L.w, h = at(L, x); if (h > 6) glints.push({ x: L.x + x, y: L.y + drop(L, x) - h * rnd(.35, .85), t: 0, r: rnd(2.6, 4.6) }); } }
      for (const q of glints) q.t += dt * 1.9; glints = glints.filter(q => q.t < 1);
      if (run) ski(dt, now); else if (keepOn && now > next && card && card.ride) { const k = keepOn; keepOn = null; go(card, true); if (run) { run.n = k.n; run.last = k.last; } } else if (now > next && runs < 3 && card && card.ride && !typing() && (!pale || arriving())) go(card);
      lionHop = Math.max(0, lionHop - dt * 1.7); for (const q of pops) q.t += dt; pops = pops.filter(q => q.t < 1.1);   // over the plan she is already on its path
    }
    /** The card has its own place on the page since 2026-12-26 (the eight forms stand between it and the hero): she comes while its top edge
        is coming up the window, with room over it for the jump, and not once the plan under it has the visitor. */
    const arriving = () => { const t = stage.getBoundingClientRect().top; return t > 130 && t < innerHeight - 90; };
    const typing = () => ledges.some(L => L.el !== stage && L.el.contains(document.activeElement));
    let lionAt = null;
    let now_ = 0;
    function drawFront() {
      const g = fg, dpr = fine; g.setTransform(1, 0, 0, 1, 0, 0); for (const [x, y, w, h] of wiped) g.clearRect(x, y, w, h); wiped = [];
      g.setTransform(dpr, 0, 0, dpr, dpr * left, dpr * UP);
      const used = (x, y, w, h) => wiped.push([Math.floor((x + left) * dpr) - 2, Math.floor((y + UP) * dpr) - 2, Math.ceil(w * dpr) + 4, Math.ceil(h * dpr) + 4]);
      const pic = (f, x, y, k, a, d) => { const q = F[f]; if (!q) return; g.save(); g.translate(fin(x), fin(y)); g.rotate(clamp(fin(a), -7, 7)); g.scale(d, 1); g.drawImage(sheet, q[0], q[1], q[2], q[3], q[4] * k, q[5] * k, q[2] * k, q[3] * k); g.restore(); const r = Math.max(Math.abs(q[4]), Math.abs(q[4] + q[2]), Math.abs(q[5]), Math.abs(q[5] + q[3])) * k * 1.3; used(x - r, y - r, r * 2, r * 1.4); };
      const card = ledges.find(L => L.el === stage && L.ride); lionAt = null;
      if (card && ready() && !card.busy) { const x = card.w - (small() ? 25 : 46), s = small() ? 33 : 42, y = top(card, x) + 2.5; lionAt = { x: card.x + x, y, s }; pic(LION, card.x + x, y - 26 * Math.sin(Math.PI * lionHop), s / F[LION][3], lion, 1); }
      for (const b of bits) if (b.m) { const r = clamp(b.r, .3, 40); g.globalAlpha = clamp(b.a, 0, 1) * (o.light ? .5 : 1); g.save(); g.translate(fin(b.x), fin(b.y)); g.rotate(fin(b.t)); g.drawImage(o.light ? A.blue : A.mist[b.q], -r, -r, r * 2, r * 2); g.restore(); used(fin(b.x) - r * 1.45, fin(b.y) - r * 1.45, r * 2.9, r * 2.9); }
      g.lineCap = "round"; const ink = o.light || pale ? "168,194,224" : "250,252,255"; for (const b of bits) if (!b.m) { const x = fin(b.x), y = fin(b.y), dx = clamp(fin(b.vx) * .02, -9, 9), dy = clamp(fin(b.vy) * .02, -9, 9), w = clamp(b.r, .3, 4) * 1.5; g.globalAlpha = clamp(b.a, 0, 1); g.strokeStyle = `rgb(${ink})`; g.lineWidth = w; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x + .01, y); g.stroke(); used(Math.min(x, x - dx) - w, Math.min(y, y - dy) - w, Math.abs(dx) + w * 2, Math.abs(dy) + w * 2); }
      g.globalAlpha = 1;
      if (run) {
        const s = run, L = s.L, x = L.x + s.p, k = K() / U, g0 = top(L, clamp(s.p, 0, L.w)), high = clamp((g0 - s.y) / 60, 0, 1), deep = clamp((at(L, clamp(s.p, 0, L.w)) - 2) / 5, 0, 1);   // where there is hardly any snow there is nothing for a shadow to lie on
        if (s.p > 0 && s.p < L.w && deep > .04) { g.fillStyle = `rgba(52,84,132,${(.26 * (1 - high * .8) * deep).toFixed(3)})`; g.beginPath(); g.ellipse(fin(x), fin(g0) + 1.5, K() * (1.15 - .5 * high), 2.4, clamp(fin(s.a), -.5, .5), 0, TAU); g.fill(); used(x - K() * 1.3, g0 - 14, K() * 2.6, 28); }
        pic(s.f, x, s.y + 2.5, k, s.a, 1);
      }
      for (const b of balls) { const r = clamp(b.r, 2, 16); g.save(); g.translate(fin(b.x), fin(b.y)); g.rotate(fin(b.a) % TAU); g.drawImage(A.ball, -r, -r, r * 2, r * 2); g.restore(); used(b.x - r, b.y - r, r * 2, r * 2); }
      // where to press, said without a word: a ring that closes while it is held and opens as it is let go
      if (run && !run.play && !played && runs < 3 && run.s === "snow" && run.p < run.L.w * .8) { const u = now_ / 1500 % 1, L = run.L, x = L.x + run.p, y = run.y - K() * 1.15, held = u < .6, q = held ? 1 - .34 * Math.sin(Math.min(1, u / .5) * TAU / 4) : .66 + (u - .6) * 2.1, a = held ? .85 : .85 * (1 - (u - .6) / .4), R = K() * 2.05 * q; g.strokeStyle = pale ? `rgba(20,33,29,${(a * .6).toFixed(3)})` : `rgba(255,255,255,${a.toFixed(3)})`; g.lineWidth = held ? 2.6 : 1.8; g.beginPath(); g.arc(fin(x), fin(y), clamp(fin(R), 1, 140), 0, TAU); g.stroke(); used(x - R - 3, y - R - 3, R * 2 + 6, R * 2 + 6); }
      if (hand && !hand.how && run && run.hold) { const u = clamp((performance.now() - pressAt) / 620, 0, 1), x = run.L.x + run.p, y = run.y - K() * 1.15, R = K() * 1.7; g.lineCap = "round"; g.lineWidth = 3; g.strokeStyle = pale ? "rgba(20,33,29,.75)" : "rgba(255,255,255,.92)"; g.beginPath(); g.arc(fin(x), fin(y), R, -TAU / 4, -TAU / 4 + TAU * u); g.stroke(); used(x - R - 4, y - R - 4, R * 2 + 8, R * 2 + 8); }
      for (const q of pops) { const u = q.t / 1.1, z = 1 + .5 * Math.max(0, 1 - q.t * 7), y = q.y - 26 * (1 - (1 - u) * (1 - u)); g.save(); g.translate(fin(q.x), fin(y)); g.scale(z, z); g.globalAlpha = clamp((1 - u) * 2.2, 0, 1); g.font = `500 ${small() ? 26 : 34}px Newsreader, Georgia, serif`; g.textAlign = "center"; g.fillStyle = pale ? "#14211D" : "#fff"; g.fillText(String(q.n), 0, 0); g.restore(); used(q.x - 60, y - 56, 120, 74); }
      for (const q of glints) { const s = Math.sin(q.t * Math.PI), r = q.r * s; g.fillStyle = `rgba(255,255,255,${(.95 * s).toFixed(3)})`; g.beginPath(); g.moveTo(q.x, q.y - r); g.quadraticCurveTo(q.x, q.y, q.x + r, q.y); g.quadraticCurveTo(q.x, q.y, q.x, q.y + r); g.quadraticCurveTo(q.x, q.y, q.x - r, q.y); g.quadraticCurveTo(q.x, q.y, q.x, q.y - r); g.fill(); used(q.x - r, q.y - r, r * 2, r * 2); }
      if (o.light) { const L = ledges[0]; if (L) for (const f of pales) { const a = clamp(-f.y / 12, 0, 1) * clamp((f.y + rise) / 30, 0, 1) * f.a * f.c; if (a < .02) continue; g.globalAlpha = a; const r = f.r * 1.9; g.drawImage(A.blue, f.x - r, f.y - r, r * 2, r * 2); used(f.x - r, f.y - r, r * 2, r * 2); } g.globalAlpha = 1; }
    }
    // the app's few flakes: only over the box, and only above it
    const pales = o.light ? Array.from({ length: 22 }, () => ({ u: Math.random(), x: 0, y: -Math.random() * 146, v: rnd(13, 30), r: rnd(1.1, 2.6), a: rnd(.5, .95), c: 1, s: Math.random() * TAU })) : [];
    let rise = 146, words = [];
    const rest = now => { still = true; weary = false; flakes.length = 0; pales.length = 0; bits.length = 0; balls.length = 0; glints.length = 0; run = null; if (air) drawAir(); drawFront(); for (const L of ledges) lay(L, now); };
    function frame(now) {
      raf = 0; if (dead || !on || !seen || document.hidden) return;
      if (!stage.isConnected) return;
      const gap = last ? now - last : 16; last = now;
      // a frame that keeps running long: fewer flakes, then none in the air and the drift as it lies. A phone saving its battery draws thirty
      // a second and keeps up, so long is longer than that; and she is never taken off the hill in the middle of a run
      if (gap < 200) { slow = clamp(slow + (gap > 40 ? 1 : -.5), 0, 60); if (slow >= 45) { slow = 0; if (flakes.length > 30) flakes.length = flakes.length >> 1; else if (run) weary = true; else return rest(now); } }
      if (o.fixed) place();
      const dt = clamp(gap / 1000, 0, .05); now_ = now; step(dt, now); if (weary && !run) return rest(now);
      if (pales.length && ledges[0]) for (const f of pales) { f.s += dt; f.y += f.v * dt; f.x = ledges[0].x + f.u * ledges[0].w + Math.sin(f.s) * 7; if (f.y > -at(ledges[0], f.x - ledges[0].x)) { f.y = -rise; f.u = Math.random(); } const w = words.some(q => f.x > q[0] && f.x < q[2] && f.y > q[1] && f.y < q[3]); f.c = clamp(f.c + (w ? -9 : 2.4) * dt, 0, 1); }
      if (air && airSeen) drawAir(); drawFront(); for (const L of ledges) if (L.dirty && now - L.drawn > 30) lay(L, now); wake();
    }
    const wake = () => { if (!raf && !dead && on && seen && !still && !document.hidden) raf = requestAnimationFrame(frame); };
    const go2 = () => { last = 0; wake(); };

    /* ---- the page ---- */
    const px = e => { const s = stage.getBoundingClientRect(); return e.clientX - s.left; }, py = e => { const s = stage.getBoundingClientRect(); return e.clientY - s.top; };
    const move = e => {
      if (!on || !seen) return; const x = px(e), y = py(e), b = balls.find(q => q.held && (e.pointerId === undefined || q.id === e.pointerId)); if (b) { b.x = x; b.y = Math.min(y, 30); b.tr.push([performance.now(), b.x, b.y]); if (b.tr.length > 12) b.tr.shift(); ptr = { x, y }; return; }
      if (hand && hand.id === e.pointerId) { ptr = { x, y }; return; }      // a hand that is down heaps the snow (strip, above); only a cursor passing over it sweeps it away
      const dx = ptr ? x - ptr.x : 0, dy = ptr ? y - ptr.y : 0; if (ptr && Math.abs(dx) + Math.abs(dy) < 400) { gust = clamp(gust + dx * .1, -70, 70);
        if (air) { const hx = x - HX, hy = y - HY; for (const f of flakes) { const d = Math.hypot(f.x - hx, f.y - hy); if (d < 150) { const k = (1 - d / 150) * 8; f.vx = clamp(f.vx + dx * k * (.4 + f.z), -260, 260); f.vy = clamp(f.vy + dy * k * .7 * (.4 + f.z), -260, 200); } } }   // the air a hand moves
        const n = Math.min(8, Math.ceil(Math.abs(dx) / 14)); for (let i = 1; i <= n; i++) sweep(ptr.x + dx * i / n, y, dx); } ptr = { x, y }; };
    const press = e => { hit = false; ptr = { x: px(e), y: py(e) }; if (!run || !on || run.s !== "wave") return; const h = her(); if (Math.hypot(ptr.x - h.x, ptr.y - h.y) < K() * 1.5 && !(e.target.closest && e.target.closest("a,button,input,select,textarea,label"))) { run.hit = .4; puff(h.x, run.y, 0, -110, 16, 30); count("snow_odelia"); hit = true; } };
    // on the click, not the press: the browser moves the cursor out of any box when a press lands on the page
    const click = () => { if (!hit) return; hit = false; const t = pick(o.target); if (!t) return; t.focus({ preventScroll: true }); const b = t.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) t.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };   // the box she stands for, brought back into sight
    const enter = e => { for (const L of ledges) if (L.el !== stage && L.el.contains(e.target) || o.fixed && L.el.contains(e.target)) slide(L); wake(); };
    const leave = () => { for (const L of ledges) if (L.busy && !L.off && !L.el.contains(document.activeElement)) L.busy = false; };
    const outs = []; const listen = (t, n, f, q) => { t.addEventListener(n, f, q); outs.push(() => t.removeEventListener(n, f, q)); };
    listen(window, "pointermove", move, { passive: true }); listen(window, "touchstart", () => { ptr = null; }, { passive: true });
    listen(document, "pointerdown", press, { passive: true }); listen(document, "click", click); listen(document, "focusin", enter); listen(document, "focusout", () => setTimeout(leave, 0));
    listen(window, "scroll", () => { const d = scrollY - lastY; lastY = scrollY; if (air) for (const f of flakes) f.y -= clamp(d, -80, 80) * f.z * .16; hero(); }, { passive: true });   // near flakes pass faster than far ones
    listen(window, "resize", () => { measure(); wake(); }, { passive: true }); listen(document, "visibilitychange", go2);
    let airSeen = true; const io = "IntersectionObserver" in window ? new IntersectionObserver(es => { for (const e of es) if (e.target === over) airSeen = e.isIntersecting; else stageSeen = e.isIntersecting; seen = (over ? airSeen : false) || stageSeen; go2(); }) : null; let stageSeen = true; if (io) { io.observe(stage); if (over) io.observe(over); }
    const ro = "ResizeObserver" in window ? new ResizeObserver(() => { measure(); wake(); }) : null; if (ro) { ro.observe(stage); if (over) ro.observe(over); for (const L of o.ledges) { const el = pick(L.el); if (el && el !== stage) ro.observe(el); } }
    measure(); next = performance.now() + (o.wait || 1700);
    for (const L of ledges) if (L.el !== stage && L.el.contains(document.activeElement)) slide(L);
    const api = {
      get on() { return on; },
      set(v) { on = !!v; for (const c of made) c.style.display = on ? "" : "none"; if (on) { still = weary = false; slow = 0; measure(); go2(); } },
      stop() { dead = true; cancelAnimationFrame(raf); if (io) io.disconnect(); if (ro) ro.disconnect(); outs.forEach(f => f()); made.forEach(c => c.remove()); },
      /** For scripts/snow-test.mjs: where everything is, on the page. */
      look: () => { const s = stage.getBoundingClientRect(), X = s.left + (o.fixed ? 0 : scrollX), Y = s.top + (o.fixed ? 0 : scrollY); return { ledges: ledges.map(L => ({ x: X + L.x, y: Y + L.y, w: L.w, cap: L.cap, up: L.up, top: Math.max(...L.h), sum: L.h.reduce((a, b) => a + b, 0) })), flakes: flakes.length || pales.length, bits: bits.length, balls: balls.length, skier: run && { x: X + her().x, y: Y + her().y, at: run.s, f: run.f, v: run.v, n: run.n, play: run.play, turns: run.turns, hold: run.hold }, tracks: ledges.reduce((a, L) => a + (L.ride ? L.tr.reduce((q, z) => q + (z > .2 ? 1 : 0), 0) : 0), 0), pops: pops.length, free, lion: lionAt && { x: X + lionAt.x, y: Y + lionAt.y, s: lionAt.s, tilt: lion, hop: lionHop }, ready: ready(), pale, still, running: !!raf }; },
      go: play => { const L = ledges.find(q => q.ride); if (L) go(L, play); wake(); }, hold: d => { hold(d); wake(); },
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

  // the landing: the start box in the hero, and the sample plan's card under it, where the run is
  const hero = document.getElementById("top"), box = document.querySelector("#top .sg-f"), roof = document.getElementById("sgTop"), card = document.getElementById("spCard");
  if (!hero || !box || !hero.classList.contains("sg")) return;
  // never deeper than the room above the box: the words over it stay in the clear
  const room = () => { const b = box.getBoundingClientRect(), a = [...document.querySelectorAll("#top .sg-p,#top .sg-q,#top h1 em")].map(x => x.getBoundingClientRect()).filter(r => r.width && r.bottom <= b.top + 1 && r.right > b.left).map(r => r.bottom); return a.length ? b.top - Math.max(...a) : 20; };
  const snow = start({ over: hero, behind: hero.querySelector(".sg-w"), stage: card || box, wrap: card && card.closest(".sp-stage"), get photo() { return document.querySelector("#top .sg-s")?.currentSrc || "/media/street.webp"; }, get clear() { let e = card && card.closest("section"); while (e && (e = e.previousElementSibling) && !(e.tagName === "SECTION" && e.getClientRects().length)); return e; }, hands: true, target: box.querySelector("input"), z: 4,
    ledges: [{ el: box, get cap() { return clamp(room() - 5, 0, 19); } }, ...(card ? [{ el: card, get cap() { return window.innerWidth < 700 ? 34 : 54; }, ride: true }] : []), ...(roof ? [{ el: roof, get cap() { return clamp(roof.clientWidth / 62, 6, 15); }, inset: 0, cls: "snow-roof" }] : [])] });
  if (!snow) return;
  const b = button(snow, "snow-b"); hero.appendChild(b);
  // at the end of the brands' row, whatever the width and the language: the snowflake's middle is that line's middle
  const line = document.getElementById("sgB"), place = () => { const r = line && line.getBoundingClientRect(); if (r && r.height) b.style.top = r.top + r.height / 2 - hero.getBoundingClientRect().top - 22 + "px"; };
  place(); addEventListener("resize", place, { passive: true }); new MutationObserver(() => setTimeout(place, 60)).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "class"] }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  window.placettaSnow.page = snow;
})();
