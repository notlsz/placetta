/* ==========================================================================
   flights.js, airline inventory, itinerary generation and pricing
   ========================================================================== */

import { seeded, diffDays, todayISO, clamp } from '../core/util.js';
import { distanceMiles, getAirport, AIRPORTS } from './geo.js';

export const AIRLINES = [
  { code: 'TA', name: 'Torline',           color: '#1668e3', quality: 0.86 },
  { code: 'NV', name: 'Nova Air',          color: '#c0392b', quality: 0.78 },
  { code: 'AT', name: 'Atlas Airways',     color: '#11866f', quality: 0.82 },
  { code: 'PC', name: 'Pacific Crest',     color: '#6f3ac6', quality: 0.8 },
  { code: 'SK', name: 'Skyward',           color: '#e07b00', quality: 0.66 },
  { code: 'MR', name: 'Meridian Air',      color: '#0f4c81', quality: 0.9 },
  { code: 'BC', name: 'Blue Coast',        color: '#0aa3c2', quality: 0.72 },
  { code: 'HV', name: 'Havenjet',          color: '#7a1f4d', quality: 0.7 },
  { code: 'GL', name: 'Globalia',          color: '#2f4858', quality: 0.84 },
  { code: 'AR', name: 'Aeroline',          color: '#b8860b', quality: 0.74 },
];

export const CABINS = [
  { key: 'economy',  label: 'Economy',         mult: 1,    icon: 'user',
    desc: 'Standard seat, one carry-on' },
  { key: 'premium',  label: 'Premium economy', mult: 1.62, icon: 'star',
    desc: 'Extra legroom, priority boarding' },
  { key: 'business', label: 'Business',        mult: 3.1,  icon: 'suitcase',
    desc: 'Lie-flat seat, lounge access' },
  { key: 'first',    label: 'First',           mult: 4.6,  icon: 'crown',
    desc: 'Private suite, chef service' },
];

export const cabinLabel = (k) => (CABINS.find((c) => c.key === k) || CABINS[0]).label;

const HUBS = ['DFW', 'ORD', 'DEN', 'ATL', 'PHX', 'SLC', 'IAH', 'CDG', 'AMS', 'IST', 'DXB', 'SIN', 'HND'];

function hubBetween(r, from, to) {
  const pool = AIRPORTS.filter((a) => a.code !== from && a.code !== to && HUBS.includes(a.code));
  return (pool.length ? r.pick(pool) : r.pick(AIRPORTS.filter((a) => a.code !== from && a.code !== to))).code;
}

const flightNo = (r, code) => `${code}${r.int(100, 2899)}`;

function legTime(miles) {
  return Math.round(45 + (miles / 480) * 60);   // taxi + cruise
}

/**
 * Build one itinerary slice (a single direction).
 */
function buildSlice(r, from, to, dateISO, stops) {
  const miles = distanceMiles(from, to);
  const airline = r.pick(AIRLINES);
  const depMin = r.int(5 * 60, 21 * 60 + 30);
  const segments = [];

  if (stops === 0) {
    const dur = legTime(miles);
    segments.push({ from, to, dep: depMin, arr: depMin + dur, airline, no: flightNo(r, airline.code), duration: dur, aircraft: r.pick(['Airbus A320', 'Boeing 737-800', 'Airbus A321neo', 'Boeing 787-9', 'Embraer E175', 'Airbus A350-900']) });
  } else {
    let cursor = depMin;
    let prev = from;
    for (let i = 0; i < stops + 1; i++) {
      const isLast = i === stops;
      const via = isLast ? to : hubBetween(r, prev, to);
      const legMiles = Math.max(220, Math.round(miles / (stops + 1) * r.float(0.75, 1.35)));
      const dur = legTime(legMiles);
      const carrier = r.bool(0.75) ? airline : r.pick(AIRLINES);
      segments.push({ from: prev, to: via, dep: cursor, arr: cursor + dur, airline: carrier, no: flightNo(r, carrier.code), duration: dur, aircraft: r.pick(['Airbus A320', 'Boeing 737-700', 'Embraer E175', 'Boeing 757-200', 'Airbus A319']) });
      cursor += dur;
      if (!isLast) cursor += r.int(55, 195);      // layover
      prev = via;
    }
  }

  const dep = segments[0].dep;
  const arr = segments[segments.length - 1].arr;
  return {
    from, to, date: dateISO, airline, segments, stops,
    dep, arr, duration: arr - dep,
    layovers: segments.slice(0, -1).map((s, i) => ({ at: s.to, mins: segments[i + 1].dep - s.arr })),
  };
}

function priceFor(r, miles, stops, cabin, dateISO, quality) {
  const lead = clamp(diffDays(todayISO(), dateISO), 0, 330);
  let p = 46 + miles * 0.118;
  p *= stops === 0 ? 1.18 : stops === 1 ? 1 : 0.9;
  p *= 0.82 + quality * 0.42;
  if (lead < 4) p *= 1.55; else if (lead < 10) p *= 1.3; else if (lead < 21) p *= 1.12; else if (lead > 120) p *= 0.9;
  const m = new Date(dateISO).getMonth();
  if ([5, 6, 11].includes(m)) p *= 1.14;
  p *= (CABINS.find((c) => c.key === cabin) || CABINS[0]).mult;
  p *= r.float(0.9, 1.16);
  return Math.round(p);
}

/**
 * searchFlights — outbound options for a route/date.
 * Each option carries a round-trip base price when trip === 'round'.
 */
