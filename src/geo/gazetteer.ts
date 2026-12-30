/* The world's places from an open database, for every reader of a place (src/forms/world.ts, worldPlaces, and the readers
   that go through it: the plan, Find licenses, the sample, the visa reader, the start line).

   Until 2026-12-09 places were read against lists typed by hand and patterns tried in order, so a place the lists
   didn't hold, or a code two places share, came out wrong one case at a time: "Toronto, ON, CA" in California, "Berlin,
   BE, DE" in Delaware and "Mumbai, IN" in Indiana; "Busan", "New Delhi" and 新北市 as US addresses; "Shreveport LA" in no
   state; "Hanoi Pho in Westminster" in London. Each fix added a name to a list (docs/LESSONS.md, 2026-12-09, "Odelia read
   places from lists typed by hand").

   This module holds what those lists were standing in for, from open data (scripts/places/build-gazetteer.mjs,
   docs/PLACES.md):
   - every country's first-level divisions by their ISO 3166-2 codes and names (iso3166-2-db, MIT);
   - every place in the world of 15,000 people or more, every capital and every seat of a division, and every US place of
     1,000 or more, each with its country, its division and its population (GeoNames, CC BY 4.0);
   - the US counties by state (GeoNames).
   It weighs the parts of an address together (what the code at the end could be, given the parts before it), instead of
   taking the first pattern that matches.

   The database (public/data/places-v2.json, about 380 KB gzipped) isn't in any bundle: Odelia's server is near its size
   limit (docs/LESSONS.md, 2026-12-09). The browser and the server load it once (preloadGazetteer); a Node script reads it
   from the repo the first time it's asked. Until it has loaded, only the small part below (SUBDIVISION_CODES) is known,
   and every reader falls back to the lists it had before.

   It comes already filed by name (scripts/places/index-gazetteer.mjs), and a shelf is opened when a name on it is asked
   for: filing all 38,000 here cost every server start 140 ms (docs/LESSONS.md, 2026-12-24). */

import { SUBDIVISION_CODES } from "./subdivisionCodes";

/** A place in the database. pop: thousands of people, to two figures. region: its ISO 3166-2 first-level code ("ON",
 *  "BE", "KA"), "" when the source gives none. */
export type GazPlace = { name: string; country: string; region: string; pop: number };
export type GazRegion = { country: string; code: string; name: string };
type Row = GazRegion & { row: string };
/** As the file holds it. places, named and counties: rows by shelf (shelfOf), under headings ("=FR|IDF", "=CN", "=NJ").
 *  places: name|pop, and the name as compared where that isn't the name in small letters; regions: each country's
 *  divisions, code|name|other|zh; named: a division's place in its country's list; counties: the name as compared. */
type Data = { v: number; sources: string[]; places: Record<string, string>; regions: Record<string, string>; named: Record<string, string>; counties: Record<string, string> };

