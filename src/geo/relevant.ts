import type { Bi, Store, TradeItem } from "../model";
import { COUNTRIES, locate, type Point } from "./places";
import { anyCountry, cityWhole, isCountryName, countryNamed } from "./allCountries";
import type { Conflict, Embargo } from "./world";

/* Which of the world's embargoes and wars touch this business (the founder, 2026-12-12: "show relevant ones to the
   owner; if it's irrelevant don't show it"). A milk tea chain in California has no use for a map of eight wars; an
   importer with a supplier in Karachi, or a container booked from Shenzhen to Rotterdam, does.

   The rule is mechanical, and each result says why in one sentence, so the owner can see it is about them:
   - a place of the business (a location, a supplier, a customer, either end of a shipment) is in a country the war is
     fought in or between (worldPlaces.json, from the tracker's own name for it), or, when the map knows the place to
     its city, within NEAR_KM of where the war's marker stands. A place known only to its country has no distance: its
     country's centre is not where it is, and "about 500 km away" from there would be made up;
   - a shipment runs between Europe or the Mediterranean and the Indian Ocean or East Asia, the usual sea route between
     which passes the Red Sea (only for the conflict the tracker itself names for the Red Sea);
   - a place of the business is in an embargoed country.
   It reads places, never people or goods, and it is not advice: a sanctions check is on the party, not on a map. */

export const NEAR_KM = 600;
export type Touch<T> = { of: T; why: Bi; at?: Point };
type Spot = { label: Bi; what: Bi; place: string; at: Point | null; cc: string | null };

/** The country a written place is in: by the map's own reading, else by any country's or known city's name in it. */
export function countryOf(place: string | undefined | null): string | null {
  const p = locate(place);
  if (p?.cc) return p.cc;
  const clean = (place ?? "").replace(/\s*\((?:sample|示例)\)\s*/g, "").trim();
  if (!clean) return null;
  const parts = clean.split(/[,，]/).map(x => x.trim()).filter(Boolean).reverse();
  for (const part of parts) { if (isCountryName(part)) { const c = countryNamed(part); if (c) return c.code; } }
  for (const part of parts) { const c = cityWhole(part); if (c) return c.code; }
  return null;
}
const km = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
};
const nameOf = (cc: string): Bi => COUNTRIES[cc]?.name ?? (anyCountry(cc) ? { en: anyCountry(cc)!.en, zh: anyCountry(cc)!.zh } : { en: cc, zh: cc });
const the = (name: string) => (/^(United|Netherlands|Philippines|Bahamas|Dominican|Czech|Central African|Democratic|Republic)/.test(name) ? "the " : "") + name;

/* The two sides of the Suez route, as boxes of longitude and latitude: Europe and the Mediterranean; the Indian Ocean
   rim and East Asia. A shipment with one end in each usually sails by the Red Sea. The Americas are on neither side:
   Asia to either American coast has other usual routes. */
const WEST = (p: Point) => p.lng >= -12 && p.lng <= 36 && p.lat >= 30 && p.lat <= 66;
const EAST = (p: Point) => p.lng >= 43 && p.lng <= 150 && p.lat >= -40 && p.lat <= 46;

function spots(stores: Store[], trade: TradeItem[]): Spot[] {
  const b = (en: string, zh: string): Bi => ({ en, zh }), out: Spot[] = [];
  for (const s of stores) out.push({ label: s.name, what: b("location", "网点"), place: s.address, at: locate(s.address), cc: countryOf(s.address) });
  for (const t of trade) {
    const what = t.kind === "supplier" ? b("supplier", "供应商") : t.kind === "customer" ? b("customer", "客户") : b("shipment", "货物");
    out.push({ label: t.name, what, place: t.place, at: locate(t.place), cc: countryOf(t.place) });
    if (t.to) out.push({ label: t.name, what, place: t.to, at: locate(t.to), cc: countryOf(t.to) });
  }
  return out;
}

/** The wars and embargoes that touch this business, each with the one sentence that says why. */
export function relevantWorld(stores: Store[], trade: TradeItem[], conflicts: Conflict[], embargoes: Embargo[]): { conflicts: Touch<Conflict>[]; embargoes: Touch<Embargo>[] } {
  const all = spots(stores, trade);
  const wars: Touch<Conflict>[] = [];
  for (const c of conflicts) {
    const inIt = all.find(s => s.cc && c.ccs.includes(s.cc));
    if (inIt) { const n = nameOf(inIt.cc!); wars.push({ of: c, at: inIt.at ?? undefined, why: { en: `Your ${inIt.what.en} ${inIt.label.en} is in ${the(n.en)}.`, zh: `您的${inIt.what.zh}“${inIt.label.zh}”位于${n.zh}。` } }); continue; }
    const near = all.filter(s => s.at?.city).map(s => ({ s, d: km(s.at!, c) })).filter(x => x.d <= NEAR_KM).sort((a, b) => a.d - b.d)[0];
    if (near) { const d = Math.max(10, Math.round(near.d / 10) * 10); wars.push({ of: c, at: near.s.at!, why: { en: `Your ${near.s.what.en} ${near.s.label.en} is about ${d} km away.`, zh: `您的${near.s.what.zh}“${near.s.label.zh}”距此约 ${d} 公里。` } }); continue; }
    if (c.lane === "red-sea") {
      const ship = trade.find(t => { if (t.kind !== "shipment" || !t.to) return false; const a = locate(t.place), z = locate(t.to); return !!a && !!z && ((WEST(a) && EAST(z)) || (EAST(a) && WEST(z))); });
      if (ship) wars.push({ of: c, why: { en: `Your shipment ${ship.name.en} runs between Europe and Asia, and the usual sea route passes the Red Sea.`, zh: `您的货物“${ship.name.zh}”往来于欧洲与亚洲之间，通常的海运航线经过红海。` } });
    }
  }
  const emb: Touch<Embargo>[] = [];
  for (const e of embargoes) {
    const inIt = all.find(s => s.cc === e.cc);
    if (inIt) { const n = nameOf(e.cc); emb.push({ of: e, at: inIt.at ?? undefined, why: { en: `Your ${inIt.what.en} ${inIt.label.en} is in ${the(n.en)}.`, zh: `您的${inIt.what.zh}“${inIt.label.zh}”位于${n.zh}。` } }); }
  }
  return { conflicts: wars, embargoes: emb };
}
