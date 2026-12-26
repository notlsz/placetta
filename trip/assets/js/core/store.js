/* ==========================================================================
   store.js, application state, persisted to localStorage
   ========================================================================== */

import { setCurrency, todayISO, addDays, uid, iso, today } from './util.js';
import { memberCashback, bestCashback } from '../data/membership.js';

const KEY = 'tripbytor.v1';

/* The Booking.com-scale roster: every major market, grouped roughly the way
   travellers scan the list - home markets first, then by continent. */
export const REGIONS = {
  US: { label: 'United States', currency: 'USD', lang: 'en' },
  GB: { label: 'United Kingdom', currency: 'GBP', lang: 'en-gb' },
  CA: { label: 'Canada', currency: 'CAD', lang: 'en' },
  AU: { label: 'Australia', currency: 'AUD', lang: 'en' },
  NZ: { label: 'New Zealand', currency: 'NZD', lang: 'en' },
  IE: { label: 'Ireland', currency: 'EUR', lang: 'en-gb' },

  CN: { label: 'China', currency: 'CNY', lang: 'zh-cn' },
  HK: { label: 'Hong Kong SAR', currency: 'HKD', lang: 'zh-tw' },
  TW: { label: 'Taiwan', currency: 'TWD', lang: 'zh-tw' },
  JP: { label: 'Japan', currency: 'JPY', lang: 'ja' },
  KR: { label: 'South Korea', currency: 'KRW', lang: 'ko' },
  SG: { label: 'Singapore', currency: 'SGD', lang: 'en' },
  MY: { label: 'Malaysia', currency: 'MYR', lang: 'ms' },
  TH: { label: 'Thailand', currency: 'THB', lang: 'th' },
  VN: { label: 'Vietnam', currency: 'VND', lang: 'vi' },
  ID: { label: 'Indonesia', currency: 'IDR', lang: 'id' },
  PH: { label: 'Philippines', currency: 'PHP', lang: 'tl' },
  IN: { label: 'India', currency: 'INR', lang: 'hi' },

  SA: { label: 'Saudi Arabia', currency: 'SAR', lang: 'ar' },
  AE: { label: 'United Arab Emirates', currency: 'AED', lang: 'ar' },
  QA: { label: 'Qatar', currency: 'QAR', lang: 'ar' },
  KW: { label: 'Kuwait', currency: 'KWD', lang: 'ar' },
  BH: { label: 'Bahrain', currency: 'BHD', lang: 'ar' },
  OM: { label: 'Oman', currency: 'OMR', lang: 'ar' },
  JO: { label: 'Jordan', currency: 'JOD', lang: 'ar' },
  EG: { label: 'Egypt', currency: 'EGP', lang: 'ar' },
  IL: { label: 'Israel', currency: 'ILS', lang: 'he' },
  TR: { label: 'Turkiye', currency: 'TRY', lang: 'tr' },

  DE: { label: 'Germany', currency: 'EUR', lang: 'de' },
  FR: { label: 'France', currency: 'EUR', lang: 'fr' },
  IT: { label: 'Italy', currency: 'EUR', lang: 'it' },
  ES: { label: 'Spain', currency: 'EUR', lang: 'es' },
  PT: { label: 'Portugal', currency: 'EUR', lang: 'pt' },
  NL: { label: 'Netherlands', currency: 'EUR', lang: 'nl' },
  BE: { label: 'Belgium', currency: 'EUR', lang: 'nl' },
  AT: { label: 'Austria', currency: 'EUR', lang: 'de' },
  CH: { label: 'Switzerland', currency: 'CHF', lang: 'de' },
  SE: { label: 'Sweden', currency: 'SEK', lang: 'sv' },
  NO: { label: 'Norway', currency: 'NOK', lang: 'no' },
  DK: { label: 'Denmark', currency: 'DKK', lang: 'da' },
  FI: { label: 'Finland', currency: 'EUR', lang: 'fi' },
  IS: { label: 'Iceland', currency: 'ISK', lang: 'is' },
  PL: { label: 'Poland', currency: 'PLN', lang: 'pl' },
  CZ: { label: 'Czechia', currency: 'CZK', lang: 'cs' },
  HU: { label: 'Hungary', currency: 'HUF', lang: 'hu' },
  RO: { label: 'Romania', currency: 'RON', lang: 'ro' },
  BG: { label: 'Bulgaria', currency: 'BGN', lang: 'bg' },
  GR: { label: 'Greece', currency: 'EUR', lang: 'el' },
  HR: { label: 'Croatia', currency: 'EUR', lang: 'hr' },
  RS: { label: 'Serbia', currency: 'EUR', lang: 'sr' },
  SK: { label: 'Slovakia', currency: 'EUR', lang: 'sk' },
  SI: { label: 'Slovenia', currency: 'EUR', lang: 'sl' },
  LT: { label: 'Lithuania', currency: 'EUR', lang: 'lt' },
  LV: { label: 'Latvia', currency: 'EUR', lang: 'lv' },
  EE: { label: 'Estonia', currency: 'EUR', lang: 'et' },
  UA: { label: 'Ukraine', currency: 'UAH', lang: 'uk' },

  MX: { label: 'Mexico', currency: 'MXN', lang: 'es-mx' },
  BR: { label: 'Brazil', currency: 'BRL', lang: 'pt-br' },
  AR: { label: 'Argentina', currency: 'ARS', lang: 'es-ar' },
  CL: { label: 'Chile', currency: 'CLP', lang: 'es' },
  CO: { label: 'Colombia', currency: 'COP', lang: 'es' },
  PE: { label: 'Peru', currency: 'PEN', lang: 'es' },

  ZA: { label: 'South Africa', currency: 'ZAR', lang: 'en' },
};

