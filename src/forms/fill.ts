import { pdfLib } from "./pdfZip";
import { breath } from "../breath";
import { addressProblems } from "./addressCheck";
import type { Field } from "../model";
import { formById } from "./registry";
import { MAPS } from "./maps";
import { pdfLibWriter, writeAnswers, type FormMap } from "./boxes";
import { CODE_LINES, traced, type How, type Wrote } from "./coded";
import { fillBytes } from "./fillBytes";
export { CODE_ROOM } from "./coded";
import { BY_HAND } from "../guard";

/* Fills the official PDF itself: the agency's own form, downloaded from the agency (federal forms are public domain),
   with each answer written into the form's own field for that line. Nothing private goes in: SSNs, ITINs and passport
   numbers stay blank for the signer to write by hand. The PDF and pdf-lib load only when a form is filled.
   Every fill also keeps what it wrote on which line, so the filled copy can be read back and checked against the
   answers (./readback.ts). The app, the server (agent-run, through the agent's bundle) and the tests run this same code. */

/** "By hand": the line is answered, and the signer writes it on the printed copy (src/guard.ts, where the check before
 *  approval reads it too). It counts as filled, and nothing is printed in that box. */
export { BY_HAND };
/** The values by form field id: the application's fields carry the form's field ids. */
// a value shown masked ("••-•••4471") is never written: the form would get the dots' leftovers, not the number
export { valuesOf } from "./answers";
import { valuesOf } from "./answers";

/** Placetta writes the answers into this form's own PDF (the agency's file, never a Placetta copy). */
export const fillable = (formId: string) => !!formById(formId)?.fill || !!MAPS[formId];

/** A line with set choices (Yes/No, a box to tick): the answer as the form will take it, or null when no box on the
 *  form takes it. Decided the way the fill decides (each box's own `if` on the form's map), with an answer that starts
 *  with a choice ("No, it's an LLC") taken as that choice. A line with no choices, or not on a map, takes anything. */
export function asChoice(formId: string, lineId: string, value: string): string | null {
  const line = formById(formId)?.fields.find(f => f.id === lineId);
  const options = line?.options ?? [];
  const boxes = MAPS[formId]?.boxes[lineId];
  // only a form filled by its map decides box by box; the two filled by code (the SS-4, CBP 5106) take free text on
  // their "Other" lines, and a form Placetta doesn't fill takes whatever the person writes
  if (!options.length || !boxes?.length) return value;
  // a listed choice is always an answer, even one that ticks nothing ("Neither")
  const exact = options.find(c => c.toLowerCase() === value.trim().toLowerCase());
  if (exact) return exact === value ? value : exact;
  // a line whose choices don't include this business ("Non-Food Facility Type: laundry or pet shop" for a restaurant,
  // a patio line with no "no patio" box): the line's own negative choice when it has one, else "Not applicable", which
  // ticks nothing and reads back as answered (src/forms/readback.ts). Production probe, 2026-10-30.
  // "No" on a box that only ticks for yes ("Prepackaged Food Facility Only") ticks nothing: that is the answer
  if (/^(no|n|否)\.?$/i.test(value.trim()) && !options.some(c => /^no\b/i.test(c)) && !boxes.some(b => "if" in b && b.if && new RegExp(b.if, "i").test(value.trim()))) return "No";
  if (/^(n\/?a|not applicable|none|does not apply|不适用|无)\.?$/i.test(value.trim())) {
    const neg = options.find(c => /^(no|none|neither|not applicable|n\/a)\b/i.test(c));
    return neg ?? "Not applicable";
  }
  const takes = (v: string) => boxes.some(b => !("if" in b) || !b.if || new RegExp(b.if, "i").test(v.trim()));
  if (takes(value)) return value;
  const low = value.trim().toLowerCase();
  const lead = options.find(c => low.startsWith(c.toLowerCase()) && !/[a-z0-9]/i.test(low.charAt(c.length)));
  return lead && takes(lead) ? lead : null;
}

/** Where the app keeps the agencies' PDFs: /app/forms/ in the app, ./forms/ next to the one-file preview. */
const FORMS_BASE = import.meta.env?.MODE === "single" ? "forms/" : `${import.meta.env?.BASE_URL ?? "/"}forms/`;

/* ------------------------------ which PDF, and where it comes from ------------------------------ */

/** The file a form fills: an agency's PDF under public/forms/ (the box maps), or one of the two kept with this code
 *  ("pdf/…", the SS-4 and CBP 5106, filled by code above). null when Placetta doesn't fill this form itself. */
export function pdfFile(formId: string): string | null {
  const form = formById(formId);
  if (form?.fill) return form.fill === "ss4" ? "pdf/irs-fss4-2026-12.pdf" : "pdf/cbp-5106.pdf";
  return MAPS[formId]?.pdf ?? null;
}
/** Gets an agency PDF's bytes by its file name (pdfFile). null when this place can't get it. */
export type LoadPdf = (file: string) => Promise<Uint8Array | null>;
const INLINE: Record<string, () => Promise<string>> = {
  "pdf/irs-fss4-2026-12.pdf": () => import("./pdf/irs-fss4-2026-12.pdf?inline").then(m => m.default as string),
  "pdf/cbp-5106.pdf": () => import("./pdf/cbp-5106.pdf?inline").then(m => m.default as string),
};
const fromDataUrl = (dataUrl: string) => {
  const bin = atob(dataUrl.slice(dataUrl.indexOf(",") + 1)), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
};
/** The app's own way to the PDFs: the two kept with the code come inside the app (and inside the server's bundle,
 *  scripts/build-agent.mjs); the rest from /app/forms/. */
