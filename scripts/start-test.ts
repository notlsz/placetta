/* npm run test:start: starting a visa, a trademark or a renewal without a conversation (src/start.ts). The person
   picks; the application is there on the agency's own document, filled from the business's records, with nothing made
   up and no identity number typed. No model is called. */
import { SAMPLE } from "../src/model";
import type { Workspace } from "../src/model";
import { isBlank } from "../src/core";
import { BY_HAND } from "../src/guard";
import { formById, formsFor } from "../src/forms/registry";
import { I129_BY_HAND, I129_ID } from "../src/forms/visa";
import { coreLines, PATENT_FEES, renewable, startEin, startItin, startPatent, startRenewals, startTrademark, startVisa, markGuess, TM_ATTORNEY, TM_EITHER, TM_OWNER, typedStart, usBusiness, visaCaseName, visaChoices, visaForm } from "../src/start";
import { majorIn } from "../src/licenses";
import { MAJOR } from "../src/licenses/major";
import { coreFields } from "../src/live";
import { VISAS, ADVISER_RULES } from "../src/visas/routes";
import { VISA_PORTAL_FORMS, VISA_PORTAL_OF } from "../src/forms/visaPortals";
import { routeOf, personSteps } from "../src/approvalRoute";
import { caseSteps, visaCountryName, visaRoutes } from "../src/visas";

let failed = 0, passed = 0;
const ok = (cond: unknown, what: string, got?: unknown) => { if (cond) passed++; else { failed++; console.error("  FAIL " + what, got === undefined ? "" : JSON.stringify(got)?.slice(0, 500)); } };
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const TODAY = new Date().toISOString().slice(0, 10);
const ws = (): Workspace => clone(SAMPLE);
const val = (w: Workspace, app: string, id: string) => w.apps.find(a => a.id === app)?.fields.find(f => f.id === id);

console.log("\nThe visa document");
{
  const f = formById(I129_ID)!;
  ok(f && f.fields.length >= 65 && f.form.includes("I-129") && f.checked === "form", "Form I-129 is in the library, line by line", f?.fields.length);
  ok(new Set(f.fields.map(x => x.id)).size === f.fields.length, "every line has its own id");
  ok(f.fields.every(x => x.label.en && x.label.zh && /^Part [1-5], \d/.test(x.line)), "every line has its part and item, in English and Chinese");
  ok(f.fields.filter(x => x.options).every(x => x.options!.length >= 2), "a line with boxes lists them");
  ok(["restaurant", "retail", "seller", "warehouse"].every(seg => !formsFor({ segment: seg as never, where: "San José, CA", needs: { food: true, employees: true } }).some(x => x.id === I129_ID)), "it never enters a store's opening plan");
  ok(["us-h1b", "us-l1", "us-o1"].every(r => visaForm(r)?.id === I129_ID) && !visaForm("gb-skilled-worker") && !visaForm("us-b1-b2"), "H-1B, L-1 and O-1 are filed on it; other routes don't claim a form the library doesn't hold");
}

