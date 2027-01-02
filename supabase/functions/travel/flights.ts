// What a flight search asks Duffel for, and what of its answer a traveler is shown. Shapes in, shapes out: no network, no
// database (flights_test.ts). The fields are Duffel's API v2 (duffel.com/docs/api, read 2026-12-31):
//   POST /air/offer_requests?return_offers=true   slices and passengers; the offers come back priced, each passenger with an id
//   GET  /air/offers/{id}                         one offer, priced again: asked right before anybody pays
//   POST /air/orders                              type instant, selected_offers, passengers, payments [{ type: "balance" }]
//   POST /air/order_cancellations                 what would come back; .../{id}/actions/confirm does it
// A price is shown whole: the offer's total for everybody, and our own fee beside it on a line of its own, never inside it.
// An offer that asks for a passport number before it can be booked isn't shown: no number of anybody's document is taken here.
import { Bad, type Person } from "./hotels.ts";

export type FlightAsk = { from: string; to: string; depart: string; back: string | null; adults: number; children: number[]; cabin: Cabin };
export type Cabin = "economy" | "premium_economy" | "business" | "first";
export type Hop = { flight: string; by: string; from: string; to: string; leaves: string; lands: string; plane: string };
export type Leg = { from: string; fromCity: string; to: string; toCity: string; leaves: string; lands: string; minutes: number | null; stops: { at: string; minutes: number | null }[]; hops: Hop[] };
/** What changing or giving back a ticket costs. null: the airline didn't say. */
export type Term = { ok: boolean; fee: number | null; currency: string } | null;
export type Flight = { id: string; airline: string; code: string; logo: string | null; legs: Leg[]; total: number; currency: string; carry: number; checked: number; change: Term; refund: Term; until: string | null; seats: { id: string; kind: "adult" | "child"; age: number | null }[] };

const DAY = 86_400_000;
const num = (x: unknown): number | null => { const n = typeof x === "string" && x.trim() ? Number(x) : x; return typeof n === "number" && Number.isFinite(n) ? n : null; };
const str = (x: unknown, most = 120) => (typeof x === "string" ? x.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, most) : "");
const obj = (x: unknown) => (x && typeof x === "object" && !Array.isArray(x) ? x as Record<string, unknown> : {});
const list = (x: unknown): Record<string, unknown>[] => (Array.isArray(x) ? x.map(obj) : []);
const DATE = /^\d{4}-\d{2}-\d{2}$/, CODE = /^[A-Z]{3}$/;
const realDay = (s: unknown): s is string => typeof s === "string" && DATE.test(s) && new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;
/** PT14H05M, and P1DT2H as the long ones are written. */
export const minutesOf = (s: unknown): number | null => { const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/.exec(String(s ?? "")); if (!m || !(m[1] || m[2] || m[3])) return null; return +(m[1] ?? 0) * 1440 + +(m[2] ?? 0) * 60 + +(m[3] ?? 0); };
/** Two clock times at the same airport, so no time zone is needed. */
const between = (a: string, b: string) => { const n = (Date.parse(b + "Z") - Date.parse(a + "Z")) / 60_000; return Number.isFinite(n) && n >= 0 ? Math.round(n) : null; };
const clock = (x: unknown) => { const s = str(x, 30).slice(0, 19); return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s) ? s : ""; };

/** What the page sent, checked: nothing unchecked is passed on. */
export function flightAskOf(x: unknown, today: string): FlightAsk {
  const o = obj(x), from = str(o.from, 3), to = str(o.to, 3); if (!CODE.test(from) || !CODE.test(to) || from === to) throw new Bad("place");
  const depart = o.depart, back = o.back ?? null; if (!realDay(depart) || (back !== null && !realDay(back))) throw new Bad("dates");
  const ahead = (d: string) => (Date.parse(d) - Date.parse(today)) / DAY; if (ahead(depart) < -1 || ahead(depart) > 330 || (back !== null && (back < depart || ahead(back) > 340))) throw new Bad("dates");
  const adults = num(o.adults) ?? 1, children = (Array.isArray(o.children) ? o.children : []).map(Number); if (!Number.isInteger(adults) || adults < 1 || adults > 9 || children.length > 8 || adults + children.length > 9 || children.some(k => !Number.isInteger(k) || k < 2 || k > 17)) throw new Bad("people");
  const cabin = (["economy", "premium_economy", "business", "first"] as const).find(c => c === o.cabin) ?? "economy"; return { from, to, depart, back: back as string | null, adults, children, cabin };
}
export const searchBody = (a: FlightAsk) => ({ data: { slices: [{ origin: a.from, destination: a.to, departure_date: a.depart }, ...(a.back ? [{ origin: a.to, destination: a.from, departure_date: a.back }] : [])], passengers: [...Array.from({ length: a.adults }, () => ({ type: "adult" })), ...a.children.map(age => ({ age }))], cabin_class: a.cabin, max_connections: 1 } });

