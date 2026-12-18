/**
 * liteapi.mjs — LiteAPI (Nuitée) adapter: hotels, instantly bookable.
 *
 * The third self-serve supplier: signing up at https://liteapi.travel issues
 * sandbox keys immediately, no card, no review. Unlike a bedbank evaluation
 * key this one covers the whole journey — search, rates, prebook, book,
 * cancel — and production is monetised by margin on bookings, not a fee.
 *
 * Two calls per search, both cached: /data/hotels for who exists there
 * (name, stars, review score, photos), then /hotels/rates for what they
 * cost on these dates.
 *
 * Env:
 *   LITEAPI_KEY   (sand_... or prod_...)
 */
import { hasAll } from '../env.mjs';
import { countNights } from './amadeus.mjs';

const HOST = 'https://api.liteapi.travel/v3.0';       // data + rates
const BOOK_HOST = 'https://book.liteapi.travel/v3.0'; // prebook, book, manage
const CACHE_TTL_MS = 10 * 60 * 1000;          // live rates move
const STATIC_TTL_MS = 6 * 60 * 60 * 1000;     // content and reviews barely do
const cache = new Map();

export function createLiteApi(env) {
  const key = env.LITEAPI_KEY;

  async function call(method, path, body, { host = HOST, noCache = false, ttl = CACHE_TTL_MS } = {}) {
    const cacheKey = `${method} ${host}${path} ${body ? JSON.stringify(body) : ''}`;
    if (!noCache) {
      const hit = cache.get(cacheKey);
      if (hit && Date.now() - hit.at < ttl) return hit.data;
    }

    const res = await fetch(`${host}${path}`, {
      method,
      headers: { 'X-API-Key': key, Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error?.description || data.error?.message || `LiteAPI ${res.status}`);
    if (!noCache) cache.set(cacheKey, { at: Date.now(), data });
    return data;
  }

  async function searchStays({ lat, lng, checkin, checkout, adults = 2, currency = 'USD', limit = 30 }) {
    if (lat == null || lng == null) return [];

    const content = await call('GET',
      `/data/hotels?latitude=${lat}&longitude=${lng}&distance=20000&limit=${Math.min(200, limit * 2)}`);
    const hotels = content.data || [];
    if (!hotels.length) return [];

    // Rates are a separate concern in LiteAPI; ask once for the whole page.
    let rateByHotel = new Map();
    try {
      const rates = await call('POST', '/hotels/rates', {
        hotelIds: hotels.slice(0, Math.min(200, limit * 2)).map((h) => h.id),
        checkin, checkout,
        occupancies: [{ adults }],
        currency,
        guestNationality: 'US',
      });
      rateByHotel = new Map((rates.data || []).map((r) => [r.hotelId, minRate(r)]));
    } catch { /* content without rates is still usable, like OSM */ }

    return hotels
      .map((h) => normaliseStay(h, rateByHotel.get(h.id), checkin, checkout))
      // Priced properties first, so the page leads with bookable rates.
      .sort((a, b) => (b.total != null) - (a.total != null))
      .slice(0, limit);
  }

  /**
   * Lock a rate before checkout. LiteAPI holds the price against the
   * returned prebookId (roughly 20 minutes) so what the traveller pays is
   * what the book call settles at.
   */
  async function prebook(offerId) {
    const res = await call('POST', '/rates/prebook', { offerId, usePaymentSdk: false }, { host: BOOK_HOST, noCache: true });
    const d = res.data || {};
    return {
      prebookId: d.prebookId,
      total: d.price != null ? Number(d.price) : null,
      currency: d.currency || 'USD',
      expiresAt: d.expiresAt || null,
    };
  }

  /**
   * The booking itself, paid from the LiteAPI wallet. Called ONLY after the
   * traveller's payment has settled. Returns the hotel's confirmation code.
   */
  async function book({ prebookId, holder, guests = [] }) {
    const res = await call('POST', '/rates/book', {
      prebookId,
      holder: { firstName: holder.firstName, lastName: holder.lastName, email: holder.email },
      payment: { method: 'WALLET' },
      guests: (guests.length ? guests : [holder]).map((g, i) => ({
        occupancyNumber: i + 1,
        firstName: g.firstName, lastName: g.lastName, email: g.email || holder.email,
      })),
    }, { host: BOOK_HOST, noCache: true });
    const d = res.data || {};
    return {
      bookingId: d.bookingId,
      status: d.status || 'CONFIRMED',
      hotelConfirmationCode: d.hotelConfirmationCode || null,
    };
  }

  /** One booking, as LiteAPI currently sees it. */
  async function getBooking(bookingId) {
    const res = await call('GET', `/bookings/${encodeURIComponent(bookingId)}`, null, { host: BOOK_HOST, noCache: true });
    const d = res.data || {};
    return {
      bookingId: d.bookingId || bookingId,
      status: d.status || 'UNKNOWN',
      hotelConfirmationCode: d.hotelConfirmationCode || null,
      total: d.price != null ? Number(d.price) : null,
      currency: d.currency || null,
    };
  }

  /** Real cancellation with the supplier; refund follows the rate's policy. */
  async function cancelBooking(bookingId) {
    const res = await call('PUT', `/bookings/${encodeURIComponent(bookingId)}`, null, { host: BOOK_HOST, noCache: true });
    const d = res.data || {};
    return {
      bookingId: d.bookingId || bookingId,
      status: d.status || 'CANCELLED',
      refundAmount: d.refundAmount != null ? Number(d.refundAmount) : null,
      currency: d.currency || null,
    };
  }

  /** Full hotel content: description, facilities, photo set. */
  async function hotelDetails(hotelId) {
    const res = await call('GET', `/data/hotel?hotelId=${encodeURIComponent(hotelId)}`, null, { ttl: STATIC_TTL_MS });
    const d = res.data || {};
    return {
      id: d.id || hotelId,
      name: d.name || null,
      description: (d.hotelDescription || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() || null,
      facilities: (d.hotelFacilities || []).slice(0, 30),
      photos: (d.hotelImages || []).map((i) => i.url || i.urlHd).filter(Boolean).slice(0, 12),
      stars: d.starRating != null ? Number(d.starRating) : null,
      address: d.address || null,
      checkin: d.checkinCheckoutTimes?.checkin || null,
      checkout: d.checkinCheckoutTimes?.checkout || null,
    };
  }

  /** Genuine guest reviews — the first supplier here that returns text. */
  async function hotelReviews(hotelId, limit = 8) {
    const res = await call('GET', `/data/reviews?hotelId=${encodeURIComponent(hotelId)}&limit=${limit}&timeout=4`, null, { ttl: STATIC_TTL_MS });
    return (res.data || []).map((r) => ({
      score: r.averageScore != null ? Number(r.averageScore) : null,
      author: r.name || 'Guest',
      country: r.country || null,
      date: r.date || null,
      headline: r.headline || null,
      pros: r.pros || null,
      cons: r.cons || null,
    })).filter((r) => r.pros || r.cons || r.headline);
  }

  return {
    key: 'liteapi',
    label: 'LiteAPI',
    configured: hasAll(env, 'LITEAPI_KEY'),
    note: key?.startsWith('sand') ? 'Sandbox keys — test inventory, free' : null,
    supports: { stays: true },
    hasPricing: true,
    netRates: true,               // wholesale net — platform margin applies
    searchStays,
    prebook,
    book,
    roomsOf,
    getBooking,
    cancelBooking,
    hotelDetails,
    hotelReviews,
  };
}

/** Every bookable room, with its own photos. Rooms without an image keep
    an empty list rather than borrowing the hotel's, so the interface can be
    honest about which pictures are of the room you are actually buying. */
export function roomsOf(hotelRates) {
  const out = [];
  for (const rt of hotelRates.roomTypes || []) {
    const rate = (rt.rates || [])[0];
    const t = rate?.retailRate?.total?.[0];
    out.push({
      id: rt.offerId || rate?.offerId || null,
      name: rate?.name || rt.roomTypeName || 'Room',
      photos: (rt.photos || rt.images || [])
        .map((p) => p.url || p.urlHd || p)
        .filter((u) => typeof u === 'string')
        .slice(0, 6),
      maxOccupancy: rt.maxOccupancy ?? null,
      board: rate?.boardName || null,
      refundable: rate?.cancellationPolicies?.refundableTag !== 'NRFN',
      total: t?.amount != null ? Number(t.amount) : null,
      currency: t?.currency || 'USD',
      offerId: rate?.offerId || rt.offerId || null,
    });
  }
  return out;
}

/** Cheapest total across a hotel's room types. */
export function minRate(hotelRates) {
  let best = null;
  for (const rt of hotelRates.roomTypes || []) {
    for (const rate of rt.rates || []) {
      const t = rate.retailRate?.total?.[0];
      if (t?.amount != null && (best == null || t.amount < best.amount)) {
        best = {
          amount: t.amount, currency: t.currency, board: rate.boardName || null,
          refundable: rate.cancellationPolicies?.refundableTag !== 'NRFN',
          offerId: rate.offerId || null,       // the id prebook needs
        };
      }
    }
  }
  return best;
}

/** LiteAPI content row (+ optional rate) -> the app's neutral stay shape. */
export function normaliseStay(h, rate, checkin, checkout) {
  const nights = countNights(checkin, checkout);
  const total = rate ? Number(rate.amount) : null;
  return {
    id: `liteapi:${h.id}`,
    source: 'liteapi',
    name: h.name || 'Hotel',
    lat: h.latitude != null ? Number(h.latitude) : null,
    lng: h.longitude != null ? Number(h.longitude) : null,
    area: h.city || '',
    address: h.address || null,
    stars: h.stars != null ? Number(h.stars) : null,
    score: h.rating != null ? Number(h.rating) : null,
    reviews: h.reviewCount != null ? Number(h.reviewCount) : null,
    /* Every image the supplier gives us for THIS property, best first. */
    photos: [h.main_photo, ...(h.hotelImages || []).map((i) => i.urlHd || i.url), ...(h.thumbnail ? [h.thumbnail] : [])]
      .filter((u) => typeof u === 'string' && u)
      .filter((u, i, a) => a.indexOf(u) === i)
      .slice(0, 8),
    total,
    nightly: total != null && nights ? Math.round(total / nights) : total,
    nights,
    currency: rate?.currency || 'USD',
    board: rate?.board || null,
    refundable: rate ? rate.refundable : null,
    offerId: rate?.offerId || null,            // hands checkout its prebook id
    checkin, checkout,
  };
}
