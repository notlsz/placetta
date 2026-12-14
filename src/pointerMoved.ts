/* A row that selects on hover (Settings' categories) opens only when the pointer itself moved onto it. A row the page
   draws or scrolls under a pointer that hasn't moved opens nothing (Dec 9: Settings opened from "Set up two-step
   sign-in" drew its list under the pointer, and the row beneath it, Connections, took over the Security section asked
   for). Pure, so test:lessons holds it. */

export type Pt = { x: number; y: number };

const samePt = (a: Pt | null, x: number, y: number) => !a || (Math.abs(a.x - x) < 0.5 && Math.abs(a.y - y) < 0.5);

/** Whether a pointer event on a row is the pointer arriving by its own move: a move (pointermove) is compared with where
 *  the pointer was before it, an arrival (pointerenter) with where it is now; with no place known yet, it isn't. */
export const movedHere = (type: string, x: number, y: number, before: Pt | null, now: Pt | null): boolean =>
  !samePt(type === "pointermove" ? before : now, x, y);
