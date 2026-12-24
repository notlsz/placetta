/* Whether a passport needs a visa for a short visit somewhere, before anything is offered for a fee. The table is
   src/visas/need.json (scripts/visa-need.mjs: two public records of entry rules, January 2025 and now, where they agree).
   A government's own list wins over it (a route's `only`, src/visas/routes.ts), and a list that is complete (FULL)
   answers for every passport: on it, or a visa. The page (site/visas.js ANSWER) and the checkout (supabase/functions/
   visa/order.ts) follow answerFor below; scripts/visas-page-test.mjs checks the page's copy against it on every pair. */
import { B, type Bi } from "../bi.ts";

/** free: no visa. arrival: given at the border. evisa, eta: applied for online first. visa: an embassy's. no: this
 *  passport isn't admitted. changed: the two records disagree, so the rule moved lately. permit: not a visa at all, a
 *  travel permit between the mainland, Hong Kong, Macau and Taiwan. */
export type Need = { k: "free" | "arrival" | "evisa" | "eta" | "visa" | "no" | "changed" | "permit"; days?: number };
export type NeedTable = { read: string[]; days: Record<string, number>; pass: string; to: Record<string, string>; as?: Record<string, string>; place?: Record<string, string>; eea?: string[]; permit?: Record<string, string[]> };

/** Whose passport the people of a place hold: a Greenlander's is Danish, a Jerseyman's British. */
export const PASSPORT_AS: Record<string, string> = { AW: "NL", BQ: "NL", CW: "NL", SX: "NL", FO: "DK", GL: "DK", AX: "FI", PF: "FR", NC: "FR", GG: "GB", JE: "GB", IM: "GB" };

/** Places whose entry rules are another's: Greenland and the Faroes admit whom Denmark admits, and Jersey, Guernsey and
 *  the Isle of Man whom the United Kingdom does (one UK visa or ETA covers all four); Puerto Rico and the US Virgin
 *  Islands are the United States at the border. The Caribbean Netherlands, France's overseas territories, Guam and the
 *  Northern Marianas keep lists of their own, so they are not here. */
export const PLACE_AS: Record<string, string> = { FO: "DK", GL: "DK", AX: "FI", GG: "GB", JE: "GB", IM: "GB", PR: "US", VI: "US" };

/** The online authorization a visitor who needs no visa applies for, and that government's own page for it. */
export const ETA_PAGE: Record<string, [string, string]> = {
  US: ["ESTA", "https://esta.cbp.dhs.gov/"], PR: ["ESTA", "https://esta.cbp.dhs.gov/"], VI: ["ESTA", "https://esta.cbp.dhs.gov/"], CA: ["eTA", "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta.html"],
  AU: ["ETA or eVisitor", "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601"], NZ: ["NZeTA", "https://www.immigration.govt.nz/"],
  GB: ["ETA", "https://www.gov.uk/eta"], GG: ["UK ETA", "https://www.gov.uk/eta"], JE: ["UK ETA", "https://www.gov.uk/eta"], IM: ["UK ETA", "https://www.gov.uk/eta"],
};

/** A government's list of who enters without a visa that names everyone it covers: a passport not on it needs one. */
export const FULL = new Set(["eu-visa-exempt", "jp-visa-exempt", "gb-eta"]);

/** Whose citizens move freely between these countries: the EU, Iceland, Liechtenstein, Norway and Switzerland. The 90 days
 *  other visitors have don't bind them. Dutch, French and Finnish citizens of the territories are among them, and so are
 *  Greenlanders; the Faroese are Danish citizens outside the EU's rules, on the visa-exempt list like anyone else. */
export const EEA = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IS", "IE", "IT", "LV", "LI", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "CH", "AX"];

/** Trips that run on a permit, whatever a record calls them: from > to, the permit's name in both languages. */
export const PERMITS: Record<string, Bi> = {
  "CN>HK": B("Exit-Entry Permit for Travelling to and from Hong Kong and Macau", "往来港澳通行证及签注"),
  "CN>MAC": B("Exit-Entry Permit for Travelling to and from Hong Kong and Macau", "往来港澳通行证及签注"),
  "CN>TW": B("Exit-Entry Permit for Travelling to and from Taiwan, and Taiwan's own entry permit", "往来台湾通行证及台湾入境许可"),
  "HK>CN": B("Mainland Travel Permit for Hong Kong and Macao Residents", "港澳居民来往内地通行证（回乡证）"),
  "MAC>CN": B("Mainland Travel Permit for Hong Kong and Macao Residents", "港澳居民来往内地通行证（回乡证）"),
  "TW>CN": B("Mainland Travel Permit for Taiwan Residents", "台湾居民来往大陆通行证（台胞证）"),
};

