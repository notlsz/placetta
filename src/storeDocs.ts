// Whose store a document in Documents is (docs/AUTONOMY.md item 128, 2026-12-25), so a store's bot (x.child in
// src/live.ts) reads its own store's lease first and never takes another store's as its own. A document is a store's
// when it belongs to one of that store's applications, or when its name, its label or its application's name says a
// name only that store has: a word of the store's own name the business and the other stores don't share
// ("flushing-lease.pdf"), or a place its address is in and no other store's is ("Queens certificate", 法拉盛租约,
// "california-sellers-permit.pdf"). A name that fits two stores, or none, is nobody's in particular: the business's.
// A document Odelia has read is also a store's when the premises address printed on it is that store's and no other
// address is (item 130, 2027-01-02: "Scan 0042.pdf" with San Jose's address is San Jose's); that is kept on the
// document (Doc.store), so every later job finds it without reading it again.
import { placeNamesOf } from "./geo/storePlace";
import { addressFact } from "./storeContact";
import { simpPlace } from "./zhFold";
import type { Doc, Store, Workspace } from "./model";

/** Words that say nothing about which store: a store's name is often "Flushing, Main St" or "Lucky Leaf Flushing". */
const PLAIN = new Set("the of and at in on a an store shop location branch restaurant cafe st street ave avenue rd road blvd dr ln way pl main new old north south east west".split(" "));
const STREET = /\b(st|street|ave|avenue|rd|road|blvd|boulevard|dr|drive|ln|lane|way|pl|place|pkwy|parkway|hwy|highway|sq|square)\.?$/i;
const PLAIN_ZH = /门店|分店|店铺|商店|餐厅|店|的/g;
const fold = (t: string) => simpPlace(String(t ?? "").normalize("NFKC")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const words = (t: string) => fold(t).replace(/[\u3400-\u9fff]+/g, " ").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const han = (t: string) => fold(t).replace(PLAIN_ZH, " ").match(/[\u3400-\u9fff]{2,}/g) ?? [];

/** The names that could point at a store: its own name's words, and the places its address is in. */
function keysOf(s: Store, business: string[]): string[] {
  // each part of the name as one phrase ("San Jose, First St" is "san jose"); a part that is a street ("First St",
  // "Main St") is left out, since "first" or "main" in a file's name says nothing about a store
  const own = s.name.en.split(/[,()|/\u2013\u2014]+/).filter(p => !STREET.test(p.trim()))
    .map(p => words(p).filter(w => !PLAIN.has(w) && !business.includes(w) && !/^\d+$/.test(w)).join(" ")).filter(p => p.replace(/\s/g, "").length > 2);
  const places = placeNamesOf(s.address).map(fold).filter(p => p.replace(/\s/g, "").length > 2 || /[\u3400-\u9fff]{2}/.test(p));
  return [...new Set([...own, ...han(s.name.zh), ...places])];
}

/** A key said in a text: a whole word or run of words in Latin script, inside the text in Chinese. */
function says(text: string, key: string): boolean {
  if (/[\u3400-\u9fff]/.test(key)) return fold(text).includes(key);
  const w = ` ${words(text).join(" ")} `;
  return w.includes(` ${words(key).join(" ")} `);
}

/** For each document id, the id of the store it is, or "" when it is the business's (no store, or more than one). */
export function docStores(w: Workspace, docs: Doc[] = w.docs): Map<string, string> {
  const stores = w.stores ?? [], out = new Map<string, string>();
  if (!stores.length) return out;
  const business = [...words(w.business.en), ...words(w.business.zh)];
  const keys = new Map(stores.map(s => [s.id, keysOf(s, business)]));
  // a name more than one store has (two stores in New York both have "new york") points at neither
  const count = new Map<string, number>();
  for (const k of [...keys.values()].flatMap(ks => ks)) count.set(k, (count.get(k) ?? 0) + 1);
  const apps = new Map(w.apps.map(a => [a.id, a]));
  for (const d of docs) {
    const byApp = d.app ? stores.find(s => (s.apps ?? []).includes(d.app!)) : undefined;
    if (byApp) { out.set(d.id, byApp.id); continue; }
    // the store the premises address printed on it is (printedStore), kept when it was read
    if (d.store && stores.some(s => s.id === d.store)) { out.set(d.id, d.store); continue; }
    const a = d.app ? apps.get(d.app) : undefined;
    const text = [d.name.replace(/\.[a-z0-9]{2,4}$/i, ""), d.tag.en, d.tag.zh, a?.name.en ?? "", a?.name.zh ?? ""].join(" | ");
    const fit = stores.filter(s => (keys.get(s.id) ?? []).some(k => count.get(k) === 1 && says(text, k)));
    out.set(d.id, fit.length === 1 ? fit[0].id : "");
  }
  return out;
}

/** Documents in the order a store's bot reads them: its own store's first, then the business's, then other stores'. */
export function ownFirst(w: Workspace, docs: Doc[], storeId: string): { docs: Doc[]; whose: Map<string, string> } {
  const whose = docStores(w, docs), rank = (d: Doc) => (whose.get(d.id) === storeId ? 0 : !whose.get(d.id) ? 1 : 2);
  return { docs: [...docs].sort((a, b) => rank(a) - rank(b) || b.at.localeCompare(a.at)), whose };
}

/** In a store's job (docs/AUTONOMY.md item 129, 2027-01-02): the documents among these that are another store's, each
 *  with that store, so the job never reads, fills or sends one as its own without the person saying so. Empty with one
 *  store, or when the store isn't one of the business's. */
export function otherStores(w: Workspace, docs: Doc[], storeId: string): Map<string, Store> {
  const stores = w.stores ?? [], out = new Map<string, Store>();
  if (stores.length < 2 || !stores.some(s => s.id === storeId)) return out;
  const whose = docStores(w, docs);
  for (const d of docs) { const sid = whose.get(d.id); const s = sid && sid !== storeId ? stores.find(z => z.id === sid) : undefined; if (s) out.set(d.id, s); }
  return out;
}

/** Papers about the business as a whole, whose address is its office, never one store's premises: formation and
 *  standing papers, the IRS's EIN letter, a W-9, tax returns and forms, payroll, a bank's papers. */
const WHOLE_BUSINESS = /\barticles\b|\bcertificate of (formation|organi[sz]ation|incorporation|good standing|status|existence)\b|\boperating agreement\b|\bbylaws\b|\bpartnership agreement\b|\bstatement of information\b|\bannual report\b|\bregistered agent\b|\bbeneficial owner|\bEIN\b|employer identification|\bCP ?575\b|\bW-?9\b|\bW-?2\b|\b1099\b|\btax return\b|\bform (940|941|1065|1120)|\bpayroll\b|\bbank\b|\bloan\b|\bpromissory\b|\bguarant|营业执照|公司章程|章程/i;
const ADDRESS_LABEL = /\baddress\b|\bpremises\b|\bstorefront\b|地址/i;

/** The store a document is for by what is printed on it (docs/AUTONOMY.md item 130, 2027-01-02): every address it
 *  states as the business's is one store's own place (addressFact's same place: "same" or "fix"), and that store's
 *  alone; anything else is nobody's for sure and says nothing. Only with two stores or more, only for a paper about a
 *  place (a lease, a permit, a certificate, a plan), never one about the business as a whole, and never against the
 *  store its own name names (docStores' name rule). */
export function printedStore(w: Workspace, doc: Doc, documentType: string, facts: { label: string; value: string }[]): Store | undefined {
  const stores = w.stores ?? [];
  if (stores.length < 2 || WHOLE_BUSINESS.test(documentType) || WHOLE_BUSINESS.test(doc.name)) return undefined;
  if (doc.app && stores.some(s => (s.apps ?? []).includes(doc.app!))) return undefined;   // its application's store decides
  const named = new Set<string>();
  for (const f of facts.filter(f => ADDRESS_LABEL.test(f.label))) {
    const a = addressFact(w, f.label, f.value);
    if ((a.kind === "same" || a.kind === "fix") && a.store) named.add(a.store.id);
    else if (a.kind !== "none" && /\d/.test(f.value)) return undefined;   // an address that is no store's here, or a move
  }
  if (named.size !== 1) return undefined;
  const id = [...named][0];
  const byName = docStores(w, [{ ...doc, app: undefined, store: undefined }]).get(doc.id);
  if (byName && byName !== id) return undefined;
  return stores.find(s => s.id === id);
}
