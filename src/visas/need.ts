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
  LK: ["ETA", "https://eta.gov.lk/"],
  GB: ["ETA", "https://www.gov.uk/eta"], GG: ["UK ETA", "https://www.gov.uk/eta"], JE: ["UK ETA", "https://www.gov.uk/eta"], IM: ["UK ETA", "https://www.gov.uk/eta"],
};

/** Trips a government's own page settles where the two readings of the record don't: `c` the letter it gives them
 *  (scripts/visa-need.mjs), taken only while the record's latest reading says that too, or still says `was`. The page and
 *  Odelia give these words and this page in the record's place. The first five were read on 2026-12-24 in the search engine's copy. */
export type GovSays = { c: string; was?: string; say: Bi; url: string };
export const GOV_SAYS: Record<string, GovSays> = {
  // the record still calls it a visa on arrival; the Department of Immigration and Emigration's notice of May 25, 2026 and its
  // embassy in Muscat's of August 16, 2026 both ask every visitor for the ETA before the trip
  "*>LK": { c: "t", was: "a", say: B("Sri Lanka's Department of Immigration and Emigration asks for the ETA before you travel. For tourists from 40 countries it is free.", "斯里兰卡移民局要求旅客在出行前取得 ETA。其中 40 个国家的游客免费。"), url: "https://eta.gov.lk/" },
  "CN>PH": { c: "D", say: B("The Philippines' foreign ministry: since January 16, 2026 Chinese nationals enter without a visa for up to 14 days.", "菲律宾外交部：自 2026 年 1 月 16 日起，中国公民可免签入境，停留不超过 14 天。"), url: "https://tokyo.philembassy.net/consular-section/services/visa/visa-free-entry-for-temporary-visits/" },
  "IN>PH": { c: "D", say: B("The Philippines' foreign ministry: Indian nationals enter without a visa for 14 days, for tourism. It can't be extended.", "菲律宾外交部：印度公民可免签入境旅游 14 天，不得延期。"), url: "https://dfa.gov.ph/dfa-news/statements-and-advisoriesupdate/36660-visa-free-privileges-for-indian-nationals-entering-the-philippines" },
  // read by Odelia on that government's own page on 2026-12-25 (a trip's reading, docs/VISAS.md), and what today's record says too
  "US>QA": { c: "A", was: "a", say: B("Qatar's Ministry of Interior: United States citizens enter for 90 days without a visa.", "卡塔尔内政部：美国公民可免签入境，停留 90 天。"), url: "https://portal.moi.gov.qa/wps/portal/MOIInternet/departmentcommittees/ganationalborderexpatriateaffairs/" },
  "CN>BR": { c: "B", say: B("Brazil's embassy in Beijing: Chinese citizens visit for tourism or business without a visa, for up to 30 days in a year. Work needs one.", "巴西驻华大使馆：中国公民赴巴西旅游或商务可免签，每年累计停留不超过 30 天。工作须办理签证。"), url: "https://www.gov.br/mre/pt-br/embaixada-pequim/setor-consular-2/novas-regras-de-visto-para-nacionais-chineses-4e2d56fd516c6c118d745df47b7e8bc165b089c4" },
  ...Object.fromEntries(["BR", "TR"].map((f) => [f + ">ID", { c: "0", was: "B", say: B("Indonesia's immigration ministry: since July 3, 2025 travelers on Brazilian and Turkish passports visit without a visa.", "印度尼西亚移民部：自 2025 年 7 月 3 日起，持巴西和土耳其护照者可免签访问。"), url: "https://tribratanews.polri.go.id/article/indonesia-bebaskan-visa-kunjungan-untuk-wna-brasil-dan-turki-per-3-juli-89621" }])),
  ...Object.fromEntries(["BE", "BG", "HR", "CZ", "HU", "LU", "NL", "PL", "RO", "SK", "SI", "CH"].map((f) => [f + ">VN", { c: "0", was: "K", say: B("Vietnam's foreign ministry: citizens of 12 European countries, yours among them, visit without a visa from August 15, 2025 to August 14, 2028.", "越南外交部：自 2025 年 8 月 15 日至 2028 年 8 月 14 日，包括贵国在内的 12 个欧洲国家的公民可免签访问。"), url: "https://mofa.gov.vn/tin-chi-tiet/chi-tiet/viet-nam-mien-thi-thuc-theo-chuong-trinh-kich-cau-phat-trien-du-lich-cho-cong-dan-12-nuoc-bi-bulgaria-croatia-sec-hungary-luxembourg-ha-lan-ba-lan-romania-slovakia-slovenia-va-thuy-sy-57388-595.html" }])),
  "IN>MV": { c: "a", was: "A", say: B("The Maldives gives tourists of every nationality their visa when they land, with nothing to approve before the trip. Fill in its Traveller Declaration in the 4 days before you land.", "马尔代夫为所有国籍的游客办理落地签证，出行前无需审批。请在抵达前 4 天内填写旅客申报表。"), url: "https://www.immigration.gov.mv/visa/tourist-visa" },
  // the same reading, in the search engine's copy of the embassy's page
  "AU>CL": { c: "A", say: B("Chile's embassy in Canberra: since September 17, 2025 Australian citizens need no visa for visits under 90 days.", "智利驻堪培拉大使馆：自 2025 年 9 月 17 日起，澳大利亚公民入境停留少于 90 天无需签证。"), url: "https://www.chile.gob.cl/canberra/visas/visa" },
  ...Object.fromEntries(["US", "CA", "AU"].map((f) => [f + ">BR", { c: "e", say: B("Brazil's foreign ministry: since April 10, 2025 travelers on United States, Canadian and Australian passports need a visa, and apply for it online.", "巴西外交部：自 2025 年 4 月 10 日起，持美国、加拿大和澳大利亚护照者须办理签证，可在线申请。"), url: "https://www.gov.br/mre/pt-br/consulado-miami/information-about-visas-in-english/electronic-visitor-visa-e-visa" }])),
};
/** What a government's own page settles for a trip, by the passport the record knows it under: only where the table says
 *  what that page does. Sri Lanka's "every visitor asks for the ETA" isn't shown to a passport the record says needs a visa. */
