/* The free plan's PDFs (src/site/desk.ts), bundled into site/desk-pdf.js by npm run site:check and loaded when somebody
   saves a form: the function that fills a customer's PDF (src/forms/fillBytes.ts), run in their browser. */
import { fillBytes } from "../forms/fillBytes.ts";
import type { How } from "../forms/coded.ts";
import { pdfLib } from "../forms/pdfZip.ts";

const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b: Uint8Array) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
/** Several files as one: a zip that stores them as they are (a PDF is packed already). */
export function zip(files: { name: string; bytes: Uint8Array }[], when = new Date()): Uint8Array {
  const time = (when.getHours() << 11) | (when.getMinutes() << 5) | (when.getSeconds() >> 1), day = ((when.getFullYear() - 1980) << 9) | ((when.getMonth() + 1) << 5) | when.getDate(), parts: Uint8Array[] = [], list: Uint8Array[] = []; let at = 0;
  const block = (size: number, set: (v: DataView) => void) => { const b = new Uint8Array(size); set(new DataView(b.buffer)); return b; };
  for (const f of files) {
    const name = new TextEncoder().encode(f.name), sum = crc(f.bytes), both = (v: DataView, o: number) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 6, time, true); v.setUint16(o + 8, day, true); v.setUint32(o + 10, sum, true); v.setUint32(o + 14, f.bytes.length, true); v.setUint32(o + 18, f.bytes.length, true); v.setUint16(o + 22, name.length, true); }, start = at;
    const head = block(30, (v) => { v.setUint32(0, 0x04034b50, true); both(v, 4); }); parts.push(head, name, f.bytes); at += 30 + name.length + f.bytes.length;
    list.push(block(46, (v) => { v.setUint32(0, 0x02014b50, true); v.setUint16(4, 20, true); both(v, 6); v.setUint32(42, start, true); }), name);
  }
  const size = list.reduce((n, b) => n + b.length, 0), end = block(22, (v) => { v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, at, true); });
  const all = [...parts, ...list, end], out = new Uint8Array(all.reduce((n, b) => n + b.length, 0)); let o = 0; for (const b of all) { out.set(b, o); o += b.length; } return out;
}
/** A sheet of ours for a filing made on an agency's own site (scripts/once/sheet.ts), as the page draws it, ready for its answers. */
async function sheet(pages: readonly { w: number; h: number }[], o: { t: [number, number, number, number, number, string][]; b: [number, number, number, number, number][] }): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await pdfLib(), doc = await PDFDocument.create(), sans = await doc.embedFont(StandardFonts.Helvetica), serif = await doc.embedFont(StandardFonts.TimesRoman), ps = pages.map((p) => doc.addPage([p.w, p.h]));
  for (const [n, x, y, w, h] of o.b) ps[n].drawRectangle({ x, y: pages[n].h - y - h, width: w, height: h, color: rgb(.957, .957, .945) });
  for (const [n, x, y, size, look, t] of o.t) ps[n].drawText(t, { x, y: pages[n].h - y, size, font: look ? sans : serif, color: look ? rgb(.33, .325, .3) : rgb(.08, .08, .075) });
  return doc.save();
}
const fill = async (how: How, bytes: Uint8Array, values: Record<string, string>) => (await fillBytes(bytes, how, values)).pdf;
if (typeof window !== "undefined") (window as { placettaPdf?: object }).placettaPdf = { fill, zip, sheet };
