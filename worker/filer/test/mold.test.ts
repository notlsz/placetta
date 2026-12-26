// npm test (the last part needs a Chromium): molds (src/mold.ts), what a finished filing leaves for the next one.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { answeredBy, forEveryone, lay, leftOn, lexiconOf, movedOn, namesOthers, remold, sheetFor, sheetsOf, sight, whichLine } from "../src/mold.ts";
import { flipped, reviewMismatch, type Control, type PageState } from "../src/guards.ts";
import type { Payload, TraceStep } from "../src/types.ts";
import { business, closeAll, fileForm, formOf, Shelf } from "./gymkit.ts";
after(closeAll);

const c = (label: string, over: Partial<Control> = {}): Control => ({ selector: `label:${label}`, tag: "input", type: "text", name: "", id: "", label, autocomplete: "", hint: "", value: "", required: false, ...over } as Control);
const page = (controls: Control[], over: Partial<PageState> = {}): PageState => ({ url: "https://agency.test/apply", title: "Apply", headings: ["Your business"], text: "Your business", controls, buttons: [{ selector: "button:Next", text: "Next" }], links: [], files: [], frames: [], ...over } as unknown as PageState);
const F = (o: Record<string, string>): Payload => ({ official: "x", fields: Object.entries(o).map(([k, value]) => ({ label: { en: k, zh: "" }, value })) } as unknown as Payload);
const at = { url: "https://agency.test/apply", heading: "Your business", at: 0 };
const fill = (label: string, over = {}) => ({ action: "fill", selector: `label:${label}`, field: label, q: label.toLowerCase(), ...at, ...over }) as TraceStep;
const next = { action: "click", selector: "button:Next", ...at, moved: true, left: [] } as unknown as TraceStep;
const yes = (over = {}) => c("Yes", { selector: "label:Yes", type: "radio", group: "Sells alcohol", ...over }), no = (over = {}) => c("No", { selector: "label:No", type: "radio", group: "Sells alcohol", ...over });

test("a choice is recorded by the approved line it answers, and poured as the next business's own answer", () => {
  assert.equal(answeredBy(yes(), true, F({ "Sells alcohol": "Yes" })), "Sells alcohol");
  assert.equal(answeredBy(yes(), true, F({ "Legal name": "Yes Foods LLC" })), null, "no approved line answers it");
  assert.equal(answeredBy(yes(), true, F({ "Sells alcohol": "Yes", "Sells alcohol to go": "Yes" })), "Sells alcohol", "the line that shares the question's words, by a clear step");
  const mold = forEveryone([{ action: "check", selector: "label:Yes", on: true, field: "Sells alcohol", q: "sells alcohol", ...at } as TraceStep, next], F({ "Sells alcohol": "Yes" }));
  assert.equal((mold[0] as { selector: string }).selector, "choice:sells alcohol", "the box that was ticked isn't kept");
  const { todo, open } = lay(sheetsOf(mold)[0], page([yes(), no()]), F({ "Sells alcohol": "No" }));
  assert.deepEqual(todo.map((t) => [t.act.action, (t.act as { selector: string }).selector]), [["check", "label:No"]]);
  assert.deepEqual(open, []);
});

test("a choice no approved line answers is asked about for every business, never copied from the last one", () => {
  const mold = [{ action: "check", selector: "label:Yes", on: true, q: "do you serve food outdoors", ...at } as TraceStep, next];
  const { todo, open } = lay(sheetsOf(mold)[0], page([yes({ group: "Do you serve food outdoors" }), no({ group: "Do you serve food outdoors" })]), F({ "Legal name": "Kinfolk LLC" }));
  assert.deepEqual([todo, open], [[], ["do you serve food outdoors"]]);
});

test("a number only the person types is never the mold's to fill", () => {
  const mold = [{ action: "fill", selector: "label:SSN", person: "ssn", q: "ssn", ...at } as unknown as TraceStep, next];
  assert.deepEqual(lay(sheetsOf(mold)[0], page([c("SSN")]), F({ "Legal name": "Kinfolk LLC" })), { todo: [], open: ["ssn"] });
});

