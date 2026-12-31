// Run: deno test -A supabase/functions/integrations/places_test.ts
// Store locations from Google Business Profile, Clover, Shopify, Square and Toast, and the company's profile from Xero, read
// against recorded answers shaped like each API's documented response: what is asked, and what comes back.
import { deepStrictEqual as assertEquals, ok as assert, rejects } from "node:assert";
import { cloverPlaces, gbpClosed, GBP_ATTR_READS, GBP_READ_MASK, gbpLiveMusic, gbpPlace, gbpPlaces, placeLine, SHOPIFY_LOCATIONS, shopifyPlaces, squarePlaces, squareHours, toastArchived, toastInfoPlace, toastLocations, type Place, xeroProfile } from "./places.ts";
import { type Call, PosError, type ToastCtx } from "./pos.ts";

type Seen = { url: string; method: string; headers: Headers; body: Record<string, unknown> | null };
function api(routes: [(s: Seen) => boolean, (s: Seen) => unknown | Response][]) {
  const seen: Seen[] = [];
  const call = (async (u: string, init?: RequestInit) => {
    const s: Seen = { url: String(u), method: init?.method ?? "GET", headers: new Headers(init?.headers), body: init?.body ? JSON.parse(String(init.body)) : null };
    seen.push(s);
    const r = routes.find(([t]) => t(s));
    if (!r) return new Response("{}", { status: 404 });
    const out = r[1](s);
    return out instanceof Response ? out : new Response(JSON.stringify(out), { status: 200, headers: { "Content-Type": "application/json" } });
  }) as Call;
  return { call, seen };
}

const GBP = "https://mybusinessbusinessinformation.googleapis.com/v1/accounts/-/locations";

Deno.test("Google Business Profile: every managed location, paged, with address, phone and hours; no storefront, no store", async () => {
  const { call, seen } = api([
    [(s) => s.url.startsWith(GBP) && !new URL(s.url).searchParams.has("pageToken"), () => ({ locations: [
      { name: "locations/111", title: "Golden Ox Tea Flushing", storefrontAddress: { regionCode: "US", postalCode: "11354", administrativeArea: "NY", locality: "Flushing", addressLines: ["136-20 Roosevelt Ave", "Suite 2"] },
        phoneNumbers: { primaryPhone: "+1 718-555-0100" }, regularHours: { periods: [{ openDay: "MONDAY", openTime: "09:00", closeDay: "MONDAY", closeTime: "21:00" }, { openDay: "FRIDAY", openTime: { hours: 10 }, closeDay: "SATURDAY", closeTime: { hours: 1, minutes: 30 } }] } },
      { name: "locations/222", title: "Catering only", phoneNumbers: { primaryPhone: "+1 718-555-0101" } },
    ], nextPageToken: "p2" })],
    [(s) => s.url.startsWith(GBP) && new URL(s.url).searchParams.get("pageToken") === "p2", () => ({ locations: [
      { name: "locations/333", title: "Golden Ox Tea Irvine", storefrontAddress: { regionCode: "US", postalCode: "92618", administrativeArea: "CA", locality: "Irvine", addressLines: ["4250 Barranca Pkwy"] } },
    ] })],
  ]);
  const places = await gbpPlaces(call);
  const q = new URL(seen[0].url).searchParams;
  assertEquals([q.get("readMask"), q.get("pageSize"), seen.filter((x) => x.url.startsWith(GBP)).length], [GBP_READ_MASK, "100", 2]);
  assertEquals(places, [
    { source: "Google Business Profile", id: "locations/111", name: "Golden Ox Tea Flushing", address: { line1: "136-20 Roosevelt Ave", line2: "Suite 2", city: "Flushing", state: "NY", zip: "11354", country: "US" },
      phone: "+1 718-555-0100", hours: ["MONDAY 09:00-21:00", "FRIDAY-SATURDAY 10:00-01:30"] },
    { source: "Google Business Profile", id: "locations/333", name: "Golden Ox Tea Irvine", address: { line1: "4250 Barranca Pkwy", city: "Irvine", state: "CA", zip: "92618", country: "US" } },
  ]);
  assertEquals(gbpPlace({ title: "x" }), null);
  assertEquals(placeLine(places[0]), "Golden Ox Tea Flushing: 136-20 Roosevelt Ave, Suite 2, Flushing, NY 11354 (Google Business Profile)");
});

