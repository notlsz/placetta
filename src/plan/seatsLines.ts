// Seats said later reach the forms too (docs/AUTONOMY.md item 100, 2026-12-23). A copied store's count filled every open
// line that asks for seats (src/replicate.ts), but a count typed on a store's page, given to update_store or add_store,
// or on file as the Seats fact only decided the place of assembly permit: "Number of seats" on that store's health
// permit stayed a line to type, and a count corrected later left the old one on the form. Now a store's count goes on
// every open line of its own applications that asks for seats alone, as its phone and hours do (src/storeContact.ts
// contactSet): an empty line, or one holding the old count Placetta put there. A line someone typed, one that asks for
// seats with something else, one for the tables outside, and anything filed or waiting for approval are never touched.
// Pure: the caller applies the workspace and says what changed.
import { B, type Bi } from "../bi";
import type { Field, Store, Workspace } from "../model";
import { conceptOfLabel } from "../forms/draft";
import { seatsFact } from "./seats";

/** A line that asks only for the seats inside ("Number of seats", "Seating capacity", "Number of dining seats inside"),
 *  never one that asks for them with something else ("Seats and hours") or for the tables outside. */
export const seatsLine = (f: Pick<Field, "id" | "label">) => !/hours|outside|outdoor/i.test(f.label.en)
  && (conceptOfLabel(f.id, f.label.en) === "seats" || /\bseats inside\b|\bindoor seats\b|^seating capacity\b/i.test(f.label.en));

/** Where a count on a line came from, when Placetta wrote it: the store record, or a copied store's own form. */
const OURS = new Set(["From Stores", "From this location's details"]);
const FROM_STORES: Bi = B("From Stores", "来自门店");
/** Not yet with the agency or the owner's approval: the only applications whose lines move. */
const OPEN = new Set(["draft", "needs", "todo", "waiting"]);

/** The count a store's forms take: its own seats, or with one store the Seats fact on file (a floor plan Odelia read,
 *  the owner's answer). */
export function seatsOnFile(w: Workspace, s: Store): number | undefined {
  if (typeof s.seats === "number" && s.seats > 0) return s.seats;
  return (w.stores ?? []).length <= 1 ? seatsFact(w.facts ?? [], (w.locations ?? []).length) : undefined;
}

/** The applications that are this store's: its own, and with one store the business's applications no store holds. */
function storeApps(w: Workspace, s: Store): Set<string> {
  const stores = w.stores ?? [], one = stores.length === 1, owned = new Set(stores.flatMap(x => x.apps ?? []));
  return new Set(w.apps.filter(a => (s.apps ?? []).includes(a.id) || (one && !owned.has(a.id))).map(a => a.id));
}

export type SeatsLine = { application: string; name: Bi; line: string };

/** The store's count now on its open applications: each line that asks for seats alone and is empty, or holds `old` as
 *  Placetta wrote it, takes the count on file ("From Stores"); with no count on file, the lines that held `old` are
 *  emptied. `only`: just these applications (one prepare_application made). The same workspace when nothing moves. */
export function seatsCarry(w: Workspace, storeId: string, old?: number, only?: Set<string>): { ws: Workspace; lines: SeatsLine[] } {
  const s = (w.stores ?? []).find(x => x.id === storeId);
  return s ? countCarry(w, s, seatsOnFile(w, s), old, seatsLine, only) : { ws: w, lines: [] };
}

/** A store's own count (its seats, its square footage: src/plan/areaLines.ts) on the open lines `asks` picks of its own
 *  applications: an empty line, or one holding `old` as Placetta wrote it ("1,200" and "1200" alike), takes `n`; with no
 *  `n`, the lines that held `old` are emptied. An estimate nobody confirmed yet takes `n` too. A line someone typed, and
 *  anything filed or waiting for approval, never move. */
export function countCarry(w: Workspace, s: Store, n: number | undefined, old: number | undefined, asks: (f: Field) => boolean, only?: Set<string>): { ws: Workspace; lines: SeatsLine[] } {
  const v = n ? String(n) : "", was = old ? String(old) : "";
  const mine = storeApps(w, s), lines: SeatsLine[] = [];
  const apps = w.apps.map(a => {
    if (!mine.has(a.id) || (only && !only.has(a.id)) || !OPEN.has(a.status) || a.yours) return a;
    let changed = false;
    const fields = a.fields.map(f => {
      if (!asks(f)) return f;
      const cur = f.value.trim().replace(/,/g, "");
      const held = !!was && cur === was && OURS.has(f.from?.en ?? "");
      // Odelia's own estimate, not yet confirmed (square footage from the seats, src/live.ts), gives way to a count on file
      const empty = (!cur || !!f.confirm) && !!v;
      if ((!held && !empty) || (cur === v && !f.confirm)) return f;
      changed = true;
      lines.push({ application: a.id, name: a.name, line: f.label.en.replace(/^line [\w.-]+:\s*/i, "") });
      const { quote: _q, from: _f, confirm: _c, ...bare } = f;
      return v ? { ...bare, value: v, from: FROM_STORES } : { ...bare, value: "" };
    });
    return changed ? { ...a, fields } : a;
  });
  return lines.length ? { ws: { ...w, apps }, lines } : { ws: w, lines };
}

/** What she says after the count moved: which applications now carry it. Null when none did. */
export function seatsCarried(lines: SeatsLine[]): Bi | null {
  const names = [...new Map(lines.map(l => [l.application, l.name])).values()];
  if (!names.length) return null;
  const en = names.map(x => x.en), zh = names.map(x => x.zh);
  return B(`The seats are on ${en.length === 1 ? en[0] : `${en.slice(0, -1).join(", ")} and ${en[en.length - 1]}`} too.`, `座位数已同步到${zh.join("、")}。`);
}
