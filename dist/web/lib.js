import { LANGS, rtl, tongue } from '../core/tongue.js';
import { html, render, useEffect, useLayoutEffect, useMemo, useRef, useState } from './vendor/preact.js';
export { rowsOf } from '../core/cells.js';
export { html, render, useEffect, useLayoutEffect, useMemo, useRef, useState };
import { REGIONS, workdays } from '../core/regions.js';
import { sayWhen } from '../core/schedule.js';
import { HIRES, STARTERS } from '../core/team.js';
import { TOOLS } from '../core/tools.js';
import { called } from '../core/price.js';
import { laid } from '../core/settings.js';

// ───────────── state: one mirror of what the engine knows, plus where the person is looking
export const db = {}; export const app = { view: 'home', id: 'main', panel: null, caps: {}, who: { role: 'owner' }, toasts: [], online: false, live: null, tabs: {}, cursor: {}, marks: {}, draft: {}, about: null };
const subs = new Set(); let due = false;
/** Draws again with the next picture. In a tab nobody looks at, or behind another window, there is no next picture, and then a clock does it, so the tab's name still says when she needs you. */
export const changed = () => { if (due) return; due = true; const go = () => { if (!due) return; due = false; cancelAnimationFrame(raf); clearTimeout(late); for (const f of [...subs]) f(); }, raf = requestAnimationFrame(go), late = setTimeout(go, document.hidden ? 0 : 250); };
/** Is there as soon as what has changed is on the screen. */
export const onScreen = () => new Promise(ok => { const f = () => { subs.delete(f); setTimeout(ok); }; subs.add(f); changed(); });
export const set = part => { Object.assign(app, part); changed(); };
/** Signs up in the same moment it is drawn. A little later, and what changes in between would be lost, and the page would stay as it is for good. */
export function useApp() { const [, f] = useState(0); useLayoutEffect(() => { const g = () => f(n => n + 1); subs.add(g); return () => subs.delete(g); }, []); return app; }
export const all = (kind, test) => { const a = [...(db[kind]?.values() ?? [])]; return test ? a.filter(test) : a; }, one = (kind, id) => db[kind]?.get(id);
const SEAT = Object.fromEntries(STARTERS.map((x, i) => [x.id, i]));
/** The team, always in the same order: who leads, then who came first. */
export const team = test => all('hands', test).sort((a, b) => !!b.lead - !!a.lead || !!b.pinned - !!a.pinned || (SEAT[a.id] ?? 99) - (SEAT[b.id] ?? 99) || (a.at ?? 0) - (b.at ?? 0) || a.name.localeCompare(b.name));
export const me = () => one('settings', 'me') ?? {}, hand = id => one('hands', id), lead = () => all('hands', h => h.lead)[0] ?? all('hands')[0];
export function load(state) { for (const k in state) db[k] = new Map(state[k].map(r => [r.id, r])); changed(); }
export function put({ kind, id, rec }) { db[kind] ??= new Map(); rec ? db[kind].set(id, rec) : db[kind].delete(id); if (kind === 'settings') app.relang?.(); changed(); }

export const api = { do: async () => null, watch() {}, listen: null, speak: null };
/** What you are looking at goes along with what you say, so "make the title red" is enough. */
export const act = (name, args) => { const back = name === 'settings' ? ahead(args) : null; return api.do(name, name === 'send' && app.view === 'made' && app.id ? { open: app.id, ...args } : args).catch(e => { back?.(); if (e.why !== 'Stopped') toast(wrong(e), 'bad'); throw e; }); };
/** A setting shows at once. If it could not be saved, it goes back to what it was. */
function ahead(part) { const was = one('settings', 'me'); if (!was) return null; put({ kind: 'settings', id: 'me', rec: { ...was, ...laid(was, part) } }); return () => put({ kind: 'settings', id: 'me', rec: { ...one('settings', 'me'), ...Object.fromEntries(Object.keys(part).map(k => [k, was[k]])) } }); }
/** What went wrong, in your language where we know it. */
export function wrong(e) { const o = e?.oops ?? e, k = o?.why && `z.${o.why}`, s = k && t(k, { who: o.who ?? '' }); return s && s !== k ? s : e?.message ?? String(e); }
export const go = (view, id = null, more = {}) => { set({ view, id, panel: null, ...more }); const name = view === 'settings' ? 'setup' : view, h = id && view !== 'home' ? `${name}-${id}` : view === 'home' && id && id !== 'main' ? `chat-${id}` : name; try { if (location.hash.slice(1) !== h) history.replaceState(null, '', `#${h.replace(/[^\w-]/g, '')}`); } catch { /* fine without it */ } document.querySelector('main')?.scrollTo?.(0, 0); };
export function toast(text, kind = '', more = {}) { const id = Math.random(); app.toasts = [...app.toasts.slice(-2), { id, text, kind, ...more }]; changed(); setTimeout(() => { app.toasts = app.toasts.filter(t => t.id !== id); changed(); }, more.ms ?? 5000); }

