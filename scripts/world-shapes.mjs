/* The shape of every place on /visas and /together's globe (site/world.js): Natural Earth's 1:50m countries (public domain,
   the world-atlas package, ISC), made light enough for a phone. Each border is simplified once and shared by the two
   countries it divides, so no gap opens between them; what a globe two hands wide can't show is dropped; every place has
   a point, and the ones too small to see as a shape are drawn as a dot there.
   Where the source folds a place into another country it is taken out again (French Guiana, Guadeloupe, Martinique, Réunion
   and Mayotte from France, Svalbard from Norway, the Caribbean Netherlands from the Netherlands), because each has an entry
   rule of its own. Northern Cyprus and Somaliland are drawn with Cyprus and Somalia, and Crimea with Ukraine: the entry rules
   on /visas are those governments'.
   node scripts/world-shapes.mjs writes site/data/world.json and site/data/world-fine.json; --check exits 1 when a file isn't
   what this makes, or a place on /visas has no point. */
import { readFileSync, writeFileSync } from "node:fs";

/* Two sizes: the light one the page starts with (and finds a tapped place on), and the fine one the lit globe is cut from
   (site/globe-gl.js), fetched after it. q: steps in a degree; tol: degrees a border may move; speck: square degrees */
const SIZES = [{ file: "site/data/world.json", q: 20, tol: 0.13, speck: 0.09 }, { file: "site/data/world-fine.json", q: 50, tol: 0.042, speck: 0.01, fine: true }];
let TOL = 0;
const topo = JSON.parse(readFileSync("node_modules/world-atlas/countries-50m.json", "utf8"));
const visas = JSON.parse(readFileSync("site/data/visas.json", "utf8"));
const PLACES = [...visas.places.map((p) => p.code), ...visas.more.map((m) => m[0])];

// ISO 3166-1 numeric, as the source names its shapes, to the letters /visas uses (Macau is MAC there)
const N = Object.fromEntries(("AF004 AX248 AL008 DZ012 AS016 AD020 AO024 AI660 AQ010 AG028 AR032 AM051 AW533 AU036 AT040 AZ031 BS044 BH048 BD050 BB052 BY112 BE056 BZ084 BJ204 BM060 BT064 BO068 BA070 BW072 BR076 IO086 VG092 BN096 BG100 BF854 BI108 CV132 KH116 CM120 CA124 KY136 CF140 TD148 CL152 CN156 CO170 KM174 CK184 CR188 CI384 HR191 CU192 CW531 CY196 CZ203 CD180 DK208 DJ262 DM212 DO214 EC218 EG818 SV222 GQ226 ER232 EE233 SZ748 ET231 FK238 FO234 FJ242 FI246 FR250 PF258 TF260 GA266 GM270 GE268 DE276 GH288 GR300 GL304 GD308 GU316 GT320 GG831 GN324 GW624 GY328 HT332 HM334 HN340 HK344 HU348 IS352 IN356 ID360 IR364 IQ368 IE372 IM833 IL376 IT380 JM388 JP392 JE832 JO400 KZ398 KE404 KI296 KW414 KG417 LA418 LV428 LB422 LS426 LR430 LY434 LI438 LT440 LU442 MAC446 MG450 MW454 MY458 MV462 ML466 MT470 MH584 MR478 MU480 MX484 FM583 MD498 MC492 MN496 ME499 MS500 MA504 MZ508 MM104 NA516 NR520 NP524 NL528 NC540 NZ554 NI558 NE562 NG566 NU570 NF574 KP408 MK807 MP580 NO578 OM512 PK586 PW585 PS275 PA591 PG598 PY600 PE604 PH608 PN612 PL616 PT620 PR630 QA634 CG178 RO642 RU643 RW646 BL652 SH654 KN659 LC662 MF663 PM666 VC670 WS882 SM674 ST678 SA682 SN686 RS688 SC690 SL694 SG702 SX534 SK703 SI705 SB090 SO706 ZA710 GS239 KR410 SS728 ES724 LK144 SD729 SR740 SE752 CH756 SY760 TW158 TJ762 TZ834 TH764 TL626 TG768 TO776 TT780 TN788 TR792 TM795 TC796 UG800 UA804 AE784 GB826 US840 UY858 UZ860 VU548 VA336 VE862 VN704 VI850 WF876 EH732 YE887 ZM894 ZW716").split(" ").map((x) => [x.slice(-3), x.slice(0, -3)]));
const NAMED = { Kosovo: "XK", Somaliland: "SO", "N. Cyprus": "CY" };
// a polygon the source files under another country: [country, west, south, east, north, whose it is here]
const SPLIT = [["FR", -56, 1, -50, 7, "GF"], ["FR", -62, 15.6, -60.9, 16.8, "GP"], ["FR", -61.4, 14, -60.6, 15.1, "MQ"], ["FR", 55, -21.6, 56, -20.7, "RE"], ["FR", 44.8, -13.2, 45.5, -12.5, "YT"],
  ["NO", -10, 70.7, 40, 82, "SJ"], ["NL", -70, 11, -61, 19, "BQ"], ["RU", 32, 44, 36.7, 46.3, "UA"], ["IOT", 104, -12, 107, -9, "CX"], ["IOT", 95, -14, 98, -11, "CC"]];
