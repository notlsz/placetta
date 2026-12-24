// Which signs one restaurant has to hang, and in which languages. Pure: the shop, the buyer's page and the tests all use this file.
export const LANGS = { en: 'English', es: 'Español', zh: '简体中文', hant: '繁體中文', vi: 'Tiếng Việt', ko: '한국어', tl: 'Tagalog' };
export const PLACES = ['crew', 'kitchen', 'sink', 'door', 'guest', 'bar', 'hand'];
// Every employer owes the crew the February 1 notice. 1: serves food, so the 2027 wall is drawn for it too (engine/free.py has the same list).
export const TRADES = { restaurants: 1, 'boba-shops': 1, 'coffee-shops': 1, bakeries: 1, 'nail-salons': 0, 'hair-salons': 0, contractors: 0, 'auto-shops': 0, laundries: 0, 'cleaning-companies': 0, markets: 0, daycares: 0, 'dental-offices': 0 };
export const START = { name: '', trade: 'restaurants', city: 'san-francisco', staff: 12, crew: ['es', 'zh'], menu: ['zh'], alcohol: 'none', brand: 1, fast: false, raw: false, buffet: false, norestroom: false, chem: true, sinks: 2, doors: 1 };

const least = n => a => a.staff >= n;
export const NEED = {
  all: () => true, staff: least(1), staff5: least(5), staff10: least(10), staff20: least(20), staff50: least(50), staff100: least(100),
  chain60: a => a.brand >= 60 && a.fast, chem: a => a.staff >= 1 && a.chem, raw: a => a.raw, buffet: a => a.buffet, norestroom: a => a.norestroom,
  bar21: a => a.alcohol === 'bar', 'alcohol+staff10': a => a.alcohol !== 'none' && a.staff >= 10,
  'sf-chain': a => a.brand >= 40 && a.staff >= 20,                     // 40 places worldwide and 20 people in the city
  'berkeley-group': a => a.staff >= 10 && (a.staff >= 100 || a.brand >= 8),   // 10 people in the city and 100 across the group or its franchises
  'emeryville-fastfood': a => a.fast && a.staff >= 56,
};
const GUEST = new Set(['door', 'guest', 'bar']);
const COPIES = { wash: a => a.sinks, 'smoke-back': () => 3, smoke: a => a.doors, 'p65-food': a => a.doors, under21: a => a.doors + 1 };

// The official files for one sign in the languages asked for. English always goes up. Traditional stands in for Simplified and the other
// way round when the agency prints only one of them. `none` lists languages the agency does not print.
function pick(files, langs) {
  if (files.multi) return { got: ['multi'], none: [], as: {} };
  const got = [], none = [], as = {};                                    // as: the language each file stands in for
  for (const l of ['en', ...langs]) {
    const f = files[l] ? l : l === 'zh' && files.hant ? 'hant' : l === 'hant' && files.zh ? 'zh' : null;
    if (!f) none.push(l); else if (!got.includes(f)) { got.push(f); as[f] = l; }
  }
  return { got, none: none.filter(l => l !== 'en'), as };
}

export function clean(a) {
  const n = (x, lo, hi, d) => { x = Math.round(Number(x)); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d; };
  const langs = x => Object.keys(LANGS).filter(l => l !== 'en' && Array.isArray(x) && x.includes(l));
  return { ...START, ...a, name: String(a.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 80), trade: Object.hasOwn(TRADES, a.trade) ? a.trade : START.trade, city: String(a.city ?? START.city), staff: n(a.staff, 0, 5000, START.staff), brand: n(a.brand, 1, 50000, 1),
    crew: langs(a.crew), menu: langs(a.menu), alcohol: ['none', 'meal', 'bar'].includes(a.alcohol) ? a.alcohol : 'none', fast: !!a.fast, raw: !!a.raw, buffet: !!a.buffet, norestroom: !!a.norestroom, chem: a.chem !== false,
    sinks: n(a.sinks, 1, 40, 2), doors: n(a.doors, 1, 20, 1) };
}

