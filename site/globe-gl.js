/* The lit globe under site/globe.js: the sea with its depths, every country cut out of the ball and standing above it, its
   mountains, the sun, the air. site/globe.js keeps everything else (the hand, the zoom, the faces, the planes, the pictures that
   stand on it) and draws the plain globe itself where this can't run: no WebGL2, or a machine that would draw it in software.

   window.plGlobeGL(canvas, codes) resolves to { draw(o), lose() } once the borders (site/data/world-fine.json) and the ground
   (site/img/globe/ground.webp) are here. draw(o): { m, D, R, cx, cy, W, H, paint, sun } in pixels of the canvas; `paint` is
   four bytes a country in the order of `codes`: its color, and how high it stands.

   How it stays light: one buffer of triangles and one of border pieces, made once in slices of a few milliseconds; a turn of the
   globe is three small numbers sent to the card; what a country looks like is one dot of a 256-dot picture.
   The borders are Natural Earth's (public domain) and so is the ground (scripts/globe-ground.py). scripts/globe-test.mjs holds
   the cutting: every country covers the area its border encloses, no more and no less. */
(() => {
  const RAD = Math.PI / 180, S16 = 32767;
  const unit = (x, y) => { const c = Math.cos(y * RAD); return [c * Math.cos(x * RAD), c * Math.sin(x * RAD), Math.sin(y * RAD)]; };

  /* ---- cutting: a border on the ball becomes triangles that follow the ball. Each country is first cut along a net of a few
     degrees, so no triangle is long enough to sink below the ground under it. */
  const flat = pts => { let add = 0, was = 0; return pts.map(([x, y], i) => { if (i) { const d = x - was; if (d > 180) add -= 360; if (d < -180) add += 360; } was = x; return [x + add, y]; }); };
  const cut = (pts, k, at, under) => {
    const out = [];
    for (let i = 0, n = pts.length; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n], p = under ? a[k] <= at : a[k] >= at, q = under ? b[k] <= at : b[k] >= at;
      if (p) out.push(a);
      if (p !== q) { const t = (at - a[k]) / (b[k] - a[k]); out.push(k ? [a[0] + (b[0] - a[0]) * t, at] : [at, a[1] + (b[1] - a[1]) * t]); }
    }
    return out;
  };
  /* near the poles the net's cells are wider, and one cell's edge is two or three of the row's below it. It gets their corners too:
     without them a hair of sea shows along the seam */
  const seam = (r, gy, NET) => { const out = []; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; out.push(a); if (a[1] === b[1] && (a[1] === gy || a[1] === gy + NET)) { const up = b[0] > a[0], at = []; for (let x = Math.ceil(Math.min(a[0], b[0]) / NET) * NET; x < Math.max(a[0], b[0]); x += NET) if (x > Math.min(a[0], b[0])) at.push([x, a[1]]); out.push(...(up ? at : at.reverse())); } } return out; };
  const area = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return s / 2; };
  function lines(w) { return w.arcs.map(a => { const p = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) p.push([(x += a[i]) / w.q, (y += a[i + 1]) / w.q]); return p; }); }
  /** One polygon (its outline, then its holes) as flat pieces: each {out, holes} small enough to lie on the ball. */
  function pieces(rings, NET) {
    let [o, ...holes] = rings.map(flat); if (!o || o.length < 3) return [];
    // an outline that goes once round the world has the pole inside it: closed there
    const step = o[0][0] - o[o.length - 1][0]; if (Math.abs(step) > 180) { const to = o[0][0] - Math.sign(step) * 360, pole = o[0][1] < 0 ? -90 : 90; o = [...o, [to, o[0][1]], [to, pole], [o[0][0], pole]]; }
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const [x, y] of o) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const mid = (x0 + x1) / 2; holes = holes.filter(h => h.length > 2).map(h => { let a = Infinity, b = -Infinity; for (const [x] of h) { a = Math.min(a, x); b = Math.max(b, x); } const d = Math.round((mid - (a + b) / 2) / 360) * 360; return d ? h.map(([x, y]) => [x + d, y]) : h; });
    if (x1 - x0 <= NET && y1 - y0 <= NET) return [{ out: o, holes }];
    const all = [];
    for (let gy = Math.floor(y0 / NET) * NET; gy < y1; gy += NET) {
      const top = Math.max(Math.abs(gy), Math.abs(gy + NET)), wide = top > 85 ? 6 * NET : top > 75 ? 3 * NET : top > 60 ? 2 * NET : NET;
      const row = cut(cut(o, 1, gy, false), 1, gy + NET, true); if (row.length < 3) continue;
      const hs = holes.map(h => cut(cut(h, 1, gy, false), 1, gy + NET, true)).filter(h => h.length > 2);
      for (let gx = Math.floor(x0 / wide) * wide; gx < x1; gx += wide) {
        const c = cut(cut(row, 0, gx, false), 0, gx + wide, true); if (c.length < 3 || Math.abs(area(c)) < 1e-7) continue;
        all.push({ out: wide > NET || top > 55 ? seam(c, gy, NET) : c, holes: hs.map(h => cut(cut(h, 0, gx, false), 0, gx + wide, true)).filter(h => h.length > 2 && Math.abs(area(h)) > 1e-7) });
      }
    }
    return all;
  }
  /** Everything the card needs, a slice at a time: `for (const _ of mesh(...))` or with a pause between the slices. */
  function* mesh(w, codes, earcut, out) {
    const L = lines(w), P = [], C = [], T = [], A = [], B = [], K = [], used = new Map(), row = Object.fromEntries(codes.map((c, i) => [c, i]));
    for (const [cc, polys] of Object.entries(w.shapes)) {
      const k = row[cc] ?? 255;
      for (const poly of polys) {
        for (const ring of poly) for (const i of ring) { const n = i < 0 ? ~i : i; (used.get(n) || used.set(n, []).get(n)).push(i < 0 ? [k, -1] : [k, 1]); }
        const rings = poly.map(r => r.flatMap(i => (i < 0 ? [...L[~i]].reverse() : L[i]).slice(0, -1)));
        for (const { out: o, holes } of pieces(rings, 5)) {
          const f = [], h = []; for (const p of o) f.push(p[0], p[1]); for (const x of holes) { h.push(f.length / 2); for (const p of x) f.push(p[0], p[1]); }
          const t = earcut(f, h.length ? h : null, 2), at = P.length / 3;
          for (let i = 0; i < f.length; i += 2) { P.push(...unit(f[i], f[i + 1])); C.push(k); }
          // seen from outside, every triangle turns the same way (measured on the ball: near the poles a thin one can turn over there)
          for (let i = 0; i < t.length; i += 3) {
            const a = (at + t[i]) * 3, b = (at + t[i + 1]) * 3, c = (at + t[i + 2]) * 3, v = P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) + P[a + 1] * (P[b + 2] * P[c] - P[b] * P[c + 2]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]);
            if (v) T.push(a / 3, (v > 0 ? b : c) / 3, (v > 0 ? c : b) / 3);
          }
        }
        yield;
      }
    }
    // the border pieces: from, to, and the country on each side (255: the sea). Left of a border's own direction is the country that
    // holds it forwards, when its outline runs against the clock
    const side = new Map(); for (const [cc, polys] of Object.entries(w.shapes)) for (const poly of polys) poly.forEach((ring, r) => { const pts = flat(ring.flatMap(i => (i < 0 ? [...L[~i]].reverse() : L[i]).slice(0, -1))), round = Math.abs(pts[0][0] - pts[pts.length - 1][0]) > 180, left = round ? pts[0][1] < 0 === pts[pts.length - 1][0] < pts[0][0] : (area(pts) > 0) === (r === 0); for (const i of ring) { const n = i < 0 ? ~i : i, s = side.get(n) || side.set(n, [255, 255]).get(n); s[(i < 0) === left ? 1 : 0] = row[cc] ?? 255; } });
    for (const n of used.keys()) {
      const l = L[n], [a, b] = side.get(n);
      for (let i = 1; i < l.length; i++) {
        const p = l[i - 1], q = l[i], N = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]) * Math.cos(p[1] * RAD), Math.abs(q[1] - p[1])) / 5));
        if (Math.abs(p[0]) > 179.98 && Math.abs(q[0]) > 179.98) continue;   // where a map would be folded, not a border
        for (let j = 0; j < N; j++) { const at = t => unit(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t); A.push(...at(j / N)); B.push(...at((j + 1) / N)); K.push(a, b); }
      }
      if (!(n % 60)) yield;
    }
    const small = v => { const o = new Int16Array(v.length); for (let i = 0; i < v.length; i++) o[i] = Math.round(v[i] * S16); return o; };
    Object.assign(out, { top: small(P), who: new Uint8Array(C), tri: new Uint32Array(T), from: small(A), to: small(B), sides: new Uint8Array(K) });
  }

  /* ---- drawing */
  const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec4 uM; uniform float uD, uR, uLift; uniform vec2 uC, uRes;