// places with no shape in the source
const POINT = { GI: [-5.35, 36.14], TV: [179.2, -8.52], TK: [-171.85, -9.17], BV: [3.36, -54.42], UM: [-177.38, 28.2], CX: [105.63, -10.49], CC: [96.83, -12.17], GP: [-61.55, 16.25], MQ: [-61, 14.65], RE: [55.53, -21.12], YT: [45.15, -12.82], BQ: [-68.27, 12.18] };
// where a hand would put its finger, when the middle of the largest piece isn't it
const PIN = { AQ: [0, -85], US: [-98.5, 39.5], CA: [-106, 56], RU: [95, 61], NO: [9.5, 61.5], NZ: [172, -42], MY: [102, 4], ID: [113.9, -1.5], CL: [-71, -33], GB: [-1.8, 53], FR: [2.5, 46.6], JP: [138, 36.3], VN: [106, 16], HR: [16, 45.4], KI: [173, 1.4], FJ: [178, -17.8], AQ: [0, -85], SJ: [16, 78.7], GS: [-36.8, -54.4], TF: [69.3, -49.3], PH: [122, 14], PT: [-8, 39.6], ES: [-3.7, 40], EC: [-78.5, -1.6], IT: [12.6, 42.8] };

const { scale: [sx, sy], translate: [tx, ty] } = topo.transform;
/** A line that steps over the date line keeps counting (181, not -179), so Chukotka and Fiji stay one piece. */
const flat = (pts) => { let add = 0; return pts.map(([x, y], i) => { if (i) { const d = x - pts[i - 1][0]; if (d > 180) add -= 360; if (d < -180) add += 360; } return [x + add, y]; }); };
const raw = topo.arcs.map((arc) => { let x = 0, y = 0; return flat(arc.map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty])); });

/** Douglas and Peucker's line, measured on the ground (a degree of longitude is short near the poles). */
function thin(pts) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const go = [[0, pts.length - 1]];
  // a ring (an island) has the same first and last point: cut it at the farthest one
  if (pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) {
    let far = 0, best = -1; const k = Math.cos((pts[0][1] * Math.PI) / 180);
    for (let i = 1; i < pts.length - 1; i++) { const d = ((pts[i][0] - pts[0][0]) * k) ** 2 + (pts[i][1] - pts[0][1]) ** 2; if (d > best) { best = d; far = i; } }
    keep[far] = 1; go.length = 0; go.push([0, far], [far, pts.length - 1]);
  }
  while (go.length) {
    const [a, b] = go.pop(), [ax, ay] = pts[a], [bx, by] = pts[b], k = Math.max(0.08, Math.cos((((ay + by) / 2) * Math.PI) / 180));
    const dx = (bx - ax) * k, dy = by - ay, L = dx * dx + dy * dy; let far = -1, best = TOL * TOL;
    for (let i = a + 1; i < b; i++) {
      const px = (pts[i][0] - ax) * k, py = pts[i][1] - ay, t = L ? Math.max(0, Math.min(1, (px * dx + py * dy) / L)) : 0, d = (px - t * dx) ** 2 + (py - t * dy) ** 2;
      if (d > best) { best = d; far = i; }
    }
    if (far > 0) { keep[far] = 1; go.push([a, far], [far, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const area = (r) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]); const k = Math.cos((r.reduce((a, p) => a + p[1], 0) / r.length) * Math.PI / 180); return Math.abs(s / 2) * k; };
const middle = (r) => { let x = 0, y = 0, a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const c = r[j][0] * r[i][1] - r[i][0] * r[j][1]; a += c; x += (r[j][0] + r[i][0]) * c; y += (r[j][1] + r[i][1]) * c; } return a ? [x / (3 * a), y / (3 * a)] : r[0]; };
const points = (ring) => flat(ring.flatMap((i) => (i < 0 ? [...raw[~i]].reverse() : raw[i]).slice(0, -1)));