/** The colours the app can have. White is the one it comes with. */
export const LOOKS = { paper: '#ffffff', sun: '#ffc61a', sky: '#5eb3ff', leaf: '#3fd07c', rose: '#ff86bb', clay: '#ff8f4d', reef: '#2fcfc2', iris: '#ab8fff' };
/** Puts a look on: a colour, and light, dark or whatever the device does. It is kept in this browser too, for the first moment of the next visit. */
export const worn = { mode: '', tint: '' };
export function wear({ mode = '', tint = '' } = {}) { const d = document.documentElement; Object.assign(worn, { mode, tint }); mode ? d.dataset.theme = mode : delete d.dataset.theme; tint && LOOKS[tint] && tint !== 'paper' ? d.dataset.tint = tint : delete d.dataset.tint; try { localStorage.setItem('meg.look', JSON.stringify({ mode, tint })); } catch { /* a private window */ } const c = getComputedStyle(document.body).backgroundColor; for (const m of document.querySelectorAll('meta[name=theme-color]')) m.content = c; }

// ───────────── words
let W = {}, EN = {}; const got = {};
export async function speakIn(lang) { const l = tongue(lang), en = got.en ? null : import('./words/en.js').then(m => { EN = got.en = m.default; }); W = got[l] ??= (await import(`./words/${l}.js`)).default; if (l === 'en') await en; else en?.catch(() => {}); document.documentElement.lang = lang; document.documentElement.dir = rtl(l) ? 'rtl' : 'ltr'; changed(); }
export const t = (k, v) => { const s = W[k] ?? EN[k] ?? k; return v ? s.replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '') : s; };
export { LANGS, tongue };
/** A country in the words of the reader. */
export const placeName = r => { try { return new Intl.DisplayNames([me().lang ?? 'en'], { type: 'region', style: r === 'HK' ? 'short' : 'long' }).of(r); } catch { return r; } };
const named = (type, k, lang) => { try { return new Intl.DisplayNames([lang], { type }).of(k); } catch { return ''; } };
/** All countries for a list, in the words of the reader. They are found by their English name and by the one people there use as well. */
export const places = () => Object.entries(REGIONS).map(([r, x]) => [r, placeName(r), { land: r.toLowerCase(), also: `${named('region', r, 'en')} ${named('region', r, x.lang ?? 'en')}` }]).sort((a, b) => a[1].localeCompare(b[1], me().lang));
/** All languages for a list, each in its own words, with the reader's word below it. */
export const langs = () => Object.entries(LANGS).map(([k, n]) => { const sub = named('language', k, me().lang ?? 'en'); return [k, n, { sub: sub.toLowerCase() === n.toLowerCase() ? '' : sub, also: named('language', k, 'en') }]; });
/** Commas and full stops the way the language writes them. */
export const comma = () => /^ja/.test(me().lang) ? '、' : /^zh/.test(me().lang) ? '，' : /^ar/.test(me().lang) ? '، ' : ', ', stop = () => /^(ja|zh)/.test(me().lang) ? '。' : /^(hi|bn)/.test(me().lang) ? '। ' : /^th/.test(me().lang) ? ' ' : '. ';
export const when = r => sayWhen(r.when, me().lang, { daily: t('r.daily'), weekdays: t('r.weekdays'), monthly: t('r.day'), hours: t('r.hours'), mail: t('r.mail'), page: t('r.page'), file: t('r.file'), hook: t('r.hook'), message: t('r.message'), github: t('r.github'), tz: me().tz, sep: comma(), work: workdays(me().region) });
export const clock = at => new Intl.DateTimeFormat(me().lang, { timeStyle: 'short', timeZone: me().tz }).format(at);
/** "Fri 08:30", "金曜日 8:00" */
export const dayClock = at => `${new Intl.DateTimeFormat(me().lang, { weekday: /^(ja|ko)/.test(me().lang) ? 'long' : 'short', timeZone: me().tz }).format(at)}\u00a0${clock(at).replace(/ /g, '\u00a0')}`;
export function ago(at) { const f = new Intl.RelativeTimeFormat(me().lang, { numeric: 'auto', style: 'short' }), s = (at - Date.now()) / 1000, a = Math.abs(s); return a < 60 ? t('today0') : a < 3600 ? f.format(Math.round(s / 60), 'minute') : a < 86400 ? f.format(Math.round(s / 3600), 'hour') : a < 7 * 86400 ? f.format(Math.round(s / 86400), 'day') : new Intl.DateTimeFormat(me().lang, { month: 'short', day: 'numeric' }).format(at); }
/** Dollars, because that is what a key is billed in. Below a cent it says how far below. */
export const usd = n => { const small = n > 0 && n < .01, d = small ? Math.min(6, Math.max(3, 1 - Math.floor(Math.log10(n)))) : n >= 10 && n % 1 === 0 ? 0 : 2; return new Intl.NumberFormat(me().lang, { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol', minimumFractionDigits: small ? 0 : d, maximumFractionDigits: d }).format(n); };
export { called };
export const num = n => new Intl.NumberFormat(me().lang, { notation: n > 99999 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(n);
/** A headline of several sentences: each one stays in one piece while there is room for it. */
export const lines = s => (s.match(/(?:[^.?!。？！]|\.(?=\d))+[.?!。？！\s\u202f\u00a0]*/g) ?? [s]).map(x => html`<span style="display:inline-block">${x.trim()}</span> `);
/** "0.9 seconds", "4 minutes", the way your language says it. */
export const long = ms => { const s = ms / 1000, f = (n, unit, d = 0) => new Intl.NumberFormat(me().lang, { style: 'unit', unit, unitDisplay: 'long', maximumFractionDigits: d }).format(n); return s < 10 ? f(Math.max(.1, s), 'second', 1) : s < 90 ? f(Math.round(s), 'second') : s < 5400 ? f(Math.round(s / 60), 'minute') : f(s / 3600, 'hour', 1); };
export const tidy = r => r.builtin ? t(r.builtin === 'brief' ? 'brief' : 'checkin') : r.title;

// ───────────── the hands: their pose tells you how they are doing
export const COLORS = ['sun', 'sky', 'leaf', 'rose', 'clay', 'iris', 'reef', 'ink'];
export const pose = h => !h?.now ? 'rest' : h.now.needs ? 'raise' : h.now.paused ? 'raise' : 'point';
/** Where the pictures are, whichever page this runs in. */
export const ART = new URL(/\/web\/[^/]*$/.test(import.meta.url) ? '../art/' : './art/', import.meta.url).href;
export const Hand = ({ h, size = 40, as, still }) => { const p = as ?? pose(h); return html`<img class=${`hand ${!still && p === 'point' && h?.now ? 'tap' : ''} ${!still && p === 'raise' && h?.now ? 'wave' : ''}`} src=${`${ART}${h?.color ?? 'sun'}-${p}.webp`} width=${size} height=${size} alt="" draggable=${false} />`; };
export const Icon = ({ n, size = 28 }) => html`<img class="icon" src=${`${ART}i-${n}.webp`} width=${size} height=${size} alt="" draggable=${false} />`;
const JOBS = Object.fromEntries([...STARTERS, ...HIRES].map(x => [x.key ?? x.id, x.job]));
/** The job in the reader's language, until they write their own. */
export const jobOf = h => { const k = h.key ?? h.id; return JOBS[k] && JOBS[k] === h.job ? t(`j.${k}`) : h.job; };
const DOES = Object.fromEntries(TOOLS.map(x => [x.name, x.label]));
/** What someone is doing, in the reader's language. Their own words win when they have them. */
export const lineOf = (tool, line) => tool === 'up' ? t('pr.up', { model: called(line) }) : DOES[tool] === line ? t(`do.${tool}`) : line; const said = Object.fromEntries(TOOLS.map(x => [x.label, x.name]));
export const status = h => !h.now ? jobOf(h) : h.now.needs ? t('needsyou') : h.now.paused ? t('paused') : (said[h.now.doing] ? t(`do.${said[h.now.doing]}`) : h.now.doing) || t('working');

// ───────────── safe Markdown: builds elements, never HTML strings
const INLINE = /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(\[[^\]\n]+\]\((https?:\/\/[^\s)]+)\))|(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"，。])|(\*[^*\n]+\*)/g;
export function inline(s) { const out = []; let i = 0; for (const m of s.matchAll(INLINE)) { if (m.index > i) out.push(s.slice(i, m.index)); if (m[1]) out.push(html`<code>${m[1].slice(1, -1)}</code>`); else if (m[2]) out.push(html`<b>${m[2].slice(2, -2)}</b>`); else if (m[3]) out.push(html`<a href=${m[4]} target="_blank" rel="noopener noreferrer">${/^\[([^\]]+)/.exec(m[3])[1]}</a>`); else if (m[5]) out.push(html`<a href=${m[5]} target="_blank" rel="noopener noreferrer">${m[5].replace(/^https?:\/\/(www\.)?/, '').slice(0, 60)}</a>`); else out.push(html`<em>${m[6].slice(1, -1)}</em>`); i = m.index + m[0].length; } if (i < s.length) out.push(s.slice(i)); return out; }
export function Words({ text }) {
  const out = [], L = String(text ?? '').split('\n'); let i = 0; const para = []; const flush = () => { if (para.length) { out.push(html`<p>${para.splice(0).flatMap((l, n) => n ? [html`<br />`, ...inline(l)] : inline(l))}</p>`); } };
  while (i < L.length) {
    const l = L[i]; let m;
    if (/^```/.test(l)) { flush(); const b = []; i++; while (i < L.length && !/^```/.test(L[i])) b.push(L[i++]); i++; out.push(html`<pre><code>${b.join('\n')}</code></pre>`); continue; }
    if ((m = /^(#{1,4})\s+(.*)/.exec(l))) { flush(); out.push(m[1].length === 1 ? html`<h2>${inline(m[2])}</h2>` : m[1].length === 2 ? html`<h3>${inline(m[2])}</h3>` : html`<h4>${inline(m[2])}</h4>`); i++; continue; }
    if (/^\s*\|.*\|\s*$/.test(l) && /^\s*\|[\s:|-]+\|\s*$/.test(L[i + 1] ?? '')) { flush(); const row = x => x.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()), head = row(l), rows = []; i += 2; while (i < L.length && /^\s*\|.*\|\s*$/.test(L[i])) rows.push(row(L[i++])); out.push(html`<div class="scroll"><table><thead><tr>${head.map(c => html`<th>${inline(c)}</th>`)}</tr></thead><tbody>${rows.map(r => html`<tr>${r.map(c => html`<td>${inline(c)}</td>`)}</tr>`)}</tbody></table></div>`); continue; }
    if (/^\s*([-*•]|\d+[.)])\s+/.test(l)) { flush(); const num = /^\s*\d/.test(l), items = []; while (i < L.length && (m = /^\s*(?:[-*•]|\d+[.)])\s+(.*)/.exec(L[i]))) { items.push(m[1]); i++; } out.push(num ? html`<ol>${items.map(x => html`<li>${inline(x)}</li>`)}</ol>` : html`<ul>${items.map(x => html`<li>${inline(x)}</li>`)}</ul>`); continue; }
    if (/^>\s?/.test(l)) { flush(); const b = []; while (i < L.length && /^>\s?/.test(L[i])) b.push(L[i++].replace(/^>\s?/, '')); out.push(html`<blockquote>${inline(b.join(' '))}</blockquote>`); continue; }
    if (/^\s*(---+|\*\*\*+)\s*$/.test(l) || !l.trim()) { flush(); i++; continue; } para.push(l); i++;
  } flush(); return html`<div class="words">${out}</div>`;
}
export const toCsv = rows => rows.map(r => r.map(c => { c = String(c ?? ''); if (/^[=+@]/.test(c) || /^-(?!\d)/.test(c)) c = `'${c}`; return /[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c; }).join(',')).join('\n');
export const PAGE = body => `<meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:"><script>(()=>{let n=0;const w=new Map();addEventListener('message',e=>{if(e.data?.fh){w.get(e.data.n)?.(e.data.v);w.delete(e.data.n)}});const ask=(op,key,value)=>new Promise(r=>{w.set(++n,r);parent.postMessage({fh:1,n,op,key,value},'*')});window.fh={get:k=>ask('get',k),set:(k,v)=>ask('set',k,v),list:p=>ask('list',p)}})()<\/script>${body}`;
/** A frame with no origin, no network and no way back in. The page is posted into it once it says hello. */
export function Frame({ fref, src, title, class: c, style, hidden }) { const own = useRef(), ref = fref ?? own; useLayoutEffect(() => { const f = ref.current, on = e => { if (e.source === f.contentWindow && e.data?.sealed) f.contentWindow.postMessage({ html: PAGE(src) }, '*'); }; addEventListener('message', on); f.src = './sealed.html'; return () => removeEventListener('message', on); }, [src]); return html`<iframe ref=${ref} class=${c} style=${style} sandbox="allow-scripts allow-forms" title=${title} tabindex=${hidden ? -1 : 0} aria-hidden=${hidden ? 'true' : undefined}></iframe>`; }
/** Shows a page a teammate made, sealed off: no network, no reach into Meg, only its own saved data. */
export function Sealed({ item, body, class: c = 'sealed' }) {
  const ref = useRef(), src = body ?? item.body;
  useEffect(() => { const on = async e => { if (e.source !== ref.current?.contentWindow || !e.data?.fh) return; const { n, op, key, value } = e.data, d = one('made', item.id)?.data ?? {}; let v = null; if (op === 'set') await act('made', { op: 'data', id: item.id, key, value }).catch(() => {}); else if (op === 'get') v = d[key] ?? null; else v = Object.keys(d).filter(k => k.startsWith(key ?? '')).map(k => ({ key: k, value: d[k] })); ref.current?.contentWindow.postMessage({ fh: 1, n, v }, '*'); }; addEventListener('message', on); return () => removeEventListener('message', on); }, [item.id]);
  return html`<${Frame} fref=${ref} class=${c} src=${src} title=${item.title} />`;
}
export function save(name, data, type = 'text/plain') { return api.download ? api.download(name, data, type) : keep(name, data, type); }
export function keep(name, data, type = 'text/plain') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name.replace(/[\\/:*?"<>|]/g, ''); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
export async function clip(text) { try { await navigator.clipboard.writeText(text); toast(t('copied')); } catch { toast(text, '', { ms: 15000 }); } }
export const Field = ({ label, children }) => html`<label class="field"><span>${label}</span>${children}</label>`;
export const Switch = ({ on, set: f, label }) => html`<button class=${`switch ${on ? 'on' : ''}`} role="switch" aria-checked=${on} aria-label=${label} onClick=${() => f(!on)}><i></i></button>`;
/** The bytes of a file as text that can travel. */
export const base64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] ?? ''); r.onerror = () => no(r.error); r.readAsDataURL(f); });
/** A picture drawn again, no larger than `most` on its longer side. */
export const drawn = (b, most, q) => { const k = Math.min(1, most / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); };
/** A photo as large as a model can use, and no larger, with a very small one for the chat. Null when this browser cannot open it. */
export async function shrink(f, most = 2000) {
  const plain = /^image\/(jpeg|png|webp|gif)$/.test(f.type); try { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }), thumb = drawn(b, 260, .6), out = plain && f.size < 1.2e6 ? { mime: f.type, data: await base64(f), thumb } : { mime: 'image/jpeg', data: drawn(b, most, .88).split(',')[1], thumb }; b.close?.(); return out; } catch { return plain && f.size < 3e6 ? { mime: f.type, data: await base64(f) } : null; }
}
/** Pictures small enough to be kept in a browser, and still sharp enough to read a letter. */
export async function lighter(l) { const out = []; for (const p of l.slice(0, 4)) { const b = await createImageBitmap(new Blob([Uint8Array.from(atob(p.data), c => c.charCodeAt(0))], { type: p.mime })); let d = drawn(b, 1600, .72); if (d.length > 420000) d = drawn(b, 1300, .6); b.close?.(); out.push({ mime: 'image/jpeg', data: d.split(',')[1] }); } return out; }
