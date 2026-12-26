/* Fill the owner's own document (Dec 4, the founder: "make odelia capable of filling every type of document ... leases
   to government documents to salary documents ... pdf, excel, word document").

   The agencies' forms Placetta knows box by box are filled by src/forms/fill.ts. This is for everything else the owner
   brings: a landlord's lease application, a vendor's onboarding form, a bank's account form, an insurer's
   questionnaire, an HR packet, a spreadsheet template. Three kinds, each the way it is built:

     PDF    its own fillable boxes (AcroForm), each with its id (the box's full name, unique) and its page, matched by
            that id, else by the box's name or tooltip. A box whose own name says nothing ("f1_1", "Text3", "Check
            Box12": every box on an IRS form, a quarter of the boxes on the 101 agency forms kept here) has its label
            read off the page: numberedCopy outlines and numbers it on a copy for the model to read the printed words
            beside it (src/live.ts). A flat PDF (a scan, a print to PDF) has no boxes: it is said, never typed over at
            a guessed spot. A PDF its maker locked (encrypted) is said to be locked and never written: pdf-lib can't
            decrypt it, and a copy written over it reads as gibberish or not at all.
     Word   {{placeholders}}, [placeholders], «merge fields» and <<fields>>; a blank after a label
            ("Tenant name: ________"); an empty table cell beside a label; a content control named for the label; a
            ☐ in front of a label, ticked for a yes. Only the words that change are touched, so every other word keeps its
            font, size and underline.
     Excel  a cell named outright ("B4", "Sheet2!C7"), or the empty cell to the right of (else below) a cell whose text
            is the label. A formula is never written over.

   The original is never changed: the filled copy is new bytes. Every value is placed where its label is or reported
   as not found, with why: nothing is put anywhere by guess. */

import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";

/** box: a PDF box's id, as listed (Spot.where); it wins over the label, so two boxes with one name never mix up. */
export type FillIn = { label: string; value: string; box?: string };
/** page: a PDF box's page, from 1. */
export type Spot = { label: string; kind: "box" | "check" | "choice" | "placeholder" | "blank" | "cell" | "control"; where: string; options?: string[]; page?: number;
  /** a PDF box's own tooltip, where it sits ([left, bottom, right, top] in points) and how many characters it takes:
      what src/forms/meaning.ts reads a box Placetta has never mapped by */
  tip?: string; at?: [number, number, number, number]; max?: number };
export type FillOut = { bytes: Uint8Array; mime: string; filled: { label: string; where: string }[]; missing: { label: string; why: string }[] };

export const FILLABLE = /\.(pdf|docx|xlsx)$/i;
export const MIME: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