const term = (x: unknown, currency: string): Term => { const o = obj(x); if (typeof o.allowed !== "boolean") return null; return { ok: o.allowed, fee: o.allowed ? num(o.penalty_amount) : null, currency: str(o.penalty_currency, 3) || currency }; };
/** One offer as it is shown, or null when it can't be: no price, no times, or it wants a document's number first. */
export function flightOf(x: unknown): Flight | null {
  const o = obj(x), id = str(o.id, 80), total = num(o.total_amount), currency = str(o.total_currency, 3), owner = obj(o.owner), airline = str(owner.name, 60); if (!/^off_\w+$/.test(id) || !total || total <= 0 || !/^[A-Z]{3}$/.test(currency) || !airline || o.passenger_identity_documents_required === true) return null;
  const legs: Leg[] = []; for (const s of list(o.slices)) {
    const hops = list(s.segments).map((g): Hop => { const by = obj(g.operating_carrier), sold = obj(g.marketing_carrier), a = obj(g.origin), b = obj(g.destination); return { flight: `${str(sold.iata_code, 3)} ${str(g.marketing_carrier_flight_number, 6)}`.trim(), by: str(by.name, 60) || str(sold.name, 60), from: str(a.iata_code, 3), to: str(b.iata_code, 3), leaves: clock(g.departing_at), lands: clock(g.arriving_at), plane: str(obj(g.aircraft).name, 50) }; });
    if (!hops.length || hops.some(h => !h.leaves || !h.lands || !h.from || !h.to)) return null; const a = obj(s.origin), b = obj(s.destination), last = hops[hops.length - 1];
    legs.push({ from: hops[0].from, fromCity: str(a.city_name, 60) || str(a.name, 60), to: last.to, toCity: str(b.city_name, 60) || str(b.name, 60), leaves: hops[0].leaves, lands: last.lands, minutes: minutesOf(s.duration), stops: hops.slice(1).map((h, i) => ({ at: h.from, minutes: between(hops[i].lands, h.leaves) })), hops });
  }
  if (!legs.length) return null;
  // the bags everybody on it has: the least any passenger has on any part of it
  const bags = (type: string) => { const each = list(o.slices).flatMap(s => list(s.segments)).flatMap(g => list(g.passengers)).map(p => list(p.baggages).filter(b => b.type === type).reduce((n, b) => n + (num(b.quantity) ?? 0), 0)); return each.length ? Math.min(...each) : 0; }, c = obj(o.conditions), logo = str(owner.logo_symbol_url, 300);
  return { id, airline, code: str(owner.iata_code, 3), logo: /^https:\/\/assets\.duffel\.com\//.test(logo) ? logo : null, legs, total: Math.round(total * 100) / 100, currency, carry: bags("carry_on"), checked: bags("checked"), change: term(c.change_before_departure, currency), refund: term(c.refund_before_departure, currency), until: str(o.expires_at, 40) || null,
    seats: list(o.passengers).map(p => ({ id: str(p.id, 80), kind: p.type === "adult" ? "adult" as const : "child" as const, age: num(p.age) })) };
}
/** Every flight of an answer once, at its lowest price, cheapest first. The same planes sold twice are one line. */
export function flightsOf(res: unknown, most = 40): Flight[] {
  const best = new Map<string, Flight>(); for (const x of list(obj(obj(res).data).offers)) { const f = flightOf(x); if (!f) continue; const k = f.legs.flatMap(l => l.hops.map(h => h.flight + h.leaves)).join("|") + `|${f.checked}|${f.refund?.ok ?? ""}`, had = best.get(k); if (!had || f.total < had.total) best.set(k, f); }
  return [...best.values()].sort((a, b) => a.total - b.total).slice(0, most);
}

