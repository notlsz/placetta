/* Paid visa preparation on /visas (the founder, 2026-12-17: "make everything working and we are able to charge money
   like airbnb"). What is sold, at what price, and on which routes. The page (site/visas.js), the data
   (scripts/visa-site.mjs marks each sellable route `sell: 1`) and the checkout (supabase/functions/visa) all read this.

   The price is Placetta's service fee only, shown before paying, as iVisa and Airbnb show theirs: the government's fee
   is the government's, shown in its own currency, and paid to the government on its own site or at its counter when
   the application goes in. Nothing is ever charged on a route where there is nothing to prepare (visa-free entry, a
   visa given only at the border), nor where the country's law reserves paid immigration advice to licensed advisers
   (the page shows the government's own page there and stops). Fee back in full if Odelia can't prepare it. */

import { FULL, PASSPORT_AS, type NeedRoute } from "./need.ts";

export type VisaTier = "standard" | "express";
export const VISA_TIERS: Record<VisaTier, { usd: number; days: number; name: { en: string; zh: string }; when: { en: string; zh: string } }> = {
  standard: { usd: 49, days: 2, name: { en: "Standard", zh: "标准" }, when: { en: "Ready in 2 business days", zh: "2 个工作日内备好" } },
  express: { usd: 89, days: 1, name: { en: "Express", zh: "加急" }, when: { en: "Ready the next business day", zh: "下一个工作日备好" } },
};
export const visaTier = (t: unknown): VisaTier | null => (t === "standard" || t === "express" ? t : null);

/* The price of each destination, by how much work its visa takes (the founder, 2026-12-20: "custom pricing for each
   travel destination"; docs/VISAS.md, "A price for each destination"). VISA_TIERS above keeps the days and names; the
   dollars are here. A travel authorization is a short form; an eVisa a longer one with a photo and documents; an
   embassy or consulate visa a document list, a cover letter and the appointment prepared. A trip no one has checked
   yet is the eVisa's Standard price, at Standard speed only (CHECK_TIER). The page, the data (scripts/visa-site.mjs
   writes `price` on each sellable route) and the checkout read these. */
export type VisaKind = "authorization" | "evisa" | "embassy" | "check";
export const VISA_PRICES: Record<VisaKind, Record<VisaTier, number>> = {
  authorization: { standard: 29, express: 49 },
  evisa: { standard: 49, express: 89 },
  embassy: { standard: 99, express: 179 },
  check: { standard: 49, express: 49 },
};
export const visaKindOf = (k: unknown): VisaKind | null => (k === "authorization" || k === "evisa" || k === "embassy" || k === "check" ? k : null);
/** The kind of a route, for its price. `check` is the route of a trip Odelia reads first. */
export function visaKind(r: { id: string; name: string[] | { en: string }; online?: number }): VisaKind {
  if (r.id === "check") return "check";
  const name = Array.isArray(r.name) ? r.name[0] : r.name.en;
  if (/authori[sz]ation|\beta\b|etas|\bease\b|k-eta|nzeta|qazeta|esta\b/i.test(name + " " + r.id.replace(/-/g, " "))) return "authorization";
  return r.online || /\be-?visa\b/i.test(name + " " + r.id.replace(/-/g, " ")) ? "evisa" : "embassy";
}
/* And by country (the founder, 2026-12-20: "have it alter based on the country"): where a destination's visa is more or
   less work than its kind's usual, or sells in volume, it has its own price. China's visit visa asks for an invitation
   or itinerary and more documents than a Schengen file; India's, Vietnam's, Türkiye's, Egypt's and Indonesia's eVisas
   are short forms bought in volume. Every other destination is its kind's price. The government's own fee is never in
   it: the page names it beside ours, paid to the government. */
