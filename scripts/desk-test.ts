// The three answers beside the form (src/firstAnswers.ts): an answer given after the plan is saved fills exactly what the
// same answer at sign-up fills, on every kind of business and place here; it can be corrected; a line someone typed is
// kept; a form that has left for its agency never changes; and nothing it writes is an SSN, an ITIN or an EIN.
import { firstWorkspace } from "../src/plan/start";
import { gain, known, lacks, landsOn, openQuestions, paperApp, readied, withAnswers, type Answers } from "../src/firstAnswers";
import type { Workspace } from "../src/model";
import { FROM_SIGNUP, parseAddress } from "../src/plan/prefill";
import { FORMS, formById, formsEntity } from "../src/forms/registry";
import { askLine, finishes, follows, nearOf, ownersLines } from "../src/plain";
import { yearlyLine } from "../src/firstRun.ts";
import { previewPlan } from "../src/plan/preview";
import { rules } from "../src/live";
import { calledNow, isBlank } from "../src/core";
import { BY_HAND } from "../src/guard";
import { linesOf as onSheet } from "../src/forms/fill";
import { atBlanks, blanksIn, blanksOf, fillFirst, hasBlank, splitSubject, tidyLetter } from "../src/letters";
import { addApproval, normalizeState } from "../src/core";
import { preflight } from "../src/smart";
import { decideCall, newRunPolicy } from "../src/security/policy";
import { slipRows } from "../src/DeskThing";
import type { Approval } from "../src/model";

let bad = 0, n = 0;
const ok = (c: unknown, m: string) => { n++; if (!c) { bad++; console.log("FAIL " + m); } };
const NOW = new Date(2026, 11, 24, 12);
const PLACES: [string, string, string, string][] = [["Milk tea shop", "Los Angeles", "CA", "90012"], ["Hot pot restaurant", "Flushing", "NY", "11354"], ["Nail salon", "Houston", "TX", "77036"], ["Coffee shop", "Chicago", "IL", "60616"],
  ["Packaging factory", "Los Angeles", "CA", "90058"], ["AI startup (C-corp)", "San Francisco", "CA", "94107"], ["奶茶店", "San Jose", "CA", "95112"], ["Bakery", "Boston", "MA", "02111"], ["Restaurant", "Miami", "FL", "33130"],
  ["Grocery store", "Atlanta", "GA", "30303"], ["Dessert shop", "Seattle", "WA", "98104"], ["Food truck", "Austin", "TX", "78701"], ["Milk tea shop", "Honolulu", "HI", "96814"], ["Barber shop", "Philadelphia", "PA", "19107"]];
