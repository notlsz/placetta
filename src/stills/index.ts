import type { SheetGeo } from "../sheet";

/* The forms nearly every plan opens on, drawn ahead (scripts/sheet-still.py): a picture of the page and its boxes, 100 KB
   in all, in place of the PDF and the two megabytes that read it. The page and its boxes are the PDF's own
   (npm run test:sheet fails when the agency's file is no longer the one that was drawn). */
export type Still = { url: string; page: number; geo: SheetGeo };
export const STILLS: Record<string, () => Promise<Still>> = {
  "irs-ss4": async () => { const [i, g] = await Promise.all([import("./irs-ss4.webp"), import("./irs-ss4.json")]), x = (g.default ?? g) as unknown as Omit<Still, "url">; return { url: i.default, page: x.page, geo: x.geo }; },
};
