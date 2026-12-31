// Seats read off a floor plan with several stores (docs/AUTONOMY.md item 118, 2026-12-23). review_documents saved a floor
// plan's "Seats" as a business fact, and with more than one store that fact says nobody's seats (seatsFact), so a plan
// of the second store decided no permit and filled no form: the owner had to read the count off the plan and type it on
// the store's page. Now the count goes on the store the plan is for, and only when the plan itself says which: the
// application it was uploaded to belongs to that store, or the address printed on it is that store's (the same place,
// read as an address fact is, src/storeContact.ts addressFact), or, in a store's own job, the plan names no other.
// Never on a store it doesn't name: two stores named, an address that is no store's, or two counts in one plan, and the
// count waits for the person to say whose. A count already on the store that differs is never overwritten by a
// document: both are put to the person. With one store nothing changes here: the Seats fact already counts for it.
// Pure: the caller applies the count (seatsNow in src/live.ts) and says what changed.
import type { Doc, Store, Workspace } from "../model";
import { addressFact, factStores } from "../storeContact";
import { seatsFact } from "./seats";

const SEATS_LABEL = /^(number of )?seats$/i;
const ADDRESS_LABEL = /\baddress\b|\bpremises\b|\bstorefront\b|地址/i;

export type DocFact = { label: string; value: string; quote: string };
export type DocSeats =
  | { kind: "none" }                                                         // no one count, or one store (the fact counts)
  | { kind: "store"; store: Store; n: number; quote: string; by: "application" | "address" | "name" | "job" }
  | { kind: "same"; store: Store; n: number; quote: string }                 // the store already holds that count
  | { kind: "differs"; store: Store; n: number; had: number; quote: string } // the store holds another: the person decides
  | { kind: "whose"; n: number; quote: string };                             // the plan doesn't say which store

/** The words a floor plan's file name uses for what it is, which say nothing about whose: "floor-plan", "seating
 *  chart", "rev2", "final", "scan", 平面图. What is left is read as a fact's label is (factStores). */
const DOC_WORDS = new Set("floor floors plan plans planning layout layouts seating seat seats chart charts map diagram drawing drawings dwg sketch site interior architectural architect occupancy capacity load sheet scan scanned final draft rev revised revision copy updated update version pdf png jpg jpeg heic tif tiff doc docx img image photo file".split(" "));
const DOC_ZH = /平面[图圖]|座位[图圖表]|布局[图圖]?|[图圖]纸|扫描|最终|定稿|修订/g;

/** The one store a document's file name names (docs/AUTONOMY.md item 120, 2026-12-31): "astoria-floor-plan.pdf" the
 *  store in Astoria, "Flushing seating chart v2.pdf" the Flushing store, with factStores' rule, every word left
 *  accounted for by the store's name, its address or a place the address is in (a borough, 法拉盛). A file name that
 *  says only what it is ("floor-plan.pdf", "IMG_0042.pdf"), names the business, names nobody here or two stores:
 *  undefined, and the name decides nothing. A date or a sheet number in it ("plan-2026-12-03.pdf") is set aside when
 *  the words alone name one store. */
export function nameStore(w: Workspace, fileName: string): Store | undefined {
  const base = String(fileName ?? "").replace(/\.[a-z0-9]{2,5}$/i, "").replace(DOC_ZH, " ");
  const words = base.split(/[\s_\-.,()[\]+]+|(?<=[a-z])(?=[A-Z])/).filter(t => t && !DOC_WORDS.has(t.toLowerCase()) && !/^v\d+$|^r\d+$|^a\d+(\.\d+)?$/i.test(t));
  const one = (ws: string[]) => {
    if (!ws.length) return undefined;
    const r = factStores(w, ws.join(" "));
    return r.names && r.stores.length === 1 ? r.stores[0] : undefined;
  };
  return one(words) ?? (words.some(t => /^\d+$/.test(t)) ? one(words.filter(t => !/^\d+$/.test(t))) : undefined);
}

/** Whose seats a document's Seats fact is, by what the document itself says (its application, its printed address). */
export function docSeats(w: Workspace, doc: Pick<Doc, "name" | "app">, facts: DocFact[], jobStore?: string): DocSeats {
  const stores = w.stores ?? [];
  if (stores.length <= 1) return { kind: "none" };
  const said = facts.filter(f => SEATS_LABEL.test(f.label.trim()));
  if (said.length !== 1) return { kind: "none" };
  const n = seatsFact([{ label: { en: "Seats" }, value: { en: said[0].value } }], 1);
  if (n === undefined) return { kind: "none" };
  const quote = said[0].quote;
  const named = new Set<string>();
  // the application the plan was uploaded to
  if (doc.app) for (const s of stores) if ((s.apps ?? []).includes(doc.app)) named.add(s.id);
  // the address printed on it: one store's own place, or an address that is no store's here (then nobody's for sure)
  let elsewhere = false;
  for (const f of facts.filter(f => ADDRESS_LABEL.test(f.label))) {
    const a = addressFact(w, f.label, f.value);
    if ((a.kind === "same" || a.kind === "fix") && a.store) named.add(a.store.id);
    else if (a.kind === "other" && /\d/.test(f.value)) elsewhere = true;
  }
  const fromPrinted = named.size > 0;
  // the file name: "astoria-floor-plan.pdf" names the Astoria store (item 120); a name that names nobody decides nothing
  const byName = nameStore(w, doc.name);
  if (byName) named.add(byName.id);
  const by: "application" | "address" | "name" | "job" = named.size && doc.app && stores.some(s => named.has(s.id) && (s.apps ?? []).includes(doc.app!)) ? "application" : fromPrinted ? "address" : named.size ? "name" : "job";
  if (elsewhere || named.size > 1 || (jobStore && named.size === 1 && !named.has(jobStore))) return { kind: "whose", n, quote };
  const id = named.size === 1 ? [...named][0] : jobStore;
  const store = id ? stores.find(s => s.id === id) : undefined;
  if (!store) return { kind: "whose", n, quote };
  if (store.seats === n) return { kind: "same", store, n, quote };
  if (typeof store.seats === "number" && store.seats > 0) return { kind: "differs", store, n, had: store.seats, quote };
  return { kind: "store", store, n, quote, by };
}
