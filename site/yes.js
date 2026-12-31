/* Paper. The agencies' own blank forms hang on the windows of the shop the page opens on, and on the wall under it; they come down, and
   behind each one is somebody the second the yes came.

   The founder, 2026-12-30: "make landing page 100,000x better … be creative, be radically different … we sell a story, an epic
   story people buy and believe in … a feeling, a dream, something intangible that evokes the 5 senses, pathos, ethos, logos."
   And, seeing the wall as the first screen beside the shop it had replaced: "move new hero below old hero … i like old hero lowk
   but improve old hero to make it 9.5". So the shop is first again, and it opens as a shop does: its name is up, the lights are on
   behind papered windows, somebody waits in there, and as the permits come down, the last one off the word OPEN, it is open.

   A sheet of paper, as it is: it doesn't stretch, and it bends one way at a time. So it is a chain of 25 points seen from the side,
   drawn as wide as the sheet. Its upper tape gives, the sheet folds forward over the lower one under its own weight, then that
   gives too and it falls through air that holds it back flat and lets it slip edge on. That is all the physics there is; the flutter
   comes out of it by itself (fall, below; scripts/yes-test.mjs holds it: never longer or shorter than it was, never behind the wall).

   It costs nothing it doesn't have to. A sheet at rest is a plain picture in the page, so it scrolls with it; the graphics card is
   asked only for the ones in the air, and the canvas is empty and still between them, or gone. Without WebGL2, with a processor
   drawing in the card's place, where the first one came down in jerks, or where less motion is asked for, a sheet fades: somebody is
   typing in the box, and that comes first. Every number that reaches the card goes through fin(). */