console.log("\nGet a visa: pick the type, the petition is there");
{
  const routes = visaChoices("US", TODAY);
  ok(routes.length >= 3 && routes.every(r => r.route.kind !== "visit"), "the US work routes whose source is current are offered", routes.map(r => r.route.short));
  const w0 = ws(), r = startVisa(w0, { country: "US", route: "us-h1b", where: "abroad", today: TODAY })!;
  const app = r.ws.apps.find(a => a.id === r.app)!;
  ok(app && r.ws.apps.length === w0.apps.length + 1 && w0.apps.length === SAMPLE.apps.length, "one application is added, and the workspace passed in isn't changed");
  ok(app.official === I129_ID && app.form?.en.includes("I-129") && app.fields.length === formById(I129_ID)!.fields.length, "it is Form I-129, every line");
  ok(app.source.quote && app.source.url && /uscis|ecfr/.test(app.source.url) && app.source.checked, "it carries the regulation's own sentence and the day it was read", app.source);
  ok(val(r.ws, r.app, "p1_2")?.value === SAMPLE.facts.find(f => f.id === "f-name")!.value.en && val(r.ws, r.app, "p1_2")?.from, "the company's name is filled from the records, with where it came from", val(r.ws, r.app, "p1_2"));
  ok(val(r.ws, r.app, "p2_1")?.value === "H-1B" && val(r.ws, r.app, "p2_5")?.value === "1" && val(r.ws, r.app, "p3_1")?.value === "Named", "the classification picked, one worker, named");
  ok(val(r.ws, r.app, "p5_12")?.value && val(r.ws, r.app, "p5_14")?.value === "6" && val(r.ws, r.app, "p5_15")?.value === "Yes" && val(r.ws, r.app, "p5_15")?.confirm === true, "type of business and headcount from the records; the under-25 answer is marked to confirm", [val(r.ws, r.app, "p5_12"), val(r.ws, r.app, "p5_14"), val(r.ws, r.app, "p5_15")]);
  ok(["p3_6a", "p3_6g", "p3_6i"].every(id => val(r.ws, r.app, id)?.value === "N/A") && val(r.ws, r.app, "p2_4")?.value.startsWith("Notify the office"), "outside the US: the in-the-US lines are N/A and the consulate is notified");
  ok(["p1_7", "p1_8", "p3_5c", "p3_5d"].every(id => BY_HAND.test(val(r.ws, r.app, id)!.value)), "a Social Security number, an A-Number and a tax number are written by hand, never typed");
  ok(!app.fields.some(f => /\d{3}-?\d{2}-?\d{4}|\d{2}-\d{7}/.test(f.value)), "no identity or tax number is anywhere on it", app.fields.filter(f => /\d{3}-?\d{2}-?\d{4}|\d{2}-\d{7}/.test(f.value)));
  ok(isBlank(val(r.ws, r.app, "p1_5")!.value), "the sample's masked EIN isn't copied onto the form", val(r.ws, r.app, "p1_5"));
  ok(["p3_3", "p3_5a", "p3_5g", "p5_1", "p5_9", "p5_11a"].every(id => isBlank(val(r.ws, r.app, id)!.value)), "what only the employer or the person knows is left open: name, birth date, nationality, job, pay, dates");
  ok(app.fields.filter(f => !isBlank(f.value)).every(f => f.from?.en), "every filled line says where its answer came from", app.fields.filter(f => !isBlank(f.value) && !f.from).map(f => f.id));
  ok(r.filled >= 36 && r.open >= 15 && r.filled + r.open === app.fields.length && r.documents === 3, "more than half is filled before the person types anything", { filled: r.filled, open: r.open });
  ok(app.checklist.find(c => /supplement/i.test(c.label.en))?.state === "auto" && app.checklist.filter(c => c.state === "missing").length === 3 && app.checklist.some(c => /passport/i.test(c.label.en)) && app.status === "needs",
    "three papers are asked of the person (passport, degree, offer); the supplement is Placetta's to prepare", app.checklist.map(c => [c.label.en.slice(0, 20), c.state]));
  ok(val(r.ws, r.app, "p2_2")?.value === "New employment." && val(r.ws, r.app, "p2_2")?.confirm && val(r.ws, r.app, "p5_5")?.value === "No" && val(r.ws, r.app, "p5_5")?.confirm, "the usual answers for a first hire from abroad are filled and marked to confirm, never silently assumed");
  ok(app.fields.filter(f => f.confirm).every(f => f.from?.en), "each estimate says why");
  ok(app.fees[0].amount === 780 && !app.fees[0].tbd && app.feeNote?.en.includes("460"), "the fee is the regulation's, with its note", app.fees);
  ok(r.ws.audit[0].action.en === "Prepared application", "it's on the record");
  const named = startVisa(ws(), { country: "US", route: "us-h1b", where: "abroad", today: TODAY, who: "  Wei Zhang " })!;
  ok(val(named.ws, named.app, "p3_3")?.value === "Wei Zhang" && named.ws.apps.find(a => a.id === named.app)!.name.en === "H-1B visa for Wei Zhang", "a name given goes on the form and in the title");
  const inside = startVisa(ws(), { country: "US", route: "us-l1", where: "inside", today: TODAY })!;
  ok(isBlank(val(inside.ws, inside.app, "p3_6a")!.value) && isBlank(val(inside.ws, inside.app, "p2_4")!.value) && isBlank(val(inside.ws, inside.app, "p2_1")!.value) && BY_HAND.test(val(inside.ws, inside.app, "p3_6c")!.value),
    "in the US: the arrival lines are asked, the passport number is by hand, and L-1A or L-1B is the person's to say");
  const twice = startVisa(r.ws, { country: "US", route: "us-h1b", where: "abroad", today: TODAY })!;
  ok(twice.app !== r.app && twice.ws.apps.length === w0.apps.length + 2, "a second person's petition is its own application");
  ok(startVisa(ws(), { country: "US", route: "nope", today: TODAY }) === null && startVisa(ws(), { country: "ZZ", route: "us-h1b", today: TODAY }) === null, "an unknown route or country starts nothing");
  ok(I129_BY_HAND.every(id => formById(I129_ID)!.fields.some(f => f.id === id)), "the hand-written lines are lines of the form");
}

console.log("\nA route whose form the library doesn't hold");
{
  const gb = visaChoices("GB", TODAY);
  if (gb.length) {
    const r = startVisa(ws(), { country: "GB", route: gb[0].route.id, today: TODAY })!, app = r.ws.apps.find(a => a.id === r.app)!;
    ok(!app.official && app.source.url === gb[0].route.url && app.fields.some(f => f.id === "core-legal-name" && !isBlank(f.value)) && app.fields.some(f => f.id === "visa-job"), "it gets the employer's lines from the records, the person's to ask, and the route's own page");
    ok(/licensed immigration firm/.test(app.next?.en ?? "") || /passport/.test(app.next?.en ?? ""), "and says who files there", app.next);
    ok(!app.fields.some(f => f.id === "core-ein"), "a US EIN isn't asked for abroad");
  } else ok(true, "no current GB route today: nothing to check");
  for (const v of VISAS.filter(x => x.kind !== "visit")) {
    const c = (v.countries ?? [v.country])[0], opt = visaChoices(c, TODAY).find(x => x.route.id === v.id);
    if (!opt) continue;
    const r = startVisa(ws(), { country: c, route: v.id, today: TODAY });
    ok(r && r.ws.apps.find(a => a.id === r.app)!.fields.length >= 8, `${v.id} starts`, r?.filled);
  }
}