/** Letters, digits and signs of plain English only (no accent, no ` for an apostrophe): nothing to fold. */
const PLAIN = /^[\x00-\x5f\x61-\x7f]*$/;
/** A name as places are compared: accents off, the letters that don't decompose folded, "St." and "Saint" alike. */
export const placeKey = (s: string): string => (PLAIN.test(s ?? "") ? (s ?? "") : s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i").replace(/[øØ]/g, "o").replace(/[łŁ]/g, "l")
  .replace(/ß/g, "ss").replace(/[æÆ]/g, "ae").replace(/[’‘`]/g, "'")).toLowerCase().replace(/[.]/g, " ").replace(/\s+/g, " ").trim()
  .replace(/^(st|ste|saint|sainte|san|santa)\s+/, (_m, w: string) => (w === "st" ? "saint" : w === "ste" ? "sainte" : w) + " ")
  .replace(/^(mt|mount)\s+/, "mount ").replace(/^(ft|fort)\s+/, "fort ").normalize("NFC");

/** The shelf a name as compared is on: its first two letters, or its first character in another script. */
export const shelfOf = (key: string): string => key.slice(0, key.charCodeAt(0) > 0x7f ? 1 : 2);

let DB: Data | null = null;
let version = 0;
type Shelves<T> = Map<string, Map<string, T[]>>;
let PLACES: Shelves<GazPlace> = new Map(), NAMED: Shelves<GazRegion> = new Map(), COUNTIES: Shelves<string> = new Map(), REGIONS = new Map<string, Row[]>();

/** Takes the database in (the JSON the build writes). Later calls replace it. */
export function loadGazetteer(data: Data): void {
  if (!data || data.v !== 2) throw new Error("places database: unknown version");
  DB = data; PLACES = new Map(); NAMED = new Map(); COUNTIES = new Map(); REGIONS = new Map();
  version++;
}

/** One shelf, opened the first time a name on it is asked for: its rows, read under their headings. */
function opened<T>(from: Record<string, string>, open: Shelves<T>, shelf: string, read: (row: string, under: string[], add: (key: string, value: T) => void) => void): Map<string, T[]> {
  let m = open.get(shelf);
  if (m) return m;
  const names = m = new Map<string, T[]>(), add = (k: string, v: T) => { const l = names.get(k); if (l) l.push(v); else names.set(k, [v]); };
  let under: string[] = [];
  for (const row of Object.hasOwn(from, shelf) ? from[shelf].split(";") : []) { if (row[0] === "=") under = row.slice(1).split("|"); else read(row, under, add); }
  open.set(shelf, m);
  return m;
}
const placesOn = (db: Data, shelf: string) => {
  const fresh = !PLACES.has(shelf), m = opened<GazPlace>(db.places, PLACES, shelf, (row, [country, region], add) => { const [name, pop, key] = row.split("|"); add(key ?? name.toLowerCase(), { name, country, region, pop: Number(pop) }); });
  if (fresh) for (const l of m.values()) if (l.length > 1) l.sort((a, b) => b.pop - a.pop);   // most people first
  return m;
};
const divisionsOn = (db: Data, shelf: string) => opened<GazRegion>(db.named, NAMED, shelf, (row, [country], add) => { const r = regionsOf(country)[Number(row)]; for (const k of divisionKeys(r.row)) if (shelfOf(k) === shelf) add(k, r); });
const countiesOn = (db: Data, shelf: string) => opened<string>(db.counties, COUNTIES, shelf, (key, [state], add) => add(key, state));
/** Every name a division goes by, as compared: its name, its other English name, its Chinese name, and the bare name
 *  ("Maharashtra" for "Maharashtra State", "Gyeonggi" for "Gyeonggi Province", "Île-de-France" for "Région ..."). */
export function divisionKeys(row: string): string[] {
  const [, name, other, zh] = row.split("|"), all = [...new Set([name, other, zh].filter(Boolean).map(placeKey))], whole = placeKey(name);
  const bare = whole.replace(/\s+(state|province|region|prefecture|oblast|county|district|governorate|department|territory)$/, "").replace(/^(region|state|province) (of )?/, "");
  if (bare && bare !== whole) all.push(bare);
  return all.filter(Boolean);
}
/** A country's first-level divisions. */
function regionsOf(country: string): Row[] {
  let l = REGIONS.get(country);
  if (!l) { l = DB && Object.hasOwn(DB.regions, country) && DB.regions[country] ? DB.regions[country].split(";").map(row => { const [code, name] = row.split("|"); return { country, code, name, row }; }) : []; REGIONS.set(country, l); }
  return l;
}

/** Whether the database has loaded. */
export const gazetteerLoaded = (): boolean => { nodeLoad(); return !!DB; };
/** Goes up by one each time the database loads, for a reader that keeps what it read. */
export const gazetteerVersion = (): number => version;
/** Where the database says it came from (for the credits). */
export const gazetteerSources = (): string[] => DB?.sources ?? [];

/** In Node (the tests, the scripts), the database is read from the repo the first time it's needed, so every suite reads
 *  places as production does. Not in a browser or in Deno, which load it with preloadGazetteer. */
let triedNode = false;
function nodeLoad() {
  if (DB || triedNode) return;
  triedNode = true;
  const g = globalThis as unknown as { process?: { versions?: { node?: string }; env?: Record<string, string | undefined>; cwd?: () => string; getBuiltinModule?: (m: string) => unknown }; Deno?: unknown; window?: unknown };
  if (!g.process?.versions?.node || g.Deno || g.window || !g.process.getBuiltinModule) return;
  if (g.process.env?.PLACETTA_NO_PLACES_DB === "1") return;
  try {
    const fs = g.process.getBuiltinModule("node:fs") as { readFileSync(p: string, e: string): string; existsSync(p: string): boolean };
    const file = g.process.env?.PLACETTA_PLACES_DB ?? `${g.process.cwd?.() ?? "."}/public/data/places-v2.json`;
    if (fs.existsSync(file)) loadGazetteer(JSON.parse(fs.readFileSync(file, "utf8")));
  } catch { /* the lists alone, as before */ }
}

let loading: Promise<boolean> | null = null;
/** Fetches and loads the database once (the browser: /app/data/places-v2.json; Odelia's server: the same file on the
 *  site). Resolves false, and leaves the readers on their lists, when it can't be fetched in time. */
export function preloadGazetteer(url = "/app/data/places-v2.json", ms = 8000): Promise<boolean> {
  if (gazetteerLoaded()) return Promise.resolve(true);
  if (loading) return loading;
  loading = (async () => {
    try {
      // a timer of its own, cleared when the fetch ends, so nothing is left running after it (a server's tests check that)
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), ms);
      try {
        // behind whatever the first screen still waits for: a phone's line is one, and nothing on it waits for this
        const res = await fetch(url, { signal: stop.signal, priority: "low" } as RequestInit);
        if (!res.ok) { await res.body?.cancel(); return false; }
        loadGazetteer(await res.json());
        return true;
      } finally { clearTimeout(timer); }
    } catch { return false; } finally { if (!DB) loading = null; }
  })();
  return loading;
}

/** The places a name is, most people first ("Kingston": Jamaica's, Ontario's, New York's ...). */
export const placesNamed = (name: string): GazPlace[] => { nodeLoad(); if (!DB) return []; const k = placeKey(name); return k ? placesOn(DB, shelfOf(k)).get(k) ?? [] : []; };
/** Every name the database holds, places and divisions, as compared (placeKey): what a slip of the finger is read against
 *  (src/geo/typos.ts). Empty until it has loaded. */
export const nameKeys = (): string[] => [...nameShelves()].flat();
/** The same names a shelf at a time: opening them all at once held a phone for a fifth of a second. */
export function* nameShelves(): Generator<string[]> {
  nodeLoad();
  const db = DB; if (!db) return;
  for (const s of Object.keys(db.places)) yield [...placesOn(db, s).keys()];
  for (const s of Object.keys(db.named)) yield [...divisionsOn(db, s).keys()];
}
/** The first-level divisions a name or code is ("Ontario", "Maharashtra", 安大略省), in any country. */
export const regionsNamed = (name: string): GazRegion[] => { nodeLoad(); if (!DB) return []; const k = placeKey(name); return k ? divisionsOn(DB, shelfOf(k)).get(k) ?? [] : []; };
/** The states a US county's name is in ("Los Angeles County": CA). A name without "County" isn't a county here. */
export const countyStates = (name: string): string[] => { nodeLoad(); if (!DB) return []; const k = placeKey(name); return k ? countiesOn(DB, shelfOf(k)).get(k) ?? [] : []; };

/** The countries whose own ISO 3166-1 code is also a US state's or territory's postal code. */
export const CODE_CLASH = new Set(["AL", "AR", "AS", "AZ", "CA", "CO", "DE", "GA", "GU", "ID", "IL", "IN", "KY", "LA", "MA", "MD", "ME", "MN", "MO", "MP", "MS", "MT", "NC", "NE", "PA", "PR", "SC", "SD", "TN", "VA", "VI"]);
/** Codes people write for a division that ISO has since changed or never used (India's TS, CG, UK and OD; Germany's NRW). */
const OTHER_CODES: Record<string, string[]> = { IN: ["TS", "CG", "UK", "OD", "UT"], DE: ["NRW"] };
/** Whether a code is one of a country's first-level divisions: from the database once loaded, else from the small table. */
export function isSubdivision(country: string, code: string): boolean {
  const c = code.toUpperCase();
  if ((OTHER_CODES[country] ?? []).includes(c)) return true;
  nodeLoad();
  if (DB) return regionsOf(country).some(r => r.code === c);
  return (SUBDIVISION_CODES[country] ?? "").split(" ").includes(c);
}

const US_STATES = new Set("AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" "));
const ZIP = /^\d{5}(-\d{4})?$/;
const POSTAL: Record<string, RegExp> = { CA: /^[a-z]\d[a-z]\s?\d[a-z]\d$/i, DE: /^\d{5}$/, IN: /^\d{6}$/, IL: /^\d{7}$/, MA: /^\d{5}$/, CO: /^\d{6}$/, ID: /^\d{5}$/, AR: /^[a-z]?\d{4}[a-z]{0,3}$/i, AZ: /^az\s?\d{4}$/i, LA: /^\d{5}$/, MD: /^md-?\d{4}$/i, PA: /^\d{4}$/ };

/** What a two-letter code at the end of a place means, when it is both a country's code and a US state's: "Toronto, ON,
 *  CA" (Canada), "Mumbai, IN" (India), "Berlin, BE, DE" (Germany), "Medellín, CO" (Colombia) against "San Jose, CA",
 *  "Indianapolis, IN", "Dover, DE", "Denver, CO". Each part before the code is weighed for both readings: a division of
 *  that country (by code or name), a city of that country, its postal code's shape, against a US place in that state or
 *  a ZIP code. The US reading wins a tie, and anything it can't weigh: a US address is what most places are.
 *  usPlace: the caller's own test for a US place in a state (its hand lists), added to the database's.
 *  Returns the country's code, or undefined for the US state. */
export function codeAbroad(parts: string[], usPlace: (name: string, state: string) => boolean = () => false): string | undefined {
  if (parts.length < 2) return undefined;
  const last = parts[parts.length - 1].trim();
  const m = /^([a-z]{2})\.?(?:\s+(\S.*))?$/i.exec(last);
  if (!m) return undefined;
  const code = m[1].toUpperCase(), post = (m[2] ?? "").trim();
  if (!CODE_CLASH.has(code)) return undefined;
  if (post && ZIP.test(post) && !(POSTAL[code]?.test(post) && parts.length > 2)) return undefined;
  const before = parts.slice(0, -1).map(p => p.trim()).filter(Boolean);
  let abroad = 0, us = 0;
  if (post && POSTAL[code]?.test(post) && !ZIP.test(post)) abroad += 2;
  for (let i = 0; i < before.length; i++) {
    const p = before[i], right = i === before.length - 1, up = p.toUpperCase();
    // a division's code: only right before the country's ("Toronto, ON, CA"); one that is also a US state's counts less
    // ("Panaji, GA, IN" is Goa, "Mission District, SF, CA" no division at all)
    if (right && /^[a-z]{2,3}$/i.test(p) && before.length >= 2 && isSubdivision(code, up)) abroad += US_STATES.has(up) ? 1 : 2;
    else if (regionsNamed(p).some(r => r.country === code) && !US_STATES.has(up)) abroad += 2;
    // a city of that country, or of the US state with that code: the bigger the place, the more it says
    const there = placesNamed(p).filter(x => x.country === code), here = placesNamed(p).some(x => x.country === "US" && x.region === code) || usPlace(p.toLowerCase(), code);
    if (there.length && !here) abroad += there[0].pop >= 15 ? 2 : 1;
    if (here) us += right ? 2 : 1;
  }
  return abroad > us ? code : undefined;
}

/** The town and state written with no comma between: "Shreveport LA", "Metairie LA 70001", "Columbus GA". Only a place
 *  the database has in that state; undefined otherwise. */
export function townThenCode(text: string): { town: string; state: string; at: number } | undefined {
  const m = /(?:^|[,，]\s*|\b(?:in|at|near)\s+)([a-z][a-z .'-]*?[a-z])\s+([a-z]{2})\.?(\s+\d{5}(-\d{4})?)?\s*$/i.exec(text);
  if (!m) return undefined;
  const state = m[2].toUpperCase();
  if (!US_STATES.has(state)) return undefined;
  // the longest run of words at the end of the town part that is a place in that state ("bakery in New Orleans" → New Orleans)
  const words = m[1].trim().split(/\s+/);
  for (let i = 0; i < words.length; i++) {
    const town = words.slice(i).join(" ");
    if (placesNamed(town).some(x => x.country === "US" && x.region === state)) return { town, state, at: text.toLowerCase().lastIndexOf(town.toLowerCase()) };
  }
  return undefined;
}

/** What a place standing alone abroad is, when it is not a US place by any name: "Busan", "Nagpur", "Ulsan", "Surat".
 *  Only a city of 900,000 people or more that no US place goes by, and one that is at least three times the size of any
 *  other place of that name abroad (so "Valencia", "Córdoba" or "San José" alone stays undecided). undefined otherwise. */
/** How big, in thousands of people, a city abroad must be to be read as itself with nothing else said (Ulsan, 960,000). */
export const BIG_ALONE = 900;
export function cityAbroadAlone(part: string): GazPlace | undefined {
  const l = placesNamed(part.trim());
  if (!l.length || l.some(x => x.country === "US")) return undefined;
  const [top, next] = l;
  // near a million people or more: below that, a US town too small for the database may share the name ("Riga", 740,000,
  // and Riga, New York; "Malmo"), and the lists' own tests keep such a name waiting for its country
  if (top.pop < BIG_ALONE) return undefined;
  if (next && next.country !== top.country && next.pop * 3 > top.pop) return undefined;
  return top;
}

/** What a place standing alone is for the plan, when nothing else in it says where it is: a place the database holds only
 *  abroad ("Rimini", "Innsbruck", "Kumamoto", "Riga"), or one of 200,000 people or more beside a US place of the name a
 *  fiftieth its size ("Nice", "Brisbane"). Where two countries share the name, only one three times the other's size. Until 2026-12-27 each was planned as the United
 *  States: a guesthouse in Rimini was told to get an IRS employer number, and the plan never said it hadn't read the
 *  place. A US town too small for the database may share a name (Riga, New York), but the plan it was given instead named
 *  no state either; sign-up still asks such a line for its country (src/plan/line.ts, farPlace). listed: a US town the
 *  lists typed by hand hold goes by it too. */
export function placeAbroadOnly(part: string, listed = false): GazPlace | undefined {
  const all = placesNamed(part.trim()), us = all.find(x => x.country === "US"), [top, next] = all.filter(x => x.country !== "US");
  if (!top || top.name.length < 4) return undefined;
  if ((us || listed) && !(top.pop >= 200 && us && top.pop >= us.pop * 50)) return undefined;
  if (next && next.country !== top.country && next.pop * 3 > top.pop) return undefined;
  return top;
}

/** A city with a division of its own country after it, where neither is a US place or state: "Nagpur, Maharashtra",
 *  "Ulsan, Gyeongsangnam-do", "Shenzhen, Guangdong", "Kingston, Ontario". The country and the city, or undefined. */
export function cityInRegion(city: string, region: string): { country: string; place?: GazPlace } | undefined {
  const rs = regionsNamed(region).filter(r => r.country !== "US");
  if (!rs.length || US_STATES.has(region.trim().toUpperCase()) || placesNamed(region).some(x => x.country === "US")) return undefined;
  for (const r of rs) {
    const place = placesNamed(city).find(x => x.country === r.country && (!x.region || x.region === r.code));
    if (place) return { country: r.country, place };
  }
  // a division whose name only one country has, and no US place goes by, says the country on its own
  const countries = new Set(rs.map(r => r.country));
  return countries.size === 1 && !placesNamed(city).some(x => x.country === "US") ? { country: rs[0].country } : undefined;
}

/** Whether a name is a US place in the database (any state, or the one given). */
export const usPlaceNamed = (name: string, state?: string): boolean => placesNamed(name).some(x => x.country === "US" && (!state || x.region === state));
