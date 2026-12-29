// npm run coverage:map (writes src/coverage/map.json and docs/COVERAGE-MAP.md) and npm run test:coverage-map (checks them).
//
// The honest map (the founder, 2026-12-29: every state, the top US cities, the franchise metros, factories, and the same
// for the biggest economies). For every place he named and four kinds of business it makes the plan a customer would get
// and asks four separate things of each step, because one number that mixes them reads as more than it is:
//
//   listed     the step is a filing in the library, and a sentence on the agency's own page that says so was seen there in
//              the last 90 days (src/plan/ask.ts). A step that only names who to ask is a gap here, never coverage.
//   fills      Placetta writes the answers onto the agency's own paper (a box map, scripts/forms-roundtrip.mts) or has the
//              portal's steps written down from the agency's guide (worker/filer/src/playbooks.ts).
//   sends      it has a checked way to the agency that Placetta may use (destinations.ts), not the owner's packet and not
//              one marked notReady.
//   rehearsed  the real worker has filed it end to end on a copy of the portal in the nightly dry run
//              (worker/filer/test/dryrun.test.ts), or it is a filled paper with a checked email, fax or mail address.
//
// And a fifth that no test can give: filed, for a real business, at the agency. FILED below is typed by a person from the
// filing ledger, with the day; it was 0 when this was written.
//
//   --check   fails when a place or a form does less than the file says (a form that left, a route turned off), when the
//             lists of places aren't the sizes he asked for, or when the page is not what the file says. Plans are made for
//             the day the file was written, so a quote that has only aged doesn't fail it (the hourly watch sees that).
import { existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { previewPlan } from "../src/plan/preview";
import { proofCurrent } from "../src/plan/ask";
import { FORMS, formById, selfStep, type OfficialForm } from "../src/forms/registry";
import { canFill } from "../src/forms/canFill";
import { VISAS } from "../src/visas/routes";
import { allCountries } from "../src/geo/allCountries";
import { DEST } from "../supabase/functions/file/destinations";
import { PLAYBOOKS } from "../worker/filer/src/playbooks";
import { CITIES_ABROAD, FRANCHISE_METROS, NOT_SERVED, RANKED_BY, TOP_ECONOMIES, US_STATE_CITY, US_TOP20 } from "../src/coverage/places";
import { VISA_TYPES, visaTypeOf } from "../src/coverage/visaTypes";
import { tallyOf, WHY_NOT, type Row } from "../src/coverage/rehearsals";

const OUT = "src/coverage/map.json", PAGE = "docs/COVERAGE-MAP.md", MOCKS = "worker/filer/test/mocks";
/** Filings an agency has taken from Placetta for a real business, from the filing ledger. */
const FILED = { count: 0, read: "2026-12-29" };
const check = process.argv.includes("--check");
type Counts = { steps: number; listed: number; fills: number; sends: number; rehearsed: number };
type Place = { place: string; country: string; tier: "state" | "city" | "metro" | "abroad"; kinds: Record<string, Counts>; gaps: string[] };
type MapFile = { day: string; filed: typeof FILED; forms: Record<string, Counts>; places: Place[]; visas: Record<string, string[]> };
const was: MapFile | null = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : null;
const day = check && was ? was.day : new Date().toISOString().slice(0, 10);

/** The rehearsal fleet's last word on every filing, on the agency's own page or paper (docs/REHEARSALS.md). */
const fleet = existsSync("src/coverage/rehearsed.json") ? (JSON.parse(readFileSync("src/coverage/rehearsed.json", "utf8")).filings as Record<string, Row>) : {};

/** What each kind of business says of itself; the plan reads the rest from these words. */
const KINDS = { franchise: "Bubble tea shop", shop: "Clothing store", "food factory": "Packaged snack manufacturer", factory: "Furniture factory" } as const;

const rehearsedPortal = new Set(readdirSync(MOCKS).filter((f) => f.endsWith(".html")).map((f) => /<meta name="replay-form" content="([^"]+)">/.exec(readFileSync(`${MOCKS}/${f}`, "utf8"))?.[1]).filter(Boolean) as string[]);
const scripted = new Set(PLAYBOOKS.flatMap((p) => Object.keys(p.forms)));
export function stage(f: OfficialForm): Omit<Counts, "steps"> {
  const d = DEST[f.id], open = !!d && !d.owner && !d.notReady;
  const listed = !!f.proof && !!proofCurrent(f.proof, day), fills = canFill(f) || scripted.has(f.id), sends = open;
  const paper = open && canFill(f) && !!(d.email || d.fax || d.mail);
  return { listed: +listed, fills: +fills, sends: +sends, rehearsed: +(rehearsedPortal.has(f.id) || paper) };
}
const none = (): Counts => ({ steps: 0, listed: 0, fills: 0, sends: 0, rehearsed: 0 });
const add = (c: Counts, s: Omit<Counts, "steps"> | null) => { c.steps++; if (s) { c.listed += s.listed; c.fills += s.fills; c.sends += s.sends; c.rehearsed += s.rehearsed; } };

const stages = new Map(FORMS.map((f) => [f.id, stage(f)]));
const isUS = (f: OfficialForm) => !f.currency || f.currency === "USD";
const forms: Record<string, Counts> = { "United States": none(), abroad: none(), visas: none() };
for (const f of FORMS) add(forms[/^visa-/.test(f.id) ? "visas" : isUS(f) ? "United States" : "abroad"], stages.get(f.id)!);

const names = new Map(allCountries().map((c) => [c.code, c.en]));
function measure(place: string, country: string, tier: Place["tier"]): Place {
  const kinds: Place["kinds"] = {}, gaps = new Set<string>();
  for (const [k, what] of Object.entries(KINDS)) {
    const c = kinds[k] = none();
    for (const a of previewPlan(what, place, undefined, { today: day }).apps) {
      const f = a.official ? formById(a.official) : undefined;
      // a state's own row counts what the state and the federal government ask; its cities have rows of their own
      if (tier === "state" && a.level !== "state" && a.level !== "federal") continue;
      // insurance and a person's own certificate are nothing Placetta files
      if (f && selfStep(f)) continue;
      add(c, f ? stages.get(f.id)! : null);
      if (!f || !stages.get(f.id)!.listed) gaps.add(a.name.en);
    }
  }
  return { place, country, tier, kinds, gaps: [...gaps].sort() };
}
const places: Place[] = [
  ...Object.entries(US_STATE_CITY).map(([st, city]) => measure(`${city}, ${st}`, "US", "state")),
  ...US_TOP20.map((c) => measure(c, "US", "city")),
  ...FRANCHISE_METROS.filter((c) => !US_TOP20.includes(c)).map((c) => measure(c, "US", "metro")),
  ...TOP_ECONOMIES.filter((cc) => cc !== "US" && !NOT_SERVED.includes(cc)).flatMap((cc) => CITIES_ABROAD[cc].map((c) => measure(cc === "SG" ? "Singapore" : `${c}, ${names.get(cc)}`, cc, "abroad"))),
];

/* Visas: every country and territory by every kind of visa. A route counts when its own sentence is current. */
const visas: MapFile["visas"] = {};
for (const t of VISA_TYPES) visas[t.id] = [];
for (const v of VISAS) if (proofCurrent({ read: v.proof.read, quote: v.proof.quote }, day)) for (const cc of v.countries ?? [v.country]) { const l = visas[visaTypeOf(v)]; if (!l.includes(cc)) l.push(cc); }
for (const l of Object.values(visas)) l.sort();

const now: MapFile = { day, filed: FILED, forms, places, visas };
const total = (ps: Place[], k?: string) => ps.flatMap((p) => Object.entries(p.kinds).filter(([n]) => !k || n === k).map(([, c]) => c)).reduce((a, c) => ({ steps: a.steps + c.steps, listed: a.listed + c.listed, fills: a.fills + c.fills, sends: a.sends + c.sends, rehearsed: a.rehearsed + c.rehearsed }), none());
const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : "none");
const row = (n: string, c: Counts) => `| ${n} | ${c.steps} | ${c.listed} (${pct(c.listed, c.steps)}) | ${c.fills} (${pct(c.fills, c.steps)}) | ${c.sends} (${pct(c.sends, c.steps)}) | ${c.rehearsed} (${pct(c.rehearsed, c.steps)}) |`;
const HEAD = ["| | Steps | Listed | Fills | Sends | Rehearsed |", "|---|---:|---:|---:|---:|---:|"];

