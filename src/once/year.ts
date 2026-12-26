/* A paper printed for one year (`year` in the library): California's LLC tax voucher is one tax year's, Seattle's license one calendar
   year's. Another year's is the wrong paper, and money sent with it is credited to the wrong year. So the year a store needs is worked
   out from its own day, and until it has said one, from a company that isn't formed yet and a store that isn't open: two weeks from now.
   The free plan's page counts its forms by this before anybody has answered (src/site/plan.ts), and the questions rule one out by it
   (lines.ts, notFor). scripts/forms-fresh.mts asks every night whether next year's is out. */
export type Said = { made?: string; since?: string; open?: string };
const plus = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days).getFullYear();
const day = (iso?: string): Date | null => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso?.trim() ?? ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const NEEDS: Record<string, (a: Said, now: Date) => number> = {
  // The tax is owed from the year the state forms the company, but not for "15 days or less" with no business done in them (Form 568's booklet,
  // "Exceptions to Filing Form 568", ftb.ca.gov): formed on December 17 or later, the first year that's owed is the next one.
  "ca-ftb-3522": (a, now) => { const d = day(a.since); return a.made === "yes" ? Math.max(d ? plus(d, 15) : 0, now.getFullYear()) : plus(now, 15); },
  // "The license is for the calendar year, January through December" (the application's first page): the one the store opens in.
  "sea-business-license": (a, now) => day(a.open)?.getFullYear() ?? plus(now, 15),
};
/** The year of the paper this store needs; 0 for a form that isn't one year's. */
export const yearNeeded = (id: string, now: Date, a: Said = {}): number => NEEDS[id]?.(a, now) ?? 0;
