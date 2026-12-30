// Store locations and the company's own profile from the apps a business already keeps them in, read only, so Odelia
// can add stores and fill the address, phone and hours lines on a form from the business's own record instead of
// asking for them again:
//   Google Business Profile  every location the sign-in manages, with its storefront address, phone and regular hours
//                            GET https://mybusinessbusinessinformation.googleapis.com/v1/accounts/-/locations?readMask=...
//                            (https://developers.google.com/my-business/content/location-data)
//                            and its openInfo: OpenInfo.status is OpenForBusiness, "CLOSED_PERMANENTLY: Indicates that
//                            the location has been permanently closed." (CLOSED_TEMPORARILY: "temporarily closed", still
//                            a store), read 2026-12-23 on .../reference/businessinformation/rest/v1/accounts.locations
//                            and each location's own attributes: GET .../v1/locations/{locationId}/attributes, whose
//                            "attributes/has_live_music" (valueType BOOL, displayName "Live music") says the place has
//                            live music; read 2026-12-18 on developers.google.cn/my-business/content/attributes
//   Clover                   the merchant and its address: GET /v3/merchants/{mId}?expand=address
//                            (https://docs.clover.com/dev/reference/merchants)
//   Shopify                  the store's locations through the GraphQL Admin API, the token in X-Shopify-Access-Token
//                            (isActive: "Whether the location is active. A deactivated location can be activated",
//                            read 2026-12-23 on shopify.dev/docs/api/admin-graphql/2026-07/objects/Location)
//                            (https://shopify.dev/docs/api/admin-graphql; REST's /locations.json is legacy since 2024-10)
//   Square                   ListLocations, already used for sales (pos.ts), with each location's business_hours:
//                            periods of day_of_week (DayOfWeek: SUN, MON, TUE, WED, THU, FRI, SAT), start_local_time
//                            and end_local_time ("partial-time RFC 3339 format", "8:30:00", "21:00:00"), read
//                            2026-12-13 on developer.squareup.com (objects/BusinessHoursPeriod, docs/locations-api);
//                            its status (LocationStatus: ACTIVE "A location that is active for business.", INACTIVE "A
//                            location that is not active for business.", read 2026-12-23 on enums/LocationStatus)
// A location an app marks closed (Square's INACTIVE, Shopify's isActive false, Google's CLOSED_PERMANENTLY, Toast's archived) is never one
// of the places: it goes into the `closed` list the caller passes, so a store Placetta tracks there can be raised on its
// page (src/placesClosed.ts, docs/AUTONOMY.md item 98), and it is never offered as a store to add. One the same app
// still runs another record of at the same street says nothing (settleClosed, item 152): that record is the store.
//   Toast                    each connected restaurant's RestaurantInfo: GET /restaurants/v1/restaurants/{guid}, its
//                            location (address1, address2, city, stateCode or administrativeArea, zipCode, country,
//                            phone) and schedules (weekSchedule names a day schedule for each day, null when closed;
//                            each DaySchedule's openTime and closeTime, "06:00:00.000"), read 2026-12-13 on
//                            doc.toasttab.com/openapi/restaurants/operation/restaurantsRestaurantGuidGet/
//                            and general.archived: "Returns `true` if the restaurant has been archived from the Toast
//                            platform, otherwise returns `false`." ("A common reason for archiving a restaurant is if the
//                            restaurant was created in error."), read 2026-12-30 on .../tag/Data-definitions/schema/General/:
//                            an archived restaurant goes to `closed`, unless another restaurant Toast still runs is at the
//                            same address (the one made in error), and the owner answers it as any app's mark
//   (Clover's merchant page, read 2026-12-30, shows no field that says a merchant closed: none is read, never guessed)
//   Xero                     the organisation's legal name, addresses, phone and tax and registration numbers:
//                            GET https://api.xero.com/api.xro/2.0/Organisation with xero-tenant-id
// Field names not shown on a page this pass could read are marked "to confirm" in SETUP.md
// (Integrations); a field that's missing is left out, never guessed. Free of the database and of Deno.env, so it's
// tested with recorded answers (places_test.ts).
import { type Call, PosError, type ToastCtx, toastGet, type ToastPlace } from "./pos.ts";

