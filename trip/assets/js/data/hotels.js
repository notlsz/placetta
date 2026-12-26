/* ==========================================================================
   hotels.js, the property catalogue
   Properties, rooms, reviews and prices are derived deterministically from a
   seed, so the same URL always produces the same results.
   ========================================================================== */

import { seeded, diffDays, addDays, parseISO, isWeekend, ratingWord, clamp } from '../core/util.js';
import { photo } from '../core/img.js';
import { DESTINATIONS, getDest, neighborhoods } from './geo.js';

import { brandOf, brandedName } from './brands.js';
/* ------------------------------------------------------------ vocabulary */
const PREFIX = ['Harborview', 'Cedarwood', 'Lantern', 'Grandview', 'Aurora', 'Meridian', 'Larkspur', 'Sable', 'Wayfarer',
  'Palmetto', 'Verano', 'Stillwater', 'Northgate', 'Bayside', 'Marlowe', 'Camellia', 'Brighton', 'Kestrel', 'Solstice',
  'Amberly', 'Ivyhouse', 'Juniper', 'Copperline', 'Willowbrook', 'Onyx', 'Marigold', 'Halcyon', 'Pearl District',
  'Quarry', 'Anchorage', 'Beacon', 'Compass', 'Driftwood', 'Ember', 'Fablewood', 'Gable', 'Havenwood', 'Isla',
  'Lumen', 'Nordic', 'Orchard', 'Pinecrest', 'Riverstone', 'Sundial', 'Tamarind', 'Vantage', 'Westbourne', 'Zephyr'];

const NOUN = ['Hotel', 'Inn', 'Suites', 'Lodge', 'Residences', 'House', 'Court', 'Retreat', 'Resort', 'Collection',
  'Quarters', 'Place', 'Terrace', 'Manor', 'Tower', 'Studios', 'Villas', 'Grand'];

const PROPERTY_TYPES = [
  { key: 'hotel',     label: 'Hotel',            w: 34, mult: 1.00, kinds: ['lobby', 'room', 'suite', 'pool', 'city'] },
  { key: 'resort',    label: 'Resort',           w: 12, mult: 1.42, kinds: ['resort', 'pool', 'room', 'beach', 'suite'] },
  { key: 'aparthotel',label: 'Aparthotel',       w: 8,  mult: 1.08, kinds: ['room', 'lobby', 'city', 'suite'] },
  { key: 'apartment', label: 'Apartment',        w: 10, mult: 0.92, kinds: ['room', 'city', 'suite', 'lobby'] },
  { key: 'vacation',  label: 'Vacation home',    w: 8,  mult: 1.24, kinds: ['cabin', 'room', 'mountain', 'suite'] },
  { key: 'villa',     label: 'Villa',            w: 5,  mult: 1.75, kinds: ['pool', 'suite', 'beach', 'room'] },
  { key: 'cabin',     label: 'Cabin',            w: 5,  mult: 1.06, kinds: ['cabin', 'mountain', 'room'] },
  { key: 'cottage',   label: 'Cottage',          w: 4,  mult: 1.02, kinds: ['cabin', 'room', 'resort'] },
  { key: 'motel',     label: 'Motel',            w: 7,  mult: 0.55, kinds: ['room', 'city', 'lobby'] },
  { key: 'bnb',       label: 'Bed & breakfast',  w: 4,  mult: 0.78, kinds: ['room', 'lobby', 'cabin'] },
  { key: 'hostel',    label: 'Hostel',           w: 3,  mult: 0.32, kinds: ['room', 'lobby', 'city'] },
];

