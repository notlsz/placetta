/* ==========================================================================
   sellers.js, where a search is really on sale.

   One search in, the sellers that can book it out, each with an address that
   opens them with the search already filled in: the place, the dates, the
   people. Nothing is sold here and nothing is earned: these are plain links.

   Only formats the sellers themselves read are used, and every entry says
   what it fills in (`fills`), so the page never claims more than the link
   does. Pure: no DOM, no network (server/live.test.mjs). Used by the travel
   page and by Odelia in the app (src/travel).
   ========================================================================== */

const enc = encodeURIComponent;
const q = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => `${enc(k)}=${enc(v)}`).join('&');
const day = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
/** 2027-01-10 as 01/10/2027, and as 270110. */
const us = (s) => `${s.slice(5, 7)}/${s.slice(8, 10)}/${s.slice(0, 4)}`;
const short = (s) => s.slice(2).replace(/-/g, '');
/** "San Jose, California" as San-Jose--California, the way Airbnb writes a place. */
const dashed = (s) => s.split(',').map((p) => p.trim().replace(/\s+/g, '-')).filter(Boolean).join('--');
const code = (s) => (/^[A-Z]{3}$/.test(s || '') ? s : '');
/** Ctrip and Trip.com look a flight up by city, with the airport beside it. */
const METRO = { PVG: 'SHA', PEK: 'BJS', PKX: 'BJS', JFK: 'NYC', LGA: 'NYC', EWR: 'NYC', HND: 'TYO', NRT: 'TYO', KIX: 'OSA', ITM: 'OSA', ICN: 'SEL', GMP: 'SEL', LHR: 'LON', LGW: 'LON', STN: 'LON', CDG: 'PAR', ORY: 'PAR', DCA: 'WAS', IAD: 'WAS', ORD: 'CHI', MDW: 'CHI', FCO: 'ROM', MXP: 'MIL', LIN: 'MIL', IAH: 'HOU', HOU: 'HOU', GIG: 'RIO', GRU: 'SAO', EZE: 'BUE', YYZ: 'YTO', YUL: 'YMQ', ARN: 'STO', TFU: 'CTU' };
const city = (c) => (METRO[c] || c).toLowerCase();

/* The same seller in the reader's language, where it has one. */
const BOOKING = { zh: 'zh-cn', hant: 'zh-tw', ja: 'ja', ko: 'ko', es: 'es', fr: 'fr', de: 'de', it: 'it', pt: 'pt-pt', nl: 'nl', ru: 'ru', ar: 'ar', tr: 'tr', th: 'th', vi: 'vi', id: 'id' };
const GOOGLE = { zh: 'zh-CN', hant: 'zh-TW' };
const hl = (lang) => GOOGLE[lang] || lang || 'en';

const people = (a) => ({ adults: Math.max(1, a.adults || 1), kids: a.children || [], rooms: Math.max(1, a.rooms || 1) });