const lines = (w: Workspace) => Object.fromEntries(w.apps.map(a => [a.id, Object.fromEntries(a.fields.filter(f => f.value).map(f => [f.id, f.value]))]));
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
let slow = 0;
for (const [what, city, state, zip] of PLACES) {
  const base = { what, city, state, lang: "en" as const, months: null, intake: {}, now: NOW }, at = `${what}, ${city}`;
  const legal = "Lucky Leaf Tea LLC", owner = "Mei Chen", address = `100 Main St, ${city}, ${state} ${zip}`;
  const before = firstWorkspace(base).state;
  // one at a time, in any order, or all at once: the forms of a sign-up that gave all three
  const want = firstWorkspace({ ...base, legal, owner, address }).state;
  const t0 = performance.now(), all = withAnswers(before, { legal, owner, address }); slow = Math.max(slow, performance.now() - t0);
  const steps = [{ legal }, { owner }, { address }].reduce<Workspace>((w, a) => withAnswers(w, a), before), back = [{ address }, { owner }, { legal }].reduce<Workspace>((w, a) => withAnswers(w, a), before);
  for (const [how, got] of [["at once", all], ["one by one", steps], ["the other way round", back]] as const) {
    ok(same(got.apps.map(a => a.id), want.apps.map(a => a.id)), `${at}: answered ${how}, the plan is ${got.apps.map(a => a.id)} and sign-up's is ${want.apps.map(a => a.id)}`);
    for (const a of want.apps) ok(same(lines(got)[a.id], lines(want)[a.id]), `${at}: answered ${how}, ${a.id} says ${JSON.stringify(lines(got)[a.id])} and sign-up's says ${JSON.stringify(lines(want)[a.id])}`);
    ok(same(got.approvals.map(a => a.app), want.approvals.map(a => a.app)) && got.firstPlan?.win === want.firstPlan?.win, `${at}: answered ${how}, ${got.approvals.map(a => a.app)} is up for approval and sign-up puts up ${want.approvals.map(a => a.app)}`);
    ok(same(got.apps.map(a => a.status), want.apps.map(a => a.status)), `${at}: answered ${how}, the statuses differ from sign-up's`);
    ok(got.stores![0].address === want.stores![0].address && got.stores![0].name.en === want.stores![0].name.en && same(got.stores![0].apps, want.stores![0].apps) && got.stores![0].projectedOpen === want.stores![0].projectedOpen, `${at}: answered ${how}, the store differs: ${JSON.stringify([got.stores![0].address, got.stores![0].projectedOpen])} against ${JSON.stringify([want.stores![0].address, want.stores![0].projectedOpen])}`);
    ok(["f-name", "f-owner", "f-addr"].every(id => got.facts.find(f => f.id === id)?.value.en === want.facts.find(f => f.id === id)?.value.en), `${at}: answered ${how}, the business facts differ`);
  }
  // the same answer twice changes nothing more
  ok(same(lines(withAnswers(all, { legal, owner, address })), lines(all)) && withAnswers(all, { legal }).approvals.length === all.approvals.length, `${at}: the same answers again changed the forms`);
  // a correction reaches every line the first answer wrote, and only those
  const typed: Workspace = { ...all, apps: all.apps.map(a => ({ ...a, fields: a.fields.map(f => (f.id === "l17" ? { ...f, value: "Typed by hand here", from: { en: "You edited", zh: "您修改" } } : f)) })) };
  const fixed = withAnswers(typed, { legal: "Jade Leaf Tea Inc.", owner: "Lin Wu" }), text = JSON.stringify(lines(fixed));
  ok(!text.includes("Lucky Leaf") && !text.includes("Mei Chen"), `${at}: a corrected name is still wrong somewhere: ${text.slice(0, 400)}`);
  ok(!fixed.apps.some(a => a.fields.some(f => f.id === "l17")) || text.includes("Typed by hand here"), `${at}: a line someone typed was written over`);
  // a form already with its agency stays as it was filed
  const sent: Workspace = { ...all, approvals: [], apps: all.apps.map(a => ({ ...a, status: "review" as const })) }, after = withAnswers(sent, { legal: "Jade Leaf Tea Inc.", owner: "Lin Wu" });
  ok(same(after.apps, sent.apps) && !after.approvals.length, `${at}: a filed form changed, or went up for approval again`);
  // not formed yet: the plan keeps its steps for forming the company, and no name is made up
  const no = withAnswers(before, { notFormed: true, owner, address }), wantNo = firstWorkspace({ ...base, notFormed: true, owner, address }).state;
  ok(same(lines(no), lines(wantNo)) && no.apps.length === before.apps.length && known(no).notFormed === true, `${at}: "not formed yet" fills other lines than at sign-up`);
  // and the name it will have goes on the papers that form it, with the state's ending, and on no other form
  const named = withAnswers(no, { planned: "Lucky Leaf Tea" }), wantNamed = firstWorkspace({ ...base, notFormed: true, planned: "Lucky Leaf Tea", owner, address }).state, onto = named.apps.filter(a => JSON.stringify(a.fields.map(f => f.value)).includes("Lucky Leaf"));
  ok(same(lines(named), lines(wantNamed)), `${at}: a planned name fills other lines than at sign-up`);
  ok(onto.every(a => { const f = formById(a.official ?? ""); return !!f && formsEntity(f); }) && !/Lucky Leaf Tea(?! (LLC|Inc\.))/.test(JSON.stringify(onto.map(a => a.fields.map(f => f.value)))), `${at}: a planned name is on ${onto.map(a => a.official)}: ${JSON.stringify(onto.map(a => a.fields.filter(f => /Lucky/.test(f.value)).map(f => f.value)))}`);
  ok(!onto.length || paperApp(no)?.id === onto[0].id, `${at}: the papers that form the company aren't the ones on screen (${paperApp(no)?.id})`);
  ok(openQuestions(no).some(x => x.key === "planned") === onto.length > 0 && !openQuestions(named).some(x => x.key === "planned"), `${at}: the planned name is asked where it goes nowhere, or asked twice`);
  // and once it's formed, its papers are gone and the name with them
  const formed = withAnswers(named, { legal });
  ok(same(lines(formed), lines(want)) && !known(formed).planned && !known(formed).notFormed, `${at}: once formed, the plan isn't a formed company's`);
  // what is asked: only what would write something, and nothing once it's all answered
  const q = openQuestions(before);
  ok(q.length === 3 && q.every(x => x.gain.lines > 0 && x.gain.forms > 0), `${at}: asks ${JSON.stringify(q.map(x => [x.key, x.gain.lines, x.gain.forms]))}`);
  ok(openQuestions(all).length === 0 && !openQuestions(no).some(x => x.key === "legal"), `${at}: still asks after every answer`);
  ok(paperApp(before)?.id === (want.firstPlan?.win ?? paperApp(before)?.id), `${at}: the form on screen is ${paperApp(before)?.id}, and ${want.firstPlan?.win} is the one the answers finish`);
  const paper = paperApp(before)!; ok((["legal", "owner", "address"] as const).every(k => landsOn(before, paper.id, k) !== null || !Object.keys(lines(want)[paper.id] ?? {}).length), `${at}: an answer has nowhere to land on ${paper.id}: ${(["legal", "owner", "address"] as const).map(k => landsOn(before, paper.id, k))}`);
  const g = gain(before.apps, all.apps);
  ok(g.lines > 0 && g.lines === Object.values(g.apps).reduce((x, y) => x + y, 0), `${at}: the count of lines is wrong`);
  ok(!/\b\d{3}-\d{2}-\d{4}\b|\b\d{2}-\d{7}\b/.test(JSON.stringify(lines(all))), `${at}: a number that looks like an SSN or an EIN`);
}
// a half-typed answer is safe on every keystroke, whatever it is
const w0 = firstWorkspace({ what: "Milk tea shop", city: "Los Angeles", state: "CA", lang: "en", months: null, intake: {}, now: NOW }).state;
for (const [k, v] of [["legal", "Lucky Leaf Tea LLC"], ["owner", "Nguyễn Văn An"], ["address", "136-20 Roosevelt Ave, Los Angeles, CA 90012"], ["legal", "幸运茶 有限公司"], ["owner", "陈美"], ["address", "主街 100 号"], ["legal", "   "], ["address", ",,,"]] as const)
  for (let i = 0; i <= v.length; i++) { try { const w = withAnswers(w0, { [k]: v.slice(0, i) } as Answers); ok(w.apps.length > 0, `${k} "${v.slice(0, i)}" emptied the plan`); } catch (e) { ok(false, `${k} "${v.slice(0, i)}" threw ${e}`); } }