test("the same question under another selector is the same part, and says it moved", () => {
  const { todo } = lay(sheetsOf([fill("Legal name"), next])[0], page([c("Legal name:", { selector: "css:#f9" })]), F({ "Legal name": "Kinfolk LLC" }));
  assert.deepEqual([todo[0].value, (todo[0].act as { selector: string }).selector, todo[0].was], ["Kinfolk LLC", "css:#f9", "label:Legal name"]);
  assert.deepEqual(lay(sheetsOf([fill("Legal name"), next])[0], page([c("Legal name", { selector: "css:#a" }), c("Legal name", { selector: "css:#b" })]), F({ "Legal name": "Kinfolk LLC" })).todo, [], "two boxes asking the same: neither is guessed");
});

test("a new question is open, an old empty one isn't, unless this business approved a line by that name", () => {
  const sheet = sheetsOf([fill("Legal name"), { ...next, left: ["fax number"] } as unknown as TraceStep])[0], p = F({ "Legal name": "Kinfolk LLC" });
  const st = page([c("Legal name", { value: "Kinfolk LLC" }), c("Fax number"), c("Number of seats", { required: true })]);
  assert.deepEqual(lay(sheet, st, p, new Map([["0|legal name", 1]])).open, ["number of seats"]);
  assert.deepEqual(lay(sheet, page([c("Legal name", { value: "Kinfolk LLC" }), c("Fax number")]), F({ "Legal name": "Kinfolk LLC", "Fax number": "415 555 0100" }), new Map([["0|legal name", 1]])).open, ["fax number"]);
  assert.deepEqual(leftOn(st), ["fax number", "number of seats"]);
});

test("a run goes back into the mold: what changed is replaced, what others are asked stays, what nobody meets goes", () => {
  const old = [fill("Legal name"), fill("Liquor license number"), next];
  const run = remold(old, [fill("Legal name", { selector: "css:#new" }), next]);
  assert.deepEqual(run.steps.map((s) => (s as { selector: string }).selector), ["css:#new", "label:Liquor license number", "button:Next"], "the seller of alcohol's question is kept for the next one");
  assert.deepEqual(run.changed, [], "the same questions: no new version");
  assert.deepEqual(remold(old, [fill("Legal name"), fill("Number of seats"), next]).changed, ["number of seats"]);
  let m = old; for (let i = 0; i < 8; i++) m = remold(m, [fill("Legal name"), next]).steps;
  assert.deepEqual(m.map((s) => (s as { selector: string }).selector), ["label:Legal name", "button:Next"], "eight filings never met it: the agency took it off the form");
});

test("two approved lines that say the same: the box's own question tells which, or the next business is asked", () => {
  const p = F({ "Food safety manager": "Mei Chen", "Contact name": "Mei Chen", "City": "Reno" });
  assert.deepEqual(whichLine(c("Contact person's full name"), "Mei Chen", "Food safety manager", p), { field: "Contact name" });
  assert.equal(whichLine(c("Certified food protection manager"), "Mei Chen", "Food safety manager", p), null, "already the right one");
  assert.equal(whichLine(c("Name"), "Mei Chen", "Food safety manager", F({ "Manager": "Mei Chen", "Signer": "Mei Chen" })), "unsure");
  assert.equal(whichLine(c("City"), "Reno", "City", p), null);
});

test("nothing of the business that filed is in what every business shares", () => {
  const p = F({ "Legal name": "Blue Heron Tea LLC", "Sells alcohol": "Yes" });
  const steps = forEveryone([fill("Legal name"), { action: "click", selector: "text:Edit Blue Heron Tea LLC", ...at, left: ["documents of blue heron tea llc", "fax number"] } as unknown as TraceStep, { ...next, heading: "Welcome, Blue Heron Tea LLC", left: ["blue heron tea llc address"] } as unknown as TraceStep], p);
  assert.doesNotMatch(JSON.stringify(steps), /blue heron/i);
  assert.equal(steps.length, 2);
});