const float HIGH = .04;
vec3 see(vec3 v){ float k = uM.x * v.x + uM.y * v.y; return vec3(uM.x * v.y - uM.y * v.x, uM.z * v.z - uM.w * k, uM.w * v.z + uM.z * k); }
/* the land lies down as it nears the edge, so the ball keeps a ball's outline */
float stands(float z){ float h = 1. / uD; return smoothstep(0., .24, (z - h) / (1. - h)); }
vec4 put(vec3 p){ vec2 q = p.xy * (sqrt(uD * uD - 1.) / (uD - p.z)); return vec4((uC + q * uR) / uRes * 2. - 1., p.z * -.5, 1.); }
`;
  const GROUND = `
uniform sampler2D uGround;
const float PI = 3.14159265;
vec2 lay(vec3 v){ return vec2(atan(v.y, v.x) / (2. * PI) + .5, .5 - asin(clamp(v.z, -1., 1.)) / PI); }
/* the picture holds four grounds (scripts/globe-ground.py): the mountains above, and under them the sea, what grows, the ice */
float hills(vec2 u){ return texture(uGround, vec2(u.x, clamp(u.y, .001, .999) * .66667)).r; }
float deep(vec2 u){ return texture(uGround, vec2(clamp(u.x, .001, .999) * .5, .66667 + clamp(u.y, .003, .997) * .33333)).r; }
float grows(vec2 u){ return texture(uGround, vec2(.5 + clamp(u.x, .002, .998) * .25, .66667 + clamp(u.y, .006, .994) * .16667)).r; }
float ice(vec2 u){ return texture(uGround, vec2(.75 + clamp(u.x, .002, .998) * .25, .66667 + clamp(u.y, .006, .994) * .16667)).r; }
const vec3 SUN = vec3(-.46, .58, .67);
`;
  const SEA_V = `${COMMON} const vec2 Q[4] = vec2[4](vec2(-1,-1), vec2(1,-1), vec2(-1,1), vec2(1,1)); out vec2 q;
