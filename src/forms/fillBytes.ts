import { breath } from "../breath";
import { indexed, pdfLibWriter } from "./boxes";
import { recorder, runInto, type How, type Sink, type Wrote } from "./coded";
import { pdfLib } from "./pdfZip";

/** The agency's own PDF with these answers written into its boxes, and every write it made. What the app and the server
 *  file (./fill.ts) and what the free plan's page hands over (src/site/desk-pdf.ts) come out of this one function. */
export async function fillBytes(bytes: Uint8Array, how: How, values: Record<string, string>): Promise<{ pdf: Uint8Array; wrote: Wrote[] }> {
  const { PDFDocument, StandardFonts } = await pdfLib(), wrote: Wrote[] = [];
  await breath();
  const doc = await PDFDocument.load(bytes, how.code ? {} : { ignoreEncryption: true });
  await breath();
  const f = indexed(doc.getForm()), font = await doc.embedFont(StandardFonts.Helvetica);
  // the same writer for both kinds of form: a box this revision doesn't have is skipped, and a long answer shrinks to fit its box
  runInto(how, values, recorder(wrote, pdfLibWriter(f, doc, font) as Sink));
  if (!how.code) {
    // XFA forms (the IRS's and Arizona's) would show their own empty copy in Acrobat; drop it so the filled boxes show.
    try { f.deleteXFA(); } catch { /* no XFA */ }
    try { f.updateFieldAppearances(); } catch { /* a box with an odd font keeps its own look */ }
  }
  await breath();
  return { pdf: await doc.save(), wrote };
}
