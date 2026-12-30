/* A removed store's staff (docs/AUTONOMY.md item 150, 2026-12-30). A staff-credential list (a food handler card, RBS:
   one row per person on their own clock, src/staffClock.ts) is the business's, and one list can hold the crew of several
   stores. Before this, removing a closed store (Remove it on its page, or remove_store) left the rows of people who
   worked only there, so the morning kept reminding them of a card for a shop that's gone; and a list that the removed
   store happened to hold was dropped whole, the other stores' crew with it.

   Now each row the point of sale filled knows where that person works: Square's team member keeps the locations it is
   assigned to ("The explicit locations that the team member is assigned to", TeamMemberAssignedLocations.location_ids,
   read 2026-12-30 on developer.squareup.com), and a person assigned to all current and future locations has none, so
   is never read as working at one store (integrations pos.ts squareStaff, `at`). The removal's own confirmation card
   names the people Square has at that store only, and the same tap takes their rows off; a row with no `at` (typed by
   the owner, from Toast, from a person on every location) is never touched, and a list that also holds anyone at
   another store stays, without the removed store's people. Fail closed: only a row whose every place is this store.

   Pure; tested in scripts/agent-test.ts. */
import { B, type Bi } from "./bi";
import { samePlace } from "./connectorFacts";
import type { CheckItem, Workspace } from "./model";

/** The roster's places on a row, checked as an app's addresses: at most 10, each a short line. */
export function cleanAt(v: unknown): string[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const out = v.filter((x): x is string => typeof x === "string").map(x => x.replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim()).filter(x => x && x.length <= 200);
  return out.length && out.length === v.length ? [...new Set(out)].slice(0, 10) : undefined;
}

const atOnly = (c: CheckItem, address: string) => !!c.clock && Array.isArray(c.at) && c.at.length > 0 && c.at.every(a => samePlace(address, a));
const atOther = (c: CheckItem, address: string) => !!c.clock && Array.isArray(c.at) && c.at.some(a => !samePlace(address, a));

export type StaffOff = { app: string; list: Bi; rows: string[]; names: string[]; from: string };

/** The rows a store's removal takes off: on each staff-credential list that isn't done, the people the point of sale has
 *  at this store only. */
export function staffOnlyAt(w: Workspace, storeId: string): StaffOff[] {
  const s = (w.stores ?? []).find(x => x.id === storeId);
  if (!s?.address) return [];
  const out: StaffOff[] = [];
  for (const a of w.apps) {
    if (a.status === "approved") continue;
    const rows = (a.checklist ?? []).filter(c => atOnly(c, s.address));
    if (rows.length) out.push({ app: a.id, list: a.name, rows: rows.map(c => c.id), names: rows.map(c => c.label.en), from: rows.find(c => c.atFrom)?.atFrom ?? "The point of sale" });
  }
  return out;
}

/** The lists the removed store holds that also hold someone the point of sale has at another store: they stay. */
export function sharedLists(w: Workspace, storeId: string): string[] {
  const s = (w.stores ?? []).find(x => x.id === storeId);
  if (!s?.address) return [];
  return (s.apps ?? []).filter(id => w.apps.find(a => a.id === id)?.checklist?.some(c => atOther(c, s.address)));
}

const names = (xs: string[]) => (xs.length <= 4 ? xs.join(", ") : `${xs.slice(0, 4).join(", ")} and ${xs.length - 4} more`);
const namesZh = (xs: string[]) => (xs.length <= 4 ? xs.join("、") : `${xs.slice(0, 4).join("、")} 等 ${xs.length} 人`);

/** The removal card's lines for the store's staff: who comes off which list, and a shared list that stays. */
export function staffOffLines(w: Workspace, storeId: string): Bi[] {
  const off = staffOnlyAt(w, storeId), shared = sharedLists(w, storeId);
  return [
    ...off.map(o => B(`Take ${names(o.names)} off ${o.list.en}: ${o.from} has them at this location only, so nobody reminds them of a card for it`,
      `将 ${namesZh(o.names)} 从${o.list.zh}中移除：${o.from} 显示其只在此门店工作，不再提醒其办证`)),
    ...shared.map(id => { const a = w.apps.find(x => x.id === id)!; return B(`Keep ${a.name.en} for the people who work at your other stores`, `保留${a.name.zh}，供其他门店的员工使用`); }),
  ];
}

/** The removal's change with what its card says about the store's staff: the rows to take off and the lists that stay
 *  (applied by src/core.ts applyChange, which reads no address itself). */
export function removeStore(w: Workspace, storeId: string): { op: "remove_store"; store: string; staff?: { app: string; rows: string[] }[]; keep?: string[] } {
  const staff = staffOnlyAt(w, storeId).map(o => ({ app: o.app, rows: o.rows })), keep = sharedLists(w, storeId);
  return { op: "remove_store", store: storeId, ...(staff.length ? { staff } : {}), ...(keep.length ? { keep } : {}) };
}