export const appPdf: LoadPdf = async file => {
  if (INLINE[file]) return fromDataUrl(await INLINE[file]());
  const res = await fetch(FORMS_BASE + file);
  if (!res.ok) throw new Error(`The official form ${file} didn't load (${res.status}).`);
  return new Uint8Array(await res.arrayBuffer());
};
/** The caller's own way first (the server fetches the site's /app/forms/, a test reads the disk), then the app's. */
export const loaderWith = (own?: LoadPdf): LoadPdf => (own ? async file => (await own(file).catch(() => null)) ?? appPdf(file) : appPdf);

/* ------------------------------ what each line writes ------------------------------ */

export type { Wrote } from "./coded";
/** How this form is filled: by code (the registry says which), or by its box map. */
const howOf = (formId: string): How => { const code = formById(formId)?.fill; return code ? { code } : { map: MAPS[formId] }; };
/** Every write a fill makes, each with the line it came from (./coded.ts, traced). */
export const linesOf = (formId: string, values: Record<string, string>): Wrote[] => traced(howOf(formId), values);
/** The lines this form puts somewhere on its PDF (by field id). An answer to any other line isn't printed anywhere. */
export function placedLines(formId: string): Set<string> {
  const form = formById(formId);
  if (form?.fill) return new Set(CODE_LINES[form.fill]);
  return new Set(Object.keys(MAPS[formId]?.boxes ?? {}));
}

/* ------------------------------ the fill ------------------------------ */

/** A filled copy: the PDF, every write with its line, the answers it was filled from, and the answers kept off the
 *  form on purpose (an address the agency doesn't accept on that line: the app and Odelia say why). */
export type Filled = { pdf: Uint8Array; wrote: Wrote[]; values: Record<string, string>; skipped: string[] };

/** Fills the agency's own PDF with an application's answers. The one fill the app, the server, the checks and the tests
 *  all run. null when Placetta doesn't fill this form itself. */
export async function fillForm(formId: string, fields: Field[], load: LoadPdf = appPdf): Promise<Filled | null> {
  const file = pdfFile(formId);
  if (!file) return null;
  const bytes = await load(file);
  if (!bytes) throw new Error(`The official ${formById(formId)?.form ?? formId} PDF didn't load.`);
  await breath();   // each step below is heavy: on the server the instance has to be able to hear between them (src/breath.ts)
  const how = howOf(formId), map = MAPS[formId];
  const values = valuesOf(fields), skipped: string[] = [];
  // an address the agency doesn't accept on its line never goes on the agency's form (the app and Odelia already say why)
  if (map && !how.code) for (const p of addressProblems(map.form, values)) { delete values[p.field]; skipped.push(p.field); }
  const tagged = traced(how, values);
  const { pdf, wrote: real } = await fillBytes(bytes, how, values);
  // the dry run and the real one write the same things in the same order: the real one says which boxes the PDF had
  return { pdf, wrote: tagged.map((x, i) => ({ ...x, ok: real[i]?.ok ?? false })), values, skipped };
}

export async function fillMapped(bytes: Uint8Array, map: FormMap, fields: Field[]): Promise<{ pdf: Uint8Array; filled: Set<string> }> {
  const { PDFDocument, StandardFonts } = await pdfLib();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const form = doc.getForm();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  // an address the agency doesn't accept on its line never goes on the agency's form (the app and Odelia already say why)
  const values = valuesOf(fields);
  for (const p of addressProblems(map.form, values)) delete values[p.field];
  const filled = writeAnswers(map, values, pdfLibWriter(form, doc, font));
  // XFA forms (the IRS's and Arizona's) would show their own empty copy in Acrobat; drop it so the filled boxes show.
  try { form.deleteXFA(); } catch { /* no XFA */ }
  try { form.updateFieldAppearances(); } catch { /* a box with an odd font keeps its own look */ }
  return { pdf: await doc.save(), filled };
}

/** The agency's own PDF with the answers written in. Returns null when Placetta can't fill this form itself. */
export async function fillOfficial(formId: string, fields: Field[], load: LoadPdf = appPdf): Promise<Blob | null> {
  const out = await fillForm(formId, fields, load);
  return out ? new Blob([out.pdf as BlobPart], { type: "application/pdf" }) : null;
}

/** Where a signature and its date go on the form's official PDF, when Placetta knows (the registry, or its box map). */
export const signSpotOf = (formId: string) => formById(formId)?.sign ?? MAPS[formId]?.sign;

/** Draw a signature image (PNG) on the form's signature line with today's date in its date box. One filing, one
    signature: callers never keep the image for another form. Returns the signed PDF, or null when the form has no spot. */
export async function stampSignature(pdfBytes: Uint8Array, png: Uint8Array, formId: string, today = new Date()): Promise<Uint8Array | null> {
  const spot = signSpotOf(formId);
  if (!spot) return null;
  const { PDFDocument, StandardFonts, rgb } = await pdfLib();
  const doc = await PDFDocument.load(pdfBytes);
  const page = doc.getPages()[spot.page];
  if (!page) return null;
  const img = await doc.embedPng(png);
  const scale = Math.min(spot.w / img.width, spot.h / img.height);
  const w = img.width * scale, h = img.height * scale;
  page.drawImage(img, { x: spot.x, y: spot.y + (spot.h - h) / 2, width: w, height: h });
  if (spot.date) {
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const d = `${String(today.getMonth() + 1).padStart(2, "0")}/${String(today.getDate()).padStart(2, "0")}/${today.getFullYear()}`;
    page.drawText(d, { x: spot.date.x, y: spot.date.y, size: spot.date.size, font, color: rgb(0, 0, 0) });
  }
  return await doc.save();
}
