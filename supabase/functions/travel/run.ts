// Everything the travel page can ask for (index.ts has the wire, hotels.ts the shapes). Hotels are Nuitee Connect's
// (LiteAPI) and they are the merchant: the card is typed into their form and charged by them, and this only holds the
// offer, books it once it is paid, and keeps the record somebody can come back to. Flights (flights.ts) are found, paid for
// and ticketed here: the seats come from the airlines through Duffel, and we are who sells them, on our own card page.
// Each is off until its keys are set, and says so; nothing here ever makes up a hotel, a flight, a price or a booking.
//
// The order that keeps money and bookings together:
//   hold    the offer is held with the supplier and written down with who is staying BEFORE anybody can pay for it
//   finish  after the payment: booked once, however often it is asked. Asked and nothing answered, it looks for the
//           booking by our own code before it books again. Never paid, it is a hold again
//   sweep   holds whose page was closed after paying are finished for them
// A payment that ends in no booking is not captured: the supplier releases it in one to two business days (their docs).
// A flight's card is only held when it is paid for, charged once the airline has given its reference, and let go if it won't.
// Birthdays and a phone number are kept until the ticket is made and not a minute longer.
import { feeOf, flightAskOf, flightErrorOf, flightOf, flightsOf, minor, orderBody, orderOf, ordersOf, quoteOf, searchBody, type Traveler, travelersOf } from "./flights.ts";
import { askOf, Bad, bookBody, bookedOf, codeOf, errorOf, heldOf, hotelsOf, type Hotel, pageOf, peopleOf, type Person, ratesBody, roomsOf } from "./hotels.ts";

const API = "https://api.liteapi.travel/v3.0", BOOK = "https://book.liteapi.travel/v3.0", DUFFEL = "https://api.duffel.com", CARD = "https://api.stripe.com/v1", SITE = "https://www.placetta.com";
export type Row = { id: string; kind: "hotel" | "flight"; code: string; token_hash: string; state: "held" | "booking" | "booked" | "failed" | "cancelled"; live: boolean; hotel: Record<string, unknown>; stay: Record<string, unknown>; people: Record<string, unknown>; price: Record<string, unknown>; email: string; prebook: string; tx: string; booking_id: string | null; hotel_code: string | null; note: string | null; lang: string; user_id: string | null; created_at: string; updated_at: string };
export type Store = {
  add(r: Omit<Row, "id" | "created_at" | "updated_at">): Promise<void>;
  get(code: string): Promise<Row | null>;
  /** Changes it only if it is still in one of these states: whoever gets true is the one doing it. */
  move(code: string, from: Row["state"][], to: Partial<Row>): Promise<boolean>;
  /** Holds somebody may have paid for and left: untouched for `after` ms; one that wasn't paid yet is looked at again
   *  while its offer can still be paid for (two hours). */
  left(after: number): Promise<Row[]>;
  /** Booked or given back, with money still to be charged or returned: the card company didn't answer the first time. */
  owed(): Promise<Row[]>;
  /** A trip somebody asks us to put together: kept where every other request to us is. */
  ask(r: { email: string; kind: string; say: string; lang: string }): Promise<void>;
  mine(user: string): Promise<Row[]>;
  hit(key: string, limit: number, seconds: number): Promise<boolean>;
};
export type Deps = { env: (k: string) => string | undefined; fetch: typeof fetch; store: Store; now: () => number; bytes: (n: number) => Uint8Array; mail?: (to: string, subject: string, text: string) => Promise<boolean>; ip: string; user?: string | null };
export class Refused extends Error { constructor(readonly code: string, readonly status: number, message: string) { super(message); } }

