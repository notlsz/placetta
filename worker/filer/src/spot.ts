// Where Odelia worked, on the page's own picture (2026-12-07, the founder: "let users easily understand ok this is what
// odelia is seeing, accessing, clicking on or working on"). The live view shows a saved picture of each agency page
// (run.ts proof: the whole page, top to bottom). A fill or a press is logged with the box it touched, as fractions of
// that whole page, so the app can draw her frame and cursor on the picture where she really was (src/shotSpot.ts).
// Only numbers: no selector, no text. Pure, and clamped where it is computed (docs/LESSONS.md): a box that isn't on
// the page, a page with no size, NaN or infinity give no spot rather than a wrong one.

/** [left, top, width, height], each a fraction of the whole page (0 to 1, four decimals). */
export type Spot = [number, number, number, number];
export type Box = { x: number; y: number; width: number; height: number };
/** The page as the browser has it: how far it is scrolled, and the whole document's size. */
export type Doc = { sx: number; sy: number; w: number; h: number };

const r4 = (n: number) => Math.round(n * 10000) / 10000;
const unit = (n: number) => Math.min(1, Math.max(0, n));

/** box: the element's box in the window (Playwright's boundingBox). */
export function spotOf(box: Box | null | undefined, doc: Doc | null | undefined): Spot | undefined {
  if (!box || !doc) return undefined;
  const v = [box.x, box.y, box.width, box.height, doc.sx, doc.sy, doc.w, doc.h];
  if (!v.every(Number.isFinite) || doc.w <= 0 || doc.h <= 0 || box.width <= 0 || box.height <= 0) return undefined;
  const left = unit((box.x + doc.sx) / doc.w), top = unit((box.y + doc.sy) / doc.h);
  const right = unit((box.x + doc.sx + box.width) / doc.w), bottom = unit((box.y + doc.sy + box.height) / doc.h);
  // wholly off the page's picture (a box in a fixed bar scrolled out of the document's own size): no spot
  if (right <= left || bottom <= top) return undefined;
  return [r4(left), r4(top), r4(right - left), r4(bottom - top)];
}
