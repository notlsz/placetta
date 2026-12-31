#!/usr/bin/env node
// The outlines /permission-ontology stands its figure on: the nation, every state, and for each state with a city in the free plan its
// counties, from the U.S. Census Bureau's cartographic boundary files as us-atlas packs them (ISC; the Census's own data is
// public domain). Run by hand when a city is added; the files it writes are committed, so no build needs the network:
//   mkdir -p /tmp/geo && cd /tmp/geo && npm i us-atlas topojson-client d3-geo && cd - && node scripts/onto-geo.mjs /tmp/geo
// Everything is Albers USA, in whole units of a 9,750 by 6,100 sheet; lines are thinned to what a screen can show.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
const at = process.argv[2]; if (!at) throw new Error("where are us-atlas, topojson-client and d3-geo? node scripts/onto-geo.mjs <folder>");
const need = createRequire(at.replace(/\/?$/, "/x.js")), topo = need("topojson-client"), { geoAlbersUsa } = await import(need.resolve("d3-geo"));
const us = JSON.parse(readFileSync(need.resolve("us-atlas/counties-albers-10m.json"), "utf8")), proj = geoAlbersUsa().scale(1300).translate([487.5, 305]);
// where each city's hall is, latitude and longitude
const CITY = { "new-york-city": [40.7128, -74.006], "los-angeles": [34.0537, -118.2428], houston: [29.7604, -95.3698], "san-francisco": [37.7793, -122.4193], "san-jose": [37.3382, -121.8863], chicago: [41.8781, -87.6298], seattle: [47.6062, -122.3321], boston: [42.3601, -71.0589],
  miami: [25.7743, -80.1937], dallas: [32.7767, -96.797], austin: [30.2672, -97.7431], "washington-dc": [38.9072, -77.0369], atlanta: [33.749, -84.388], philadelphia: [39.9526, -75.1652], "las-vegas": [36.1716, -115.1391], "san-antonio": [29.4252, -98.4946], tampa: [27.9506, -82.4572], "san-diego": [32.7157, -117.1611],
  irvine: [33.6846, -117.8265], orlando: [28.5384, -81.3789], "fort-worth": [32.7555, -97.3308], phoenix: [33.4484, -112.074], oakland: [37.8044, -122.2712], sacramento: [38.5816, -121.4944], portland: [45.5152, -122.6784], plano: [33.0198, -96.6989], arlington: [38.8816, -77.091], "fairfax-county": [38.8462, -77.3064], edison: [40.5187, -74.4121],
  "jersey-city": [40.7178, -74.0431], denver: [39.7392, -104.9903], minneapolis: [44.9778, -93.265], columbus: [39.9612, -82.9988], fremont: [37.5485, -121.9886], cupertino: [37.323, -122.0322], milpitas: [37.4323, -121.8996], "daly-city": [37.6879, -122.4702], "palo-alto": [37.4419, -122.143], arcadia: [34.1397, -118.0353], alhambra: [34.0953, -118.127],
  torrance: [33.8358, -118.3406], glendale: [34.1425, -118.2551], "san-gabriel": [34.0961, -118.1058], "san-mateo": [37.563, -122.3255], "fort-lee": [40.8509, -73.9701], "sugar-land": [29.6197, -95.6349], duluth: [34.0029, -84.1446], henderson: [36.0395, -114.9817], bellevue: [47.6101, -122.2015], quincy: [42.2529, -71.0023], rockville: [39.084, -77.1528],
  detroit: [42.3314, -83.0458], charlotte: [35.2271, -80.8431], nashville: [36.1627, -86.7816], "salt-lake-city": [40.7608, -111.891] };
const FIPS = { AZ: "04", CA: "06", CO: "08", DC: "11", FL: "12", GA: "13", IL: "17", MA: "25", MD: "24", MI: "26", MN: "27", NC: "37", NJ: "34", NV: "32", NY: "36", OH: "39", OR: "41", PA: "42", TN: "47", TX: "48", UT: "49", VA: "51", WA: "53" }, ST = Object.fromEntries(Object.entries(FIPS).map(([a, b]) => [b, a]));

