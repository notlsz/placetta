/**
 * amadeus.mjs — Amadeus Self-Service API adapter (hotels + flights).
 *
 * ⚠ Amadeus DECOMMISSIONED the Self-Service tier on July 17, 2026: new
 * registration is closed and existing self-service keys were disabled. This
 * adapter now only works with Amadeus Enterprise credentials (a signed
 * contract, not a sign-up form). For instant self-serve access use Duffel
 * instead (https://app.duffel.com/join) — see README "Supplier APIs".
 *
 * Env (Enterprise only):
 *   AMADEUS_CLIENT_ID
 *   AMADEUS_CLIENT_SECRET
 *   AMADEUS_ENV=test|production        (default: test)
 */
import { hasAll } from '../env.mjs';

const HOSTS = {
  test: 'https://test.api.amadeus.com',
  production: 'https://api.amadeus.com',
};

export function createAmadeus(env) {
  const id = env.AMADEUS_CLIENT_ID;
  const secret = env.AMADEUS_CLIENT_SECRET;
  const host = HOSTS[env.AMADEUS_ENV === 'production' ? 'production' : 'test'];

  let token = null;
  let tokenExpiry = 0;

  /** OAuth2 client-credentials token, cached until shortly before it expires. */
  async function accessToken() {
    if (token && Date.now() < tokenExpiry) return token;
    const res = await fetch(`${host}/v1/security/oauth2/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'client_credentials', client_id: id, client_secret: secret }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Amadeus auth failed (${res.status}): ${body.error_description || body.error || 'unknown'}`);
    token = body.access_token;
    tokenExpiry = Date.now() + Math.max(0, (body.expires_in || 1799) - 60) * 1000;
    return token;
  }

  async function get(pathname, params) {
    const t = await accessToken();
    const url = new URL(host + pathname);
    Object.entries(params || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
    });
    const res = await fetch(url, { headers: { Authorization: `Bearer ${t}`, Accept: 'application/json' } });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail = body.errors?.[0];
      throw new Error(`Amadeus ${pathname} ${res.status}: ${detail?.detail || detail?.title || 'request failed'}`);
    }
    return body;
  }

  /* ------------------------------------------------------------- stays */
  async function searchStays({ cityCode, checkin, checkout, adults = 2, rooms = 1, currency = 'USD', limit = 30 }) {
    // Step 1 — which hotels exist in this city.
    const list = await get('/v1/reference-data/locations/hotels/by-city', {
      cityCode, radius: 30, radiusUnit: 'KM', hotelSource: 'ALL',
    });
    const ids = (list.data || []).map((h) => h.hotelId).filter(Boolean).slice(0, limit);
    if (!ids.length) return [];

    const meta = new Map((list.data || []).map((h) => [h.hotelId, h]));

    // Step 2 — priced offers for those hotels. Amadeus caps the id list per call.
    const chunks = [];
    for (let i = 0; i < ids.length; i += 20) chunks.push(ids.slice(i, i + 20));

    const results = [];
    for (const chunk of chunks) {
      let body;
      try {
        body = await get('/v3/shopping/hotel-offers', {
          hotelIds: chunk.join(','),
          adults, roomQuantity: rooms, currency,
          checkInDate: checkin, checkOutDate: checkout,
          bestRateOnly: true,
        });
      } catch {
        continue; // a chunk with no availability 400s; keep the rest
      }
      for (const entry of body.data || []) {
        const offer = entry.offers?.[0];
        if (!offer) continue;
        const info = meta.get(entry.hotel?.hotelId) || {};
        results.push(normaliseStay(entry, offer, info, currency));
      }
    }
    return results;
  }

  /* ----------------------------------------------------------- flights */
  async function searchFlights({ from, to, depart, returnDate, adults = 1, children = 0, cabin = 'economy', currency = 'USD', limit = 20 }) {
    const body = await get('/v2/shopping/flight-offers', {
      originLocationCode: from,
      destinationLocationCode: to,
      departureDate: depart,
      returnDate: returnDate || undefined,
      adults,
      children: children || undefined,
      travelClass: CABIN[cabin] || 'ECONOMY',
      currencyCode: currency,
      max: limit,
    });
    const carriers = body.dictionaries?.carriers || {};
    const aircraft = body.dictionaries?.aircraft || {};
    return (body.data || []).map((offer) => normaliseFlight(offer, carriers, aircraft));
  }

  return {
    key: 'amadeus',
    label: 'Amadeus Self-Service',
    configured: hasAll(env, 'AMADEUS_CLIENT_ID', 'AMADEUS_CLIENT_SECRET'),
    supports: { stays: true, flights: true },
    searchStays,
    searchFlights,
  };
}

const CABIN = { economy: 'ECONOMY', premium: 'PREMIUM_ECONOMY', business: 'BUSINESS', first: 'FIRST' };

/* ------------------------------------------------------- normalisers */