export const AMENITIES = {
  pool:       { label: 'Pool',                icon: 'pool' },
  hottub:     { label: 'Hot tub',             icon: 'spa' },
  wifi:       { label: 'Free WiFi',           icon: 'wifi' },
  parking:    { label: 'Parking included',    icon: 'parking' },
  paidpark:   { label: 'Parking for a fee',   icon: 'parking' },
  breakfast:  { label: 'Breakfast included',  icon: 'coffee' },
  gym:        { label: 'Fitness center',      icon: 'gym' },
  ac:         { label: 'Air conditioning',    icon: 'ac' },
  pet:        { label: 'Pet friendly',        icon: 'paw' },
  spa:        { label: 'Spa',                 icon: 'spa' },
  restaurant: { label: 'Restaurant',          icon: 'utensils' },
  bar:        { label: 'Bar or lounge',       icon: 'bar' },
  kitchen:    { label: 'Kitchen',             icon: 'kitchen' },
  laundry:    { label: 'Laundry',             icon: 'laundry' },
  tv:         { label: 'Smart TV',            icon: 'tv' },
  accessible: { label: 'Accessible',          icon: 'accessible' },
  elevator:   { label: 'Elevator',            icon: 'elevator' },
  smokefree:  { label: 'Smoke-free',          icon: 'smoke' },
  ev:         { label: 'EV charging',         icon: 'refresh' },
  beach:      { label: 'Beach access',        icon: 'sun' },
  shuttle:    { label: 'Airport shuttle',     icon: 'car' },
  business:   { label: 'Business center',     icon: 'briefcase' },
  crib:       { label: 'Cribs included',      icon: 'baby' },
  service:    { label: 'Room service',        icon: 'utensils' },
  terrace:    { label: 'Rooftop terrace',     icon: 'sun' },
  ski:        { label: 'Ski-in/ski-out',      icon: 'mountain' },
  waterpark:  { label: 'Water park',          icon: 'pool' },
};

/** Amenities shown as filter checkboxes, in order. */
export const FILTER_AMENITIES = ['pool', 'wifi', 'parking', 'breakfast', 'gym', 'ac', 'pet', 'spa', 'hottub', 'restaurant', 'kitchen', 'ev', 'beach', 'shuttle', 'waterpark'];

const NEIGHBOR_NAMES = {
  'diamond-bar': ['Walnut', 'Pomona', 'Chino Hills', 'Brea', 'La Habra', 'Fullerton', 'Ontario', 'Duarte', 'Glendora', 'La Puente', 'Industry', 'Rowland Heights'],
  'los-angeles': ['Santa Monica', 'Pasadena', 'Glendale', 'Culver City', 'Burbank', 'Long Beach', 'Torrance', 'Westwood'],
  'san-diego':   ['La Jolla', 'Coronado', 'Chula Vista', 'Del Mar', 'Mission Beach', 'Point Loma', 'Carlsbad'],
  'anaheim':     ['Garden Grove', 'Buena Park', 'Orange', 'Santa Ana', 'Fullerton', 'Costa Mesa'],
  'new-york':    ['Brooklyn', 'Long Island City', 'Jersey City', 'Harlem', 'Queens', 'Hoboken'],
  'chicago':     ['Evanston', 'Oak Park', 'Rosemont', 'Skokie', 'Naperville'],
};
const GENERIC_NEIGHBORS = ['Fairview', 'Brookhaven', 'Lakeside', 'Westport', 'Springdale', 'Ashford', 'Belmont',
  'Clayton', 'Norwood', 'Sherwood', 'Oakwood', 'Riverton', 'Kingsley', 'Milbrook', 'Eastgate', 'Highland Park'];

function neighborsFor(destId) {
  const d = getDest(destId);
  const base = NEIGHBOR_NAMES[destId] || seeded(`nb|${destId}`).picks(GENERIC_NEIGHBORS, 8);
  return [`${d ? d.city : 'City'} Centre`, ...base];
}

/**
 * Photographs are the whole payload: eagerly built, a hotel is ~153 KB of
 * which ~150 KB is image data URIs, so a few thousand would cost hundreds of
 * megabytes. Generating one is cheap (well under a millisecond), so build them
 * on first access and memoise. A hotel then costs ~3.5 KB until it is shown.
 */
