/* ==========================================================================
   trains.js, rail search, the product Trip.com leads with in Asia and
   Booking.com sells across Europe.
   ========================================================================== */

import { seeded, clamp, diffDays, todayISO } from '../core/util.js';
import { getDest } from './geo.js';

/** Stations, with the city they belong to so the rest of the app can reuse geo. */
export const STATIONS = [
  { code: 'LDN', destId: 'london', name: 'London St Pancras Intl', city: 'London', country: 'United Kingdom' },
  { code: 'PAR', destId: 'paris', name: 'Paris Gare du Nord', city: 'Paris', country: 'France' },
  { code: 'NCE', destId: 'nice', name: 'Nice-Ville', city: 'Nice', country: 'France' },
  { code: 'AMS', destId: 'amsterdam', name: 'Amsterdam Centraal', city: 'Amsterdam', country: 'Netherlands' },
  { code: 'BCN', destId: 'barcelona', name: 'Barcelona Sants', city: 'Barcelona', country: 'Spain' },
  { code: 'MAD', destId: 'madrid', name: 'Madrid Atocha', city: 'Madrid', country: 'Spain' },
  { code: 'LIS', destId: 'lisbon', name: 'Lisboa Oriente', city: 'Lisbon', country: 'Portugal' },
  { code: 'ROM', destId: 'rome', name: 'Roma Termini', city: 'Rome', country: 'Italy' },
  { code: 'VCE', destId: 'venice', name: 'Venezia Santa Lucia', city: 'Venice', country: 'Italy' },
  { code: 'ZRH', destId: 'zurich', name: 'Zürich Hauptbahnhof', city: 'Zurich', country: 'Switzerland' },
  { code: 'ZMT', destId: 'zermatt', name: 'Zermatt', city: 'Zermatt', country: 'Switzerland' },
  { code: 'EDI', destId: 'edinburgh', name: 'Edinburgh Waverley', city: 'Edinburgh', country: 'United Kingdom' },
  { code: 'IST', destId: 'istanbul', name: 'İstanbul Söğütlüçeşme', city: 'Istanbul', country: 'Türkiye' },
  { code: 'TYO', destId: 'tokyo', name: 'Tokyo Station', city: 'Tokyo', country: 'Japan' },
  { code: 'KYO', destId: 'kyoto', name: 'Kyoto Station', city: 'Kyoto', country: 'Japan' },
  { code: 'SEL', destId: 'seoul', name: 'Seoul Station', city: 'Seoul', country: 'South Korea' },
  { code: 'BKK', destId: 'bangkok', name: 'Krung Thep Aphiwat', city: 'Bangkok', country: 'Thailand' },
  { code: 'NYC', destId: 'new-york', name: 'New York Penn Station', city: 'New York', country: 'United States' },
  { code: 'BOS', destId: 'boston', name: 'Boston South Station', city: 'Boston', country: 'United States' },
  { code: 'WAS', destId: 'washington-dc', name: 'Washington Union Station', city: 'Washington', country: 'United States' },
  { code: 'CHI', destId: 'chicago', name: 'Chicago Union Station', city: 'Chicago', country: 'United States' },
  { code: 'SFO', destId: 'san-francisco', name: 'San Francisco 4th & King', city: 'San Francisco', country: 'United States' },
  { code: 'LAX', destId: 'los-angeles', name: 'Los Angeles Union Station', city: 'Los Angeles', country: 'United States' },
  { code: 'SEA', destId: 'seattle', name: 'Seattle King Street', city: 'Seattle', country: 'United States' },
  { code: 'TOR', destId: 'toronto', name: 'Toronto Union Station', city: 'Toronto', country: 'Canada' },
  { code: 'VAN', destId: 'vancouver', name: 'Vancouver Pacific Central', city: 'Vancouver', country: 'Canada' },
];

const BY_CODE = Object.fromEntries(STATIONS.map((s) => [s.code, s]));
export const getStation = (code) => BY_CODE[code] || null;
export const stationLabel = (s) => `${s.city} (${s.name})`;

export function searchStations(q, limit = 7) {
  const t = String(q || '').trim().toLowerCase();
  if (!t) return STATIONS.slice(0, limit);
  return STATIONS.filter((s) =>
    s.city.toLowerCase().startsWith(t) || s.name.toLowerCase().includes(t)
    || s.code.toLowerCase() === t || s.country.toLowerCase().startsWith(t)).slice(0, limit);
}

/** Operators, tied to the countries they actually serve. `intl` marks a
    service that crosses the border itself, so London-Paris only ever shows
    Eurostar, never LNER. */