/* Booking.com's language roster, each shown in its own script. The picker
   stores the choice; interface copy ships in English until per-language
   dictionaries are added. */
export const LANGS = {
  en: 'English (US)', 'en-gb': 'English (UK)',
  de: 'Deutsch', nl: 'Nederlands', fr: 'Français',
  es: 'Español', 'es-ar': 'Español (AR)', 'es-mx': 'Español (MX)', ca: 'Català',
  it: 'Italiano', pt: 'Português (PT)', 'pt-br': 'Português (BR)',
  no: 'Norsk', fi: 'Suomi', sv: 'Svenska', da: 'Dansk',
  cs: 'Čeština', hu: 'Magyar', ro: 'Română', pl: 'Polski',
  el: 'Ελληνικά', ru: 'Русский', tr: 'Türkçe', bg: 'Български',
  ar: 'العربية', he: 'עברית', uk: 'Українська',
  hr: 'Hrvatski', sr: 'Srpski', sk: 'Slovenčina', sl: 'Slovenščina',
  lt: 'Lietuvių', lv: 'Latviski', et: 'Eesti', is: 'Íslenska',
  ja: '日本語', 'zh-cn': '简体中文', 'zh-tw': '繁體中文', ko: '한국어',
  th: 'ภาษาไทย', vi: 'Tiếng Việt', id: 'Bahasa Indonesia', ms: 'Bahasa Malaysia',
  tl: 'Filipino', hi: 'हिन्दी',
};

/* The ladder. `min` is trip elements completed; `back` is the cashback rate
   the tier earns, and `perks` is what the tier actually unlocks. */
export const TIERS = [
  { key: 'blue',     name: 'Blue',     min: 0,  color: '#1668e3', back: 0.02,
    perks: ['Member prices on selected stays', '2% back in TorCash', 'Price alerts and saved searches'] },
  { key: 'silver',   name: 'Silver',   min: 5,  color: '#9fabb9', back: 0.03,
    perks: ['3% back in TorCash', 'Priority support queue', 'Free cancellation reminders'] },
  { key: 'gold',     name: 'Gold',     min: 15, color: '#e0b64b', back: 0.05,
    perks: ['5% back in TorCash', 'Room upgrade requested on every stay', 'Dedicated support line'] },
  { key: 'platinum', name: 'Platinum', min: 30, color: '#7f8ea3', back: 0.07,
    perks: ['7% back in TorCash', 'Late checkout requested automatically', 'No booking fees on flights'] },
  { key: 'diamond',  name: 'Diamond',  min: 60, color: '#5bc8de', back: 0.09,
    perks: ['9% back in TorCash', 'Airport lounge pass twice a year', 'Free seat selection on flights'] },
  { key: 'blackdiamond', name: 'Black Diamond', min: 120, color: '#12151d', back: 0.12,
    perks: ['12% back in TorCash', 'Named travel manager, reachable 24/7', 'Complimentary airport transfer once a year'] },
];

