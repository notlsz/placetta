import { assert, assertEquals, assertRejects } from "jsr:@std/assert@1";
import { answer, type Deps, finish, letter, ready, Refused, type Row, type Store, sweep, ticketLetter } from "./run.ts";

/** A supplier, a table and a clock that are all ours. */
function world(o: { key?: string; duffel?: string; seller?: string; fee?: string; card?: string; asks?: unknown[]; paid?: () => boolean; on?: (url: string, body: Record<string, unknown>) => unknown } = {}) {
  const rows = new Map<string, Row>(), calls: { url: string; method: string; body: Record<string, unknown> }[] = [], mails: string[] = [], hits = new Map<string, number>(); let now = Date.parse("2026-12-31T12:00:00Z"), n = 0, booked: string | null = null;
  const store: Store = {
    add(r) { const at = new Date(now).toISOString(); rows.set(r.code, { ...r, id: r.code, created_at: at, updated_at: at }); return Promise.resolve(); },
    get(c) { const r = rows.get(c); return Promise.resolve(r ? { ...r } : null); },
    move(c, from, to) { const r = rows.get(c); if (!r || !from.includes(r.state)) return Promise.resolve(false); rows.set(c, { ...r, ...to }); return Promise.resolve(true); },
    left(after) { return Promise.resolve([...rows.values()].filter(r => (r.state === "held" || r.state === "booking") && Date.parse(r.updated_at) < now - after && (!r.note || r.note === "unpaid"))); },
    owed() { return Promise.resolve([...rows.values()].filter(r => /^(uncharged$|refund due)/.test(r.note ?? ""))); },
    ask(r) { o.asks?.push(r); return Promise.resolve(); },
    mine(u) { return Promise.resolve([...rows.values()].filter(r => r.user_id === u)); },
    hit(k, limit) { const c = (hits.get(k) ?? 0) + 1; hits.set(k, c); return Promise.resolve(c <= limit); },
  };
  const ok = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status });
  const offer = (id: string, amount: number) => ({ offerId: id, rates: [{ name: "King Room", boardName: "Room Only", retailRate: { total: [{ amount, currency: "USD" }] }, cancellationPolicies: { refundableTag: "RFN", cancelPolicyInfos: [{ cancelTime: "2027-03-08 12:00:00", amount, timezone: "GMT" }] } }], offerRetailRate: { amount, currency: "USD" } });
  const f = ((url: string, init: RequestInit = {}) => {
    const raw = String(init.body ?? ""), body = !raw ? {} : raw.startsWith("{") ? JSON.parse(raw) : Object.fromEntries(new URLSearchParams(raw)), method = init.method ?? "GET"; calls.push({ url, method, body }); const own = o.on?.(url, body); if (own !== undefined) { if (own instanceof Error) return Promise.reject(own); return Promise.resolve(own instanceof Response ? own : ok(own)); }
    if (url.includes("/hotels/rates")) return Promise.resolve(ok({ data: [{ hotelId: "lp1", roomTypes: [offer("o1", 200)] }], hotels: [{ id: "lp1", name: "Hotel One" }] }));
    if (url.includes("/data/hotel?")) return Promise.resolve(ok({ data: { name: "Hotel One" } }));
    if (url.includes("/rates/prebook")) return Promise.resolve(ok({ data: { prebookId: "p1", transactionId: "t1", secretKey: "pi_secret", price: 200, currency: "USD" } }));
    if (url.includes("/rates/book")) { if (o.paid && !o.paid()) return Promise.resolve(ok({ error: { code: 4002, message: "payment not completed" } }, 400)); booked = `bk${++n}`; return Promise.resolve(ok({ data: { bookingId: booked, status: "CONFIRMED", hotelConfirmationCode: "H77" } })); }
    if (url.includes("/bookings?clientReference")) return Promise.resolve(ok({ data: booked ? [{ bookingId: booked, status: "CONFIRMED" }] : [] }));
    if (method === "PUT") return Promise.resolve(ok({ data: { bookingId: booked, status: "CANCELLED", refund_amount: 200, currency: "USD" } }));
    return Promise.resolve(ok({}, 404));
  }) as unknown as typeof fetch;
  let seed = 1; const env: Record<string, string | undefined> = { LITEAPI_KEY: o.key ?? "sand_x", DUFFEL_API_KEY: o.duffel, SELLER_OF_TRAVEL: o.seller, FLIGHT_FEE_USD: o.fee, STRIPE_SECRET_KEY: o.card };
  const d: Deps = { env: k => env[k], fetch: f, store, now: () => now, bytes: k => Uint8Array.from({ length: k }, () => (seed = (seed * 48271) % 2147483647) % 256), ip: "1.2.3.4", user: null, mail: (to, s) => { mails.push(`${to}: ${s}`); return Promise.resolve(true); } };
  return { d, rows, calls, mails, later: (ms: number) => { now += ms; } };
}
const STAY = { from: "2027-03-10", to: "2027-03-13", rooms: [{ adults: 2 }] }, PEOPLE = { holder: { first: "Mei", last: "Lin" }, email: "mei@example.com" };
const hold = (w: ReturnType<typeof world>, more: Record<string, unknown> = {}) => answer({ do: "hold", id: "lp1", offer: "o1", hotel: { name: "Hotel One" }, shown: { total: 200, room: "King Room" }, people: PEOPLE, ...STAY, ...more }, w.d) as Promise<{ code: string; token: string; total: number; changed: boolean; pay: { secret: string; key: string } }>;
type Shown = { state: string; hotelCode: string | null; note: string | null; live: boolean };

