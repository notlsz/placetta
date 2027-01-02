// What a hotel search asks Nuitee Connect (LiteAPI) for, and what of its answer a traveler is shown. Shapes in, shapes
// out: no network, no database (hotels_test.ts). Field names as docs.nuitee.com writes them, read 2026-12-31:
//   POST /hotels/rates        data[].roomTypes[] are offers; offerId is the offer's; offerRetailRate is its whole price,
//                             with every tax marked included; taxesAndFees marked included: false are paid at the hotel
//   POST /rates/prebook       holds an offer; with usePaymentSdk it answers a secretKey for their payment form
//   POST /rates/book          TRANSACTION_ID: the card was charged by Nuitee, who is the merchant; we never see it
// A price is shown whole: the offer's total, and beside it, never inside it, what the hotel takes at the desk.

export type Room = { adults: number; children: number[] };
export type Ask = { lat?: number; lng?: number; city?: string; country?: string; hotels?: string[]; from: string; to: string; rooms: Room[]; currency: string; nation: string; radius?: number; limit?: number };
export type Extra = { what: string; amount: number; currency: string };
export type Offer = { offer: string; room: string; board: string; total: number; currency: string; nights: number; /** free to cancel until this moment (UTC), or null when it isn't */ until: string | null; /** paid at the hotel, on top */ desk: Extra[]; sleeps: number | null };
export type Hotel = { id: string; name: string; photo: string | null; address: string; lat: number | null; lng: number | null; stars: number | null; rating: number | null; reviews: number | null; best: Offer };

const DAY = 86_400_000;
const num = (x: unknown): number | null => { const n = typeof x === "string" && x.trim() ? Number(x) : x; return typeof n === "number" && Number.isFinite(n) ? n : null; };
const str = (x: unknown, most = 200) => (typeof x === "string" ? x.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, most) : "");
const obj = (x: unknown) => (x && typeof x === "object" && !Array.isArray(x) ? x as Record<string, unknown> : {});
const list = (x: unknown): Record<string, unknown>[] => (Array.isArray(x) ? x.map(obj) : []);
/** A picture's address, only if it is a plain https one. */
const pic = (x: unknown) => { const s = typeof x === "string" ? x : ""; try { return new URL(s).protocol === "https:" && s.length < 600 ? s : null; } catch { return null; } };
export const nightsOf = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);

export class Bad extends Error {}
/** What the page sent, checked: nothing unchecked is passed on. */
export function askOf(x: unknown, today: string): Ask {
  const o = obj(x), d = (k: string) => { const s = o[k]; if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(s))) throw new Bad("dates"); return s; }, from = d("from"), to = d("to"), n = nightsOf(from, to);
  // yesterday is still today west of here
  if (Date.parse(from) < Date.parse(today) - DAY || n < 1 || n > 30 || nightsOf(today, from) > 540) throw new Bad("dates");
  const rooms = (Array.isArray(o.rooms) ? o.rooms : []).slice(0, 8).map(r => { const q = obj(r), a = num(q.adults) ?? 0, c = (Array.isArray(q.children) ? q.children : []).map(Number); if (!Number.isInteger(a) || a < 1 || a > 8 || c.length > 6 || c.some(k => !Number.isInteger(k) || k < 0 || k > 17)) throw new Bad("people"); return { adults: a, children: c }; }); if (!rooms.length) throw new Bad("people");
  const currency = typeof o.currency === "string" && /^[A-Z]{3}$/.test(o.currency) ? o.currency : "USD", nation = typeof o.nation === "string" && /^[A-Z]{2}$/.test(o.nation) ? o.nation : "US", base = { from, to, rooms, currency, nation };
  const hotels = (Array.isArray(o.hotels) ? o.hotels : []).filter((h): h is string => typeof h === "string" && /^[\w-]{2,40}$/.test(h)).slice(0, 50); if (hotels.length) return { ...base, hotels };
  const lat = num(o.lat), lng = num(o.lng); if (lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { ...base, lat, lng, radius: Math.min(40_000, Math.max(1000, num(o.radius) ?? 8000)) };
  const city = str(o.city, 80), country = typeof o.country === "string" && /^[A-Z]{2}$/.test(o.country) ? o.country : ""; if (city && country) return { ...base, city, country };
  throw new Bad("place");
}

/** The body of POST /hotels/rates. One cheapest offer a hotel for a list; every offer for one hotel. */
export function ratesBody(a: Ask, every = false): Record<string, unknown> {
  return {
    ...(a.hotels ? { hotelIds: a.hotels } : a.lat !== undefined ? { latitude: a.lat, longitude: a.lng, radius: a.radius } : { cityName: a.city, countryCode: a.country }),
    checkin: a.from, checkout: a.to, currency: a.currency, guestNationality: a.nation, occupancies: a.rooms.map(r => ({ adults: r.adults, ...(r.children.length ? { children: r.children } : {}) })),
    ...(every ? { roomMapping: true } : { maxRatesPerHotel: 1, limit: Math.min(80, a.limit ?? 60) }), includeHotelData: true, timeout: 8,
  };
}

