import type { PDFDocument, PDFFont, PDFPage } from "pdf-lib";

/* A small page-layout engine over pdf-lib, for the documents Placetta makes itself (the license report, a signing
   record): real text a reader can select and search, links that open, and Chinese.

   Latin text is Helvetica, which every PDF reader has. Anything Helvetica can't write (Chinese, an ō, an arrow) comes
   from Noto Sans SC, which the site already serves in about a hundred small slices: this fetches only the slices the
   document's own characters need (site/fonts/pdf, made by scripts/pdf-fonts.py) and embeds only the glyphs drawn, so a
   Chinese report is tens of kilobytes. If the slices can't be fetched, open() throws PdfFontsUnavailable and the
   caller falls back to the browser's print dialog rather than printing boxes where the Chinese should be.

   Coordinates are from the top-left, in points, like a page is read. */

export type Rgb = [number, number, number];
export const hex = (h: string): Rgb => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
/** pdf-lib, loaded by Paper's first page and not before: Odelia's server copy holds this file in one bundle with everything
 *  else, so naming it in an import at the top made every run load it (70 ms of the 2 seconds a run may use), PDF or not. */
let L: typeof import("pdf-lib");
const ink = (c: Rgb) => L.rgb(c[0], c[1], c[2]);

export class PdfFontsUnavailable extends Error { constructor(why: string) { super(`pdf fonts unavailable: ${why}`); this.name = "PdfFontsUnavailable"; } }

/** Reads one file of site/fonts/pdf. The app fetches it from its own origin; tests read it from disk. */
export type FontFiles = (name: string) => Promise<Uint8Array>;
const fromSite: FontFiles = async name => {
  const r = await fetch(`/fonts/pdf/${name}`);
  if (!r.ok) throw new Error(`${name} ${r.status}`);
  return new Uint8Array(await r.arrayBuffer());
};
type Index = { slices: [string, [number, number][]][] };
// kept per reader of the files, so one that fails (offline) never answers from another's copy
const caches = new WeakMap<FontFiles, Map<string, Promise<Uint8Array>>>();
const once = (files: FontFiles, name: string) => {
  let cache = caches.get(files);
  if (!cache) { cache = new Map(); caches.set(files, cache); }
  const c = cache, k = name;
  let p = c.get(k);
  if (!p) { p = files(name); c.set(k, p); p.catch(() => c.delete(k)); }
  return p;
};
/** A character whose loss changes what a document says: a letter, a digit or a currency sign (not a joiner or a space). */
const MEANS = /[\p{L}\p{N}\p{Sc}]/u;

type Seg = { t: string; f: PDFFont; w: number };
type Line = { segs: Seg[]; w: number };
/** `serif`: the display serif (a title, a large number), where it has the character; otherwise the usual fonts. */
export type TextOpts = { x: number; y: number; w: number; size: number; bold?: boolean; serif?: boolean; color?: Rgb; lh?: number; align?: "left" | "right"; max?: number; link?: string };

/** Characters a line may not begin with (Chinese closing punctuation stays with the word before it). */
const NO_START = new Set("，。、；：！？）》」』”’,.;:!?)]}%".split(""));
const isWide = (cp: number) => cp >= 0x2e80;

export class Paper {
  readonly W = 612; readonly H = 792;
  /** side margin, top of the text area, and the lowest y text may reach */
  readonly mx = 56; readonly top = 60; readonly floor = 792 - 62;
  y = this.top;
  page!: PDFPage;
  private pages: PDFPage[] = [];
  private widths = new Map<PDFFont, Map<string, number>>();

  readonly doc: PDFDocument;
  private helv: PDFFont; private helvB: PDFFont; private latin: Set<number>; private extra: Map<number, PDFFont>;
  private onPage?: (p: Paper) => void; private display?: { font: PDFFont; has: Set<number> };

  private constructor(doc: PDFDocument, helv: PDFFont, helvB: PDFFont, latin: Set<number>, extra: Map<number, PDFFont>, onPage?: (p: Paper) => void, display?: { font: PDFFont; has: Set<number> }) {
    this.doc = doc; this.helv = helv; this.helvB = helvB; this.latin = latin; this.extra = extra; this.onPage = onPage; this.display = display;
  }