/** Amadeus hotel offer -> the app's neutral stay shape. */
export function normaliseStay(entry, offer, info, currency) {
  const hotel = entry.hotel || {};
  const price = offer.price || {};
  const total = Number(price.total || 0);
  const base = Number(price.base || total);
  const nights = countNights(offer.checkInDate, offer.checkOutDate);

  return {
    id: `amadeus:${hotel.hotelId || info.hotelId || Math.random().toString(36).slice(2)}`,
    source: 'amadeus',
    name: titleise(hotel.name || info.name || 'Hotel'),
    lat: hotel.latitude ?? info.geoCode?.latitude ?? null,
    lng: hotel.longitude ?? info.geoCode?.longitude ?? null,
    cityCode: hotel.cityCode || info.iataCode || null,
    area: titleise(hotel.address?.cityName || info.address?.cityName || ''),
    stars: null,                       // Self-Service does not return a star rating
    score: null,                       // nor guest scores
    reviews: null,
    amenities: (hotel.amenities || info.amenities || []).map(mapAmenity).filter(Boolean),
    currency: price.currency || currency,
    total,
    nightly: nights ? Math.round(total / nights) : Math.round(base),
    nights,
    roomName: offer.room?.typeEstimated?.category
      ? titleise(String(offer.room.typeEstimated.category).replace(/_/g, ' '))
      : (offer.room?.description?.text || '').split('\n')[0] || null,
    beds: offer.room?.typeEstimated?.beds || null,
    bedType: offer.room?.typeEstimated?.bedType ? titleise(offer.room.typeEstimated.bedType) : null,
    boardType: offer.boardType ? titleise(offer.boardType.replace(/_/g, ' ')) : null,
    refundable: offer.policies?.cancellations?.some((c) => c.type !== 'FULL_STAY') ?? null,
    description: offer.room?.description?.text || hotel.description?.text || null,
  };
}

/** Amadeus flight offer -> the app's neutral itinerary shape. */
export function normaliseFlight(offer, carriers = {}, aircraft = {}) {
  const slices = (offer.itineraries || []).map((it) => {
    const segments = (it.segments || []).map((seg) => ({
      from: seg.departure?.iataCode,
      to: seg.arrival?.iataCode,
      dep: seg.departure?.at,
      arr: seg.arrival?.at,
      durationMin: isoDurationToMinutes(seg.duration),
      carrier: seg.carrierCode,
      // Only title-case a real dictionary name; a bare IATA code stays uppercase.
      carrierName: carriers[seg.carrierCode] ? titleise(carriers[seg.carrierCode]) : (seg.carrierCode || ''),
      flightNo: `${seg.carrierCode || ''}${seg.number || ''}`,
      aircraft: aircraft[seg.aircraft?.code] ? titleise(aircraft[seg.aircraft.code]) : (seg.aircraft?.code || null),
    }));
    const first = segments[0] || {};
    const last = segments[segments.length - 1] || {};
    return {
      from: first.from, to: last.to,
      dep: first.dep, arr: last.arr,
      durationMin: isoDurationToMinutes(it.duration),
      stops: Math.max(0, segments.length - 1),
      segments,
    };
  });

  const fare = offer.travelerPricings?.[0]?.fareDetailsBySegment?.[0] || {};
  return {
    id: `amadeus:${offer.id}`,
    source: 'amadeus',
    price: Number(offer.price?.grandTotal || offer.price?.total || 0),
    currency: offer.price?.currency || 'USD',
    seats: offer.numberOfBookableSeats ?? null,
    cabin: (fare.cabin || 'ECONOMY').toLowerCase(),
    checkedBags: fare.includedCheckedBags?.quantity ?? 0,
    oneWay: !!offer.oneWay,
    slices,
  };
}

/* ------------------------------------------------------------ helpers */

/** "PT5H30M" -> 330 */
export function isoDurationToMinutes(iso) {
  if (!iso) return 0;
  const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/.exec(iso);
  if (!m) return 0;
  return (+(m[1] || 0)) * 1440 + (+(m[2] || 0)) * 60 + (+(m[3] || 0));
}

export function countNights(a, b) {
  if (!a || !b) return 0;
  const d = (new Date(b) - new Date(a)) / 86400000;
  return Number.isFinite(d) && d > 0 ? Math.round(d) : 0;
}

/** Supplier names arrive SHOUTING; render them like the rest of the UI. */
export function titleise(s) {
  const str = String(s || '').trim();
  if (!str) return '';
  if (str !== str.toUpperCase()) return str;
  return str.toLowerCase().replace(/\b([a-z])/g, (c) => c.toUpperCase());
}

const AMENITY_MAP = {
  SWIMMING_POOL: 'pool', POOL: 'pool', WIFI: 'wifi', 'WI-FI': 'wifi', INTERNET: 'wifi',
  PARKING: 'parking', VALET_PARKING: 'paidpark', BREAKFAST: 'breakfast',
  FITNESS_CENTER: 'gym', GYM: 'gym', AIR_CONDITIONING: 'ac', PETS_ALLOWED: 'pet',
  SPA: 'spa', RESTAURANT: 'restaurant', BAR: 'bar', KITCHEN: 'kitchen',
  LAUNDRY: 'laundry', TELEVISION: 'tv', ELEVATOR: 'elevator',
  DISABLED_FACILITIES: 'accessible', NO_SMOKING: 'smokefree',
  AIRPORT_SHUTTLE: 'shuttle', BUSINESS_CENTER: 'business', ROOM_SERVICE: 'service',
  BEACH: 'beach', HOT_TUB: 'hottub', JACUZZI: 'hottub',
};
export const mapAmenity = (a) => AMENITY_MAP[String(a || '').toUpperCase()] || null;
