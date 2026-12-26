// Where an address is. Two free public sources, each asked once per address and never again: the U.S. Census Bureau's
// geocoder for American addresses, OpenStreetMap's (Nominatim, at most one question a second, as its rules ask) for the
// rest. A city or a ZIP on its own isn't a street: nothing is shown as someone's own street from it.
import { hasStreet } from "../../../src/road/where.ts";

export type Ask = (url: string, init?: RequestInit) => Promise<Response>;
export type Found = { lat: number; lon: number; from: "census" | "osm" };
const US = /(?<![\p{L}\d])(AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|USA|United States)(?![\p{L}\d])/u;
const AGENT = "Placetta/1.0 (https://www.placetta.com; support@placetta.com)";
const near = (v: unknown, most: number): number | null => { const n = typeof v === "number" ? v : Number.parseFloat(String(v)); return Number.isFinite(n) && Math.abs(n) <= most ? n : null; };
const json = async (ask: Ask, url: string) => { const r = await ask(url, { headers: { "User-Agent": AGENT, Accept: "application/json" }, signal: AbortSignal.timeout(9000) }); if (!r.ok) { await r.body?.cancel(); return null; } return await r.json().catch(() => null); };

/** One address, written the way it is kept: single spaces, no note in brackets, at most 200 letters. */
export const plain = (a: string) => a.replace(/\((sample|示例)\)/g, "").replace(/\s+/g, " ").replace(/[\u0000-\u001f]/g, "").trim().slice(0, 200);

/** wait: called before OpenStreetMap is asked, so it's never asked more than once a second. false: not now. */
export async function locate(address: string, ask: Ask, wait: () => Promise<boolean>): Promise<Found | null> {
  const a = plain(address); if (!hasStreet(a)) return null;
  if (US.test(a) && /^\d|\s\d/.test(a)) {
    const j = await json(ask, `https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?benchmark=4&format=json&address=${encodeURIComponent(a.replace(/,?\s*(USA|United States)\s*$/, ""))}`).catch(() => null) as { result?: { addressMatches?: { coordinates?: { x?: unknown; y?: unknown } }[] } } | null;
    const c = j?.result?.addressMatches?.[0]?.coordinates, lat = near(c?.y, 84), lon = near(c?.x, 180); if (lat !== null && lon !== null) return { lat, lon, from: "census" };
  }
  if (!await wait()) return null;
  const j = await json(ask, `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=0&q=${encodeURIComponent(a)}`).catch(() => null) as { lat?: unknown; lon?: unknown; category?: unknown; addresstype?: unknown }[] | null;
  const f = Array.isArray(j) ? j[0] : null; if (!f || /^(boundary|natural|waterway)$/.test(String(f.category)) || /^(city|town|village|suburb|county|state|country|postcode|municipality|region|province|city_district|borough|quarter|neighbourhood)$/.test(String(f.addresstype))) return null;
  const lat = near(f.lat, 84), lon = near(f.lon, 180); return lat !== null && lon !== null ? { lat, lon, from: "osm" } : null;
}