export type Place = {
  source: "Google Business Profile" | "Clover" | "Shopify" | "Square" | "Toast";
  id: string;
  name: string;
  address: { line1: string; line2?: string; city: string; state: string; zip: string; country: string };
  phone?: string;
  /** Regular hours, one line a period: "MONDAY 09:00-17:00". */
  hours?: string[];
  /** The app lists live music for this place (Google Business Profile's "has_live_music" set to true): what puts the
   *  city's entertainment permit in that store's plan (src/plan/showsStep.ts). Absent when it says nothing or false. */
  live_music?: true;
};
/** Where the readers put a location the app marks closed. */
export type Closed = Place[];

export type CompanyProfile = {
  source: "Xero";
  name: string;
  legal_name?: string;
  type?: string;
  country?: string;
  tax_number?: string;
  registration_number?: string;
  addresses: { kind: string; line1: string; line2?: string; city: string; state: string; zip: string; country: string }[];
  phone?: string;
};

const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const MAX = 200;

/** Two records of one app at one street (line 1, city and the ZIP's first five, letters and digits only). */
const sameStreet = (a: Place, b: Place) => {
  const k = (p: Place) => [p.address.line1, p.address.city, p.address.zip.slice(0, 5)].map((x) => x.toLowerCase().replace(/[^a-z0-9]+/g, "")).join("|");
  return !!a.address.line1 && k(a) === k(b);
};
/** The app's closed records into `closed`, except one at the same street as a record the same app still runs there:
 *  that one is the store (a location made again, a duplicate listing, a restaurant created in error), and the closed
 *  copy says nothing, so the store isn't marked closed while its app runs it. Every app is read the same way. */
export function settleClosed(live: Place[], gone: Place[], closed: Closed) {
  for (const g of gone) if (!live.some((o) => sameStreet(o, g)) && closed.length < MAX) closed.push(g);
}

async function getJson<T>(call: Call, url: string, app: string, init: RequestInit = {}): Promise<T> {
  const res = await call(url, { ...init, headers: { Accept: "application/json", ...(init.headers ?? {}) } });
  const j = (await res.json().catch(() => ({}))) as T;
  if (!res.ok) {
    if (res.status === 403) throw new PosError(403, "forbidden", `${app} refused (missing permission). Reconnect ${app} in Settings.`, `${app} 拒绝了请求（缺少权限）。请在设置中重新连接 ${app}。`);
    if (res.status === 429) throw new PosError(429, "rate_limited", `${app} is busy. Try again in a minute.`, `${app} 正忙，请一分钟后再试。`);
    throw new PosError(res.status, String(res.status), `${app} returned an error (${res.status}).`, `${app} 返回错误（${res.status}）。`);
  }
  return j;
}

/* ------------------------------------------------------------------ Google Business Profile */

type GbpLocation = {
  name?: string; title?: string;
  storefrontAddress?: { addressLines?: string[]; locality?: string; administrativeArea?: string; postalCode?: string; regionCode?: string };
  phoneNumbers?: { primaryPhone?: string };
  regularHours?: { periods?: { openDay?: string; closeDay?: string; openTime?: unknown; closeTime?: unknown }[] };
  openInfo?: { status?: string };
};
export const GBP_READ_MASK = "name,title,storefrontAddress,phoneNumbers,regularHours,openInfo";
/** Google says the place closed for good ("CLOSED_PERMANENTLY"); a temporary closure is still a store. */
export const gbpClosed = (l: GbpLocation): boolean => s(l.openInfo?.status) === "CLOSED_PERMANENTLY";

/** A time as the API gives it: "09:00", or {hours, minutes} (a missing part is 0). */
const hhmm = (t: unknown): string => {
  if (typeof t === "string") return t;
  if (t && typeof t === "object") { const o = t as { hours?: number; minutes?: number }; return `${String(o.hours ?? 0).padStart(2, "0")}:${String(o.minutes ?? 0).padStart(2, "0")}`; }
  return "";
};