Deno.test("A location the app marks closed is never a place, and goes to the closed list (item 98)", async () => {
  const at = (n: string) => ({ regionCode: "US", postalCode: "11354", administrativeArea: "NY", locality: "Flushing", addressLines: [`${n} Main St`] });
  const g = api([[(s) => s.url.startsWith(GBP), () => ({ locations: [
    { name: "locations/1", title: "Open", storefrontAddress: at("1"), openInfo: { status: "OPEN" } },
    { name: "locations/2", title: "Gone", storefrontAddress: at("2"), openInfo: { status: "CLOSED_PERMANENTLY" } },
    { name: "locations/3", title: "Renovating", storefrontAddress: at("3"), openInfo: { status: "CLOSED_TEMPORARILY" } },
  ] })]]);
  const gc: Place[] = [];
  assertEquals((await gbpPlaces(g.call, 3, gc)).map((p) => p.name), ["Open", "Renovating"]);
  assertEquals(gc.map((p) => [p.name, p.address.line1]), [["Gone", "2 Main St"]]);
  assert(new URL(g.seen[0].url).searchParams.get("readMask")!.split(",").includes("openInfo"), "openInfo is asked for");
  assertEquals([gbpClosed({ openInfo: { status: "CLOSED_PERMANENTLY" } }), gbpClosed({ openInfo: { status: "CLOSED_TEMPORARILY" } }), gbpClosed({})], [true, false, false]);
  const q = api([[() => true, () => ({ locations: [
    { id: "L1", name: "Flushing", status: "ACTIVE", address: { address_line_1: "1 Main St", locality: "Flushing", administrative_district_level_1: "NY", postal_code: "11354" } },
    { id: "L2", name: "Old", status: "INACTIVE", address: { address_line_1: "2 Main St", locality: "Flushing", administrative_district_level_1: "NY", postal_code: "11354" } },
  ] })]]);
  const qc: Place[] = [];
  assertEquals((await squarePlaces(q.call, "https://connect.squareup.com", "2026-09-16", qc)).map((p) => p.id), ["L1"]);
  assertEquals(qc.map((p) => [p.source, p.id, p.address.line1]), [["Square", "L2", "2 Main St"]]);
  const sh = api([[() => true, () => ({ data: { locations: { nodes: [
    { id: "gid://shopify/Location/2", name: "Closed pop-up", isActive: false, address: { address1: "1 Main St", city: "Queens", provinceCode: "NY", zip: "11101", countryCode: "US" } },
  ], pageInfo: { hasNextPage: false } } } })]]);
  const sc: Place[] = [];
  assertEquals(await shopifyPlaces(sh.call, "x.myshopify.com", "2026-10", 2, sc), []);
  assertEquals(sc.map((p) => p.name), ["Closed pop-up"]);
});

