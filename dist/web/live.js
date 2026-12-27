import { Hand, Icon, act, all, app, hand, html, lead, me, one, set, status, t, useApp, useEffect, useLayoutEffect, useRef, useState } from './lib.js';
import { canListen, hush, listen } from './voice.js';
import { Ways } from './talk.js';
import { eyes } from '../core/eyes.js';
import { sleep } from '../core/util.js';

// ───────────── the hand that moves over the page
export const pilot = { x: innerWidth / 2, y: innerHeight * .7, on: false, marks: [], press: 0, color: 'sun' };
const moved = new Set(); const ping = () => { for (const f of moved) f(); };
export function Ghost() {
  const [, f] = useState(0); useEffect(() => { const g = () => f(n => n + 1); moved.add(g); return () => moved.delete(g); }, []); const ms = { deliberate: 520, balanced: 260, fast: 110 }[me().speed] ?? 260;
  return html`<div id="pilot" aria-hidden="true" data-skip>${pilot.marks.map(m => m.w ? html`<div class="mark box" style=${{ '--c': '#ff7a2f', left: `${m.x - 7}px`, top: `${m.y - 7}px`, width: `${m.w + 14}px`, height: `${m.h + 14}px`, borderRadius: '18px' }}></div>` : null)}${pilot.marks.filter(m => m.text).map(m => { const below = m.y + (m.h ?? 0) + 92 < innerHeight, left = Math.max(12, Math.min(innerWidth - 300, m.x)); return html`<div class="mark note" style=${{ '--c': '#c24d12', left: `${left}px`, [below ? 'top' : 'bottom']: below ? `${m.y + (m.h ?? 0) + 18}px` : `${innerHeight - m.y + 18}px` }}>${m.text}</div>`; })}${pilot.on && html`<div class=${`ghost ${pilot.press ? 'press' : ''}`} style=${{ transform: `translate(${pilot.x}px, ${pilot.y}px)`, transition: `transform ${ms}ms cubic-bezier(.3,.8,.3,1)` }}><${Hand} h=${{ color: pilot.color }} as="point" still size=${66} /></div>`}</div>`;
}
const glide = async (x, y) => { pilot.on = true; Object.assign(pilot, { x, y, press: 0 }); ping(); await sleep({ deliberate: 540, balanced: 280, fast: 120 }[me().speed] ?? 280); };
const tapIt = async () => { pilot.press = 1; ping(); await sleep(90); pilot.press = 0; };