/** Douglas and Peucker's thinning: a point stays when leaving it out would move the line by more than e. */
const thin = (p, e) => { if (p.length < 3) return p; let far = 0, k = 0; const [a, b] = [p[0], p[p.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy); for (let i = 1; i < p.length - 1; i++) { const d = n ? Math.abs(dy * p[i][0] - dx * p[i][1] + b[0] * a[1] - b[1] * a[0]) / n : Math.hypot(p[i][0] - a[0], p[i][1] - a[1]); if (d > far) { far = d; k = i; } } return far > e ? [...thin(p.slice(0, k + 1), e).slice(0, -1), ...thin(p.slice(k), e)] : [a, b]; };
const area = (r) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return Math.abs(s / 2); };
/** Closed rings of a shape, the big ones, thinned, as flat whole numbers. */
const rings = (g, e, min, k = 1) => { const all = (g.type === "Polygon" ? [g.coordinates] : g.coordinates).map((p) => p[0]), big = Math.max(...all.map(area)); return all.filter((r) => area(r) >= big * min).sort((a, b) => area(b) - area(a)).map((r) => { const h = r.length >> 1; return [...thin(r.slice(0, h + 1), e), ...thin(r.slice(h), e).slice(1)].slice(0, -1).flatMap(([x, y]) => [Math.round(x * 10 * k) / k, Math.round(y * 10 * k) / k]); }).filter((r) => r.length >= 6); };
const lines = (m, e) => m.coordinates.map((l) => thin(l, e).flatMap(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]));
const inside = ([x, y], g) => (g.type === "Polygon" ? [g.coordinates] : g.coordinates).some((p) => { let c = false; const r = p[0]; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; });

const { counties, states } = us.objects, feat = (o) => topo.feature(us, o), allC = feat(counties).features, allS = feat(states).features;
// Alaska, Hawaii and the islands stand in insets on this sheet; the figure has the lower forty-eight and the District, as one land
const low = (id) => +id < 57 && id !== "02" && id !== "15";
const land = topo.merge(us, states.geometries.filter((g) => low(g.id)));
const out = { nation: rings(land, 0.9, 0.0008), lines: lines(topo.mesh(us, { type: "GeometryCollection", geometries: states.geometries.filter((g) => low(g.id)) }, (a, b) => a !== b), 0.9), states: {}, cities: {} };
const byState = {};
for (const [slug, [lat, lon]] of Object.entries(CITY)) {
  const p = proj([lon, lat]); let c = allC.find((f) => inside(p, f.geometry)); if (!c) { const d = (f) => Math.min(...(f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).flatMap((q) => q[0]).map(([x, y]) => Math.hypot(x - p[0], y - p[1]))); c = allC.filter((f) => low(f.id.slice(0, 2))).sort((a, b) => d(a) - d(b))[0]; }
  const st = ST[c.id.slice(0, 2)]; (byState[st] ??= new Set()).add(c.id);
  out.cities[slug] = [st, c.id, c.properties.name, Math.round(p[0] * 100) / 10, Math.round(p[1] * 100) / 10, lat, lon]; console.log(slug, st, c.properties.name);
}
/** A county is drawn as large as its state, so a small one (San Francisco, Manhattan) keeps finer lines and a tenth of a unit. */
const ofCounty = (g) => { const big = Math.sqrt(Math.max(...(g.type === "Polygon" ? [g.coordinates] : g.coordinates).map((p) => area(p[0])))); return rings(g, Math.min(0.05, big * 0.005), 0.03, big < 8 ? 10 : 1); };
for (const st of Object.keys(byState)) {
  const f = allS.find((s) => s.id === FIPS[st]); out.states[st] = rings(f.geometry, 0.9, 0.004);
  const own = counties.geometries.filter((g) => g.id.startsWith(FIPS[st])), fine = rings(f.geometry, st === "DC" ? 0.02 : 0.18, 0.002);
  (out.in ??= {})[st] = { state: fine, lines: lines(topo.mesh(us, { type: "GeometryCollection", geometries: own }, (a, b) => a !== b), 0.35), counties: Object.fromEntries([...byState[st]].map((id) => [id, ofCounty(allC.find((x) => x.id === id).geometry)])) };   // one file for all: the host takes 20,000 (test:host)
}
writeFileSync("site/data/jurisdictions/us.json", JSON.stringify(out));