Deno.test("every app: a closed record beside one the same app still runs at that street says nothing (item 152)", async () => {
  const flushing = { locality: "Flushing", administrative_district_level_1: "NY", postal_code: "11354" };
  const q = api([[() => true, () => ({ locations: [
    { id: "L1", name: "Flushing", status: "ACTIVE", address: { address_line_1: "136-20 Roosevelt Ave", ...flushing } },
    { id: "L0", name: "Flushing (old)", status: "INACTIVE", address: { address_line_1: "136-20 ROOSEVELT AVE.", ...flushing, postal_code: "11354-2201" } },
    { id: "L9", name: "Main St", status: "INACTIVE", address: { address_line_1: "40-02 Main St", ...flushing } },
  ] })]]);
  const qc: Place[] = [];
  assertEquals((await squarePlaces(q.call, "https://connect.squareup.com", "2026-09-16", qc)).map((p) => p.id), ["L1"]);
  assertEquals(qc.map((p) => p.id), ["L9"], "only the closed one with no live record at its street is a closed store");
  const at = (line: string) => ({ addressLines: [line], locality: "Queens", administrativeArea: "NY", postalCode: "11101", regionCode: "US" });
  const g = api([[() => true, () => ({ locations: [
    { name: "locations/1", title: "Golden Ox", storefrontAddress: at("1 Main St"), openInfo: { status: "OPEN" } },
    { name: "locations/2", title: "Golden Ox", storefrontAddress: at("1 MAIN ST."), openInfo: { status: "CLOSED_PERMANENTLY" } },
  ] })]]);
  const gc: Place[] = [];
  assertEquals((await gbpPlaces(g.call, 3, gc)).map((p) => p.id), ["locations/1"]);
  assertEquals(gc, [], "Google's duplicate listing closed for good beside the live one");
  const node = (id: string, isActive: boolean, address1: string) => ({ id, name: "Shop", isActive, address: { address1, city: "Queens", provinceCode: "NY", zip: "11101", countryCode: "US" } });
  const sh = api([[() => true, () => ({ data: { locations: { nodes: [node("gid://shopify/Location/2", false, "1 Main St"), node("gid://shopify/Location/3", true, "1 Main St"), node("gid://shopify/Location/4", false, "9 Elm St")], pageInfo: { hasNextPage: false } } } })]]);
  const sc: Place[] = [];
  assertEquals((await shopifyPlaces(sh.call, "x.myshopify.com", "2026-10", 2, sc)).map((p) => p.id), ["gid://shopify/Location/3"]);
  assertEquals(sc.map((p) => p.id), ["gid://shopify/Location/4"]);
});

Deno.test("Google Business Profile: live music from each location's own attributes, and only a true BOOL says so", async () => {
  const ATTR = "https://mybusinessbusinessinformation.googleapis.com/v1/locations/";
  const loc = (n: string, city: string) => ({ name: `locations/${n}`, title: `Store ${n}`, storefrontAddress: { regionCode: "US", postalCode: "90012", administrativeArea: "CA", locality: city, addressLines: [`${n} Main St`] } });
  const { call, seen } = api([
    [(s) => s.url.startsWith(GBP), () => ({ locations: [loc("1", "Los Angeles"), loc("2", "Los Angeles"), loc("3", "San Francisco"), loc("4", "Irvine")] })],
    // the shape Google's attributes page shows for a location's own values (developers.google.cn, read 2026-12-18)
    [(s) => s.url === `${ATTR}1/attributes`, () => ({ name: "locations/1/attributes", attributes: [{ name: "attributes/wi_fi", valueType: "ENUM", values: ["free_wi_fi"] }, { name: "attributes/has_live_music", valueType: "BOOL", values: [true] }] })],
    [(s) => s.url === `${ATTR}2/attributes`, () => ({ name: "locations/2/attributes", attributes: [{ name: "attributes/has_live_music", valueType: "BOOL", values: [false] }] })],
    [(s) => s.url === `${ATTR}3/attributes`, () => new Response("{}", { status: 403 })],
  ]);
  const places = await gbpPlaces(call);
  assertEquals(places.map((p) => [p.id, p.live_music ?? false]), [["locations/1", true], ["locations/2", false], ["locations/3", false], ["locations/4", false]]);
  // one GET a location, by its own name, nothing written
  assertEquals(seen.filter((s) => s.url.startsWith(ATTR)).map((s) => [s.method, s.url.slice(ATTR.length)]), [["GET", "1/attributes"], ["GET", "2/attributes"], ["GET", "3/attributes"], ["GET", "4/attributes"]]);
  // a word in another place, a string "true", or a missing list say nothing
  for (const j of [{}, { attributes: [{ name: "attributes/has_live_music", valueType: "BOOL", values: ["true"] }] }, { attributes: [{ name: "attributes/live_music", valueType: "BOOL", values: [true] }] }, { attributes: "has_live_music" }, null]) assertEquals(gbpLiveMusic(j), false);
  // a chain's hundreds aren't read in one go
  const many = api([[(s) => s.url.startsWith(GBP), () => ({ locations: Array.from({ length: 40 }, (_, k) => loc(String(k + 10), "Los Angeles")) })]]);
  await gbpPlaces(many.call);
  assertEquals(many.seen.filter((s) => s.url.startsWith(ATTR)).length, GBP_ATTR_READS);
});