const KIND: Record<string, Need["k"]> = { a: "arrival", e: "evisa", t: "eta", v: "visa", x: "no", "?": "changed", "0": "free", "-": "free" };
const mac = (c: string) => (c === "MO" ? "MAC" : c);
/** What the record says for a passport and a place; null where it has no line for them. */
export function needOf(t: NeedTable, from: string, to: string): Need | null {
  const f = mac(from), d = mac(to);
  if ((t.permit ?? PERMITS)[f + ">" + d]) return { k: "permit" };
  const as = t.as ?? PASSPORT_AS, i = t.pass.split(" ").indexOf(as[f] ?? f), row = t.to[d] ?? t.to[(t.place ?? PLACE_AS)[d] ?? ""];
  const c = i >= 0 && row ? row[i] : ".";
  if (t.days[c]) return { k: "free", days: t.days[c] };
  return KIND[c] ? { k: KIND[c] } : null;
}

/** A route as the page's data carries it: `free` nothing to apply for, `auth` an authorization asked for without a visa,
 *  `on` what a passport's need must be for this route to be the one it uses (src/visas/sell.ts visaServes), `full` a
 *  complete list (FULL). */
export type NeedRoute = { id: string; only?: string[]; notFor?: string[]; free?: number; auth?: number; sell?: number; on?: string; full?: number };
export type NeedPlace<R extends NeedRoute = NeedRoute> = { code: string; routes: R[]; advise?: unknown };
/** st: null, the route `r` is this passport's; own, its government's list names this passport; free, arrival, no,
 *  changed, permit, eta: nothing is prepared for a fee, and why; need, a visa is needed and no route here is this
 *  passport's, so Odelia reads the government's rule and prepares it. r0: the route whose page says so. move: free
 *  movement, with no limit of days; none: a list named the passport and it needs no visa. */
export type Answer<R extends NeedRoute = NeedRoute> = { st: null | "own" | "free" | "arrival" | "no" | "changed" | "permit" | "eta" | "need"; r: R | null; r0?: R | null; also?: R | null; days?: number; needs?: string; move?: boolean; none?: boolean };

const same = (list: string[], who: string) => list.includes(who) || (who === "MAC" && list.includes("MO")) || (who === "MO" && list.includes("MAC"));
export const fitsOf = <R extends NeedRoute>(place: NeedPlace<R>, who: string): R[] =>
  place.routes.filter((r) => !(r.notFor && who && same(r.notFor, who)) && (r.only ? (who ? same(r.only, who) : false) : true)).sort((a, b) => Number(!a.only) - Number(!b.only));

const LETTER: Partial<Record<Need["k"], string>> = { visa: "v", evisa: "e", arrival: "a", eta: "t", free: "f" };
/** What a passport is told for a place, before any price: one answer, the same on the page and at the checkout. */
export function answerFor<R extends NeedRoute>(place: NeedPlace<R>, who: string, t: NeedTable): Answer<R> {
  const fits = fitsOf(place, who), paid = fits.filter((x) => !x.free), first = paid[0] ?? fits[0] ?? null;
  if (!who) return { st: null, r: first, also: fits.find((x) => x !== first) ?? null };
  const eea = t.eea ?? EEA, as = t.as ?? PASSPORT_AS;
  if (place.code !== who && eea.includes(place.code) && (eea.includes(who) || (who !== "FO" && eea.includes(as[who] ?? "")))) return { st: "free", move: true, r: null, r0: null };
  let d = needOf(t, who, place.code);
  const own = fits[0]?.only ? fits[0] : null;
  if (own) return { st: "own", r: own, also: own.free ? null : paid.find((x) => x !== own) ?? null, days: d?.days, none: !!own.free && (!d || d.k === "free" || d.k === "changed") };
  const list = place.routes.find((x) => x.full) ?? null, r0 = list ?? first;
  // a complete list that doesn't name this passport settles what the record can't: a visa. Where the record still says
  // none is needed, the two are at odds and it is read first (a country's own citizens aren't on its list, nor the Irish
  // on the United Kingdom's, which is of authorizations and not of exemptions)
  if (list && place.code !== who) d = d?.k === "free" ? (list.free ? { k: "changed" } : d) : !d || d.k === "changed" || d.k === "eta" ? { k: "visa" } : d;
  if (!d || d.k === "changed") return place.advise ? { st: null, r: first, also: paid[1] ?? null } : { st: "changed", r: null, r0 };
  if (d.k === "no" || d.k === "permit") return { st: d.k, r: null, r0 };
  const mine = paid.filter((x) => (x.on ?? "").includes(LETTER[d.k]!)), r = mine[0] ?? null;
  if (d.k === "free" && !r) return { st: "free", days: d.days, r: null, r0, also: paid.find((x) => x.auth) ?? null };
  if (r && (r.sell || place.advise)) return { st: null, r, also: mine[1] ?? null, needs: d.k === "arrival" ? "arr_too" : r.auth ? "yours_eta" : "yours" };
  if (d.k === "arrival" || d.k === "eta") return { st: d.k, r: null, r0 };
  return { st: "need", r: null, r0 };
}
/** Whether something is for sale after that answer: a route Odelia prepares, or a visa no route here covers. */
export const sells = (a: Answer): boolean => a.st === "need" || (!!a.r?.sell && (a.st === null || a.st === "own"));