/** Words compared as people read them: case, spacing, punctuation and a trailing colon don't count. */
export const norm = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[\s_:：*.,，。;；\-–—()（）[\]{}<>«»"'“”‘’/\\|]+/g, " ").trim();
const YES = /^(y|yes|true|x|✓|✔|☑|☒|checked|on|1|是|对|勾选)$/i;
const NO = /^(n|no|false|unchecked|off|0|否|不)$/i;

const ext = (name: string) => (name.split(".").pop() ?? "").toLowerCase();

/** What the document has to fill, for Odelia to choose from before she writes anything. */
export async function spotsOf(name: string, bytes: Uint8Array): Promise<Spot[]> {
  return (await formOf(name, bytes)).spots;
}

/** The same, and whether the PDF is locked by its maker (then there is nothing it can safely say it has). */
export async function formOf(name: string, bytes: Uint8Array): Promise<{ spots: Spot[]; locked?: true }> {
  const e = ext(name);
  if (e === "pdf") return pdfSpots(bytes);
  if (e === "docx") return { spots: docxSpots(bytes) };
  if (e === "xlsx") return { spots: xlsxSpots(bytes) };
  throw new Error(`.${e || "?"} files can't be filled in place. Odelia fills PDF forms, Word (.docx) and Excel (.xlsx) files; for anything else she drafts a new document.`);
}

/** A PDF its maker locked: why it isn't written. */
export const LOCKED_WHY = "this PDF is locked by whoever made it, and writing into it would break the file; it can be typed into by hand in a PDF reader, or an unlocked copy or the agency's online form can be filled";

/** A box's own name that says nothing to a person: a form builder's code (f1_1, c1_2, p1-t4), a bare number, a single
 *  letter, or a default ("Text3", "Check Box12", "undefined"). */
const BLIND = /^(?:[a-z]{1,2}\d+[_-][a-z]?\d+|p\d+-[a-z]\d+|\d+|\[\d+\]|[a-z]|undefined(?:[ _]\d+)?|(?:text|text ?field|text ?box|field|fill|check ?box|checkbox|radio ?button|radio|group|button|dropdown|combo ?box|list ?box|untitled|topmostsubform)[ _-]?\d*)$/i;
export const blindLabel = (label: string) => BLIND.test(label.trim());

/** The document with each value where its label is. */
export async function fillDocument(name: string, bytes: Uint8Array, fields: FillIn[]): Promise<FillOut> {
  const e = ext(name);
  const clean = fields.map(f => ({ label: String(f.label ?? "").trim(), value: String(f.value ?? ""), ...(f.box ? { box: String(f.box) } : {}) })).filter(f => f.label || f.box)
    .map(f => ({ ...f, label: f.label || f.box! }));
  if (e === "pdf") return fillPdf(bytes, clean);
  if (e === "docx") return fillDocx(bytes, clean);
  if (e === "xlsx") return fillXlsx(bytes, clean);
  throw new Error(`.${e || "?"} files can't be filled in place. Odelia fills PDF forms, Word (.docx) and Excel (.xlsx) files; for anything else she drafts a new document.`);
}

/* ------------------------------------------------------------------ PDF */

async function pdfForm(bytes: Uint8Array) {
  const lib = await import("pdf-lib");
  const doc = await lib.PDFDocument.load(bytes, { ignoreEncryption: true });
  // locked (encrypted): its box names are ciphertext and anything written into it is unreadable, so nothing is read
  if (doc.isEncrypted) return { lib, doc, form: null, fields: [], locked: true as const };
  const form = doc.getForm();
  const tip = (f: { acroField: { dict: { lookup: (k: unknown) => unknown } } }) => {
    try { const t = f.acroField.dict.lookup(lib.PDFName.of("TU")) as { decodeText?: () => string } | undefined; return t?.decodeText?.() ?? ""; } catch { return ""; }
  };
  // which page each box is on: the page whose annotations hold its widget, else the page the widget names (P)
  const pages = doc.getPages();
  const onPage = new Map<string, number>();
  pages.forEach((p, k) => { const a = p.node.Annots(); for (let j = 0; a && j < a.size(); j++) { const r = a.get(j); if (r instanceof lib.PDFRef) onPage.set(r.toString(), k); } });
  const pageOf = (w: import("pdf-lib").PDFWidgetAnnotation) => {
    const ref = doc.context.getObjectRef(w.dict), k = ref ? onPage.get(ref.toString()) : undefined;
    if (k !== undefined) return k;
    const P = w.P();
    return P ? pages.findIndex(p => p.ref === P) : -1;
  };
  const fields = form.getFields().map(f => {
    const kind: Spot["kind"] = f instanceof lib.PDFCheckBox ? "check" : f instanceof lib.PDFDropdown || f instanceof lib.PDFOptionList || f instanceof lib.PDFRadioGroup ? "choice" : f instanceof lib.PDFTextField ? "box" : "control";
    const options = f instanceof lib.PDFDropdown || f instanceof lib.PDFOptionList || f instanceof lib.PDFRadioGroup ? f.getOptions() : undefined;
    const widgets = f.acroField.getWidgets().map(w => ({ w, page: pageOf(w) }));
    return { f, name: f.getName(), tip: tip(f as unknown as { acroField: { dict: { lookup: (k: unknown) => unknown } } }), kind, options, widgets, page: widgets.find(x => x.page >= 0)?.page ?? -1 };
  })
    // a box on no page is left over from the form's making (six on Southern Nevada's plan review): nobody sees it, and
    // nothing written into it would show
    .filter(x => x.page >= 0);
  return { lib, doc, form, fields, locked: undefined };
}

async function pdfSpots(bytes: Uint8Array): Promise<{ spots: Spot[]; locked?: true }> {
  const { lib, fields, locked } = await pdfForm(bytes);
  if (locked) return { spots: [], locked };
  return { spots: fields.filter(x => x.kind !== "control").map(x => {
    const r = x.widgets.find(w => w.page >= 0)?.w.getRectangle();
    const max = x.f instanceof (lib as typeof import("pdf-lib")).PDFTextField ? x.f.getMaxLength() : undefined;
    return { label: x.tip || shortName(x.name), kind: x.kind, where: x.name, ...(x.options ? { options: x.options } : {}), ...(x.page >= 0 ? { page: x.page + 1 } : {}),
      ...(x.tip ? { tip: x.tip } : {}), ...(r ? { at: [r.x, r.y, r.x + r.width, r.y + r.height] as [number, number, number, number] } : {}), ...(max ? { max } : {}) };
  }) };
}
/** "topmostSubform[0].Page1[0].TenantName[0]" reads as "TenantName" */
const shortName = (n: string) => n.split(".").pop()!.replace(/\[\d+\]$/, "");

/** A copy of the form for reading only: each of these boxes (by id) outlined in red with its number, 1 on, at its top
 *  left, and the boxes themselves taken off the page (a box is drawn above the page and would hide its number). A model
 *  reads the printed words beside each number; numbered says which number is which box. */
export async function numberedCopy(bytes: Uint8Array, ids: string[]): Promise<{ bytes: Uint8Array; numbered: { n: number; where: string; page: number }[] }> {
  const { lib, doc, form, fields, locked } = await pdfForm(bytes);
  if (locked || !form) throw new Error("locked");
  const pages = doc.getPages();
  const font = await doc.embedFont(lib.StandardFonts.HelveticaBold);
  const red = lib.rgb(0.86, 0.08, 0.08), white = lib.rgb(1, 1, 1);
  const numbered: { n: number; where: string; page: number }[] = [];
  for (const id of ids) {
    const x = fields.find(b => b.name === id);
    if (!x || x.page < 0) continue;
    // the tag is B and a number, inside the box and level with its middle: a bare number at a box's top left sat where a
    // form prints its own line numbers, and the production model read box 2 as line 2 (Dec 4, the probe on an SS-4)
    const n = numbered.length + 1, label = `B${n}`;
    for (const { w, page } of x.widgets) {
      if (page < 0) continue;
      const r = w.getRectangle(), p = pages[page];
      // the outline is faint: a box's own label is often printed inside its top edge, and a solid line would strike it out
      p.drawRectangle({ x: r.x, y: r.y, width: r.width, height: r.height, borderColor: red, borderWidth: 0.6, borderOpacity: 0.4 });
      // a check box is too small to hold its tag, and its own words sit beside it, left or right: its tag goes above it
      const small = r.width < 24;
      const size = small ? 5 : Math.max(5, Math.min(7.5, r.height * 0.7)), tw = font.widthOfTextAtSize(label, size);
      const tx = small ? r.x + r.width / 2 - (tw + 3) / 2 : r.x + 1, ty = small ? r.y + r.height + 0.5 : r.y + (r.height - size) / 2 - 1;
      p.drawRectangle({ x: tx, y: ty, width: tw + 3, height: size + 2, color: white, borderColor: red, borderWidth: 0.5 });
      p.drawText(label, { x: tx + 1.5, y: ty + 1.6, size, font, color: red });
    }
    numbered.push({ n, where: id, page: x.page + 1 });
  }
  for (const p of pages) p.node.delete(lib.PDFName.of("Annots"));
  doc.catalog.delete(lib.PDFName.of("AcroForm"));
  return { bytes: await doc.save({ updateFieldAppearances: false }), numbered };
}

/* ------------------------------------------------------------------ a PDF with no boxes: writing on the page

   A print-to-PDF form or a scan has nowhere to type, so the places to write are found on the page itself (Dec 4, the
   founder: "make each possible"). As Claude's PDF skill does for a form without fields, a model looks at the pages and
   says where each blank is; here it reads the spot off a grid drawn over a copy (gridCopy), in points from the page's
   top-left corner. Each value is then written at its spot in the page's own coordinates (writeOnPage), and the filled
   copy goes back to the model once to check every value sits on its blank (src/live.ts). A spot travels as an id:
   "@2:72,180,240" is page 2, x 72, y 180 from the top, 240 wide; ",x" at the end marks a check box (x and y its
   middle). */

export type PageSpot = { page: number; x: number; y: number; w: number; check?: boolean };
export const spotId = (s: PageSpot) => `@${s.page}:${Math.round(s.x)},${Math.round(s.y)},${Math.max(1, Math.round(s.w))}${s.check ? ",x" : ""}`;
export function parseSpot(id: string): PageSpot | null {
  const m = /^@(\d{1,4}):(\d{1,5}),(\d{1,5}),(\d{1,5})(,x)?$/.exec(id.trim());
  return m ? { page: +m[1], x: +m[2], y: +m[3], w: +m[4], ...(m[5] ? { check: true } : {}) } : null;
}

/** A copy for reading only: a grid over every page, light lines every 18 points and darker ones every 72, numbered every
 *  36 points from the top-left corner along all four edges and across the middle, so a spot can be read off it. A page
 *  turned sideways (Rotate) is left without a grid and named, since its numbers would run the wrong way. */
export async function gridCopy(bytes: Uint8Array): Promise<{ bytes: Uint8Array; turned: number[]; pages: number }> {
  const lib = await import("pdf-lib");
  const doc = await lib.PDFDocument.load(bytes, { ignoreEncryption: true });
  if (doc.isEncrypted) throw new Error("locked");
  const font = await doc.embedFont(lib.StandardFonts.Helvetica);
  const minor = lib.rgb(0.55, 0.75, 0.95), major = lib.rgb(0.2, 0.45, 0.85), white = lib.rgb(1, 1, 1);
  const turned: number[] = [];
  doc.getPages().forEach((p, k) => {
    if (p.getRotation().angle % 360) { turned.push(k + 1); return; }
    const mb = p.getMediaBox(), top = mb.y + mb.height;
    for (let x = 0; x <= mb.width; x += 18) p.drawLine({ start: { x: mb.x + x, y: mb.y }, end: { x: mb.x + x, y: top }, thickness: x % 72 ? 0.2 : 0.4, color: x % 72 ? minor : major, opacity: x % 72 ? 0.5 : 0.6 });
    for (let y = 0; y <= mb.height; y += 18) p.drawLine({ start: { x: mb.x, y: top - y }, end: { x: mb.x + mb.width, y: top - y }, thickness: y % 72 ? 0.2 : 0.4, color: y % 72 ? minor : major, opacity: y % 72 ? 0.5 : 0.6 });
    const tag = (t: string, x: number, y: number) => {
      const w = font.widthOfTextAtSize(t, 5.5);
      p.drawRectangle({ x: x - 0.5, y: y - 1.2, width: w + 1, height: 6.6, color: white, opacity: 0.85 });
      p.drawText(t, { x, y, size: 5.5, font, color: major });
    };
    // x along the top, the bottom and across the middle; y down the left, the right and two lines inside
    for (let x = 36; x < mb.width - 8; x += 36) for (const y of [top - 7, mb.y + 2, top - Math.round(mb.height / 2 / 36) * 36 - 7]) tag(String(x), mb.x + x - font.widthOfTextAtSize(String(x), 5.5) / 2, y);
    for (let y = 36; y < mb.height - 8; y += 36) for (const x of [mb.x + 1, mb.x + mb.width - 12, mb.x + 216 + 1, mb.x + 432 + 1]) if (x < mb.x + mb.width - 8) tag(String(y), x, top - y - 2);
  });
  return { bytes: await doc.save(), turned, pages: doc.getPageCount() };
}

/** Each value written at its spot, in the page's own coordinates: on the line, 2 points above it, at 10 points and smaller
 *  to fit the space (down to 6); a check box gets an X at its middle. What doesn't fit, or has letters the font lacks,
 *  comes back with why. */
async function writeOnPage(doc: import("pdf-lib").PDFDocument, lib: typeof import("pdf-lib"), items: { f: FillIn; s: PageSpot }[]): Promise<{ filled: FillOut["filled"]; missing: FillOut["missing"] }> {
  const filled: FillOut["filled"] = [], missing: FillOut["missing"] = [];
  if (!items.length) return { filled, missing };
  const font = await doc.embedFont(lib.StandardFonts.Helvetica), pages = doc.getPages(), ink = lib.rgb(0, 0, 0);
  for (const { f, s } of items) {
    const p = pages[s.page - 1];
    if (!p) { missing.push({ label: f.label, why: `the form has no page ${s.page}` }); continue; }
    if (p.getRotation().angle % 360) { missing.push({ label: f.label, why: "it is on a page turned sideways; type it by hand" }); continue; }
    const mb = p.getMediaBox();
    if (s.x < 0 || s.x > mb.width || s.y < 0 || s.y > mb.height) { missing.push({ label: f.label, why: "that spot is off the page" }); continue; }
    const x = mb.x + s.x, base = mb.y + mb.height - s.y;
    const value = f.value.replace(/\s+/g, " ").trim();
    try {
      if (s.check) {
        if (NO.test(value) || !value) { filled.push({ label: f.label, where: spotId(s) }); continue; }   // a no leaves the box empty
        if (!YES.test(value)) { missing.push({ label: f.label, why: `a check box takes yes or no, not "${f.value}"` }); continue; }
        const w = font.widthOfTextAtSize("X", 9);
        p.drawText("X", { x: x - w / 2, y: base - 3.2, size: 9, font, color: ink });
      } else {
        if (!value) { filled.push({ label: f.label, where: spotId(s) }); continue; }
        font.encodeText(value);   // throws for letters Helvetica lacks (Chinese, for one)
        let size = 10;
        while (size > 6 && font.widthOfTextAtSize(value, size) > s.w - 2) size -= 0.5;
        if (font.widthOfTextAtSize(value, size) > s.w - 2) { missing.push({ label: f.label, why: `it doesn't fit the space on the page (${Math.round(s.w)} points wide); shorten it or write it by hand` }); continue; }
        p.drawText(value, { x: x + 1, y: base + 2, size, font, color: ink });
      }
      filled.push({ label: f.label, where: spotId(s) });
    } catch (e) {
      missing.push({ label: f.label, why: /encode|WinAnsi|cannot/i.test(String((e as Error).message)) ? "the page's font has no letters for this value; type it by hand" : `it couldn't be written: ${String((e as Error).message).slice(0, 80)}` });
    }
  }
  return { filled, missing };
}

async function fillPdf(bytes: Uint8Array, fields: FillIn[]): Promise<FillOut> {
  const { lib, doc, form, fields: boxes, locked } = await pdfForm(bytes);
  const filled: FillOut["filled"] = [], missing: FillOut["missing"] = [];
  if (locked || !form) return { bytes, mime: MIME.pdf, filled, missing: fields.map(f => ({ label: f.label, why: LOCKED_WHY })) };
  // a spot on the page ("@2:72,180,240") is written there; everything else goes to the form's own boxes
  const onPage = fields.map(f => ({ f, s: f.box ? parseSpot(f.box) : null })).filter((x): x is { f: FillIn; s: PageSpot } => !!x.s);
  const page = await writeOnPage(doc, lib, onPage);
  filled.push(...page.filled); missing.push(...page.missing);
  fields = fields.filter(f => !onPage.some(x => x.f === f));
  if (!boxes.length) {
    missing.push(...fields.map(f => ({ label: f.label, why: "this PDF has no boxes to type into: list it again to find where to write on the page, and give each value its spot" })));
    return { bytes: filled.length ? await doc.save() : bytes, mime: MIME.pdf, filled, missing };
  }
  const font = await doc.embedFont(lib.StandardFonts.Helvetica);
  for (const f of fields) {
    const want = norm(f.label);
    // a box's id wins; a label that names two boxes is never guessed between
    const byId = f.box ? boxes.find(b => b.name === f.box) : undefined;
    if (f.box && !byId) { missing.push({ label: f.label, why: `no box with the id ${f.box}` }); continue; }
    const named = byId ? [byId] : boxes.filter(b => b.name === f.label);
    const like = named.length ? named : boxes.filter(b => norm(b.tip) === want || norm(shortName(b.name)) === want || norm(b.name) === want);
    if (like.length > 1) { missing.push({ label: f.label, why: `${like.length} boxes go by that name (on page ${[...new Set(like.map(b => b.page + 1))].join(", ")}); give the box id from the list` }); continue; }
    const box = like[0];
    if (!box) { missing.push({ label: f.label, why: "no box with that name or tooltip" }); continue; }
    try {
      if (box.f instanceof lib.PDFCheckBox) {
        if (YES.test(f.value.trim())) box.f.check(); else if (NO.test(f.value.trim()) || !f.value.trim()) box.f.uncheck();
        else { missing.push({ label: f.label, why: `a check box takes yes or no, not "${f.value}"` }); continue; }
      } else if (box.f instanceof lib.PDFDropdown || box.f instanceof lib.PDFOptionList || box.f instanceof lib.PDFRadioGroup) {
        const opt = (box.options ?? []).find(o => norm(o) === norm(f.value));
        if (!opt) { missing.push({ label: f.label, why: `"${f.value}" isn't one of its choices: ${(box.options ?? []).join(", ")}` }); continue; }
        box.f.select(opt);
        if (!(box.f instanceof lib.PDFRadioGroup)) try { box.f.updateAppearances(font); } catch { /* the viewer draws it (NeedAppearances below) */ }
      } else if (box.f instanceof lib.PDFTextField) {
        const max = box.f.getMaxLength();
        if (max !== undefined && f.value.length > max) { missing.push({ label: f.label, why: `the box holds ${max} characters` }); continue; }
        const was = box.f.getText();
        box.f.setText(f.value);
        try { box.f.updateAppearances(font); } catch (e) { box.f.setText(was); throw e; }
      } else { missing.push({ label: f.label, why: "a kind of box Odelia doesn't write" }); continue; }
      filled.push({ label: f.label, where: box.name });
    } catch (e) {
      // the PDF's own font has no letters for this value (Chinese in a Helvetica box, for one)
      missing.push({ label: f.label, why: /encode|WinAnsi/i.test(String((e as Error).message)) ? "the form's font has no letters for this value; type it by hand" : `the box refused it: ${String((e as Error).message).slice(0, 80)}` });
    }
  }
  // each box was drawn as it was filled; the rest keep the look they came with, and a viewer redraws any it must
  try { form.acroForm.dict.set(lib.PDFName.of("NeedAppearances"), lib.PDFBool.True); } catch { /* no form dictionary to mark */ }
  return { bytes: await doc.save({ updateFieldAppearances: false }), mime: MIME.pdf, filled, missing };
}

/* ------------------------------------------------------------------ shared XML */

const unesc = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, "&");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ------------------------------------------------------------------ Word */

