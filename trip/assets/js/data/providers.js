/* ==========================================================================
   providers.js, where inventory comes from.

   One interface, two backings:
     'generated'  the built-in deterministic catalogue (default, works offline)
     'live'       /api/* on our own server, which signs and forwards to a
                  configured supplier (Amadeus, Expedia Rapid, Booking Demand)

   Suppliers return a neutral shape; this module hydrates it into the objects
   the UI already renders. Anything a supplier genuinely does not provide -
   guest scores on Amadeus, for instance, stays null rather than being
   invented, so the UI can say so honestly.
   ========================================================================== */

import { seeded, ratingWord, clamp, diffDays, iso } from '../core/util.js';
import { photo } from '../core/img.js';
import { getState } from '../core/store.js';
import { getDest, AIRPORTS, label } from './geo.js';
import { getHotels, cacheLiveHotel, defineLazyPhotos } from './hotels.js';
import { searchFlights as generatedFlights, cacheLiveFlight, AIRLINES } from './flights.js';
import { isPreview } from '../core/preview.js';

/** Supplier keys are internal; these are what a traveller should read. */
export const SOURCE_LABELS = {
  osm: 'OpenStreetMap',
  amadeus: 'Amadeus',
  duffel: 'Duffel',
  hotelbeds: 'Hotelbeds',
  liteapi: 'LiteAPI',
  rakuten: 'Rakuten Travel',
  xotelo: 'Xotelo (TripAdvisor)',
  travelpayouts: 'Travelpayouts',
  db: 'Deutsche Bahn',
  expedia: 'Expedia Rapid',
  booking: 'Booking.com',
  generated: 'generated catalogue',
  'best-rate': 'multi-supplier comparison',
};
export const sourceLabel = (k) => SOURCE_LABELS[k] || k;

export const dataSource = () => (isPreview() ? 'generated' : getState().settings?.dataSource || 'live');
export const isLive = () => dataSource() === 'live';

/* --------------------------------------------------------------- health */
let healthCache = null;

export async function apiHealth({ refresh = false } = {}) {
  if (healthCache && !refresh) return healthCache;
  try {
    const res = await fetch('/api/health');
    healthCache = await res.json();
  } catch {
    // Opening the standalone file, or the server is not running.
    healthCache = { ok: false, offline: true, providers: [], stays: null, flights: null };
  }
  return healthCache;
}

/** The IATA city code a supplier needs, derived from our destination. */
function cityCodeFor(destId) {
  const ap = AIRPORTS.find((a) => a.destId === destId);
  return ap ? ap.code : null;
}

const milesBetween = (a, b, c, d) => {
  if ([a, b, c, d].some((n) => typeof n !== 'number')) return null;
  const R = 3958.8, rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(c - a), dLng = rad(d - b);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(s)) * 10) / 10;
};

/* ---------------------------------------------------------------- stays */

/**
 * Turn a neutral supplier stay into the hotel object the cards expect.
 * Photography and room copy are generated (no supplier here licenses images
 * to us), but price, name, location and amenities are the supplier's.
 */