  /** Start a document. `text` is every string that will be drawn (so the right font slices are loaded before the
   *  first line is measured). */
  static async open(o: { title: string; subject?: string; lang?: string; text: string; files?: FontFiles; onPage?: (p: Paper) => void; serif?: boolean }): Promise<Paper> {
    L ??= await import("pdf-lib");
    const doc = await L.PDFDocument.create();
    doc.setTitle(o.title); doc.setAuthor("Placetta"); doc.setCreator("Placetta"); doc.setProducer("Placetta");
    if (o.subject) doc.setSubject(o.subject);
    if (o.lang) doc.setLanguage(o.lang);
    const helv = await doc.embedFont(L.StandardFonts.Helvetica), helvB = await doc.embedFont(L.StandardFonts.HelveticaBold);
    const latin = new Set(helv.getCharacterSet());
    const need = new Set<number>();
    for (const ch of o.text) { const cp = ch.codePointAt(0)!; if (cp > 0x20 && !latin.has(cp)) need.add(cp); }
    const extra = new Map<number, PDFFont>();
    if (need.size) {
      const files = o.files ?? fromSite;
      try {
        const index = JSON.parse(new TextDecoder().decode(await once(files, "index.json"))) as Index;
        // a slice's unicode-range names more than it draws: Noto Sans SC's latin-ext slice lists Ł, Ş, İ, ő, ș, č and ž
        // and holds none of them. So a character goes to the first slice whose range names it AND whose font has it.
        const fontkit = (await import("@pdf-lib/fontkit")).default;
        const fonts = new Map<string, Promise<{ f: PDFFont; has: Set<number> }>>();
        const font = (name: string) => {
          let p = fonts.get(name);
          if (!p) {
            doc.registerFontkit(fontkit);
            p = once(files, name).then(async b => { const f = await doc.embedFont(b, { subset: true }); return { f, has: new Set(f.getCharacterSet()) }; });
            fonts.set(name, p);
          }
          return p;
        };
        await Promise.all([...need].map(async cp => {
          for (const [name] of index.slices.filter(([, rs]) => rs.some(([a, b]) => cp >= a && cp <= b))) {
            const x = await font(name);
            if (x.has.has(cp)) { extra.set(cp, x.f); return; }
          }
        }));
      } catch (e) { throw new PdfFontsUnavailable(String((e as Error)?.message ?? e).slice(0, 120)); }
      // never a PDF with holes in it (2026-12-03): a letter, digit or currency sign no font holds (Łódź, İstanbul,
      // Cyrillic, Hebrew) would be left out when drawn, so the caller gets its fallback instead
      const holes = [...need].filter(cp => !extra.has(cp) && MEANS.test(String.fromCodePoint(cp)));
      if (holes.length) throw new PdfFontsUnavailable(`no font holds ${holes.slice(0, 8).map(cp => String.fromCodePoint(cp)).join("")}`);
    }
    // the display serif is a nicety: without it the title is set in bold Helvetica, and nothing is missing
    let display: { font: PDFFont; has: Set<number> } | undefined;
    if (o.serif) {
      try {
        const fontkit = (await import("@pdf-lib/fontkit")).default;
        doc.registerFontkit(fontkit);
        const font = await doc.embedFont(await once(o.files ?? fromSite, "newsreader-500.ttf"), { subset: true });
        display = { font, has: new Set(font.getCharacterSet()) };
      } catch { display = undefined; }
    }
    const p = new Paper(doc, helv, helvB, latin, extra, o.onPage, display);
    p.newPage();
    return p;
  }

  newPage() { this.page = this.doc.addPage([this.W, this.H]); this.pages.push(this.page); this.y = this.top; this.onPage?.(this); }
  /** Make sure `h` points fit below the cursor, on a new page if they don't. True when it turned the page. */
  need(h: number) { if (this.y + h <= this.floor) return false; this.newPage(); return true; }
  get pageCount() { return this.pages.length; }

