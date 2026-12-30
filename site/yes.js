/* The first screen: a wall of the agencies' own forms, and behind each one somebody the second the yes came.

   The founder, 2026-12-30: "make landing page 100,000x better … be creative, be radically different … we sell a story, an epic
   story people buy and believe in … a feeling, a dream, something intangible that evokes the 5 senses, pathos, ethos, logos."
   So the page opens on the word everybody in it is waiting for. The sheets come off by themselves, one after another, or under a
   finger; what is behind them was made for the founder in November (docs/LANDING-PHOTOS.md).

   A sheet of paper, as it is: it doesn't stretch, and it bends one way at a time. So it is a chain of 25 points seen from the side,
   drawn as wide as the sheet. Its upper tape gives, the sheet folds forward over the lower one under its own weight, then that
   gives too and it falls through air that holds it back flat and lets it slip edge on. That is all the physics there is; the flutter
   comes out of it by itself (fall, below; scripts/yes-test.mjs holds it: never longer or shorter than it was, never behind the wall).

   It costs nothing it doesn't have to. A sheet at rest is a plain picture in the page, so it scrolls with it; the graphics card is
   asked only for the ones in the air, and the canvas is empty and still between them. Without WebGL2, with a processor drawing in
   the card's place, where the first one came down in jerks, or where less motion is asked for, a sheet fades: somebody is typing
   in the box, and that comes first. Every number that reaches the card goes through fin(). */