export function gbpPlace(l: GbpLocation): Place | null {
  const a = l.storefrontAddress;
  if (!a || !s(a.locality)) return null;   // a service-area business with no storefront has no store address to file
  const lines = (a.addressLines ?? []).map(s).filter(Boolean);
  const hours = (l.regularHours?.periods ?? []).map((p) => `${s(p.openDay)}${p.closeDay && p.closeDay !== p.openDay ? "-" + s(p.closeDay) : ""} ${hhmm(p.openTime)}-${hhmm(p.closeTime)}`).filter((h) => !h.startsWith(" "));
  return {
    source: "Google Business Profile", id: s(l.name), name: s(l.title),
    address: { line1: lines[0] ?? "", ...(lines.length > 1 ? { line2: lines.slice(1).join(", ") } : {}), city: s(a.locality), state: s(a.administrativeArea), zip: s(a.postalCode), country: s(a.regionCode) },
    ...(s(l.phoneNumbers?.primaryPhone) ? { phone: s(l.phoneNumbers?.primaryPhone) } : {}),
    ...(hours.length ? { hours } : {}),
  };
}

/** The location's attributes say it has live music: "attributes/has_live_music" with valueType BOOL and the value true,
 *  as Google's attributes page shows the answer. Anything else (false, missing, another shape) says nothing. */
export function gbpLiveMusic(j: unknown): boolean {
  const list = (j as { attributes?: unknown })?.attributes;
  if (!Array.isArray(list)) return false;
  return list.some((a) => a && typeof a === "object" && (a as { name?: unknown }).name === "attributes/has_live_music"
    && (a as { valueType?: unknown }).valueType === "BOOL" && Array.isArray((a as { values?: unknown }).values) && (a as { values: unknown[] }).values[0] === true);
}
/** How many locations' attributes are read in one pass: one call each, so a chain of hundreds isn't read in one go. */
export const GBP_ATTR_READS = 25;

/** Every location the sign-in manages ("-" includes those managed through a group), paged, at most MAX, with live music
 *  marked on the first GBP_ATTR_READS from each one's attributes. A failed attributes read leaves that place unmarked. */
export async function gbpPlaces(call: Call, maxPages = 3, closed: Closed = []): Promise<Place[]> {
  const out = await gbpLocations(call, maxPages, closed);
  for (const p of out.slice(0, GBP_ATTR_READS)) {
    if (!/^locations\/[\w-]+$/.test(p.id)) continue;
    try {
      const res = await call(`https://mybusinessbusinessinformation.googleapis.com/v1/${p.id}/attributes`, { headers: { Accept: "application/json" } });
      if (res.ok && gbpLiveMusic(await res.json().catch(() => ({})))) p.live_music = true;
    } catch { /* the place stays as its record says */ }
  }
  return out;
}

async function gbpLocations(call: Call, maxPages: number, closed: Closed): Promise<Place[]> {
  const out: Place[] = [], gone: Place[] = [];
  let token = "";
  for (let page = 0; page < maxPages; page++) {
    const q = new URLSearchParams({ readMask: GBP_READ_MASK, pageSize: "100", ...(token ? { pageToken: token } : {}) });
    const j = await getJson<{ locations?: GbpLocation[]; nextPageToken?: string }>(call, `https://mybusinessbusinessinformation.googleapis.com/v1/accounts/-/locations?${q}`, "Google Business Profile");
    for (const l of j.locations ?? []) { const p = gbpPlace(l); if (p && gbpClosed(l)) gone.push(p); else if (p) out.push(p); }
    token = s(j.nextPageToken);
    if (!token || out.length >= MAX) break;
  }
  settleClosed(out, gone, closed);
  return out.slice(0, MAX);
}

/* ------------------------------------------------------------------ Clover */

type CloverMerchant = { id?: string; name?: string; phoneNumber?: string; address?: { address1?: string; address2?: string; address3?: string; city?: string; state?: string; zip?: string; country?: string } };

