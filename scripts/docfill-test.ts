// npm run test:docfill: Odelia fills the owner's own documents (src/docFill.ts): a Word lease form, an Excel vendor
// sheet, a PDF form with boxes, and a flat PDF she must not type over. Every value lands where its label is, or is
// reported with why; the original bytes are never changed; formatting around a filled blank is kept.

import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import { fillDocument, filledName, norm, spotsOf } from "../src/docFill";
import { xlsx } from "../src/xlsx";

let n = 0, fails = 0;
const ok = (c: unknown, m: string, x?: unknown) => { n++; if (c) console.log("ok  ", m); else { console.error("FAIL", m, x === undefined ? "" : JSON.stringify(x).slice(0, 700)); fails++; } };
const eq = (a: unknown, b: unknown, m: string) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });

/* ------------------------------------------------------------------ a Word lease application */
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const p = (...runs: string[]) => `<w:p>${runs.join("")}</w:p>`;
const r = (t: string, props = "") => `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ""}<w:t xml:space="preserve">${t}</w:t></w:r>`;
const cell = (inner: string) => `<w:tc><w:tcPr/>${inner}</w:tc>`;
const body = [
  p(r("Tenant name: ", "<w:b/>"), r("__________", "<w:u w:val=\"single\"/>")),
  p(r("Move-in: {{"), r("Move"), r("-in date}} at noon")),
  p(r("Landlord: «Landlord»")),
  p(r("Notes [optional] stay as written.")),
  p(r("☐ Pets allowed")),
  p(r("☐ Parking included")),
  `<w:tbl><w:tr>${cell(p(r("Monthly rent")))}${cell("<w:p/>")}</w:tr><w:tr>${cell(p(r("Deposit:")))}${cell(p(r("____")))}</w:tr></w:tbl>`,
  `<w:sdt><w:sdtPr><w:alias w:val="Signer"/><w:showingPlcHdr/></w:sdtPr><w:sdtContent>${p(r("Click to enter text."))}</w:sdtContent></w:sdt>`,
].join("");
const docx = zipSync({
  "[Content_Types].xml": strToU8(`<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`),
  "word/document.xml": strToU8(`<?xml version="1.0" encoding="UTF-8"?><w:document ${W}><w:body>${body}</w:body></w:document>`),
});
const wordText = (bytes: Uint8Array) => strFromU8(unzipSync(bytes)["word/document.xml"]);
const plain = (xml: string) => [...xml.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)].map(m => m[1]).join("");

