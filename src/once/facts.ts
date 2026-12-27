/* Type it once (the founder, 2026-12-25: "so easy to use, so exceptional of a product"). A person opening a store answers
   ten short questions, and each answer goes onto every agency's form that asks for it: 73 official PDFs, 1,975 lines, and what 19
   filings made on an agency's own site ask (lines.ts says which answer goes on which line, form by form). The free plan uses it (src/site/desk.ts), where nothing
   typed leaves the browser. Pure: no page, no network, no model.

   What a line can hold:
     a string      the answer, in the words the form takes
     ""            waiting for one of the questions
     null          not for this business: left empty on purpose
     LATER.*       doesn't exist yet: the EIN, the state's number for the company, the day it was formed
     HAND          written with a pen by the person who signs: a Social Security number, a date of birth
     PRO           what the architect or the contractor knows: sinks, exits, finishes
     usual("…")    what nearly every new store answers. Shown as a suggestion, and only on the form once they take it
     undefined     this form's own question, asked beside it */

import { countyAt, countyByZip, stateByZip } from "../counties.ts";
import { personName } from "../personName.ts";

/** The kind of business, as the plan's own list has it (site/guides/plan/index.json), and what it sells in a form's words
 *  (src/plan/prefill.ts kindOf, read when the page is built). */
export type Kind = { slug: string; name: string; sells: string; food: boolean; prepares: boolean };
/** Where the plan is: the city's own words as a US form writes them. A form on its own page (src/site/one-form.ts) knows less: a state's has
 *  no city, a county's only its county, and a federal one not even the state, which the ZIP code says. */
export type Place = { city: string; st: string; state: string; county: string };
/** kind: what kind of business, asked only where no plan has said it. */
export type Ask = "kind" | "made" | "type" | "role" | "legal" | "home" | "since" | "brand" | "who" | "street" | "unit" | "town" | "zip" | "phone" | "email" | "open" | "from" | "to" | "days" | "space" | "sqft" | "seats" | "people" | "pay" | "year" | "owners" | "abroad" | "run" | "hs" | "hc" | "agent" | "firm";
/** The answers, as typed. Every one may be empty. */
export type Answers = Partial<Record<Ask, string>>;

export type Line = string | null | undefined;
const M = "\u0001", U = "\u0002";
export const HAND = `${M}hand`, PRO = `${M}pro`;
export const LATER = { ein: `${M}ein`, entity: `${M}entity`, tax: `${M}tax`, formed: `${M}formed` } as const;
export const usual = (v: string) => U + v;
/** What a line is, for whoever draws it. */
export type State = "ink" | "wait" | "none" | "later" | "hand" | "pro" | "usual" | "own";
export const stateOf = (v: Line): State => (v === undefined ? "own" : v === null ? "none" : !v ? "wait" : v[0] === U ? "usual" : v === HAND ? "hand" : v === PRO ? "pro" : v[0] === M ? "later" : "ink");
export const bare = (v: string) => v.replace(/^[\u0001\u0002]/, "");

const STATES: Record<string, string> = { AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming" };
export const stateName = (st: string): string => STATES[st.toUpperCase()] ?? st;
export const US_STATES = Object.entries(STATES);
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const LAST = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** A date from the browser's own box, as a US form writes it. */
export const us = (iso: string): string => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim()); return m ? `${m[2]}/${m[3]}/${m[1]}` : ""; };
/** A Chinese keyboard's full-width digits and letters ("９５１１２"), as a form prints them. */
export const half = (s: string): string => s.replace(/[\uFF01-\uFF5E]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/\u3000/g, " ");
/** (408) 555-0142 however it was typed; what isn't a US number stays as typed. One with another country's code isn't, however many digits
 *  it has: until 2026-12-26 Singapore's "+65 6123 4567" was (656) 123-4567. */
