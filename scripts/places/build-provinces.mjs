/* Each country's states and provinces, for the Stores map (the founder, Dec 19: "make each 50 state show clear borders in
   usa, province show in other countries like china when clicked"). A country with much to draw has a file of its own,
   public/data/admin1/<ISO>.json; a smaller one is in its first letter's (a.json holds Andorra, Aruba, Albania), because the
   host takes a number of files (docs/LESSONS.md, 2026-12-25). Fetched only when that country is opened (src/WorldMap.tsx,
   which holds the list of the ones with their own: printed here when it changes).

   From Natural Earth's admin-1 states and provinces, 1:10m (public domain, naturalearthdata.com). Changed from the
   source: each ring simplified (Douglas-Peucker, about 1/800 of the country's span (taken as 50 degrees at most), never under 0.01 degrees), points
   rounded to 0.01 degrees, rings under a few pixels dropped, each outer ring wound clockwise for d3-geo; kept per region: its ISO 3166-2 code, its English and
   Chinese names, and its outline.

   node scripts/places/build-provinces.mjs <ne_10m_admin_1_states_provinces.geojson>
   (github.com/nvkelso/natural-earth-vector, geojson/ne_10m_admin_1_states_provinces.geojson) */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const src = process.argv[2];
if (!src) { console.error("usage: node scripts/places/build-provinces.mjs <ne_10m_admin_1_states_provinces.geojson>"); process.exit(1); }
const out = "public/data/admin1";
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const d2 = (p, a, b) => {
  const [x, y] = p, [x1, y1] = a, [x2, y2] = b, dx = x2 - x1, dy = y2 - y1;
  const t = dx || dy ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy))) : 0;
  return (x - x1 - t * dx) ** 2 + (y - y1 - t * dy) ** 2;
};
function simplify(pts, tol) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]], t2 = tol * tol;
  while (stack.length) {
    const [a, b] = stack.pop(); let far = 0, at = -1;
    for (let i = a + 1; i < b; i++) { const d = d2(pts[i], pts[a], pts[b]); if (d > far) { far = d; at = i; } }
    if (far > t2) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const area = r => { let s = 0; for (let i = 0; i < r.length - 1; i++) s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(s / 2); };
const r2 = n => Math.round(n * 100) / 100;

const byCountry = new Map();
for (const f of JSON.parse(readFileSync(src, "utf8")).features) {
  const p = f.properties, cc = p.iso_a2;
  if (!/^[A-Z]{2}$/.test(cc ?? "") || !f.geometry) continue;
  (byCountry.get(cc) ?? byCountry.set(cc, []).get(cc)).push(f);
}
let files = 0, bytes = 0;
const drawn = new Map(), OWN_FILE = 30_000;   // 20,000 until 2027-01-01, when 25 of them went into their letters' files
for (const [cc, feats] of byCountry) {
  // the country's span sets how fine its lines are: a province of China and a parish of Andorra both stay legible
  let x0 = 180, x1 = -180, y0 = 90, y1 = -90;
  for (const f of feats) for (const poly of f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates) for (const [x, y] of poly[0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  // a country across the 180th meridian (the US with the Aleutians, Russia) spans the globe: its lines are set as if
  // it spanned 50 degrees at most
  const span = Math.min(50, Math.max(x1 - x0, y1 - y0)), tol = Math.max(0.01, span / 800), minArea = (span / 500) ** 2;
  const regions = [];
  for (const f of feats) {
    const p = f.properties, polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    const rings = [];
    for (const poly of polys) {
      const outer = poly[0];
      if (area(outer) < minArea) continue;
      const s = simplify(outer, tol).map(([x, y]) => [r2(x), r2(y)]);
      if (s.length < 4) continue;
      // d3-geo reads an outer ring clockwise (GeoJSON's files wind it the other way): turned round here, once
      let signed = 0; for (let i = 0; i < s.length - 1; i++) signed += s[i][0] * s[i + 1][1] - s[i + 1][0] * s[i][1];
      rings.push(signed > 0 ? s.reverse() : s);
    }
    if (!rings.length) continue;
    regions.push({ code: p.iso_3166_2 || "", en: p.name_en || p.name || "", zh: p.name_zh || "", rings });
  }
  drawn.set(cc, regions);
}
const SOURCE = { v: 1, source: "Natural Earth admin-1, 1:10m (public domain); simplified" }, small = new Map(), own = [];
const put = (name, what) => { const body = JSON.stringify({ ...SOURCE, ...what }); writeFileSync(`${out}/${name}.json`, body); files++; bytes += body.length; };
for (const [cc, regions] of [...drawn].sort(([a], [b]) => (a < b ? -1 : 1))) {
  if (JSON.stringify(regions).length >= OWN_FILE) { own.push(cc); put(cc, { regions }); continue; }
  const k = cc[0].toLowerCase(); small.set(k, { ...small.get(k), [cc]: regions });
}
for (const [k, countries] of small) put(k, { countries });
console.log(`${drawn.size} countries in ${files} files, ${(bytes / 1024).toFixed(0)} KB in all. With a file of their own (OWN_REGIONS in src/WorldMap.tsx):\n${own.join(" ")}`);