/** The last moment an offer is free to cancel, as ISO time: the earliest moment a charge starts. null: it never is. */
export function freeUntil(policies: unknown): string | null {
  const c = obj(policies); if (c.refundableTag !== "RFN") return null;
  const at = list(c.cancelPolicyInfos).filter(x => (num(x.amount) ?? 0) > 0).map(x => { const t = str(x.cancelTime, 40), zone = str(x.timezone, 12); if (!/^\d{4}-\d{2}-\d{2}/.test(t)) return NaN; return Date.parse(/[zZ]|[+-]\d{2}:?\d{2}$/.test(t) ? t : `${t.replace(" ", "T")}${zone && !/^(GMT|UTC)$/i.test(zone) ? "" : "Z"}`); }).filter(Number.isFinite);
  return at.length ? new Date(Math.min(...at)).toISOString() : null;
}

/** One offer as it is shown, or null when it can't be: no price, no id, a package rate (never sold alone in public). */
export function offerOf(x: unknown, nights: number): Offer | null {
  const t = obj(x), offer = typeof t.offerId === "string" ? t.offerId : "", rates = list(t.rates), whole = obj(t.offerRetailRate), firstTotal = list(obj(rates[0]?.retailRate).total)[0] ?? {}; if (!offer || offer.length > 12_000 || !rates.length || t.rateType === "package") return null;
  const total = num(whole.amount) ?? (rates.length === 1 ? num(firstTotal.amount) : rates.reduce<number | null>((s, r) => { const a = num((list(obj(r.retailRate).total)[0] ?? {}).amount); return s === null || a === null ? null : s + a; }, 0)), currency = str(whole.currency, 3) || str(firstTotal.currency, 3); if (!total || total <= 0 || !/^[A-Z]{3}$/.test(currency)) return null;
  const desk: Extra[] = rates.flatMap(r => list(obj(r.retailRate).taxesAndFees ?? r.taxesAndFees)).filter(f => f.included === false && (num(f.amount) ?? 0) > 0).map(f => ({ what: str(f.description, 60) || "Hotel fee", amount: num(f.amount)!, currency: str(f.currency, 3) || currency }));
  // refundable only when every room in it is, until the earliest of them
  const untils = rates.map(r => freeUntil(r.cancellationPolicies ?? t.cancellationPolicies)), until = untils.every((u): u is string => !!u) ? untils.slice().sort()[0] : null, names = [...new Set(rates.map(r => str(r.name, 90)).filter(Boolean))];
  return { offer, room: names.join(" + ") || "Room", board: str(rates[0].boardName, 60), total: Math.round(total * 100) / 100, currency, nights, until, desk, sleeps: num(rates[0].maxOccupancy) };
}