const LIVE = { duffel: "duffel_live_x", seller: "CST 2123456-50", fee: "12", card: "sk_live_x" };
Deno.test("nothing is on sale until its keys are set, and no real flight before the registration, the fee and the card account", async () => {
  assertEquals(ready(world({ key: "" }).d), { hotels: null, flights: null, seller: null, desk: false }); assertEquals(ready(world().d).hotels, "test"); assertEquals(ready(world({ key: "prod_x" }).d).hotels, "live");
  assertEquals(ready(world(LIVE).d), { hotels: "test", flights: "live", seller: "CST 2123456-50", desk: true }); assertEquals(ready(world({ duffel: "duffel_test_x" }).d).flights, "test", "a test key shows itself as one");
  for (const k of ["seller", "fee", "card"] as const) assertEquals(ready(world({ ...LIVE, [k]: undefined }).d).flights, null, `not without ${k}`); assertEquals(ready(world({ ...LIVE, card: "sk_test_x" }).d).flights, null, "real seats are never sold on a test card account"); assertEquals(ready(world({ ...LIVE, fee: "0" }).d).flights, "live", "nothing is an answer");
  const off = world({ key: "" }); assertEquals((await assertRejects(() => answer({ do: "hotels", lat: 1, lng: 1, ...STAY }, off.d), Refused)).code, "off"); assertEquals((await assertRejects(() => answer({ do: "flights" }, off.d), Refused)).code, "off"); assertEquals(off.calls.length, 0);
});
Deno.test("a search answers hotels and says when they are test ones; a place from the list is asked for by its id alone", async () => {
  const w = world(), r = await answer({ do: "hotels", lat: 37.3, lng: -121.9, ...STAY }, w.d) as { hotels: { name: string }[]; test: boolean }; assertEquals([r.hotels.map(h => h.name), r.test], [["Hotel One"], true]);
  await answer({ do: "hotels", place: "ChIJ9T_5iuTKj4ARe3GfygqMnbk", ...STAY }, w.d); const b = w.calls.at(-1)!.body; assertEquals([b.placeId, b.latitude, b.cityName], ["ChIJ9T_5iuTKj4ARe3GfygqMnbk", undefined, undefined]);
});
Deno.test("held and written down before it can be paid for; paid, it is booked once however often it is asked", async () => {
  const w = world({ key: "prod_x" }), h = await hold(w), row = w.rows.get(h.code)!; assertEquals([row.state, row.live, h.changed, h.pay.key], ["held", true, false, "live"]); assert(!JSON.stringify(row).includes(h.token) && !JSON.stringify(row).includes("pi_secret"), "the token and the payment's secret are never kept");
  const a = await answer({ do: "finish", code: h.code, token: h.token }, w.d) as Shown, b = await answer({ do: "finish", code: h.code, token: h.token }, w.d) as Shown; assertEquals([a.state, a.hotelCode, b.state], ["booked", "H77", "booked"]);
  assertEquals(w.calls.filter(c => c.url.endsWith("/rates/book")).length, 1); assertEquals(w.calls.find(c => c.url.endsWith("/rates/book"))!.body.clientReference, h.code); assertEquals(w.mails, ["mei@example.com: Booked: Hotel One"]);
});
Deno.test("two at once book one room", async () => {
  const w = world(), h = await hold(w); await Promise.all([1, 2, 3].map(() => answer({ do: "finish", code: h.code, token: h.token }, w.d))); assertEquals(w.calls.filter(c => c.url.endsWith("/rates/book")).length, 1);
});
Deno.test("another price is said before it is paid", async () => { const w = world(), h = await hold(w, { shown: { total: 180 } }); assertEquals([h.changed, h.total], [true, 200]); });
Deno.test("not paid yet is a hold again, and paying later books it", async () => {
  let paid = false; const w = world({ paid: () => paid }), h = await hold(w), a = await answer({ do: "finish", code: h.code, token: h.token }, w.d) as Shown; assertEquals([a.state, a.note], ["held", "unpaid"]); paid = true;
  assertEquals((await answer({ do: "finish", code: h.code, token: h.token }, w.d) as Shown).state, "booked");
});
Deno.test("no answer is not a no: the next look asks by our own code before it books again", async () => {
  let dead = true; const w = world({ on: url => (url.endsWith("/rates/book") && dead ? new Error("timeout") : undefined) }), h = await hold(w), a = await answer({ do: "finish", code: h.code, token: h.token }, w.d) as Shown; assertEquals(a.state, "booking"); dead = false;
  // too soon: whoever is at it is left alone
  assertEquals((await finish(w.d, w.rows.get(h.code)!)).state, "booking"); w.later(100_000); assertEquals((await finish(w.d, w.rows.get(h.code)!)).state, "booked"); assertEquals(w.calls.filter(c => c.url.includes("clientReference")).length, 1);
});
Deno.test("the supplier had booked it after all: found by our code, never booked twice", async () => {
  let first = true; const w = world({ on: url => { if (url.endsWith("/rates/book") && first) { first = false; return new Error("timeout"); } if (url.includes("clientReference")) return { data: [{ bookingId: "bkX", status: "CONFIRMED", hotelConfirmationCode: "H1" }] }; return undefined; } }), h = await hold(w);
  await answer({ do: "finish", code: h.code, token: h.token }, w.d); w.later(100_000); const r = await finish(w.d, w.rows.get(h.code)!); assertEquals([r.state, r.booking_id, w.calls.filter(c => c.url.endsWith("/rates/book")).length], ["booked", "bkX", 1]);
});
Deno.test("whoever paid and closed the page is booked too; a fresh hold is left alone", async () => { const w = world(), h = await hold(w); assertEquals(await sweep(w.d), 0); w.later(16 * 60_000); assertEquals(await sweep(w.d), 1); assertEquals(w.rows.get(h.code)!.state, "booked"); });
Deno.test("a refusal is kept with its reason", async () => { const w = world({ on: url => (url.endsWith("/rates/book") ? new Response(JSON.stringify({ error: { code: 2001, message: "room no longer available" } }), { status: 400 }) : undefined) }), h = await hold(w), r = await answer({ do: "finish", code: h.code, token: h.token }, w.d) as Shown; assertEquals([r.state, r.note], ["failed", "room no longer available"]); });
Deno.test("a booking is shown to whoever has its code and email, or made it; to nobody else, and it gives nothing away", async () => {
  const w = world(), h = await hold(w); await answer({ do: "finish", code: h.code, token: h.token }, w.d); const r = await answer({ do: "booking", code: h.code.toLowerCase(), email: " Mei@example.com" }, w.d); assert(!/prebook|token|"tx"|mei@example/.test(JSON.stringify(r)), "no keys and no address");
  for (const b of [{ code: h.code, email: "x@y.zz" }, { code: h.code }, { code: "ZZZZZZZZ", email: PEOPLE.email }, { code: h.code, token: "0".repeat(48) }]) assertEquals((await assertRejects(() => answer({ do: "booking", ...b }, w.d), Refused)).code, "none");
  for (let i = 0; i < 40; i++) await answer({ do: "booking", code: "ZZZZZZZZ", email: "a@b.co" }, w.d).catch(() => null); assertEquals((await assertRejects(() => answer({ do: "booking", code: h.code, email: PEOPLE.email }, w.d), Refused)).code, "busy", "guessing stops");
});
Deno.test("cancelling asks once more and says what comes back", async () => {
  const w = world(), h = await hold(w); assertEquals((await assertRejects(() => answer({ do: "cancel", code: h.code, token: h.token, sure: true }, w.d), Refused)).code, "state"); await answer({ do: "finish", code: h.code, token: h.token }, w.d);
  await assertRejects(() => answer({ do: "cancel", code: h.code, token: h.token }, w.d), Refused); const r = await answer({ do: "cancel", code: h.code, token: h.token, sure: true }, w.d) as Shown; assertEquals([r.state, r.note], ["cancelled", "refund USD 200.00"]);
});
Deno.test("the letter says what was paid, what is still due and how to cancel, in the guest's language", async () => {
  const w = world({ key: "prod_x" }), h = await hold(w, { lang: "zh" }); await answer({ do: "finish", code: h.code, token: h.token }, w.d); const l = letter(w.rows.get(h.code)!); assertEquals(l.subject, "已预订：Hotel One"); assert(l.text.includes(h.code) && l.text.includes("USD 200.00") && l.text.includes("2027-03-10") && l.text.includes("H77"), l.text);
});
Deno.test("what isn't asked for properly is refused before the supplier hears of it", async () => { const w = world(); for (const b of [{ do: "x" }, {}, { do: "hotels" }, { do: "hold", id: "lp1", offer: "", people: PEOPLE, ...STAY }, { do: "hotel", id: "../x", ...STAY }]) assertEquals((await assertRejects(() => answer(b, w.d), Refused)).code, "bad"); assertEquals(w.calls.length, 0); });

