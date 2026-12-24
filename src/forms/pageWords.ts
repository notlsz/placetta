/* The words printed around each box of a fillable PDF, the way a person reads them: the label just over the box or left
   of it, the option text right of a tick box, and the heading of the section the box sits in ("OWNER INFORMATION",
   "Workers' Compensation Insurance"). The heading is what decides most of what a box's own words leave open: a bare
   "Telephone" under "Contact person" is the contact's, under "Business location" the business's.

   Works on any PDF.js document (pdfjs-dist), so the learner (scripts/forms-learn.mts), Odelia's server (the forms
   function, supabase/functions/forms) and the tests read a page identically. Measured: docs/eval-forms.json. */

import type { BoxSeen } from "./meaning";

type Item = { str: string; x: number; y: number; w: number; h: number };
type Line = { text: string; x0: number; x1: number; y: number; h: number };
/** A box read off its page, keyed like the PDF's own fields (a radio button by its field and value). */
export type PageBox = { key: string; box: BoxSeen };

/** A printed line that reads as a section heading: short, and set in capitals, larger type, or named as a part. */
function isHeading(l: Line, bodyH: number): boolean {
  const t = l.text.trim(), words = t.split(/\s+/).length, letters = t.replace(/[^A-Za-z]/g, "");
  if (t.length < 4 || t.length > 80 || words > 10 || /[_]{3,}|\.{4,}/.test(t)) return false;
  const caps = letters.length >= 5 && letters.replace(/[^A-Z]/g, "").length / letters.length >= 0.8;
  const big = l.h >= bodyH * 1.18;
  const named = /^(section|part|schedule|step)\s+[\dA-Z]+\b/i.test(t) || /\b(information|info|details|contact|ownership|location|address(es)?)\s*:?$/i.test(t) && words <= 5;
  return caps || big || named;
}

/** Every box of the document, with what is printed around it and the heading over it, in reading order. */
export async function pageWords(doc: { numPages: number; getPage(n: number): Promise<any> }): Promise<PageBox[]> {
  const out: PageBox[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const items: Item[] = (await page.getTextContent()).items.flatMap((i: any) => (i.str?.trim() ? [{ str: i.str.trim(), x: i.transform[4], y: i.transform[5], w: i.width, h: Math.abs(i.transform[3]) || 8 }] : []));
    // one line's pieces joined as printed: a word the PDF splits into two pieces ("Le" + "gal") is one word again
    const join = (ts: Item[]) => [...ts].sort((p, q) => (Math.abs(q.y - p.y) > 2 ? q.y - p.y : p.x - q.x)).reduce((s, t, k, a) => s + (k && (Math.abs(a[k - 1].y - t.y) > 2 || t.x - (a[k - 1].x + a[k - 1].w) > Math.max(1.5, t.h * 0.3)) ? " " : "") + t.str, "");
    // the page's printed lines, for headings: pieces on one baseline, split where a wide gap separates two columns
    const lines: Line[] = [];
    for (const t of [...items].sort((p, q) => (Math.abs(q.y - p.y) > 2 ? q.y - p.y : p.x - q.x))) {
      const l = lines[lines.length - 1];
      if (l && Math.abs(l.y - t.y) <= 2 && t.x - l.x1 < 40) { l.text += (t.x - l.x1 > Math.max(1.5, t.h * 0.3) ? " " : "") + t.str; l.x1 = t.x + t.w; l.h = Math.max(l.h, t.h); }
      else lines.push({ text: t.str, x0: t.x, x1: t.x + t.w, y: t.y, h: t.h });
    }
    const hs = items.map(t => t.h).sort((a, b) => a - b), bodyH = hs[Math.floor(hs.length / 2)] ?? 8;
    const heads = lines.filter(l => isHeading(l, bodyH));
    const seen = new Set<string>();
    for (const a of await page.getAnnotations() as any[]) {
      if (a.subtype !== "Widget" || !a.fieldName) continue;
      const kind = a.fieldType === "Tx" ? "box" : a.fieldType === "Ch" ? "choice" : a.checkBox ? "check" : a.radioButton ? "radio" : null;
      if (!kind) continue;
      const value = kind === "radio" ? String(a.buttonValue ?? "") : "";
      const key = kind === "radio" ? `${a.fieldName}=${value}` : a.fieldName;
      if (seen.has(key)) continue;
      seen.add(key);
      const [x0, y0, x1, y1] = a.rect as number[], mid = (y0 + y1) / 2;
      const left = items.filter(t => t.x + t.w <= x0 + 2 && x0 - (t.x + t.w) < 230 && Math.abs(t.y + t.h / 2 - mid) < Math.max(7, (y1 - y0) / 2));
      // above: the one printed line nearest over the box (a box's label sits just over it), not every line above
      const over = items.filter(t => t.y >= y1 - 2 && t.y - y1 < 26 && t.x < x1 && t.x + t.w > x0 - 10);
      const top = over.length ? Math.min(...over.map(t => t.y)) : 0;
      const above = over.filter(t => Math.abs(t.y - top) < 2.5);
      const right = kind === "check" || kind === "radio" ? items.filter(t => t.x >= x1 - 2 && t.x - x1 < 120 && Math.abs(t.y + t.h / 2 - mid) < 7) : [];
      const tail = (t: string, k: number) => t.length <= k ? t : t.slice(t.indexOf(" ", t.length - k) + 1);
      const printed = [tail(join(above), 160), tail(join(left), 110), join(right).slice(0, 60)].filter(Boolean).join(" | ");
      // the heading: the nearest heading line above the box, over its column, and not the box's own label
      const head = heads.filter(l => l.y > y1 + 1 && l.y - y1 < 260 && l.x0 < x1 && l.x1 > x0 - 260 && !(over.length && Math.abs(l.y - top) < 2.5)).sort((p, q) => p.y - q.y)[0];
      out.push({ key, box: { name: a.fieldName, tip: a.alternativeText || undefined, printed: printed || undefined, ...(head ? { heading: head.text.slice(0, 90) } : {}), kind,
        ...(a.maxLen ? { max: a.maxLen } : {}), ...(a.options?.length ? { options: a.options.map((o: any) => String(o.displayValue ?? o.exportValue)).slice(0, 40) } : {}),
        page: n - 1, at: [x0, y0, x1, y1] as [number, number, number, number], ...(value ? { value } : {}) } });
    }
    page.cleanup?.();
  }
  return out.sort((p, q) => (p.box.page! - q.box.page!) || (Math.abs(p.box.at![3] - q.box.at![3]) > 4 ? q.box.at![3] - p.box.at![3] : p.box.at![0] - q.box.at![0]));
}
