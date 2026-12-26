/* ==========================================================================
   cruises.js, cruise lines, ships and sailings
   ========================================================================== */

import { seeded, clamp, addDays, iso, today, ratingWord } from '../core/util.js';
import { photo } from '../core/img.js';

export const CRUISE_LINES = [
  { key: 'meridian', name: 'Meridian Ocean Line', color: '#0f4c81', quality: 0.9,
    ships: ['Meridian Aurora', 'Meridian Solstice', 'Meridian Horizon'] },
  { key: 'coral',    name: 'Coral Voyages',       color: '#0aa3c2', quality: 0.78,
    ships: ['Coral Star', 'Coral Reef', 'Coral Dawn'] },
  { key: 'northwind',name: 'Northwind Cruises',   color: '#11866f', quality: 0.84,
    ships: ['Northwind Explorer', 'Northwind Glacier', 'Northwind Spirit'] },
  { key: 'azure',    name: 'Azure Seas',          color: '#6f3ac6', quality: 0.72,
    ships: ['Azure Serenade', 'Azure Legend', 'Azure Jewel'] },
  { key: 'sunward',  name: 'Sunward Line',        color: '#e07b00', quality: 0.68,
    ships: ['Sunward Pearl', 'Sunward Breeze', 'Sunward Marina'] },
];

export const CRUISE_REGIONS = {
  Caribbean:        { ports: ['Miami, Florida', 'Fort Lauderdale, Florida', 'San Juan, Puerto Rico'], stops: ['Nassau', 'Cozumel', 'Grand Cayman', 'Ocho Rios', 'St. Thomas', 'Roatán', 'Aruba', 'Curaçao'], base: 96 },
  Bahamas:          { ports: ['Miami, Florida', 'Port Canaveral, Florida'], stops: ['Nassau', 'Freeport', 'Great Stirrup Cay', 'Bimini'], base: 78 },
  Alaska:           { ports: ['Seattle, Washington', 'Vancouver, Canada'], stops: ['Juneau', 'Ketchikan', 'Skagway', 'Glacier Bay', 'Sitka', 'Icy Strait Point'], base: 152 },
  Mediterranean:    { ports: ['Barcelona, Spain', 'Rome (Civitavecchia), Italy'], stops: ['Naples', 'Palma de Mallorca', 'Marseille', 'Santorini', 'Mykonos', 'Dubrovnik', 'Valletta'], base: 138 },
  'Mexican Riviera':{ ports: ['Los Angeles, California', 'San Diego, California'], stops: ['Cabo San Lucas', 'Mazatlán', 'Puerto Vallarta', 'Ensenada'], base: 88 },
  'Northern Europe':{ ports: ['Southampton, United Kingdom', 'Copenhagen, Denmark'], stops: ['Bergen', 'Geiranger', 'Stockholm', 'Tallinn', 'Reykjavík', 'Amsterdam'], base: 164 },
  Hawaii:           { ports: ['Honolulu, Hawaii', 'Los Angeles, California'], stops: ['Maui', 'Kauai', 'Hilo', 'Kona'], base: 178 },
  'Panama Canal':   { ports: ['Fort Lauderdale, Florida', 'San Diego, California'], stops: ['Cartagena', 'Colón', 'Puntarenas', 'Cabo San Lucas'], base: 142 },
  Transatlantic:    { ports: ['New York, New York', 'Southampton, United Kingdom'], stops: ['Ponta Delgada', 'Halifax', 'Vigo'], base: 118 },
};

export const CABIN_TYPES = [
  { key: 'interior', label: 'Interior',   mult: 1.00, sqft: 165, desc: 'Cosy and best value' },
  { key: 'ocean',    label: 'Ocean view', mult: 1.28, sqft: 185, desc: 'Picture window' },
  { key: 'balcony',  label: 'Balcony',    mult: 1.62, sqft: 210, desc: 'Private veranda' },
  { key: 'suite',    label: 'Suite',      mult: 2.55, sqft: 385, desc: 'Extra space and perks' },
];

const CACHE = new Map();

