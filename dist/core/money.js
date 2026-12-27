import { digits } from './util.js';
// Prices as people write them, and as payment services want them: whole numbers in the smallest unit.
const SIGN = { '€': 'EUR', '£': 'GBP', '₩': 'KRW', '₹': 'INR', '₽': 'RUB', 'руб': 'RUB', 'руб.': 'RUB', 'р.': 'RUB', '₺': 'TRY', '₫': 'VND', '฿': 'THB', '₴': 'UAH', '₪': 'ILS', '₱': 'PHP', '৳': 'BDT', '﷼': 'SAR', 'ر.س': 'SAR', 'د.إ': 'AED', 'Rs': 'INR', 'Rp': 'IDR', 'RM': 'MYR', 'TL': 'TRY', 'Tk': 'BDT', 'zł': 'PLN', 'Kč': 'CZK', 'lei': 'RON', 'R$': 'BRL', 'HK$': 'HKD', 'NT$': 'TWD', 'S$': 'SGD', 'A$': 'AUD', 'C$': 'CAD', 'CA$': 'CAD', 'NZ$': 'NZD', 'MX$': 'MXN', 'AR$': 'ARS', 'COL$': 'COP', 'US$': 'USD', '円': 'JPY', '元': 'CNY', 'CHF': 'CHF', 'Fr.': 'CHF' };
const HOME = { US: 'USD', CA: 'CAD', AU: 'AUD', NZ: 'NZD', MX: 'MXN', AR: 'ARS', CO: 'COP', SG: 'SGD', HK: 'HKD', TW: 'TWD', GB: 'GBP', JP: 'JPY', CN: 'CNY', KR: 'KRW', BR: 'BRL', FR: 'EUR', IT: 'EUR', DE: 'EUR', ES: 'EUR', AT: 'EUR', NL: 'EUR', BE: 'EUR', IE: 'EUR', LU: 'EUR', PT: 'EUR', FI: 'EUR', GR: 'EUR', EU: 'EUR', PL: 'PLN', SE: 'SEK', DK: 'DKK', NO: 'NOK', CZ: 'CZK', HU: 'HUF', RO: 'RON', CH: 'CHF', TR: 'TRY', IL: 'ILS', SA: 'SAR', AE: 'AED', ZA: 'ZAR', IN: 'INR', BD: 'BDT', TH: 'THB', VN: 'VND', ID: 'IDR', MY: 'MYR', PH: 'PHP', RU: 'RUB' };
const BY_LENGTH = Object.keys(SIGN).sort((a, b) => b.length - a.length);
/** Where a plain "$" means the money of the country. */
const DOLLAR = /^(US|CA|AU|NZ|MX|AR|CO|SG|HK|TW)$/;
export const currencyOf = region => HOME[region] ?? 'USD';
/** How many digits stand behind the point. Written down, because browsers disagree about rupiah, forints and Colombian pesos, and a price must not depend on the browser. */
const NONE = new Set('BIF CLP DJF GNF JPY KMF KRW MGA PYG RWF UGX VND VUV XAF XOF XPF'.split(' ')), THREE = new Set('BHD JOD KWD OMR TND'.split(' '));
export const places = c => NONE.has(c) ? 0 : THREE.has(c) ? 3 : 2;
/** "$1,204.50", "1.204,50 €", "¥1,200", "CHF 40.–" to { minor, currency }. A plain "$" means the dollar where the person is. */
export function money(text, region = 'US') {
  const s = digits(text).replace(/[\u00a0\u202f]/g, ' ').replace(/٫/g, '.').replace(/[٬،]/g, ',').replace(/’/g, "'").trim(), m = /\d[\d.,' ]*\d|\d/.exec(s); if (!m) return null; const code = /\b([A-Z]{3})\b/.exec(s)?.[1], sign = BY_LENGTH.find(k => /^[a-zа-я.čł]+$/i.test(k) ? new RegExp(`(?<!\\p{L})${k.replace('.', '\\.')}(?!\\p{L})`, 'u').test(s) : s.includes(k));
  let cur = code && places(code) != null && /^(USD|EUR|GBP|JPY|CNY|RMB|KRW|CAD|AUD|NZD|HKD|TWD|SGD|MXN|BRL|INR|CHF|SEK|NOK|DKK|PLN|CZK|HUF|THB|TRY|ILS|ZAR|AED|SAR|PHP|IDR|MYR|VND|RON|BDT|ARS|COP|UAH|RUB)$/.test(code) ? code : sign ? SIGN[sign] : /[¥￥]/.test(s) ? (region === 'CN' ? 'CNY' : 'JPY') : s.includes('$') ? (DOLLAR.test(region) ? HOME[region] : 'USD') : currencyOf(region); if (cur === 'RMB') cur = 'CNY';
  const p = places(cur), raw = m[0].replace(/[' ]/g, ''), at = Math.max(raw.lastIndexOf('.'), raw.lastIndexOf(',')), tail = at < 0 ? '' : raw.slice(at + 1), both = raw.includes('.') && raw.includes(','), many = (raw.match(/[.,]/g) ?? []).length > 1 && !both, cents = at >= 0 && !many && (tail.length < 3 || both) && p > 0, n = cents ? Number(`${raw.slice(0, at).replace(/\D/g, '') || 0}.${tail}`) : Number(raw.replace(/\D/g, ''));
  return { minor: Math.round(n * 10 ** p), currency: cur };
}
/** The number and the sign the way people there write them: 1,980円, 24,900원, NT$549, 84,99 lei, ৳৭৯০. */
export function written(minor, currency, lang = 'en', digits = places(currency)) {
  const n = minor / 10 ** places(currency), f = { minimumFractionDigits: digits, maximumFractionDigits: digits }, plain = () => new Intl.NumberFormat(lang, f).format(n), l = String(lang).slice(0, 2);
  if (currency === 'JPY' && l === 'ja') return `${plain()}円`; if (currency === 'KRW' && l === 'ko') return `${plain()}원`; if (currency === 'TWD' && l === 'zh') return `NT$${plain()}`; if (currency === 'RON') return `${plain()}\u00a0lei`; if (currency === 'BDT' && l === 'bn') return `৳${plain()}`;
  try { return new Intl.NumberFormat(lang, { style: 'currency', currency, ...f }).format(n); } catch { return `${plain()} ${currency}`; }
}
export const price = (minor, currency, lang = 'en') => { const d = places(currency); return written(minor, currency, lang, minor % 10 ** d === 0 && minor >= 10 ** (d + 3) ? 0 : d); };
