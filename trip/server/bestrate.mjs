/**
 * bestrate.mjs — one property, every supplier's price, cheapest wins.
 *
 * This is the mechanism metasearch is built on: query every configured
 * supplier in parallel, recognise when two of them are selling the same
 * hotel, and keep the lowest rate with the losers attached as `rates` so
 * the UI can show "compared N sellers". Matching is name + proximity:
 * two listings within 250m whose names agree once you strip decoration
 * ("The", "Hotel", punctuation) are the same building.
 */

const STOPWORDS = new Set(['the', 'a', 'an', 'hotel', 'hotels', 'inn', 'and', '&', 'by', 'at', 'of', 'de', 'la', 'le', 'el']);

/** "The Marlton Hotel" and "Marlton Hotel New York" -> comparable token sets. */
export function nameKey(name) {
  return String(name || '')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')   // e-acute -> e
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t && !STOPWORDS.has(t));
}

export function nameSimilar(a, b) {
  const A = new Set(nameKey(a)), B = new Set(nameKey(b));
  if (!A.size || !B.size) return false;
  let common = 0;
  for (const t of A) if (B.has(t)) common++;
  // Overlap relative to the shorter name: "Marlton" vs "Marlton New York"
  // should match, two unrelated long names should not.
  return common / Math.min(A.size, B.size) >= 0.6;
}

export function metersApart(a, b) {
  if (a.lat == null || b.lat == null || a.lng == null || b.lng == null) return Infinity;
  const R = 6371000, rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export const sameProperty = (a, b) => metersApart(a, b) <= 250 && nameSimilar(a.name, b.name);

/**
 * Merge per-supplier stay lists into one best-rate list.
 * Priced listings beat unpriced ones as the survivor; among priced, cheapest
 * wins. Every seller's offer is kept on `rates`, cheapest first.
 */
export function mergeStays(lists) {
  const out = [];
  for (const list of lists) {
    for (const stay of list || []) {
      const twin = out.find((x) => sameProperty(x, stay));
      if (!twin) {
        out.push({ ...stay, rates: stay.total != null ? [rateOf(stay)] : [] });
        continue;
      }
      if (stay.total != null) {
        twin.rates.push(rateOf(stay));
        twin.rates.sort((x, y) => x.total - y.total);
      }
      const cheaper = stay.total != null && (twin.total == null || stay.total < twin.total);
      if (cheaper) {
        const rates = twin.rates;
        // The cheaper seller's listing becomes the survivor, but keep the
        // richer content fields where the winner lacks them.
        for (const k of ['score', 'reviews', 'stars', 'photos', 'address', 'area']) {
          if (stay[k] == null || (Array.isArray(stay[k]) && !stay[k].length)) stay[k] = twin[k];
        }
        Object.assign(twin, stay, { rates });
      } else {
        for (const k of ['score', 'reviews', 'stars', 'photos', 'address', 'area']) {
          if (twin[k] == null || (Array.isArray(twin[k]) && !twin[k].length)) twin[k] = stay[k];
        }
      }
    }
  }
  // Priced first, then cheapest first; unpriced keep their discovery order.
  return out.sort((a, b) => {
    if ((a.total != null) !== (b.total != null)) return a.total != null ? -1 : 1;
    return a.total != null ? a.total - b.total : 0;
  });
}

const rateOf = (s) => ({ source: s.source, total: s.total, nightly: s.nightly ?? null, currency: s.currency || 'USD', board: s.board || null, refundable: s.refundable ?? null });

/**
 * Merge per-supplier flight lists. Two offers are the same flight when the
 * first segments agree on route, departure minute and flight number — then
 * the cheaper seller wins and the other price is kept for the compare row.
 */
export function mergeFlights(lists) {
  const out = [];
  const keyOf = (f) => {
    const s = f.slices?.[0]?.segments?.[0] || {};
    const dep = String(s.dep || '').slice(0, 16);         // to the minute
    return `${s.from}|${s.to}|${dep}|${s.flightNo || ''}|${f.oneWay ? 1 : 0}`;
  };
  const seen = new Map();
  for (const list of lists) {
    for (const f of list || []) {
      const k = keyOf(f);
      const twin = seen.get(k);
      if (!twin) {
        const row = { ...f, rates: [{ source: f.source, price: f.price, currency: f.currency }] };
        seen.set(k, row);
        out.push(row);
        continue;
      }
      twin.rates.push({ source: f.source, price: f.price, currency: f.currency });
      twin.rates.sort((x, y) => x.price - y.price);
      if (f.price < twin.price) {
        const rates = twin.rates;
        Object.assign(twin, f, { rates });
      }
    }
  }
  return out.sort((a, b) => a.price - b.price);
}

/** Run every provider with a per-supplier timeout; a slow or broken supplier
    costs its own results, never the page. */
export async function fanOut(providers, method, params, { timeoutMs = 12000 } = {}) {
  const settled = await Promise.allSettled(providers.map((p) =>
    Promise.race([
      p[method](params),
      new Promise((_, rej) => setTimeout(() => rej(new Error(`${p.key} timed out`)), timeoutMs)),
    ])));
  // lists stays POSITION-ALIGNED with the providers argument — a failed
  // supplier occupies its slot with [] so callers can map list -> provider.
  const lists = [], errors = [];
  settled.forEach((r, i) => {
    if (r.status === 'fulfilled') lists[i] = r.value || [];
    else {
      lists[i] = [];
      errors.push({ provider: providers[i].key, error: r.reason?.message || String(r.reason) });
    }
  });
  return { lists, errors };
}