/* ------------------------------------------------------------------ flights */
import { feeOf, flightAskOf, flightOf, flightsOf, minor, minutesOf, orderBody, quoteOf, travelersOf } from "./flights.ts";
import { Bad } from "./hotels.ts";

const seg = (o: Record<string, unknown> = {}) => ({ origin: { iata_code: "SFO", city_name: "San Francisco" }, destination: { iata_code: "JFK", city_name: "New York" }, departing_at: "2027-03-10T08:15:00", arriving_at: "2027-03-10T16:40:00", marketing_carrier: { iata_code: "B6", name: "Blue" }, marketing_carrier_flight_number: "616", operating_carrier: { name: "Blue" }, aircraft: { name: "Airbus A321" }, passengers: [{ baggages: [{ type: "carry_on", quantity: 1 }, { type: "checked", quantity: 1 }] }], ...o });
const offerD = (o: Record<string, unknown> = {}) => ({ id: "off_1", total_amount: "240.50", total_currency: "USD", owner: { name: "Blue", iata_code: "B6", logo_symbol_url: "https://assets.duffel.com/b6.svg" }, slices: [{ origin: { city_name: "San Francisco" }, destination: { city_name: "New York" }, duration: "PT5H25M", segments: [seg()] }], conditions: { change_before_departure: { allowed: true, penalty_amount: "0.00", penalty_currency: "USD" }, refund_before_departure: { allowed: false } }, passengers: [{ id: "pas_1", type: "adult" }], expires_at: "2027-01-01T13:00:00Z", passenger_identity_documents_required: false, ...o });
const TRAVELER = { first: "Mei", last: "Lin", born: "1991-04-02", sex: "f" }, WHO = { email: "mei@example.com", phone: "+1 (408) 555-0139", travelers: [TRAVELER] }, TRIP = { from: "SFO", to: "JFK", depart: "2027-03-10", adults: 1 };
/** The airlines and the card company, ours. */
function sky(o: { intent?: () => string; order?: () => unknown; card?: string; fee?: string; cardDown?: () => boolean; quote?: Record<string, unknown>; offer?: () => unknown; asks?: unknown[] } = {}) {
  let made = false; const w = world({ ...LIVE, card: o.card ?? LIVE.card, fee: o.fee ?? LIVE.fee, asks: o.asks, on: (url, body) => {
    const no = (code: string, status = 422) => new Response(JSON.stringify({ errors: [{ code, message: code }] }), { status });
    if (url.includes("/air/offer_requests")) return { data: { offers: [offerD(), offerD({ id: "off_2", total_amount: "199.00", slices: [{ ...offerD().slices[0], segments: [seg({ marketing_carrier_flight_number: "9" })] }] }), offerD({ id: "off_3", passenger_identity_documents_required: true, total_amount: "10.00" })] } };
    if (url.includes("/air/offers/")) return { data: o.offer?.() ?? offerD() };
    if (url.includes("/air/orders?")) return { data: made ? [{ id: "ord_1", booking_reference: "RZPNX8", metadata: { placetta: w.rows.keys().next().value }, documents: [{ type: "electronic_ticket", unique_identifier: "1252106312810" }] }] : [] };
    if (url.endsWith("/air/orders")) { const x = o.order?.(); if (x instanceof Error) { made = true; return x; } if (typeof x === "string") return no(x); made = true; return { data: { id: "ord_1", booking_reference: "RZPNX8", metadata: body.data ? (body.data as { metadata: unknown }).metadata : {}, documents: [{ type: "electronic_ticket", unique_identifier: "1252106312810" }] } }; }
    if (url.endsWith("/air/order_cancellations")) return { data: { id: "ore_1", refund_amount: "240.50", refund_currency: "USD", refund_to: "balance", ...o.quote } }; if (url.includes("/actions/confirm")) return { data: { id: "ore_1" } };
    if (url.includes("/checkout/sessions/")) return { id: "cs_1", payment_intent: { id: "pi_1", status: o.intent?.() ?? "requires_capture" } }; if (url.endsWith("/checkout/sessions")) return { id: "cs_1", url: "https://checkout.stripe.com/c/pay/cs_1" };
    if (url.includes("stripe.com")) return o.cardDown?.() ? new Error("down") : { id: "ok" }; return undefined;
  } }); return w;
}
const fly = (w: ReturnType<typeof world>, more: Record<string, unknown> = {}) => answer({ do: "fly", offer: "off_1", people: WHO, seen: 240.5, ...more }, w.d) as Promise<{ code: string; token: string; total: number; fee: number; pay: string | null; changed?: boolean }>;
const card = (w: ReturnType<typeof world>, what: string) => w.calls.filter(c => c.url.includes("stripe.com") && c.url.includes(what));