test("the sheet for a page is found by what it asks, its heading or its button; another page never passes for it", () => {
  const sheets = sheetsOf([fill("Legal name"), fill("Trade name"), next, { ...fill("Owner name"), heading: "The owner" } as TraceStep, { ...next, heading: "The owner" } as TraceStep]);
  assert.equal(sheets.length, 2);
  assert.equal(sheetFor(page([c("Owner name")], { headings: ["The owner"] }), sheets, "The owner")?.at, 1);
  assert.equal(sheetFor(page([c("Trade name"), c("Legal name")], { headings: ["About the business"], url: "https://agency.test/v2/apply" }), sheets, "About the business")?.at, 0, "a page under a new heading, asking the same");
  assert.equal(sheetFor(page([c("Card number"), c("Name on card")], { headings: ["Your business"] }), sheets, "Your business"), null, "the same heading over other questions is another page");
  assert.equal(movedOn(page([c("Legal name")]), page([c("Owner name")])), true, "a form that walks its steps on one address");
  assert.equal(movedOn(page([c("Legal name")]), page([c("Legal name", { value: "x" }), c("Fax")])), false);
});

test("a page nobody has filed: only boxes asked in an approved line's own words, or words confirmed filings proved", () => {
  const p = F({ "Legal name": "Kinfolk LLC", "Business phone": "(415) 555-0134", "Sells alcohol": "No" });
  const st = page([c("Legal name *"), c("Telephone"), c("Fax"), yes(), no()]);
  assert.deepEqual(sight(st, p, "Your business").parts.map((s) => (s as { field?: string }).field), ["Legal name", "Sells alcohol"]);
  const lex = lexiconOf([{ steps: [fill("Business phone", { q: "telephone" }), fill("Legal name", { q: "name" })] }, { steps: [fill("Trade name", { q: "name" })] }]);
  assert.deepEqual(sight(st, p, "Your business", lex).parts.map((s) => (s as { field?: string }).field), ["Legal name", "Business phone", "Sells alcohol"]);
  assert.equal(lex.get("name"), null, "words that meant two different lines are never used");
  assert.deepEqual(sight(page([c("Legal name"), c("Legal name", { selector: "css:#two" })]), p, "x").parts, [], "asked twice: neither is guessed");
  assert.deepEqual(sight(page([c("Legal name", { type: "password" })]), p, "x").parts, []);
});

test("on first sight, a page that names anyone but the business is read by the model", () => {
  const p = F({ "Legal name": "Kinfolk LLC", "City": "Reno", "Owner name": "Mei Chen" }), at1 = (text: string, more: Partial<PageState> = {}) => page([c("City")], { text, ...more });
  assert.equal(sight(at1("Your business\nCity\nNext"), p, "x").parts.length, 1);
  for (const t of ["Registered agent\nCity\nNext", "Your business\nMailing address\nCity", "Property owner\nCity", "Landlord's City", "负责人信息\nCity\nNext", "Ciudad\nSiguiente"]) assert.equal(sight(at1(t, { headings: [t.split("\n")[0]] }), p, "x").parts.length, 0, t);
  assert.equal(sight(page([c("City")], { text: "City", headings: ["Registered agent"] }), p, "Registered agent").parts.length, 0, "the heading alone is enough");
  assert.equal(namesOthers(page([c("Owner name"), c("City")], { text: "Your business\nOwner name\nCity\nNext" }), ["owner name", "city", "legal name"]), false, "a line the business approved by that very name isn't somebody else");
});