void main(){ q = Q[gl_VertexID] * 1.16; gl_Position = vec4((uC + q * uR) / uRes * 2. - 1., .9, 1.); }`;
  const SEA_F = `${COMMON}${GROUND} in vec2 q; out vec4 o; uniform float uAir;   // how far the air reaches past the ball, in radii: no further than the canvas
void main(){
  float r = length(q), px = 1. / uR;
  // the air round it: close and bright, then gone
  float t = max(0., r - 1.) / uAir, air = pow(max(0., 1. - t), 2.6) * .62;
  vec3 sky = vec3(.58, .79, .97);
  if (r > 1. + px) { o = vec4(sky * air, air); return; }
  float a = min(r * r, 1.) / (uD * uD - 1.), z = (a * uD + sqrt(max(0., 1. + a - a * uD * uD))) / (a + 1.);
  vec3 p = vec3(q * ((uD - z) / sqrt(uD * uD - 1.)), z); p = normalize(p);
  float k = uM.z * p.z - uM.w * p.y; vec3 w = vec3(uM.x * k - uM.y * p.x, uM.y * k + uM.x * p.x, uM.w * p.z + uM.z * p.y);
  float d = deep(lay(w));
  vec3 c = mix(vec3(.225, .580, .900), vec3(.355, .715, .965), smoothstep(.10, .48, d)); c = mix(c, vec3(.600, .875, .990), smoothstep(.45, .95, d));
  float face = (p.z - 1. / uD) / (1. - 1. / uD), lit = dot(p, SUN);
  c *= mix(.80, 1.05, smoothstep(-.25, .95, lit));
  vec3 V = normalize(vec3(0., 0., uD) - p), H = normalize(SUN + V); c += vec3(1., 1., .96) * (pow(max(dot(p, H), 0.), 26.) * .13 + pow(max(dot(p, H), 0.), 190.) * .10);
  c = mix(c, vec3(.80, .92, 1.), pow(1. - clamp(face, 0., 1.), 3.2) * .66);
  float in_ = clamp((1. - r) * uR + .5, 0., 1.); o = vec4(mix(sky * air, c, in_), mix(air, 1., in_));
}`;
  const TOP_V = `${COMMON} layout(location=0) in vec3 aP; layout(location=1) in float aC; uniform sampler2D uPaint; uniform vec3 uCast; out vec3 v; out vec3 s; flat out vec4 k;
