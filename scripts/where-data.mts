/* The places the first box on the site knows (src/site/where.ts reads them): site/where.txt, built with the guides
   (`npm run guides:build`), never committed. From the open database the app reads (public/data/places-v2.json: GeoNames,
   CC BY 4.0) it keeps the towns people open shops in: American ones of 3,000 people or more, others of 100,000 or more,
   and every city written in Chinese somewhere in the app. The app itself reads all 38,000; this is a quarter of the
   weight, fetched when somebody steps into the box.

   Whose data it is on the first line, then seven parts with an empty line between them, small ones first. Only the towns are many, and they are never taken apart:
   a name is looked for in the text as it stands, so a phone reads the file in no time.
     US|United States|美国                    a country: its code and its two names
     US|TX|Texas|德州|24000                   a state or province: thousands of people in its listed towns
     los-angeles|4000|US|CA                   a city the free lists cover, by its name in site/guides/plan/index.json
     los angeles;new york city;…              names big enough to be meant when one is typed with a slip of the finger
     洛杉矶|Los Angeles|US|CA                  a town by its Chinese name
     Los Angeles|US|CA|echo park;silver lake  a city's own neighbourhoods
     =US|CA  then  Pasadena|140               a town under its state: its name, thousands of people, and the name as it is
                                              looked up where that isn't the name in small letters (Québec|530|quebec) */
import { readFileSync, writeFileSync } from "node:fs";
import { ABROAD_CITIES, allCountries } from "../src/geo/allCountries";
import { hoodCities, hoodNames } from "../src/geo/hoods";
import { losAngelesHoods, ZH_CITY } from "../src/forms/usplace";
import { simpPlace } from "../src/zhFold";
import { keyOf } from "../src/site/where";
import { NAMES, OUT, STATES_ZH } from "../src/site/whereWords";