console.log("\nThe lines every agency asks");
{
  for (const abroad of [false, true]) {
    const mine = coreLines(ws(), abroad), hers = coreFields(ws(), undefined, abroad);
    ok(mine.every(m => { const h = hers.find(x => x.id === m.id); return h && h.label.en === m.label.en && h.label.zh === m.label.zh && (h.value === m.value || /•/.test(h.value)); }),
      `${abroad ? "abroad" : "at home"}: the same lines, words and answers as Odelia's own`, mine.filter(m => { const h = hers.find(x => x.id === m.id); return !h || h.label.en !== m.label.en || (h.value !== m.value && !/•/.test(h.value)); }));
  }
}

console.log("\nWhat a visa case is called");
{
  // every visa of every country, as the lists show it: "visa" once, where the document isn't a permit, a pass or a card
  const all = VISAS.flatMap(v => (v.countries ?? [v.country]).map(c => ({ id: v.id + " " + c, short: v.short, at: visaCountryName(c), n: visaCaseName(v, visaCountryName(c)), who: visaCaseName(v, visaCountryName(c), "Wang Lei") })));
  ok(all.length > 200, "every visa has a case name", all.length);
  ok(all.every(x => !/\bvisas?\)? visa\b|\((?:electronic|online)\) visa|\b(?:permit|pass|card|permission|scheme|policy|residence|authori[sz]ation) visa\b/i.test(x.n.en + " " + x.who.en)), "none says visa twice, nor calls a permit, a pass or a card a visa", all.filter(x => /visas?\)? visa\b|(?:permit|pass|card|permission|scheme|policy|residence|authori[sz]ation) visa\b/i.test(x.n.en)).map(x => x.n.en));
  ok(all.every(x => x.n.en.split(x.at.en.replace(/^the /i, "")).length === 2), "each names its country, once", all.filter(x => x.n.en.split(x.at.en.replace(/^the /i, "")).length !== 2).map(x => x.n.en));
  ok(all.every(x => x.n.zh.includes(x.at.zh) && !/签证.{0,3}签证$/.test(x.n.zh) && !/[\u3400-\u9fff][A-Za-z0-9]|[A-Za-z0-9][\u3400-\u9fff]/.test(x.n.zh.slice(0, x.at.zh.length + 2))), "in Chinese too, by the document's Chinese name, spaced where Latin letters begin", all.filter(x => !x.n.zh.includes(x.at.zh)).map(x => x.n.zh).slice(0, 6));
  const said = (id: string, c: string) => all.find(x => x.id === `${id} ${c}`)?.n;
  ok(said("us-h1b", "US")?.en === "H-1B visa, United States" && said("ag-evisa", "AG")?.en === "Electronic visa, Antigua and Barbuda" && said("sg-employment-pass", "SG")?.en === "Employment Pass, Singapore" && said("de-schengen-visit", "DE")?.en === "Schengen visa, Germany", "H-1B takes the word, and a pass and an electronic visa keep their own", [said("us-h1b", "US"), said("ag-evisa", "AG")]);
}

