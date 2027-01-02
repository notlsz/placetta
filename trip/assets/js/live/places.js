/* ==========================================================================
   places.js, what the search bar offers as somebody types, in the live build.
   The places we know, then the supplier's own list when hotels are on sale,
   and always the words as they were typed: a real search takes any place.
   ========================================================================== */

import { DESTINATIONS, label } from '../data/geo.js';
import { call, onSale } from '../core/live.js';
import { airfieldLabel, findAirfields, airfieldOf, airfield } from './airports.js';
import { lang, w } from './words.js';

const plain = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const seen = new Map();   // what the supplier said for these letters

const known = (q) => {
  const t = plain(q);
  const list = t ? DESTINATIONS.filter((d) => plain(d.city).startsWith(t) || plain(d.region).startsWith(t) || plain(d.country).startsWith(t)) : DESTINATIONS;
  const out = list.slice(0, 6).map((d) => ({ id: d.id, title: d.city, sub: `${d.region}, ${d.country}`, icon: 'building', raw: d, label: label(d) }));
  // and every city with an airport of its own, in English or Chinese
  if (t) for (const a of findAirfields(q, 12)) if (!out.some((x) => plain(x.title) === plain(a.city) || x.title === a.zh) && (plain(a.city).startsWith(t) || a.zh.startsWith(q.trim()))) out.push({ id: `a:${a.code}`, title: lang() === 'en' ? a.city : a.zh, sub: a.country === a.city ? '' : a.country, icon: 'building', raw: { id: `a:${a.code}` }, label: a.country === a.city ? a.city : `${a.city}, ${a.country}` });
  return out.slice(0, 6);
};
/** A place picked from that second list, by its id: its city and its country's name. */
export const cityOf = (id) => (String(id || '').startsWith('a:') ? airfield(id.slice(2)) : null);
const typed = (q) => ({ id: `t:${q.trim()}`, title: w().type(q.trim()), sub: w().typeSub, icon: 'search', raw: { id: `t:${q.trim()}` }, label: q.trim() });

export const livePlaces = {
  heading: (kind) => (kind === 'dest' ? w().popular : w().airports),
  dests(q) {
    const t = q.trim();
    if (!t) return known('');
    const more = (seen.get(plain(t)) || []).map((p) => ({ id: `g:${p.id}`, title: p.name, sub: p.where, icon: 'pin', raw: { id: `g:${p.id}` }, label: p.where ? `${p.name}, ${p.where}` : p.name }));
    const first = known(t);
    const names = new Set(first.map((x) => plain(x.title)));
    return [...first, ...more.filter((x) => !names.has(plain(x.title)))].slice(0, 6).concat(typed(t));
  },
  airports: (q) => findAirfields(q).map((a) => ({
    id: a.code, title: `${lang() === 'en' ? a.city : a.zh} (${a.code})`, sub: `${a.name}, ${a.country}`, icon: 'plane', raw: a, label: airfieldLabel(a, lang() !== 'en'),
  })),
  /** Asks the supplier as somebody types; `then` is called when there is more to show. */
  more(q, then) {
    const t = plain(q);
    if (t.length < 3 || seen.has(t)) return () => {};
    const timer = setTimeout(async () => {
      if (!(await onSale()).hotels) return;
      const r = await call('places', { q: q.trim() }, { ms: 6000 }).catch(() => null);
      if (r) { seen.set(t, r.places); then(); }
    }, 260);
    return () => clearTimeout(timer);
  },
  /** Words typed and never picked from the list: the place they name exactly, else themselves. */
  resolve(kind, text) {
    const t = text.trim();
    if (!t) return null;
    if (kind === 'airport') { const a = airfieldOf(t); return a ? { id: a.code, label: airfieldLabel(a, lang() !== 'en'), raw: a } : null; }
    const d = DESTINATIONS.find((x) => plain(label(x)) === plain(t) || plain(x.city) === plain(t));
    return d ? { id: d.id, label: label(d), raw: d } : typed(t);
  },
};
