/**
 * xotelo.mjs — real, same-day OTA prices with no key at all.
 *
 * Xotelo (data.xotelo.com) serves TripAdvisor-derived rate data: what
 * Booking.com, Expedia, Agoda and Trip.com are charging for a hotel TODAY.
 * Verified live from this machine — no signup, no token. It cannot search
 * by city name, only by TripAdvisor location key, so the big cities are
 * mapped here and a property is found by fuzzy name match against the
 * city's TripAdvisor list.
 *
 * This is the "is our price honest?" layer: the property page shows the
 * live prices other sites charge, next to ours. Donation-run community
 * service, so responses are cached hard and requests kept minimal.
 */
import { nameSimilar } from '../bestrate.mjs';

const HOST = 'https://data.xotelo.com/api';
const LIST_TTL_MS = 6 * 60 * 60 * 1000;      // city hotel lists barely change
const RATES_TTL_MS = 30 * 60 * 1000;         // prices do
const cache = new Map();

/** Our destination ids -> TripAdvisor geo keys, big cities only. */
export const TA_LOCATIONS = {
  'new-york': 'g60763', 'los-angeles': 'g32655', 'san-francisco': 'g60713',
  'chicago': 'g35805', 'las-vegas': 'g45963', 'miami': 'g34438',
  'orlando': 'g34515', 'boston': 'g60745', 'washington-dc': 'g28970',
  'seattle': 'g60878', 'new-orleans': 'g60864', 'nashville': 'g55229',
  'austin': 'g30196', 'dallas': 'g55711', 'houston': 'g56003',
  'san-diego': 'g60750', 'denver': 'g33388', 'phoenix': 'g31310',
  'honolulu': 'g60982', 'portland': 'g52024', 'san-antonio': 'g60956',
  'toronto': 'g155019', 'vancouver': 'g154943', 'cancun': 'g150807',
  'mexico-city': 'g150800',
  'london': 'g186338', 'edinburgh': 'g186525', 'paris': 'g187147',
  'nice': 'g187234', 'rome': 'g187791', 'venice': 'g187870',
  'barcelona': 'g187497', 'madrid': 'g187514', 'lisbon': 'g189158',
  'amsterdam': 'g188590', 'zurich': 'g188113',
  'tokyo': 'g298184', 'kyoto': 'g298564', 'seoul': 'g294197',
  'bangkok': 'g293916', 'singapore': 'g294265', 'hong-kong': 'g294217',
  'dubai': 'g295424', 'istanbul': 'g293974', 'sydney': 'g255060',
};

async function get(path, params, ttl) {
  const url = `${HOST}${path}?${new URLSearchParams(params)}`;
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < ttl) return hit.data;
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) throw new Error(data.error?.message || data.error || `Xotelo ${res.status}`);
  cache.set(url, { at: Date.now(), data });
  return data;
}

export function createXotelo() {
  /** TripAdvisor's hotel list for a mapped city, cached long. */
  async function cityHotels(destId) {
    const loc = TA_LOCATIONS[destId];
    if (!loc) return null;
    const data = await get('/list', { location_key: loc, offset: 0, limit: 100, sort: 'best_value' }, LIST_TTL_MS);
    return (data.result?.list || []).map((h) => ({ key: h.key, name: h.name }));
  }

  /**
   * Live prices across booking sites for one hotel, matched by name.
   * Returns null when the city is unmapped or no listing matches — honest
   * absence beats a wrong hotel's prices.
   */
  async function compareRates({ destId, name, checkin, checkout, adults = 2 }) {
    const hotels = await cityHotels(destId);
    if (!hotels || !name) return null;
    const match = hotels.find((h) => nameSimilar(h.name, name));
    if (!match) return null;

    const data = await get('/rates', {
      hotel_key: match.key, chk_in: checkin, chk_out: checkout, adults,
    }, RATES_TTL_MS);
    const r = data.result || {};
    const rates = (r.rates || [])
      .filter((x) => x.rate != null)
      .map((x) => ({ ota: x.name || x.code, code: x.code || '', price: Number(x.rate) }))
      .sort((a, b) => a.price - b.price);
    if (!rates.length) return null;
    return {
      matchedName: match.name,
      currency: r.currency || 'USD',
      checkin, checkout,
      rates,
      source: 'xotelo',
    };
  }

  return { key: 'xotelo', label: 'Xotelo (TripAdvisor)', configured: true, compareRates, cityHotels };
}
