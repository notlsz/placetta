/* ==========================================================================
   brands.js, hotel chain recognition.

   Chains do not sell through public APIs; their inventory reaches platforms
   like this one through wholesalers (Hotelbeds, LiteAPI, Duffel Stays carry
   Marriott, Hilton, IHG, Accor properties). What a platform CAN do is
   recognise the brand in a property's name and let travellers filter by it,
   exactly as Booking.com's "Hotel chains" facet does. Matching is
   word-boundary, so "Grandview West" is never a W Hotel.
   ========================================================================== */

export const CHAIN_GROUPS = [
  { key: 'marriott', label: 'Marriott Bonvoy', brands: [
    'JW Marriott', 'Ritz-Carlton', 'St. Regis', 'Sheraton', 'Westin', 'Le Meridien', 'Le Méridien',
    'Autograph Collection', 'Renaissance', 'Courtyard', 'Residence Inn', 'Fairfield', 'Four Points',
    'Moxy', 'Marriott', '^W ', '^The W '] },
  { key: 'hilton', label: 'Hilton Honors', brands: [
    'Waldorf Astoria', 'Conrad', 'Canopy', 'Hilton Garden Inn', 'DoubleTree', 'Embassy Suites',
    'Hampton', 'Tru by Hilton', 'Homewood Suites', 'Hilton'] },
  { key: 'ihg', label: 'IHG One Rewards', brands: [
    'InterContinental', 'Kimpton', 'Hotel Indigo', 'Crowne Plaza', 'Holiday Inn Express',
    'Holiday Inn', 'Staybridge', 'Candlewood', 'Six Senses', 'Regent '] },
  { key: 'hyatt', label: 'World of Hyatt', brands: [
    'Park Hyatt', 'Grand Hyatt', 'Andaz', 'Thompson', 'Hyatt Regency', 'Hyatt Place', 'Hyatt House', 'Hyatt'] },
  { key: 'accor', label: 'Accor', brands: [
    'Raffles', 'Fairmont', 'Sofitel', 'Pullman', 'Swissotel', 'Swissôtel', 'Movenpick', 'Mövenpick',
    'Novotel', 'Mercure', 'Ibis'] },
  { key: 'wyndham', label: 'Wyndham Rewards', brands: [
    'Wyndham', 'Ramada', 'Days Inn', 'Super 8', 'La Quinta', 'Travelodge', 'Wingate', 'Microtel'] },
  { key: 'choice', label: 'Choice Hotels', brands: [
    'Comfort Inn', 'Comfort Suites', 'Quality Inn', 'Clarion', 'Econo Lodge', 'Sleep Inn', 'Cambria'] },
  { key: 'bw', label: 'Best Western', brands: ['Best Western'] },
  { key: 'radisson', label: 'Radisson', brands: [
    'Radisson Blu', 'Radisson RED', 'Radisson', 'Park Inn', 'Country Inn'] },
  { key: 'jinjiang', label: 'Jin Jiang', brands: ['Jin Jiang', 'Jinjiang Inn', 'Vienna Hotel', 'Metropolo'] },
  { key: 'hworld', label: 'H World (Huazhu)', brands: ['Hanting', 'Ji Hotel', 'Orange Hotel', 'IntercityHotel'] },
  { key: 'shangrila', label: 'Shangri-La', brands: ['Shangri-La', 'Kerry Hotel', 'Traders Hotel'] },
  { key: 'luxury', label: 'Luxury collections', brands: [
    'Four Seasons', 'Mandarin Oriental', 'Peninsula', 'Rosewood', 'Aman ', 'Banyan Tree',
    'Kempinski', 'Oberoi', 'Taj ', 'Langham', 'Bulgari', 'EDITION'] },
];

const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Pattern -> regex. '^' anchors to the name start; a trailing space in the
    pattern requires a following word; everything matches on word boundaries. */
function compile(pattern) {
  const anchored = pattern.startsWith('^');
  const body = anchored ? pattern.slice(1) : pattern;
  const tail = body.endsWith(' ') ? '\\s+\\S' : '\\b';
  return new RegExp(`${anchored ? '^' : '\\b'}${esc(body.trim())}${tail}`, 'i');
}

/* Longest pattern first, so "Hilton Garden Inn" beats "Hilton". */
const MATCHERS = CHAIN_GROUPS.flatMap((g) =>
  g.brands.map((b) => ({ group: g.key, label: g.label, brand: b.replace(/^\^/, '').trim(), re: compile(b) })))
  .sort((a, b) => b.brand.length - a.brand.length);

const memo = new Map();

/** The chain a property name belongs to, or null. Memoised per name. */
export function brandOf(name) {
  const key = String(name || '');
  if (memo.has(key)) return memo.get(key);
  let hit = null;
  for (const m of MATCHERS) {
    if (m.re.test(key)) { hit = { key: m.group, label: m.label, brand: m.brand }; break; }
  }
  memo.set(key, hit);
  return hit;
}

export const chainLabel = (key) => CHAIN_GROUPS.find((g) => g.key === key)?.label || key;

/* --------------------------------------------------- generated catalogue */
/** Branded names for the generated catalogue, so the chain facet works in
    every city the way it does on the live sites. Roughly the real-world mix:
    heavy on the big loyalty groups, a sprinkling of luxury flags. */
const GEN_WEIGHTS = [
  ['marriott', 22], ['hilton', 20], ['ihg', 16], ['accor', 12], ['hyatt', 9],
  ['wyndham', 7], ['choice', 5], ['bw', 3], ['radisson', 3], ['luxury', 3],
];

export function brandedName(r, city) {
  let n = r.float(0, GEN_WEIGHTS.reduce((s, [, w]) => s + w, 0));
  let groupKey = GEN_WEIGHTS[0][0];
  for (const [k, w] of GEN_WEIGHTS) { n -= w; if (n <= 0) { groupKey = k; break; } }
  const group = CHAIN_GROUPS.find((g) => g.key === groupKey);
  const brand = r.pick(group.brands.filter((b) => !b.startsWith('^') && !b.endsWith(' ')));
  const spot = r.pick(['', '', ' Downtown', ' City Center', ' Airport', ' Waterfront', ' Old Town']);
  return `${brand} ${city}${spot}`;
}
