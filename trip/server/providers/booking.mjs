/**
 * booking.mjs — Booking.com Demand API adapter.
 *
 * DORMANT BY DESIGN. The Demand API is gated behind an approved Booking.com
 * affiliate partnership; you receive an affiliate id and a bearer token after
 * approval. There is no self-serve signup, so this adapter reports
 * `configured: false` and is skipped until the credentials exist.
 *
 * Unlike the other two suppliers this API is POST + JSON body throughout.
 *
 * Env:
 *   BOOKING_AFFILIATE_ID
 *   BOOKING_TOKEN
 *   BOOKING_BASE=https://demandapi.booking.com/3.1
 */
import { hasAll } from '../env.mjs';
import { titleise, countNights } from './amadeus.mjs';

export function createBooking(env) {
  const affiliateId = env.BOOKING_AFFILIATE_ID;
  const token = env.BOOKING_TOKEN;
  const base = env.BOOKING_BASE || 'https://demandapi.booking.com/3.1';

  async function post(pathname, body) {
    const res = await fetch(base + pathname, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'X-Affiliate-Id': String(affiliateId),
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(`Booking ${pathname} ${res.status}: ${json.error?.message || json.message || 'request failed'}`);
    }
    return json;
  }

  /**
   * Search returns availability and price; details fills in names, photos and
   * review scores for the ids that came back.
   */
  async function searchStays({ cityId, coordinates, checkin, checkout, adults = 2, rooms = 1, currency = 'USD', limit = 30 }) {
    const search = await post('/accommodations/search', {
      booker: { country: 'us', platform: 'desktop' },
      checkin,
      checkout,
      city: cityId || undefined,
      coordinates: cityId ? undefined : coordinates,
      guests: { number_of_adults: adults * rooms, number_of_rooms: rooms },
      currency,
      rows: limit,
      extras: ['extra_charges', 'products'],
    });

    const results = search.data || [];
    if (!results.length) return [];

    const ids = results.map((r) => r.id).filter(Boolean);
    let details = {};
    try {
      const d = await post('/accommodations/details', {
        accommodations: ids,
        languages: ['en-gb'],
        extras: ['facilities', 'photos', 'description'],
      });
      details = Object.fromEntries((d.data || []).map((x) => [x.id, x]));
    } catch { /* price without content is still usable */ }

    return results.map((r) => normaliseStay(r, details[r.id] || {}, currency, checkin, checkout));
  }

  return {
    key: 'booking',
    label: 'Booking.com Demand API',
    configured: hasAll(env, 'BOOKING_AFFILIATE_ID', 'BOOKING_TOKEN'),
    supports: { stays: true, flights: false },
    note: 'Requires an approved Booking.com affiliate partnership; no self-serve signup.',
    searchStays,
  };
}

/** Demand API search + details -> the app's neutral stay shape. */
export function normaliseStay(row, detail, currency, checkin, checkout) {
  const price = row.product_price_breakdown?.gross_amount?.value
    ?? row.price_breakdown?.gross_amount?.value
    ?? 0;
  const total = Number(price);
  const nights = countNights(checkin, checkout);

  return {
    id: `booking:${row.id}`,
    source: 'booking',
    name: titleise(detail.name?.['en-gb'] || row.name || `Property ${row.id}`),
    lat: detail.location?.latitude ?? row.coordinates?.latitude ?? null,
    lng: detail.location?.longitude ?? row.coordinates?.longitude ?? null,
    area: titleise(detail.location?.city || ''),
    stars: row.class ? Number(row.class) : null,
    score: row.review_score ? Number(row.review_score) : null,
    reviews: row.review_count ? Number(row.review_count) : null,
    amenities: (detail.facilities || []).map((f) => mapBookingFacility(f.id ?? f)).filter(Boolean),
    images: (detail.photos || []).map((p) => p.url || p.url_max300).filter(Boolean).slice(0, 6),
    currency,
    total,
    nightly: nights ? Math.round(total / nights) : Math.round(total),
    nights,
    roomName: titleise(row.rooms?.[0]?.name || ''),
    refundable: row.is_free_cancellable ?? null,
    description: detail.description?.['en-gb'] || null,
  };
}

/* Booking exposes facilities as numeric ids; these are the common ones. */
const BOOKING_FACILITY = {
  11: 'ac', 2: 'parking', 3: 'restaurant', 4: 'gym', 5: 'shuttle', 7: 'service',
  8: 'hottub', 16: 'pool', 17: 'spa', 20: 'business', 28: 'pet', 46: 'laundry',
  47: 'elevator', 54: 'kitchen', 96: 'smokefree', 107: 'wifi', 109: 'wifi', 124: 'beach',
};
const mapBookingFacility = (id) => BOOKING_FACILITY[Number(id)] || null;
