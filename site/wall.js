// The owner's page. A list that was started free: the link to send, who has tapped, and what keeping it costs. Once paid: the proof, the last blanks on the posters,
// and every file, built on this device.
import { wall, clean, news, LANGS, TRADES } from './rules.js';
import { layout, BOOKLET } from './sheet.js';
import { make as el, fmt, some, mine as hangFirst, stackUp, view, closeOutside } from './live.js';
import { build, BLANKS } from './pack.js';
import { crewBox } from './list.js';
const root = document.documentElement, base = root.dataset.base, lib = root.dataset.lib || base, go = root.dataset.go, J = i => JSON.parse(document.getElementById(i).textContent), B = J('b'), W = J('w'), C = J('c'), F = J('f'), CODES = ['en', 'zh', 'hant', 'es', 'vi', 'ko'], TAGS = ['en', 'zh-Hans', 'zh-Hant', 'es-US', 'vi', 'ko'], DIRS = ['', 'zh/', 'hant/', 'es/', 'vi/', 'ko/'];
const $ = s => document.querySelector(s), app = $('#app'), nav = navigator.language || '', guess = /^zh.*(tw|hk|mo|hant)/i.test(nav) ? 2 : /^zh/i.test(nav) ? 1 : /^es/i.test(nav) ? 3 : /^vi/i.test(nav) ? 4 : /^ko/i.test(nav) ? 5 : 0;
let L = guess, id = '', secret = '', D, a = {}, since = '', size = 'big', sheets = [], items = [], urls = [], busy = false, last, crew;
const b = k => B[k][L] ?? B[k][0], w = k => W[k][L] ?? W[k][0], cn = () => L === 1 || L === 2;
const store = { get: k => { try { return JSON.parse(localStorage.getItem('pnf-' + k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('pnf-' + k, JSON.stringify(v)); } catch { /* private window */ } } };

function tongue(l) {
  L = l; root.lang = TAGS[l]; document.title = `${b('title')} | Post No Fines`; document.querySelectorAll('.tongues button').forEach((x, i) => x.setAttribute('aria-pressed', i === l)); $('.top .mark').innerHTML = (l === 1 ? '<b>上墙</b>' : l === 2 ? '<b>上牆</b>' : '') + 'Post No Fines'; $('#by').textContent = w('by'); document.querySelectorAll('[data-w]').forEach(x => { x.textContent = w(x.dataset.w); });
  if ((cn() || /[\u2e80-\u9fff]/.test(a.name ?? '')) && !$('#cjk')) document.head.append(el('link', { id: 'cjk', rel: 'stylesheet', href: `${lib}fonts/${l === 2 ? 'hant' : 'zh'}.css` }));
  if (l === 5 && !$('#kor')) document.head.append(el('link', { id: 'kor', rel: 'stylesheet', href: `${lib}fonts/ko.css` }));
}
const plain = (h, sub, ...kids) => app.replaceChildren(el('section', { className: 'hero desk' }, el('div', { className: 'say' }, el('h1', { textContent: h }), sub && el('p', { className: 'sub', textContent: sub }), ...kids)));
function closed(why) {                                                    // no order, or an order that can't open
  const box = el('input', { type: 'email', id: 'mail', autocomplete: 'email', required: true, placeholder: b('email'), 'aria-label': b('email') }), say = el('p', { className: 'safe', role: 'status' }), btn = el('button', { className: 'buy', textContent: b('sendit') });
  const f = el('form', { className: 'one who', onsubmit: async e => { e.preventDefault(); btn.disabled = true; try { const r = await fetch(go, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ find: box.value, l: L }) }); if (!r.ok) throw 0; say.textContent = b('sentit'); } catch { say.textContent = b('net'); btn.disabled = false; } } }, box, btn, say);
  const known = ['clearing', 'refunded', 'over', 'unknown'].includes(why); const here = known && why !== 'unknown' ? [] : mine.get().filter(x => x.id !== id).slice(0, 6); if (here.length) btn.classList.add('ghost');
  plain(b('lost'), here.length ? '' : known ? b(why) : b('lostn'), !!here.length && el('div', { className: 'known' }, here.map(x => el('a', { className: 'buy', href: '#' + x.id, textContent: x.name || 'Post No Fines' }))), !!here.length && el('p', { className: 'sub', textContent: b(known ? why : 'lostn') }), known && why !== 'unknown' ? null : f);      // pages this device already knows come first
}
async function start() {
  id = decodeURIComponent(location.hash.slice(1)); secret = ''; tongue(L); if (/^pnf_[A-Za-z0-9]{26}$/.test(id)) return begun(); if (!/^cs_(live|test)_[A-Za-z0-9]+$/.test(id)) return closed(''); plain(b('wait'));
  let o; try { const [r, d] = await Promise.all([fetch(`${go}?s=${encodeURIComponent(id)}`), D ?? fetch(lib + 'data.json').then(x => x.json())]); D = d; o = await r.json(); } catch { return plain(b('wait'), b('net')); }
  if (o.l != null) tongue(o.l); if (!o.ok) { closed(o.why); if (o.why === 'clearing') setTimeout(start, 20000); return; }
  secret = o.k ?? ''; mine.set([{ id, name: o.a.name, l: o.l, a: { trade: o.a.trade, staff: o.a.staff, crew: o.a.crew, city: o.a.city } }, ...mine.get().filter(x => x.id !== secret && x.id !== id)]);      // this device remembers its own pages
  if (o.over) { a = o.a; tongue(L); crew = await crewBox({ ...me(), over: true }); return app.replaceChildren(crew.box); }
  since = o.since; last = store.get(id)?.made; a = { ...o.a, ...(store.get(id)?.blanks ?? {}) }; for (const k of BLANKS) a[k] ??= ''; tongue(L); await document.fonts.load('900 40px "Big Shoulders Display"').catch(() => {}); await page();
}
const mine = { get: () => store.get('mine') ?? [], set: l => store.set('mine', l.slice(0, 40)) };
const post = body => fetch(go, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) }).then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.why ?? r.status), { why: j.why }); return j; });
async function begun() {                                                   // a list nobody has paid for: everything works, and it is erased after 60 days
  const own = mine.get().find(x => x.id === id); if (own) tongue(own.l); plain(own ? b('ch') : b('wait')); let r;
  try { const [x, d] = await Promise.all([post({ s: id, crew: { op: 'list', ...(own ? { shop: own.name, a: own.a, l: own.l, ...(own.pay ? { look: true } : {}) } : {}) } }), D ?? fetch(lib + 'data.json').then(x => x.json())]); r = x; D = d; }
  catch (e) { return e.why === 'erased' || e.why === 'unknown' ? plain(b('lost'), b('erased'), el('a', { className: 'buy', href: home(), textContent: b('morec') })) : plain(b('wait'), e.why === 'slow' ? b('slow') : e.why === 'over' ? b('over') : b('net')); }
  if (r.paid) { location.hash = r.paid; return; }
  a = clean({ ...r.a, city: r.a.city || own?.a.city || '' }); if (!D.places.some(p => p.id === a.city) && a.city !== 'other') a.city = ''; tongue(own ? own.l : r.l); await document.fonts.load('900 40px "Big Shoulders Display"').catch(() => {}); await freePage(r, own);
}
const home = q => `${base}${DIRS[L]}${root.dataset.live ? '' : 'index.html'}${q ? '#' + q : ''}`, food = () => !!TRADES[a.trade], team = t => L === 0 && F.team.includes(a.trade) ? t.replace(/\bcrew\b/g, 'team').replace(/\bCrew\b/g, 'Team') : t;
async function freePage(r, own) {
  const price = own?.from ? 29 : F.price[+food()], label = fmt(B.keepb[L][+food()], price), done = () => { mine.set([{ ...own, id, name: a.name, l: L, a: { trade: a.trade, staff: a.staff, crew: a.crew, city: a.city } }, ...mine.get().filter(x => x.id !== id)]); };
  const pay = async e => {
    e?.preventDefault(); const btn = $('#pay'), say = $('#say-pay'); if (busy) return; if (food() && !a.city) { $('#keep').scrollIntoView({ behavior: 'smooth' }); $('#city')?.focus({ preventScroll: true }); $('#city')?.closest('.box').classList.add('ask1'); say.textContent = b('keepc'); return; }
    busy = true; for (const x of [btn, $('#keepit')]) { x.disabled = true; x.textContent = w('opening'); } done();
    try { const j = await post({ a, l: L, k: id, ...(own?.from ? { from: own.from } : {}) }); mine.set(mine.get().map(x => x.id === id ? { ...x, pay: true } : x)); location.href = j.url; } catch (x) { console.error(x); say.textContent = w('failed'); busy = false; for (const y of [btn, $('#keepit')]) { y.disabled = false; y.textContent = label; } }
  };
  const edit = again => { const nm = el('input', { type: 'text', maxLength: 80, value: a.name, 'aria-label': b('name') }), n = el('input', { type: 'number', min: 1, max: 5000, inputMode: 'numeric', value: a.staff, 'aria-label': w('staff') }), f = el('details', { className: 'edit' }, el('summary', { textContent: b('edit') }), el('div', {}, el('label', { className: 'box' }, nm), el('label', { className: 'box' }, el('span', { textContent: w('staff') }), n), chips('crew', w('crew'))));
    f.addEventListener('input', () => { a.name = nm.value.replace(/\s+/g, ' ').trimStart().slice(0, 80); a.staff = Math.max(1, Math.round(Number(n.value)) || 1); a.crew = [...f.querySelectorAll('input[name=crew]:checked')].map(x => x.value); done(); again(); hang(); }); return f; };
  const day = new Date(r.until + 'T12:00').toLocaleDateString(['en-US', 'zh-Hans', 'zh-Hant', 'es-US', 'vi', 'ko'][L], { month: 'long', day: 'numeric' });
  crew = await crewBox({ ...me(), free: { first: r.people, date: day, label, edit, keep: () => (food() ? $('#keep').scrollIntoView({ behavior: 'smooth' }) : pay()) } });
  const place = p => cn() ? `${p.n[L]} ${p.n[0].replace(', outside any city', ' unincorporated')}` : p.n[0], city = food() && el('label', { className: 'box wide' }, el('span', { textContent: w('city') }), el('select', { id: 'city', onchange: e => { a.city = e.target.value; e.target.closest('.box').classList.remove('ask1'); $('#say-pay').textContent = b('keepn'); done(); hang(); } }, [['', b('keepc')], ...D.places.map(p => [p.id, place(p)]), ['other', w('other')]].map(([v, t]) => el('option', { value: v, selected: a.city === v, textContent: t }))));
  const stack = food() && el('button', { type: 'button', className: 'stack', id: 'stack', 'aria-label': w('viewer'), onclick: () => view(sheets, items, a, W, o()) });
  const hang = () => { if (!food()) return; items = wall(a, D); sheets = mine1(layout(items, size)); stackUp(stack, sheets, a, o()); };
  app.replaceChildren(crew.box, el('section', { className: 'hero desk white keep' + (food() ? '' : ' alone'), id: 'keep' }, el('div', { className: 'say' }, el('h2', { textContent: fmt(b('keeph'), price) }), el('p', { className: 'sub', textContent: team(F.keep[L][+food()]).replace(/\[(.*?)\]/, Date.now() > Date.UTC(2027, 0, 25, 17) ? '' : '$1').replace(/ {2,}/g, ' ') })),
    food() ? el('div', { className: 'stage' }, stack) : el('div', { className: 'stage' }, el('div', { className: 'paper' }, el('b', { textContent: 'Who got the 2027 notices' }), el('p', { textContent: a.name || 'My business' }), el('ul', {}, [['Maria', 'Español'], ['Linh', 'Tiếng Việt'], ['Wei', '简体中文']].map(([x, y]) => el('li', {}, el('b', { textContent: x }), el('span', { textContent: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) }), el('span', { textContent: y })))))),
    el('form', { className: 'ask', onsubmit: pay }, city, el('button', { className: 'buy', id: 'pay', textContent: label }), el('p', { className: 'safe', id: 'say-pay', role: 'status', textContent: b('keepn') }))), el('p', { className: 'plain', lang: 'en', textContent: F.plain }));
  hang(); stack && stack.classList.add('live');
}
const mine1 = s => hangFirst(s, L);
const me = () => ({ food: food(), session: id, secret, go, base, page: root.dataset.crew || 'crew/', answers: () => a, D, L, B, C, save });

