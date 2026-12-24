/**
 * hotelbeds.mjs — Hotelbeds APItude adapter (hotels with live bookable rates).
 *
 * The other supplier you can activate yourself today: registering at
 * https://developer.hotelbeds.com issues an evaluation key instantly, no
 * application review. The sandbox serves real inventory with real prices,
 * capped at 50 requests/day — enough to develop against, and the cap is why
 * this adapter spends exactly one availability call per search and caches it.
 *
 * Env:
 *   HOTELBEDS_API_KEY
 *   HOTELBEDS_SECRET
 *   HOTELBEDS_LIVE=1   (optional; use the production host)
 */
import crypto from 'node:crypto';
import { hasAll } from '../env.mjs';
import { titleise, countNights } from './amadeus.mjs';

const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map();

export function createHotelbeds(env) {
  const apiKey = env.HOTELBEDS_API_KEY;
  const secret = env.HOTELBEDS_SECRET;
  const host = env.HOTELBEDS_LIVE === '1'
    ? 'https://api.hotelbeds.com'
    : 'https://api.test.hotelbeds.com';

  /* APItude signs every request: SHA-256 hex of key + secret + unix seconds. */
  function headers() {
    const ts = Math.floor(Date.now() / 1000);
    return {
      'Api-key': apiKey,
      'X-Signature': crypto.createHash('sha256').update(`${apiKey}${secret}${ts}`).digest('hex'),
      Accept: 'application/json',
      'Content-Type': 'application/json',
    };
  }

  async function availability(body) {
    const cacheKey = JSON.stringify(body);
    const hit = cache.get(cacheKey);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.data;

    const res = await fetch(`${host}/hotel-api/1.0/hotels`, {
      method: 'POST', headers: headers(), body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error?.message || data.message || `Hotelbeds ${res.status}`);
    }
    cache.set(cacheKey, { at: Date.now(), data });
    return data;
  }

  async function searchStays({ lat, lng, checkin, checkout, adults = 2, rooms = 1, limit = 30 }) {
    if (lat == null || lng == null) return [];
    const data = await availability({
      stay: { checkIn: checkin, checkOut: checkout },
      occupancies: [{ rooms, adults, children: 0 }],
      geolocation: { latitude: lat, longitude: lng, radius: 20, unit: 'km' },
    });
    return (data.hotels?.hotels || []).slice(0, limit).map((h) => normaliseStay(h, checkin, checkout));
  }

  return {
    key: 'hotelbeds',
    label: 'Hotelbeds APItude',
    configured: hasAll(env, 'HOTELBEDS_API_KEY', 'HOTELBEDS_SECRET'),
    note: env.HOTELBEDS_LIVE === '1' ? null : 'Evaluation key — sandbox inventory, 50 requests/day',
    supports: { stays: true },
    hasPricing: true,
    netRates: true,               // wholesale net — platform margin applies
    searchStays,
  };
}

/** Availability row -> the app's neutral stay shape. Availability alone has
    name, category, coordinates and a minimum rate; no guest reviews, which is
    honest — Hotelbeds is a bedbank, not a review site. */
export function normaliseStay(h, checkin, checkout) {
  const stars = Number(String(h.categoryCode || h.categoryName || '').match(/\d/)?.[0]) || null;
  const nights = countNights(checkin, checkout);
  const total = h.minRate != null ? Number(h.minRate) : null;
  return {
    id: `hotelbeds:${h.code}`,
    source: 'hotelbeds',
    name: titleise(h.name || `Hotel ${h.code}`),
    lat: Number(h.latitude),               // strings in the availability response
    lng: Number(h.longitude),
    area: titleise(h.zoneName || h.destinationName || ''),
    address: null,
    stars,
    score: null,
    reviews: null,
    total,
    nightly: total != null && nights ? Math.round(total / nights) : total,
    nights,
    currency: h.currency || 'EUR',
    checkin, checkout,
    roomName: titleise(h.rooms?.[0]?.name || ''),
    refundable: (h.rooms?.[0]?.rates || []).some((r) => r.rateClass !== 'NRF'),
    board: h.rooms?.[0]?.rates?.[0]?.boardName ? titleise(h.rooms[0].rates[0].boardName) : null,
  };
}