export function defineLazyPhotos(obj, seed, kinds) {
  let images = null;
  /* A live property arrives with the supplier's own photographs. Those are
     pictures OF that hotel, so they win outright. Only the generated
     catalogue falls back to illustration, and the UI labels it as such. */
  let thumbs = null;
  Object.defineProperty(obj, 'images', {
    enumerable: true, configurable: true,
    get() {
      if (images) return images;
      // Photographs of this property beat any drawing of it.
      const real = (obj.photos || []).filter(Boolean);
      if (real.length) return (images = real.slice(0, 6));
      return (images = kinds.map((k, i) => photo(`${seed}-${i}`, k, 800, 520)));
    },
    set(v) { images = v; },
  });
  /* Whether the pictures on this card are photographs of this property or
     our own illustration. The interface must never blur that line. */
  Object.defineProperty(obj, 'realPhotos', {
    enumerable: false,
    get() { return (obj.photos || []).filter(Boolean).length > 0; },
  });

  Object.defineProperty(obj, 'thumbs', {
    enumerable: true, configurable: true,
    get() {
      if (thumbs) return thumbs;
      const real = (obj.photos || []).filter(Boolean);
      if (real.length) {
        // Pad with the supplier's own images rather than mixing in art.
        thumbs = Array.from({ length: Math.max(real.length, 1) }, (_, i) => real[i % real.length]);
        return thumbs;
      }
      return (thumbs ||= kinds.map((k, i) => photo(`${seed}-${i}`, k, 400, 260)));
    },
    set(v) { thumbs = v; },
  });
}

/* ------------------------------------------------------------ generation */
const CACHE = new Map();

function weightedType(r) {
  const total = PROPERTY_TYPES.reduce((s, t) => s + t.w, 0);
  let n = r.float(0, total);
  for (const t of PROPERTY_TYPES) { n -= t.w; if (n <= 0) return t; }
  return PROPERTY_TYPES[0];
}

function makeName(r, type, city) {
  // Roughly the real-world mix: about a quarter of city hotels fly a chain
  // flag, and the chain facet should work in every city, like the live sites.
  if (['hotel', 'resort'].includes(type.key) && r.bool(0.28)) return brandedName(r, city);
  const p = r.pick(PREFIX), n = r.pick(NOUN);
  const patterns = [
    () => `${p} ${n}`,
    () => `The ${p}`,
    () => `${p} ${n} ${city}`,
    () => `${p} ${type.label === 'Hotel' ? 'Hotel' : n} & Spa`,
    () => `${city} ${p} ${n}`,
    () => `Hotel ${p}`,
    () => `${p} ${n}, a ${r.pick(['Signature', 'Curio', 'Boutique', 'Heritage'])} Property`,
  ];
  const weights = [3, 2, 2, 1, 1, 1, 1];
  const pool = [];
  patterns.forEach((fn, i) => { for (let k = 0; k < weights[i]; k++) pool.push(fn); });
  return r.pick(pool)();
}

const REVIEW_AUTHORS = ['Alex', 'Priya', 'Marcus', 'Sofia', 'Daniel', 'Yuki', 'Hannah', 'Omar', 'Grace', 'Liam',
  'Noor', 'Ethan', 'Isabel', 'Tomas', 'Mei', 'Jordan', 'Lucia', 'Sam', 'Ana', 'Chris', 'Fatima', 'Ben'];

const REVIEW_POS = [
  'The location made everything easy, we walked almost everywhere.',
  'Check-in took two minutes and the front desk gave us great restaurant tips.',
  'Room was spotless and much quieter than we expected for the area.',
  'Beds were genuinely comfortable and the shower pressure was excellent.',
  'Great value for what you get, especially at this price point.',
  'Staff remembered our names by the second morning, which was a lovely touch.',
  'The pool area never felt crowded, even on a weekend.',
  'Breakfast had enough variety that we ate there every day.',
  'Parking was simple, which is rare around here.',
  'We would happily book this property again on our next trip.',
];
const REVIEW_MIXED = [
  'Solid stay overall, though the walls are a little thin on the street side.',
  'Everything was fine, nothing remarkable, but nothing to complain about either.',
  'Great room, but the elevators get busy at peak times.',
  'Good base for the area; the breakfast could use more hot options.',
  'Clean and comfortable, though the WiFi dropped once or twice.',
];
const REVIEW_NEG = [
  'The room was clean but felt dated compared to the photos.',
  'Fine for a short stay, but the daily fees were not clear when booking.',
  'Service was slow at check-out and we nearly missed our flight.',
];
const REVIEW_TITLES = ['Great stay', 'Would book again', 'Perfect location', 'Good value', 'Comfortable and clean',
  'Better than expected', 'Nice for a weekend', 'Solid choice', 'Lovely staff', 'Convenient and quiet'];