console.log("\nTrademark");
{
  // the mark's box starts with a brand, never with a description of the business ("Hot pot restaurant in Irvine" was
  // offered as the mark for a workspace made from one line at sign-up)
  const described = { ...ws(), business: { en: "Hot pot restaurant in Irvine", zh: "尔湾火锅店" }, meta: { what: "Hot pot restaurant", city: "Irvine", region: "CA" }, facts: [], entities: [] } as Workspace;
  ok(markGuess(described) === "", "a workspace named for what it is offers no mark", markGuess(described));
  ok(markGuess({ ...described, meta: undefined } as Workspace) === "", "and none when only its words say so (a restaurant in a place)");
  ok(markGuess({ ...described, facts: [{ id: "f", group: "business", label: { en: "Legal name", zh: "法定名称" }, value: { en: "Red Lantern Hot Pot LLC", zh: "Red Lantern Hot Pot LLC" }, source: { en: "You", zh: "您" } }] } as Workspace) === "Red Lantern Hot Pot", "the legal name without its company ending is offered");
  ok(markGuess(ws()) === "Moonleaf Tea", "a business with a name of its own is offered that name", markGuess(ws()));
  const lines = [["Axe throwing in Boise", "Axe throwing", "Boise, ID", undefined], ["尔湾火锅店", "火锅店", "Irvine, CA", "尔湾"], ["Pilates in St. Louis, MO", "Yoga", "Tampa, FL", undefined]] as const;
  ok(lines.every(([n, what, where, whereZh]) => markGuess({ ...described, business: { en: n, zh: n }, meta: undefined, firstPlan: { what, where, whereZh } } as unknown as Workspace) === ""), "nor is the line it was opened with, whatever the kind and in Chinese", lines.map(([n]) => n));
  const r = startTrademark(ws(), { mark: " Moonleaf ", kind: "words", goods: "Milk tea and fruit tea drinks" })!, app = r.ws.apps.find(a => a.id === r.app)!;
  ok(app.official === "uspto-tm" && app.name.en === "Trademark: Moonleaf" && val(r.ws, r.app, "tm-mark")?.value === "Moonleaf" && val(r.ws, r.app, "tm-goods")?.value.startsWith("Milk tea"), "the mark and its goods are on a USPTO application");
  ok(val(r.ws, r.app, "core-legal-name")?.value && val(r.ws, r.app, "core-address")?.value, "the owner's name and address come from the records", [val(r.ws, r.app, "core-legal-name"), val(r.ws, r.app, "core-address")]);
  ok(["tm-class", "tm-basis"].every(id => isBlank(val(r.ws, r.app, id)!.value)), "the class and the filing basis aren't guessed");
  ok(app.next === TM_OWNER && !app.specialist && app.fees[0].tbd && /350/.test(app.feeNote?.en ?? ""), "an owner based in the US files it in their own USPTO account, and the fee is the USPTO's own note", app.next);
  // an owner based abroad: a US attorney must represent it (37 CFR 2.11), so it goes to one (the founder, 2026-12-09)
  const abroad = ws(); abroad.stores = []; abroad.facts = abroad.facts.filter(f => !/address|storefront|location/i.test(f.label.en));
  abroad.facts.push({ id: "f-addr-cn", group: "business", label: { en: "Mailing address", zh: "邮寄地址" }, value: { en: "88 Century Avenue, Pudong, Shanghai, China", zh: "中国上海市浦东新区世纪大道 88 号" } } as never);
  const ra = startTrademark(abroad, { mark: "Moonleaf", kind: "words", goods: "Tea" })!, aa = ra.ws.apps.find(a => a.id === ra.app)!;
  ok(aa.next === TM_ATTORNEY && aa.specialist === TM_ATTORNEY && /attorney/.test(aa.next.en) && /律师/.test(aa.next.zh), "an owner based in China: a US attorney files it, the owner's own or one the team introduces", [aa.next?.en, val(ra.ws, ra.app, "core-address")?.value]);
  // a US town named for a country is in the US, and an address read as no country isn't taken for the US (bug hunt, Dec 9)
  const at = (address: string) => { const x = ws(); x.stores = []; x.facts = x.facts.filter(f => !/address|storefront|location/i.test(f.label.en)); x.facts.push({ id: "f-addr", group: "business", label: { en: "Mailing address", zh: "邮寄地址" }, value: { en: address, zh: address } } as never); const r = startTrademark(x, { mark: "Moonleaf", kind: "words", goods: "Tea" })!; return r.ws.apps.find(a => a.id === r.app)!; };
  for (const a of ["12 River Ave, Holland, MI 49423", "1 Elm St, Lebanon, PA 17042", "100 Main St, Mexico, MO 65265", "8 Harbor Dr, Panama City, FL 32401"]) ok(at(a).next === TM_OWNER && !at(a).specialist, `${a}: an owner based in the US files it themselves`, at(a).next?.en);
  // Seoul in Korean was read as no country until the open places database (docs/PLACES.md, 2026-12-10): it is Korea now,
  // so a US attorney files it; an address that still reads as no country says who files either way
  const kr = at("서울특별시 강남구 테헤란로 152");
  ok(kr.next === TM_ATTORNEY && kr.specialist === TM_ATTORNEY, "an address in Seoul, in Korean, is abroad: a US attorney files it", kr.next?.en);
  const none = at("Room 1203, Tower B, 88 Harbour Road");
  ok(none.next === TM_EITHER && !none.specialist, "an address read as no country says who files either way, never that the owner files it", none.next?.en);
  const pk = startPatent((() => { const x = ws(); x.stores = []; x.facts = x.facts.filter(f => !/address|storefront|location/i.test(f.label.en)); x.facts.push({ id: "f-addr", group: "business", label: { en: "Mailing address", zh: "邮寄地址" }, value: { en: "152 Teheran-ro, Gangnam-gu, Seoul 06236", zh: "152 Teheran-ro, Gangnam-gu, Seoul 06236" } } as never); return x; })(), { title: "Tea press", entity: "small" }, TODAY)!;
  ok(val(pk.ws, pk.app, "corr_country")?.value !== "United States", "a Seoul address isn't written as the United States on the patent cover sheet", val(pk.ws, pk.app, "corr_country"));
  ok(startTrademark(ws(), { mark: "  ", kind: "words", goods: "x" }) === null, "no mark, nothing started");
  const logo = startTrademark(ws(), { mark: "Moonleaf", kind: "logo", goods: "" })!;
  ok(logo.ws.apps.find(a => a.id === logo.app)!.checklist.some(c => /logo/i.test(c.label.en)), "a logo mark asks for the image");
}

