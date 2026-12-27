import { REGIONS, regionFor, speaks } from '../core/regions.js';
import { PAGES as KEYS, colorOf, pageOf } from '../core/share.js';
import { tongue } from '../core/tongue.js';
/** The versions of the website: which country, which of its languages, which color, and what stands above the headline. */
export const SITES = Object.fromEntries(KEYS.map(k => { const [cc, two] = k.split('-'), region = cc.toUpperCase(), lang = two ? speaks(region).find(l => l.split('-')[0] === two) : REGIONS[region]?.lang ?? 'en'; return [k, { region, lang, color: k === 'ca-fr' ? 'sky' : colorOf(region), thing: cc, two: !!two }]; }));
/** The language of a page the way browsers and search engines want to hear it: "ar-SA", "zh-HK". */
export const langOf = k => { const { region, lang } = SITES[k]; return region === 'EU' ? 'en' : `${tongue(lang) === 'nb' ? 'nb' : lang.split('-')[0]}-${region}`; };
/** The country in its own words. Where there are several languages, the language as well. */
export function nameOf(k) { const { region, lang } = SITES[k], say = (type, x) => new Intl.DisplayNames([lang], { type, style: region === 'HK' ? 'short' : 'long' }).of(x), n = region === 'EU' ? 'Europe' : say('region', region), many = KEYS.filter(x => x.split('-')[0] === k.split('-')[0]).length > 1; return many ? `${n} (${say('language', lang.split('-')[0])})` : n; }
/** All of them for the picker, each in its own words, in the order of the alphabet. */
export const names = () => KEYS.map(k => [k, nameOf(k)]).sort((a, b) => a[1].localeCompare(b[1]));
/** Where somebody is and what they read, as far as a page can tell without asking anybody: the clock first, the language after that. */
export const guess = (tz = '', langs = []) => { const wish = String(langs[0] ?? ''); return pageOf(regionFor(tz, wish), wish); };
/** The region a page counts in: its own, or for the page for all of Europe the one its reader is in. */
export const regionOf = (k, tz = '', lang = '') => { const r = SITES[k].region; if (r !== 'EU') return r; const own = regionFor(tz, lang); return REGIONS[own]?.eu || ['CH', 'NO', 'GB'].includes(own) ? own : 'EU'; };
/** The pictures Meg's first screen shows, fetched before somebody gets there. */
export const FACES = ['logo', ...'chat tasks made routine pad friends grow gear mic file screen'.split(' ').map(x => `i-${x}`), ...['sun', 'sky', 'rose', 'leaf'].flatMap(c => [`${c}-rest`, `${c}-play`]), 'sun-raise', 'sun-point', 'ink-raise'].map(x => `art/${x}.webp`);
