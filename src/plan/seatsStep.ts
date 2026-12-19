// Seats that arrive after the plan (docs/AUTONOMY.md item 9, 2026-12-14). A plan made before anyone knew how many people
// a store holds keeps the place of assembly permit as a line with its condition ("if 50 or more people will gather...").
// When the count comes in later (a floor plan Odelia read and its "Seats" fact, the owner's answer, or a store's own
// seats with several stores), the permit is added to that store's plan by itself, with the reason on the step, and the
// condition line beside it goes. Before this, the owner had to notice the line, count, decide it applied and ask for it.
// Fail closed as the plan is (src/plan/ask.ts): a step is added only with a current quote from the agency's page; with
// none, the condition line stays. Never for a store whose plan already holds it or whose owner said it isn't needed, a
// truck, a stall, a home kitchen or a store already open. Pure: the caller applies the workspace and says what was added.
import { B, type Bi } from "../bi";
import { audit } from "../core";
import type { Application, Store, Workspace } from "../model";
import { formById, placesOf, segmentOf } from "../forms/registry";
import { atHome, eventStall, fromForm, mobileFood } from "./preview";
import { ASSEMBLY_AT, seatsFact } from "./seats";

const SEATS_LABEL = /^(number of )?seats$/i;

/** What the business does, in its own words: what it told Placetta at the start, else its name. */
const whatOf = (w: Workspace) => w.meta?.what || w.facts.find(f => f.id === "f-sell")?.value.en || w.business.en;

/** The people a store holds and where that count came from: the store's own seats, or, with one store, the Seats fact. */
export function storeSeats(w: Workspace, s: Store): { n: number; from: Bi } | undefined {
  if (typeof s.seats === "number" && s.seats > 0) return { n: s.seats, from: B(`the seats on file for ${s.name.en}`, `${s.name.zh}登记的座位数`) };
  const stores = w.stores ?? [];
  if (stores.length > 1) return undefined;
  const n = seatsFact(w.facts, w.locations.length);
  if (n === undefined) return undefined;
  const f = w.facts.find(x => SEATS_LABEL.test(x.label.en.trim()))!;
  const src = f.source.en && !/^you told me$/i.test(f.source.en) ? f.source : undefined;
  return { n, from: src ? B(`the Seats on file (${src.en.replace(/^From /, "from ")})`, `资料中的座位数（${src.zh}）`) : B("the Seats on file", "资料中的座位数") };
}

export type SeatsAdded = { store: string; app: string; form: string; seats: number; at: number; why: Bi };

/** Every store whose seats now make it a place of assembly and whose plan doesn't hold the city's permit yet: the permit
 *  added as a step of that store's plan, with why on it. Returns the workspace unchanged when there is nothing to add. */
export function seatsSteps(w: Workspace, today: string): { ws: Workspace; added: SeatsAdded[] } {
  const what = whatOf(w);
  if (mobileFood(what) || eventStall(what) || atHome(what)) return { ws: w, added: [] };
  const segment = segmentOf(what), stores = w.stores ?? [];
  let ws = w;
  const added: SeatsAdded[] = [];
  for (const s of stores) {
    // an open store is already operating under what it holds: its permits on file are the store check's (src/stores)
    if (s.stage !== "opening") continue;
    const seats = storeSeats(ws, s);
    if (!seats) continue;
    const where = placesOf(s.address).find(p => ASSEMBLY_AT[p] && seats.n >= ASSEMBLY_AT[p].people);
    if (!where) continue;
    const { people, form } = ASSEMBLY_AT[where];
    const f = formById(form);
    if (!f || (f.segments && !f.segments.includes(segment))) continue;
    // already in this store's plan (any status, a preview row included), or the owner said it doesn't apply
    const mine = (a: Application) => a.official === form && (stores.length <= 1 || (s.apps ?? []).includes(a.id));
    if (ws.apps.some(mine)) continue;
    if ((ws.declined ?? []).some(d => d.official === form && (!d.store || d.store === s.id))) continue;
    const row = fromForm(f, today);
    // fail closed: no current quote from the agency's page, no step (the condition line stays as it was)
    if (row.abstain || !row.source.quote) continue;
    const id = ws.apps.some(a => a.id === row.id) ? `${row.id}-${s.id}` : row.id;
    const why = B(
      `Added because ${seats.from.en} says ${seats.n}, and ${f.agency.en} asks for this at ${people} or more: "${row.source.quote}"`,
      `已加入：${seats.from.zh}为 ${seats.n}，${f.agency.zh}规定 ${people} 人或以上需办理此项：“${row.source.quote}”`);
    const app: Application = { ...row, id, next: why };
    ws = {
      ...ws, apps: [...ws.apps, app],
      stores: (ws.stores ?? []).map(x => (x.id === s.id ? { ...x, apps: [...new Set([...(x.apps ?? []), id])] } : x)),
      // the first plan's condition line is the first store's: now a step, it isn't said again as an "if"
      ...(ws.firstPlan?.also && s.id === stores[0]?.id ? { firstPlan: { ...ws.firstPlan, also: ws.firstPlan.also.filter(l => l.id !== "life-assembly") } } : {}),
    };
    added.push({ store: s.id, app: id, form, seats: seats.n, at: people, why });
  }
  return { ws, added };
}

/** The seats an owner typed on the store's page (docs/AUTONOMY.md item 36): a whole number of people, 1 to 99,999, as
 *  Odelia's update_store takes it; "" clears it (null); anything else is refused (undefined). "1,200" and " 60 " count. */
export function seatsTyped(text: string): number | null | undefined {
  const t = text.trim().replace(/,(?=\d{3}\b)/g, "");
  if (!t) return null;
  if (!/^\d{1,5}$/.test(t)) return undefined;
  const n = Number(t);
  return n >= 1 && n <= 99999 ? n : undefined;
}

/** The store with its seats set (or cleared, with null): what the store's page saves, through the same patch as every
 *  store change, before seatsApplied brings the permit those seats call for (src/Stores.tsx StoreSeats). */
export const withSeats = (s: Store, n: number | null): Store => {
  if (n !== null) return { ...s, seats: n };
  const { seats: _gone, ...rest } = s;
  return rest;
};

/** The same, with a line in the audit trail for each step added (who added it, which, why): what a run applies. */
export function seatsApplied(w: Workspace, today: string): { ws: Workspace; added: SeatsAdded[] } {
  const r = seatsSteps(w, today);
  return { added: r.added, ws: r.added.reduce((acc, a) => audit("agent", B("Added to the plan", "加入计划"), acc.apps.find(y => y.id === a.app)!.name, a.why)(acc), r.ws) };
}
