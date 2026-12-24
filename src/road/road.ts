import { openingPath, why, type Evidence } from "../smart.ts";
import type { Application, Bi, Store, Workspace } from "../model";

/* One store's licenses in the order they finish, which is what its view shows (RoadView.tsx) and the bar under it counts.
   Everything here comes from the workspace; nothing is shown that isn't on file.

   - A store still opening: each of its applications, placed by the day it should be in hand (openingPath, the same count
     that gives the opening date). Approved ones come first.
   - A store that is open: the year ahead. Each certificate and permit on file, on the day it runs out. */

/** done: approved. you: it waits on the owner. agency: the agency has it. odelia: she is on it. later: it waits for another. */
export type GateState = "done" | "you" | "agency" | "odelia" | "later";
export type Gate = { id: string; app?: string; name: Bi; line: Bi; state: GateState; days: number };
/** at: the first license that isn't approved yet; gates.length when all are. days: how far the end is; null when it isn't known. */
export type Road = { kind: "opening" | "year"; gates: Gate[]; at: number; end: string | null; days: number | null };

const dayNum = (iso: string) => Math.floor(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86_400_000);
const isDay = (x: string | undefined): x is string => !!x && /^\d{4}-\d{2}-\d{2}/.test(x);

const stateOf = (a: Application): GateState => a.status === "approved" ? "done" : a.status === "review" ? "agency" : a.status === "waiting" ? "later"
  : a.status === "ready" || a.status === "needs" || (a.yours && a.status !== "filing") ? "you" : "odelia";

/** The most licenses one store's view shows: past that it says less than the list does. */
const MOST = 24;

export function roadOf(s: Store, w: Workspace, today: string, ev: Evidence = {}): Road | null {
  if (s.stage === "opening") {
    const p = openingPath(s, w, today, ev), mine = w.apps.filter(a => (s.apps ?? []).includes(a.id));
    if (!mine.length) return null;
    const chain = new Map(p.chain.map((id, i) => [id, i]));
    const gates = mine.map((a): Gate => ({ id: a.id, app: a.id, name: a.name, line: a.status === "approved" ? { en: `Approved by ${a.agency.en}`, zh: `${a.agency.zh}已批准` } : why(a, w), state: stateOf(a), days: a.status === "approved" ? 0 : Math.max(0, p.ends?.[a.id] ?? 0) }))
      // approved first, then by the day each is in hand; on the same day, what holds the date up comes first
      .sort((x, y) => Number(y.state === "done") - Number(x.state === "done") || x.days - y.days || (chain.get(x.id) ?? 99) - (chain.get(y.id) ?? 99) || x.name.en.localeCompare(y.name.en));
    const at = gates.findIndex(g => g.state !== "done"), cut = at > 6 && gates.length > MOST ? at - 2 : 0;
    const shown = gates.slice(cut, cut + MOST);
    return { kind: "opening", gates: shown, at: at < 0 ? shown.length : at - cut, end: p.landing, days: p.landing ? Math.max(0, dayNum(p.landing) - dayNum(today)) : null };
  }
  const t = dayNum(today), year = (iso: string) => dayNum(iso) - t;
  const line = (d: number): Bi => d < 0 ? { en: `Ran out ${-d} day${d === -1 ? "" : "s"} ago`, zh: `已过期 ${-d} 天` } : d === 0 ? { en: "Runs out today", zh: "今天到期" } : { en: `Runs out in ${d} day${d === 1 ? "" : "s"}`, zh: `${d} 天后到期` };
  const gates = [
    ...s.certs.filter(c => isDay(c.expires)).map(c => ({ id: `c-${c.id}`, name: { en: `${c.person}'s ${c.kind.en}`, zh: `${c.person}的${c.kind.zh}` }, d: year(c.expires) })),
    ...(s.permits ?? []).filter(x => isDay(x.expires)).map((x, i) => ({ id: `p-${i}`, name: x.name, d: year(x.expires!) })),
  ].filter(x => x.d <= 365 && x.d > -365).sort((a, b) => a.d - b.d).slice(0, MOST)
    .map((x): Gate => ({ id: x.id, name: x.name, line: line(x.d), state: x.d <= 30 ? "you" : "later", days: Math.max(0, x.d) }));
  return gates.length ? { kind: "year", gates, at: 0, end: null, days: 365 } : null;
}

/** The store worth opening on: one with something waiting on its owner, the nearest first; then the store that opens
 *  soonest; then the first one with anything on file at all. */
export function firstRoad(w: Workspace, today: string, ev: Evidence = {}): { store: Store; road: Road } | null {
  const all = (w.stores ?? []).map(store => ({ store, road: roadOf(store, w, today, ev) })).filter((x): x is { store: Store; road: Road } => !!x.road);
  const far = (x: { road: Road }) => x.road.days ?? 9999;
  return all.filter(x => x.road.kind === "opening").sort((a, b) => far(a) - far(b))[0] ?? all.sort((a, b) => (a.road.gates[0]?.days ?? 0) - (b.road.gates[0]?.days ?? 0))[0] ?? null;
}
