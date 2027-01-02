// Replicate this store (src/replicate.ts): a San José bakery copied to Dallas, Toronto and Fremont; the four groups,
// the fees, the opening estimate, the price, the one approval, prefill that never invents, and Odelia's demo intent.
// Run from scripts/agent-test.ts.
import { previewPlan } from "../src/plan/preview";
import { businessKey } from "../src/forms/businessKeys";
import { compareTable, contactAsked, contactLines, COVERAGE_SAY, fillByMeaning, missingFacts, openDoes, openLocations, parseTargets, planTarget, priceSay, readReplicateAsk, replicate, REPLICATE_ASK, seatsAsked, seatsTyped, setLocationFacts, sourceFacts, type TargetPlan } from "../src/replicate";
import { applyChange, normalizeState, isBlank as isBlankV } from "../src/core";
import { seatsSet } from "../src/plan/seatsStep";
import { openingOf } from "../src/smart";
import { SIMPLE } from "../src/pricing";
import { B, same } from "../src/bi";
import { __plansForRecording } from "../src/agent";
import { SAMPLE_WS } from "../src/sample";
import type { Application, Change, Store, Workspace } from "../src/model";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
type Eq = (a: unknown, b: unknown, m: string) => void;
const TODAY = "2026-10-28";
const LEGAL = "Sweet Rise Bakery LLC";

/** A San José bakery whose store works: the company formed in California, its EIN, seller's permit and employer
 *  account approved, its local permits in hand. The owner fact is a description, not a person's name. */
export function bakery(): Workspace {
  const plan = previewPlan("Bakery", "San Jose, CA", undefined, { today: TODAY });
  const done = new Set(["ca-llc-1", "ca-llc-12", "irs-ss4", "ca-cdtfa", "ca-edd-de1", "sj-business-tax", "scc-plan-check", "scc-health-permit"]);
  const apps: Application[] = plan.apps.map(a => ({ ...a, id: a.id.replace(/^pv-/, "sj-"), preview: false, status: a.official && done.has(a.official) ? "approved" : "review",
    checklist: a.checklist.map(c => (c.dep ? { ...c, dep: c.dep.replace(/^pv-/, "sj-"), state: "done" as const } : c)) }));
  const ein = apps.find(a => a.official === "irs-ss4")!;
  ein.checklist = [...ein.checklist, { id: "art", label: B("Articles of organization", "组织章程"), state: "done", doc: "d-art" }, { id: "lease", label: B("Lease", "租约"), state: "done", doc: "d-lease" }];
  const store: Store = { id: "sanjose", name: B("San Jose, North First St", "圣何塞 North First St 店"), address: "100 N First St, San Jose, CA 95113", stage: "open", opened: "2026-06-01",
    rules: [], logs: [], certs: [], value: { closures: 0, fines: 0, caught: 0 }, apps: apps.map(a => a.id) };
  return normalizeState("Sweet Rise", {
    business: B(LEGAL, "甜升烘焙"), goal: B("More stores", "更多门店"), apps, stores: [store], meta: { what: "Bakery", city: "San Jose", region: "CA" },
    facts: [
      { id: "f-name", group: "business", label: B("Legal name", "法定名称"), value: same(LEGAL), source: B("Articles of organization", "组织章程") },
      { id: "f-entity", group: "business", label: B("Entity", "实体类型"), value: B("California limited liability company", "加州有限责任公司"), source: B("Articles of organization", "组织章程") },
      { id: "f-owner", group: "business", label: B("Owner", "所有人"), value: B("You, sole member", "您，唯一成员"), source: B("You told me", "您告诉我的") },
      { id: "f-ein", group: "business", label: B("EIN", "EIN"), value: same("••-•••4471"), source: B("IRS letter CP 575", "国税局 CP 575 函") },
    ],
    docs: [{ id: "d-art", name: "articles.pdf", kind: "pdf", size: 1000, by: "you", at: TODAY, tag: B("Articles", "章程") }],
  });
}

const kinds = (t: TargetPlan, k: string) => t.rows.filter(r => r.kind === k);
const DASH = /[–—]/;
const bis = (x: unknown): string[] => (x && typeof x === "object" ? Object.entries(x as Record<string, unknown>).flatMap(([k, v]) => (k === "en" || k === "zh") && typeof v === "string" ? [v] : bis(v)) : []);

