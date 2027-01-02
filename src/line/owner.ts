/* The owner's side of the line outside (crowd.ts, supabase/migrations/20261231233000_door_lines.sql): what the page outside says of
   a store, worked out from the store's own record so nobody keeps it in step by hand. Pure; scripts/line-test.mjs holds it. */
import { cityOf } from "../smart";
import type { Road } from "../road/road";
import { opensOn } from "../road/room";
import type { Store, Workspace } from "../model";

export type OwnerLine = { code: string; store_id: string; name: string; name_zh: string; place: string; opens: string; opened: boolean; way: string; sign: number; paper: number; gift: string; shut: boolean; total: number; /** how many got in since this device was last here */ since: number };
export type Outside = Pick<OwnerLine, "name" | "name_zh" | "place" | "opens" | "opened" | "way" | "paper">;

/** What a passer-by may know: the name on the sign, the city, the month (the day, once its owner has picked one), and how much of
 *  the paper is off the glass. Never an address, a license or a number of them. */
export function outside(store: Store, ws: Pick<Workspace, "business">, road: Road | null): Outside {
  const en = (ws.business?.en || store.name.en || "").trim(), zh = (ws.business?.zh || "").trim(), end = road ? opensOn(store, road) : null, all = road?.gates.length ?? 0, done = road?.gates.filter(g => g.state === "done").length ?? 0, picked = !!end && end === store.openDay;
  return { name: (en || zh || "A new store").slice(0, 60), name_zh: zh && zh !== en ? zh.slice(0, 60) : "", place: (cityOf(store.address ?? "") ?? "").slice(0, 60), opens: end ? (picked ? end : end.slice(0, 7)) : "", opened: store.stage === "open", way: "cafe", paper: all ? Math.round(done / all * 100) : 0 };
}
/** What changed since the page outside last heard, or null. A date that isn't known takes nothing back. */
export function changed(l: OwnerLine, o: Outside): Partial<Outside> | null { const d = Object.fromEntries((Object.keys(o) as (keyof Outside)[]).filter(k => o[k] !== l[k] && !(k === "opens" && !o.opens) && !(k === "name" && !o.name)).map(k => [k, o[k]])) as Partial<Outside>; return Object.keys(d).length ? d : null; }
/** Where the code leads. */
export const lineUrl = (code: string) => `https://www.placetta.com/line?s=${code}`;
/** What the sample workspace shows: a line nobody is in, and its page says so. */
export const SAMPLE_LINE: OwnerLine = { code: "sample", store_id: "", name: "Moonleaf Tea", name_zh: "", place: "San Jose", opens: "", opened: false, way: "cafe", sign: 2, paper: 0, gift: "", shut: false, total: 37, since: 12 };
