// The network her reader uses on the server (_shared/web/open.ts Net): every name looked up and refused when it points
// inside a private network, a PDF's words by where they stand on the page, a Word file's parts.
import { getDocumentProxy } from "npm:unpdf@3.1.0";
import { unzipSync } from "npm:fflate@0.8.3";
import { resolveHost } from "../_shared/mcp.ts";
import { hostIs } from "../_shared/public_host.ts";
import { pdfLines, type Net } from "../_shared/web/open.ts";

/** At most this many pages of a PDF are read, in one go: a statute can have a thousand. */
export const PDF_PAGES = 80;
/** And this many of all the PDFs in one call. Reading a page takes 10 to 90 ms of the server's own time, and a call has two
 *  seconds of it. */
export const PDF_IN_ALL = 120;

export async function pdfText(bytes: Uint8Array, most = PDF_PAGES): Promise<{ text: string; pages: number } | null> {
  const doc = await getDocumentProxy(bytes);
  try {
    const n = Math.min(doc.numPages, PDF_PAGES, most), out: string[] = new Array(n);
    // four pages at a time: about four times as fast as one after another
    for (let i = 0; i < n; i += 4) {
      await Promise.all(Array.from({ length: Math.min(4, n - i) }, async (_, k) => {
        const c = await (await doc.getPage(i + k + 1)).getTextContent();
        const items = c.items as { str?: string; transform: number[]; width: number; height: number }[];
        out[i + k] = pdfLines(items.filter((x) => typeof x.str === "string").map((x) => ({ str: x.str!, x: x.transform[4], y: x.transform[5], w: x.width, h: x.height || Math.abs(x.transform[3]) })));
      }));
    }
    return { text: out.filter(Boolean).join("\n"), pages: doc.numPages };
  } finally { await (doc as unknown as { loadingTask?: { destroy?: () => Promise<void> } }).loadingTask?.destroy?.().catch(() => undefined); }
}

export const serverNet = (f: typeof fetch = fetch, pages = PDF_IN_ALL, read = pdfText): Net => {
  // one PDF after another, each taking what is left; with nothing left, it is a file she can't read here
  let left = pages, turn: Promise<unknown> = Promise.resolve();
  const pdf = (bytes: Uint8Array) => { const mine = turn.then(async () => { if (left <= 0) return null; const most = left, got = await read(bytes, most); left -= got ? Math.min(got.pages, PDF_PAGES, most) : 1; return got; }); turn = mine.catch(() => undefined); return mine; };
  return {
  fetch: f,
  guard: (host) => hostIs(host, (h) => resolveHost(h)),
  pdf,
  unzip(bytes, want) { try { return unzipSync(bytes, { filter: (x) => want(x.name) && x.originalSize < 40_000_000 }); } catch { return null; } },
  };
};
