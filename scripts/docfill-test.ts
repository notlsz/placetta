// npm run test:docfill: Odelia fills the owner's own documents (src/docFill.ts): a Word lease form, an Excel vendor
// sheet, a PDF form with boxes, and a flat PDF she must not type over. Every value lands where its label is, or is
// reported with why; the original bytes are never changed; formatting around a filled blank is kept.

import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import { LOCKED_WHY, blindLabel, fillDocument, filledName, formOf, gridCopy, norm, numberedCopy, parseSpot, spotId, spotsOf } from "../src/docFill";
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

  console.log("\n# A PDF whose boxes say nothing (as on every IRS form), boxes that share a name, and a locked PDF");
  // an SS-4 in miniature: the label printed on the page, the box named f1_1; Part I and Part II each with a "Name"
  const irs = await PDFDocument.create();
  const p1 = irs.addPage([612, 792]), p2 = irs.addPage([612, 792]);
  const helv = await irs.embedFont((await import("pdf-lib")).StandardFonts.Helvetica);
  p1.drawText("1 Legal name of entity", { x: 50, y: 730, size: 9, font: helv });
  const iform = irs.getForm();
  const legal = iform.createTextField("topmostSubform[0].Page1[0].f1_1[0]"); legal.addToPage(p1, { x: 50, y: 700, width: 400, height: 18 });
  const llc = iform.createCheckBox("topmostSubform[0].Page1[0].c1_1[0]"); llc.addToPage(p1, { x: 50, y: 660, width: 10, height: 10 });
  const n1 = iform.createTextField("Part1.Name"); n1.addToPage(p1, { x: 50, y: 600, width: 200, height: 18 });
  const n2 = iform.createTextField("Part2.Name"); n2.addToPage(p2, { x: 50, y: 600, width: 200, height: 18 });
  const irsBytes = await irs.save();
  const is = await spotsOf("ss-4.pdf", irsBytes);
  ok(blindLabel("f1_1") && blindLabel("c1_12") && blindLabel("p1-t4") && blindLabel("Check Box20") && blindLabel("Text3") && blindLabel("undefined_2") && blindLabel("12") && blindLabel("[3]") && blindLabel("Group2"),
    "a form builder's codes and defaults read as saying nothing");
  ok(!blindLabel("Legal name") && !blindLabel("Tenant name") && !blindLabel("Zip") && !blindLabel("DBA") && !blindLabel("EIN") && !blindLabel("Date3_af_date"), "a word a person reads does not", is);
  eq(is.map(s => [s.label, s.where, s.page]), [["f1_1", "topmostSubform[0].Page1[0].f1_1[0]", 1], ["c1_1", "topmostSubform[0].Page1[0].c1_1[0]", 1], ["Name", "Part1.Name", 1], ["Name", "Part2.Name", 2]],
    "each box is listed with its id and its page");
  const nc = await numberedCopy(irsBytes, ["topmostSubform[0].Page1[0].f1_1[0]", "topmostSubform[0].Page1[0].c1_1[0]", "no.such.box", "Part2.Name"]);
  eq(nc.numbered, [{ n: 1, where: "topmostSubform[0].Page1[0].f1_1[0]", page: 1 }, { n: 2, where: "topmostSubform[0].Page1[0].c1_1[0]", page: 1 }, { n: 3, where: "Part2.Name", page: 2 }],
    "the copy for reading numbers each asked box in order, on its page, and skips one that isn't there");
  const ncDoc = await PDFDocument.load(nc.bytes);
  ok(ncDoc.getPages().every(pg => !pg.node.Annots()) && !ncDoc.catalog.get(PDFName.of("AcroForm")), "the boxes come off the copy, so nothing is drawn over the numbers");
  const { decodePDFRawStream, PDFArray, PDFRawStream } = await import("pdf-lib");
  // the words each page's content streams draw, decoded
  const drawn = ncDoc.getPages().map(pg => {
    const c = pg.node.get(PDFName.of("Contents")), refs = c instanceof PDFArray ? c.asArray() : [c];
    return refs.map(r => { const st = ncDoc.context.lookup(r as never); return st instanceof PDFRawStream ? strFromU8(decodePDFRawStream(st).decode()) : ""; }).join("\n");
  });
  // the tags as drawn ("B1" is <4231> in the font's encoding: B and a number, never a bare number a form's own line
  // numbers could be taken for), each in red, and each box's outline stroked in red
  ok(/<4231> Tj/.test(drawn[0]) && /<4232> Tj/.test(drawn[0]) && !/<4233> Tj/.test(drawn[0]) && /<4233> Tj/.test(drawn[1]) && !/<3[1-9]> Tj/.test(drawn.join("")) && /0\.86 0\.08 0\.08 RG[\s\S]*\bS\b/.test(drawn[0]) && /0\.86 0\.08 0\.08 rg/.test(drawn[1]),
    "each box is outlined and its number written on its own page", drawn.map(d => d.slice(-300)));
  eq(await PDFDocument.load(irsBytes).then(d => d.getForm().getFields().length), 4, "the original keeps its boxes");
  const two = await fillDocument("ss-4.pdf", irsBytes, [{ label: "Name", value: "Wei Chen" }]);
  ok(two.filled.length === 0 && /2 boxes go by that name \(on page 1, 2\)/.test(two.missing[0]?.why ?? ""), "a label two boxes share is never guessed between", two.missing);
  const byId = await fillDocument("ss-4.pdf", irsBytes, [{ label: "Legal name of entity", box: "topmostSubform[0].Page1[0].f1_1[0]", value: "Moonleaf Tea LLC" }, { label: "Name", box: "Part2.Name", value: "Wei Chen" }, { label: "Is this an LLC? Yes", box: "topmostSubform[0].Page1[0].c1_1[0]", value: "yes" }, { label: "Trade name", box: "Part9.Nope", value: "x" }]);
  const idBack = (await PDFDocument.load(byId.bytes)).getForm();
  ok(idBack.getTextField("topmostSubform[0].Page1[0].f1_1[0]").getText() === "Moonleaf Tea LLC" && idBack.getTextField("Part2.Name").getText() === "Wei Chen" && idBack.getTextField("Part1.Name").getText() === undefined && idBack.getCheckBox("topmostSubform[0].Page1[0].c1_1[0]").isChecked(),
    "by box id, each value lands in its box, whatever the label says");
  ok(/no box with the id Part9\.Nope/.test(byId.missing.find(m => m.label === "Trade name")?.why ?? ""), "an id that isn't on the form is said, never matched by its label instead", byId.missing);
  // locked: the trailer names an encryption dictionary, as a PDF its maker locked does
  const locked = await PDFDocument.load(irsBytes);
  locked.context.trailerInfo.Encrypt = locked.context.register(locked.context.obj({ Filter: "Standard", V: 2, R: 3, Length: 128, P: -44 }));
  const lockedBytes = await locked.save({ useObjectStreams: false });
  const lf = await formOf("locked.pdf", lockedBytes);
  ok(lf.locked === true && lf.spots.length === 0, "a locked PDF is read as locked, not as a scan, and none of its scrambled names are listed", lf);
  const lo = await fillDocument("locked.pdf", lockedBytes, [{ label: "Legal name", value: "x" }]);
  ok(lo.filled.length === 0 && lo.missing[0]?.why === LOCKED_WHY && lo.bytes === lockedBytes, "and it is never written: the reason is said and the bytes come back as they were", lo.missing);
  let lockedCopy = "";
  try { await numberedCopy(lockedBytes, ["Part1.Name"]); } catch (e) { lockedCopy = (e as Error).message; }
  ok(lockedCopy === "locked", "nor is a copy of it made for reading");

  console.log("\n# A PDF with no boxes (a print to PDF, a scan): written on the page at the spots read off a grid");
  eq([spotId({ page: 2, x: 72.4, y: 180.6, w: 240 }), spotId({ page: 1, x: 300, y: 200, w: 8, check: true })], ["@2:72,181,240", "@1:300,200,8,x"], "a spot travels as an id: page, x, y from the top, width, and x for a check box");
  eq([parseSpot("@2:72,181,240"), parseSpot("@1:300,200,8,x"), parseSpot("@1:a,2,3"), parseSpot("topmostSubform[0].f1_1[0]"), parseSpot("@1:-5,2,3")], [{ page: 2, x: 72, y: 181, w: 240 }, { page: 1, x: 300, y: 200, w: 8, check: true }, null, null, null], "and reads back; anything else is not a spot");
  const flatDoc = await PDFDocument.create();
  const fp1 = flatDoc.addPage([612, 792]), fp2 = flatDoc.addPage([612, 792]);
  fp2.setRotation((await import("pdf-lib")).degrees(90));
  fp1.drawText("Applicant name:", { x: 50, y: 692, size: 10, font: await flatDoc.embedFont((await import("pdf-lib")).StandardFonts.Helvetica) });
  fp1.drawLine({ start: { x: 150, y: 690 }, end: { x: 350, y: 690 }, thickness: 0.5 });
  const flatBytes = await flatDoc.save();
  const gc = await gridCopy(flatBytes);
  const gridDoc = await PDFDocument.load(gc.bytes);
  const pageText = (d: typeof gridDoc, k: number) => { const c = d.getPages()[k].node.get(PDFName.of("Contents")); return (c instanceof PDFArray ? c.asArray() : [c]).map(r => { const st = d.context.lookup(r as never); return st instanceof PDFRawStream ? strFromU8(decodePDFRawStream(st).decode()) : ""; }).join("\n"); };
  const g1 = pageText(gridDoc, 0);
  ok(gc.turned.join() === "2" && (g1.match(/\bTj\b/g) ?? []).length > 60 && /0\.2 0\.45 0\.85 rg/.test(g1) && !/0\.2 0\.45 0\.85/.test(pageText(gridDoc, 1)), "the grid copy numbers every 36 points over each page, and leaves a page turned sideways out", gc.turned);
  const fw = await fillDocument("landlord.pdf", flatBytes, [
    { label: "Applicant name", box: "@1:150,102,200", value: "Moonleaf Tea LLC" },
    { label: "Pets? Yes", box: "@1:300,200,8,x", value: "yes" }, { label: "Smoking? Yes", box: "@1:300,220,8,x", value: "no" },
    { label: "Business type", box: "@1:400,300,30", value: "Limited liability company" }, { label: "Owner (Chinese)", box: "@1:150,320,200", value: "月叶茶" },
    { label: "Page three line", box: "@3:100,100,100", value: "x" }, { label: "Turned page line", box: "@2:100,100,100", value: "x" }, { label: "Off the page", box: "@1:700,100,100", value: "x" },
    { label: "Anything else", value: "y" },
  ]);
  const fwText = pageText(await PDFDocument.load(fw.bytes), 0);
  const why2 = Object.fromEntries(fw.missing.map(m => [m.label, m.why]));
  ok(/1 0 0 1 151 692 Tm/.test(fwText) && fw.filled.some(f => f.label === "Applicant name" && f.where === "@1:150,102,200"), "a value is written on its line: its left end at x, 2 points above the line at y", fwText.slice(-400));
  ok(fw.filled.some(f => f.label === "Pets? Yes") && fw.filled.some(f => f.label === "Smoking? Yes") && (fwText.match(/<58> Tj/g) ?? []).length === 1, "a yes puts an X in its check box; a no leaves the box empty");
  ok(/doesn't fit the space/.test(why2["Business type"] ?? "") && /no letters for this value/.test(why2["Owner (Chinese)"] ?? "") && /no page 3/.test(why2["Page three line"] ?? "") && /turned sideways/.test(why2["Turned page line"] ?? "") && /off the page/.test(why2["Off the page"] ?? "") && /list it again to find where to write/.test(why2["Anything else"] ?? ""),
    "too long for its space, letters the font lacks, a page that isn't there, a page turned sideways, a spot off the page and a value with no spot are each said, with why", fw.missing);
  eq(await PDFDocument.load(flatBytes).then(d => d.getPageCount()), 2, "the original is untouched");

  console.log("\n# The 101 agency forms kept in public/forms, as they really are");
  // Dec 4: the tests above were forms this file builds, with boxes named for what they hold. The real ones aren't: a
  // quarter of their boxes are named f1_1, Check Box20 or undefined (every box on an IRS form), names repeat, and
  // some forms have hundreds of boxes. Every one is listed, numbered for reading, and filled by box id here.
  const { readdirSync, readFileSync } = await import("node:fs");
  const dir = `${process.cwd()}/public/forms/`;   // npm runs this from the repo's root
  const real = readdirSync(dir).filter(f => f.endsWith(".pdf")).sort();
  let boxes = 0, blind = 0, fillable = 0, flatForms = 0;
  const bad: string[] = [];
  for (const f of real) {
    const b = new Uint8Array(readFileSync(dir + f));
    const { spots, locked } = await formOf(f, b);
    if (locked) { bad.push(`${f}: read as locked`); continue; }
    if (!spots.length) {
      // a flat form: its grid copy is made, and a value written at a spot on its first page lands there
      flatForms++;
      const g = await gridCopy(b).catch(e => { bad.push(`${f}: no grid copy (${(e as Error).message})`); return null; });
      const w = await fillDocument(f, b, [{ label: "test", box: g?.turned.includes(1) ? "@2:72,72,200" : "@1:72,72,200", value: "7" }]);
      if (w.filled.length !== 1) bad.push(`${f}: nothing written on the page (${w.missing.map(m => m.why).join("; ")})`);
      continue;
    }
    fillable++; boxes += spots.length;
    const unnamed = spots.filter(s => blindLabel(s.label));
    blind += unnamed.length;
    if (spots.some(s => !s.where || !(s.page! >= 1))) bad.push(`${f}: a box without its id or page`);
    if (new Set(spots.map(s => s.where)).size !== spots.length) bad.push(`${f}: two boxes share an id`);
    if (unnamed.length) {
      const copy = await numberedCopy(b, unnamed.slice(0, 150).map(s => s.where)).catch(e => { bad.push(`${f}: no numbered copy (${(e as Error).message})`); return null; });
      if (copy && copy.numbered.length !== Math.min(150, unnamed.length)) bad.push(`${f}: numbered ${copy.numbered.length} of ${Math.min(150, unnamed.length)}`);
    }
    // three text boxes by id, each with one character (a box may hold just one), read back from the saved copy
    const three = spots.filter(s => s.kind === "box").slice(0, 3);
    if (three.length) {
      const out = await fillDocument(f, b, three.map((s, k) => ({ label: s.label, box: s.where, value: String(k + 1) })));
      const form2 = (await PDFDocument.load(out.bytes)).getForm();
      const wrong = three.filter((s, k) => form2.getTextField(s.where).getText() !== String(k + 1));
      if (out.filled.length !== three.length || wrong.length) bad.push(`${f}: filled ${out.filled.length} of ${three.length} by id (${out.missing.map(m => m.why).join("; ").slice(0, 120)})`);
    }
  }
  console.log(`  ${real.length} forms: ${fillable} with boxes (${boxes} boxes, ${blind} named by code alone, ${Math.round(100 * blind / Math.max(1, boxes))}%), ${flatForms} flat`);
  ok(real.length >= 100 && fillable >= 80 && flatForms >= 10 && !bad.length, "every real form lists each box with its own id and page, numbers its unnamed boxes for reading, and takes values by box id that read back; every flat one gets its grid copy and takes a value written on the page", bad);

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
