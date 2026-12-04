/* The release eval set from the Placetta prevention plan (2026-12-04), as one test that gates every merge.
   Each case names the root cause it guards (R1 to R8, below) and checks the surface a visitor or a client actually
   uses: the public sample's license search, the account's model search, the place reader, the business reader, the
   landing form and the workflows that gate a release. It runs with no model and no network.

   R1 a design stand-in shipped as the product     R5 localization was character conversion, not translation
   R2 no single grounded resolver; fallbacks guess  R6 claims and copy drifted from the product
   R3 places and businesses read by loose patterns  R7 flow state
   R4 narration not tied to what ran                R8 tests covered a surface, not a capability, and didn't gate

   A ratchet: scripts/prevention/known-gaps.json lists the cases that fail today, each with why. A new failure fails
   the run; a listed case that now passes fails it too, until it is taken off the list, so a fixed gap stays fixed.
   npm run test:prevention */
import { readFileSync } from "node:fs";
import { __sampleMatch } from "../src/agent";
import { groundHits, official, toHits } from "../src/agentCore";
import { isFood, MATCH_FREMONT, MATCH_SJ, SAMPLE, type LicenseHit } from "../src/model";
import { sampleScope } from "../src/sampleScope";
import { worldPlaces } from "../src/forms/world";
import { formsFor, placeInfo, placesOf, segmentOf } from "../src/forms/registry";

type Case = { id: string; cause: string; says: string; run: () => string | null };
const cases: Case[] = [];
const add = (id: string, cause: string, says: string, run: () => string | null) => cases.push({ id, cause, says, run });
const fails = (list: string[]) => (list.length ? list.slice(0, 6).join("; ") + (list.length > 6 ? ` (+${list.length - 6} more)` : "") : null);
const read = (p: string) => readFileSync(p, "utf8");   // run from the repository root, as npm runs it