/** Hotels with a price, cheapest first, each with who it is. A hotel nobody can name isn't shown. */
export function hotelsOf(res: unknown, a: Ask): Hotel[] {
  const r = obj(res), nights = nightsOf(a.from, a.to), who = new Map(list(r.hotels).map(h => [String(h.id ?? ""), h])), out: Hotel[] = [];
  for (const d of list(r.data)) {
    const id = String(d.hotelId ?? ""), h = who.get(id) ?? obj(d.hotel), name = str(h.name, 120); if (!id || !name) continue;
    const offers = list(d.roomTypes).map(t => offerOf(t, nights)).filter((o): o is Offer => !!o).sort((x, y) => x.total - y.total); if (!offers.length) continue;
    const loc = obj(h.location);
    out.push({ id, name, photo: pic(h.main_photo) ?? pic(h.thumbnail), address: [str(h.address, 120), str(h.city, 60)].filter(Boolean).join(", "), lat: num(h.latitude) ?? num(loc.latitude), lng: num(h.longitude) ?? num(loc.longitude), stars: num(h.stars) ?? num(h.starRating), rating: num(h.rating), reviews: num(h.reviewCount), best: offers[0] });
  }
  return out.sort((x, y) => x.best.total - y.best.total);
}
/** Every room one hotel has for these nights, cheapest first, the same room and terms only once. */
export function roomsOf(res: unknown, a: Ask): Offer[] {
  const nights = nightsOf(a.from, a.to), seen = new Set<string>();
  return list(obj(res).data).flatMap(d => list(d.roomTypes)).map(t => offerOf(t, nights)).filter((o): o is Offer => !!o).sort((x, y) => x.total - y.total).filter(o => { const k = [o.room, o.board, o.until ? "free" : "no"].join("|"); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 40);
}

/** A hotel's own page: what it says of itself, its pictures, its hours. */
export function pageOf(res: unknown): { name: string; about: string; photos: string[]; has: string[]; address: string; stars: number | null; rating: number | null; reviews: number | null; checkin: string; checkout: string; lat: number | null; lng: number | null; notes: string } | null {
  const d = obj(obj(res).data), name = str(d.name, 120); if (!name) return null; const loc = obj(d.location), t = obj(d.checkinCheckoutTimes);
  return { name, about: str(d.hotelDescription, 1400), photos: [pic(d.main_photo), ...list(d.hotelImages).map(i => pic(i.urlHd) ?? pic(i.url))].filter((p): p is string => !!p).filter((p, i, all) => all.indexOf(p) === i).slice(0, 14), has: (Array.isArray(d.hotelFacilities) ? d.hotelFacilities : []).map(f => str(f, 50)).filter(Boolean).slice(0, 24), address: [str(d.address, 120), str(d.city, 60)].filter(Boolean).join(", "), stars: num(d.starRating) ?? num(d.stars), rating: num(d.rating), reviews: num(d.reviewCount), checkin: str(t.checkin ?? t.checkinStart, 20), checkout: str(t.checkout, 20), lat: num(loc.latitude) ?? num(d.latitude), lng: num(loc.longitude) ?? num(d.longitude), notes: str(d.hotelImportantInformation, 900) };
}

export type Held = { prebook: string; tx: string; secret: string; total: number; currency: string; until: string | null; desk: Extra[] };
/** What the hold answered. Without all three keys there is nothing to pay with. */
export function heldOf(res: unknown): Held | null {
  const d = obj(obj(res).data), prebook = str(d.prebookId, 200), tx = str(d.transactionId, 200), secret = typeof d.secretKey === "string" ? d.secretKey : ""; const total = num(d.price) ?? num(obj(d.price).amount), currency = str(d.currency, 3) || str(obj(d.price).currency, 3); if (!prebook || !tx || !secret || !total || !/^[A-Z]{3}$/.test(currency)) return null;
  const rooms = list(d.roomTypes), rates = rooms.flatMap(r => list(r.rates)), untils = rates.length ? rates.map(r => freeUntil(r.cancellationPolicies)) : [freeUntil(d.cancellationPolicies)];
  const desk = rates.flatMap(r => list(obj(r.retailRate).taxesAndFees ?? r.taxesAndFees)).filter(f => f.included === false && (num(f.amount) ?? 0) > 0).map(f => ({ what: str(f.description, 60) || "Hotel fee", amount: num(f.amount)!, currency: str(f.currency, 3) || currency }));
  return { prebook, tx, secret, total: Math.round(total * 100) / 100, currency, until: untils.every((u): u is string => !!u) ? untils.slice().sort()[0] ?? null : null, desk };
}

export type Person = { first: string; last: string };
const NAME = /^[\p{L}\p{M}][\p{L}\p{M} .'\u2019-]{0,59}$/u;
/** Names as they are on the passport, and one address to write to. */
export function peopleOf(x: unknown, rooms: number): { holder: Person & { email: string }; guests: Person[] } {
  const o = obj(x), person = (y: unknown): Person => { const q = obj(y), first = str(q.first, 60), last = str(q.last, 60); if (!NAME.test(first) || !NAME.test(last)) throw new Bad("name"); return { first, last }; }, email = str(o.email, 120).toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Bad("email");
  const holder = person(o.holder), given = (Array.isArray(o.guests) ? o.guests : []).slice(0, rooms).map(person); return { holder: { ...holder, email }, guests: Array.from({ length: rooms }, (_, i) => given[i] ?? holder) };
}
export function bookBody(prebook: string, tx: string, p: ReturnType<typeof peopleOf>): Record<string, unknown> {
  return { prebookId: prebook, holder: { firstName: p.holder.first, lastName: p.holder.last, email: p.holder.email }, payment: { method: "TRANSACTION_ID", transactionId: tx }, guests: p.guests.map((g, i) => ({ occupancyNumber: i + 1, firstName: g.first, lastName: g.last, email: p.holder.email, remarks: "" })) };
}
/** Booked, or not: only a confirmed answer with a booking id counts. */
export function bookedOf(res: unknown): { id: string; status: string; hotelCode: string } | null { const d = obj(obj(res).data), id = str(d.bookingId, 80), status = str(d.status, 30).toUpperCase(); return id && /^(CONFIRMED|CANCELLED|CANCELLED_WITH_CHARGES)$/.test(status) ? { id, status, hotelCode: str(d.hotelConfirmationCode, 80) } : null; }
export const errorOf = (res: unknown): { code: number; say: string } => { const e = obj(obj(res).error); return { code: num(e.code) ?? 0, say: str(e.description, 200) || str(e.message, 200) }; };
/** A code a person can read out: no letters that look like numbers. */
export const codeOf = (bytes: Uint8Array) => Array.from(bytes, b => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[b % 31]).join("");