void main(){
  k = texelFetch(uPaint, ivec2(int(aC + .5), 0), 0); v = aP; vec3 p = see(normalize(aP)); float h = k.a * HIGH * uLift * stands(p.z);
  if (uCast.z > 0.) { p = normalize(p + vec3(uCast.xy * h, 0.)); s = p; gl_Position = put(p); return; }
  p *= 1. + h; s = p; gl_Position = put(p);
}`;
  const TOP_F = `${COMMON}${GROUND} in vec3 v; in vec3 s; flat in vec4 k; out vec4 o; uniform vec3 uCast;
void main(){
  if (uCast.z > 0.) { if (s.z < 1. / uD) discard; float a = uCast.z * smoothstep(0., .25, s.z - 1. / uD); o = vec4(vec3(.05, .20, .42) * a, a); return; }
  vec3 n = normalize(v), p = normalize(s); vec2 u = lay(n); vec3 c = k.rgb; float pale = min(c.r, min(c.g, c.b)), g = grows(u), i = ice(u);
  // the land's own look under the color that says what it asks: sand, leaf and ice, more of it where the color is pale
  c *= mix(vec3(1.), mix(vec3(1.03, 1.0, .925), vec3(.925, .99, .915), g), mix(.55, .95, smoothstep(.35, .85, pale)));
  c = mix(c, vec3(.955, .98, 1.), i * mix(.18, .85, smoothstep(.35, .85, pale)));
  float m = hills(u) - .5882; c = m < 0. ? c * (1. + m * 1.55) : mix(c, vec3(1.), m * 1.05);
  float lit = dot(p, SUN); c *= mix(.80, 1.045, smoothstep(-.25, .9, lit)); c = mix(c, vec3(1.), smoothstep(.5, .9, k.a) * .16);
  float face = clamp((p.z - 1. / uD) / (1. - 1. / uD), 0., 1.); c = mix(c, vec3(.84, .94, 1.), pow(1. - face, 3.4) * .62);
  o = vec4(c, 1.);
}`;
  /* a wall under each border, from the higher country down to the lower, and a line along its top */
  const WALL_V = `${COMMON} layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in vec2 aK; uniform sampler2D uPaint; out vec3 s; flat out vec3 c; flat out float w; out float g;
const vec2 Q[6] = vec2[6](vec2(0,0), vec2(1,0), vec2(1,1), vec2(0,0), vec2(1,1), vec2(0,1));
void main(){
  vec4 L = aK.x > 254. ? vec4(0.) : texelFetch(uPaint, ivec2(int(aK.x + .5), 0), 0), R = aK.y > 254. ? vec4(0.) : texelFetch(uPaint, ivec2(int(aK.y + .5), 0), 0);
  vec4 hi = L.a >= R.a ? L : R; float lo = min(L.a, R.a); vec2 q = Q[gl_VertexID]; vec3 a = see(normalize(aA)), b = see(normalize(aB)), p = mix(a, b, q.x) * (1. + mix(lo, hi.a, q.y) * HIGH * uLift * stands(mix(a.z, b.z, q.x)));
  vec3 along = normalize(b - a), out_ = cross(along, normalize(a)) * (L.a >= R.a ? 1. : -1.); w = dot(out_, normalize(vec3(-.5, .75, .35)));
  c = hi.rgb; s = p; g = mix(a.z, b.z, q.x) - 1. / uD; gl_Position = hi.a - lo < .012 ? vec4(2., 2., 2., 1.) : put(p); gl_Position.z += .0004;
}`;
  const WALL_F = `${COMMON} in vec3 s; flat in vec3 c; flat in float w; in float g; out vec4 o;