const US_ROW = /\b(irs|internal revenue service|employer identification number|cdtfa|your state'?s|state sales tax|state food code|county environmental health)\b|美国国税局|雇主识别号码|所在州|县环境卫生/i;
const US_CODE = /\b(EIN|IRS|EDD)\b/;
const BARE_DOLLAR = /(^|[^A-Za-z])\$/;
const rowText = (h: LicenseHit) => `${h.name.en} ${h.agency.en} ${h.name.zh} ${h.agency.zh}`;

const ABROAD = ["Hong Kong", "香港", "Macau", "Macau, MO", "Shenzhen", "深圳", "Shanghai", "Paris, France", "Buenos Aires, Argentina", "London, UK", "Toronto, CA", "Toronto, Canada", "Tokyo", "Lagos, Nigeria", "San José, Costa Rica", "Dubai"];
const BUSINESSES = ["Bubble tea shop", "Restaurant", "茶餐厅", "Money transfer", "Nail salon", "Clothing store"];
const sample = (what: string, where: string) => __sampleMatch(what, where);

/* ------------------------------ R1, R2: the sample ------------------------------ */

add("sample-abroad-no-us-rows", "R1 R2", "The sample lists no US body (IRS, EIN, a state's tax agency, county health) for a place abroad", () =>
  fails(ABROAD.flatMap(p => BUSINESSES.flatMap(b => (sample(b, p).reply.matches?.hits ?? []).filter(h => US_ROW.test(rowText(h)) || US_CODE.test(rowText(h))).map(h => `${b} @ ${p}: ${h.name.en}`)))));

add("sample-abroad-no-us-links", "R1 R2", "No row abroad links to a US government site", () =>
  fails(ABROAD.flatMap(p => BUSINESSES.flatMap(b => (sample(b, p).reply.matches?.hits ?? []).filter(h => h.source.url && /\.(gov|mil)$|\.[a-z]{2}\.us$/.test(new URL(h.source.url).hostname)).map(h => `${p}: ${h.source.url}`)))));

add("sample-abroad-currency", "R2 R5", "No fee abroad is a bare dollar sign where the place doesn't use US dollars", () =>
  fails(ABROAD.filter(p => placeInfo(p).currency !== "USD").flatMap(p => BUSINESSES.flatMap(b => (sample(b, p).reply.matches?.hits ?? []).filter(h => BARE_DOLLAR.test(h.fee.en) || BARE_DOLLAR.test(h.fee.zh)).map(h => `${p}: ${h.fee.en}`)))));

add("sample-abroad-from-library", "R2", "Abroad, every row the sample lists is a filing the forms library holds for that place (the list the suggestions count)", () =>
  fails(ABROAD.flatMap(p => BUSINESSES.flatMap(b => {
    const got = sample(b, p).reply.matches?.hits ?? [], want = formsFor({ segment: segmentOf(b), where: p, needs: { food: isFood(b) } });
    return got.length === want.length && got.every((h, i) => h.name.en === want[i].title.en) ? [] : [`${b} @ ${p}: ${got.length} listed, library holds ${want.length}`];
  }))));

add("sample-not-covered", "R2", "Where the library holds nothing, the sample lists nothing and says it won't guess", () =>
  fails(["Lagos, Nigeria", "San José, Costa Rica"].flatMap(p => { const r = sample("Restaurant", p).reply; return (r.matches?.hits.length ?? 0) === 0 && /won't guess/.test(r.text[0].en) ? [] : [`${p}: ${r.matches?.hits.length} rows, "${r.text[0].en.slice(0, 60)}"`]; })));

add("sample-presets", "R3", "The worked examples answer only for their own city: San Jose and Fremont, California", () => {
  const want: [string, string, LicenseHit[] | null][] = [
    ["Milk tea shop", "San Jose, CA", MATCH_SJ], ["奶茶店", "加州圣何塞", MATCH_SJ], ["Milk tea shop", "Fremont, CA", MATCH_FREMONT], ["奶茶店", "加州弗里蒙特", MATCH_FREMONT],
    ["Milk tea shop", "Fremont, Nebraska", null], ["Milk tea shop", "San José, Costa Rica", null], ["Milk tea shop", "Fremont, NE", null],
  ];
  return fails(want.flatMap(([b, p, list]) => { const hits = sample(b, p).reply.matches?.hits; return list ? (hits === list ? [] : [`${p} didn't get its worked example`]) : (hits === MATCH_SJ || hits === MATCH_FREMONT ? [`${p} got a California worked example`] : []); }));
});

add("sample-counts", "R6", "The numbers in the sample's sentence are the lengths of the lists it shows", () => {
  const sj = sample("Milk tea shop", "San Jose, CA").reply.text[0], fr = sample("Milk tea shop", "Fremont, CA").reply.text[0];
  const bad: string[] = [];
  if (!sj.en.includes(`${MATCH_SJ.length} licenses`) || !sj.zh.includes(`${MATCH_SJ.length} 项许可`)) bad.push(`San Jose says "${sj.en.slice(0, 40)}" for ${MATCH_SJ.length} rows`);
  if (!sj.en.includes(`${MATCH_SJ.filter(h => h.have).length} are already`)) bad.push("San Jose's in-workspace count");
  if (!fr.en.includes(`${MATCH_FREMONT.length} licenses`) || !fr.en.includes(`${MATCH_FREMONT.filter(h => !h.carry).length} are new`)) bad.push(`Fremont says "${fr.en.slice(0, 50)}"`);
  // and no count is typed into the sample's search by hand
  const src = read("src/agent.ts"), body = src.slice(src.indexOf("function match(what: string"), src.indexOf("export const __sampleMatch"));
  for (const m of body.matchAll(/["`][^"`]*?\b\d+ (licenses|filings|are new|项许可)/g)) bad.push(`literal count in match(): ${m[0].slice(0, 50)}`);
  return fails(bad);
});

/* ------------------------------ R4: narration ------------------------------ */

add("sample-steps-honest", "R4", "Outside the worked examples, no step claims a check that didn't run (county rules, state requirements, irs.gov)", () =>
  fails([...ABROAD, "Houston, TX", "Chicago, IL", "Fremont, Nebraska"].flatMap(p => sample("Restaurant", p).steps.filter(s => /checking (county|city) rules|checking state requirements|irs\.gov/i.test(s.label.en) || (!!s.tool && /\.gov$|irs\.gov/.test(s.tool))).map(s => `${p}: "${s.label.en}"`))));

add("sample-us-first-pass-labelled", "R4", "A US place outside the worked examples gets a first pass that says it's a first pass", () =>
  fails(["Houston, TX", "Chicago, IL", "Miami, FL", "Fremont, Nebraska"].flatMap(p => /first pass/.test(sample("Restaurant", p).reply.text[0].en) ? [] : [p])));

add("ask-for-country", "R3", "Asked only for a business, Odelia asks for the city and the state or country, never \"city and state\"", () => {
  const bad: string[] = [];
  for (const f of ["src/agent.ts", "src/cloud/Root.tsx", "src/pages.tsx"]) if (/Which city and state\?|在哪个城市和州|哪个城市和州/.test(read(f))) bad.push(f);
  return fails(bad);
});

/* ------------------------------ R3: reading places and businesses ------------------------------ */

const FOOD_YES = ["Milk tea shop", "Bubble tea", "Coffee shop", "Cafe", "Bakery", "Food truck", "Pizzeria", "Ramen bar", "Dim sum restaurant", "Taqueria", "Bistro", "Pub", "Kebab shop", "Wine bar", "Sushi", "Ice cream parlor", "酒吧", "茶餐廳", "奶茶店", "咖啡店", "面包店"];
const FOOD_NO = ["Barbershop", "Barber", "Trucking company", "Steam cleaning", "Bar exam tutoring", "Kitchenware store", "Kitchen supply wholesaler", "Nail salon", "Clothing store", "Accounting firm", "Teak furniture", "Crowbar rental"];
add("business-food", "R3", "A food business is read as food, by the word, in English and Chinese", () =>
  fails([...FOOD_YES.filter(b => !isFood(b)).map(b => `${b} not food`), ...FOOD_NO.filter(b => isFood(b)).map(b => `${b} read as food`)]));

const PLACES: [string, string, string?][] = [
  ["Toronto, CA", "CA", "Toronto"], ["Toronto", "CA", "Toronto"], ["San José, Costa Rica", "CR"], ["Fremont, Nebraska", "US"], ["Fremont, CA", "US", "Fremont"],
  ["San Jose, CA", "US", "San Jose"], ["Los Angeles, CA", "US"], ["Paris, TX", "US"], ["Paris, France", "FR", "Paris"], ["Macau, MO", "MAC", "Macau"],
  ["香港", "HK", "Hong Kong"], ["Atlanta, Georgia", "US", "Atlanta"], ["Tbilisi, Georgia", "GE"], ["West Jordan, UT", "US"], ["Amman, Jordan", "JO", "Amman"],
  ["Vancouver, BC", "CA", "Vancouver"], ["Vancouver, WA", "US"], ["Buenos Aires, Argentina", "AR", "Buenos Aires"], ["Seattle, Washington", "US", "Seattle"],
];
add("place-reader", "R2 R3", "The place reader puts each place in the right country (and city, where it knows one)", () =>
  fails(PLACES.flatMap(([p, cc, city]) => { const w = worldPlaces(p), got = w.country?.code ?? "US"; return got !== cc || (city && w.city?.en !== city) || (cc === "US" && !city && w.city?.code === "FRE") ? [`${p}: ${got}${w.city ? " " + w.city.en : ""}, want ${cc}${city ? " " + city : ""}`] : []; })));

add("place-reader-guadalajara-spain", "R3", "\"Guadalajara, Spain\" is the Spanish city, not Mexico's", () => {
  const w = worldPlaces("Guadalajara, Spain"); return w.country?.code === "ES" ? null : `read as ${w.country?.code} ${w.city?.en ?? ""}`;
});

add("one-resolver", "R2", "Every surface reads a place the same way: the sample, the plan's places, the place info and the place reader", () =>
  fails([...ABROAD, ...PLACES.map(p => p[0]), "Houston, TX", "New York, NY", "加州圣何塞"].flatMap(p => {
    const abroadSample = sampleScope(p) === "abroad", abroadInfo = placeInfo(p).country !== "US", abroadPlaces = !placesOf(p).includes("US"), w = worldPlaces(p), abroadWorld = !!w.country && w.country.code !== "US";
    return abroadSample === abroadInfo && abroadInfo === abroadPlaces && abroadPlaces === abroadWorld ? [] : [`${p}: sample ${abroadSample}, info ${abroadInfo}, places ${abroadPlaces}, reader ${abroadWorld}`];
  })));

/* ------------------------------ R2: the account's model search ------------------------------ */

// the eight-row US template a model (or an old fallback) produced for Hong Kong, Paris and Buenos Aires
const TEMPLATE = [
  { name: "Employer Identification Number (EIN)", agency: "IRS", level: "federal", fee: "Free", url: "https://www.irs.gov" },
  { name: "State sales tax permit", agency: "Your state's tax agency", level: "state", fee: "Varies", url: "" },
  { name: "Food handler cards", agency: "State food code", level: "state", fee: "About $15 a person", url: "https://www.cdph.ca.gov" },
  { name: "Food facility plan check", agency: "County environmental health", level: "county", fee: "$300", url: "" },
  { name: "Business license", agency: "City", level: "city", fee: "HK$ 1,000", url: "https://www.fehd.gov.hk" },
  { name: "GST/HST registration", agency: "Canada Revenue Agency", level: "federal", fee: "C$ 0", url: "https://www.canada.ca" },
];
const blankWs = { ...SAMPLE, apps: [] };
add("ground-model-rows-abroad", "R2", "A model's rows for a place abroad lose every US body, US government link and bare dollar fee", () =>
  fails(["Hong Kong", "Paris, France", "Toronto, CA", "Buenos Aires, Argentina", "Shenzhen"].flatMap(p => toHits(TEMPLATE, blankWs, p).flatMap(h => [
    ...(US_ROW.test(rowText(h)) || US_CODE.test(rowText(h)) ? [`${p}: ${h.name.en}`] : []),
    ...(h.source.url && official(h.source.url) ? [`${p}: link ${h.source.url}`] : []),
    ...(placeInfo(p).currency !== "USD" && BARE_DOLLAR.test(h.fee.en) ? [`${p}: fee ${h.fee.en}`] : []),
  ]))));

add("ground-keeps-local", "R2", "Grounding keeps what's right: every row in the US, and local dollars (HK$, C$) abroad", () => {
  const bad: string[] = [];
  if (toHits(TEMPLATE, blankWs, "San Jose, CA").length !== TEMPLATE.length) bad.push("dropped rows in San Jose");
  if (toHits(TEMPLATE, blankWs).length !== TEMPLATE.length) bad.push("dropped rows with no place");
  const hk = toHits(TEMPLATE, blankWs, "Hong Kong").find(h => h.name.en === "Business license");
  if (hk?.fee.en !== "HK$ 1,000") bad.push(`Hong Kong's HK$ fee became ${hk?.fee.en}`);
  if (!groundHits(toHits(TEMPLATE, blankWs), "Toronto, CA").some(h => h.fee.en === "C$ 0")) bad.push("Toronto lost its C$ row");
  return fails(bad);
});

/* ------------------------------ R5, R7: the landing form ------------------------------ */

const landing = read("site/landing.js");
const fn = (name: string) => { const at = landing.indexOf(`function ${name}(`); if (at < 0) throw new Error(`site/landing.js has no ${name}()`); let i = landing.indexOf("{", at), d = 0; for (; i < landing.length; i++) { if (landing[i] === "{") d++; else if (landing[i] === "}" && --d === 0) break; } return landing.slice(at, i + 1); };

add("wizard-step-numbers", "R7", "The form counts only the screens a person sees: a market button that answers \"where\" opens at step 1 of 2", () => {
  const stepNumber = new Function(`${fn("stepNumber")}; return stepNumber;`)() as (s: number, p: boolean) => { n: number; of: number };
  const want: [number, boolean, number, number][] = [[0, false, 1, 3], [1, false, 2, 3], [3, false, 3, 3], [1, true, 1, 2], [3, true, 2, 2]];
  const bad = want.filter(([s, p, n, of]) => { const r = stepNumber(s, p); return r.n !== n || r.of !== of; }).map(([s, p, n, of]) => `screen ${s}${p ? " (preset)" : ""}: want ${n} of ${of}, got ${JSON.stringify(stepNumber(s, p))}`);
  if (!/"q\.step":"Step \{n\} of \{t\}"/.test(landing) || !/"q\.step":"第 \{n\} 步，共 \{t\} 步"/.test(landing)) bad.push("q.step strings don't carry the total");
  return fails(bad);
});

add("wizard-plan-preview-anywhere", "R5 R6", "\"Your plan will cover\" names nothing that exists only in the US (states, certificates of occupancy)", () => {
  const Q = { industry: "fb", hq: "cn" };
  const items = new Function("Q", `${fn("planItems")}; return planItems();`)(Q) as [string, string][];
  return fails(items.filter(([en, zh]) => /\bstate\b|certificate of occupancy|\bcounty\b/i.test(en) || /州|县/.test(zh)).map(x => x[0]));
});

/* ------------------------------ R8: what gates a release ------------------------------ */

add("ci-runs-prevention", "R8", "CI runs this test on every pull request", () => (/npm run test:prevention/.test(read(".github/workflows/ci.yml")) ? null : "ci.yml doesn't run test:prevention"));

add("eval-scope-covers-search", "R8", "A change to the license search triggers the live evaluation", () => {
  const yml = read(".github/workflows/eval.yml"), re = /grep -Eq '([^']+)'/.exec(yml)?.[1];
  if (!re) return "no scope pattern in eval.yml";
  const scope = new RegExp(re);
  return fails(["src/agent.ts", "src/agentCore.ts", "src/model.ts", "src/sampleScope.ts", "src/forms/world.ts", "src/live.ts"].filter(f => !scope.test(f)).map(f => `${f} outside the eval's scope`));
});

add("eval-skip-visible", "R8", "A live evaluation skipped for want of a key says so on the run", () => (/Live evaluation skipped/.test(read(".github/workflows/eval.yml")) ? null : "eval.yml skips silently"));

add("abroad-walk-gates", "R8", "The signed-in walk abroad (test:abroad) gates merges, not only the nightly run", () =>
  (/npm run test:abroad/.test(read(".github/workflows/ci.yml")) ? null : "test:abroad runs only nightly (flows-nightly.yml)"));

add("release-checklist", "R8", "The release checklist exists and names this test", () => {
  try { const t = read("docs/RELEASE-CHECKLIST.md"); return /test:prevention/.test(t) ? null : "docs/RELEASE-CHECKLIST.md doesn't name test:prevention"; } catch { return "no docs/RELEASE-CHECKLIST.md"; }
});

add("lesson-recorded", "R8", "The lesson is in docs/LESSONS.md with its row in docs/LESSONS-TESTS.md", () =>
  fails([[read("docs/LESSONS.md"), "LESSONS.md"], [read("docs/LESSONS-TESTS.md"), "LESSONS-TESTS.md"]].filter(([t]) => !/test:prevention/.test(t)).map(([, f]) => `${f} doesn't name test:prevention`)));

/* ------------------------------ run ------------------------------ */

const known: Record<string, string> = JSON.parse(read("scripts/prevention/known-gaps.json")).gaps;
let failed = 0;
const lines: string[] = [];
for (const c of cases) {
  let why: string | null;
  try { why = c.run(); } catch (e) { why = `threw: ${(e as Error).message}`; }
  const gap = known[c.id];
  if (why && gap) lines.push(`  gap   ${c.id} [${c.cause}] ${gap}`);
  else if (why) { failed++; lines.push(`  FAIL  ${c.id} [${c.cause}] ${c.says}\n        ${why}`); }
  else if (gap) { failed++; lines.push(`  FIXED ${c.id}: passes now. Take it off scripts/prevention/known-gaps.json so it stays fixed.`); }
  else lines.push(`  ok    ${c.id}`);
}
for (const id of Object.keys(known)) if (!cases.some(c => c.id === id)) { failed++; lines.push(`  STALE ${id} is in known-gaps.json but no case has that id`); }
console.log(`Prevention eval: ${cases.length} cases, ${Object.keys(known).length} known gaps\n${lines.join("\n")}`);
if (failed) { console.error(`\n${failed} prevention case(s) failed`); process.exit(1); }
console.log(`\nAll ${cases.length - Object.keys(known).length} gated cases pass.`);
