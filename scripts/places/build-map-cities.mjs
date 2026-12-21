/* The map's cities (public/data/map-cities-v1.json): every place in the world of 40,000 people or more, and every
   capital and first-level seat, with where it is, so a tap or a drop anywhere on the Stores map lands on a named city
   (src/WorldMap.tsx). Built from GeoNames' cities15000 (CC BY 4.0, docs/PLACES.md). Changed from the source: only the
   name, the country, the US state (for "Austin, TX"), the point to two decimals, the population in thousands and the
   time zone (as an index into `zones`) kept.

   node scripts/places/build-map-cities.mjs <path to cities15000.txt>   (download.geonames.org/export/dump/cities15000.zip) */
import { readFileSync, writeFileSync } from "node:fs";

const src = process.argv[2];
if (!src) { console.error("usage: node scripts/places/build-map-cities.mjs <cities15000.txt>"); process.exit(1); }
const rows = [], zones = [], zoneAt = new Map();
const zoneOf = z => { if (!zoneAt.has(z)) { zoneAt.set(z, zones.length); zones.push(z); } return zoneAt.get(z); };
for (const line of readFileSync(src, "utf8").split("\n")) {
  const f = line.split("\t");
  if (f.length < 15) continue;
  const [name, lat, lng, code, cc, admin1, pop, tz] = [f[1], +f[4], +f[5], f[7], f[8], f[10], +(f[14] || 0), f[17]];
  if (pop < 40000 && code !== "PPLC" && code !== "PPLA") continue;
  // name, country, US state ("" elsewhere), latitude, longitude, thousands of people, time zone (index into zones)
  rows.push([name, cc, cc === "US" ? admin1 : "", Math.round(lat * 100) / 100, Math.round(lng * 100) / 100, Math.max(1, Math.round(pop / 1000)), tz ? zoneOf(tz) : -1]);
}
rows.sort((a, b) => b[5] - a[5] || a[0].localeCompare(b[0]));
const out = { v: 1, sources: ["GeoNames cities15000 (geonames.org), CC BY 4.0: places of 40,000 people or more, capitals and first-level seats; kept: name, country, US state, point to two decimals, thousands of people, time zone"], zones, cities: rows };
writeFileSync("public/data/map-cities-v1.json", JSON.stringify(out));
console.log(`${rows.length} cities, ${(JSON.stringify(out).length / 1024).toFixed(0)} KB`);
