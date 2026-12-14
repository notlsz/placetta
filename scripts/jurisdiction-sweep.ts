/* npm run test:jurisdictions: every place Placetta can read, times every kind of business, through the one resolver
   every Find licenses surface lists (src/plan/find.ts: the sample, the signed-in search and Odelia's show_licenses),
   held to the properties a wrong-jurisdiction answer breaks.

   Why (Dec 5): the founder's QA report found Find licenses giving one US template for every place on earth, a money
   transfer business with no money licence, and counts that didn't match the list. Fixing those surfaces showed the same
   kind of fault underneath, found by this sweep the first time it ran: "San José, Costa Rica" planned as California,
   "London, Ontario" as England, Nebraska's and Delaware's sales tax permit listed twice (once from the library, once as
   "We'll confirm"), Macau said to have no local permits over its own Municipal Affairs Bureau's. Each property below is
   checked for every place and kind, so a new city, state, country or form is checked the day it lands; the 24/7 watch
   (.github/workflows/jurisdiction-watch.yml) runs it every hour and opens an issue when one breaks.

   Properties, for every place and kind:
     P1 country   a place that names a country is read as that country; a city of the same name elsewhere never wins
     P2 foreign   every library row is filed where the place is and priced in its currency; abroad, no row names a US
                  agency (the IRS, a Secretary of State, "your state")
     P3 twice     a row that names who to ask never stands beside a library row for the same step
     P4 counts    Odelia's sentence counts what the list shows; a row it says is from an agency's own page has that page
                  and its quote; a row that names who to ask states no fee and no quote
     P5 currency  every fee shown is in the place's own currency
     P6 local     "X's own local permits aren't in the library" only where no local row from the library is listed;
                  a territory that is its own city (Hong Kong, Macau, Singapore) is never said to lack them
     P7 floor     a bar lists an alcohol licence, a money transfer business a money licence, a food place a food permit
                  (from the library, or naming who to ask)
   P1 is also checked across every city the library knows against every country's name ("Valencia, Venezuela").
   R    the release set (scripts/eval/release-set.json): thirty questions from the QA report, each with the rows it must
        list, must never show, and must list once
   S    one resolver: the sample, the signed-in search and Odelia's show_licenses each list licensesFor's rows and
        none keeps a list of its own
   P8   coverage (--baseline, the hourly watch): no place and kind lists fewer rows from an official page than the last
        recorded run (scripts/eval/jurisdiction-baseline.json, --write-baseline): a quote that aged out or a form that
        left shows here before a person sees the row turn into "We'll confirm"

   Options: --only <text>  places containing this text   --json <file>  write the failures for the watch (or SWEEP_JSON)
            --quick  one place per country and state; the default is every place   --today <YYYY-MM-DD>  the plans' day
            --baseline  check P8   --write-baseline  record today's coverage
            --removed  check P8 with the plans made for the day the baseline was recorded, so no quote has aged since:
                       what fails is a change that took rows out and didn't lower its own counts. `npm run
                       test:jurisdictions` runs it after the sweep, so CI stops that change before the hourly watch
                       opens its issue on main (docs/LESSONS.md, 2026-12-09, twice in one day) */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import RELEASE from "./eval/release-set.json";
import { licensesFor, foundSay } from "../src/plan/find";
import { CITIES, COUNTRIES, worldPlaces } from "../src/forms/world";
import { FORMS, placesOf, placeInfo } from "../src/forms/registry";
import { allCountries } from "../src/geo/allCountries";
import { US_STATE } from "../src/geo/places";
import { money } from "../src/time";
import { exitWhenWritten } from "./exit-when-written.mjs";

