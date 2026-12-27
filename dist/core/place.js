import { DAY, day, daysOf, of } from './dates.js';
import YEAR from './leave/year.js';
import { REGIONS } from './regions.js';
/**
 * A version for every place. Not a translation: what people there say about hands, what they are busy with this very week,
 * which errands their kind of life brings, and which services she should know by name. All of it is in core/places/, one
 * file for each country, so that somebody who lives there can put it right.
 */
const HAVE = new Set('US CA MX BR AR CO GB IE FR DE AT CH IT ES NL BE PL RO RU SE NO DK TR IL SA AE ZA IN BD TH VN ID MY SG PH AU JP KR CN TW HK'.split(' ')), got = new Map();
export const LIVES = ['work', 'study', 'family', 'shop', 'free'];
/** Which of the versions belongs to a region. Nothing for places that have none yet. */
export const placeOf = region => HAVE.has(region) ? region.toLowerCase() : REGIONS[region]?.eu || region === 'EU' ? 'eu' : null;
export async function loadPlace(region) { const f = placeOf(region); if (!f) return null; if (!got.has(f)) got.set(f, (await import(`./places/${f}.js`)).default); return got.get(f); }
/** The place in the language somebody reads: Swiss French in Lausanne, Hindi for whoever has their phone in Hindi. Null when it has no words in it. */
export function voice(place, lang) {
  if (!place) return null; const l = String(lang ?? ''), two = l.split('-')[0], fits = k => k === l || k === two || k.split('-')[0] === two && two !== 'zh' || k === 'zh-HK' && l === 'zh-TW', k = [place.lang, ...Object.keys(place.also ?? {})].find(fits);
  return !k ? null : k === place.lang ? place : { ...place, ...place.also[k], lang: k };
}
/** The words for somebody there who reads this language. Whoever reads English in a country of the European Union gets the ones for all of it. */
export async function wordsOf(region, lang) { return voice(await loadPlace(region), lang) ?? (REGIONS[region]?.eu && /^en\b/.test(lang ?? '') ? voice(await loadPlace('EU'), lang) : null); }

/** What is on there right now, the most pressing first: [label, what to ask, the last day]. */
export function season(place, now, tz = 'UTC') {
  if (!place) return []; const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now).map(x => [x.type, x.value])), today = of(+p.year, +p.month, +p.day), out = [];
  for (const [from, to, label, ask] of place.season) for (const y of [+p.year - 1, +p.year]) { const a = day(from, y); let b = day(to, y); if (a == null) continue; if (b == null || b < a) b = day(to, y + 1); if (b == null || b - a > 300 * DAY || today < a || today > b) continue; const year = String(new Date(b).getUTCFullYear()), put = s => s.replaceAll('{y}', year); out.push([put(label), put(ask), b]); break; }
  return out.sort((a, b) => a[2] - b[2]);
}
/** Evenings that belong to the family, or on which nobody goes out. */
const MOST = ['12-24', '12-25', '12-31', '01-01'];
/** Tells whether a date is such a day there: nobody is asked out on it, unless you name the day yourself. */
export function homeDays(place) { const l = place?.home ?? MOST, got = new Map(); return (y, m, d) => { if (!got.has(y)) got.set(y, daysOf(l, y)); return got.get(y).has(of(y, m, d)); }; }
/** The year people there would say it is: 2570 in Thailand. */
export const yearOf = (y, lang) => /^th/.test(lang ?? '') ? y + 543 : y;
/** From October until March people plan their leave, so that comes first: it is done on the spot, without a model. */
export const leaveTime = now => { const d = new Date(now), m = d.getUTCMonth(), y = d.getUTCFullYear(); return m >= 9 && y === YEAR - 1 || m <= 2 && y === YEAR; };
/** What to offer on the first screen: two things of the season, then what this kind of week brings. */
export function offers(place, { now, tz, life = 'work', n = 4, lang }) {
  const s = season(place, now, tz).slice(0, 2), l = place.life[life] ?? place.life.work, first = place.leave && leaveTime(now) ? [{ label: place.leave.replace('{y}', yearOf(YEAR, lang ?? place.lang)), act: 'leave' }] : [];
  return [...first, ...[...s, ...l].map(([label, ask]) => ({ label, ask }))].slice(0, n);
}
