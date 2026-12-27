import { digits } from './util.js';
// Phone numbers: how each country writes them, and which ones an assistant never dials.
export const CODES = { US: '1', CA: '1', GB: '44', CN: '86', HK: '852', TW: '886', JP: '81', KR: '82', FR: '33', IT: '39', DE: '49', ES: '34', MX: '52', BR: '55', AT: '43', CH: '41', NL: '31', BE: '32', LU: '352', IE: '353', PT: '351', PL: '48', SE: '46', NO: '47', DK: '45', FI: '358', GR: '30', CZ: '420', HU: '36', RO: '40', TR: '90', IN: '91', ID: '62', MY: '60', SG: '65', TH: '66', VN: '84', PH: '63', BD: '880', SA: '966', AE: '971', IL: '972', AR: '54', CO: '57', ZA: '27', AU: '61', RU: '7' };
/** Turns "(415) 555-0100", "03-1234-5678" or "0044 20 7946 0000" into the one form every phone network knows. */
export function e164(raw, region = 'US') {
  let s = digits(raw).normalize('NFKC').replace(/\(0\)/g, '').trim(); const plus = s.startsWith('+'); s = s.replace(/\D/g, ''); if (!s) return null; if (plus) return `+${s}`;
  const code = CODES[region] ?? '1'; if (/^(US|CA)$/.test(region) && s.startsWith('011') && s.length > 10) return `+${s.slice(3)}`; if (region === 'JP' && s.startsWith('010') && s.length > 11) return `+${s.slice(3)}`; if (s.startsWith('00') && s.length > 8) return `+${s.slice(2)}`;
  if (code === '1') return s.length === 11 && s[0] === '1' ? `+${s}` : s.length === 10 ? `+1${s}` : s;
  // Italy keeps its leading zero, and these countries never had one. Everyone else drops it when the country code goes on. In Hungary it is 06, in Russia 8.
  if (region === 'HU' && s.startsWith('06') || region === 'RU' && /^8\d{10}$/.test(s)) s = s.slice(region === 'HU' ? 2 : 1); else if (region === 'RU' && /^7\d{10}$/.test(s)) return `+${s}`; else if (!/^(IT|PL|NO|DK|SG|HK|ES|PT|GR|CZ|LU|CO|MX)$/.test(region) && s.startsWith('0')) s = s.slice(1); return s.length < 6 ? s : `+${code}${s}`;
}
const PREMIUM = [/^\+1(900|976)/, /^\+44(9|87)/, /^\+49(900|137|180)/, /^\+33(89|81|82)/, /^\+39(89|199|178)/, /^\+34(80[367]|905)/, /^\+81(570|990)/, /^\+82(60)/, /^\+55(\d\d)?(0?300|0?900)/, /^\+43(9[03]|82|81)/, /^\+41(90[016])/, /^\+31(90|8[48])/, /^\+32(90)/, /^\+353(15[0-9])/, /^\+48(70|30)/, /^\+46(9(?:00|39|44))/, /^\+47(82)/, /^\+45(90)/, /^\+40(90)/, /^\+90(900|888|898)/, /^\+91(1?900)/, /^\+62(809)/, /^\+60(1?600)/, /^\+65(1?900)/, /^\+66(1?900)/, /^\+84(1900)/, /^\+63(1?900)/, /^\+966(700)/, /^\+971(900|600)/, /^\+972(1?90[0-9]|190)/, /^\+54(60[09])/, /^\+57(1?90[1-9])/, /^\+27(86[2-9])/, /^\+61(190|1?90)/, /^\+86(400\d{0,2}$|168)/, /^\+7(80[349])/, /^\+(979|881|882|883|870|247|252|216|371|375)/];
/** Why this number may not be called, or null when it may. */
export function refuse(num, { never = [] } = {}) {
  const s = String(num ?? ''); if (s.replace(/\D/g, '').length < 7) return 'short'; if (never.includes(s)) return 'never'; if (PREMIUM.some(r => r.test(s))) return 'costly'; return null;
}
export const REFUSED = { short: 'Short numbers, emergency numbers included, are never dialled for you. If this is an emergency, call it yourself right now.', never: 'They asked not to be called again.', costly: 'That number costs extra or is known for call-back tricks, so it is not dialled for you.' };
/** How people group the digits there. A number of another length falls back to fours. */
const GROUPS = { 33: [1, 2, 2, 2, 2], 34: [3, 3, 3], 39: [3, 3, 4], 44: [4, 3, 3], 31: [1, 4, 4], 32: [3, 2, 2, 2], 41: [2, 3, 2, 2], 45: [2, 2, 2, 2], 46: [2, 3, 2, 2], 47: [2, 2, 2, 2], 48: [3, 3, 3], 40: [3, 3, 3], 90: [3, 3, 2, 2], 91: [5, 5], 81: [2, 4, 4], 82: [2, 4, 4], 86: [3, 4, 4], 852: [4, 4], 886: [3, 3, 3], 65: [4, 4], 60: [2, 3, 4], 62: [3, 4, 4], 63: [3, 3, 4], 66: [2, 3, 4], 84: [2, 3, 2, 2], 880: [4, 6], 966: [2, 3, 4], 971: [2, 3, 4], 972: [2, 3, 4], 52: [2, 4, 4], 55: [2, 5, 4], 57: [3, 3, 4], 27: [2, 3, 4], 61: [3, 3, 3], 353: [2, 3, 4] };
export const nice = n => {
  const s = String(n ?? ''), m = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(s); if (m) return `(${m[1]}) ${m[2]}-${m[3]}`; const c = Object.values(CODES).filter(x => s.startsWith(`+${x}`)).sort((a, b) => b.length - a.length)[0]; if (!c) return s;
  const r = s.slice(c.length + 1), g = GROUPS[c]; if (g && g.reduce((a, b) => a + b) === r.length) { let i = 0; return `+${c} ${g.map(k => r.slice(i, i += k)).join(' ')}`; } return `+${c} ${r.replace(/(\d{2,4}?)(?=(\d{4})+$)/g, '$1 ').trim()}`;
};
