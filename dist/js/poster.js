/* The print. One layout that fits every size, drawn to a canvas for the page and the JPG, and with a small pen that writes the same drawing as vectors for the PDF. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./rings.js")); else root.Poster = make(root.Rings); })(typeof self !== "undefined" ? self : this, function (Rings) {
  const COLORS = [
    { id: "sky", bg: "#bfe9ff", ink: "#0e2a1d", pal: {} },
    { id: "forest", bg: "#0d6b45", ink: "#fff3d6", pal: { bark: "#4a2a17", side: "#2c180c", leaf: ["#8fe79b", "#4fcb7d"] } },
    { id: "night", bg: "#16244d", ink: "#ffeab8", pal: { wood: ["#fff2cc", "#ffe8ae", "#ffdf94"], line: "#c08a3e", bark: "#e9a63a", side: "#a8691c", rim: "#ffd27a", crack: "#a86f2a", leaf: ["#8fd6ff", "#4fa9ea"] } },
    { id: "blossom", bg: "#ffc9d9", ink: "#5a1230", pal: { wood: ["#fff3ee", "#ffe6e0", "#ffd9d3"], line: "#d9647f", bark: "#8a2a4a", side: "#5a1230", rim: "#f59ab0", crack: "#b34a68", leaf: ["#ff7a9e", "#e14f79"] } },
    { id: "sun", bg: "#ffd84d", ink: "#3a2306", pal: { wood: ["#fff6de", "#ffedc2", "#ffe4a8"], line: "#c77b22", bark: "#7a4526", side: "#4f2d17", rim: "#f0ac4e" } },
    { id: "ink", bg: "#ffffff", ink: "#141414", pal: { wood: ["#ffffff", "#ffffff", "#ffffff"], line: "#141414", bark: "#141414", side: "#141414", rim: "#ffffff", crack: "#141414", leaf: ["#141414", "#4a4a4a"], hot: "#ffd84d" } }
  ];
  const IN = 1, MM = 1 / 25.4;
  const SIZES = [["8 × 10 in", 8, 10], ["11 × 14 in", 11, 14], ["16 × 20 in", 16, 20], ["18 × 24 in", 18, 24], ["24 × 36 in", 24, 36], ["A4", 210 * MM, 297 * MM], ["A3", 297 * MM, 420 * MM], ["A2", 420 * MM, 594 * MM]].map(([name, w, h]) => ({ name, w: w * IN, h: h * IN })), PHONE = { name: "phone", w: 1290, h: 2796, px: true };
  const FAM = `"National Park","PingFang SC","PingFang TC","Hiragino Sans","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC",system-ui,sans-serif`;
  const font = (w, s) => `${w} ${s}px ${FAM}`;
  /* Breaks a line at spaces, and between characters in Chinese and Japanese, keeping closing marks with the character before them. */
  function wrap(c, t, max) { const bits = t.trim().match(/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef][，。、；：！？）」』》”’…]*|[^\s\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]+|\s+/gu) || [], out = []; let l = ""; for (const b of bits) { if (l && c.measureText((l + b).trimEnd()).width > max) { out.push(l.trimEnd()); l = b.trimStart(); } else l += b; } if (l.trim()) out.push(l.trimEnd()); return out; }
  const SERIF = `"Source Serif 4","Songti SC","Noto Serif SC","Noto Serif CJK SC","PMingLiU",Georgia,serif`, serif = s => `400 ${s}px ${SERIF}`;
  /* The tree with a short text under it. The tree gives up room until the words fit, and only then do the words get smaller. */
  const LEAD = 1.46, GAP = .68;
  function layLetter(c, W, H, o) {
    const m = W * .1, room = W - 2 * m, foot = H - m * (o.phone ? 1.9 : 1) - (o.site ? W * .045 : 0), head = o.phone ? H * .25 : m * .5, f = W * .034, text = o.letter.replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim(), t = (o.title || "").trim(); let ts = W * .062, tl = [];
    if (t) for (;;) { c.font = font(800, ts); tl = wrap(c, t, room); if (tl.length <= 2 || ts < W * .036) break; ts *= .94; }
    const set = q => { c.font = serif(q); const out = []; for (const p of text.split("\n")) { if (!p.trim()) { out.push(null); continue; } out.push(...wrap(c, p, room)); } return out; }, tall = (l, q) => l.reduce((a, x) => a + q * (x === null ? GAP : LEAD), 0), under = tl.length ? tl.length * ts * 1.06 + ts * .35 : 0;
    let q, R = 0, body; const fits = () => head + 2.62 * R + W * .02 + under + tall(body, q) + f * 2.6 <= foot, tryAll = (Rs, from, to) => { for (const k of Rs) for (q = W * from; q >= W * to - 1e-6; q *= .95) { R = W * k; body = set(q); if (fits()) return true; } return false; };
    tryAll([.33, .315, .3], .06, .044) || tryAll([.34, .32, .3, .28, .26], .044, .03) || tryAll([.24, .22, .2, .18], .034, .024) || tryAll([.175], .026, .0125);
    const used = 2.62 * R + W * .02 + under + tall(body, q), spare = Math.max(0, foot - f * 2.6 - head - used), top = head + spare * .45 + 2.62 * R + W * .02;
    return { letter: true, m, f, foot, R, x: W / 2, y: head + spare * .45 + 1.42 * R, top, ts, tl, q, body, nm: (o.name || "").trim() };
  }
  /* o: { title, name, line (a dedication or a sentence), count (words such as "612 rings"), plan, color, grow, site, phone } */
  function lay(c, W, H, o) {
    if ((o.letter || "").trim()) return layLetter(c, W, H, o);
    const m = W * .085, room = W - 2 * m, tall = H / W; let s = W * .1, lines; const title = (o.title || "").trim();
    c.font = font(800, s); for (;;) { c.font = font(800, s); lines = title ? wrap(c, title, room) : []; if (s < W * .034 || (lines.length <= (s > W * .062 ? 2 : 3) && lines.every(l => c.measureText(l).width <= room))) break; s *= .94; } lines = lines.slice(0, 4);
    /* even lines, so no word is left alone at the end */
    if (lines.length > 1) { let lo = room * .4, hi = room; const k = lines.length; for (let i = 0; i < 9; i++) { const v = (lo + hi) / 2, t = wrap(c, title, v); t.length <= k && t.every(l => c.measureText(l).width <= v) ? hi = v : lo = v; } const t = wrap(c, title, hi); if (t.length === k) lines = t; }
    let f = W * .036; c.font = font(600, f); const nm = (o.name || "").trim(), gap = W * .04; while (f > W * .02 && (nm ? c.measureText(nm).width + gap : 0) + c.measureText(o.count).width > room) { f *= .95; c.font = font(600, f); }
    const say = (o.line || "").trim(); let q = W * .041, more = []; if (say) for (;;) { c.font = font(500, q); more = wrap(c, say, room); if (more.length <= 2 || q < W * .026) break; q *= .95; } more = more.slice(0, 3);
    const foot = H - m * (o.phone ? 1.9 : 1) - (o.site ? W * .045 : 0), lead = s * 1.04, extra = more.length ? more.length * q * 1.28 + q * .7 : 0, top = foot - f * 1.75 - extra - lead * lines.length, head = o.phone ? H * .27 : m * .72, A = top - head - W * .02, R = Math.min(W * (tall > 1.3 ? .405 : .385), A / 2.62), y = head + (A - 2.62 * R) / 2 + 1.42 * R;
    return { m, s, lines, f, foot, lead, top, R, x: W / 2, y, nm, q, more };
  }
  function words(c, W, H, o, L) {
    if (L.letter) { c.fillStyle = o.color.ink; c.textBaseline = "alphabetic"; c.textAlign = "left"; let y = L.top; c.font = font(800, L.ts); for (const l of L.tl) { y += L.ts * 1.06; c.fillText(l, L.m - L.ts * .03, y - L.ts * .2); } if (L.tl.length) y += L.ts * .35; c.font = serif(L.q); for (const l of L.body) { if (l === null) { y += L.q * GAP; continue; } y += L.q * LEAD; c.fillText(l, L.m, y - L.q * .4); } let f = L.f; c.font = font(600, f); while (f > W * .018 && (L.nm ? c.measureText(L.nm).width + W * .04 : 0) + c.measureText(o.count).width > W - 2 * L.m) { f *= .95; c.font = font(600, f); } if (L.nm) c.fillText(L.nm, L.m, L.foot); c.textAlign = "right"; c.fillText(o.count, W - L.m, L.foot); c.textAlign = "left"; if (o.site) { c.font = font(600, W * .024); c.globalAlpha = .75; c.fillText(o.site, L.m, H - L.m * .62); c.globalAlpha = 1; } return; }
    const ink = o.color.ink; c.fillStyle = ink; c.textBaseline = "alphabetic"; c.textAlign = "left"; c.font = font(800, L.s); L.lines.forEach((t, i) => c.fillText(t, L.m - L.s * .03, L.top + L.lead * (i + 1) - L.s * .12));
    c.font = font(500, L.q); L.more.forEach((t, i) => c.fillText(t, L.m, L.top + L.lead * L.lines.length + L.q * (1.3 + i * 1.28)));
    c.font = font(600, L.f); if (L.nm) { c.fillText(L.nm, L.m, L.foot); c.textAlign = "right"; c.fillText(o.count, W - L.m, L.foot); c.textAlign = "left"; } else c.fillText(o.count, L.m, L.foot);
    if (o.site) { c.font = font(600, W * .024); c.globalAlpha = .75; c.fillText(o.site, L.m, H - L.m * .72); c.globalAlpha = 1; }
  }
  function draw(c, W, H, o) { c.fillStyle = o.color.bg; c.fillRect(0, 0, W, H); const L = lay(c, W, H, o); Rings.draw(c, o.plan, { x: L.x, y: L.y, R: L.R, sprig: true, pal: o.color.pal, grow: o.grow, hot: o.hot, gap: 2.6 / L.R }); words(c, W, H, o, L); return L; }

  /* ---------- files ---------- */
  const MAX = 16.6e6; /* iPhones refuse a canvas bigger than this */
  const pixels = z => { if (z.px) return [z.w, z.h]; const k = Math.min(300, Math.sqrt(MAX / (z.w * z.h))); return [Math.round(z.w * k), Math.round(z.h * k), Math.round(k)]; };
  async function jpg(z, o) {
    const [w, h, dpi] = pixels(z), cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d", { alpha: false }), w, h, { ...o, phone: z.px }); const b = await new Promise(r => cv.toBlob(r, "image/jpeg", .94)); cv.width = cv.height = 1; if (!b) throw new Error("canvas"); if (!dpi) return b;
    /* tell print shops how big it is meant to be */
    const u = new Uint8Array(await b.arrayBuffer()); if (u[2] === 0xff && u[3] === 0xe0 && u[6] === 0x4a) { u[13] = 1; u[14] = u[16] = dpi >> 8; u[15] = u[17] = dpi & 255; } return new Blob([u], { type: "image/jpeg" });
  }
  /* Speaks just enough of the canvas language for rings.js, and writes PDF drawing orders. */
  function pen() {
    const out = [], n = v => String(Math.round(v * 100) / 100), rgb = h => [1, 3, 5].map(i => n(parseInt(h.slice(i, i + 2), 16) / 255)).join(" "); let p = "", at = [0, 0], st = { f: "#000000", s: "#000000", w: 1 }; const stack = [];
    return { pen: true, out, get fillStyle() { return st.f; }, set fillStyle(v) { st.f = v; }, get strokeStyle() { return st.s; }, set strokeStyle(v) { st.s = v; }, get lineWidth() { return st.w; }, set lineWidth(v) { st.w = v; }, set lineJoin(v) { out.push("1 j"); }, set lineCap(v) { out.push("1 J"); },
      save() { stack.push({ ...st }); out.push("q"); }, restore() { st = stack.pop(); out.push("Q"); }, translate(x, y) { out.push(`1 0 0 1 ${n(x)} ${n(y)} cm`); }, rotate(a) { const c = Math.cos(a).toFixed(5), s = Math.sin(a).toFixed(5); out.push(`${c} ${s} ${-s} ${c} 0 0 cm`); }, scale(a, b) { out.push(`${a} 0 0 ${b} 0 0 cm`); },
      beginPath() { p = ""; }, moveTo(x, y) { p += `${n(x)} ${n(y)} m `; at = [x, y]; }, lineTo(x, y) { p += `${n(x)} ${n(y)} l `; at = [x, y]; }, closePath() { p += "h "; },
      quadraticCurveTo(a, b, x, y) { const [u, v] = at; p += `${n(u + 2 / 3 * (a - u))} ${n(v + 2 / 3 * (b - v))} ${n(x + 2 / 3 * (a - x))} ${n(y + 2 / 3 * (b - y))} ${n(x)} ${n(y)} c `; at = [x, y]; }, bezierCurveTo(a, b, c, d, x, y) { p += `${n(a)} ${n(b)} ${n(c)} ${n(d)} ${n(x)} ${n(y)} c `; at = [x, y]; },
      fill() { out.push(`${rgb(st.f)} rg ${p}f`); }, stroke() { out.push(`${rgb(st.s)} RG ${n(st.w)} w ${p}S`); }, paint(lined) { out.push(lined ? `${rgb(st.f)} rg ${rgb(st.s)} RG ${n(st.w)} w ${p}B` : `${rgb(st.f)} rg ${p}f`); } };
  }
  async function pdf(z, o, PDFLib) {
    const W = 1000, H = W * z.h / z.w, k = z.w * 72 / W, doc = await PDFLib.PDFDocument.create(), pg = doc.addPage([z.w * 72, z.h * 72]), a = pen(), cv = document.createElement("canvas"), c = cv.getContext("2d"), L = lay(c, W, H, o);
    a.out.push(`q ${k.toFixed(6)} 0 0 ${(-k).toFixed(6)} 0 ${(z.h * 72).toFixed(3)} cm`); a.fillStyle = o.color.bg; a.beginPath(); a.moveTo(-5, -5); a.lineTo(W + 5, -5); a.lineTo(W + 5, H + 5); a.lineTo(-5, H + 5); a.closePath(); a.fill(); Rings.draw(a, o.plan, { x: L.x, y: L.y, R: L.R, sprig: true, pal: o.color.pal, gap: .26 / (L.R / W * z.w * 25.4) }); a.out.push("Q");
    pg.node.addContentStream(doc.context.register(doc.context.flateStream(a.out.join("\n"))));
    /* words are placed as a sharp picture, so every alphabet comes out right */
    const y0 = Math.max(0, L.top - (L.letter ? L.ts * .3 : L.s * .3)), hh = H - y0, q = Math.min(z.w * 300 / W, Math.sqrt(12e6 / (W * hh))); cv.width = Math.round(W * q); cv.height = Math.round(hh * q); c.setTransform(q, 0, 0, q, 0, -y0 * q); words(c, W, H, o, L); pg.drawImage(await doc.embedPng(cv.toDataURL("image/png")), { x: 0, y: 0, width: z.w * 72, height: hh * k });
    doc.setTitle(o.title || "Rings"); doc.setCreator("Count the Rings"); doc.setProducer("Count the Rings"); if (o.name) doc.setAuthor(o.name); return new Blob([await doc.save()], { type: "application/pdf" });
  }
  /* ---------- the wall ---------- */
  const box = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  /* A framed print. x, y, w, h are the picture itself. */
  function frame(c, x, y, w, h, o, k = 1) { const b = w * .034; c.save(); c.shadowColor = "rgba(90,52,20,.34)"; c.shadowBlur = w * .09 * k; c.shadowOffsetY = w * .045 * k; box(c, x - b, y - b, w + 2 * b, h + 2 * b, w * .006, "#ffffff"); c.restore(); c.fillStyle = "#e9dcc3"; c.fillRect(x - 1, y - 1, w + 2, h + 2); const t = document.createElement("canvas"); t.width = Math.round(w * k); t.height = Math.round(h * k); draw(t.getContext("2d"), t.width, t.height, o); c.drawImage(t, x, y, w, h); }
  /* A shelf with drafts, a cup and something growing. y is the top of the wood, u the size of things. */
  function shelf(c, x, y, w, u, side = 0) {
    box(c, x, y, w, u * .17, u * .05, "#c88a4c"); box(c, x, y + u * .1, w, u * .1, u * .04, "#a2662f");
    const L = x + w * .07, D = (dx, i, f) => box(c, L + dx, y - u * (.09 * (i + 1)), u * 1.24, u * .08, u * .02, f); [["#ffffff", 0], ["#fff6e2", .05], ["#ffffff", -.04], ["#ffe9bd", .03], ["#ffffff", 0]].forEach(([f, d], i) => D(d * u, i, f)); c.fillStyle = "#0d6b45"; c.fillRect(L + u * .16, y - u * .415, u * .56, u * .022);
    const M = x + w * (side ? .47 : .52); c.strokeStyle = "#e8b91f"; c.lineWidth = u * .07; c.beginPath(); c.arc(M + u * .5, y - u * .25, u * .13, -1.4, 1.4); c.stroke(); box(c, M, y - u * .48, u * .5, u * .48, [u * .04, u * .04, u * .12, u * .12], "#ffd84d"); box(c, M, y - u * .48, u * .5, u * .09, u * .04, "#e8b91f");
    const P = x + w * .84; Rings.sprig(c, P, y - u * .5, u * .86, .22); Rings.sprig(c, P - u * .03, y - u * .46, u * .62, -.9, ["#5fd98a", "#2bab63"]); c.fillStyle = "#d9674a"; c.beginPath(); c.moveTo(P - u * .29, y - u * .42); c.lineTo(P + u * .29, y - u * .42); c.lineTo(P + u * .21, y); c.lineTo(P - u * .21, y); c.closePath(); c.fill(); box(c, P - u * .33, y - u * .54, u * .66, u * .15, u * .03, "#c2553a");
  }
  return { COLORS, SIZES, PHONE, draw, jpg, pdf, pixels, wrap, font, serif, frame, shelf, box };
});