export const govSays = (t: NeedTable, from: string, to: string): GovSays | null => {
  const g = GOV_SAYS[(PASSPORT_AS[from] ?? from) + ">" + to] ?? GOV_SAYS["*>" + to];
  return g && g.c === letterOf(t, from, to) ? g : null;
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
/** The table's letter for a passport and a place, "." where it has no line for them. */
function letterOf(t: NeedTable, from: string, to: string): string {
  const f = mac(from), d = mac(to), i = t.pass.split(" ").indexOf((t.as ?? PASSPORT_AS)[f] ?? f), row = t.to[d] ?? t.to[(t.place ?? PLACE_AS)[d] ?? ""];
  return i >= 0 && row ? row[i] : ".";
}
/** What the record says for a passport and a place; null where it has no line for them. */
export function needOf(t: NeedTable, from: string, to: string): Need | null {
  if ((t.permit ?? PERMITS)[mac(from) + ">" + mac(to)]) return { k: "permit" };
  const c = letterOf(t, from, to);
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
  // a list of who may use an e-visa isn't a list of who needs one: where today's record says this passport enters without
  // a visa, or that the rule moved, the two are at odds and it is read first (Russia's e-visa was sold to Chinese
  // travellers, who have entered without one since December 1, 2025)
  if (own && !own.free && (d?.k === "free" || d?.k === "changed")) return place.advise ? { st: null, r: own, also: null } : { st: "changed", r: null, r0: own };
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
  if (d.k === "arrival" || d.k === "eta") return { st: d.k, r: null, r0: r ?? r0 };
  return { st: "need", r: null, r0 };
}
/** Whether something is for sale after that answer: a route Odelia prepares, or a visa no route here covers. */
export const sells = (a: Answer): boolean => a.st === "need" || (!!a.r?.sell && (a.st === null || a.st === "own"));