const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, "0")).join("");
export const hash = async (s: string) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
const today = (d: Deps) => new Date(d.now()).toISOString().slice(0, 10), text = (x: unknown, n: number) => (typeof x === "string" ? x.trim().slice(0, n) : "");
const keyOf = (d: Deps) => text(d.env("LITEAPI_KEY"), 200), live = (key: string) => key.startsWith("prod");
const flightsKey = (d: Deps) => text(d.env("DUFFEL_API_KEY"), 300), seller = (d: Deps) => text(d.env("SELLER_OF_TRAVEL"), 60), cardKey = (d: Deps) => text(d.env("STRIPE_SECRET_KEY"), 300), fee = (d: Deps) => feeOf(d.env("FLIGHT_FEE_USD"));
/** Live needs all four: the airlines' key, California's number for whoever arranges air travel, what we charge for it (0 is an
 *  answer, nothing isn't: every ticket costs us the card company's share), and a live card account. A test key shows itself as one. */
const flightsMode = (d: Deps): "live" | "test" | null => { const f = flightsKey(d); return !f ? null : !f.startsWith("duffel_live") ? "test" : seller(d) && fee(d) !== null && /^(sk|rk)_live_/.test(cardKey(d)) ? "live" : null; };
/** Test seats are never paid for with a real card: without a test card account the payment is left out and said so. */
const pays = (d: Deps) => flightsMode(d) === "live" || (flightsMode(d) === "test" && /^(sk|rk)_test_/.test(cardKey(d)));

/** What is on sale here right now. `desk`: we may put a whole trip together for somebody, which takes the registration too. */
export const ready = (d: Deps) => { const k = keyOf(d), n = seller(d); return { hotels: k ? (live(k) ? "live" : "test") : null, flights: flightsMode(d), seller: n || null, desk: !!n }; };

