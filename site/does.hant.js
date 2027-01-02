/* The home page's third and fourth product pictures (the founder, 2026-12-27: "Make visual for A report you can hand over and Every license
   and renewal. One list for every store, with who has it and what happens next. 100,000x better"). Until then each was a cropped picture of a
   screen. Now each does what its sentence says.

   1. The list. Five licenses of a sample shop with two stores, and a year to pull along. On the wall hangs each license that is in force. 60 days
      before one runs out (when the app starts a renewal) a new paper sets off from Odelia, who fills it in, to you, who sign it, to the agency, which
      seals it, and back to the wall. Which column the paper is in is who has it; the line under the name is what happens next. Where the
      papers stand is worked out from the day alone, so the year can be pulled back and forth. The year runs by itself until somebody touches
      it, and it always stops at your signature: nothing is filed without your yes. Pressing Approve gives it.
   2. The report. The app's own report for the same shop, page for page (scripts/report-pages.mjs makes the files and the pictures of them), on
      the table: one store for its landlord, every store for a lender, every field as a spreadsheet for headquarters. It is bound with a wire,
      and a page turns round it as paper does, by a finger or by itself; the file on the table can be opened. The paper is bent and lit here, in WebGL2,
      with no library; a browser without it keeps the first page as a picture.

   The words and both first pictures are in the page's own markup (scripts/seo/does.mjs), so the section says all it says without this. Neither
   moves for a reader who asks for less motion, or while it is out of sight. */
