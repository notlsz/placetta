/* The holidays, by the reader's own date: December 1 to January 6. While they last, Odelia wears her maroon Christmas
   hat whenever she isn't dressed for a step (idle, thinking, the happy "done"), and every store's Odelia wears a green
   one. The landing page's crew row is dressed on the same days (site/crew.js), with a reindeer and a gingerbread man.
   ?xmas=1 or ?xmas=0 in the address shows either, any day, for the rest of the visit. */

/** Whether a date falls in the holidays: December 1 to January 6, inclusive. */
export function festive(d: Date): boolean {
  const m = d.getMonth();
  return m === 11 || (m === 0 && d.getDate() <= 6);
}

/** ?xmas=1 or ?xmas=0, kept for the visit (the app moves between pages without a reload). */
function asked(): boolean | null {
  try {
    const q = new URLSearchParams(location.search).get("xmas");
    if (q === "1" || q === "0") sessionStorage.setItem("placetta-xmas", q);
    const v = q === "1" || q === "0" ? q : sessionStorage.getItem("placetta-xmas");
    return v === "1" ? true : v === "0" ? false : null;
  } catch {
    return null;
  }
}

/** Whether it is the holidays now, read once when the app loads. */
export const XMAS: boolean = typeof window === "undefined" ? false : asked() ?? festive(new Date());