  private fontFor(cp: number, bold?: boolean, serif?: boolean): PDFFont | null {
    if (serif && this.display?.has.has(cp)) return this.display.font;
    if (cp === 0x20 || this.latin.has(cp)) return bold ? this.helvB : this.helv;
    return this.extra.get(cp) ?? null;
  }
  private wOf(f: PDFFont, ch: string, size: number) {
    let m = this.widths.get(f);
    if (!m) { m = new Map(); this.widths.set(f, m); }
    let w = m.get(ch);
    if (w === undefined) { w = f.widthOfTextAtSize(ch, 1); m.set(ch, w); }
    return w * size;
  }

  /** The text as words that can't be split (a Latin word, one Chinese character, a space), each with its font. */
  private tokens(text: string, size: number, bold?: boolean, serif?: boolean): { segs: Seg[]; w: number; space: boolean; ch: string }[] {
    const out: { segs: Seg[]; w: number; space: boolean; ch: string }[] = [];
    let cur: { segs: Seg[]; w: number; space: boolean; ch: string } | null = null;
    const push = () => { if (cur && cur.segs.length) out.push(cur); cur = null; };
    for (const raw of text.replace(/[\s\u00a0]+/g, " ")) {
      const cp = raw.codePointAt(0)!;
      const f = this.fontFor(cp, bold, serif);
      if (!f) continue;
      const w = this.wOf(f, raw, size);
      if (raw === " ") { push(); out.push({ segs: [{ t: " ", f, w }], w, space: true, ch: " " }); continue; }
      if (isWide(cp)) { push(); out.push({ segs: [{ t: raw, f, w }], w, space: false, ch: raw }); continue; }
      if (!cur) cur = { segs: [], w: 0, space: false, ch: raw };
      const last: Seg | undefined = cur.segs[cur.segs.length - 1];
      if (last && last.f === f) { last.t += raw; last.w += w; } else cur.segs.push({ t: raw, f, w });
      cur.w += w;
    }
    push();
    return out;
  }

  /** The text wrapped to a width. A word wider than the line is split where it must be. */
  lines(text: string, size: number, maxW: number, bold?: boolean, serif?: boolean): Line[] {
    const lines: Line[] = [];
    let line: Line = { segs: [], w: 0 };
    const add = (s: Seg) => { const last = line.segs[line.segs.length - 1]; if (last && last.f === s.f) { last.t += s.t; last.w += s.w; } else line.segs.push({ ...s }); line.w += s.w; };
    const end = () => {
      // a line doesn't end on a space
      const last = line.segs[line.segs.length - 1];
      if (last && last.t.endsWith(" ")) { const sw = this.wOf(last.f, " ", size); last.t = last.t.slice(0, -1); last.w -= sw; line.w -= sw; if (!last.t) line.segs.pop(); }
      lines.push(line); line = { segs: [], w: 0 };
    };
    for (const tk of this.tokens(text, size, bold, serif)) {
      if (tk.space) { if (line.segs.length) add(tk.segs[0]); continue; }
      if (line.w + tk.w > maxW + 0.01 && line.segs.length && !NO_START.has(tk.ch)) end();
      if (tk.w > maxW) {
        // split a long word (a URL, a seal) character by character
        for (const s of tk.segs) for (const ch of s.t) { const w = this.wOf(s.f, ch, size); if (line.w + w > maxW + 0.01 && line.segs.length) end(); add({ t: ch, f: s.f, w }); }
        continue;
      }
      for (const s of tk.segs) add(s);
    }
    if (line.segs.length || !lines.length) end();
    return lines;
  }

  width(text: string, size: number, bold?: boolean, serif?: boolean) { return this.tokens(text, size, bold, serif).reduce((s, t) => s + t.w, 0); }
  /** How tall the text would be at this width. */
  height(text: string, o: Pick<TextOpts, "w" | "size" | "bold" | "serif" | "lh" | "max">) {
    const n = this.lines(text, o.size, o.w, o.bold, o.serif).length;
    return Math.min(n, o.max ?? n) * (o.lh ?? o.size * 1.42);
  }