const PLACEHOLDER = /\{\{\s*([^{}]{1,80}?)\s*\}\}|«\s*([^«»]{1,80}?)\s*»|<<\s*([^<>]{1,80}?)\s*>>|\[\s*([^[\]]{1,80}?)\s*\]|\{\s*([^{}]{1,80}?)\s*\}/g;
const DOC_PARTS = /^word\/(document|header\d*|footer\d*|footnotes|endnotes)\.xml$/;

type Run = { open: string; text: string; at: number };
/** A paragraph's text pieces (each w:t), in order, and their concatenation. */
function piecesOf(p: string) {
  const runs: Run[] = [];
  const re = /(<w:t(?:\s[^>]*)?>)([\s\S]*?)<\/w:t>|<w:t(?:\s[^>]*)?\/>/g;
  let m: RegExpExecArray | null, at = 0;
  while ((m = re.exec(p))) { const text = m[1] ? unesc(m[2]) : ""; runs.push({ open: m[1] ?? "<w:t>", text, at }); at += text.length; }
  return { runs, text: runs.map(r => r.text).join("") };
}
/** Replace [start, end) of a paragraph's text with value, touching only the pieces that hold it. */
function splice(runs: Run[], start: number, end: number, value: string) {
  const first = runs.findIndex(r => start < r.at + r.text.length || (start === r.at && r.text.length === 0 && start === end));
  if (first < 0) return;
  let last = first;
  while (last < runs.length - 1 && runs[last].at + runs[last].text.length < end) last++;
  const a = runs[first], b = runs[last];
  if (a === b) a.text = a.text.slice(0, start - a.at) + value + a.text.slice(end - a.at);
  else {
    const tail = b.text.slice(end - b.at);
    a.text = a.text.slice(0, start - a.at) + value;
    for (let k = first + 1; k < last; k++) runs[k].text = "";
    b.text = tail;
  }
  let at = 0; for (const r of runs) { r.at = at; at += r.text.length; }
}
function writeBack(p: string, runs: Run[]) {
  let k = 0;
  return p.replace(/(<w:t(?:\s[^>]*)?>)([\s\S]*?)<\/w:t>|<w:t(?:\s[^>]*)?\/>/g, () => {
    const r = runs[k++];
    return `<w:t xml:space="preserve">${esc(r?.text ?? "")}</w:t>`;
  });
}
const paragraphs = /<w:p(?:\s[^>]*)?>[\s\S]*?<\/w:p>/g;
const safeParagraph = (p: string) => !/<w:txbxContent|<w:p[\s>][\s\S]*<w:p[\s>]/.test(p.slice(4));

