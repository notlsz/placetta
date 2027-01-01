import { assert, assertEquals, assertThrows } from "jsr:@std/assert@1";
import { askOf, Bad, bookBody, bookedOf, codeOf, freeUntil, heldOf, hotelsOf, offerOf, pageOf, peopleOf, ratesBody, roomsOf } from "./hotels.ts";

// the shapes of docs.nuitee.com, "Hotel Rates API JSON data structure", with its own example numbers
const rate = (o: Record<string, unknown> = {}) => ({ rateId: "r", occupancyNumber: 1, name: "King Room", maxOccupancy: 2, boardType: "RO", boardName: "Room Only", retailRate: { total: [{ amount: 197.53, currency: "USD" }], suggestedSellingPrice: [{ amount: 249.53, currency: "USD", source: "providerDirect" }], taxesAndFees: [{ included: true, description: "Taxes", amount: 20, currency: "USD" }] }, cancellationPolicies: { refundableTag: "RFN", cancelPolicyInfos: [{ cancelTime: "2027-03-08 12:00:00", amount: 197.53, currency: "USD", type: "amount", timezone: "GMT" }] }, ...o });
const room = (o: Record<string, unknown> = {}) => ({ offerId: "offer-1", supplier: "Nuitee", rateType: "standard", rates: [rate()], offerRetailRate: { amount: 197.53, currency: "USD" }, ...o });
const ASK = askOf({ lat: 37.33, lng: -121.89, from: "2027-03-10", to: "2027-03-13", rooms: [{ adults: 2, children: [5] }] }, "2026-12-31");