export const COUNTRY_PRICES: Record<string, Record<VisaTier, number>> = {
  CN: { standard: 119, express: 199 },
  IN: { standard: 39, express: 69 },
  VN: { standard: 39, express: 69 },
  TR: { standard: 39, express: 69 },
  EG: { standard: 39, express: 69 },
  ID: { standard: 39, express: 69 },
};
/* The nonprofit rate (the founder, 2026-12-21: "discounts for NGOs, nonprofit organization staff, and humanitarian aid"):
   a quarter off Placetta's fee, never the government's, for staff of a registered nonprofit, an NGO or a humanitarian
   organization travelling for its work. The traveller names the organization when paying; the team confirms it before
   Odelia prepares anything, and refunds the fee in full when it can't. */
export const NGO_OFF = 25;
export const ngoPrice = (usd: number): number => Math.round(usd * (100 - NGO_OFF) / 100);
/** Placetta's fee for one traveler to a destination (its code), in whole dollars. */
export const visaPrice = (kind: VisaKind, tier: VisaTier, to?: string): number =>
  kind === "check" ? VISA_PRICES.check.standard : (to && COUNTRY_PRICES[to] ? COUNTRY_PRICES[to][tier] : VISA_PRICES[kind][tier]);

type Route = { id: string; name: string[] | { en: string }; online?: number };
const en = (r: Route) => (Array.isArray(r.name) ? r.name[0] : r.name.en);
/** Entry that needs nothing applied for. An electronic travel authorization is still something to prepare. */
const EXEMPT = /visa-free|visa-exempt|no-visa|no-tourist|waiver|tourist-free/;
const EXEMPT_NAME = /^(no visa|visa-free|visa-exempt|visa exemption|visa exempt|entry without)|\bvisa-free (with|entry)|\bentry without a/i;
/** A visa only given at the border, with nothing to fill in beforehand. */
const ARRIVAL = /\bvoa\b|on arrival|at the border|permit on arrival/i;
/** Something applied for: a visa, an electronic authorization, a pre-registration, a permit. */
const APPLIED = /visa|\beta\b|etas|ease|authori[sz]ation|permit|schengen/i;

/* Australia's eVisitor (subclass 651) is a visa in its law, as its ETA (601) is, but both are asked for online by passports
   that need nothing else, so both are read as authorizations (2026-12-29). */
const AUTHORIZATION = /authori[sz]ation|\beta\b|etas|ease|qazeta|evisitor/i;
/** An electronic authorization: asked for online even by a passport that needs no visa. */
export const visaAuthorization = (r: Route): boolean => AUTHORIZATION.test(en(r) + " " + r.id);
/** Entry with no visa and nothing to apply for. */
export const visaFree = (r: Route): boolean => (EXEMPT.test(r.id) || EXEMPT_NAME.test(en(r))) && !visaAuthorization(r);

/* Whose route it is, by what the public record says a passport needs there (src/visas/need.ts): v an embassy's visa,
   e an e-visa, a one given on arrival, t an online authorization, f nothing. Before 2026-12-24 a route with no list of
   its own was offered to every passport: Korea's K-ETA, which only visa-free visitors use, to Chinese travellers, and
   Türkiye's and Egypt's e-visas to nationalities those portals refuse. The ones below answer to a list on the
   government's site that the library doesn't carry name by name. */
const SERVES: Record<string, string> = {
  // for visitors who need no visa: the authorization stands in for it
  "kr-k-eta": "t", "il-eta": "t", "cv-ease": "tf", "kz-qazeta": "t",
  // e-visas and visas on arrival for the nationalities the portal lists; anyone else applies at a mission
  "tr-evisa": "ea", "eg-evisa": "ea", "in-evisa": "ea", "mn-evisa": "ea", "la-evisa": "ea", "tt-evisa": "ea", "lr-voa": "ea", "kg-evisa": "ea", "kh-evisa": "ea",
  "sa-evisa": "a", "id-visitor-voa": "a",
  // the visa a Brazilian consulate gives; the three nationalities that apply online have a visa of their own
  "br-visit-visa": "v",
  // business visas only: a visitor's is another one
  "et-business": "", "pk-business-voa": "",
};
/** The letters above, for one route: its own entry, or what its kind serves. An embassy's visa isn't for a passport that
 *  gets one at the border. */