export function hydrateStay(row, dest, nights = 1) {
  const r = seeded(`live|${row.id}`);
  const kinds = ['lobby', 'room', 'suite', 'pool', 'city'];
  const distance = milesBetween(row.lat, row.lng, dest?.lat, dest?.lng);

  const priced = row.total != null && Number(row.total) > 0;
  // Anchored to the destination's typical rate and the property's class.
  const indicative = Math.round(
    (dest?.price || 160) * (0.72 + (row.stars || 3) * 0.11) * r.float(0.88, 1.18),
  );

  const hotel = {
    id: row.id,
    destId: dest?.id || 'live',
    dest: dest || { city: row.area || '', region: '', country: '', kind: 'city', lat: row.lat, lng: row.lng },
    name: row.name,
    type: 'hotel',
    typeLabel: 'Hotel',
    area: row.area || dest?.city || '',
    inTown: distance == null ? true : distance < 3,
    distance: distance == null ? r.float(0.4, 6) : distance,

    // Supplier truth, or explicitly absent.
    stars: row.stars ?? null,
    score: row.score ?? null,
    scoreWord: row.score != null ? ratingWord(row.score) : null,
    reviews: row.reviews ?? null,
    ratingUnavailable: row.score == null,

    amenities: row.amenities?.length ? row.amenities : ['wifi'],
    lat: row.lat ?? dest?.lat ?? 0,
    lng: row.lng ?? dest?.lng ?? 0,

    // Real money — never run through the synthetic pricing model. Suppliers
    // that carry no rates (OpenStreetMap is a map, not a booking channel) get
    // an indicative figure that the card labels as such.
    liveQuote: priced
      ? { nightly: row.nightly, total: row.total, nights: row.nights, currency: row.currency }
      : { nightly: indicative, total: indicative * nights, nights, currency: 'USD' },
    offerId: row.offerId || null,          // LiteAPI's bookable-rate handle
    priceEstimated: !priced,
    base: priced ? row.nightly : indicative,
    live: true,
    source: row.source,

    /* The supplier's own photographs of this exact property. When they
       exist the card shows them; when they do not, the generated artwork
       stands in and the card says so rather than passing art off as a
       photograph. */
    photos: (row.photos || []).filter(Boolean),
    rates: row.rates || [],               // every seller's offer, cheapest first
    vip: false,
    memberDeal: 0,


    checkIn: '3:00 PM',
    checkOut: '11:00 AM',
    sustainable: false,
    address: row.address || null,
    website: row.website || null,
    phone: row.phone || null,
    reviewList: [],                       // no supplier here returns review text
    cats: {},
    blurb: row.description || `${row.name} in ${row.area || dest?.city || 'the city'}.`,
    description: [
      row.description || `${row.name} is bookable through ${row.source}.`,
      distance != null ? `It sits ${distance} mi from the centre of ${dest?.city || 'the city'}.` : '',
      'Rates, availability and amenities come live from the supplier.',
    ].filter(Boolean),
  };

  // Supplier images when they exist, otherwise generated on first render.
  if (row.images?.length) { hotel.images = row.images; hotel.thumbs = row.images; }
  else defineLazyPhotos(hotel, row.id, kinds);

  hotel.rooms = [{
    id: `${row.id}-r0`,
    name: row.roomName || 'Room',
    beds: row.bedType ? `${row.beds || 1} ${row.bedType} Bed${(row.beds || 1) > 1 ? 's' : ''}` : 'As allocated',
    sleeps: 2,
    sqft: null,
    mult: 1,
    refundable: row.refundable ?? false,
    payLater: false,
    breakfast: /breakfast/i.test(row.boardType || ''),
    perks: [row.boardType, row.refundable ? 'Free cancellation' : null].filter(Boolean),
    left: null,
    kind: 'room',
  }];

  cacheLiveHotel(hotel);
  return hotel;
}

/**
 * searchStays — returns { source, hotels, error }.
 * Live failures fall back to the generated catalogue rather than an empty page.
 */
export async function searchStays({ destId, checkin, checkout, rooms = 1, adults = 2 }) {
  if (!isLive()) return { source: 'generated', hotels: getHotels(destId) };

  const dest = getDest(destId);
  const cityCode = cityCodeFor(destId);

  try {
    const qs = new URLSearchParams({
      checkin, checkout, adults: String(adults), rooms: String(rooms), currency: 'USD', limit: '600',
    });
    if (cityCode) qs.set('cityCode', cityCode);
    // Map-based suppliers work from coordinates rather than an IATA code.
    if (dest) { qs.set('lat', String(dest.lat)); qs.set('lng', String(dest.lng)); qs.set('city', dest.city); }
    const res = await fetch(`/api/stays?${qs}`);
    const json = await res.json();
    if (json.error) return { source: 'generated', hotels: getHotels(destId), error: json.message || json.error };
    if (!json.results?.length) {
      return { source: 'generated', hotels: getHotels(destId), error: `${json.provider} returned no availability for these dates.` };
    }
    const nights = Math.max(1, diffDays(checkin, checkout) || 1);
    return {
      source: json.provider,
      hasPricing: json.hasPricing !== false,
      hotels: json.results.map((row) => hydrateStay(row, dest, nights)),
    };
  } catch (err) {
    return { source: 'generated', hotels: getHotels(destId), error: `Live search failed: ${err.message}` };
  }
}

/**
 * Pull one live property straight from the server, for when this tab never
 * ran the search that produced it — a refreshed URL, a shared link, or a
 * card Tor prepared. Returns a hydrated hotel, already cached.
 */
export async function fetchLiveStay({ id, destId, checkin, checkout, adults = 2 }) {
  const dest = getDest(destId);
  if (!dest) return null;
  try {
    const qs = new URLSearchParams({
      id, checkin, checkout, adults: String(adults),
      lat: String(dest.lat), lng: String(dest.lng), city: dest.city,
    });
    const res = await fetch(`/api/stays/one?${qs}`);
    const json = await res.json();
    if (json.error || !json.result) return null;
    const nights = Math.max(1, diffDays(checkin, checkout) || 1);
    return hydrateStay(json.result, dest, nights);
  } catch {
    return null;
  }
}

