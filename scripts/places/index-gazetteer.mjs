#!/usr/bin/env node
// The places database as readers look things up in it: public/data/places-v1.json (scripts/places/build-gazetteer.mjs)
// put on shelves by the first letters of each name as compared (placeKey, src/geo/gazetteer.ts), written to
// public/data/places-v2.json and served at /app/data/places-v2.json.
//
// Why (2026-12-24): v1 holds the names as printed, so whoever loaded it wrote all 38,000 out as compared and filed them
// before the first one could be found: 140 ms of the 2 seconds of processor time Supabase gives an instance, on every
// instance of five functions, to look up two or three names. A shelf is opened when a name on it is asked for.
//
//   node scripts/places/index-gazetteer.mjs            writes the file (the same bytes for the same v1)
//   node scripts/places/index-gazetteer.mjs --check    fails when the file isn't what v1 makes (npm run test:places)
import { build } from "esbuild";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const OUT = "public/data/places-v2.json", tmp = resolve(`.gazetteer-${process.pid}.mjs`);
await build({ entryPoints: ["src/geo/gazetteer.ts"], bundle: true, platform: "node", format: "esm", outfile: tmp, logLevel: "error" });
const { divisionKeys, placeKey, shelfOf } = await import(pathToFileURL(tmp).href).finally(() => rmSync(tmp, { force: true }));
const v1 = JSON.parse(readFileSync("public/data/places-v1.json", "utf8"));

// names on their shelf, those of one country and division together under a line that says which ("=FR|IDF"): a third
// smaller to download than a row that repeats them
const push = (m, k, v) => { const l = m.get(k); if (l) l.push(v); else m.set(k, [v]); };
const filed = (rows) => {   // [key, heading, row] onto shelves, each shelf's rows by heading, in the order they came
  const shelves = new Map();
  for (const [key, head, row] of rows) { const s = shelfOf(key); if (!shelves.has(s)) shelves.set(s, new Map()); push(shelves.get(s), head, row); }
  return Object.fromEntries([...shelves].sort(([a], [b]) => (a < b ? -1 : 1)).map(([s, m]) => [s, [...m].sort(([a], [b]) => (a < b ? -1 : 1)).map(([h, r]) => `=${h};${r.join(";")}`).join(";")]));
};

const names = new Set(), places = [];
for (const [country, rows] of Object.entries(v1.cities)) for (const row of rows.split(";")) {
  const [name, region, pop] = row.split("|"), k = placeKey(name);
  if (!k) continue;
  names.add(k);
  // the name as compared only where it isn't just the name in small letters
  places.push([k, `${country}|${region ?? ""}`, `${name}|${Number(pop) || 1}${name.toLowerCase() === k ? "" : `|${k}`}`]);
}
// a division under every name it goes by, as its place in its country's list: whoever opens the shelf reads its names there
const named = [];
for (const country of Object.keys(v1.regions)) (v1.regions[country] ? v1.regions[country].split(";") : []).forEach((row, i) => {
  for (const s of new Set(divisionKeys(row).map(shelfOf))) named.push([s, country, i]);
});
const counties = [];
for (const [state, rows] of Object.entries(v1.counties)) for (const n of rows.split(";")) { const k = placeKey(n); if (k) counties.push([k, state, k]); }

const text = JSON.stringify({ v: 2, sources: v1.sources, places: filed(places), regions: v1.regions, named: filed(named), counties: filed(counties) }) + "\n";
if (process.argv.includes("--check")) {
  let now = ""; try { now = readFileSync(OUT, "utf8"); } catch { /* not written yet */ }
  if (now !== text) { console.error(`${OUT} isn't what places-v1.json makes: run node scripts/places/index-gazetteer.mjs`); process.exit(1); }
  console.log(`${OUT} is what places-v1.json makes`);
} else {
  writeFileSync(OUT, text);
  const shelves = Object.values(JSON.parse(text).places).map((x) => x.split(";").length).sort((a, b) => b - a);
  console.log(`places by name: ${places.length} places, ${names.size} names on ${shelves.length} shelves (the longest ${shelves[0]} lines); ${(Buffer.byteLength(text) / 1024).toFixed(0)} KB`);
}
