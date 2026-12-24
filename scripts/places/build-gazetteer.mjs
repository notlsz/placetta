#!/usr/bin/env node
// Builds Odelia's places database (public/data/places-v1.json, served at /app/data/places-v1.json) and its small eager
// part (src/geo/subdivisionCodes.ts) from three open datasets, each unpacked into a folder of its name:
//
//   npm pack all-the-cities@3.1.0 cities.json@1.1.67 iso3166-2-db@2.3.11
//   mkdir -p src/all-the-cities src/cities.json src/iso3166-2-db   (and untar each into its folder)
//   npm i --prefix src/all-the-cities/package pbf@3                 (all-the-cities reads its file with pbf)
//   node scripts/places/build-gazetteer.mjs src
//   node scripts/places/index-gazetteer.mjs                         (files it by name: places-v2.json, what readers load)
//
//   all-the-cities  GeoNames "cities1000": every place of 1,000 people or more, with its country, first-level division
//                   and population (data GeoNames, CC BY 4.0; the package MIT)
//   cities.json     GeoNames' second-level divisions by name: the US counties here (CC BY 4.0)
//   iso3166-2-db    ISO 3166-2 first-level codes for every country, with GeoNames' own code for each beside it, and
//                   names in English and Chinese (MIT)
//
// The same inputs give the same bytes. Attribution: docs/PLACES.md and the site's legal page (GeoNames, CC BY 4.0).
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const dir = process.argv[2];
if (!dir) { console.error("usage: build-gazetteer.mjs <folder with all-the-cities/, cities.json/, iso3166-2-db/>"); process.exit(2); }
const pkg = (n) => resolve(dir, n, "package");
const require = createRequire(join(pkg("all-the-cities"), "index.js"));
const cities = require(join(pkg("all-the-cities"), "index.js"));
const admin2 = JSON.parse(readFileSync(join(pkg("cities.json"), "admin2.json"), "utf8"));
const iso = JSON.parse(readFileSync(join(pkg("iso3166-2-db"), "data", "iso3166-2.json"), "utf8"));

const clean = (s) => String(s ?? "").replace(/[|;\t\n]/g, " ").replace(/\s+/g, " ").trim();
// GeoNames' first-level code to ISO 3166-2's, by country; each region as code|name|other English name|Chinese name
const byAdmin = new Map(), regions = {};
for (const cc of Object.keys(iso).sort()) {
  const rs = [...iso[cc].regions].sort((a, b) => a.iso.localeCompare(b.iso));
  for (const r of rs) byAdmin.set(`${cc}.${r.admin}`, r.iso);
  const one = (r) => { const g = clean(r.names?.geonames || r.name), e = clean(r.names?.en ?? ""); return [r.iso, g, e && e !== g ? e : "", clean(r.names?.zh ?? "")].join("|").replace(/\|+$/, ""); };
  regions[cc] = rs.map(one).join(";");
}
// Which places: every US place of 1,000 people or more (so a name that a US town goes by is known as one), and abroad
// every place of 15,000 or more, every capital and every seat of a first-level division. Population in thousands, to
// two figures.
const k = (p) => { const t = Math.max(1, Math.round(p / 1000)); const d = 10 ** Math.max(0, String(t).length - 2); return Math.round(t / d) * d; };
const byCountry = {};
for (const c of cities) {
  const keep = c.country === "US" ? c.population >= 1000 : c.population >= 15000 || c.featureCode === "PPLC" || c.featureCode === "PPLA";
  if (!keep || !c.name) continue;
  (byCountry[c.country] ??= []).push([clean(c.name), byAdmin.get(`${c.country}.${c.adminCode}`) ?? "", k(c.population)]);
}
const out = {};
for (const cc of Object.keys(byCountry).sort()) {
  const seen = new Set();
  out[cc] = byCountry[cc].sort((a, b) => b[2] - a[2] || a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]))
    .filter(r => { const key = r[0] + "|" + r[1]; if (seen.has(key)) return false; seen.add(key); return true; })
    .map(r => `${r[0]}|${r[1]}|${r[2]}`).join(";");
}
// The US counties (Louisiana's parishes, Alaska's boroughs), by state: "Los Angeles County" is the county, not the city
const counties = {};
for (const a of admin2) {
  const [cc, a1] = a.code.split(".");
  if (cc === "US" && a.name) (counties[a1] ??= []).push(clean(a.name));
}
for (const s of Object.keys(counties)) counties[s] = [...new Set(counties[s])].sort().join(";");
const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map(x => [x, o[x]]));
const data = {
  v: 1,
  sources: [
    "Place names, populations and divisions: GeoNames (https://www.geonames.org), licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Changed by Placetta: cities1000 (via all-the-cities 3.1.0) cut to US places of 1,000 people and others of 15,000 or capitals, populations rounded to thousands; US counties via cities.json 1.1.67.",
    "First-level division codes and names: ISO 3166-2 via iso3166-2-db 2.3.11 (MIT license), with GeoNames' names.",
  ],
  regions: sorted(regions), cities: out, counties: sorted(counties),
};
writeFileSync("public/data/places-v1.json", JSON.stringify(data) + "\n");
// The eager part: the first-level codes of the countries whose own code is also a US state's, so "Toronto, ON, CA" and
// "Berlin, BE, DE" read right before the database has loaded, and on a server that couldn't load it.
const US = new Set(iso.US.regions.map(r => r.iso));
// Only letter codes count: a number ("Tirana, 11, AL") is never how an address is written.
const letters = (cc) => [...new Set(iso[cc].regions.map(r => r.iso.trim()).filter(c => /^[A-Z]{2,3}$/.test(c)))].sort();
const clash = Object.keys(iso).filter(cc => cc !== "US" && US.has(cc) && letters(cc).length).sort();
writeFileSync("src/geo/subdivisionCodes.ts", `// Written by scripts/places/build-gazetteer.mjs from ISO 3166-2 (iso3166-2-db 2.3.11, MIT). Not edited by hand.
/** The ISO 3166-2 first-level codes of each country whose own code is also a US state's (Canada "CA", Germany "DE",
 *  India "IN", Colombia "CO", Morocco "MA" ...): a province's code between a city and one of these is that country. */
export const SUBDIVISION_CODES: Record<string, string> = {
${clash.map(cc => `  ${cc}: "${letters(cc).join(" ")}",`).join("\n")}
};
`);
const count = (o) => Object.values(o).reduce((s, v) => s + (v ? v.split(";").length : 0), 0);
console.log(`places: ${count(out)} cities in ${Object.keys(out).length} countries, ${count(regions)} regions, ${count(counties)} US counties; ${(JSON.stringify(data).length / 1024).toFixed(0)} KB; ${clash.length} countries share a code with a US state`);
