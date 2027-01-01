import { parseStoreList, planStores, publishedDays, renewMonths, toWorkspace, planCsv } from "../src/plan";
import { KF_LINKS } from "../src/forms/kindFacts";
import * as FURN from "../src/forms/furniture";
import * as SECT from "../src/forms/sectors";
import { B } from "../src/model";
const eq = (a: unknown, b: unknown, m: string) => { if (JSON.stringify(a) !== JSON.stringify(b)) { console.error("FAIL", m, JSON.stringify(a), "!=", JSON.stringify(b)); process.exitCode = 1; } else console.log("ok  ", m); };
const rows = parseStoreList("Name\tAddress\tOpening\nFlushing\t136-20 Roosevelt Ave, Flushing, NY 11354\t2026-12-15\nIrvine; 4250 Barranca Pkwy, Irvine, CA 92604; 1/20/2027\n500 Main St, Houston, TX 77002");
eq(rows.length, 3, "three rows, header skipped");
eq(rows[0], { name: "Flushing", address: "136-20 Roosevelt Ave, Flushing, NY 11354", opening: "2026-12-15" }, "tab row");
eq(rows[1].opening, "2027-01-20", "US date");
eq(rows[2].name, "500 Main St", "address-only row named by street");
eq(publishedDays(B("Fax: about 4 business days. Mail: about 4 to 5 weeks.", "")), 35, "longest published time");
eq(publishedDays(B("Usually about two weeks.", "")), 14, "word numbers");
eq(publishedDays(undefined), null, "no time");
eq(renewMonths(B("Every two years.", "")), 24, "biennial");
eq(renewMonths(B("Every year by June 30.", "")), 12, "yearly");
eq(renewMonths(B("Valid up to 10 years.", "")), 120, "ten years");
const plans = planStores(rows, "Chinese tea house", [], "2026-10-09");
eq(plans.every(p => p.forms.length > 0), true, "every store has forms");
eq(plans[0].forms.some(f => f.form.where === "NYC" || f.form.where === "NY"), true, "NY store gets NY forms");
eq(plans[1].forms.some(f => f.form.where === "CA"), true, "CA store gets CA forms");
const ss4 = plans[0].forms.find(f => f.form.id === "irs-ss4");
eq(ss4 ? [ss4.days, ss4.daysFrom, ss4.fileBy] : null, [35, "agency", "2026-11-03"], "SS-4 file-by from published time");
const withStats = planStores(rows, "tea", [{ form: "irs-ss4", n: 5, median_days: 10, p90_days: 20, rejected_pct: 0 }], "2026-10-09");
eq(withStats[0].forms.find(f => f.form.id === "irs-ss4")?.daysFrom, "placetta", "our own filings win once there are enough");
const lateP = planStores([{ name: "x", address: "1 A St, Flushing, NY 11354", opening: "2026-10-20" }], "tea", [], "2026-10-09");
eq(lateP[0].late > 0, true, "an opening too soon is flagged late");
const w = toWorkspace(plans, []);
eq(w.stores.length, 3, "three stores added");
eq(new Set(w.stores.map(s => s.id)).size, 3, "unique ids");
eq(w.deadlines.every(d => d.date && d.kind === "due"), true, "file-by deadlines");
eq(planCsv(plans).split("\n")[0].startsWith('"Store"'), true, "csv header");
eq(publishedDays(B("No standard time published; paid expedited service typically takes 2 to 3 business days.", "")), null, "expedited-only times make no deadline");
eq(publishedDays(B("Often issued the same day.", "")), 1, "same day");
eq(publishedDays(B("You may open 22 days after applying, even before the pre-permit inspection.", "")), 22, "NYC food permit 22 days");
const ny = planStores([{ name: "F", address: "136-20 Roosevelt Ave, Flushing, NY 11354", opening: "2027-03-01" }], "tea", [], "2026-10-09")[0];
eq(ny.forms.filter(f => f.days != null).length >= 4, true, "most NY forms now have an agency time");
import { permitsOnOpening } from "../src/plan";
const permits = permitsOnOpening({ name: "F", address: "136-20 Roosevelt Ave, Flushing, NY 11354" }, "tea", "2026-10-09");
eq(permits.length > 0 && permits.every(p => p.expires > "2026-10-09" && p.name.en.includes("(estimated)")), true, "opening a store starts its renewals");
// no filing twice in one plan, in any of the cities the library covers
const titles = (address: string) => planStores([{ name: "x", address, opening: "2027-03-01" }], "restaurant", [], "2026-10-09")[0].forms.map(f => f.form.id);
for (const a of ["1 N First St, San Jose, CA 95112", "1 Market St, San Francisco, CA", "1 Main St, Los Angeles, CA", "1 Main St, Houston, TX", "1 Main St, Flushing, NY 11354"]) {
  const ids = titles(a); eq(ids.length === new Set(ids).size && !ids.includes("sj-btc") && !ids.includes("sf-reg"), true, `no duplicate filing in ${a.split(", ")[1]}`);
}
// Manhattan's postal city is "New York, NY": it gets New York City's filings
eq(titles("123 Broadway, New York, NY 10006").some(id => id.startsWith("nyc-")), true, "a Manhattan address gets NYC filings");
eq(titles("1 Main St, Albany, NY 12207").some(id => id.startsWith("nyc-")), false, "an Albany address doesn't");
// Pasadena and Long Beach have their own health departments: no LA County food permit there
eq(titles("1 Colorado Blvd, Pasadena, CA 91101").some(id => id.startsWith("lac-")), false, "Pasadena doesn't get LA County's food permits");
eq(titles("1 Pine Ave, Long Beach, CA 90802").some(id => id.startsWith("lac-")), false, "Long Beach doesn't either");
eq(titles("1 Main St, Alhambra, CA 91801").some(id => id.startsWith("lac-")), true, "Alhambra does");

// Cost to open (src/cost.ts), checked against the registry for three cities: every published fee counted, every fee the
// registry doesn't publish left out and reported, never guessed; Placetta's own price from the Stripe catalog.
import { previewPlan } from "../src/plan/preview";
import { costToOpen } from "../src/cost";
import { formById, placesOf } from "../src/forms/registry";
import { normalizeState } from "../src/core";
import { CATALOG } from "../supabase/functions/_shared/stripe_catalog.ts";
import { licenseTierOf, SIMPLE } from "../src/pricing";
const opened = (where: string, opening: string) => {
  const p = previewPlan("Milk tea shop", where, opening, { today: "2026-10-17", storeId: "st1" });
  const store = { id: "st1", name: B(where, where), address: where, stage: "opening" as const, plannedOpen: opening, rules: [], logs: [], certs: [], value: { closures: 0, fines: 0, caught: 0 }, apps: p.apps.map(a => a.id) };
  return { p, w: normalizeState("Moonleaf", { business: B("Moonleaf Tea LLC", "月叶茶"), apps: p.apps, deadlines: p.deadlines, stores: [store] }) };
};
const want: Record<string, { usd: number; published: number; unpublished: number; open: string[]; closed: string[] }> = {
  // unpublished counts include the build-out permits and California's food handler card added from the accuracy gold set; Irvine's
  // new LLC also files its $20 Statement of Information (LLC-12)
  "Flushing, NY": { usd: 554.6, published: 7, unpublished: 4, open: ["nyc-fse"], closed: ["nyc-co", "ny-wcb", "nyc-sign", "nyc-dob-alt"] },
  // Irvine's build-out permit (irv-building, src/forms/topcities.ts) joined the plan with the strict accuracy set on
  // 2026-10-21; the city publishes no flat fee for it, so it is the sixth fee left open
  // the coverage audit (2026-10-22) added each state's workers' compensation (src/forms/us-gaps.ts): bought from an
  // insurer, so no agency fee, and one more fee left open in California and Texas (Texas's is the non-subscriber notice)
  "Irvine, CA": { usd: 90, published: 5, unpublished: 7, open: ["ca-llc-1", "ca-llc-12"], closed: ["irv-license", "irv-building", "oc-plan-check", "oc-health-permit", "ca-food-handler", "ca-workers-comp"] },
  "Houston, TX": { usd: 325, published: 5, unpublished: 8, open: ["tx-205", "tx-503"], closed: ["hou-food-dealer", "hou-plan-review", "hou-co", "hou-buildout", "tx-workers-comp"] },
};
const cents = (n: number) => Math.round(n * 100) / 100;
for (const [where, x] of Object.entries(want)) {
  const { p, w } = opened(where, "2027-03-01");
  const c = costToOpen(w, { today: "2026-10-17" });
  // the registry, read directly: what the plan's forms publish
  const forms = p.apps.map(a => (a.official ? formById(a.official) : undefined));
  eq(cents(c.agencyUSD), cents(forms.reduce((s, f) => s + (f?.fee ?? 0), 0)), `${where}: agency fees add up exactly what the registry publishes`);
  eq([cents(c.agencyUSD), c.published, c.unpublished], [x.usd, x.published, x.unpublished], `${where}: $${x.usd} published across ${x.published} permits, ${x.unpublished} not published`);
  eq(c.fees.filter(f => f.fee == null).length, forms.filter(f => !f || f.fee == null).length, `${where}: every fee the registry leaves open stays open`);
  eq(x.closed.every(id => c.fees.find(f => f.app === "pv-" + id)?.fee === null), true, `${where}: ${x.closed.join(", ")} say "not published", with no amount`);
  eq(x.open.every(id => c.fees.find(f => f.app === "pv-" + id)?.fee === formById(id)!.fee && c.fees.find(f => f.app === "pv-" + id)?.source === formById(id)!.info), true, `${where}: published fees carry the agency's page`);
  // the simple model (every new workspace, and the sample): each permit at its list price, complex ones at $999,
  // what staff complete themselves free (src/pricing.ts)
  const tiers = w.apps.filter(a => a.status !== "approved").map(a => licenseTierOf(a.name.en));
  const simple = tiers.reduce((s, t) => s + (t === "complex" ? SIMPLE.complexOnApprovalUsd : t === "license" ? SIMPLE.licenseOnApprovalUsd : 0), 0) + SIMPLE.planStoreMonthUsd * 12 * Math.max(1, (w.stores ?? []).length);
  eq(c.placettaUSD, simple, `${where}: Placetta is each new license at its list price plus the store plan's first year ($${simple})`);
  eq(tiers.includes("complex") && tiers.includes("license"), true, `${where}: a restaurant opening has both standard and complex licenses`);
  eq(c.totalUSD, cents(x.usd + simple), `${where}: the total is what's known, nothing more`);
  const legacy = costToOpen(w, { today: "2026-10-17", billing: { plan: "none", model: "legacy" } });
  eq(legacy.placetta.map(r => r.amount), [CATALOG.food.cents / 100, CATALOG.essentials.cents / 100], `${where}: a legacy customer still sees the food opening fee and a year of Essentials, from the Stripe catalog`);
  eq(!!c.landing && c.landing === p.projectedOpen, true, `${where}: the time to open is the opening path's date`);
}
{
  // the plan in billing: Pro, a comped account, and an entry plan already paid; a complex store is quoted, never priced
  const { w } = opened("Flushing, NY", "2027-03-01");
  eq(costToOpen(w, { today: "2026-10-17", billing: { plan: "monthly", tier: "pro", model: "legacy" } }).placetta.map(r => r.amount), [6500, 3588], "Pro: a year of Pro instead");
  eq(costToOpen(w, { today: "2026-10-17", billing: { plan: "monthly", comped: true } }).placettaUSD, 0, "comped: nothing to pay");
  const entry = costToOpen(w, { today: "2026-10-17", billing: { plan: "entry", entryMarkets: 1, model: "legacy" } });
  eq([entry.placetta.at(-1)?.paid, entry.placettaUSD], [true, 8288], "an entry plan already paid is shown, not charged again");
  eq(costToOpen(w, { today: "2026-10-17", billing: { plan: "monthly", paidLocations: 12 } }).placettaUSD, 0, "10 or more stores on the plan: every new license included");
  eq(costToOpen(w, { today: "2026-10-17", billing: { plan: "monthly", paidLocations: 1 } }).placetta.some(r => r.paid && r.amount === 0), true, "on the store plan: the plan is shown as theirs, new licenses still priced");
  const complex = costToOpen({ ...w, stores: w.stores!.map(s => ({ ...s, kind: "complex" }) as typeof s) }, { today: "2026-10-17", billing: { plan: "none", model: "legacy" } });
  eq([complex.placetta[0].amount, complex.quoted, complex.placettaUSD], [null, 1, 1788], "a liquor or build-out store is quoted by the team, not guessed");
  // a permit that isn't in the registry is never counted, whatever amount sits on it
  const odd = costToOpen({ ...w, apps: [...w.apps, { ...w.apps[0], id: "x", official: undefined, fees: [{ label: B("Fee", "费用"), amount: 999 }] }] }, { today: "2026-10-17" });
  eq([odd.agencyUSD, odd.unpublished], [costToOpen(w, { today: "2026-10-17" }).agencyUSD, 5], "an amount the registry doesn't publish is never added");
}

