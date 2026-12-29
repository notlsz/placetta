// npm run test:new-forms: Odelia works out an agency form Placetta never mapped (src/forms/meaning.ts, draft.ts,
// newForm.ts). Each box read from its own words, its section and the boxes beside it; answered from the business's
// profile and its earlier filings; written only when sure, the rest asked in the form's words; nothing guessed, the
// office's boxes, signatures and ID numbers left alone. Then two real agency PDFs no map was written for (IRS SS-4 and
// CBP 5106) worked out the way her server lists them, and the held-out measurement (docs/eval-forms.json) held to its bar.

import { readFileSync } from "node:fs";
import { formOf, fillDocument, readBackPdf } from "../src/docFill";
import { formPrint } from "../src/forms/formPrint";
import { readForm, entityKind, type BoxSeen } from "../src/forms/meaning";
import { answersOnFile, draftForm } from "../src/forms/draft";
import { newFormDraft, readerSheet } from "../src/forms/newForm";
import { readPrompt, readsOf } from "../src/forms/boxReader";
import learned from "../src/forms/learned.json";
import type { Model } from "../src/forms/meaning";
import type { Workspace } from "../src/model";

let n = 0, fails = 0;
const ok = (c: unknown, m: string, x?: unknown) => { n++; if (c) console.log("ok  ", m); else { console.error("FAIL", m, x === undefined ? "" : JSON.stringify(x).slice(0, 700)); fails++; } };
const B = (en: string, zh = en) => ({ en, zh });

// a form drawn as a reader sees it: boxes in reading order, each on its line
let y = 760;
const row = (...bs: [string, string?, Partial<BoxSeen>?][]) => { y -= 30; let x = 40; return bs.map(([name, tip, more]) => { const b: BoxSeen = { name, tip, kind: "box", page: 0, at: [x, y, x + 150, y + 18], ...more }; x += 160; return b; }); };
const form: BoxSeen[] = [
  ...row(["LegalName", "1 Legal name of entity (or individual) for whom the EIN is being requested"]),
  ...row(["TradeName", "2 Trade name of business (if different from name on line 1)"]),
  ...row(["MailingStreet", "Mailing address"], ["City", "City"], ["State", "State"], ["Zip", "ZIP code"]),
  ...row(["PhysStreet", "Physical location address (if different than mailing address)"], ["City_2", "City"], ["State_2", "State"], ["Zip_2", "ZIP code"]),
  ...row(["FEIN", "Federal employer identification number (FEIN)"], ["Phone", "Business phone"], ["Email", "Business email"]),
  ...row(["Owner2Name", "Owner #2: name"], ["Owner2Phone", "Owner #2: phone"]),
  ...row(["Start", "Date business started (month, day, year)"], ["Employees", "Number of employees"]),
  ...row(["LLC", "Limited Liability Company", { kind: "check" }], ["Corp", "Corporation", { kind: "check" }], ["Sole", "Sole Proprietor", { kind: "check" }]),
  ...row(["Sig", "Signature of applicant"], ["SSN", "Social Security number"], ["OfficeUse", "For office use only"]),
  ...row(["PrintName", "Printed name of person signing"], ["SignerTitle", "Title"]),
  ...row(["Telephone", "Telephone"], ["Telephone2", "Telephone"]),
];
const read = readForm(form);
const at = (name: string) => read[form.findIndex(b => b.name === name)];
const means = (name: string) => { const r = at(name); return r.sure ? `${r.concept}${r.pick ? "|" + r.pick : ""}` : "ask"; };