function defaults() {
  const ci = addDays(todayISO(), 1);
  return {
    user: null,
    favorites: [],
    bookings: [],
    recentSearches: [],
    alerts: [],
    viewed: [],
    messages: 2,
    settings: { region: 'US', lang: 'en', currency: 'USD', dataSource: 'live' },
    search: {
      stays: {
        dest: 'Diamond Bar, California, United States', destId: 'diamond-bar',
        checkin: ci, checkout: addDays(ci, 1),
        rooms: [{ adults: 2, children: [] }],
        addFlight: false, addCar: false,
        flexible: null,
      },
      flights: {
        trip: 'round', from: 'Los Angeles (LAX)', fromId: 'LAX',
        to: 'New York (JFK)', toId: 'JFK',
        depart: addDays(todayISO(), 14), return: addDays(todayISO(), 18),
        adults: 1, children: 0, cabin: 'economy',
      },
      cars: {
        pickup: 'Los Angeles International Airport (LAX)', pickupId: 'LAX',
        dropoff: '', sameDrop: true,
        start: addDays(todayISO(), 7), end: addDays(todayISO(), 10),
        startTime: 600, endTime: 600,
      },
      transfers: {
        from: 'Los Angeles Intl. (LAX)', fromId: 'LAX',
        to: 'Los Angeles', toId: 'los-angeles',
        date: addDays(todayISO(), 7), time: 600, passengers: 2, trip: 'one',
      },
      trains: {
        from: 'London (London St Pancras Intl)', fromId: 'LDN',
        to: 'Paris (Paris Gare du Nord)', toId: 'PAR',
        date: addDays(todayISO(), 7), cls: 'standard', passengers: 1,
      },
      things: { dest: 'San Diego, California, United States', destId: 'san-diego', date: addDays(todayISO(), 7) },
      cruises: { dest: 'Caribbean', port: 'Miami, Florida', month: iso(new Date(today().getFullYear(), today().getMonth() + 2, 1)) },
    },
    checkout: null,
    membership: null,
  };
}

let state = load();
const subs = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const saved = JSON.parse(raw);
    const base = defaults();
    const merged = {
      ...base, ...saved,
      settings: {
        ...base.settings,
        ...(saved.settings || {}),
        // Live inventory became the default; carry old saves across unless
        // the traveller explicitly chose the generated catalogue themselves.
        dataSource: saved.settings?.dataSourceChosen ? saved.settings.dataSource : 'live',
      },
      search: {
        stays: { ...base.search.stays, ...(saved.search?.stays || {}) },
        flights: { ...base.search.flights, ...(saved.search?.flights || {}) },
        cars: { ...base.search.cars, ...(saved.search?.cars || {}) },
        things: { ...base.search.things, ...(saved.search?.things || {}) },
        cruises: { ...base.search.cruises, ...(saved.search?.cruises || {}) },
        transfers: { ...base.search.transfers, ...(saved.search?.transfers || {}) },
        trains: { ...base.search.trains, ...(saved.search?.trains || {}) },
      },
    };
    // Never restore a stay search that has already fallen into the past.
    if (merged.search.stays.checkin < todayISO()) {
      merged.search.stays.checkin = base.search.stays.checkin;
      merged.search.stays.checkout = base.search.stays.checkout;
    }
    return merged;
  } catch {
    return defaults();
  }
}

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* quota, ignore */ }
}

export function getState() { return state; }

export function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }

function emit(reason) { subs.forEach((fn) => fn(state, reason)); }

export function setState(patch, reason = 'update') {
  state = typeof patch === 'function' ? patch(state) : { ...state, ...patch };
  persist(); emit(reason);
}

/* ---------------------------------------------------------------- search */
export function getSearch(kind) { return state.search[kind]; }

export function setSearch(kind, patch) {
  state.search[kind] = { ...state.search[kind], ...patch };
  persist(); emit('search');
}

export function pushRecentSearch(entry) {
  const key = JSON.stringify([entry.type, entry.title, entry.sub]);
  const list = state.recentSearches.filter((r) => JSON.stringify([r.type, r.title, r.sub]) !== key);
  list.unshift({ ...entry, at: Date.now() });
  state.recentSearches = list.slice(0, 6);
  persist(); emit('recent');
}

export function pushViewed(item) {
  const list = state.viewed.filter((v) => v.id !== item.id);
  list.unshift({ ...item, at: Date.now() });
  state.viewed = list.slice(0, 12);
  persist(); emit('viewed');
}

/* ---------------------------------------------------------- price alerts */
/* A watched search: we keep the price at the moment it was tracked so the
   list can show what has happened since. */

export const isAlerted = (id) => state.alerts.some((a) => a.id === id);

export function toggleAlert(alert) {
  const has = isAlerted(alert.id);
  state.alerts = has
    ? state.alerts.filter((a) => a.id !== alert.id)
    : [{ ...alert, trackedAt: Date.now(), trackedPrice: alert.price }, ...state.alerts];
  persist(); emit('alerts');
  return !has;
}

export function removeAlert(id) {
  state.alerts = state.alerts.filter((a) => a.id !== id);
  persist(); emit('alerts');
}

/* ------------------------------------------------------------- favorites */
export const isFavorite = (id) => state.favorites.some((f) => f.id === id);

export function toggleFavorite(item) {
  const has = isFavorite(item.id);
  state.favorites = has ? state.favorites.filter((f) => f.id !== item.id)
                        : [{ ...item, at: Date.now() }, ...state.favorites];
  persist(); emit('favorites');
  return !has;
}

/* ------------------------------------------------------------------ auth */
export function signIn({ name, email }) {
  state.user = {
    id: uid('u'), name: name || email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    email, since: todayISO(), cash: 0,
  };
  persist(); emit('auth');
  return state.user;
}

export function signOut() { state.user = null; persist(); emit('auth'); }

export function updateUser(patch) {
  if (!state.user) return;
  state.user = { ...state.user, ...patch };
  persist(); emit('auth');
}

/* -------------------------------------------------------------- loyalty */
export function tripElements() {
  return state.bookings.filter((b) => b.status !== 'cancelled').length;
}

export function tier() {
  const n = tripElements();
  return [...TIERS].reverse().find((t) => n >= t.min) || TIERS[0];
}

export function nextTier() {
  const n = tripElements();
  return TIERS.find((t) => n < t.min) || null;
}

export const cashBalance = () => (state.user?.cash || 0);

/* ------------------------------------------------------------- bookings */
/** The traveller's details, remembered so they never retype them. */
export function getLastGuest() { return state.lastGuest || null; }
export function rememberGuest(g) {
  if (!g?.first) return;
  state.lastGuest = { first: g.first, last: g.last || '', email: g.email || '', phone: g.phone || '' };
  persist();
}