console.log("\nRenew");
{
  const w = ws(), list = renewable(w, TODAY);
  ok(list.every(x => x.kind === "license" && x.app), "only licenses, never a person's certificate", list.map(x => x.kind));
  // a license that renews in 20 days
  const base = w.apps.find(a => a.fields.some(f => !isBlank(f.value)))!;
  const soon = new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10);
  const w2: Workspace = { ...w, apps: w.apps.map(a => (a.id === base.id ? { ...a, status: "approved" as const } : a)), deadlines: [...w.deadlines, { id: "dl-test", date: soon, kind: "renewal", app: base.id, title: base.name }] };
  const due = renewable(w2, TODAY).filter(x => x.app === base.id);
  ok(due.length === 1, "a license that renews in 20 days can be renewed now", renewable(w2, TODAY).map(x => [x.app, x.days]));
  const r = startRenewals(w2, due.map(x => x.id), TODAY), app = r.ws.apps.find(a => a.id === r.apps[0])!;
  ok(r.apps.length === 1 && app.renewalOf === base.id && app.official === base.official && app.name.en.endsWith(": renewal"), "the renewal is a new application on the same form");
  ok(app.fields.length === base.fields.length && app.fields.every((f, i) => f.value === base.fields[i].value) && app.fields.filter(f => !isBlank(f.value)).every(f => /last/.test(f.from?.en ?? "")), "with last time's answers carried over, each saying so");
  ok(base.status !== "approved" || r.ws.apps.find(a => a.id === base.id), "the license it renews stays as the record");
  ok((r.ws.stores ?? []).filter(s => (s.apps ?? []).includes(base.id)).every(s => (s.apps ?? []).includes(app.id)), "under the same store");
  ok(renewable(r.ws, TODAY).filter(x => x.app === base.id).length === 0 && startRenewals(r.ws, due.map(x => x.id), TODAY).apps.length === 0, "and it isn't offered or started twice");
}

// 2026-12-04: a typed request that says what a pick says takes the pick's path, with no model call. In production a
// task's first words came at 13.8 seconds; this is instant. Only the plainest requests qualify.
console.log("\nTyped start");
{
  const w = ws();
  for (const [q, form] of [["I want an H-1B visa", I129_ID], ["we need to sponsor an L-1", I129_ID], ["apply for an O-1 visa", I129_ID], ["我要办 H-1B 签证", I129_ID], ["get an H1B", I129_ID]] as const) {
    const r = typedStart(q, w, TODAY), app = r && r.ws.apps.find(a => a.id === r.apps[0]);
    ok(r?.kind === "visa" && app?.official === form && (r.filled ?? 0) > 10 && (r.open ?? 0) > 0, `"${q}" starts the visa on Form I-129, filled from the records`, r && [r.kind, app?.official, r.filled, r.open]);
  }
  const v = typedStart("I want an H-1B visa", w, TODAY)!, va = v.ws.apps.find(a => a.id === v.apps[0])!;
  ok(["p1_7", "p1_8", "p3_5c", "p3_5d"].every(id => BY_HAND.test(va.fields.find(f => f.id === id)?.value ?? "")), "identity numbers are still By hand");
  ok(va.fields.some(f => f.confirm), "what nobody said (outside the US, a new petition) is marked to confirm, not assumed silently");
  for (const q of ["Can I get an H-1B?", "I want an H-1B for my wife", "get an H-1B and an L-1", "H-1B", "how long does an H-1B take", "I want to transfer my H-1B", "I want an H-1B but my degree is foreign", "renew my H-1B", "I want an H-1B visa\nfor Li Wei", "I need an H-1B visa for our new engineer who will join the San Jose store next spring if the lottery goes well",
    "register our trademark", "I want a visa", "I want an E-2 visa", "我的 H-1B 多久能办好"])
    ok(typedStart(q, w, TODAY) === null, `"${q.slice(0, 50)}" is left to Odelia`, typedStart(q, w, TODAY)?.kind);
  // a trademark typed plainly starts the Home pick's application; anything unclear is hers (2026-12-04)
  for (const [q, mark] of [["Trademark Moonleaf Tea", "Moonleaf Tea"], ["I want to trademark our name", w.business.en], ["register \"Leaf & Co\" as a trademark", "Leaf & Co"],
    ["I want to trademark moonleaf tea", "Moonleaf Tea"], ["我要注册商标：月叶", "月叶"], ["为我们的品牌注册商标", w.business.en], ["Please register a trademark for Moonleaf.", "Moonleaf"]] as const) {
    const r = typedStart(q, w, TODAY), app = r && r.ws.apps.find(a => a.id === r.apps[0]);
    ok(r?.kind === "tm" && app?.official === "uspto-tm" && app.fields.find(f => f.id === "tm-mark")?.value === mark && app.fields.find(f => f.id === "tm-kind")?.value.startsWith("Standard"),
      `"${q}" starts the trademark on the USPTO form, mark "${mark}", the words alone`, r && [r.kind, app?.fields.find(f => f.id === "tm-mark")?.value]);
  }
  for (const q of ["I need a trademark", "trademark coffee", "I want a trademark for my tea shop", "Trademark Moonleaf in China", "trademark our logo", "Trademark search for Moonleaf",
    "trademark Salt and Straw", "what does a trademark cost", "trademark it", "我要注册商标", "在中国注册商标 月叶", "register a trademark for a coffee brand"])
    ok(typedStart(q, w, TODAY) === null, `"${q}" is left to Odelia`, typedStart(q, w, TODAY)?.kind);
  // a renewal that names exactly one licence the workspace can renew
  const base = w.apps.find(a => a.fields.some(f => !isBlank(f.value)))!;
  const soon = new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10);
  const w2: Workspace = { ...w, apps: w.apps.map(a => (a.id === base.id ? { ...a, status: "approved" as const } : a)), deadlines: [...w.deadlines, { id: "dl-test", date: soon, kind: "renewal", app: base.id, title: base.name }] };
  const rn = typedStart(`renew my ${base.name.en}`, w2, TODAY), made = rn && rn.ws.apps.find(a => a.id === rn.apps[0]);
  ok(rn?.kind === "renew" && made?.renewalOf === base.id, "a renewal that names one licence starts it, with last time's answers", rn && [rn.kind, made?.renewalOf]);
  ok(typedStart("renew my licenses", w2, TODAY) === null && typedStart(`renew my ${base.name.en}`, w, TODAY) === null, "a renewal that names none, or one that isn't due, is left to Odelia");
  ok(typedStart(`should I renew my ${base.name.en}`, w2, TODAY) === null, "and a question about it is hers too");
}