// an address is read the ways people type it: with no comma before the state, with the suite after it, with "LA" for Los
// Angeles, with a ZIP a digit short. Until 2026-12-25 "136 N Broadway, Los Angeles CA 90012" went whole on a form's street line
const LA = "Los Angeles, CA", READ: [string, string, string][] = [
  ["136 N Broadway, Los Angeles, CA 90012", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 N Broadway, Los Angeles, CA 9001", LA, "136 N Broadway|Los Angeles|CA|"],
  ["136 N Broadway, Los Angeles, CA 9", LA, "136 N Broadway|Los Angeles|CA|"],
  ["136 N Broadway, Los Angeles CA 90012", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 N Broadway, Los Angeles CA 900", LA, "136 N Broadway|Los Angeles|CA|"],
  ["136 N Broadway, Los Angeles CA", LA, "136 N Broadway|Los Angeles|CA|"],
  ["136 N Broadway Los Angeles CA 90012", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 N Broadway Los Angeles, CA 90012", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 N Broadway, Los Angeles California 90012", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 N Broadway Los Angeles California 90012", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 N Broadway Suite 200, Los Angeles, CA 90012", LA, "136 N Broadway Suite 200|Los Angeles|CA|90012"],
  ["136 N Broadway, Suite 200, Los Angeles, CA 90012", LA, "136 N Broadway, Suite 200|Los Angeles|CA|90012"],
  ["136 N Broadway, Suite 200, Los Angeles CA 90012", LA, "136 N Broadway, Suite 200|Los Angeles|CA|90012"],
  ["136 N Broadway, Suite 200 Los Angeles CA 90012", LA, "136 N Broadway, Suite 200|Los Angeles|CA|90012"],
  ["136 N Broadway, Suite 200 Pasadena CA 91101", LA, "136 N Broadway, Suite 200|Pasadena|CA|91101"],
  ["136 N Broadway #200 Los Angeles CA", LA, "136 N Broadway #200|Los Angeles|CA|"],
  ["136 N Broadway", LA, "136 N Broadway|Los Angeles|CA|"],
  ["136 N Broadway 90012", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 N Broadway, 90012", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 N Broadway, Pasadena CA 91101", LA, "136 N Broadway|Pasadena|CA|91101"],
  ["136 N Broadway Pasadena CA 91101", LA, "136 N Broadway|Pasadena|CA|91101"],
  ["136 N Broadway, Pasadena", LA, "136 N Broadway|Pasadena|CA|"],
  ["136 N Broadway, Los Angeles, 900", LA, "136 N Broadway|Los Angeles|CA|"],
  ["136 N Broadway, Los Angeles, 90012", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 N Broadway, Los Angeles 90012", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 N Broadway, Los Angeles 900", LA, "136 N Broadway|Los Angeles|CA|"],
  ["136 N Broadway, Los Angeles, CA, 90012", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 N Broadway, Los Angeles, CA, USA", LA, "136 N Broadway|Los Angeles|CA|"],
  ["136 N Broadway, Los Angeles, CA 90012, USA", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 N Broadway, Los Angeles, CA 90012 USA", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 n broadway los angeles ca 90012", LA, "136 n broadway|Los Angeles|CA|90012"],
  ["136 n broadway los angeles ca", LA, "136 n broadway|Los Angeles|CA|"],
  ["136 N Broadway, LA, CA 90012", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 N Broadway, LA 90012", LA, "136 N Broadway|Los Angeles|CA|90012"],
  ["136 N Broadway, LA", LA, "136 N Broadway|Los Angeles|CA|"],
  ["2125 Valencia St, SF, CA 94110", "San Francisco, CA", "2125 Valencia St|San Francisco|CA|94110"],
  ["350 5th Ave, New York, NY 10118", "New York, NY", "350 5th Ave|New York|NY|10118"],
  ["350 5th Ave, New York NY 10118", "New York, NY", "350 5th Ave|New York|NY|10118"],
  ["350 5th Ave New York NY 10118", "New York, NY", "350 5th Ave|New York|NY|10118"],
  ["350 5th Ave New York 10118", "New York, NY", "350 5th Ave|New York|NY|10118"],
  ["350 5th Ave, New York 10118", "New York, NY", "350 5th Ave|New York|NY|10118"],
  ["350 5th Ave, New York, New York 10118", "New York, NY", "350 5th Ave|New York|NY|10118"],
  ["350 5th Ave, Suite 5, New York, 10118", "New York, NY", "350 5th Ave, Suite 5|New York|NY|10118"],
  ["350 5th Ave, NYC", "New York, NY", "350 5th Ave|New York|NY|"],
  ["136-20 Roosevelt Ave Flushing, NY 11354", "Flushing, NY", "136-20 Roosevelt Ave|Flushing|NY|11354"],
  ["136-20 Roosevelt Ave, Flushing NY 11354", "Flushing, NY", "136-20 Roosevelt Ave|Flushing|NY|11354"],
  ["136-20 Roosevelt Ave, Flushing, New York 11354", "Flushing, NY", "136-20 Roosevelt Ave|Flushing|NY|11354"],
  ["100 Main St, Port Washington 11050", "Port Washington, NY", "100 Main St|Port Washington|NY|11050"],
  ["100 Main St, Port Washington NY 11050", "New York, NY", "100 Main St|Port Washington|NY|11050"],
  ["100 Main St, Port Washington", "New York, NY", "100 Main St|Port Washington|NY|"],
  ["100 Oak Ct", "New Haven, CT", "100 Oak Ct|New Haven|CT|"],
  ["100 Oak Ct 06510", "New Haven, CT", "100 Oak Ct|New Haven|CT|06510"],
  ["100 Oak Ct New Haven CT 06510", "New Haven, CT", "100 Oak Ct|New Haven|CT|06510"],
  ["100 Oak Ct", LA, "100 Oak Ct|Los Angeles|CA|"],
  ["1600 Pennsylvania Ave NW Washington DC 20500", "Washington, DC", "1600 Pennsylvania Ave NW|Washington|DC|20500"],
  ["1600 Pennsylvania Ave NW, Washington, DC 20500", "Washington, DC", "1600 Pennsylvania Ave NW|Washington|DC|20500"],
  ["100 Main St, Kansas City MO 64105", "Kansas City, MO", "100 Main St|Kansas City|MO|64105"],
  ["100 Main St Charleston West Virginia 25301", "Charleston, WV", "100 Main St|Charleston|WV|25301"],
  ["100 Main St, Reno NV 89501", LA, "100 Main St|Reno|NV|89501"],
  ["100 Congress Ave, Austin TX", "Austin, TX", "100 Congress Ave|Austin|TX|"],
  ["100 Congress Ave Ste 5 Austin TX 78701", "Austin, TX", "100 Congress Ave Ste 5|Austin|TX|78701"],
  ["100 N Los Angeles St, Los Angeles, CA 90012", LA, "100 N Los Angeles St|Los Angeles|CA|90012"],
  ["Flushing, NY", "Flushing, NY", "|Flushing|NY|"],
  ["Los Angeles CA", LA, "|Los Angeles|CA|"],
  ["Broadway, Los Angeles", LA, "|Los Angeles|CA|"],
  ["25 Court St Brooklyn NY 11201", "New York, NY", "25 Court St|Brooklyn|NY|11201"],
  ["136 N Broadway, Suite 200", LA, "136 N Broadway, Suite 200|Los Angeles|CA|"],
  ["136 N Broadway, Unit 20000", LA, "136 N Broadway, Unit 20000|Los Angeles|CA|"],
  ["136 N Broadway, PO Box 12345", LA, "136 N Broadway, PO Box 12345|Los Angeles|CA|"],
  ["136 N Broadway, Pasadena 91101", LA, "136 N Broadway|Pasadena|CA|91101"],
  ["136 N Broadway, Suite 200, Calabasas", LA, "136 N Broadway, Suite 200|Calabasas|CA|"],
  ["1600 Pennsylvania Ave NW, Washington DC 20500", "Washington, DC", "1600 Pennsylvania Ave NW|Washington|DC|20500"],
  ["1 Main St, Brooklyn, New York, 11201", "New York, NY", "1 Main St|Brooklyn|NY|11201"],
  ["1 Main St, New York, 10001", "New York, NY", "1 Main St|New York|NY|10001"],
  ["100 Main St, 2nd Floor, Brooklyn, NY 11201", "New York, NY", "100 Main St, 2nd Floor|Brooklyn|NY|11201"],
];
for (const [t, w, want] of READ) { const r = parseAddress(t, w), got = r ? [r.street ?? "", r.city, r.state, r.zip ?? ""].join("|") : "null"; ok(got === want, `"${t}" for ${w} is read as ${got}, not ${want}`); }
// and as it's typed, the street's line never holds the city, the state or half a ZIP
for (const full of ["136 N Broadway, Los Angeles, CA 90012", "136 N Broadway, Los Angeles CA 90012", "136 N Broadway, Los Angeles, California 90012"]) for (let i = 14; i <= full.length; i++) { const got = parseAddress(full.slice(0, i), LA)?.street; ok(got === "136 N Broadway", `"${full.slice(0, i)}" puts "${got}" on the street's line`); }
// what a form can't take stays in its box, with why: never taken without a word and left off every form
for (const [key, v, hard] of [["legal", "幸运茶有限公司", true], ["owner", "陈美", true], ["owner", "Mei 🍵", true], ["legal", "Lucky Leaf Tea LLC", null], ["owner", "Nguyễn Văn An", null], ["address", "主街 100 号", true], ["address", "Broadway, Los Angeles", true], ["address", "136 N Broadway", false], ["address", "136 N Broadway, Los Angeles CA 9001", false], ["address", "136 N Broadway Los Angeles CA 90012", null]] as const) {
  const l = lacks(w0, key, v); ok((l?.hard ?? null) === hard && (!l || (!!l.say.en && !!l.say.zh)), `${key} "${v}": ${JSON.stringify(l)}`);
  if (hard !== true) ok(gain(w0.apps, withAnswers(w0, { [key]: v } as Answers).apps).lines > 0, `${key} "${v}" is taken and writes nothing`);
}
// the plan goes with the address, and to the same plan whichever way it's given: at sign-up, after paying, before the
// company's name or after it. "Los Angeles" on the first line and a store in Alhambra is Alhambra's license, not the City
// of Los Angeles's tax certificate; a neighbourhood stays with its city
for (const [line, address, where, on, off] of [
  [["Los Angeles", "CA"], "500 W Main St, Alhambra, CA 91801", "Alhambra, CA", "alh-license", "la-btrc"], [["Los Angeles", "CA"], "1 S Garfield Ave, Monterey Park CA 91754", "Monterey Park, CA", "g-local-license", "la-btrc"],
  [["Los Angeles", "CA"], "6400 Van Nuys Blvd, Van Nuys, CA 91401", "Los Angeles, CA", "la-btrc", "g-local-license"], [["San Jose", "CA"], "20 S 3rd St, Los Angeles, CA 90013", "Los Angeles, CA", "la-btrc", "sj-business-tax"],
  [["New York", "NY"], "41-25 Main St, Flushing, NY 11355", "New York, NY", "nyc-fse", "g-local-license"], [["New York", "NY"], "71-01 Grand Ave, Maspeth, NY 11378", "New York, NY", "nyc-fse", "g-local-license"],
  [["New York", "NY"], "30 Mall Dr W, Jersey City, NJ 07310", "Jersey City, NJ", "nj-reg", "nyc-fse"], [["New York", "NY"], "1 Bond St, Great Neck, NY 11021", "Great Neck, NY", "g-local-license", "nyc-fse"], [["Las Vegas", "NV"], "3131 Las Vegas Blvd S, Las Vegas, NV 89109", "Las Vegas, NV", "", ""],
] as const) {
  const [city, state] = line, o = { what: "Milk tea shop", city, state, lang: "en" as const, months: 6, intake: { employees: true }, now: NOW }, said = firstWorkspace(o).state, a = { legal: "Lucky Leaf Tea LLC", owner: "Mei Chen" };
  const up = firstWorkspace({ ...o, ...a, address }).state, ways = [withAnswers(said, { ...a, address }), withAnswers(withAnswers(said, a), { address }), withAnswers(withAnswers(said, { address }), a), withAnswers(withAnswers(withAnswers(said, { address }), { address }), a)];
  const ids = (w: Workspace) => w.apps.map(x => x.id).join(" "), at = `${city} and "${address}"`;
  ok(up.firstPlan?.where === where && (!on || ids(up).includes(`pv-${on}`)) && (!off || !ids(up).includes(`pv-${off}`)), `${at}: the plan is for ${up.firstPlan?.where}: ${ids(up)}`);
  for (const [i, w] of ways.entries()) {
    ok(ids(w).split(" ").sort().join(" ") === ids(up).split(" ").sort().join(" "), `${at}, way ${i}: ${ids(w)}\n       not ${ids(up)}`);
    ok(same(lines(w), lines(up)), `${at}, way ${i}: the lines differ`);
    const [s, t] = [w.stores![0], up.stores![0]]; ok(s.address === t.address && s.name.en === t.name.en && s.projectedOpen === t.projectedOpen && same(s.rules, t.rules) && same([...s.apps!].sort(), [...t.apps!].sort()) && w.firstPlan!.where === up.firstPlan!.where && w.firstPlan!.zip === up.firstPlan!.zip && w.firstPlan!.moved === up.firstPlan!.moved && same(w.firstPlan!.yearly, up.firstPlan!.yearly) && w.business.en === up.business.en && same(w.meta, up.meta) && same(w.locations, up.locations), `${at}, way ${i}: ${JSON.stringify([s.address, s.name.en, s.projectedOpen, s.rules, w.firstPlan!.where, w.firstPlan!.zip, w.firstPlan!.moved, w.business.en, w.meta, w.locations])} not ${JSON.stringify([t.address, t.name.en, t.projectedOpen, t.rules, up.firstPlan!.where, up.firstPlan!.zip, up.firstPlan!.moved, up.business.en, up.meta, up.locations])}`);
    ok(same(w.deadlines.map(d => `${d.id} ${d.date}`).sort(), up.deadlines.map(d => `${d.id} ${d.date}`).sort()), `${at}, way ${i}: the dates differ: ${JSON.stringify(w.deadlines.map(d => `${d.id} ${d.date}`).sort())} not ${JSON.stringify(up.deadlines.map(d => `${d.id} ${d.date}`).sort())}`);
    ok(calledNow(w).en === "Lucky Leaf Tea LLC", `${at}, way ${i}: called ${calledNow(w).en}`);
  }
}
// a name that may be a town of its own or a part of the city keeps the plan, and is said to be unsettled, to the owner and to Odelia
for (const [line, address, want] of [[["Los Angeles", "CA"], "501 Central Ave, Shafter, CA 93263", "Shafter"], [["San Diego", "CA"], "7500 Girard Ave, La Jolla, CA 92037", "La Jolla"], [["Boston", "MA"], "1 Adams St, Dorchester, MA 02122", ""], [["Los Angeles", "CA"], "6400 Van Nuys Blvd, Van Nuys, CA 91401", ""], [["Los Angeles", "CA"], "500 W Main St, Alhambra, CA 91801", ""], [["New York", "NY"], "71-01 Grand Ave, Maspeth, NY 11378", ""]] as const) {
  const o = { what: "Milk tea shop", city: line[0], state: line[1], lang: "en" as const, months: null, intake: {}, now: NOW }, up = firstWorkspace({ ...o, address }).state, later = withAnswers(firstWorkspace(o).state, { address });
  ok((up.firstPlan?.unsure ?? "") === want && (later.firstPlan?.unsure ?? "") === want && (!want || up.firstPlan?.where === `${line[0]}, ${line[1]}`), `"${address}" on a plan for ${line[0]}: unsettled "${up.firstPlan?.unsure}" and "${later.firstPlan?.unsure}", not "${want}"`);
  ok(rules(later, "en", true, true, [], true).includes("whose_licenses") === !!want, `Odelia ${want ? "isn't told" : "is told"} that ${address} is unsettled`);
}
// a form that leaves the plan takes its waiting card with it: New York's papers for an LLC, up for a yes, and then an address in New Jersey
{
  let w = withAnswers(firstWorkspace({ what: "Milk tea shop", city: "New York", state: "NY", lang: "en", months: null, intake: {}, now: NOW }).state, { notFormed: true, planned: "Lucky Leaf Tea", owner: "Mei Chen" });
  const a = w.apps.find(x => x.official === "ny-dos-1336")!; w = readied({ ...w, apps: w.apps.map(x => (x.id !== a.id ? x : { ...x, fields: x.fields.map(f => (isBlank(f.value) ? { ...f, value: "Answered" } : f)) })) }, a.id);
  const was = w.approvals.filter(x => x.app === a.id).length, moved = withAnswers(w, { address: "30 Mall Dr W, Jersey City, NJ 07310" });
  ok(was === 1 && !moved.apps.some(x => x.id === a.id) && !moved.approvals.some(x => x.app === a.id), `${was} card for New York's papers, then in New Jersey ${moved.approvals.map(x => x.app)}`);
}
// a postal name is the city whose licenses apply: Queens writes its mail by neighbourhood, and Los Angeles's valley its own
// names, and neither gets a row saying its city's steps aren't known. A town beside them with its own government does
{
  const ids = (where: string) => previewPlan("Milk tea shop", where, undefined, { today: "2026-12-24" }).apps.map(a => a.id).join(" "), ny = ids("New York, NY"), la = ids("Los Angeles, CA");
  for (const n of ["Bronx", "The Bronx", "Staten Island", "Astoria", "Jamaica", "Elmhurst", "Bayside", "Corona", "Forest Hills", "Sunnyside", "Ridgewood", "Whitestone", "College Point", "Fresh Meadows", "Little Neck", "Douglaston", "Ozone Park", "South Ozone Park", "Maspeth", "Middle Village", "Glen Oaks", "Woodhaven", "Richmond Hill", "Howard Beach", "Far Rockaway", "Saint Albans", "Queens Village"]) ok(ids(`${n}, NY`) === ny, `${n}, NY isn't New York City's plan: ${ids(`${n}, NY`)}`);
  for (const n of ["Hollywood", "North Hollywood", "Van Nuys", "Sherman Oaks", "Encino", "Woodland Hills", "Canoga Park", "Northridge", "San Pedro", "Venice", "Koreatown", "Studio City"]) ok(ids(`${n}, CA`) === la, `${n}, CA isn't Los Angeles's plan: ${ids(`${n}, CA`)}`);
  for (const n of ["Great Neck, NY", "New Hyde Park, NY", "Yonkers, NY"]) ok(!/nyc-/.test(ids(n)), `${n} has New York City's steps`);
  for (const n of ["West Hollywood, CA", "Brentwood, CA", "Burbank, CA", "Santa Monica, CA", "Hollywood, FL", "Venice, FL"]) ok(!/la-btrc/.test(ids(n)), `${n} has the City of Los Angeles's tax certificate`);
}
// a plan whose forms Placetta doesn't fill asks nothing here
for (const [what, city, state] of [["Milk tea shop", "Toronto", "ON"], ["Milk tea shop", "Paris", "France"], ["奶茶店", "Tokyo", "Japan"]] as const) ok(openQuestions(firstWorkspace({ what, city, state, lang: "en", months: null, intake: {}, now: NOW }).state).length === 0, `${city}: asks a question that writes nothing`);
ok(!openQuestions({ ...w0, firstPlan: undefined }).length && withAnswers({ ...w0, firstPlan: undefined }, { legal: "X LLC" }).facts.length === w0.facts.length, "a workspace with no first plan changed");
ok(w0.apps.every(a => a.fields.every(f => !f.value || f.from?.en === FROM_SIGNUP.en || (f.from?.en === "Printed on the form" && /\(printed: /.test(f.label.en)))), "a line filled at sign-up doesn't say where it came from");
// a company that isn't formed yet: the papers that form it are answered to the last line here, in plain words, with the
// owner and the store one tap away, and then go up for a yes. A registered agent company goes on its own line of the form
for (const [city, state, zip, firm] of [["Los Angeles", "CA", "90012", ""], ["San Jose", "CA", "95112", "Harbor Registered Agents Inc."], ["New York", "NY", "10013", ""]] as const) {
  const at = `forming in ${city}${firm ? " with an agent company" : ""}`, address = `136 N Broadway, ${city}, ${state} ${zip}`;
  let w = withAnswers(firstWorkspace({ what: "Milk tea shop", city, state, lang: "en", months: null, intake: {}, now: NOW }).state, { notFormed: true, planned: "Lucky Leaf Tea", owner: "Mei Chen", address });
  const id = paperApp(w)!.id, app = () => w.apps.find(a => a.id === id)!, near = nearOf(w, "mei@example.com"), asked: string[] = [];
  ok(/llc-1|dos-1336/.test(app().official ?? "") && !w.approvals.length, `${at}: starts on ${app().official}`);
  for (let i = 0; i < 20; i++) {
    const q = ownersLines(app(), near)[0]; if (!q) break; asked.push(q.id);
    const typed = q.id === "agent_for_service" && firm ? firm : q.picks?.[0]?.v ?? (q.as === "tel" ? "213-555-0142" : "mei@example.com"), v = q.put?.(typed) ?? typed;
    ok(!!q.picks?.length || q.as === "tel", `${at}: ${q.id} has nothing to tap`);
    const more = follows(app().official, { ...Object.fromEntries(app().fields.map(f => [f.id, f.value])), [q.id]: v }, w);
    w = readied({ ...w, apps: w.apps.map(a => (a.id !== id ? a : { ...a, fields: a.fields.map(f => (f.id === q.id ? { ...f, value: v } : more[f.id] ? { ...f, value: more[f.id] } : f)) })) }, id);
  }
  ok(new Set(asked).size === asked.length && asked.length <= 7 && asked.length >= 2, `${at}: asked ${asked}`);
  ok(app().status === "ready" && w.approvals[0]?.app === id && !app().fields.some(f => isBlank(f.value)), `${at}: after ${asked.length} answers it is ${app().status}, with ${app().fields.filter(f => isBlank(f.value)).map(f => f.id)} open`);
  ok(readied(w, id).approvals.length === w.approvals.length, `${at}: it goes up twice`);
  if (state === "CA") {
    const on = onSheet("ca-llc-1", Object.fromEntries(app().fields.map(f => [f.id, f.value]))), txt = JSON.stringify(on);
    ok(firm ? /Corporate Agents Name[^}]*Harbor Registered Agents Inc\./.test(txt) && !/California Agents First Name[^}]*"v":"[^"]/.test(txt) && !/not a corporation\)[^}]*"v":"[^"]/.test(txt) : /Agents First Name[^}]*"v":"Mei"/.test(txt), `${at}: the agent is written as ${txt.slice(0, 900)}`);
    ok(!/"v":"(None|Same|As printed[^"]*)"/.test(txt), `${at}: an answer meant for nobody is on the paper: ${txt.slice(0, 900)}`);
  }
}
// a workspace named after its line is called by the company's name as soon as it's given; one its owner named keeps that name
for (const [what, city, state, lang, brand] of [["Milk tea shop", "Los Angeles", "CA", "en", ""], ["奶茶店", "Los Angeles", "CA", "zh", ""], ["Milk tea shop", "Los Angeles", "CA", "en", "Moonleaf Tea"], ["奶茶店", "New York", "NY", "zh", "喜茶"], ["Milk tea shop", "Toronto", "ON", "en", ""]] as const) {
  const w = firstWorkspace({ what, city, state, lang, brand, months: null, intake: {}, now: NOW }).state, was = w.business.en, legal = withAnswers(w, { legal: "Lucky Leaf Tea LLC" }), later = withAnswers(w, { notFormed: true, planned: "Lucky Leaf Tea" });
  ok(calledNow(w).en === was && calledNow(legal).en === (brand || "Lucky Leaf Tea LLC") && calledNow(later).en === (brand || "Lucky Leaf Tea"), `${brand || was}: called ${calledNow(legal).en}, then ${calledNow(later).en}`);
  ok(legal.business.en === was && later.business.en === was, `${was}: the line its kind of business is read from is gone`);
}
// "7 quick questions finish it" is said only when they do: not with a name or an address still missing
for (const [ans, want] of [[{ notFormed: true, planned: "Lucky Leaf Tea", owner: "Mei Chen", address: "136 N Broadway, Los Angeles, CA 90012" }, true], [{ notFormed: true, owner: "Mei Chen", address: "136 N Broadway, Los Angeles, CA 90012" }, false], [{ owner: "Mei Chen" }, false], [{}, false]] as const) {
  const w = withAnswers(firstWorkspace({ what: "Milk tea shop", city: "Los Angeles", state: "CA", lang: "en", months: null, intake: {}, now: NOW }).state, ans as Answers), a = paperApp(w)!, rest = ownersLines(a, nearOf(w));
  ok(finishes(a, rest, w) === want, `${JSON.stringify(ans)}: ${rest.length} questions ${want ? "should" : "shouldn't"} finish ${a.official}`);
}
// the approval says how this form is filed, and what is left to write by hand as it stands now
{
  let w = withAnswers(firstWorkspace({ what: "Milk tea shop", city: "Los Angeles", state: "CA", lang: "en", months: null, intake: {}, now: NOW }).state, { legal: "Lucky Leaf Tea LLC", owner: "Mei Chen", address: "136 N Broadway, Los Angeles, CA 90012" });
  const id = w.approvals[0].app!, app = () => w.apps.find(a => a.id === id)!, does = () => w.approvals.find(a => a.app === id)!.does.map(d => d.en).join(" | "), hands = () => app().fields.filter(f => BY_HAND.test(f.value)).length;
  ok(new RegExp(`you write the ${hands()} lines`).test(does()) && /Odelia faxes it/.test(does()) && !/certified mail/.test(does()), `the EIN's approval says: ${does()}`);
  ok(does().indexOf("When you sign") < does().indexOf("Odelia faxes it") && does().indexOf("You sign the page") < does().indexOf("When you sign"), `the pen's step isn't between signing and sending: ${does()}`);
  const near = nearOf(w), was = w.approvals.length;
  for (let i = 0; i < 20; i++) {
    const q = ownersLines(app(), near)[0]; if (!q) break;
    const v = q.picks?.[0]?.v ?? (q.as === "date" ? "03/06/2027" : q.as === "tel" ? "213-555-0142" : "8"), more = follows(app().official, { ...Object.fromEntries(app().fields.map(f => [f.id, f.value])), [q.id]: v }, w);
    w = readied({ ...w, apps: w.apps.map(a => (a.id !== id ? a : { ...a, fields: a.fields.map(f => (f.id === q.id ? { ...f, value: v } : more[f.id] ? { ...f, value: more[f.id] } : f)) })) }, id);
    ok(hands() === 1 || does().includes(`the ${hands()} line`), `after ${q.id}, ${hands()} lines are left by hand and the approval says: ${does()}`);
  }
  ok(hands() === 1 && /Social Security number yourself/.test(does()) && w.approvals.length === was, `once answered, ${hands()} left, ${w.approvals.length} approvals, and it says: ${does()}`);
}
// what's due every year is named beside the permits, not counted with them: the website counts California's LLC tax
for (const [what, city, state, want] of [["Milk tea shop", "Los Angeles", "CA", /LLC annual tax \(\$800\)/], ["Restaurant", "Houston", "TX", /Franchise tax/], ["Milk tea shop", "New York", "NY", null]] as const) {
  const w = firstWorkspace({ what, city, state, lang: "en", months: null, intake: {}, now: NOW }).state, y = yearlyLine(w);
  ok(want ? y && want.test(y.en) && y.zh.length > 8 : y === null, `${what}, ${city}: due every year says ${JSON.stringify(y)}`);
  ok(!w.apps.some(a => (w.firstPlan?.yearly ?? []).includes(a.official ?? "")), `${what}, ${city}: a yearly tax is a step to open too`);
}
// any line touched on its form is asked as a question: no capitals that only shout, no bracket left in it, a date box only
// where the form takes a US date, and never a line for a Social Security number
const SHOUT = /\b(?!FEIN|ITIN|IRSN|NAICS|SEIN|BEAN|PDPP|HACCP|HCAD|HVAC|USDA|YYYY)[A-Z]{4,}\b/; let asked = 0;
for (const f of FORMS) for (const x of f.fields) {
  const q = askLine(f.id, x.id), at = `${f.id} ${x.id}`; if (!q) { ok(/ssn|social|itin|irsn|identification|tax id/i.test(x.label.en), `${at}: "${x.label.en}" can't be answered on the form`); continue; } asked++;
  const w = x.label.en.match(/[A-Za-z]{4,}/g) ?? [];
  ok(!SHOUT.test(q.q.en) || w.filter(y => y === y.toUpperCase()).length < w.length * .6, `${at}: shouts "${q.q.en}"`);
  ok(q.q.en.trim().length > 1 && q.q.zh.trim().length > 0 && !/^\W*$/.test(q.q.en) && !/[(（]\s*$/.test(q.q.en), `${at}: asks "${q.q.en}" / "${q.q.zh}" of "${x.label.en}"`);
  ok(q.as !== "date" || !/yyyy-mm|or none/i.test(x.label.en), `${at}: a US date box for "${x.label.en}"`);
  ok(!q.hint || (!/^(es|s)$/i.test(q.hint.en) && !/^[a-z]/.test(q.hint.en)), `${at}: the hint is "${q.hint?.en}"`);
}
ok(asked > 4000, `only ${asked} lines can be answered on their form`);

// a message that waits for a yes: its subject on its own line, however it was drafted, and what's still blank in it said
{
  const L = (en: string, zh = en) => ({ en, zh }), card = (to: string, msg: string, subject?: string): Approval => ({ id: "ap-msg-1", kind: "send", title: L("First note to the members' club"), does: [], action: L("Approve & send"),
    data: [{ id: "to", label: L("To"), value: to }, ...(subject === undefined ? [] : [{ id: "subject", label: L("Subject"), value: subject }]), { id: "msg", label: L("Message"), value: msg }] });
  const at = (a: Approval, id: string) => a.data!.find(f => f.id === id)?.value, order = (a: Approval) => a.data!.map(f => f.id).join();
  for (const [msg, subject, rest] of [
    ["Subject: Group dinners for your members\n\nHello,\nWe are opening.", "Group dinners for your members", "Hello,\nWe are opening."],
    ["**Subject:** Group dinners\n\nHello,", "Group dinners", "Hello,"], ["SUBJECT LINE: Group dinners\nHello,", "Group dinners", "Hello,"], ["  Subject:  Re: Permit 24-118 \r\n\r\nHello,", "Re: Permit 24-118", "Hello,"],
    ["主题：会员聚餐\n\n您好，", "会员聚餐", "您好，"], ["**主題：** 會員聚餐\n您好，", "會員聚餐", "您好，"], ["标题: 会员聚餐\n\n您好，", "会员聚餐", "您好，"],
  ]) {
    const s = splitSubject(msg); ok(s?.subject === subject && s.msg === rest, `"${msg.slice(0, 40)}" splits as ${JSON.stringify(s)}`);
    const t = tidyLetter(card("info@club.example", msg)); ok(at(t, "subject") === subject && at(t, "msg") === rest && order(t) === "to,subject,msg", `on the card: ${JSON.stringify(t.data)}`);
    ok(JSON.stringify(tidyLetter(t)) === JSON.stringify(t), "tidied twice is tidied once");
  }
  // left alone: no such line, nothing under it, the word inside a sentence, a text to a phone, and a card of another kind
  for (const msg of ["Hello,\nWe are opening.", "Subject: Group dinners", "Subject to your approval, we open in May.\nHello,", "Re: Permit 24-118\nHello,", "The subject: dinners\nHello,"]) ok(splitSubject(msg) === null, `"${msg.slice(0, 40)}" was split`);
  const sms = card("Wang (contractor), (213) 555-0142", "Subject: hood\nHello,"); ok(tidyLetter(sms) === sms, "a text has no subject to split off");
  const filed = { ...card("info@club.example", "Subject: x\nHello,"), kind: "file" as const }; ok(tidyLetter(filed) === filed, "only a message is touched");
  // a subject already there is kept, an empty one is filled, and the line leaves the message either way
  ok(at(tidyLetter(card("a@b.example", "Subject: Two\nHello,", "One")), "subject") === "One" && at(tidyLetter(card("a@b.example", "Subject: Two\nHello,", "One")), "msg") === "Hello,", "the subject the card has is kept");
  { const t = tidyLetter(card("a@b.example", "Subject: Two\nHello,", " ")); ok(at(t, "subject") === "Two" && order(t) === "to,subject,msg", `an empty subject is filled once: ${JSON.stringify(t.data)}`); }
  // put up by anything, or saved before this rule: the card the owner reads, and what is sent, has it on its line
  const w0 = normalizeState("Shop", {}), put = addApproval(card("info@club.example", "Subject: Dinners\n\nHello,"))(w0).approvals[0], old = normalizeState("Shop", { approvals: [card("info@club.example", "Subject: Dinners\n\nHello,")] }).approvals[0];
  ok([put, old].every(a => at(a, "subject") === "Dinners" && at(a, "msg") === "Hello,"), "a new card and an old one both come tidied");

  const gaps = "A set menu at [price per head] for up to [number] guests, [offer] for members, from [opening date].\n[Your name], [Restaurant name], [Address], again at [price per head]";
  const c = card("info@club.example", gaps, "Dinners from TBD");
  ok(blanksOf(c).length === 8 && blanksOf(c)[0] === "TBD" && blanksIn(gaps).length === 7, `blanks: ${blanksOf(c).join(" ")}`);
  ok(atBlanks(gaps).join("") === gaps && atBlanks(gaps).every((x, i) => (i % 2 === 1) === (hasBlank(x) && blanksIn(x)[0] === x)), "the pieces lit are the blanks, and together they are the message");
  ok(blanksOf(card("info@club.example", "Hello,\nWe open in May (2027).")).length === 0 && blanksOf({ ...c, kind: "change" }).length === 0, "a finished message has none");
  for (const [k, en, zh] of [[1, "Fill in [a] first.", "请先填写 [a]。"], [2, "Fill in [a] and [b] first.", "请先填写 [a] 和 [b]。"], [3, "Fill in [a], [b] and 1 more first.", "请先填写 [a]、[b] 等 3 处。"]] as const) { const f = fillFirst(["[a]", "[b]", "[c]"].slice(0, k)); ok(f.en === en && f.zh === zh, `${k}: ${f.en} / ${f.zh}`); }
  // what the desk counts is what the check refuses: never "Review and approve" on a message that can't go
  for (const m of [gaps, "Hello [name],", "价格待定，您好", "We open on TBD.", "Hello,\nWe open in May."]) { const a = card("info@club.example", m, "Dinners"); ok((blanksOf(a).length > 0) === preflight({ ...w0, approvals: [a] }, a, "2026-12-25").errors.some(e => e.kind === "placeholder"), `the desk and the check disagree on "${m}"`); }

  // the owner's own language, all of it: the warning about an address nobody named was English on a Chinese card
  const d = decideCall(newRunPolicy({ id: "o", role: "owner" }), "draft_message", { to: "info@club.example", message: "Hello," });
  ok(d.allow && d.notes?.length === 1 && /isn't one of the business's saved contacts/.test(d.notes[0].en) && /不在企业已存的联系人中/.test(d.notes[0].zh) && !/isn't/.test(d.notes[0].zh), `the note: ${JSON.stringify(d)}`);
  // a site's line that repeats its heading says it once
  const row = (label: string) => slipRows({ fields: [{ id: "a", label: L(label), value: "" }] } as unknown as Parameters<typeof slipRows>[0], "en")[0].label;
  for (const [a, b] of [["Organization Type: Organization Type (check one)", "Organization Type (check one)"], ["Organization Type: Non-profit", "Organization Type: Non-profit"], ["Business Name", "Business Name"], ["组织类型：组织类型（选一项）", "组织类型（选一项）"]]) ok(row(a) === b, `"${a}" reads "${row(a)}"`);
}
console.log(bad ? `${bad} of ${n} failed` : `ok   ${n} checks: an answer beside the form fills what it fills at sign-up (slowest ${slow.toFixed(0)} ms)`);
process.exit(bad ? 1 : 0);