void main(){ if (g < 0.) discard; o = vec4(c * vec3(.66, .70, .76) * (1. + w * .09), 1.); }`;
  const LINE_V = `${COMMON} layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in vec2 aK; uniform sampler2D uPaint; uniform float uW; uniform vec2 uPick; out vec3 s; out float e; flat out float a; flat out vec3 c;
const vec2 Q[6] = vec2[6](vec2(0,-1), vec2(1,-1), vec2(1,1), vec2(0,-1), vec2(1,1), vec2(0,1));
void main(){
  float L = aK.x > 254. ? 0. : texelFetch(uPaint, ivec2(int(aK.x + .5), 0), 0).a, R = aK.y > 254. ? 0. : texelFetch(uPaint, ivec2(int(aK.y + .5), 0), 0).a;
  bool shore = aK.x > 254. || aK.y > 254., picked = aK.x == uPick.x || aK.y == uPick.x, near_ = aK.x == uPick.y || aK.y == uPick.y; float h = max(L, R) * HIGH * uLift; vec2 q = Q[gl_VertexID];
  vec3 A = see(normalize(aA)), B = see(normalize(aB)); A *= 1.0006 + h * stands(A.z); B *= 1.0006 + h * stands(B.z); vec3 p = mix(A, B, q.x); float f = sqrt(uD * uD - 1.); vec2 sa = A.xy * f / (uD - A.z) * uR, sb = B.xy * f / (uD - B.z) * uR, d = sb - sa; d = length(d) < 1e-4 ? vec2(1., 0.) : normalize(d);
  float w = uW * (picked ? 2.1 : near_ ? 1.6 : shore ? .92 : 1.); gl_Position = put(p); gl_Position.xy += (vec2(-d.y, d.x) * q.y + d * (q.x * 2. - 1.) * .35) * (w * .5 + .6) / uRes * 2.; gl_Position.z -= picked || near_ ? .004 : .0012;
  s = p; e = q.y * (w * .5 + .6); a = w * .5; c = vec3(1.); if (!picked && !near_) a = -a * (shore ? .72 : 1.);
}`;
  const LINE_F = `${COMMON} in vec3 s; in float e; flat in float a; flat in vec3 c; out vec4 o;
