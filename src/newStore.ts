/* A new store on the workspace, made one way whoever adds it: Odelia's add_store (src/live.ts), or the owner's tap on a
   location a connected app has (src/placesFound.ts, docs/AUTONOMY.md item 89). Moved here from add_store unchanged, so
   the two can't drift: the address as it's kept, the store already there, New York City's rules, the city in the
   sidebar and the line in the log. Pure. */
import { same, type Bi } from "./bi";
import { audit } from "./core";
import { countyOf } from "./counties";
import type { Audit, Store, Workspace } from "./model";

/** A street address that already ends in its city and region ("4250 Barranca Pkwy, Irvine, CA 92604") is kept as it is;
 *  otherwise what's missing is added. One that ends in its city but not its state ("500 Congress Ave, Austin") gets the
 *  state only: it used to get both, and read "Austin, Austin, TX" (2026-12-06). region: the state's code, or abroad the
 *  country's name. */
export function storeAddress(street: string, city: string, region: string): string {
  const has = (x: string) => !!x && new RegExp(`(^|[,\\s])${x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([,\\s]|$)`, "i").test(street);
  const cityLow = city.toLowerCase();
  const cityPart = street.split(",").slice(1).map(p => p.trim().toLowerCase()).some(p => p === cityLow || (p.startsWith(cityLow + " ") && /^[a-z]{2}\.?(\s|$)|^\d/.test(p.slice(cityLow.length + 1))));
  return has(city) && has(region) ? street : cityPart ? [street, region].filter(Boolean).join(", ") : [street, city, region].filter(Boolean).join(", ");
}

// each street word and its abbreviation read the same. Cutting words to two letters made "Rd" and "Road" differ and
// "Street" and "Suite" the same (2026-12-06)
const ABBR: Record<string, string> = { street: "st", avenue: "ave", av: "ave", road: "rd", boulevard: "blvd", suite: "ste", drive: "dr", lane: "ln", parkway: "pkwy", highway: "hwy", court: "ct", place: "pl", square: "sq" };
const norm = (a: string) => a.toLowerCase().replace(/[^a-z0-9一-鿿]+/g, " ").replace(/\b[a-z]+\b/g, m => ABBR[m] ?? m).trim();
/** The same store already here (a repeated call, a run picked up again, or "Ave" one time and "Avenue" the next). */
export const twinStore = (w: Pick<Workspace, "stores">, name: string, address: string, city: string): Store | undefined =>
  (w.stores ?? []).find(s => norm(s.address) === norm(address) || (s.name.en.toLowerCase() === name.toLowerCase() && s.address.toLowerCase().includes(city.toLowerCase())));

export type NewStore = { id: string; name: string; address: string; city: string;
  /** the US state's code, or "" abroad, with the country in `land` */
  state: string; land?: Bi; stage: "open" | "opening"; planned?: string; seats?: number; addressFrom?: string; cityId: string };
/** Whether New York City's own rules (letter grades, Fair Workweek) go on a store in this city. */
export const nycCity = (city: string, state: string) => state === "NY" && /^(new york|new york city|nyc|manhattan|brooklyn|queens|bronx|the bronx|staten island|flushing|astoria|long island city|elmhurst|jackson heights|sunset park)$/i.test(city);
export const countyFor = (n: Pick<NewStore, "city" | "state" | "land">): Bi => n.land ?? countyOf(n.city, n.state);

export const withStore = (n: NewStore, by: Audit["actor"]) => (w: Workspace): Workspace => audit(by, { en: "Added a store", zh: "添加门店" }, same(n.name), same(n.address))({
  ...w, stores: [...(w.stores ?? []), { id: n.id, name: same(n.name), address: n.address, stage: n.stage, plannedOpen: n.planned,
    ...(n.seats !== undefined ? { seats: n.seats } : {}), rules: nycCity(n.city, n.state) ? ["nyc_grades", "nyc_fww"] : [], logs: [], certs: [], value: { closures: 0, fines: 0, caught: 0 }, apps: [], ...(n.addressFrom ? { addressFrom: n.addressFrom } : {}) }],
  locations: w.locations.some(l => l.name.en.toLowerCase() === n.city.toLowerCase()) ? w.locations : [...w.locations, { id: n.cityId, name: same(n.city), county: countyFor(n), state: "active" }],
});
