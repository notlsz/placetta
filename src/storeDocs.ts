// Whose store a document in Documents is (docs/AUTONOMY.md item 128, 2026-12-25), so a store's bot (x.child in
// src/live.ts) reads its own store's lease first and never takes another store's as its own. A document is a store's
// when it belongs to one of that store's applications, or when its name, its label or its application's name says a
// name only that store has: a word of the store's own name the business and the other stores don't share
// ("flushing-lease.pdf"), or a place its address is in and no other store's is ("Queens certificate", 法拉盛租约,
// "california-sellers-permit.pdf"). A name that fits two stores, or none, is nobody's in particular: the business's.
import { placeNamesOf } from "./geo/storePlace";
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
