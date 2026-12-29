import { unzipSync } from "fflate";
import { act } from "./api";
import { docxPages, xlsxPages } from "./kit";

/* A file dropped on the room, as the words of each of its pages. The reading is done here, in the browser; what goes up is the
   words. A page of a PDF that has none (a scan) goes up as a picture, once, to be copied out. */

export type Read = { name: string; pages: string[]; blank: number[]; close?: () => void; jpeg?: (n: number, width: number) => Promise<string> };
export const TAKES = ".pdf,.docx,.xlsx,.txt";

export async function read(file: File, on: (n: number, of: number) => void): Promise<Read> {
  if (file.size > 60_000_000) throw new Error(`${file.name} is over 60 MB. Split it and add the parts that matter.`);
  const bytes = new Uint8Array(await file.arrayBuffer()), ends = file.name.toLowerCase().split(".").pop();
  const done = (pages: string[]) => ({ name: file.name, pages, blank: pages.flatMap((p, i) => (p.trim().length < 20 ? [i + 1] : [])) });
  try {
    if (ends === "docx") return done(docxPages(bytes, unzipSync));
    if (ends === "xlsx") return done(xlsxPages(bytes, unzipSync));
    if (ends === "txt") return done(new TextDecoder().decode(bytes).split("\f"));
    if (ends !== "pdf") throw new Error("kind");
    const { pagesOf } = await import("../forms/render"), doc = await pagesOf(bytes);
    if (doc.count > 600) { doc.close(); throw new Error("long"); }
    const pages: string[] = []; for (let n = 1; n <= doc.count; n++) { pages.push(await doc.words(n)); if (n % 5 === 0 || n === doc.count) on(n, doc.count); }
    return { ...done(pages), jpeg: doc.jpeg, close: doc.close };
  } catch (e) {
    const m = (e as Error).message;
    throw new Error(m === "kind" ? `${file.name} isn't a PDF, Word or Excel file. Save it as a PDF and add that.` : m === "long" ? `${file.name} has over 600 pages. Add only the parts that matter.` : `${file.name} couldn't be opened. If it has a password, save a copy without one.`);
  }
}
/** The scanned pages of a file, copied out one at a time. Answers with how many stayed unread. */
export async function see(bid: string, doc: number, r: Read, on: (n: number, of: number) => void): Promise<number> {
  let left = 0;
  if (r.jpeg) for (const [i, n] of r.blank.entries()) { on(i + 1, r.blank.length); const ok = await act<{ read: boolean }>("see", { bid, doc, page: n, jpeg: await r.jpeg(n, 1400) }).catch(() => ({ read: false })); if (!ok.read) left++; }
  r.close?.(); return left;
}