function makeReviews(r, score, count) {
  const n = Math.min(9, Math.max(4, Math.round(count / 220)));
  const out = [];
  for (let i = 0; i < n; i++) {
    const s = clamp(score + r.float(-1.6, 0.7), 4, 10);
    const pool = s >= 8.6 ? REVIEW_POS : s >= 7 ? REVIEW_MIXED : REVIEW_NEG;
    const body = `${r.pick(pool)} ${r.bool(0.55) ? r.pick(REVIEW_POS) : ''}`.trim();
    out.push({
      author: r.pick(REVIEW_AUTHORS),
      score: Math.round(s * 10) / 10,
      title: r.pick(REVIEW_TITLES),
      body,
      nights: r.int(1, 7),
      type: r.pick(['Family trip', 'Couples trip', 'Business trip', 'Solo trip', 'Friends getaway']),
      monthsAgo: r.int(1, 14),
    });
  }
  return out;
}

const ROOM_TEMPLATES = [
  { name: 'Standard Room, 1 Queen Bed', mult: 1.00, sleeps: 2, sqft: 280, beds: '1 Queen Bed' },
  { name: 'Standard Room, 2 Queen Beds', mult: 1.14, sleeps: 4, sqft: 330, beds: '2 Queen Beds' },
  { name: 'Deluxe Room, 1 King Bed', mult: 1.28, sleeps: 2, sqft: 360, beds: '1 King Bed' },
  { name: 'Deluxe Room, City View', mult: 1.38, sleeps: 3, sqft: 380, beds: '1 King Bed' },
  { name: 'Premium Room, Balcony', mult: 1.52, sleeps: 3, sqft: 420, beds: '1 King Bed' },
  { name: 'Junior Suite, 1 King Bed', mult: 1.74, sleeps: 4, sqft: 520, beds: '1 King Bed, 1 Sofa Bed' },
  { name: 'Executive Suite, 2 Bedrooms', mult: 2.30, sleeps: 6, sqft: 780, beds: '1 King Bed, 2 Twin Beds' },
  { name: 'Studio, Kitchenette', mult: 1.10, sleeps: 2, sqft: 300, beds: '1 Queen Bed' },
  { name: 'Family Room, 2 Bedrooms', mult: 1.92, sleeps: 6, sqft: 690, beds: '2 Queen Beds, 1 Sofa Bed' },
];

const ROOM_PERKS = ['Free WiFi', 'Free self parking', 'Breakfast included', 'Free cancellation', 'Reserve now, pay later',
  'Air conditioning', 'Coffee maker', 'Rain shower', 'Blackout drapes', 'Workspace', 'Balcony', 'Kitchenette'];

function makeRooms(r, hotel) {
  const templates = r.picks(ROOM_TEMPLATES, r.int(3, 5)).sort((a, b) => a.mult - b.mult);
  return templates.map((t, i) => {
    const refundable = r.bool(0.62);
    return {
      id: `${hotel.id}-r${i}`,
      name: t.name,
      beds: t.beds,
      sleeps: t.sleeps,
      sqft: Math.round(t.sqft * r.float(0.9, 1.15)),
      mult: t.mult,
      refundable,
      payLater: refundable && r.bool(0.7),
      breakfast: hotel.amenities.includes('breakfast') || r.bool(0.22),
      perks: r.picks(ROOM_PERKS, r.int(2, 4)),
      left: r.int(1, 8),
      kind: i >= templates.length - 1 ? 'suite' : 'room',
    };
  });
}