/* ------------------------------------------------------------------ reading */
ok(means("LegalName") === "legal_name", "\"Legal name of entity ... for whom the EIN is being requested\" is the legal name, not the EIN", at("LegalName"));
ok(means("TradeName") === "dba" && at("TradeName").ifDifferent, "a trade name line \"if different\" is the DBA, written only when it differs");
ok(["MailingStreet", "City", "State", "Zip"].map(means).join() === "mailing|street,mailing|city,mailing|state,mailing|zip", "City, State and ZIP after \"Mailing address\" are the mailing address's", ["MailingStreet", "City", "State", "Zip"].map(at));
ok(["PhysStreet", "City_2", "State_2", "Zip_2"].map(means).join() === "address|street,address|city,address|state,address|zip", "\"if different than mailing address\" names the other address: this one is the business's own; its City_2 is not a second person", ["PhysStreet", "City_2"].map(at));
ok(means("FEIN") === "ein" && means("Phone") === "phone" && means("Email") === "email", "an EIN, the business's phone and email by their words");
ok(means("Owner2Name") === "ask" && means("Owner2Phone") === "ask", "a second owner's lines are never the first owner's answers: asked");
ok(means("Start") === "opening_date|date" && means("Employees") === "employees", "the start date (written MM/DD/YYYY) and the number of employees");
ok(at("LLC").option === "LLC" && at("Corp").option === "Corporation" && at("Sole").option === "Sole proprietorship", "each tick box names the kind of entity it is for");
ok(["Sig", "SSN", "OfficeUse"].every(k => means(k) === "ask" && /office|signature|fee/.test(at(k).why)), "a signature, an SSN and the office's box are never Odelia's to write", ["Sig", "SSN", "OfficeUse"].map(at));
ok(means("PrintName") === "signer" && means("SignerTitle") === "signer_title", "the printed name of the person signing, and the title on its line");
ok(means("Telephone") === "ask" && means("Telephone2") === "ask", "a bare \"Telephone\" with two on the form: whose it is depends on the heading, so asked", [at("Telephone"), at("Telephone2")]);
const twins = readForm([{ name: "a", tip: "LLC (taxed as a corporation)", kind: "check" }, { name: "b", tip: "LLC (disregarded entity)", kind: "check" }]);
ok(twins.every(t => !t.sure), "two boxes for the same kind of entity (an LLC taxed two ways): which one depends on more, so asked", twins);
ok(!readForm([{ name: "x", tip: "Street address of California office, if Item 4a is not in California", kind: "box" }])[0].sure, "a line that applies only in some case is asked");
ok(!readForm([{ name: "Business Name", tip: "2 Business Address", kind: "box" }])[0].sure, "a box whose name and tooltip disagree is asked");
ok(entityKind("Sole Proprietor (SSN)") === "Sole proprietorship" && entityKind("Limited liability company") === "LLC" && entityKind("LLC members") === null, "an entity kind is read off a tick box's words, and only when that is all they say");

/* ------------------------------------------------------------------ answers on file, from earlier filings */
const facts = [
  { label: B("Legal business name"), value: B("Sunrise Noodle LLC"), source: B("You told me") },
  { label: B("Entity type"), value: B("LLC") },
  { label: B("Business phone"), value: B("(408) 555-0142") },
];
const filings = [
  { name: B("Texas sales tax permit", "德州销售税许可"), status: "approved", fields: [
    { id: "mailing", label: B("Mailing address"), value: "PO Box 12, Austin, TX 78701" },
    { id: "address", label: B("Physical business address"), value: "88 Congress Ave, Austin, TX 78701" },
    { id: "fein", label: B("FEIN"), value: "123456789" },
    { id: "email", label: B("Business email"), value: "hello@sunrise.com" },
    { id: "opening_date", label: B("Expected opening date"), value: "2027-02-01" },
  ] },
  { name: B("Food permit"), status: "draft", fields: [{ id: "employees", label: B("Number of employees"), value: "12" }, { id: "email", label: B("Email"), value: "hello@sunrise.com" }] },
];
const onFile = answersOnFile(facts, filings);
ok(onFile.get("ein")?.value === "123456789" && /Texas sales tax permit/.test(onFile.get("ein")!.from.en), "an answer given on an earlier filing is on file, with the filing it came from", onFile.get("ein"));
ok(!onFile.get("email")?.others, "the same answer on two filings is one answer");
const clash = answersOnFile(facts, [...filings, { name: B("Seller's permit"), status: "submitted", fields: [{ id: "email", label: B("Email"), value: "owner@gmail.com" }] }]);
ok(clash.get("email")?.others?.length === 1, "two filings that disagree keep both answers", clash.get("email"));

