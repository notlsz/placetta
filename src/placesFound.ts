/* A location the business's own app has and Placetta doesn't, waiting on Stores for one tap (docs/AUTONOMY.md item 89,
   2026-12-21). Before, a business that connected Square or Google Business Profile before adding a store got nothing:
   the app wasn't read while there was no store, so the owner typed each address to Odelia. And a location found later
   was a question in the chat. Now each one is a row on Stores: It's open, Opening soon, or Not a store. Nothing is
   added by itself (a warehouse or a closed shop in the point of sale isn't a store that needs licenses), and one the
   owner said isn't a store is never raised again, from any app. Only a location whose address is whole enough to be a
   store's is put there; the rest stay Odelia's to ask about. Pure. */
import { cityName, stateCode } from "./counties";
import { sameSpot, type Fact } from "./connectorFacts";
import { COUNTRIES } from "./forms/world";
import { storeAddress, twinStore, withStore } from "./newStore";
import { contactClean } from "./storeContact";
import type { FoundPlace, Workspace } from "./model";

const MAX = 60;
/** Where a found location is, as add_store reads it: a US state's code, or a country Placetta knows; null when neither. */
function spot(p: Pick<FoundPlace, "city" | "state" | "country">): { city: string; state: string; land?: { en: string; zh: string } } | null {
  const city = cityName(p.city ?? "");
  if (!city) return null;
  if (p.country) {
    const c = COUNTRIES.find(x => x.code === p.country!.toUpperCase() || x.names.test(p.country!));
    if (c && c.code !== "US") return { city, state: "", land: { en: c.en, zh: c.zh } };
    if (!c) return null;
  }
  const state = stateCode(p.state ?? "");
  return state ? { city, state } : null;
}

/** The locations the apps just read have and Placetta doesn't, kept for Stores. `read`: the apps that answered, by name;
 *  what they no longer list goes, and an app that didn't answer keeps what it said. */
export function withFound(w: Workspace, facts: Fact[], read: string[]): Workspace {
  const now: FoundPlace[] = facts.flatMap(f => {
    if (f.kind !== "new_store" || !f.propose) return [];
    const i = f.propose.input as Record<string, string | undefined>, address = i.address ?? "";
    const p: FoundPlace = { name: i.name ?? "", address, city: i.city ?? "", ...(i.state ? { state: i.state } : {}), ...(i.country ? { country: i.country } : {}),
      ...(i.phone ? { phone: i.phone } : {}), ...(i.hours ? { hours: i.hours } : {}), source: f.source };
    // a street, not only a town: "Flushing, NY 11355" alone is no premises a license can name
    return p.name && spot(p) && !f.noStreet ? [p] : [];
  });
  const had = w.meta?.placesFound ?? [];
  const next = [...had.flatMap(p => (read.includes(p.source) ? now.find(q => sameSpot(q.address, p.address)) ?? [] : [p])), ...now].filter((p, i, a) => a.findIndex(q => sameSpot(q.address, p.address)) === i).slice(0, MAX);
  if (JSON.stringify(next) === JSON.stringify(had)) return w;
  return { ...w, meta: { ...(w.meta ?? {}), placesFound: next } };
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "store";

/** The owner's tap: this location is a store, open or opening, with the app's own phone and hours beside the app's name.
 *  Creates the record only, as add_store does; nothing is filed. A store already there is given back, never doubled. */
export function addFound(w: Workspace, p: FoundPlace, stage: "open" | "opening"): { ws: Workspace; id: string } | null {
  const at = spot(p);
  if (!at) return null;
  const address = storeAddress(p.address, at.city, at.land?.en ?? at.state), twin = twinStore(w, p.name, address, at.city) ?? (w.stores ?? []).find(s => sameSpot(s.address, address));
  if (twin) return { ws: w, id: twin.id };
  const used = new Set((w.stores ?? []).map(s => s.id));
  let id = "st-" + slug(p.name);
  for (let i = 2; used.has(id); i++) id = `st-${slug(p.name)}-${i}`;
  const phone = contactClean("phone", p.phone ?? ""), hours = contactClean("hours", p.hours ?? "");
  const added = withStore({ id, name: p.name, address, ...at, stage, addressFrom: p.source, cityId: slug(at.city) }, "you")(w);
  return { id, ws: { ...added, stores: added.stores!.map(s => (s.id === id ? { ...s, ...(phone ? { phone, phoneFrom: p.source } : {}), ...(hours ? { hours, hoursFrom: p.source } : {}) } : s)) } };
}

/** The owner's tap: not a store. Kept by its address, so no app raises it again; Odelia can still add it when told. */
export function notAStore(w: Workspace, p: FoundPlace): Workspace {
  const not = w.meta?.placesNot ?? [];
  return not.some(a => sameSpot(a, p.address)) ? w : { ...w, meta: { ...(w.meta ?? {}), placesNot: [...not, p.address].slice(-200) } };
}