export type Traveler = Person & { id: string; born: string; sex: "m" | "f" };
const NAME = /^[\p{Script=Latin}][\p{Script=Latin}\p{M} .'\u2019-]{0,59}$/u;
/** Everybody on the ticket as the airline needs them, and one person to reach. Names in the letters of the passport. */
export function travelersOf(x: unknown, seats: Flight["seats"], depart: string): { travelers: Traveler[]; email: string; phone: string } {
  const o = obj(x), email = str(o.email, 120).toLowerCase(), phone = str(o.phone, 30).replace(/[^\d+]/g, "").replace(/(?!^)\+/g, ""); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Bad("email"); if (!/^\+[1-9]\d{7,14}$/.test(phone)) throw new Bad("phone");
  const given = list(o.travelers); if (given.length !== seats.length) throw new Bad("people");
  const travelers = seats.map((s, i): Traveler => {
    const t = given[i], first = str(t.first, 60), last = str(t.last, 60); if (!NAME.test(first) || !NAME.test(last)) throw new Bad("name"); if (!realDay(t.born) || t.born >= depart) throw new Bad("born"); if (t.sex !== "m" && t.sex !== "f") throw new Bad("sex");
    // the age the airline priced: an adult's fare isn't sold to a child, nor a child's to somebody older
    const age = ageOn(t.born, depart); if (s.kind === "adult" ? age < 12 : s.age !== null && Math.abs(age - s.age) > 1) throw new Bad("born"); return { id: s.id, first, last, born: t.born, sex: t.sex };
  }); return { travelers, email, phone };
}
export const ageOn = (born: string, day: string) => { const [a, b, c] = born.split("-").map(Number), [x, y, z] = day.split("-").map(Number); return x - a - (y < b || (y === b && z < c) ? 1 : 0); };
/** The order. Airlines want a title with every name; it follows from what the document says, and a child's is a child's. */
export const orderBody = (f: { id: string; total: number; currency: string }, p: { travelers: Traveler[]; email: string; phone: string }, code: string, depart: string) => ({ data: { type: "instant", selected_offers: [f.id], payments: [{ type: "balance", currency: f.currency, amount: f.total.toFixed(2) }], metadata: { placetta: code },
  passengers: p.travelers.map(t => ({ id: t.id, given_name: t.first, family_name: t.last, born_on: t.born, gender: t.sex, title: t.sex === "m" ? "mr" : ageOn(t.born, depart) < 16 ? "miss" : "ms", email: p.email, phone_number: p.phone })) } });
/** Ticketed, or not: only an answer with the order's id and the airline's own reference counts. */
export function orderOf(res: unknown): { id: string; ref: string; code: string; tickets: string[] } | null { const d = obj(obj(res).data), id = str(d.id, 80), ref = str(d.booking_reference, 20); return /^ord_\w+$/.test(id) && ref ? { id, ref, code: str(obj(d.metadata).placetta, 12), tickets: list(d.documents).filter(x => x.type === "electronic_ticket").map(x => str(x.unique_identifier, 30)).filter(Boolean) } : null; }
/** The newest orders, to find one that was made although nobody heard the answer. */
export const ordersOf = (res: unknown) => list(obj(res).data).map(d => orderOf({ data: d })).filter((o): o is NonNullable<typeof o> => !!o);
/** What giving the ticket back would return, and to where. Anything but the balance is the airline's own credit, not money. */
export function quoteOf(res: unknown): { id: string; amount: number; currency: string; cash: boolean } | null { const d = obj(obj(res).data), id = str(d.id, 80); return /^ore_\w+$/.test(id) ? { id, amount: num(d.refund_amount) ?? 0, currency: str(d.refund_currency, 3), cash: !d.refund_to || d.refund_to === "balance" || d.refund_to === "original_form_of_payment" } : null; }
export const flightErrorOf = (res: unknown): { code: string; say: string } => { const e = list(obj(res).errors)[0] ?? {}; return { code: str(e.code, 60), say: str(e.message, 200) || str(e.title, 200) }; };

/** Money in a currency's smallest unit, as the card company wants it: yen have none. */
const WHOLE = new Set(["JPY", "KRW", "VND", "CLP", "ISK", "XAF", "XOF", "PYG", "UGX", "RWF"]);
export const minor = (n: number, currency: string) => Math.round(n * (WHOLE.has(currency) ? 1 : 100));
/** Our own fee for one traveler, in dollars. Unset or unreadable, there is none to show and flights aren't on sale live. */
export const feeOf = (x: string | undefined): number | null => { const s = (x ?? "").trim(); return /^\d{1,3}(\.\d{1,2})?$/.test(s) ? Number(s) : null; };
