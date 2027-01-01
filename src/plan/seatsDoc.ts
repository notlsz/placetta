// Seats read off a floor plan with several stores (docs/AUTONOMY.md item 118, 2026-12-23). review_documents saved a floor
// plan's "Seats" as a business fact, and with more than one store that fact says nobody's seats (seatsFact), so a plan
// of the second store decided no permit and filled no form: the owner had to read the count off the plan and type it on
// the store's page. Now the count goes on the store the plan is for, and only when the plan itself says which: the
// application it was uploaded to belongs to that store, or the address printed on it is that store's (the same place,
// read as an address fact is, src/storeContact.ts addressFact), or, in a store's own job, the plan names no other.
// Never on a store it doesn't name: two stores named, an address that is no store's, or two counts in one plan, and the
// count waits for the person to say whose. A count already on the store that differs is never overwritten by a
// document: both are put to the person. With one store nothing changes here: the Seats fact already counts for it.
// A plan's file name says whose too (item 120, 2026-12-31): "astoria-floor-plan.pdf" uploaded to Documents with no
// application and no address printed on it is the Astoria store's, by the rule Documents already reads whose a file is
// with (src/storeDocs.ts docStores: a word only that store's name has, or a place only its address is in, a borough
// included); a name that fits two stores or none says nobody's, and a name that says another store than the plan's
// application, address or job leaves it whose, as two stores named always did.
// A plan's floor area goes the same way (item 121, 2026-12-31): "Floor area: 1,200 sq ft" on the Astoria plan is the
// Astoria store's square footage (Store.sqft, src/plan/areaLines.ts areaSet), so its health and building forms' size
// lines take it, by the one rule that decides whose the plan's seats are; a size the store already holds that differs
// is put to the person, never overwritten.
// Pure: the caller applies the count (seatsNow in src/live.ts) and says what changed.
import type { Doc, Store, Workspace } from "../model";
import { addressFact } from "../storeContact";
import { docStores } from "../storeDocs";
import { seatsFact } from "./seats";
import { areaLine, areaOnFile, sqftTyped } from "./areaLines";

const SEATS_LABEL = /^(number of )?seats$/i;
const ADDRESS_LABEL = /\baddress\b|\bpremises\b|\bstorefront\b|地址/i;

export type DocFact = { label: string; value: string; quote: string };
export type DocSeats =
  | { kind: "none" }                                                         // no one count, or one store (the fact counts)
  | { kind: "store"; store: Store; n: number; quote: string; by: "application" | "address" | "name" | "job" }
  | { kind: "same"; store: Store; n: number; quote: string }                 // the store already holds that count
  | { kind: "differs"; store: Store; n: number; had: number; quote: string } // the store holds another: the person decides
  | { kind: "whose"; n: number; quote: string };                             // the plan doesn't say which store

/** Which store a document is for, by what it says itself: its application's store, the store whose address is printed
 *  on it, one store's alone in its file name or label, or, in a store's own job, that store when it names no other.
 *  `whose` when it names two, an address that is no store's, or another store than the job's. */
type Whose = { id?: string; by: "application" | "address" | "name" | "job" };
function docWhose(w: Workspace, doc: Pick<Doc, "name" | "app"> & Partial<Pick<Doc, "tag">>, facts: DocFact[], jobStore?: string): Whose | "whose" {
  const stores = w.stores ?? [];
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
  const byAddress = named.size > 0;
  // the file's own name or label: one store's alone (docStores' rule, read without the application, which is read above)
  const byName = docStores(w, [{ id: "plan", name: doc.name, kind: "pdf", size: 0, by: "you", at: "", tag: doc.tag ?? { en: "", zh: "" } }]).get("plan");
  if (byName) named.add(byName);
  const fromApp = !!doc.app && stores.some(s => named.has(s.id) && (s.apps ?? []).includes(doc.app!));
  const by: Whose["by"] = fromApp ? "application" : byAddress ? "address" : named.size ? "name" : "job";
  if (elsewhere || named.size > 1 || (jobStore && named.size === 1 && !named.has(jobStore))) return "whose";
  return { id: named.size === 1 ? [...named][0] : jobStore, by };
}

/** One count a document states (its seats, its floor area), put on the store it names, by docWhose. */
function docCount(w: Workspace, doc: Pick<Doc, "name" | "app"> & Partial<Pick<Doc, "tag">>, facts: DocFact[], jobStore: string | undefined,
  label: (l: string) => boolean, read: (v: string) => number | undefined, held: (s: Store) => number | undefined): DocSeats {
  const stores = w.stores ?? [];
  if (stores.length <= 1) return { kind: "none" };
  const said = facts.filter(f => label(f.label.trim()));
  if (said.length !== 1) return { kind: "none" };
  const n = read(said[0].value);
  if (n === undefined) return { kind: "none" };
  const quote = said[0].quote;
  const who = docWhose(w, doc, facts, jobStore);
  if (who === "whose") return { kind: "whose", n, quote };
  const store = who.id ? stores.find(s => s.id === who.id) : undefined;
  if (!store) return { kind: "whose", n, quote };
  const had = held(store);
  if (had === n) return { kind: "same", store, n, quote };
  if (typeof had === "number" && had > 0) return { kind: "differs", store, n, had, quote };
  return { kind: "store", store, n, quote, by: who.by };
}

/** Whose seats a document's Seats fact is, by what the document itself says (its application, its printed address). */
export function docSeats(w: Workspace, doc: Pick<Doc, "name" | "app"> & Partial<Pick<Doc, "tag">>, facts: DocFact[], jobStore?: string): DocSeats {
  return docCount(w, doc, facts, jobStore, l => SEATS_LABEL.test(l), v => seatsFact([{ label: { en: "Seats" }, value: { en: v } }], 1), s => s.seats);
}

/** A fact that is the size inside ("Floor area", "Square footage", "Gross floor area"), never the patio's, the lot's or
 *  a line that holds more than the size (areaLine's rule, read on the fact's label). */
export const areaFact = (label: string) => areaLine({ id: "", label: { en: label, zh: label } });

/** The size as a plan writes it ("1,200 sq ft", "1,200 square feet", "1200 SF", "1,200 ft²"): whole square feet, or
 *  nothing (square metres, a range, "about", two numbers). */
export const areaRead = (v: string): number | undefined =>
  sqftTyped(v.normalize("NFKC").trim().replace(/\.$/, "").replace(/\s*(square foot|sq\.? ?feet|ft\.? ?²|ft2|sq\.? ?ft\.?|s\.f\.)$/i, ""));

/** Whose floor area a document's size fact is (docs/AUTONOMY.md item 121): the same store its seats would go on. */
export function docArea(w: Workspace, doc: Pick<Doc, "name" | "app"> & Partial<Pick<Doc, "tag">>, facts: DocFact[], jobStore?: string): DocSeats {
  return docCount(w, doc, facts, jobStore, areaFact, areaRead, areaOnFile);
}