/** Build (and memoise) the full property list for a destination. */
export function getHotels(destId) {
  if (CACHE.has(destId)) return CACHE.get(destId);
  const dest = getDest(destId);
  if (!dest) return [];
  const hoods = neighborsFor(destId);
  const list = [];
  const COUNT = 34;

  for (let i = 0; i < COUNT; i++) {
    const id = `${destId}-h${i}`;
    const r = seeded(`hotel|${id}`);
    const type = weightedType(r);
    const area = i < 9 ? hoods[0] : r.pick(hoods);
    const inTown = area === hoods[0];
    const distance = inTown ? Math.round(r.float(0.2, 3.4) * 10) / 10 : Math.round(r.float(2.5, 24) * 10) / 10;

    const quality = r.float(0.55, 1);                 // drives score, stars and price
    const stars = clamp(Math.round(1.5 + quality * 3.7), 2, 5);
    const score = Math.round(clamp(5.9 + quality * 4.2 + r.float(-0.5, 0.5), 5.4, 9.9) * 10) / 10;
    const reviews = r.int(48, 3400);

    const amen = ['wifi', 'smokefree'];
    if (r.bool(0.62)) amen.push('pool');
    if (r.bool(0.55)) amen.push('parking'); else amen.push('paidpark');
    if (r.bool(0.45)) amen.push('breakfast');
    if (r.bool(0.5)) amen.push('gym');
    if (r.bool(0.8)) amen.push('ac');
    if (r.bool(0.3)) amen.push('pet');
    if (r.bool(quality * 0.45)) amen.push('spa');
    if (r.bool(quality * 0.6)) amen.push('restaurant');
    if (r.bool(quality * 0.5)) amen.push('bar');
    if (['apartment', 'vacation', 'villa', 'cabin', 'cottage', 'aparthotel'].includes(type.key)) amen.push('kitchen');
    if (r.bool(0.35)) amen.push('hottub');
    if (r.bool(0.4)) amen.push('laundry');
    if (r.bool(0.55)) amen.push('tv');
    if (r.bool(0.5)) amen.push('accessible');
    if (r.bool(0.45)) amen.push('elevator');
    if (r.bool(0.22)) amen.push('ev');
    if (dest.tags.includes('beach') && r.bool(0.6)) amen.push('beach');
    if (r.bool(0.25)) amen.push('shuttle');
    if (r.bool(0.3)) amen.push('business');
    if (r.bool(0.35)) amen.push('crib');
    if (r.bool(quality * 0.4)) amen.push('service');
    if (r.bool(0.25)) amen.push('terrace');
    if (dest.tags.includes('ski') && r.bool(0.4)) amen.push('ski');
    if (r.bool(0.12)) amen.push('waterpark');

    const base = Math.round(dest.price * type.mult * (0.55 + quality * 0.95) * r.float(0.88, 1.14));

    const hotel = {
      id, destId, dest,
      name: makeName(r, type, dest.city),
      type: type.key,
      typeLabel: type.label,
      area, inTown, distance,
      stars, score, scoreWord: ratingWord(score), reviews,
      amenities: [...new Set(amen)],
      base,
      vip: quality > 0.82 && r.bool(0.55),
      memberDeal: r.bool(0.42) ? r.int(8, 32) : 0,
      genius: r.bool(0.3),
      lat: dest.lat + r.float(-0.11, 0.11),
      lng: dest.lng + r.float(-0.13, 0.13),
      images: [],
      kinds: type.kinds,
      neighborhood: r.pick(neighborhoods(destId)),
      checkIn: r.pick(['3:00 PM', '4:00 PM', '2:00 PM']),
      checkOut: r.pick(['11:00 AM', '12:00 PM', '10:00 AM']),
      builtYear: r.int(1962, 2023),
      renovated: r.bool(0.5) ? r.int(2015, 2025) : null,
      floors: r.int(2, 24),
      totalRooms: r.int(24, 480),
      sustainable: r.bool(0.28),
      cats: {
        Cleanliness: Math.round(clamp(score + r.float(-0.4, 0.5), 4, 10) * 10) / 10,
        'Staff & service': Math.round(clamp(score + r.float(-0.6, 0.5), 4, 10) * 10) / 10,
        Amenities: Math.round(clamp(score + r.float(-0.9, 0.4), 4, 10) * 10) / 10,
        'Property conditions': Math.round(clamp(score + r.float(-0.8, 0.4), 4, 10) * 10) / 10,
        'Eco-friendliness': Math.round(clamp(score + r.float(-1.2, 0.3), 4, 10) * 10) / 10,
      },
    };

    hotel.blurb = `${hotel.vip ? 'A guest favourite in ' : 'Set in '}${area}, this ${type.label.toLowerCase()} puts you ${distance} mi from ${dest.city}${amen.includes('pool') ? ' with an outdoor pool' : ''}${amen.includes('breakfast') ? ' and complimentary breakfast' : ''}.`;
    hotel.description = [
      `${hotel.name} sits ${distance} mi from the centre of ${dest.city}, in ${area}. The ${type.label.toLowerCase()} has ${hotel.totalRooms} rooms across ${hotel.floors} floors${hotel.renovated ? `, most recently renovated in ${hotel.renovated}` : ''}.`,
      `Guests rate the property ${hotel.score}/10, ${hotel.scoreWord}, based on ${reviews.toLocaleString('en-US')} verified reviews. ${amen.includes('restaurant') ? 'There is an on-site restaurant' : 'Several restaurants are within walking distance'}${amen.includes('gym') ? ', plus a 24-hour fitness centre' : ''}.`,
      `Check-in is from ${hotel.checkIn} and check-out is by ${hotel.checkOut}. ${amen.includes('parking') ? 'Self parking is included.' : 'Parking is available for a daily fee.'}${hotel.sustainable ? ' This property participates in a verified sustainability programme.' : ''}`,
    ];
    hotel.rooms = makeRooms(r, hotel);
    hotel.reviewList = makeReviews(r, score, reviews);
    defineLazyPhotos(hotel, id, hotel.kinds);
    list.push(hotel);
  }

  CACHE.set(destId, list);
  return list;
}