export function addBooking(booking) {
  const b = {
    id: booking.id || uid('bk'),
    status: 'upcoming',
    bookedAt: Date.now(),
    ...booking,
    // Assigned last so a spread can never overwrite it by accident — but a
    // caller that already holds the itinerary number (the Stripe return,
    // whose ref the payment and the supplier booking are keyed by) keeps it.
    ref: booking.ref || 'TBT-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
  };
  state.bookings = [b, ...state.bookings];
  if (b.guest?.first) rememberGuest(b.guest);
  if (state.user && b.cashApplied > 0 && !b.cashSettled) {
    // TorCash spent on this booking leaves the balance the moment it books.
    // `cashSettled` marks a balance already debited before a Stripe redirect,
    // so the money is never taken twice for one booking.
    state.user.cash = Math.max(0, Math.round(((state.user.cash || 0) - b.cashApplied) * 100) / 100);
  }
  b.cashSettled = b.cashApplied > 0 ? true : b.cashSettled;
  if (state.user && b.paid) {
    // Cashback is earned on money actually paid — never on a reservation
    // that settles at the property. The rate is stamped on the booking so
    // history stays honest after the member's plan changes, and so a
    // cancellation can take back exactly what it gave.
    const rate = bestCashback(state.membership, tier().back);
    b.cashEarned = Math.round(b.total * rate * 100) / 100;
    state.user.cash = Math.round(((state.user.cash || 0) + b.cashEarned) * 100) / 100;
  }
  persist(); emit('bookings');
  return b;
}

/** Add TorCash to the balance (Drop Guard refunds, referrals, goodwill). */
export function creditCash(amount) {
  if (!state.user || !(amount > 0)) return 0;
  state.user.cash = Math.round(((state.user.cash || 0) + amount) * 100) / 100;
  persist(); emit('auth');
  return amount;
}

/** Take TorCash out of the balance up front (before leaving for Stripe). */
export function spendCash(amount) {
  const amt = Math.round(Math.max(0, amount) * 100) / 100;
  if (!state.user || !amt) return 0;
  state.user.cash = Math.max(0, Math.round(((state.user.cash || 0) - amt) * 100) / 100);
  persist(); emit('auth');
  return amt;
}

export function updateBooking(id, patch) {
  state.bookings = state.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b));
  persist(); emit('bookings');
}

export function cancelBooking(id) {
  const b = state.bookings.find((x) => x.id === id);
  if (b && state.user) {
    // Unwind the rewards ledger exactly: cashback earned on this booking
    // goes back out, TorCash spent on it comes back in, and any Drop Guard
    // refund is reversed with the booking it protected.
    const back = (b.cashApplied || 0) - (b.cashEarned || 0) - (b.dropGuard?.credited || 0);
    state.user.cash = Math.max(0, Math.round(((state.user.cash || 0) + back) * 100) / 100);
  }
  state.bookings = state.bookings.map((x) => (x.id === id
    ? { ...x, status: 'cancelled', cancelledAt: Date.now(), cashEarned: 0, cashApplied: 0, dropGuard: null }
    : x));
  persist(); emit('bookings'); emit('auth');
}

export function getBooking(id) { return state.bookings.find((b) => b.id === id); }

/** Bookings whose travel date has passed are surfaced as completed. */
export function bookingsByBucket() {
  const t = todayISO();
  const out = { upcoming: [], completed: [], cancelled: [] };
  state.bookings.forEach((b) => {
    if (b.status === 'cancelled') out.cancelled.push(b);
    else if (b.endDate && b.endDate < t) out.completed.push(b);
    else out.upcoming.push(b);
  });
  return out;
}

/* ------------------------------------------------------------ membership */
export const getMembership = () => state.membership || null;

export function setMembership(m) {
  state.membership = m ? { since: Date.now(), ...m } : null;
  persist(); emit('membership');
}

/** Cancelling keeps the benefits until the period the member paid for ends. */
export function cancelMembership() {
  if (!state.membership) return;
  state.membership = { ...state.membership, status: 'cancelled' };
  persist(); emit('membership');
}

/* -------------------------------------------------------------- settings */
export function setSettings(patch) {
  state.settings = { ...state.settings, ...patch };
  setCurrency(state.settings.currency);
  persist(); emit('settings');
}

/* --------------------------------------------------------------- checkout */
export function setCheckout(data) { state.checkout = data; persist(); emit('checkout'); }
export function getCheckout() { return state.checkout; }
export function clearCheckout() { state.checkout = null; persist(); }

export function resetAll() {
  state = defaults();
  setCurrency(state.settings.currency);
  persist(); emit('reset');
}

/* Apply the persisted currency at boot. */
setCurrency(state.settings.currency);