function docxParts(bytes: Uint8Array) {
  let files: Record<string, Uint8Array>;
  try { files = unzipSync(bytes); } catch { throw new Error("This isn't a Word file that opens (it may be an old .doc saved as .docx). Save it as .docx and upload it again."); }
  const parts = Object.keys(files).filter(p => DOC_PARTS.test(p));
  if (!parts.includes("word/document.xml")) throw new Error("This Word file has no document inside.");
  return { files, parts };
}

function docxSpots(bytes: Uint8Array): Spot[] {
  const { files, parts } = docxParts(bytes);
  const out: Spot[] = [], seen = new Set<string>();
  const add = (s: Spot) => { const k = s.kind + "|" + norm(s.label); if (!seen.has(k) && s.label.trim()) { seen.add(k); out.push(s); } };
  for (const part of parts) {
    const xml = strFromU8(files[part]);
    for (const m of xml.matchAll(/<w:sdt>[\s\S]*?<\/w:sdt>/g)) {
      const name = /<w:alias w:val="([^"]*)"/.exec(m[0])?.[1] ?? /<w:tag w:val="([^"]*)"/.exec(m[0])?.[1];
      if (name) add({ label: unesc(name), kind: "control", where: part });
    }
    for (const p of xml.match(paragraphs) ?? []) {
      const { text } = piecesOf(p);
      for (const m of text.matchAll(PLACEHOLDER)) { const l = (m[1] ?? m[2] ?? m[3] ?? m[4] ?? m[5] ?? "").trim(); if (l && !/^\d+$/.test(l) && l.length <= 60) add({ label: l, kind: "placeholder", where: part }); }
      for (const m of text.matchAll(/([^_.…:：\n]{2,60}?)\s*[:：]?\s*(?:_{3,}|\.{5,}|…{2,})/g)) add({ label: m[1].trim(), kind: "blank", where: part });
    }
    for (const row of xml.match(/<w:tr[\s>][\s\S]*?<\/w:tr>/g) ?? []) {
      const cells = row.match(/<w:tc[\s>][\s\S]*?<\/w:tc>/g) ?? [];
      cells.forEach((c, i) => {
        const t = piecesOf(c).text.trim(), next = cells[i + 1];
        if (t && t.length <= 60 && next && !piecesOf(next).text.replace(/[_\s]/g, "")) add({ label: t.replace(/[:：]\s*$/, ""), kind: "blank", where: part + " (table)" });
      });
    }
  }
  return out.slice(0, 200);
}

