import { REGIONS, langFor, speaks } from './regions.js';
import { tongue } from './tongue.js';
/**
 * How people pass things on, country by country. Which app they reach for, whether they like to be asked, and how soon.
 *
 * `ways` are apps that a plain link can open with the words already written. Some of the biggest have no such link: KakaoTalk,
 * WeChat, Zalo and Messenger. There the words are copied, and the button says where they go. On a phone the phone's own list of
 * apps comes first anyway. `mood` is how loud we are allowed to be: in Japan, Germany and the north nobody likes to be told to
 * recommend something, so there she waits longer, mentions it once and never again. What to say, to a friend, to the family, to a
 * group and in public, stands with each place in core/places.
 */
const APPS = {
  whatsapp: 'US CA MX BR AR CO GB IE FR DE AT CH IT ES PT NL BE LU RO GR CZ HU FI EU TR IL SA AE ZA IN BD ID MY SG AU HK PL',
  sms: 'US CA AU SE NO DK FR PH', line: 'JP TW TH', x: 'US JP SA TR ES GB IE KR TH ID IN FR NL CA AU MX AR BR ZA AE', telegram: 'IL IT IN MY SG SA AE ES BR UA ID RU', max: 'RU', threads: 'HK TW MX CO', weibo: 'CN', mail: 'DE AT CH LU HU CZ FI GR EU PT RO KR',
};
const FIRST = { US: 'sms', CA: 'sms', AU: 'sms', SE: 'sms', NO: 'sms', DK: 'sms', PH: 'sms' };
const PASTE = { KR: 'KakaoTalk', CN: '微信', VN: 'Zalo', PH: 'Messenger', BD: 'Messenger', CA: 'Messenger', PL: 'Messenger', SE: 'Messenger', NO: 'Messenger', DK: 'Messenger', AU: 'Messenger', RO: 'Messenger', BE: 'Messenger', GR: 'Messenger', HU: 'Messenger', CZ: 'Messenger' };
const NAMES = { KR: '카카오톡' }, ORDER = ['line', 'whatsapp', 'max', 'sms', 'telegram', 'threads', 'x', 'weibo', 'mail'];
/** Up to two apps for a country, the one people there use most first. */
export function ways(region) { const l = ORDER.filter(k => APPS[k].split(' ').includes(region)), f = FIRST[region]; return (f ? [f, ...l.filter(k => k !== f)] : l.length ? l : ['whatsapp', 'x']).slice(0, 2); }
/** The app people paste into, where it has no link of its own. */
export const pasteInto = region => PASTE[region] ? NAMES[region] ?? PASTE[region] : null;

const QUIET = new Set('JP DE AT CH SE NO DK FI KR NL LU'.split(' ')), WARM = new Set('US MX BR AR CO IT ES TR IL SA AE ZA IN BD TH VN ID MY PH CN'.split(' '));
export const mood = region => QUIET.has(region) ? 'quiet' : WARM.has(region) ? 'warm' : 'plain';
/** After how many finished jobs she mentions it, and after how many days she may do so once more. Nothing after that. */
const PACE = { warm: { after: 2, again: 21 }, plain: { after: 3, again: 45 }, quiet: { after: 6, again: 0 } };
/** May she mention it now? `seen` is what she remembers of last time: { n, at, never }. */
export function mayAsk({ region, done = 0, seen, now = Date.now() }) {
  const p = PACE[mood(region)]; if (seen?.never || done < p.after) return false; if (!seen?.n) return true; return seen.n === 1 && p.again > 0 && now - seen.at > p.again * 864e5 && done >= p.after + 5;
}
/** The versions of the website, each in a folder of its own. The second part is another language of the same country. */
/**
 * Where people may write to a Meg that somebody else runs. Meta lets assistants like her onto WhatsApp only where the law makes it:
 * in the European Economic Area, the United Kingdom, Brazil and Turkey. In Japan, Thailand and Taiwan it is LINE that people use.
 */
