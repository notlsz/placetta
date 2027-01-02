/* ==========================================================================
   kit.js, what every page of the live build is put together from: days,
   money, people, what went wrong, and who else sells it.
   ========================================================================== */

import { esc, todayISO } from '../core/util.js';
import { searchWidgetHTML, mountSearchWidget } from '../ui/searchWidget.js';
import { lang, w } from './words.js';

/* ------------------------------------------------------------------ small */
export const locale = () => ({ zh: 'zh-CN', hant: 'zh-TW' }[lang()] || 'en-US');
export const day = (s, year = false) => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Intl.DateTimeFormat(locale(), { month: 'short', day: 'numeric', ...(year ? { year: 'numeric' } : {}) }).format(new Date(y, m - 1, d)); };
export const moment = (iso) => new Intl.DateTimeFormat(locale(), { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
export const cash = (amount, currency) => { try { return new Intl.NumberFormat(locale(), { style: 'currency', currency, maximumFractionDigits: Number.isInteger(amount) ? 0 : 2, minimumFractionDigits: Number.isInteger(amount) ? 0 : 2 }).format(amount); } catch { return `${currency} ${amount}`; } };
export const span = (a, b) => (lang() === 'en' ? `${day(a)} to ${day(b)}` : `${day(a)}至${day(b)}`);
export const join = (parts) => parts.filter(Boolean).join(lang() === 'en' ? ', ' : '，');
export const people = (rooms) => rooms.reduce((s, r) => s + r.adults + r.children.length, 0);
export const said = (e) => w().err[e?.code] || w().err.down;
export const short = (p) => (/^\d|\d{5}/.test(p) ? p : p.split(',')[0].trim());
export const skeletonRows = (n) => `<div class="res-list" aria-hidden="true">${Array.from({ length: n }, () => '<div class="card live-sk"><div class="sk"></div><div><div class="sk sk-line"></div><div class="sk sk-line"></div><div class="sk sk-line"></div></div></div>').join('')}</div>`;
export const goodDates = (a, b) => /^\d{4}-\d{2}-\d{2}$/.test(a || '') && /^\d{4}-\d{2}-\d{2}$/.test(b || '') && a >= todayISO() && b > a;

export const trouble = (e, act = true) => `<div class="empty live-empty"><h3>${esc(said(e))}</h3>${act ? `<button class="btn btn-secondary" data-retry>${esc(w().retry)}</button>` : ''}</div>`;
export const testNote = () => `<p class="live-test" role="note">${esc(w().test)}</p>`;

/* ---------------------------------------------------------------- sellers */
const fillWords = (s) => (s.fills.includes('people') ? w().filled.all : s.fills.includes('dates') ? w().filled.dates : s.fills.includes('place') ? w().filled.place : w().filled.none);
/** The sellers of a search. The first is the one blue button, unless something is on sale here. */
export function sellersHTML(list, { title, quiet = false } = {}) {
  if (!list.length) return '';
  return `<section class="live-sellers">
    <h2>${esc(title || w().on)}</h2>
    <ul>${list.map((s, i) => `<li class="card live-seller">
      <div class="grow"><b>${esc(s.name)}</b><span class="small muted">${esc(fillWords(s))}</span></div>
      <a class="btn ${i === 0 && !quiet ? 'btn-primary' : 'btn-secondary'}" href="${esc(s.url)}" target="_blank" rel="noopener" data-track="trip_out_${esc(s.id)}">${esc(w().open(s.name))}</a>
    </li>`).join('')}</ul>
    <p class="small muted">${esc(w().outside)}</p>
  </section>`;
}
export const searchBar = (tab) => `<div class="sw-bar"><div class="page">${searchWidgetHTML({ tab, compact: true })}</div></div>`;
export const heading = (title, sub) => `<div class="res-hd"><div><h1>${esc(title)}</h1><p class="muted mt-4">${esc(sub)}</p></div></div>`;
export const mount = (root, tab) => mountSearchWidget(root.querySelector('.sw-bar') || root, { compact: true, tab });
/** One box of a form, with its label above it. */
export const field = (id, label, value, more = '') => `<label class="live-f"><span>${esc(label)}</span><input class="input" id="${id}" name="${id}" value="${esc(value || '')}" required ${more}></label>`;