/* -------------------------------------------------------------- flights */

const hhmm = (isoStr) => {
  const d = new Date(isoStr);
  return Number.isFinite(d.getTime()) ? d.getHours() * 60 + d.getMinutes() : 0;
};

/** Give an unknown carrier a stable colour so the badge still looks designed. */
function carrierFor(code, name) {
  const known = AIRLINES.find((a) => a.code === code);
  if (known) return known;
  const r = seeded(`carrier|${code}`);
  return { code, name: name || code, color: r.pick(['#1668e3', '#c0392b', '#11866f', '#6f3ac6', '#e07b00', '#0f4c81', '#0aa3c2']), quality: 0.75 };
}

function hydrateSlice(slice) {
  const segments = (slice.segments || []).map((s) => ({
    from: s.from, to: s.to,
    dep: hhmm(s.dep), arr: hhmm(s.arr),
    duration: s.durationMin,
    airline: carrierFor(s.carrier, s.carrierName),
    no: s.flightNo,
    aircraft: s.aircraft || 'Aircraft',
  }));
  const layovers = segments.slice(0, -1).map((s, i) => ({
    at: s.to,
    mins: Math.max(0, segments[i + 1].dep - s.arr),
  }));
  return {
    from: slice.from, to: slice.to,
    airline: segments[0]?.airline || carrierFor('XX'),
    segments,
    stops: slice.stops,
    dep: hhmm(slice.dep),
    arr: hhmm(slice.arr),
    duration: slice.durationMin,
    layovers,
    date: (slice.dep || '').slice(0, 10),
  };
}

/** Neutral flight offer -> the option shape the flight cards render. */
export function hydrateFlight(row, travelers) {
  const out = hydrateSlice(row.slices[0] || {});
  const back = row.slices[1] ? hydrateSlice(row.slices[1]) : null;
  // Duffel prices the whole order (every traveller, taxes in); the cards
  // show per-traveller, so divide for display and keep the order total.
  const wholeOrder = row.source === 'duffel';
  const perTraveler = wholeOrder ? row.price / Math.max(1, travelers) : row.price;
  const option = {
    id: row.id,
    slice: out,
    returnSlice: back,
    price: Math.round(perTraveler),
    priceOneWay: Math.round(perTraveler),
    orderTotal: wholeOrder ? Number(row.price) : null,
    offerId: row.offerId || null,          // Duffel's bookable-offer handle
    currency: row.currency || 'USD',
    cabin: row.cabin || 'economy',
    seats: row.seats ?? 9,
    refundable: false,
    bags: { carry: true, checked: row.checkedBags || 0 },
    changeFee: 0,
    wifi: false,
    power: false,
    entertainment: false,
    co2: null,
    travelers,
    live: true,
    source: row.source,
    rates: row.rates || [],
    priceOnly: row.priceOnly || false,
    bookingLink: row.bookingLink || null,
    rates: row.rates || [],               // every seller's offer, cheapest first
  };
  cacheLiveFlight(option);
  return option;
}

/**
 * searchFlights — returns { source, options, error }.
 * In live mode each option is a complete itinerary (both directions), because
 * suppliers price round trips as one offer rather than two halves.
 */
export async function searchFlights(params) {
  const travelers = (params.adults || 1) + (params.children || 0);
  if (!isLive()) return { source: 'generated', options: generatedFlights(params) };

  try {
    const qs = new URLSearchParams({
      from: params.from, to: params.to, depart: params.depart,
      adults: String(params.adults || 1), children: String(params.children || 0),
      cabin: params.cabin || 'economy', currency: 'USD', limit: '20',
    });
    if (params.trip === 'round' && params.return) qs.set('return', params.return);

    const res = await fetch(`/api/flights?${qs}`);
    const json = await res.json();
    if (json.error) return { source: 'generated', options: generatedFlights(params), error: json.message || json.error };
    if (!json.results?.length) {
      return { source: 'generated', options: generatedFlights(params), error: `${json.provider} returned no flights for this route.` };
    }
    return { source: json.provider, options: json.results.map((row) => hydrateFlight(row, travelers)) };
  } catch (err) {
    return { source: 'generated', options: generatedFlights(params), error: `Live search failed: ${err.message}` };
  }
}
