import type { Mark } from "./versions";
import type { SheetBox, SheetGeo } from "../sheet";

/* The filled form's pages as pictures, drawn here with pdf.js: the app's pages may not embed a PDF (its security
   policy allows no frames), and a phone's browser often can't show one inline anyway. pdf.js, its worker and its
   decoders load only when a filled form is opened (the decoders and fonts are copied next to the app at build time,
   vite.config.ts). */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let lib: Promise<any> | null = null;
async function pdfjs() {
  lib ??= (async () => {
    // the legacy build: it carries what this pdf.js version needs that browsers before late 2026 don't have
    const [m, worker] = await Promise.all([import("pdfjs-dist/legacy/build/pdf.mjs"), import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url")]);
    m.GlobalWorkerOptions.workerSrc = worker.default;
    return m;
  })();
  return lib;
}
/** Where the build put pdf.js's image decoders, standard fonts and character maps. */
const BASE = (import.meta.env?.MODE === "single" ? "" : (import.meta.env?.BASE_URL ?? "/")) + "pdfjs/";
/** What every PDF is opened with. The character maps (cmaps/) are what turn a Chinese, Japanese or Korean PDF's
 *  codes into characters when the file names a standard map instead of carrying its own (reportlab, older Office and
 *  WPS exports, many government forms). Without them pdf.js reads such a file as having no words at all, and a
 *  Chinese letter dropped on Business facts was called "a scan or a photo" (2026-12-03). When the folder can't be
 *  reached (the one-file build, offline) a PDF still opens, minus those characters, as before. */
const OPEN = { isEvalSupported: false, wasmUrl: BASE + "wasm/", standardFontDataUrl: BASE + "standard_fonts/", cMapUrl: BASE + "cmaps/", cMapPacked: true };

/** The words on the first pages of a PDF, for reading business facts out of a document dropped at sign-up
 *  (src/intakeParse.ts). Nothing leaves the browser. */
export async function pdfText(bytes: Uint8Array, pages = 4): Promise<string> {
  const m = await pdfjs();
  const task = m.getDocument({ data: bytes.slice(), ...OPEN }), doc = await task.promise;
  const out: string[] = [];
  try {
    for (let n = 1; n <= Math.min(pages, doc.numPages); n++) {
      const c = await (await doc.getPage(n)).getTextContent();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      out.push(c.items.map((i: any) => (i.str ?? "") + (i.hasEOL ? "\n" : " ")).join(""));
    }
  // The loading task is what closes a document. `doc.destroy()` is gone from pdf.js 6: calling it threw here, after the
  // words had been read, so every PDF dropped on Business facts came back as "no words" (2026-12-03).
  } finally { void Promise.resolve(task.destroy?.()).catch(() => undefined); }
  return out.join("\n");
}

/** A long PDF, one page at a time: its words, or the page as a picture for one that has none (src/rfp/read.ts). */
export async function pagesOf(bytes: Uint8Array): Promise<{ count: number; words: (n: number) => Promise<string>; jpeg: (n: number, width: number) => Promise<string>; close: () => void }> {
  const m = await pdfjs(), task = m.getDocument({ data: bytes.slice(), ...OPEN }), doc = await task.promise;
  return {
    count: doc.numPages,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    words: async n => (await (await doc.getPage(n)).getTextContent()).items.map((i: any) => (i.str ?? "") + (i.hasEOL ? "\n" : "")).join(""),
    jpeg: async (n, width) => {
      const page = await doc.getPage(n), v = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width }), c = document.createElement("canvas");
      c.width = Math.round(v.width); c.height = Math.round(v.height); const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
      await page.render({ canvas: c, canvasContext: x, viewport: v }).promise;
      const url = c.toDataURL("image/jpeg", .8); c.width = c.height = 0; return url.slice(url.indexOf(",") + 1);
    },
    close: () => void Promise.resolve(task.destroy?.()).catch(() => undefined),
  };
}

const toUrl = (c: HTMLCanvasElement) => new Promise<string>((ok, no) => c.toBlob(b => (b ? ok(URL.createObjectURL(b)) : no(new Error("no image"))), "image/png"));
export type Picture = { url: string; w: number; h: number };

/** Every page as an image (object URLs; the caller revokes them), sharp at `width` CSS pixels, each handed over as
 *  soon as it's drawn (onPage), and a close-up of the marked lines on the first page that has any. */
