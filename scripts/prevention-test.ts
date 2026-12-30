/* The release eval set from the Placetta prevention plan (2026-12-04), as one test that gates every merge.
   Each case names the root cause it guards (R1 to R8, below) and checks the surface a visitor or a client actually
   uses: the Find licenses (one resolver for the sample, the account and Odelia), the place reader, the business reader, the
   landing form and the workflows that gate a release. It runs with no model and no network.

   R1 a design stand-in shipped as the product     R5 localization was character conversion, not translation
   R2 no single grounded resolver; fallbacks guess  R6 claims and copy drifted from the product
   R3 places and businesses read by loose patterns  R7 flow state
   R4 narration not tied to what ran                R8 tests covered a surface, not a capability, and didn't gate

   A ratchet: scripts/prevention/known-gaps.json lists the cases that fail today, each with why. A new failure fails
   the run; a listed case that now passes fails it too, until it is taken off the list, so a fixed gap stays fixed.
   npm run test:prevention */
import { readFileSync } from "node:fs";
import { foundSay, licensesFor } from "../src/plan/find";
import { previewPlan } from "../src/plan/preview";
import type { LicenseHit } from "../src/model";
import { sampleScope } from "../src/sampleScope";
import { tidyEmail } from "../src/emailFix";
import { worldPlaces } from "../src/forms/world";
import { placeInfo, placesOf } from "../src/forms/registry";

type Case = { id: string; cause: string; says: string; run: () => string | null };
const cases: Case[] = [];
const add = (id: string, cause: string, says: string, run: () => string | null) => cases.push({ id, cause, says, run });
const fails = (list: string[]) => (list.length ? list.slice(0, 6).join("; ") + (list.length > 6 ? ` (+${list.length - 6} more)` : "") : null);
const read = (p: string) => readFileSync(p, "utf8");   // run from the repository root, as npm runs it
const body = (file: string, from: string, to: string) => { const t = read(file), a = t.indexOf(from); if (a < 0) throw new Error(`${file} has no "${from}"`); const b = t.indexOf(to, a + from.length); return t.slice(a, b < 0 ? undefined : b); };