test("the review page: a yes or no is read beside its own question, never anywhere on the page", () => {
  const p = F({ "Sells alcohol": "No", "City": "Reno" });
  assert.deepEqual(reviewMismatch("City: Reno\nSells alcohol: Yes\nNorth district", p), ["Sells alcohol"], "\"North\" and \"Reno\" used to hide it");
  assert.deepEqual(reviewMismatch("City: Reno\nSells alcohol: No", p), []);
  assert.deepEqual(reviewMismatch("City\nReno\nSells alcohol\nYes\nEdit", p), ["Sells alcohol"], "the answer on the line under it");
  assert.deepEqual(reviewMismatch("City Reno\nSells alcohol\nYes\nNo", p), [], "both choices laid out again say nothing either way");
  assert.deepEqual(reviewMismatch("City: Reno\nWill beer or wine be sold? Yes\nNorth", p, {}, { "Sells alcohol": ["will beer or wine be sold"] }), ["Sells alcohol"], "in the agency's own words, as this run was asked");
  // a question with nothing beside it, whatever words around it hold a "no" (worlds.test.ts, 2026-12-23)
  const asked = { "Sells alcohol": ["will beer or wine be sold"] };
  assert.deepEqual(reviewMismatch("City: Reno\nWill beer or wine be sold?\nNotices\nNorth district", p, {}, asked), ["Sells alcohol"], "asked, and left blank");
  assert.deepEqual(reviewMismatch("City: Reno\nWill beer or wine be sold?\nEdit\nNo\nNorth", p, {}, asked), [], "its Edit link stands between them");
  assert.deepEqual(reviewMismatch("City: Reno\nLiquor on the premises\nNo", p), [], "in words nobody here knows, and one No to go with it");
  assert.deepEqual(reviewMismatch("City: Reno\nLiquor on the premises\nNotices", p), ["Sells alcohol"], "and no No at all");
  assert.deepEqual(reviewMismatch("City: Reno\nThis review lists only what was ticked", p, {}, asked), [], "a No this run chose, that the page doesn't repeat");
  const two = F({ "Sells alcohol": "No", "Outdoor dining": "No" });
  assert.deepEqual(reviewMismatch("Sells alcohol: No\nTables on the sidewalk?\nEdit", two), ["Outdoor dining"], "one No can't answer for two questions");
  assert.deepEqual(reviewMismatch("Sells alcohol: No\nTables on the sidewalk?\nNo", two), []);
  assert.deepEqual(reviewMismatch("Vente d'alcool : Non\nTerrasse : Non", two), [], "a French review page");
  assert.deepEqual(flipped("是否售酒：是", { fields: [{ label: { en: "Sells alcohol", zh: "是否售酒" }, value: "No" }] } as unknown as Payload), ["Sells alcohol"]);
  assert.deepEqual(flipped("Sells alcohol for off-site use: Yes", p), [], "another question that only starts the same");
});

test("a second business files from the first one's mold: its own answers, exactly, and the model isn't asked", { timeout: 300_000 }, async () => {
  // 610003 and 610011 are among the forms the old recordings sent, or stopped, with the first business's answer
  for (const seed of [610003, 610011, 610002]) {
    const A = business(seed * 2), B = business(seed * 2 + 1), shelf = new Shelf();
    const a = await fileForm(formOf(seed, { vals: A }), { vals: A, shelf });
    assert.ok(a.ok, `${seed}: the first filing (${JSON.stringify(a.r)} ${a.wrong})`);
    for (const v of Object.values(A)) if (v.length > 4 && !/^(Yes|No)$/.test(v)) assert.ok(!JSON.stringify(shelf.skill).includes(v), `${seed}: ${v} is in what every business shares`);
    const second = await fileForm(formOf(seed, { vals: B }), { vals: B, shelf });
    assert.ok(second.ok, `${seed}: the second business (${JSON.stringify(second.r)} ${second.wrong})`);
    assert.equal(second.calls, 0, `${seed}: no model step`);
    // the agency changes one question: only that part is worked out, and the filing after it needs nothing
    const drift = { kind: (["reworded", "rebuilt", "renamed"] as const)[seed % 3], at: seed % 5, seed: seed * 3 }, C = business(seed * 2 + 2), D = business(seed * 2 + 3);
    const third = await fileForm(formOf(seed, { vals: C, drift }), { vals: C, shelf });
    assert.ok(third.ok, `${seed}: after one change (${drift.kind}: ${JSON.stringify(third.r)} ${third.wrong})`);
    assert.ok(third.calls < a.calls, `${seed}: ${third.calls} model steps after one change, ${a.calls} for the whole form`);
    const fourth = await fileForm(formOf(seed, { vals: D, drift }), { vals: D, shelf });
    assert.ok(fourth.ok && fourth.calls === 0, `${seed}: the change is in the mold (${fourth.calls} model steps, ${JSON.stringify(fourth.r)} ${fourth.wrong})`);
  }
});
