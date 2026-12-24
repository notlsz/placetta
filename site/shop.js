// The shop: type a name and the poster on the wall is yours. One button pays for it.
import { wall, clean, START, code } from './rules.js';
import { layout } from './sheet.js';
import { make, fmt, some, mine, title, fill, stackUp, hang, view, closeOutside } from './live.js';
const root = document.documentElement, base = root.dataset.base, lib = root.dataset.lib || base, L = Number(root.dataset.l), W = JSON.parse(document.getElementById('w').textContent), $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const form = $('#f'), name = $('#name'), stack = $('#stack'), KEY = 'pnf', cn = L === 1 || L === 2;
let D, items = [], sheets = [], ghost = W.ghosts[0], from = '';                 // from: a paid page's own link, which makes the next restaurant $29

const read = () => { const f = new FormData(form); return clean({ ...START, name: name.value, city: f.get('city'), staff: f.get('staff') === '' ? 0 : f.get('staff'), alcohol: 'none', crew: f.getAll('crew'), menu: L ? [['zh'], ['hant'], ['es']][L - 1] : [] }); };
function write(a) { name.value = a.name; form.city.value = a.city; form.staff.value = a.staff; all('.chips input').forEach(c => { c.checked = a.crew.includes(c.value); }); }
const o = () => ({ D, L, base, lib, ghost });
function draw() {
  const a = read(), none = a.staff < 1; all('.buy').forEach(b => { b.disabled = none; }); if (none) { $('#sum').textContent = W.zero; $('#versus').textContent = ''; return; }
  items = wall(a, D); sheets = mine(layout(items), L); const n = f => items.filter(f).length, small = n(i => !['hand', 'crew'].includes(i.place));
  stackUp(stack, sheets, a, o()); if ($('#hang')) hang($('#hang'), sheets, a, o()); const mini = $('.pa .sheet'); if (mini) fill(mini, sheets[Math.min(1, sheets.length - 1)], a, o());
$('#sum').textContent = fmt(W.with, [some(W.posters, sheets.length), some(W.signs, small)].join(W.and)) + (cn ? '。' : '.'); $('#versus').textContent = price(fmt(W.versus, (a.staff * 500).toLocaleString('en-US')));
  const h = $('.hero h1'), N = $('#n'); if (N) h.replaceChildren(...(late1 ? W.h1late : W.h1)[+(a.staff !== 1)].split('|').flatMap(t => { const [x, y] = t.split('{}'); return [make('span', { className: 'ln' }, x, ...(y === undefined ? [] : [make('i', { id: 'n', textContent: a.staff }), y])), ' ']; }));
  all('.buy').forEach(b => { if (!b.disabled) b.textContent = price(some(W.buy, sheets.length)); }); named(a);
}
const late1 = Date.now() > Date.UTC(2027, 1, 2, 8);                        // after February 1 the page says so
const price = t => from ? t.replace('$49', '$29') : t;
let late; function named(a = read()) {                                      // the parts that only change with the name
  if (/[\u2e80-\u9fff]/.test(a.name || ghost) && !$('#cjk') && !cn) document.head.append(make('link', { id: 'cjk', rel: 'stylesheet', href: `${lib}fonts/zh.css` }));
  for (const w of ['.stack', '#hang']) all(w + ' .sheet').forEach((e, i) => title(e, sheets[i], a, o())); const mini = $('.pa .sheet'); if (mini) title(mini, sheets[Math.min(1, sheets.length - 1)], a, o());
  all('.trycrew').forEach(e => { e.href = `${base}crew/${root.dataset.live ? '' : 'index.html'}#try&${new URLSearchParams({ n: a.name || ghost, c: a.city, l: ['en', 'zh', 'hant', 'es'][L] })}`; });
  const shown = { ...a, name: a.name || ghost }, url = `${new URL(base, location.href)}ok/#${code(shown, D.day)}`, who = $('#oname'); if (!who) return;
  who.textContent = shown.name; $('#oline').textContent = fmt(W.all, items.length); $('#peek').href = url; clearTimeout(late); late = setTimeout(() => qr(url), 250);
}
let drawn, near = false; function qr(url) {                                 // a code that works: scan the screen and it opens for this restaurant
  const box = $('#qr'); if (!box || !near || drawn === url) return; if (typeof qrcode === 'undefined') { if (!$('#qrs')) document.head.append(make('script', { id: 'qrs', src: `${lib}lib/qrcode.js`, onload: () => qr(url) })); return; }
  drawn = url; const q = qrcode(0, 'L'); q.addData(url); q.make(); const n = q.getModuleCount(); let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`; box.innerHTML = `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path d="${d}"/></svg>`;
}

const key = () => 'pnf_' + [...crypto.getRandomValues(new Uint8Array(26))].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'[b % 57]).join(''); let k = key();      // the page's own key, made here, so Stripe's receipt can carry its link
const remember = a => { try { const l = JSON.parse(localStorage.getItem('pnf-mine')) ?? []; localStorage.setItem('pnf-mine', JSON.stringify([{ id: k, name: a.name, l: L, a: { trade: a.trade, staff: a.staff, crew: a.crew, city: a.city }, pay: true, ...(from ? { from } : {}) }, ...l.filter(x => x.id !== k)].slice(0, 40))); } catch { /* private window */ } };
async function buy() {
  const go = root.dataset.go, say = $('#say'), was = say.dataset.was ??= say.textContent; if (!go) { say.textContent = W.soon; return; }
  const bs = all('.buy'), text = bs[0].textContent; bs.forEach(b => { b.disabled = true; b.textContent = W.opening; }); say.textContent = was;
  try {
    const r = await fetch(go, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ a: read(), l: L, k, ...(from ? { from } : {}) }) }), j = await r.json();
    if (!r.ok || !/^https:\/\/(checkout\.stripe\.com|pay\.)/.test(j.url ?? '') && !j.test) throw new Error(j.error ?? r.status); remember(read()); location.href = j.url;
  } catch { bs.forEach(b => { b.disabled = false; b.textContent = text; }); say.textContent = W.failed; }
}

{ const days = Math.ceil((new Date(2027, 0, 1) - Date.now()) / 864e5), e = $('#left'); if (e) e.textContent = days > 0 ? some(W.left, days) : W.past; }
form.addEventListener('submit', e => { e.preventDefault(); buy(); }); all('.bar .buy,.last .buy,.today .buy').forEach(b => { b.type = 'button'; b.onclick = buy; }); stack.onclick = () => view(sheets, items, { ...read(), name: read().name || ghost }, W, o());
closeOutside();
addEventListener('pageshow', e => { if (e.persisted) { k = key(); all('.buy').forEach(b => { b.disabled = false; }); D && draw(); } });
{ // the crew taps in, one after another, and the list turns green
  const box = $('#demo'), clock = i => { const m = 554 + i; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} pm`; }; let k = 9, rest = 0;
  const show = () => { const n = Math.max(1, Math.min(5000, Math.round(Number(form.staff.value)) || 1)), step = Math.max(1, Math.round(n / 14)); if (rest-- > 0) return; k = k >= n ? 0 : Math.min(n, k + step); const done = k >= n; if (done) rest = 6; const two = W.of[+(k !== 1)];
    const top = box.firstElementChild, ul = box.lastElementChild; top.className = 'tally' + (done ? ' done' : ''); top.replaceChildren(...[make('b', { textContent: done ? W.allgot : fmt(two, ...(two.split('{}').length > 2 ? [k, n] : [n])) }), done ? null : make('span', { textContent: W.due })].filter(Boolean));
    if (!k) ul.replaceChildren(); else { ul.prepend(make('li', { className: 'in' }, make('b', { textContent: W.names[(k - 1) % W.names.length] }), make('span', { textContent: clock(k - 1) }))); while (ul.children.length > 6) ul.lastElementChild.remove(); } };
  if (box && !matchMedia('(prefers-reduced-motion:reduce)').matches) setInterval(() => { if (!document.hidden) show(); }, 900);
}
new IntersectionObserver(([e]) => $('#bar').classList.toggle('on', !e.isIntersecting)).observe($('.ask .buy'));
D = await (await fetch(lib + 'data.json')).json(); await document.fonts.load('900 40px "Big Shoulders Display"').catch(() => {});
{ const d = new Date(D.day + 'T12:00:00'), e = $('#day'); if (e) e.textContent = cn ? `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日` : d.toLocaleDateString(L ? 'es-US' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' }); }
{ // a link can carry a restaurant: #n=Golden%20Wok&c=oakland&s=12&w=es.zh   Otherwise this device remembers what was typed last.
  const h = new URLSearchParams(location.hash.slice(1)), kept = (() => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } })(), now = read();
  if (/^cs_(live|test)_[A-Za-z0-9]+$/.test(h.get('from') ?? '')) { from = h.get('from'); all('.tongues a').forEach(x => { x.href += '#from=' + from; }); }
  if (from) name.value = ''; else if (h.get('n') || h.get('c')) write(clean({ ...now, name: h.get('n') ?? '', city: h.get('c') || now.city, staff: h.get('s') ?? now.staff, crew: h.has('w') ? h.get('w').split('.') : now.crew })); else if (kept) write(clean({ ...now, name: kept.name ?? '', ...(kept.set ? { ...kept, city: root.dataset.city && kept.at !== location.pathname ? now.city : kept.city } : {}) }));      // a city's page keeps its own city, unless another was chosen on it
}
const keep = set => { try { localStorage.setItem(KEY, JSON.stringify({ ...read(), at: location.pathname, set: set || JSON.parse(localStorage.getItem(KEY) ?? '{}').set })); } catch { /* private window */ } };      // `set`: the owner chose, so another language's page keeps it
name.addEventListener('input', () => { named(); keep(false); }); form.addEventListener('input', () => { draw(); keep(true); }); draw(); requestAnimationFrame(() => stack.classList.add('live'));
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { near = true; named(); o.disconnect(); } }, { rootMargin: '600px' }).observe($('.scan') ?? $('footer'));
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) { let i = 0; setInterval(() => { if (name.value || document.hidden || document.activeElement === name && !matchMedia('(pointer:coarse)').matches && i > 40) return; ghost = W.ghosts[++i % W.ghosts.length]; named(); }, 2600); }