export const tel = (s: string): string => { if (/^\s*(?:\+(?!\s*1)|00)/.test(s)) return s.trim(); const d = s.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, ""); return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : s.trim(); };
/** "10:00" from the browser's own box, as "10:00 AM". */
export const clock = (s: string): string => { const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim()); if (!m) return ""; const h = +m[1]; return `${h % 12 || 12}:${m[2]} ${h < 12 ? "AM" : "PM"}`; };
/** The one whole number an answer says ("1,200 sq ft" is 1200, 1200.5 is 1200), and nothing when it says two, half a person or none:
 *  until 2026-12-26 every digit was kept, so "3-5" people were 35 on the EIN form and 1200.5 square feet were 12005, at a higher fee.
 *  Square meters aren't what a US form asks. */
export function whole(s: string, part = false): string {
  const t = half(s).toLowerCase(); if (/(?:^|[\s\d])(?:m\s?[2²]|sqm\b)|sq\.? ?m(?:et|\b)|square met|\u5e73\u65b9\u7c73|\u5e73\u7c73/.test(t)) return "";
  const n = t.replace(/(^|[\s\d])(?:ft|feet|sf)\s?[2²]/g, "$1 ").match(/\d+(?:[.,]\d+)*(?:\s?(?:k\b|[\u4e07\u5343]))?/g) ?? []; if (n.length !== 1) return "";
  const m = /^(\d{1,3}(?:[.,]\d{3})+|\d+)(?:\.(\d+))?$/.exec(n[0]); return !m || (m[2] && +m[2] && !part) ? "" : String(+m[1].replace(/\D/g, ""));
}
/** A unit that says what it is: "2nd Floor", "Building B", "Kiosk 3", "STE100". A bare "8" is Suite 8. */
const UNIT_SAYS = /^(?:#|no\.?\s?\d|(?:ste|suites?|units?|apt|apartment|fl|floor|level|lvl|rm|room|bldg|building|space|spc|stall|booth|kiosk|shop|store|stand|lot|bay|ph|penthouse|basement|bsmt|cellar|lower|upper|ground|mezzanine|lobby|front|rear|concourse|warehouse|tower|wing|pier|trailer|trlr)(?![a-z]))|\b(?:floors?|fl|flr|level|building|bldg|tower|wing)\.?$/i;
/** Every part, joined. Nothing until each of them is there, so no form gets half an address; and if a part is this form's
 *  own question, or doesn't exist yet, so is the whole. */
export function all(parts: Line[], by = ", "): Line {
  if (parts.some((p) => p === undefined)) return undefined;
  const mark = parts.find((p) => typeof p === "string" && p[0] === M); if (mark) return mark;
  const kept = parts.filter((p) => p !== null) as string[]; return !kept.length ? null : kept.every(Boolean) ? kept.join(by) : "";
}

/** The answers, with everything that follows from them. */
export class Facts {
  private a: Answers; readonly kind: Kind; readonly place: Place; readonly today: string;
  constructor(a: Answers, kind: Kind, place: Place, today: string) { this.a = a; this.kind = kind; this.place = place; this.today = today; }
  /** One answer, trimmed and in the letters an agency's form prints. */
  get(k: Ask): string { return half(this.a[k] ?? "").replace(/\s+/g, " ").trim(); }
  /** Today, as a day (it's handed over as a form writes it, MM/DD/YYYY). */
  get now(): Date { const [m, d, y] = this.today.split("/").map(Number); return new Date(y, m - 1, d); }

  /* the company: not formed yet (the plan's first filing forms its LLC), formed already, or no company, just the owner */
  get made(): boolean { return this.get("made") === "yes"; }
  get sole(): boolean { return this.get("made") === "me"; }
  get corp(): boolean { return this.made && this.get("type") === "Corporation"; } get part(): boolean { return this.made && this.get("type") === "Partnership"; }
  get llc(): boolean { return !this.sole && !this.corp && !this.part; }
  by<A, B, C, D>(llc: A, corp: B, sole: C, part: D): A | B | C | D { return this.llc ? llc : this.corp ? corp : this.sole ? sole : part; }
  /** The company as the state has it, or as it will. A person with no company goes by their own name. */
  get co(): string { return this.sole ? this.who : this.get("legal"); }
  /** The state that formed it: the store's own, unless they said another. */
  get home(): string { return (this.made && this.get("home")) || this.st; }
  get local(): boolean { return this.home === this.st; }
  /** The state and the day it was formed; a person has neither, and a company that isn't formed yet has no day. */
  get incState(): Line { return this.sole ? null : this.home && stateName(this.home); }
  get incSt(): Line { return this.sole ? null : this.home; }
  get since(): Line { return this.sole ? null : this.made ? us(this.get("since")) : LATER.formed; }
  get entity(): Line { return this.sole ? null : LATER.entity; }
  /** The name on the sign, or the company's own when that is the sign. */
  get brand(): string { return this.get("brand") || this.co; }
  /** For "trade name, if different": only when it is. */
  get dba(): Line { const b = this.get("brand"); return !b ? "" : b.toLowerCase() === this.co.toLowerCase() ? null : b; }

  /* the people */
  get who(): string { return this.get("who"); }
  /** What the person who signs is to the company: a corporation's officer and a partner say which. */
  get title(): string { return this.who && (this.corp ? this.get("role") || "President" : this.part ? this.get("role") || "Partner" : "Owner"); }
  get signs(): Line { return all([this.who, this.title]); }
  /** Surname and given names (src/personName.ts). Neither until there are two. */
  get last(): string { const n = personName(this.who); return n.given && n.family; }
  get first(): string { return personName(this.who).given; }
  get lastFirst(): Line { return all([this.last, this.first]); }
  /** Where they live: agencies ask it of every owner. */
  get lives(): Line { return all([this.get("hs"), this.get("hc")]); }
  get owners(): string { return this.sole ? "1" : this.get("owners").replace(/\D/g, ""); }
  get one(): boolean { return this.owners === "1"; }
  /** How many, where a form wants the number: more than three is that form's question. */
  get count(): Line { return +this.owners > 3 ? undefined : this.owners; }
  /** By how many own it: nothing until they've said. */
  own<A, B>(one: A, more: B): A | B | "" { return !this.owners ? "" : this.one ? one : more; }
  /** The nth owner: nobody when there are fewer, and the form's own question when there are. */
  nth(n: number): Line { return !this.owners ? "" : +this.owners < n ? null : undefined; }
  get share(): Line { return this.own("100%", undefined); }
  /** Its owners run it, or somebody they hire does. */
  run<A, B>(owners: A, manager: B): A | B | "" { const r = this.sole ? "owners" : this.get("run"); return r === "owners" ? owners : r === "manager" ? manager : ""; }
  /** Who takes the company's legal papers: the owner at the store, or a company hired for it. */
  get firm(): boolean { return this.get("agent") === "firm"; }
  get agent(): string { return this.firm ? this.get("firm") : this.get("agent") ? this.who : ""; }
  /** Where they take them. A company hired for it has its own address, which is that form's question. */
  get agentAt(): Line { return this.firm ? undefined : this.get("agent") ? this.at : ""; }

  /* the store */
  get unit(): Line { const u = this.get("unit"); return !this.get("street") ? "" : u || null; }
  get street(): string { const s = this.get("street"), u = this.get("unit"); return s && u ? `${s}, ${UNIT_SAYS.test(u) ? u : `Suite ${u}`}` : s; }
  /** "Fairfax County" is where the plan is, and no address's city. */
  get city(): string { return this.get("town") || (this.place.city === this.place.county ? "" : this.place.city); }
  get st(): string { return this.place.st || stateByZip(this.zip); } get zip(): string { return this.get("zip"); }
  /** The county the store is in, by its ZIP code where a city has more than one (src/counties.ts): it waits for that, and where the two
   *  don't settle it, or the town isn't on file, it's left to them. */
  get county(): Line { const { city, county } = this.place, t = this.get("town") || city; if (county && (!city || city === county)) return county; const z = this.zip, at = countyAt(t, this.st, z); return at || (!/^\d{5}$/.test(z) && countyByZip(t, this.st) ? "" : undefined); }
  /** "100 Main St, Suite 8, San Jose, CA 95112" */
  get at(): string { return all([this.street, this.cityLine]) as string; }
  get cityLine(): string { return this.zip && this.city && this.st && `${this.city}, ${this.st} ${this.zip}`; }
  get phone(): string { return tel(this.get("phone")); } get email(): string { return this.get("email"); }
  get open(): string { return us(this.get("open")); }
  /** What was in the space: nothing like this, a food place before, or the business they're buying. */
  room<A, B, C>(fresh: A, was: B, buy: C): A | B | C | "" { const s = this.get("space"); return s === "new" ? fresh : s === "was" ? was : s === "buy" ? buy : ""; }
  get sqft(): string { return whole(this.get("sqft"), true); } get feet(): number { return +this.sqft; }
  get seats(): string { return whole(this.get("seats")); }
  /** By the seats: some, or takeout only. */
  sit<A, B>(some: A, none: B): A | B | "" { return !this.seats ? "" : +this.seats ? some : none; }

  /* the hours: the same on every day it's open */
  get from(): string { return clock(this.get("from")); } get to(): string { return clock(this.get("to")); }
  get hours(): string { return this.from && this.to && `${this.from} to ${this.to}`; }
  /** Sunday is 0. Every day, until they turn one off. */
  on(day: number): boolean { return (this.a.days ?? "0123456").includes(String(day)); }
  day(n: number): string { return this.hours && (this.on(n) ? this.hours : "Closed"); }
  get daily(): boolean { return [0, 1, 2, 3, 4, 5, 6].every((d) => this.on(d)); }
  /** "Daily", "Mon to Sat", "Mon, Wed, Fri" */
  get days(): string {
    const D = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], open = [1, 2, 3, 4, 5, 6, 0].filter((d) => this.on(d)); if (this.daily) return "Daily"; if (!open.length) return "";
    const week = [1, 2, 3, 4, 5, 6, 0], i = week.indexOf(open[0]), run = open.every((d, k) => week[i + k] === d); return run && open.length > 2 ? `${D[open[0]]} to ${D[open[open.length - 1]]}` : open.map((d) => D[d]).join(", ");
  }
  get daysHours(): string { return this.hours && this.days && `${this.days}, ${this.hours}`; }

  /* the staff */
  get people(): string { return whole(this.get("people")); }
  get none(): boolean { return this.people === "0"; }
  staff<A, B>(some: A, none: B): A | B | "" { return !this.people ? "" : this.none ? none : some; }
  /** The first payday. A store with nobody on the payroll has none. */
  get pay(): Line { return !this.people ? "" : this.none ? null : us(this.get("pay")); }
  /** The month its year ends in, which the page has as December until they change it. */
  get year(): string { return this.get("year") || "December"; }
  get yearNo(): string { return String(MONTHS.indexOf(this.year) + 1).padStart(2, "0"); }
  get yearEnd(): string { return `${this.yearNo}/${LAST[MONTHS.indexOf(this.year)]}`; }

  /* what it is, in a line: "Milk tea shop: tea drinks" */
  get what(): string { const s = this.kind.sells; return s ? `${this.kind.name}: ${s.charAt(0).toLowerCase()}${s.slice(1)}` : this.kind.name; }
  /** One of the plan's kinds, by its own name on the list. */
  is(...slugs: string[]): boolean { return slugs.includes(this.kind.slug); }
  /** Sells goods or food to people who walk in: what a state's sales tax and a retail box mean. */
  get shop(): boolean { return this.is("milk-tea-shop", "coffee-shop", "restaurant", "hot-pot-restaurant", "food-truck", "bakery", "dessert-shop", "grocery-store", "retail-store", "cosmetics-store", "toy-store", "furniture-showroom"); }
  /** People eat or drink there. */
  get serves(): boolean { return this.is("milk-tea-shop", "coffee-shop", "restaurant", "hot-pot-restaurant"); }
}