export function searchFlights({ from, to, depart, cabin = 'economy', trip = 'round', adults = 1, children = 0 }) {
  if (!getAirport(from) || !getAirport(to) || from === to) return [];
  const miles = distanceMiles(from, to);
  const r = seeded(`fl|${from}|${to}|${depart}|${cabin}`);
  const maxStops = miles > 3000 ? 2 : miles > 900 ? 1 : 1;
  const out = [];
  const n = 16;

  for (let i = 0; i < n; i++) {
    const rr = seeded(`fl|${from}|${to}|${depart}|${cabin}|${i}`);
    const stops = i < 5 && miles < 5200 ? 0 : rr.int(miles > 2200 ? 1 : 0, maxStops);
    const slice = buildSlice(rr, from, to, depart, stops);
    const one = priceFor(rr, miles, stops, cabin, depart, slice.airline.quality);
    const price = trip === 'round' ? Math.round(one * 1.86) : one;
    out.push({
      id: `${from}-${to}-${depart}-${i}`,
      slice,
      price,
      priceOneWay: one,
      cabin,
      seats: rr.int(1, 9),
      refundable: rr.bool(0.28),
      bags: { carry: rr.bool(0.82), checked: rr.bool(0.35) ? 1 : 0 },
      changeFee: rr.bool(0.5) ? 0 : rr.int(75, 200),
      wifi: rr.bool(0.7),
      power: rr.bool(0.65),
      entertainment: rr.bool(0.6),
      co2: Math.round(miles * 0.09 * (stops + 1) * 0.75),
      travelers: adults + children,
    });
  }
  return out.sort((a, b) => a.price - b.price);
}

/** Return-leg options priced as a delta on top of the chosen outbound. */
export function returnOptions({ from, to, date, cabin = 'economy', outboundPrice = 0 }) {
  const miles = distanceMiles(from, to);
  const out = [];
  for (let i = 0; i < 12; i++) {
    const rr = seeded(`fr|${from}|${to}|${date}|${cabin}|${i}`);
    const stops = i < 4 && miles < 5200 ? 0 : rr.int(miles > 2200 ? 1 : 0, miles > 3000 ? 2 : 1);
    const slice = buildSlice(rr, from, to, date, stops);
    const delta = Math.round(priceFor(rr, miles, stops, cabin, date, slice.airline.quality) * rr.float(-0.18, 0.42));
    out.push({
      id: `ret-${from}-${to}-${date}-${i}`,
      slice, delta, cabin,
      seats: rr.int(1, 9),
      wifi: rr.bool(0.7),
      co2: Math.round(miles * 0.09 * (stops + 1) * 0.75),
    });
  }
  return out.sort((a, b) => a.delta - b.delta);
}

/* Live offers are not reproducible from a seed, so keep them for checkout. */
const LIVE_FLIGHTS = new Map();
export function cacheLiveFlight(option) { LIVE_FLIGHTS.set(option.id, option); }
export function getLiveFlight(id) { return LIVE_FLIGHTS.get(id) || null; }

export const stopsLabel = (n) => (n === 0 ? 'Nonstop' : n === 1 ? '1 stop' : `${n} stops`);

export const defaultFlightFilters = () => ({
  stops: [],          // 0 | 1 | 2
  airlines: [],
  depWindow: [],      // 'early' | 'morning' | 'afternoon' | 'evening'
  maxPrice: null,
  maxDuration: null,
  bags: false,
  refundable: false,
});

export const TIME_WINDOWS = [
  { key: 'early',     label: '12:00am - 5:59am', from: 0,    to: 359 },
  { key: 'morning',   label: '6:00am - 11:59am', from: 360,  to: 719 },
  { key: 'afternoon', label: '12:00pm - 5:59pm', from: 720,  to: 1079 },
  { key: 'evening',   label: '6:00pm - 11:59pm', from: 1080, to: 1439 },
];

export function applyFlightFilters(list, f) {
  const ff = { ...defaultFlightFilters(), ...(f || {}) };
  return list.filter((o) => {
    if (ff.stops.length && !ff.stops.includes(Math.min(o.slice.stops, 2))) return false;
    if (ff.airlines.length && !ff.airlines.includes(o.slice.airline.code)) return false;
    if (ff.depWindow.length) {
      const w = TIME_WINDOWS.find((t) => o.slice.dep % 1440 >= t.from && o.slice.dep % 1440 <= t.to);
      if (!w || !ff.depWindow.includes(w.key)) return false;
    }
    if (ff.maxPrice != null && o.price > ff.maxPrice) return false;
    if (ff.maxDuration != null && o.slice.duration > ff.maxDuration) return false;
    if (ff.bags && !o.bags.checked) return false;
    if (ff.refundable && !o.refundable) return false;
    return true;
  });
}

export function sortFlights(list, key) {
  const a = list.slice();
  switch (key) {
    case 'price':    return a.sort((x, y) => x.price - y.price);
    case 'duration': return a.sort((x, y) => x.slice.duration - y.slice.duration);
    case 'depart':   return a.sort((x, y) => x.slice.dep - y.slice.dep);
    case 'arrive':   return a.sort((x, y) => x.slice.arr - y.slice.arr);
    default:
      return a.sort((x, y) =>
        (x.price / 40 + x.slice.duration / 60 + x.slice.stops * 2.2 - x.slice.airline.quality * 6) -
        (y.price / 40 + y.slice.duration / 60 + y.slice.stops * 2.2 - y.slice.airline.quality * 6));
  }
}

export const FLIGHT_SORTS = [
  { key: 'recommended', label: 'Recommended' },
  { key: 'price', label: 'Price: low to high' },
  { key: 'duration', label: 'Duration: shortest' },
  { key: 'depart', label: 'Departure: earliest' },
  { key: 'arrive', label: 'Arrival: earliest' },
];
