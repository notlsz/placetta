import { PAPERS, SPOTS, type PaperId, type Place, type Sells } from "./data";

/* The sign's code carries the shop itself: its name, its address, who to call and where each paper is, packed after the #
   in the link. A browser never sends what follows a #, so nothing is stored anywhere and nothing of ours has to be up for
   it to work. Everything read back is checked and cut to size: a code can be made by anyone. */

export type Contact = { name: string; phone: string };
export type Door = {
  store: string; address: string;
  /** Who to call, first one first; at most three. */
  boss: Contact[];
  /** Where each paper is: one of SPOTS by its number, or the owner's own words. */
  spots: Partial<Record<PaperId, number | string>>;
  place: Place[];
  sells: Sells[];
};
export const EMPTY: Door = { store: "", address: "", boss: [], spots: {}, place: [], sells: ["food", "alcohol", "tobacco"] };

const IDS = Object.keys(PAPERS) as PaperId[], PLACES: Record<string, Place> = { C: "CA", N: "NY", Y: "NYC" }, SELLS: Record<string, Sells> = { F: "food", A: "alcohol", T: "tobacco" };
const cut = (s: unknown, n: number) => String(s ?? "").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
/** A number a phone can dial, or nothing: digits, and a + in front when there was one. */
export const dial = (s: string): string => { const d = s.replace(/[^\d]/g, ""); return d.length < 7 || d.length > 15 ? "" : /^\s*\+/.test(s) ? "+" + d : d; };
/** (213) 555-0142, as people here read it. */
export const pretty = (s: string): string => { const d = dial(s).replace(/^\+?1(?=\d{10}$)/, ""); return /^\d{10}$/.test(d) ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : s; };

/** Where the shop is, from its address: enough to know California's and New York's own rules apply. */
export function placeOf(address: string): Place[] {
  const a = " " + address.replace(/[.,]/g, " ").replace(/\s+/g, " ") + " ";
  if (/ (CA|California) (\d{5}(-\d{4})? )?(USA |US )?$/i.test(a)) return ["CA"];
  if (!/ (NY|New York) (\d{5}(-\d{4})? )?(USA |US )?$/i.test(a)) return [];
  const zip = / (\d{5})(-\d{4})? (USA |US )?$/.exec(a)?.[1] ?? "";
  const city = /^(100|101|102|103|104|111|112|113|114|116)/.test(zip) || (!zip && / (New York|NYC|Manhattan|Brooklyn|Bronx|Queens|Staten Island|Flushing|Astoria|Jamaica|Elmhurst|Long Island City) (NY|New York) /i.test(a));
  return city ? ["NY", "NYC"] : ["NY"];
}

const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
const clean = (s: string) => s.replace(/[~|]/g, " ");

/** The most a code should carry: past this its squares get too small for an old phone at arm's length (a version 17 code,
 *  85 squares a side, a little over a millimetre each on the printed sign). */
export const ROOM = 470;
function packed(d: Door, words: number): string {
  const spots = IDS.map((id, i) => { const v = d.spots[id]; if (v === undefined || v === "") return ""; if (typeof v === "number") return SPOTS[v] ? i.toString(36) + v : ""; const w = clean(cut(v, words)).trim(); return w ? i.toString(36) + "=" + w + "|" : ""; }).join("");
  const flags = [...Object.keys(PLACES).filter(k => d.place.includes(PLACES[k])), ...Object.keys(SELLS).filter(k => d.sells.includes(SELLS[k]))].join("");
  return b64(["1", clean(cut(d.store, 48)), clean(cut(d.address, 90)), d.boss.slice(0, 3).filter(b => dial(b.phone)).map(b => clean(cut(b.name, 24)) + "|" + dial(b.phone)).join("|"), spots, flags].join("~"));
}
/** The owner's own words for a place are cut first, and left out last, when there is too much for one code. */
export function pack(d: Door): string {
  for (const words of [40, 24, 14, 8]) { const c = packed(d, words); if (c.length <= ROOM) return c; }
  return packed(d, 0);
}
export function unpack(code: string): Door | null {
  if (!code || code.length > 1200 || !/^[A-Za-z0-9_-]+$/.test(code)) return null;
  let s: string; try { s = unb64(code); } catch { return null; }
  const [v, store, address, boss = "", spots = "", flags = ""] = s.split("~");
  if (v !== "1") return null;
  const who = boss.split("|"), people: Contact[] = [];
  for (let i = 0; i + 1 < who.length && people.length < 3; i += 2) { const phone = dial(who[i + 1]); if (phone) people.push({ name: cut(who[i], 24), phone }); }
  const at: Door["spots"] = {};
  for (const m of spots.matchAll(/([0-9a-z])(?:=([^|]*)\||(\d))/g)) {
    const id = IDS[parseInt(m[1], 36)]; if (!id) continue;
    if (m[2] !== undefined) { const w = cut(m[2], 40); if (w) at[id] = w; } else if (+m[3] < SPOTS.length) at[id] = +m[3];
  }
  return { store: cut(store, 48), address: cut(address, 90), boss: people, spots: at, place: Object.keys(PLACES).filter(k => flags.includes(k)).map(k => PLACES[k]), sells: Object.keys(SELLS).filter(k => flags.includes(k)).map(k => SELLS[k]) };
}

export const DOOR_AT = "https://www.placetta.com/d";
export const doorLink = (d: Door): string => `${DOOR_AT}#${pack(d)}`;
