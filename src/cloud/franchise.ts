/* A franchisor's way in from placetta.com/franchise (src/site/rollout.ts). The page leaves the brand and its signed stores in this browser, never in
   the address, and the app opens headquarters with them: one invite a store, each carrying that store's own line, so its plan is there when the
   franchisee opens it. Until 2027-01-01 headquarters had no door of its own: an account with no store met "What are you opening?", and saw its
   franchisees only after one of them had found Settings, Headquarters. */
import { cleanCode } from "../hqPlan.ts";

const LIST = "placetta-franchise", TOWNS = "placetta-hq-towns", DOOR = "placetta-hq-door", INVITE = "placetta-hq-invite", WAIT = "placetta-hq-waiting", DAY = 864e5;
const get = (k: string): unknown => { try { return JSON.parse(localStorage.getItem(k) ?? "null"); } catch { return null; } };
const put = (k: string, v: unknown) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage off */ } };
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "");

export type FranchiseList = { brand: string; what: string; stores: { place: string; n: number; /** where the page found it: latitude, longitude */ at?: [number, number] }[]; count: number; /** what a month of one open store is worth to the brand, by the numbers it gave */ month?: number };
/** A point on the ground, or nothing. */
const ground = (a: unknown, b: unknown): [number, number] | undefined => { const la = Number(a), lo = Number(b); return typeof a === "number" && typeof b === "number" && Math.abs(la) <= 90 && Math.abs(lo) <= 180 ? [la, lo] : undefined; };
/** What the page left, for two weeks: the brand, what it opens and where. Nothing when it was the page's own example. */
export function readFranchise(now = Date.now()): FranchiseList | null {
  const s = get(LIST) as { v?: unknown; at?: unknown; brand?: unknown; what?: unknown; stores?: unknown; mine?: unknown } | null;
  if (!s || s.v !== 1 || typeof s.at !== "number" || now - s.at > 14 * DAY || s.mine !== true || !Array.isArray(s.stores)) return null;
  const stores = (s.stores as unknown[]).slice(0, 200).flatMap(x => { const [p, n, la, lo] = Array.isArray(x) ? x as unknown[] : [], place = clip(p, 90), at = ground(la, lo); return place ? [{ place, n: Math.max(1, Math.min(200, Math.floor(Number(n)) || 1)), ...(at ? { at } : {}) }] : []; }), month = Number((s as { month?: unknown }).month);
  let count = 0; const kept = stores.flatMap(x => { const n = Math.min(x.n, 200 - count); if (n <= 0) return []; count += n; return [{ ...x, n }]; });
  return kept.length ? { brand: clip(s.brand, 40), what: clip(s.what, 60), stores: kept, count, ...(month > 0 && month < 1e8 ? { month } : {}) } : null;
}
export const clearFranchise = () => put(LIST, null);

/** Where those towns are and what a month of a store is worth, kept for headquarters' map after the list itself is done with. */
export function noteTowns(l: FranchiseList | null): void {
  if (!l) return; const was = towns(), at = { ...was.at }; for (const x of l.stores) if (x.at) at[x.place] = x.at; const keys = Object.keys(at); for (const k of keys.slice(0, Math.max(0, keys.length - 400))) delete at[k]; put(TOWNS, { at, month: l.month ?? was.month });
}
export function towns(): { at: Record<string, [number, number]>; month: number } {
  const x = get(TOWNS) as { at?: unknown; month?: unknown } | null, at: Record<string, [number, number]> = {};
  if (x && x.at && typeof x.at === "object") for (const [k, v] of Object.entries(x.at as Record<string, unknown>)) { const g = Array.isArray(v) ? ground(v[0], v[1]) : undefined; if (g) at[k] = g; }
  const m = Number(x?.month); return { at, month: m > 0 && m < 1e8 ? m : 0 };
}

/** They came for headquarters: the page's button said so in the address, or did within the day (an email link opens another tab). */
export function hqDoor(search = typeof location === "undefined" ? "" : location.search, now = Date.now()): boolean {
  if (/[?&]start=franchise\b/.test(search)) { put(DOOR, now); return true; }
  const at = get(DOOR); return typeof at === "number" && now - at < DAY;
}
export const shutDoor = () => put(DOOR, null);

/** One store in one line, as the app's first screen reads it: "Milk tea shop in Austin, TX". A plural is what the brand opens; a store is one. */
export function storeLine(what: string, place: string): string {
  const w = clip(what, 60), one = w.replace(/\b([A-Za-z]{3,})ies$/, "$1y").replace(/(ss|x|ch|sh)es$/i, "$1").replace(/([^s\W])s$/i, "$1");
  return w && place ? (/[\u3400-\u9fff]/.test(w) ? `${place} ${w}` : `${one.charAt(0).toUpperCase()}${one.slice(1)} in ${place}`) : "";
}
/** Every store by the name its invite carries: the second in a town says so. */
export const storeNames = (l: FranchiseList): { label: string; place: string }[] => l.stores.flatMap(s => Array.from({ length: s.n }, (_, i) => ({ place: s.place, label: i ? `${s.place} ${i + 1}` : s.place })));

/** A brand's invite (?hq=), kept from the moment its link opens until it's used: signing up is a trip through an inbox, and the address doesn't survive it. */
export function noteInvite(search = typeof location === "undefined" ? "" : location.search, now = Date.now()): void { const c = cleanCode(new URLSearchParams(search).get("hq")); if (c) put(INVITE, { code: c, at: now }); }
export function invite(now = Date.now()): string { const x = get(INVITE) as { code?: unknown; at?: unknown } | null; return x && typeof x.at === "number" && now - x.at < 30 * DAY ? cleanCode(x.code) ?? "" : ""; }
export const dropInvite = () => { put(INVITE, null); try { sessionStorage.removeItem(INVITE); } catch { /* storage off */ } };

/** A store that joined a brand whose headquarters pays, before headquarters has: its name, so the pay screen asks that owner for nothing. */
export function brandPays(ws: string): string { const x = get(WAIT) as { ws?: unknown; brand?: unknown } | null; return x && x.ws === ws ? clip(x.brand, 120) || "Headquarters" : ""; }
export const setBrandPays = (ws: string, brand: string | null) => put(WAIT, brand === null ? null : { ws, brand });