export async function renderPdf(bytes: Uint8Array, o: { width: number; marks?: Mark[]; onPage?: (p: Picture, n: number) => void; onCloseUp?: (p: Picture) => void }): Promise<void> {
  const m = await pdfjs();
  const task = m.getDocument({ data: bytes.slice(), ...OPEN });
  const doc = await task.promise;
  const dpr = Math.min(2, Math.max(1, globalThis.devicePixelRatio || 1));
  const marked = o.marks?.length ? o.marks[0].page : -1;
  // the page with the changes first, so the close-up shows as early as it can
  const order = [...Array(doc.numPages).keys()].map(k => k + 1).sort((x, y) => (x - 1 === marked ? -1 : y - 1 === marked ? 1 : x - y));
  try {
    for (const n of order) {
      const page = await doc.getPage(n);
      const base = page.getViewport({ scale: 1 });
      // sharp enough to zoom into once: one and a half times the width it's shown at
      const scale = (o.width * dpr * 1.5) / base.width;
      const vp = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(vp.width); canvas.height = Math.ceil(vp.height);
      await page.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport: vp }).promise;
      if (n - 1 === marked && o.marks && o.onCloseUp) {
        // the close-up: every mark on this page with room around it, at least a third of the page wide so the line's
        // own printed label is in it, cut from the page as drawn and shown at the column's width
        const on = o.marks.filter(k => k.page === marked), pad = 14;
        const x0 = Math.max(0, Math.min(...on.map(k => k.x)) - pad), x1 = Math.min(base.width, Math.max(...on.map(k => k.x + k.w)) + pad);
        const yTop = Math.min(base.height, Math.max(...on.map(k => k.y + k.h)) + pad), yBot = Math.max(0, Math.min(...on.map(k => k.y)) - pad);
        const wPt = Math.max(x1 - x0, base.width / 3), hPt = Math.min(yTop - yBot, base.height / 2);
        const sx = Math.max(0, Math.min(base.width - wPt, x0)) * scale, sy = (base.height - yTop) * scale;
        const out = document.createElement("canvas");
        out.width = Math.round(o.width * dpr); out.height = Math.round(o.width * dpr * (hPt / wPt));
        out.getContext("2d")!.drawImage(canvas, sx, sy, wPt * scale, hPt * scale, 0, 0, out.width, out.height);
        o.onCloseUp({ url: await toUrl(out), w: wPt, h: hPt });
      }
      o.onPage?.({ url: await toUrl(canvas), w: base.width, h: base.height }, n);
      page.cleanup();
    }
  } finally { void Promise.resolve(task.destroy?.()).catch(() => undefined); }
}

/** An agency's blank form, opened to be written on in front of someone (src/SheetView.tsx): where its boxes are, and
 *  each page drawn when it's asked for, sharp at `scale` screen pixels to a point. The canvas itself is handed over: as a
 *  picture it would be encoded and decoded again first. Kept open while the app is, so a page costs only its drawing. */
export type OpenSheet = { geo: SheetGeo; page: (n: number, scale: number) => Promise<HTMLElement> };
/** The most pixels a page is drawn with: past this an older iPhone drops the canvas. */
const MOST = 7_000_000;
export async function openSheet(bytes: Uint8Array): Promise<OpenSheet> {
  const m = await pdfjs();
  const doc = await m.getDocument({ data: bytes.slice(), ...OPEN }).promise;
  return { geo: await sheetGeo(doc), page: async (n, scale) => {
    const page = await doc.getPage(n + 1), base = page.getViewport({ scale: 1 }), dpr = Math.min(2, Math.max(1, globalThis.devicePixelRatio || 1));
    const vp = page.getViewport({ scale: Math.min(scale * dpr, Math.sqrt(MOST / (base.width * base.height))) }), canvas = document.createElement("canvas");
    canvas.width = Math.ceil(vp.width); canvas.height = Math.ceil(vp.height);
    // without the form's own fields: a blank box is drawn as the paper under it, not as a grey field
    await page.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport: vp, annotationMode: 0 }).promise;
    page.cleanup();
    return canvas;
  } };
}
/** Every page's size and every box on it, from the top left. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function sheetGeo(doc: any): Promise<SheetGeo> {
  const pages: SheetGeo["pages"] = [], boxes: SheetBox[] = [];
  for (let n = 0; n < doc.numPages; n++) {
    const page = await doc.getPage(n + 1), vp = page.getViewport({ scale: 1 });
    pages.push({ w: vp.width, h: vp.height, t: vp.transform });
    for (const a of await page.getAnnotations()) {
      if (a.subtype !== "Widget" || !a.fieldName || !a.rect) continue;
      const t = vp.transform, [l, d, r, u] = a.rect, x0 = t[0] * l + t[2] * d + t[4], y0 = t[1] * l + t[3] * d + t[5], x1 = t[0] * r + t[2] * u + t[4], y1 = t[1] * r + t[3] * u + t[5];
      const on = a.radioButton ? a.buttonValue : a.checkBox ? a.exportValue : undefined;
      boxes.push({ name: a.fieldName, page: n, x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0),
        ...(on != null ? { on: String(on) } : {}), ...(a.maxLen ? { max: a.maxLen } : {}), ...(a.comb ? { comb: true } : {}), ...(a.multiLine ? { multi: true } : {}) });
    }
  }
  return { pages, boxes };
}
