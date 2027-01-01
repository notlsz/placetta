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
// A count put to the person once stays answered (item 122, 2027-01-01): a plan whose count differs from the store's was put
// to the person each time it was read again, though they had already kept the count on file. Now the difference put to
// them is kept on the store (planAsked: the document, what it says, what the store held), and while the store still
// holds that count and the plan still says the same, a re-read says it was answered and asks nothing. Their own change
// of the count, or a plan that now says another, is a new difference and is put to them once again.
// Pure: the caller applies the count (seatsNow in src/live.ts) and says what changed.
import type { Doc, Store, Workspace } from "../model";
import { addressFact } from "../storeContact";
import { docStores } from "../storeDocs";
import { seatsFact } from "./seats";
import { areaOnFile, sqftTyped } from "./areaLines";

const SEATS_LABEL = /^(number of )?seats$/i;
const ADDRESS_LABEL = /\baddress\b|\bpremises\b|\bstorefront\b|地址/i;

export type DocFact = { label: string; value: string; quote: string };
export type DocSeats =
  | { kind: "none" }                                                         // no one count, or one store (the fact counts)
  | { kind: "store"; store: Store; n: number; quote: string; by: "application" | "address" | "name" | "job" }
  | { kind: "same"; store: Store; n: number; quote: string }                 // the store already holds that count
  | { kind: "differs"; store: Store; n: number; had: number; quote: string; key: string } // the store holds another: the person decides
  | { kind: "answered"; store: Store; n: number; had: number; quote: string } // that same difference was put to them: theirs stands
  | { kind: "whose"; n: number; quote: string };                             // the plan doesn't say which store

type DocRef = Pick<Doc, "name" | "app"> & Partial<Pick<Doc, "tag" | "id">>;

/** The difference put to the person for one document: what it says against what the store held then. */
export const askKey = (what: "seats" | "area", doc: DocRef, n: number, had: number) => `${what}:${doc.id || doc.name}:${n}:${had}`;

/** Whether this very difference was put to the person already (the store still holds what it held then). */
const asked = (store: Store, key: string) => (store.planAsked ?? []).includes(key);

/** Keep on the store that this difference was put to the person, so the same plan read again asks nothing. */
export function markAsked(w: Workspace, storeId: string, key: string): Workspace {
  const st = (w.stores ?? []).find(s => s.id === storeId);
  if (!st || asked(st, key)) return w;
  return { ...w, stores: (w.stores ?? []).map(s => (s.id === storeId ? { ...s, planAsked: [...(s.planAsked ?? []), key].slice(-40) } : s)) };
}

type Whose = { store: Store; by: "application" | "address" | "name" | "job" | "only" } | null;

/** Which store a document is for, by what the document itself says: the application it was uploaded to, the address
 *  printed on it, its file name or label, or the store's own job. Null when it says nobody's or two stores'. With one
 *  store, a document that names no other place is that store's (`one`). */
function docWhose(w: Workspace, doc: DocRef, facts: DocFact[], jobStore?: string, one = false): Whose {
  const stores = w.stores ?? [];
  const named = new Set<string>();
  // the application the plan was uploaded to
  if (doc.app) for (const s of stores) if ((s.apps ?? []).includes(doc.app)) named.add(s.id);
  // the address printed on it: one store's own place, or an address that is no store's here (then nobody's for sure)
  let elsewhere = false;
  for (const f of facts.filter(f => ADDRESS_LABEL.test(f.label))) {
    const a = addressFact(w, f.label, f.value);
    if ((a.kind === "same" || a.kind === "fix") && a.store) named.add(a.store.id);
    // another place: no store's here, or (one store, or a label naming one) a place that store is not at
    else if ((a.kind === "other" && /\d/.test(f.value)) || a.kind === "move" || a.kind === "clash") elsewhere = true;
  }
  const byAddress = named.size > 0;
  // the file's own name or label: one store's alone (docStores' rule, read without the application, which is read above)
  const byName = stores.length > 1 ? docStores(w, [{ id: "plan", name: doc.name, kind: "pdf", size: 0, by: "you", at: "", tag: doc.tag ?? { en: "", zh: "" } }]).get("plan") : undefined;
  if (byName) named.add(byName);
  const fromApp = !!doc.app && stores.some(s => named.has(s.id) && (s.apps ?? []).includes(doc.app!));
  if (elsewhere || named.size > 1 || (jobStore && named.size === 1 && !named.has(jobStore))) return null;
  const only = one && stores.length === 1 ? stores[0].id : undefined;
  const id = named.size === 1 ? [...named][0] : jobStore ?? only;
  const store = id ? stores.find(s => s.id === id) : undefined;
  if (!store) return null;
  return { store, by: fromApp ? "application" : byAddress ? "address" : named.size ? "name" : jobStore ? "job" : "only" };
}