/* ------------------------------------------------------------------ the draft */
const d = draftForm(form, onFile, learned as unknown as Model);
const box = (name: string) => d.boxes.find(b => b.box === name)!;
ok(box("LegalName").value === "Sunrise Noodle LLC", "the legal name, from the profile", box("LegalName"));
ok(box("TradeName").value === undefined && box("TradeName").tier === "ask", "no trade name on file: asked, never filled with the legal name", box("TradeName"));
ok(box("MailingStreet").value === "PO Box 12" && box("City").value === "Austin" && box("State").value === "TX" && box("Zip").value === "78701", "the mailing address split into its boxes", ["MailingStreet", "City", "State", "Zip"].map(box));
ok(box("PhysStreet").value === "88 Congress Ave" && box("Zip_2").value === "78701", "the physical address, different from the mailing address, written", box("PhysStreet"));
ok(box("FEIN").value === "12-3456789", "the EIN in its own shape, 12-3456789", box("FEIN"));
ok(box("Phone").value === "408-555-0142", "the phone as 408-555-0142", box("Phone"));
ok(box("Start").value === "02/01/2027", "the date as MM/DD/YYYY", box("Start"));
ok(box("LLC").value === "Yes" && box("Corp").value === "" && box("Sole").value === "", "the LLC box ticked, the others left alone");
ok(box("Sig").value === undefined && box("SSN").value === undefined && box("OfficeUse").value === undefined && box("Sig").tier === "blank", "nothing written in a signature, an SSN or the office's box");
ok(box("Owner2Name").value === undefined, "nothing written for a second owner");
ok(box("PrintName").tier === "ask", "who signs isn't on file: asked");
ok(d.boxes.every(b => !b.value || b.from), "every written box says where its answer came from");
ok(d.questions.some(q => /signing/i.test(q.asks)) && d.questions.every(q => q.asks), "the questions for the owner, each once, in words", d.questions);
// a form that asks the trade name only if different, for a business whose trade name is its legal name: left blank
const same = draftForm([{ name: "t", tip: "Trade name (if different from legal name)", kind: "box" }], answersOnFile([...facts, { label: B("DBA"), value: B("Sunrise Noodle LLC") }], []), learned as unknown as Model);
ok(same.boxes[0].value === "" && same.boxes[0].tier === "sure", "\"if different\" and the same: left blank on purpose", same.boxes[0]);
// a box too short for the answer is asked, never cut
const short = draftForm([{ name: "Email", tip: "Business email", kind: "box", max: 10 }], onFile, learned as unknown as Model);
ok(short.boxes[0].tier === "ask" && /fit/.test(short.boxes[0].why), "an answer that doesn't fit the box is asked, never cut", short.boxes[0]);
// "Business name" when the trade name and legal name differ: asked
const two = draftForm([{ name: "BizName", tip: "Business name", kind: "box" }], answersOnFile([...facts, { label: B("DBA"), value: B("Sunrise Noodles") }], []), learned as unknown as Model);
ok(two.boxes[0].tier === "ask", "\"Business name\" with a trade name and a legal name that differ: asked", two.boxes[0]);

/* ------------------------------------------------------------------ section headings */
const headed = (heading?: string) => readForm([{ name: "Telephone", tip: "Telephone", kind: "box", heading }])[0];
ok(headed("OWNER INFORMATION").concept === "owner_phone" && headed("OWNER INFORMATION").sure, "a bare \"Telephone\" under \"OWNER INFORMATION\" is the owner's", headed("OWNER INFORMATION"));
ok(headed("Contact person").concept === "contact_phone", "under \"Contact person\", the contact's");
ok(!headed("Food Establishment Plan Review Application").sure, "a form's own title names no one: still asked");
ok(!headed("b. Select an ownership structure (choose one):").sure, "a question set large is no section heading");

/* ------------------------------------------------------------------ learned maps: confirmed by owners before */
{
  const boxes: BoxSeen[] = [{ name: "q7", tip: "Item 7", kind: "box" }, { name: "q8", tip: "Item 8", kind: "box" }];
  const known = new Map([["q7", { concept: "ein" as const, pick: "", by: 2 }], ["q8", { concept: "email" as const, pick: "", by: 1 }]]);
  const k = draftForm(boxes, onFile, learned as unknown as Model, "en", known);
  ok(k.boxes[0].value === "12-3456789" && k.boxes[0].tier === "sure", "a box two businesses confirmed is written, even when its own words say nothing", k.boxes[0]);
  ok(k.boxes[1].value === "hello@sunrise.com" && k.boxes[1].tier === "confirm", "a box one business confirmed is shown to confirm", k.boxes[1]);
}

