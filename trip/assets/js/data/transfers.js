/* ==========================================================================
   transfers.js, airport taxis and private transfers
   The product Booking.com and Trip.com both surface as a top-level tab.
   ========================================================================== */

import { seeded, clamp, ratingWord } from '../core/util.js';
import { photo } from '../core/img.js';
import { getAirport, getDest } from './geo.js';

export const TRANSFER_CLASSES = [
  { key: 'shared',   label: 'Shared shuttle',  pax: 8, bags: 1, mult: 0.38, kind: 'car',
    blurb: 'Scheduled shuttle with other travellers', models: ['Shuttle bus'] },
  { key: 'standard', label: 'Standard',        pax: 3, bags: 2, mult: 1.00, kind: 'car',
    blurb: 'Private car, door to door', models: ['Toyota Prius', 'Skoda Octavia', 'VW Passat'] },
  { key: 'comfort',  label: 'Comfort',         pax: 3, bags: 3, mult: 1.32, kind: 'car',
    blurb: 'Extra legroom and boot space', models: ['Mercedes E-Class', 'BMW 5 Series', 'Audi A6'] },
  { key: 'people',   label: 'People carrier',  pax: 6, bags: 6, mult: 1.68, kind: 'car',
    blurb: 'Room for families and groups', models: ['Mercedes V-Class', 'VW Caravelle', 'Ford Tourneo'] },
  { key: 'minibus',  label: 'Minibus',         pax: 12, bags: 12, mult: 2.35, kind: 'car',
    blurb: 'For larger groups travelling together', models: ['Mercedes Sprinter', 'Ford Transit'] },
  { key: 'business', label: 'Business class',  pax: 3, bags: 3, mult: 2.15, kind: 'car',
    blurb: 'Executive vehicle with a professional chauffeur', models: ['Mercedes S-Class', 'BMW 7 Series'] },
];

export const TRANSFER_SUPPLIERS = [
  { key: 'citycab',  name: 'CityCab Direct',    rating: 8.7 },
  { key: 'aerolink', name: 'AeroLink Transfers', rating: 9.1 },
  { key: 'metro',    name: 'Metro Chauffeur',   rating: 8.4 },
  { key: 'swiftride',name: 'SwiftRide',         rating: 7.9 },
  { key: 'harbour',  name: 'Harbour Cars',      rating: 8.9 },
];

/**
 * searchTransfers — quotes for one airport-to-city journey.
 * Price scales with the destination's cost level and the vehicle class; a
 * return trip is priced at slightly less than two singles, as operators do.
 */
export function searchTransfers({ airportCode, destId, date, time = 600, passengers = 2, trip = 'one' }) {
  const ap = getAirport(airportCode);
  const dest = getDest(destId) || (ap ? getDest(ap.destId) : null);
  if (!dest) return [];

  const r0 = seeded(`transfer|${airportCode}|${destId}`);
  // Airports sit outside the city, so distance drives the base fare.
  const distanceMi = Math.round(r0.float(6, 28));
  const base = 14 + distanceMi * (0.9 + (dest.price / 260));

  const out = [];
  TRANSFER_CLASSES.forEach((cls) => {
    const count = seeded(`tc|${airportCode}|${cls.key}`).int(1, 2);
    for (let i = 0; i < count; i++) {
      const r = seeded(`tr|${airportCode}|${destId}|${cls.key}|${i}|${date}`);
      const supplier = r.pick(TRANSFER_SUPPLIERS);
      const one = Math.round(base * cls.mult * r.float(0.88, 1.18));
      const price = trip === 'return' ? Math.round(one * 1.85) : one;
      const rating = Math.round(clamp(supplier.rating + r.float(-0.8, 0.6), 5.5, 9.9) * 10) / 10;

      out.push({
        id: `${airportCode}-${destId}-${cls.key}-${i}`,
        cls: cls.key,
        clsLabel: cls.label,
        blurb: cls.blurb,
        vehicle: r.pick(cls.models),
        supplier,
        pax: cls.pax,
        bags: cls.bags,
        shared: cls.key === 'shared',
        price,
        priceOneWay: one,
        trip,
        distanceMi,
        durationMin: Math.round(distanceMi * r.float(1.8, 2.9)) + (cls.key === 'shared' ? 25 : 0),
        meetGreet: cls.key !== 'shared' && r.bool(0.8),
        flightTracking: cls.key !== 'shared',
        freeWaiting: cls.key === 'shared' ? 0 : r.pick([45, 60, 90]),
        freeCancel: r.bool(0.85),
        childSeat: r.bool(0.7),
        rating,
        scoreWord: ratingWord(rating),
        reviews: r.int(60, 2400),
        image: photo(`transfer-${cls.key}-${i}`, 'car', 520, 320),
        from: ap ? `${ap.name} (${ap.code})` : airportCode,
        to: `${dest.city} city centre`,
      });
    }
  });

  return out.sort((a, b) => a.price - b.price);
}

export const getTransfer = (id, params) => searchTransfers(params).find((t) => t.id === id) || null;

export const defaultTransferFilters = () => ({ classes: [], features: [], maxPrice: null });

export function applyTransferFilters(list, f) {
  const ff = { ...defaultTransferFilters(), ...(f || {}) };
  return list.filter((t) => {
    if (ff.classes.length && !ff.classes.includes(t.cls)) return false;
    if (ff.features.includes('meetGreet') && !t.meetGreet) return false;
    if (ff.features.includes('freeCancel') && !t.freeCancel) return false;
    if (ff.features.includes('private') && t.shared) return false;
    if (ff.features.includes('childSeat') && !t.childSeat) return false;
    if (ff.maxPrice != null && t.price > ff.maxPrice) return false;
    return true;
  });
}

export const TRANSFER_SORTS = [
  { key: 'recommended', label: 'Recommended' },
  { key: 'price', label: 'Price: low to high' },
  { key: 'rating', label: 'Supplier rating' },
  { key: 'duration', label: 'Journey time' },
];

export function sortTransfers(list, key) {
  const a = list.slice();
  switch (key) {
    case 'price': return a.sort((x, y) => x.price - y.price);
    case 'rating': return a.sort((x, y) => y.rating - x.rating);
    case 'duration': return a.sort((x, y) => x.durationMin - y.durationMin);
    default: return a.sort((x, y) => (x.price / 18 - x.rating) - (y.price / 18 - y.rating));
  }
}