export const visaServes = (r: Route): string =>
  SERVES[r.id] ?? (visaFree(r) ? "f" : visaAuthorization(r) ? "vaet" : r.online || /\be-?visa\b/i.test(en(r) + " " + r.id.replace(/-/g, " ")) || /online/i.test(en(r)) ? "vea" : "ve");

/** Routes nothing is charged for, and why. Kazakhstan's QazETA is free and voluntary until June 30, 2027; from July 1 it
 *  is required of visa-free visitors, and the records will call it an authorization ("t"): take it out of here then. */
export const HOLD = new Set(["kz-qazeta"]);
/** Whether a route is something Odelia prepares and Placetta charges for. */
export function visaSellable(r: Route, place?: { advise?: unknown }): boolean {
  if (place?.advise || HOLD.has(r.id)) return false;
  const name = en(r);
  if (visaFree(r)) return false;
  if ((ARRIVAL.test(r.id.replace(/-/g, " ")) || ARRIVAL.test(name)) && !r.online) return false;
  return !!r.online || APPLIED.test(name + " " + r.id);
}

/** A library route with the marks the rule reads (src/visas/need.ts answerFor): the page's data carries them
 *  (scripts/visa-site.mjs), and so do Odelia's answers (src/visas/index.ts visitNeed). A list names a country; the people
 *  of its territories hold its passport. */
export function visaMarks(r: Route & { only?: string[]; notFor?: string[] }, place?: { advise?: unknown }): NeedRoute {
  const only = r.only && r.only.length > 5 ? [...new Set([...r.only, ...Object.keys(PASSPORT_AS).filter((c) => r.only!.includes(PASSPORT_AS[c]))])] : r.only;
  return { id: r.id, on: visaServes(r), ...(only ? { only } : {}), ...(r.notFor ? { notFor: r.notFor } : {}), ...(visaFree(r) ? { free: 1 } : visaAuthorization(r) ? { auth: 1 } : {}), ...(FULL.has(r.id) ? { full: 1 } : {}), ...(visaSellable(r, place) ? { sell: 1 } : {}) };
}

/** Odelia reads the government's own rule for a trip Placetta hasn't checked yet, and prepares what it asks for. One
 *  price, the Standard one: a route no one has read can't promise next-day. Its fee comes back in full when no visa
 *  is needed or she can't prepare it. Any destination on earth, any passport, except the stops below. */
export const CHECK_ROUTE = "check";
export const CHECK_TIER: VisaTier = "standard";

/** Destinations where Placetta prepares nothing for a fee, whatever the route, and why, with the law's own page.
 *  The United States: Placetta is in California, where completing a federal immigration form for pay is an immigration
 *  consultant's work (Business and Professions Code 22441), which needs a $100,000 bond filed with the Secretary of
 *  State first (22443.1). Read 2026-12-17. */
export const NOT_SOLD: Record<string, { en: string; zh: string; url: string }> = {
  US: { en: "Placetta doesn't charge to prepare United States visas: in California, where it is based, preparing a federal immigration form for pay needs a bonded immigration consultant.",
    zh: "快哉不收费代办美国签证：快哉位于加利福尼亚州，在当地有偿填写联邦移民表格须由缴纳保证金的移民顾问办理。",
    url: "https://www.sos.ca.gov/business-programs/immigration-consultants" },
};

/** Whether this passport may order a visa to this destination at all: never under a whole-country United States
 *  embargo (the OFAC list the world map reads, site/data/visas.json `blocked`), on either side of the trip. */
export const visaBlocked = (blocked: Record<string, unknown>, from: string, to: string): string | null =>
  blocked[to] ? to : blocked[from] ? from : null;
