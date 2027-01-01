/* ==========================================================================
   util.js — DOM helpers, formatting, dates, deterministic randomness, money
   ========================================================================== */

/* ------------------------------------------------------------------- DOM */
export const $  = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

export function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** Delegated event binding: on(root, 'click', '.sel', handler) */
export function on(root, type, selector, handler) {
  root.addEventListener(type, (e) => {
    const target = e.target.closest(selector);
    if (target && root.contains(target)) handler(e, target);
  });
}

export function debounce(fn, ms = 200) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

export const uid = (p = 'id') => `${p}_${Math.random().toString(36).slice(2, 9)}`;
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const plural = (n, one, many) => `${n} ${n === 1 ? one : (many || one + 's')}`;
export const titleCase = (s) => String(s).replace(/\b\w/g, (c) => c.toUpperCase());

export function scrollTop(smooth = false) {
  // 'auto' means "use the CSS scroll-behavior", which is now smooth — so a
  // route change would glide the old page away. 'instant' forces the jump.
  window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'instant' });
}

/* --------------------------------------------- Deterministic randomness */
/* Every price, review count and photo in the catalogue is derived from a
   seeded PRNG so the data is stable between renders but varies by input.   */

export function hashStr(str) {
  let h = 1779033703 ^ String(str).length;
  for (let i = 0; i < String(str).length; i++) {
    h = Math.imul(h ^ String(str).charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return (h >>> 0);
}

export function rng(seed) {
  let a = typeof seed === 'string' ? hashStr(seed) : seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seeded(seedStr) {
  const r = rng(seedStr);
  const api = {
    next: r,
    float: (lo, hi) => lo + r() * (hi - lo),
    int: (lo, hi) => Math.floor(lo + r() * (hi - lo + 1)),
    bool: (p = 0.5) => r() < p,
    pick: (arr) => arr[Math.floor(r() * arr.length)],
    picks(arr, n) {
      const copy = arr.slice(); const out = [];
      while (out.length < Math.min(n, arr.length)) out.push(copy.splice(Math.floor(r() * copy.length), 1)[0]);
      return out;
    },
    shuffle: (arr) => {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
  };
  return api;
}

/* ----------------------------------------------------------------- Dates */
export function iso(d) {
  const dt = d instanceof Date ? d : new Date(d);
  const p = (n) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
}

/** Parse YYYY-MM-DD as a *local* date (avoids UTC off-by-one). */
export function parseISO(s) {
  if (!s) return null;
  if (s instanceof Date) return s;
  const [y, m, d] = String(s).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
export const todayISO = () => iso(today());

export function addDays(dateOrIso, n) {
  const d = parseISO(dateOrIso) || new Date(dateOrIso);
  const out = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  return typeof dateOrIso === 'string' ? iso(out) : out;
}

export function addMonths(dateOrIso, n) {
  const d = parseISO(dateOrIso) || new Date(dateOrIso);
  const out = new Date(d.getFullYear(), d.getMonth() + n, 1);
  return typeof dateOrIso === 'string' ? iso(out) : out;
}

export function diffDays(a, b) {
  const d1 = parseISO(a), d2 = parseISO(b);
  return Math.round((d2 - d1) / 86400000);
}

import { dateLocale } from './i18n.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/* Intl formatters, rebuilt when the language changes. */
let fmtCache = {};
function df(opts) {
  const key = dateLocale() + JSON.stringify(opts);
  return (fmtCache[key] ||= new Intl.DateTimeFormat(dateLocale(), opts));
}
const DOWS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const monthName = (i) => df({ month: 'long' }).format(new Date(Date.UTC(2026, i, 15)));
/** The head of a calendar's column, in the page's language: a day short enough for it. */
export const dowName = (i) => (dateLocale().startsWith('en') ? DOWS[i] : df({ weekday: 'narrow', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, 0, 4 + i))));
/** 'January 2027', as the page's language writes a month and its year. */
export const monthYear = (d) => df({ month: 'long', year: 'numeric' }).format(d);

/** 'Aug 25' */
export function fmtDate(d) {
  const dt = parseISO(d); if (!dt) return '';
  return df({ month: 'short', day: 'numeric' }).format(dt);
}
/** 'Tue, Aug 25' */
export function fmtDateDow(d) {
  const dt = parseISO(d); if (!dt) return '';
  return df({ weekday: 'short', month: 'short', day: 'numeric' }).format(dt);
}
/** 'Tuesday, August 25, 2026' */
export function fmtDateLong(d) {
  const dt = parseISO(d); if (!dt) return '';
  return df({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(dt);
}
export function fmtRange(a, b) {
  if (!a) return '';
  if (!b) return fmtDateDow(a);
  return `${fmtDateDow(a)} - ${fmtDateDow(b)}`;
}
export const isWeekend = (d) => { const n = parseISO(d).getDay(); return n === 0 || n === 6; };
export const isPast = (d) => parseISO(d) < today();

/** Minutes → '5h 42m' */
export function fmtDuration(mins) {
  const h = Math.floor(mins / 60), m = mins % 60;
  return h ? `${h}h ${m ? m + 'm' : ''}`.trim() : `${m}m`;
}
/** Minutes since midnight → '6:45 am' */
export function fmtTime(mins) {
  const h24 = Math.floor(mins / 60) % 24, m = mins % 60;
  const ap = h24 < 12 ? 'am' : 'pm';
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
}

/* ----------------------------------------------------------------- Money */
/* Demo FX for the generated catalogue (base USD); live supplier prices carry
   their own currency. Zero-decimal currencies are flagged. */
export const CURRENCIES = {
  USD: { rate: 1,     symbol: '$',  locale: 'en-US', label: 'USD $' },
  EUR: { rate: 0.92,  symbol: '€',  locale: 'de-DE', label: 'EUR €' },
  GBP: { rate: 0.79,  symbol: '£',  locale: 'en-GB', label: 'GBP £' },
  CAD: { rate: 1.36,  symbol: 'CA$', locale: 'en-CA', label: 'CAD $' },
  AUD: { rate: 1.52,  symbol: 'A$', locale: 'en-AU', label: 'AUD $' },
  NZD: { rate: 1.66,  symbol: 'NZ$', locale: 'en-NZ', label: 'NZD $' },
  JPY: { rate: 151,   symbol: '¥',  locale: 'ja-JP', label: 'JPY ¥', zero: true },
  CNY: { rate: 7.1,   symbol: '¥',  locale: 'zh-CN', label: 'CNY ¥' },
  HKD: { rate: 7.8,   symbol: 'HK$', locale: 'zh-HK', label: 'HKD $' },
  TWD: { rate: 32,    symbol: 'NT$', locale: 'zh-TW', label: 'TWD $', zero: true },
  KRW: { rate: 1380,  symbol: '₩',  locale: 'ko-KR', label: 'KRW ₩', zero: true },
  SGD: { rate: 1.35,  symbol: 'S$', locale: 'en-SG', label: 'SGD $' },
  MYR: { rate: 4.4,   symbol: 'RM', locale: 'ms-MY', label: 'MYR RM' },
  THB: { rate: 35,    symbol: '฿',  locale: 'th-TH', label: 'THB ฿' },
  VND: { rate: 25400, symbol: '₫',  locale: 'vi-VN', label: 'VND ₫', zero: true },
  IDR: { rate: 16200, symbol: 'Rp', locale: 'id-ID', label: 'IDR Rp', zero: true },
  PHP: { rate: 58,    symbol: '₱',  locale: 'fil-PH', label: 'PHP ₱' },
  INR: { rate: 83.4,  symbol: '₹',  locale: 'en-IN', label: 'INR ₹' },
  SAR: { rate: 3.75,  symbol: 'SR', locale: 'ar-SA', label: 'SAR' },
  AED: { rate: 3.67,  symbol: 'AED', locale: 'ar-AE', label: 'AED' },
  QAR: { rate: 3.64,  symbol: 'QR', locale: 'ar-QA', label: 'QAR' },
  KWD: { rate: 0.31,  symbol: 'KD', locale: 'ar-KW', label: 'KWD' },
  BHD: { rate: 0.376, symbol: 'BD', locale: 'ar-BH', label: 'BHD' },
  OMR: { rate: 0.385, symbol: 'OMR', locale: 'ar-OM', label: 'OMR' },
  JOD: { rate: 0.71,  symbol: 'JD', locale: 'ar-JO', label: 'JOD' },
  EGP: { rate: 48,    symbol: 'E£', locale: 'ar-EG', label: 'EGP' },
  ILS: { rate: 3.7,   symbol: '₪',  locale: 'he-IL', label: 'ILS ₪' },
  TRY: { rate: 34,    symbol: '₺',  locale: 'tr-TR', label: 'TRY ₺' },
  CHF: { rate: 0.88,  symbol: 'CHF', locale: 'de-CH', label: 'CHF' },
  SEK: { rate: 10.6,  symbol: 'kr', locale: 'sv-SE', label: 'SEK kr' },
  NOK: { rate: 10.8,  symbol: 'kr', locale: 'nb-NO', label: 'NOK kr' },
  DKK: { rate: 6.9,   symbol: 'kr', locale: 'da-DK', label: 'DKK kr' },
  ISK: { rate: 139,   symbol: 'kr', locale: 'is-IS', label: 'ISK kr', zero: true },
  PLN: { rate: 3.95,  symbol: 'zł', locale: 'pl-PL', label: 'PLN zł' },
  CZK: { rate: 23.2,  symbol: 'Kč', locale: 'cs-CZ', label: 'CZK Kč' },
  HUF: { rate: 360,   symbol: 'Ft', locale: 'hu-HU', label: 'HUF Ft', zero: true },
  RON: { rate: 4.6,   symbol: 'lei', locale: 'ro-RO', label: 'RON lei' },
  BGN: { rate: 1.8,   symbol: 'лв', locale: 'bg-BG', label: 'BGN лв' },
  UAH: { rate: 41,    symbol: '₴',  locale: 'uk-UA', label: 'UAH ₴' },
  MXN: { rate: 17.2,  symbol: 'MX$', locale: 'es-MX', label: 'MXN $' },
  BRL: { rate: 5.15,  symbol: 'R$', locale: 'pt-BR', label: 'BRL R$' },
  ARS: { rate: 980,   symbol: 'AR$', locale: 'es-AR', label: 'ARS $', zero: true },
  CLP: { rate: 940,   symbol: 'CL$', locale: 'es-CL', label: 'CLP $', zero: true },
  COP: { rate: 4100,  symbol: 'CO$', locale: 'es-CO', label: 'COP $', zero: true },
  PEN: { rate: 3.8,   symbol: 'S/', locale: 'es-PE', label: 'PEN S/' },
  ZAR: { rate: 18.3,  symbol: 'R',  locale: 'en-ZA', label: 'ZAR R' },
};

let CUR = 'USD';
export const setCurrency = (c) => { if (CURRENCIES[c]) CUR = c; };
export const getCurrency = () => CUR;

/** Format an amount held in USD into the active display currency. */
export function money(usd, { cents = false, sign = false } = {}) {
  const c = CURRENCIES[CUR] || CURRENCIES.USD;
  const v = usd * c.rate;
  const digits = c.zero ? 0 : (cents ? 2 : (Math.abs(v) < 100 && cents !== false ? 0 : 0));
  const num = new Intl.NumberFormat(c.locale, {
    style: 'currency', currency: CUR,
    minimumFractionDigits: cents && !c.zero ? 2 : 0,
    maximumFractionDigits: cents && !c.zero ? 2 : digits,
  }).format(Math.abs(v));
  return (sign && usd > 0 ? '+' : usd < 0 ? '-' : '') + num;
}

export const num = (n) => new Intl.NumberFormat('en-US').format(n);

/* ------------------------------------------------------------------ Misc */
export function ratingWord(score) {
  if (score >= 9.4) return 'Exceptional';
  if (score >= 9.0) return 'Wonderful';
  if (score >= 8.4) return 'Very Good';
  if (score >= 7.6) return 'Good';
  if (score >= 6.5) return 'Pleasant';
  return 'Okay';
}
export function scoreClass(score) {
  if (score >= 8.4) return '';
  if (score >= 7) return 'mid';
  return 'low';
}

export function initials(name) {
  return String(name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

/** A moment's wait, so a loading state can be seen. */
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Build a query string from an object, dropping empty values. */
export function qs(obj) {
  const p = new URLSearchParams();
  Object.entries(obj || {}).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return;
    p.set(k, Array.isArray(v) ? v.join(',') : String(v));
  });
  const s = p.toString();
  return s ? `?${s}` : '';
}
