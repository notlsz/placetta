/**
 * rakuten.mjs — Rakuten Travel adapter (Japan hotels, real prices, instant).
 *
 * The verified regional win from the supply research: create any free Rakuten
 * account, register an app at webservice.rakuten.co.jp, and the applicationId
 * works immediately — no review. Rakuten Travel is Japan's biggest domestic
 * OTA, so this is deep Japanese inventory (ryokan included) with real JPY
 * rates the global bedbanks are thin on.
 *
 * Japan-only by nature: the adapter answers only for coordinates inside
 * Japan's bounding box and returns [] elsewhere, so in the fan-out it simply
 * stays quiet for Paris and shines for Tokyo.
 *
 * Env:
 *   RAKUTEN_APP_ID
 */
import { hasAll } from '../env.mjs';

const HOST = 'https://app.rakuten.co.jp/services/api/Travel/VacantHotelSearch/20170426';
const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map();

const inJapan = (lat, lng) => lat >= 24 && lat <= 46 && lng >= 122 && lng <= 154;

export function createRakuten(env) {
  const appId = env.RAKUTEN_APP_ID;

  async function vacantSearch(params) {
    const url = `${HOST}?${new URLSearchParams({ applicationId: appId, format: 'json', datumType: '1', ...params })}`;
    const hit = cache.get(url);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.data;
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error_description || data.error || `Rakuten ${res.status}`);
    cache.set(url, { at: Date.now(), data });
    return data;
  }

  async function searchStays({ lat, lng, checkin, checkout, adults = 2, rooms = 1, limit = 30 }) {
    if (lat == null || lng == null || !inJapan(lat, lng)) return [];
    const data = await vacantSearch({
      latitude: String(lat),
      longitude: String(lng),
      searchRadius: '3',                       // km; 3.0 is the API's maximum
      checkinDate: checkin,
      checkoutDate: checkout,
      adultNum: String(adults),
      roomNum: String(rooms),
      hits: String(Math.min(30, limit)),       // API caps a page at 30
      responseType: 'small',
    });
    return (data.hotels || [])
      .map((h) => normaliseStay(h, checkin, checkout))
      .filter(Boolean)
      .slice(0, limit);
  }

  return {
    key: 'rakuten',
    label: 'Rakuten Travel',
    configured: hasAll(env, 'RAKUTEN_APP_ID'),
    note: 'Japan inventory only — silent for searches elsewhere',
    supports: { stays: true },
    hasPricing: true,
    searchStays,
  };
}

/**
 * Rakuten nests each hotel as an ARRAY of part-objects:
 * [{hotelBasicInfo: {...}}, {roomInfo: [...]}, ...] — the basic info block
 * carries everything the card needs.
 */
export function normaliseStay(entry, checkin, checkout) {
  const parts = entry?.hotel;
  const basic = Array.isArray(parts) ? parts.find((p) => p.hotelBasicInfo)?.hotelBasicInfo : null;
  if (!basic || !basic.hotelName) return null;

  const nights = Math.max(1, Math.round((Date.parse(checkout) - Date.parse(checkin)) / 86400000) || 1);
  // hotelMinCharge is the cheapest available plan's charge per night.
  const nightly = basic.hotelMinCharge != null ? Number(basic.hotelMinCharge) : null;

  return {
    id: `rakuten:${basic.hotelNo}`,
    source: 'rakuten',
    name: basic.hotelName,
    lat: basic.latitude != null ? Number(basic.latitude) : null,
    lng: basic.longitude != null ? Number(basic.longitude) : null,
    area: basic.address1 || '',
    address: [basic.address1, basic.address2].filter(Boolean).join('') || null,
    stars: null,                               // Rakuten rates by guest review, not stars
    score: basic.reviewAverage != null ? Math.round(Number(basic.reviewAverage) * 2 * 10) / 10 : null,  // 5-scale -> 10-scale
    reviews: basic.reviewCount != null ? Number(basic.reviewCount) : null,
    photos: basic.hotelImageUrl ? [basic.hotelImageUrl] : [],
    total: nightly != null ? nightly * nights : null,
    nightly,
    nights,
    currency: 'JPY',
    website: basic.hotelInformationUrl || null,
    phone: basic.telephoneNo || null,
    checkin, checkout,
  };
}