/** Every seller for this search, the one to try first first. */
export function sellers(a) {
  const lang = a.lang || 'en';
  const china = lang === 'zh';
  const to = (a.to || '').trim();
  const has = day(a.start);
  const back = day(a.end) && a.end > a.start;
  const { adults, kids, rooms } = people(a);
  const all = ['place', 'dates', 'people'];
  const out = [];
  const add = (id, name, url, fills = all) => out.push({ id, name, url, fills });

  if (a.kind === 'stays' && to) {
    const dates = has && back;
    add('booking', 'Booking.com', `https://www.booking.com/searchresults${BOOKING[lang] ? `.${BOOKING[lang]}` : ''}.html?${q({ ss: to, checkin: dates ? a.start : '', checkout: dates ? a.end : '', group_adults: adults, group_children: kids.length, no_rooms: rooms })}${kids.map((k) => `&age=${k}`).join('')}`);
    const egds = { destination: to, startDate: dates ? a.start : '', endDate: dates ? a.end : '', adults, rooms, children: kids.map((k) => `1_${k}`).join(',') };
    add('expedia', 'Expedia', `https://www.expedia.com/Hotel-Search?${q(egds)}`);
    add('hotels', 'Hotels.com', `https://www.hotels.com/Hotel-Search?${q(egds)}`);
    add('google-hotels', 'Google Hotels', `https://www.google.com/travel/search?${q({ q: `hotels near ${to}`, hl: hl(lang) })}`, ['place']);
  }

  if (a.kind === 'homes' && to) {
    const dates = has && back;
    add('airbnb', 'Airbnb', `https://www.airbnb.com/s/${enc(dashed(to))}/homes?${q({ checkin: dates ? a.start : '', checkout: dates ? a.end : '', adults, children: kids.length || '' })}`);
    add('vrbo', 'Vrbo', `https://www.vrbo.com/search?${q({ destination: to, startDate: dates ? a.start : '', endDate: dates ? a.end : '', adults })}`);
    add('booking', 'Booking.com', `https://www.booking.com/searchresults${BOOKING[lang] ? `.${BOOKING[lang]}` : ''}.html?${q({ ss: to, checkin: dates ? a.start : '', checkout: dates ? a.end : '', group_adults: adults, group_children: kids.length, no_rooms: rooms, nflt: 'privacy_type=3' })}`);
  }

  if (a.kind === 'flights' && code(a.fromCode) && code(a.toCode) && has) {
    const f = a.fromCode, t = a.toCode, round = back && !a.oneway;
    const n = adults + kids.length;
    const cabin = { economy: 'economy', premium: 'premiumeconomy', business: 'business', first: 'first' }[a.cabin] || 'economy';
    const ctrip = `https://flights.ctrip.com/online/list/${round ? 'round' : 'oneway'}-${city(f)}-${city(t)}?${q({ depdate: round ? `${a.start}_${a.end}` : a.start, cabin: { economy: 'y_s', premium: 'y_s', business: 'c_f', first: 'c_f' }[a.cabin] || 'y_s', adult: adults, child: kids.length, infant: 0 })}`;
    if (china) add('ctrip', '携程', ctrip);
    add('google-flights', 'Google Flights', `https://www.google.com/travel/flights?${q({ q: `Flights from ${f} to ${t} on ${a.start}${round ? ` through ${a.end}` : ' one way'}`, hl: hl(lang) })}`, ['place', 'dates']);
    add('trip', 'Trip.com', `https://www.trip.com/flights/showfarefirst?${q({ dcity: city(f), acity: city(t), dairport: METRO[f] ? f.toLowerCase() : '', aairport: METRO[t] ? t.toLowerCase() : '', ddate: a.start, rdate: round ? a.end : '', triptype: round ? 'rt' : 'ow', class: { economy: 'y', premium: 's', business: 'c', first: 'f' }[a.cabin] || 'y', quantity: n })}`);
    add('kayak', 'KAYAK', `https://www.kayak.com/flights/${f}-${t}/${a.start}${round ? `/${a.end}` : ''}${cabin === 'economy' ? '' : `/${{ premiumeconomy: 'premium' }[cabin] || cabin}`}/${adults}adults${kids.length ? `/children-${kids.map((k) => (k < 2 ? '1L' : k)).join('-')}` : ''}`);
    add('skyscanner', 'Skyscanner', `https://www.skyscanner.com/transport/flights/${f.toLowerCase()}/${t.toLowerCase()}/${short(a.start)}/${round ? `${short(a.end)}/` : ''}?${q({ adultsv2: adults, cabinclass: cabin, childrenv2: kids.join('|') })}`);
    add('expedia', 'Expedia', `https://www.expedia.com/Flights-Search?${q({ trip: round ? 'roundtrip' : 'oneway', leg1: `from:${f},to:${t},departure:${us(a.start)}TANYT`, leg2: round ? `from:${t},to:${f},departure:${us(a.end)}TANYT` : '', passengers: `adults:${adults},children:${kids.length},seniors:0,infantinlap:Y`, mode: 'search' })}`);
  }

  if (a.kind === 'cars' && (code(a.toCode) || to) && has && back) {
    const where = code(a.toCode) || dashed(to).replace(/--/g, ',');
    add('kayak', 'KAYAK', `https://www.kayak.com/cars/${where}/${a.start}/${a.end}`, ['place', 'dates']);
    add('turo', 'Turo', `https://turo.com/us/en/search?${q({ location: to || a.toCode, startDate: us(a.start), startTime: '10:00', endDate: us(a.end), endTime: '10:00' })}`, ['place', 'dates']);
  }

  if (a.kind === 'things' && to) {
    add('getyourguide', 'GetYourGuide', `https://www.getyourguide.com/s/?${q({ q: to, date_from: has ? a.start : '', date_to: back ? a.end : has ? a.start : '' })}`, ['place', 'dates']);
    add('viator', 'Viator', `https://www.viator.com/searchResults/all?${q({ text: to })}`, ['place']);
    add('klook', china ? '客路' : 'Klook', `https://www.klook.com/${china ? 'zh-CN/' : ''}search/result/?${q({ query: to })}`, ['place']);
  }

  if (a.kind === 'trains' && to && a.from) add('google-maps', 'Google Maps', `https://www.google.com/maps/dir/?${q({ api: 1, origin: a.from, destination: to, travelmode: 'transit', hl: hl(lang) })}`, ['place']);

  if (a.kind === 'transfers' && to) {
    const at = a.lat != null && a.lng != null ? { 'dropoff[latitude]': a.lat, 'dropoff[longitude]': a.lng } : {};
    add('uber', 'Uber', `https://m.uber.com/ul/?${q({ action: 'setPickup', pickup: 'my_location', 'dropoff[formatted_address]': to, ...at })}`, ['place']);
    add('google-maps', 'Google Maps', `https://www.google.com/maps/dir/?${q({ api: 1, origin: a.from || '', destination: to, travelmode: 'driving', hl: hl(lang) })}`, ['place']);
  }

  if (a.kind === 'cruises') {
    add('cruisecritic', 'Cruise Critic', 'https://www.cruisecritic.com/', []);
    add('expedia-cruises', 'Expedia Cruises', 'https://www.expedia.com/Cruises', []);
  }
  return out;
}

/** A flight and a room together are two searches: nobody sells both from a link. */
export function packageOf(a) {
  return {
    flights: sellers({ ...a, kind: 'flights' }),
    stays: sellers({ ...a, kind: 'stays' }),
  };
}
