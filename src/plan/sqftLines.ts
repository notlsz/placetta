// A store's square footage said later reaches its forms too (docs/AUTONOMY.md item 119, 2026-12-31). A copied store's
// size filled the area lines of the forms made with it (src/replicate.ts fillFrom), but a size given later, to
// update_store or add_store, or on file as the business's Square footage with one store, filled nothing: "Square
// footage" on the store's health and building forms stayed a line to type, or Odelia estimated it from the seats, and a
// size corrected later left the old one on the form. Now the store keeps its size (Store.sqft) and it goes on every open
// line of its own applications that asks for the place's floor area alone, by the seats' rule (src/plan/seatsLines.ts
// countCarry): an empty line, or one holding the old size Placetta put there. A line someone typed, one for a part of
// the place (the kitchen, the patio, a sign, the lot, the building around it), one that asks for the size now or after
// a change (current, existing, proposed), and anything filed or waiting for approval are never touched.
// Pure: the caller applies the workspace and says what changed.
import { B, type Bi } from "../bi";
import { audit } from "../core";
import type { Field, Store, Workspace } from "../model";
import { conceptOfLabel } from "../forms/draft";
import { countCarry, type SeatsLine } from "./seatsLines";

const AREA = /square f(ee|oo)t|sq\.? ?ft|floor area|gross area|area of (the )?(premises|space|establishment|business)|面积/i;
/** A part of the place, the place around it, or the size at another time: never the store's own size now. */
const PART = /kitchen|storage|warehouse|basement|mezzanine|patio|outdoor|outside|sidewalk|terrace|sign|lot\b|parcel|land|site|building|bldg|seats?|current|existing|proposed|addition|added|new\b|per\b|\band\b|厨房|室外|招牌|建筑/i;

/** A line that asks only for the place's floor area ("Square footage", "Total square feet", "Floor area of the
 *  premises", "面积"), never one for a part of it ("Kitchen square footage", "Sign area in sq ft") or with something else. */
export const sqftLine = (f: Pick<Field, "id" | "label">) => !PART.test(f.label.en) && !PART.test(f.id.replace(/_/g, " "))
  && (conceptOfLabel(f.id, f.label.en) === "square_feet" || AREA.test(f.label.en));

/** A size as people write it: "1200", "1,200", "1,200 sq ft", "1200 square feet". Whole square feet, 1 to 999,999. */
export function sqftTyped(v: string | undefined): number | undefined {
  const m = /^(\d{1,3}(?:,\d{3}){1,2}|\d{1,6})(?:\s*(?:sq\.? ?ft\.?|sf|square f(?:ee|oo)t))?$/i.exec((v ?? "").normalize("NFKC").trim());
  const n = m ? Number(m[1].replace(/,/g, "")) : 0;
  return n > 0 && n < 1000000 ? n : undefined;
}

const SQFT_LABEL = /^(total )?(square f(ee|oo)t(age)?|sq\.? ?ft|floor area|size)$/i;

/** The size a store's forms take: its own (the owner's answer, Store.sqft), the size given when it was copied, or with
 *  one store the business's Square footage on file. */
export function sqftOnFile(w: Workspace, s: Store): number | undefined {
  if (typeof s.sqft === "number" && s.sqft > 0) return s.sqft;
  const copied = sqftTyped(s.replica?.sqft);
  if (copied) return copied;
  if ((w.stores ?? []).length > 1 || (w.locations ?? []).length > 1) return undefined;
  const said = (w.facts ?? []).filter(f => SQFT_LABEL.test(f.label.en.trim()));
  return said.length === 1 ? sqftTyped(said[0].value.en) : undefined;
}

/** The store's size now on its open applications, as seatsCarry does for seats. `old`: the size before the change. */
export function sqftCarry(w: Workspace, storeId: string, old?: number, only?: Set<string>): { ws: Workspace; lines: SeatsLine[] } {
  const s = (w.stores ?? []).find(x => x.id === storeId);
  return s ? countCarry(w, s, sqftLine, sqftOnFile(w, s), old, only) : { ws: w, lines: [] };
}

/** A store's size given now (update_store, add_store): saved on that store alone, a line in the audit trail, and on its
 *  open forms the same moment. undefined clears it; anything but whole square feet from 1 to 999,999 changes nothing. */
export function sqftSet(w: Workspace, storeId: string, n: number | undefined, actor: "you" | "agent" = "you"): { ws: Workspace; ok: boolean; lines: SeatsLine[] } {
  const s = (w.stores ?? []).find(x => x.id === storeId);
  const valid = n === undefined || (Number.isInteger(n) && n > 0 && n < 1000000);
  if (!s || !valid || s.sqft === n) return { ws: w, ok: !!s && valid, lines: [] };
  const was = sqftOnFile(w, s);
  const { sqft: _old, ...rest } = s;
  const next: Store = n === undefined ? rest : { ...rest, sqft: n };
  const saved = audit(actor, n === undefined ? B("Cleared its size", "清除面积") : B("Set its size", "设定面积"), s.name,
    n === undefined ? B("No size on file", "未登记面积") : B(`${n.toLocaleString("en-US")} square feet`, `${n} 平方英尺`))({ ...w, stores: (w.stores ?? []).map(x => (x.id === storeId ? next : x)) });
  const c = sqftCarry(saved, storeId, was);
  return { ws: c.ws, ok: true, lines: c.lines };
}

/** What she says after the size moved: which applications now carry it. Null when none did. */
export function sqftCarried(lines: SeatsLine[]): Bi | null {
  const names = [...new Map(lines.map(l => [l.application, l.name])).values()];
  if (!names.length) return null;
  const en = names.map(x => x.en), zh = names.map(x => x.zh);
  return B(`The square footage is on ${en.length === 1 ? en[0] : `${en.slice(0, -1).join(", ")} and ${en[en.length - 1]}`} too.`, `面积已同步到${zh.join("、")}。`);
}