export async function cloverPlaces(call: Call, api: string, merchant: string): Promise<Place[]> {
  const m = await getJson<CloverMerchant>(call, `${api}/v3/merchants/${encodeURIComponent(merchant)}?expand=address`, "Clover");
  const a = m.address;
  if (!a || !s(a.city)) return [];
  const line2 = [a.address2, a.address3].map(s).filter(Boolean).join(", ");
  return [{ source: "Clover", id: s(m.id) || merchant, name: s(m.name),
    address: { line1: s(a.address1), ...(line2 ? { line2 } : {}), city: s(a.city), state: s(a.state), zip: s(a.zip), country: s(a.country) },
    ...(s(m.phoneNumber) ? { phone: s(m.phoneNumber) } : {}) }];
}

/* ------------------------------------------------------------------ Shopify */

export const SHOPIFY_LOCATIONS = `query Locations($after: String) { locations(first: 100, after: $after) { nodes { id name isActive address { address1 address2 city provinceCode zip countryCode phone } } pageInfo { hasNextPage endCursor } } }`;
type ShopifyReply = { data?: { locations?: { nodes?: ShopifyLocation[]; pageInfo?: { hasNextPage?: boolean; endCursor?: string } } }; errors?: unknown[] };
type ShopifyLocation = { id?: string; name?: string; isActive?: boolean; address?: { address1?: string; address2?: string; city?: string; provinceCode?: string; zip?: string; countryCode?: string; phone?: string } };