async function lite(d: Deps, method: string, url: string, body?: unknown, ms = 14_000): Promise<unknown> {
  const key = keyOf(d); if (!key) throw new Refused("off", 503, "Hotels can't be booked here yet.");
  let r: Response; try { r = await d.fetch(url, { method, headers: { "X-API-Key": key, Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(ms) }); } catch { throw new Refused("silent", 504, "The hotel system didn't answer."); }
  const j = await r.json().catch(() => ({})); if (r.ok) return j; const e = errorOf(j); console.error("[travel]", method, url.replace(/\?.*/, "").slice(-40), r.status, e.code, e.say.slice(0, 160));
  throw new Refused(r.status === 404 ? "gone" : r.status === 429 ? "busy" : "supplier", r.status === 429 ? 429 : 502, e.say || "The hotel system refused.");
}
/** The airlines, through Duffel. Its refusals come with a code of their own. */
async function air(d: Deps, method: string, path: string, body?: unknown, ms = 30_000): Promise<unknown> {
  const key = flightsKey(d); if (!key) throw new Refused("off", 503, "Flights can't be booked here yet.");
  let r: Response; try { r = await d.fetch(`${DUFFEL}${path}`, { method, headers: { Authorization: `Bearer ${key}`, "Duffel-Version": "v2", Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(ms) }); } catch { throw new Refused("silent", 504, "The flight system didn't answer."); }
  const j = await r.json().catch(() => ({})); if (r.ok) return j; const e = flightErrorOf(j); console.error("[travel]", method, path.replace(/(off|ord|ore)_\w+/g, "$1"), r.status, e.code, e.say.slice(0, 160));
  if (r.status >= 500) throw new Refused("silent", 504, "The flight system didn't answer."); throw new Refused(r.status === 429 ? "busy" : r.status === 404 || /no_longer|expired|not_found|already_booked/.test(e.code) ? "gone" : e.code === "price_changed" ? "moved" : "supplier", r.status === 429 ? 429 : 502, e.code || e.say || "The flight system refused.");
}
/** The card company. `once` makes an answer that got lost safe to ask for again. */
async function money(d: Deps, method: string, path: string, form?: Record<string, string>, once?: string): Promise<Record<string, unknown>> {
  let r: Response; try { r = await d.fetch(`${CARD}/${path}`, { method, headers: { Authorization: `Bearer ${cardKey(d)}`, ...(form ? { "Content-Type": "application/x-www-form-urlencoded" } : {}), ...(once ? { "Idempotency-Key": once } : {}) }, body: form ? new URLSearchParams(form).toString() : undefined, signal: AbortSignal.timeout(20_000) }); } catch { throw new Refused("silent", 504, "The card company didn't answer."); }
  const j = await r.json().catch(() => ({})) as Record<string, unknown>; if (r.ok) return j; const e = (j.error ?? {}) as { code?: string; message?: string }; console.error("[travel] card", method, path.split("/")[0], r.status, e.code ?? ""); throw new Refused(r.status >= 500 || r.status === 429 ? "silent" : "card", 502, e.code || "card");
}
/** The payment behind a checkout, as it stands: held on the card, charged, or not there yet. */
async function paymentOf(d: Deps, row: Row): Promise<{ id: string; state: string } | null> { if (!row.tx.startsWith("cs_")) return null; const s = await money(d, "GET", `checkout/sessions/${encodeURIComponent(row.tx)}?expand[]=payment_intent`), p = (s.payment_intent ?? {}) as { id?: string; status?: string }; return { id: String(p.id ?? ""), state: String(p.status ?? "none") }; }
const limit = async (d: Deps, what: string, n: number, seconds: number) => { if (!await d.store.hit(`travel:${what}:${(await hash(d.ip || "?")).slice(0, 24)}`, n, seconds)) throw new Refused("busy", 429, "Too many requests from here. Try again in a few minutes."); };

/** A booking as its guest sees it. Nothing of the supplier's keys, and the email only as it was typed by whoever proves it. */
export const shown = (r: Row) => ({ kind: r.kind ?? "hotel", code: r.code, state: r.state, live: r.live, hotel: r.hotel, stay: r.stay, price: r.price, guests: (r.people as { guests?: unknown }).guests ?? [], hotelCode: r.hotel_code, bookingId: r.booking_id, note: r.note, made: r.created_at });

const WORDS = {
  en: { subject: (h: string) => `Booked: ${h}`, in: "Check in", out: "Check out", guest: "Guest", paid: "Paid", desk: "Paid at the hotel", free: (t: string) => `Free to cancel until ${t} UTC`, no: "This rate can't be refunded", code: "Booking code", hotel: "Hotel's own number", see: "See or cancel it" },
  zh: { subject: (h: string) => `已预订：${h}`, in: "入住", out: "退房", guest: "入住人", paid: "已付", desk: "到店另付", free: (t: string) => `${t}（UTC）前可免费取消`, no: "此价格不可退款", code: "预订码", hotel: "酒店确认号", see: "查看或取消" },
};
export function letter(r: Row, site = "https://www.placetta.com"): { subject: string; text: string } {
  const w = WORDS[r.lang === "zh" || r.lang === "hant" ? "zh" : "en"], h = r.hotel as { name?: string; address?: string }, s = r.stay as { from?: string; to?: string; room?: string; until?: string | null }, p = r.price as { total?: number; currency?: string; desk?: { what: string; amount: number; currency: string }[] }, g = ((r.people as { guests?: { first: string; last: string }[] }).guests ?? []).map(x => `${x.first} ${x.last}`).join(", ");
  return { subject: w.subject(String(h.name ?? "")), text: [h.name, h.address, "", `${w.in}: ${s.from}`, `${w.out}: ${s.to}`, s.room, `${w.guest}: ${g}`, "", `${w.paid}: ${p.currency} ${Number(p.total ?? 0).toFixed(2)}`, ...(p.desk ?? []).map(x => `${w.desk}: ${x.what}, ${x.currency} ${x.amount.toFixed(2)}`), s.until ? w.free(s.until.slice(0, 16).replace("T", " ")) : w.no, "", `${w.code}: ${r.code}`, ...(r.hotel_code ? [`${w.hotel}: ${r.hotel_code}`] : []), `${w.see}: ${site}/trip/#/trips`].filter(x => x !== undefined && x !== null).join("\n") };
}

const AIR = {
  en: { subject: (a: string, b: string) => `Ticketed: ${a} to ${b}`, ref: "Airline reference", ticket: "Ticket", paid: "Paid", fee: "Our fee, in that", code: "Booking code", see: "See it or give it back", who: "Travelers", check: "Check in with the airline, with its reference." },
  zh: { subject: (a: string, b: string) => `已出票：${a}到${b}`, ref: "航空公司预订号", ticket: "票号", paid: "已付", fee: "其中我们的服务费", code: "预订码", see: "查看或退票", who: "旅客", check: "请用航空公司预订号在航空公司办理值机。" },
};
type FlightRow = { airline?: string; legs?: { from: string; fromCity: string; to: string; toCity: string; leaves: string; lands: string; hops: { flight: string }[] }[] };
export function ticketLetter(r: Row, site = SITE): { subject: string; text: string } {
  const w = AIR[r.lang === "zh" || r.lang === "hant" ? "zh" : "en"], f = r.hotel as FlightRow, legs = f.legs ?? [], p = r.price as { total?: number; fee?: number; currency?: string }, who = (r.people as { guests?: Person[]; tickets?: string[] }), at = (s: string) => s.slice(0, 16).replace("T", " ");
  return { subject: w.subject(legs[0]?.fromCity ?? "", legs[0]?.toCity ?? ""), text: [f.airline, "", ...legs.map(l => `${l.hops.map(h => h.flight).join(", ")}: ${l.from} ${at(l.leaves)}, ${l.to} ${at(l.lands)}`), "", `${w.who}: ${(who.guests ?? []).map(x => `${x.first} ${x.last}`).join(", ")}`, `${w.ref}: ${r.hotel_code}`, ...(who.tickets ?? []).map(t => `${w.ticket}: ${t}`), "", `${w.paid}: ${p.currency} ${Number(p.total ?? 0).toFixed(2)}`, ...(p.fee ? [`${w.fee}: ${p.currency} ${Number(p.fee).toFixed(2)}`] : []), w.check, "", `${w.code}: ${r.code}`, `${w.see}: ${site}/trip/#/trips`].join("\n") };
}
/** Money still to move for a booking: the card charged once the airline said yes, or given back once the ticket was. Each can
 *  be asked for any number of times: the card company does it once. */
async function settle(d: Deps, row: Row): Promise<boolean> {
  const owed = /^refund due ([A-Z]{3}) ([\d.]+)$/.exec(row.note ?? ""); if (row.note !== "uncharged" && !owed) return true;
  try {
    const p = await paymentOf(d, row); if (!p?.id) return true;
    if (owed) await money(d, "POST", "refunds", { payment_intent: p.id, amount: String(minor(Number(owed[2]), owed[1])) }, `${row.code}-back`);
    else if (p.state === "requires_capture") await money(d, "POST", `payment_intents/${p.id}/capture`, {}, `${row.code}-charge`);
    await d.store.move(row.code, [row.state], { note: owed ? `refund ${owed[1]} ${owed[2]}` : null, updated_at: new Date(d.now()).toISOString() }); return true;
  } catch { return false; }
}
/** A flight, ticketed once. The card was held when it was paid for: it is charged when the airline has answered with its own
 *  reference, and let go when it says no. */
async function ticket(d: Deps, row: Row, again: boolean): Promise<Row> {
  const at = () => new Date(d.now()).toISOString(), p = row.people as { holder: Person; guests: Person[]; travelers?: Traveler[]; phone?: string }, names = { holder: p.holder, guests: p.guests }, now = async () => await d.store.get(row.code) ?? row;
  const done = async (o: NonNullable<ReturnType<typeof orderOf>>) => {
    await d.store.move(row.code, ["booking"], { state: "booked", booking_id: o.id, hotel_code: o.ref, note: row.tx ? "uncharged" : null, people: { ...names, tickets: o.tickets }, updated_at: at() }); await settle(d, await now());
    const r = await now(); if (d.mail && r.live) { const l = ticketLetter(r); await d.mail(r.email, l.subject, l.text).catch(() => false); } return r;
  };
  let pay: Awaited<ReturnType<typeof paymentOf>> = null; try { if (row.tx) { pay = await paymentOf(d, row); if (!pay || !/^(requires_capture|succeeded)$/.test(pay.state)) { await d.store.move(row.code, ["booking"], { state: "held", note: "unpaid", updated_at: at() }); return await now(); } } } catch { await d.store.move(row.code, ["booking"], { state: "held", note: "unpaid", updated_at: at() }); return await now(); }
  try {
    if (again) { const had = ordersOf(await air(d, "GET", "/air/orders?limit=100")).find(o => o.code === row.code); if (had) return await done(had); }
    const price = row.price as { fare: number; currency: string }, o = orderOf(await air(d, "POST", "/air/orders", orderBody({ id: row.prebook, total: price.fare, currency: price.currency }, { travelers: p.travelers ?? [], email: row.email, phone: p.phone ?? "" }, row.code, String((row.stay as { from?: string }).from ?? "")), 90_000)); if (o) return await done(o); throw new Refused("supplier", 502, "no reference");
  } catch (e) {
    const r = e as Refused; if (r.code === "silent" || r.code === "busy") return await now();
    // the airline said no: the hold on the card is let go, and only then is it called failed
    if (pay?.id && pay.state === "requires_capture") await money(d, "POST", `payment_intents/${pay.id}/cancel`, {}, `${row.code}-free`).catch(() => null);
    await d.store.move(row.code, ["booking"], { state: "failed", note: r.message.slice(0, 200), people: names, updated_at: at() }); return await now();
  }
}

/** Booked, once. Safe to ask again and again. */
export async function finish(d: Deps, row: Row): Promise<Row> {
  if (row.state === "booked" || row.state === "cancelled") return row; const at = () => new Date(d.now()).toISOString();
  // somebody else is at it: give them a minute and a half before taking over
  if (row.state === "booking" && d.now() - Date.parse(row.updated_at) < 90_000) return row; const again = row.state === "booking";
  if (!await d.store.move(row.code, [row.state], { state: "booking", updated_at: at() })) return await d.store.get(row.code) ?? row;
  if (row.kind === "flight") return await ticket(d, row, again);
  const done = async (b: { id: string; hotelCode: string }) => { await d.store.move(row.code, ["booking"], { state: "booked", booking_id: b.id, hotel_code: b.hotelCode || null, note: null, updated_at: at() }); const r = await d.store.get(row.code) ?? row; if (d.mail && r.live) { const l = letter(r); await d.mail(r.email, l.subject, l.text).catch(() => false); } return r; };
  try {
    if (again) { const had = await lite(d, "GET", `${BOOK}/bookings?clientReference=${encodeURIComponent(row.code)}`).catch(() => null) as { data?: unknown[] } | null, one = (Array.isArray(had?.data) ? had.data : []).map(x => bookedOf({ data: x })).find(x => x?.status === "CONFIRMED"); if (one) return await done(one); }
    const b = bookedOf(await lite(d, "POST", `${BOOK}/rates/book`, { ...bookBody(row.prebook, row.tx, row.people as ReturnType<typeof peopleOf>), clientReference: row.code }, 50_000)); if (b?.status === "CONFIRMED") return await done(b);
    await d.store.move(row.code, ["booking"], { state: "failed", note: "not confirmed", updated_at: at() });
  } catch (e) {
    const r = e as Refused;
    // no answer is not a no: it stays "booking" and the next look asks by our code first
    if (r.code === "silent" || r.code === "busy") return await d.store.get(row.code) ?? row;
    const unpaid = /payment|transaction|not.?paid|requires_|intent/i.test(r.message); await d.store.move(row.code, ["booking"], { state: unpaid ? "held" : "failed", note: unpaid ? "unpaid" : r.message.slice(0, 200), updated_at: at() });
  }
  return await d.store.get(row.code) ?? row;
}
/** Whoever paid and closed the page is booked too. A few at a time, on the back of other requests and from the timer. */
export async function sweep(d: Deps, most = 3): Promise<number> { let n = 0; for (const r of (await d.store.left(15 * 60_000)).slice(0, most)) { const x = await finish(d, r).catch(() => null); if (x?.state === "booked") n++; } for (const r of (await d.store.owed()).slice(0, most)) await settle(d, r); return n; }

const proof = async (d: Deps, b: Record<string, unknown>): Promise<Row> => {
  await limit(d, "look", 30, 3600); const code = text(b.code, 12).toUpperCase(), row = /^[A-Z2-9]{8}$/.test(code) ? await d.store.get(code) : null, token = text(b.token, 80), email = text(b.email, 120).toLowerCase();
  if (row && ((token && await hash(token) === row.token_hash) || (email && email === row.email) || (d.user && d.user === row.user_id))) return row; throw new Refused("none", 404, "No booking with that code and email.");
};

export async function answer(b: Record<string, unknown>, d: Deps): Promise<unknown> {
  try {
    switch (b.do) {
      case "ready": return ready(d);
      case "places": { await limit(d, "places", 240, 3600); const q = text(b.q, 80); if (q.length < 2) return { places: [] }; const j = await lite(d, "GET", `${API}/data/places?textQuery=${encodeURIComponent(q)}`, undefined, 5000) as { data?: { placeId?: string; displayName?: string; formattedAddress?: string }[] }; return { places: (Array.isArray(j.data) ? j.data : []).slice(0, 7).map(p => ({ id: text(p.placeId, 200), name: text(p.displayName, 120), where: text(p.formattedAddress, 160) })).filter(p => p.id && p.name) }; }
      case "hotels": {
        await limit(d, "search", 90, 3600); void sweep(d, 1).catch(() => 0); const place = text(b.place, 200), x = place ? { ...askOf({ ...b, lat: 0, lng: 0 }, today(d)), lat: undefined } : askOf(b, today(d));
        const body = ratesBody(x); if (place) { delete body.latitude; delete body.longitude; delete body.radius; delete body.cityName; delete body.countryCode; body.placeId = place; }
        const all = hotelsOf(await lite(d, "POST", `${API}/hotels/rates`, body, 20_000), x); return { hotels: all.slice(0, 60), test: !live(keyOf(d)) };
      }
      case "hotel": {
        await limit(d, "search", 90, 3600); const id = text(b.id, 40); if (!/^[\w-]{2,40}$/.test(id)) throw new Bad("place"); const x = askOf({ ...b, hotels: [id] }, today(d));
        const [page, rates] = await Promise.all([lite(d, "GET", `${API}/data/hotel?hotelId=${encodeURIComponent(id)}`).then(pageOf).catch(() => null), lite(d, "POST", `${API}/hotels/rates`, ratesBody(x, true), 20_000)]); return { hotel: page, rooms: roomsOf(rates, x), test: !live(keyOf(d)) };
      }
      case "hold": {
        await limit(d, "hold", 12, 3600); const key = keyOf(d), x = askOf({ ...b, hotels: [text(b.id, 40)] }, today(d)), people = peopleOf(b.people, x.rooms.length), offer = text(b.offer, 12_000), had = (b.shown ?? {}) as { total?: number; room?: string; board?: string }, h = (b.hotel ?? {}) as Partial<Hotel>; if (!offer) throw new Bad("offer");
        const held = heldOf(await lite(d, "POST", `${BOOK}/rates/prebook`, { offerId: offer, usePaymentSdk: true }, 30_000)); if (!held) throw new Refused("supplier", 502, "The hotel system didn't hold the room.");
        const code = codeOf(d.bytes(8)), token = hex(d.bytes(24).slice().buffer as ArrayBuffer);
        await d.store.add({ kind: "hotel", code, token_hash: await hash(token), state: "held", live: live(key), hotel: { id: text(b.id, 40), name: text(h.name, 120), address: text(h.address, 200), photo: /^https:\/\//.test(text(h.photo, 600)) ? text(h.photo, 600) : null, lat: typeof h.lat === "number" ? h.lat : null, lng: typeof h.lng === "number" ? h.lng : null }, stay: { from: x.from, to: x.to, rooms: x.rooms, room: text(had.room, 120), board: text(had.board, 60), until: held.until }, people, price: { total: held.total, currency: held.currency, desk: held.desk }, email: people.holder.email, prebook: held.prebook, tx: held.tx, booking_id: null, hotel_code: null, note: null, lang: text(b.lang, 5) || "en", user_id: d.user ?? null });
        return { code, token, total: held.total, currency: held.currency, until: held.until, desk: held.desk, changed: typeof had.total === "number" && Math.abs(had.total - held.total) >= .01, pay: { secret: held.secret, key: live(key) ? "live" : "sandbox" } };
      }
      case "finish": { const row = await proof(d, b); return shown(await finish(d, row)); }
      case "booking": return shown(await proof(d, b));
      case "mine": { if (!d.user) return { bookings: [] }; return { bookings: (await d.store.mine(d.user)).filter(r => r.state !== "held").map(shown) }; }
      case "cancel": {
        const row = await proof(d, b); if (row.state !== "booked" || !row.booking_id) throw new Refused("state", 409, "There is nothing booked to cancel.");
        if (row.kind === "flight") {
          // the airline says what comes back before anybody decides; saying yes takes that same answer, not a newer one
          const q = quoteOf(await air(d, "POST", "/air/order_cancellations", { data: { order_id: row.booking_id } })); if (!q) throw new Refused("supplier", 502, "The airline didn't say what comes back."); if (b.sure !== true) return { quote: { amount: q.amount, currency: q.currency, cash: q.cash } };
          if (typeof b.expect === "number" && q.amount < b.expect - .005) return { quote: { amount: q.amount, currency: q.currency, cash: q.cash } }; await air(d, "POST", `/air/order_cancellations/${q.id}/actions/confirm`, {});
          const back = q.cash ? Math.min(q.amount, Number((row.price as { fare?: number }).fare ?? 0)) : 0, note = back > 0 ? `refund${row.tx ? " due" : ""} ${q.currency} ${back.toFixed(2)}` : q.cash ? null : `credit ${q.currency} ${q.amount.toFixed(2)}`;
          await d.store.move(row.code, ["booked"], { state: "cancelled", note, updated_at: new Date(d.now()).toISOString() }); await settle(d, await d.store.get(row.code) ?? row); return shown(await d.store.get(row.code) ?? row);
        }
        if (b.sure !== true) throw new Bad("sure");
        const j = await lite(d, "PUT", `${BOOK}/bookings/${encodeURIComponent(row.booking_id)}`, undefined, 30_000) as { data?: { refund_amount?: number; refundAmount?: number; currency?: string } }, back = j.data?.refund_amount ?? j.data?.refundAmount;
        await d.store.move(row.code, ["booked"], { state: "cancelled", note: typeof back === "number" ? `refund ${j.data?.currency ?? (row.price as { currency?: string }).currency ?? ""} ${back.toFixed(2)}`.trim() : null, updated_at: new Date(d.now()).toISOString() }); return shown(await d.store.get(row.code) ?? row);
      }
      case "flights": {
        const mode = flightsMode(d); if (!mode) throw new Refused("off", 503, "Flights can't be booked here yet."); await limit(d, "flights", 60, 3600); void sweep(d, 1).catch(() => 0);
        const a = flightAskOf(b, today(d)); return { flights: flightsOf(await air(d, "POST", "/air/offer_requests?return_offers=true&supplier_timeout=18000", searchBody(a), 32_000)), fee: fee(d) ?? 0, test: mode === "test" };
      }
      case "fly": {
        const mode = flightsMode(d); if (!mode) throw new Refused("off", 503, "Flights can't be booked here yet."); await limit(d, "hold", 12, 3600); const id = text(b.offer, 80); if (!/^off_\w+$/.test(id)) throw new Bad("offer");
        const f = flightOf((await air(d, "GET", `/air/offers/${id}`) as { data?: unknown }).data); if (!f) throw new Refused("gone", 410, "That flight isn't sold at that price any more."); const from = f.legs[0].leaves.slice(0, 10), to = f.legs[f.legs.length - 1].lands.slice(0, 10), who = travelersOf(b.people, f.seats, from);
        // our fee is in dollars: a fare in another currency has none, rather than a wrong one
        const ours = f.currency === "USD" ? Math.round((fee(d) ?? 0) * f.seats.length * 100) / 100 : 0, total = Math.round((f.total + ours) * 100) / 100; if (typeof b.seen === "number" && Math.abs(b.seen - f.total) >= .01 && b.accept !== f.total) return { changed: true, fare: f.total, fee: ours, total, currency: f.currency };
        const code = codeOf(d.bytes(8)), token = hex(d.bytes(24).slice().buffer as ArrayBuffer), person = (t: Traveler): Person => ({ first: t.first, last: t.last }), { seats: _seats, ...flight } = f, lang = ["zh", "hant"].includes(text(b.lang, 5)) ? text(b.lang, 5) : "en";
        await d.store.add({ kind: "flight", code, token_hash: await hash(token), state: "held", live: mode === "live", hotel: { name: f.airline, ...flight }, stay: { from, to, until: null }, people: { holder: person(who.travelers[0]), guests: who.travelers.map(person), travelers: who.travelers, phone: who.phone }, price: { total, fare: f.total, fee: ours, currency: f.currency }, email: who.email, prebook: f.id, tx: "", booking_id: null, hotel_code: null, note: null, lang, user_id: d.user ?? null });
        if (!pays(d)) return { code, token, fare: f.total, fee: ours, total, currency: f.currency, pay: null };
        const line = (i: number, name: string, amount: number) => ({ [`line_items[${i}][quantity]`]: "1", [`line_items[${i}][price_data][currency]`]: f.currency.toLowerCase(), [`line_items[${i}][price_data][unit_amount]`]: String(minor(amount, f.currency)), [`line_items[${i}][price_data][product_data][name]`]: name }), route = `${f.legs[0].fromCity} (${f.legs[0].from}) to ${f.legs[0].toCity} (${f.legs[0].to}), ${from}${f.legs[1] ? `, back ${to}` : ""}`;
        const s = await money(d, "POST", "checkout/sessions", { mode: "payment", client_reference_id: code, customer_email: who.email, "payment_method_types[0]": "card", ...line(0, `${route}, ${f.airline}`.slice(0, 240), f.total), ...(ours ? line(1, "Placetta's booking fee", ours) : {}), "payment_intent_data[capture_method]": "manual", "payment_intent_data[description]": `Flight ${code}`, "metadata[kind]": "flight", "metadata[code]": code, "payment_intent_data[metadata][kind]": "flight", "payment_intent_data[metadata][code]": code, success_url: `${SITE}/trip/?booked=${code}`, cancel_url: `${SITE}/trip/#/flights`, expires_at: String(Math.floor(d.now() / 1000) + 1860) }, `${code}-page`);
        if (typeof s.id !== "string" || typeof s.url !== "string" || !await d.store.move(code, ["held"], { tx: s.id, updated_at: new Date(d.now()).toISOString() })) throw new Refused("card", 502, "The card page didn't open, so nothing was charged."); return { code, token, fare: f.total, fee: ours, total, currency: f.currency, pay: s.url };
      }
      case "ask": {
        if (!seller(d)) throw new Refused("off", 503, "Trips aren't arranged here yet."); await limit(d, "ask", 6, 3600); const email = text(b.email, 120).toLowerCase(), say = text(b.say, 600), kind = ["hotels", "flights", "homes", "cars", "things", "trains", "transfers", "cruises", "packages"].find(k => k === b.kind); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Bad("email"); if (!kind || say.length < 4) throw new Bad("say");
        await d.store.ask({ email, kind, say, lang: text(b.lang, 8) || "en" }); return { asked: true };
      }
      default: throw new Bad("do");
    }
  } catch (e) { if (e instanceof Bad) throw new Refused("bad", 400, e.message); throw e; }
}
