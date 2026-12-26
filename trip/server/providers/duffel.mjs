/**
 * duffel.mjs — Duffel adapter (flights; Duffel also sells Stays on the same key).
 *
 * Since Amadeus closed its Self-Service tier (July 17, 2026), Duffel is the
 * supplier you can activate yourself: sign up at https://app.duffel.com/join,
 * create a test token, and searches work immediately against the Duffel
 * Airways sandbox. Live mode needs only a payment method, not accreditation.
 *
 * Env:
 *   DUFFEL_API_KEY        (duffel_test_... or duffel_live_...)
 */
import { hasAll } from '../env.mjs';
import { isoDurationToMinutes, countNights } from './amadeus.mjs';

const HOST = 'https://api.duffel.com';

export function createDuffel(env) {
  const key = env.DUFFEL_API_KEY;

  async function get(path) {
    const res = await fetch(`${HOST}${path}`, {
      headers: { Authorization: `Bearer ${key}`, 'Duffel-Version': 'v2', Accept: 'application/json' },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.errors?.[0]?.message || `Duffel ${res.status}`);
    return body.data;
  }

  async function post(path, data) {
    const res = await fetch(`${HOST}${path}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Duffel-Version': 'v2',
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ data }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = body.errors?.[0]?.message || `Duffel ${res.status}`;
      throw new Error(msg);
    }
    return body.data;
  }

  async function searchFlights({ from, to, depart, returnDate, adults = 1, children = 0, cabin = 'economy', limit = 20 }) {
    const slices = [{ origin: from, destination: to, departure_date: depart }];
    if (returnDate) slices.push({ origin: to, destination: from, departure_date: returnDate });
    const req = await post('/air/offer_requests?return_offers=true&supplier_timeout=15000', {
      slices,
      passengers: [
        ...Array.from({ length: adults }, () => ({ type: 'adult' })),
        ...Array.from({ length: children }, () => ({ age: 8 })),
      ],
      cabin_class: CABIN[cabin] || 'economy',
      max_connections: 2,
    });
    return (req.offers || []).slice(0, limit).map(normaliseOffer);
  }

  /* Stays rides on the same token: one search call returns rated, priced,
     photographed properties. Test tokens see Duffel's hotel sandbox. */
  async function searchStays({ lat, lng, checkin, checkout, adults = 2, rooms = 1, limit = 30 }) {
    if (lat == null || lng == null) return [];
    const res = await post('/stays/search', {
      rooms,
      location: { radius: 20, geographic_coordinates: { latitude: lat, longitude: lng } },
      check_in_date: checkin,
      check_out_date: checkout,
      guests: Array.from({ length: adults }, () => ({ type: 'adult' })),
    });
    return (res.results || []).slice(0, limit).map((r) => normaliseStayResult(r, checkin, checkout));
  }

  /**
   * Offers go stale in about 20 minutes. Refresh one just before checkout
   * so the traveller confirms today's price, not the price at search time —
   * and so we have the offer's passenger ids, which the order call needs.
   */
  async function getOffer(offerId) {
    const offer = await get(`/air/offers/${offerId}`);
    const norm = normaliseOffer(offer);
    norm.passengers = (offer.passengers || []).map((p) => ({ id: p.id, type: p.type || (p.age != null && p.age < 12 ? 'child' : 'adult'), age: p.age ?? null }));
    norm.expiresAt = offer.expires_at || null;
    return norm;
  }

  /**
   * The booking itself. Called ONLY after payment has settled: the traveller
   * has already been charged our sell price, and the order is paid from the
   * Duffel balance at the offer's own total. Returns the airline PNR.
   */
  async function createOrder({ offerId, currency, amount, passengers }) {
    const order = await post('/air/orders', {
      type: 'instant',
      selected_offers: [offerId],
      payments: [{ type: 'balance', currency, amount: String(amount) }],
      passengers: passengers.map((p) => ({
        id: p.id,
        title: p.title || 'mr',
        gender: (p.gender || 'm')[0],
        given_name: p.givenName,
        family_name: p.familyName,
        born_on: p.bornOn,
        email: p.email,
        phone_number: p.phone,
        ...(p.infantPassengerId ? { infant_passenger_id: p.infantPassengerId } : {}),
      })),
    });
    return {
      orderId: order.id,
      bookingReference: order.booking_reference || null,
      documents: (order.documents || []).map((d) => d.unique_identifier),
      liveMode: order.live_mode === true,
    };
  }

  return {
    key: 'duffel',
    label: 'Duffel',
    configured: hasAll(env, 'DUFFEL_API_KEY'),
    note: key?.includes('test') ? 'Test mode — Duffel Airways sandbox inventory' : null,
    supports: { flights: true, stays: true },
    hasPricing: true,
    searchFlights,
    searchStays,
    getOffer,
    createOrder,
  };
}

const CABIN = { economy: 'economy', premium: 'premium_economy', business: 'business', first: 'first' };

/** Duffel Stays result -> the app's neutral stay shape. */
export function normaliseStayResult(r, checkin, checkout) {
  const a = r.accommodation || {};
  const geo = a.location?.geographic_coordinates || {};
  const nights = countNights(checkin, checkout);
  const total = r.cheapest_rate_total_amount != null ? Number(r.cheapest_rate_total_amount) : null;
  return {
    id: `duffel:${a.id || r.id}`,
    source: 'duffel',
    name: a.name || 'Hotel',
    lat: geo.latitude != null ? Number(geo.latitude) : null,
    lng: geo.longitude != null ? Number(geo.longitude) : null,
    area: a.location?.address?.city_name || '',
    address: a.location?.address?.line_one || null,
    stars: a.rating != null ? Number(a.rating) : null,
    score: a.review_score != null ? Number(a.review_score) : null,
    reviews: null,
    photos: (a.photos || []).slice(0, 6).map((p) => p.url),
    total,
    nightly: total != null && nights ? Math.round(total / nights) : total,
    nights,
    currency: r.cheapest_rate_currency || 'USD',
    checkin, checkout,
  };
}

/** Duffel offer -> the app's neutral flight shape (same as the Amadeus one). */
export function normaliseOffer(offer) {
  const slices = (offer.slices || []).map((sl) => {
    const segments = (sl.segments || []).map((seg) => ({
      from: seg.origin?.iata_code,
      to: seg.destination?.iata_code,
      dep: seg.departing_at,
      arr: seg.arriving_at,
      durationMin: isoDurationToMinutes(seg.duration),
      carrier: seg.marketing_carrier?.iata_code || '',
      carrierName: seg.marketing_carrier?.name || seg.operating_carrier?.name || '',
      flightNo: `${seg.marketing_carrier?.iata_code || ''}${seg.marketing_carrier_flight_number || ''}`,
      aircraft: seg.aircraft?.name || null,
    }));
    const first = segments[0] || {};
    const last = segments[segments.length - 1] || {};
    return {
      from: first.from, to: last.to,
      dep: first.dep, arr: last.arr,
      durationMin: isoDurationToMinutes(sl.duration) || segments.reduce((s, x) => s + x.durationMin, 0),
      stops: Math.max(0, segments.length - 1),
      segments,
    };
  });

  const bags = (offer.passengers?.[0]?.baggages || []).find((b) => b.type === 'checked');
  return {
    id: `duffel:${offer.id}`,
    offerId: offer.id,
    source: 'duffel',
    price: Number(offer.total_amount || 0),
    currency: offer.total_currency || 'USD',
    seats: null,
    cabin: (offer.cabin_class || 'economy').toLowerCase(),
    checkedBags: bags?.quantity ?? 0,
    oneWay: slices.length === 1,
    slices,
  };
}