let mouse = null; addEventListener('pointermove', e => { mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
/** This very page, as a screen a teammate can see and use. Real buttons, real fields, your real settings. */
export class PageScreen {
  kind = 'page';
  constructor() { eyes(); }
  async look() { await sleep(30); const s = globalThis.__eyes.look(), p = !pilot.on && mouse && document.elementFromPoint(mouse.x, mouse.y)?.closest('button,a,input,select,textarea,summary,[role]'), r = p && !p.closest('[data-skip]') && p.getBoundingClientRect(); return this.last = { ...s, under: r ? s.items.filter(i => Math.abs(i.x - r.x) < 6 && Math.abs(i.y - r.y) < 6)[0] ?? null : null, url: '', title: document.title, text: s.text.slice(0, 1800), items: s.items.map(i => ({ ...i })) }; }
  async around() { return []; }
  async step(s, pass) {
    const E = globalThis.__eyes, p = s.ref != null ? E.at(s.ref) : s.x != null ? { x: s.x / 1000 * innerWidth, y: s.y / 1000 * innerHeight } : null; if (s.ref != null && !p) return { ok: false, note: 'That is not on the page any more.' };
    if (p) await glide(p.x, p.y); await pass?.(); const el = p && (document.elementsFromPoint(p.x, p.y).find(e => !e.closest('[data-skip]')) ?? null), own = s.ref != null && this.#el(p);
    switch (s.do) {
      case 'click': case 'double': await tapIt(); (own ?? el)?.focus?.({ preventScroll: true }); (own ?? el)?.click(); break;
      case 'type': { await tapIt(); const f = own ?? el ?? document.activeElement, set_ = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(f), 'value')?.set; if (!set_) return { ok: false, note: 'That is not a field.' }; f.focus({ preventScroll: true }); let v = s.clear === false ? f.value : ''; const full = v + (s.text ?? ''), n = me().speed === 'fast' ? 40 : 3; while (v.length < full.length) { await pass?.(); v = full.slice(0, v.length + n); set_.call(f, v); f.dispatchEvent(new Event('input', { bubbles: true })); await sleep(14); } f.dispatchEvent(new Event('change', { bubbles: true })); if (s.submit) f.form?.requestSubmit(); break; }
      case 'select': { await tapIt(); const f = own ?? el, want = String(s.text).toLowerCase(), o = [...(f?.options ?? [])].find(o => o.textContent.trim().toLowerCase() === want) ?? [...(f?.options ?? [])].find(o => o.textContent.toLowerCase().includes(want)); if (!o) return { ok: false, note: `"${s.text}" is not one of the choices.` }; f.value = o.value; f.dispatchEvent(new Event('change', { bubbles: true })); break; }
      case 'press': (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: s.keys, bubbles: true })); if (/enter/i.test(s.keys)) document.activeElement?.form?.requestSubmit(); break;
      case 'scroll': { const m = this.#scroller(); m?.scrollBy({ top: (s.amount ?? 1) * innerHeight * .8, behavior: 'smooth' }); await sleep(260); break; }
      case 'back': history.back(); break; case 'wait': await sleep(Math.min(4000, s.ms ?? 600)); break; case 'hover': break; default: return { ok: false, note: `This page cannot do "${s.do}".` };
    } await sleep(120); return { ok: true };
  }
  #el(p) { const e = document.elementsFromPoint(p.x, p.y).find(e => !e.closest('[data-skip]')); return e?.closest('button,a,input,select,textarea,summary,[role]') ?? e ?? null; }
  #scroller() { return [document.querySelector('.lines'), document.querySelector('main')].find(e => e && e.scrollHeight > e.clientHeight + 4); }
  async reflex(cmd, arg) { const m = this.#scroller(), by = { down: .8, up: -.8, top: -99, bottom: 99 }[cmd]; if (by) { m?.scrollBy({ top: by * innerHeight, behavior: 'smooth' }); return { ok: true }; } if (cmd === 'back') { history.back(); return { ok: true }; } if (cmd === 'open') { const s = await this.look(), { findByName } = await import('../core/reflex.js'), i = findByName(s.items, arg); return i ? this.step({ do: 'click', ref: i.ref }) : { ok: false }; } if (cmd === 'type') { const f = document.activeElement; if (!f?.matches?.('input,textarea') || f.closest('[data-skip]')) return { ok: false }; f.setRangeText(arg, f.selectionStart, f.selectionEnd, 'end'); f.dispatchEvent(new Event('input', { bubbles: true })); return { ok: true }; } return { ok: false }; }
  async mark(marks, clear) { const E = globalThis.__eyes; if (clear) pilot.marks = []; for (const m of marks) { const i = m.ref != null ? E.at(m.ref) : null, b = i ? { x: i.x - i.w / 2, y: i.y - i.h / 2, w: i.w, h: i.h } : { x: (m.x ?? 500) / 1000 * innerWidth, y: (m.y ?? 500) / 1000 * innerHeight }; pilot.marks = [...pilot.marks, { ...b, text: m.text }]; if (i) await glide(i.x, i.y); } ping(); }
  rest() { pilot.on = false; ping(); }
}

// ───────────── the live bar: one line at the top of the screen, for voice or keys
export function LiveBar({ solo, Card }) {
  useApp(); const [v, setV] = useState(''), [say, setSay] = useState(null), box = useRef(), wrap = useRef(), h = lead(), l = app.live, last = all('messages', m => m.threadId === 'main' && m.from !== 'you').sort((a, b) => a.at - b.at).at(-1), desk = globalThis.desk;
  useEffect(() => { if (!last?.text || last.live) return; setSay(last.text); const x = setTimeout(() => setSay(null), solo ? 20000 : 9000); return () => clearTimeout(x); }, [last?.id, last?.live]); useEffect(() => { if (l) { box.current?.focus(); if (canListen() && l.talk) listen(setV, go); } else { hush(); pilot.marks = []; pilot.on = false; ping(); } }, [!!l]);
  useEffect(() => solo && desk?.onShow(k => { set({ barrier: k ?? null }); box.current?.focus(); box.current?.select(); }), []); useLayoutEffect(() => { if (!solo || !wrap.current) return; const o = new ResizeObserver(() => desk?.size(0, wrap.current.offsetHeight + 24)); o.observe(wrap.current); return () => o.disconnect(); }, [solo, !!l]);
  if (!solo && (!l || l.desk && app.caps.desktop)) return null; const busy = !!h?.now && !(solo && h.now.needs), go = async s => { setV(''); setSay(null); desk?.away(); await act('send', { threadId: 'main', text: s, spoken: app.listening }); }, close = () => { hush(); if (solo) return desk.hide(); act('live', { on: false }); set({ live: null }); };
  const line = app.reflex ?? (h?.now?.paused ? t('paused') : busy ? status(h) : app.listening ? t('listening') : null), ask = solo && last?.cards?.length && !busy && last.cards.filter(k => k.type === 'approval' && one('approvals', k.ref)?.state === 'waiting' || k.type === 'ask' && !k.answer || k.type === 'form' && !k.state || k.type === 'connect');
  return html`<div ref=${wrap} class=${`livebar ${solo ? 'solo' : ''}`} data-skip><div class="in"><span class="grip"><${Hand} h=${h} size=${42} as=${h?.now?.paused || h?.now?.needs ? 'raise' : busy ? 'point' : 'rest'} /></span><form onSubmit=${e => { e.preventDefault(); if (v.trim()) go(v.trim()); else if (h?.now?.paused) act('resume', { handId: h.id }); }}><input ref=${box} id="live-say" autocomplete="off" value=${v} placeholder=${line ?? t('write')} aria-label=${t('write')} onInput=${e => setV(e.target.value)} onKeyDown=${e => { if ((e.metaKey || e.ctrlKey) && e.key === 'd') { e.preventDefault(); app.listening ? hush() : listen(setV, go); } if (solo && e.key === 'Escape' && !busy) close(); }} /></form>
    ${h?.now?.paused ? html`<button class="go" onClick=${() => act('resume', { handId: h.id })}>${t('carryon')}</button>` : canListen() && html`<button class=${`tool ${app.listening ? 'on' : ''}`} aria-label=${t('talk')} aria-pressed=${!!app.listening} onClick=${() => app.listening ? hush() : listen(setV, go)}><${Icon} n="mic" size=${30} /></button>`}<button class="alt" onClick=${busy ? () => act('stop', { threadId: 'main' }) : close}>${busy ? t('stop') : t('close')}</button></div>${solo && app.barrier && html`<div class="asks"><section class="card"><div class="row"><${Icon} n="shield" size=${44} /><p class="grow" style="margin:0">${t(`x.${app.barrier}`)}</p></div>${app.barrier === 'mac' && html`<div class="row"><button class="go" onClick=${() => desk.permit()}>${t('x.macgo')}</button></div>`}</section></div>`}${solo && app.setup === 'speech' && html`<div class="asks"><section class="card"><${Ways} /></section></div>`}${ask?.length > 0 && html`<div class="asks">${ask.map(k => html`<${Card} key=${k.ref ?? k.id} m=${last} k=${k} />`)}</div>`}${say && !busy && !ask?.length && (solo || !(app.view === 'home' && app.id === 'main')) && html`<div class="said">${say.slice(0, 420)}</div>`}</div>`;
}

/** A short walk through the app, led by a hand. Runs on the device and costs nothing. */
export async function tour(go, screen) {
  if (tour.on) return; tour.on = true; const wide = matchMedia('(min-width: 861px)').matches, stops = [['home', '#say', 'write'], ['tasks', '#n-tasks', 'sub0'], ['made', '#n-made', 'm.empty'], ['routines', '#n-routines', 'r.empty'], ['play', '#n-play', 'p.title'], ['settings', '#n-settings', 'l.most1']];
  try { for (const [v, q, k] of stops) { go(v, v === 'settings' ? 'asks' : null); await sleep(260); const e = document.querySelector(q); if (!e || !tour.on) continue; const r = e.getBoundingClientRect(); pilot.marks = []; await glide(r.x + r.width / 2, r.y + r.height / 2); pilot.marks = [{ x: r.x, y: r.y, w: r.width, h: r.height, text: t(k) }]; ping(); await sleep(wide ? 2100 : 1900); } } finally { tour.on = false; pilot.marks = []; pilot.on = false; ping(); go('home', 'main'); }
}