  /** Draw wrapped text with its top at y. Returns its height. `max` lines, the last ending in an ellipsis. */
  text(text: string, o: TextOpts): number {
    const lh = o.lh ?? o.size * 1.42;
    let ls = this.lines(text, o.size, o.w, o.bold, o.serif);
    if (o.max && ls.length > o.max) {
      ls = ls.slice(0, o.max);
      const last = ls[ls.length - 1], dots = { t: "…", f: o.bold ? this.helvB : this.helv, w: this.wOf(o.bold ? this.helvB : this.helv, "…", o.size) };
      while (last.segs.length && last.w + dots.w > o.w) { const s = last.segs[last.segs.length - 1]; const ch = [...s.t].pop()!; const w = this.wOf(s.f, ch, o.size); s.t = s.t.slice(0, -ch.length); s.w -= w; last.w -= w; if (!s.t) last.segs.pop(); }
      last.segs.push(dots); last.w += dots.w;
    }
    ls.forEach((l, i) => {
      let x = o.align === "right" ? o.x + o.w - l.w : o.x;
      const base = this.H - (o.y + i * lh + o.size * 0.92);
      for (const s of l.segs) { if (s.t.trim() || s.t === " ") this.page.drawText(s.t, { x, y: base, size: o.size, font: s.f, color: ink(o.color ?? [0, 0, 0]) }); x += s.w; }
      if (o.link) this.link(o.align === "right" ? o.x + o.w - l.w : o.x, o.y + i * lh, l.w, lh, o.link);
    });
    return ls.length * lh;
  }

  rect(x: number, y: number, w: number, h: number, color: Rgb) { this.page.drawRectangle({ x, y: this.H - y - h, width: w, height: h, color: ink(color) }); }
  rule(x: number, y: number, w: number, color: Rgb, weight = 0.6) { this.page.drawLine({ start: { x, y: this.H - y }, end: { x: x + w, y: this.H - y }, thickness: weight, color: ink(color) }); }
  dot(cx: number, cy: number, r: number, color: Rgb) { this.page.drawCircle({ x: cx, y: this.H - cy, size: r, color: ink(color) }); }
  /** A bar with round ends (a progress bar's segment). */
  bar(x: number, y: number, w: number, h: number, color: Rgb) {
    const r = h / 2;
    if (w <= h) { this.dot(x + w / 2, y + r, Math.min(r, w / 2), color); return; }
    this.rect(x + r, y, w - h, h, color); this.dot(x + r, y + r, r, color); this.dot(x + w - r, y + r, r, color);
  }

  /** A box with round corners: filled, outlined, or both (a stat card, a status badge). */
  box(x: number, y: number, w: number, h: number, r: number, o: { fill?: Rgb; stroke?: Rgb; weight?: number }) {
    const k = Math.min(r, w / 2, h / 2);
    const d = `M ${k} 0 H ${w - k} A ${k} ${k} 0 0 1 ${w} ${k} V ${h - k} A ${k} ${k} 0 0 1 ${w - k} ${h} H ${k} A ${k} ${k} 0 0 1 0 ${h - k} V ${k} A ${k} ${k} 0 0 1 ${k} 0 Z`;
    this.page.drawSvgPath(d, { x, y: this.H - y, ...(o.fill ? { color: ink(o.fill) } : {}), ...(o.stroke ? { borderColor: ink(o.stroke), borderWidth: o.weight ?? 0.75 } : {}) });
  }

  /** A clickable area that opens a URL. */
  link(x: number, y: number, w: number, h: number, url: string) {
    if (!/^https?:\/\//i.test(url)) return;
    const ctx = this.doc.context;
    const a = ctx.register(ctx.obj({ Type: "Annot", Subtype: "Link", Rect: [x, this.H - y - h, x + w, this.H - y], Border: [0, 0, 0],
      A: { Type: "Action", S: "URI", URI: L.PDFString.of(url) } }));
    const annots = this.page.node.lookupMaybe(L.PDFName.of("Annots"), L.PDFArray);
    if (annots) annots.push(a); else this.page.node.set(L.PDFName.of("Annots"), ctx.obj([a]));
  }

  /** Finish: run `footer` on every page (it gets the page number and the count), and return the file. */
  async save(footer?: (p: Paper, n: number, of: number) => void): Promise<Uint8Array> {
    if (footer) this.pages.forEach((pg, i) => { this.page = pg; footer(this, i + 1, this.pages.length); });
    return await this.doc.save();
  }
}