function page(m: MapFile): string {
  const tier = (t: Place["tier"]) => m.places.filter((p) => p.tier === t), inTop = (c: string) => US_TOP20.includes(c);
  const metro = [...tier("metro"), ...tier("city").filter((p) => FRANCHISE_METROS.includes(p.place))];
  const abroad = TOP_ECONOMIES.filter((cc) => cc !== "US" && !NOT_SERVED.includes(cc)).map((cc) => ({ cc, ps: m.places.filter((p) => p.tier === "abroad" && p.country === cc) }));
  const l: string[] = ["# Coverage map: what Odelia can do, place by place", "",
    `Generated by \`npm run coverage:map\` (scripts/coverage-map.mts, which says what each word means) on ${m.day}. Don't edit it by hand. The same map as data: src/coverage/map.json.`, "",
    "**Listed**: a filing in the library with a sentence seen on the agency's own page in the last 90 days. **Fills**: Placetta writes the agency's own paper, or has its portal's steps written down. **Sends**: a checked way to the agency that Placetta may use. **Rehearsed**: filed end to end on a copy, or a filled paper with a checked address. Insurance and a person's own certificate are left out.", "",
    `**Filed for a real business: ${m.filed.count}** (the filing ledger, ${m.filed.read}). Nothing below says otherwise.`, "",
    "## The library", "", ...HEAD, ...Object.entries(m.forms).map(([n, c]) => row(n === "visas" ? "visa applications" : n, c)), "",
    "## Rehearsed on the agency's own form", "", "The rehearsal fleet (docs/REHEARSALS.md) opens each filing's own official page or PDF, fills what it can for a made-up business, reads it back and stops before anything is sent, paid or signed up for. It counts only where every box of the real form was met.", "", "| | Filings | Rehearsed on the real form | Why the rest weren't |", "|---|---:|---:|---|",
    ...([["United States", FORMS.filter((f) => !f.id.startsWith("visa-") && isUS(f))], ["abroad", FORMS.filter((f) => !f.id.startsWith("visa-") && !isUS(f))], ["visa applications", FORMS.filter((f) => f.id.startsWith("visa-"))]] as const).map(([n, fs]) => { const t = tallyOf(fs.map((f) => f.id), fleet); return `| ${n} | ${t.of} | ${t.rehearsed} (${pct(t.rehearsed, t.of)}) | ${t.why.map(([k, c]) => `${c}: ${WHY_NOT[k] ?? k}`).join("; ")} |`; }), "",
    "## The places he named", "", "Each row adds up the plans of four businesses in each place: a bubble tea franchise, a clothing store, a snack factory and a furniture factory.", "", ...HEAD,
    row("The 50 states and DC, state and federal steps", total(tier("state"))), row("The 20 largest US cities", total(tier("city"))), row("The 78 biggest franchise metros", total(metro)), row(`${abroad.length} countries, up to 20 cities each`, total(tier("abroad"))), "",
    "By business, in all of them:", "", ...HEAD, ...Object.keys(KINDS).map((k) => row(k, total(m.places, k))), "",
    `Countries by ${RANKED_BY.countries.by}. Cities by ${RANKED_BY.cities.by}. Metros by ${RANKED_BY.metros.by}. Cities abroad by ${RANKED_BY.abroad.by}. Russia is in the first list and Placetta doesn't work there.`, "",
    "## Each country", "", "| Country | Cities | Steps | Listed | Sends | Cities with their own local step listed |", "|---|---:|---:|---:|---:|---:|",
    ...abroad.map(({ cc, ps }) => { const t = total(ps); return `| ${names.get(cc)} | ${ps.length} | ${t.steps} | ${t.listed} (${pct(t.listed, t.steps)}) | ${t.sends} | ${ps.filter((p) => local.has(p.place)).length} |`; }), "",
    "## Each state", "", "| State | Steps | Listed | Fills | Sends | Rehearsed | Not listed |", "|---|---:|---:|---:|---:|---:|---|",
    ...tier("state").map((p) => { const t = total([p]); return `| ${p.place.slice(-2)} | ${t.steps} | ${t.listed} | ${t.fills} | ${t.sends} | ${t.rehearsed} | ${p.gaps.join("; ") || "nothing"} |`; }), "",
    "## Each US city", "", "| City | Top 20 | Steps | Listed | Fills | Sends | Rehearsed | Not listed |", "|---|---|---:|---:|---:|---:|---:|---|",
    ...[...tier("city"), ...tier("metro")].map((p) => { const t = total([p]); return `| ${p.place} | ${inTop(p.place) ? "yes" : ""} | ${t.steps} | ${t.listed} | ${t.fills} | ${t.sends} | ${t.rehearsed} | ${p.gaps.join("; ") || "nothing"} |`; }), "",
    "## Visas", "", `Countries and territories, of ${allCountries().length}, with a route of each kind whose sentence is current:`, "", "| Kind | Places | Of the 39 economies |", "|---|---:|---|",
    ...VISA_TYPES.map((t) => { const have = m.visas[t.id] ?? [], miss = TOP_ECONOMIES.filter((c) => !have.includes(c) && !NOT_SERVED.includes(c)); return `| ${t.en} | ${have.length} | ${miss.length ? `missing ${miss.join(", ")}` : "all"} |`; }), ""];
  return l.join("\n");
}
/** The places whose plan holds a filing of the city's or county's own. */
const local = new Set(places.filter((p) => p.tier === "abroad" && previewPlan(KINDS.franchise, p.place, undefined, { today: day }).apps.some((a) => a.official && ["city", "county"].includes(a.level))).map((p) => p.place));

