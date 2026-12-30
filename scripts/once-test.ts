/* npm run test:once: what the free plan writes on the agencies' own forms from one set of answers (src/once), form by form,
   with no browser. Why: an answer on the wrong line of a government form is worse than an empty one, and here one answer
   goes on eight forms at once. The page itself is walked by scripts/once-page-test.mjs.
     1. every line the map names is on that form, and every answer is a choice the form prints, in a box of its PDF;
     2. where the product already writes a line (src/plan/prefill.ts), the page writes the same, or a reason is here;
     3. a Social Security number, a birth date and an EIN are never written, and never asked;
     4. with every question answered nothing is left waiting, for each kind of company and in each of the plans' cities;
     5. with some of them answered no form gets half an address, or a word like "undefined";
     6. an address an agency refuses on a line isn't put there;
     7. the pictures and the boxes are of the forms as they are now;
     8. the words are whole in both languages, and every question has its own;
     9. handed to Odelia (src/once/hand.ts), they answer what sign-up would have asked;
    10. a company nobody has formed is sent to its state's own paper first, and a signed one to where the agency takes it;
    11. a paper that is one year's goes to nobody who needs another year's.
   Before it: npm run guides:build. ONCE_SHOW=<form> prints a form's lines; ONCE_LIST=1 counts each form's. */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { addressProblems } from "../src/forms/addressCheck.ts";
import { asChoice, linesOf, pdfFile, placedLines } from "../src/forms/fill.ts";
import { MAPS } from "../src/forms/maps/index.ts";
import { SECRET_LINE, einLine } from "../src/plan/prefill.ts";
import { byKind, formsIt, LINES, linesFor, needsOf, NOT_ASKED, notFor, readsOf, SITES } from "../src/once/lines.ts";
import { bare, clock, Facts, stateOf, tel, us, whole, type Answers, type Ask } from "../src/once/facts.ts";
import { stateByZip } from "../src/counties.ts";
import { yearNeeded } from "../src/once/year.ts";
import { fixedFor, NO_BOX, NOT_HERE, onPage, onSheet, planForms, product, takenAt } from "./once/plan-forms.ts";
import { wide, type Own } from "./once/sheet.ts";
import { layout, pick, type FormMap } from "../src/forms/boxes.ts";
import { personName } from "../src/personName.ts";
import { TIPS, WORDS } from "./once/words.mjs";
import { DEST } from "../supabase/functions/file/destinations.ts";
import { forAccount, onForms, typedFrom } from "../src/once/hand.ts";
import { firstWorkspace } from "../src/plan/start.ts";
import { formById, formsEntity } from "../src/forms/registry.ts";
import { fromForm } from "../src/plan/preview.ts";
import { preflight } from "../src/smart.ts";

const { places, kinds, forms, sheets, plans } = planForms(process.env.PLAN_DIR), show = process.env.ONCE_SHOW, TODAY = "12/25/2026";
let held = 0, said = 0; const bad: string[] = [], ok = (c: unknown, say: string) => { if (c) held++; else bad.push(say); }, group = (name: string) => { const n = bad.length - said; console.log(`${n ? "FAIL" : "ok  "} ${name}${n ? `: ${bad.slice(said, said + 6).join(" | ").slice(0, 900)}` : ""}`); said = bad.length; };

