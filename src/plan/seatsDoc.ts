// Seats read off a floor plan with several stores (docs/AUTONOMY.md item 118, 2026-12-23). review_documents saved a floor
// plan's "Seats" as a business fact, and with more than one store that fact says nobody's seats (seatsFact), so a plan
// of the second store decided no permit and filled no form: the owner had to read the count off the plan and type it on
// the store's page. Now the count goes on the store the plan is for, and only when the plan itself says which: the
// application it was uploaded to belongs to that store, or the address printed on it is that store's (the same place,
// read as an address fact is, src/storeContact.ts addressFact), or, in a store's own job, the plan names no other.
// Never on a store it doesn't name: two stores named, an address that is no store's, or two counts in one plan, and the
// count waits for the person to say whose. A plan's file name says whose too (item 120, 2026-12-31): "astoria-floor-plan.pdf"
// is the Astoria store's when a word or place only that store has is in it (docStores, src/storeDocs.ts, the rule
// Documents and a store's bot already read a file's store by), and only when no application or printed address names
// another; a name both stores fit ("new-york-plan.pdf" with two in New York) names neither. A count already on the store that differs is never overwritten by a
// document: both are put to the person. With one store nothing changes here: the Seats fact already counts for it.
// Pure: the caller applies the count (seatsNow in src/live.ts) and says what changed.
import type { Doc, Store, Workspace } from "../model";
import { addressFact } from "../storeContact";
import { docStores } from "../storeDocs";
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

/** Whose seats a document's Seats fact is, by what the document itself says (its application, its printed address, its file name). */
export function docSeats(w: Workspace, doc: Pick<Doc, "name" | "app"> & { tag?: Doc["tag"] }, facts: DocFact[], jobStore?: string): DocSeats {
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
  const fromPaper = named.size > 0;
  // the file's own name: a word or a place only one store has ("astoria-floor-plan.pdf"), read as Documents reads it
  const byName = docStores(w, [{ id: "plan", name: doc.name, kind: "pdf", size: 0, by: "you", at: "", tag: doc.tag ?? { en: "", zh: "" } } as Doc]).get("plan");
  if (byName) named.add(byName);
  const by: "application" | "address" | "name" | "job" = fromPaper && doc.app && stores.some(s => named.has(s.id) && (s.apps ?? []).includes(doc.app!)) ? "application" : fromPaper ? "address" : byName ? "name" : "job";
  if (elsewhere || named.size > 1 || (jobStore && named.size === 1 && !named.has(jobStore))) return { kind: "whose", n, quote };
  const id = named.size === 1 ? [...named][0] : jobStore;
  const store = id ? stores.find(s => s.id === id) : undefined;
  if (!store) return { kind: "whose", n, quote };
  if (store.seats === n) return { kind: "same", store, n, quote };
  if (typeof store.seats === "number" && store.seats > 0) return { kind: "differs", store, n, had: store.seats, quote };
  return { kind: "store", store, n, quote, by };
}
