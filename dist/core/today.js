import DAYS from './today.data.js';
import { KINDS } from './kinds.js';
/**
 * Today's game. Everybody gets the same one, wherever they are, and Meg has played it once, before anybody saw it. The list
 * holds a year and more: the sort of game, the number it grows from, and what Meg made of it. After that it starts over.
 */
export const SECS = 30, TRIES = 3, FIRST = '2026-12-24';
export const dayKey = (now = Date.now(), tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
const count = day => Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${FIRST}T00:00:00Z`)) / 864e5);
export function gameOf(day) { const n = count(day), [kind, seed, meg] = DAYS[(n % DAYS.length + DAYS.length) % DAYS.length]; return { n: n + 1, day, kind, name: KINDS[kind], seed, meg }; }
/** How long until the next one, in milliseconds, where you are. */
export function untilNext(now, tz) { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, +x.value])); return 864e5 - (p.hour * 3600 + p.minute * 60 + p.second) * 1000; }
/** Every try as a row of hands, five for as good as Meg. Reads well in any chat, and gives nothing away. */
export const hands = (you, meg) => '✋'.repeat(Math.max(0, Math.min(5, Math.round(you / Math.max(1, meg) * 5)))) || '🤏';
