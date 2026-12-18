/**
 * osm.mjs — OpenStreetMap / Overpass adapter.
 *
 * The only supplier here that needs no credentials at all, and the only one
 * with genuinely global coverage: real hotel names, coordinates, star ratings
 * and amenity tags for essentially any city on earth.
 *
 * What it does NOT have is price or availability — OSM is a map, not a booking
 * channel. Results are returned with `total: null`, and the client marks those
 * prices as indicative rather than passing them off as real rates.
 *
 * Overpass is a free, donation-funded service. We are a guest on it, so:
 *   - results are cached in memory (default 6h)
 *   - a descriptive User-Agent is sent, per their usage policy
 *   - one request per search, never per property
   - result count capped: the public endpoint returns 502 on heavier queries,
     so ~600 per city is the reliable ceiling on free infrastructure
 */
import { titleise } from './amadeus.mjs';

const ENDPOINTS = [
  // Global instances only — regional mirrors (osm.ch, osm.jp) answer fast
  // but hold one country's data, which reads as "no hotels in London".
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const cache = new Map();

export function createOsm(env) {
  const ttl = Number(env.OSM_CACHE_TTL_MS) || CACHE_TTL_MS;
  const userAgent = env.OSM_USER_AGENT || 'TripByTor/1.0 (travel platform; contact: operator)';

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /**
   * Mirrors fail independently — one 500s under load while another answers in
   * two seconds, and a third simply hangs. Sweeping them one at a time let a
   * hanging mirror spend the whole search budget, so instead every mirror is
   * raced in parallel: first good answer wins, the losers are aborted.
   */
  async function overpass(query) {
    let lastErr;
    for (let attempt = 0; attempt < 2; attempt++) {
      const controllers = ENDPOINTS.map(() => new AbortController());
      const tries = ENDPOINTS.map((url, i) => (async () => {
        const timer = setTimeout(() => controllers[i].abort(), 12000);
        try {
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': userAgent },
            body: new URLSearchParams({ data: query }),
            signal: controllers[i].signal,
          });
          if (!res.ok) throw new Error(`Overpass ${res.status}`);
          return await res.json();
        } finally {
          clearTimeout(timer);
        }
      })());
      try {
        const body = await Promise.any(tries);
        controllers.forEach((c) => c.abort());
        return body;
      } catch (err) {
        lastErr = err.errors?.[0] || err;
      }
      if (attempt === 0) await sleep(700);
    }
    throw new Error(`Overpass unavailable: ${lastErr?.message || 'unknown'}`);
  }

  /**
   * Real lodging around a point. `radius` is metres.
   * Accepts hotels, guest houses, hostels and apartments so smaller cities
   * still return a useful list.
   */
  async function searchStays({ lat, lng, radius = 12000, limit = 600, cityName = '' }) {
    if (typeof lat !== 'number' || typeof lng !== 'number') {
      throw new Error('OpenStreetMap search needs coordinates for the destination.');
    }

    const key = `${lat.toFixed(3)},${lng.toFixed(3)},${radius}`;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < ttl) return hit.rows.slice(0, limit);

    const q = `[out:json][timeout:25];
(
  node["tourism"~"^(hotel|guest_house|hostel|apartment)$"]["name"](around:${radius},${lat},${lng});
  way["tourism"~"^(hotel|guest_house|hostel|apartment)$"]["name"](around:${radius},${lat},${lng});
);
out center ${Math.min(1200, Math.max(300, limit * 2))};`;

    let body;
    try {
      body = await overpass(q);
    } catch (err) {
      // Overpass throttles hard under load. A stale answer for a city we
      // have seen before beats losing the whole live page to a 502.
      if (hit) return hit.rows.slice(0, limit);
      throw err;
    }
    const seen = new Set();
    const rows = (body.elements || [])
      .map((el) => normaliseStay(el, cityName))
      .filter((r) => {
        if (!r.name) return false;
        // OSM often holds a node and a way for the same building, plus
        // near-duplicates of large complexes. Keep one of each.
        const k = `${r.name.toLowerCase().trim()}|${(r.lat ?? 0).toFixed(3)},${(r.lng ?? 0).toFixed(3)}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      // Proper hotels first, then the best-tagged entries.
      .sort((a, b) => tagScore(b) - tagScore(a));

    cache.set(key, { at: Date.now(), rows });
    return rows.slice(0, limit);
  }

  return {
    key: 'osm',
    label: 'OpenStreetMap',
    configured: true,          // no credentials required
    supports: { stays: true, flights: false },
    hasPricing: false,
    note: 'Real names and locations worldwide, no key required. OSM holds no prices, so rates are indicative.',
    searchStays,
  };
}

const KIND_WEIGHT = { hotel: 12, guest_house: 5, hostel: 4, apartment: 0 };

const tagScore = (r) =>
  (KIND_WEIGHT[r.kind] ?? 0)
  + (r.stars ? 4 : 0)
  + Math.min(4, r.amenities.length)
  + (r.website ? 2 : 0)
  + (r.address ? 2 : 0)
  + (r.phone ? 1 : 0);

/** An Overpass element -> the app's neutral stay shape (without price). */
export function normaliseStay(el, cityName = '') {
  const t = el.tags || {};
  const lat = el.lat ?? el.center?.lat ?? null;
  const lng = el.lon ?? el.center?.lon ?? null;

  const street = [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' ');
  const address = [street, t['addr:city'] || cityName].filter(Boolean).join(', ');

  const stars = /^[1-5]$/.test(String(t.stars || '').trim()) ? Number(t.stars) : null;

  return {
    // No slash: this id travels inside the /hotel/:id route path.
    id: `osm:${el.type}:${el.id}`,
    source: 'osm',
    name: t.name,
    lat, lng,
    area: titleise(t['addr:city'] || t['addr:suburb'] || cityName || ''),
    address: address || null,
    website: t.website || t['contact:website'] || null,
    phone: t.phone || t['contact:phone'] || null,
    kind: t.tourism || 'hotel',
    stars,
    score: null,               // OSM has no guest ratings
    reviews: null,
    amenities: amenitiesFrom(t),
    // OSM is a map, not a rate provider.
    currency: null,
    total: null,
    nightly: null,
    nights: 0,
    priceEstimated: true,
    roomName: null,
    refundable: null,
    description: t.description || null,
  };
}

function amenitiesFrom(t) {
  const out = new Set();
  const yes = (v) => v && v !== 'no';
  if (yes(t.internet_access) || yes(t['internet_access:ssid']) || t.wifi === 'yes') out.add('wifi');
  if (yes(t.swimming_pool) || t.leisure === 'swimming_pool') out.add('pool');
  if (yes(t.parking) || yes(t['service:parking'])) out.add('parking');
  if (yes(t.breakfast)) out.add('breakfast');
  if (yes(t.fitness_centre) || yes(t.gym)) out.add('gym');
  if (yes(t.air_conditioning)) out.add('ac');
  if (t.dog === 'yes' || t.pets === 'yes') out.add('pet');
  if (yes(t.spa)) out.add('spa');
  if (yes(t.restaurant) || t.amenity === 'restaurant') out.add('restaurant');
  if (yes(t.bar)) out.add('bar');
  if (yes(t.kitchen) || t.tourism === 'apartment') out.add('kitchen');
  if (yes(t.laundry_service)) out.add('laundry');
  if (t.wheelchair === 'yes') out.add('accessible');
  if (t.smoking === 'no') out.add('smokefree');
  if (yes(t.elevator)) out.add('elevator');
  return [...out];
}