/* Hotels fetched from a supplier are not in the generated catalogue, so they
   are kept here for the property and checkout pages to resolve by id. */
const LIVE = new Map();
export function cacheLiveHotel(hotel) { LIVE.set(hotel.id, hotel); }

export function getHotel(id) {
  if (LIVE.has(id)) return LIVE.get(id);
  const destId = String(id).replace(/-h\d+$/, '');
  return getHotels(destId).find((h) => h.id === id) || null;
}

/* --------------------------------------------------------------- pricing */

/** Per-night multiplier: weekends, high season and a stable per-date jitter. */
function dayFactor(dateISO, hotel) {
  const d = parseISO(dateISO);
  const m = d.getMonth();
  let f = 1;
  if (isWeekend(dateISO)) f *= 1.18;
  if ([5, 6, 7].includes(m)) f *= 1.12;                    // summer
  if (m === 11 && d.getDate() > 17) f *= 1.24;             // holidays
  if ([0, 1].includes(m)) f *= 0.92;                       // low season
  if (hotel.dest?.tags?.includes('ski') && [0, 1, 11].includes(m)) f *= 1.3;
  const r = seeded(`day|${hotel.id}|${dateISO}`);
  return f * r.float(0.94, 1.07);
}

/**
 * quote(hotel, {checkin, checkout, rooms, room})
 * Returns a full price breakdown in USD.
 */