Deno.test("what a page sends is checked before anything is asked of the supplier", () => {
  assertEquals([ASK.radius, ASK.currency, ASK.nation, ASK.rooms], [8000, "USD", "US", [{ adults: 2, children: [5] }]]);
  const bad = (x: unknown) => assertThrows(() => askOf(x, "2026-12-31"), Bad), ok = { city: "San Jose", country: "US", from: "2027-03-10", to: "2027-03-13", rooms: [{ adults: 1 }] };
  assertEquals(askOf(ok, "2026-12-31").city, "San Jose");
  for (const x of [null, {}, { ...ok, from: "2026-01-01" }, { ...ok, to: "2027-03-10" }, { ...ok, to: "2027-06-10" }, { ...ok, from: "2030-01-01", to: "2030-01-02" }, { ...ok, rooms: [] }, { ...ok, rooms: [{ adults: 0 }] }, { ...ok, rooms: [{ adults: 2, children: [40] }] }, { ...ok, city: "", country: "" }, { ...ok, city: undefined, lat: 999, lng: 1 }, { ...ok, from: "2027-3-1" }]) bad(x);
  // it is already tomorrow in Shanghai, and still yesterday in Honolulu
  assertEquals(askOf({ ...ok, from: "2026-12-30", to: "2026-12-31" }, "2026-12-31").from, "2026-12-30");
  // no markup gets through a place's name
  assertEquals(askOf({ ...ok, city: "<b>San</b>  Jose" }, "2026-12-31").city, "San Jose");
});
Deno.test("the search asks for one offer a hotel; a hotel's own page for all of them", () => {
  const b = ratesBody(ASK), h = ratesBody(askOf({ hotels: ["lp1897"], from: "2027-03-10", to: "2027-03-13", rooms: [{ adults: 2 }] }, "2026-12-31"), true);
  assertEquals([b.latitude, b.longitude, b.radius, b.maxRatesPerHotel, b.includeHotelData, b.occupancies], [37.33, -121.89, 8000, 1, true, [{ adults: 2, children: [5] }]]);
  assertEquals([h.hotelIds, h.maxRatesPerHotel, h.occupancies], [["lp1897"], undefined, [{ adults: 2 }]]);
});
Deno.test("a price is the whole offer, with what the hotel takes at the desk beside it and never inside it", () => {
  const o = offerOf(room({ rates: [rate({ retailRate: { total: [{ amount: 197.53, currency: "USD" }], taxesAndFees: [{ included: true, description: "Taxes", amount: 20, currency: "USD" }, { included: false, description: "Resort fee", amount: 35, currency: "USD" }] } })] }), 3)!;
  assertEquals([o.total, o.currency, o.desk, o.nights], [197.53, "USD", [{ what: "Resort fee", amount: 35, currency: "USD" }], 3]);
  // two rooms: the offer's price, not the first room's
  const two = offerOf(room({ rates: [rate(), rate({ occupancyNumber: 2, name: "Twin Room" })], offerRetailRate: { amount: 395.06, currency: "USD" } }), 3)!; assertEquals([two.total, two.room], [395.06, "King Room + Twin Room"]);
  // no offer price: the rooms added up, or nothing at all when one of them has none
  assertEquals(offerOf(room({ rates: [rate(), rate()], offerRetailRate: undefined }), 3)!.total, 395.06); assertEquals(offerOf(room({ rates: [rate(), rate({ retailRate: {} })], offerRetailRate: undefined }), 3), null);
  for (const x of [room({ offerId: "" }), room({ rates: [] }), room({ rateType: "package" }), room({ offerRetailRate: { amount: 0, currency: "USD" } }), null, "x"]) assertEquals(offerOf(x, 3), null);
});
Deno.test("free to cancel is the first moment it stops being free, and only when every room is", () => {
  assertEquals(freeUntil(rate().cancellationPolicies), "2027-03-08T12:00:00.000Z");
  assertEquals(freeUntil({ refundableTag: "RFN", cancelPolicyInfos: [{ cancelTime: "2027-03-08 12:00:00", amount: 200, timezone: "GMT" }, { cancelTime: "2027-03-05 00:00:00", amount: 50, timezone: "GMT" }, { cancelTime: "2027-03-01 00:00:00", amount: 0, timezone: "GMT" }] }), "2027-03-05T00:00:00.000Z");
  assertEquals([freeUntil({ refundableTag: "NRFN" }), freeUntil({ refundableTag: "RFN", cancelPolicyInfos: [] }), freeUntil(null)], [null, null, null]);
  assertEquals(offerOf(room({ rates: [rate(), rate({ cancellationPolicies: { refundableTag: "NRFN" } })] }), 1)!.until, null);
});
Deno.test("hotels come with a name and a price, cheapest first; the same room twice is one room", () => {
  const res = { data: [{ hotelId: "a", roomTypes: [room({ offerRetailRate: { amount: 300, currency: "USD" } }), room({ offerId: "o2", offerRetailRate: { amount: 250, currency: "USD" } })] }, { hotelId: "b", roomTypes: [room()] }, { hotelId: "nameless", roomTypes: [room()] }, { hotelId: "c", roomTypes: [] }], hotels: [{ id: "a", name: "Hotel A", main_photo: "https://x.test/a.jpg", address: "1 Main St", city: "San Jose", rating: 8.4 }, { id: "b", name: "Hotel <i>B</i>", main_photo: "javascript:alert(1)" }, { id: "c", name: "Hotel C" }] };
  const h = hotelsOf(res, ASK); assertEquals(h.map(x => [x.name, x.best.total, x.best.offer, x.photo]), [["Hotel B", 197.53, "offer-1", null], ["Hotel A", 250, "o2", "https://x.test/a.jpg"]]); assertEquals([h[1].address, h[1].rating], ["1 Main St, San Jose", 8.4]);
  assertEquals(roomsOf({ data: [{ roomTypes: [room({ offerRetailRate: { amount: 210, currency: "USD" } }), room(), room({ rates: [rate({ boardName: "Breakfast Included" })], offerRetailRate: { amount: 230, currency: "USD" } })] }] }, ASK).map(o => [o.total, o.board]), [[197.53, "Room Only"], [230, "Breakfast Included"]]);
  for (const x of [null, {}, { data: "x" }, { data: [{}] }]) assertEquals([hotelsOf(x, ASK), roomsOf(x, ASK)], [[], []]);
});
Deno.test("a hotel's own words lose their markup, and only https pictures are shown", () => {
  const p = pageOf({ data: { name: "Hotel A", hotelDescription: "<p>Near   <b>the park</b></p><script>x</script>", hotelImages: [{ url: "https://x.test/1.jpg" }, { url: "http://x.test/2.jpg" }, { urlHd: "https://x.test/1.jpg" }], hotelFacilities: ["Free WiFi", ""], checkinCheckoutTimes: { checkin: "3:00 PM", checkout: "11:00 AM" } } })!;
  assertEquals([p.about, p.photos, p.has, p.checkin, p.checkout], ["Near the park x", ["https://x.test/1.jpg"], ["Free WiFi"], "3:00 PM", "11:00 AM"]); assertEquals(pageOf({ data: {} }), null);
});
Deno.test("a hold needs its three keys and a price", () => {
  const d = { prebookId: "p1", transactionId: "t1", secretKey: "s1", price: 205, currency: "USD", roomTypes: [{ rates: [rate()] }] };
  assertEquals(heldOf({ data: d }), { prebook: "p1", tx: "t1", secret: "s1", total: 205, currency: "USD", until: "2027-03-08T12:00:00.000Z", desk: [] });
  for (const k of ["prebookId", "transactionId", "secretKey", "price", "currency"]) assertEquals(heldOf({ data: { ...d, [k]: undefined } }), null, k);
});
Deno.test("names as they are on a passport, one for each room", () => {
  const p = peopleOf({ holder: { first: " Mei ", last: "Lin" }, email: "Mei@Example.com ", guests: [] }, 2); assertEquals([p.holder, p.guests], [{ first: "Mei", last: "Lin", email: "mei@example.com" }, [{ first: "Mei", last: "Lin" }, { first: "Mei", last: "Lin" }]]);
  for (const n of ["José", "O'Brien", "Anne-Marie", "D’Arcy", "林"]) peopleOf({ holder: { first: n, last: n }, email: "a@b.co" }, 1);
  for (const x of [{ holder: { first: "", last: "Lin" }, email: "a@b.co" }, { holder: { first: "A1", last: "B" }, email: "a@b.co" }, { holder: { first: "A", last: "B" }, email: "nobody" }, {}]) assertThrows(() => peopleOf(x, 1), Bad);
  const b = bookBody("p1", "t1", p); assertEquals([b.prebookId, b.payment, (b.guests as { occupancyNumber: number }[]).map(g => g.occupancyNumber)], ["p1", { method: "TRANSACTION_ID", transactionId: "t1" }, [1, 2]]);
});
Deno.test("only a confirmed answer with a number is a booking", () => {
  assertEquals(bookedOf({ data: { bookingId: "b1", status: "confirmed", hotelConfirmationCode: "H9" } }), { id: "b1", status: "CONFIRMED", hotelCode: "H9" });
  for (const d of [{ bookingId: "b1", status: "PENDING" }, { status: "CONFIRMED" }, { bookingId: "b1" }, {}]) assertEquals(bookedOf({ data: d }), null); assert(/^[A-Z2-9]{8}$/.test(codeOf(crypto.getRandomValues(new Uint8Array(8)))));
});
