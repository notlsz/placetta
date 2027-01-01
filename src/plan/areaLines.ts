// Square footage said later reaches the forms too (docs/AUTONOMY.md item 119, 2026-12-31). "Square footage" on a store's
// health and building forms was filled only for a copied store, from the batched form (src/replicate.ts fillFrom): a size
// typed on the store's page or given to update_store or add_store went nowhere, so every new form asked it again and a
// size corrected later left the old one on the form. Now a store keeps its own square footage (Store.sqft, as it keeps
// its seats) and it goes on every open line of its own applications that asks for the size alone, through the seats'
// rule (src/plan/seatsLines.ts countCarry): an empty line, one holding the old size Placetta put there, or an estimate
// nobody confirmed yet. A line someone typed, one for the outside, the lot or a sign, and anything filed or waiting for
// approval are never touched. Pure: the caller applies the workspace and says what changed.
import { B, type Bi } from "../bi";
import { audit } from "../core";
import type { Field, Store, Workspace } from "../model";
import { conceptOfLabel } from "../forms/draft";
import { countCarry, type SeatsLine } from "./seatsLines";

/** A line that asks only for the size of the space inside ("Square footage", "Total sq ft", "Floor area of the
 *  premises"), never the patio's, the lot's, a sign's or one asked with something else ("Seats and square footage"). */
export const areaLine = (f: Pick<Field, "id" | "label">) => {
  const l = f.label.en;
  if (/outdoor|outside|patio|sidewalk|terrace|\blot\b|\bland\b|parcel|\bsigns?\b|seat|hours|basement|storage|\bper\b/i.test(l)) return false;
  return conceptOfLabel(f.id, l) === "square_feet" || /square f(ee|oo)t|\bsq\.? ?ft\b|floor area|gross area|area of (the )?(premises|space|establishment|business)/i.test(l);
};

/** The square footage typed for a store ("1,200", "1200 sq ft", "１２００"): a whole number from 1 to 9,999,999, or nothing. */
export const sqftTyped = (v: string | number | undefined | null): number | undefined => {
  if (typeof v === "number") return Number.isInteger(v) && v > 0 && v < 1e7 ? v : undefined;
  const t = String(v ?? "").normalize("NFKC").trim().replace(/,/g, "").replace(/\s*(sq\.? ?ft\.?|sf|square feet|平方英尺)$/i, "");
  return /^\d{1,7}$/.test(t) && Number(t) > 0 ? Number(t) : undefined;
};

/** The size a store's forms take: its own, or the one given when it was copied (the batched form). */
export function areaOnFile(s: Store): number | undefined {
  return s.sqft ?? sqftTyped(s.replica?.sqft);
}

/** The store's size now on its open applications: empty lines, the old size Placetta wrote, and unconfirmed estimates
 *  take it; with none on file, the lines that held `old` are emptied. `only`: just these applications. */
export function areaCarry(w: Workspace, storeId: string, old?: number, only?: Set<string>): { ws: Workspace; lines: SeatsLine[] } {
  const s = (w.stores ?? []).find(x => x.id === storeId);
  return s ? countCarry(w, s, areaOnFile(s), old, areaLine, only) : { ws: w, lines: [] };
}

/** The owner's (or Odelia's, from what they said) square footage for one store: saved on that store alone, a line in the
 *  audit trail, and on its open forms the same moment. undefined clears it; anything but a whole number from 1 to
 *  9,999,999 changes nothing (ok: false). `from`: where the size came from, for the audit trail (a floor plan's words). */
export function areaSet(w: Workspace, storeId: string, n: number | undefined, who: "you" | "agent" = "you", from?: Bi): { ws: Workspace; ok: boolean; lines: SeatsLine[] } {
  const s = (w.stores ?? []).find(x => x.id === storeId);
  const valid = n === undefined || sqftTyped(n) === n;
  if (!s || !valid) return { ws: w, ok: false, lines: [] };
  const was = areaOnFile(s);
  if (n === undefined ? was === undefined : s.sqft === n) return { ws: w, ok: true, lines: [] };
  const { sqft: _old, ...rest } = s;
  // cleared: the copy's size goes too, so nothing stands in for the owner's answer
  const next: Store = n === undefined ? { ...rest, ...(rest.replica ? { replica: (({ sqft: _s, ...r }) => r)(rest.replica) } : {}) } : { ...rest, sqft: n };
  const saved = audit(who, n === undefined ? B("Cleared the square footage", "清除面积") : B("Set the square footage", "设定面积"), s.name,
    n === undefined ? B("No size on file", "未登记面积") : from ?? B(`${n.toLocaleString("en-US")} sq ft`, `${n} 平方英尺`))({ ...w, stores: (w.stores ?? []).map(x => (x.id === storeId ? next : x)) });
  const c = areaCarry(saved, storeId, was);
  return { ws: c.ws, ok: true, lines: c.lines };
}

/** What she says after the size moved: which applications now carry it. Null when none did. */
export function areaCarried(lines: SeatsLine[]): Bi | null {
  const names = [...new Map(lines.map(l => [l.application, l.name])).values()];
  if (!names.length) return null;
  const en = names.map(x => x.en), zh = names.map(x => x.zh);
  return B(`The square footage is on ${en.length === 1 ? en[0] : `${en.slice(0, -1).join(", ")} and ${en[en.length - 1]}`} too.`, `面积已同步到${zh.join("、")}。`);
}
