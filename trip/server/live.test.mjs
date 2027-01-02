/* node server/live.test.mjs: the live build's own parts that need no browser: the links to real sellers, the airports, the
   words. The pages themselves are walked in a browser by Placetta's scripts/trip-live-test.mjs. */
import { sellers, packageOf } from '../assets/js/live/sellers.js';
import { AIRFIELDS, airfieldOf, findAirfields, isoOf } from '../assets/js/live/airports.js';
import { AIRPORTS } from '../assets/js/data/geo.js';
import { WORDS, barWords, langOf } from '../assets/js/live/words.js';

let pass = 0, fail = 0;
const ok = (c, name, got = '') => { if (c) pass++; else { fail++; console.log(`FAIL ${name}`, got); } };
const url = (list, id) => list.find((s) => s.id === id)?.url || '';
const Q = { start: '2027-03-10', end: '2027-03-13', adults: 2 };

/* sellers */
const stay = sellers({ kind: 'stays', to: '41-28 Main St, Flushing, NY', ...Q, children: [5, 9], rooms: 2 });
ok(stay.every((s) => new URL(s.url).protocol === 'https:' && s.name && Array.isArray(s.fills)), 'every seller is an https address with a name');
ok(/ss=41-28%20Main%20St%2C%20Flushing%2C%20NY&checkin=2027-03-10&checkout=2027-03-13&group_adults=2&group_children=2&no_rooms=2&age=5&age=9$/.test(url(stay, 'booking')), 'Booking.com: the address, the nights, everyone and their rooms', url(stay, 'booking'));
ok(/destination=41-28.*startDate=2027-03-10&endDate=2027-03-13&adults=2&rooms=2&children=1_5%2C1_9$/.test(url(stay, 'expedia')), 'Expedia', url(stay, 'expedia'));
ok(url(sellers({ kind: 'stays', to: 'San Jose', ...Q, lang: 'zh' }), 'booking').includes('searchresults.zh-cn.html'), 'a Chinese reader gets the seller in Chinese');
const fly = sellers({ kind: 'flights', fromCode: 'PVG', toCode: 'JFK', ...Q, cabin: 'business' });
ok(fly.length === 5 && url(fly, 'kayak') === 'https://www.kayak.com/flights/PVG-JFK/2027-03-10/2027-03-13/business/2adults', 'KAYAK: route, days, class, people', url(fly, 'kayak'));
ok(/\/pvg\/jfk\/270310\/270313\/\?adultsv2=2&cabinclass=business$/.test(url(fly, 'skyscanner')), 'Skyscanner writes a day in six numbers', url(fly, 'skyscanner'));
ok(/dcity=sha&acity=nyc&dairport=pvg&aairport=jfk&ddate=2027-03-10&rdate=2027-03-13&triptype=rt&class=c&quantity=2$/.test(url(fly, 'trip')), 'Trip.com goes by city, with the airport beside it', url(fly, 'trip'));
ok(decodeURIComponent(url(fly, 'expedia')).includes('leg1=from:PVG,to:JFK,departure:03/10/2027TANYT&leg2=from:JFK,to:PVG,departure:03/13/2027TANYT'), 'Expedia writes a day the American way', url(fly, 'expedia'));
ok(decodeURIComponent(url(fly, 'google-flights')).includes('Flights from PVG to JFK on 2027-03-10 through 2027-03-13'), 'Google Flights is asked in words');
const one = sellers({ kind: 'flights', fromCode: 'PVG', toCode: 'JFK', ...Q, oneway: true });
ok(!one.some((s) => s.url.includes('2027-03-13') || s.url.includes('270313') || s.url.includes('03%2F13')), 'one way has no way back in any of them', one.map((s) => s.url).filter((u) => /2027-03-13|270313/.test(u)));
ok(sellers({ kind: 'flights', fromCode: 'PVG', toCode: 'JFK', ...Q, lang: 'zh' })[0].id === 'ctrip', 'in China Ctrip comes first');
ok(!sellers({ kind: 'flights', fromCode: 'PVG', toCode: '', ...Q }).length && !sellers({ kind: 'flights', fromCode: 'PVG', toCode: 'JFK' }).length && !sellers({ kind: 'stays', to: '' }).length, 'nothing is offered for a search that says nothing');
ok(sellers({ kind: 'stays', to: 'San Jose', start: '2027-03-13', end: '2027-03-10' }).every((s) => !/check(in|out)|Date=/.test(s.url)), 'dates the wrong way round are left out, not sent');
ok(!sellers({ kind: 'stays', to: '"><script>alert(1)</script>', ...Q }).some((s) => /[<>"]/.test(s.url)), 'nothing typed gets out of an address');
const both = packageOf({ fromCode: 'PVG', toCode: 'SFO', to: 'San Francisco', ...Q }); ok(both.flights.length && both.stays.length, 'a flight and a room are two lists');

/* airports */
ok(AIRFIELDS.length > 200 && new Set(AIRFIELDS.map((a) => a.code)).size === AIRFIELDS.length, 'over two hundred airports, each once');
ok(AIRFIELDS.every((a) => /^[A-Z]{3}$/.test(a.code) && a.city && a.name && /[\u4e00-\u9fff]/.test(a.zh) && /^[A-Z]{2}$/.test(isoOf(a.country))), 'each with its city in both languages and its country', AIRFIELDS.filter((a) => !isoOf(a.country)).slice(0, 3));
ok(!AIRPORTS.filter((a) => !['EYW', 'JTR', 'RAK'].includes(a.code)).some((a) => airfieldOf(a.code)?.city !== a.city && !['Bali', 'Maui'].includes(a.city)), 'the sample catalogue\'s are among them, under the same city', AIRPORTS.filter((a) => airfieldOf(a.code)?.city !== a.city).map((a) => a.code));
ok(findAirfields('san j')[0].code === 'SJC' && findAirfields('上海').map((a) => a.code).join() === 'PVG,SHA' && findAirfields('sao')[0].code === 'GRU' && findAirfields('jfk')[0].code === 'JFK', 'found by code, by city, in Chinese, without accents');
ok(airfieldOf('San Jose (SJC)').code === 'SJC' && airfieldOf('XNA').code === 'XNA' && airfieldOf('旧金山').code === 'SFO' && !airfieldOf('zzzzqq'), 'what was typed is read, a code nobody listed too');

/* words */
const keys = (x, p = '') => Object.entries(x).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${p}${k}.`) : [`${p}${k}:${typeof v}`]));
ok(keys(WORDS.en).join() === keys(WORDS.zh).join() && keys(WORDS.zh).join() === keys(WORDS.hant).join(), 'the same words in each language', keys(WORDS.en).filter((k) => !keys(WORDS.zh).includes(k)));
ok(Object.keys(barWords('zh')).join() === Object.keys(barWords('hant')).join() && barWords('en') === null, 'and in the search bar');
ok(WORDS.hant.hotelCode.includes('飯店') && !/[\u8fd9\u9152]/.test(JSON.stringify(WORDS.hant)), 'Traditional is Traditional, and a hotel is a 飯店');
ok(langOf('zh-CN') === 'zh' && langOf('zh-TW') === 'hant' && langOf('en-US', 'zh-Hant') === 'hant' && langOf('fr') === 'en' && langOf('zh-CN', 'en') === 'en', 'what was chosen comes before the browser');
ok(!/[\u2014\u00b7\u2022]/.test(JSON.stringify([WORDS, barWords('zh')])), 'no dashes or dots between words');

console.log(`${pass} passed${fail ? `, ${fail} failed` : ''}`);
process.exit(fail ? 1 : 0);
