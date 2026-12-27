import { rng } from './util.js';
/**
 * One day at the office, as a race. The same desk for everybody on the same day, one clock, and a sky that is as light as it really is
 * at that hour in that country. Every second at the desk is a quarter of an hour on the clock. Whoever hands over to Meg is off as soon
 * as she is done, so the earliest way home is to hand over at nine. That is the trick, and nobody is told.
 */
export const RATE = 15, WRONG = 15, MIDNIGHT = 24 * 60 - 1;

// ───────────── the desk
const PILE = ['bill', 'room', 'sign', 'file', 'tidy', 'meet'], NOT = { bill: 'wait', room: 'wait', file: 'wait', meet: 'wait shift', sign: 'twin shift', tidy: 'shift twin' };
const number = day => Math.round(Date.parse(`${day}T00:00:00Z`) / 864e5);
/** Six jobs in the order of the day, something wrong in five of them, and one more from the boss when you have your coat on. */
export function pile(day) {
  const n = number(day), r = rng(n * 977 + 5), mix = l => { const a = [...l], o = []; while (a.length) o.push(a.splice(r() * a.length | 0, 1)[0]); return o; }, fits = (jobs, kinds) => jobs.every((j, i) => !NOT[j].split(' ').includes(kinds[i])); let jobs, kinds;
  for (let i = 0; i < 400; i++) { jobs = mix(PILE); kinds = ['calm', ...mix(['popup', 'moving', 'twin', 'wait', r() < .5 ? 'shift' : 'slow'])]; if (fits(jobs, kinds)) break; }
  return [...jobs.map((job, i) => ({ job, kind: kinds[i], seed: n * 100 + i })), { job: 'stamp', kind: 'calm', seed: n * 100 + 99, boss: true }];
}
/** What is left to ask before she may finish: the job somebody would want to see before it goes out. */
export const asked = left => { for (const j of ['bill', 'file', 'meet', 'sign', 'room', 'tidy', 'stamp']) { const i = left.findIndex(x => x.job === j); if (i >= 0) return i; } return -1; };