export function quote(hotel, { checkin, checkout, rooms = 1, room = null, coupon = null } = {}) {
  const nights = Math.max(1, diffDays(checkin, checkout) || 1);
  // `rooms` accepts either a count or the traveller-rooms array used by search state.
  const roomCount = Math.max(1, Array.isArray(rooms) ? rooms.length : (Number(rooms) || 1));

  // A live rate is the supplier's real, tax-inclusive price. Never run it
  // through the synthetic seasonality/discount model.
  if (hotel.liveQuote) {
    const lq = hotel.liveQuote;
    const total = Math.round(lq.total * roomCount);
    const couponOff = coupon ? Math.round(total * coupon.pct) : 0;
    return {
      nights: lq.nights || nights, rooms: roomCount,
      nightly: Math.round(lq.nightly), strikeNightly: null,
      subtotal: total, strike: null, taxes: 0, resortFee: 0,
      couponOff, total: total - couponOff,
      discountPct: 0, memberPct: 0, lastMinute: 0, memberOff: 0,
      perNightTotal: Math.round(lq.nightly), live: true,
    };
  }
  const mult = room ? room.mult : 1;
  let nightlySum = 0;
  for (let i = 0; i < nights; i++) nightlySum += hotel.base * mult * dayFactor(addDays(checkin, i), hotel);

  // Market drift: catalogue rates re-price weekly (deterministic within a
  // week, ±4% across weeks). When a booked price drifts down before
  // check-in, Drop Guard refunds the traveller the difference.
  const wob = 1 + (seeded(`${hotel.id}|w${Math.floor(Date.now() / 6048e5)}`).next() * 2 - 1) * 0.04;
  const roomsTotal = Math.round(nightlySum * wob) * roomCount;

  // Last-minute discount when checking in within a week.
  const lead = diffDays(new Date().toISOString().slice(0, 10), checkin);
  const lastMinute = lead >= 0 && lead <= 6 ? 0.12 : 0;
  const memberPct = hotel.memberDeal / 100;
  const discountPct = Math.min(0.45, lastMinute + memberPct);

  const subtotal = Math.round(roomsTotal * (1 - discountPct));
  const strike = discountPct > 0 ? roomsTotal : null;
  // Displayed nightly rate is what the guest actually pays; the strike shows the pre-discount rate.
  const nightly = Math.round(subtotal / nights / roomCount);
  const resortFee = hotel.type === 'resort' || hotel.stars >= 4 ? Math.round(nights * roomCount * (hotel.stars >= 4 ? 28 : 18)) : 0;
  const taxes = Math.round(subtotal * 0.1425) + resortFee;
  let couponOff = 0;
  if (coupon) couponOff = Math.round(subtotal * coupon.pct);

  const total = subtotal + taxes - couponOff;

  return {
    nights, rooms: roomCount, nightly,
    strikeNightly: strike ? Math.round(roomsTotal / nights / roomCount) : null,
    subtotal, strike, taxes, resortFee, couponOff, total,
    discountPct, memberPct, lastMinute,
    memberOff: memberPct ? Math.round(roomsTotal * memberPct) : 0,
    perNightTotal: Math.round(total / nights / roomCount),
  };
}

/** Stable "only N left" urgency figure. */
export function roomsLeft(hotel, checkin) {
  return seeded(`left|${hotel.id}|${checkin}`).int(1, 9);
}

/* ------------------------------------------------------ search & filters */
export const SORTS = [
  { key: 'recommended', label: 'Recommended' },
  { key: 'price-asc',   label: 'Price: low to high' },
  { key: 'price-desc',  label: 'Price: high to low' },
  { key: 'rating',      label: 'Guest rating: high to low' },
  { key: 'distance',    label: 'Distance from downtown' },
  { key: 'deals',       label: 'Biggest savings' },
  { key: 'stars-desc',  label: 'Star rating: high to low' },
];

export const defaultFilters = () => ({
  price: null,          // [min, max] per night
  rating: 0,            // minimum guest score
  stars: [],            // [3,4,5]
  types: [],
  chains: [],
  amenities: [],
  payment: [],          // 'refundable' | 'paylater'
  areas: [],
  deals: false,
  vip: false,
  q: '',
});

