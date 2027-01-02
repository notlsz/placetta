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
import { seatsCarry, seatsOnFile, type SeatsLine } from "./seatsLines";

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

/** The city's place of assembly permit and the count it starts from, where a business like this one can need it at this
 *  address: a dining room in a city whose own page gives a count, never a truck, a stall or a home kitchen. */
export function assemblyAt(what: string, address: string, n = Infinity): { people: number; form: string } | undefined {
  if (mobileFood(what) || eventStall(what) || atHome(what)) return undefined;
  const where = placesOf(address).find(p => ASSEMBLY_AT[p] && n >= ASSEMBLY_AT[p].people);
  const at = where && ASSEMBLY_AT[where], f = at && formById(at.form);
  return !f || (f.segments && !f.segments.includes(segmentOf(what))) ? undefined : at;
}

/** Why the permit is a step: whose count it is, and the agency's own words for the count it asks from. */
export const assemblyWhy = (from: Bi, n: number, people: number, agency: Bi, quote: string): Bi => B(
  `Added because ${from.en} says ${n}, and ${agency.en} asks for this at ${people} or more: "${quote}"`,
  `已加入：${from.zh}为 ${n}，${agency.zh}规定 ${people} 人或以上需办理此项：“${quote}”`);

export type SeatsAdded = { store: string; app: string; form: string; seats: number; at: number; why: Bi };

/** Every store whose seats now make it a place of assembly and whose plan doesn't hold the city's permit yet: the permit
 *  added as a step of that store's plan, with why on it. Returns the workspace unchanged when there is nothing to add. */