const args = process.argv.slice(2);
const opt = (k: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const only = opt("--only")?.toLowerCase(), jsonOut = opt("--json") ?? process.env.SWEEP_JSON, quick = args.includes("--quick");
// the day the plans are made for: today, so a quote that has aged past its 90 days shows as it would to a person
const BASELINE = "scripts/eval/jurisdiction-baseline.json";
const removed = args.includes("--removed");
const baseline = args.includes("--baseline") || removed, writeBaseline = args.includes("--write-baseline");
const recorded = removed && existsSync(BASELINE) ? (JSON.parse(readFileSync(BASELINE, "utf8")) as { day?: string }).day : undefined;
const today = opt("--today") ?? recorded ?? new Date().toISOString().slice(0, 10);

/** Each state's capital: a real place in every state, so a state the city list doesn't reach is still checked. */
const CAPITALS: Record<string, string> = { AL: "Montgomery", AK: "Juneau", AZ: "Phoenix", AR: "Little Rock", CA: "Sacramento", CO: "Denver", CT: "Hartford", DE: "Dover", DC: "Washington", FL: "Tallahassee",
  GA: "Atlanta", HI: "Honolulu", ID: "Boise", IL: "Springfield", IN: "Indianapolis", IA: "Des Moines", KS: "Topeka", KY: "Frankfort", LA: "Baton Rouge", ME: "Augusta", MD: "Annapolis", MA: "Boston",
  MI: "Lansing", MN: "Saint Paul", MS: "Jackson", MO: "Jefferson City", MT: "Helena", NE: "Lincoln", NV: "Carson City", NH: "Concord", NJ: "Trenton", NM: "Santa Fe", NY: "Albany", NC: "Raleigh",
  ND: "Bismarck", OH: "Columbus", OK: "Oklahoma City", OR: "Salem", PA: "Harrisburg", RI: "Providence", SC: "Columbia", SD: "Pierre", TN: "Nashville", TX: "Austin", UT: "Salt Lake City", VT: "Montpelier",
  VA: "Richmond", WA: "Olympia", WV: "Charleston", WI: "Madison", WY: "Cheyenne" };

/** A food place's floor: its food permit, or the city's own licence for the premises where that is how food places
 *  are licensed (Riyadh's Balady licence, Doha's municipal trade licence). */
const FOOD_FLOOR = /food|health|restaurant|hygiene|catering|victual|mobile|municipal licen|trade licen|餐|食/i;
/** The kinds of business the QA report and the library's segments cover, with what each must list (P7). */
const KINDS: { what: string; floor?: RegExp; floorName?: string }[] = [
  { what: "Restaurant", floor: FOOD_FLOOR, floorName: "a food permit" },
  { what: "Milk tea shop", floor: FOOD_FLOOR, floorName: "a food permit" },
  { what: "Bar", floor: /alcohol|liquor|licen[cs]ing (board|authority|act)|premises licen|酒/i, floorName: "an alcohol licence" },
  { what: "Retail shop" }, { what: "Hair salon" }, { what: "Online seller" }, { what: "Warehouse" },
  { what: "Money transfer business", floor: /money|remit|transmi|\bMSB\b|financial regulator|金钱|汇款|匯款/i, floorName: "a money licence" },
  { what: "Food truck", floor: FOOD_FLOOR, floorName: "a food permit" },
  { what: "Bakery", floor: FOOD_FLOOR, floorName: "a food permit" },
  // written with its accent, as most people do: until Dec 5 a "Café" was a retail shop with no food steps
  { what: "Café", floor: FOOD_FLOOR, floorName: "a food permit" },
];

type Place = { where: string; country: string; why: string };
const places: Place[] = [];
const iso = (c?: string) => (c === "MO" ? "MAC" : c);
const nameOf = (code: string) => COUNTRIES.find(c => c.code === code)?.en ?? allCountries().find(c => iso(c.code) === code)?.en ?? code;
for (const c of CITIES) {
  if (c.country === "US") { if (c.state && /^[A-Z]{2}$/.test(c.state)) places.push({ where: `${c.en}, ${c.state}`, country: "US", why: "city" }); continue; }
  places.push({ where: `${c.en}, ${nameOf(c.country)}`, country: c.country, why: "city" });
}
for (const [code, capital] of Object.entries(CAPITALS)) places.push({ where: `${capital}, ${code}`, country: "US", why: "capital" });
for (const c of allCountries()) places.push({ where: c.code === "GE" ? "Tbilisi, Georgia" : `Old Town, ${c.en}`, country: iso(c.code)!, why: "country" });
// the places the QA report and the sweep's first run caught
for (const [where, country] of [["Macau", "MAC"], ["澳門", "MAC"], ["Fremont, NE", "US"], ["San José, Costa Rica", "CR"], ["Valencia, Venezuela", "VE"], ["London, Ontario", "CA"], ["Hamilton, ON", "CA"],
  ["Victoria, BC", "CA"], ["Newcastle, New South Wales", "AU"], ["Santiago, Dominican Republic", "DO"], ["Ontario, CA", "US"], ["Paris, TX", "US"], ["Hong Kong, China", "HK"], ["Macau, China", "MAC"]] as [string, string][])
  places.push({ where, country, why: "trap" });

const seen = new Set<string>();
let todo = places.filter(p => { if (seen.has(p.where)) return false; seen.add(p.where); return !only || p.where.toLowerCase().includes(only); });
if (quick) { const one = new Set<string>(); todo = todo.filter(p => { const k = p.why === "trap" ? p.where : p.country + (p.country === "US" ? p.where.split(", ").pop() : ""); if (one.has(k)) return false; one.add(k); return true; }); }

type Failure = { property: string; place: string; kind?: string; detail: string };
const failures: Failure[] = [];
const fail = (property: string, place: string, detail: string, kind?: string) => failures.push({ property, place, ...(kind ? { kind } : {}), detail });

// P1 across every city and every country's name: "Valencia, Venezuela" is Venezuela, "London, Ontario" Canada
if (!only && !quick) {
  const names = allCountries().filter(c => c.code !== "GE").map(c => [c.en, iso(c.code)!] as const);
  for (const city of CITIES.filter(c => !c.en.includes(","))) for (const [k, code] of names) {
    // the city's own country named beside it reads as the city; a region beside its country (Hong Kong, China) is the region
    const want = city.country === code || (code === "CN" && ["HK", "MAC", "TW"].includes(city.country)) ? city.country : code;
    const got = iso(worldPlaces(`${city.en}, ${k}`).country?.code);
    if (got !== want) fail("P1 country", `${city.en}, ${k}`, `read as ${got ?? "nothing"}, it is ${want}`);
  }
}

const STOP = new Set(["the", "a", "an", "of", "for", "and", "or", "to", "with", "in", "on", "at", "by", "from", "your", "its", "it", "any", "this", "that", "once", "each", "where", "needs", "permit", "permits", "license", "licence",
  "licenses", "licences", "registration", "application", "form", "certificate", "local", "state", "city", "county", "national", "federal", "new", "business", "use", "account", "number"]);
const words = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter(w => w.length > 2);
/** A row's own words: no stop words, and none of the place's (two rows that both say "South Dakota" are not one step). */
// a retail, seller's or vendor's licence is a sales tax licence in other words: Rhode Island's "retail sales permit" and
// South Carolina's "retail license" are each state's sales tax registration (until Dec 9 each stood beside "Sales tax
// permit: We'll confirm with" the same Department, and one shared word was too few to see it)
const SALES = /^(?:retail|retailers?|sellers?|vendors?)$/;
const core = (s: string, place: Set<string>) => words(s.replace(/:\s*We'll confirm with .*$/, "")).filter(w => !STOP.has(w) && !place.has(w)).map(w => SALES.test(w) ? "sales" : w);
/** A plan review, a course or card, and a permit are three steps even where their words agree ("Food establishment plan
 *  review" and "Retail food establishment license"). */
const stepKind = (name: string) => /plan (review|check)/i.test(name) ? "plan" : /manager|handler|training|course|card/i.test(name) ? "course" : "permit";
const US_AGENCY = /Internal Revenue Service|\bIRS\b|Secretary of State|\byour state\b|\bstate's\b|unemployment insurance agency/i;
const CITY_STATES = new Set(["HK", "MAC", "SG"]);

const t0 = Date.now();
let plans = 0;
for (const p of todo) {
  const info = placeInfo(p.where), codes = placesOf(p.where);
  const st = p.country === "US" ? US_STATE[p.where.split(", ").pop() ?? ""] : undefined;
  const placeWords = new Set(words(`${p.where} ${st?.en ?? ""} ${nameOf(p.country)} ${info.city?.en ?? ""}`));
  const got = iso(info.country);
  if (got !== p.country) fail("P1 country", p.where, `read as ${got ?? "nothing"}, it is ${p.country}`);
  const cur = info.currency, sym = money(0, cur).replace(/[\d\s,.]+/g, "").trim();
  for (const k of KINDS) {
    let f: ReturnType<typeof licensesFor>;
    try { f = licensesFor(k.what, p.where, undefined, today); } catch (e) { fail("crash", p.where, String((e as Error).message ?? e), k.what); continue; }
    plans++;
    const say = foundSay(f, k.what, p.where).en;
    // P2: every library row is filed where the place is, in its currency; abroad no US agency
    for (const h of f.hits) {
      const form = h.id ? FORMS.find(x => x.id === h.id) : undefined;
      if (form && !codes.includes(form.where)) fail("P2 foreign", p.where, `${form.id} is filed in ${form.where}, not here (${codes.join(",")})`, k.what);
      if (form && (form.currency ?? "USD") !== cur && (form.fee ?? 0) > 0 && form.where !== "EU") fail("P2 foreign", p.where, `${form.id} is priced in ${form.currency ?? "USD"}, the place in ${cur}`, k.what);
      if (p.country !== "US" && US_AGENCY.test(`${h.agency.en} ${h.name.en}`)) fail("P2 foreign", p.where, `a US agency abroad: ${h.name.en} (${h.agency.en})`, k.what);
    }
    // P3: a row naming who to ask never beside a library row for the same step
    const lib = f.hits.filter(h => h.id && !/^pv-g-/.test(h.id)), gen = f.hits.filter(h => !h.id || /^pv-g-/.test(h.id));
    for (const g of gen) for (const r of lib) {
      const a = core(g.name.en, placeWords), b = new Set(core(r.name.en, placeWords)), both = [...new Set(a.filter(w => b.has(w)))];
      // two words in common, or one besides "tax" where the same agency files both (a Department of Revenue's
      // withholding registration isn't its sales tax permit)
      if ((both.length >= 2 || both.some(w => w !== "tax") && g.agency.en === r.agency.en) && stepKind(g.name.en) === stepKind(r.name.en)) fail("P3 twice", p.where, `"${g.name.en}" beside ${r.id} "${r.name.en}" (${both.join(", ")})`, k.what);
    }
    // P4: the sentence counts the list; claimed rows carry their page and quote; abstentions state no fee and no quote
    const claimed = f.hits.filter(h => !h.abstain), abst = f.hits.filter(h => h.abstain);
    const n = /^(\d+) licenses? for/.exec(say)?.[1], m = /(\d+) more names?/.exec(say)?.[1];
    if (f.covered && Number(n) !== claimed.length) fail("P4 counts", p.where, `says ${n} licenses, lists ${claimed.length} from an official page`, k.what);
    if (Number(m ?? (f.covered ? 0 : NaN)) !== abst.length && f.covered) fail("P4 counts", p.where, `says ${m ?? 0} name who to ask, lists ${abst.length}`, k.what);
    if (!f.covered && claimed.length) fail("P4 counts", p.where, `says the place isn't mapped, lists ${claimed.length} from an official page`, k.what);
    if (claimed.length === 1 && /each from/.test(say)) fail("P4 counts", p.where, `"each" over one license`, k.what);
    for (const h of claimed) if (!h.source.url || !h.source.quote) fail("P4 counts", p.where, `${h.id} counted as from the agency's page without ${h.source.url ? "a quote" : "a page"}`, k.what);
    for (const h of abst) if (h.source.quote || h.fee.en !== "We'll confirm") fail("P4 counts", p.where, `${h.id} names who to ask but states ${h.source.quote ? "a quote" : `a fee (${h.fee.en})`}`, k.what);
    // P5: one currency
    for (const h of f.hits) if (/\d/.test(h.fee.en) && sym && !h.fee.en.includes(sym)) fail("P5 currency", p.where, `${h.id} fee ${h.fee.en}, the place pays in ${cur}`, k.what);
    // P6: local said truly
    const localRows = f.hits.filter(h => h.level === "city" || h.level === "county");
    if (/none are listed/.test(say) && localRows.length) fail("P6 local", p.where, `says none of its local permits are listed, lists ${localRows.map(h => h.id).join(", ")}`, k.what);
    if (CITY_STATES.has(p.country) && claimed.length && !f.local) fail("P6 local", p.where, "a territory that is its own city said to lack its local permits", k.what);
    // P7: the sector's own licence is listed
    if (k.floor && !f.hits.some(h => k.floor!.test(`${h.name.en} ${h.agency.en} ${h.name.zh}`))) fail("P7 floor", p.where, `no ${k.floorName} among ${f.hits.length} rows`, k.what);
  }
}

// R: the release set
type Case = { id: string; what: string; where: string; country: string; include?: string[]; never?: string[]; once?: string[]; why: string };
for (const c of (RELEASE as { cases: Case[] }).cases) {
  if (only && !c.where.toLowerCase().includes(only)) continue;
  const f = licensesFor(c.what, c.where, undefined, today), rows = f.hits.map(h => `${h.name.en} | ${h.agency.en} | ${h.name.zh}`);
  const got = iso(placeInfo(c.where).country);
  if (got !== c.country) fail("R release", c.id, `${c.where} read as ${got}, it is ${c.country}`, c.what);
  for (const x of c.include ?? []) if (!rows.some(r => new RegExp(x, "i").test(r))) fail("R release", c.id, `lists nothing matching /${x}/ (${c.why})`, c.what);
  for (const x of c.never ?? []) { const bad = rows.filter(r => new RegExp(x, "i").test(r)); if (bad.length) fail("R release", c.id, `shows /${x}/: ${bad[0].split(" | ").slice(0, 2).join(", ")} (${c.why})`, c.what); }
  for (const x of c.once ?? []) { const n = f.hits.filter(h => new RegExp(x, "i").test(h.name.en)).length; if (n !== 1) fail("R release", c.id, `lists ${n} rows matching /${x}/, not one (${c.why})`, c.what); }
}

// S: one resolver for every surface
for (const [file, call] of [["src/agent.ts", "licensesFor("], ["src/agentCore.ts", "licensesFor("], ["src/live.ts", "licensesFor("]] as const) {
  const src = existsSync(file) ? readFileSync(file, "utf8") : "";
  if (!src.includes(call)) fail("S one resolver", file, "doesn't list licensesFor's rows");
  for (const old of ["MATCH_SJ", "MATCH_FREMONT", "genericMatch", "toHits("]) if (src.includes(old)) fail("S one resolver", file, `still keeps its own list (${old})`);
}

// P8: coverage never falls below the last recorded run
if (baseline || writeBaseline) {
  const now: Record<string, number> = {};
  for (const p of todo) for (const k of KINDS) { const f = licensesFor(k.what, p.where, undefined, today); now[`${p.where} | ${k.what}`] = f.claimed; }
  if (writeBaseline) writeFileSync(BASELINE, JSON.stringify({ day: today, claimed: now }, null, 0).replace(/,"/g, ',\n"') + "\n");
  else if (existsSync(BASELINE)) {
    const was = (JSON.parse(readFileSync(BASELINE, "utf8")) as { claimed: Record<string, number> }).claimed;
    for (const [key, n] of Object.entries(was)) if (key in now && now[key] < n) { const [place, kind] = key.split(" | "); fail("P8 coverage", place, removed ? `lists ${now[key]} rows from an official page, ${n} in the baseline of ${today}, read as of that same day: this change took a row out. If it meant to, lower this pair's count in ${BASELINE}` : `lists ${now[key]} rows from an official page, ${n} before: a quote aged out or a form left`, kind); }
  }
}

// one line per failure, grouped by property
const by = new Map<string, Failure[]>();
for (const x of failures) by.set(x.property, [...(by.get(x.property) ?? []), x]);
for (const [prop, xs] of by) {
  console.log(`\n${prop}: ${xs.length}`);
  for (const x of xs.slice(0, 40)) console.log(`  ${x.place}${x.kind ? ` (${x.kind})` : ""}: ${x.detail}`);
  if (xs.length > 40) console.log(`  … and ${xs.length - 40} more`);
}
if (jsonOut) writeFileSync(jsonOut, JSON.stringify({ at: new Date().toISOString(), places: todo.length, plans, failures }, null, 1));
console.log(`\n${todo.length} places, ${KINDS.length} kinds, ${plans} plans in ${((Date.now() - t0) / 1000).toFixed(1)}s: ${failures.length ? `${failures.length} failures` : "every property holds"}`);
exitWhenWritten(failures.length ? 1 : 0);
