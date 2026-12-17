/**
 * db.mjs — Deutsche Bahn rail adapter via transport.rest (keyless).
 *
 * v6.db.transport.rest is a free community HAFAS proxy: no key, no sign-up,
 * live German (and connecting European) rail departures with real prices on
 * many journeys. Coverage is DB's network, so it answers Berlin→Munich, not
 * Tokyo→Kyoto — the generated catalogue stays the fallback everywhere else.
 *
 * ⚠ Unverified from this development sandbox: the host failed TLS here
 * (ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR) while other hosts worked, so this
 * adapter is written to spec but was not integration-tested from this
 * machine. It is enabled by default (no credentials to configure) and fails
 * soft: any error returns [] and the app falls back to generated journeys.
 *
 * Env:
 *   DB_REST_URL   (optional; default https://v6.db.transport.rest)
 *   DB_REST_OFF=1 (optional; disable the adapter entirely)
 */

const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map();

export function createDbRail(env) {
  const base = (env.DB_REST_URL || 'https://v6.db.transport.rest').replace(/\/$/, '');
  const off = env.DB_REST_OFF === '1';

  async function get(path, params) {
    const url = `${base}${path}?${new URLSearchParams(params)}`;
    const hit = cache.get(url);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.body;
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`transport.rest ${res.status}`);
    const body = await res.json();
    cache.set(url, { at: Date.now(), body });
    return body;
  }

  /** Best station match for a free-text city or station name. */
  async function station(query) {
    const list = await get('/locations', { query, results: 1, poi: false, addresses: false });
    return Array.isArray(list) && list[0]?.id ? list[0] : null;
  }

  async function searchTrains({ from, to, date, passengers = 1, limit = 12 }) {
    const [A, B] = await Promise.all([station(from), station(to)]);
    if (!A || !B) return [];
    const journeys = await get('/journeys', {
      from: A.id, to: B.id,
      departure: `${date}T05:00`,
      results: Math.min(10, limit),
      stopovers: false, tickets: true,
    });
    return (journeys.journeys || []).map((j, i) => normaliseJourney(j, i, passengers)).filter(Boolean);
  }

  return {
    key: 'db',
    label: 'Deutsche Bahn (transport.rest)',
    configured: !off,                       // keyless — on unless switched off
    hasPricing: true,                       // many journeys include a real fare
    note: 'Keyless community API; German/European network only',
    supports: { trains: true },
    searchTrains,
  };
}

/** transport.rest journey -> the app's neutral train shape. */
export function normaliseJourney(j, i, passengers = 1) {
  const legs = (j.legs || []).filter((l) => !l.walking);
  if (!legs.length) return null;
  const first = legs[0], last = legs[legs.length - 1];
  const dep = new Date(first.departure || first.plannedDeparture);
  const arr = new Date(last.arrival || last.plannedArrival);
  if (Number.isNaN(+dep) || Number.isNaN(+arr)) return null;

  const price = j.price?.amount != null ? Number(j.price.amount) : null;
  return {
    id: `db:${j.refreshToken || i}`,
    source: 'db',
    from: { name: first.origin?.name || '', id: first.origin?.id || null },
    to: { name: last.destination?.name || '', id: last.destination?.id || null },
    dep: dep.toISOString(),
    arr: arr.toISOString(),
    durationMin: Math.round((arr - dep) / 60000),
    changes: Math.max(0, legs.length - 1),
    operator: { name: first.line?.operator?.name || first.line?.name || 'Deutsche Bahn' },
    number: first.line?.name || '',
    product: first.line?.product || 'train',
    price,                                 // total for the party where quoted
    currency: j.price?.currency || 'EUR',
    perPerson: price != null && passengers > 1 ? Math.round((price / passengers) * 100) / 100 : price,
    live: true,
  };
}
