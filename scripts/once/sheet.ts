/* A filing made on an agency's own site, as a sheet of ours (src/once/lines.ts, SITES): what's asked for it, in the
   library's order, with a place beside it for the answer. Laid out here once, when the guides are built, and drawn the same on
   the page (src/site/desk.ts) and in the saved file (src/site/desk-pdf.ts). It names the site it's for, and has none of an
   agency's own marks: nobody should take it for a form to send in. Points from the page's top left. */
import type { Box } from "../../src/forms/boxes.ts";
import type { SheetPage } from "../../src/sheet.ts";

/** t: words at a baseline (look 0, the title; 1, who it's for; 2, what's asked). b: the box an answer stands in. */
export type Own = { t: [page: number, x: number, y: number, size: number, look: 0 | 1 | 2, words: string][]; b: [page: number, x: number, y: number, w: number, h: number][] };
const W = 612, H = 792, LEFT = 54, ASK = 194, AT = 262, WIDE = W - LEFT - AT, FIRST = 13.4, GAP = 6, END = H - 44;
// Helvetica's own widths, space to tilde, in thousandths of its size
const HELV = "278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584".split(" ").map(Number);
export const wide = (s: string, size: number): number => [...s].reduce((n, c) => n + (HELV[c.charCodeAt(0) - 32] ?? 556), 0) * size / 1000;
function wrap(s: string, size: number, w: number): string[] { const out: string[] = []; let row = ""; for (const x of s.split(/\s+/)) { const next = row ? `${row} ${x}` : x; if (!row || wide(next, size) <= w) row = next; else { out.push(row); row = x; } } return row ? [...out, row] : out; }

/** Answers that run long: an address (an email's isn't), a person with theirs, what the business does. A question takes a word. */
const LONG = /address|location|owner|officer|member|partner|contact|description|activit|responsible|persons?\b|maintains|ownership|payroll/i;
export function sheetOf(title: string, agency: string, site: string, lines: readonly { id: string; ask: string }[]): { p: (SheetPage & { g: string })[]; o: Own; boxes: Record<string, Box[]> } {
  const o: Own = { t: [], b: [] }, boxes: Record<string, Box[]> = {}; let page = 0, y = 70;
  const head = () => { for (const s of wrap(title, 19, W - 2 * LEFT)) { o.t.push([page, LEFT, y, 19, 0, s]); y += 23; } y -= 3; for (const s of [agency, `Filed on the agency's own site: ${site}`]) { for (const r of wrap(s, 10, W - 2 * LEFT)) { o.t.push([page, LEFT, y, 10, 1, r]); y += 14; } } y += 12; };
  head();
  for (const l of lines) {
    const ask = wrap(l.ask, 9, ASK), n = !/\?$/.test(l.ask) && LONG.test(l.ask.replace(/e-?mail address(\(es\))?/gi, "")) ? 2 : 1, h = Math.max(n === 2 ? 32 : 20, 20 + (ask.length - 1) * 11); if (y + h > END) { page++; y = 70; head(); }
    ask.forEach((s, i) => o.t.push([page, LEFT, +(y + FIRST + i * 11).toFixed(1), 9, 2, s])); o.b.push([page, AT, +y.toFixed(1), WIDE, h]);
    boxes[l.id] = [{ at: { page, x: AT + 9, y: +(H - y - FIRST).toFixed(1), w: WIDE - 18, size: 10, lines: n, lead: 12 } }]; y += h + GAP;
  }
  return { p: Array.from({ length: page + 1 }, () => ({ w: W, h: H, t: [1, 0, 0, -1, 0, H], g: "" })), o, boxes };
}