// ───────────── the sky
/** Where the sun stands in each country, seen from its largest city, and the clock there. */
export const CITY = {
  US: [40.7, -74, 'America/New_York'], CA: [43.7, -79.4, 'America/Toronto'], MX: [19.4, -99.1, 'America/Mexico_City'], BR: [-23.5, -46.6, 'America/Sao_Paulo'], AR: [-34.6, -58.4, 'America/Argentina/Buenos_Aires'], CO: [4.7, -74.1, 'America/Bogota'],
  GB: [51.5, -.1, 'Europe/London'], IE: [53.3, -6.3, 'Europe/Dublin'], FR: [48.9, 2.4, 'Europe/Paris'], DE: [52.5, 13.4, 'Europe/Berlin'], AT: [48.2, 16.4, 'Europe/Vienna'], CH: [47.4, 8.5, 'Europe/Zurich'], IT: [45.5, 9.2, 'Europe/Rome'], ES: [40.4, -3.7, 'Europe/Madrid'], NL: [52.4, 4.9, 'Europe/Amsterdam'], BE: [50.8, 4.4, 'Europe/Brussels'], LU: [49.6, 6.1, 'Europe/Luxembourg'], PT: [38.7, -9.1, 'Europe/Lisbon'], PL: [52.2, 21, 'Europe/Warsaw'], RO: [44.4, 26.1, 'Europe/Bucharest'], RU: [55.8, 37.6, 'Europe/Moscow'], SE: [59.3, 18.1, 'Europe/Stockholm'], NO: [59.9, 10.8, 'Europe/Oslo'], DK: [55.7, 12.6, 'Europe/Copenhagen'], FI: [60.2, 24.9, 'Europe/Helsinki'], GR: [38, 23.7, 'Europe/Athens'], CZ: [50.1, 14.4, 'Europe/Prague'], HU: [47.5, 19, 'Europe/Budapest'], EU: [50.8, 4.4, 'Europe/Brussels'],
  TR: [41, 29, 'Europe/Istanbul'], IL: [32.1, 34.8, 'Asia/Jerusalem'], SA: [24.7, 46.7, 'Asia/Riyadh'], AE: [25.2, 55.3, 'Asia/Dubai'], ZA: [-26.2, 28, 'Africa/Johannesburg'], IN: [19.1, 72.9, 'Asia/Kolkata'], BD: [23.8, 90.4, 'Asia/Dhaka'], TH: [13.8, 100.5, 'Asia/Bangkok'], VN: [10.8, 106.7, 'Asia/Ho_Chi_Minh'], ID: [-6.2, 106.8, 'Asia/Jakarta'], MY: [3.1, 101.7, 'Asia/Kuala_Lumpur'], SG: [1.3, 103.8, 'Asia/Singapore'], PH: [14.6, 121, 'Asia/Manila'], AU: [-33.9, 151.2, 'Australia/Sydney'], JP: [35.7, 139.7, 'Asia/Tokyo'], KR: [37.6, 127, 'Asia/Seoul'], CN: [31.2, 121.5, 'Asia/Shanghai'], TW: [25, 121.6, 'Asia/Taipei'], HK: [22.3, 114.2, 'Asia/Hong_Kong'],
};
const RAD = Math.PI / 180, ahead = new Map();
/** Hours before Greenwich on that day, summer time and all. */
const offset = (tz, day) => { const k = tz + day; if (!ahead.has(k)) { const at = new Date(`${day}T12:00:00Z`), p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(at).map(x => [x.type, +x.value])); ahead.set(k, (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - at) / 36e5); } return ahead.get(k); };
/** How high the sun stands, in degrees, and how far it has come from one side to the other, 0 to 1. South of the equator it goes the other way round. */
export function sun(region, day, min) {
  const [lat, lon, tz] = CITY[region] ?? CITY.EU, n = Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${day.slice(0, 4)}-01-01T00:00:00Z`)) / 864e5) + 1, b = 360 / 365 * (n - 81) * RAD, tilt = 23.44 * Math.sin(b) * RAD, late = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const h = (min / 60 - offset(tz, day) + lon / 15 + late / 60 - 12) * 15 * RAD, up = Math.asin(Math.sin(lat * RAD) * Math.sin(tilt) + Math.cos(lat * RAD) * Math.cos(tilt) * Math.cos(h)) / RAD, x = .5 + h / Math.PI; return { up, x: lat < 0 ? 1 - x : x };
}
/** One color for the whole sky, from the height of the sun. It turns from one to the next, there are never two at once. */
const SKY = [[34, '#3fa5ff'], [18, '#62b8ff'], [7.5, '#8fd0ff'], [3, '#ffc61a'], [-.8, '#ff8a3a'], [-3.5, '#ff6fae'], [-8, '#8a63ff', 1], [-14, '#3a2f9d', 1], [-91, '#161c42', 1]];
export const sky = up => { const [, color, dark] = SKY.find(s => up >= s[0]); return { color, dark: !!dark }; };

// ───────────── how late it got
/** What kind of evening that was. */
export const verdict = (out, till) => out < 11 * 60 ? 'early' : out <= till * 60 ? 'ontime' : out < 22 * 60 ? 'late' : 'night';
/** The clock on the wall as people there write it, without a zero in front: the hour, and what stands behind it where they say morning and afternoon. */
export function clock(min, lang = 'en') {
  const p = new Intl.DateTimeFormat(lang, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).formatToParts(Date.UTC(2027, 0, 4, 0, Math.round(Math.min(MIDNIGHT, min)))), i = p.findIndex(x => x.type === 'hour'), j = p.findIndex(x => x.type === 'minute'), half = p.find(x => x.type === 'dayPeriod')?.value ?? '', main = p.slice(i, j + 1).map(x => x.value).join('').replace(/^[0٠०০](?=.)/, '');
  return { main, half, first: !!half && p.findIndex(x => x.type === 'dayPeriod') < i, text: p.map(x => x.value).join('').replace(/^[0٠०০](?=\p{N})/u, '').replace(/[\u202f ]/g, '\u00a0') };
}

// ───────────── what a friend gets
/** The day and the time in an address, and nothing else: the same desk for both of you. */
export const pack = (day, out) => `${day.replaceAll('-', '')}-${Math.round(out)}`;
export function unpack(hash) { const m = /^#?(\d{4})(\d\d)(\d\d)-(\d{1,4})$/.exec(String(hash ?? '')); if (!m) return null; const day = `${m[1]}-${m[2]}-${m[3]}`, out = +m[4]; return Number.isFinite(Date.parse(`${day}T00:00:00Z`)) && out >= 6 * 60 && out <= MIDNIGHT ? { day, out } : null; }