export function searchCruises({ region = 'Caribbean', port = '', month = '' } = {}) {
  const key = `${region}|${port}|${month}`;
  if (CACHE.has(key)) return CACHE.get(key);
  const cfg = CRUISE_REGIONS[region] || CRUISE_REGIONS.Caribbean;
  const out = [];
  const monthStart = month ? new Date(month) : addDays(today(), 45);

  let i = 0;
  CRUISE_LINES.forEach((line) => {
    line.ships.forEach((ship, si) => {
      const r = seeded(`cr|${region}|${line.key}|${si}|${month}`);
      const nights = r.pick([3, 4, 5, 7, 7, 7, 10, 12, 14]);
      const depPort = port && cfg.ports.includes(port) ? port : r.pick(cfg.ports);
      const dep = iso(addDays(monthStart, r.int(0, 27)));
      const stops = r.picks(cfg.stops, Math.max(2, Math.min(cfg.stops.length, Math.round(nights * 0.6))));
      const score = Math.round(clamp(7.2 + line.quality * 2.4 + r.float(-0.4, 0.4), 6, 10) * 10) / 10;
      const perNight = Math.round(cfg.base * (0.7 + line.quality * 0.6) * r.float(0.85, 1.2));
      const id = `cr-${region.toLowerCase().replace(/\s+/g, '-')}-${i++}`;

      out.push({
        id, region, line, ship,
        nights, depPort, dep, ret: addDays(dep, nights),
        stops,
        itinerary: [
          { day: 1, port: depPort, arrive: '', depart: '4:00 pm' },
          ...stops.map((s, k) => ({ day: k + 2, port: s, arrive: '8:00 am', depart: '5:00 pm' })),
          ...(nights > stops.length + 1 ? [{ day: stops.length + 2, port: 'At sea', arrive: '', depart: '' }] : []),
          { day: nights + 1, port: depPort, arrive: '7:00 am', depart: '' },
        ],
        score, scoreWord: ratingWord(score), reviews: r.int(180, 4800),
        perNight,
        cabins: CABIN_TYPES.map((c) => ({
          ...c,
          price: Math.round(perNight * nights * c.mult),
          left: r.int(2, 22),
        })),
        perks: r.picks(['Free drinks package', 'Onboard credit $100', 'Kids sail free', 'Free WiFi', 'Speciality dining credit', 'Prepaid gratuities'], r.int(1, 3)),
        image: photo(`cruise-${id}`, 'ship', 800, 520),
        images: [0, 1, 2, 3].map((n) => photo(`cruise-${id}-${n}`, n === 0 ? 'ship' : n === 1 ? 'suite' : n === 2 ? 'pool' : 'beach', 800, 520)),
        capacity: r.int(1200, 5400),
        built: r.int(2005, 2024),
        decks: r.int(9, 20),
      });
    });
  });

  const sorted = out.sort((a, b) => new Date(a.dep) - new Date(b.dep));
  CACHE.set(key, sorted);
  return sorted;
}

export function getCruise(id) {
  for (const region of Object.keys(CRUISE_REGIONS)) {
    const found = searchCruises({ region }).find((c) => c.id === id);
    if (found) return found;
  }
  return null;
}

export const defaultCruiseFilters = () => ({ lines: [], nights: [], ports: [], maxPrice: null });

export function applyCruiseFilters(list, f) {
  const ff = { ...defaultCruiseFilters(), ...(f || {}) };
  return list.filter((c) => {
    if (ff.lines.length && !ff.lines.includes(c.line.key)) return false;
    if (ff.ports.length && !ff.ports.includes(c.depPort)) return false;
    if (ff.nights.length) {
      const bucket = c.nights <= 4 ? '2-4' : c.nights <= 7 ? '5-7' : c.nights <= 10 ? '8-10' : '11+';
      if (!ff.nights.includes(bucket)) return false;
    }
    if (ff.maxPrice != null && c.cabins[0].price > ff.maxPrice) return false;
    return true;
  });
}

export const NIGHT_BUCKETS = ['2-4', '5-7', '8-10', '11+'];

export function sortCruises(list, key) {
  const a = list.slice();
  switch (key) {
    case 'price': return a.sort((x, y) => x.cabins[0].price - y.cabins[0].price);
    case 'date': return a.sort((x, y) => new Date(x.dep) - new Date(y.dep));
    case 'rating': return a.sort((x, y) => y.score - x.score);
    case 'nights': return a.sort((x, y) => y.nights - x.nights);
    default: return a.sort((x, y) => (y.score * 9 - y.cabins[0].price / 120) - (x.score * 9 - x.cabins[0].price / 120));
  }
}

export const CRUISE_SORTS = [
  { key: 'recommended', label: 'Recommended' },
  { key: 'price', label: 'Price: low to high' },
  { key: 'date', label: 'Departure date' },
  { key: 'nights', label: 'Length: longest' },
  { key: 'rating', label: 'Guest rating' },
];
