/* A till's days, read back from yesterday in stretches as long as it can answer in one go. A small shop's year comes in a few
   asks; a chain that rings up twenty thousand orders a day comes a day at a time, newest first, and each stretch is kept as it
   arrives, so the page is of use after the first one. Pure but for what it is handed (scripts/run-test.ts). */
import { plus } from "./forecast";

export type Stretch<R> = { rows: R[]; /** false when the time ran out: the rows are whole days all the same */ complete: boolean };
/** `most`: how many times the till is asked in one sitting. Answers how far back it got, and whether that is all of it. */
export async function pull<R>(o: { from: string; to: string; ask: (from: string, to: string) => Promise<Stretch<R>>; keep: (rows: R[], from: string) => Promise<void>; stop?: () => boolean; most?: number; first?: number }): Promise<{ back: string; done: boolean }> {
  // a stretch it couldn't answer isn't asked for again: it settles on the longest one it can
  let end = o.to, span = o.first ?? 21, most = 120, back = plus(o.to, 1);
  for (let i = 0; i < (o.most ?? 40) && end >= o.from && !o.stop?.(); i++) {
    const at = plus(end, 1 - span), start = at < o.from ? o.from : at, r = await o.ask(start, end); if (r.rows.length) await o.keep(r.rows, start);
    if (r.complete || start === end) { back = start; end = plus(start, -1); if (r.complete) span = Math.min(most, span * 2); } else { most = Math.max(1, span - 1); span = Math.max(1, Math.floor(span / 3)); }
  }
  return { back, done: end < o.from };
}
/** What is still to be read: the days since the last one kept, then the ones before the first. */
export function missing(kept: string[], today: string, back = 400): { from: string; to: string }[] {
  const all = [...kept].sort(), yes = plus(today, -1), far = plus(today, -back); if (!all.length) return [{ from: far, to: yes }]; const first = all[0], last = all[all.length - 1], out: { from: string; to: string }[] = [];
  // the last one kept is asked for again: it may have been read before the store had closed
  if (last < yes) out.push({ from: last, to: yes }); if (first > far) out.push({ from: far, to: plus(first, -1) }); return out;
}