export function replicateTests(ok: Ok, eq: Eq) {
  console.log("\n# Replicate this store: a San José bakery");
  const w = bakery();
  const src = sourceFacts(w, "sanjose")!;
  ok(src.what === "Bakery" && src.legal === LEGAL && src.formedIn === "CA" && !src.formedAssumed && src.ein, "the source's facts: a bakery, its company, formed in California, with an EIN", src);
  ok(src.owner === undefined, "an owner fact that isn't a person's name is never used as one");

  // the places, as the owner types them
  eq(parseTargets("Dallas, Houston, Austin, and Toronto").places, ["Dallas, TX", "Houston, TX", "Austin, TX", "Toronto, Canada"], "\"Dallas, Houston, Austin, and Toronto\" is four places");
  eq(parseTargets("Austin, TX; Toronto").places, ["Austin, TX", "Toronto, Canada"], "a state after a city goes with it");
  eq(parseTargets("达拉斯、多伦多").places, ["Dallas, TX", "Toronto, Canada"], "Chinese place names too");
  ok(parseTargets("Fremont").unknown[0] === "Fremont", "a city the library can't place is said, not guessed");

  // the places, as the owner pastes them (Dec 19: "as easy as copy and paste"): one a line, street addresses, anywhere
  {
    const pasted = parseTargets("123 Main St, Dallas, TX 75201\n88 Queen St W, Toronto, ON M5H 2N2\nCalle Gran Vía 1, 28013 Madrid, Spain\nCalle de Serrano 41, 28001 Madrid, Spain\n台北市信义区松高路11号\nNo. 5 Admiralty Way, Lekki, Lagos, Nigeria\nReykjavík\nParis, France");
    eq(pasted.places, ["Dallas, TX", "Toronto, Canada", "Madrid, Spain", "Calle de Serrano 41, Madrid, Spain", "台北, Taiwan", "Lagos, Nigeria", "Reykjavík, Iceland", "Paris, France"], "a pasted list: one location a line, from five continents, a second Madrid address its own location");
    eq(pasted.unknown, [], "nothing in the pasted list goes unplaced");
    ok(pasted.addresses["Dallas, TX"] === "123 Main St, Dallas, TX 75201" && pasted.addresses["台北, Taiwan"] === "台北市信义区松高路11号" && pasted.addresses["Calle de Serrano 41, Madrid, Spain"] === "Calle de Serrano 41, 28001 Madrid, Spain", "each pasted street address comes back as that location's address", pasted.addresses);
    ok(!pasted.addresses["Reykjavík, Iceland"] && !pasted.addresses["Paris, France"], "a city alone is no address");
    eq(parseTargets("Paris, France").places, ["Paris, France"], "\"Paris, France\" is Paris, not all of France");
    eq(parseTargets("Washington, DC\nPortland, ME\nKansas City, MO 64105").places, ["Washington, DC", "Portland, ME", "Kansas City, MO"], "a city and its state's code is one place, even a city named for a state");
    eq(parseTargets("Dallas; Houston; Austin").places, ["Dallas, TX", "Houston, TX", "Austin, TX"], "a US city alone on its line reads as it always has (Houston, not all of Texas)");
    eq(parseTargets("Springfield\nFremont").unknown, ["Springfield", "Fremont"], "a US city with no state is still said, not guessed, in a paste");
    const rep = replicate(w, "sanjose", pasted.places, { today: "2026-12-19", facts: Object.fromEntries(Object.entries(pasted.addresses).map(([k, v]) => [k, { address: v }])) });
    eq(rep.targets.length, 8, "every pasted location gets a plan");
    ok(rep.targets.find(t => t.place === "Calle de Serrano 41, Madrid, Spain")?.label.en === "Calle de Serrano 41, Madrid, Spain", "the second Madrid location is known by its street");
  }

  console.log("\n# Dallas: Texas's and Dallas's own steps, nothing Californian");
  const r = replicate(w, "sanjose", ["Dallas, TX", "Toronto, Canada", "Fremont, CA"], { today: TODAY })!;
  const [dal, tor, fre] = r.targets;
  const newIds = dal.apps.map(a => a.official);
  ok(newIds.includes("tx-304"), "a Texas foreign qualification (the California LLC registers in Texas)", newIds);
  ok(newIds.includes("tx-ap201"), "a Texas sales and use tax permit");
  ok(newIds.includes("dal-food-permit") && newIds.includes("dal-plan-review"), "Dallas's food establishment permit and its plan review");
  const cal = kinds(dal, "new").filter(x => /california|san jos|santa clara/i.test(`${x.name.en} ${x.agency.en}`)).concat(dal.apps.filter(a => /^(ca|sj|scc)-/.test(a.official ?? "")).map(a => ({ name: a.name } as never)));
  eq(cal.length, 0, "nothing Californian is new for Dallas");
  ok(kinds(dal, "not_needed").some(x => /seller'?s permit/i.test(x.name.en)) && kinds(dal, "not_needed").every(x => x.level !== "federal"), "California's seller's permit and the San José permits aren't needed there");
  ok(kinds(dal, "same").some(x => /employer identification/i.test(x.name.en) && x.ref === "sj-irs-ss4"), "the EIN carries over, by reference to the approved one");
  ok(kinds(dal, "same").some(x => /articles of organization/i.test(x.name.en)), "the company is already formed: no refiling");
  ok(!dal.apps.some(a => a.official === "irs-ss4" || a.official === "ca-llc-1"), "no new EIN or formation application");
  const tax = dal.apps.find(a => a.official === "tx-ap201")!;
  ok(tax.checklist.some(c => c.dep === "sj-irs-ss4" && c.state === "done"), "the Texas permit's EIN step points at the company's approved EIN", tax.checklist);
  const sum = kinds(dal, "new").reduce((t, x) => t + (x.fee ?? 0), 0);
  ok(dal.fees.published === sum && dal.fees.unknown === kinds(dal, "new").filter(x => x.fee == null).length && dal.fees.unknown > 0, "agency fees: the published ones added, the unpublished counted, never guessed", dal.fees);
  ok(!!dal.opening && dal.opening.days > 0 && /^\d{4}-\d{2}-\d{2}$/.test(dal.opening.date) && dal.opening.hinge.length > 0, "an opening estimate with its hinge, from the critical path", dal.opening);
  eq(dal.placetta.usd, dal.placetta.licenses * SIMPLE.licenseOnApprovalUsd + dal.placetta.complex * SIMPLE.complexOnApprovalUsd, "Placetta's price at the current list: each new filing at its tier");
  ok(dal.placetta.complex >= 1, "Dallas's plan review is priced as a complex license");
  ok(dal.touches >= 2 && /one approval/i.test(dal.touchWhy.en), "the owner's touches, said with why", dal.touchWhy);
  eq(dal.counts.licenses, dal.counts.same + dal.counts.covered + dal.counts.new, "total licenses: same, covered and new");

  console.log("\n# Toronto: Canada's and Ontario's steps from the registry");
  ok(tor.country === "CA" && tor.fees.currency === "CAD", "Toronto plans in Canada, in Canadian dollars");
  ok(tor.apps.some(a => /^ca-(on|cra|tor)-/.test(a.official ?? "")), "Ontario and Canada Revenue Agency items where the registry has them", tor.apps.map(a => a.official));
  ok(!tor.apps.some(a => a.official === "irs-ss4" || /^(tx|ca-cdtfa|ca-edd)/.test(a.official ?? "")), "no US filing is new for Toronto");
  ok(kinds(tor, "not_needed").some(x => /employer identification/i.test(x.name.en)), "the US EIN isn't needed there");
  const lagos = planTarget(w, src, "Lagos, Nigeria", { today: TODAY });
  // 2026-12-03: a place not held now gets rows that name who to ask (as the "not covered yet" line has always said they
  // do); the rule is unchanged: none of them claims a form, a fee or a time, and none is a US filing
  ok(lagos.coverage === "none" && /not covered yet/i.test(COVERAGE_SAY[lagos.coverage].en) && lagos.apps.every(a => a.abstain && !a.official && a.fees.every(f => f.tbd && !f.amount)) && !lagos.apps.some(a => /\bEIN\b|Internal Revenue|[Uu]nemployment/.test(a.name.en + a.agency.en)),
    "a place the registry doesn't hold says \"not covered yet\", and invents no steps: every row only names who to ask", lagos.apps.map(a => a.name.en));

  console.log("\n# The same state: the company's California registration covers Fremont");
  const edd = kinds(fre, "covered").find(x => x.ref === "sj-ca-edd-de1");
  ok(!!edd && /registration in this state already covers/i.test(edd.why.en), "the employer account is reused, not filed again", kinds(fre, "covered"));
  ok(!fre.apps.some(a => a.official === "ca-edd-de1" || a.official === "ca-llc-1" || a.official === "irs-ss4"), "no new state registration, formation or EIN for a store in the same state");
  ok(fre.apps.some(a => a.official === "ca-cdtfa"), "each location still holds its own seller's permit");
  ok(fre.reused.includes("sj-ca-edd-de1") && fre.reused.includes("sj-irs-ss4"), "the reused applications are kept as references");

  console.log("\n# Prefill never invents facts");
  const all = [...dal.apps, ...tor.apps, ...fre.apps];
  const values = all.flatMap(a => a.fields.filter(f => f.value).map(f => ({ a: a.official, l: f.label.en, v: f.value })));
  ok(values.some(x => x.v === LEGAL), "the legal name comes from the approved facts");
  ok(!values.some(x => /you, sole member|•|4471/i.test(x.v)), "no owner description, no masked EIN, nothing that isn't a stated fact", values.filter(x => /you|•/i.test(x.v)));
  ok(!values.some(x => /street|place of business: street|business location address|site address/i.test(x.l)), "no street address before the owner gives one", values.filter(x => /street/i.test(x.l)));
  ok(!values.some(x => /square f|sq\.? ?ft|floor area/i.test(x.l)), "no square footage before the owner gives it");
  ok(!values.some(x => /\b(ssn|social security|phone|e-?mail|ein|fein|employer identification)\b/i.test(x.l)), "no ID, phone or email line filled");
  const filledFrom = all.flatMap(a => a.fields.filter(f => f.value === LEGAL)).every(f => /approved facts/.test(f.from?.en ?? ""));
  ok(filledFrom, "each prefilled line says it came from the source store's approved facts");
  ok(dal.apps.flatMap(a => a.checklist).some(c => c.doc === "d-art") || !dal.apps.some(a => a.checklist.some(c => /articles of organization/i.test(c.label.en))), "a company document the source has is reused by reference");
  ok(!all.flatMap(a => a.checklist).some(c => c.doc === "d-lease"), "a location's document (the lease) is never reused");

  console.log("\n# A form filled once is the template for the next store's same form");
  {
    const LOCAL = /address|street|city|zip|postal|county|premises|location|parcel|apn|square f|sq\.? ?ft|floor area|gross area|area of|面积|地址|date|opening|lease|landlord|occupan|seats?|seating|capacity/i;
    const t0 = bakery();
    const pc = t0.apps.find(a => a.official === "scc-plan-check")!;
    const kept = pc.fields.find(f => !LOCAL.test(f.label.en))!, local = pc.fields.find(f => /address/i.test(f.label.en));
    pc.fields = pc.fields.map(f => (f.id === kept.id ? { ...f, value: "Twelve-seat tea bar, menu attached" } : local && f.id === local.id ? { ...f, value: "100 N First St, San Jose, CA 95113" } : f));
    const cup = replicate(t0, "sanjose", ["Cupertino, CA"], { today: TODAY })!.targets[0];
    const twin = cup.apps.find(a => a.official === "scc-plan-check")!;
    const got = twin.fields.find(f => f.id === kept.id)!;
    ok(got.value === "Twelve-seat tea bar, menu attached" && /^Template: the same form at San Jose/.test(got.from?.en ?? "") && /^模板/.test(got.from?.zh ?? ""), "the same official form at the new store starts from the first one's answers, said as a template", got);
    ok(!local || !twin.fields.some(f => f.id === local.id && /100 N First St/.test(f.value)), "a line that belongs to one location (its address) is never carried");
    const dal = replicate(t0, "sanjose", ["Dallas, TX"], { today: TODAY })!.targets[0];
    ok(!dal.apps.flatMap(a => a.fields).some(f => /^Template/.test(f.from?.en ?? "")), "a place with none of the same forms gets no template lines");
  }

  console.log("\n# The comparison, in English and Chinese");
  const t = compareTable(r);
  ok(t.rows.en.length === 3 && t.rows.zh.length === 3 && t.columns.length === 6, "one row a place, six columns");
  ok(/Dallas/.test(t.rows.en[0][0]) && /达拉斯/.test(t.rows.zh[0][0]), "each place named in both languages", t.rows);
  const words = [...bis(r.targets), ...bis(t), ...bis(priceSay(r)), ...bis(openDoes(r)), ...bis(COVERAGE_SAY)];
  ok(!words.some(s => DASH.test(s)), "no em or en dashes in anything said", words.filter(s => DASH.test(s)).slice(0, 3));
  ok(!t.rows.en.flat().some(c => /(^|[^\d,.])0\d/.test(c)), "no leading zeros", t.rows.en);
  ok(/\$149/.test(priceSay(r).en) && /149 美元/.test(priceSay(r).zh), "the price from the current list, in both languages");

  console.log("\n# One approval opens them all; nothing is filed");
  const change: Change = { op: "replicate", source: "sanjose", targets: [{ place: "Dallas, TX", address: "500 Main St, Dallas, TX 75201", sqft: "1,400", opening: "2027-03-01" }, { place: "Toronto, Canada" }] };
  eq(applyChange(change)(w), w, "the core leaves it to the app's approval (src/App.tsx runs openLocations)");
  const after = openLocations(w, "sanjose", change.targets, TODAY);
  const added = (after.stores ?? []).filter(s => s.replica);
  ok(added.length === 2 && added.every(s => s.replica!.source === "sanjose" && s.stage === "opening"), "two new stores, each a copy of San José", added.map(s => s.id));
  const mine = added.flatMap(s => s.apps ?? []);
  ok(mine.length === new Set(mine).size && mine.every(id => after.apps.some(a => a.id === id)), "each location has its own applications");
  ok(after.apps.filter(a => mine.includes(a.id)).every(a => !["filing", "review", "approved"].includes(a.status)), "nothing filed or approved");
  ok(after.approvals.length === w.approvals.length, "no filing put up for approval: the normal pipeline takes it from here");
  ok(added.every(s => openingOf(s, after, TODAY)), "each location's timeline is its own");
  ok(added.every(s => (s.replica!.reused).every(id => w.apps.some(a => a.id === id))) && after.apps.length === w.apps.length + mine.length, "the company's applications are referenced, not copied");
  const dallas = added.find(s => /Dallas/.test(s.name.en))!;
  ok(dallas.address === "500 Main St, Dallas, TX 75201" && dallas.plannedOpen === "2027-03-01" && dallas.replica!.sqft === "1,400", "the location's own facts land on its store");
  const street = after.apps.filter(a => (dallas.apps ?? []).includes(a.id)).flatMap(a => a.fields).filter(f => /500 Main St/.test(f.value));
  ok(street.length > 0 && street.every(f => /this location/.test(f.from?.en ?? "")), "the address fills its lines, said as the location's own", street.slice(0, 2));
  // copy and paste: every line San José's filings already answered is answered again on Dallas's own forms (different
  // forms, different words), with the filing it came from; nothing that belongs to one location is carried
  {
    const src = w.apps.flatMap(a => a.fields.map(f => ({ a, f }))).filter(x => !isBlankV(x.f.value));
    const dalApps = after.apps.filter(a => (dallas.apps ?? []).includes(a.id));
    const byMeaning = dalApps.flatMap(a => a.fields).filter(f => /^Your /.test(f.from?.en ?? ""));
    ok(src.length === 0 || byMeaning.length > 0, "Dallas's own forms answered by meaning from San José's filings", { src: src.length, byMeaning: byMeaning.slice(0, 4) });
    ok(byMeaning.every(f => !/address|street|city|zip|phone|telephone|square|seats?|hours|employees|county/i.test(f.label.en) || /mailing|e-?mail/i.test(f.label.en)), "nothing about one location is carried from another", byMeaning.filter(f => /address|phone|square|seats|hours/i.test(f.label.en)).slice(0, 3));
    const ein = { id: "fein", label: B("Federal employer identification number (FEIN)", "联邦雇主识别号"), value: "" };
    const phone = { id: "phone", label: B("Business phone", "企业电话"), value: "" };
    const filled = fillByMeaning([{ ...dalApps[0], fields: [ein, phone] }], { ...w, facts: [], apps: [{ ...w.apps[0], id: "x-ein", fields: [{ id: "ein", label: B("EIN", "EIN"), value: "12-3456789" }, { id: "phone", label: B("Phone", "电话"), value: "408-555-0100" }] }] });
    ok(filled.apps[0].fields[0].value === "12-3456789" && /Your /.test(filled.apps[0].fields[0].from?.en ?? ""), "an EIN given once fills every form's EIN line, whatever the form calls it", filled.apps[0].fields[0]);
    ok(filled.apps[0].fields[1].value === "", "the old store's phone never fills the new store's phone line", filled.apps[0].fields[1]);
    const clash = fillByMeaning([{ ...dalApps[0], fields: [ein] }], { ...w, facts: [], apps: [{ ...w.apps[0], id: "x1", fields: [{ id: "ein", label: B("EIN", "EIN"), value: "12-3456789" }] }, { ...w.apps[0], id: "x2", fields: [{ id: "ein", label: B("EIN", "EIN"), value: "98-7654321" }] }] });
    ok(clash.apps[0].fields[0].value === "", "two filings that disagree: left for Odelia to ask", clash.apps[0].fields[0]);
    // what the business sells and who runs it, the same at every store: carried, and shown to confirm
    eq([businessKey("alcohol", "Line 41: Sell alcoholic beverages? If yes, which permit"), businessKey("x", "CO Application: Will alcohol be sold and/or served?"),
      businessKey("officer1_position", "Line 9: Partner, officer or managing member 1: position held"), businessKey("person1_title", "Line 3: Governing person 1: title"),
      businessKey("owner_ssn", "Line 9, 11: Social Security number of the sole owner"), businessKey("landlord", "Line 29: Name and address of the owner or landlord of the place of business"),
      businessKey("signer1_license", "Line 55: Signer 1: driver license number and state")],
      ["sells_alcohol", "sells_alcohol", "person1:position", "person1:position", null, null, null], "the same question in any form's words; never an ID number, never one location's landlord");
    const wide = fillByMeaning([{ ...dalApps[0], fields: [{ id: "x", label: B("Will alcohol be sold and/or served?", "是否售酒"), value: "" }] }],
      { ...w, facts: [], apps: [{ ...w.apps[0], id: "x3", fields: [{ id: "alcohol", label: B("Line 41: Sell alcoholic beverages? If yes, which permit", "售酒"), value: "No" }] }] });
    ok(wide.apps[0].fields[0].value === "No" && wide.apps[0].fields[0].confirm === true, "\"Will alcohol be sold?\" answered from the Texas permit's \"Sell alcoholic beverages?\", for the owner to confirm", wide.apps[0].fields[0]);
  }
  const toronto = added.find(s => /Toronto/.test(s.name.en))!;
  eq(missingFacts(toronto), ["address", "sqft", "opening"], "the batched form asks only the location's facts it doesn't have");
  const later = setLocationFacts(after, { [toronto.id]: { address: "200 Queen St W, Toronto, ON", sqft: "900", opening: "2027-04-01" } }, TODAY);
  eq(missingFacts(later.stores!.find(s => s.id === toronto.id)!), [], "answered once, nothing more is asked");

  console.log("\n# A copied restaurant's seats, on the same one form: the permit, the form lines, and never the original's count");
  {
    const D = "2026-12-21";
    const rest = (): Workspace => { const x = bakery(); return { ...x, meta: { ...x.meta!, what: "Restaurant" }, stores: x.stores!.map(s => ({ ...s, seats: 120 })) }; };
    const paco = (x: Workspace, id: string) => x.apps.filter(a => (x.stores!.find(s => s.id === id)?.apps ?? []).includes(a.id) && a.official === "nyc-paco");
    const lines = (x: Workspace, id: string) => x.apps.filter(a => (x.stores!.find(s => s.id === id)?.apps ?? []).includes(a.id)).flatMap(a => a.fields).filter(f => /seat/i.test(f.label.en) && f.value);
    eq(["90", " 1,200 ", "９０", "0", "", "ninety", "4.5", "-3", "123456", undefined].map(seatsTyped), [90, 1200, 90, undefined, undefined, undefined, undefined, undefined, undefined, undefined], "a count is a whole number from 1 to 99,999, or nothing");
    const wr = rest(), at = (place: string, seats?: string) => replicate(wr, "sanjose", [place], { today: D, facts: { [place]: { seats } } })!.targets[0];
    const ny0 = at("New York, NY"), ny90 = at("New York, NY", "90"), ny40 = at("New York, NY", "40");
    ok(ny0.asksSeats && !ny0.apps.some(a => a.official === "nyc-paco"), "New York City: its seats are asked, and the original's 120 never decide");
    ok(ny90.counts.new === ny0.counts.new + 1 && ny90.apps.some(a => a.official === "nyc-paco") && !ny40.apps.some(a => a.official === "nyc-paco"), "90 seats show the permit in the plan before anything opens; 40 don't", [ny0.counts.new, ny90.counts.new]);
    ok(at("Chicago, IL").asksSeats && !replicate(w, "sanjose", ["Dallas, TX"], { today: D })!.targets[0].asksSeats, "a city whose form asks for seats gets the box (Chicago); one where nothing counts them doesn't (a Dallas bakery)");
    const op = openLocations(wr, "sanjose", [{ place: "New York, NY", seats: "90" }, { place: "Chicago, IL", seats: "46" }], D);
    const ny = op.stores!.find(s => /New York/.test(s.name.en))!, chi = op.stores!.find(s => /Chicago/.test(s.name.en))!;
    ok(ny.seats === 90 && paco(op, ny.id).length === 1 && /says 90/.test(paco(op, ny.id)[0].next?.en ?? "") && /75 or more/.test(paco(op, ny.id)[0].next?.en ?? ""), "opened with 90: the store holds the count and its permit is a step that says why", paco(op, ny.id)[0]?.next);
    ok(chi.seats === 46 && lines(op, chi.id).length > 0 && lines(op, chi.id).every(f => f.value === "46" && /this location/.test(f.from?.en ?? "")), "Chicago's own forms take the 46 on every line that asks for seats", lines(op, chi.id).map(f => [f.label.en, f.value]));
    ok(!op.apps.some(a => a.fields.some(f => f.value === "120")), "the original's 120 is on no form of the copies");
    // opened with no count, then the one form: the same permit, once, audited as the owner's
    const bare = openLocations(wr, "sanjose", [{ place: "New York, NY" }], D), id = bare.stores!.find(s => s.replica)!.id;
    ok(seatsAsked(bare, bare.stores!.find(s => s.id === id)!) && !missingFacts(bare.stores!.find(s => s.id === id)!).some(k => k === "seats"), "asked beside the rest, and never what holds the form open");
    const got = setLocationFacts(bare, { [id]: { address: "20 W 34th St, New York, NY 10001", seats: "90" } }, D), sNow = got.stores!.find(s => s.id === id)!;
    ok(sNow.seats === 90 && paco(got, id).length === 1 && !seatsAsked(got, sNow) && got.audit.some(e => e.actor === "you" && e.action.en === "Set how many it holds"), "the form's 90 puts the permit in the plan at once, and isn't asked again", [sNow.seats, paco(got, id).length]);
    ok(paco(got, id)[0].fields.some(f => /20 W 34th/.test(f.value)) || !paco(got, id)[0].fields.some(f => /address/i.test(f.label.en)), "the added permit is filled from the same form");
    eq(paco(setLocationFacts(got, { [id]: { sqft: "2000" } }, D), id).length, 1, "saved again: still one permit");
    eq(paco(setLocationFacts(bare, { [id]: { seats: "40" } }, D), id).length, 0, "40 seats: kept, no permit");
    eq(setLocationFacts(bare, { [id]: { sqft: "900" } }, D).stores!.find(s => s.id === id)!.seats, undefined, "left blank stays blank");
    ok(paco(setLocationFacts(bare, { [id]: { seats: "90" } }, "2027-09-01"), id).length === 0, "the agency's sentence unread for 90 days: no step (fail closed)");
    // A copy that starts from the original's words (docs/AUTONOMY.md item 101): "120-seat restaurant" put the permit in the
    // copy's plan; the location's own count under the city's takes it back with why, at or over it keeps it for good
    {
      const ww: Workspace = { ...wr, meta: { ...wr.meta!, what: "120-seat restaurant" } };
      const cp = openLocations(ww, "sanjose", [{ place: "New York, NY" }], D), cid = cp.stores!.find(s => s.replica)!.id;
      const p0 = paco(cp, cid)[0];
      ok(!!p0 && p0.seatsWords === 120 && /business's own words says 120, and NYC Department of Buildings asks for this at 75 or more/.test(p0.next?.en ?? ""), "copied with no count: the words' 120 put the permit in, and the step says so", p0?.next);
      ok(!paco(openLocations(ww, "sanjose", [{ place: "New York, NY", seats: "90" }], D), cp.stores!.find(s => s.replica)!.id).some(a => a.seatsWords !== undefined), "copied with its own count: nothing is marked as the words'");
      const low = seatsSet(cp, cid, 40, D), lowE = low.ws.audit.find(e => e.action.en === "Taken out of the plan");
      ok(paco(low.ws, cid).length === 0 && !low.ws.stores!.find(s => s.id === cid)!.apps!.includes(p0.id) && low.removed.length === 1 && low.added.length === 0,
        "the store's own 40 is under New York City's 75: the step is taken back, from the store's plan too", low.removed);
      ok(!!lowE && lowE.actor === "agent" && /says 40, and NYC Department of Buildings asks for this at 75 or more: "/.test(lowE.detail?.en ?? "") && /only because the business's words say 120 seats/.test(lowE.detail?.en ?? "") && /移出/.test(lowE.detail?.zh ?? ""),
        "the audit trail says why, in both languages: the store's count, the city's count and its words, and the words that had put it there", lowE?.detail);
      eq(paco(setLocationFacts(cp, { [cid]: { seats: "40" } }, D), cid).length, 0, "the same from the copy's one form");
      eq(paco(seatsSet(low.ws, cid, 90, D).ws, cid).length, 1, "a higher count later puts it back by itself");
      const hi = seatsSet(cp, cid, 90, D), ph = paco(hi.ws, cid)[0];
      ok(paco(hi.ws, cid).length === 1 && ph.seatsWords === undefined && /seats on file for .* says 90/.test(ph.next?.en ?? "") && hi.removed.length === 0 && hi.added.length === 0, "the store's 90 is over: the step stays, now said as the store's count", ph?.next);
      eq(paco(seatsSet(hi.ws, cid, 40, D).ws, cid).length, 1, "and once the store's own count holds it, a lower count never takes it out");
      const set = (x: Workspace, f: (a: Workspace["apps"][number]) => Workspace["apps"][number]) => ({ ...x, apps: x.apps.map(a => (a.id === p0.id ? f(a) : a)) });
      for (const [label, x] of [
        ["waiting for approval", set(cp, a => ({ ...a, status: "ready" }))], ["filed", set(cp, a => ({ ...a, status: "filing" }))],
        ["a filled copy", set(cp, a => ({ ...a, versions: [{ n: 1, at: D, hash: "h", answers: {}, changed: [], read: { ok: true, checked: 0, problems: [] } }] }))],
        ["a receipt", set(cp, a => ({ ...a, receipt: "doc-1" }))],
        ["added by the owner or Odelia (no words mark)", set(cp, a => { const { seatsWords: _w, ...r } = a; return r; })],
      ] as const) eq(paco(seatsSet(x, cid, 40, D).ws, cid).length, 1, `${label}: never taken back`);
      eq(paco(seatsSet(cp, "sanjose", 40, D).ws, cid).length, 1, "another store's count never touches the copy's step");
    }
    ok(openDoes(replicate(wr, "sanjose", ["New York, NY"], { today: D })!).some(x => /guests seated/.test(x.en)), "the approval card says seats are asked");
    ok(!openDoes(replicate(w, "sanjose", ["Dallas, TX"], { today: D })!).some(x => /guests seated/.test(x.en)), "and doesn't where they aren't");
  }

  console.log("\n# A copy's phone and hours on the same one form (item 102): where its forms ask, never the original's");
  {
    const D = "2026-12-24";
    const x0 = bakery();
    const wr: Workspace = { ...x0, meta: { ...x0.meta!, what: "Restaurant" }, stores: x0.stores!.map(s => ({ ...s, phone: "(408) 555-0100", hours: "Mon to Sun 7 am to 7 pm" })),
      apps: x0.apps.map(a => ({ ...a, fields: a.fields.map(f => (/phone/i.test(f.label.en) ? { ...f, value: "(408) 555-0100" } : /hours/i.test(f.label.en) ? { ...f, value: "Mon to Sun 7 am to 7 pm" } : f)) })) };
    const mineOf = (x: Workspace, id: string) => x.apps.filter(a => (x.stores!.find(s => s.id === id)?.apps ?? []).includes(a.id));
    const line = (x: Workspace, id: string, official: string, re: RegExp) => mineOf(x, id).find(a => a.official === official)?.fields.find(f => re.test(f.label.en));
    const aus = openLocations(wr, "sanjose", [{ place: "Austin, TX" }], D), aid = aus.stores!.find(s => s.replica)!.id, aS = aus.stores!.find(s => s.id === aid)!;
    eq(contactAsked(aus, aS), ["phone", "hours"], "Austin: its forms ask the store's phone and hours, so the one form does");
    ok(!missingFacts(aS).some(k => k === "phone" || k === "hours"), "asked beside the rest, never what holds the form open");
    ok(!mineOf(aus, aid).some(a => a.fields.some(f => f.value === "Mon to Sun 7 am to 7 pm")) && !line(aus, aid, "aus-food-permit", /hours/i)?.value, "the original's hours are on no form of the copy", line(aus, aid, "aus-food-permit", /hours/i));
    const got = setLocationFacts(aus, { [aid]: { phone: "(512) 555-0142", hours: "Tue to Sun 11 am to 10 pm" } }, D), gS = got.stores!.find(s => s.id === aid)!;
    ok(gS.phone === "(512) 555-0142" && gS.hours === "Tue to Sun 11 am to 10 pm" && !gS.phoneFrom && contactAsked(got, gS).length === 0, "saved on the store as the owner's, and not asked again", [gS.phone, gS.hours]);
    const h = line(got, aid, "aus-food-permit", /hours/i);
    ok(h?.value === "Tue to Sun 11 am to 10 pm" && h.from?.en === "From Stores", "Austin's food permit takes the hours on its own line", h);
    const phones = mineOf(got, aid).flatMap(a => a.fields).filter(f => f.value === "(512) 555-0142");
    ok(phones.length > 0 && phones.every(f => f.from?.en === "From Stores"), "the store's phone lines take its own number", phones.map(f => f.label.en));
    ok(got.audit.some(e => e.actor === "you" && e.action.en === "Set the phone") && got.audit.some(e => e.actor === "you" && e.action.en === "Set the hours"), "each a line in the audit trail, as the owner's");
    eq(setLocationFacts(aus, { [aid]: { phone: "call the manager" } }, D).stores!.find(s => s.id === aid)!.phone, undefined, "a phone that can't be one is left out, nothing changes");
    eq(setLocationFacts(aus, { [aid]: { sqft: "900" } }, D).stores!.find(s => s.id === aid)!.phone, undefined, "left blank stays blank");
    // only the store's own lines: never a contractor's, an architect's, a signer's or a bookkeeper's, nor one time of the day
    const la = openLocations(wr, "sanjose", [{ place: "Los Angeles, CA", phone: "(213) 555-0142" }], D), lid = la.stores!.find(s => s.replica)!.id;
    ok(la.stores!.find(s => s.id === lid)!.phone === "(213) 555-0142" && line(la, lid, "lac-health-permit", /business phone/i)?.value === "(213) 555-0142", "replicate_store's phone, on the approval: the store and its health permit's business phone", line(la, lid, "lac-health-permit", /business phone/i));
    const wrong = mineOf(la, lid).flatMap(a => a.fields).filter(f => f.value === "(213) 555-0142" && /contractor|architect|engineer|design|signer|signing|bookkeeper|accountant|submitting|tenant|name/i.test(f.label.en));
    eq(wrong.map(f => f.label.en), [], "never on another person's or firm's line, nor one that asks a name beside it");
    const la2 = setLocationFacts(openLocations(wr, "sanjose", [{ place: "Los Angeles, CA" }], D), {}, D), l2 = la2.stores!.find(s => s.replica)!;
    ok(!contactAsked(la2, l2).includes("hours"), "\"Hours of Operation: Open: Opening time\" is one time of the day, not the week's hours: not asked", contactAsked(la2, l2));
    // the same city: the original's same form is the template, but its facility phone is the original's, never the copy's
    const sj = openLocations(wr, "sanjose", [{ place: "San Jose, CA" }], D), sid = sj.stores!.find(s => s.replica)!.id;
    ok(!line(sj, sid, "scc-health-permit", /facility phone/i)?.value && /Template/.test(line(sj, sid, "scc-health-permit", /owner phone/i)?.from?.en ?? ""), "the template carries the owner's phone, never the store's", [line(sj, sid, "scc-health-permit", /facility phone/i), line(sj, sid, "scc-health-permit", /owner phone/i)?.from]);
    // a template's hours give way to the owner's; a line someone typed, or a form waiting for approval, never does
    const at = (x: Workspace, f: (fl: Workspace["apps"][number]["fields"][number]) => Workspace["apps"][number]["fields"][number], status?: Workspace["apps"][number]["status"]) => ({ ...x, apps: x.apps.map(a => (a.official === "aus-food-permit" && mineOf(x, aid).includes(a) ? { ...a, ...(status ? { status } : {}), fields: a.fields.map(fl => (/hours/i.test(fl.label.en) ? f(fl) : fl)) } : a)) });
    const tpl = at(aus, fl => ({ ...fl, value: "Mon to Sun 7 am to 7 pm", from: B("Template: the same form at San Jose, North First St", "模板") }));
    eq(line(setLocationFacts(tpl, { [aid]: { hours: "Tue to Sun 11 am to 10 pm" } }, D), aid, "aus-food-permit", /hours/i)?.value, "Tue to Sun 11 am to 10 pm", "a template's hours give way to the owner's");
    const typed = at(aus, fl => ({ ...fl, value: "Daily 6 am to 2 pm" }));
    eq(line(setLocationFacts(typed, { [aid]: { hours: "Tue to Sun 11 am to 10 pm" } }, D), aid, "aus-food-permit", /hours/i)?.value, "Daily 6 am to 2 pm", "a line someone typed stays");
    eq(line(setLocationFacts(at(aus, fl => fl, "ready"), { [aid]: { hours: "Tue to Sun 11 am to 10 pm" } }, D), aid, "aus-food-permit", /hours/i)?.value ?? "", "", "a form waiting for approval is never touched");
    // what a connected app has, or waits on, isn't asked; neither is anything for a store that isn't a copy
    const withApp = { ...aus, stores: aus.stores!.map(s => (s.id === aid ? { ...s, phone: "(512) 555-0100", phoneFrom: "Square", hoursApp: { value: "Daily 9 to 5", source: "Square" } } : s)) };
    eq(contactAsked(withApp, withApp.stores!.find(s => s.id === aid)!), [], "a phone from Square, or hours waiting on the owner's answer to Square: not asked");
    eq(setLocationFacts(withApp, { [aid]: { phone: "(512) 555-0199" } }, D).stores!.find(s => s.id === aid)!.phone, "(512) 555-0100", "and the form never overwrites the app's number: that is the store page's to change");
    eq(contactAsked(aus, aus.stores!.find(s => s.id === "sanjose")!), [], "the original isn't asked");

    // item 125: the copy sheet asks the same before the store exists, so a copy opened with everything typed has no form left
    const plan = replicate(wr, "sanjose", ["Austin, TX"], { today: D })!.targets[0];
    eq(plan.asksContact, ["phone", "hours"], "the copy sheet: Austin's plan asks the store's phone and hours, as the one form after would", plan.asksContact);
    const full = openLocations(wr, "sanjose", [{ place: "Austin, TX", address: "500 Congress Ave, Austin, TX 78701", sqft: "1800", opening: "2027-03-01", seats: "60", phone: "(512) 555-0142", hours: "Tue to Sun 11 am to 10 pm" }], D);
    const fS = full.stores!.find(s => s.replica)!;
    ok(fS.phone === "(512) 555-0142" && fS.hours === "Tue to Sun 11 am to 10 pm", "typed on the copy sheet: saved on the new store as the owner's", [fS.phone, fS.hours]);
    ok(missingFacts(fS).length === 0 && contactAsked(full, fS).length === 0 && !seatsAsked(full, fS), "and nothing is left for the one form after: it doesn't show", [missingFacts(fS), contactAsked(full, fS)]);
    ok(line(full, fS.id, "aus-food-permit", /hours/i)?.value === "Tue to Sun 11 am to 10 pm", "Austin's food permit takes the hours typed on the sheet", line(full, fS.id, "aus-food-permit", /hours/i));
    const la0 = replicate(wr, "sanjose", ["Los Angeles, CA"], { today: D })!.targets[0];
    ok(!la0.asksContact.includes("hours"), "the copy sheet never asks what no form of that place asks (Los Angeles: one time of the day, not the week's hours)", la0.asksContact);
    const bare = { ...wr, apps: wr.apps.map(a => ({ ...a, fields: a.fields.filter(f => !/phone|hours/i.test(f.label.en)) })) };
    eq(contactLines(bare.apps), [], "applications with no phone or hours line ask neither");
    eq(contactLines(plan.apps.map(a => ({ ...a, status: "ready" as const }))), [], "nor do forms already waiting for approval");
  }

  console.log("\n# Odelia: \"open 3 more like our San Jose store in Texas\"");
  const ask = readReplicateAsk(w, "open 3 more like our San Jose store in Texas");
  ok(ask.source?.id === "sanjose" && ask.places.length === 3 && ask.places.every(p => /, TX$/.test(p)) && ask.picked, "three Texas cities the registry covers, from the San José store", ask);
  ok(REPLICATE_ASK.test("open 3 more like our San Jose store in Texas") && REPLICATE_ASK.test("像圣何塞店一样在德州再开3家") && !REPLICATE_ASK.test("What permits do I still need for San Jose?"), "the intent, and not a plain question");
  const zh = readReplicateAsk(w, "像圣何塞店一样在德州再开3家");
  ok(zh.places.length === 3 && zh.places.every(p => /, TX$/.test(p)), "the same in Chinese", zh);
  for (const lang of ["en", "zh"] as const) {
    const p = __plansForRecording.plan({ text: lang === "en" ? "Open 3 more like our San Jose store in Texas" : "像圣何塞店一样在德州再开3家" }, { lang, current: SAMPLE_WS });
    const ws1 = (p.updates ?? []).reduce((x, f) => f(x), SAMPLE_WS);
    const card = ws1.approvals.find(a => a.change?.op === "replicate");
    ok(!!p.reply.table && p.reply.table.rows.length === 3 && p.reply.approvals?.length === 1 && card && p.reply.approvals[0] === card.id, `${lang}: the comparison and one approval card`, p.reply);
    ok((ws1.stores ?? []).length === (SAMPLE_WS.stores ?? []).length, `${lang}: nothing opens before the owner approves`);
    ok(!p.reply.text.some(x => DASH.test(x.en) || DASH.test(x.zh)), `${lang}: no dashes in the reply`);
  }
}
