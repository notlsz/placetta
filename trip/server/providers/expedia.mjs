/**
 * expedia.mjs — Expedia Partner Solutions (EPS) Rapid adapter.
 *
 * DORMANT BY DESIGN. EPS Rapid is partner-only: it needs a signed commercial
 * agreement with Expedia Group, after which you receive an API key and a
 * shared secret. There is no self-serve signup, so this adapter reports
 * `configured: false` and is skipped until the credentials exist.
 *
 * Auth is a per-request signature: SHA-512 of (apiKey + sharedSecret + unixSeconds),
 * sent as `Authorization: EAN APIKey=...,Signature=...,timestamp=...`.
 *
 * Env:
 *   EXPEDIA_API_KEY
 *   EXPEDIA_SHARED_SECRET
 *   EXPEDIA_BASE=https://api.ean.com/v3        (test: https://test.ean.com/v3)
 */
import crypto from 'node:crypto';
import { hasAll } from '../env.mjs';
import { titleise, countNights } from './amadeus.mjs';

export function createExpedia(env) {
  const apiKey = env.EXPEDIA_API_KEY;
  const secret = env.EXPEDIA_SHARED_SECRET;
  const base = env.EXPEDIA_BASE || 'https://api.ean.com/v3';

  function authHeader() {
    const ts = Math.floor(Date.now() / 1000);
    const signature = crypto.createHash('sha512').update(`${apiKey}${secret}${ts}`).digest('hex');
    return `EAN APIKey=${apiKey},Signature=${signature},timestamp=${ts}`;
  }

  async function get(pathname, params, { customerIp = '127.0.0.1' } = {}) {
    const url = new URL(base + pathname);
    Object.entries(params || {}).forEach(([k, v]) => {
      if (v === undefined || v === null || v === '') return;
      // Rapid repeats keys rather than using comma lists (e.g. property_id).
      if (Array.isArray(v)) v.forEach((x) => url.searchParams.append(k, String(x)));
      else url.searchParams.set(k, String(v));
    });

    const res = await fetch(url, {
      headers: {
        Authorization: authHeader(),
        Accept: 'application/json',
        'Accept-Encoding': 'gzip',
        'Customer-Ip': customerIp,
        'User-Agent': 'TripByTor/1.0',
      },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`EPS ${pathname} ${res.status}: ${body.message || body.error || 'request failed'}`);
    return body;
  }

  /**
   * Rapid splits price and content across two calls: availability returns
   * bookable rates, content returns names, images and amenities.
   */
  async function searchStays({ regionId, checkin, checkout, adults = 2, rooms = 1, currency = 'USD', limit = 30 }) {
    const availability = await get('/properties/availability', {
      checkin, checkout,
      currency,
      country_code: 'US',
      language: 'en-US',
      occupancy: Array.from({ length: rooms }, () => String(adults)),
      region_id: regionId,
      rate_plan_count: 1,
      sales_channel: 'website',
      sales_environment: 'hotel_only',
      include: 'all',
      limit,
    });

    const list = Array.isArray(availability) ? availability : (availability.properties || []);
    if (!list.length) return [];

    const ids = list.map((p) => p.property_id).filter(Boolean);
    let content = {};
    try {
      content = await get('/properties/content', {
        property_id: ids, language: 'en-US', supply_source: 'expedia',
      });
    } catch { /* price without content is still usable */ }

    return list.map((p) => normaliseStay(p, content[p.property_id] || {}, currency, checkin, checkout));
  }

  return {
    key: 'expedia',
    label: 'Expedia Partner Solutions (Rapid)',
    configured: hasAll(env, 'EXPEDIA_API_KEY', 'EXPEDIA_SHARED_SECRET'),
    supports: { stays: true, flights: false },
    note: 'Requires a signed EPS partner agreement; no self-serve signup.',
    searchStays,
  };
}

/** EPS availability + content -> the app's neutral stay shape. */
export function normaliseStay(prop, content, currency, checkin, checkout) {
  const rate = prop.rooms?.[0]?.rates?.[0];
  const totals = rate?.occupancy_pricing
    ? Object.values(rate.occupancy_pricing)[0]?.totals
    : null;
  const total = Number(totals?.inclusive?.request_currency?.value ?? totals?.inclusive?.billable_currency?.value ?? 0);
  const nights = countNights(checkin, checkout);

  return {
    id: `expedia:${prop.property_id}`,
    source: 'expedia',
    name: titleise(content.name || prop.property_id),
    lat: content.location?.coordinates?.latitude ?? null,
    lng: content.location?.coordinates?.longitude ?? null,
    area: titleise(content.address?.city || ''),
    stars: content.ratings?.property?.rating ? Number(content.ratings.property.rating) : null,
    score: content.ratings?.guest?.overall ? Number(content.ratings.guest.overall) : null,
    reviews: content.ratings?.guest?.count ? Number(content.ratings.guest.count) : null,
    amenities: Object.values(content.amenities || {}).map((a) => mapEpsAmenity(a.name)).filter(Boolean),
    images: (content.images || []).map((i) => i.links?.['350px']?.href).filter(Boolean).slice(0, 6),
    currency,
    total,
    nightly: nights ? Math.round(total / nights) : Math.round(total),
    nights,
    roomName: titleise(prop.rooms?.[0]?.room_name || ''),
    refundable: rate?.refundable ?? null,
    description: content.descriptions?.amenities || content.descriptions?.location || null,
  };
}

const EPS_AMENITY = {
  pool: 'pool', 'outdoor pool': 'pool', 'indoor pool': 'pool',
  'free wifi': 'wifi', 'wifi': 'wifi', 'internet access': 'wifi',
  'free parking': 'parking', parking: 'paidpark',
  'free breakfast': 'breakfast', breakfast: 'breakfast',
  'fitness facilities': 'gym', gym: 'gym',
  'air conditioning': 'ac', 'pet friendly': 'pet', 'pets allowed': 'pet',
  spa: 'spa', restaurant: 'restaurant', bar: 'bar', kitchen: 'kitchen',
  laundry: 'laundry', elevator: 'elevator', 'airport shuttle': 'shuttle',
  'business center': 'business', 'room service': 'service', 'hot tub': 'hottub',
  'smoke-free property': 'smokefree', 'beach access': 'beach',
};
const mapEpsAmenity = (n) => EPS_AMENITY[String(n || '').toLowerCase()] || null;