Deno.test("Google Business Profile: a refused or rate-limited read says so in both languages", async () => {
  const { call } = api([[() => true, () => new Response("{}", { status: 403 })]]);
  await rejects(gbpPlaces(call), (e: unknown) => e instanceof PosError && e.code === "forbidden" && /Reconnect Google Business Profile/.test(e.message) && !!e.zh);
  const busy = api([[() => true, () => new Response("{}", { status: 429 })]]);
  await rejects(gbpPlaces(busy.call), (e: unknown) => e instanceof PosError && e.code === "rate_limited");
});

Deno.test("Clover: the merchant and its address, expanded", async () => {
  const { call, seen } = api([[(s) => s.url === "https://api.clover.com/v3/merchants/MX12AB?expand=address", () => ({
    id: "MX12AB", name: "Golden Ox Tea", phoneNumber: "7185550100", address: { address1: "136-20 Roosevelt Ave", address2: "", address3: "Unit 3", city: "Flushing", state: "NY", zip: "11354", country: "US" } })]]);
  assertEquals(await cloverPlaces(call, "https://api.clover.com", "MX12AB"), [
    { source: "Clover", id: "MX12AB", name: "Golden Ox Tea", address: { line1: "136-20 Roosevelt Ave", line2: "Unit 3", city: "Flushing", state: "NY", zip: "11354", country: "US" }, phone: "7185550100" }]);
  assertEquals(seen.length, 1);
  const none = api([[() => true, () => ({ id: "MX12AB", name: "No address yet" })]]);
  assertEquals(await cloverPlaces(none.call, "https://api.clover.com", "MX12AB"), []);
});

Deno.test("Shopify: active locations over the GraphQL Admin API, paged by cursor", async () => {
  const URL_ = "https://golden-ox.myshopify.com/admin/api/2026-10/graphql.json";
  const { call, seen } = api([
    [(s) => s.url === URL_ && (s.body?.variables as { after: string | null } | undefined)?.after === null, () => ({ data: { locations: { nodes: [
      { id: "gid://shopify/Location/1", name: "Flushing", isActive: true, address: { address1: "136-20 Roosevelt Ave", address2: null, city: "Flushing", provinceCode: "NY", zip: "11354", countryCode: "US", phone: "+17185550100" } },
      { id: "gid://shopify/Location/2", name: "Closed pop-up", isActive: false, address: { address1: "1 Main St", city: "Queens", provinceCode: "NY", zip: "11101", countryCode: "US" } },
    ], pageInfo: { hasNextPage: true, endCursor: "c1" } } } })],
    [(s) => s.url === URL_ && (s.body?.variables as { after: string | null }).after === "c1", () => ({ data: { locations: { nodes: [
      { id: "gid://shopify/Location/3", name: "Warehouse", isActive: true, address: { address1: "50 Industry Rd", city: "Secaucus", provinceCode: "NJ", zip: "07094", countryCode: "US" } },
    ], pageInfo: { hasNextPage: false, endCursor: null } } } })],
  ]);
  const places = await shopifyPlaces(call, "golden-ox.myshopify.com", "2026-10");
  assertEquals([seen.length, seen[0].method, seen[0].body?.query, seen[0].headers.get("content-type")], [2, "POST", SHOPIFY_LOCATIONS, "application/json"]);
  assertEquals(places.map((p) => [p.name, p.address.city, p.address.state, p.phone ?? null]), [["Flushing", "Flushing", "NY", "+17185550100"], ["Warehouse", "Secaucus", "NJ", null]]);
  const bad = api([[() => true, () => ({ errors: [{ message: "Access denied for locations field." }] })]]);
  await rejects(shopifyPlaces(bad.call, "golden-ox.myshopify.com", "2026-10"), (e: unknown) => e instanceof PosError && e.code === "graphql");
});