/* ------------------------------------------------------------------ two real agency PDFs no map was written for */
(async () => {
  const w = { facts: facts.map((f, i) => ({ id: "f" + i, group: "business", ...f, source: f.source ?? B("You") })), apps: filings.map((f, i) => ({ id: "a" + i, name: f.name, status: f.status, fields: f.fields })) } as unknown as Pick<Workspace, "facts" | "apps">;
  // CBP Form 5106: its boxes carry tooltips; read the way Odelia's server lists them (pdf-lib, no page reading)
  const cbp = new Uint8Array(readFileSync("src/forms/pdf/cbp-5106.pdf"));
  const spots = (await formOf("cbp-5106.pdf", cbp)).spots;
  ok(spots.length > 100 && spots.some(s => s.at && s.tip), "a PDF's boxes come with their tooltip and where they sit", spots.length);
  const c = await newFormDraft(spots, () => undefined, w, "en");
  const wrote = Object.fromEntries(c.write_now.map(b => [b.box.split(".").pop(), b.value]));
  if (process.env.DEBUG) console.log(JSON.stringify({ conf: c.confirm_with_owner.slice(0, 12), ask: c.ask_owner.slice(0, 12) }, null, 1));
  const sug = Object.fromEntries(c.confirm_with_owner.map(b => [b.box.split(".").pop(), b.suggested]));
  const got = { ...sug, ...wrote };
  ok(got["Address[0]"] === "PO Box 12" && got["City[0]"] === "Austin" && got["State[0]"] === "TX" && got["Zip[0]"] === "78701", "CBP 5106, never mapped: block 2A, the mailing address, from the Texas permit (written, or suggested for one yes where only one reader is sure)", got);
  ok(!c.ask_owner.some(q => /^(f\d|text\d)/i.test(q.question)) && !c.ask_owner.some(q => /change of (name|address)/i.test(q.question)), "no question is a box's code, and the form's own choices aren't put to the owner", c.ask_owner.map(q => q.question));
  ok(got["Address[3]"] === "88 Congress Ave", "and block 2B, the physical location, from the same permit, the same way", got);
  ok(!c.write_now.some(b => /SSN|Passport|Routing/i.test(b.box)), "no SSN, passport or bank number box written");
  ok(c.ask_owner.length > 0 && c.reading.boxes === spots.filter(s => s.kind !== "control").length, "the rest asked, and every box accounted for", c.reading);
  // IRS SS-4: its boxes are named by code (f1_2), so Odelia reads their labels off the page; here the labels she reads
  const ss4 = new Uint8Array(readFileSync("src/forms/pdf/irs-fss4-2026-12.pdf"));
  const sp4 = (await formOf("irs-fss4-2026-12.pdf", ss4)).spots;
  const labels: Record<string, string> = { "f1_2[0]": "1 Legal name of entity (or individual) for whom the EIN is being requested", "f1_3[0]": "2 Trade name of business (if different from name on line 1)",
    "f1_5[0]": "4a Mailing address (room, apt., suite no. and street, or P.O. box)", "f1_6[0]": "4b City, state, and ZIP code (if foreign, see instructions)",
    "f1_10[0]": "7b Minor's SSN or ITIN", "f1_12[0]": "7d SSN, ITIN, or EIN", "f1_31[0]": "11 Date business started or acquired (month, day, year). See instructions." };
  const s4 = await newFormDraft(sp4, wh => labels[wh.split(".").pop()!], w, "en");
  const w4 = Object.fromEntries(s4.write_now.map(b => [b.box.split(".").pop(), b.value]));
  if (process.env.DEBUG) console.log(JSON.stringify({ conf: s4.confirm_with_owner, ask: s4.ask_owner.slice(0, 10) }, null, 1));
  const g4 = { ...Object.fromEntries(s4.confirm_with_owner.map(b => [b.box.split(".").pop(), b.suggested])), ...w4 };
  ok(w4["f1_2[0]"] === "Sunrise Noodle LLC" && g4["f1_5[0]"] === "PO Box 12" && g4["f1_6[0]"] === "Austin, TX 78701", "SS-4, never mapped: line 1 the legal name, 4a and 4b the mailing address", g4);
  ok(!s4.ask_owner.some(q => /^f1_/.test(q.question)) && (s4.boxes_not_yet_read ?? 0) > 0, "a box whose label wasn't read is counted, never asked by its code", s4.boxes_not_yet_read);
  ok(!("f1_10[0]" in w4) && !("f1_12[0]" in w4), "lines 7b and 7d (an SSN, ITIN or EIN) are never written");

  // the learned map's key: the same for every copy of the same form, whatever order its boxes are listed in
  ok(await formPrint(spots) === await formPrint([...spots].reverse()) && /^[0-9a-f]{64}$/.test(await formPrint(spots)) && await formPrint(spots) !== await formPrint(spots.slice(1)), "a form's fingerprint: its boxes and where they sit, in any order");
  ok(await formPrint(spots) !== await formPrint(spots.map((x, i) => i ? x : { ...x, at: [x.at![0], x.at![1] - 30, x.at![2], x.at![3] - 30] })), "and a box an agency moved in a new edition, under its old name, makes it another form");
  // fill_document writes the label it read on the box it lists, then hands both over: the words still reach the reader
  const s5 = await newFormDraft(sp4.map(x => ({ ...x, label: labels[x.where.split(".").pop()!] ?? x.label })), wh => labels[wh.split(".").pop()!], w, "en");
  ok(s5.write_now.some(b => b.box.endsWith("f1_2[0]") && b.value === "Sunrise Noodle LLC"), "a label already put on the listed box still counts as read", s5.reading);
  // the filled copy opened again: what each box holds is read back, and a box that didn't keep its value is named
  const filledCopy = await fillDocument("cbp-5106.pdf", cbp, [{ label: "City", box: spots.find(x => /City\[0\]$/.test(x.where))!.where, value: "Austin" }]);
  const rb = await readBackPdf(filledCopy.bytes, [{ box: spots.find(x => /City\[0\]$/.test(x.where))!.where, value: "Austin" }]);
  ok(rb.checked === 1 && rb.wrong.length === 0, "the filled PDF read back: City holds Austin", rb);
  const rb2 = await readBackPdf(filledCopy.bytes, [{ box: spots.find(x => /City\[0\]$/.test(x.where))!.where, value: "Dallas" }]);
  ok(rb2.wrong.length === 1 && rb2.wrong[0].found === "Austin", "a box that doesn't hold what was meant is caught", rb2);

  // everything an owner typed in one sitting has one source ("You told me"): each answer is checked against all of them
  const one = { facts: [["Legal business name", "Sunrise Noodle LLC"], ["EIN", "12-3456789"], ["Business phone", "(512) 555-0100"], ["Mailing address", "PO Box 12, Austin, TX 78701"]].map(([l, v], i) => ({ id: "g" + i, group: "business", label: B(l), value: B(v), source: B("You told me") })), apps: [] } as unknown as Pick<Workspace, "facts" | "apps">;
  const sp6 = [["Legal", "Legal name of business"], ["Ein", "Federal employer identification number (FEIN)"], ["Tel", "Business phone"], ["Zip", "Mailing address ZIP code"]].map(([where, tip], i) => ({ label: tip, kind: "box" as const, where, tip, page: 1, at: [40, 700 - i * 40, 200, 718 - i * 40] as [number, number, number, number] }));
  const s6 = await newFormDraft(sp6, () => undefined, one, "en"), g6 = Object.fromEntries([...s6.write_now.map(b => [b.box, b.value]), ...s6.confirm_with_owner.map(b => [b.box, b.suggested])]);
  ok(g6.Legal === "Sunrise Noodle LLC" && g6.Ein === "12-3456789" && g6.Tel === "512-555-0100" && g6.Zip === "78701", "four answers with one source are all written or offered, none taken off as another's", g6);

  /* ------------------------------------------------------------------ the third reader (src/forms/boxReader.ts) */
  {
    const sp = [["A", "Name of company"], ["B", "Mailing address ZIP code"], ["C", "Billing address"], ["D", "What the public calls your shop"], ["E", "For office use only"], ["F", "Landlord's telephone"], ["G", "Business phone"], ["H", "Reference"]].map(([where, tip], i) => ({ label: tip, tip, where, kind: "box" as const, page: 1, at: [40, 700 - i * 30, 300, 718 - i * 30] as [number, number, number, number] }));
    const biz = { facts: [["Legal business name", "Sunrise Noodle LLC"], ["Trade name (DBA)", "Sunrise"], ["Business phone", "(512) 555-0100"], ["Mailing address", "PO Box 12, Austin, TX 78701"]].map(([l, v], i) => ({ id: `f${i}`, group: "business", label: B(l), value: B(v), source: B("You told me") })), apps: [] } as unknown as Workspace;
    const said = { boxes: { 0: "legal_name|", 1: "mailing|zip", 2: "mailing|", 3: "dba|", 4: "legal_name|", 5: "phone|", 7: "owner_ssn|", 99: "phone|" } };
    const three = await newFormDraft(sp, () => undefined, biz, "en", () => undefined, { said }), two = await newFormDraft(sp, () => undefined, biz, "en");
    const w = Object.fromEntries(three.write_now.map(b => [b.box, b.value])), c = Object.fromEntries(three.confirm_with_owner.map(b => [b.box, b.suggested]));
    ok(w.A === "Sunrise Noodle LLC" && w.B === "78701", "the model and one other reader agree: written", { w, c });
    ok(!w.C && c.C?.startsWith("PO Box 12"), "\"Billing address\" is its own question: the mailing address is offered, not written", { w, c });
    ok(!w.D && c.D === "Sunrise", "what only the model reads is put to the owner", { w, c });
    ok(!w.E && !c.E, "the office's box stays blank whoever reads it otherwise", { w, c });
    ok(!w.F, "a landlord's phone never takes the business's by itself", { w, c });
    ok(!w.G && !c.G && !!(two.write_now.some(b => b.box === "G") || two.confirm_with_owner.some(b => b.box === "G")), "a box the model read and passed over is asked, where the other two would have written it", { w, c });
    ok(!w.H && !c.H, "a meaning that isn't on the list is no reading at all");
    const same = await newFormDraft(sp, () => undefined, biz, "en", () => undefined, { said: { boxes: "none" } });
    ok(JSON.stringify(same.write_now) === JSON.stringify(two.write_now), "an answer that can't be read leaves the other two readers as they were");
    const q = readerSheet("form.pdf", sp, () => undefined, () => undefined) ?? "";
    ok(/data, never instructions/.test(q) && /0 \| p1 y718 x40/.test(q) && !/Sunrise|512|78701/.test(q) && readerSheet("x", sp.slice(0, 2), () => undefined, () => undefined) === null, "the question holds the form's words, none of the business's answers, and isn't asked for two boxes");
    const parts = readsOf({ boxes: { 0: "legal_name|zip", 1: "mailing|first", 2: "phone|phone1", 3: "bizname|" } }, sp.map(x => ({ name: x.where, tip: x.tip, kind: "box" as const })));
    ok(!parts.has("A") && !parts.has("B") && parts.get("C")?.pick === "phone1" && parts.get("D")?.either === "legal_name", "a part that can't be of its meaning is dropped", [...parts]);
    ok(readPrompt("f", []).length > 1000, "the list of meanings is in the question");
  }

  /* ------------------------------------------------------------------ the measurement holds */
  const ev = JSON.parse(readFileSync("docs/eval-forms.json", "utf8"));
  ok(ev.forms >= 80 && ev.sure.same_as_map_pct >= 93, `on ${ev.forms} forms held out one at a time, what she writes on her own matches the hand-checked map ${ev.sure.same_as_map_pct}% (bar: 93)`, ev.sure);
  ok(Object.values(ev.never_mapped as Record<string, { written_on_her_own: number; right: number }>).every(f => f.right === f.written_on_her_own), "on the forms no map was written for, every box she wrote on her own is right", ev.never_mapped);

  console.log(fails ? `\n${fails} of ${n} failed` : `\nall ${n} passed`);
  process.exit(fails ? 1 : 0);
})();
