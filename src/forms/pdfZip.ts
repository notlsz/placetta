import { nativeDeflate } from "./nativeZip";

/* pdf-lib as a server instance needs it. Saving Nevada's tax form (4.3 MB) took it 150 ms in one step, a seventh of what
   an instance may use in its whole life and too long a step for it to be warned in (src/breath.ts; docs/LESSONS.md,
   2026-12-24). So the file is packed by the runtime's own zlib, not the JavaScript one the library carries, and the
   event loop turns while it is written. It is the same kind of file with the same words in it: `npm run test:forms`
   fills and reads back every form both ways. A browser keeps pdf-lib as it is. */

type Lib = typeof import("pdf-lib");
let ready: Promise<Lib> | null = null;
/** pdf-lib, loaded when a PDF is first opened or made. */
export const pdfLib = (): Promise<Lib> => (ready ??= import("pdf-lib").then((m) => { if (nativeDeflate) packWith(m, nativeDeflate); return m; }));

/** How many of a file's objects are written between two turns of the event loop: a few milliseconds' worth. */
const TURN = 300;
/* eslint-disable @typescript-eslint/no-explicit-any */
/** What a save packs, the objects it keeps together and what a fill drew, packed with `deflate` when its size is first
 *  asked for (contentsCache); and the writer that takes its turns. */
export function packWith(m: Lib, deflate: NonNullable<typeof nativeDeflate>) {
  const { PDFObjectStream, PDFContentStream, PDFStreamWriter } = m as any;
  const packed = (s: any) => { s.contentsCache.populate = () => (s.encode ? deflate(s.getUnencodedContents()) : s.getUnencodedContents()); return s; };
  const together = PDFObjectStream.withContextAndObjects, drawn = PDFContentStream.of;
  PDFObjectStream.withContextAndObjects = (...a: unknown[]) => packed(together(...a));
  PDFContentStream.of = (...a: unknown[]) => packed(drawn(...a));
  // pdf-lib means to let the loop turn every 50 objects, but adds them by the pack from wherever the loose ones left its
  // count, and only turns when that comes out at a multiple of 50: on most forms, never
  const writer = PDFStreamWriter.forContext;
  PDFStreamWriter.forContext = (...a: unknown[]) => {
    const w = writer(...a); let n = 0;
    w.shouldWaitForTick = (more: number) => { n += more; if (n < TURN) return false; n = 0; return true; };
    return w;
  };
}