Deno.test("Square: active locations with their full address and phone, on the pinned version", async () => {
  const { call, seen } = api([[(s) => s.url === "https://connect.squareup.com/v2/locations", () => ({ locations: [
    { id: "L1", name: "Flushing", status: "ACTIVE", phone_number: "+1 718-555-0100", address: { address_line_1: "136-20 Roosevelt Ave", address_line_2: "Suite 2", locality: "Flushing", administrative_district_level_1: "NY", postal_code: "11354", country: "US" } },
    { id: "L2", name: "Old", status: "INACTIVE", address: { locality: "Queens" } },
    { id: "L3", name: "Online only", status: "ACTIVE" },
  ] })]]);
  const places = await squarePlaces(call, "https://connect.squareup.com", "2026-09-16");
  assertEquals(seen[0].headers.get("square-version"), "2026-09-16");
  assertEquals(places, [{ source: "Square", id: "L1", name: "Flushing", address: { line1: "136-20 Roosevelt Ave", line2: "Suite 2", city: "Flushing", state: "NY", zip: "11354", country: "US" }, phone: "+1 718-555-0100" }]);
});

Deno.test("Square: a location's business_hours become one line a period, Monday first, as Google gives them", async () => {
  const { call } = api([[(s) => s.url === "https://connect.squareup.com/v2/locations", () => ({ locations: [
    { id: "L1", name: "Flushing", status: "ACTIVE", phone_number: "+1 718-555-0100", address: { address_line_1: "136-20 Roosevelt Ave", locality: "Flushing", administrative_district_level_1: "NY", postal_code: "11354", country: "US" },
      business_hours: { periods: [
        { day_of_week: "SAT", start_local_time: "10:00:00", end_local_time: "18:00:00" },
        { day_of_week: "MON", start_local_time: "17:00:00", end_local_time: "22:00:00" },
        { day_of_week: "MON", start_local_time: "8:30:00", end_local_time: "14:00:00" },
        { day_of_week: "FRI", start_local_time: "18:00:00", end_local_time: "02:00:00" },
      ] } },
    { id: "L2", name: "Bare", status: "ACTIVE", address: { locality: "Queens" }, business_hours: {} },
  ] })]]);
  const places = await squarePlaces(call, "https://connect.squareup.com", "2026-09-16");
  assertEquals(places[0].hours, ["MONDAY 08:30-14:00", "MONDAY 17:00-22:00", "FRIDAY 18:00-02:00", "SATURDAY 10:00-18:00"]);
  assertEquals("hours" in places[1], false, "an empty business_hours (Square's own example) gives no hours, never a guess");
});

Deno.test("Square hours: a day or a time that isn't one gives no line", () => {
  assertEquals(squareHours(undefined), []);
  assertEquals(squareHours({ periods: [
    { day_of_week: "MONDAY", start_local_time: "09:00:00", end_local_time: "17:00:00" },
    { day_of_week: "constructor", start_local_time: "09:00:00", end_local_time: "17:00:00" },
    { day_of_week: "TUE", start_local_time: "25:00:00", end_local_time: "17:00:00" },
    { day_of_week: "WED", start_local_time: "09:00:00" },
    { day_of_week: "THU", start_local_time: "9am", end_local_time: "5pm" },
    { day_of_week: "SUN", start_local_time: "11:00:00", end_local_time: "16:00:00" },
    { day_of_week: "SUN", start_local_time: "11:00:00", end_local_time: "16:00:00" },
  ] }), ["SUNDAY 11:00-16:00"]);
  // deno-lint-ignore no-explicit-any
  assertEquals(squareHours({ periods: "nope" as any }), []);
});