// An importer of tea or coffee deals in food: FDA's facility registration, and never CPSC's product certificate (the Consumer
// Product Safety Act excludes food, 15 U.S.C. 2052(a)(5)(I)). A furniture brand with "teak" or a "coffee table" is not food.
{
  const ids = (what: string, where: string) => previewPlan(what, where, "2027-03-01", { today: "2026-10-22" }).apps.map(a => a.official);
  const tea = ids("Tea importer", "Houston, TX"), coffee = ids("Coffee bean importer, online seller", "Los Angeles, CA"), zh = ids("茶叶进口商", "Houston, TX");
  eq([tea.includes("fda-ffr"), tea.includes("cpsc-cert"), tea.includes("cbp-5106")], [true, false, true], "a tea importer gets FDA registration and CBP's importer form, not CPSC's certificate");
  eq([coffee.includes("fda-ffr"), coffee.includes("cpsc-cert")], [true, false], "so does a coffee importer selling online");
  eq([zh.includes("fda-ffr"), zh.includes("cpsc-cert")], [true, false], "and one described in Chinese (茶叶进口商)");
  const teak = ids("Teak furniture importer", "Houston, TX"), tables = ids("Coffee table and dining table store", "Dallas, TX");
  eq([teak.includes("fda-ffr"), teak.includes("cpsc-cert"), tables.includes("fda-ffr")], [false, true, false], "teak furniture and coffee tables aren't food; the furniture importer keeps its CPSC certificate");
}