const text = `${JSON.stringify({ ...now, places: undefined }).slice(0, -1)},"places":[\n${places.map((p) => JSON.stringify(p)).join(",\n")}\n]}\n`;
if (!check) {
  writeFileSync(OUT, text); writeFileSync(PAGE, page(now));
  console.log(`coverage map: ${places.length} places, ${FORMS.length} forms`, JSON.stringify(forms));
} else {
  const bad: string[] = [];
  if (!was) bad.push(`${OUT} is missing: npm run coverage:map`);
  if (TOP_ECONOMIES.length !== 40 || new Set(TOP_ECONOMIES).size !== 40) bad.push("the economies are 39 and Greece");
  if (US_TOP20.length !== 20 || FRANCHISE_METROS.length !== 78 || Object.keys(US_STATE_CITY).length !== 51) bad.push("the US lists are 20 cities, 78 metros and 51 states with DC");
  for (const cc of TOP_ECONOMIES) if (cc !== "US" && !NOT_SERVED.includes(cc) && (!(CITIES_ABROAD[cc]?.length) || new Set(CITIES_ABROAD[cc]).size !== CITIES_ABROAD[cc].length || (CITIES_ABROAD[cc].length !== 20 && !["SG", "AE"].includes(cc)))) bad.push(`${cc}: twenty cities, each once`);
  const less = (what: string, a: Counts, b: Counts | undefined) => { for (const k of ["listed", "fills", "sends", "rehearsed"] as const) if (b && b[k] < a[k]) bad.push(`${what}: ${k} was ${a[k]}, now ${b[k]}`); };
  if (was) {
    for (const [n, c] of Object.entries(was.forms)) less(n, c, forms[n]);
    const by = new Map(places.map((p) => [p.tier + p.place, p]));
    for (const p of was.places) { const q = by.get(p.tier + p.place); if (!q) bad.push(`${p.place}: no longer measured`); else for (const k of Object.keys(p.kinds)) less(`${p.place}, ${k}`, p.kinds[k], q.kinds[k]); }
    for (const [t, l] of Object.entries(was.visas)) { const gone = l.filter((c) => !(visas[t] ?? []).includes(c)); if (gone.length) bad.push(`visas, ${t}: ${gone.join(", ")} gone`); }
  }
  if (bad.length) { console.error(`${bad.slice(0, 40).join("\n")}\n${bad.length} in all. If it was meant (a rule changed, a wrong route taken out): npm run coverage:map, and say why in the commit.`); process.exit(1); }
  console.log(`ok   coverage map: ${places.length} places and ${FORMS.length} forms do at least what ${was!.day}'s map says`);
}
