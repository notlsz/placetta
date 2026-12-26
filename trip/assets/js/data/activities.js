/* ==========================================================================
   activities.js, things to do inventory
   ========================================================================== */

import { seeded, clamp, ratingWord } from '../core/util.js';
import { photo } from '../core/img.js';
import { getDest } from './geo.js';

export const ACTIVITY_CATEGORIES = [
  { key: 'tours',      label: 'Tours' },
  { key: 'attractions',label: 'Attractions' },
  { key: 'outdoor',    label: 'Outdoor' },
  { key: 'food',       label: 'Food & drink' },
  { key: 'museums',    label: 'Museums' },
  { key: 'water',      label: 'Water activities' },
  { key: 'daytrips',   label: 'Day trips' },
  { key: 'shows',      label: 'Shows & concerts' },
  { key: 'wellness',   label: 'Spa & wellness' },
];

const TEMPLATES = {
  tours: ['{city} Highlights Walking Tour', 'Hop-on Hop-off {city} Bus Pass', 'Old Town Guided Tour', 'Sunset Photography Walk', 'Hidden {city} Neighbourhood Tour', 'Small-Group City Tour with Local Guide'],
  attractions: ['{city} Observation Deck Ticket', 'Skyline Tower Fast-Track Entry', '{city} Aquarium Admission', 'Botanical Gardens Day Pass', 'Historic Landmark Entry Ticket', '{city} Zoo Admission'],
  outdoor: ['Sunrise Hike with Guide', 'E-Bike Coastal Ride', 'Kayak & Nature Reserve Trip', 'Horseback Trail Ride', 'Zipline Canopy Adventure', 'National Park Guided Trek'],
  food: ['{city} Street Food Crawl', 'Wine Tasting & Cellar Tour', 'Cooking Class with a Local Chef', 'Craft Brewery Tour', 'Rooftop Dinner Experience', 'Farmers Market Food Walk'],
  museums: ['Museum of Modern Art Entry', '{city} History Museum Ticket', 'Science Centre Family Pass', 'Art Gallery Guided Visit', 'Maritime Museum Admission'],
  water: ['Catamaran Sunset Cruise', 'Snorkelling Reef Trip', 'Whale Watching Excursion', 'Stand-Up Paddleboard Lesson', 'Private Boat Charter (4 hrs)', 'Jet Ski Rental'],
  daytrips: ['Full-Day Countryside Escape', 'Wine Region Day Trip', 'Coastal Villages Day Tour', 'Mountain & Lake Day Trip', 'Neighbouring City Day Trip'],
  shows: ['Evening Cabaret Show', 'Live Jazz Club Entry', 'Theatre Performance Ticket', 'Symphony Orchestra Night', 'Comedy Club Admission'],
  wellness: ['Thermal Spa Day Pass', 'Couples Massage Retreat', 'Sunrise Yoga on the Beach', 'Hammam & Wellness Ritual', 'Float Therapy Session'],
};

const DURATIONS = ['1 hour', '1.5 hours', '2 hours', '3 hours', '4 hours', '5 hours', '6 hours', 'Full day', '2 days'];
const TIMES = ['8:00 am', '9:30 am', '10:00 am', '11:00 am', '1:00 pm', '2:30 pm', '4:00 pm', '6:00 pm', '7:30 pm'];

const KIND_FOR = { tours: 'city', attractions: 'city', outdoor: 'mountain', food: 'tour', museums: 'lobby', water: 'beach', daytrips: 'mountain', shows: 'city', wellness: 'pool' };

const CACHE = new Map();

export function getActivities(destId) {
  if (CACHE.has(destId)) return CACHE.get(destId);
  const dest = getDest(destId);
  if (!dest) return [];
  const out = [];
  let i = 0;

  ACTIVITY_CATEGORIES.forEach((cat) => {
    const names = TEMPLATES[cat.key];
    names.forEach((tpl, k) => {
      const r = seeded(`act|${destId}|${cat.key}|${k}`);
      const score = Math.round(clamp(7.4 + r.float(0, 2.5), 6, 10) * 10) / 10;
      const price = Math.round((dest.price * r.float(0.12, 0.62)) + r.int(0, 25));
      const id = `${destId}-a${i++}`;
      out.push({
        id, destId, category: cat.key, categoryLabel: cat.label,
        name: tpl.replace('{city}', dest.city),
        duration: r.pick(DURATIONS),
        times: r.picks(TIMES, r.int(2, 4)).sort(),
        score, scoreWord: ratingWord(score),
        reviews: r.int(24, 2600),
        price,
        strike: r.bool(0.35) ? Math.round(price * r.float(1.1, 1.4)) : null,
        freeCancel: r.bool(0.8),
        instant: r.bool(0.7),
        pickup: r.bool(0.3),
        languages: r.picks(['English', 'Spanish', 'French', 'German', 'Japanese'], r.int(1, 3)),
        groupMax: r.int(8, 40),
        image: photo(`act-${id}`, KIND_FOR[cat.key], 640, 420),
        images: [0, 1, 2].map((n) => photo(`act-${id}-${n}`, KIND_FOR[cat.key], 800, 520)),
        blurb: `${r.pick(['Skip the queue and', 'Travel with a small group and', 'Led by a local guide,', 'A relaxed way to'])} ${r.pick(['see the best of', 'get to know', 'explore', 'experience'])} ${dest.city}${r.bool(0.5) ? ' at your own pace' : ''}.`,
        includes: r.picks(['Local guide', 'Hotel pickup', 'Entry tickets', 'Bottled water', 'Snacks', 'Equipment rental', 'Photos', 'Transport'], r.int(2, 4)),
      });
    });
  });

  CACHE.set(destId, out);
  return out;
}

export const getActivity = (id) => getActivities(String(id).replace(/-a\d+$/, '')).find((a) => a.id === id) || null;

export const defaultActivityFilters = () => ({ categories: [], maxPrice: null, rating: 0, features: [] });

export function applyActivityFilters(list, f) {
  const ff = { ...defaultActivityFilters(), ...(f || {}) };
  return list.filter((a) => {
    if (ff.categories.length && !ff.categories.includes(a.category)) return false;
    if (ff.maxPrice != null && a.price > ff.maxPrice) return false;
    if (ff.rating && a.score < ff.rating) return false;
    if (ff.features.includes('freeCancel') && !a.freeCancel) return false;
    if (ff.features.includes('instant') && !a.instant) return false;
    if (ff.features.includes('pickup') && !a.pickup) return false;
    return true;
  });
}

export function sortActivities(list, key) {
  const a = list.slice();
  switch (key) {
    case 'price': return a.sort((x, y) => x.price - y.price);
    case 'price-desc': return a.sort((x, y) => y.price - x.price);
    case 'rating': return a.sort((x, y) => y.score - x.score);
    default: return a.sort((x, y) => (y.score * 8 + Math.log10(y.reviews + 5) * 4) - (x.score * 8 + Math.log10(x.reviews + 5) * 4));
  }
}

export const ACTIVITY_SORTS = [
  { key: 'recommended', label: 'Recommended' },
  { key: 'price', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'rating', label: 'Traveller rating' },
];