const data = JSON.parse(readFileSync("public/data/places-v2.json", "utf8")) as { places: Record<string, string>; regions: Record<string, string> };
const plain = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[‘’ʻ`]/g, "'").trim(), cjk = (s: string) => /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(s);
type P = { n: string; pop: number; cc: string; st: string; zh?: string };
const all: P[] = [];
for (const shelf of Object.values(data.places)) { let cc = "", st = ""; for (const row of shelf.split(";")) { if (row[0] === "=") { [cc, st = ""] = row.slice(1).split("|"); continue; } const [name, pop] = row.split("|"), n = cc === "GU" || cc === "MP" ? name.replace(/ Village$/, "") : name; all.push({ n, pop: Number(pop) || 0, cc, st }); } }

// ---- Chinese (and Korean, Japanese) names, from the lists the app keeps
const byName = new Map<string, P[]>(); for (const p of all) { const k = p.cc + "|" + plain(p.n); byName.set(k, [...(byName.get(k) ?? []), p]); }
const big = (cc: string, en: string, st?: string) => (byName.get(cc + "|" + plain(en)) ?? []).filter(p => !st || p.st === st).sort((a, b) => b.pop - a.pop)[0];
const zhOf = new Map<string, P>(), others = new Set<P>(), say = (p: P | undefined, zh: string) => { if (p) { const z = simpPlace(zh); if (!zhOf.has(z)) zhOf.set(z, p); others.add(p); } };
for (const [cc, names] of Object.entries(ABROAD_CITIES)) for (const [name, en] of Object.entries(names)) { const p = big(cc, en); if (cjk(name)) say(p, name); else if (p) others.add(p); }
for (const [zh, at] of Object.entries(ZH_CITY)) { const m = /^(.+), ([A-Z]{2})$/.exec(at); if (m) say(big("US", m[1], m[2]), zh); }

// American territories: no state's, and no country's in the app's list either (src/forms/world.ts, usTerritory: the federal steps alone)
const TERRITORIES = [{ code: "PR", en: "Puerto Rico", zh: "波多黎各" }, { code: "GU", en: "Guam", zh: "关岛" }, { code: "VI", en: "US Virgin Islands", zh: "美属维尔京群岛" }, { code: "MP", en: "Northern Mariana Islands", zh: "北马里亚纳群岛" }, { code: "AS", en: "American Samoa", zh: "美属萨摩亚" }], OURS = new Set(["US", ...TERRITORIES.map(c => c.code)]);
const countries = [{ code: "US", en: "United States", zh: "美国" }, ...TERRITORIES, ...allCountries().filter(c => !OURS.has(c.code))].filter(c => !OUT.has(c.code)), codes = new Set(countries.map(c => c.code));
// a neighbourhood the database lists as a place of its own ("Koreatown", "Astoria") is its city's, but for the towns that share the name in the same state
const TOWNS_TOO = new Set(["brentwood|CA", "fairfax|CA", "mission hills|CA", "del rey|CA", "westwood|CA", "inwood|NY", "brighton|NY"]), hoods = new Map<string, Set<string>>(), city = (en: string, cc: string, st: string) => `${en}|${cc}|${st}`;
const put = (at: string, h: string) => hoods.set(at, (hoods.get(at) ?? new Set()).add(h));
for (const h of hoodNames()) for (const c of hoodCities(h)) if (codes.has(c.country)) put(city(c.city, c.country, c.state ?? ""), h);
for (const h of losAngelesHoods()) put("Los Angeles|US|CA", h);
// so are the parts the free lists name ("Brooklyn", "Queens", "Kowloon"), whose filings are the city's
type Ix = { cities: [string, string, string, string[], number[], string, string, string, string][] }; const index = JSON.parse(readFileSync("site/guides/plan/index.json", "utf8")) as Ix;
const byCountry = new Map(countries.map(c => [plain(c.en), c.code])); byCountry.set("turkiye", "TR"); const landOf = (c: Ix["cities"][number]) => { const cc = byCountry.get(plain(c[5])); if (!cc) throw new Error("where: no country for " + c[0] + " (" + c[5] + ")"); return cc; };
const listParts = new Set(index.cities.flatMap(c => c[3].filter(n => !cjk(n) && !n.includes(",") && !NAMES.has(n) && keyOf(n) !== keyOf(c[1])).map(n => `${plain(n)}|${landOf(c)}|${c[7]}`)).concat("the bronx|US|NY", "staten island|US|NY"));
const parts = new Set([...hoods].flatMap(([at, l]) => [...l].map(h => `${h}|${at.split("|").slice(1).join("|")}`))), isPart = (p: P) => (parts.has(`${plain(p.n)}|${p.cc}|${p.st}`) || listParts.has(`${plain(p.n)}|${p.cc}|${p.cc === "US" ? p.st : ""}`)) && !TOWNS_TOO.has(`${plain(p.n)}|${p.st}`);
const dropped: string[] = [], keep = all.filter(p => codes.has(p.cc) && ((OURS.has(p.cc) ? p.pop >= 3 : p.pop >= 100) || others.has(p))).filter(p => { if (isPart(p)) { dropped.push(`${p.n}, ${p.st} ${p.pop}`); return false; } return true; });
const people = new Map<string, number>(); for (const p of all) people.set(p.cc + "|" + p.st, (people.get(p.cc + "|" + p.st) ?? 0) + p.pop);

const out: string[][] = [];
out.push(countries.map(c => [c.code, c.en, simpPlace(c.zh ?? "")].join("|")));
out.push(countries.flatMap(c => (data.regions[c.code] ?? "").split(";").filter(Boolean).flatMap(row => {
  const [code, name, other, zh] = row.split("|"), pop = people.get(c.code + "|" + code) ?? 0; if (!code || (c.code !== "US" && pop < 800)) return [];
  const z = c.code === "US" ? STATES_ZH[code] ?? "" : zh && /^[\u3400-\u9fff-]+$/.test(zh) ? simpPlace(zh).replace(/(壮族|回族|维吾尔)?(特别行政区|自治区)$|(?<=..)[省市县州都府]$/, "") : "";
  const tidy = other && other.replace(/ (Province|Prefecture|Region|State|Governorate)$/i, "") !== name ? other : "";
  return [[c.code, code, name, z, pop, tidy].join("|").replace(/\|+$/, "")];
})));
// the cities the free lists cover: which country and state each is in, and how many people
const listed: P[] = [];
out.push(index.cities.map(c => {
  const cc = landOf(c);
  const names = [c[1], ...c[3]].map(n => plain(n.replace(/,.*$/, ""))), p = (c[7] ? names.map(n => big(cc, n, c[7])).find(Boolean) : names.map(n => big(cc, n)).find(Boolean)) ?? all.filter(x => x.cc === cc && names.some(n => plain(x.n).startsWith(n + " "))).sort((a, b) => b.pop - a.pop)[0];
  if (p) listed.push(p); return [c[0], c[0] === "fairfax-county" ? 1100 : p?.pop ?? 300, cc, c[7] || p?.st || ""].join("|");
}));
out.push([[...new Set(keep.filter(p => p.pop >= (p.cc === "US" ? 90 : 900) || listed.includes(p)).map(p => plain(p.n)))].join(";")]);
out.push([...zhOf].filter(([, p]) => codes.has(p.cc)).map(([z, p]) => [z, p.n, p.cc, p.st].join("|")));
out.push([...hoods].map(([k, l]) => k + "|" + [...l].join(";")));
const by = new Map<string, P[]>(); for (const p of keep) { const k = `=${p.cc}${p.st ? "|" + p.st : ""}`; by.set(k, [...(by.get(k) ?? []), p]); }
out.push([...by].sort((a, b) => (a[0] < b[0] ? -1 : 1)).flatMap(([k, l]) => [k, ...l.sort((a, b) => b.pop - a.pop || (a.n < b.n ? -1 : 1)).map(p => { const key = keyOf(p.n); return [p.n, p.pop, key === p.n.toLowerCase() ? "" : key].join("|").replace(/\|+$/, ""); })]));
const text = ("Places: GeoNames (geonames.org), CC BY 4.0. A selection, by size, with short names and Chinese names added by Placetta.\n\n" + out.map(l => l.join("\n")).join("\n\n") + "\n").replace(/İ/g, "I"); if (text.toLowerCase().length !== text.length) throw new Error("where: a name changes its length in small letters"); writeFileSync("site/where.txt", text);
if (process.argv.includes("--say")) console.log("parts of a city, not towns:", dropped.join("; "));
console.log(`where: ${keep.filter(p => p.cc === "US").length} American towns, ${keep.filter(p => p.cc !== "US").length} others, ${countries.length} countries, ${zhOf.size} Chinese names, ${Math.round(Buffer.byteLength(text) / 1024)} KB`);