const OPERATORS = [
  { key: 'eurostar',  name: 'Eurostar',                 cc: ['GB', 'FR', 'NL', 'BE'], intl: true,  highSpeed: true,  color: '#00a3a1' },
  { key: 'tgv',       name: 'TGV InOui',                cc: ['FR', 'CH', 'ES', 'IT'], intl: true,  highSpeed: true,  color: '#0d1b6b' },
  { key: 'ice',       name: 'ICE',                      cc: ['DE', 'NL', 'CH', 'FR'], intl: true,  highSpeed: true,  color: '#c8102e' },
  { key: 'renfe',     name: 'Renfe AVE',                cc: ['ES', 'PT'],             intl: true,  highSpeed: true,  color: '#6f2c91' },
  { key: 'italo',     name: 'Italo',                    cc: ['IT'],                   intl: false, highSpeed: true,  color: '#b8112e' },
  { key: 'freccia',   name: 'Trenitalia Frecciarossa',  cc: ['IT', 'FR'],             intl: true,  highSpeed: true,  color: '#c00' },
  { key: 'sbb',       name: 'SBB InterCity',            cc: ['CH'],                   intl: false, highSpeed: false, color: '#eb0000' },
  { key: 'lner',      name: 'LNER',                     cc: ['GB'],                   intl: false, highSpeed: false, color: '#ce0e2d' },
  { key: 'tcdd',      name: 'TCDD YHT',                 cc: ['TR'],                   intl: false, highSpeed: true,  color: '#e30613' },
  { key: 'acela',     name: 'Amtrak Acela',             cc: ['US'],                   intl: false, highSpeed: true,  color: '#0a3161' },
  { key: 'nec',       name: 'Amtrak Northeast Regional', cc: ['US'],                  intl: false, highSpeed: false, color: '#00457c' },
  { key: 'coast',     name: 'Amtrak Coast Starlight',   cc: ['US'],                   intl: false, highSpeed: false, color: '#1c6b45' },
  { key: 'maple',     name: 'Amtrak Maple Leaf',        cc: ['US', 'CA'],             intl: true,  highSpeed: false, color: '#003087' },
  { key: 'cascades',  name: 'Amtrak Cascades',          cc: ['US', 'CA'],             intl: true,  highSpeed: false, color: '#2e5e4e' },
  { key: 'via',       name: 'VIA Rail',                 cc: ['CA'],                   intl: false, highSpeed: false, color: '#004b87' },
  { key: 'shinkansen', name: 'Shinkansen Nozomi',       cc: ['JP'],                   intl: false, highSpeed: true,  color: '#1b3a93' },
  { key: 'ktx',       name: 'KTX',                      cc: ['KR'],                   intl: false, highSpeed: true,  color: '#0c4da2' },
  { key: 'srt',       name: 'SRT',                      cc: ['TH'],                   intl: false, highSpeed: false, color: '#8b1a2b' },
];

/**
 * Who runs this route. Domestic: every operator serving that country.
 * Cross-border: only operators that themselves cross it. No operator, no
 * trains — which is the truthful answer for Tokyo to Seoul.
 */
function operatorsFor(ccA, ccB) {
  if (ccA === ccB) return OPERATORS.filter((o) => o.cc.includes(ccA));
  return OPERATORS.filter((o) => o.intl && o.cc.includes(ccA) && o.cc.includes(ccB));
}

export const TRAIN_CLASSES = [
  { key: 'standard', label: 'Standard', mult: 1.00, icon: 'user',
    desc: 'Reserved seat, power socket' },
  { key: 'first', label: 'First class', mult: 1.72, icon: 'star',
    desc: 'Wider seat, quieter coach, at-seat service' },
  { key: 'business', label: 'Business', mult: 2.35, icon: 'crown',
    desc: 'Lounge access and flexible travel' },
];

export const FARE_TYPES = [
  { key: 'advance', label: 'Advance', mult: 1.00, refundable: false, changeable: false,
    note: 'Cheapest, fixed to this train' },
  { key: 'offpeak', label: 'Off-peak', mult: 1.34, refundable: false, changeable: true,
    note: 'Change for a fee, no refund' },
  { key: 'anytime', label: 'Anytime', mult: 1.95, refundable: true, changeable: true,
    note: 'Fully flexible and refundable' },
];

/** Great-circle miles between the two cities the stations sit in. */
function milesBetween(a, b) {
  const A = getDest(a.destId), B = getDest(b.destId);
  if (!A || !B) return 250;
  const R = 3958.8, rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(B.lat - A.lat), dLng = rad(B.lng - A.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(A.lat)) * Math.cos(rad(B.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(s)));
}

/**
 * searchTrains — departures for one route and date.
 * Duration follows distance and whether the operator runs high-speed stock;
 * price follows distance, class, fare type and how close to departure it is.
 */
