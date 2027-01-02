/* Where the Earth turns to on /ask (src/site/ask.ts): a latitude and a longitude for every town the site's first box knows
   (site/where.txt), and for a country or a state its capital, because that is where its office is.

   npm i --no-save all-the-cities@3 && npm run where && node scripts/ask-places.mjs
   (GeoNames, CC BY 4.0, the same list the towns' names come from). Kept in the repo, because the towns change about never:
   src/ask/at.json          capitals and the cities with ready lists, by code or by name in the plans' index
   src/ask/towns.bin        the towns of where.txt, in its order: two 16-bit numbers each, degrees times 180; 32767 is unknown. In the engine's own file, not one more
   scripts/ask-test.ts fails when towns.bin and where.txt stop counting the same towns.
   site/data/ask/earth.bin  the picture's own file, made with the demo's (demo/set): how many bytes of lights and of lines, then the lights (one a
   permission in site/data/licenses, latitude times 360 and longitude times 180), the coasts and the states' lines, and the land as a WebP. */
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
const require = createRequire(import.meta.url), all = require(process.env.CITIES || "all-the-cities");
const key = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[‘’ʻ`']/g, "").replace(/\bsaint\b/g, "st").replace(/[^a-z0-9]+/g, " ").trim(), at = c => [+c.loc.coordinates[1].toFixed(2), +c.loc.coordinates[0].toFixed(2)];
const by = new Map(); for (const c of all) for (const k of [`${key(c.name)}|${c.country}|${c.adminCode}`, `${key(c.name)}|${c.country}`]) { const had = by.get(k); if (!had || had.population < c.population) by.set(k, c); }
const text = readFileSync("site/where.txt", "utf8"), part = text.split("\n\n"), index = JSON.parse(readFileSync("site/guides/plan/index.json", "utf8"));
/* written another way there; and two that share a name with a bigger or an earlier town of the same country, so the list's first was another
   one: until 2027-01-01 a line about Washington, DC turned the planet to Washington, Utah, and Querétaro's to Chiapas */
const BY_HAND = { "washington-dc": [38.9, -77.04], queretaro: [20.59, -100.39], frankfurt: [50.11, 8.68], cologne: [50.94, 6.96], seville: [37.39, -5.99], antwerp: [51.22, 4.4], "fairfax-county": [38.85, -77.31] };
const countries = {}, states = {}, cities = {};
for (const [cc] of part[1].split("\n").map(l => l.split("|"))) { const own = all.filter(c => c.country === cc), cap = own.filter(c => c.featureCode === "PPLC").sort((a, b) => b.population - a.population)[0] ?? own.sort((a, b) => b.population - a.population)[0]; if (cap) countries[cc] = at(cap); }
for (const [cc, st] of part[2].split("\n").map(l => l.split("|"))) { const own = all.filter(c => c.country === cc && c.adminCode === st), cap = own.filter(c => /^PPL[AC]$/.test(c.featureCode)).sort((a, b) => b.population - a.population)[0]; if (cap) states[`${cc}|${st}`] = at(cap); }
const where = new Map(part[3].split("\n").map(l => l.split("|")).map(r => [r[0], r]));
for (const c of index.cities) { const [, , cc = "US", st = ""] = where.get(c[0]) ?? [], n = key(c[1].replace(/, DC$/, "")), hit = by.get(`${n}|${cc}|${c[7] || st}`) ?? by.get(`${n}|${cc}`) ?? by.get(`${n} city|${cc}`) ?? c[3].map(x => by.get(`${key(x)}|${cc}`)).find(Boolean); if (hit) cities[c[0]] = at(hit); else if (!BY_HAND[c[0]]) console.log("no place for", c[0], cc); }
Object.assign(cities, BY_HAND);
let cc = "", st = "", lost = 0; const out = []; for (const l of text.slice(text.lastIndexOf("\n\n") + 2).split("\n")) { if (!l) continue; if (l[0] === "=") { [cc, st = ""] = l.slice(1).split("|"); continue; } const n = key(l.split("|")[0]), c = by.get(`${n}|${cc}|${st}`) ?? by.get(`${n}|${cc}`); if (!c) { lost++; out.push(32767, 32767); } else { const [a, b] = at(c); out.push(Math.round(a * 180), Math.max(-32767, Math.min(32766, Math.round(b * 180)))); } }
writeFileSync("src/ask/towns.bin", Buffer.from(Int16Array.from(out).buffer)); writeFileSync("src/ask/at.json", JSON.stringify({ countries, states, cities }));
console.log(`${out.length / 2} towns (${lost} without a place), ${Object.keys(countries).length} countries, ${Object.keys(states).length} states, ${Object.keys(cities).length} cities`);
