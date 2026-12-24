// The posters as the shop and the buyer's page show them: the same layout as the print file, drawn with small pictures.
import { html as heading } from './head.js';
export const make = (t, p = {}, ...kids) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p)) if (k in e && k !== 'form' && k !== 'list') e[k] = v; else e.setAttribute(k, v); e.append(...kids.flat().filter(k => k != null && k !== false)); return e; };
export const fmt = (s, ...v) => v.reduce((t, x) => t.replace('{}', x), s), some = (two, n) => fmt(two[+(n !== 1)], n);
const pc = v => +(v * 100).toFixed(3) + '%', tongue = s => Math.max(0, ['multi', 'zh', 'hant', 'es'].indexOf(s.langs[0]));
export const mine = (sheets, L) => { const t = ['en', 'zh', 'hant', 'es', 'vi', 'ko'][L]; return [...sheets.filter(s => s.langs.includes(t)), ...sheets.filter(s => !s.langs.includes(t))]; };      // the visitor's own language hangs in front
export const placeOf = (a, l, D) => { const c = D.places.find(p => p.id === a.city); return c ? c.n[l].replace(', outside any city', '') : ['California', '加州', '加州', 'California'][l]; };
export const keyOf = (p, a) => p.link ? 'link/' + a.city : `${p.key}-${p.i + 1}`;
export function title(el, s, a, { D, ghost = '', qr = '' }) {
  el.querySelectorAll(':scope>span,:scope>b,:scope>i:not(.spot)').forEach(e => e.remove());
  el.insertAdjacentHTML('afterbegin', heading({ ...a, ghost, place: placeOf(a, tongue(s), D), lang: s.langs[0] === 'multi' ? 'en' : s.langs[0] }, undefined, qr));
}
export function fill(el, s, a, o) {                                        // moves the notices that stay, drops in the new ones
  el.style.aspectRatio = `${s.w}/${s.h}`; const old = new Map([...el.children].filter(n => n.dataset.k).map(n => [n.dataset.k, n])), first = !old.size; let n = 0;
  for (const p of s.put) {
    const k = keyOf(p, a); let e = old.get(k); old.delete(k);
    if (!e) { const c = p.link && o.D.places.find(q => q.id === a.city); e = c ? make('i', { className: 'spot' }, make('b', { textContent: '$' + c.rate }), c.n[o.L] ?? c.n[0]) : make('img', { src: `${o.lib}cell/${k}.webp`, alt: '' }); e.dataset.k = k; if (!first) { e.classList.add('new'); e.style.animationDelay = Math.min(n++, 12) * 30 + 'ms'; } el.append(e); }
    Object.assign(e.style, { left: pc(p.x / s.w), top: pc(p.y / s.h), width: pc(p.w / s.w), height: pc(p.h / s.h) });
  }
  old.forEach(e => e.remove()); title(el, s, a, o);
}
export function stackUp(stack, sheets, a, o) {                              // up to three of them, one behind the other
  const el = [...stack.children], n = Math.min(3, sheets.length); while (el.length > n) el.pop().remove();
  for (let i = el.length; i < n; i++) stack.append(make('span', { className: `poster p${i}` }, make('div', { className: 'sheet' })));
  [...stack.children].forEach((e, i) => fill(e.firstElementChild, sheets[i], a, o));
}
const PINS = ['egg', 'lime', 'dumpling', 'chili'];
export function hang(room, sheets, a, o) {                                  // the same posters on a kitchen's staff wall: up to four, side by side
  const n = Math.min(4, sheets.length); room.dataset.n = n; while (room.children.length > n) room.lastElementChild.remove();
  for (let i = room.children.length; i < n; i++) room.append(make('span', { className: 'poster' }, make('div', { className: 'sheet' }), make('img', { className: 'pin', src: `${o.lib}art/${PINS[i]}.webp`, alt: '' })));
  [...room.children].forEach((e, i) => fill(e.firstElementChild, sheets[i], a, o));
}
export function look(i, f, src, W, L) {                                     // one notice: who has to hang it, the law, the free original
  const d = document.getElementById('look'), dl = make('dl'), w = k => typeof W[k] === 'string' ? W[k] : W[k][L], row = (t, v) => dl.append(make('div', {}, make('dt', { textContent: t }), make('dd', {}, v))), a = (href, textContent) => make('a', { href, target: '_blank', rel: 'noopener', textContent }), need = W.need[i.need ?? 'staff'] ?? W.need.staff;
  row(w('asks'), typeof need === 'string' ? need : need[L]); if (i.law) row(w('law'), a(i.page, i.law)); row(i.agency, i.link ? a(i.page, w('link')) : f.u ? a(f.u, w('file')) : w('ours'));
  d.replaceChildren(make('div', { className: 'look' }, src ? make('img', { src, alt: '' }) : make('span'), make('div', {}, make('h3', { textContent: i.t[L] ?? i.t[0] }), dl, make('button', { type: 'button', textContent: w('close'), onclick: () => d.close() })))); d.showModal();
}
export function view(sheets, items, a, W, o) {                              // the whole wall, large
  const d = document.getElementById('view'), w = k => typeof W[k] === 'string' ? W[k] : W[k][o.L], box = make('div', { className: 'view' }, make('div', { className: 'vtop' }, make('b', { textContent: w('viewer') }), make('button', { type: 'button', textContent: w('close'), onclick: () => d.close() })), make('p', { textContent: w('tap') }));
  sheets.forEach((s, n) => {
    const e = make('div', { className: 'sheet' }); fill(e, s, a, o); [...e.children].filter(x => x.dataset.k).forEach(x => { const p = s.put.find(q => keyOf(q, a) === x.dataset.k), i = items.find(q => q.id === p.id && q.files.some(f => f.key === p.key)); x.onclick = () => look(i, i.files.find(f => f.key === p.key), x.src, W, o.L); });
    box.append(make('h3', { textContent: fmt(w('sheetl'), n + 1) }), make('div', { className: 'pan' }, e));
  });
  const rest = make('div', { className: 'slips' }), put = new Set(sheets.flatMap(s => s.put.map(p => p.key)));
  items.filter(i => !i.link && !['ca-payday', 'ca-emergency'].includes(i.id)).forEach(i => i.files.filter(f => !put.has(f.key)).forEach(f => { const src = `${o.lib}thumb/${f.key}.jpg`; rest.append(make('button', { type: 'button', title: i.t[o.L] ?? i.t[0], onclick: () => look(i, f, src, W, o.L) }, make('img', { src, alt: i.t[o.L] ?? i.t[0], loading: 'lazy', width: 264, height: 352 }))); }));
  box.append(make('h3', { textContent: w('small') }), rest); d.replaceChildren(box); d.showModal(); d.scrollTop = 0;
}
export const closeOutside = () => document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