export function searchTrains({ from, to, date, cls = 'standard', passengers = 1 }) {
  const A = getStation(from), B = getStation(to);
  if (!A || !B || from === to) return [];

  const miles = milesBetween(A, B);
  const ccA = getDest(A.destId)?.cc, ccB = getDest(B.destId)?.cc;
  const pool = operatorsFor(ccA, ccB);
  if (!pool.length) return [];                 // no through-service on this route
  const crossBorder = ccA !== ccB;
  const classMult = (TRAIN_CLASSES.find((c) => c.key === cls) || TRAIN_CLASSES[0]).mult;
  const lead = clamp(diffDays(todayISO(), date), 0, 180);

  const out = [];
  for (let i = 0; i < 14; i++) {
    const r = seeded(`train|${from}|${to}|${date}|${i}`);
    const op = r.pick(pool);
    const speed = op.highSpeed ? r.float(115, 165) : r.float(58, 92);   // mph door to door
    const changes = crossBorder && miles > 500 ? r.int(0, 1)
      : miles > 600 ? r.int(0, 2) : miles > 260 ? r.int(0, 1) : 0;
    const durationMin = Math.round((miles / speed) * 60) + changes * r.int(18, 55);
    const dep = r.int(5 * 60, 21 * 60 + 40);

    let base = 12 + miles * (op.highSpeed ? 0.21 : 0.13);
    if (lead < 3) base *= 1.7; else if (lead < 10) base *= 1.3; else if (lead > 60) base *= 0.86;
    base *= r.float(0.88, 1.2);

    const fares = FARE_TYPES.map((f) => ({
      ...f,
      price: Math.round(base * classMult * f.mult),
      left: r.int(2, 40),
    }));

    out.push({
      id: `${from}-${to}-${date}-${i}`,
      operator: op,
      number: `${op.key.slice(0, 2).toUpperCase()}${r.int(100, 9899)}`,
      from: A, to: B,
      date,
      dep, arr: dep + durationMin,
      durationMin,
      changes,
      miles,
      cls,
      fares,
      price: fares[0].price,                       // headline = cheapest fare
      amenities: [
        'power',
        ...(r.bool(0.85) ? ['wifi'] : []),
        ...(op.highSpeed || r.bool(0.5) ? ['catering'] : []),
        ...(r.bool(0.6) ? ['quiet'] : []),
        ...(r.bool(0.4) ? ['bike'] : []),
        ...(r.bool(0.7) ? ['accessible'] : []),
      ],
      co2: Math.round(miles * 0.013),              // rail is roughly a tenth of flying
      flightCo2: Math.round(miles * 0.09),
      score: Math.round(clamp(7.4 + (op.highSpeed ? 1.2 : 0.4) + r.float(-0.5, 0.8), 6, 10) * 10) / 10,
      reviews: r.int(80, 3200),
    });
  }
  return out.sort((a, b) => a.dep - b.dep);
}

export const getTrain = (id, params) => searchTrains(params).find((t) => t.id === id) || null;

export const TRAIN_AMENITIES = {
  wifi: { label: 'Wi-Fi', icon: 'wifi' },
  power: { label: 'Power sockets', icon: 'refresh' },
  catering: { label: 'Catering', icon: 'coffee' },
  quiet: { label: 'Quiet coach', icon: 'shield' },
  bike: { label: 'Bike spaces', icon: 'car' },
  accessible: { label: 'Step-free access', icon: 'accessible' },
};

export const defaultTrainFilters = () => ({ operators: [], changes: null, depWindow: [], maxPrice: null, features: [] });

export function applyTrainFilters(list, f) {
  const ff = { ...defaultTrainFilters(), ...(f || {}) };
  return list.filter((t) => {
    if (ff.operators.length && !ff.operators.includes(t.operator.key)) return false;
    if (ff.changes != null && t.changes > ff.changes) return false;
    if (ff.maxPrice != null && t.price > ff.maxPrice) return false;
    if (ff.features.length && !ff.features.every((a) => t.amenities.includes(a))) return false;
    if (ff.depWindow.length) {
      const w = t.dep < 360 ? 'early' : t.dep < 720 ? 'morning' : t.dep < 1080 ? 'afternoon' : 'evening';
      if (!ff.depWindow.includes(w)) return false;
    }
    return true;
  });
}

export const TRAIN_SORTS = [
  { key: 'depart', label: 'Departure: earliest' },
  { key: 'price', label: 'Price: low to high' },
  { key: 'duration', label: 'Journey time' },
  { key: 'changes', label: 'Fewest changes' },
];

export function sortTrains(list, key) {
  const a = list.slice();
  switch (key) {
    case 'price': return a.sort((x, y) => x.price - y.price);
    case 'duration': return a.sort((x, y) => x.durationMin - y.durationMin);
    case 'changes': return a.sort((x, y) => x.changes - y.changes || x.durationMin - y.durationMin);
    default: return a.sort((x, y) => x.dep - y.dep);
  }
}