Deno.test("Xero: the organisation's legal name, addresses, phone and numbers, for the tenant asked", async () => {
  const T = "8b7c1f2e-0a4d-4c55-9e3b-1d2f3a4b5c6d";
  const { call, seen } = api([[(s) => s.url === "https://api.xero.com/api.xro/2.0/Organisation", () => ({ Organisations: [{
    Name: "Golden Ox Tea", LegalName: "Golden Ox Tea LLC", OrganisationType: "COMPANY", CountryCode: "US", TaxNumber: "88-1234471",
    Addresses: [{ AddressType: "POBOX", AddressLine1: "PO Box 12", City: "San Jose", Region: "CA", PostalCode: "95113", Country: "USA" }, { AddressType: "STREET", AddressLine1: "100 N First St", AddressLine2: "Floor 2", City: "San Jose", Region: "CA", PostalCode: "95113", Country: "USA" }, { AddressType: "STREET" }],
    Phones: [{ PhoneType: "MOBILE", PhoneNumber: "5550000" }, { PhoneType: "OFFICE", PhoneNumber: "555-0142", PhoneAreaCode: "408", PhoneCountryCode: "1" }],
  }] })]]);
  const p = await xeroProfile(call, T);
  assertEquals(seen[0].headers.get("xero-tenant-id"), T);
  assertEquals(p, { source: "Xero", name: "Golden Ox Tea", legal_name: "Golden Ox Tea LLC", type: "COMPANY", country: "US", tax_number: "88-1234471",
    addresses: [{ kind: "pobox", line1: "PO Box 12", city: "San Jose", state: "CA", zip: "95113", country: "USA" }, { kind: "street", line1: "100 N First St", line2: "Floor 2", city: "San Jose", state: "CA", zip: "95113", country: "USA" }],
    phone: "+1 408 555-0142" });
  const empty = api([[() => true, () => ({ Organisations: [] })]]);
  await rejects(xeroProfile(empty.call, T), (e: unknown) => e instanceof PosError && e.status === 404);
  assert(true);
});

// Shaped like RestaurantInfo on doc.toasttab.com/openapi/restaurants/operation/restaurantsRestaurantGuidGet/ (read 2026-12-13)
const TG1 = "aaaa0000-0000-0000-0000-000000000001", TG2 = "bbbb0000-0000-0000-0000-000000000002", TG3 = "cccc0000-0000-0000-0000-000000000003";
const toastInfo = {
  guid: TG1, general: { name: "Golden Ox", locationName: "Flushing", timeZone: "America/New_York" },
  location: { address1: "136-20 Roosevelt Ave", address2: "Suite 2", city: "Flushing", stateCode: "NY", administrativeArea: "New York", zipCode: "11354", country: "US", phone: "7185550100", phoneCountryCode: "1" },
  schedules: {
    daySchedules: { wk: { scheduleName: "weekday", openTime: "11:00:00.000", closeTime: "22:00:00.000" }, we: { scheduleName: "weekend", openTime: "10:00:00.000", closeTime: "02:00:00.000" }, bad: { scheduleName: "broken", openTime: "late", closeTime: "22:00:00.000" } },
    weekSchedule: { monday: null, tuesday: "wk", wednesday: "wk", thursday: "bad", friday: "we", saturday: "we", sunday: "gone" },
  },
};

Deno.test("Toast: a restaurant's address, phone and each open day's hours; a closed day, an unknown schedule and a time that isn't one give no line", () => {
  assertEquals(toastInfoPlace({ guid: TG1, name: "Golden Ox", location: "Flushing" }, toastInfo), {
    source: "Toast", id: TG1, name: "Golden Ox Flushing",
    address: { line1: "136-20 Roosevelt Ave", line2: "Suite 2", city: "Flushing", state: "NY", zip: "11354", country: "US" },
    phone: "7185550100",
    hours: ["TUESDAY 11:00-22:00", "WEDNESDAY 11:00-22:00", "FRIDAY 10:00-02:00", "SATURDAY 10:00-02:00"],
  });
  // the deprecated stateCode missing: the administrative area's name instead; no schedules, no hours; no city, no store
  const bare = toastInfoPlace({ guid: TG2, name: "Golden Ox" }, { general: { name: "Golden Ox" }, location: { address1: "1 Main St", city: "San Jose", administrativeArea: "California", zipCode: "95113" } });
  assertEquals(bare, { source: "Toast", id: TG2, name: "Golden Ox", address: { line1: "1 Main St", city: "San Jose", state: "California", zip: "95113", country: "" } });
  assertEquals(toastInfoPlace({ guid: TG3, name: "Ghost" }, { location: { address1: "Online" } }), null);
  // a schedule key that is an object's own name only ("constructor") is no schedule
  const proto = toastInfoPlace({ guid: TG1, name: "X" }, { location: { city: "Flushing" }, schedules: { daySchedules: {}, weekSchedule: { monday: "constructor", tuesday: "toString" } } });
  assertEquals(proto?.hours, undefined);
});