(() => {
  const N = 25, fin = (v, d = 0) => (Number.isFinite(v) ? v : d), clamp = (v, a, b) => (v > a ? (v < b ? v : b) : a);

  /* ---- the sheet, from the side: p runs up the wall, z comes out of it; both in sheet heights ---- */
  const seg = 1 / (N - 1);
  /** lean: how far to one side it starts to go, in radians. */
  function sheet(lean = 0) { const P = new Float32Array(N), Z = new Float32Array(N), U = new Float32Array(N), V = new Float32Array(N); for (let i = 0; i < N; i++) P[i] = i * seg - .5; return { P, Z, U, V, t: 0, held: true, lean, e: 0, ev: 0 }; }
  const G = 13.5, SLOW = 3.1, DRAG = G / (SLOW * SLOW), H = 1 / 240, STIFF = [[2, .30], [5, .10], [9, .022]];
  function fall(s, dt) {
    const { P, Z, U, V } = s, g = G * Math.cos(s.lean), pinned = 2;
    for (let left = Math.min(dt, .05); left > 1e-6; left -= H) {
      const h = Math.min(H, left); s.t += h;
      // the lower tape holds until the top has come over it, and never much longer than that
      if (s.held && (P[N - 1] < P[0] - .38 || s.t > 1.4)) s.held = false;
      const first = s.held ? pinned : 0, op = P.slice(), oz = Z.slice();
      for (let i = first; i < N; i++) {
        const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1); let tp = P[b] - P[a], tz = Z[b] - Z[a]; const l = Math.hypot(tp, tz) || 1; tp /= l; tz /= l;
        const vn = -tz * U[i] + tp * V[i], d = clamp(DRAG * Math.abs(vn) * h, 0, .9) * vn, vt = tp * U[i] + tz * V[i], q = vt * .25 * h;
        U[i] += (-g) * h + tz * d - tp * q; V[i] += -tp * d - tz * q;
        // the tape that gave way threw the top edge a little out from the wall
        if (s.t < .07) V[i] += 5.2 * Math.pow(i / (N - 1), 3) * h * 8;
        P[i] += U[i] * h; Z[i] += V[i] * h;
      }
      for (let k = 0; k < 16; k++) {
        for (const [w2, k2] of STIFF) for (let i = 0; i < N - w2; i++) {   // paper would rather be flat: points further along push away from each other
          const j = i + w2, dp = P[j] - P[i], dz = Z[j] - Z[i], l = Math.hypot(dp, dz) || 1e-6, m = (w2 * seg - l) / l * k2, wa = i < first ? 0 : 1, wb = j < first ? 0 : 1, w = wa + wb; if (!w) continue;
          P[i] -= dp * m * wa / w; Z[i] -= dz * m * wa / w; P[j] += dp * m * wb / w; Z[j] += dz * m * wb / w;
        }
        for (let i = 0; i < N - 1; i++) {   // and it never gets longer or shorter
          const dp = P[i + 1] - P[i], dz = Z[i + 1] - Z[i], l = Math.hypot(dp, dz) || 1e-6, m = (l - seg) / l, wa = i < first ? 0 : 1, wb = i + 1 < first ? 0 : 1, w = wa + wb; if (!w) continue;
          P[i] += dp * m * wa / w; Z[i] += dz * m * wa / w; P[i + 1] -= dp * m * wb / w; Z[i + 1] -= dz * m * wb / w;
        }
        for (let i = first; i < N; i++) if (Z[i] < 0) Z[i] = 0;   // the wall
      }
      for (let i = first; i < N; i++) { U[i] = fin((P[i] - op[i]) / h); V[i] = fin((Z[i] - oz[i]) / h); }
      if (!s.held) { s.ev += (G * Math.sin(s.lean) - 1.1 * s.ev) * h; s.e += s.ev * h; }
    }
    return s;
  }
  window.placettaPaper = { sheet, fall, N };   // for its test

  // a sign somebody sent (site/landing.js, sgLink) hangs at the end of the page: whoever opens it starts there, and is kept there while the page settles
  if (/^#n=/.test(location.hash) && !/reload|back/.test((performance.getEntriesByType("navigation")[0] || {}).type || "")) {
    const n = document.getElementById("night"); if (n) { let at = 0; const go = () => { scrollTo({ top: n.getBoundingClientRect().top + scrollY - 64, behavior: "instant" }); at = scrollY; }, again = () => { if (Math.abs(scrollY - at) < 4) go(); }; go(); addEventListener("load", again, { once: true }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(again); }
  }

  const S = document.getElementById("top"); if (!S || !S.classList.contains("ys")) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), T = [...S.querySelectorAll(".ys-t")], K = S.querySelector(".ys-card"), track = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event }, more)); } catch { /* counting never stops the page */ } };

  /* ---- the card that draws the ones in the air ---- */
  const VS = `#version 300 es
  in vec2 a; uniform vec4 C[${N}]; uniform vec4 box; uniform vec4 at; uniform vec4 cam; uniform vec4 sh; out vec2 uv; out vec3 nn; out float zz;
  void main(){ float co=cos(at.z), si=sin(at.z); vec2 q=(a-.5)*vec2(at.w,1.); float s=clamp((q.x*si+q.y*co)/box.w+.5,0.,1.)*float(${N - 1}), e=q.x*co-q.y*si; int i=int(min(floor(s),float(${N - 2}))); float f=s-float(i);
    vec4 p0=C[max(i-1,0)],p1=C[i],p2=C[i+1],p3=C[min(i+2,${N - 1})]; vec2 r=.5*((2.*p1.xy)+(-p0.xy+p2.xy)*f+(2.*p0.xy-5.*p1.xy+4.*p2.xy-p3.xy)*f*f+(-p0.xy+3.*p1.xy-3.*p2.xy+p3.xy)*f*f*f);
    vec2 d=normalize(.5*((-p0.xy+p2.xy)+2.*(2.*p0.xy-5.*p1.xy+4.*p2.xy-p3.xy)*f+3.*(-p0.xy+3.*p1.xy-3.*p2.xy+p3.xy)*f*f)+vec2(1e-6,0.));
    float p=r.x*box.w, z=r.y*box.w; e+=box.z; vec3 w=vec3(p*si+e*co, p*co-e*si, z);
    float cr=cos(box.x), sr=sin(box.x); w.xy=mat2(cr,sr,-sr,cr)*w.xy; vec3 n=vec3(-d.y*si,-d.y*co,d.x); n.xy=mat2(cr,sr,-sr,cr)*n.xy;
    vec2 px=at.xy+vec2(w.x,-w.y)*box.y; float zp=w.z*box.y; vec2 mid=cam.xy*.5;
    if(sh.w>0.){ px+=zp*sh.xy; gl_Position=vec4(px/cam.xy*2.-1.,sh.z,1.); gl_Position.y=-gl_Position.y; }
    else { float k=cam.z/(cam.z-min(zp,cam.z*.7)); px=mid+(px-mid)*k; gl_Position=vec4((px/cam.xy*2.-1.)*vec2(1.,-1.),-(zp/cam.z)*.9+cam.w,1.); }
    uv=vec2(a.x,1.-a.y); nn=n; zz=z; }`;
  const FS = `#version 300 es
  precision highp float; in vec2 uv; in vec3 nn; in float zz; uniform sampler2D tx; uniform vec4 sh; out vec4 o;
  void main(){ if(sh.w>0.){ o=vec4(.05,.035,.01,sh.w*smoothstep(0.,.06,zz)*(1.-.62*clamp(zz,0.,1.))); return; }
    vec3 n=normalize(nn), L=normalize(vec3(-.30,.62,.82)); bool front=n.z>0.; if(!front) n=-n; vec3 c=texture(tx,uv).rgb;
    float flat_=.80+.26*L.z, l=(.80+.26*max(dot(n,L),0.))/flat_;   // paper lets a fifth of the light through, so its far side is never dark
    if(!front){ c=mix(vec3(.975,.968,.942),c,.10); l*=.985; }
    o=vec4(c*clamp(l,.0,1.05),1.); }`;
  // where these are tested and filmed there is no card, and the paper falls all the same (scripts/yes-test.mjs)
  const soft = !!window.placettaSoft; let G2 = null;
  function gl() {
    if (G2 !== null) return G2 && !G2.tired && G2;
    const cv = document.createElement("canvas"); cv.className = "ys-air"; cv.setAttribute("aria-hidden", "true");
    let g = null; try { g = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: !soft }); } catch { /* none here */ }
    if (!g) return (G2 = false);
    const mk = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; }, pr = g.createProgram(); g.attachShader(pr, mk(g.VERTEX_SHADER, VS)); g.attachShader(pr, mk(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) { console.warn(g.getProgramInfoLog(pr)); return (G2 = false); }
    const X = 14, Y = 44, v = new Float32Array((X + 1) * (Y + 1) * 2), ix = new Uint16Array(X * Y * 6); let k = 0; for (let j = 0; j <= Y; j++) for (let i = 0; i <= X; i++) { v[k++] = i / X; v[k++] = j / Y; } k = 0; for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const q = j * (X + 1) + i; ix.set([q, q + 1, q + X + 1, q + 1, q + X + 2, q + X + 1], k); k += 6; }
    g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW); const a = g.getAttribLocation(pr, "a"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    const u = {}; for (const n of ["C", "box", "at", "cam", "sh", "tx"]) u[n] = g.getUniformLocation(pr, n);
    g.enable(g.DEPTH_TEST); g.depthFunc(g.LESS); g.enable(g.BLEND); g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ONE, g.ONE_MINUS_SRC_ALPHA); g.clearColor(0, 0, 0, 0); const af = g.getExtension("EXT_texture_filter_anisotropic");
    S.append(cv); G2 = { g, u, cv, count: ix.length, af, w: 0, h: 0, k: 1, n: 0, late: 0, tired: false }; cv.addEventListener("webglcontextlost", e => { e.preventDefault(); for (const s of air) s.tile.classList.add("gone"); air.length = 0; G2 = false; cv.remove(); });
    return G2;
  }
  const air = []; let raf = 0, last = 0;
  const TAPS = [...Array(18)].map((_, i) => { const a = i * 2.39996, r = Math.sqrt((i + .5) / 18) * .15; return [Math.cos(a) * r, Math.sin(a) * r]; });   // a disc of light, not a point
  function size() { const o = G2; if (!o) return; const w = o.cv.clientWidth, h = o.cv.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (w === o.w && h === o.h && k === o.k) return; o.w = w; o.h = h; o.k = k; o.cv.width = Math.max(1, Math.round(w * k)); o.cv.height = Math.max(1, Math.round(h * k)); }
  function frame(now) {
    raf = 0; const o = G2; if (!o) return; const g = o.g, u = o.u, dt = Math.min(.05, (now - last) / 1000 || .016); o.n++; if (now - last > 48) o.late++; last = now; size();
    g.viewport(0, 0, o.cv.width, o.cv.height); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); const top = o.cv.getBoundingClientRect(), C = new Float32Array(N * 4);
    for (let q = air.length - 1; q >= 0; q--) {
      const s = air[q]; fall(s.p, dt); const r = s.tile.getBoundingClientRect(), x = r.left - top.left + r.width / 2, y = r.top - top.top + r.height / 2; let hi = -9; for (let i = 0; i < N; i++) { C[i * 4] = fin(s.p.P[i]); C[i * 4 + 1] = fin(s.p.Z[i]); hi = Math.max(hi, s.p.P[i]); }
      if (y - hi * s.h > o.h + 60 || s.p.t > 4.5) { g.deleteTexture(s.tx); air.splice(q, 1); s.tile.classList.add("gone"); if (!soft && o.n > 14 && o.late > o.n * .4) o.tired = true; continue; }
      g.bindTexture(g.TEXTURE_2D, s.tx); g.uniform4fv(u.C, C); g.uniform4f(u.box, s.turn, s.h, s.p.e, s.long); g.uniform4f(u.at, x, y, s.p.lean, s.w / s.h); g.uniform4f(u.cam, o.w, o.h, 2300, -.002 * q);
      // its shadow on what is behind it: eighteen faint ones side by side, wider apart the further off the wall it is
      g.depthMask(true); for (let i = 0; i < TAPS.length; i++) { g.uniform4f(u.sh, .10 + TAPS[i][0], .24 + TAPS[i][1], .998 - i * .0002 - q * .004, .034); g.drawElements(g.TRIANGLES, o.count, g.UNSIGNED_SHORT, 0); }
      g.uniform4f(u.sh, 0, 0, 0, 0); g.drawElements(g.TRIANGLES, o.count, g.UNSIGNED_SHORT, 0);
    }
    if (air.length) raf = requestAnimationFrame(frame); else { g.viewport(0, 0, o.cv.width, o.cv.height); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); }
  }

  /* ---- a sheet comes off ---- */
  const ready = im => (!im || im.complete ? Promise.resolve() : new Promise(ok => { im.loading = "eager"; const t = setTimeout(ok, 2500); im.addEventListener("load", () => { clearTimeout(t); ok(); }, { once: true }); im.addEventListener("error", () => { clearTimeout(t); ok(); }, { once: true }); })).then(() => im && im.decode ? im.decode().catch(() => {}) : 0);
  async function drop(t, how) {
    if (t.dataset.off) return; t.dataset.off = how; const f = t.querySelector(".ys-f img"), ph = t.querySelector(".ys-p img"); await Promise.all([ready(ph), ready(f)]);
    const seen = (r => r.bottom > 0 && r.top < innerHeight)(t.getBoundingClientRect()), o = !calm.matches && seen && f && f.naturalWidth && gl();
    if (t === A) { there = seen; film(); setTimeout(() => t.classList.add("lit"), 3200); }
    if (!o) { t.classList.add("o", "fade"); return; }
    const g = o.g, tx = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tx);
    try { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, f); } catch { g.deleteTexture(tx); t.classList.add("o", "fade"); return; }
    g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); if (o.af) g.texParameterf(g.TEXTURE_2D, o.af.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    const b = t.querySelector(".ys-f"), w = b.offsetWidth, h = b.offsetHeight, side = (T.indexOf(t) % 2 ? 1 : -1) * (.10 + .16 * Math.random()), a = Math.abs(side), long = (w * Math.sin(a) + h * Math.cos(a)) / h, turn = -(parseFloat(getComputedStyle(t).getPropertyValue("--r")) || 0) * Math.PI / 180;
    if (!air.length) last = performance.now(); air.unshift({ tile: t, tx, w, h, long, turn, p: sheet(side) }); if (!raf) raf = requestAnimationFrame(n => { t.classList.add("o"); frame(n); }); else requestAnimationFrame(() => t.classList.add("o"));
  }
  /** What a visitor can see of it now, from 0 to 1. What stands behind the card counts for nothing. */
  const view = t => { const r = t.getBoundingClientRect(), c = K.getBoundingClientRect(), H_ = innerHeight, y0 = Math.max(r.top, 60), y1 = Math.min(r.bottom, H_); if (y1 <= y0 || !r.width) return 0; let a = (y1 - y0) * r.width; const ox = Math.min(r.right, c.right) - Math.max(r.left, c.left), oy = Math.min(y1, c.bottom) - Math.max(y0, c.top); if (ox > 0 && oy > 0) a -= ox * oy; return a / (r.width * Math.min(r.height, H_)); };
  /* ---- the one that moves: the shop at night, whose lights come on as its sheet leaves it. The still is there first; the film lies over it once it runs ---- */
  const F = document.getElementById("ysV"), A = F && F.closest(".ys-t"); let there = false;
  const film = () => { if (!F || !A.dataset.off || calm.matches || (navigator.connection && navigator.connection.saveData)) return; if (there && !document.hidden) { const p = F.play(); if (p && p.catch) p.catch(() => { /* a phone saving its battery keeps the still */ }); } else F.pause(); };
  if (F) { F.muted = true; F.addEventListener("timeupdate", () => { if (F.currentTime > .05 && Math.abs(F.videoWidth / F.videoHeight - 1.36) < .02) F.classList.add("on"); }); if ("IntersectionObserver" in window) new IntersectionObserver(es => { there = es[es.length - 1].isIntersecting; film(); }, { threshold: .12 }).observe(A); document.addEventListener("visibilitychange", film); }
  /** Their name is on that shop's sign (site/landing.js, ysHang): nobody waits for paper to see it. */
  window.placettaPaper.show = () => { if (A && !A.dataset.off && begun) drop(A, "typed"); };
  let timer = 0, begun = false, seenAll = false;
  function next() {
    clearTimeout(timer); if (document.hidden) return; const left = T.filter(t => !t.dataset.off); if (!left.length) { if (!seenAll) { seenAll = true; track("yes_wall", { how: "seen" }); } return; }
    for (const t of left) if (t.getBoundingClientRect().bottom < 0) drop(t, "past");   // scrolled by: nothing to show
    const now = left.filter(t => !t.dataset.off && view(t) > .3).sort((a, b) => a.dataset.n - b.dataset.n)[0]; if (now) drop(now, "itself"); if (now) timer = setTimeout(next, 420 + Math.random() * 420);
  }
  const start = () => { if (begun) return; begun = true; timer = setTimeout(next, 900); };
  let tick = 0; addEventListener("scroll", () => { if (tick || !begun) return; tick = requestAnimationFrame(() => { tick = 0; if (S.getBoundingClientRect().bottom > 0) { clearTimeout(timer); timer = setTimeout(next, 120); } }); }, { passive: true });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && begun) { last = performance.now(); next(); } });
  S.addEventListener("click", e => { const t = e.target.closest && e.target.closest(".ys-t"); if (!t || t.dataset.off) return; begun = true; drop(t, "hand"); track("yes_wall", { how: "hand" }); });
  // once the page has drawn itself and the photographs behind the first sheets are here
  if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true }); setTimeout(start, 3500);
})();