export async function shopifyPlaces(call: Call, shop: string, version: string, maxPages = 2, closed: Closed = []): Promise<Place[]> {
  const out: Place[] = [], gone: Place[] = [];
  let after: string | null = null;
  for (let page = 0; page < maxPages; page++) {
    const j: ShopifyReply = await getJson<ShopifyReply>(
      call, `https://${shop}/admin/api/${version}/graphql.json`, "Shopify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: SHOPIFY_LOCATIONS, variables: { after } }) });
    if (Array.isArray(j.errors) && j.errors.length) throw new PosError(400, "graphql", "Shopify didn't return the locations. Reconnect Shopify in Settings.", "Shopify 没有返回门店。请在设置中重新连接 Shopify。");
    for (const l of j.data?.locations?.nodes ?? []) {
      const a = l.address;
      if (!a || !s(a.city)) continue;
      const p: Place = { source: "Shopify", id: s(l.id), name: s(l.name),
        address: { line1: s(a.address1), ...(s(a.address2) ? { line2: s(a.address2) } : {}), city: s(a.city), state: s(a.provinceCode), zip: s(a.zip), country: s(a.countryCode) },
        ...(s(a.phone) ? { phone: s(a.phone) } : {}) };
      if (l.isActive === false) gone.push(p); else out.push(p);
    }
    const info: { hasNextPage?: boolean; endCursor?: string } | undefined = j.data?.locations?.pageInfo;
    if (!info?.hasNextPage || !info.endCursor || out.length >= MAX) break;
    after = info.endCursor;
  }
  settleClosed(out, gone, closed);
  return out.slice(0, MAX);
}

/* ------------------------------------------------------------------ Square */

type SqPeriod = { day_of_week?: string; start_local_time?: string; end_local_time?: string };
type SqLoc = { id?: string; name?: string; status?: string; phone_number?: string; business_hours?: { periods?: SqPeriod[] }; address?: { address_line_1?: string; address_line_2?: string; locality?: string; administrative_district_level_1?: string; postal_code?: string; country?: string } };
const SQ_DAYS: Record<string, string> = { MON: "MONDAY", TUE: "TUESDAY", WED: "WEDNESDAY", THU: "THURSDAY", FRI: "FRIDAY", SAT: "SATURDAY", SUN: "SUNDAY" };
/** "8:30:00" or "21:00:00" as "08:30" and "21:00"; anything else isn't a time. */
const sqTime = (t: unknown) => { const m = /^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(s(t)); return m && +m[1] < 24 && +m[2] < 60 ? `${m[1].padStart(2, "0")}:${m[2]}` : ""; };
/** A Square location's business_hours, one line a period as Google Business Profile gives them ("MONDAY 11:00-22:00"),
 *  Monday first. A period with a day that isn't one of Square's seven, or a time that isn't one, has no line; a day with
 *  no period has none either (closed, or not set: never guessed). */
export function squareHours(bh: SqLoc["business_hours"]): string[] {
  const order = Object.keys(SQ_DAYS);
  return (Array.isArray(bh?.periods) ? bh!.periods! : [])
    .map((p) => ({ day: Object.prototype.hasOwnProperty.call(SQ_DAYS, s(p?.day_of_week)) ? s(p.day_of_week) : "", open: sqTime(p?.start_local_time), close: sqTime(p?.end_local_time) }))
    .filter((p) => p.day && p.open && p.close)
    .sort((a, b) => order.indexOf(a.day) - order.indexOf(b.day) || a.open.localeCompare(b.open))
    .map((p) => `${SQ_DAYS[p.day]} ${p.open}-${p.close}`)
    .filter((h, i, all) => all.indexOf(h) === i);
}

export async function squarePlaces(call: Call, base: string, version: string, closed: Closed = []): Promise<Place[]> {
  const j = await getJson<{ locations?: SqLoc[] }>(call, `${base}/v2/locations`, "Square", { headers: { "Square-Version": version } });
  const place = (l: SqLoc): Place => ({
    source: "Square" as const, id: s(l.id), name: s(l.name),
    address: { line1: s(l.address?.address_line_1), ...(s(l.address?.address_line_2) ? { line2: s(l.address?.address_line_2) } : {}), city: s(l.address?.locality), state: s(l.address?.administrative_district_level_1), zip: s(l.address?.postal_code), country: s(l.address?.country) },
    ...(s(l.phone_number) ? { phone: s(l.phone_number) } : {}),
    ...(() => { const hours = squareHours(l.business_hours); return hours.length ? { hours } : {}; })() });
  const all = (j.locations ?? []).filter((l) => s(l.address?.locality));
  const live = all.filter((l) => l.status !== "INACTIVE").map(place);
  settleClosed(live, all.filter((l) => l.status === "INACTIVE").map(place), closed);
  return live.slice(0, MAX);
}

/* ------------------------------------------------------------------ Toast */

type ToastDay = { scheduleName?: string; openTime?: string; closeTime?: string };
export type ToastInfo = {
  guid?: string;
  general?: { name?: string; locationName?: string; archived?: boolean };
  location?: { address1?: string; address2?: string; city?: string; stateCode?: string; administrativeArea?: string; zipCode?: string; country?: string; phone?: string };
  schedules?: { daySchedules?: Record<string, ToastDay>; weekSchedule?: Partial<Record<string, string | null>> };
};
const WEEK = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
/** "06:00:00.000" as "06:00"; anything else isn't a time. */
const toastTime = (t: unknown) => { const m = /^(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(s(t)); return m && +m[1] < 24 && +m[2] < 60 ? `${m[1]}:${m[2]}` : ""; };

/** One restaurant's RestaurantInfo as a place: its address and phone, and its hours one line a day as Google Business
 *  Profile gives them ("MONDAY 11:00-22:00"), from the day schedule each day names. A day Toast leaves null is closed
 *  and has no line; a day whose schedule has no readable open and close time has none either (never guessed). */
export function toastInfoPlace(saved: ToastPlace, j: ToastInfo): Place | null {
  const a = j.location;
  if (!a || !s(a.city)) return null;
  const days = j.schedules?.daySchedules ?? {}, week = j.schedules?.weekSchedule ?? {};
  const hours = WEEK.flatMap((d) => {
    const key = week[d];
    const day = typeof key === "string" && Object.prototype.hasOwnProperty.call(days, key) ? days[key] : null;
    const open = toastTime(day?.openTime), close = toastTime(day?.closeTime);
    return open && close ? [`${d.toUpperCase()} ${open}-${close}`] : [];
  });
  const name = [s(j.general?.name) || s(saved.name), s(j.general?.locationName) || s(saved.location ?? "")].filter((v, i, all) => v && all.indexOf(v) === i).join(" ");
  return {
    source: "Toast", id: s(j.guid) || saved.guid, name,
    address: { line1: s(a.address1), ...(s(a.address2) ? { line2: s(a.address2) } : {}), city: s(a.city), state: s(a.stateCode) || s(a.administrativeArea), zip: s(a.zipCode), country: s(a.country) },
    ...(s(a.phone) ? { phone: s(a.phone) } : {}),
    ...(hours.length ? { hours } : {}),
  };
}

/** Toast archived the restaurant ("archived from the Toast platform"): only `true` itself, never a missing field. */
export const toastArchived = (j: ToastInfo) => j.general?.archived === true;
/** The connected Toast restaurants' places, one call each (Toast's partner token, pos.ts toastGet). A location Toast
 *  hasn't opened or no longer knows is left out; when none could be read, Toast's own answer is the error. An archived
 *  restaurant goes to `closed` (a store there is raised on its page, src/placesClosed.ts), except where a restaurant
 *  Toast hasn't archived is at the same street: that one is the store, and the archived copy says nothing. */
export async function toastLocations(ctx: ToastCtx, saved: ToastPlace[], closed: Closed = []): Promise<Place[]> {
  const out: Place[] = [], gone: Place[] = [];
  let first: unknown = null, any = false;
  for (const p of saved.slice(0, 25)) {
    try {
      const j = await toastGet<ToastInfo>(ctx, `/restaurants/v1/restaurants/${encodeURIComponent(p.guid)}`, p.guid);
      any = true;
      const place = toastInfoPlace(p, j);
      if (place) (toastArchived(j) ? gone : out).push(place);
    } catch (e) { first ??= e; }
  }
  if (!any && first) throw first;
  settleClosed(out, gone, closed);
  return out;
}

/* ------------------------------------------------------------------ Xero */

type XeroOrg = {
  Name?: string; LegalName?: string; OrganisationType?: string; CountryCode?: string; TaxNumber?: string; RegistrationNumber?: string;
  Addresses?: { AddressType?: string; AddressLine1?: string; AddressLine2?: string; City?: string; Region?: string; PostalCode?: string; Country?: string }[];
  Phones?: { PhoneType?: string; PhoneNumber?: string; PhoneAreaCode?: string; PhoneCountryCode?: string }[];
};

export async function xeroProfile(call: Call, tenant: string): Promise<CompanyProfile> {
  const j = await getJson<{ Organisations?: XeroOrg[] }>(call, "https://api.xero.com/api.xro/2.0/Organisation", "Xero", { headers: { "xero-tenant-id": tenant } });
  const o = j.Organisations?.[0];
  if (!o) throw new PosError(404, "not_found", "Xero returned no organisation. Reconnect Xero in Settings.", "Xero 没有返回组织信息。请在设置中重新连接 Xero。");
  const phone = (o.Phones ?? []).find((p) => s(p.PhoneNumber) && (p.PhoneType === "OFFICE" || p.PhoneType === "DEFAULT")) ?? (o.Phones ?? []).find((p) => s(p.PhoneNumber));
  return {
    source: "Xero", name: s(o.Name),
    ...(s(o.LegalName) ? { legal_name: s(o.LegalName) } : {}), ...(s(o.OrganisationType) ? { type: s(o.OrganisationType) } : {}), ...(s(o.CountryCode) ? { country: s(o.CountryCode) } : {}),
    ...(s(o.TaxNumber) ? { tax_number: s(o.TaxNumber) } : {}), ...(s(o.RegistrationNumber) ? { registration_number: s(o.RegistrationNumber) } : {}),
    addresses: (o.Addresses ?? []).filter((a) => s(a.AddressLine1) || s(a.City)).map((a) => ({ kind: s(a.AddressType).toLowerCase() || "address", line1: s(a.AddressLine1), ...(s(a.AddressLine2) ? { line2: s(a.AddressLine2) } : {}), city: s(a.City), state: s(a.Region), zip: s(a.PostalCode), country: s(a.Country) })),
    ...(phone ? { phone: [s(phone.PhoneCountryCode) ? "+" + s(phone.PhoneCountryCode) : "", s(phone.PhoneAreaCode), s(phone.PhoneNumber)].filter(Boolean).join(" ") } : {}),
  };
}

/** One line a place, for a person or a model: "Flushing: 136-20 Roosevelt Ave, Flushing, NY 11354 (Square)". */
export const placeLine = (p: Place) => `${p.name || p.address.city}: ${[p.address.line1, p.address.line2, p.address.city, [p.address.state, p.address.zip].filter(Boolean).join(" ")].filter(Boolean).join(", ")} (${p.source})`;