// The lifecycle beyond the permits (src/forms/lifecycle.ts, src/plan/also.ts, src/plan/intake.ts), in the founder's
// format: grouped lines, each with a numbered source footnote; filings, label checklists and what an agency decides kept
// apart; the intake asks only the questions that apply, one at a time.
import { LIFECYCLE } from "../src/forms/lifecycle";
import { FORMS as LIBRARY } from "../src/forms/registry";
import { KIND_FACTS as FACTS } from "../src/forms/kinds";
import { alsoText } from "../src/plan/also";
import { intakeQuestions } from "../src/plan/intake";
import { ASSEMBLY_AT, seatsFact, seatsSaid } from "../src/plan/seats";
import { readStart } from "../src/plan/line";
import { officialSource } from "./eval/official";
{
  const T = "2026-10-23";
  eq(LIFECYCLE.flatMap(i => (i.refs ?? []).filter(r => !LIBRARY.some(f => f.id === r))), [], "every lifecycle item's registry filing exists");
  eq(LIFECYCLE.filter(i => i.fact && !FACTS.some(k => k.id === i.fact)).map(i => i.id), [], "every lifecycle label's kinds fact exists");
  eq(new Set(LIFECYCLE.map(i => i.id)).size, LIFECYCLE.length, "lifecycle ids are unique");
  eq(LIFECYCLE.filter(i => i.source && !officialSource(i.source.url)).map(i => i.id), [], "every lifecycle source is an official page");
  eq(LIFECYCLE.filter(i => i.source?.quote && i.source.quote.split(/\s+/).length >= 25).map(i => i.id), [], "every lifecycle quote is under 25 words");
  eq(LIFECYCLE.filter(i => i.kind === "advisory" && !i.decides).map(i => i.id), [], "every advisory item names who decides");
  eq(LIFECYCLE.filter(i => i.kind === "checklist" && !i.verify).map(i => i.id), [], "every checklist item says where to verify it");
  eq(LIFECYCLE.filter(i => !i.source?.quote && i.fee != null).map(i => i.id), [], "no fee on an unverified item");

  // the founder's example: an upholstered furniture manufacturer opening in San Francisco
  const sf = previewPlan("Upholstered furniture manufacturer", "San Francisco, CA", "2027-04-01", { today: T, manufactures: true });
  const line = (id: string) => sf.also.find(a => a.id === id)?.line.en ?? "";
  eq(line("life-formation"), "Company formation (California LLC-1, $70, plus the $800 annual LLC tax), if you haven't formed a US company yet.", "SF: formation with the $800 tax, as the founder wrote it");
  eq(line("life-employer"), "State employer registration (free), within 15 days of paying over $100 in wages.", "SF: EDD within 15 days of $100 in wages");
  eq(line("life-workers-comp"), "Workers' compensation insurance, required with even one employee.", "SF: workers' comp with one employee");
  eq(line("life-bhgs-retail"), "California retail furniture dealer's license (Bureau of Household Goods and Services), if you sell upholstered furniture. Fee not confirmed.", "SF: the BHGS retail license, fee not confirmed");
  // Planning asks the affidavit of "any applicant seeking a permit for any of the uses that may be considered formula
  // retail" (read 2026-12-13), chain or not, and decides from it whether the business is a chain: a step in true words,
  // never an "only if you have 11 or more other locations" line (docs/LESSONS.md, 2026-12-13)
  for (const [what, o] of [["Upholstered furniture manufacturer", { manufactures: true }], ["Dumpling restaurant", {}], ["Clothing boutique", {}], ["Coffee shop", { entity: "existing" as const, buildout: false }]] as const) {
    const p = previewPlan(what, "San Francisco, CA", "2027-04-01", { today: T, ...o });
    const step = p.apps.find(a => (a.official ?? a.id) === "sf-formula-retail");
    eq(!!step && /chain or not/.test(JSON.stringify(step)) && !/Only for chains/.test(JSON.stringify(step)), true, `SF ${what}: the formula retail affidavit is a step for a shop, chain or not`);
    eq(p.also.filter(a => /formula/i.test(a.id + a.line.en) || /11 or more other locations/.test(a.line.en)).map(a => a.id), [], `SF ${what}: no condition line says only chains file it`);
  }
  eq(previewPlan("Law office", "San Francisco, CA", "2027-04-01", { today: T }).apps.some(a => (a.official ?? a.id) === "sf-formula-retail"), false, "SF: a law office files no formula retail affidavit");
  // Planning's affidavit lists the uses it controls (read 2026-12-18) and names no professional service or office: an
  // accountant, a consultant, an architect or an agency is an office by its trade, not only by the word "office"; an
  // office supply store is a shop by its counter (docs/AUTONOMY.md item 33, docs/LESSONS.md 2026-12-18)
  const affidavit = (what: string) => previewPlan(what, "San Francisco, CA", "2027-04-01", { today: T }).apps.some(a => (a.official ?? a.id) === "sf-formula-retail");
  for (const what of ["Consulting business", "Accounting firm", "CPA firm", "Architecture firm", "Engineering firm", "Marketing agency", "Bookkeeping", "Furniture store consulting", "会计师事务所", "咨询公司", "建筑设计事务所"])
    eq(affidavit(what), false, `SF ${what}: an office files no formula retail affidavit`);
  for (const what of ["Office supply store", "Post office box rental", "Design shop", "Architecture bookstore", "Clothing boutique", "Coffee shop"])
    eq(affidavit(what), true, `SF ${what}: a counter that sells files the formula retail affidavit`);
  // a business whose own words say it has live entertainment (docs/AUTONOMY.md items 8 and 10, 2026-12-13): the city's
  // entertainment permit is a step, claimed from the page read that day, and the "if you plan" line isn't said beside it
  {
    const T13 = "2026-12-13";
    const step = (what: string, where: string, id: string) => previewPlan(what, where, "2027-04-01", { today: T13 }).apps.find(a => (a.official ?? a.id) === id);
    const facts = (what: string, where: string) => ((previewPlan(what, where, "2027-04-01", { today: T13 }) as unknown as { facts?: { id: string }[] }).facts ?? []).map(f => f.id);
    for (const what of ["Jazz bar", "Restaurant with live music on weekends", "Karaoke restaurant", "Coffee shop with open mic nights", "卡拉OK餐厅"]) {
      const s = step(what, "Los Angeles, CA", "la-police-ces");
      eq([!!s, /We'll confirm/.test(s?.name.en ?? "")], [true, false], `LA ${what}: the Police Commission's café entertainment permit is a step, claimed`);
      eq(facts(what, "Los Angeles, CA").includes("la-police-entertainment"), false, `LA ${what}: no "if you plan entertainment" line beside the step`);
    }
    for (const what of ["Restaurant with live music", "Restaurant with a DJ on Fridays", "驻唱餐厅", "Wine bar with live jazz"]) {
      const s = step(what, "San Francisco, CA", "sf-llp");
      eq([!!s, /We'll confirm/.test(s?.name.en ?? "")], [true, false], `SF ${what}: the Limited Live Performance permit is a step, claimed`);
      eq(facts(what, "San Francisco, CA").includes("sf-live-performance"), false, `SF ${what}: no "if you plan live music" line beside the step`);
    }
    for (const [what, where] of [["Restaurant", "Los Angeles, CA"], ["Restaurant, no live music", "Los Angeles, CA"], ["Food truck with live music", "Los Angeles, CA"], ["Restaurant", "San Francisco, CA"], ["DJ equipment store", "Los Angeles, CA"], ["Live music booking agency", "San Francisco, CA"]] as const) {
      const p = previewPlan(what, where, "2027-04-01", { today: T13 });
      eq(p.apps.some(a => ["la-police-ces", "sf-llp"].includes(a.official ?? a.id)), false, `${what} in ${where}: no entertainment permit step`);
    }
    eq(facts("Restaurant", "Los Angeles, CA").includes("la-police-entertainment"), true, "LA restaurant whose words say nothing: the line keeps its \"if you plan\"");
    eq(previewPlan("Jazz bar", "Los Angeles, CA", "2027-04-01", { today: T13 }).conflicts, [], "LA jazz bar: the police permit is not read as the permit to open");
  }
  // Chicago's Public Place of Amusement license (docs/AUTONOMY.md item 35, 2026-12-18): a step for a restaurant whose
  // words say live music, karaoke or a DJ, claimed from BACP's page; its exceptions said on it; the "if you plan" line
  // only for one whose words say nothing
  {
    const T18 = "2026-12-18";
    const plan = (what: string, where = "Chicago, IL") => previewPlan(what, where, "2027-04-01", { today: T18 });
    const facts = (what: string) => ((plan(what) as unknown as { facts?: { id: string }[] }).facts ?? []).map(f => f.id);
    for (const what of ["Restaurant with live music", "Karaoke restaurant", "Jazz bar", "Restaurant with a DJ on Fridays", "卡拉OK餐厅"]) {
      const s = plan(what).apps.find(a => (a.official ?? a.id) === "chi-ppa");
      eq([!!s, /We'll confirm/.test(s?.name.en ?? ""), s?.source?.quote], [true, false, "A Public Place of Amusement license (PPA) is required to produce, present, or conduct any type of amusement."], `Chicago ${what}: the Public Place of Amusement license is a step, claimed from BACP's sentence`);
      eq(facts(what).includes("chi-amusement"), false, `Chicago ${what}: no "if you plan" line beside the step`);
    }
    const how = LIBRARY.find(f => f.id === "chi-ppa")!.how.en;
    eq([/fewer than 100 people/.test(how), /eight or fewer/.test(how)], [true, true], "Chicago: the step says who the City Code leaves out");
    for (const what of ["Restaurant", "Restaurant, no live music", "Food truck with live music", "DJ equipment store", "Live music booking agency"])
      eq(plan(what).apps.some(a => (a.official ?? a.id) === "chi-ppa"), false, `Chicago ${what}: no Public Place of Amusement step`);
    eq(facts("Restaurant").includes("chi-amusement"), true, "Chicago restaurant whose words say nothing: the line keeps its \"if you plan\"");
    eq(plan("Restaurant with live music", "Houston, TX").apps.some(a => (a.official ?? a.id) === "chi-ppa"), false, "Houston: no Chicago license");
  }
  // New York City and Houston, live music (docs/AUTONOMY.md item 35, 2026-12-19): no City permit to file for the music
  // itself, so no step; the line each city's own page supports, for a restaurant whether its words say music or not
  {
    const T19 = "2026-12-19";
    const facts = (what: string, where: string) => ((previewPlan(what, where, "2027-04-01", { today: T19 }) as unknown as { facts?: { id: string }[] }).facts ?? []).map(f => f.id);
    for (const what of ["Restaurant with live music", "Karaoke restaurant", "Restaurant", "Coffee shop"]) {
      eq(facts(what, "New York, NY").includes("nyc-no-cabaret"), true, `NYC ${what}: no City cabaret license, said`);
      eq(facts(what, "Houston, TX").includes("hou-sound-permit"), true, `Houston ${what}: the sound permit's condition, said`);
    }
    for (const what of ["Food truck with live music", "Retail store", "DJ equipment store"]) {
      eq(facts(what, "New York, NY").includes("nyc-no-cabaret"), false, `NYC ${what}: no cabaret line`);
      eq(facts(what, "Houston, TX").includes("hou-sound-permit"), false, `Houston ${what}: no sound permit line`);
    }
    eq(facts("Restaurant with live music", "Chicago, IL").some(id => id === "nyc-no-cabaret" || id === "hou-sound-permit"), false, "Chicago: neither city's line");
    const hou = FACTS.find(k => k.id === "hou-sound-permit")!;
    eq([/300 feet of a residence/.test(hou.text.en), /2 a\.m\. and 8 a\.m\./.test(hou.text.en)], [true, true], "Houston: the line names the permit's condition and the hours it never covers");
    eq(previewPlan("Restaurant with live music", "New York, NY", "2027-04-01", { today: T19 }).apps.some(a => /cabaret/i.test(a.name.en)), false, "NYC: no cabaret step");
  }
  eq(["life-law-label", "life-tb117", "life-tsca-label"].every(id => sf.also.find(a => a.id === id)?.group === "labels"), true, "SF: the law label, TB 117-2013 and TSCA labels are labels");
  eq(sf.also.find(a => a.id === "life-prop65-furniture")?.group, "decides", "SF: Prop 65 is OEHHA's to decide");
  const txt = alsoText(sf.also, sf.have, "en");
  eq(["You may also need these", "Because you manufacture, your products may also need labels", "Sources"].every(h => txt.split("\n").includes(h)), true, "SF: the founder's headings");
  const body = txt.split("\nSources\n")[0];
  eq(/[•·]|^\s*[-*] /m.test(txt) || /(^|[^\d.,$])0\d/.test(body), false, "no bullets or leading zeros in the text");
  eq(/\[1\] California Secretary of State: https:\/\/bpd\.cdn\.sos\.ca\.gov\/llc\/forms\/llc-1\.pdf, "Articles of Organization/.test(txt), true, "footnotes carry the agency, link and the page's words");
  eq(alsoText(sf.also, sf.have, "zh").includes("因为您自己生产，产品可能还需要这些标签"), true, "the Chinese headings");

  // a tea shop gets no product labels; an importer's labels say why; a dresser brand gets the tip-over rule
  const tea = previewPlan("Tea shop", "New York, NY", "2027-04-01", { today: T });
  eq(tea.also.some(a => a.group === "labels"), false, "a tea shop has no product label lines");
  eq(tea.also.some(a => a.id === "nyc-sick-leave" && !a.verified), true, "NYC sick leave abstains: its page refused automated reads");
  const dressers = previewPlan("Dresser importer", "Newark, NJ", "2027-04-01", { today: T });
  eq(dressers.also.some(a => a.id === "cpsc-sturdy" && a.verified), true, "dressers get the STURDY rule");
  const cos = previewPlan("Cosmetics brand selling online", "Austin, TX", "2027-04-01", { today: T, manufactures: true });
  eq(["life-mocra-facility", "life-mocra-listing", "cosmetic-ingredients", "cosmetics-no-certificate"].every(id => cos.also.some(a => a.id === id)), true, "a cosmetics maker gets MoCRA, the ingredient label and the no-certificate note");
  eq(cos.also.some(a => a.id === "tx-economic-nexus" || a.id === "tx-marketplace"), false, "a Texas seller isn't told Texas's remote seller rules");
  const london = previewPlan("Cosmetics brand", "London, UK", "2027-04-01", { today: T });
  eq(london.also.map(a => a.id).sort(), ["gb-cosmetics-rp", "gb-cosmetics-scpn"], "abroad, only that country's lines (no California, no US)");

  // the intake: one question at a time, only those that apply
  const keys = (w: string) => intakeQuestions(w).map(q => q.key);
  eq(keys("Milk tea shop"), ["employees", "foreignOwned"], "a tea shop is asked only about staff and who owns it");
  eq(keys("Furniture importer"), ["employees", "manufactures", "upholstered", "children", "online", "foreignOwned"], "a furniture importer isn't asked whether it imports");
  eq(keys("Dresser brand"), ["employees", "manufactures", "imports", "children", "online", "foreignOwned"], "a dresser brand isn't asked about upholstery");
  eq(keys("Cosmetics brand selling online"), ["employees", "manufactures", "imports", "foreignOwned"], "a cosmetics brand isn't asked about children's products or selling online");
  const no = previewPlan("Furniture store", "San Francisco, CA", "2027-04-01", { today: T, upholstered: false });
  eq([no.apps.some(a => a.official === "ca-bhgs-retail"), no.also.some(a => a.id === "life-law-label")], [false, false], "answering no to upholstery drops the BHGS license and the law label");
}

// The founder's six places (Dec 6): every permit a franchise restaurant needs, the ones that turn on a condition said as
// such; Palo Alto's own steps from its own pages; a long line keeps what changes the plan
{
  const T6 = "2026-12-06";
  const { readStart } = await import("../src/plan/line");
  const pa = previewPlan("Franchise restaurant", "Palo Alto, CA", "2027-04-01", { today: T6 });
  const held = (p: ReturnType<typeof previewPlan>, id: string) => p.apps.some(a => a.official === id && !a.abstain);
  eq(["pal-registry", "pal-building", "pal-occupancy"].map(id => held(pa, id)), [true, true, true], "Palo Alto: the business registry, the building permit and the certificate of use and occupancy, each claimed from the city's page");
  const epa = previewPlan("Restaurant", "East Palo Alto, CA", "2027-04-01", { today: T6 });
  eq(epa.apps.some(a => (a.official ?? "").startsWith("pal-")), false, "East Palo Alto never takes Palo Alto's steps");
  const also = (p: ReturnType<typeof previewPlan>) => p.also.map(a => a.id);
  const la = previewPlan("Franchise restaurant", "Los Angeles, CA", "2027-04-01", { today: T6 });
  eq(["life-alcohol", "life-alcohol-cup", "life-rbs", "life-fdd", "life-franchise-ca"].map(id => also(la).includes(id)), [true, true, true, true, true], "LA franchise restaurant: the liquor licence, the city's alcohol approval, server training, the FDD and the franchisor's California registration, each with its condition");
  const ny = previewPlan("Franchise restaurant", "New York, NY", "2027-04-01", { today: T6 });
  eq(["life-alcohol", "life-fdd", "life-franchise-ny"].map(id => also(ny).includes(id)), [true, true, true], "NYC franchise restaurant: the SLA licence if it serves alcohol, the FDD and New York's franchise registration");
  eq(ny.also.find(a => a.id === "life-alcohol")?.agency.en, "New York State Liquor Authority", "the liquor licence is the state's own");
  const sfBar = previewPlan("Restaurant serving beer and wine", "San Francisco, CA", "2027-04-01", { today: T6 });
  eq([held(sfBar, "ca-abc"), held(sfBar, "ca-abc-rbs"), also(sfBar).includes("life-alcohol"), also(sfBar).includes("life-rbs")], [true, true, false, false], "a restaurant that serves alcohol gets the licence and server training in its plan, not again under 'may also need'");
  const plain = previewPlan("Restaurant", "Los Angeles, CA", "2027-04-01", { today: T6 });
  eq(also(plain).some(id => id === "life-fdd" || id.startsWith("life-franchise")), false, "a restaurant that isn't a franchise gets no franchise steps");
  eq(readStart("Restaurant with a bar serving beer, wine and cocktails in Los Angeles, CA")?.what, "Restaurant serving alcohol", "a long line keeps the alcohol it named");
  eq(readStart("We are opening our second franchised hot pot restaurant location with a patio in Irvine, CA")?.what?.startsWith("Franchise"), true, "a long line keeps the franchise it named");
}

// "make 9.5 all around" (Dec 6): Hong Kong's liquor licence and every city's outdoor seating permit said with their
// condition, in that place's own currency, never in a US plan
{
  const T6 = "2026-12-06";
  const hk = previewPlan("Restaurant", "Hong Kong", "2027-04-01", { today: T6 });
  eq(hk.also.find(a => a.id === "life-alcohol")?.agency.en.includes("Liquor Licensing Board"), true, "Hong Kong: the liquor licence, if it serves alcohol, is the Liquor Licensing Board's");
  const ny = previewPlan("Restaurant", "New York, NY", "2027-04-01", { today: T6 });
  eq(ny.also.find(a => a.id === "life-outdoor")?.agency.en, "NYC Department of Transportation", "NYC: Dining Out, if it seats people outside");
  const paris = previewPlan("Restaurant", "Paris, France", "2027-04-01", { today: T6 });
  eq(!!paris.also.find(a => a.id === "life-outdoor"), true, "Paris: the terrasse permit, if it seats people outside");
  const la = previewPlan("Restaurant", "Los Angeles, CA", "2027-04-01", { today: T6 });
  const usd = (id?: string) => { const f = LIBRARY.find(x => x.id === id); return !f?.currency || f.currency === "USD"; };
  eq(la.also.filter(a => a.registry).every(a => usd(a.registry)), true, "a US plan never takes another country's filing");
  // each California city the founder named: its own outdoor seating filing, read on its page (Dec 6)
  const laOut = la.also.find(a => a.id === "life-outdoor");
  eq([laOut?.agency.en, laOut?.verified, laOut?.registry], ["City of Los Angeles Bureau of Engineering", true, "la-sidewalk-dining"], "Los Angeles: the sidewalk dining R-permit, claimed from the city's page");
  const sf = previewPlan("Restaurant", "San Francisco, CA", "2027-04-01", { today: T6 });
  const sfOut = sf.also.find(a => a.id === "life-outdoor");
  eq([sfOut?.title.en, sfOut?.fee, sfOut?.verified], ["Sidewalk seating registration", 0, true], "San Francisco: sidewalk tables are a free registration since August 2025, not a permit");
  const sj = previewPlan("Restaurant", "San Jose, CA", "2027-04-01", { today: T6 });
  eq(sj.also.find(a => a.id === "life-outdoor")?.registry, "sj-sidewalk-seating", "San José: Public Works' Al Fresco seating permit");
  const patio = previewPlan("Restaurant with a patio", "New York, NY", "2027-04-01", { today: T6 });
  eq(patio.also.some(a => a.id === "life-outdoor"), false, "a plan that already holds the patio permit doesn't list it again");
  // the remaining cities of the outdoor item (docs/AUTONOMY.md, Dec 9): each one's own form, read on its page that day
  const pal = previewPlan("Restaurant", "Palo Alto, CA", "2027-04-01", { today: "2026-12-09" });
  const palOut = pal.also.find(a => a.id === "life-outdoor");
  eq([palOut?.registry, palOut?.title.en, palOut?.verified, palOut?.agency.en], ["pal-parklet", "Parklet permit", true, "City of Palo Alto Public Works, Engineering Services"], "Palo Alto: Public Works' Parklet Encroachment Permit, claimed from the city's page");
  eq(palOut?.line.en.includes("parklet in the parking lane"), true, "Palo Alto: said with its own condition, a parklet");
  const hkOut = previewPlan("Restaurant", "Hong Kong", "2027-04-01", { today: "2026-12-09" }).also.find(a => a.id === "life-outdoor");
  eq([hkOut?.registry, hkOut?.title.en, hkOut?.verified], ["hk-fehd-outside-seating", "Outside seating approval", true], "Hong Kong: the FEHD's outside seating approval (FEHB 197), already in the library, now said as the condition");
  eq(LIBRARY.find(x => x.id === "hk-fehd-outside-seating")?.currency, "HKD", "Hong Kong's outside seating is said in its own currency");
  const palPatio = previewPlan("Restaurant with a patio", "Palo Alto, CA", "2027-04-01", { today: "2026-12-09" });
  eq([palPatio.also.some(a => a.id === "life-outdoor"), palPatio.apps.some(x => x.official === "pal-parklet")], [false, true], "Palo Alto with a patio: the parklet permit is a step, not an also line");
  // a dining room of 75 or more in New York City (docs/AUTONOMY.md item 1, Dec 9): the Department of Buildings' own
  // certificate, said with its count, never a step (a plan doesn't know the seats)
  const nyc = previewPlan("Restaurant", "New York, NY", "2027-04-01", { today: "2026-12-09" });
  const poa = nyc.also.find(a => a.id === "life-assembly");
  eq([poa?.registry, poa?.verified, poa?.agency.en, poa?.group], ["nyc-paco", true, "NYC Department of Buildings", "also"], "New York City: the Place of Assembly certificate, claimed from DOB's page");
  eq(poa?.line.en, "Place of Assembly certificate, if 75 or more people can eat or drink inside at once.", "New York City: said with its count, 75 or more inside");
  eq(poa?.sources[0].quote?.includes("75 or more members of the public gather indoors"), true, "its footnote quotes DOB's sentence with the count");
  eq(nyc.apps.some(x => x.official === "nyc-paco"), false, "the certificate is a condition, never a step every restaurant is told to file");
  eq(previewPlan("Restaurant", "Los Angeles, CA", "2027-04-01", { today: "2026-12-09" }).also.some(a => a.id === "life-assembly"), false, "not said where the library holds no such certificate");
  eq(previewPlan("Retail store", "New York, NY", "2027-04-01", { today: "2026-12-09" }).also.some(a => a.id === "life-assembly"), false, "a shop isn't told about a dining room's certificate");
  eq(previewPlan("Restaurant", "New York, NY", "2027-04-01", { today: "2027-06-01" }).also.find(a => a.id === "life-assembly")?.verified, false, "past 90 days unread, the line abstains (fail closed)");
  // grease in San Francisco (docs/AUTONOMY.md item 1, Dec 9): the Public Utilities Commission's FOG page, said for a
  // kitchen that cooks; a tea shop hears it turns on whether it cooks; quoted, and withheld past 90 days unread
  const sfR = previewPlan("Restaurant", "San Francisco, CA", "2027-04-01", { today: "2026-12-09" });
  const sfFog = sfR.facts.find(f => f.id === "sf-grease-restaurant");
  eq([sfFog?.agency.en, sfFog?.source.url, sfFog?.source.quote.includes("cook food")], ["San Francisco Public Utilities Commission", "https://www.sfpuc.gov/programs/pretreatment-program/fats-oils-grease-fog-control", true], "San Francisco restaurant: grease capturing equipment, quoted from the SFPUC's page");
  const sfTea = previewPlan("Bubble tea shop", "San Francisco, CA", "2027-04-01", { today: "2026-12-09" });
  eq([sfTea.facts.some(f => f.id === "sf-grease-drinks"), sfTea.facts.some(f => f.id === "sf-grease-restaurant")], [true, false], "San Francisco tea shop: grease equipment depends on whether the kitchen cooks");
  eq(previewPlan("Restaurant", "Oakland, CA", "2027-04-01", { today: "2026-12-09" }).facts.some(f => f.id.startsWith("sf-grease")), false, "not said outside San Francisco");
  eq(previewPlan("Retail store", "San Francisco, CA", "2027-04-01", { today: "2026-12-09" }).facts.some(f => f.id.startsWith("sf-grease")), false, "a shop isn't told about a kitchen's grease");
  const sfLate = previewPlan("Restaurant", "San Francisco, CA", "2027-04-01", { today: "2027-06-01" });
  eq([sfLate.facts.some(f => f.id === "sf-grease-restaurant"), sfLate.withheld.includes("sf-grease-restaurant")], [false, true], "past 90 days unread, the grease line is withheld (fail closed)");
  // San Francisco's place of assembly permit (docs/AUTONOMY.md item 12, Dec 9): a condition with its count, no longer a step
  // every restaurant is given; a step once the words say enough seats, here and in New York City
  const SF = "San Francisco, CA", NY = "New York, NY";
  const assembly = (what: string, where: string, o: { seats?: number; today?: string } = {}) => {
    const p = previewPlan(what, where, "2027-04-01", { today: "2026-12-09", ...o });
    return { step: p.apps.some(x => x.official === "sf-fire-assembly" || x.official === "nyc-paco"), line: p.also.find(a => a.id === "life-assembly"), p };
  };
  for (const what of ["Restaurant", "12-seat coffee shop", "Restaurant with 49 seats", "Restaurant with 60 seats on the patio"]) {
    const a = assembly(what, SF);
    eq([a.step, a.line?.registry, a.line?.verified], [false, "sf-fire-assembly", true], `San Francisco, "${what}": the place of assembly permit is a claimed condition, not a step`);
  }
  eq(assembly("Restaurant", SF).line?.line.en, "Place of Assembly permit ($446), if 50 or more people will gather in your business at any time.", "San Francisco: said with the City's own count and the Fire Department's fee");
  for (const [what, where] of [["60-seat restaurant", SF], ["Restaurant that seats 50", SF], ["80座火锅店", SF], ["80座火鍋店", NY], ["75-seat restaurant", NY]]) {
    const a = assembly(what, where), row = a.p.apps.find(x => x.official === "sf-fire-assembly" || x.official === "nyc-paco");
    eq([a.step, !!row?.abstain, a.line], [true, false, undefined], `${where}, "${what}": enough seats said, so the permit is a claimed step and the condition is gone`);
  }
  eq([assembly("60-seat restaurant", NY).step, assembly("60-seat restaurant", NY).line?.registry], [false, "nyc-paco"], "New York City: 60 seats is under its 75, so it stays a condition");
  eq([assembly("Restaurant", SF, { seats: 80 }).step, assembly("120-seat restaurant", "Oakland, CA").step], [true, false], "seats on file count too; a city whose page we haven't read gets no step");
  eq(assembly("60-seat restaurant", SF, { today: "2027-06-01" }).p.apps.find(x => x.official === "sf-fire-assembly")?.abstain !== undefined, true, "past 90 days unread, the step abstains (fail closed)");
  for (const [where, a] of Object.entries(ASSEMBLY_AT)) eq(new RegExp(`\\b${a.people} (people )?or more\\b`).test(LIBRARY.find(f => f.id === a.form)?.proof?.quote ?? ""), true, `${where}: the count ${a.people} is the one its form's own quote states`);
  for (const [said, n] of [["60-seat diner", 60], ["seats 60", 60], ["seating for up to 120 people", 120], ["50-60 seats", 50], ["capacity of 1,200", 1200], ["可容纳60人的餐厅", 60], ["80個座位", 80], ["seating 40 inside, 60 seats outside", 40],
    ["patio seating for 60", undefined], ["外摆60座", undefined], ["Pizza shop, 1500 sq ft", undefined], ["seats $60 each", undefined], ["Restaurant", undefined],
    ["120席", 120], ["80석", 80], ["90 asientos", 90], ["80 couverts", 80], ["80 Sitzplätze", 80], ["80 coperti", 80], ["a 100-cover bistro", 100], ["Seats: 80", 80], ["max occupancy 120", 120], ["a 200-person venue", 200],
    ["80 asientos en la terraza", undefined], ["seating for 4 tables", undefined], ["100 lugares de estacionamiento", undefined]] as const) eq(seatsSaid(said), n, `seats said: "${said}"`);
  const seatFact = (v: string) => [{ label: { en: "Seats" }, value: { en: v } }];
  eq([seatsFact(seatFact("80"), 1), seatsFact(seatFact("80"), 2), seatsFact(seatFact("30 inside, 50 outside"), 1), seatsFact([], 1)], [80, undefined, undefined, undefined], "the Seats fact counts for a business with one location, and only as a plain number");
  eq(readStart("Can you help me open a restaurant that seats 80 people with a full bar in San Francisco, CA")?.what, "80-seat restaurant serving alcohol", "a long first line keeps its seats");
  // a space that wasn't a restaurant, and live music, in San Francisco (item 1, Dec 9)
  const ids = (what: string, where: string, today = "2026-12-09") => previewPlan(what, where, "2027-04-01", { today }).facts.map(f => f.id);
  eq(["sf-change-of-use", "sf-live-performance"].map(id => [ids("Restaurant", SF), ids("Coffee shop", SF), ids("Bakery", SF), ids("Retail store", SF), ids("Restaurant", "Oakland, CA"), ids("Restaurant", SF, "2027-06-01")].map(x => x.includes(id))),
    [[true, true, false, false, false, false], [true, true, false, false, false, false]], "San Francisco restaurants and cafés hear of the change of use and the live performance permit; nobody else does, nor past 90 days unread");
  // entertainment and valet in Los Angeles (docs/AUTONOMY.md item 1, Dec 9): the Board of Police Commissioners' permits,
  // each with its condition, quoted from the LAPD's own pages; never in Louisiana, never for a shop; withheld past 90 days
  const laR = previewPlan("Restaurant", "Los Angeles, CA", "2027-04-01", { today: "2026-12-09" });
  const laEnt = laR.facts.find(f => f.id === "la-police-entertainment"), laValet = laR.facts.find(f => f.id === "la-police-valet");
  eq([laEnt?.agency.en, laEnt?.source.url, laEnt?.source.quote.includes("café entertainment establishments"), laEnt?.text.en.startsWith("If you plan entertainment")], ["Los Angeles Board of Police Commissioners", "https://www.lapdonline.org/police-commission/cid/permit-processing-section/", true, true], "Los Angeles restaurant: entertainment takes a Police Commission permit, said with its condition and quoted");
  eq([laValet?.source.quote.includes("all valet companies"), laValet?.text.en.startsWith("If you offer valet parking")], [true, true], "Los Angeles restaurant: valet parking takes a Police Commission permit, said with its condition");
  const laCafe = previewPlan("Coffee shop", "Los Angeles, CA", "2027-04-01", { today: "2026-12-09" });
  eq([laCafe.facts.some(f => f.id === "la-police-entertainment"), laCafe.facts.some(f => f.id === "la-police-valet")], [true, false], "Los Angeles coffee shop: the café entertainment permit, not valet");
  eq(previewPlan("Restaurant", "New Orleans, LA", "2027-04-01", { today: "2026-12-09" }).facts.some(f => f.id.startsWith("la-police")), false, "never in Louisiana, whose postal code is LA");
  eq(previewPlan("Restaurant", "Pasadena, CA", "2027-04-01", { today: "2026-12-09" }).facts.some(f => f.id.startsWith("la-police")), false, "not said outside the City of Los Angeles");
  eq(previewPlan("Retail store", "Los Angeles, CA", "2027-04-01", { today: "2026-12-09" }).facts.some(f => f.id.startsWith("la-police")), false, "a shop isn't told about a restaurant's entertainment or valet");
  const laLate = previewPlan("Restaurant", "Los Angeles, CA", "2027-04-01", { today: "2027-06-01" });
  eq([laLate.facts.some(f => f.id.startsWith("la-police")), laLate.withheld.includes("la-police-valet")], [false, true], "past 90 days unread, the Police Commission lines are withheld (fail closed)");
  // a business with no premises of its own (a truck, a cart, a home kitchen) is told nothing about a building, its plan
  // review or a room customers come into (bug hunt, Dec 9): a coffee cart in Los Angeles was told about café
  // entertainment, a home bakery about customer restrooms, a coffee truck in New York about a grease interceptor
  for (const [what, at] of [["Coffee cart", "Los Angeles, CA"], ["Boba tea cart", "San Francisco, CA"], ["Coffee truck", "New York, NY"], ["Home bakery", "Los Angeles, CA"], ["Cottage bakery", "San Francisco, CA"], ["Home bakery", "New York, NY"]] as const) {
    const ids = previewPlan(what, at, "2027-04-01", { today: "2026-12-09" }).facts.map(f => f.id);
    eq(ids.filter(id => /^(la-police|nyc-grease|sf-grease|ca-takeout-restrooms)/.test(id)), [], `${what} in ${at}: no premises fact (grease, restrooms, entertainment, valet)`);
  }
  eq(previewPlan("Home bakery", "Los Angeles, CA", "2027-04-01", { today: "2026-12-09" }).facts.some(f => f.id === "ca-wholesale-bakery"), true, "a home bakery still hears about selling wholesale");
  eq(previewPlan("Bakery", "San Francisco, CA", "2027-04-01", { today: "2026-12-09" }).facts.map(f => f.id).filter(id => /sf-grease|ca-takeout/.test(id)).length, 2, "a bakery with a shop still gets grease and restrooms");
  // an address that names a county is in its unincorporated area: no city's steps, though the county bears a city's name
  // (bug hunt, Dec 9): "Los Angeles County, CA" took the City of Los Angeles's business tax and Police Commission permits
  for (const [at, county, city] of [["Los Angeles County, CA", "LAC", "LA"], ["Unincorporated Los Angeles County, CA", "LAC", "LA"], ["LA County, CA", "LAC", "LA"], ["洛杉矶县", "LAC", "LA"], ["Sacramento County, CA", "SACC", "SAC"], ["San Diego County, CA", "SDC", "SDG"], ["Dallas County, TX", "DALLASC", "DAL"], ["Miami-Dade County, FL", "MDC", "MIA"]] as const) {
    const ps = placesOf(at);
    eq([ps.includes(county), ps.includes(city)], [true, false], `${at}: the county's steps, not the city's`);
  }
  eq(previewPlan("Restaurant", "Los Angeles County, CA", "2027-04-01", { today: "2026-12-09" }).facts.some(f => f.id.startsWith("la-police")), false, "unincorporated LA County isn't told about the City's Police Commission");
  for (const [at, city] of [["Los Angeles, CA", "LA"], ["Sacramento, CA", "SAC"], ["Dallas, TX", "DAL"], ["Miami, FL", "MIA"], ["洛杉矶", "LA"], ["洛杉矶县阿罕布拉", "ALH"]] as const) eq(placesOf(at).includes(city), true, `${at} is still the city`);
  // the kinds' facts are plain data in src/forms/kindFacts.ts (so the server packs them); its copies of seven links
  // still equal their originals
  eq(Object.entries(KF_LINKS).filter(([k, v]) => ({ ...FURN, ...SECT } as Record<string, unknown>)[k] !== v).map(([k]) => k), [], "kindFacts.ts's links equal furniture.ts's and sectors.ts's");
  // a furniture plant is a factory (Dec 9): until then "furniture factory" took the furniture brand's path and got none of
  // a plant's air or stormwater filings, in North Carolina or Los Angeles; a furniture brand or "manufacturer" still doesn't
  const plant = (where: string, what = "Furniture factory") => previewPlan(what, where, "2027-04-01", { today: "2026-12-09", imports: true, manufactures: true });
  const ncPlant = plant("Charlotte, NC"), laPlant = plant("Los Angeles, CA");
  eq(["nc-air-permit", "nc-ncg18"].map(id => ncPlant.apps.some(a => a.official === id)), [true, true], "a furniture factory in North Carolina: the air permit and NCG180000, the furniture plants' stormwater permit");
  eq(["scaqmd-permit-lac", "ca-igp"].map(id => laPlant.apps.some(a => a.official === id)), [true, true], "a furniture factory in Los Angeles: South Coast AQMD's permit to construct and the industrial stormwater permit");
  eq(["us-tsca-label", "ca-carb-composite", "ca-tb117-label"].map(id => laPlant.facts.some(f => f.id === id)), [true, true, true], "a furniture factory keeps its products' label facts (TSCA Title VI, CARB's composite wood label, TB 117-2013)");
  eq(plant("Charlotte, NC", "Furniture brand").apps.some(a => a.official === "nc-ncg18" || a.official === "nc-air-permit"), false, "a furniture brand gets no plant permits");
  eq(previewPlan("Factory", "Charlotte, NC", "2027-04-01", { today: "2026-12-09" }).apps.some(a => a.official === "nc-ncg18"), false, "NCG180000 is the furniture plants' permit, not every factory's");
  // the plant's permits in the furniture states beyond California, Texas and North Carolina, and OSHA's two (Dec 9)
  // and Virginia, Pennsylvania, Ohio and Michigan (Dec 9, later): before them a plant there had no such row at all
  for (const [where, ids] of [["Tupelo, MS", ["ms-air-permit", "ms-isw"]], ["Jasper, IN", ["in-air-permit", "in-isw"]], ["Dalton, GA", ["ga-air-permit", "ga-igp"]], ["Morristown, TN", ["tn-air-permit", "tn-tmsp"]],
    ["Martinsville, VA", ["va-air-permit", "va-isw"]], ["Lancaster, PA", ["pa-plan-approval", "pa-pag03"]], ["Archbold, OH", ["oh-ptio", "oh-isw"]], ["Grand Rapids, MI", ["mi-pti", "mi-isw"]]] as const) {
    const f = previewPlan("Furniture factory", where, "2027-04-01", { today: "2026-12-09", imports: true, manufactures: true, employees: true });
    eq(ids.map(id => f.apps.some(a => a.official === id)), [true, true], `a furniture factory in ${where}: the state's air and stormwater permits`);
    eq(["osha-injury-records", "osha-wood-dust"].map(id => (f.also ?? []).some(a => a.id === id)), [true, true], `a furniture factory in ${where}: OSHA's injury records and wood dust rules`);
  }
  const shop = previewPlan("Furniture store", "Atlanta, GA", "2027-04-01", { today: "2026-12-09", employees: true });
  eq([shop.apps.some(a => a.official === "ga-air-permit"), (shop.also ?? []).some(a => a.id.startsWith("osha-"))], [false, false], "a furniture store gets no plant permits and no plant's OSHA items");
  for (const where of ["Richmond, VA", "Philadelphia, PA", "Columbus, OH", "Detroit, MI"]) {
    const st = previewPlan("Furniture store", where, "2027-04-01", { today: "2026-12-09", employees: true });
    eq(st.apps.filter(a => /^(va-air-permit|va-isw|pa-plan-approval|pa-pag03|oh-ptio|oh-isw|mi-pti|mi-isw)$/.test(a.official ?? "")).map(a => a.official), [], `a furniture store in ${where} gets no plant permits`);
  }
}
// The factory pass's land rules (2026-12-08) are about who owns the company, never where the furniture is made: a US
// company selling sofas made in China is not barred from Florida land, and CFIUS reviews a foreign buyer of any furniture
// business, a warehouse included. Read through kindFactsAt, which picks the facts for a business and its places.
import { kindFactsAt, kindsOf } from "../src/forms/kinds";
{
  const land = ["us-cfius-land", "fl-land-china", "tx-land-sb17"];
  const at = (what: string, places: string[], have: Record<string, boolean> = {}) => kindFactsAt(kindsOf(what), places, have).map(k => k.id).filter(id => land.includes(id));
  eq(at("Furniture showroom selling sofas made in China", ["US", "FL"]), [], "a US-owned showroom selling China-made sofas in Florida gets no land ban or CFIUS review");
  eq(at("Chinese-style furniture store", ["US", "TX"]), [], "a US-owned Chinese-style furniture store in Texas gets no land restriction");
  eq(at("国产家具门店", ["US", "FL"]), [], "a US-owned store of 国产 furniture gets no land ban");
  eq(at("Furniture importer, China-made beds", ["US", "FL"], { foreignOwned: true }), ["us-cfius-land", "fl-land-china"], "a foreign-owned importer of China-made beds in Florida gets CFIUS and Florida's ban");
  eq(at("Furniture importer, China-made beds", ["US", "TX"], { foreignEntity: true }), ["us-cfius-land", "tx-land-sb17"], "a company formed abroad importing China-made beds in Texas gets CFIUS and S.B. 17");
  eq(at("Furniture importer", ["US", "TX"], { foreignOwned: true }), ["us-cfius-land"], "CFIUS reviews any foreign buyer near a base, not only one selling China-made furniture");
  const wh = previewPlan("Furniture warehouse for China-made sofas", "Houston, TX", "2027-04-01", { today: "2026-12-08", foreignOwned: true });
  const whFacts = kindFactsAt(kindsOf("Furniture warehouse for China-made sofas"), ["US", "TX"], { foreignOwned: true }).filter(k => k.site).map(k => k.id);
  eq([whFacts, wh.facts.some(f => !["us-cfius-land", "tx-land-sb17"].includes(f.id) && f.kinds.includes("furniture"))], [["us-cfius-land", "tx-land-sb17"], false], "a foreign-owned furniture warehouse gets the land rules and no labelling facts");
}
// Seats that arrive after the plan (docs/AUTONOMY.md item 9, 2026-12-14): the floor plan's Seats fact, or a store's own
// seats, puts the city's place of assembly permit in that store's plan by itself, with why, and the "if" line goes.
import { firstWorkspace } from "../src/plan/start";
import { seatsCarried, seatsCarry } from "../src/plan/seatsLines";
import { areaCarried, areaCarry, areaOnFile, areaSet, sqftTyped } from "../src/plan/areaLines";
import { seatsApplied, seatsSet, seatsSteps } from "../src/plan/seatsStep";
import { askKey, docArea, docSeats, markAsked, planSqft } from "../src/plan/seatsDoc";
{
  const T = "2026-12-14";
  const start = (what: string, city: string, state: string, months = 4) => firstWorkspace({ what, city, state, lang: "en", months, address: `500 Main St, ${city}, ${state}`, now: new Date("2026-12-14T12:00:00Z") }).state;
  const seat = (w: ReturnType<typeof start>, v: string, source = "From floor-plan.pdf") => ({ ...w, facts: [...w.facts, { id: "f-seats", group: "operations" as const, label: B("Seats", "座位"), value: B(v, v), source: B(source, "来自 floor-plan.pdf") }] });
  const sf = start("Restaurant", "San Francisco", "CA");
  eq([sf.apps.some(a => a.official === "sf-fire-assembly"), sf.firstPlan?.also?.some(l => l.id === "life-assembly")], [false, true], "San Francisco, no seats known: the permit is a condition line, not a step");
  eq(seatsSteps(sf, T).added, [], "nothing is added before the seats are known");
  const r = seatsSteps(seat(sf, "80"), T), row = r.ws.apps.find(a => a.official === "sf-fire-assembly");
  eq([r.added.map(a => [a.form, a.seats, a.at]), !!row, row?.abstain, r.ws.stores![0].apps!.includes(row?.id ?? "?"), r.ws.firstPlan?.also?.some(l => l.id === "life-assembly")],
    [[["sf-fire-assembly", 80, 50]], true, undefined, true, false], "80 seats from the floor plan: the Fire Department's permit is a step of the store's plan, claimed, and the 'if' line is gone");
  eq(/^Added because the Seats on file \(from floor-plan\.pdf\) says 80, and San Francisco Fire Department asks for this at 50 or more: "Place of Assembly permit If 50 people/.test(row?.next?.en ?? ""), true, "the step says why: the seats, where they came from, the city's count and its own words");
  eq(seatsSteps(r.ws, T).added, [], "run again, nothing more is added");
  eq(seatsSteps(seat(sf, "30"), T).added, [], "30 seats is under San Francisco's 50: the condition stays");
  eq(seatsSteps(seat(sf, "30 inside, 50 outside"), T).added, [], "a count that isn't a plain number isn't read");
  eq(seatsSteps({ ...seat(sf, "80"), declined: [{ official: "sf-fire-assembly", name: B("x", "x"), at: "2026-12-13" }] }, T).added, [], "the owner said it isn't needed: never added back");
  eq(seatsSteps(seat(sf, "80"), "2027-06-01").added, [], "past 90 days unread, no step (fail closed): the condition line stays");
  const nyc = start("Restaurant", "New York", "NY");
  eq([seatsSteps(seat(nyc, "80"), T).added.map(a => a.form), seatsSteps(seat(nyc, "60"), T).added], [["nyc-paco"], []], "New York City: 80 seats brings its certificate, 60 doesn't");
  eq(seatsSteps(seat(start("Restaurant", "Oakland", "CA"), "120"), T).added, [], "a city whose page Placetta hasn't read gets no step");
  eq(seatsSteps(seat(start("Taco truck", "San Francisco", "CA"), "80"), T).added, [], "a truck is never a place of assembly");
  eq(seatsSteps(seat(start("Restaurant", "San Francisco", "CA", 0), "80"), T).added, [], "a store already open isn't given an opening permit");
  eq(seatsSteps(seat(start("Clothing boutique", "San Francisco", "CA"), "80"), T).added, [], "a shop isn't given a dining room's permit");
  // two stores: the Seats fact doesn't say whose seats they are; a store's own seats do
  const two = { ...sf, locations: [...sf.locations, { id: "ny", name: B("New York", "纽约"), county: B("New York", "纽约"), state: "active" as const }],
    stores: [...sf.stores!, { ...sf.stores![0], id: "ny", name: B("New York, 9 Pell St", "纽约"), address: "9 Pell St, New York, NY", apps: [] }] };
  eq(seatsSteps(seat(two, "80"), T).added, [], "with two stores the Seats fact counts for neither");
  const own = seatsSteps({ ...two, stores: two.stores.map(s => (s.id === "ny" ? { ...s, seats: 90 } : s)) }, T);
  eq([own.added.map(a => [a.store, a.form]), own.ws.stores!.find(s => s.id === "ny")!.apps!.includes(own.added[0]?.app ?? "?"), own.ws.stores!.find(s => s.id !== "ny")!.apps!.some(id => /assembly|paco/.test(id))],
    [[["ny", "nyc-paco"]], true, false], "the New York store's own 90 seats: its certificate goes on its plan, not the other store's");
  const ap = seatsApplied(seat(sf, "80"), T);
  eq([ap.ws.audit[0]?.action.en, ap.ws.audit[0]?.object.en, /says 80/.test(ap.ws.audit[0]?.detail?.en ?? "")], ["Added to the plan", "Fire Department place of assembly permit", true], "the audit trail says what was added and why");
  // the owner's own count, typed on the store's page (docs/AUTONOMY.md item 36): that store alone, audited as theirs,
  // and the permit the count now calls for added in the same change
  const typed = seatsSet(two, "ny", 90, T), nyT = typed.ws.stores!.find(s => s.id === "ny")!;
  eq([typed.ok, nyT.seats, typed.added.map(a => [a.store, a.form, a.seats]), nyT.apps!.includes(typed.added[0]?.app ?? "?"), typed.ws.stores!.find(s => s.id !== "ny")!.seats],
    [true, 90, [["ny", "nyc-paco", 90]], true, undefined], "seats typed on the New York store's page: saved on it alone, and its Place of Assembly certificate is a step of its plan");
  eq(typed.ws.audit.slice(0, 2).map(a => [a.actor, a.action.en]).reverse(), [["you", "Set how many it holds"], ["agent", "Added to the plan"]], "the audit trail: the owner set the count, then the step was added");
  const lowT = seatsSet(two, "ny", 40, T);
  eq([lowT.ok, lowT.ws.stores!.find(s => s.id === "ny")!.seats, lowT.added], [true, 40, []], "40 seats: saved, and nothing added (under New York City's 75)");
  eq(seatsSet(typed.ws, "ny", 40, T).ws.apps.some(a => a.official === "nyc-paco"), true, "a lower count never takes a step out of the plan");
  eq([seatsSet(two, "ny", 0, T).ok, seatsSet(two, "ny", 2.5, T).ok, seatsSet(two, "ny", 100000, T).ok, seatsSet(two, "nowhere", 90, T).ok, seatsSet(two, "ny", -3, T).ws === two],
    [false, false, false, false, true], "a count that isn't 1 to 99,999 whole people, or a store that isn't there, changes nothing");
  const cleared = seatsSet(typed.ws, "ny", undefined, T);
  eq([cleared.ok, "seats" in cleared.ws.stores!.find(s => s.id === "ny")!, cleared.ws.audit[0].action.en], [true, false, "Cleared how many it holds"], "an empty count clears it, audited");
  eq(seatsSet(typed.ws, "ny", 90, T).ws === typed.ws, true, "the same count again changes nothing");
  // Seats said later reach the forms too (docs/AUTONOMY.md item 100): the store's own open lines that ask for seats alone
  const F = (id: string, en: string, value = "", from?: string) => ({ id, label: B(en, en), value, ...(from ? { from: B(from, from) } : {}) });
  const health = (status: string, fields: ReturnType<typeof F>[], id = "nyh") => ({ id, name: B("Health permit", "卫生许可"), status, fields, checklist: [], official: "x" }) as unknown as Workspace["apps"][number];
  const withForms = (apps: Workspace["apps"], seats?: number): Workspace => ({ ...two, apps: [...two.apps, ...apps],
    stores: two.stores.map(s => (s.id === "ny" ? { ...s, apps: apps.map(a => a.id), ...(seats ? { seats } : {}) } : s)) });
  const form = withForms([health("draft", [F("seats", "Number of seats"), F("cap", "Seating capacity", "60"), F("out", "Number of seats outside"), F("both", "Seats and hours of operation"), F("ph", "Business phone")])]);
  const set90 = seatsSet(form, "ny", 90, T), h90 = set90.ws.apps.find(a => a.id === "nyh")!;
  eq([h90.fields.map(f => f.value), h90.fields[0].from?.en, set90.lines.map(l => l.line)], [["90", "60", "", "", ""], "From Stores", ["Number of seats"]],
    "90 typed on the store's page goes on its health permit's empty seats line, From Stores; a count someone typed, the tables outside and a line asking for more stay");
  const set60 = seatsSet(set90.ws, "ny", 60, T).ws.apps.find(a => a.id === "nyh")!;
  eq(set60.fields.map(f => f.value).slice(0, 2), ["60", "60"], "corrected to 60: the 90 Placetta wrote follows it");
  eq(seatsSet(set90.ws, "ny", undefined, T).ws.apps.find(a => a.id === "nyh")!.fields[0].value, "", "cleared: the count Placetta wrote goes with it");
  const typedIn = withForms([health("draft", [F("seats", "Number of seats", "85")])], 90);
  eq(seatsSet(typedIn, "ny", 60, T).ws.apps.find(a => a.id === "nyh")!.fields[0].value, "85", "a count someone typed on the form is never changed");
  const copied = withForms([health("draft", [F("seats", "Number of seats", "90", "From this location's details")])], 90);
  eq(seatsSet(copied, "ny", 70, T).ws.apps.find(a => a.id === "nyh")!.fields[0].value, "70", "a copied store's count from its own form follows the corrected one");
  for (const st of ["ready", "filing", "review", "approved"])
    eq(seatsSet(withForms([health(st, [F("seats", "Number of seats")])]), "ny", 90, T).ws.apps.find(a => a.id === "nyh")!.fields[0].value, "", `a form ${st} is never touched`);
  const other = { ...form, stores: form.stores!.map(s => (s.id === "ny" ? { ...s, apps: [] } : { ...s, apps: [...(s.apps ?? []), "nyh"] })) };
  eq(seatsSet(other, "ny", 90, T).ws.apps.find(a => a.id === "nyh")!.fields[0].value, "", "another store's form never takes this store's count");
  eq(seatsCarried(set90.lines)?.en, "The seats are on Health permit too.", "she says where the count went");
  // a form made later takes the count on file, and with one store the Seats fact on file (a floor plan, the owner's answer)
  const later = withForms([health("draft", [F("seats", "Number of seats")])], 120);
  eq(seatsCarry(later, "ny", undefined, new Set(["nyh"])).ws.apps.find(a => a.id === "nyh")!.fields[0].value, "120", "a form prepared after the count was given takes it");
  const oneStore = { ...seat(sf, "80"), apps: [...sf.apps, health("draft", [F("seats", "Number of seats")], "sfh")] };
  eq(seatsCarry(oneStore, oneStore.stores![0].id, undefined, new Set(["sfh"])).ws.apps.find(a => a.id === "sfh")!.fields[0].value, "80", "one store: the Seats fact fills its forms");
  eq(seatsCarry(withForms([health("draft", [F("seats", "Number of seats")])]), "ny", undefined).lines, [], "no count on file: nothing filled");
  // Square footage said later reaches the forms too (docs/AUTONOMY.md item 119): kept on the store, carried as the seats are
  const sized = withForms([health("draft", [F("sq", "Square footage"), F("tot", "Total sq ft", "2,400"), F("pat", "Square footage of the outdoor patio"), F("lot", "Lot area (square feet)"), F("both", "Seats and square footage"), F("fa", "Floor area of the premises")])]);
  const a18 = areaSet(sized, "ny", 1800), n18 = a18.ws.apps.find(a => a.id === "nyh")!;
  eq([a18.ok, a18.ws.stores!.find(s => s.id === "ny")!.sqft, n18.fields.map(f => f.value), n18.fields[0].from?.en, a18.lines.map(l => l.line), a18.ws.audit[0].action.en],
    [true, 1800, ["1800", "2,400", "", "", "", "1800"], "From Stores", ["Square footage", "Floor area of the premises"], "Set the square footage"],
    "1,800 sq ft on the store's page: its empty size lines take it; a size someone typed, the patio, the lot and a line asking for more stay");
  eq(areaSet(a18.ws, "ny", 2000).ws.apps.find(a => a.id === "nyh")!.fields.map(f => f.value), ["2000", "2,400", "", "", "", "2000"], "corrected to 2,000: the 1,800 Placetta wrote follows it");
  eq(areaSet(a18.ws, "ny", undefined).ws.apps.find(a => a.id === "nyh")!.fields[0].value, "", "cleared: the size Placetta wrote goes with it");
  const guessed = withForms([health("draft", [{ ...F("sq", "Square footage", "1500", "Estimate from 60 seats"), confirm: true }])]);
  const g = areaSet(guessed, "ny", 1750).ws.apps.find(a => a.id === "nyh")!.fields[0];
  eq([g.value, g.confirm, g.from?.en], ["1750", undefined, "From Stores"], "Odelia's estimate nobody confirmed gives way to the store's own size, and needs no confirming");
  eq(seatsSet(withForms([health("draft", [{ ...F("seats", "Number of seats", "60", "Estimate"), confirm: true }])]), "ny", 60, T).ws.apps.find(a => a.id === "nyh")!.fields[0].confirm, undefined, "an estimate that matches the count on file is the count on file: no confirming");
  const copiedSq = { ...withForms([health("draft", [F("sq", "Square footage", "1,800", "From this location's details")])]) };
  const cs = { ...copiedSq, stores: copiedSq.stores!.map(s => (s.id === "ny" ? { ...s, replica: { source: "sf", at: T, reused: [], sqft: "1,800" } } : s)) };
  eq([areaOnFile(cs.stores!.find(s => s.id === "ny")!), areaSet(cs, "ny", 1650).ws.apps.find(a => a.id === "nyh")!.fields[0].value], [1800, "1650"], "a copied store's size from the batched form is on file, and a corrected one follows it onto the form");
  for (const st of ["ready", "filing", "review", "approved"])
    eq(areaSet(withForms([health(st, [F("sq", "Square footage")])]), "ny", 1800).ws.apps.find(a => a.id === "nyh")!.fields[0].value, "", `a form ${st} never takes a new size`);
  eq(areaSet({ ...sized, stores: sized.stores!.map(s => (s.id === "ny" ? { ...s, apps: [] } : { ...s, apps: [...(s.apps ?? []), "nyh"] })) }, "ny", 1800).ws.apps.find(a => a.id === "nyh")!.fields[0].value, "", "another store's form never takes this store's size");
  eq([areaSet(sized, "ny", 0).ok, areaSet(sized, "ny", 12.5).ok, areaSet(sized, "ny", 1e7).ok, areaSet(sized, "nowhere", 900).ok], [false, false, false, false], "a size that isn't 1 to 9,999,999 whole square feet, or a store that isn't there, changes nothing");
  eq(areaSet(a18.ws, "ny", 1800).ws === a18.ws, true, "the same size again changes nothing");
  eq([sqftTyped("1,800"), sqftTyped("1800 sq ft"), sqftTyped("１８００"), sqftTyped("about 1800"), sqftTyped("")], [1800, 1800, 1800, undefined, undefined], "sizes as people type them");
  const laterSq = withForms([health("draft", [F("sq", "Square footage")])]);
  eq(areaCarry({ ...laterSq, stores: laterSq.stores!.map(s => (s.id === "ny" ? { ...s, sqft: 950 } : s)) }, "ny", undefined, new Set(["nyh"])).ws.apps.find(a => a.id === "nyh")!.fields[0].value, "950", "a form prepared after the size was given takes it");
  eq(areaCarried(a18.lines)?.en, "The square footage is on Health permit too.", "she says where the size went");
  // Seats read off a floor plan with several stores (docs/AUTONOMY.md item 118): the store the plan names takes the count
  const plan = (seats: string, more: { label: string; value: string }[] = []) => [{ label: "Seats", value: seats, quote: `Seating: ${seats}` }, ...more.map(m => ({ ...m, quote: m.value }))];
  const byApp = withForms([health("draft", [F("seats", "Number of seats")])]);
  const pa = docSeats(byApp, { name: "pell-plan.pdf", app: "nyh" }, plan("90"));
  eq([pa.kind, pa.kind === "store" && pa.store.id, pa.kind === "store" && pa.n, pa.kind === "store" && pa.by], ["store", "ny", 90, "application"], "a plan uploaded to the New York store's health permit: its 90 seats are that store's");
  const pd = docSeats(two, { name: "plan.pdf" }, plan("90", [{ label: "Address", value: "9 Pell St, New York, NY" }]));
  eq([pd.kind, pd.kind === "store" && pd.store.id, pd.kind === "store" && pd.by], ["store", "ny", "address"], "a plan whose printed address is 9 Pell St: the New York store's");
  eq(docSeats(two, { name: "plan.pdf" }, plan("90", [{ label: "Address", value: "9 Pell Street, New York, NY 10013" }])).kind, "store", "the same place written more fully is still that store");
  eq(docSeats(two, { name: "plan.pdf" }, plan("90")).kind, "whose", "a plan that names no store: nobody's, she asks whose");
  eq(docSeats(two, { name: "plan.pdf" }, plan("90", [{ label: "Address", value: "77 Elm St, Boston, MA 02110" }])).kind, "whose", "an address that is no store's here: never put on a store");
  eq(docSeats(byApp, { name: "plan.pdf", app: "nyh" }, plan("90", [{ label: "Address", value: "500 Main St, San Francisco, CA" }])).kind, "whose", "the application names one store and the address another: nobody's");
  eq(docSeats(two, { name: "plan.pdf" }, plan("90"), "ny").kind, "store", "in the New York store's own job, a plan that names no other is that store's");
  eq(docSeats(two, { name: "plan.pdf" }, plan("90", [{ label: "Address", value: "500 Main St, San Francisco, CA" }]), "ny").kind, "whose", "in the New York store's job, a plan of the San Francisco store is never put on New York");
  eq(docSeats({ ...two, stores: two.stores.map(s => (s.id === "ny" ? { ...s, seats: 90 } : s)) }, { name: "p", app: undefined }, plan("90"), "ny").kind, "same", "the same count already on the store: nothing changes");
  const pdif = docSeats({ ...two, stores: two.stores.map(s => (s.id === "ny" ? { ...s, seats: 70 } : s)) }, { name: "p" }, plan("90"), "ny");
  eq([pdif.kind, pdif.kind === "differs" && pdif.had], ["differs", 70], "a count the owner set is never overwritten by a document: both go to the person");
  eq([docSeats(sf, { name: "p" }, plan("90")).kind, docSeats(two, { name: "p" }, plan("90 inside, 20 outside"), "ny").kind, docSeats(two, { name: "p" }, [...plan("90"), ...plan("60")], "ny").kind, docSeats(two, { name: "p" }, [{ label: "Hand sinks", value: "2", quote: "2" }], "ny").kind],
    ["none", "none", "none", "none"], "one store (the Seats fact counts), a count that isn't a number, two counts in one plan, or no seats: nothing here");
  // A plan's file name says whose (docs/AUTONOMY.md item 120): one store's own word or a place only its address is in
  const three = { ...two, stores: [...two.stores, { ...two.stores[1], id: "as", name: B("Astoria", "阿斯托利亚"), address: "31-10 Steinway St, Astoria, NY 11103", apps: [] }] };
  const pn = docSeats(three, { name: "astoria-floor-plan.pdf" }, plan("64"));
  eq([pn.kind, pn.kind === "store" && pn.store.id, pn.kind === "store" && pn.by], ["store", "as", "name"], "astoria-floor-plan.pdf with no application and no address: the Astoria store's, by its name");
  eq((r => r.kind === "store" && r.store.id)(docSeats(three, { name: "Queens floor plan.pdf" }, plan("64"))), "as", "a borough only one store's address is in names that store");
  eq((r => r.kind === "store" && r.store.id)(docSeats(three, { name: "scan.pdf", tag: B("Astoria floor plan", "阿斯托利亚平面图") }, plan("64"))), "as", "the document's label names the store the same way");
  eq((r => r.kind === "store" && r.store.id)(docSeats(three, { name: "san-francisco-seating.pdf" }, plan("64"))), two.stores[0].id, "the San Francisco store's own city in the name");
  eq(docSeats(three, { name: "astoria-and-san-francisco-plans.pdf" }, plan("64")).kind, "whose", "a name that fits two stores: nobody's, she asks");
  eq(docSeats(three, { name: "floor-plan-v2.pdf" }, plan("64")).kind, "whose", "a name that says no store: nobody's, as before");
  eq(docSeats(three, { name: "boston-floor-plan.pdf" }, plan("64")).kind, "whose", "a city that is no store's: never put on a store");
  eq(docSeats({ ...three, stores: three.stores.map(s => (s.id === "ny" ? { ...s, apps: ["nyh"] } : s)) }, { name: "astoria-floor-plan.pdf", app: "nyh" }, plan("64")).kind, "whose", "the name says Astoria and the application another store: nobody's");
  eq(docSeats(three, { name: "astoria-floor-plan.pdf" }, plan("64"), "ny").kind, "whose", "in the Pell St store's job, a plan named for Astoria is never put on Pell St");
  eq((r => r.kind === "store" && r.store.id)(docSeats(three, { name: "astoria-floor-plan.pdf" }, plan("64"), "as")), "as", "in Astoria's own job its plan is Astoria's");
  eq(docSeats(three, { name: "astoria-floor-plan.pdf" }, plan("64", [{ label: "Address", value: "9 Pell St, New York, NY" }])).kind, "whose", "the name says Astoria and the printed address Pell St: nobody's");
  eq((r => r.kind === "store" && r.by)(docSeats(three, { name: "astoria-floor-plan.pdf" }, plan("64", [{ label: "Address", value: "31-10 Steinway St, Astoria, NY 11103" }]))), "address", "name and address agree: the address is the reason given");
  // The plan's floor area on the same store (docs/AUTONOMY.md item 121): the seats' rule, then onto the store's size lines
  const fa = (v: string, label = "Floor area") => ({ label, value: v, quote: `${label}: ${v}` });
  const ar = docArea(byApp, { name: "pell-plan.pdf", app: "nyh" }, [...plan("90"), fa("1,800 sq. ft.")]);
  eq([ar.kind, ar.kind === "store" && ar.store.id, ar.kind === "store" && ar.n, ar.kind === "store" && ar.by], ["store", "ny", 1800, "application"], "a plan on the New York store's health permit: its 1,800 sq ft are that store's");
  eq((r => r.kind === "store" && r.store.id)(docArea(three, { name: "astoria-floor-plan.pdf" }, [fa("1,250 SF", "Square footage")])), "as", "named for Astoria: Astoria's size, as its seats are");
  eq((r => r.kind === "store" && r.store.id)(docArea(two, { name: "plan.pdf" }, [fa("2200", "Total sq ft"), { label: "Address", value: "9 Pell St, New York, NY", quote: "9 Pell St" }])), "ny", "the printed address names the store");
  eq((r => r.kind === "store" && [r.store.id, r.by].join(" "))(docArea(sf, { name: "floor-plan.pdf" }, [fa("1,400 ft²")])), `${sf.stores![0].id} only`, "one store: a plan that names no other place is that store's");
  eq([docArea(two, { name: "plan.pdf" }, [fa("1800")]).kind, docArea(three, { name: "astoria-and-san-francisco-plans.pdf" }, [fa("1800")]).kind, docArea(sf, { name: "p" }, [fa("1800"), { label: "Address", value: "77 Elm St, Boston, MA 02110", quote: "77 Elm St" }]).kind, docArea(three, { name: "astoria-floor-plan.pdf" }, [fa("1800")], "ny").kind],
    ["whose", "whose", "whose", "whose"], "no store named, two named, an address that is no store's, or another store's plan in a store's job: she asks whose");
  eq([docArea(two, { name: "p" }, [fa("167 m²")], "ny").kind, docArea(two, { name: "p" }, [fa("about 1,800")], "ny").kind, docArea(two, { name: "p" }, [fa("1,800 to 2,000")], "ny").kind, docArea(two, { name: "p" }, [fa("600", "Patio area")], "ny").kind, docArea(two, { name: "p" }, [fa("600", "Lot area")], "ny").kind, docArea(two, { name: "p" }, [fa("1800"), fa("900", "Square footage")], "ny").kind, docArea({ ...two, stores: [] }, { name: "p" }, [fa("1800")]).kind],
    ["none", "none", "none", "none", "none", "none", "none"], "square meters, a guess, a range, the patio, the lot, two sizes, or no store at all: never a store's size");
  const onFile = { ...two, stores: two.stores.map(s => (s.id === "ny" ? { ...s, sqft: 1500 } : s)) };
  const adif = docArea(onFile, { name: "p" }, [fa("1,800")], "ny");
  eq([adif.kind, adif.kind === "differs" && adif.had, docArea(onFile, { name: "p" }, [fa("1,500 sq ft")], "ny").kind], ["differs", 1500, "same"], "a size on file is never replaced by a document: another goes to the person, the same one changes nothing");
  // A difference put to the person once stays answered (docs/AUTONOMY.md item 122): the same plan read again asks nothing
  const sat = { ...two, stores: two.stores.map(s => (s.id === "ny" ? { ...s, seats: 70, sqft: 1500 } : s)) };
  const doc1 = { id: "d1", name: "pell-plan.pdf" };
  const s1 = docSeats(sat, doc1, plan("90"), "ny");
  eq(s1.kind, "differs", "the first read of a plan that says 90 against 70 on file: put to the person");
  const told = s1.kind === "differs" ? markAsked(sat, "ny", s1.key) : sat;
  const s2 = docSeats(told, doc1, plan("90"), "ny");
  eq([s2.kind, s2.kind === "answered" && s2.had, s2.kind === "answered" && s2.n], ["answered", 70, 90], "the same plan read again, 70 still on file: answered, nothing asked");
  eq(told.stores!.find(s => s.id === "ny")!.seats, 70, "keeping the count on file changes nothing on the store");
  eq(docSeats(told, doc1, plan("95"), "ny").kind, "differs", "the plan now says another count: a new difference, put to the person");
  eq(docSeats({ ...told, stores: told.stores!.map(s => (s.id === "ny" ? { ...s, seats: 80 } : s)) }, doc1, plan("90"), "ny").kind, "differs", "the owner changed the count since: a new difference, put to them again");
  eq(docSeats(told, { id: "d2", name: "pell-plan-v2.pdf" }, plan("90"), "ny").kind, "differs", "another document saying the same: its own question");
  eq(docSeats({ ...told, stores: told.stores!.map(s => (s.id === "ny" ? { ...s, seats: 90 } : s)) }, doc1, plan("90"), "ny").kind, "same", "the owner took the plan's count: the same, nothing asked");
  eq((() => { const o = told.stores!.find(s => s.id !== "ny")!; return docSeats({ ...told, stores: told.stores!.map(s => (s.id === o.id ? { ...s, seats: 70 } : s)) }, doc1, plan("90"), o.id).kind; })(), "differs", "what was put about one store never answers for another");
  eq(markAsked(told, "ny", s1.kind === "differs" ? s1.key : "") === told, true, "the same difference kept twice changes nothing");
  eq(markAsked(told, "nowhere", "seats:d1:90:70") === told, true, "a store that isn't there: nothing kept");
  const a1 = docArea(told, doc1, [fa("1,800")], "ny");
  eq(a1.kind, "differs", "the plan's size against the size on file: put to the person, apart from the seats");
  const toldA = a1.kind === "differs" ? markAsked(told, "ny", a1.key) : told;
  eq([docArea(toldA, doc1, [fa("1,800")], "ny").kind, docArea(toldA, doc1, [fa("2,000")], "ny").kind, docSeats(toldA, doc1, plan("90"), "ny").kind], ["answered", "differs", "answered"], "the size answered once stays answered, a new size asks, and the seats' answer stands beside it");
  eq(askKey("seats", { name: "plan.pdf" }, 90, 70), "seats:plan.pdf:90:70", "a document with no id is kept by its name");
  const copiedArea = { ...two, stores: two.stores.map(s => (s.id === "ny" ? { ...s, replica: { source: "sf", at: T, reused: [], sqft: "1,600" } } : s)) };
  eq((r => r.kind === "differs" && r.had)(docArea(copiedArea, { name: "p" }, [fa("1800")], "ny")), 1600, "a copied store's size from the batched form counts as on file");
  // end to end: the plan's size lands on the store and its open size lines, with the plan's words in the audit trail
  const sizedPlan = withForms([health("draft", [F("sq", "Square footage"), { ...F("fa", "Floor area of the premises", "1500", "Estimate from 60 seats"), confirm: true }, F("pat", "Square footage of the outdoor patio")])]);
  const dr = docArea(sizedPlan, { name: "pell-plan.pdf", app: "nyh" }, [fa("1,800 sq ft")]);
  const put = dr.kind === "store" ? areaSet(sizedPlan, dr.store.id, dr.n, "agent", B(`1,800 sq ft, from pell-plan.pdf: "Floor area: 1,800 sq ft"`, "x")) : undefined;
  const ph = put?.ws.apps.find(a => a.id === "nyh");
  eq([put?.ws.stores!.find(s => s.id === "ny")!.sqft, ph?.fields.map(f => f.value), ph?.fields[1].confirm, put?.ws.audit[0].detail?.en],
    [1800, ["1800", "1800", ""], undefined, `1,800 sq ft, from pell-plan.pdf: "Floor area: 1,800 sq ft"`], "the plan's 1,800 sq ft: on the store, its empty size line and the unconfirmed estimate (no confirming), never the patio, and the plan's words in the audit trail");
  eq([planSqft("1,800"), planSqft("1,800 sq. ft."), planSqft("1800 SF"), planSqft("1,800 ft²"), planSqft("１８００ 平方英尺"), planSqft("167 m²"), planSqft("approx. 1800")], [1800, 1800, 1800, 1800, 1800, undefined, undefined], "sizes as plans print them, in square feet only");
}
// Live music an app lists, after the plan (docs/AUTONOMY.md item 34, 2026-12-18): Google Business Profile's "Live music" for
// a store puts its city's entertainment permit in that store's plan by itself, with the app's words and the agency's.
import { wordsUndone } from "../src/plan/seatsStep";
// The first store's words the same way (docs/AUTONOMY.md item 123): "120-seat restaurant" put the place of assembly
// permit in the first plan; the store's own count, or the one store's Seats fact, under the city's takes it back
{
  const T = "2026-12-14";
  const start = (what: string, city: string, state: string, months = 4) => firstWorkspace({ what, city, state, lang: "en", months, address: `500 Main St, ${city}, ${state}`, now: new Date("2026-12-14T12:00:00Z") }).state;
  const seat = (w: ReturnType<typeof start>, v: string) => ({ ...w, facts: [...w.facts.filter(f => !/^seats$/i.test(f.label.en)), { id: "f-seats", group: "operations" as const, label: B("Seats", "座位"), value: B(v, v), source: B("From floor-plan.pdf", "来自 floor-plan.pdf") }] });
  const paco = (w: Workspace, form = "nyc-paco") => w.apps.filter(a => a.official === form && (w.stores![0].apps ?? []).includes(a.id));
  const ny = start("120-seat restaurant", "New York", "NY"), sid = ny.stores![0].id, p0 = paco(ny)[0];
  eq([!!p0, p0?.seatsWords], [true, 120], "the first plan of a 120-seat restaurant in New York City: the certificate is a step, marked as the words'");
  eq(paco(start("Restaurant", "New York", "NY")).length, 0, "a restaurant whose words say no seats: no step, nothing marked");
  eq(previewPlan("120-seat restaurant", "New York, NY", undefined, { seats: 120 }).apps.filter(a => a.official === "nyc-paco").map(a => a.seatsWords), [undefined], "seats the owner answered: the step isn't the words'");
  const low = wordsUndone(seat(ny, "40"), sid), lowE = low.ws.audit.find(e => e.action.en === "Taken out of the plan");
  eq([paco(low.ws).length, low.ws.apps.some(a => a.id === p0.id), low.removed.map(r => [r.form, r.seats, r.at, r.words])], [0, false, [["nyc-paco", 40, 75, 120]]],
    "the one store's Seats fact says 40, under New York City's 75: the step is taken back, from the plan and the store");
  eq([/Seats on file \(from floor-plan\.pdf\) says 40, and NYC Department of Buildings asks for this at 75 or more/.test(lowE?.detail?.en ?? ""), /only because the business's words say 120 seats/.test(lowE?.detail?.en ?? ""), /移出/.test(lowE?.detail?.zh ?? "")],
    [true, true, true], "the audit trail says why, in both languages: the floor plan's count, the city's and the words that had put it there");
  const hi = wordsUndone(seat(ny, "90"), sid), h = paco(hi.ws)[0];
  eq([!!h, h?.seatsWords, /Seats on file \(from floor-plan\.pdf\) says 90/.test(h?.next?.en ?? ""), hi.removed.length], [true, undefined, true, 0], "90 on file is over: the step stays, now the floor plan's count");
  eq(paco(wordsUndone(seat(hi.ws, "40"), sid).ws).length, 1, "and once a count holds it, a lower one never takes it out");
  const typed = seatsSet(ny, sid, 40, T);
  eq([paco(typed.ws).length, typed.removed.length], [0, 1], "the store's own 40 typed on its page: taken back the same way");
  eq(paco(seatsSet(typed.ws, sid, 90, T).ws).length, 1, "a higher count later puts it back by itself");
  eq(wordsUndone(ny, sid).ws === ny, true, "no count on file: nothing changes");
  const started = { ...ny, apps: ny.apps.map(a => (a.id === p0.id ? { ...a, status: "ready" as const } : a)) };
  eq(paco(wordsUndone(seat(started, "40"), sid).ws).length, 1, "a step waiting for approval is never taken back");
  const two = { ...seat(ny, "40"), locations: [...ny.locations, { id: "la", name: B("Los Angeles", "洛杉矶"), county: B("Los Angeles", "洛杉矶"), state: "active" as const }],
    stores: [...ny.stores!, { ...ny.stores![0], id: "la", name: B("Los Angeles", "洛杉矶"), address: "1 Main St, Los Angeles, CA", apps: [] }] };
  eq(paco(wordsUndone(two, sid).ws).length, 1, "with two stores the Seats fact says no store's count: the step stays");
  const sf = start("60-seat restaurant", "San Francisco", "CA"), sfa = paco(sf, "sf-fire-assembly");
  eq([sfa.map(a => a.seatsWords), paco(wordsUndone(seat(sf, "30"), sf.stores![0].id).ws, "sf-fire-assembly").length], [[60], 0], "San Francisco: 60 in the words put it in, 30 on file (under its 50) takes it back");
}
import { showsApplied, showsSteps } from "../src/plan/showsStep";
import { placesOnto } from "../src/placesOnConnect";
import { factLines, placeFacts } from "../src/connectorFacts";
{
  const T = "2026-12-18";
  const start = (what: string, city: string, state: string, months = 4) => firstWorkspace({ what, city, state, lang: "en", months, address: `500 Main St, ${city}, ${state} 90012`, now: new Date("2026-12-18T12:00:00Z") }).state;
  const gbp = (w: ReturnType<typeof start>, live: boolean) => [{ source: "Google Business Profile", id: "locations/1", name: "Main St", address: { line1: "500 Main St", city: w.stores![0].address.split(", ")[1], state: w.stores![0].address.split(", ")[2].slice(0, 2), zip: "90012", country: "US" }, ...(live ? { live_music: true } : {}) }];
  const la = start("Restaurant", "Los Angeles", "CA");
  eq(la.apps.some(a => a.official === "la-police-ces"), false, "a restaurant whose words don't say live music: no entertainment permit step");
  eq(showsSteps(la, T).added, [], "nothing is added before an app lists live music");
  // the app connects: the store's live music goes on the record and the permit into its plan, in one pass, no question
  const on = placesOnto(la, gbp(la, true), ["gbp"], `${T}T13:00:00Z`);
  const row = on.ws.apps.find(a => a.official === "la-police-ces");
  eq([on.ws.stores![0].liveMusic, !!row, row?.abstain, on.ws.stores![0].apps!.includes(row?.id ?? "?"), on.filled.filter(f => f.what !== "line").map(f => [f.what, f.value])],
    ["Google Business Profile", true, undefined, true, [["live music", "listed"]]], "Google Business Profile lists Live music: the Police Commission's permit is a step of the store's plan, claimed");
  eq(/^Added because Google Business Profile lists Live music for .+, and City of Los Angeles Board of Police Commissioners, Permit Processing Section says: "/.test(row?.next?.en ?? ""), true, "the step says why: the app's words and the agency's own");
  eq([on.ws.audit.some(a => a.action.en === "Added to the plan" && /Live music/.test(a.detail?.en ?? "")), factLines(placeFacts(la, gbp(la, true)))], [true, []], "the audit trail says it, and Odelia isn't handed it as a question");
  eq(showsSteps(on.ws, T).added, [], "run again, nothing more is added");
  eq(placesOnto(la, gbp(la, false), ["gbp"], `${T}T13:00:00Z`).ws.apps.some(a => a.official === "la-police-ces"), false, "an app that lists no live music adds nothing");
  const sf = start("Restaurant", "San Francisco", "CA");
  eq(placesOnto(sf, gbp(sf, true), ["gbp"], `${T}T13:00:00Z`).ws.apps.filter(a => a.official === "sf-llp").length, 1, "San Francisco: the Limited Live Performance permit");
  const chi = start("Restaurant", "Chicago", "IL");
  eq(placesOnto(chi, gbp(chi, true), ["gbp"], `${T}T13:00:00Z`).ws.apps.filter(a => a.official === "chi-ppa").length, 1, "Chicago: the Public Place of Amusement license (item 35)");
  const music = (w: ReturnType<typeof start>) => ({ ...w, stores: w.stores!.map(s => ({ ...s, liveMusic: "Google Business Profile" })) });
  eq(showsSteps(music(start("Restaurant", "Oakland", "CA")), T).added, [], "a city whose page Placetta hasn't read gets no step");
  eq(showsSteps(music(start("Restaurant, no live music", "Los Angeles", "CA")), T).added, [], "their own words say none: the app's listing doesn't outweigh them");
  eq(showsSteps(music(start("Taco truck", "Los Angeles", "CA")), T).added, [], "a truck has no stage of its own");
  // the bug hunt, 2026-12-18: "none" said in the business's own words, in each language and way it's said, holds both
  // ways: no permit from the words, and no permit from the app's listing over them; "no DJs" beside live music is no "none"
  for (const none of ["Restaurante sin música en vivo", "Restaurante, no hay música en vivo", "Restaurant, we don't have live music", "Restaurant without any live music",
    "Café, never live music", "Restaurant, live music: none", "Restaurant, music: no", "Restaurant sans musique live", "Restaurant, keine Livemusik", "Ristorante senza musica dal vivo",
    "Restaurante sem música ao vivo", "レストラン、ライブ演奏なし", "레스토랑, 라이브 음악 없음", "Nhà hàng không có nhạc sống", "餐廳，沒有現場音樂"]) {
    const w = start(none, "Los Angeles", "CA");
    eq([w.apps.some(a => a.official === "la-police-ces"), showsSteps(music(w), T).added.length], [false, 0], `their own words say none, "${none}": no entertainment permit from the words or the app`);
  }
  for (const live of ["Restaurant with live music, no DJs", "Bar, live music - no cover", "Bar, live music: no cover charge", "Restaurant, live music nightly, no smoking"])
    eq(start(live, "Los Angeles", "CA").apps.some(a => a.official === "la-police-ces"), true, `"${live}" has live music: a "no" about something else isn't none`);
  eq(showsSteps(music(start("Restaurant", "Los Angeles", "CA", 0)), T).added, [], "a store already open isn't given an opening permit");
  eq(showsSteps(music(start("Clothing boutique", "Los Angeles", "CA")), T).added, [], "a shop isn't given a restaurant's permit");
  eq(showsSteps({ ...music(la), declined: [{ official: "la-police-ces", name: B("x", "x"), at: T }] }, T).added, [], "the owner said it isn't needed: never added back");
  eq(showsSteps(music(la), "2027-06-01").added, [], "past 90 days unread, no step (fail closed)");
  eq(showsSteps(music(start("Jazz bar", "Los Angeles", "CA")), T).added, [], "words that already said it: the step is in the plan, not added twice");
  const ap = showsApplied(music(la), T);
  eq([ap.added.map(a => [a.form, a.source]), ap.ws.audit[0]?.action.en], [[["la-police-ces", "Google Business Profile"]], "Added to the plan"], "showsApplied writes the audit line");
}