export function seatsSteps(w: Workspace, today: string): { ws: Workspace; added: SeatsAdded[] } {
  const what = whatOf(w);
  const stores = w.stores ?? [];
  let ws = w;
  const added: SeatsAdded[] = [];
  for (const s of stores) {
    // an open store is already operating under what it holds: its permits on file are the store check's (src/stores)
    if (s.stage !== "opening") continue;
    const seats = storeSeats(ws, s);
    if (!seats) continue;
    const at = assemblyAt(what, s.address, seats.n);
    if (!at) continue;
    const { people, form } = at, f = formById(form)!;
    // already in this store's plan (any status, a preview row included), or the owner said it doesn't apply
    const mine = (a: Application) => a.official === form && (stores.length <= 1 || (s.apps ?? []).includes(a.id));
    if (ws.apps.some(mine)) continue;
    if ((ws.declined ?? []).some(d => d.official === form && (!d.store || d.store === s.id))) continue;
    const row = fromForm(f, today);
    // fail closed: no current quote from the agency's page, no step (the condition line stays as it was)
    if (row.abstain || !row.source.quote) continue;
    const id = ws.apps.some(a => a.id === row.id) ? `${row.id}-${s.id}` : row.id;
    const why = assemblyWhy(seats.from, seats.n, people, f.agency, row.source.quote);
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

/** The same, with a line in the audit trail for each step added (who added it, which, why): what a run applies. */
export function seatsApplied(w: Workspace, today: string): { ws: Workspace; added: SeatsAdded[] } {
  const r = seatsSteps(w, today);
  return { added: r.added, ws: r.added.reduce((acc, a) => audit("agent", B("Added to the plan", "加入计划"), acc.apps.find(y => y.id === a.app)!.name, a.why)(acc), r.ws) };
}

export type SeatsRemoved = { store: string; app: string; form: string; seats: number; at: number; words: number; why: Bi };
/** Not yet started by anyone: still a step to do, with no filled copy, no filing and no receipt. */
const UNTOUCHED = new Set(["todo", "draft", "needs", "waiting"]);

/** A copy that started from the original's words (docs/AUTONOMY.md item 101, 2026-12-24). A store copied with no count
 *  of its own took the city's place of assembly permit when the business's words said enough seats ("120-seat
 *  restaurant", src/replicate.ts marks it seatsWords). When that store's own count comes in: under the city's, the step
 *  is taken back with why, since the words were the original's and never this room's; at or over it, the step stays and
 *  now says the store's count. Only a step that came from the words alone and nobody started (a filled copy, a filing, a
 *  receipt, or anything sent or approved keeps it); never one the owner or Odelia added. Back in the plan by itself if a
 *  higher count is given later (seatsSteps). The first plan's step the same way (item 123, src/plan/preview.ts marks it),
 *  held to the store's count or, with one store, the Seats fact. */
export function wordsUndone(w: Workspace, storeId: string): { ws: Workspace; removed: SeatsRemoved[] } {
  const s = (w.stores ?? []).find(x => x.id === storeId);
  // the store's own count, or with one store the Seats fact (a floor plan read, the owner's answer): the first plan's step
  // is held to its own room as its copies' are (item 123)
  const own = s && storeSeats(w, s);
  if (!s || !own) return { ws: w, removed: [] };
  const { n, from } = own;
  const people = (form: string) => Object.values(ASSEMBLY_AT).find(x => x.form === form)?.people;
  let ws = w;
  const removed: SeatsRemoved[] = [];
  for (const a of w.apps) {
    if (a.seatsWords === undefined || !a.official || !(s.apps ?? []).includes(a.id)) continue;
    const at = people(a.official);
    if (at === undefined) continue;
    const { seatsWords: words, ...rest } = a;
    if (n >= at) {
      // the store's own count holds it now: the words no longer decide, so a later count never takes it back
      const kept: Application = { ...rest, ...(a.source.quote && UNTOUCHED.has(a.status) ? { next: assemblyWhy(from, n, at, a.agency, a.source.quote) } : {}) };
      ws = { ...ws, apps: ws.apps.map(x => (x.id === a.id ? kept : x)) };
      continue;
    }
    if (!UNTOUCHED.has(a.status) || a.versions?.length || a.filed || a.receipt) continue;
    const why = B(
      `Taken out because ${from.en} says ${n}, and ${a.agency.en} asks for this at ${at} or more${a.source.quote ? `: "${a.source.quote}"` : ""}. It was in the plan only because the business's words say ${words} seats.`,
      `已移出：${from.zh}为 ${n}，${a.agency.zh}规定 ${at} 人或以上才需办理${a.source.quote ? `：“${a.source.quote}”` : ""}。此前列入计划仅因业务描述写有 ${words} 个座位。`);
    ws = audit("agent", B("Taken out of the plan", "移出计划"), a.name, why)({
      ...ws, apps: ws.apps.filter(x => x.id !== a.id),
      stores: (ws.stores ?? []).map(x => (x.id === s.id ? { ...x, apps: (x.apps ?? []).filter(id => id !== a.id) } : x)),
    });
    removed.push({ store: s.id, app: a.id, form: a.official, seats: n, at, words: words!, why });
  }
  return { ws, removed };
}

/** The owner's own count for one store, typed on the store's page (docs/AUTONOMY.md item 36, 2026-12-19): saved on that
 *  store alone, a line in the audit trail ("you"), and, when the count now reaches the city's, the place of assembly
 *  permit added to that store's plan the same moment, with why on it. Before, a store's seats (from update_store or a
 *  floor plan Odelia read) showed nowhere, so an owner with several stores could neither see nor correct what decides
 *  the permit without asking Odelia. undefined clears the count; anything but a whole number from 1 to 99,999 changes
 *  nothing (ok: false). A lower count never removes a step already in the plan: the owner declines it, as any step. */
export function seatsSet(w: Workspace, storeId: string, n: number | undefined, today: string, carry = true): { ws: Workspace; added: SeatsAdded[]; ok: boolean; lines: SeatsLine[]; removed: SeatsRemoved[] } {
  const s = (w.stores ?? []).find(x => x.id === storeId);
  const valid = n === undefined || (Number.isInteger(n) && n > 0 && n < 100000);
  if (!s || !valid || s.seats === n) return { ws: w, added: [], ok: !!s && valid, lines: [], removed: [] };
  const { seats: _old, ...rest } = s;
  const next: Store = n === undefined ? rest : { ...rest, seats: n };
  const saved = audit("you", n === undefined ? B("Cleared how many it holds", "清除容纳人数") : B("Set how many it holds", "设定容纳人数"), s.name,
    n === undefined ? B("No count on file", "未登记人数") : B(`${n} people`, `${n} 人`))({ ...w, stores: (w.stores ?? []).map(x => (x.id === storeId ? next : x)) });
  // the count on the store's own open forms too (item 100): empty lines, and the old count Placetta wrote; the copy's own
  // form (src/replicate.ts setLocationFacts) fills its lines itself, so it passes carry false
  const c = carry ? seatsCarry(saved, storeId, s.seats ?? seatsOnFile(w, s)) : { ws: saved, lines: [] };
  // a copy's permit that only the original's words put there, now held to this store's own count (item 101)
  const u = wordsUndone(c.ws, storeId);
  const r = seatsApplied(u.ws, today);
  return { ws: r.ws, added: r.added, ok: true, lines: c.lines, removed: u.removed };
}