Deno.test("Toast: each connected restaurant read with its own header; one Toast won't open is left out; none readable is Toast's error", async () => {
  const seen: { url: string; guid: string | null }[] = [];
  const ctxOf = (answer: (guid: string) => Response): ToastCtx => ({
    base: "https://ws-api.toasttab.com", token: async () => "tok", sleep: async () => {},
    f: (async (u: string, init?: RequestInit) => { const h = new Headers(init?.headers); const g = h.get("toast-restaurant-external-id"); seen.push({ url: String(u), guid: g }); return answer(g ?? ""); }) as typeof fetch,
  });
  const json = (o: unknown) => new Response(JSON.stringify(o), { status: 200 });
  const places = await toastLocations(ctxOf((g) => g === TG1 ? json(toastInfo) : new Response("", { status: 403 })), [{ guid: TG1, name: "Golden Ox" }, { guid: TG2, name: "Golden Ox" }]);
  assertEquals(places.map((p) => [p.id, p.phone, p.hours?.length]), [[TG1, "7185550100", 4]]);
  assertEquals(seen, [{ url: `https://ws-api.toasttab.com/restaurants/v1/restaurants/${TG1}`, guid: TG1 }, { url: `https://ws-api.toasttab.com/restaurants/v1/restaurants/${TG2}`, guid: TG2 }]);
  await rejects(toastLocations(ctxOf(() => new Response("", { status: 403 })), [{ guid: TG2, name: "Golden Ox" }]), (e: unknown) => e instanceof PosError && e.status === 403);
  assertEquals(await toastLocations(ctxOf(() => json(toastInfo)), []), []);
});

// general.archived on doc.toasttab.com/openapi/restaurants/tag/Data-definitions/schema/General/ (read 2026-12-30):
// "Returns `true` if the restaurant has been archived from the Toast platform, otherwise returns `false`."
Deno.test("Toast: an archived restaurant is closed, never a place; one made in error beside the live one at its street says nothing", async () => {
  assertEquals([toastArchived({ general: { archived: true } }), toastArchived({ general: { archived: false } }), toastArchived({ general: {} }), toastArchived({}), toastArchived({ general: { archived: "true" as unknown as boolean } })], [true, false, false, false, false]);
  const json = (o: unknown) => new Response(JSON.stringify(o), { status: 200 });
  const ctxOf = (answer: (guid: string) => Response): ToastCtx => ({
    base: "https://ws-api.toasttab.com", token: async () => "tok", sleep: async () => {},
    f: (async (_u: string, init?: RequestInit) => answer(new Headers(init?.headers).get("toast-restaurant-external-id") ?? "")) as typeof fetch,
  });
  const sj = { guid: TG2, general: { name: "Golden Ox", archived: true }, location: { address1: "1 Main St", city: "San Jose", stateCode: "CA", zipCode: "95113" } };
  const archivedFlushing = { ...toastInfo, guid: TG3, general: { ...toastInfo.general, archived: true }, location: { ...toastInfo.location, address1: "136-20 ROOSEVELT AVE.", zipCode: "11354-1234" } };
  const closed: Place[] = [];
  const places = await toastLocations(ctxOf((g) => json(g === TG1 ? toastInfo : g === TG2 ? sj : archivedFlushing)), [{ guid: TG1, name: "Golden Ox" }, { guid: TG2, name: "Golden Ox" }, { guid: TG3, name: "Golden Ox" }], closed);
  assertEquals(places.map((p) => p.id), [TG1]);
  assertEquals(closed.map((p) => [p.id, p.source, p.address.city]), [[TG2, "Toast", "San Jose"]]);
  // the only restaurant archived, read fine while another fails: Toast answered, so it's closed, not an error
  const only: Place[] = [];
  assertEquals(await toastLocations(ctxOf((g) => g === TG2 ? json(sj) : new Response("", { status: 403 })), [{ guid: TG2, name: "Golden Ox" }, { guid: TG1, name: "Golden Ox" }], only), []);
  assertEquals(only.map((p) => p.id), [TG2]);
  // with no list passed, an archived one is still never a place
  assertEquals(await toastLocations(ctxOf(() => json(sj)), [{ guid: TG2, name: "Golden Ox" }]), []);
});
