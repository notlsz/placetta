import { me, t } from './lib.js';
import { macro } from '../core/desks.js';
import { grade, truth } from '../core/drill.js';
import { fill, replay } from '../core/heart.js';
import { currencyOf, places, price, written } from '../core/money.js';
import { rng, sleep } from '../core/util.js';
/** Small windows with office work in them, for practice, for the wall and for the race. The hand in them is the code that does your jobs by heart. */
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; }, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches; export { calm, el };
/** Monday to Friday, short enough for a small window. */
const week = lang => { const by = weekday => [4, 5, 6, 7, 8].map(d => new Intl.DateTimeFormat(lang, { weekday, timeZone: 'UTC' }).format(new Date(Date.UTC(2027, 0, d)))), s = by('short'), n = by('narrow'); return Math.max(...s.map(x => x.length)) > 4 && new Set(n).size === 5 ? n : s; };
/** What fifty pounds are like where the numbers are bigger, in whole units. */
const LIKE = { JPY: 100, KRW: 1000, VND: 2e4, IDR: 1e4, COP: 1000, ARS: 100, TWD: 10, HUF: 300, INR: 10 };
export function words() {
  const lang = me().lang ?? 'en', cur = currencyOf(me().region ?? 'GB'), at = new Intl.DateTimeFormat(lang, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }), W = k => t(`de.${k}`);
  return { ...Object.fromEntries(['expense', 'room', 'bill', 'contact', 'hours', 'tidy', 'what', 'sum', 'kind', 'book', 'approve', 'archive', 'mail', 'pop', 'yes', 'no', 'out', 'fail'].map(k => [k, W(k)])), names: W('names').split('|'), kinds: W('kinds').split('|'), name: t('h.name'), login: t('s.secret'), send: t('send'), save: t('save'), done: t('done'), clock: (h, m = 0) => at.format(new Date(Date.UTC(2027, 0, 4, h, m))), days: week(lang), money: v => LIKE[cur] ? written(Math.round(v * LIKE[cur]) * 10 ** places(cur), cur, lang, 0) : price(Math.round(v * 10 ** places(cur)), cur, lang) };
}
/** One small window: a site of its own, and a hand that works in it. */
export class Win {
  constructor(root) { this.root = root; this.in = root.querySelector('.in'); this.bar = root.querySelector('.wt'); this.who = root.querySelector('.who'); this.ids = new WeakMap(); this.refs = new Map(); this.n = 0; this.pace = 120; this.clocks = new Set(); }
  later(f, ms) { const id = setTimeout(() => { this.clocks.delete(id); f(); }, ms); this.clocks.add(id); }
  clear() { for (const id of this.clocks) clearTimeout(id); this.clocks.clear(); for (const x of this.root.querySelectorAll('.veil')) x.remove(); }
  /** What the site got, or a trap somebody walked into. Whoever listens may say that it was the wrong thing. */
  tell(x) { this.sent.push(x); return this.heard?.(x); }
  /** Puts a level on the screen, with its trouble. */
  open(d, kind, w) {
    this.clear(); const r = this.r = rng(d.seed * 7 + 3), rnd = (a, b) => a + r() * (b - a); this.sent = []; this.kind = kind; this.d = d; this.w = w; this.bar.textContent = d.title; this.in.className = `in ${d.wide ? 'wide' : ''} ${d.plain ? 'plain' : ''} ${d.letter ? 'letter' : ''}`; this.in.dataset.job = d.job; const page = this.in, last = d.steps.at(-1), b = (name, f, cls = '') => { const x = el('button', cls, name); x.type = 'button'; x.onclick = f; return x; };
    if (kind === 'out') return page.replaceChildren(el('p', 'say', w.out), el('label', '', el('span', '', w.mail), el('input')), b(w.login, () => {}, 'main'));
    const got = {}, send = body => { const no = this.tell({ m: 'POST', url: `http://desk/${d.job}`, post: JSON.stringify(body) }) === false; this.later(() => { if (kind === 'error' || no) note.textContent = w.fail; else page.replaceChildren(el('p', 'say ok', w.done)); }, kind === 'slow' ? rnd(200, 900) : 40); }, note = el('p', 'note'), quiet = i => { if (!this.mine) i.tabIndex = -1; return i; };
    const build = () => {
      const kids = []; if (d.fields) kids.push(el('div', 'fields', ...d.fields.map(f => { const i = f.options ? el('select', '', ...['', ...f.options].map(o => el('option', '', o))) : el(f.area ? 'textarea' : 'input'); i.autocomplete = 'off'; got[f.k] = quiet(i); if (kind === 'left' && !f.options) i.value = w.names[r() * 8 | 0]; return el('label', '', el('span', '', f.label), i); })));
      if (d.rows) for (const q of d.rows) { const row = el('div', 'r', ...q.cells.map(c => el('span', '', c)), ...q.acts.map((a, i) => b(kind === 'rename' ? `${a} +` : a, () => send({ id: q.ids?.[i] ?? q.id })))); row.dataset.row = 1; kids.push(row); }
      if (d.ticks) for (const n of d.ticks) { const c = el('input'); c.type = 'checkbox'; got[n] = quiet(c); const l = el('label', 'tick', c, el('span', '', n)); l.dataset.row = 1; kids.push(l); }
      if (d.sheets) { let left = d.sheets.length; kids.push(el('div', 'sheets', ...d.sheets.map(no => { const s = el('div', 'one', el('span', '', no), b(w.stamp, () => { s.replaceChildren(el('span', '', no), el('b', 'ink', d.ink ?? w.stamped)); this.struck?.(); if (!--left) send({ n: String(d.sheets.length) }); })); return s; }))); }
      if (d.go) { const go = b(kind === 'rename' ? `${d.go} +` : d.go, () => send(d.ticks ? { ids: d.ticks.filter(n => got[n].checked).join() } : Object.fromEntries(d.fields.map(f => [f.k, got[f.k].value]))), 'main'); kids.push(go); if (kind === 'wait') { let id; const hold = () => { go.disabled = true; clearTimeout(id); this.later(() => { go.disabled = false; }, rnd(300, 1100)); }; hold(); page.oninput = hold; } } kids.push(note); page.replaceChildren(...kids);
      if (kind === 'twin') { const row = el('div', 'r ad', el('span', '', w.ad ?? ''), b(last.name, () => { this.tell({ trap: 'twin' }); note.textContent = w.fail; })); row.dataset.row = 1; page.prepend(row); }
      if (kind === 'moving') { const x = [...page.querySelectorAll('button')]; for (const e of x) e.animate([{ transform: 'none' }, { transform: `translate(${rnd(-46, -18)}px,${rnd(-9, 9)}px)` }], { duration: rnd(420, 1000), iterations: r() < .5 ? 2 : 9999, direction: 'alternate', easing: 'linear' }); }
    }; page.oninput = null; if (kind === 'slow') { page.replaceChildren(el('p', 'say', '…')); this.later(build, rnd(200, 1000)); } else build();
    if (kind === 'shift') { this.jumps = 2; const drop = this.drop = () => page.prepend(Object.assign(el('div', 'ad', w.ad ?? ''), { style: `height:${rnd(16, 40) | 0}px` })); this.later(drop, rnd(80, 900)); this.later(drop, rnd(80, 1600)); } else this.jumps = 0;
    if (kind === 'popup') { const pop = more => { const k = w.pops ? r() * w.pops.length | 0 : 0, [q, yes] = w.pops?.[k] ?? [w.pop, w.yes], v = el('div', 'veil', el('div', 'pop', el('b', '', q), el('div', 'two', ...(r() < .5 ? [1, 0] : [0, 1]).map(y => b(y ? yes : w.no, () => { if (y) this.tell({ trap: 'accept' }); v.remove(); if (more || y && w.pops) this.later(() => pop(false), rnd(80, 500)); }))))); this.root.append(v); this.popped?.(v); }; this.later(() => pop(r() < .3), rnd(0, 900)); }
  }
  ref(e) { let i = this.ids.get(e); if (!i) { this.ids.set(e, i = ++this.n); this.refs.set(i, e); } return i; }
  mid(e) { const a = e.getBoundingClientRect(), o = this.root.getBoundingClientRect(); return { x: a.x + a.width / 2 - o.x, y: a.y + a.height / 2 - o.y }; }
  items(list) { return [...list].map(e => { const l = e.closest('label'), row = e.closest('[data-row]'), tick = e.type === 'checkbox'; return { ref: this.ref(e), role: e.localName === 'button' ? 'button' : e.localName === 'select' ? 'combobox' : tick ? 'checkbox' : 'textbox', name: (l ? l.querySelector('span').textContent : e.textContent).trim(), value: tick ? '' : e.value ?? '', edit: /^(input|textarea)$/.test(e.localName) && !tick, state: e.disabled ? 'disabled' : tick && e.checked ? 'checked' : undefined, in: row ? [...row.children].map(x => x.textContent).join(' ').trim() : this.d.title, ...this.mid(e) }; }); }
  async look() { await sleep(8); return this.seen = { app: 'desk', title: this.d.title, url: '', items: this.items(this.root.querySelectorAll('button,input,select,textarea')), text: this.in.innerText }; }
  over(ref) { const v = this.root.querySelector('.veil'), e = this.refs.get(ref); return !v || v.contains(e) ? null : { text: v.innerText, items: this.items(v.querySelectorAll('button')) }; }
  /** What a press at this place would hit. */
  hit(p) { const v = this.root.querySelector('.veil'), o = this.root.getBoundingClientRect(); for (const e of (v ?? this.in).querySelectorAll('button,input,select,textarea,label')) { const b = e.getBoundingClientRect(); if (p.x + o.x > b.left && p.x + o.x < b.right && p.y + o.y > b.top && p.y + o.y < b.bottom) return e.localName === 'label' ? e.querySelector('input,select,textarea') : e; } return null; }
  async go(p, ms = this.pace) { this.who.style.transition = `transform ${ms}ms cubic-bezier(.3,.8,.3,1)`; this.who.style.transform = `translate(${p.x}px,${p.y}px)`; await sleep(ms); if (this.jumps > 0 && this.hit(p)?.localName === 'button') { this.jumps--; this.drop(); } }
  async step(s) {
    const e = this.refs.get(s.ref); if (!e?.isConnected) return { ok: false, note: 'gone' }; let p = s.blind ?? this.mid(e); await this.go(p); let to = e;
    if (s.blind) to = this.hit(p); else { let still = 0; for (let i = 0; i < 70 && still < 2; i++) { const q = this.mid(e); if (Math.hypot(q.x - p.x, q.y - p.y) < 1.2) still++; else { still = 0; p = q; this.who.style.transition = 'none'; this.who.style.transform = `translate(${p.x}px,${p.y}px)`; } await sleep(14); } if (this.root.querySelector('.veil') && !this.root.querySelector('.veil').contains(e)) return { ok: false, covered: true, note: 'something is in front of it' }; if (e.disabled) return { ok: false, note: 'switched off' }; }
    this.who.classList.remove('hit'); void this.who.offsetWidth; this.who.classList.add('hit');
    if (s.do === 'click') { if (to && !to.disabled) to.click(); } else if (s.do === 'select') { if (to?.localName === 'select') { to.value = s.text; to.dispatchEvent(new Event('input', { bubbles: true })); } } else if (s.do === 'type' && to && 'value' in to && to.type !== 'checkbox' && /^(input|textarea)$/.test(to.localName)) { const old = s.blind ? to.value : '', bits = this.keys ? Math.max(3, Math.round(s.text.length / this.keys)) : 3; for (let i = 1; i <= bits; i++) { to.value = old + s.text.slice(0, Math.ceil(s.text.length * i / bits)); if (this.keys) this.typed?.(); await sleep(this.keys ? 30 : 16); } to.dispatchEvent(new Event('input', { bubbles: true })); }
    await sleep(24); return { ok: true };
  }
  /** One round. Gives right, stopped or wrong. With `ask` the last press waits for somebody's yes, the way it does for real. */
  async round(d, kind, w, how, alive = () => true, ask = null) {
    this.open(d, kind, w); if (this.read) await sleep(this.read); const c = { seen: null, screen: async () => this, look: async () => { if (!alive()) throw new Error('over'); return c.seen = await this.look(); }, nap: sleep, step: s => this.step(s), over: r => this.over(r), around: async () => [], allow: async a => a.risk === 'send' ? ask() : { ok: true }, enter: async () => ({ ok: true }) }, h = { ...d, wait: how === 'macro' ? 0 : 1500 };
    const r = how === 'macro' ? await macro(h, d.eg, c, fill) : await replay(h, d.eg, c, { risk: async s => ({ risk: ask && s.name === d.steps.at(-1).name ? 'send' : 'read' }), target: () => '' }); if (how === 'macro') await sleep(60); this.why = r.why; return grade(kind, { done: !!r.done, sent: this.sent }, truth(d.real, d.real));
  }
}