console.log("\nVisas Odelia files on the government's portal (src/forms/visaPortals.ts)");
{
  const regulated = new Set(ADVISER_RULES.map(r => r.country));
  ok(VISA_PORTAL_FORMS.length >= 14, "the portal forms are in the library", VISA_PORTAL_FORMS.length);
  for (const f of VISA_PORTAL_FORMS) {
    const route = Object.keys(VISA_PORTAL_OF).find(k => VISA_PORTAL_OF[k] === f.id)!, v = VISAS.find(x => x.id === route);
    ok(v && v.country === f.where, `${f.id}: applies for a route in the library, in its country`, [route, v?.country, f.where]);
    ok(!regulated.has(f.where), `${f.id}: not in a country where only a licensed adviser may help`);
    ok(f.currency && f.currency !== "USD" && f.needs?.reference, `${f.id}: marked abroad (its own currency) and reference only`, f.currency);
    ok(routeOf({ official: f.id }) === "notReady" && personSteps({ official: f.id }).length === 1, `${f.id}: until a dry run walks the portal, the card says the person submits it there`, routeOf({ official: f.id }));
  }
  const r = startVisa(ws(), { country: "VN", route: "vn-evisa", today: TODAY, who: "Wang Lei", purpose: "visit" })!;
  const app = r.ws.apps.find(a => a.id === r.app)!;
  ok(app.official === "visa-vn-evisa" && routeOf(app) === "notReady", "a Vietnam e-Visa starts on the portal's own form, ready for the portal", [app.official, routeOf(app)]);
  ok(BY_HAND.test(val(r.ws, r.app, "vp_passport")?.value ?? ""), "the passport number is the applicant's, written on the portal", val(r.ws, r.app, "vp_passport"));
  ok(val(r.ws, r.app, "vp_surname")?.value === "Lei" && val(r.ws, r.app, "vp_given")?.value === "Wang" && val(r.ws, r.app, "vp_surname")?.confirm, "the name told in chat goes in, marked to confirm against the passport");
  const opt = visaRoutes({ to: "VN", today: TODAY, purpose: "visit" }).find(o => o.route.id === "vn-evisa")!;
  const steps = caseSteps(opt, "VN", TODAY).steps.join("\n");
  ok(/prepare_application with official_form_id "visa-vn-evisa"/.test(steps) && /request_filing_approval/.test(steps) && /passport number, the declaration and the fee are the applicant/.test(steps), "her plan prepares it, asks for approval, and leaves the applicant's own lines to them", steps.slice(0, 300));
  ok(!VISA_PORTAL_OF["gb-standard-visitor"] && !VISA_PORTAL_OF["nz-visitor"], "the UK and New Zealand stay with a licensed partner");
}