const US_ROW = /\b(irs|internal revenue service|employer identification number|cdtfa|your state'?s|state sales tax|state food code|county environmental health)\b|美国国税局|雇主识别号码|所在州|县环境卫生/i;
const US_CODE = /\b(EIN|IRS|EDD)\b/;
const US_GOV = /\.(gov|mil)$|\.[a-z]{2}\.us$/;
const CALIFORNIA = /california|santa clara|alameda/i;   // English only: 内布拉斯加州 (Nebraska) ends in 加州
const BARE_DOLLAR = /(^|[^A-Za-z])\$/;
const rowText = (h: LicenseHit) => `${h.name.en} ${h.agency.en} ${h.name.zh} ${h.agency.zh}`;
const hostOf = (u: string) => { try { return new URL(u).hostname; } catch { return ""; } };

const ABROAD = ["Hong Kong", "香港", "Macau", "Macau, MO", "Shenzhen", "深圳", "Shanghai", "Paris, France", "Buenos Aires, Argentina", "London, UK", "Toronto, CA", "Toronto, Canada", "Tokyo", "Lagos, Nigeria", "San José, Costa Rica", "Dubai"];
const BUSINESSES = ["Bubble tea shop", "Restaurant", "茶餐厅", "Money transfer", "Nail salon", "Clothing store"];
// Find licenses: one resolver (src/plan/find.ts) answers the sample, the signed-in search and Odelia's show_licenses
const found = (what: string, where: string) => licensesFor(what, where, undefined, "2026-12-05");
const each = (places: string[], f: (b: string, p: string, hits: LicenseHit[]) => string[]) => fails(places.flatMap(p => BUSINESSES.flatMap(b => f(b, p, found(b, p).hits))));

/* ------------------------------ R1, R2: Find licenses ------------------------------ */

add("sample-abroad-no-us-rows", "R1 R2", "Find licenses lists no US body (IRS, EIN, a state's tax agency, county health) for a place abroad", () =>
  each(ABROAD, (b, p, hits) => hits.filter(h => US_ROW.test(rowText(h)) || US_CODE.test(rowText(h))).map(h => `${b} @ ${p}: ${h.name.en}`)));

add("sample-abroad-no-us-links", "R1 R2", "No row abroad links to a US government site", () =>
  each(ABROAD, (_b, p, hits) => hits.filter(h => h.source.url && US_GOV.test(hostOf(h.source.url))).map(h => `${p}: ${h.source.url}`)));

add("sample-abroad-currency", "R2 R5", "No fee abroad is a bare dollar sign where the place doesn't use US dollars", () =>
  each(ABROAD.filter(p => placeInfo(p).currency !== "USD"), (_b, p, hits) => hits.filter(h => BARE_DOLLAR.test(h.fee.en) || BARE_DOLLAR.test(h.fee.zh)).map(h => `${p}: ${h.fee.en}`)));

add("sample-rows-sourced", "R2 R6", "Every row either cites an official page or claims nothing and names who to ask", () =>
  each([...ABROAD, "San Jose, CA", "Houston, TX", "Fremont, Nebraska"], (b, p, hits) => hits.filter(h => !h.abstain && !h.source.url).map(h => `${b} @ ${p}: ${h.name.en} has no source`)));

add("sample-not-covered", "R2", "Where the library backs nothing, nothing is claimed and the sentence says it won't list what it can't back", () =>
  fails(ABROAD.flatMap(p => { const f = found("Restaurant", p); if (f.covered) return []; const en = foundSay(f, "Restaurant", p, { sample: true }).en; return f.claimed === 0 && /won't list/.test(en) ? [] : [`${p}: ${f.claimed} claimed, "${en.slice(0, 60)}"`]; })));

add("sample-places-own-rows", "R3", "California's rows go only to California: Fremont, Nebraska and San José, Costa Rica get none of them", () =>
  fails(["Fremont, Nebraska", "Fremont, NE", "San José, Costa Rica", "Paris, TX"].flatMap(p => found("Milk tea shop", p).hits.filter(h => CALIFORNIA.test(rowText(h))).map(h => `${p}: ${h.name.en} (${h.agency.en})`))));

add("sample-counts", "R6", "The numbers in Odelia's sentence are counted from the list it shows", () => {
  const bad: string[] = [];
  for (const p of ["San Jose, CA", "Fremont, CA", "Houston, TX", "Hong Kong", "Paris, France"]) {
    const f = found("Milk tea shop", p), en = foundSay(f, "Milk tea shop", p).en;
    if (f.covered && !en.startsWith(`${f.claimed} license`)) bad.push(`${p} says "${en.slice(0, 40)}" for ${f.claimed} backed rows`);
    if (f.claimed !== f.hits.filter(h => !h.abstain).length) bad.push(`${p}: claimed ${f.claimed}, rows ${f.hits.filter(h => !h.abstain).length}`);
    if (f.abstained && !en.includes(`${f.abstained} more`) && f.covered) bad.push(`${p}: ${f.abstained} rows to ask about, not said`);
  }
  // and no count is typed into the sample's search by hand
  for (const m of body("src/agent.ts", "function match(ctx", "/* ----").matchAll(/["`][^"`]*?\b\d+ (licenses|filings|are new|项许可)/g)) bad.push(`literal count in match(): ${m[0].slice(0, 50)}`);
  return fails(bad);
});

/* ------------------------------ R2, R4: one resolver, honest steps ------------------------------ */

add("one-resolver-surfaces", "R2", "The sample, the signed-in search and Odelia's show_licenses all list what licensesFor returns, with no template or model rows", () => {
  const bad: string[] = [];
  for (const f of ["src/agent.ts", "src/agentCore.ts", "src/live.ts"]) if (!/licensesFor\(/.test(read(f))) bad.push(`${f} doesn't call licensesFor`);
  for (const f of ["src/agent.ts", "src/agentCore.ts", "src/model.ts", "src/live.ts"]) if (/\b(genericMatch|MATCH_SJ|MATCH_FREMONT|groundHits|toHits)\s*[(=:]/.test(read(f))) bad.push(`${f} still defines a second license list`);
  return fails(bad);
});

add("sample-steps-honest", "R4", "The sample's steps name only what ran: no county or city rules, state requirements or irs.gov it never read", () => {
  const m = body("src/agent.ts", "function match(ctx", "/* ----");
  return /checking (county|city) rules|checking state requirements|irs\.gov/i.test(m) ? "match() claims a check it doesn't run" : null;
});

add("us-gaps-said", "R4", "A US place whose own permits aren't in the library says so, never \"a first pass\"", () =>
  fails(["Houston, TX", "Chicago, IL", "Miami, FL", "Fremont, Nebraska"].flatMap(p => { const f = found("Restaurant", p), en = foundSay(f, "Restaurant", p).en; return /first pass/.test(en) || (!f.local && !/aren't in the library|don't have .* in Placetta's library/.test(en)) ? [`${p}: "${en.slice(0, 80)}"`] : []; })));

add("ask-for-country", "R3", "Asked only for a business, Odelia asks for the city and the state or country, never \"city and state\"", () => {
  const bad: string[] = [];
  for (const f of ["src/agent.ts", "src/cloud/Root.tsx", "src/pages.tsx"]) if (/Which city and state\?|在哪个城市和州|哪个城市和州/.test(read(f))) bad.push(f);
  return fails(bad);
});

/* ------------------------------ R3: reading places and businesses ------------------------------ */

const FOOD_YES = ["Milk tea shop", "Bubble tea", "Coffee shop", "Cafe", "Bakery", "Food truck", "Pizzeria", "Ramen bar", "Dim sum restaurant", "Taqueria", "Bistro", "Pub", "Kebab shop", "Wine bar", "Sushi", "Ice cream parlor", "酒吧", "茶餐廳", "奶茶店", "咖啡店", "面包店"];
const FOOD_NO = ["Barbershop", "Barber", "Trucking company", "Steam cleaning", "Bar exam tutoring", "Kitchenware store", "Kitchen supply wholesaler", "Nail salon", "Clothing store", "Accounting firm", "Teak furniture", "Crowbar rental"];
const isFood = (b: string) => previewPlan(b, "San Jose, CA", undefined, { today: "2026-12-05" }).food;
add("business-food", "R3", "A food business is read as food, by the word, in English and Chinese", () =>
  fails([...FOOD_YES.filter(b => !isFood(b)).map(b => `${b} not food`), ...FOOD_NO.filter(b => isFood(b)).map(b => `${b} read as food`)]));

const PLACES: [string, string, string?][] = [
  ["Toronto, CA", "CA", "Toronto"], ["Toronto", "CA", "Toronto"], ["San José, Costa Rica", "CR"], ["Fremont, Nebraska", "US"], ["Fremont, CA", "US", "Fremont"],
  ["San Jose, CA", "US", "San Jose"], ["Los Angeles, CA", "US"], ["Paris, TX", "US"], ["Paris, France", "FR", "Paris"], ["Macau, MO", "MAC", "Macau"],
  ["香港", "HK", "Hong Kong"], ["Atlanta, Georgia", "US", "Atlanta"], ["Tbilisi, Georgia", "GE"], ["West Jordan, UT", "US"], ["Amman, Jordan", "JO", "Amman"],
  ["Vancouver, BC", "CA", "Vancouver"], ["Vancouver, WA", "US"], ["Buenos Aires, Argentina", "AR", "Buenos Aires"], ["Seattle, Washington", "US", "Seattle"],
  // a province between the city and the country's code (bug hunt 2026-12-09: each was planned in California, Delaware or Indiana)
  ["Toronto, ON, CA", "CA", "Toronto"], ["Montréal, QC, CA", "CA", "Montréal"], ["Toronto, Ontario, CA", "CA", "Toronto"], ["Kingston, ON, CA", "CA"],
  ["Halifax, NS, CA", "CA"], ["Berlin, BE, DE", "DE", "Berlin"], ["Mumbai, IN", "IN"], ["Bengaluru, KA, IN", "IN"],
  ["Mission District, SF, CA", "US", "San Francisco"], ["Indianapolis, IN", "US", "Indianapolis"], ["Hollywood, LA, CA", "US"],
];
add("place-reader", "R2 R3", "The place reader puts each place in the right country (and city, where it knows one)", () =>
  fails(PLACES.flatMap(([p, cc, city]) => { const w = worldPlaces(p), got = w.country?.code ?? "US"; return got !== cc || (city && w.city?.en !== city) || (cc === "US" && !city && w.city?.code === "FRE") ? [`${p}: ${got}${w.city ? " " + w.city.en : ""}, want ${cc}${city ? " " + city : ""}`] : []; })));

add("place-reader-guadalajara-spain", "R3", "\"Guadalajara, Spain\" is the Spanish city, not Mexico's", () => {
  const w = worldPlaces("Guadalajara, Spain"); return w.country?.code === "ES" ? null : `read as ${w.country?.code} ${w.city?.en ?? ""}`;
});

add("one-resolver", "R2", "Every surface reads a place the same way: Find licenses, the landing's scope, the plan's places, the place info and the place reader", () =>
  fails([...ABROAD, ...PLACES.map(p => p[0]), "Houston, TX", "New York, NY", "加州圣何塞"].flatMap(p => {
    const abroadFind = found("Restaurant", p).country !== "US", abroadSample = sampleScope(p) === "abroad", abroadInfo = placeInfo(p).country !== "US", abroadPlaces = !placesOf(p).includes("US"), w = worldPlaces(p), abroadWorld = !!w.country && w.country.code !== "US";
    return [abroadSample, abroadInfo, abroadPlaces, abroadWorld].every(x => x === abroadFind) ? [] : [`${p}: find ${abroadFind}, sample ${abroadSample}, info ${abroadInfo}, places ${abroadPlaces}, reader ${abroadWorld}`];
  })));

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

add("form-email-slip", "R7", "An address one slip from a real one (gmail.con) is asked about before it's sent, in both forms, and a real address never is", () => {
  const guides = read("scripts/guides.js"), at = guides.indexOf("const mailSlip = v => {"), end = guides.indexOf("\n  };", at);
  const two = [new Function(`${fn("mailSlip")}; return mailSlip;`)(), new Function(`${guides.slice(at, end + 5)} return mailSlip;`)()] as ((v: string) => string)[];
  const slips: [string, string][] = [["a.b@gmail.con", "a.b@gmail.com"], ["a@gmial.com", "a@gmail.com"], ["a@gmai.con", "a@gmail.com"], ["a@QQ.con", "a@qq.com"], ["a@hotmal.com", "a@hotmail.com"], ["a@yahooo.com", "a@yahoo.com"], ["a@163.cmo", "a@163.com"]];
  const real = ["a@gmail.com", "a@qq.com", "a@163.com", "a@acme.co", "a@acme.cm", "a@acme.om", "a@mail.com", "a@ymail.com", "a@gmx.com", "a@company.com.cn", "a@placetta.com", "a@yahoo.co.jp", "a@naver.com", "a@me.com", "a@live.com", "not an address"];
  return fails(two.flatMap((f, i) => [...slips.filter(([v, to]) => f(v) !== to).map(([v]) => `${i ? "guides" : "landing"}: ${v} -> ${f(v) || "nothing"}`), ...real.filter(v => f(v)).map(v => `${i ? "guides" : "landing"}: ${v} questioned`)]));
});

add("form-email-keyboard", "R7", "An address typed on a Chinese keyboard (lin＠qq。com) is put right before it's checked, in every form, and nothing else is changed", () => {
  const guides = read("scripts/guides.js"), plan = read("src/site/plan.ts"), names = ["landing", "guides", "/plan"], line = /const mailTidy = v => (.*);\n/.exec(guides)?.[1] ?? "";
  const two = [new Function(`${fn("mailTidy")}; return mailTidy;`)(), new Function(`return v => ${line};`)(), tidyEmail] as ((v: string) => string)[];
  const said: [string, string][] = [["lin＠qq。com", "lin@qq.com"], [" lin @ qq.com ", "lin@qq.com"], ["lin@qq，com", "lin@qq,com"], ["lin@qq.com。", "lin@qq.com"], ["ｌｉｎ@163.com", "lin@163.com"], ["Lin.Wu+shop@gmail.com", "Lin.Wu+shop@gmail.com"], ["", ""]];
  const used = [/mailTidy\(Q\.email\)/.test(landing), /mailTidy\(String\(f\.email/.test(guides), /tidyEmail\(raw\)/.test(plan)];
  return fails([...used.map((u, i) => (u ? "" : `${names[i]}: not used where the form is read`)).filter(Boolean), ...two.flatMap((f, i) => said.map(([v, to]) => [v, i === 2 ? to.replace(",", ".") : to]).filter(([v, to]) => f(v) !== to).map(([v, to]) => `${names[i]}: "${v}" -> "${f(v)}", not "${to}"`))]);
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
  return fails(["src/agent.ts", "src/agentCore.ts", "src/model.ts", "src/sampleScope.ts", "src/forms/world.ts", "src/live.ts", "src/plan/find.ts", "src/plan/preview.ts"].filter(f => !scope.test(f)).map(f => `${f} outside the eval's scope`));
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