export function applyFilters(list, filters, search) {
  const f = { ...defaultFilters(), ...(filters || {}) };
  return list.filter((h) => {
    const q = quote(h, search);
    if (f.price && (q.nightly < f.price[0] || (f.price[1] < PRICE_MAX && q.nightly > f.price[1]))) return false;
    if (f.rating && h.score < f.rating) return false;
    if (f.stars.length && !f.stars.includes(h.stars)) return false;
    if (f.types.length && !f.types.includes(h.type)) return false;
    if (f.chains.length && !f.chains.includes(brandOf(h.name)?.key)) return false;
    if (f.amenities.length && !f.amenities.every((a) => h.amenities.includes(a))) return false;
    if (f.areas.length && !f.areas.includes(h.area)) return false;
    if (f.vip && !h.vip) return false;
    if (f.deals && !q.discountPct) return false;
    if (f.payment.includes('refundable') && !h.rooms.some((r) => r.refundable)) return false;
    if (f.payment.includes('paylater') && !h.rooms.some((r) => r.payLater)) return false;
    if (f.q && !`${h.name} ${h.area} ${h.typeLabel}`.toLowerCase().includes(f.q.toLowerCase())) return false;
    return true;
  });
}

export const PRICE_MAX = 1200;

export function sortHotels(list, sort, search) {
  const arr = list.slice();
  const q = (h) => quote(h, search);
  switch (sort) {
    case 'price-asc':  return arr.sort((a, b) => q(a).nightly - q(b).nightly);
    case 'price-desc': return arr.sort((a, b) => q(b).nightly - q(a).nightly);
    case 'rating':     return arr.sort((a, b) => b.score - a.score || b.reviews - a.reviews);
    case 'distance':   return arr.sort((a, b) => a.distance - b.distance);
    case 'stars-desc': return arr.sort((a, b) => b.stars - a.stars || b.score - a.score);
    case 'deals':      return arr.sort((a, b) => q(b).discountPct - q(a).discountPct);
    default:
      // Recommended = quality, rating volume and value blended together.
      return arr.sort((a, b) => {
        const sa = a.score * 10 + Math.log10(a.reviews + 10) * 6 + (a.vip ? 9 : 0) - q(a).nightly / 55;
        const sb = b.score * 10 + Math.log10(b.reviews + 10) * 6 + (b.vip ? 9 : 0) - q(b).nightly / 55;
        return sb - sa;
      });
  }
}

/** Facet counts so the sidebar can show live numbers. */
export function facetCounts(list, search) {
  const out = { types: {}, stars: {}, amenities: {}, areas: {}, rating: {}, payment: {}, chains: {} };
  list.forEach((h) => {
    out.types[h.type] = (out.types[h.type] || 0) + 1;
    const chain = brandOf(h.name)?.key;
    if (chain) out.chains[chain] = (out.chains[chain] || 0) + 1;
    out.stars[h.stars] = (out.stars[h.stars] || 0) + 1;
    out.areas[h.area] = (out.areas[h.area] || 0) + 1;
    h.amenities.forEach((a) => { out.amenities[a] = (out.amenities[a] || 0) + 1; });
    [9, 8, 7].forEach((r) => { if (h.score >= r) out.rating[r] = (out.rating[r] || 0) + 1; });
    if (h.rooms.some((r) => r.refundable)) out.payment.refundable = (out.payment.refundable || 0) + 1;
    if (h.rooms.some((r) => r.payLater)) out.payment.paylater = (out.payment.paylater || 0) + 1;
  });
  return out;
}

export const propertyTypeList = () => PROPERTY_TYPES.map((t) => ({ key: t.key, label: t.label }));

/* ------------------------------------------------- home page selections */

/** Highest-value deals across a handful of marquee destinations. */
export function weekendDeals(n = 3) {
  const ids = ['san-diego', 'los-angeles', 'anaheim', 'las-vegas', 'miami', 'chicago'];
  const picks = [];
  ids.forEach((id) => {
    const best = getHotels(id).filter((h) => h.memberDeal >= 15 && h.score >= 8.8)
      .sort((a, b) => b.memberDeal - a.memberDeal)[0];
    if (best) picks.push(best);
  });
  return picks.slice(0, n);
}

export function topRated(destId, n = 4) {
  return getHotels(destId).slice().sort((a, b) => b.score - a.score).slice(0, n);
}
