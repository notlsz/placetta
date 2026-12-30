#!/usr/bin/env node
/* One company's logo file as one shape in one ink, put into site/logos/companies.svg (the walls on /customers and /partners).

     node scripts/art/logos/ink.cjs <id> <file.svg> [more files, set side by side] [--below <y>] [--only <hex>] [--half <hex>] [--gap 24] [--size 1]

   Every drawn shape of the file is read out of a browser, so classes, <use>, transforms and gradients are what they are on screen. White
   shapes are cut out of what lies under them, the rest become one path in the page's own ink, 100 units high with 1.5 to spare on every side.
     --below y     leaves out what starts below y in the file's own units (a tagline)
     --only hex    keeps the shapes in this colour alone (a word beside a painting)
     --half hex    draws the shapes in this colour at half ink (a lit side)
     --size n      1.1 is a tenth larger than the rule gives
   It prints the row for COMPANIES in scripts/seo/companies.mjs, with the width that gives the mark the wall's weight. Then: its row in
   docs/BRAND-LOGOS.md, npm run seo, npm run test:logos, npm run test:seo, and look at the wall. Setup is in the README beside this file. */
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "../../..");
const { chromium } = require(process.env.PLAYWRIGHT_CORE || path.join(ROOT, "worker/filer/node_modules/playwright-core")), paper = require("paper-jsdom"), svgpath = require("svgpath"), { optimize } = require("svgo");
const argv = process.argv.slice(2), opt = {}; for (let i = 0; i < argv.length;) if (argv[i].startsWith("--")) { opt[argv[i].slice(2)] = argv[i + 1]; argv.splice(i, 2); } else i++;
const [id, ...files] = argv; if (!id || !files.length) { console.error("node ink.cjs <id> <file.svg>"); process.exit(2); }
const hex = c => { const m = /rgba?\((\d+), (\d+), (\d+)/.exec(c || ""); return m ? "#" + m.slice(1, 4).map(n => (+n).toString(16).padStart(2, "0")).join("") : ""; }, white = c => /^#f[b-f]f[b-f]f[b-f]$/.test(hex(c));

/** Every shape as a path in the drawing's own units, with its paint. Runs in the page. */
const shapesOf = () => {
  const svg = document.querySelector("svg"), root = svg.getScreenCTM().inverse(), N = "http://www.w3.org/2000/svg", out = [];
  for (let k = 0; k < 3; k++) for (const u of [...svg.querySelectorAll("use")]) { if (u.closest("defs,clipPath,mask,symbol")) continue; const t = document.querySelector(u.getAttribute("href") || u.getAttribute("xlink:href")); if (!t) { u.remove(); continue; } const g = document.createElementNS(N, "g"), c = t.cloneNode(true); c.removeAttribute("id"); g.setAttribute("transform", `${u.getAttribute("transform") || ""} translate(${+u.getAttribute("x") || 0} ${+u.getAttribute("y") || 0})`); if (u.getAttribute("fill")) g.setAttribute("fill", u.getAttribute("fill")); if (c.nodeName === "symbol") while (c.firstChild) g.append(c.firstChild); else g.append(c); u.replaceWith(g); }
  const n = (e, a) => (e[a] && e[a].baseVal ? e[a].baseVal.value : 0);
  for (const e of svg.querySelectorAll("path,rect,circle,ellipse,polygon,polyline")) {
    if (e.closest("defs,clipPath,mask,symbol,pattern,marker")) continue; const s = getComputedStyle(e); let seen = +s.opacity * +s.fillOpacity; for (let q = e; q && q !== svg.parentElement; q = q.parentElement) { const c = getComputedStyle(q); if (c.display === "none" || c.visibility === "hidden") seen = 0; if (q !== e) seen *= +c.opacity; }
    if (seen < .02 || s.fill === "none") continue; let d = ""; const t = e.nodeName;
    if (t === "path") d = e.getAttribute("d") || "";
    else if (t === "rect") { const x = n(e, "x"), y = n(e, "y"), w = n(e, "width"), h = n(e, "height"), rx = Math.min(n(e, "rx") || n(e, "ry"), w / 2), ry = Math.min(n(e, "ry") || rx, h / 2); d = rx ? `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z` : `M${x} ${y}H${x + w}V${y + h}H${x}Z`; }
    else if (t === "circle" || t === "ellipse") { const cx = n(e, "cx"), cy = n(e, "cy"), rx = t === "circle" ? n(e, "r") : n(e, "rx"), ry = t === "circle" ? rx : n(e, "ry"); d = `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}Z`; }
    else d = "M" + [...e.points].map(q => q.x + " " + q.y).join("L") + "Z";
    const m = root.multiply(e.getScreenCTM()); if (d.length > 3) out.push({ d, m: [m.a, m.b, m.c, m.d, m.e, m.f], fill: s.fill, rule: s.fillRule });
  }
  return out;
};
/** One file as layers of ink: [{ t: how much ink, rule, d }], 100 high. */
const inkOf = shapes => {
  let S = shapes; if (opt.only) S = S.filter(s => hex(s.fill) === opt.only.toLowerCase()); if (!S.length) throw new Error("nothing is drawn in it");
  const all = S.every(s => white(s.fill)), cut = s => !all && white(s.fill), tone = s => (opt.half && hex(s.fill) === opt.half.toLowerCase() ? .5 : 1), L = [], P = (d, rule) => new paper.CompoundPath({ pathData: d, fillRule: rule, insert: false });
  const abs = s => { const d = svgpath(s.d).matrix(s.m).abs().toString(); if (!opt.below) return d; const q = P(d, s.rule); for (const c of [...q.children]) if (c.bounds.top > +opt.below) c.remove(); return q.pathData; };
  if (!S.some(cut)) for (const s of S) { const d = abs(s), l = L.find(q => q.t === tone(s) && q.rule === s.rule); if (!d) continue; if (l) l.d += d; else L.push({ t: tone(s), rule: s.rule, d }); }
  else { const T = new Map(); for (const s of S) { const q = P(abs(s), s.rule); q.closed = true; if (cut(s)) { for (const [t, a] of T) T.set(t, a.subtract(q, { insert: false })); } else T.set(tone(s), T.has(tone(s)) ? T.get(tone(s)).unite(q, { insert: false }) : q.unite(undefined, { insert: false })); } for (const [t, a] of T) L.push({ t, rule: "evenodd", d: a.pathData }); }
  const b = L.map(l => P(l.d, l.rule).bounds).reduce((a, c) => a.unite(c)), z = 100 / b.height; return { w: b.width * z, L: L.map(l => ({ ...l, d: svgpath(l.d).translate(-b.x, -b.y).scale(z).round(2).toString() })), area: L.reduce((a, l) => a + Math.abs(P(l.d, l.rule).area) * z * z * l.t, 0) };
};
(async () => {
  paper.setup(new paper.Size(10, 10)); const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), p = await b.newPage(), M = 1.5, H = 100 + 2 * M; let x = 0, area = 0; const L = [];
  for (const [i, f] of files.entries()) { const src = fs.readFileSync(f, "utf8").replace(/<\?xml[\s\S]*?\?>|<!DOCTYPE[^>]*>|<script[\s\S]*?<\/script>/g, ""); await p.setContent('<!doctype html><body style="margin:0;color:#000">' + src); const o = inkOf(await p.evaluate(shapesOf)); for (const l of o.L) L.push({ ...l, d: svgpath(l.d).translate(x + M, M).toString() }); x += o.w + (i < files.length - 1 ? +(opt.gap || 24) : 0); area += o.area; }
  await b.close(); const W = +(x + 2 * M).toFixed(1), one = []; for (const l of L) { const q = one.find(o => o.t === l.t && o.rule === l.rule); if (q) q.d += l.d; else one.push(l); }
  const paths = one.map(l => { const o = optimize(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="${l.rule}" d="${l.d}"/></svg>`, { multipass: true, plugins: [{ name: "convertPathData", params: { floatPrecision: 1, transformPrecision: 5, makeArcs: false } }] }).data; return `<path${l.rule === "evenodd" ? ' fill-rule="evenodd"' : ""}${l.t < 1 ? ` opacity="${l.t}"` : ""} d="${/ d="([^"]+)"/.exec(o)[1]}"/>`; }).join("");
  const file = path.join(ROOT, "site/logos/companies.svg"), symbol = `<symbol id="${id}" viewBox="0 0 ${W} ${H}">${paths}</symbol>`, old = fs.readFileSync(file, "utf8"), was = new RegExp(`<symbol id="${id}" [\\s\\S]*?</symbol>`); fs.writeFileSync(file, was.test(old) ? old.replace(was, () => symbol) : old.replace("</svg>", () => "\n" + symbol + "</svg>"));
  // the same weight at a glance: the longer the name the lower it stands, the more solid the mark the smaller
  const a = W / H, full = Math.min(1, area / (W * 100)); let h = Math.min(42, 25.5 * Math.pow(a / 4, -.5) * Math.pow(Math.max(.2, full) / .36, -.14) * +(opt.size || 1)); if (h * a > 122) h = 122 / a;
  console.log(`["${id}", "its name", "its kind", ${W}, ${(h * a).toFixed(1)}, "#its colour"],`);
})();