(async () => {
  console.log("\n# Word");
  const spots = await spotsOf("lease.docx", docx);
  const has = (kind: string, label: string) => spots.some(s => s.kind === kind && norm(s.label) === norm(label));
  ok(has("blank", "Tenant name") && has("placeholder", "Move-in date") && has("placeholder", "Landlord") && has("blank", "Monthly rent") && has("blank", "Deposit") && has("control", "Signer"),
    "it lists what the lease has to fill: blanks, {{placeholders}}, «merge fields», table cells beside a label, a content control", spots);
  const before = docx.slice();
  const out = await fillDocument("lease.docx", docx, [
    { label: "Tenant name", value: "Moonleaf Tea LLC" }, { label: "Move-in date", value: "January 15, 2027" }, { label: "Landlord", value: "Westfield" },
    { label: "Monthly rent", value: "$8,400" }, { label: "Deposit", value: "$16,800" }, { label: "Signer", value: "Wei Chen, owner" },
    { label: "Pets allowed", value: "no" }, { label: "Parking included", value: "yes" }, { label: "Guarantor", value: "None" },
  ]);
  const xml = wordText(out.bytes), text = plain(xml);
  eq(before, docx, "the original is never changed");
  ok(text.includes("Tenant name: Moonleaf Tea LLC"), "a blank after its label takes the value", text);
  ok(/<w:b\/><\/w:rPr><w:t xml:space="preserve">Tenant name: <\/w:t>/.test(xml) && /<w:u w:val="single"\/><\/w:rPr><w:t xml:space="preserve">Moonleaf Tea LLC<\/w:t>/.test(xml), "only the blank changes: the bold label stays bold, the value sits on the blank's underline");
  ok(text.includes("Move-in: January 15, 2027 at noon"), "a placeholder Word split across three runs is filled whole", text);
  ok(text.includes("Landlord: Westfield"), "a «merge field» is filled");
  ok(text.includes("Notes [optional] stay as written."), "brackets that aren't a field asked for are left alone");
  ok(text.includes("☐ Pets allowed") && text.includes("☒ Parking included"), "a ☐ is ticked for a yes, and left for a no");
  ok(/Monthly rent[\s\S]*\$8,400/.test(text) && /Deposit:[\s\S]*\$16,800/.test(text) && !text.includes("____"), "an empty table cell, or one of underscores, beside its label is filled");
  ok(text.includes("Wei Chen, owner") && !xml.includes("showingPlcHdr"), "a content control named for the label is filled, its placeholder look removed");
  eq(out.missing.map(m => m.label), ["Guarantor"], "a label the lease doesn't have is reported, never put anywhere");
  ok(out.filled.length === 8, "and every other value is reported where it went", out.filled);
  const again = await spotsOf("lease (filled).docx", out.bytes);
  ok(!again.some(s => norm(s.label) === "tenant name" && s.kind === "blank"), "once filled, the blank is no longer listed as open");

  console.log("\n# Excel");
  const sheet = xlsx([{ name: "Vendor", plain: true, cols: [{ title: "", width: 20 }, { title: "", width: 20 }], rows: [["Vendor name", ""], ["Tax ID", ""], ["Amount", ""], ["Phone", ""]] }]);
  const xs = await spotsOf("vendor.xlsx", sheet);
  ok(["Vendor name", "Tax ID", "Amount", "Phone"].every(l => xs.some(s => s.label === l && s.kind === "cell")), "it lists each label with its empty cell", xs);
  const xo = await fillDocument("vendor.xlsx", sheet, [
    { label: "Vendor name", value: "Sunrise Packaging & Co." }, { label: "Amount", value: "1200.50" }, { label: "Phone", value: "4155550134" }, { label: "Vendor!D9", value: "net 30" }, { label: "Bank", value: "x" },
  ]);
  const vx = strFromU8(unzipSync(xo.bytes)["xl/worksheets/sheet1.xml"]);
  ok(/<c r="B1"[^>]*t="inlineStr"><is><t xml:space="preserve">Sunrise Packaging &amp; Co\.<\/t>/.test(vx), "the cell right of the label takes the text, escaped", vx.slice(0, 600));
  ok(/<c r="B3"[^>]*><v>1200\.50<\/v><\/c>/.test(vx), "a number goes in as a number");
  ok(/<c r="B4"[^>]*t="inlineStr"><is><t xml:space="preserve">4155550134<\/t>/.test(vx), "a phone number stays text");
  ok(/<row r="9"><c r="D9" t="inlineStr">/.test(vx), "a cell named outright, in a row that didn't exist, is added in order");
  eq(xo.missing.map(m => m.label), ["Bank"], "a label the sheet doesn't have is reported");
  // a workbook as Excel writes it: shared strings, a formula, and the order Excel calculates in
  const shared = zipSync({
    "[Content_Types].xml": strToU8(`<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/xl/calcChain.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.calcChain+xml"/></Types>`),
    "xl/workbook.xml": strToU8(`<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Payroll" sheetId="1" r:id="rId1"/></sheets></workbook>`),
    "xl/_rels/workbook.xml.rels": strToU8(`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId9" Type="calcChain" Target="calcChain.xml"/></Relationships>`),
    "xl/sharedStrings.xml": strToU8(`<sst><si><t>Employee</t></si><si><r><t>Hourly</t></r><r><t> rate:</t></r></si><si><t>Total</t></si></sst>`),
    "xl/calcChain.xml": strToU8(`<calcChain><c r="B3" i="1"/></calcChain>`),
    "xl/worksheets/sheet1.xml": strToU8(`<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" s="2"/></row><row r="2"><c r="A2" t="s"><v>1</v></c></row><row r="3"><c r="A3" t="s"><v>2</v></c><c r="B3"><f>B2*40</f><v>0</v></c></row></sheetData></worksheet>`),
  });
  const so = await fillDocument("payroll.xlsx", shared, [{ label: "Employee", value: "Ana Ruiz" }, { label: "Hourly rate", value: "22" }, { label: "Total", value: "999" }]);
  const files = unzipSync(so.bytes), px = strFromU8(files["xl/worksheets/sheet1.xml"]);
  ok(/<c r="B1" s="2" t="inlineStr"><is><t xml:space="preserve">Ana Ruiz<\/t>/.test(px), "a shared-string label is found, and the cell keeps its own style", px);
  ok(/<row r="2"><c r="A2" t="s"><v>1<\/v><\/c><c r="B2"><v>22<\/v><\/c><\/row>/.test(px), "a label split into rich-text runs still reads as one, and the new cell goes after it in its row");
  ok(/<f>B2\*40<\/f>/.test(px) && so.missing.some(m => m.label === "Total" && /formula/.test(m.why)), "a formula is never written over: it's reported", so.missing);
  ok(!files["xl/calcChain.xml"] && !/calcChain/.test(strFromU8(files["[Content_Types].xml"])) && !/calcChain/.test(strFromU8(files["xl/_rels/workbook.xml.rels"])), "the old order of calculation is dropped, so Excel recalculates");

  console.log("\n# PDF");
  const { PDFDocument, PDFName, PDFHexString } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([612, 792]);
  const form = pdf.getForm();
  const tf = form.createTextField("applicant.TenantName[0]"); tf.addToPage(page, { x: 50, y: 700, width: 300, height: 20 });
  tf.acroField.dict.set(PDFName.of("TU"), PDFHexString.fromText("Tenant name"));
  const zip = form.createTextField("Zip"); zip.setMaxLength(5); zip.addToPage(page, { x: 50, y: 660, width: 100, height: 20 });
  const cn = form.createTextField("ChineseName"); cn.addToPage(page, { x: 50, y: 620, width: 200, height: 20 });
  const pets = form.createCheckBox("Pets"); pets.addToPage(page, { x: 50, y: 580, width: 15, height: 15 });
  const st = form.createDropdown("State"); st.addOptions(["CA", "NY"]); st.addToPage(page, { x: 50, y: 540, width: 80, height: 20 });
  const bytes = await pdf.save();
  const ps = await spotsOf("lease-app.pdf", bytes);
  ok(ps.some(s => s.label === "Tenant name" && s.where === "applicant.TenantName[0]") && ps.some(s => s.label === "State" && s.options?.join() === "CA,NY") && ps.some(s => s.label === "Pets" && s.kind === "check"),
    "it lists the PDF's boxes by their tooltip or short name, with a list's choices", ps);
  const po = await fillDocument("lease-app.pdf", bytes, [
    { label: "Tenant name", value: "Moonleaf Tea LLC" }, { label: "pets", value: "yes" }, { label: "State", value: "ny" }, { label: "Zip", value: "123456" },
    { label: "ChineseName", value: "月叶茶" }, { label: "Fax", value: "n/a" },
  ]);
  const back = (await PDFDocument.load(po.bytes)).getForm();
  ok(back.getTextField("applicant.TenantName[0]").getText() === "Moonleaf Tea LLC", "a box found by its tooltip takes the value");
  ok(back.getCheckBox("Pets").isChecked() && back.getDropdown("State").getSelected().join() === "NY", "a yes ticks the box, a choice is matched to the list's own spelling");
  const why = Object.fromEntries(po.missing.map(m => [m.label, m.why]));
  ok(/holds 5 characters/.test(why.Zip ?? "") && /font has no letters/.test(why.ChineseName ?? "") && /no box/.test(why.Fax ?? ""), "too long, letters the font lacks, and no such box are each said, with why", po.missing);
  ok(back.getTextField("Zip").getText() === undefined, "and nothing is cut short to fit");
  const flat = await (async () => { const d = await PDFDocument.create(); d.addPage(); return d.save(); })();
  const fo = await fillDocument("scan.pdf", flat, [{ label: "Name", value: "x" }]);
  ok(fo.filled.length === 0 && /no boxes to type into/.test(fo.missing[0]?.why ?? ""), "a flat PDF is never typed over at a guessed spot: it is said", fo.missing);

  console.log("\n# Everything else");
  let threw = "";
  try { await fillDocument("menu.pages", new Uint8Array(4), []); } catch (e) { threw = (e as Error).message; }
  ok(/PDF forms, Word \(\.docx\) and Excel \(\.xlsx\)/.test(threw), "a kind it can't fill says which it can, and that she drafts the rest", threw);
  threw = "";
  try { await fillDocument("old.docx", new Uint8Array([1, 2, 3]), []); } catch (e) { threw = (e as Error).message; }
  ok(/isn't a Word file that opens/.test(threw), "a file that isn't what its name says is said plainly");
  eq([filledName("Lease Application.pdf"), filledName("vendor.xlsx", "Sunrise vendor form"), filledName("a.docx", "x/y:z")], ["Lease Application (filled).pdf", "Sunrise vendor form.xlsx", "x-y-z.docx"], "the copy's name: marked filled, never the original's, no path characters");

  console.log(fails ? `\n${fails} of ${n} failed` : `\nall ${n} passed`);
  process.exit(fails ? 1 : 0);
})();
