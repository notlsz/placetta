// What the code on a poster opens. No account, no server: the code carries the restaurant's answers and the day the poster was made, and this page
// compares them with the files read this morning.
import { wall, uncode, news, LANGS } from './rules.js';
const root = document.documentElement, base = root.dataset.base, lib = root.dataset.lib || base, J = id => JSON.parse(document.getElementById(id).textContent), O = J('o'), W = J('w'), app = document.getElementById('app'), TAGS = ['en', 'zh-Hans', 'zh-Hant', 'es-US'];
const el = (t, p = {}, ...kids) => { const e = Object.assign(document.createElement(t), p); e.append(...kids.flat().filter(k => k != null && k !== false)); return e; }, fmt = (s, ...v) => v.reduce((t, x) => t.replace('{}', x), s);
const nav = navigator.language || ''; let L = /^zh.*(tw|hk|mo|hant)/i.test(nav) ? 2 : /^zh/i.test(nav) ? 1 : /^es/i.test(nav) ? 3 : 0, D;
const o = k => O[k][L], cn = () => L === 1 || L === 2, day = iso => { const d = new Date(iso + 'T12:00'); return cn() ? `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日` : d.toLocaleDateString(L ? 'es-US' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' }); };
const mark = '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="60" fill="#fff"/><path d="m33 62 19 19 36-40" fill="none" stroke="#0b8049" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const now = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function draw() {
  root.lang = TAGS[L]; document.title = `${o('title')} | Post No Fines`; document.querySelectorAll('.tongues button').forEach((b, i) => { b.setAttribute('aria-pressed', i === L); b.onclick = () => { L = i; draw(); }; });
  if (cn() && !document.getElementById('cjk')) document.head.append(el('link', { id: 'cjk', rel: 'stylesheet', href: `${lib}fonts/${L === 1 ? 'zh' : 'hant'}.css` }));
  document.getElementById('by').textContent = W.by[L]; document.querySelectorAll('[data-w]').forEach(e => { e.textContent = W[e.dataset.w][L]; });
  const top = document.querySelector('.top'), shop = `${base}${['', 'zh/', 'hant/', 'es/'][L]}`, want = el('section', { className: 'last' }, el('h2', { textContent: o('want') }), el('a', { className: 'buy', href: root.dataset.live ? shop : shop + 'index.html', textContent: 'Post No Fines' }));
  const got = uncode(decodeURIComponent(location.hash.slice(1))); if (!got || !D) { top.classList.add('late'); app.replaceChildren(el('section', { className: 'state late' }, el('h1', { textContent: o('title') }), el('p', { textContent: got ? o('net') : o('none') })), want); return; }
  const { a, day: made } = got, items = wall(a, D), city = D.places.find(p => p.id === a.city), late = news(items, made), good = !late.length, link = items.find(i => i.link);
  const s = el('section', { className: 'state' + (good ? '' : ' late') }); if (good) s.innerHTML = mark; top.classList.toggle('late', !good);
  s.append(el('h1', { textContent: good ? o('good') : fmt(o('old')[+(late.length !== 1)], late.length) }), el('p', { className: 'nm', textContent: [a.name, city ? city.n[L] : ''].filter(Boolean).join(cn() ? '，' : ', ') }));
  if (good) s.append(el('p', { textContent: fmt(o('all'), items.length, D.day === now() ? o('today') : day(D.day)) })); else s.append(el('ul', {}, late.map(i => el('li', {}, i.t[L], el('span', { textContent: fmt(o('since'), day(i.files.map(f => f.since ?? '').sort().at(-1))) })))), el('a', { className: 'buy', href: `${base}wall/`, textContent: o('owner') }));
  s.append(el('p', { textContent: fmt(o('made'), day(made)) }));
  const a_ = (href, textContent) => el('a', { href, target: '_blank', rel: 'noopener', textContent }), src = i => D.signs.find(x => x.id === i.id) ?? (i.id === 'city' ? city : city?.more.find(x => x.id === i.id));
  const row = i => el('li', {}, el('b', { textContent: i.t[L] }), el('p', {}, i.link ? [fmt(o('city'), i.city[L]) + ' ', a_(i.page, new URL(i.page).hostname.replace(/^www\./, ''))] : i.own ? a_(i.page, i.law) : Object.entries(src(i)?.files ?? {}).map(([l]) => a_(`${lib}official/${i.id === 'city' ? 'city-' + city.id : i.id}/${l}.pdf`, l === 'multi' ? 'PDF' : LANGS[l]))));
  app.replaceChildren(s, el('section', { className: 'read' }, el('h2', { textContent: o('read') }), el('ul', {}, items.map(row))), want);
}
addEventListener('hashchange', draw); try { D = await (await fetch(lib + 'data.json')).json(); } catch { /* the page says so */ } draw();