const A: Answers = { made: "no", legal: "Lucky Leaf Tea LLC", brand: "Lucky Leaf", who: "Mei Chen", street: "100 Main St", unit: "8", zip: "95112", phone: "4085550142", email: "mei@luckyleaf.com", open: "2027-03-15", from: "10:00", to: "21:00", days: "0123456", space: "new", sqft: "1200", seats: "20", people: "6", pay: "2027-03-26", year: "December", owners: "1", abroad: "no", run: "owners", hs: "22 Oak Ave", hc: "San Jose, CA 95126", agent: "owner" };
const WHO: [string, Answers][] = [
  ["an LLC not formed yet", A], ["two owners and a manager, closed on Sundays", { ...A, owners: "2", run: "manager", agent: "firm", firm: "Registered Agents Inc", days: "123456", unit: "", seats: "0", space: "was" }],
  ["a Delaware corporation", { ...A, made: "yes", type: "Corporation", role: "President", legal: "Lucky Leaf Inc", home: "DE", since: "2026-11-02", people: "0", pay: "", year: "June" }], ["an LLC they have already, buying a shop", { ...A, made: "yes", type: "LLC", since: "2026-11-02", space: "buy", abroad: "yes", owners: "4" }],
  ["a partnership", { ...A, made: "yes", type: "Partnership", since: "2026-11-02", owners: "3" }], ["one person, no company", { ...A, made: "me", legal: "" }],
];
/** Lines where the page says more, or better, than the product's three answers can, each with why. */
const BETTER: Record<string, string> = {
  "il-ides.business_name": "the line above DBA takes the company's own name", "ga-dol.business_name_address": "the company's own name, then its address on the next line, as the box is drawn; the sign's name is line 3's", "wa-bls.activities": "the form has four boxes to tick, and the kind of business is none of their words",
  "lac-plan-check.request_date": "today", "lac-health-permit.application_date": "today", "hou-co.date": "today", "sf-formula-retail.affiant_date": "today",
};
const where = (cs: string[]) => cs.slice(0, 2).map((c) => `${places[c].city}, ${places[c].st}`), OFF = /undefined|null|NaN|\[object|(^|[,;\n/])\s*[,;/]|,\s*$|^\s*[,;/]|\s{2,}|[\u0001-\u0008]/;
let ink = 0, lines = 0; const per: string[] = [], differ: string[] = [];

for (const [id, { form, cities, kinds: ks }] of forms) {
  const ids = form.fields.map((x) => x.id), label = new Map(form.fields.map((x) => [x.id, x.label.en])), placed = placedLines(id), kind = ks.includes("milk-tea-shop") ? "milk-tea-shop" : ks[0], fixed = fixedFor(form, kinds[kind], where(cities)), place = places[cities[0]];
  for (const l of Object.keys(LINES[id] ?? {})) ok(ids.includes(l), `${id}: there is no line "${l}"`); ok(LINES[id], `${id}: nobody has read its lines`);
  for (const [who, a] of WHO) {
    const f = new Facts(a, kinds[kind], place, TODAY); if (notFor(id, f)) continue; const got = linesFor(id, f, ids, fixed), v: Record<string, string> = {};
    for (const x of ids) {
      const s = stateOf(got[x]); if (!placed.has(x)) continue; if (s === "ink" || s === "usual") v[x] = bare(got[x]!);
      ok(s !== "wait", `${id}.${x} still waits (${who})`); if (s === "ink" || s === "usual") ok(!((SECRET_LINE.test(label.get(x)!) || einLine(label.get(x)!)) && /^[\d\s-]+$|\d{3}-\d{2}-\d{4}|\b\d{2}-?\d{7}\b/.test(v[x])), `${id}.${x} (${label.get(x)}) is written: ${v[x]}`);
      if (typeof got[x] === "string") ok(!OFF.test(bare(got[x]!).replace(/\u0001/g, "")), `${id}.${x} reads "${got[x]}" (${who})`);
    }
    const wrote = linesOf(id, v), blank = MAPS[id]?.blank ?? {};
    for (const [k, x] of Object.entries(v)) { ok(asChoice(id, k, x) !== null, `${id}.${k}: no box for "${x}" among ${form.fields.find((z) => z.id === k)!.options?.join(" / ").slice(0, 200)}`); ok(wrote.some((w) => w.id === k) || /^(None|N\/A|No|Not applicable|Same.*)$/i.test(x) || (blank[k] && new RegExp(blank[k], "i").test(x)), `${id}.${k}: "${x}" goes in no box (${who})`); }
    if (MAPS[id]) for (const p of addressProblems(id, v)) ok(false, `${id}.${p.field}: the agency refuses "${v[p.field]}" there (${who})`);
    if (a !== A) continue;
    const n = ids.filter((x) => placed.has(x)).length, i = ids.filter((x) => placed.has(x) && stateOf(got[x]) === "ink").length; ink += i; lines += n; per.push(`${id} ${i}/${n}`);
    for (const [k, x] of Object.entries(product(form, { what: kinds[kind].name, where: where(cities)[0], legal: a.legal, owner: a.who, brand: a.brand, address: f.at }))) if (placed.has(k) && bare(got[k] ?? "") !== x) { if (!BETTER[`${id}.${k}`]) ok(false, `${id}.${k}: the product writes "${x}", the page ${JSON.stringify(got[k])}`); else differ.push(`${id}.${k}`); }
    if (show === id || show === "all") for (const x of ids) if (placed.has(x)) console.log(`${id}.${x} | ${label.get(x)!.slice(0, 90)} | ${stateOf(got[x])} | ${got[x] == null ? "" : bare(got[x]!)}`);
  }
}
for (const k of Object.keys(BETTER)) ok(differ.includes(k), `${k} is no longer written otherwise: take it off the list`);
group(`${forms.size} forms, six kinds of owner: every answer is the form's own choice, in a box of its own, as the product writes it, and none is a secret`);

{ // the filings made on an agency's own site: the same answers, on a sheet of ours that says whose site it's for (scripts/once/sheet.ts)
  type Sheet = { t: string; m: FormMap; p: { w: number; h: number; g?: string }[]; l: { i: string; q: string[] }[]; o: Own }; const packs = JSON.parse(readFileSync(`${process.env.PLAN_DIR ?? "site/guides/plan"}/forms/sites.json`, "utf8")) as Record<string, Sheet>; let ink1 = 0, all1 = 0, tightest = 99;
  ok(sheets.size === SITES.size && [...SITES].every((id) => sheets.has(id) && packs[id] && onSheet(id) && !onPage(id)), `a site's sheet is on no plan, or a form of the page's: ${[...SITES].filter((id) => !sheets.has(id)).join()}`); for (const k of NOT_ASKED) ok(SITES.has(k.split(".")[0]) && !!formById(k.split(".")[0])!.fields.find((x) => x.id === k.split(".")[1]), `${k}: no such line`);
  for (const [id, { form, cities, kinds: ks }] of sheets) {
    const s = packs[id], ids = form.fields.map((x) => x.id).filter((x) => !NOT_ASKED.has(`${id}.${x}`)), label = new Map(form.fields.map((x) => [x.id, x.label.en]));
    for (const l of Object.keys(LINES[id])) ok(ids.includes(l), `${id}: there is no line "${l}"`); ok(ids.every((x) => s.m.boxes[x]?.length === 1) && s.l.map((x) => x.i).join() === ids.join(), `${id}: a line has no place on its sheet`); ok(s.o.t.some((t) => t[5].includes("agency's own site: ")) && s.p.every((_, n) => s.o.t.some((t) => t[0] === n && t[4] === 0)), `${id}: a page of it doesn't say what it is`);
    // nothing printed runs into a box, past the page or over the line under it
    for (const [n, x, y, size, look, t] of s.o.t) ok(x >= 40 && x + wide(t, size) <= (look === 2 ? 258 : 572) && y > size && y < s.p[n].h - 30, `${id}: "${t}" runs out of its place`); const boxes = [...s.o.b].sort((p, q) => p[0] - q[0] || p[2] - q[2]); boxes.forEach((b, i) => { const c = boxes[i + 1]; ok(b[2] + b[4] <= s.p[b[0]].h - 30 && b[1] + b[3] <= s.p[b[0]].w - 40 && (!c || c[0] > b[0] || c[2] >= b[2] + b[4]), `${id}: two answers stand on one another`); });
    for (const [who, a] of WHO) for (const kn of ks.filter((k, i) => i < 2 || k === "restaurant" || k === "nail-salon")) {
      const f = new Facts(a, kinds[kn], places[cities[0]], TODAY); if (notFor(id, f)) continue; const got = linesFor(id, f, ids, fixedFor(form, kinds[kn], where(cities)));
      for (const x of ids) {
        const st = stateOf(got[x]), v = st === "ink" || st === "usual" ? bare(got[x]!) : "", opts = form.fields.find((z) => z.id === x)!.options, spot = (s.m.boxes[x][0] as { at: Parameters<typeof layout>[0] }).at; ok(st !== "wait", `${id}.${x} still waits (${who})`); if (!v) continue;
        ok(!opts || opts.includes(v), `${id}.${x}: "${v}" isn't one of ${opts?.join(" / ").slice(0, 160)}`); ok(!OFF.test(v), `${id}.${x} reads "${v}" (${who})`); ok(!((SECRET_LINE.test(label.get(x)!) || einLine(label.get(x)!)) && /^[\d\s-]+$|\d{3}-\d{2}-\d{4}/.test(v)), `${id}.${x} (${label.get(x)}) is written: ${v}`);
        const put = layout(spot, v, wide); tightest = Math.min(tightest, ...put.map((q) => q.size)); ok(put.every((q) => q.size >= 7 && wide(q.text, q.size) <= spot.w! + .5) && put.length <= (spot.lines ?? 1), `${id}.${x}: "${v}" doesn't fit its box (${put.map((q) => q.size).join()})`);
      }
      if (a === A && kn === ks[0]) { ink1 += ids.filter((x) => stateOf(got[x]) === "ink").length; all1 += ids.length; } if ((show === id || show === "all") && a === A && kn === ks[0]) for (const x of ids) console.log(`${id}.${x} | ${label.get(x)!.slice(0, 90)} | ${stateOf(got[x])} | ${got[x] == null ? "" : bare(got[x]!)}`);
    }
  }
  const with1 = Object.entries(plans).flatMap(([c, by]) => Object.keys(by).filter((k) => [...sheets.values()].some((s) => s.cities.includes(c) && s.kinds.includes(k)))).length; ok(with1 > 600, `${with1} plans have one`);
  group(`${sheets.size} filings made on an agency's own site: ${ink1} of their ${all1} lines answered, each in a box it fits (${tightest} points at the least), on a page that says whose site it's for`);
}
{ // in every city, for every business: the forms are there, the county is known, and nothing is left waiting
  let n = 0; const none: string[] = [];
  for (const [c, by] of Object.entries(plans)) for (const [k, ids] of Object.entries(by)) {
    n++; ok(places[c].county && places[c].state !== places[c].st, `${c}: its county or state isn't known`); if (!ids.length) none.push(`${c}/${k}`); ok(new Set(ids).size === ids.length, `${c}/${k}: a form is there twice`);
    for (const id of ids) { const f = new Facts(places[c].city === places[c].county ? { ...A, town: "Vienna" } : A, kinds[k], places[c], TODAY), form = forms.get(id)!.form, got = linesFor(id, f, form.fields.map((x) => x.id)), placed = placedLines(id); for (const [x, v] of Object.entries(got)) if (placed.has(x) && (stateOf(v) === "wait" || OFF.test(bare(v ?? "").replace(/\u0001/g, "")))) ok(false, `${c}/${k} ${id}.${x}: ${JSON.stringify(v)}`); else held++; }
  }
  ok(n > 1200 && !none.length, `${none.length} plans have no form to fill in: ${none.slice(0, 5)}`); ok(Object.keys(NOT_HERE).every((id) => !onPage(id) && NOT_HERE[id].length > 30), "a paper left out has no reason");
  group(`${n.toLocaleString("en")} plans in ${Object.keys(plans).length} cities: each has a form to fill in, each once, with its county, and nothing waits`);
}
{ // half answered: one answer at a time, and all but one
  const asks = Object.keys(A) as Ask[];
  for (const [id, { form, kinds: ks, cities }] of forms) for (const only of asks) for (const a of [{ [only]: A[only] }, { ...A, [only]: "" }] as Answers[]) {
    const f = new Facts(a, kinds[ks[0]], places[cities[0]], TODAY), got = linesFor(id, f, form.fields.map((x) => x.id));
    for (const [x, v] of Object.entries(got)) if (typeof v === "string" && OFF.test(bare(v).replace(/\u0001/g, ""))) ok(false, `${id}.${x} with ${Object.keys(a).length > 2 ? "no" : "only"} ${only}: "${v}"`); else held++;
  }
  // and what isn't asked for by a plan's forms isn't asked: a question no line reads would be typed for nothing
  const read = new Set<Ask>(); for (const id of forms.keys()) for (const r of readsOf(id, (a) => new Facts(a, kinds["restaurant"], places["los-angeles"], TODAY)).values()) for (const k of r) read.add(k);
  for (const k of [...asks, "type", "role", "home", "since", "town", "firm"] as Ask[]) ok(read.has(k), `nothing reads "${k}"`);
  group("half answered, one at a time: no form gets half an address, and every question is read by a form");
}
{ // small sums
  ok(tel("+1 408.555.0142") === "(408) 555-0142" && tel("４０８") === "４０８" && us("2027-03-05") === "03/05/2027" && us("March") === "" && clock("00:00") === "12:00 AM" && clock("12:05") === "12:05 PM" && clock("21:30") === "9:30 PM", "a phone, a date or a time");
  const f = (a: Answers) => new Facts({ ...A, ...a }, kinds["restaurant"], places["san-jose"], TODAY);
  ok(f({}).days === "Daily" && f({ days: "123456" }).days === "Mon to Sat" && f({ days: "0156" }).days === "Mon, Fri, Sat, Sun" && f({ days: "06" }).days === "Sat, Sun" && f({ days: "2345" }).daysHours === "Tue to Fri, 10:00 AM to 9:00 PM" && f({ days: "012345" }).day(6) === "Closed", "the days it's open");
  ok(f({ unit: "Unit 4" }).street === "100 Main St, Unit 4" && f({ unit: "#4" }).street === "100 Main St, #4" && f({ unit: "" }).at === "100 Main St, San Jose, CA 95112" && f({ zip: "" }).at === "" && f({ who: "Mei" }).last === "" && f({ who: "Ana María de la Cruz" }).last === "de la Cruz" && f({ year: "June" }).yearEnd === "06/30", "an address, a name, a year");
  ok(f({ town: "Gilroy" }).county === undefined && f({ town: "Fremont" }).county === "Alameda County" && f({ town: "san jose" }).county === "Santa Clara County" && new Facts({ ...A, town: "" }, kinds["restaurant"], places["fairfax-county"], TODAY).at === "", "a county for a town that isn't on file, or a county for a city");
  // New York is five counties and Atlanta's mail goes to four: the ZIP code says which, and until it's there nothing does
  const l6 = (city: string, a: Answers) => { const x = new Facts({ ...A, town: "", ...a }, kinds["restaurant"], places[city], TODAY); return linesFor("irs-ss4", x, ["l6"]).l6; };
  for (const [zip, was] of [["11354", "Queens County, NY"], ["10013", "New York County, NY"], ["11220", "Kings County, NY"], ["10458", "Bronx County, NY"], ["10301", "Richmond County, NY"], ["", ""], ["113", ""], ["10463", undefined]] as const) ok(l6("new-york-city", { zip }) === was, `a store in New York at ${zip || "no ZIP code yet"} is put in ${l6("new-york-city", { zip })}`);
  for (const [city, zip, was] of [["atlanta", "30340", "DeKalb County, GA"], ["atlanta", "30303", "Fulton County, GA"], ["atlanta", "30316", undefined], ["portland", "97229", "Washington County, OR"], ["dallas", "75252", undefined], ["los-angeles", "", "Los Angeles County, CA"]] as const) ok(l6(city, { zip }) === was, `${city} ${zip}: ${l6(city, { zip })}`);
  group("dates, phones, hours, addresses and names come out as a US form writes them");
}
{ // the pictures
  for (const [id, { form }] of forms) {
    const g = JSON.parse(readFileSync(`scripts/once/pages/${id}.json`, "utf8")) as { of: string; on: number[]; p: { w: number; h: number }[]; b: { name: string; page: number }[] }, of = createHash("sha256").update(readFileSync(`public/forms/${pdfFile(id)!.replace(/^pdf\//, "")}`)).digest("hex").slice(0, 16);
    ok(g.of === of, `${id}: its pictures aren't of the form as it is now (npm run once:pages)`); for (const n of g.on) { const b = readFileSync(`scripts/once/pages/${id}-${n + 1}.webp`); ok(b.subarray(8, 12).toString() === "WEBP" && b.length < 340_000, `${id} page ${n + 1}: ${b.length} bytes`); }
    const names = new Set(g.b.map((b) => b.name)), f = new Facts(A, kinds["restaurant"], places["los-angeles"], TODAY), v = Object.fromEntries(Object.entries(linesFor(id, f, form.fields.map((x) => x.id))).filter(([, x]) => stateOf(x) === "ink")) as Record<string, string>;
    for (const w of linesOf(id, v)) if (w.kind !== "draw") ok(names.has(w.name) || w.id === null, `${id}: no place on its picture for ${w.name}`); else ok(g.on.includes(w.at.page), `${id}: page ${w.at.page + 1} takes an answer and has no picture`);
  }
  // a line with no box is somebody's, and the page says whose; none is said of a line that has one
  for (const [id, { form }] of forms) { const placed = placedLines(id); for (const x of form.fields) { const k = `${id}.${x.id}`; ok(placed.has(x.id) ? !(k in NO_BOX) : k in NO_BOX, `${k} (${x.label.en}) ${placed.has(x.id) ? "has a box now" : "has no box, and the page would say nothing of it"}`); if (/social security|driver|birth|credit card/i.test(x.label.en) && !placed.has(x.id)) ok(NO_BOX[k] === "pen", `${k} isn't for the pen`); } }
  for (const k of Object.keys(NO_BOX)) ok(forms.has(k.split(".")[0]), `${k}: no such form on the page`);
  group("each form's pictures are of the form as it is now, with a place for every answer, and what has no place is named");
}
{ // handed to Odelia: what sign-up would have asked, answered, and the rest as facts
  const now = new Date("2026-12-25T12:00:00Z"), T = (a: Record<string, string>, city = "Los Angeles") => typedFrom(JSON.parse(JSON.stringify({ city, a })))!, base = { legal: "Lucky Leaf Tea LLC", brand: "Lucky Leaf", who: "Mei Chen", street: "417 Juniper St", unit: "8", zip: "90012", open: "2027-03-15" };
  const no = forAccount(T({ ...base, made: "no" }), "Los Angeles", "CA", now).given; ok(no.planned === "Lucky Leaf Tea LLC" && no.notFormed === true && !no.legal && !no.formedIn && no.owner === "Mei Chen" && no.address === "417 Juniper St, Suite 8, Los Angeles, CA 90012" && no.brand === "Lucky Leaf" && no.months === 3, `not formed yet: ${JSON.stringify(no)}`);
  const yes = forAccount(T({ ...base, made: "yes", type: "Corporation", legal: "Lucky Leaf Inc", home: "DE", since: "2026-11-02" }), "Los Angeles", "CA", now); ok(yes.given.legal === "Lucky Leaf Inc" && yes.given.corp === true && yes.given.formedIn === "DE" && !yes.given.planned && !yes.given.notFormed && yes.facts.find((f) => f.id === "f-entity")?.value.en === "Corporation, Delaware, 11/02/2026", `formed in Delaware: ${JSON.stringify(yes)}`);
  const me = forAccount(T({ ...base, made: "me" }), "Los Angeles", "CA", now).given; ok(!me.legal && !me.planned && !me.notFormed && me.owner === "Mei Chen", `nobody but them: ${JSON.stringify(me)}`);
  const far = forAccount(T({ ...base, made: "no", sqft: "1200" }), "Houston", "TX", now); ok(!far.given.address && !far.given.months && !far.facts.some((f) => f.id === "f-sqft") && far.given.planned === "Lucky Leaf Tea LLC", `another city's store: ${JSON.stringify(far)}`); ok(forAccount(T(base, "New York City"), "New York", "NY", now).given.address?.includes("New York, NY 90012") === true, "New York City is New York");
  const all = forAccount(T({ ...base, made: "no", phone: "2135550142", email: "mei@luckyleaf.example", from: "10:00", to: "21:00", days: "123456", space: "new", sqft: "1200", seats: "20", people: "6", pay: "2027-03-26", year: "June", owners: "4", abroad: "yes", run: "manager", hs: "22 Oak Ave", hc: "Pasadena, CA 91101", agent: "owner" }), "Los Angeles", "CA", now).facts;
  ok(all.every((f) => f.label.en && f.label.zh && f.value.en && f.value.zh && f.source.zh) && new Set(all.map((f) => f.id)).size === all.length, "a fact in one language only, or twice"); ok(all.find((f) => f.id === "f-hours")?.value.en === "Mon to Sat, 10:00 AM to 9:00 PM" && all.find((f) => f.id === "f-members")?.value.en === "4 or more" && all.length >= 13, `the facts: ${all.map((f) => `${f.label.en}: ${f.value.en}`).join("; ")}`);
  // the first fact that says "owner" is the owner, wherever a form looks for one, and none of them is an address the store isn't at
  const owner = all.filter((f) => /^owner|responsible|^contact name/i.test(f.label.en)); ok(!owner.length, `taken for the owner: ${owner.map((f) => f.label.en).join()}`); ok(!all.some((f) => /storefront|address|location/i.test(f.label.en)), "taken for the store's address");
  for (const x of [null, 7, "a", [], {}, { a: 3 }, { a: [] }, { a: { who: 5, legal: null } }]) ok(typedFrom(x) === null, `read as answers: ${JSON.stringify(x)}`); const odd = typedFrom({ city: 9, a: { who: "Mei\u0000 <b>Chen</b>", secret: "x", legal: "x".repeat(999) } })!; ok(odd.a.who === "Mei b Chen /b" && !("secret" in odd.a) && odd.a.legal!.length === 120, JSON.stringify(odd));
  group("handed to Odelia, the answers are sign-up's own and the business's facts, and another city's store takes none of this one's");
}
{ // and the account's own forms have every line the page's had, so whoever pays doesn't type it again
  const now = new Date("2026-12-25T20:00:00Z"); let wrote = 0, up = 0, seen = 0, done = 0;
  for (const [c, k] of [["los-angeles", "milk-tea-shop"], ["houston", "nail-salon"], ["seattle", "bakery"], ["miami", "restaurant"], ["las-vegas", "coffee-shop"], ["boston", "restaurant"], ["new-york-city", "restaurant"], ["phoenix", "retail-store"], ["atlanta", "food-truck"], ["chicago", "importer-ecommerce"], ["fairfax-county", "milk-tea-shop"]] as const) for (const [who, a0] of WHO) {
    const a: Answers = places[c].city === places[c].county ? { ...a0, town: "Vienna" } : a0, own = { "ca-llc-12.labor_judgment": "No", "irs-ss4.l7b": "123-45-6789", "la-btrc.fein": "12-3456789" }, now0 = "12/25/2026", say = `${c}/${k} (${who})`, f = new Facts(a, kinds[k], places[c], now0);
    // twice: with the usual answers left alone, and with every one of them taken
    const usual = [...forms.keys()].filter((id) => LINES[id] && !notFor(id, f)).flatMap((id) => Object.entries(linesFor(id, f, forms.get(id)!.form.fields.map((y) => y.id))).filter(([, v]) => stateOf(v) === "usual").map(([y]) => `${id}.${y}`));
    for (const took of [[] as string[], usual]) {
      const t = typedFrom(JSON.parse(JSON.stringify({ city: places[c].city, kind: kinds[k], place: places[c], a, own, took })))!, h = forAccount(t, places[c].city, places[c].st, now);
      const first = firstWorkspace({ what: kinds[k].name, city: places[c].city, state: places[c].st, lang: "en", intake: {}, now, ...h.given }).state, out = onForms({ ...first, facts: [...first.facts, ...h.facts] }, t, now);
      for (const x of out.apps) {
        const was = first.apps.find((y) => y.id === x.id)!, id = x.official; if (!id || !x.fields.length) continue;
        for (const [i, y] of x.fields.entries()) { if (was.fields[i].value.trim() && was.fields[i].value !== y.value) ok(false, `${say} ${id}.${y.id}: "${was.fields[i].value}" became "${y.value}"`); ok(!/123-45-6789|12-3456789/.test(y.value), `${say} ${id}.${y.id}: a private number was carried over`); }
        if (!(onPage(id) || onSheet(id)) || notFor(id, f) || !LINES[id]) continue;
        const got = linesFor(id, f, x.fields.map((y) => y.id)), reads = readsOf(id, (z) => new Facts(z, kinds[k], places[c], now0)), forms1 = formsEntity(formById(id)!), left: string[] = [];
        for (const y of x.fields) {
          const v = got[y.id], s = stateOf(v), key = `${id}.${y.id}`, named = !!reads.get(y.id)?.has("legal") && !f.made && !f.sole && !forms1, pen = SECRET_LINE.test(y.label.en), blank = !y.value.trim();
          if (blank) left.push(y.id);
          if (s === "none") { ok(!blank, `${say} ${key} isn't for them, and the account asks for it`); continue; } if (s !== "ink" && !(s === "usual" && took.includes(key))) continue; seen++;
          if (pen) ok(blank || /hand/i.test(y.value), `${say} ${key}: a line with a Social Security number is the pen's, and here it says "${y.value}"`);
          else if (named) ok(!y.value.includes(a.legal || "\u0000"), `${say} ${key}: the name of a company nobody has formed`);
          else { if (!blank) wrote++; ok(!blank && !OFF.test(y.value), `${say} ${key} is on the page ("${v}") and not in the account ("${y.value}")`); }
        }
        // what the page had nothing left to ask, and needs no paper of theirs, is up for their yes
        if (!left.length && !x.yours && !x.checklist.some((y) => y.state === "missing")) { done++; ok(x.status === "ready" && out.approvals.some((y) => y.app === x.id), `${say} ${id}: finished on the page, and here it's ${x.status}`); }
      }
      for (const y of out.approvals) { const x = out.apps.find((z) => z.id === y.app); ok(!!x && (x.status === "ready" || first.approvals.some((z) => z.app === y.app)) && x.fields.every((z) => !!z.value.trim()), `${say}: ${x?.official} went up unfinished`); }
      up += out.approvals.length - first.approvals.length; ok(out.approvals.length >= first.approvals.length && out.apps.length === first.apps.length, `${say}: a filing or a card was lost`);
      if (c === "los-angeles" && who === "an LLC not formed yet") {
        const x = out.apps.find((z) => z.official === "ca-llc-1")!; ok(x.status === "ready" && out.approvals.some((y) => y.app === x.id), `the paper that forms it was finished on the page, and here it's ${x.status}: ${x.fields.filter((y) => !y.value).map((y) => y.label.en).join("; ")}`);
        const s = out.apps.find((z) => z.official === "ca-llc-12")!; ok(s.fields.find((y) => y.id === "labor_judgment")?.value === "No" && !!s.fields.find((y) => y.id === "ceo")?.value === !!took.length, "its own question, and a usual answer only when they took it");
      }
      ok(JSON.stringify(onForms(out, t, now).apps.map((x) => x.fields)) === JSON.stringify(out.apps.map((x) => x.fields)), `${say}: twice isn't the same as once`); ok(onForms(first, { ...t, city: "Elsewhere" }, now) === first && onForms(first, { ...t, kind: undefined }, now) === first, `${say}: another city's forms were written`);
    }
  }
  ok(wrote > 4000 && done >= 22, `${wrote} lines of ${seen}, ${done} forms finished`); group(`and the account's own forms have what the page's had: ${wrote.toLocaleString("en")} lines on 132 plans, each of the ${done} forms with nothing left to ask up for a yes`);
}
{ // and each form, filled as the page fills it, passes the check every approval passes (src/smart.ts): a right answer it refuses is a form nobody can ever approve
  const now = new Date("2026-12-25T20:00:00Z"); let n = 0; const base: Answers = { legal: "Lucky Leaf Tea LLC", brand: "Lucky Leaf", who: "Mei Chen", street: "417 Juniper St", unit: "8", zip: "90012", phone: "4085550142", email: "mei@luckyleaf.example", open: "2027-03-15", from: "10:00", to: "21:00", days: "1234567", space: "new", sqft: "1200", seats: "20", people: "6", pay: "2027-03-26", year: "December", owners: "1", abroad: "no", run: "owners", hs: "22 Oak Ave", hc: "San Jose, CA 95126", agent: "owner" };
  for (const [id, { form }] of [...forms, ...sheets]) { if (!LINES[id]) continue; const pl = Object.values(places).find((p) => p.st === (/^[A-Z]{2}$/.test(form.where) && form.where !== "US" ? form.where : "CA")) ?? places["los-angeles"];
    for (const more of [{ made: "no", type: "LLC" }, { made: "yes", type: "Corporation", legal: "Lucky Leaf Inc", home: "DE", since: "2026-11-02", role: "President" }, { made: "me", legal: "" }, { made: "yes", type: "LLC", home: "CA", since: "2026-11-02", owners: "2" }] as Answers[]) for (const kn of ["milk-tea-shop", "nail-salon", "restaurant", "retail-store"]) {
      const a = { ...base, ...more }, k = kinds[kn], f = new Facts(a, k, pl, "12/25/2026"); if (notFor(id, f)) continue; n++;
      const got = linesFor(id, f, form.fields.map((x) => x.id)), blank = fromForm(form, "2026-12-25"), app = { ...blank, id: "one", status: "ready" as const, fields: blank.fields.map((y) => { const v = got[y.id], s = stateOf(v); return { ...y, value: SECRET_LINE.test(y.label.en) ? "" : s === "none" ? "N/A" : s === "ink" ? v! : s === "usual" ? bare(v!) : "" }; }) };
      const h = forAccount(typedFrom({ city: pl.city, kind: k, place: pl, a, own: {}, took: [] })!, pl.city, pl.st, now), ws = firstWorkspace({ what: k.name, city: pl.city, state: pl.st, lang: "en", intake: {}, now, ...h.given }).state;
      const said = preflight({ ...ws, apps: [app], approvals: [] }, { id: "ap", kind: "file", app: "one", title: app.name, agency: app.agency, action: app.name, does: [] }, "2026-12-25");
      ok(!said.errors.length, `${id}: ${said.errors.map((e) => `"${app.fields.find((y) => y.id === e.field)?.value}" on ${e.field} is refused: ${e.note.en}`).join("; ")}`); const odd = said.warnings.filter((e) => /^(date|phone|email|zip|state)$/.test(e.kind ?? "")); ok(!odd.length, `${id}: ${odd.map((e) => `"${app.fields.find((y) => y.id === e.field)?.value}" on ${e.field} is doubted: ${e.note.en}`).join("; ")}`);
    } }
  group(`and each form, filled as the page fills it, passes the check before an approval: ${n.toLocaleString("en")} fillings`);
}
{ // a form by itself (/plan?form=…): what it asks is all it needs, and for the same store it says what the plan says
  let n = 0, alike = 0; const ZIP: Record<string, string> = { "new-york-city": "10013", "los-angeles": "90012", houston: "77002" };
  for (const [id, { form, cities, kinds: ks }] of [...forms, ...sheets]) {
    const ids = form.fields.map((x) => x.id), at = takenAt(form, places[cities[0]]), where2 = where(cities), per1 = new Map(ks.map((k) => [k, { fixed: fixedFor(form, kinds[k], where2), need: needsOf(id, (z) => new Facts(z, kinds[k], at, TODAY)) }])), asks = byKind(id, ks.map((k) => [kinds[k], per1.get(k)!.fixed]), at, ids); ok(at.city || at.st || form.level === "federal", `${id}: nobody knows where it's taken`);
    for (const c of cities.slice(0, 3)) for (const [who, a0] of WHO) for (const space of ["new", "buy"]) {
      const a: Answers = { ...a0, space, town: places[c].city === places[c].county ? "Fairfax" : places[c].city, zip: ZIP[c] ?? a0.zip }; let first = "";
      for (const k of ks) {
        // only the questions it asks are answered; one that forms a company knows there isn't one yet
        const said1 = Object.fromEntries(Object.entries(a).filter(([q]) => per1.get(k)!.need.has(q as Ask))) as Answers, f = new Facts(said1, kinds[k], at, TODAY), plan = new Facts(a, kinds[k], places[c], TODAY); if (notFor(id, plan)) { ok(notFor(id, f) === notFor(id, plan), `${id}: not for ${who} on the plan, and by itself it is`); continue; }
        const { fixed } = per1.get(k)!, mine = linesFor(id, f, ids, fixed), theirs = linesFor(id, plan, ids, fixed); n++;
        for (const x of ids) { ok(stateOf(mine[x]) !== "wait", `${id}.${x} waits for something it doesn't ask (${who}, ${k}, ${c})`); const open = mine[x] === undefined && !!theirs[x]?.includes(places[c].county);   // a town that doesn't settle its county leaves it to them, where a county's own plan knows
          ok(open || mine[x] === theirs[x], `${id}.${x}: "${mine[x]}" by itself, "${theirs[x]}" on ${c}'s plan (${who}, ${k})`); }
        const now1 = JSON.stringify(mine); if (!asks) { ok(!first || first === now1, `${id} doesn't ask the kind of business, and a ${k}'s isn't the same`); alike++; } first ||= now1;
      }
    }
  }
  const CAPS = "AL 35203,AK 99501,AZ 85003,AR 72201,CA 94203,CO 80202,CT 06103,DE 19901,DC 20001,FL 32301,GA 30303,HI 96813,ID 83702,IL 60601,IN 46204,IA 50309,KS 66603,KY 40601,LA 70112,ME 04330,MD 21401,MA 02108,MI 48933,MN 55101,MS 39201,MO 65101,MT 59601,NE 68508,NV 89701,NH 03301,NJ 08608,NM 87501,NY 10007,NC 27601,ND 58501,OH 43215,OK 73102,OR 97301,PA 17101,RI 02903,SC 29201,SD 57501,TN 37219,TX 78701,UT 84111,VT 05602,VA 23219,WA 98501,WV 25301,WI 53703,WY 82001,NY 06390,TX 73960,WY 83414,TX 79901,VA 20147".split(",");
  for (const x of CAPS) { const [st, zip] = x.split(" "); ok(stateByZip(zip) === st, `${zip} is in ${st}, not ${stateByZip(zip) || "nowhere"}`); } for (const z of ["00901", "96910", "09012", "34002", "96201", "96799", "9511", "", "95112-1234"]) ok(!stateByZip(z), `${z} is in no state`);
  group(`and a form by itself asks all it needs, and writes what the plan writes for the same store: ${n.toLocaleString("en")} fillings of ${forms.size + sheets.size} (${alike.toLocaleString("en")} where the kind of business isn't asked, and wouldn't change a word); a ZIP code in every state says which`);
}
{ // what comes before a form counts, and where a signed one is sent
  const all = new Map([...forms, ...sheets]), AFTER = new Set(["ca-llc-12"]) /* filed within 90 days once the company is there */, first = [...all].filter(([id]) => formsEntity(formById(id)!) && !AFTER.has(id)), states = [...new Set(Object.values(places).map((p) => p.st))];
  ok(first.length >= 13, `${first.length} papers form a company`); for (const [id, { form }] of first) ok(formsIt(form.where) === id && formsIt(form.where.toLowerCase()) === id, `${id} forms a company in ${form.where}, and the page sends them to "${formsIt(form.where)}"`);
  for (const st of states) { const id = formsIt(st); ok(!id || (first.some(([x]) => x === id) && notFor(id, new Facts({ ...A, made: "yes", type: "LLC" }, kinds["restaurant"], places["los-angeles"], TODAY)) === "made"), `${st} sends them to ${id}, which forms nothing`); } ok(formsIt("") === "" && formsIt("ZZ") === "", "no state, no paper");
  // the EIN form asks every kind of company where it was formed (line 9b, Rev. December 2026), and a company with one owner abroad says why it needs a number in the IRS's own words
  const ids = formById("irs-ss4")!.fields.map((x) => x.id), ss4 = (a: Answers) => { const got = linesFor("irs-ss4", new Facts({ ...A, ...a }, kinds["restaurant"], places["los-angeles"], TODAY), ids), w = linesOf("irs-ss4", Object.fromEntries(Object.entries(got).filter(([, x]) => ["ink", "usual"].includes(stateOf(x))).map(([k, x]) => [k, bare(x!)]))); return (box: string) => w.filter((x) => x.kind === "text" && x.name.endsWith(`.${box}[0]`)).map((x) => (x.kind === "text" ? x.v : "")).join("|"); };
  ok(ss4({})("f1_22") === "California" && ss4({})("f1_23") === "" && ss4({ made: "yes", type: "Corporation", home: "DE", since: "2026-11-02" })("f1_22") === "Delaware" && ss4({ made: "yes", type: "LLC", home: "NY", since: "2026-11-02", owners: "2" })("f1_22") === "New York", `line 9b: ${ss4({})("f1_22")}, ${ss4({ made: "yes", type: "Corporation", home: "DE" })("f1_22")}`);
  ok(ss4({ abroad: "yes" })("f1_20") === "Foreign-owned U.S. disregarded entity-Form 5472" && ss4({ abroad: "yes" })("f1_12") === "Foreign" && ss4({})("f1_20") === "Disregarded entity" && ss4({})("f1_12") === "" && ss4({ made: "me", legal: "" })("f1_20") === "" && ss4({ made: "me", legal: "" })("f1_22") !== "California", `line 9a: ${ss4({ abroad: "yes" })("f1_20")}`);
  // where it's sent is what the paid side sends it by, read on the agency's own page; a paper only its owner may bring says so in the form's own sentence
  let sent = 0; for (const id of forms.keys()) { const d = (JSON.parse(readFileSync(`${process.env.PLAN_DIR ?? "site/guides/plan"}/forms/${id}.json`, "utf8")) as { d?: { e?: string; f?: string; m?: string; t?: string[] } }).d, to = DEST[id], may = !!to && !to.owner && !!(to.email || to.fax || to.mail); ok(!!d === (may || (!!to && !to.owner && id in TIPS)), `${id}: ${d ? "sent somewhere the paid side doesn't send it" : "the paid side knows where it's sent, and the page doesn't say"}`); if (!d) continue; sent++;
    ok((d.e ?? "") === (to.email ?? "") && (!d.f || (/^\(\d{3}\) \d{3}-\d{4}$/.test(d.f) && `+1${d.f.replace(/\D/g, "")}` === to.fax!.us)) && !!d.f === !!to.fax && !!d.m === !!to.mail && (!d.m || (d.m.startsWith(to.mail!.name) && d.m.endsWith(`${to.mail!.city}, ${to.mail!.state} ${to.mail!.zip}`) && /\b[A-Z]{2} \d{5}(-\d{4})?$/.test(d.m))), `${id}: ${JSON.stringify(d)}`); }
  ok(sent >= 26 && Object.keys(TIPS).every((id) => forms.has(id)), `${sent} forms say where they're sent`); const irs = DEST["irs-ss4"]; ok(irs.fax?.us === "+18556416935" && irs.mail?.zip === "45999" && irs.mail.city === "Cincinnati" && /EIN Operation/.test(irs.mail.line1), `the IRS takes it at ${irs.fax?.us} and ${JSON.stringify(irs.mail)}`);
  group(`the state's own paper comes before the rest where a company isn't formed (${first.length} states), and ${sent} signed forms say where they're sent`);
}
{ // a paper that is one year's: the day that says which year a store needs, from both ends of the year
  const on = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d, 23, 30); }, tax = "ca-ftb-3522", sea = "sea-business-license";
  for (const [id, today, a, want, who] of [
    [tax, "2026-11-20", { made: "no" }, 2026, "not formed yet, in November"], [tax, "2026-12-16", { made: "no" }, 2026, "formed on December 16 at the earliest: sixteen days of the year left"], [tax, "2026-12-17", { made: "no" }, 2027, "on December 17: fifteen left, and none of them owed for"], [tax, "2027-01-02", {}, 2027, "nothing said yet, in January"],
    [tax, "2026-12-26", { made: "yes", since: "2026-11-02" }, 2026, "formed in November"], [tax, "2026-12-26", { made: "yes", since: "2026-12-20" }, 2027, "formed on December 20"], [tax, "2026-12-26", { made: "yes", since: "2023-05-01" }, 2026, "formed three years ago: this year's"], [tax, "2027-01-02", { made: "yes", since: "2026-11-02" }, 2027, "and in January, the new year's"], [tax, "2026-12-26", { made: "yes" }, 2026, "formed, and the day not said"],
    [sea, "2026-12-26", {}, 2027, "Seattle, no opening day yet"], [sea, "2026-12-26", { open: "2026-12-28" }, 2026, "Seattle, opening this week"], [sea, "2026-12-26", { open: "2027-03-15" }, 2027, "Seattle, opening in March"], ["irs-ss4", "2026-12-26", { made: "no", open: "2027-03-15" }, 0, "a form that isn't one year's"],
  ] as const) ok(yearNeeded(id, on(today), a) === want, `${who}: ${yearNeeded(id, on(today), a)}, not ${want}`);
  const yearly = [...forms].filter(([, { form }]) => form.year); ok(yearly.length >= 2 && yearly.every(([id, { form }]) => yearNeeded(id, new Date(form.year!, 5, 1)) === form.year), `a paper of one year with no rule for whose it is: ${yearly.map(([id]) => id).join()}`);
  for (const [id, { form }] of yearly) {
    const y = form.year!, of = (today: string, a: Answers) => notFor(id, new Facts({ ...A, ...a }, kinds["restaurant"], places[id === sea ? "seattle" : "los-angeles"], today), y), day = (yy: number) => `${yy}-06-15`;
    ok(of(`06/01/${y}`, { open: day(y) }) === "" && of(`06/01/${y + 1}`, { open: day(y + 1) }) === "soon" && of(`06/01/${y - 1}`, { open: day(y - 1) }) === "past", `${id}: ${of(`06/01/${y}`, { open: day(y) })}, ${of(`06/01/${y + 1}`, { open: day(y + 1) })}, ${of(`06/01/${y - 1}`, { open: day(y - 1) })}`);
    const text = readFileSync(`${process.env.PLAN_DIR ?? "site/guides/plan"}/forms/${id}.json`, "utf8"); ok((JSON.parse(text) as { yr?: number }).yr === y, `${id}: the page isn't told its year`); ok(needsOf(id, (z) => new Facts(z, kinds["restaurant"], places["los-angeles"], `06/01/${y}`), y).has(id === sea ? "open" : "since"), `${id} by itself doesn't ask the day its year goes by`);
  }
  // one whose own words are one year's, and the library doesn't say so
  const said1 = Object.keys(MAPS).filter((id) => /[/=_-]20\d\d[-_. %]/.test((formById(id)!.pdf ?? "").split("/").pop()!) && /3522|rate|voucher|tax-?year/i.test(formById(id)!.pdf!) && !formById(id)!.year); ok(!said1.length, `its address names a year: ${said1.join()}`);
  group(`a paper that is one year's (${yearly.map(([id, { form }]) => `${id} ${form.year}`).join(", ")}) goes to nobody who needs another year's`);
}
{ // the answers as people type them (the bug hunt, 2026-12-26): a name of more than two words, a unit that says what it is, a number that is two, a phone abroad
  const F = (a: Answers) => new Facts({ ...A, ...a }, kinds["milk-tea-shop"], { city: "San Jose", st: "CA", state: "California", county: "Santa Clara County" }, TODAY);
  const names: [string, string][] = [["Mei Chen", "Chen, Mei"], ["Mei Lin Chen", "Chen, Mei Lin"], ["John Smith Jr.", "Smith Jr., John"], ["Sammy Davis, Jr.", "Davis Jr., Sammy"], ["Robert Downey III", "Downey III, Robert"], ["Chen, Mei", "Chen, Mei"], ["Garc\u00eda M\u00e1rquez, Jos\u00e9", "Garc\u00eda M\u00e1rquez, Jos\u00e9"], ["Mr. John Smith", "Smith, John"], ["John Smith MD", "Smith, John"], ["Minh Van Nguyen", "Nguyen, Minh Van"], ["De Hua Li", "Li, De Hua"], ["Van Morrison", "Morrison, Van"], ["Cher", ""]];
  for (const [who, is] of names) ok(F({ who }).lastFirst === is, `"${who}" is "${F({ who }).lastFirst}", not "${is}"`);
  // a surname that begins with small words is whole, and a small word that is half of a given name isn't one (the founder, 2026-12-26)
  const whole1: [string, string][] = [["Maria de la Cruz", "de la Cruz, Maria"], ["Ana Mar\u00eda de la Cruz", "de la Cruz, Ana Mar\u00eda"], ["MARIA DE LA CRUZ", "DE LA CRUZ, MARIA"], ["maria de la cruz", "de la cruz, maria"], ["Oscar De La Hoya Jr.", "De La Hoya Jr., Oscar"], ["de la Cruz, Maria", "de la Cruz, Maria"], ["Juan del Rio", "del Rio, Juan"], ["Anna van der Berg", "van der Berg, Anna"], ["Eddie Van Halen", "Van Halen, Eddie"], ["Robert De Niro", "De Niro, Robert"], ["Leonardo da Vinci", "da Vinci, Leonardo"], ["Omar bin Laden", "bin Laden, Omar"], ["Mary St. John", "St. John, Mary"], ["Beethoven, Ludwig van", "van Beethoven, Ludwig"], ["Jos\u00e9 Ortega y Gasset", "Ortega y Gasset, Jos\u00e9"],
    ["Mar\u00eda del Carmen P\u00e9rez", "P\u00e9rez, Mar\u00eda del Carmen"], ["minh van nguyen", "nguyen, minh van"], ["\u0110\u1ed7 V\u0103n \u0110\u1eb7ng", "\u0110\u1eb7ng, \u0110\u1ed7 V\u0103n"], ["Wei De Chen", "Chen, Wei De"], ["Kim Le Smith", "Smith, Kim Le"], ["John Y Smith", "Smith, John Y"], ["Xiao Bin Li", "Li, Xiao Bin"], ["de la Cruz", ""], ["De La Cruz", ""]];
  for (const [who, is] of whole1) ok(F({ who }).lastFirst === is, `"${who}" is "${F({ who }).lastFirst}", not "${is}"`);
  for (const [k, is] of [["first", "Ana"], ["middle", "Mar\u00eda"], ["mi", "M"], ["last", "de la Cruz"]]) ok(pick("Ana Mar\u00eda de la Cruz", k) === is, `a PDF's ${k} box: ${pick("Ana Mar\u00eda de la Cruz", k)}`);
  ok(personName("Mei Chen, Owner").family === "Chen" && personName("Lucky Leaf Tea LLC").family === "LLC", "a title is no name, and a company is no person");
  for (const [who, first, last] of [["Chen, Mei", "Mei", "Chen"], ["John Smith Jr.", "John", "Smith Jr."]]) { const w = linesOf("tx-205", { agent: who }).filter((x) => "v" in x).map((x) => ("name" in x ? `${x.name}=${"v" in x ? x.v : ""}` : "")); ok(w.some((x) => /^First name.*=/.test(x) && x.endsWith(`=${first}`)) && w.some((x) => /^Last name.*=/.test(x) && x.endsWith(`=${last}`)), `Texas's LLC form, ${who}: ${w.join("; ")}`); }
  for (const unit of ["Suite 8", "#5", "2nd Floor", "Ground Floor", "Building B", "Kiosk 3", "Apartment 3", "STE100", "Basement", "Stall 12", "Rear"]) ok(F({ unit }).street === `100 Main St, ${unit}`, `unit "${unit}": ${F({ unit }).street}`); for (const unit of ["8", "B", "210A"]) ok(F({ unit }).street === `100 Main St, Suite ${unit}`, `unit "${unit}": ${F({ unit }).street}`);
  for (const [v, n, part] of [["6", "6"], ["1,200", "1200"], ["1,200 sq ft", "1200"], ["1200 ft2", "1200"], ["1200.5", "", "1200"], ["1,200.50", "", "1200"], ["\uff12\uff10", "20"], ["0", "0"], ["3-5", ""], ["2 or 3", ""], ["10 to 12", ""], ["5 (2 part time)", ""], ["1.5", "", "1"], ["1.2k", ""], ["110 m2", ""], ["110m\u00b2", ""], ["two", ""]]) { ok(whole(v) === n && whole(v, true) === (part ?? n), `"${v}" is ${whole(v)} and ${whole(v, true)}`); ok(F({ people: v }).people === n && F({ sqft: v }).sqft === (part ?? n), `"${v}" on a form`); }
  for (const v of ["+65 6123 4567", "+44 20 7946 0958", "+86 138 0013 8000", "+49 30 123456", "0033 1 23 45 67"]) ok(tel(v) === v, `${v} is ${tel(v)}`); ok(tel("+1 408 555 0142") === "(408) 555-0142" && F({ phone: "\uff14\uff10\uff185550142" }).phone === "(408) 555-0142", "a US number, with its 1 or from a Chinese keyboard");
  const maine = { ...A, zip: "97201" }, there = typedFrom({ city: "Portland", place: { city: "Portland", st: "OR", county: "" }, a: maine })!; ok(!forAccount(there, "Portland", "ME").given.address && forAccount(there, "Portland", "OR").given.address === "100 Main St, Suite 8, Portland, OR 97201", "Portland, Oregon's street isn't Portland, Maine's");
  group("answers as people type them: suffixes, commas and small words in names, units as they say, one number or none, a phone abroad as typed");
}
{ // the words
  type T = { [k: string]: string | string[] | T }; const flat = (x: T, at = ""): [string, string][] => Object.entries(x).flatMap(([k, v]) => (typeof v === "string" ? [[at + k, v] as [string, string]] : Array.isArray(v) ? v.map((s, i) => [`${at}${k}.${i}`, s] as [string, string]) : flat(v, `${at}${k}.`)));
  const en = flat(WORDS.en as T), zh = new Map(flat(WORDS.zh as T)); ok(en.length === zh.size && en.every(([k]) => zh.has(k)), "a word is in one language only");
  for (const [k, v] of en) { const z = zh.get(k) ?? "", holes = (s: string) => [...s.matchAll(/\{\w+\}/g)].map(String).sort().join(); ok(holes(v) === holes(z), `${k}: "${v}" and "${z}" are filled in differently`); ok(!/[—–·•]/.test(v + z), `${k}: a long dash or a dot`); ok(!/[\u4e00-\u9fff]/.test(v), `${k}: Chinese in the English`); }
  const js = readFileSync("src/site/desk.ts", "utf8") + readFileSync("src/once/lines.ts", "utf8") + readFileSync("src/once/facts.ts", "utf8"); ok(!/[\u4e00-\u9fff]/.test(js), "Chinese is written in the script"); for (const k of Object.keys(WORDS.en)) ok(new RegExp(`\\b[Ww]\\.${k}\\b`).test(js), `nobody ever reads "${k}"`);
  group("every word is in both languages, says the same, is on the page, and none is in the script");
}
if (process.env.ONCE_LIST) console.log(per.join("\n"));
console.log(`${held.toLocaleString("en")} held, ${bad.length} didn't. One set of answers writes ${ink.toLocaleString("en")} of the ${lines.toLocaleString("en")} lines on ${per.length} forms.`);
process.exit(bad.length ? 1 : 0);
