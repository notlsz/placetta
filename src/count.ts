/** A count with its noun, in the singular for one: "1 license", "3 licenses", "0 documents". Until 2026-12-09 (bug hunt)
 *  the app said "1 licenses approved", "needs 1 documents from you", "its 1 licenses" and "About 1 hours saved": a count
 *  was written for the values its author pictured, as days were until that morning (nDays, src/time.ts). */
export const nOf = (n: number, one: string, many = `${one}s`) => `${n} ${Math.abs(n) === 1 ? one : many}`;
