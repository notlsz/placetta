// The days people keep, reckoned by the calendars they keep them by: the moon in China, Korea and Vietnam, the Islamic and the
// Hebrew year, Easter in the west and in the east. One short code for each, so a holiday can be written down once for all years.
export const DAY = 864e5, of = (y, m, d) => Date.UTC(y, m - 1, d);
export const easter = y => { const a = y % 19, b = y / 100 | 0, c = y % 100, d = b >> 2, e = b % 4, f = (b + 8) / 25 | 0, g = (b - f + 1) / 3 | 0, h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114; return of(y, n / 31 | 0, n % 31 + 1); };
/** Easter in the east is reckoned by the old calendar, thirteen days behind. */
export const pascha = y => { const d = (19 * (y % 19) + 15) % 30, e = (2 * (y % 4) + 4 * (y % 7) - d + 34) % 7, n = d + e + 114; return of(y, n / 31 | 0, n % 31 + 1) + 13 * DAY; };
/** Holi, Rakhi and Diwali follow the moon and the sun together, so they are written down. */
const INDIA = { holi: { 2026: '03-04', 2027: '03-23', 2028: '03-11', 2029: '03-01', 2030: '03-20', 2031: '03-09', 2032: '03-27' }, rakhi: { 2026: '08-28', 2027: '08-17', 2028: '08-05', 2029: '08-23', 2030: '08-13', 2031: '08-02', 2032: '08-20' }, diwali: { 2026: '11-08', 2027: '10-29', 2028: '10-17', 2029: '11-05', 2030: '10-26', 2031: '11-14', 2032: '11-02' } };
const moon = new Map(); let calendar;
/**
 * New moons close to midnight. Browsers miss two of them by a day, and the country decides which day it was: in 2027 the year begins
 * on the 6th of February in China and Vietnam and on the 7th in Korea, in 2030 on the 2nd in Vietnam and on the 3rd in China and Korea.
 */
const SLIP = { L: { 2027: -1, 2030: 1 }, K: { 2030: 1 }, V: { 2027: -1 } };
/** The day a date of the lunar calendar falls on, in the lunar year that begins in year `y`. In China (L), Korea (K) or Vietnam (V). */
export function lunar(y, m, d, where = 'L') {
  const key = `${where}${y}.${m}.${d}`; if (moon.has(key)) return moon.get(key); calendar ??= new Intl.DateTimeFormat('en-u-ca-chinese', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' }); let out = null, last = null;
  for (let t = of(y, 1, 15) + (m - 1) * 29 * DAY; t < of(y, 1, 15) + m * 31 * DAY + 60 * DAY; t += DAY) { const p = Object.fromEntries(calendar.formatToParts(t).map(x => [x.type, x.value])); if (+p.relatedYear !== y || p.month !== String(m)) { if (last != null) break; continue; } last = t; if (+p.day === d) { out = t; break; } }
  /* a short month has no thirtieth day */ out ??= last; if (m === 1) out += (SLIP[where][y] ?? 0) * DAY; if (m === 12 && d > 28) out = Math.min(out, lunar(y + 1, 1, 1, where) - DAY); moon.set(key, out); return out;
}
const books = new Map(), KIND = { H: ['en-u-ca-islamic-umalqura', 'numeric'], J: ['en-u-ca-hebrew', 'long'] };
/** The day a date of the Islamic (H9-1) or Hebrew (JNisan-15) calendar falls on, the first time in year `y`. */
export function elsewhen(kind, y, m, d) {
  const key = kind + y; if (!books.has(key)) { const [loc, month] = KIND[kind], f = new Intl.DateTimeFormat(loc, { timeZone: 'UTC', month, day: 'numeric' }), b = new Map(); for (let t = of(y, 1, 1); t < of(y + 1, 1, 1); t += DAY) { const p = Object.fromEntries(f.formatToParts(t).map(x => [x.type, x.value])), k = `${p.month.replace('Adar II', 'Adar')}-${parseInt(p.day, 10)}`; if (!b.has(k)) b.set(k, t); } books.set(key, b); }
  const b = books.get(key); return b.get(`${m}-${d}`) ?? b.get(`${m}-${d - 1}`) ?? null;
}
/** Qingming, and the two days in Japan on which day and night are equal, follow the sun, and move by one day. */
const SUN = { Q3: y => of(y, 3, Math.floor(20.8431 + .242194 * (y - 1980)) - ((y - 1980) >> 2)), Q4: y => of(y, 4, Math.floor(y % 100 * .2422 + 4.81) - (y % 100 >> 2)), Q9: y => of(y, 9, Math.floor(23.2488 + .242194 * (y - 1980)) - ((y - 1980) >> 2)) };
/**
 * 12-24. E-2: two days before Easter. O1: the day after Easter in the east. N11-4-4: the fourth Thursday of November, N5-5-1: the last
 * Monday of May. W06-19-5: the first Friday from the 19th of June. L1-1: the moon as China reckons it, K1-1 as Korea, V1-1 as Vietnam
 * does. H9-1, JTishri-1: the Islamic and the Hebrew year.
 * Fdiwali-25: before Diwali. Q3, Q4, Q9: the sun.
 */
export function day(s, y) {
  const c = s[0], first = (a, w) => a + ((w - new Date(a).getUTCDay() + 7) % 7) * DAY; if (c === 'E') return easter(y) + +s.slice(1) * DAY; if (c === 'O') return pascha(y) + +s.slice(1) * DAY; if (c === 'Q') return SUN[s](y);
  if (c === 'N') { const [m, n, w] = s.slice(1).split('-').map(Number), t = first(of(y, m, 1), w) + (n - 1) * 7 * DAY; return new Date(t).getUTCMonth() === m - 1 ? t : t - 7 * DAY; }
  if (c === 'W') { const [m, d, w] = s.slice(1).split('-').map(Number); return first(of(y, m, d), w); }
  if (c === 'F') { const [, k, n] = /^F([a-z]+)([+-]\d+)?$/.exec(s), at = INDIA[k]?.[y]; return at ? of(y, ...at.split('-').map(Number)) + +(n ?? 0) * DAY : null; }
  if (c === 'H' || c === 'J') { const [m, d] = s.slice(1).split('-'); return elsewhen(c, y, c === 'H' ? String(+m) : m, +d); }
  const moons = c in SLIP, [m, d] = (moons ? s.slice(1) : s).split('-').map(Number); return moons ? lunar(y, m, d, c) : of(y, m, d);
}
/** All of these days in one year. The last days of a lunar year fall into the next one. */
export const daysOf = (list, y) => new Set(list.flatMap(s => [day(s, y), s[0] in SLIP ? day(s, y - 1) : null]).filter(t => t != null && new Date(t).getUTCFullYear() === y));