export function wall(answers, D) {
  const a = clean(answers), out = [], city = D.places.find(p => p.id === a.city);
  const add = (s, extra = {}) => {
    if (!NEED[s.need](a)) return;
    const langs = GUEST.has(s.place) ? a.menu : a.crew, copies = COPIES[s.id]?.(a) ?? 1;
    const item = { id: s.id, place: s.place, need: s.need, t: s.t, agency: s.agency, law: s.law, page: s.page, copies, own: !!s.own, files: [], none: [], ...extra };
    if (s.own) {
      const o = D.own[s.id];
      if (o.strips) item.sheet = { id: s.id, langs }, item.files = [{ lang: 'en', key: s.id + '/en', p: 1, s: 'letter' }];
      else item.files = o.pages.map((l, i) => ({ lang: l === 'full' ? 'en' : l, i })).filter(x => x.lang === 'en' || langs.includes(x.lang)).map(x => ({ lang: x.lang, i: x.i, key: `${s.id}/${x.lang}`, p: 1, s: 'letter' }));
    } else {
      const every = s.id === 'traffick' ? Object.keys(LANGS).filter(l => l !== 'en') : langs;      // the county picks the third language, so print them all
      const { got, none, as } = pick(s.files, every); item.none = s.id === 'traffick' ? [] : none;
      item.files = got.map(l => ({ lang: l, as: as[l] ?? l, key: `${extra.dir ?? s.id}/${l}`, ...s.files[l] }));
    }
    out.push(item);
  };
  const state = D.signs, mw = state.findIndex(s => s.id === 'ca-mw'); if (!TRADES[a.trade]) { state.filter(s => s.place === 'hand').forEach(s => add(s)); return out; }
  state.slice(0, mw + 1).forEach(s => add(s));
  if (city && a.staff >= 1) {
    const s = { id: 'city', place: 'crew', need: 'staff', t: city.t, agency: city.n[0], law: '', page: city.page, files: city.files };
    if (Object.keys(city.files).length) add(s, { dir: 'city-' + city.id });
    else out.push({ ...s, copies: 1, own: false, link: true, rate: city.rate, since: city.since, city: city.n, files: [{ lang: 'en', key: 'link', p: 1, s: 'letter', since: city.moved }], none: [] });
    city.more.forEach(m => add(m));
  }
  state.slice(mw + 1).forEach(s => add(s));
  return out.sort((x, y) => PLACES.indexOf(x.place) - PLACES.indexOf(y.place));
}
// The notices with a file newer than `since`. The payday and emergency notices live in the poster's heading, in the owner's own words, so a new form from the state changes nothing there.
export const HEADED = new Set(['ca-payday', 'ca-emergency']);
export const news = (items, since) => items.filter(i => !HEADED.has(i.id) && i.files.some(f => f.since && f.since > since));
// What a poster's code carries: this restaurant's answers and the day it was printed. No account and no server: the page that opens works it out.
const BITS = ['fast', 'raw', 'buffet', 'norestroom', 'chem'], TALK = Object.keys(LANGS);
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
export function code(answers, day) {
  const a = clean(answers), set = x => x.map(l => TALK.indexOf(l)).join('') || '0';
  return ['1', a.city, a.staff, set(a.crew), set(a.menu), a.alcohol[0], a.brand, parseInt(BITS.map(b => +a[b]).join(''), 2).toString(36), a.sinks, a.doors, day.replaceAll('-', ''), b64(a.name)].join('.');
}
export function uncode(text) {
  const p = String(text).split('.'); if (p[0] !== '1' || p.length !== 12 || !/^\d{8}$/.test(p[10])) return null; const get = x => [...x].map(n => TALK[+n]).filter(l => l && l !== 'en'), bits = parseInt(p[7], 36).toString(2).padStart(BITS.length, '0');
  try { return { a: clean({ city: p[1], staff: p[2], crew: get(p[3]), menu: get(p[4]), alcohol: { n: 'none', m: 'meal', b: 'bar' }[p[5]], brand: p[6], ...Object.fromEntries(BITS.map((b, i) => [b, bits[i] === '1'])), sinks: p[8], doors: p[9], name: un64(p[11]) }), day: `${p[10].slice(0, 4)}-${p[10].slice(4, 6)}-${p[10].slice(6)}` }; } catch { return null; }
}