(() => {
  const N = 25, fin = (v, d = 0) => (Number.isFinite(v) ? v : d), clamp = (v, a, b) => (v > a ? (v < b ? v : b) : a);

  /* ---- the sheet, from the side: p runs up the wall, z comes out of it; both in sheet heights ---- */
  const seg = 1 / (N - 1);
  /** lean: how far to one side it starts to go, in radians. */
  function sheet(lean = 0) { const P = new Float32Array(N), Z = new Float32Array(N), U = new Float32Array(N), V = new Float32Array(N); for (let i = 0; i < N; i++) P[i] = i * seg - .5; return { P, Z, U, V, t: 0, held: true, lean, e: 0, ev: 0 }; }
  const G = 13.5, SLOW = 3.1, DRAG = G / (SLOW * SLOW), STIFF = [[2, .30], [5, .10], [9, .022]];
  function fall(s, dt, H = 1 / 240, turns = 16) {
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
      for (let k = 0; k < turns; k++) {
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

  /* ---- the shop's windows ---- */
  /** Where each form hangs on the glass, in the film's frame of 1,600 by 900: its middle, its size, how crooked it is, which form it is.
      scripts/art/street/papers.py reads this and draws them on the shop (site/media/street-up*). They come down in this order of columns,
      and the last is the one on the door. */
  const WINDOWS = [
    [391.3, 433.9, 98.2, 130.9, 0.5, "lac-health-permit"],
    [493.1, 432.3, 98.2, 130.9, -0.4, "nj-reg"],
    [596.1, 434.2, 98.2, 130.9, 0.6, "aus-food-permit"],
    [391.6, 570.6, 98.2, 130.9, 0.5, "bos-food-permit"],
    [493.1, 570.4, 98.2, 130.9, -1.0, "hou-food-dealer"],
    [597.7, 569.4, 98.2, 130.9, 1.0, "tx-ap201"],
    [741.8, 433.2, 96.0, 128.0, -0.5, "il-tax"],
    [850.5, 433.6, 96.0, 128.0, -1.4, "snhd-plan-review"],
    [957.4, 433.7, 96.0, 128.0, 0.0, "irs-ss4"],
    [741.9, 567.4, 96.0, 128.0, 1.3, "az-tpt"],
    [849.7, 566.1, 96.0, 128.0, -1.1, "ny-dol-100"],
    [958.1, 566.5, 96.0, 128.0, -1.0, "wa-bls"],
    [1119, 470, 116, 155, -1.2, "oc-health-permit"]
  ];
  window.placettaPaper = { sheet, fall, N, WINDOWS };   // for its test

  const calm = matchMedia("(prefers-reduced-motion: reduce)"), track = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event }, more)); } catch { /* counting never stops the page */ } };
  const ready = im => (!im || im.complete ? Promise.resolve() : new Promise(ok => { im.loading = "eager"; const t = setTimeout(ok, 2500); im.addEventListener("load", () => { clearTimeout(t); ok(); }, { once: true }); im.addEventListener("error", () => { clearTimeout(t); ok(); }, { once: true }); })).then(() => im && im.decode ? im.decode().catch(() => {}) : 0), wait = ms => new Promise(ok => setTimeout(ok, ms));

  /* ---- the card that draws the ones in the air ---- */
  // pic: which part of the picture this sheet is (its middle, its size), whole: how large that picture is, rot: how it is turned in it
  const VS = `#version 300 es
  in vec2 a; uniform vec4 C[${N}]; uniform vec4 box; uniform vec4 at; uniform vec4 cam; uniform vec4 sh; uniform vec4 pic; uniform vec2 rot; uniform vec2 whole; out vec2 uv; out vec3 nn; out float zz; out float low;
  void main(){ float co=cos(at.z), si=sin(at.z); vec2 q=(a-.5)*vec2(at.w,1.); float s=clamp((q.x*si+q.y*co)/box.w+.5,0.,1.)*float(${N - 1}), e=q.x*co-q.y*si; int i=int(min(floor(s),float(${N - 2}))); float f=s-float(i);
    vec4 p0=C[max(i-1,0)],p1=C[i],p2=C[i+1],p3=C[min(i+2,${N - 1})]; vec2 r=.5*((2.*p1.xy)+(-p0.xy+p2.xy)*f+(2.*p0.xy-5.*p1.xy+4.*p2.xy-p3.xy)*f*f+(-p0.xy+3.*p1.xy-3.*p2.xy+p3.xy)*f*f*f);
    vec2 d=normalize(.5*((-p0.xy+p2.xy)+2.*(2.*p0.xy-5.*p1.xy+4.*p2.xy-p3.xy)*f+3.*(-p0.xy+3.*p1.xy-3.*p2.xy+p3.xy)*f*f)+vec2(1e-6,0.));
    float p=r.x*box.w, z=r.y*box.w; e+=box.z; vec3 w=vec3(p*si+e*co, p*co-e*si, z);
    float cr=cos(box.x), sr=sin(box.x); w.xy=mat2(cr,sr,-sr,cr)*w.xy; vec3 n=vec3(-d.y*si,-d.y*co,d.x); n.xy=mat2(cr,sr,-sr,cr)*n.xy;
    vec2 px=at.xy+vec2(w.x,-w.y)*box.y; float zp=w.z*box.y; vec2 mid=cam.xy*.5;
    if(sh.w>0.){ px+=zp*sh.xy; gl_Position=vec4(px/cam.xy*2.-1.,sh.z,1.); gl_Position.y=-gl_Position.y; }
    else { float k=cam.z/(cam.z-min(zp,cam.z*.7)); px=mid+(px-mid)*k; gl_Position=vec4((px/cam.xy*2.-1.)*vec2(1.,-1.),-(zp/cam.z)*.9+cam.w,1.); }
    vec2 u=(a-.5)*vec2(pic.z,-pic.w); uv=(pic.xy+vec2(u.x*rot.x-u.y*rot.y,u.x*rot.y+u.y*rot.x))/whole; nn=n; zz=z; low=px.y/cam.y; }`;
  // on the wall a sheet is lit by the page. On the shop's glass (glow) it is lit from behind, as its picture already is; off it, by what still
  // comes through it from the room, less the further it is and the lower it falls
  const FS = `#version 300 es
  precision highp float; in vec2 uv; in vec3 nn; in float zz; in float low; uniform sampler2D tx; uniform vec4 sh; uniform float glow; out vec4 o;
  void main(){ if(sh.w>0.){ o=vec4(.05,.035,.01,sh.w*smoothstep(0.,.06,zz)*(1.-.62*clamp(zz,0.,1.))); return; }
    vec3 n=normalize(nn), L=normalize(vec3(-.30,.62,.82)); bool front=n.z>0.; if(!front) n=-n; vec3 c=texture(tx,uv).rgb;
    if(glow>0.){ float off=smoothstep(0.,.26,zz), face=abs(n.z), ink=dot(c,vec3(.3,.59,.11)); vec3 sheet=vec3(1.,.93,.80)*(front?clamp(ink*1.42,0.,.98):.84+.14*ink);
      c=mix(c,sheet*(.66+.36*face),off*(front?.80:.94)); c*=mix(1.,.40,smoothstep(.62,.90,low)); o=vec4(c,1.); return; }
    float flat_=.80+.26*L.z, l=(.80+.26*max(dot(n,L),0.))/flat_;   // paper lets a fifth of the light through, so its far side is never dark
    if(!front){ c=mix(vec3(.975,.968,.942),c,.10); l*=.985; }
    o=vec4(c*clamp(l,.0,1.05),1.); }`;
  /* The wall's forms and photographs, and the senses', are half a megabyte under the first screen, near enough for a browser to fetch them at once, in a race
     with the scripts that make the first screen answer. So they wait for those, or for the first sign that somebody is on their way down (site/yes.css). Where
     this script never comes, nothing waits */
  { const R = document.documentElement, off = ["scroll", "touchstart", "keydown", "wheel", "placetta:late"], go = () => { R.classList.remove("ys-wait"); for (const e of off) removeEventListener(e, go); }; if (document.getElementById("yes") && window.placettaLate !== "done" && scrollY < 40) { R.classList.add("ys-wait"); for (const e of off) addEventListener(e, go, { passive: true }); setTimeout(go, 6000); } }

  // where these are tested and filmed there is no card, and the paper falls all the same (scripts/yes-test.mjs)
  const soft = !!window.placettaSoft;
  /** A canvas and what draws sheets on it, or null where there is no card for it. put(canvas) hangs it in the page; lost() is told when the card is taken away. */
  function card(cls, put, lost) {
    const cv = document.createElement("canvas"); cv.className = cls; cv.setAttribute("aria-hidden", "true");
    let g = null; try { g = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: !soft }); } catch { /* none here */ }
    if (!g) return null;
    const mk = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; }, pr = g.createProgram(); g.attachShader(pr, mk(g.VERTEX_SHADER, VS)); g.attachShader(pr, mk(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) { console.warn(g.getProgramInfoLog(pr)); return null; }
    const X = 14, Y = 44, v = new Float32Array((X + 1) * (Y + 1) * 2), ix = new Uint16Array(X * Y * 6); let k = 0; for (let j = 0; j <= Y; j++) for (let i = 0; i <= X; i++) { v[k++] = i / X; v[k++] = j / Y; } k = 0; for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const q = j * (X + 1) + i; ix.set([q, q + 1, q + X + 1, q + 1, q + X + 2, q + X + 1], k); k += 6; }
    g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW); const a = g.getAttribLocation(pr, "a"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    const u = {}; for (const n of ["C", "box", "at", "cam", "sh", "tx", "pic", "rot", "whole", "glow"]) u[n] = g.getUniformLocation(pr, n);
    g.enable(g.DEPTH_TEST); g.depthFunc(g.LESS); g.enable(g.BLEND); g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ONE, g.ONE_MINUS_SRC_ALPHA); g.clearColor(0, 0, 0, 0); g.uniform4f(u.pic, .5, .5, 1, 1); g.uniform2f(u.rot, 1, 0); g.uniform2f(u.whole, 1, 1);
    const af = g.getExtension("EXT_texture_filter_anisotropic"), C = new Float32Array(N * 4); put(cv); cv.addEventListener("webglcontextlost", e => { e.preventDefault(); if (!o.over) { o.over = true; cv.remove(); lost(); } });
    const o = { g, u, cv, w: 0, h: 0, k: 1, over: false, count: ix.length,
      size() { const w = cv.clientWidth, h = cv.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (w === o.w && h === o.h && k === o.k) return; o.w = w; o.h = h; o.k = k; cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k)); },
      wipe() { g.viewport(0, 0, cv.width, cv.height); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); },
      /** A picture, for the card. Null where the browser won't give it one. */
      texture(im) { const tx = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tx); try { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); } catch { g.deleteTexture(tx); return null; } g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); if (af) g.texParameterf(g.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 4); return tx; },
      /** Where the sheet's points are, for the card, and how high its highest one is. */
      points(p) { let hi = -9; for (let i = 0; i < N; i++) { C[i * 4] = fin(p.P[i]); C[i * 4 + 1] = fin(p.Z[i]); hi = Math.max(hi, p.P[i]); } g.uniform4fv(u.C, C); return hi; },
      sheet() { g.uniform4f(u.sh, 0, 0, 0, 0); g.drawElements(g.TRIANGLES, o.count, g.UNSIGNED_SHORT, 0); },
      end() { if (o.over) return; o.over = true; const x = g.getExtension("WEBGL_lose_context"); cv.remove(); if (x) x.loseContext(); } };
    return o;
  }
  /** How crooked a sheet is, and how far it leans as it goes: what the card is told of its shape. */
  const shape = (w, h, side, r) => ({ turn: -r * Math.PI / 180, long: (w * Math.sin(Math.abs(side)) + h * Math.cos(side)) / h });

  /* the first screen: thirteen forms on the glass. The page opens on a picture of the shop with them up (site/landing.css, .sg-d); the card
     takes them over where they hang, out of that same picture, so nothing more is fetched and nothing jumps, and lets go of them */
  (() => {
    const S = document.querySelector("#top.sg"), D = S && S.querySelector(".sg-d"); if (!D) return;
    // the film's people walk in front of this glass: it starts once the last sheet has let go (site/landing.js, hOpen)
    const open = () => { if (!open.said) { open.said = true; window.placettaOpen = true; dispatchEvent(new Event("placetta:open")); } }, fade = how => { D.classList.add("fade"); open(); track("windows", { how }); };
    if (calm.matches) { open(); return; }
    const I = D.querySelector("img"), lit = S.querySelector(".sg-s"), B = [280, 340, 980, 460]; let went = false;   // B: the part of the frame they fall through (.sg-air)
    const go = async () => {
      if (went || document.hidden) return; went = true; S.classList.add("held"); await Promise.all([ready(I), ready(lit)]);
      const seen = (performance.getEntriesByName("first-contentful-paint")[0] || {}).startTime || 0; await wait(clamp(seen + 1200 - performance.now(), 0, 1200));
      if (+getComputedStyle(D).opacity < .99) { open(); return; }   // it took so long that they had begun to fade
      if (S.getBoundingClientRect().bottom < innerHeight * .35 || !I.naturalWidth || calm.matches) { fade("past"); return; }
      // (cut from the picture as it was sent: an img with a srcset gives its size in the page's own dots, not in the file's; and a phone is sent the middle of the frame, scripts/art/street/papers.py)
      const all = await (window.createImageBitmap ? createImageBitmap(I).catch(() => null) : null), [x0, wide] = all && all.width < all.height * 1.6 ? [200, 1112] : [0, 1600], f = all ? all.width / wide : 0, cut = all && await createImageBitmap(all, (B[0] - x0) * f, B[1] * f, B[2] * f, B[3] * f).catch(() => null), o = cut && card("sg-air", cv => D.after(cv), () => { D.classList.add("gone"); open(); }); if (!o) { fade("fade"); return; }
      const tx = o.texture(cut); cut.close(); all.close(); if (!tx) { o.end(); fade("fade"); return; }
      const { g, u } = o, T = WINDOWS.map(([x, y, w, h, r], i) => { const side = (i % 2 ? 1 : -1) * (.07 + .15 * Math.random()), door = i === WINDOWS.length - 1, col = i % 3 + (i > 5 ? 3 : 0), under = i % 6 > 2; return Object.assign({ x: x - B[0], y: y - B[1], w, h, r: r * Math.PI / 180, at: (door ? 1.36 : col * .17 + (under ? .24 : 0)) + Math.random() * .05, p: sheet(side) }, shape(w, h, side, r)); }), end = T[T.length - 1].at;
      let last = 0, t = -.05, n = 0, late = 0; const done = () => { open(); o.end(); D.classList.add("gone"); };
      const frame = now => {
        if (o.over) return; const dt = last ? Math.min(.05, (now - last) / 1000) : 0; if (last && now - last > 48) late++; last = now; n++; t += dt; o.size(); o.wipe(); const k = o.w / B[2]; let left = 0;
        g.uniform1f(u.glow, 1); g.uniform2f(u.whole, B[2], B[3]); g.uniform4f(u.cam, o.w, o.h, o.w * 1.25, 0); g.bindTexture(g.TEXTURE_2D, tx);
        for (const s of T) { if (s.gone) continue; if (t > s.at) fall(s.p, dt * 1.08, 1 / 160, 8); const hi = o.points(s.p); if (s.y * k - hi * s.h * k > o.h + 8 || s.p.t > 4) { s.gone = true; continue; } left++;
          g.uniform4f(u.box, s.turn, s.h * k, s.p.e, s.long); g.uniform4f(u.at, s.x * k, s.y * k, s.p.lean, s.w / s.h); g.uniform4f(u.pic, s.x, s.y, s.w, s.h); g.uniform2f(u.rot, Math.cos(s.r), Math.sin(s.r)); o.sheet(); }
        if (n === 3) D.classList.add("go");   // the canvas has been on the screen for two frames: the picture under it lets the windows be
        if (t > end + .1) open();
        if (!left) { done(); track("windows", { how: "fell" }); return; }
        if (!soft && n > 16 && late > n * .4) { o.cv.style.transition = "opacity .5s"; o.cv.style.opacity = 0; open(); setTimeout(done, 520); track("windows", { how: "slow" }); return; }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true }); setTimeout(go, 2600); document.addEventListener("visibilitychange", go);
  })();

  /* ---- the wall under it ---- */
  const S = document.getElementById("yes"); if (!S) return;
  const T = [...S.querySelectorAll(".ys-t")], K = S.querySelector(".ys-card"), air = []; let O = null, raf = 0, last = 0, n = 0, late = 0, tired = false;
  /** The card, asked for with the first sheet. False: there is none, or it couldn't keep up. */
  const hand = () => { if (O === null) O = card("ys-air", cv => S.append(cv), () => { for (const s of air) s.tile.classList.add("gone"); air.length = 0; O = false; }) || false; return O && !tired && O; };
  const TAPS = [...Array(18)].map((_, i) => { const a = i * 2.39996, r = Math.sqrt((i + .5) / 18) * .15; return [Math.cos(a) * r, Math.sin(a) * r]; });   // a disc of light, not a point
  function frame(now) {
    raf = 0; const o = O; if (!o) return; const g = o.g, u = o.u, dt = Math.min(.05, (now - last) / 1000 || .016); n++; if (now - last > 48) late++; last = now; o.size(); o.wipe(); const top = o.cv.getBoundingClientRect();
    for (let q = air.length - 1; q >= 0; q--) {
      const s = air[q]; fall(s.p, dt); const r = s.tile.getBoundingClientRect(), x = r.left - top.left + r.width / 2, y = r.top - top.top + r.height / 2, hi = o.points(s.p);
      if (y - hi * s.h > o.h + 60 || s.p.t > 4.5) { g.deleteTexture(s.tx); air.splice(q, 1); s.tile.classList.add("gone"); if (!soft && n > 14 && late > n * .4) tired = true; continue; }
      g.bindTexture(g.TEXTURE_2D, s.tx); g.uniform4f(u.box, s.turn, s.h, s.p.e, s.long); g.uniform4f(u.at, x, y, s.p.lean, s.w / s.h); g.uniform4f(u.cam, o.w, o.h, 2300, -.002 * q);
      // its shadow on what is behind it: eighteen faint ones side by side, wider apart the further off the wall it is
      g.depthMask(true); for (let i = 0; i < TAPS.length; i++) { g.uniform4f(u.sh, .10 + TAPS[i][0], .24 + TAPS[i][1], .998 - i * .0002 - q * .004, .034); g.drawElements(g.TRIANGLES, o.count, g.UNSIGNED_SHORT, 0); }
      o.sheet();
    }
    if (air.length) raf = requestAnimationFrame(frame); else o.wipe();
  }

  /* ---- a sheet comes off ---- */
  async function drop(t, how) {
    if (t.dataset.off) return; t.dataset.off = how; const f = t.querySelector(".ys-f img"), ph = t.querySelector(".ys-p img"); await Promise.all([ready(ph), ready(f)]);
    const seen = (r => r.bottom > 0 && r.top < innerHeight)(t.getBoundingClientRect()), o = !calm.matches && seen && f && f.naturalWidth && hand(), tx = o && o.texture(f);
    if (!tx) { t.classList.add("o", "fade"); return; }
    const b = t.querySelector(".ys-f"), w = b.offsetWidth, h = b.offsetHeight, side = (T.indexOf(t) % 2 ? 1 : -1) * (.10 + .16 * Math.random());
    if (!air.length) last = performance.now(); air.unshift(Object.assign({ tile: t, tx, w, h, p: sheet(side) }, shape(w, h, side, parseFloat(getComputedStyle(t).getPropertyValue("--r")) || 0))); if (!raf) raf = requestAnimationFrame(n => { t.classList.add("o"); frame(n); }); else requestAnimationFrame(() => t.classList.add("o"));
  }
  /** What a visitor can see of it now, from 0 to 1. What stands behind the card counts for nothing. */
  const view = t => { const r = t.getBoundingClientRect(), c = K.getBoundingClientRect(), H_ = innerHeight, y0 = Math.max(r.top, S.getBoundingClientRect().top, 60), y1 = Math.min(r.bottom, H_); if (y1 <= y0 || !r.width) return 0; let a = (y1 - y0) * r.width; const ox = Math.min(r.right, c.right) - Math.max(r.left, c.left), oy = Math.min(y1, c.bottom) - Math.max(y0, c.top); if (ox > 0 && oy > 0) a -= ox * oy; return a / (r.width * Math.min(r.height, H_)); };
  let timer = 0, begun = false, seenAll = false; const soon = ms => { if (!timer) timer = setTimeout(() => { timer = 0; next(); }, ms); };
  function next() {
    if (document.hidden) return; const left = T.filter(t => !t.dataset.off); if (!left.length) { if (!seenAll) { seenAll = true; track("yes_wall", { how: "seen" }); } return; }
    for (const t of left) if (t.getBoundingClientRect().bottom < 0) drop(t, "past");   // scrolled by: nothing to show
    const now = left.filter(t => !t.dataset.off && view(t) > .3).sort((a, b) => a.dataset.n - b.dataset.n)[0]; if (now) { drop(now, "itself"); soon(420 + Math.random() * 420); }
  }
  const start = () => { if (begun) return; begun = true; soon(900); };
  addEventListener("scroll", () => { if (begun && !timer) { const r = S.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) soon(120); } }, { passive: true });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && begun) { last = performance.now(); next(); } });
  S.addEventListener("click", e => { const t = e.target.closest && e.target.closest(".ys-t"); if (!t || t.dataset.off) return; begun = true; drop(t, "hand"); track("yes_wall", { how: "hand" }); });
  if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true }); setTimeout(start, 3500);
})();
