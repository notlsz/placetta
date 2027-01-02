import { createContext, type ReactNode } from "react";
import type { Store, Workspace } from "../model";
import { LIKE_IT, ANOTHER_PLACE, ANOTHER_TRADE, A_TABLE } from "./kinds";
import { kindOf } from "./parts";
import { firstRoad, roadOf, type Road } from "./road";
import type { Evidence } from "../smart";

/* Home is the store. Which store it is, and whether the photographs are of its kind at all: a place with a counter, tables
   and a sign over a door (ahead.ts). Anything else keeps Home without a room rather than stand in somebody else's shop.
   Pure (scripts/road-test.ts); what it looks like is HomeRoom.tsx. */

/** What the desk stands in, when it stands in a store (src/Desk.tsx). */
export const Room = createContext<ReactNode>(null);

const FOOD = new Set(["kitchen", "serve", "aprons"]);
/** Is this store of a kind the photographs are of? Told by what they said they're opening and what it's called; and by a
 *  food license in its plan, as long as nothing says it is a truck, a stall or a factory. */
export function likeTheRoom(w: Workspace, s: Store): boolean {
  const say = [w.firstPlan?.what, w.business.en, w.business.zh, s.name.en, s.name.zh].filter(Boolean).join(" ");
  if (ANOTHER_PLACE.test([w.firstPlan?.what, s.name.en, s.name.zh].filter(Boolean).join(" ")) || w.firstPlan?.why === "manufactures" || w.firstPlan?.why === "imports" || (ANOTHER_TRADE.test(say) && !A_TABLE.test(say))) return false;
  return LIKE_IT.test(say) || w.apps.some(a => (s.apps ?? []).includes(a.id) && FOOD.has(kindOf(a.name)));
}

/** The store Home stands in: the one the thing on the desk belongs to, or the one that opens next. */
export function homeStore(w: Workspace, app: string | undefined, today: string, ev: Evidence = {}): { store: Store; road: Road } | null {
  const own = app ? (w.stores ?? []).find(s => (s.apps ?? []).includes(app)) : undefined, road = own && roadOf(own, w, today, ev), pick = own && road ? { store: own, road } : firstRoad(w, today, ev);
  return pick && likeTheRoom(w, pick.store) ? pick : null;
}

/** The day a store opens: the one its owner picked, as long as the permits are due in by then; else the day the last of them is. */
export const opensOn = (s: Pick<Store, "openDay">, road: Pick<Road, "end">): string | null => (s.openDay && (!road.end || s.openDay >= road.end) ? s.openDay : road.end);

/** What has been approved since this device last stood in the store, oldest first. Nothing on a first visit: everything
 *  there is simply how the store is. */
export function newlyReal(road: Road, seen: readonly string[] | null): string[] { return seen ? road.gates.filter(g => g.state === "done" && !seen.includes(g.id)).map(g => g.id) : []; }
/** The road as it was before these came in: each of them still the agency's. */
export const before = (road: Road, ids: readonly string[]): Road => ids.length ? { ...road, gates: road.gates.map(g => (ids.includes(g.id) ? { ...g, state: "agency" } : g)) } : road;