(() => {
  // Keys are quoted so the catalog of the site's English (scripts/i18n-catalog.mjs) reads them for the other languages.
  const WORDS = {
    en: {
      "all": "Both stores", "s": ["Flushing", "San Jose"], "yes": "Approve", "who": ["Odelia", "You", "Agency", "On the wall"],
      "lic": ["Sidewalk sign approval", "Health permit", "Food service permit", "Fire permit", "Business tax certificate"],
      "next": ["Next: your yes", "Next: Odelia files it", "Next: new certificate", "Next: renews"],
      "say": ["Waiting for your yes", "Nothing needs you", "Filed with your yes", "Nothing lapsed all year"],
      "stores": "Which store", "year": "The day shown", "play": "Run the year", "pause": "Stop the year",
      "to": [["Your landlord", "One store, PDF"], ["Your lender", "Every store, PDF"], ["Headquarters", "Full spreadsheet"]],
      "for": "Who is it for?", "turn": "Turn the page", "page": "Page {n} of {m}", "open": ["Open this PDF", "Open this spreadsheet"], "alt": "The first page of a license report made by Placetta for a sample shop",
    },
    zh: {
      "all": "全部門店", "s": ["法拉盛", "聖何塞"], "yes": "同意", "who": ["Odelia", "您", "機構", "牆上"],
      "lic": ["人行道招牌批准", "食品經營衛生許可", "餐飲服務許可證", "消防許可", "營業稅證書"],
      "next": ["下一步：等您同意", "下一步：Odelia 提交", "下一步：等新證下來", "下一步：續期"],
      "say": ["等您同意", "今天沒有待辦", "您同意了，已經提交", "全年沒有一張過期"],
      "stores": "哪家門店", "year": "顯示的日期", "play": "播放這一年", "pause": "暫停",
      "to": [["給房東", "一家店，英文版"], ["給貸款方", "全部門店，英文版"], ["給總部", "完整表格"]],
      "for": "給誰看？", "turn": "翻頁", "page": "第 {n} 頁，共 {m} 頁", "open": ["打開這份 PDF", "打開這份表格"], "alt": "快哉為一家示例店鋪生成的執照報告首頁",
    },
  };
  const root = document.getElementById("does"); if (!root) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)"), html = document.documentElement, zh = () => /^zh/i.test(html.lang), W = () => WORDS[zh() ? "zh" : "en"];
  const hant = s => { const h = window.PlacettaHant; try { return h && h.on && h.on() ? h.to(s) : s; } catch { return s; } }, trad = () => { const h = window.PlacettaHant; return !!(h && h.on && h.on()); };
  const track = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event, ts: Date.now() }, more)); } catch { /* counting never stops the page */ } };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), step = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
  /** Runs `on(seen)` as the element comes into sight and leaves it; a tab in the background counts as out of sight. */
  const sight = (el, on, at = .3) => { let s = false; const say = () => on(s && !document.hidden); new IntersectionObserver(es => { s = es[es.length - 1].isIntersecting; say(); }, { threshold: at }).observe(el); document.addEventListener("visibilitychange", say); };
  /** Puts a line in the reader's language: from the site's own words for it when they are here (site/locale.js), or in English until they are, which that
   *  file then writes over. A line is put when it changes, not every time it is drawn: it was compared with the English, so in 33 languages the English
   *  went back sixty times a second and was translated again each time. */
  let tongue = 0; const said = s => { const l = window.PlacettaLocale; try { return (l && l.active() && l.translate(s)) || s; } catch { return s; } };
  const put = (e, s) => { const k = tongue + s; if (e.plSaid === k) return; e.plSaid = k; const x = said(s); if (e.textContent !== x) e.textContent = x; };

  /* =============================================================== 1. every license and renewal */
  function list(box) {
    const $ = s => box.querySelector(s), $$ = s => [...box.querySelectorAll(s)], rows = $$("[data-due]").map(el => ({ el, due: +el.dataset.due, store: +el.dataset.of, p: el.querySelector(".ldg-p"), w: el.querySelector(".ldg-w"), nx: el.querySelector("[data-nx]"), on: el.querySelector("[data-on]"), tx: el.querySelector(".ldg-n"), yes: el.querySelector("[data-yes]"), ok: false }));
    const slide = $("[data-year]"), day = $("[data-day]"), say = $("[data-say]"), run = $("[data-run]"), LAST = 364, NOW = 2027;
    // the days of a renewal, counted from the day the license runs out (src/runway.ts starts one 60 days before)
    const AT = { out: -62, filled: -46, you: -39, ask: -35.5, signed: -33.5, there: -27, seal: -18, back: -8 };
    let t = +slide.value, want = t, seen = false, play = false, held = false, wait = 0, last = 0, told = 0, frame = 0, speed = 14, home = 0;
    /** Where one license's new paper is on a day: its column (0 Odelia, 1 you, 2 the agency, 3 the wall), and how far it is filled, signed and sealed. */
    const where = (r, t) => { const d = t - r.due; return { d, on: d > AT.out && d < AT.back, x: step(AT.filled, AT.you, d) + step(AT.signed, AT.there, d) + step(-15, AT.back, d), show: step(AT.out, AT.out + 3, d) * (1 - step(AT.back - .9, AT.back, d)), fill: clamp((d + 60) / 13), sign: step(AT.ask, AT.signed, d), seal: step(AT.seal, AT.seal + 1.6, d), who: d < AT.out || d >= AT.back ? 3 : d < -42 ? 0 : d < AT.signed + 1 ? 1 : 2 }; };
    const fmt = (n, year, more = 0) => { const d = new Date(Date.UTC(NOW, 0, 1 + n)); if (more) d.setUTCFullYear(NOW + more); return d.toLocaleDateString(html.lang || "en", { month: "short", ...(more ? {} : { day: "numeric" }), ...(year ? { year: "numeric" } : {}), timeZone: "UTC" }); };
    function draw() {
      const w = W(); let need = 0;
      for (const r of rows) {
        const s = where(r, t), st = r.p.style; st.setProperty("--x", s.x.toFixed(4)); st.setProperty("--o", s.show.toFixed(3)); st.setProperty("--f", s.fill.toFixed(3)); st.setProperty("--g", s.sign.toFixed(3)); st.setProperty("--k", s.seal.toFixed(3));
        const move = s.x % 1; st.setProperty("--l", (move > 0 && move < 1 ? Math.sin(move * Math.PI) : 0).toFixed(3));
        const mine = s.who === 1 && s.d <= AT.ask + .6; if (mine) need++;
        r.el.dataset.who = s.who; r.el.classList.toggle("mine", mine); r.yes.tabIndex = mine ? 0 : -1; r.w.classList.toggle("new", s.d >= AT.back && s.d < 26);
        put(r.nx, hant(w.next[s.who])); const later = s.d >= AT.back ? 1 : 0; put(r.on, s.who === 3 ? fmt(r.due, later, later) : "");      // this year's to the day, next year's to the month: it fits the line, so no row grows and pushes the page down as the year runs
      }
      const n = Math.round(t); put(day, fmt(n, true)); slide.style.setProperty("--p", t / LAST * 100 + "%"); if (document.activeElement !== slide || play) slide.value = n; slide.setAttribute("aria-valuetext", fmt(n, true));
      put(say, hant(told > performance.now() ? w.say[2] : need ? w.say[0] : t > 351 ? w.say[3] : w.say[1])); box.classList.toggle("ask", !!need);
    }
    /** Every row is as tall as the tallest thing it will say in the year, and the line below the list as well, so nothing grows while the year runs and the page under it stays still.
     *  The four names over the columns are one size: as it is, or as large as the longest word lets them be in a column of 36 to 50 points ("Myndighet" lay on "På väggen").
     *  A word goes over two lines where the one who wrote it put a soft hyphen (scripts/i18n-own). */
    let tall = 0, foot = 0; const names = $$(".ldg-who b"), fit = () => {
      for (const e of names) e.style.cssText = "width:min-content"; const over = Math.max(...names.map(e => e.offsetWidth / (e.parentNode.offsetWidth - .5))), px = parseFloat(getComputedStyle(names[0]).fontSize); for (const e of names) e.style.cssText = over > 1 ? `font-size:${Math.max(8, Math.floor(px / over * 10) / 10)}px` : "";
      const w = W(); let h = 0, f = 0; box.classList.remove("ask"); put(day, fmt(361, true));
      for (let k = 0; k < 5; k++) { for (const r of rows) { put(r.nx, hant(w.next[Math.min(k, 3)])); put(r.on, k < 3 ? "" : fmt(r.due, k - 3, k - 3)); } put(say, hant(w.say[k % 4])); for (const r of rows) h = Math.max(h, r.tx.offsetHeight); f = Math.max(f, say.offsetHeight); }
      draw(); if (h !== tall) box.style.setProperty("--tall", (tall = h) + "px"); if (f !== foot) box.style.setProperty("--foot", (foot = f) + "px");
    };
    new ResizeObserver(() => requestAnimationFrame(fit)).observe($(".ldg-list"));
    const go = () => { if (!frame && seen) { last = 0; frame = requestAnimationFrame(tick); } };
    const press = r => { r.ok = true; r.el.classList.add("hit"); setTimeout(() => r.el.classList.remove("hit"), 420); wait = 0; };
    const busy = t => rows.some(r => { const d = t - r.due; return d > AT.out - 3 && d < AT.back + 5; });
    function tick(now) {
      frame = 0; const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
      if (held || !play) { const far = want - t; if (Math.abs(far) < .02) { t = want; draw(); return; } t += far * (1 - Math.exp(-dt * 16)); draw(); go(); return; }
      if (home) { t = Math.max(0, t - dt * mix(120, 420, clamp((LAST - t) / 160))); if (t <= 0) { home = 0; for (const r of rows) r.ok = false; } draw(); go(); return; }
      speed += ((busy(t) ? 12.5 : 46) - speed) * (1 - Math.exp(-dt * 5)); let to = t + speed * dt;
      for (const r of rows) { const g = r.due + AT.ask; if (!r.ok && t <= g && to >= g) { to = g; wait += dt; if (wait > 1.7) press(r); } }
      if (to >= LAST) { to = LAST; wait += dt; if (wait > 3) { wait = 0; home = 1; } }
      want = t = to; draw(); go();
    }
    const set = on => { play = on; box.classList.toggle("run", on); const w = W(); run.setAttribute("aria-label", hant(on ? w.pause : w.play)); if (on) go(); };
    slide.addEventListener("pointerdown", () => { held = true; if (play) track("ledger_pull"); set(false); }); addEventListener("pointerup", () => { held = false; }); addEventListener("pointercancel", () => { held = false; });
    slide.addEventListener("input", () => { if (play) { set(false); track("ledger_pull"); } want = +slide.value; for (const r of rows) r.ok = want - r.due > AT.ask; if (RM.matches) { t = want; draw(); } go(); });
    run.addEventListener("click", () => { if (!play && t >= LAST - 1) { t = want = 0; for (const r of rows) r.ok = false; } set(!play); track("ledger_run", { on: play }); });
    const yes = r => { track("ledger_yes"); told = performance.now() + 2600; press(r); if (RM.matches) { t = want = r.due - 24; draw(); return; } if (!play) { want = t = Math.max(t, r.due + AT.ask); set(true); } draw(); go(); };   // said at once: with only its top in sight the year stands still, and a yes said nothing (2027-01-02)
    for (const r of rows) r.yes.addEventListener("click", () => yes(r)); $("[data-ok]").addEventListener("click", () => { const r = rows.find(r => r.el.classList.contains("mine")); if (r) yes(r); });
    const tabs = $$("[data-st]"); tabs.forEach(b => b.addEventListener("click", () => { tabs.forEach(x => x.setAttribute("aria-pressed", String(x === b))); for (const r of rows) r.el.classList.toggle("dim", b.dataset.st !== "" && +b.dataset.st !== r.store); track("ledger_store", { n: b.dataset.st || "all" }); }));
    sight(box, on => { seen = on; if (on) go(); else { cancelAnimationFrame(frame); frame = 0; } });
    if (!RM.matches) set(true); else set(false);
    draw(); return { words() { const w = W(); tabs.forEach(b => put(b, hant(b.dataset.st === "" ? w.all : w.s[+b.dataset.st]))); slide.setAttribute("aria-label", hant(w.year)); set(play); $$("[data-m]").forEach(e => put(e, new Date(Date.UTC(NOW, +e.dataset.m, 1)).toLocaleDateString(html.lang || "en", { month: "short", timeZone: "UTC" }))); draw(); requestAnimationFrame(fit); }, at(n) { set(false); want = t = n; for (const r of rows) r.ok = n - r.due > AT.ask; draw(); }, where: () => rows.map(r => ({ ...where(r, t), ok: r.ok, due: r.due })), day: () => t, playing: () => play && seen };
  }

  /* =============================================================== 2. a report you can hand over */
  // Bound on its left with a double wire over a back cover of card, as a copy shop binds one. A page can only do here what paper on a wire does: it comes
  // up at the corner a hand takes, bends one way at a time (round a cylinder: paper never stretches), goes round the wire, and lies behind the cover.
  // Until 2026-12-27 it was stapled at its corner, and a page turned round a staple stayed there, crumpled.
  const H = 1452 / 1122, RING = -.010, NR = 21, PR = .0588, YR = (H - PR * (NR - 1)) / 2, NP = 24, NQ = 17, NX = 96;
  const BEND = `const float H = ${H.toFixed(5)}, C = ${RING.toFixed(4)}, PR = ${PR}, YR = ${YR.toFixed(5)}, NR = ${NR}.; const vec3 L = vec3(-.2988, -.4268, .8537);
uniform vec2 n; uniform float l, r, w, th, z;
vec3 bend(vec2 p){ float q = dot(p, n) - l; vec3 o = vec3(p, 0.); if (q > 0. && w > 0.) { float g = min(q / r, w), e = q - g * r; o = vec3(p + n * (r * sin(g) + e * cos(g) - q), r * (1. - cos(g)) + e * sin(g)); }
 float a = cos(th), b = sin(th), X = o.x - C; return vec3(C + X * a - o.z * b, o.y, X * b + o.z * a); }`;
  const VERT = `#version 300 es
precision highp float; in vec2 a; uniform mat4 M; uniform vec2 s, o; out vec2 p; ${BEND}
void main(){ p = a * s + o; vec3 b = bend(p); gl_Position = M * vec4(b.x, -b.y, b.z + z, 1.); }`;
  const FRAG = `#version 300 es
precision highp float; precision highp int; in vec2 p; out vec4 c; uniform sampler2D t; uniform mediump sampler2D D; uniform vec2 s; uniform vec4 b1, b2; uniform float kind, busy, me, g1, g2, k, pan, part, fade, foot; ${BEND}
float box(vec2 q, vec2 h, float e){ vec2 d = abs(q) - h + e; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - e; }
float e1(float x){ return tanh(1.2 * x); }
/* the soft shadow of a flat thing b (left, top, right, bottom), h above the table, under a window up and to the left */
float slab(vec4 b, float h, float f, vec2 d){ return .25 * (e1((p.x - b.x - d.x) / f) - e1((p.x - b.z - d.x) / f)) * (e1((p.y - b.y - d.y) / f) - e1((p.y - b.w - d.y) / f)); }
void main(){
 if (kind > 2.5) { vec2 h = s * .5; float d = box(p - h + .012 * vec2(0., 1.), h, .016), a = 1. - smoothstep(-.0012, .0012, d); if (a < .01) discard; vec3 v = mix(vec3(.17, .135, .29), vec3(.33, .28, .48), smoothstep(-.006, -.001, d)); c = vec4(v, 1.) * a; return; }
 if (kind > 1.5) { float a = 1. - (1. - .30 * slab(b1, g1, .016 + .40 * g1, g1 * vec2(.35, .5))) * (1. - .24 / (1. + 2.2 * g1) * slab(b1, g1, .03 + .85 * g1, vec2(0., .02))) * (1. - .20 * busy * slab(b2, g2, .05 + .36 * g2, g2 * vec2(.35, .5))); a *= fade * smoothstep(0., foot, gl_FragCoord.y); c = vec4(vec3(.17, .12, .33) * a, a); return; }
 if (kind > .5) { vec2 h = s * .5; float d = box(p - h, h, .05), a = 1. - smoothstep(-.0012, .0012, d); if (a < .01) discard; vec3 v = mix(vec3(.10, .10, .115), vec3(.30, .30, .33), k); float in_ = box(p - h, h - .03, .024);
  if (k < .001) { vec2 u = (p - .03) / (s - .06); vec3 x = texture(t, vec2(pan + u.x * part, u.y)).rgb; v = mix(x, v, smoothstep(-.0012, .0012, in_)); v += .05 * smoothstep(.0, .5, u.x - u.y * .55 - .62); } c = vec4(v, 1.) * a; return; }
 // the holes the wire goes through
 float i = clamp(floor((p.y - YR) / PR + .5), 0., NR - 1.); vec2 h = vec2(p.x - .026, p.y - YR - i * PR); float hole = box(h, vec2(.0105, .0145), .003); if (hole < 0.) discard;
 vec3 x = texture(t, p / vec2(1., H)).rgb, v = x; float q = dot(p, n) - l, g = w > 0. ? clamp(q / r, 0., w) : 0., A = cos(th), B = sin(th); vec3 m = vec3(-sin(g) * n, cos(g)); m = vec3(m.x * A - m.z * B, m.y, m.x * B + m.z * A);
 bool front = gl_FrontFacing; float sky = 1., key = 1.; if (!front) { m = -m; v = mix(vec3(.985, .98, .972), x, .06); }
 if (busy > 0.) { vec2 T = me > .5 ? vec2(cos(th + g), sin(th + g)) : vec2(-1., 0.), e = texture(D, vec2((clamp(p.x, 0., 1.) * ${NX - 1}. + .5) / ${NX}., (clamp(p.y / H, 0., 1.) * ${NQ - 1}. + .5 + ${NQ}. * me) / ${2 * NQ}.)).xy;
  if (front) { sky = .5 + .5 * e.x; key = mix(1., smoothstep(-.24, .34, e.x - dot(L.xz, T) / .9045), smoothstep(0., .5 * e.y + .04, p.y)); } else sky = mix(1., .72, clamp(-2.4 * bend(p).z, 0., 1.)); sky = mix(1., sky, busy); key = mix(1., key, busy); }
 float d = dot(m, L) / .8537, E = .46 * max(d, 0.) * key + .54 * pow(sky, .75) * (.66 + .34 * m.z) + .27 * (1. - sky) + .16 * max(-d, 0.);
 v *= E * mix(vec3(.95, .90, 1.06), vec3(1.), clamp(E * 1.05, 0., 1.));
 vec2 f = min(p, vec2(1., H) - p); v *= mix(.80, 1., smoothstep(0., .0035, min(f.x, f.y))); v *= 1. - .30 * exp(-hole * hole / 1.6e-5);
 // where the wire stands over the page it shades it a little
 vec2 a = vec2(p.x - .006, p.y - YR - i * PR - .010); v *= 1. - .20 * (1. - me * step(.2, th)) * exp(-a.x * a.x / 5e-4 - a.y * a.y / 9e-5);
 c = vec4(v, 1.);
}`;
  // the wire: two rounds for each hole
  const WVERT = `#version 300 es
precision highp float; in vec2 a; uniform mat4 M; out vec3 m; void main(){ float i = float(gl_InstanceID / 2), e = gl_InstanceID % 2 == 0 ? -1. : 1., u = a.x * 6.28319, v = a.y * 6.28319; vec3 d = vec3(cos(u), 0., sin(u)); m = d * cos(v) + vec3(0., sin(v), 0.);
 vec3 o = vec3(${RING.toFixed(4)}, ${YR.toFixed(5)} + i * ${PR} + e * .0066, -.006) + d * .036 + m * .0040; gl_Position = M * vec4(o.x, -o.y, o.z, 1.); }`;
  const WFRAG = `#version 300 es
precision highp float; in vec3 m; out vec4 c; const vec3 L = vec3(-.2988, -.4268, .8537); void main(){ vec3 n = normalize(m), h = normalize(L + vec3(0., .25, 1.)); float d = max(dot(n, L), 0.), s = pow(max(dot(n, h), 0.), 42.), f = pow(max(dot(n, normalize(vec3(.75, .1, .6))), 0.), 9.); c = vec4(vec3(.085, .075, .115) * (.55 + .9 * d) + vec3(1., .99, .97) * s * .80 + vec3(.52, .47, .74) * f * .20, 1.); }`;
  /** A hand's turn of a page, from flat (0) to behind the cover (1): how the fold leans, how far from the wire it starts, how round it is, how far it bends, and how far the whole page has gone round the wire. */
  const TURN = [[0, .52, 1.52, .36, 2.3, 0], [.13, .47, 1.10, .26, 2.4, 0], [.29, .33, .68, .185, 2.7, .02], [.45, .15, .34, .155, 3.05, .20], [.59, .04, .14, .140, 3.25, 1.15], [.74, 0, .08, .110, 3.35, 2.45], [.88, 0, .06, .10, 1.9, 4.35], [1, 0, .05, .10, 0, 6.28319]];
  const SLOPE = TURN.map((b, i) => b.map((_, j) => { if (!i || i === TURN.length - 1 || !j) return 0; const a = TURN[i - 1], c = TURN[i + 1], u = (b[j] - a[j]) / (b[0] - a[0]), v = (c[j] - b[j]) / (c[0] - b[0]); return u * v <= 0 ? 0 : 2 * u * v / (u + v); }));      // a curve through the points that never swings past one
  const path = k => { k = clamp(k); let i = 0; while (i < TURN.length - 2 && k > TURN[i + 1][0]) i++; const a = TURN[i], b = TURN[i + 1], h = b[0] - a[0], x = (k - a[0]) / h, x2 = x * x, x3 = x2 * x, f = j => (2 * x3 - 3 * x2 + 1) * a[j] + (x3 - 2 * x2 + x) * h * SLOPE[i][j] + (3 * x2 - 2 * x3) * b[j] + (x3 - x2) * h * SLOPE[i + 1][j], lean = f(1); return { n: [Math.cos(lean), Math.sin(lean)], l: f(2), r: Math.max(.02, f(3)), w: Math.max(0, f(4)), th: f(5) }; };
  /** Where a point of the page is in the air. The same sum as `bend` in the shaders. */
  const bent = (b, x, y) => { let X = x, Y = y, Z = 0; const q = x * b.n[0] + y * b.n[1] - b.l; if (q > 0 && b.w > 0) { const g = Math.min(q / b.r, b.w), e = q - g * b.r, d = b.r * Math.sin(g) + e * Math.cos(g) - q; X += b.n[0] * d; Y += b.n[1] * d; Z = b.r * (1 - Math.cos(g)) + e * Math.sin(g); } const c = Math.cos(b.th), s = Math.sin(b.th), U = X - RING; return [RING + U * c - Z * s, Y, U * s + Z * c]; };
  function report(box) {
    const $ = s => box.querySelector(s), $$ = s => [...box.querySelectorAll(s)], desk = $("[data-desk]"), still = $("[data-still]"), cv = $("canvas"), chips = $$("[data-to]"), page = $("[data-page]"), file = $("[data-file]"), turn = $("[data-turn]");
    const KIND = { store: { n: 2, file: "/samples/moonleaf-tea-flushing-licenses.pdf" }, all: { n: 3, file: "/samples/moonleaf-tea-licenses.pdf" }, sheet: { n: 1, sheet: true, file: "/samples/moonleaf-tea-licenses.xlsx" }, "sheet-zh": { n: 1, sheet: true, file: "/samples/moonleaf-tea-licenses-zh.xlsx" } };
    const ORDER = ["store", "all", "hq"], real = k => k === "hq" ? (zh() && !trad() ? "sheet-zh" : "sheet") : k, src = (k, i) => `/img/report/${k}-${i + 1}.webp`;
    let draws = 0, who = "store", at = 0, seen = false, auto = !RM.matches, timer = 0, frame = 0, last = 0, gl = null, R = null, docs = [], tilt = [0, 0], lean = [0, 0], drag = null, ready = false, size = [0, 0];
    const words = () => { const w = W(); chips.forEach((b, i) => { put(b.querySelector("b"), hant(w.to[i][0])); put(b.querySelector("span"), hant(w.to[i][1])); }); turn.setAttribute("aria-label", hant(w.turn)); told(); };
    const told = () => { const k = real(who), d = KIND[k], w = W(); chips.forEach(b => { const on = b.dataset.to === who; b.setAttribute("aria-checked", String(on)); b.tabIndex = on ? 0 : -1; }); put(page, d.sheet ? "" : hant(w.page.replace("{n}", at + 1).replace("{m}", d.n))); page.hidden = !!d.sheet; file.href = d.file; put(file, hant(w.open[d.sheet ? 1 : 0])); turn.hidden = !!d.sheet; };

    /* ---- the table: WebGL2, and nothing drawn while nothing moves */
    const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; };
    const persp = (f, asp, n, r) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); };
    const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]), rx = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }, ry = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }, rz = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
    function open() {
      gl = cv.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" }); if (!gl) return false;
      const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const link = (v, f, ...names) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const U = { p }; for (const n of names) U[n] = gl.getUniformLocation(p, n); return U; };
      const mesh = (nx, ny) => { const v = [], f = [], o = { a: gl.createVertexArray() }; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(i / nx, j / ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const e = j * (nx + 1) + i; f.push(e, e + nx + 1, e + 1, e + 1, e + nx + 1, e + nx + 2); } gl.bindVertexArray(o.a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(f), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); o.n = f.length; return o; };
      const U = link(VERT, FRAG, "M", "s", "o", "n", "l", "r", "w", "th", "z", "t", "D", "b1", "b2", "kind", "busy", "me", "g1", "g2", "k", "pan", "part", "fade", "foot"), I = link(WVERT, WFRAG, "M"), paper = mesh(84, 108), wire = mesh(30, 8);
      const D = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, D); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, NX, NQ * 2, 0, gl.RG, gl.FLOAT, null); gl.activeTexture(gl.TEXTURE0); gl.useProgram(U.p); gl.uniform1i(U.D, 1);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      R = { U, I, paper, wire, D, dark: new Float32Array(NX * NQ * 4), tex: {}, an: gl.getExtension("EXT_texture_filter_anisotropic") }; return true;
    }
    /** A page's picture on the card, asked for once. */
    const load = name => R.tex[name] || (R.tex[name] = (() => { const o = { t: gl.createTexture(), ok: false }, im = new Image(); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
      o.done = new Promise(ok => { im.onload = () => { if (gl.isContextLost()) return ok(); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (R.an) gl.texParameterf(gl.TEXTURE_2D, R.an.TEXTURE_MAX_ANISOTROPY_EXT, 8); o.w = im.width; o.h = im.height; o.ok = true; ok(); need(); }; im.onerror = () => ok(); }); im.src = name; return o; })());
    const now = () => performance.now(), need = () => { if (!frame && R && seen) frame = requestAnimationFrame(paint); };
    const newDoc = (k, from) => ({ k, kind: KIND[k], cur: 0, turn: null, in: from ? { t: now(), side: from } : null, out: null, pan: 0 });
    function fit() { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2.5, devicePixelRatio || 1), W2 = Math.round(w * d), H2 = Math.round(h * d); if (cv.width !== W2 || cv.height !== H2) { cv.width = W2; cv.height = H2; } size = [w, h]; }
    /** How big the paper is on the table: its height is a share of the table's, and it never passes its sides. */
    const scale = sheet => { const [w, h] = size, v = 2.52 * (h - 60) / h; return sheet ? Math.min(v * 1.02, v * w / (h - 60) * (w < 480 ? .86 : .74)) / 1.5 : Math.min(v * .93 / H, v * w / (h - 60) * .76); };
    const eye = () => mul(persp(.42, size[0] / size[1], 1, 20), move(0, .02 + 2.52 * 30 / size[1], -5.92));
    /** A hand takes the report off the table while a page goes round behind it, and lays it down again. */
    const lifted = d => { const k = d.turn ? d.turn.k : 0; return step(.34, .64, k) * (1 - step(.84, 1, k)); };
    const pose = (d, t) => { let x = 0, y = 0, z = 0, a = d.kind.sheet ? -.05 : -.062, f = 1; if (d.in) { const k = clamp((t - d.in.t) / 780), e = 1 - Math.pow(1 - k, 3.4); x = (1 - e) * -2.9 * d.in.side; a += (1 - e) * .42 * d.in.side; y = (1 - e) * -.25; z = Math.sin(k * Math.PI) * .10; } if (d.out) { const k = clamp((t - d.out.t) / 620), e = k * k * (2.2 - 1.2 * k); x = e * 3.1 * d.out.side; a -= e * .38 * d.out.side; y = e * .32; z = Math.sin(Math.min(1, k * 1.2) * Math.PI) * .22; f = 1 - k * .5; } return { x, y, z, a, f }; };
    const model = (d, t, down) => { const p = pose(d, t), s = scale(d.kind.sheet), up = down ? 0 : lifted(d); return { p, s, up, M: mul(mul(mul(mul(mul(rx(-.40 + lean[1]), ry(lean[0])), move(p.x + up * .06, p.y - up * .05, p.z + up * .12 * s)), ry(up * .09)), rz(p.a)), new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1])) }; };
    const FLAT = { n: [1, 0], l: 9, r: .1, w: 0, th: 0 };
    function quad(M, o) { const U = R.U, b = o.b || FLAT; gl.uniformMatrix4fv(U.M, false, M); gl.uniform2fv(U.s, o.s); gl.uniform2fv(U.o, o.o || [0, 0]); gl.uniform2fv(U.n, b.n); gl.uniform1f(U.l, b.l); gl.uniform1f(U.r, b.r); gl.uniform1f(U.w, b.w); gl.uniform1f(U.th, b.th); gl.uniform1f(U.z, o.z || 0); gl.uniform1f(U.k, o.k || 0); gl.uniform1f(U.kind, o.kind || 0); gl.uniform1f(U.me, o.b ? 1 : 0); gl.uniform1f(U.busy, +(o.busy || 0)); gl.uniform1f(U.pan, o.pan || 0); gl.uniform1f(U.part, o.part || 1); gl.uniform1f(U.fade, o.fade ?? 1); if (o.b1) { gl.uniform4fv(U.b1, o.b1); gl.uniform1f(U.g1, o.g1); gl.uniform4fv(U.b2, o.b2 || [0, 0, 0, 0]); gl.uniform1f(U.g2, o.g2 || .1); } if (o.t) gl.bindTexture(gl.TEXTURE_2D, o.t); gl.drawElements(gl.TRIANGLES, R.paper.n, gl.UNSIGNED_SHORT, 0); }
    /** What the turning page takes away of the sky, over the pages that lie flat (the first half of the map) and over itself (the second): from each place, how high the page beyond it stands, as the cosine of that
     *  angle, and how far off. In the plane across the wire, which is where paper on a wire turns. Gives back how far it reaches left and right, and its height in the middle. */
    function shade(b, zt) {
      const o = R.dark, X = new Float64Array(NP), Z = new Float64Array(NP); let x0 = 9, x1 = -9, zm = 0;
      for (let j = 0; j < NQ; j++) { const y = j / (NQ - 1) * H; for (let i = 0; i < NP; i++) { const q = bent(b, i / (NP - 1), y); X[i] = q[0]; Z[i] = q[2] + zt; if (j === NQ >> 1) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); zm += Z[i] / NP; } }
        for (let i = 0; i < NX; i++) { const x = i / (NX - 1), q = bent(b, x, y), a = b.th + clamp((x * b.n[0] + y * b.n[1] - b.l) / b.r, 0, b.w), c = Math.cos(a), s = Math.sin(a); let v = 1, h = 0, v2 = 1, h2 = 0;
          for (let m = 0; m < NP; m++) { let dx = X[m] - x, dz = Z[m] + .0045; if (dz > .003) { const e = -dx / Math.sqrt(dx * dx + dz * dz); if (e < v) { v = e; h = dz; } } if (m <= x * (NP - 1) + 1) continue; dx = X[m] - q[0]; dz = Z[m] - q[2] - zt; const up = dz * c - dx * s; if (up > .003) { const e = (dx * c + dz * s) / Math.sqrt(dx * dx + dz * dz); if (e < v2) { v2 = e; h2 = up; } } }
          const e = (j * NX + i) * 2, g = e + NQ * NX * 2; o[e] = v; o[e + 1] = h; o[g] = v2; o[g + 1] = h2; } }
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, R.D); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NX, NQ * 2, gl.RG, gl.FLOAT, o); gl.activeTexture(gl.TEXTURE0); return [x0, x1, zm];
    }
    function lay(d, t, V) {
      const { M: m, p, s, up } = model(d, t), S = d.kind.sheet ? [1.5, 1.5 * 646 / 960 + .02] : [1, H], C = mul(V, mul(m, move(-S[0] / 2, S[1] / 2, 0))), g1 = .06 + .32 * up + p.z / s, n = d.kind.n, T = d.turn; gl.useProgram(R.U.p); gl.bindVertexArray(R.paper.a);
      // the drawing ends 60px under the table, behind the choices, and the shadow is gone before it does: it stopped there in a line across their names while a page turned (2026-12-27)
      const ground = more => { gl.depthMask(false); gl.uniform1f(R.U.foot, 76 * cv.height / size[1]); quad(C, { s: [S[0] + 1.6, S[1] + 1.5], o: [-.8, -.7], kind: 2, z: -g1, fade: p.f, b1: d.kind.sheet ? [0, 0, S[0], S[1]] : [-.03, -.012, 1.014, H + .012], g1, ...more }); gl.depthMask(true); };
      if (d.kind.sheet) { ground(); const x = load(src(d.k, 0)), part = x.ok ? S[0] / S[1] * x.h / x.w * .985 : .3; d.part = part; for (let i = 7; i > 0; i--) quad(C, { s: S, kind: 1, k: i === 7 ? .15 : .55 + i * .05, z: -.006 * i }); quad(C, { s: S, kind: 1, t: x.t, pan: d.pan * (1 - part), part }); return; }
      // a turn starts from the report as it lies and ends in it: the page's own shadow comes and goes with its height, the pages under it move up into its place while it is in the air, and it ends close against the back of the cover
      const b = T ? path(T.k) : null, up_ = T ? T.i : d.cur, thick = .0045 * n + .004, on = b ? step(0, .05, T.k) : 0, high = b ? step(0, .2, T.k) * (1 - step(.82, 1, T.k)) : 0, rise = b ? .0045 * step(.5, .85, T.k) : 0, zt = b ? .0008 * step(0, .06, T.k) - (thick + .0028 + .010 * (1 - step(.9, 1, T.k))) * step(3.4, 5.6, b.th) : 0; let b2 = null, g2 = .1;
      if (b) { const z0 = shade(b, zt); b2 = [z0[0], 0, z0[1], H]; g2 = Math.max(.02, g1 + z0[2]); }
      ground(b ? { busy: high, b2, g2 } : {}); quad(C, { s: [1.014, H + .024], o: [0, -.012], kind: 3, z: -thick });
      // the pages already turned lie behind the cover; the others lie flat on it, the lowest first, and the one in the hand comes last
      for (let i = n - 1; i >= up_ + (T ? 1 : 0); i--) { const o = i - up_; quad(C, { s: S, o: [0, 0], t: load(src(d.k, i)).t, z: -.0045 * o + rise, busy: on }); }
      if (b) quad(C, { s: S, t: load(src(d.k, T.i)).t, b, z: zt, busy: on });
      gl.useProgram(R.I.p); gl.bindVertexArray(R.wire.a); gl.uniformMatrix4fv(R.I.M, false, C); gl.drawElementsInstanced(gl.TRIANGLES, R.wire.n, gl.UNSIGNED_SHORT, 0, NR * 2);
    }
    function paint(t) {
      frame = 0; if (!R || gl.isContextLost()) return; draws++; const dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t; let more = false; t = now();
      for (const i of [0, 1]) { const f = tilt[i] - lean[i]; if (Math.abs(f) > .0004) { lean[i] += f * (1 - Math.exp(-dt * 7)); more = true; } else lean[i] = tilt[i]; }
      const d = docs[docs.length - 1], T = d && d.turn;
      if (T && T.t0) { const k = clamp((t - T.t0) / T.ms), e = T.soft ? 1 - Math.pow(1 - k, 2) : k * k * (3 - 2 * k); T.k = mix(T.a, T.b, e); more = true; if (k >= 1) { d.turn = null; d.cur = T.i + T.b; if (T.then) T.then(); } }
      if (d && d.slide) { const k = clamp((t - d.slide.t0) / d.slide.ms), e = k * k * (3 - 2 * k); d.pan = mix(d.slide.a, d.slide.b, e); more = true; if (k >= 1) { const s = d.slide; d.slide = null; if (s.then) s.then(); } }
      for (const x of docs) { if (x.in) { if (t - x.in.t >= 780) x.in = null; more = true; } if (x.out) more = true; } docs = docs.filter(x => !x.out || t - x.out.t < 620);
      fit(); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const V = eye(); for (const x of docs) { gl.clear(gl.DEPTH_BUFFER_BIT); lay(x, t, V); }
      if (more) need(); else last = 0;
    }

    /* ---- turning, handing over, and the round it makes by itself until somebody touches it */
    const top = () => docs[docs.length - 1], later = (ms, f) => { clearTimeout(timer); if (auto && seen) timer = setTimeout(f, ms); };
    /** Page i goes from where it is (a) to behind the cover (b = 1) or back on top (b = 0). */
    const go = (d, i, a, b, ms, then) => { d.turn = { i, k: a, a, b, t0: now(), ms: RM.matches ? 1 : ms, soft: a > 0 && a < 1, then: () => { at = d.cur; told(); if (then) then(); } }; at = i + b; told(); need(); return true; };
    function flip(back, ms, then) { const d = top(); if (!d || d.kind.sheet || d.turn) return false; const i = back ? d.cur - 1 : d.cur; return i >= 0 && i < d.kind.n - 1 && go(d, i, back ? 1 : 0, back ? 0 : 1, ms || (back ? 1200 : 1600), then); }
    /** Back to the first page: the turned ones come round again, one after another. */
    const shut = () => { flip(true, 820, shut); };
    function give(k, side = 1) { who = k; at = 0; told(); if (!R) { const n = real(k); still.querySelector("img").src = src(n, 0); still.classList.toggle("on-screen", !!KIND[n].sheet); return; } const d = top(), name = real(k); load(src(name, 0)); if (d) { d.out = { t: now(), side }; d.turn = null; d.slide = null; if (RM.matches) docs = []; } const x = newDoc(name, RM.matches ? 0 : side); docs.push(x); if (x.kind.sheet) x.pan = 0; else for (let i = 1; i < x.kind.n; i++) load(src(name, i)); need(); }
    const round = () => { const d = top(); if (!auto || !seen || !d) return; if (d.kind.sheet) { if (d.pan < .01 && !d.done) { d.done = true; d.slide = { a: 0, b: 1, t0: now(), ms: 5200, then: () => later(900, () => { give("store"); later(3000, round); }) }; need(); } else { give("store"); later(3000, round); } return; } if (flip()) later(3600, round); else { give(ORDER[(ORDER.indexOf(who) + 1) % 3]); later(ORDER.indexOf(who) === 2 ? 1500 : 2800, round); } };
    const mine = () => { auto = false; clearTimeout(timer); };
    chips.forEach((b, i) => { b.addEventListener("click", () => { mine(); if (b.dataset.to !== who) give(b.dataset.to, i > ORDER.indexOf(who) ? 1 : -1); track("report_to", { n: b.dataset.to }); }); b.addEventListener("keydown", e => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return; e.preventDefault(); const j = (i + k + 3) % 3; chips[j].click(); chips[j].focus(); }); });
    turn.addEventListener("click", e => { if (e.detail && drag === "done") { drag = null; return; } mine(); track("report_turn"); if (!R) { const n = KIND[real(who)].n; at = (at + 1) % n; still.querySelector("img").src = src(real(who), at); told(); return; } if (!flip()) shut(); });
    file.addEventListener("click", () => { mine(); track("report_open", { n: real(who) }); });

    // a finger on the paper: the point it took goes with it, and the page falls back or goes on round when it is let go
    const spot = e => { const b = cv.getBoundingClientRect(), d = top(), x = (e.clientX - b.left) / b.width * 2 - 1, y = 1 - (e.clientY - b.top) / b.height * 2, V = mul(eye(), model(d, now(), true).M), S = [1, H]; /* the point of the page under the finger: the page's plane is z = 0 */ const a = V[0] - x * V[3], c = V[4] - x * V[7], f = x * V[15] - V[12], g = V[1] - y * V[3], h = V[5] - y * V[7], i = y * V[15] - V[13], D = a * h - c * g; return [(f * h - c * i) / D + S[0] / 2, S[1] / 2 - (a * i - f * g) / D]; };
    /** How far a page is turned when the point (x0, y0) of it is x across. */
    const reach = (x0, y0, x) => { let a = 0, b = .6; for (let i = 0; i < 16; i++) { const k = (a + b) / 2; if (bent(path(k), x0, y0)[0] > x) a = k; else b = k; } return b; };
    const over = e => { if (!R || e.pointerType !== "mouse" || drag) return; const b = cv.getBoundingClientRect(); tilt = [((e.clientX - b.left) / b.width - .5) * .16, ((e.clientY - b.top) / b.height - .5) * .10]; need(); };
    desk.addEventListener("pointermove", over); desk.addEventListener("pointerleave", () => { tilt = [0, 0]; need(); });
    desk.addEventListener("pointerdown", e => { const d = top(); if (!R || !d || d.in || d.out || e.button) return; const p = d.kind.sheet ? [0, 0] : spot(e); drag = { x: e.clientX, y: e.clientY, p, d, id: e.pointerId, on: false, pan: d.pan, way: 0 }; });
    addEventListener("pointermove", e => {
      if (!drag || drag === "done" || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, d = drag.d; if (!drag.on) { if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy) * .8) { if (Math.abs(dy) > 14) drag = null; return; } drag.on = true; drag.way = dx < 0 ? 1 : -1; mine(); d.slide = null; track(d.kind.sheet ? "report_pan" : "report_drag"); try { desk.setPointerCapture(e.pointerId); } catch { /* a finger already gone */ } desk.classList.add("held"); }
      if (d.kind.sheet) { d.pan = clamp(drag.pan - dx / size[0] * 1.15 * (d.part || .3) / (1 - (d.part || .3))); need(); return; }
      const i = drag.way > 0 ? d.cur : d.cur - 1; if (d.turn && !d.turn.held || i < 0 || i >= d.kind.n - 1) return;
      const f = spot(e)[0] - drag.p[0], x0 = clamp(drag.p[0], .55, 1), y0 = clamp(drag.p[1], 0, H); d.turn = { i, k: drag.way > 0 ? reach(x0, y0, x0 + Math.min(0, f)) : 1 - clamp(f / 1.2), held: true }; need();
    });
    const up = e => { if (!drag || drag === "done" || e.pointerId !== drag.id) return; const g = drag, d = g.d, T = d.turn; drag = g.on ? "done" : null; desk.classList.remove("held"); setTimeout(() => { if (drag === "done") drag = null; }, 60); if (!g.on || !T || !T.held) return; const b = e.type !== "pointerup" ? +(g.way < 0) : +(g.way > 0 ? T.k > .25 : T.k > .84); go(d, T.i, T.k, b, b ? 260 + 1350 * (1 - T.k) : 240 + 1000 * T.k); };
    addEventListener("pointerup", up); addEventListener("pointercancel", up);

    /* ---- it starts when it comes near, and stops when it is out of sight */
    const start = () => { if (ready) return; ready = true; try { if (!open()) return; } catch (e) { R = null; gl = null; console.warn("report:", e.message); return; } const x = load(src("store", 0)); load(src("store", 1)); x.done.then(() => { if (!x.ok) { R = null; return; } docs = [newDoc("store", 0)]; const first = () => { box.classList.add("gl"); need(); if (auto) later(2000, round); }; if (seen) first(); else box.addEventListener("rp:seen", first, { once: true }); }); };
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); box.classList.remove("gl"); R = null; auto = false; clearTimeout(timer); });
    new ResizeObserver(() => need()).observe(desk);
    new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); start(); } }, { rootMargin: "600px 0px" }).observe(box);
    sight(desk, on => { seen = on; if (on) { box.dispatchEvent(new Event("rp:seen")); last = 0; need(); if (auto && box.classList.contains("gl")) later(1400, round); } else { clearTimeout(timer); cancelAnimationFrame(frame); frame = 0; } }, .25);
    told(); return { words() { words(); if (who === "hq" && R && top() && top().k !== real("hq")) give("hq"); }, state: () => ({ who, at, auto, seen, gl: !!R, draws, docs: docs.map(d => ({ k: d.k, cur: d.cur, pan: d.pan, turning: !!d.turn })) }), flip, give, hold: mine, air: (k, x, y) => bent(path(k), x, y), turned(k) { mine(); const d = top(); d.turn = { i: d.cur, k }; d.in = null; last = 0; need(); } };
  }

  const L = root.querySelector("[data-ledger]"), P = root.querySelector("[data-report]"), parts = [L && list(L), P && report(P)].filter(Boolean); window.plDoes = { list: parts[0], report: parts[1] };
  let was = html.lang; const words = () => { tongue++; const w = W(); root.querySelectorAll("[data-dw]").forEach(e => { const [k, i] = e.dataset.dw.split("."); put(e, hant(i === undefined ? w[k] : w[k][+i])); }); parts.forEach(p => p.words()); };
  new MutationObserver(() => { if (html.lang !== was) { was = html.lang; words(); } }).observe(html, { attributes: true, attributeFilter: ["lang"] });
  if (root.querySelector("[data-l]") && (root.querySelector("[data-l]").dataset.l === "1") !== zh() || !/^(en|zh)/i.test(html.lang)) words();
})();
