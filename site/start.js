// The free start: type the name, press once, and the crew's message is on its way. No card and no account: a secret made on this device is the owner's key.
import { crewOf } from './lock.js';
const root = document.documentElement, base = root.dataset.base, go = root.dataset.go, L = Number(root.dataset.l), W = JSON.parse(document.getElementById('w').textContent), $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const form = $('#f'), name = $('#name'), staff = $('#staff'), say = $('#say'), note = say.textContent, cn = L === 1 || L === 2, fmt = (s, ...v) => v.reduce((t, x) => t.replace('{}', () => x), s), make = (t, p = {}, ...kids) => { const e = Object.assign(document.createElement(t), p); e.append(...kids); return e; };
const mine = { get: () => { try { return JSON.parse(localStorage.getItem('pnf-mine')) ?? []; } catch { return []; } }, set: l => { try { localStorage.setItem('pnf-mine', JSON.stringify(l.slice(0, 40))); } catch { /* private window */ } } };
const from = /^cs_(live|test)_[A-Za-z0-9]+$/.exec(new URLSearchParams(location.hash.slice(1)).get('from') ?? '')?.[0], n = () => Math.min(5000, Math.max(0, Math.round(Number(staff.value)) || 0)), shop = () => name.value.replace(/\s+/g, ' ').trim().slice(0, 80);

// the secret and the crew's link are ready before the press, because a phone only opens its share sheet straight from a tap
const id = 'pnf_' + [...crypto.getRandomValues(new Uint8Array(26))].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'[b % 57]).join(''); let link = '';
crewOf(id).then(c => { link = new URL(`${base}crew/${root.dataset.live ? '' : 'index.html'}#${c.link}`, location.href).href; });
const words = () => [...['en', ...W.crew].map(k => fmt(W.msg[k], shop() || 'Post No Fines')), link].join('\n');
let busy = false; async function begin() {
  if (busy) return; if (!go) { say.textContent = W.soon; return; } busy = true;
  const a = { trade: root.dataset.trade, staff: n(), crew: W.crew, city: '' }; mine.set([{ id, name: shop(), l: L, a, ...(from ? { from } : {}) }, ...mine.get().filter(x => x.id !== id)]);
  fetch(go, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ s: id, crew: { op: 'list', shop: shop(), a, l: L } }) }).catch(() => {});      // the owner's page asks again, so a lost request is no harm
  if (link && navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ text: words() }).catch(() => {});
  location.href = `${base}wall/${root.dataset.live ? '' : 'index.html'}#${id}`;
}
form.addEventListener('submit', e => { e.preventDefault(); if (shop()) begin(); else { name.value = ''; form.reportValidity(); } });      // the crew has to see whose text it is
addEventListener('pageshow', e => { if (e.persisted) busy = false; });

// the headline counts their people, the phone ticks them off
const h = $('.say h1'), N = $('#n'), box = $('#demo'), clock = i => { const m = 554 + i; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} pm`; }; let k = 9, rest = 0;
function count() {
  const x = n(), two = W.h1[+(x !== 1)].split('|'); all('.say .ln').slice(0, two.length).forEach((e, i) => { const [p, q] = two[i].split('{}'); e.replaceChildren(p, ...(q === undefined ? [] : [make('i', { id: 'n', textContent: x }), q])); });
  all('.buy').forEach(b => { b.disabled = x < 1; }); say.textContent = x < 1 ? W.zero : note;
}
const show = () => { const t = Math.max(1, n()), step = Math.max(1, Math.round(t / 14)); if (rest-- > 0) return; k = k >= t ? 0 : Math.min(t, k + step); const done = k >= t; if (done) rest = 6; const two = W.of[+(k !== 1)], top = box.firstElementChild, ul = box.lastElementChild;
  top.className = 'tally' + (done ? ' done' : ''); top.replaceChildren(...[make('b', { textContent: done ? W.allgot : fmt(two, k, t) }), done ? null : make('span', { textContent: W.due })].filter(Boolean));
  if (!k) ul.replaceChildren(); else { ul.prepend(make('li', { className: 'in' }, make('b', { textContent: W.names[(k - 1) % W.names.length] }), make('span', { textContent: clock(k - 1) }))); while (ul.children.length > 6) ul.lastElementChild.remove(); } };
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) setInterval(() => { if (!document.hidden) show(); }, 900);
{ const lcd = $('#lcd'); let t = 18 * 60; if (lcd) setInterval(() => { if (document.hidden) return; t = t > 60 ? t - 1 : 18 * 60; lcd.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; }, 1000); }      // the rice still has a while to go
const late = Date.now() > Date.UTC(2027, 1, 2, 8); if (late) $('.sub').textContent = W.sublate; if (Date.now() > Date.UTC(2027, 0, 25, 17)) all('.soon').forEach(e => e.remove());
const try1 = () => all('.trycrew').forEach(e => { e.href = `${base}crew/${root.dataset.live ? '' : 'index.html'}#try&${new URLSearchParams({ n: shop() || all('.hey1 b')[0].textContent, l: ['en', 'zh', 'hant', 'es', 'vi', 'ko'][L], ...(root.dataset.trade === 'restaurants' ? {} : { t: root.dataset.trade }) })}`; });

// what was typed stays through a reload and into another language; lists already started are one tap away
const kept = 'pnf-typed', save = () => { try { sessionStorage.setItem(kept, JSON.stringify({ n: name.value, s: staff.value })); } catch { /* private window */ } };
try { const o = JSON.parse(sessionStorage.getItem(kept)); if (o && !from) { name.value = o.n; staff.value = o.s; } } catch { /* nothing kept */ }
{ const q = new URLSearchParams(location.hash.slice(1)); if (q.has('n')) name.value = q.get('n').slice(0, 80); if (/^\d{1,4}$/.test(q.get('s') ?? '')) staff.value = q.get('s'); }      // a link can carry a name: #n=Golden%20Wok&s=12
form.addEventListener('input', () => { count(); try1(); save(); }); count(); try1();
{ const l = mine.get()[0], a = $('#mine'); if (l && !from) { a.href = `${base}wall/${root.dataset.live ? '' : 'index.html'}#${l.id}`; a.textContent = fmt(W.mine, l.name || W.yours); a.hidden = false; } }
all('.bar .buy,.last .buy').forEach(b => { b.type = 'button'; b.onclick = () => form.requestSubmit(); }); new IntersectionObserver(([e]) => $('#bar').classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('.ask .buy'));
{ const e = $('#left'), d = Math.ceil((Date.parse('2027-01-01T08:00:00Z') - Date.now()) / 864e5); if (e) e.textContent = d > 0 ? fmt(W.left[+(d !== 1)], d) : W.past; }

// the kitchen's wall takes their name once it is near
{ const room = $('#hang'); if (room) new IntersectionObserver((e, o) => { if (!e.some(x => x.isIntersecting)) return; o.disconnect(); Promise.all([import('./head.js'), document.fonts.load('900 40px "Big Shoulders Display"')]).then(([{ html }]) => { const paint = () => { if (!shop()) return; all('#hang .sheet').forEach(s => { s.querySelectorAll(':scope>.nm').forEach(x => x.remove()); const t = document.createElement('div'); t.innerHTML = html({ name: shop(), ghost: '', place: 'California', lang: 'en' }, undefined, ''); const m = t.querySelector('.nm'); if (m) s.prepend(m); }); }; paint(); name.addEventListener('input', paint); }).catch(() => {}); }, { rootMargin: '500px' }).observe(room); }