function fillDocx(bytes: Uint8Array, fields: FillIn[]): FillOut {
  const { files, parts } = docxParts(bytes);
  const want = new Map(fields.map(f => [norm(f.label), f]));
  const done = new Map<string, string>();
  const tick = (f: FillIn, where: string) => { if (!done.has(f.label)) done.set(f.label, where); };
  for (const part of parts) {
    let xml = strFromU8(files[part]);
    // content controls named for the label
    xml = xml.replace(/<w:sdt>[\s\S]*?<\/w:sdt>/g, sdt => {
      const name = /<w:alias w:val="([^"]*)"/.exec(sdt)?.[1] ?? /<w:tag w:val="([^"]*)"/.exec(sdt)?.[1];
      const f = name ? want.get(norm(unesc(name))) : undefined;
      if (!f) return sdt;
      tick(f, part);
      return sdt.replace(/<w:showingPlcHdr\/>/g, "").replace(/<w:sdtContent>([\s\S]*?)<\/w:sdtContent>/, (_, inner: string) => {
        let first = true;
        return `<w:sdtContent>${inner.replace(/(<w:t(?:\s[^>]*)?>)([\s\S]*?)<\/w:t>/g, () => { const v = first ? esc(f.value) : ""; first = false; return `<w:t xml:space="preserve">${v}</w:t>`; })}</w:sdtContent>`;
      });
    });
    // empty table cells beside a label
    xml = xml.replace(/<w:tr[\s>][\s\S]*?<\/w:tr>/g, row => {
      const cells = row.match(/<w:tc[\s>][\s\S]*?<\/w:tc>/g) ?? [];
      let changed = false;
      for (let i = 0; i < cells.length - 1; i++) {
        const f = want.get(norm(piecesOf(cells[i]).text));
        if (!f || done.has(f.label) || piecesOf(cells[i + 1]).text.replace(/[_\s]/g, "")) continue;
        const target = cells[i + 1];
        const filledCell = /<w:t(?:\s[^>]*)?>/.test(target)
          ? (() => { let first = true; return target.replace(/(<w:t(?:\s[^>]*)?>)([\s\S]*?)<\/w:t>/g, () => { const v = first ? esc(f.value) : ""; first = false; return `<w:t xml:space="preserve">${v}</w:t>`; }); })()
          : /<w:p\/>/.test(target) && !/<\/w:p>/.test(target)
            ? target.replace(/<w:p\/>/, `<w:p><w:r><w:t xml:space="preserve">${esc(f.value)}</w:t></w:r></w:p>`)
            : target.replace(/<\/w:p>/, `<w:r><w:t xml:space="preserve">${esc(f.value)}</w:t></w:r></w:p>`);
        cells[i + 1] = filledCell; changed = true; tick(f, part + " (table)");
      }
      if (!changed) return row;
      let k = 0;
      return row.replace(/<w:tc[\s>][\s\S]*?<\/w:tc>/g, () => cells[k++]);
    });
    // placeholders, blanks after a label, and ☐ in front of a label, paragraph by paragraph
    xml = xml.replace(paragraphs, p => {
      if (!safeParagraph(p)) return p;
      const { runs, text } = piecesOf(p);
      if (!text) return p;
      const edits: { start: number; end: number; value: string }[] = [];
      for (const m of text.matchAll(PLACEHOLDER)) {
        const f = want.get(norm(m[1] ?? m[2] ?? m[3] ?? m[4] ?? m[5] ?? ""));
        if (f) { edits.push({ start: m.index!, end: m.index! + m[0].length, value: f.value }); tick(f, part); }
      }
      for (const [k, f] of want) {
        if (!k) continue;
        // the label as written (any case, spaces and a colon), then the blank after it
        const label = f.label.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s*");
        const re = new RegExp(`(${label})\\s*[:：]?\\s*(_{3,}|\\.{5,}|…{2,})`, "iu");
        const m = re.exec(text);
        if (m && !edits.some(e => e.start < m.index + m[0].length && m.index < e.end)) {
          const at = m.index + m[0].length - m[2].length;
          edits.push({ start: at, end: at + m[2].length, value: f.value }); tick(f, part);
        }
        const box = new RegExp(`[☐□]\\s*(${label})`, "iu").exec(text);
        // a yes ticks it; a no is answered by leaving it as it is
        if (box && YES.test(f.value.trim())) { edits.push({ start: box.index, end: box.index + 1, value: "☒" }); tick(f, part); }
        else if (box && (NO.test(f.value.trim()) || !f.value.trim())) tick(f, part);
      }
      if (!edits.length) return p;
      for (const e of edits.sort((x, y) => y.start - x.start)) splice(runs, e.start, e.end, e.value);
      return writeBack(p, runs);
    });
    files[part] = strToU8(xml);
  }
  const filled = [...done].map(([label, where]) => ({ label, where }));
  const missing = fields.filter(f => !done.has(f.label)).map(f => ({ label: f.label, why: "no placeholder, blank, table cell or content control with that label" }));
  return { bytes: zipSync(files, { level: 6 }), mime: MIME.docx, filled, missing };
}