/** Whose seats a document's Seats fact is, by what the document itself says (its application, its printed address). */
export function docSeats(w: Workspace, doc: DocRef, facts: DocFact[], jobStore?: string): DocSeats {
  const stores = w.stores ?? [];
  if (stores.length <= 1) return { kind: "none" };
  const said = facts.filter(f => SEATS_LABEL.test(f.label.trim()));
  if (said.length !== 1) return { kind: "none" };
  const n = seatsFact([{ label: { en: "Seats" }, value: { en: said[0].value } }], 1);
  if (n === undefined) return { kind: "none" };
  const quote = said[0].quote;
  const r = docWhose(w, doc, facts, jobStore);
  if (!r || r.by === "only") return { kind: "whose", n, quote };
  const store = r.store;
  if (store.seats === n) return { kind: "same", store, n, quote };
  if (typeof store.seats === "number" && store.seats > 0) {
    const key = askKey("seats", doc, n, store.seats);
    return asked(store, key) ? { kind: "answered", store, n, had: store.seats, quote } : { kind: "differs", store, n, had: store.seats, quote, key };
  }
  return { kind: "store", store, n, quote, by: r.by };
}

// A plan's floor area on the same store (docs/AUTONOMY.md item 121, 2027-01-01). The floor area printed beside the seats
// stayed a business fact that no store's form read: the owner typed it again on the store's page, or confirmed Odelia's
// estimate from the seats on each health and building form. Now the plan's "Floor area" (or "Square footage", "Total
// sq ft") goes on the store the plan is for, by the seats' rule above, and from there onto that store's open size lines
// (areaSet, src/plan/areaLines.ts). Only square feet as written: a size in square meters, a range, "about 1,800", the
// patio's or the lot's, or two sizes in one plan stay what the plan says and go on no store. With one store, a plan that
// names no other place is that store's. A size already on the store that differs is put to the person, never replaced.
const AREA_LABEL = /^(total |gross |interior |indoor )?(floor area|floor space|square footage|square feet|sq\.? ?ft\.?|area)( \((in )?(sq\.? ?ft\.?|square feet)\))?$/i;

/** A fact's label that gives the size of the space inside ("Floor area", "Square footage", "Total sq ft"). */
export const areaLabel = (l: string) => AREA_LABEL.test(l.trim());

/** A size as a plan prints it, in square feet alone: "1,800", "1,800 sq. ft.", "1800 SF", "1,800 ft²". */
export const planSqft = (v: string): number | undefined => {
  const t = v.normalize("NFKC").trim().replace(/\s*(ft²|ft2|sq\.? ?ft\.?|sf|square feet|平方英尺)\.?$/i, "").trim();
  return sqftTyped(t);
};

export type DocArea =
  | { kind: "none" }
  | { kind: "store"; store: Store; n: number; quote: string; by: "application" | "address" | "name" | "job" | "only" }
  | { kind: "same"; store: Store; n: number; quote: string }
  | { kind: "differs"; store: Store; n: number; had: number; quote: string; key: string }
  | { kind: "answered"; store: Store; n: number; had: number; quote: string }
  | { kind: "whose"; n: number; quote: string };

/** Whose floor area a document's size fact is, by the same reading as its seats. */
export function docArea(w: Workspace, doc: DocRef, facts: DocFact[], jobStore?: string): DocArea {
  const stores = w.stores ?? [];
  if (!stores.length) return { kind: "none" };
  const said = facts.filter(f => areaLabel(f.label));
  if (said.length !== 1) return { kind: "none" };
  const n = planSqft(said[0].value);
  if (n === undefined) return { kind: "none" };
  const quote = said[0].quote;
  const r = docWhose(w, doc, facts, jobStore, true);
  if (!r) return { kind: "whose", n, quote };
  const had = areaOnFile(r.store);
  if (had === n) return { kind: "same", store: r.store, n, quote };
  if (had !== undefined) {
    const key = askKey("area", doc, n, had);
    return asked(r.store, key) ? { kind: "answered", store: r.store, n, had, quote } : { kind: "differs", store: r.store, n, had, quote, key };
  }
  return { kind: "store", store: r.store, n, quote, by: r.by };
}