void main(){ float z = 1. / uD, half_ = abs(a), k = clamp(half_ + .5 - abs(e), 0., 1.) * min(1., half_ * 2.) * (a < 0. ? .82 : 1.); if (s.z < z) discard; k *= smoothstep(0., .16, s.z - z); o = vec4(c * k, k); }`;

  async function gl(canvas, codes, { force, w, ground, earcut } = {}) {
    const g = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !force, desynchronized: false });
    if (!g) throw new Error("no lit globe here");
    // a machine with no card draws this in software, a few pictures a second: the plain globe is the better one there
    if (!force) { const x = g.getExtension("WEBGL_debug_renderer_info"), who = String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)); if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(who)) { const l = g.getExtension("WEBGL_lose_context"); l && l.loseContext(); throw new Error("no card"); } }
    const get = u => fetch(u).then(r => { if (!r.ok) throw new Error(u + " " + r.status); return r; });
    const [world, pic, ear] = await Promise.all([w || get("/data/world-fine.json").then(r => r.json()), ground || new Promise((ok, no) => { const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = no; i.src = "/img/globe/ground.webp"; }),
      earcut || window.earcut || new Promise((ok, no) => { const s = document.createElement("script"); s.src = "/vendor/earcut.min.js"; s.onload = () => ok(window.earcut); s.onerror = no; document.head.append(s); })]);
    const M = {}; { let t = performance.now(); for (const _ of mesh(world, codes, ear.default || ear, M)) if (performance.now() - t > 7) { await new Promise(r => setTimeout(r)); t = performance.now(); } }
    if (g.isContextLost()) throw new Error("the card went away");

    const make = (v, f) => { const p = g.createProgram(); for (const [k, t] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const s = g.createShader(k); g.shaderSource(s, t); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); g.attachShader(p, s); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; u[n] = g.getUniformLocation(p, n); } return { p, u }; };
    const sea = make(SEA_V, SEA_F), top = make(TOP_V, TOP_F), wall = make(WALL_V, WALL_F), line = make(LINE_V, LINE_F);
    const buf = (kind, d) => { const b = g.createBuffer(); g.bindBuffer(kind, b); g.bufferData(kind, d, g.STATIC_DRAW); return b; };
    const nothing = g.createVertexArray(), land = g.createVertexArray(), edge = g.createVertexArray();
    g.bindVertexArray(land); buf(g.ARRAY_BUFFER, M.top); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.SHORT, true, 0, 0); buf(g.ARRAY_BUFFER, M.who); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 1, g.UNSIGNED_BYTE, false, 0, 0); buf(g.ELEMENT_ARRAY_BUFFER, M.tri);
    g.bindVertexArray(edge); [[0, M.from], [1, M.to]].forEach(([i, d]) => { buf(g.ARRAY_BUFFER, d); g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 3, g.SHORT, true, 0, 0); g.vertexAttribDivisor(i, 1); }); buf(g.ARRAY_BUFFER, M.sides); g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 2, g.UNSIGNED_BYTE, false, 0, 0); g.vertexAttribDivisor(2, 1);
    g.bindVertexArray(null);
    const tex = (unit_, smooth) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + unit_); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, smooth ? g.LINEAR : g.NEAREST], [g.TEXTURE_MAG_FILTER, smooth ? g.LINEAR : g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; };
    tex(0, true); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, pic);
    const paint = tex(1, false); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, 256, 1);
    const pieces_ = M.from.length / 3;

    function draw(o) {
      if (g.isContextLost()) return false;
      if (canvas.width !== o.W || canvas.height !== o.H) { canvas.width = o.W; canvas.height = o.H; }
      g.viewport(0, 0, o.W, o.H); g.clearColor(0, 0, 0, 0); g.clearDepth(1); g.depthMask(true); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, paint); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, 256, 1, g.RGBA, g.UNSIGNED_BYTE, o.paint);
      const use = p => { g.useProgram(p.p); const u = p.u; g.uniform4f(u.uM, o.m.a, o.m.b, o.m.c, o.m.d); g.uniform1f(u.uD, o.D); g.uniform1f(u.uR, o.R); if (u.uLift) g.uniform1f(u.uLift, o.lift); g.uniform2f(u.uC, o.cx, o.H - o.cy); g.uniform2f(u.uRes, o.W, o.H); if (u.uGround) g.uniform1i(u.uGround, 0); if (u.uPaint) g.uniform1i(u.uPaint, 1); return u; };
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.disable(g.DEPTH_TEST); g.disable(g.CULL_FACE);
      let u = use(sea); g.uniform1f(u.uAir, Math.max(0.02, Math.min(0.15, Math.min(o.cx, o.cy) / o.R - 1.004))); g.bindVertexArray(nothing); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
      // each country's shadow on the sea, soft because it is three thin ones
      u = use(top); g.bindVertexArray(land); g.enable(g.CULL_FACE); g.cullFace(g.BACK);
      for (const [x, y, a] of [[0.5, -0.7, 0.085], [0.85, -1.15, 0.075], [1.25, -1.65, 0.06]]) { g.uniform3f(u.uCast, x, y, a); g.drawElements(g.TRIANGLES, M.tri.length, g.UNSIGNED_INT, 0); }
      g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.disable(g.CULL_FACE);
      use(wall); g.bindVertexArray(edge); g.drawArraysInstanced(g.TRIANGLES, 0, 6, pieces_);
      u = use(top); g.bindVertexArray(land); g.enable(g.CULL_FACE); g.uniform3f(u.uCast, 0, 0, 0); g.drawElements(g.TRIANGLES, M.tri.length, g.UNSIGNED_INT, 0);
      u = use(line); g.disable(g.CULL_FACE); g.depthMask(false); g.uniform1f(u.uW, o.line); g.uniform2f(u.uPick, o.pick ?? -1, o.near ?? -1); g.bindVertexArray(edge); g.drawArraysInstanced(g.TRIANGLES, 0, 6, pieces_);
      g.bindVertexArray(null); return true;
    }
    return { draw, canvas, pieces: pieces_, triangles: M.tri.length / 3, lose() { const x = g.getExtension("WEBGL_lose_context"); x && x.loseContext(); } };
  }

  const parts = { mesh, pieces, flat, area, lines, unit };
  if (typeof document === "undefined") globalThis.__globeGL = parts; else window.plGlobeGL = Object.assign(gl, { parts });
})();