/* ------------------------------------------------------------------ Excel */

const colNum = (c: string) => [...c].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
const colName = (n: number) => { let s = ""; for (; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
const REF = /^(?:'?([^!']+)'?!)?\$?([A-Z]{1,3})\$?(\d{1,7})$/i;

type Sheet = { name: string; path: string };
function xlsxParts(bytes: Uint8Array) {
  let files: Record<string, Uint8Array>;
  try { files = unzipSync(bytes); } catch { throw new Error("This isn't an Excel file that opens (an old .xls?). Save it as .xlsx and upload it again."); }
  const wb = files["xl/workbook.xml"] ? strFromU8(files["xl/workbook.xml"]) : "";
  const rels = files["xl/_rels/workbook.xml.rels"] ? strFromU8(files["xl/_rels/workbook.xml.rels"]) : "";
  const target = new Map([...rels.matchAll(/<Relationship\b[^>]*\bId="([^"]+)"[^>]*\bTarget="([^"]+)"/g)].map(m => [m[1], m[2]]));
  const sheets: Sheet[] = [...wb.matchAll(/<sheet\b[^>]*\bname="([^"]*)"[^>]*\br:id="([^"]+)"/g)].map(m => {
    const t = target.get(m[2]) ?? "";
    return { name: unesc(m[1]), path: t.startsWith("/") ? t.slice(1) : "xl/" + t.replace(/^\.\//, "") };
  }).filter(s => files[s.path]);
  if (!sheets.length) throw new Error("This Excel file has no sheets inside.");
  const shared = files["xl/sharedStrings.xml"] ? [...strFromU8(files["xl/sharedStrings.xml"]).matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => [...m[1].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(t => unesc(t[1])).join("")) : [];
  return { files, sheets, shared };
}
type Cell = { ref: string; col: number; row: number; text: string; formula: boolean; xml: string };
function cellsOf(xml: string, shared: string[]): Cell[] {
  return [...xml.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)].map(m => {
    const ref = /\br="([A-Z]+)(\d+)"/.exec(m[1]);
    if (!ref) return null;
    const t = /\bt="([^"]+)"/.exec(m[1])?.[1], body = m[2] ?? "";
    const v = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1];
    const text = t === "s" ? shared[Number(v)] ?? "" : t === "inlineStr" ? [...body.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(x => unesc(x[1])).join("") : v != null ? unesc(v) : "";
    return { ref: ref[1] + ref[2], col: colNum(ref[1]), row: Number(ref[2]), text, formula: /<f[\s>/]/.test(body), xml: m[0] };
  }).filter((c): c is Cell => !!c);
}

function xlsxSpots(bytes: Uint8Array): Spot[] {
  const { files, sheets, shared } = xlsxParts(bytes);
  const out: Spot[] = [];
  for (const s of sheets) {
    const cells = cellsOf(strFromU8(files[s.path]), shared);
    const at = new Map(cells.map(c => [c.ref, c]));
    for (const c of cells) {
      if (!c.text.trim() || c.text.length > 60 || /^[\d.,\s$%-]+$/.test(c.text)) continue;
      const right = at.get(colName(c.col + 1) + c.row), below = at.get(colName(c.col) + (c.row + 1));
      const empty = (x?: Cell) => !x || (!x.text.trim() && !x.formula);
      if (empty(right)) out.push({ label: c.text.trim().replace(/[:：]\s*$/, ""), kind: "cell", where: `${s.name}!${colName(c.col + 1)}${c.row}` });
      else if (empty(below) && c.row === 1) out.push({ label: c.text.trim().replace(/[:：]\s*$/, ""), kind: "cell", where: `${s.name}!${colName(c.col)}${c.row + 1}` });
      if (out.length >= 200) return out;
    }
  }
  return out;
}

function fillXlsx(bytes: Uint8Array, fields: FillIn[]): FillOut {
  const { files, sheets, shared } = xlsxParts(bytes);
  const filled: FillOut["filled"] = [], missing: FillOut["missing"] = [];
  const xmlOf = new Map(sheets.map(s => [s.path, strFromU8(files[s.path])]));
  const write = (s: Sheet, ref: string, value: string) => {
    let xml = xmlOf.get(s.path)!;
    const m = /^([A-Z]+)(\d+)$/.exec(ref)!, col = colNum(m[1]), row = Number(m[2]);
    const num = /^-?(0|[1-9]\d{0,8})(\.\d+)?$/.test(value.trim());   // a phone number, an ID or a zip code with a 0 stays text
    const cellXml = (styleAttr: string) => num ? `<c r="${ref}"${styleAttr}><v>${value.trim()}</v></c>` : `<c r="${ref}"${styleAttr} t="inlineStr"><is><t xml:space="preserve">${esc(value)}</t></is></c>`;
    const existing = new RegExp(`<c\\b[^>]*\\br="${ref}"[^>]*?(?:\\/>|>[\\s\\S]*?<\\/c>)`).exec(xml);
    if (existing) {
      if (/<f[\s>/]/.test(existing[0])) return "a formula is there";
      const style = /\bs="(\d+)"/.exec(existing[0])?.[1];
      xml = xml.slice(0, existing.index) + cellXml(style ? ` s="${style}"` : "") + xml.slice(existing.index + existing[0].length);
    } else {
      const rowRe = new RegExp(`<row\\b[^>]*\\br="${row}"[^>]*?(?:\\/>|>([\\s\\S]*?)<\\/row>)`);
      const r = rowRe.exec(xml);
      if (r) {
        const open = r[0].replace(/\/>$/, ">").replace(/>[\s\S]*$/, ">"), body = r[1] ?? "";
        const cells = [...body.matchAll(/<c\b[^>]*?\br="([A-Z]+)\d+"[^>]*?(?:\/>|>[\s\S]*?<\/c>)/g)];
        const after = cells.find(c => colNum(c[1]) > col);
        const nextBody = after ? body.slice(0, after.index) + cellXml("") + body.slice(after.index!) : body + cellXml("");
        xml = xml.slice(0, r.index) + open + nextBody + "</row>" + xml.slice(r.index + r[0].length);
      } else {
        const rowXml = `<row r="${row}">${cellXml("")}</row>`;
        if (/<sheetData\s*\/>/.test(xml)) xml = xml.replace(/<sheetData\s*\/>/, `<sheetData>${rowXml}</sheetData>`);
        else {
          const rows = [...xml.matchAll(/<row\b[^>]*\br="(\d+)"/g)];
          const after = rows.find(x => Number(x[1]) > row);
          const at = after ? after.index! : xml.indexOf("</sheetData>");
          xml = xml.slice(0, at) + rowXml + xml.slice(at);
        }
      }
    }
    xmlOf.set(s.path, xml);
    return "";
  };
  const labelled = (want: string) => sheets.some(s => cellsOf(xmlOf.get(s.path)!, shared).some(c => norm(c.text) === want));
  for (const f of fields) {
    const ref = labelled(norm(f.label)) ? null : REF.exec(f.label.trim());
    let sheet: Sheet | undefined, target = "";
    if (ref) {
      sheet = ref[1] ? sheets.find(s => norm(s.name) === norm(ref[1])) : sheets[0];
      if (!sheet) { missing.push({ label: f.label, why: `no sheet named ${ref[1]}` }); continue; }
      target = ref[2].toUpperCase() + ref[3];
    } else {
      const want = norm(f.label);
      for (const s of sheets) {
        const cells = cellsOf(xmlOf.get(s.path)!, shared);
        const at = new Map(cells.map(c => [c.ref, c]));
        const label = cells.find(c => norm(c.text) === want);
        if (!label) continue;
        const right = colName(label.col + 1) + label.row, below = colName(label.col) + (label.row + 1);
        const empty = (r: string) => { const c = at.get(r); return !c || (!c.text.trim() && !c.formula); };
        // the cell to its right; under a header row (row 1), the cell below. Never a guess further away.
        target = empty(right) ? right : label.row === 1 && empty(below) ? below : "";
        sheet = s;
        if (!target) missing.push({ label: f.label, why: at.get(right)?.formula ? `${s.name}!${right} holds a formula, never written over` : `${s.name}!${right} is already filled` });
        break;
      }
      if (!sheet) { missing.push({ label: f.label, why: "no cell with that label" }); continue; }
      if (!target) continue;
    }
    const why = write(sheet, target, f.value);
    if (why) missing.push({ label: f.label, why: `${sheet.name}!${target}: ${why}` });
    else filled.push({ label: f.label, where: `${sheet.name}!${target}` });
  }
  for (const [path, xml] of xmlOf) files[path] = strToU8(xml);
  // values typed in mean Excel recalculates on open; the old order of calculation would point at cells that changed
  if (filled.length && files["xl/calcChain.xml"]) {
    delete files["xl/calcChain.xml"];
    for (const k of ["[Content_Types].xml", "xl/_rels/workbook.xml.rels"]) if (files[k]) files[k] = strToU8(strFromU8(files[k]).replace(/<(Override|Relationship)\b[^>]*calcChain[^>]*\/>/g, ""));
  }
  return { bytes: zipSync(files, { level: 6 }), mime: MIME.xlsx, filled, missing };
}

/** The copy's name: the original's, marked filled, never the original's own. */
export const filledName = (name: string, want?: string) => {
  const e = ext(name), base = (want || name.replace(/\.[^.]+$/, "") + " (filled)").replace(new RegExp(`\\.${e}$`, "i"), "").replace(/[\\/:*?"<>|]+/g, "-").slice(0, 120);
  return `${base}.${e}`;
};

/** The filled PDF opened again and every box it was given read back (Dec 18): a value a box didn't keep (cut by the box's
 *  length, a character its font can't show, a choice the list doesn't have, a tick that didn't take) is named, so it is
 *  taken off and asked, never handed over wrong. Mapped forms pass the same kind of check (src/forms/readback.ts). */
export async function readBackPdf(bytes: Uint8Array, written: { box?: string; value: string }[]): Promise<{ checked: number; wrong: { box: string; wanted: string; found: string }[] }> {
  const { lib, fields, locked } = await pdfForm(bytes);
  if (locked) return { checked: 0, wrong: [] };
  const byName = new Map(fields.map(x => [x.name, x]));
  const flat = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
  const wrong: { box: string; wanted: string; found: string }[] = [];
  let checked = 0;
  for (const w of written) {
    const x = w.box ? byName.get(w.box) : undefined;
    if (!x) continue;
    let found = "";
    try {
      if (x.f instanceof lib.PDFTextField) found = x.f.getText() ?? "";
      else if (x.f instanceof lib.PDFCheckBox) found = x.f.isChecked() ? "yes" : "";
      else if (x.f instanceof lib.PDFDropdown || x.f instanceof lib.PDFOptionList) found = x.f.getSelected().join(", ");
      else if (x.f instanceof lib.PDFRadioGroup) found = x.f.getSelected() ?? "";
      else continue;
    } catch { found = ""; }
    checked++;
    const want = w.value.trim();
    const ok = x.f instanceof lib.PDFCheckBox ? (!!found) === YES.test(want) : x.f instanceof lib.PDFTextField ? flat(found) === flat(want) : norm(found) === norm(want);
    if (!ok) wrong.push({ box: w.box!, wanted: want.slice(0, 120), found: found.slice(0, 120) });
  }
  return { checked, wrong };
}