const polys = {};   // place -> polygons, each [outer ring, ...holes] as arc numbers
for (const g of topo.objects.countries.geometries) {
  const name = g.properties.name; let cc = NAMED[name] ?? (name === "Indian Ocean Ter." ? "IOT" : N[g.id]);
  if (!cc && name !== "Siachen Glacier") throw new Error("no place for " + g.id + " " + name);
  for (const whole of g.type === "Polygon" ? [g.arcs] : g.arcs ?? []) {
    // the source draws the pole itself as Antarctica's outer line and the coast as a hole in it: the mainland was left out as a
    // speck until 2026-12-25. The coast is the outline; it goes once round the world and closes on itself
    const poly = whole.filter((r) => points(r).some(([, y]) => Math.abs(y) < 89.5)); if (!poly.length) continue;
    const [mx, my] = middle(points(poly[0])), s = SPLIT.find(([from, w, so, e, n]) => from === cc && mx > w && mx < e && my > so && my < n);
    (polys[s ? s[5] : cc ?? "-"] ??= []).push(poly);
  }
}
let bad = 0;
for (const { file: FILE, q: Q, tol, speck: SPECK, fine } of SIZES) {
TOL = tol;
const arcs = [], at = new Map();
const use = (i) => { const k = i < 0 ? ~i : i; if (!at.has(k)) { at.set(k, arcs.length); arcs.push(thin(raw[k])); } const n = at.get(k); return i < 0 ? ~n : n; };
const shapes = {}, pins = {};
for (const [cc, list] of Object.entries(polys).sort()) {
  const sized = list.map((p) => ({ p, a: area(points(p[0])) })).sort((a, b) => b.a - a.a);
  const big = sized.filter((x, i) => x.a > SPECK || (i === 0 && x.a > SPECK / 3));
  if (big.length) shapes[cc] = big.map((x) => x.p.filter((r, i) => i === 0 || area(points(r)) > SPECK).map((r) => r.map(use)));
  if (cc !== "-") { const [x, y] = PIN[cc] ?? middle(points(sized[0].p[0])); pins[cc] = [x > 180 ? x - 360 : x < -180 ? x + 360 : x, y, Math.sqrt(sized[0].a / Math.PI)]; }
}
for (const [cc, p] of Object.entries(POINT)) pins[cc] ??= [...p, 0];
const lost = PLACES.filter((c) => !pins[c]);
if (lost.length) throw new Error("no point on the globe for " + lost.join(" "));
// each border as steps from the last point, in twentieths of a degree
const steps = arcs.map((a) => { let x = 0, y = 0; const o = []; a.forEach(([lng, lat], i) => { const X = Math.round(lng * Q), Y = Math.round(lat * Q); if (i && X === x && Y === y && i < a.length - 1) return; o.push(X - x, Y - y); x = X; y = Y; }); return o; });
const out = JSON.stringify(fine ? { q: Q, arcs: steps, shapes } : { q: Q, arcs: steps, shapes, pins: Object.fromEntries(PLACES.map((c) => [c, pins[c].map((v, i) => Math.round(v * (i === 2 ? 100 : 10)) / (i === 2 ? 100 : 10))])) }) + "\n";
if (process.argv.includes("--check")) {
  let had = ""; try { had = readFileSync(FILE, "utf8"); } catch { /* not made yet */ }
  if (had !== out) { console.error(`${FILE} is not what scripts/world-shapes.mjs makes: run npm run site:world`); bad = 1; } else console.log(`${FILE}: current, ${PLACES.length} places`);
} else { writeFileSync(FILE, out); console.log(`${FILE}: ${Object.keys(shapes).length} shapes, ${PLACES.length} places, ${steps.reduce((n, a) => n + a.length / 2, 0)} points, ${(out.length / 1024).toFixed(0)} KB`); }
}
process.exit(bad);