console.log("\nEIN, ITIN and patents from Home (the founder, 2026-12-09: all six)");
{
  // an EIN: the plan's own SS-4 opens as it is; with none, a new one, filled the way a plan's is
  const w0 = ws(), had = w0.apps.find(a => /employer identification number/i.test(a.name.en))!;
  const e0 = startEin(w0, TODAY)!;
  ok(had && e0.existing && e0.app === had.id && e0.ws === w0, "the sample's EIN application opens as it is, and nothing is added", e0 && [e0.app, e0.existing]);
  const w1 = ws(); w1.apps = w1.apps.filter(a => a.id !== had.id);
  const e1 = startEin(w1, TODAY)!, ein = e1.ws.apps.find(a => a.id === e1.app)!;
  ok(!e1.existing && ein.official === "irs-ss4" && e1.ws.apps.length === w1.apps.length + 1 && ein.fields.length === formById("irs-ss4")!.fields.length, "with none, a new Form SS-4 with every line", [ein?.official, ein?.fields.length]);
  ok(val(e1.ws, e1.app, "l1")?.value === SAMPLE.facts.find(f => f.id === "f-name")!.value.en && val(e1.ws, e1.app, "l1")?.from?.en === "From your business facts", "line 1 is the legal name, from the business's records", val(e1.ws, e1.app, "l1"));
  ok(e1.filled >= 6 && ein.fields.filter(f => !isBlank(f.value)).every(f => f.from?.en), "most of it is filled, each line saying where from", [e1.filled, ein.fields.filter(f => !isBlank(f.value) && !f.from).map(f => f.id)]);
  ok(!ein.fields.some(f => /\d{3}-?\d{2}-?\d{4}|\d{2}-\d{7}/.test(f.value)), "no Social Security or tax number is typed on it", ein.fields.filter(f => /\d{3}-?\d{2}-?\d{4}/.test(f.value)));
  ok(routeOf(ein) === "faxSigned" && ein.fees[0].amount === 0 && !ein.fees[0].tbd, "the owner signs it and Odelia sends it; the IRS charges nothing", [routeOf(ein), ein.fees]);
  ok(startEin(e1.ws, TODAY)!.existing, "asked again, the same application opens");

  // an ITIN: Form W-7 for one person
  const i1 = startItin(ws(), { who: "  Wei   Zhang " }, TODAY)!, itin = i1.ws.apps.find(a => a.id === i1.app)!;
  ok(itin.official === "irs-w7" && itin.name.en === "ITIN: Wei Zhang" && val(i1.ws, i1.app, "app_type")?.value === "Apply for a new ITIN", "a new ITIN for the person named", [itin.name.en, val(i1.ws, i1.app, "app_type")?.value]);
  ok(val(i1.ws, i1.app, "first_name")?.value === "Wei" && val(i1.ws, i1.app, "last_name")?.value === "Zhang" && val(i1.ws, i1.app, "first_name")?.confirm && val(i1.ws, i1.app, "last_name")?.confirm, "the name goes in, marked to confirm against the passport");
  ok(BY_HAND.test(val(i1.ws, i1.app, "id_number")!.value) && ["dob", "citizenship", "foreign_address", "reason"].every(id => isBlank(val(i1.ws, i1.app, id)!.value)), "the passport number is written by hand; birth date, citizenship, address and reason aren't guessed");
  ok(itin.checklist.length === 2 && itin.checklist.every(c => c.state === "missing") && /passport/i.test(itin.checklist[0].label.en) && /tax return/i.test(itin.checklist[1].label.en), "it asks for the passport and the tax return it goes with", itin.checklist.map(c => c.label.en));
  ok(routeOf(itin) === "ownerSigns" && /mail/i.test(itin.next?.en ?? "") && /Certifying Acceptance Agent/.test(itin.next?.en ?? ""), "they sign and mail it, or take it to an IRS center or an acceptance agent", itin.next?.en);
  const i2 = startItin(ws(), { who: "张伟", renew: true }, TODAY)!;
  ok(val(i2.ws, i2.app, "app_type")?.value === "Renew an existing ITIN" && val(i2.ws, i2.app, "prev_itin")?.value === "Yes" && BY_HAND.test(val(i2.ws, i2.app, "prev_number")!.value), "a renewal says so, and the old number is written by hand");
  ok(isBlank(val(i2.ws, i2.app, "first_name")!.value) && isBlank(val(i2.ws, i2.app, "last_name")!.value), "a name in Chinese characters isn't split into given and family names by guess");

  // a patent: the provisional application's cover sheet; the inventor writes the description and files it
  const f = formById("uspto-provisional")!;
  ok(f && f.needs?.reference && f.proof?.quote && f.fields.length >= 15 && !f.fields.some(x => /claim|specification|abstract/i.test(x.id + " " + x.label.en.replace(/specification \(number of pages\)/i, ""))), "the cover sheet is in the library, sourced, reference only, with no line for a claim or the description", f?.fields.map(x => x.id));
  ok(["restaurant", "retail", "seller", "warehouse"].every(seg => !formsFor({ segment: seg as never, where: "San José, CA", needs: { food: true, employees: true } }).some(x => x.id === f.id)), "it never enters an opening plan");
  const p1 = startPatent(ws(), { title: "  A cup that   keeps tea hot ", inventors: "Jun Huang, Mei Lin and Wen Liu", entity: "micro" }, TODAY)!, pat = p1.ws.apps.find(a => a.id === p1.app)!;
  ok(pat.official === f.id && pat.name.en === "Provisional patent: A cup that keeps tea hot" && val(p1.ws, p1.app, "title")?.value === "A cup that keeps tea hot", "the invention's title is on it", pat.name.en);
  ok(val(p1.ws, p1.app, "inv_given")?.value === "Jun" && val(p1.ws, p1.app, "inv_family")?.value === "Huang" && val(p1.ws, p1.app, "inv_given")?.confirm && val(p1.ws, p1.app, "inv_more")?.value === "Named on the attached sheet: Mei Lin, Wen Liu" && val(p1.ws, p1.app, "signer")?.value === "Jun Huang", "every inventor is named: the first on the sheet, the rest on the attached sheet; the first signs", [val(p1.ws, p1.app, "inv_more")?.value]);
  ok(val(p1.ws, p1.app, "corr_name")?.value === SAMPLE.facts.find(x => x.id === "f-name")!.value.en && val(p1.ws, p1.app, "corr_country")?.value === "United States", "correspondence goes to the business, from its records", [val(p1.ws, p1.app, "corr_name")?.value, val(p1.ws, p1.app, "corr_address")?.value, val(p1.ws, p1.app, "corr_city")?.value]);
  ok(val(p1.ws, p1.app, "entity")?.value === "Micro entity (37 CFR 1.29)" && pat.fees[0].amount === 65 && pat.checklist.some(c => /PTO\/SB\/15A/.test(c.label.en)), "a micro entity pays $65 and attaches its certification", [pat.fees, pat.checklist.map(c => c.label.en)]);
  ok(pat.checklist.some(c => /own words/.test(c.label.en) && /doesn't write it/.test(c.label.en) && c.state === "missing"), "the description is the inventor's own, asked of them, never written by Placetta");
  ok(/own name/.test(pat.next?.en ?? "") && /12 months/.test(pat.next?.en ?? "") && /本人名义/.test(pat.next?.zh ?? ""), "the inventor files it in their own name; the nonprovisional is due in 12 months", pat.next?.en);
  // its card never says Placetta files it: the owner's own route (TEAM_ONLY), not a specialist's (35 U.S.C. 33)
  ok(routeOf(pat) === "team" && personSteps(pat).length === 0, "its card says Odelia prepares it and the inventor sends it, never that a Placetta specialist files it", routeOf(pat));
  ok(isBlank(val(p1.ws, p1.app, "gov")!.value) && isBlank(val(p1.ws, p1.app, "inv_residence")!.value), "government interest and residence aren't guessed");
  ok(pat.fields.every(x => !/[A-Za-z]{3,}/.test(x.label.zh.replace(/USPTO|CFR|PTO\/SB\/\w+/g, ""))) && itin.fields.every(x => !/[A-Za-z]{3,}/.test(x.label.zh.replace(/ITIN|IRSN|IRS|SSN|USCIS|I\.D\./g, ""))), "the Chinese page's line names are Chinese: no \"Inventor\" or \"Sign Here\" left in English", [...pat.fields, ...itin.fields].map(x => x.label.zh).filter(z => /[A-Za-z]{3,}/.test(z.replace(/USPTO|CFR|PTO\/SB\/\w+|ITIN|IRSN|IRS|SSN|USCIS|I\.D\./g, ""))));
  ok(startPatent(ws(), { title: " ", entity: "small" }, TODAY) === null, "no title, nothing started");
  const p2 = startPatent(ws(), { title: "Tea cup", inventors: "", entity: "none" }, TODAY)!, pa2 = p2.ws.apps.find(a => a.id === p2.app)!;
  ok(pa2.fees[0].amount === 325 && isBlank(val(p2.ws, p2.app, "inv_given")!.value) && isBlank(val(p2.ws, p2.app, "signer")!.value), "nobody is named an inventor unless the person names them");
  // the fees are the USPTO's own row, as the library quotes it
  const row = MAJOR.find(m => m.id === "us-patent")!.more!.map(x => x.proof.quote).find(q => /Provisional application filing fee/.test(q))!;
  ok(row === `Provisional application filing fee ${PATENT_FEES.none}.00 ${PATENT_FEES.small}.00 ${PATENT_FEES.micro}.00`, "the three fees are the fee schedule's own row", row);
  // the US filings are offered to a business in the US only (the abroad walk, 2026-12-09: "EIN" on a Macau shop's Home)
  const at = (...addrs: string[]) => { const w = ws(); w.facts = w.facts.filter(x => !/address|storefront|location/i.test(x.label.en)); w.stores = addrs.map((a, k) => ({ ...clone(SAMPLE.stores![0]), id: "s" + k, address: a })); return w; };
  const none = ws(); none.facts = none.facts.filter(x => !/address|storefront|location/i.test(x.label.en)); none.stores = [];
  ok(usBusiness(ws()) && usBusiness(none) && usBusiness(at("澳門新馬路 1 號", "100 N First St, San Jose, CA 95113")), "a business with a place in the US, or no place on record, is offered them");
  ok(!usBusiness(at("澳門新馬路 1 號")) && !usBusiness(at("深圳市南山区科技园")) && !usBusiness(at("Reykjavik, Iceland")) && !usBusiness(at("Shanghai, China", "Wuhan, China")), "a business whose every place is abroad isn't: Macau, Shenzhen, Reykjavik, Shanghai and Wuhan");
  // a US store whose street or own name names a country is still in the US (bug hunt, 2026-12-10)
  ok(usBusiness(at("1660 India St, San Diego, CA 92101")) && usBusiness(at("Hong Kong Supermarket, 6400 Bellaire Blvd, Houston, TX 77036")) && usBusiness(at("Singapore Ave, Cleveland, OH")), "a US store on India St or named Hong Kong Supermarket is offered them");
  // and a question about patents finds the rule; one about the Patent and Trademark Office's trademarks doesn't
  ok(majorIn("how do I file a patent for my invention").some(m => m.id === "us-patent") && majorIn("如何申请专利").some(m => m.id === "us-patent"), "a patent question finds who may file and what it costs");
  ok(!majorIn("register our name with the US Patent and Trademark Office").some(m => m.id === "us-patent") && !majorIn("美国专利商标局注册商标").some(m => m.id === "us-patent"), "a trademark question naming the Patent and Trademark Office isn't read as a patent");
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