const OPEN = new Set('AT BE DE DK ES EU FI FR GB GR HU IE IT LU NL NO PL PT RO SE CZ BR TR'.split(' ')), GREEN = new Set(['JP', 'TH', 'TW']);
export const writesIn = region => region === 'RU' ? [] /* the plan behind it is not offered there */ : [...(OPEN.has(region) ? ['whatsapp'] : []), ...(GREEN.has(region) ? ['line'] : []), ...(region === 'CN' ? [] : ['telegram'])];
/** The same for a number, by the code it begins with. */
export const mayWrite = number => /^(?:43|32|359|385|357|420|45|372|358|33|49|30|36|354|353|39|371|423|370|352|356|31|47|48|351|40|421|386|34|46|44|55|90)/.test(String(number).replace(/\D/g, ''));
const HEY = { de: 'Hallo', fr: 'Bonjour', it: 'Ciao', es: 'Hola', nl: 'Hoi', pt: 'Oi', pl: 'Cześć', ro: 'Bună', sv: 'Hej', nb: 'Hei', da: 'Hej', tr: 'Merhaba', ru: 'Привет' };
/** Links that open the chat with her, first the one most people there have. `apps` are { whatsapp: number, line: id, telegram: name }. */
export const writeLinks = (region, lang, apps = {}, gift = '') => writesIn(region).filter(k => apps[k]).slice(0, 2).map(k => k === 'whatsapp' ? ['WhatsApp', `https://wa.me/${String(apps.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(`${HEY[lang.split('-')[0]] ?? 'Hi'} Meg${gift ? ` hand-${gift}` : ''}`)}`] : k === 'line' ? ['LINE', `https://line.me/R/ti/p/${encodeURIComponent(apps.line)}`] : ['Telegram', `https://t.me/${apps.telegram}${gift ? `?start=hand-${gift}` : ''}`]);
export const PAGES = 'us us-es ca ca-fr mx br ar co gb ie fr de at ch ch-fr ch-it it es nl be be-fr pl ro ru se no dk tr eu il sa sa-en ae ae-en za in in-hi bd th vn id my my-en sg ph ph-fil au jp kr cn tw hk hk-en'.split(' ');
/**
 * The folder for somebody in a country who reads a language. What they pass on leads there, so the preview in the chat already speaks the
 * language of the two of them. Whoever reads English in Zurich or Warsaw gets the English page for all of Europe.
 */
export function pageOf(region, lang = '') {
  const l = PAGES.filter(k => k.split('-')[0] === region.toLowerCase()), want = tongue(langFor(region, lang)), eu = REGIONS[region]?.eu || ['EU', 'CH', 'NO'].includes(region), says = k => { const [cc, two] = k.split('-'), R = cc === 'eu' ? 'EU' : cc.toUpperCase(); return tongue(two ? speaks(R).find(x => x.split('-')[0] === two) : REGIONS[R].lang); };
  return l.find(k => says(k) === want) ?? (eu && /^en/.test(want) ? 'eu' : l[0]) ?? (eu ? PAGES.find(k => says(k) === tongue(lang) && REGIONS[k.split('-')[0].toUpperCase()]?.eu && k !== 'ie') ?? 'eu' : 'gb');
}
/**
 * One of our six colors for each country. A color says things too: yellow and blue are two camps in Hong Kong, turquoise is the Turkish
 * color, green belongs to a party in Taiwan, and nothing here takes a side in anybody's election.
 */
const COLOR = { sun: 'US CO DE AT ES BE SE KR', sky: 'GB AR RO IL PH', leaf: 'CA IE IT SA ZA BD ID AU', reef: 'FR BR TR AE TH MY HK EU', rose: 'MX PL DK IN SG JP TW RU', clay: 'NL CH NO VN CN' };
export const colorOf = region => Object.keys(COLOR).find(c => COLOR[c].split(' ').includes(region)) ?? 'sun';
/** To whom, in the order people there would rather do it: the family comes first where it does, and the public last where it is quiet. */
const KIN = new Set('IN BD ID PH VN TH MY SA AE MX CO BR IT CN TR ZA'.split(' '));
export const circles = region => KIN.has(region) ? ['family', 'friend', 'group', 'public'] : mood(region) === 'quiet' ? ['friend', 'family', 'group', 'public'] : ['friend', 'group', 'family', 'public'];
