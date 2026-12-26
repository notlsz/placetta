/**
 * travelpayouts.mjs — Travelpayouts / Aviasales data adapter (flight prices).
 *
 * Instant affiliate signup at https://www.travelpayouts.com — the token is on
 * the dashboard immediately, free. This is PRICE DATA, not booking: cached
 * real fares found by Aviasales users, with airline and transfer count.
 * It plays the same role for flights that OpenStreetMap plays for hotels —
 * real numbers with no key ceremony — and books by affiliate redirect.
 *
 * Env:
 *   TRAVELPAYOUTS_TOKEN
 */
import { hasAll } from '../env.mjs';

const HOST = 'https://api.travelpayouts.com';
const CACHE_TTL_MS = 30 * 60 * 1000;   // cached fares change slowly
const cache = new Map();

export function createTravelpayouts(env) {
  const token = env.TRAVELPAYOUTS_TOKEN;

  async function get(path, params) {
    const url = `${HOST}${path}?${new URLSearchParams({ ...params, token })}`;
    const hit = cache.get(url);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.data;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === false) throw new Error(data.error || `Travelpayouts ${res.status}`);
    cache.set(url, { at: Date.now(), data });
    return data;
  }

  async function searchFlights({ from, to, depart, returnDate, currency = 'USD', limit = 20 }) {
    const rows = await get('/aviasales/v3/prices_for_dates', {
      origin: from, destination: to,
      departure_at: depart,
      ...(returnDate ? { return_at: returnDate } : { one_way: 'true' }),
      currency: currency.toLowerCase(),
      sorting: 'price',
      limit: String(Math.min(30, limit)),
    });
    return (rows.data || []).map((r) => normaliseFare(r, !returnDate));
  }

  return {
    key: 'travelpayouts',
    label: 'Travelpayouts',
    configured: hasAll(env, 'TRAVELPAYOUTS_TOKEN'),
    note: 'Cached real fares (price data, not bookable offers); booking completes by redirect',
    supports: { flights: true },
    hasPricing: true,
    searchFlights,
  };
}

/** Cached fare -> the neutral flight shape. One synthetic slice per
    direction: the feed has totals (price, duration, transfers), not legs. */
export function normaliseFare(r, oneWay) {
  const mkSlice = (from, to, at, durationMin, stops) => ({
    from, to,
    dep: at || null,
    arr: null,                               // the feed carries no arrival time
    durationMin: durationMin || 0,
    stops: stops ?? 0,
    segments: [{
      from, to, dep: at || null, arr: null,
      durationMin: durationMin || 0,
      carrier: r.airline || '',
      carrierName: r.airline || '',
      flightNo: r.airline && r.flight_number ? `${r.airline}${r.flight_number}` : '',
      aircraft: null,
    }],
  });

  const slices = [mkSlice(r.origin, r.destination, r.departure_at, r.duration_to || r.duration, r.transfers)];
  if (!oneWay && r.return_at) {
    slices.push(mkSlice(r.destination, r.origin, r.return_at, r.duration_back, r.return_transfers));
  }

  return {
    id: `travelpayouts:${r.origin}-${r.destination}-${r.departure_at}-${r.price}`,
    source: 'travelpayouts',
    price: Number(r.price || 0),
    currency: (r.currency || 'usd').toUpperCase(),
    seats: null,
    cabin: 'economy',
    checkedBags: null,
    oneWay,
    priceOnly: true,                         // real fare, but not a bookable offer
    bookingLink: r.link ? `https://www.aviasales.com${r.link}` : null,
    slices,
  };
}