Deno.test("flights: what is asked is checked, and an answer shows each flight once at its lowest price, never one that wants a passport number", () => {
  assertEquals(flightAskOf({ ...TRIP, back: "2027-03-14", children: [8], cabin: "business" }, "2026-12-31"), { from: "SFO", to: "JFK", depart: "2027-03-10", back: "2027-03-14", adults: 1, children: [8], cabin: "business" });
  for (const b of [{ to: "SFO" }, { from: "sfo" }, { depart: "2026-12-01" }, { depart: "2027-02-30" }, { back: "2027-03-01" }, { adults: 0 }, { adults: 9, children: [3] }, { children: [1] }]) { let no = false; try { flightAskOf({ ...TRIP, ...b }, "2026-12-31"); } catch (e) { no = e instanceof Bad; } assert(no, JSON.stringify(b)); }
  const two = flightsOf({ data: { offers: [offerD(), offerD({ id: "off_dear", total_amount: "300" }), offerD({ id: "off_pass", passenger_identity_documents_required: true, total_amount: "1" }), { id: "junk" }, null] } }); assertEquals(two.map(f => [f.id, f.total]), [["off_1", 240.5]]);
  const f = two[0]; assertEquals([f.legs[0].minutes, f.carry, f.checked, f.change, f.refund, f.logo], [325, 1, 1, { ok: true, fee: 0, currency: "USD" }, { ok: false, fee: null, currency: "USD" }, "https://assets.duffel.com/b6.svg"]);
  const stop = flightOf(offerD({ slices: [{ duration: "PT8H", segments: [seg({ destination: { iata_code: "DEN" }, arriving_at: "2027-03-10T11:40:00" }), seg({ origin: { iata_code: "DEN" }, departing_at: "2027-03-10T12:55:00", passengers: [{ baggages: [] }] })] }] }))!; assertEquals([stop.legs[0].stops, stop.checked], [[{ at: "DEN", minutes: 75 }], 0], "a bag counts only if it goes all the way");
  assertEquals([minutesOf("PT14H05M"), minutesOf("P1DT2H"), minutesOf("PT45M"), minutesOf("x")], [845, 1560, 45, null]); assertEquals(flightOf(offerD({ owner: { name: "Blue", logo_symbol_url: "https://evil.test/x.svg" } }))!.logo, null);
});
Deno.test("flights: everybody on the ticket is who the fare was priced for, in the letters of the passport", () => {
  const seats = [{ id: "pas_1", kind: "adult" as const, age: null }, { id: "pas_2", kind: "child" as const, age: 8 }], kid = { first: "Bo", last: "Lin", born: "2018-09-01", sex: "m" }, go = (x: unknown) => { try { return travelersOf(x, seats, "2027-03-10"); } catch (e) { return (e as Error).message; } };
  const t = go({ ...WHO, travelers: [TRAVELER, kid] }); assert(typeof t !== "string"); assertEquals([t.phone, t.travelers[1].id], ["+14085550139", "pas_2"]);
  const o = orderBody({ id: "off_1", total: 240.5, currency: "USD" }, t, "ABCDEFGH", "2027-03-10").data; assertEquals([o.payments[0].amount, o.passengers.map(p => p.title), o.metadata.placetta], ["240.50", ["ms", "mr"], "ABCDEFGH"]);
  assertEquals([go({ ...WHO, travelers: [TRAVELER] }), go({ ...WHO, phone: "4085550139", travelers: [TRAVELER, kid] }), go({ ...WHO, travelers: [{ ...TRAVELER, first: "美" }, kid] }), go({ ...WHO, travelers: [TRAVELER, { ...kid, born: "1990-01-01" }] }), go({ ...WHO, travelers: [{ ...TRAVELER, born: "2019-01-01" }, kid] }), go({ ...WHO, travelers: [{ ...TRAVELER, sex: "" }, kid] })], ["people", "phone", "name", "born", "born", "sex"]);
  assertEquals([minor(240.5, "USD"), minor(5000, "JPY"), feeOf("12"), feeOf("0"), feeOf(""), feeOf("-3"), feeOf("lots")], [24050, 5000, 12, 0, null, null, null]); assertEquals(quoteOf({ data: { id: "ore_1", refund_amount: "0.00", refund_to: "airline_credits" } })!.cash, false);
});
Deno.test("flights: found here, with our fee beside the fare and never in it", async () => { const w = sky(), r = await answer({ do: "flights", ...TRIP }, w.d) as { flights: { id: string }[]; fee: number; test: boolean }; assertEquals([r.flights.map(f => f.id), r.fee, r.test], [["off_2", "off_1"], 12, false]); });
Deno.test("flights: written down before the card page opens, held on the card, ticketed, and only then charged", async () => {
  const w = sky(), h = await fly(w), row = w.rows.get(h.code)!; assertEquals([row.kind, row.state, row.tx, h.total, h.fee], ["flight", "held", "cs_1", 252.5, 12]); const page = card(w, "checkout/sessions")[0].body as Record<string, string>; assertEquals([page["payment_intent_data[capture_method]"], page["line_items[0][price_data][unit_amount]"], page["line_items[1][price_data][unit_amount]"], page["metadata[code]"]], ["manual", "24050", "1200", h.code]);
  assert(w.calls.findIndex(c => c.url.includes("/air/offers/")) < w.calls.findIndex(c => c.url.includes("stripe.com")), "the price is asked again before the card page"); const r = await answer({ do: "finish", code: h.code, token: h.token }, w.d) as Shown, done = w.rows.get(h.code)!;
  assertEquals([r.state, r.hotelCode, done.note], ["booked", "RZPNX8", null]); assert(w.calls.findIndex(c => c.url.endsWith("/air/orders")) < w.calls.findIndex(c => c.url.includes("/capture")), "charged after the airline's reference, never before"); assertEquals(card(w, "/capture").length, 1);
  assert(!/1991-04-02|4085550139/.test(JSON.stringify(done)), "the birthday and the phone are gone once it is ticketed"); assertEquals(w.mails, ["mei@example.com: Ticketed: San Francisco to New York"]); assert(ticketLetter(done).text.includes("RZPNX8") && ticketLetter(done).text.includes("USD 252.50"));
  await answer({ do: "finish", code: h.code, token: h.token }, w.d); assertEquals(w.calls.filter(c => c.url.endsWith("/air/orders")).length, 1, "once");
});
Deno.test("flights: a fare that moved is said first, and nothing is written or charged until they say yes to it", async () => {
  const w = sky({ offer: () => offerD({ total_amount: "260.00" }) }), a = await fly(w); assertEquals([a.changed, a.total, w.rows.size, card(w, "").length], [true, 272, 0, 0]); const b = await fly(w, { accept: 260 }); assertEquals([b.total, w.rows.size], [272, 1]);
});
Deno.test("flights: not paid is a hold again; the airline saying no lets the card go and never charges it", async () => {
  let st = "requires_payment_method"; const w = sky({ intent: () => st }), h = await fly(w), a = await answer({ do: "finish", code: h.code, token: h.token }, w.d) as Shown; assertEquals([a.state, a.note, w.calls.some(c => c.url.endsWith("/air/orders"))], ["held", "unpaid", false]); st = "requires_capture"; assertEquals((await answer({ do: "finish", code: h.code, token: h.token }, w.d) as Shown).state, "booked");
  const x = sky({ order: () => "offer_no_longer_available" }), g = await fly(x), r = await answer({ do: "finish", code: g.code, token: g.token }, x.d) as Shown; assertEquals([r.state, card(x, "/capture").length, card(x, "payment_intents/pi_1/cancel").length], ["failed", 0, 1]); assert(!/1991-04-02/.test(JSON.stringify(x.rows.get(g.code))), "nor is anybody's birthday kept");
});
Deno.test("flights: no answer is not a no: the order is looked for by our own code, and never made twice", async () => {
  let dead = true; const w = sky({ order: () => (dead ? new Error("timeout") : undefined) }), h = await fly(w), a = await answer({ do: "finish", code: h.code, token: h.token }, w.d) as Shown; assertEquals([a.state, card(w, "/capture").length], ["booking", 0]); dead = false; w.later(100_000); const r = await finish(w.d, w.rows.get(h.code)!); assertEquals([r.state, r.hotel_code, w.calls.filter(c => c.url.endsWith("/air/orders")).length], ["booked", "RZPNX8", 1]);
});
Deno.test("flights: ticketed while the card company is away is charged later, once", async () => {
  let down = true; const w = sky({ cardDown: () => down }), h = await fly(w).catch(() => null); assert(h); const a = await answer({ do: "finish", code: h.code, token: h.token }, w.d) as Shown; assertEquals([a.state, a.note], ["booked", "uncharged"]); down = false; await sweep(w.d); assertEquals(w.rows.get(h.code)!.note, null); await sweep(w.d); assertEquals(card(w, "/capture").length, 2, "one that failed, one that worked");
});
Deno.test("flights: giving it back says what returns first; the airline's share goes back to the card, our fee and a credit don't pretend to", async () => {
  const w = sky(), h = await fly(w); await answer({ do: "finish", code: h.code, token: h.token }, w.d); const q = await answer({ do: "cancel", code: h.code, token: h.token }, w.d) as { quote: { amount: number; cash: boolean } }; assertEquals([q.quote.amount, q.quote.cash, w.calls.some(c => c.url.includes("/actions/confirm"))], [240.5, true, false]);
  const r = await answer({ do: "cancel", code: h.code, token: h.token, sure: true, expect: 240.5 }, w.d) as Shown; assertEquals([r.state, r.note], ["cancelled", "refund USD 240.50"]); assertEquals((card(w, "refunds")[0].body as Record<string, string>).amount, "24050");
  const c = sky({ quote: { refund_to: "airline_credits" } }), g = await fly(c); await answer({ do: "finish", code: g.code, token: g.token }, c.d); const z = await answer({ do: "cancel", code: g.code, token: g.token, sure: true }, c.d) as Shown; assertEquals([z.note, card(c, "refunds").length], ["credit USD 240.50", 0]);
});
Deno.test("flights: a test key never touches a real card", async () => {
  const w = world({ duffel: "duffel_test_x", card: "sk_live_x", on: url => (url.includes("/air/offers/") ? { data: offerD() } : url.endsWith("/air/orders") ? { data: { id: "ord_1", booking_reference: "TEST12" } } : undefined) }), h = await fly(w); assertEquals([h.pay, card(w, "").length], [null, 0]); const r = await answer({ do: "finish", code: h.code, token: h.token }, w.d) as Shown; assertEquals([r.state, r.live, w.mails.length, card(w, "").length], ["booked", false, 0, 0]);
});
Deno.test("the trip desk: open only with the registration, and it keeps what was asked", async () => {
  const asks: unknown[] = [], w = sky({ asks }); assertEquals(await answer({ do: "ask", kind: "trains", email: "Mei@Example.com", say: "Two seats from Oakland to Sacramento on March 10", lang: "zh" }, w.d), { asked: true }); assertEquals(asks, [{ email: "mei@example.com", kind: "trains", say: "Two seats from Oakland to Sacramento on March 10", lang: "zh" }]);
  assertEquals((await assertRejects(() => answer({ do: "ask", kind: "trains", email: "a@b.co", say: "hello there" }, world().d), Refused)).code, "off"); assertEquals((await assertRejects(() => answer({ do: "ask", kind: "rockets", email: "a@b.co", say: "hello there" }, w.d), Refused)).code, "bad");
});