const box = (k, label, p = {}) => el('label', { className: 'box' + (p.wide === false ? '' : ' wide') }, el('span', { textContent: label }), el('input', { id: k, name: k, type: p.type ?? 'text', maxLength: 160, autocomplete: 'off', value: a[k] ?? '', ...(p.type ? { inputMode: 'numeric', min: p.min ?? 1, max: p.max ?? 5000 } : {}) }));
const chips = (k, label) => el('fieldset', {}, el('legend', { textContent: label }), el('div', { className: 'chips' }, Object.entries(LANGS).filter(([l]) => l !== 'en').map(([l, t]) => el('label', {}, el('input', { type: 'checkbox', name: k, value: l, checked: (a[k] ?? []).includes(l), 'aria-label': t }), el('span', { textContent: { zh: '简体', hant: '繁體' }[l] ?? t })))));
const pick = (k, label, opts, cls = '') => el('label', { className: 'box' + cls }, el('span', { textContent: label }), el('select', { id: k, name: k }, opts.map(([v, t]) => el('option', { value: v, selected: a[k] === v, textContent: t }))));
const tick = k => el('label', { className: 'true' }, el('input', { type: 'checkbox', name: k, checked: !!a[k] }), el('span', { textContent: b(k) }));
const ext = (href, textContent) => el('a', { className: 'out', href, target: '_blank', rel: 'noopener', textContent });
async function page() {
  if (!food()) {                                                          // the proof alone: a place that doesn't serve food
    crew = await crewBox(me()); return app.replaceChildren(crew.box, el('section', { className: 'last' }, el('h2', { textContent: b('moreo') }), el('p', { className: 'lead', textContent: b('morep') }), el('a', { className: 'buy', id: 'again', href: `${base}${DIRS[L]}${a.trade}/${root.dataset.live ? '' : 'index.html'}`, textContent: b('morec') })));
  }
  const place = p => cn() ? `${p.n[L]} ${p.n[0].replace(', outside any city', ' unincorporated')}` : p.n[0], button = (kind, cls = 'buy') => el('button', { className: cls, type: 'button', id: 'get-' + kind, onclick: () => save(kind) }), say = k => el('p', { className: 'safe', id: 'say-' + k, role: 'status' });
  const days = el('div', { className: 'chips quick wide' }, B.days.map(d => el('button', { type: 'button', textContent: d[L], onclick: () => { $('#payday').value = d[0] + B.tail; note(); } })));
  const blanks = el('form', { className: 'ask', id: 'f1', autocomplete: 'off', onsubmit: e => { e.preventDefault(); save('posters'); } },
    el('div', { className: 'fresh wide', id: 'news', hidden: true }, el('p', { id: 'newsp' }), button('new', 'buy ghost'), say('new')), box('name', b('name')), box('payday', b('pay')), days, box('hospital', b('hospital')), box('doctor', b('doctor')), box('doctor2', b('doctor2')),
    el('details', { className: 'wide' }, el('summary', { textContent: b('comp') }), el('div', { className: 'ask' }, box('insurer', b('insurer')), box('claims', b('claims')), box('claimsPhone', b('claimsPhone')), box('manager', b('manager')), el('p', { className: 'safe', textContent: b('hurtn') }))),
    el('details', { className: 'wide' }, el('summary', { textContent: b('place') }), el('div', { className: 'ask' }, pick('city', w('city'), [...D.places.map(p => [p.id, place(p)]), ['other', w('other')]]), box('staff', w('staff'), { type: 'number', min: 0, wide: false }), chips('crew', w('crew')))),
    button('posters'), say('posters'));
  crew = await crewBox(me());
  app.replaceChildren(
    crew.box,
    el('section', { className: 'hero desk white' }, el('div', { className: 'say' }, el('h2', { textContent: b('h') }), el('p', { className: 'sub', textContent: b('sub') })), el('div', { className: 'stage' }, el('button', { type: 'button', className: 'stack', id: 'stack', 'aria-label': w('viewer'), onclick: () => view(sheets, items, a, W, o()) })), blanks),
    el('section', { className: 'today' }, el('div', {}, el('img', { className: 'rolls', src: `${lib}art/rolls.webp`, alt: '', width: 1200, height: 860, loading: 'lazy' })), el('div', {}, el('h2', { textContent: b('ph') }), el('ol', {}, B.p[L].map(t => el('li', { textContent: t }))), el('p', { className: 'links' }, ext('https://www.staples.com/services/printing/engineering-blueprints/', b('staples'))), el('p', { className: 'safe' }, b('small') + ' ', el('button', { type: 'button', className: 'plainly', id: 'size', onclick: () => { size = size === 'big' ? 'small' : 'big'; note(); $('#stack').scrollIntoView({ block: 'center', behavior: 'smooth' }); } })))),
    el('section', { className: 'faq' }, el('div', {}, el('h2', { textContent: b('ss') }), el('p', { className: 'lead', textContent: b('sn') }), button('signs'), say('signs')), el('form', { className: 'ask', id: 'f2', autocomplete: 'off', onsubmit: e => e.preventDefault() },
      pick('alcohol', b('drink'), ['none', 'meal', 'bar'].map((k, i) => [k, B.drinks[L][i]]), ' wide'), chips('menu', b('menu')), el('div', { className: 'two' }, box('sinks', b('sinks'), { type: 'number', max: 40, wide: false }), box('doors', b('doors'), { type: 'number', max: 20, wide: false })),
      el('fieldset', { className: 'trues' }, el('legend', { textContent: b('many') }), ['raw', 'buffet', 'norestroom', 'chem', 'fast'].map(tick)), el('div', { id: 'brandbox', className: 'wide' }, box('brand', b('brand'), { type: 'number', max: 50000 })))),
    el('section', { className: 'last' }, el('h2', { textContent: b('more') }), el('p', { className: 'lead', textContent: b('moren') }), el('a', { className: 'buy', id: 'again', href: home('from=' + id), textContent: b('moreb') })));
  app.addEventListener('input', note); note(); $('#stack').classList.add('live');
}
const o = () => ({ D, L, base, lib });
function note() {                                                          // whatever is typed shows on the posters at once
  const f1 = new FormData($('#f1')), f2 = new FormData($('#f2')), was = `${a.city}|${a.staff}|${a.crew}|${a.name}`; for (const k of ['name', ...BLANKS]) a[k] = String(f1.get(k) ?? '').trim(); for (const k of ['raw', 'buffet', 'norestroom', 'chem', 'fast']) a[k] = f2.has(k); for (const k of ['sinks', 'doors', 'brand']) a[k] = f2.get(k) || 1; a.staff = f1.get('staff') === '' ? 0 : f1.get('staff'); a.city = f1.get('city'); a.alcohol = f2.get('alcohol'); a.crew = f1.getAll('crew'); a.menu = f2.getAll('menu'); a = { ...a, ...clean(a) };
  store.set(id, { ...store.get(id), blanks: Object.fromEntries(BLANKS.map(k => [k, a[k]])) }); $('#brandbox').hidden = !a.fast; items = wall(a, D); sheets = mine1(layout(items, size)); stackUp($('#stack'), sheets, a, o());
  if (!busy) { $('#get-posters').textContent = some(b('get'), sheets.length); $('#get-signs').textContent = b('getS'); $('#get-new').textContent = b('getN'); } $('#say-posters').textContent = b('stay'); $('#size').textContent = size === 'big' ? b('tosmall') : b('tobig');
  const n = 1 + items.filter(i => !['crew', 'hand'].includes(i.place) || BOOKLET.has(i.id)).reduce((q, i) => q + i.copies * i.files.reduce((m, f) => m + f.p, 0), 0); $('#say-signs').textContent = fmt(b('pg'), n);
  if (was !== `${a.city}|${a.staff}|${a.crew}|${a.name}`) crew.draw(); fresh();
}
let sent = ''; function tell() { const c = clean(a), k = JSON.stringify(c); if (!go || k === sent) return; sent = k; fetch(go, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ s: id, a: c }) }).catch(() => { sent = ''; }); }      // so a letter about a change goes to the right restaurants
async function save(kind, people) {
  if (busy) return; busy = true; const btn = $('#get-' + kind), say = $('#say-' + kind), was = btn.textContent; btn.disabled = true; btn.textContent = fmt(b('making'), 0);
  try {
    const r = await build(kind, a, D, { base, lib, ui: L, size, since: from(), people, step: p => { btn.textContent = fmt(b('making'), Math.round(p * 100)); } }), nm = (a.name || 'My restaurant').replace(/['’]/g, '').replace(/[\\/:*?"<>|#%{}$!'@+`=.,&()[\];~^]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
    const file = `${nm} ${{ posters: `posters ${size === 'big' ? '36x48' : '24x36'}`, signs: 'small signs', hand: 'crew notices', new: 'new notices', proof: 'proof of notices' }[kind]} 2027.pdf`, blob = new Blob([r.bytes], { type: 'application/pdf' }), u = URL.createObjectURL(blob); urls.push(u); if (urls.length > 4) URL.revokeObjectURL(urls.shift());
    const link = el('a', { href: u, download: file }); document.body.append(link); link.click(); link.remove(); window.pnfFile = { kind, file, url: u, sheets: r.sheets };
    if (kind === 'posters' || kind === 'new') store.set(id, { ...store.get(id), made: D.day });
    if (kind === 'posters') { last = D.day; say.textContent = fmt(b('done'), size === 'big' ? '36 × 48' : '24 × 36'); fresh(); } if (/^cs_/.test(id)) tell();
    const f = new File([blob], file, { type: 'application/pdf' }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { btn.parentNode.querySelector('.share')?.remove(); btn.after(el('button', { type: 'button', className: 'buy ghost share', textContent: b('share'), onclick: () => navigator.share({ files: [f] }).catch(() => {}) })); }
    if (/MicroMessenger/i.test(navigator.userAgent) && cn()) say.textContent = b('wx');
  } catch (e) { console.error(e); say.textContent = b('net'); }
  busy = false; btn.disabled = false; btn.textContent = was;
}
const from = () => last ?? since;
function fresh() { const l = news(items, from()); $('#news').hidden = !l.length; $('#newsp').textContent = l.length ? fmt(b('fresh'), l.map(i => i.t[L] ?? i.t[0]).join(cn() ? '、' : ', ')) : ''; }
document.querySelectorAll('.tongues button').forEach((x, i) => { x.onclick = () => { if ($('#f1')) note(); tongue(i); if ($('#f1')) page(); else { if (secret === '' && id.startsWith('pnf_')) mine.set(mine.get().map(x => x.id === id ? { ...x, l: i } : x)); start(); } }; });
closeOutside(); addEventListener('hashchange', start); start();
addEventListener('pageshow', e => { if (e.persisted) { busy = false; start(); } });      // back from Stripe's page with the browser's own button: the buttons work again, and a payment that went through is noticed
