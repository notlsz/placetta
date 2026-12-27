/**
 * The numbers a country gives its people. They never leave this computer in plain text, so Meg has to know one when she
 * sees it. Nearly all of them carry check digits, and those are worked out here: an order number that only looks like an
 * ID is left alone. Each line: what it is called there, how it is written, whether the digits add up, and, where plain
 * digits could just as well be a parcel, the word that has to stand next to it.
 */
const at = s => [...s].map(Number), sum = (d, w, m = x => x) => w.reduce((a, k, i) => a + m(k * d[i]), 0);
export const luhn = d => { let s = 0, alt = false; for (let i = d.length - 1; i >= 0; i--) { let n = +d[i]; if (alt && (n *= 2) > 9) n -= 9; s += n; alt = !alt; } return s % 10 === 0; };
const D5 = [[1, 2, 3, 4, 0, 6, 7, 8, 9, 5], [5, 8, 0, 3, 7, 9, 6, 1, 4, 2]];
/** The check of Verhoeff, used by Aadhaar. It catches every swapped pair of digits. */
const verhoeff = s => { const mul = (a, b) => a < 5 ? b < 5 ? (a + b) % 5 : (a + b - 5) % 5 + 5 : b < 5 ? (a - 5 - b + 5) % 5 + 5 : (a - b + 5) % 5, turn = (i, n) => { for (; i; i--) n = [1, 5, 7, 6, 2, 8, 3, 0, 9, 4][n]; return n; }; return [...s].reverse().reduce((c, x, i) => mul(c, turn(i % 8, +x)), 0) === 0; };
const mod = (s, m) => { let r = 0; for (const c of s) r = (r * 10 + +c) % m; return r; };
const HK = c => c === ' ' ? 36 : c.charCodeAt(0) - 55, TW = 'ABCDEFGHJKLMNPQRSTUVXYWZIO';
const thai = d => (11 - sum(d, [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2]) % 11) % 10 === d[12];
const day = '(?:0[1-9]|[12]\\d|3[01])', month = '(?:0[1-9]|1[0-2])', plain = s => s.replace(/[\s.\-/()]/g, '');
export const IDS = [
  // Asia
  ['ID number', /\b[1-9]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dXx]\b/g, s => '10X98765432'[sum(at(s.slice(0, 17)), [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]) % 11] === s[17].toUpperCase()],
  ['HKID', /\b[A-Z]{1,2}\d{6}\([0-9A]\)/g, s => { const p = plain(s).padStart(9, ' '), c = p[8] === 'A' ? 10 : +p[8]; return ([9, 8].reduce((a, k, i) => a + k * HK(p[i]), 0) + sum(at(p.slice(2, 8)), [7, 6, 5, 4, 3, 2]) + c) % 11 === 0; }],
  ['ID number', /\b[A-Z][1289]\d{8}\b/g, s => { const n = TW.indexOf(s[0]) + 10; return ((n / 10 | 0) + n % 10 * 9 + sum(at(s.slice(1)), [8, 7, 6, 5, 4, 3, 2, 1, 1])) % 10 === 0; }],
  ['My Number', /\b\d{4}([ -]?)\d{4}\1\d{4}\b/g, s => { const d = at(plain(s)), r = sum(d.slice(0, 11), [6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2]) % 11; return d[11] === (r <= 1 ? 0 : 11 - r); }, /マイナンバー|個人番号|my ?number/i],
  ['resident number', new RegExp(`\\b\\d{2}${month}${day}-[1-8]\\d{6}\\b`, 'g')],
  ['Aadhaar', /\b[2-9]\d{3} \d{4} \d{4}\b/g, s => verhoeff(plain(s))],
  ['Aadhaar', /\b[2-9]\d{3}-?\d{4}-?\d{4}\b/g, s => verhoeff(plain(s)), /aadhaar|aadhar|आधार|আধার|uidai/i],
  ['PAN', /\b[A-Z]{3}[ABCFGHLJPT][A-Z]\d{4}[A-Z]\b/g],
  ['NRIC', /\b[STFGM]\d{7}[A-Z]\b/g, s => { const r = (sum(at(s.slice(1, 8)), [2, 7, 6, 5, 4, 3, 2]) + ({ T: 4, G: 4, M: 3 }[s[0]] ?? 0)) % 11; return { S: 'JZIHGFEDCBA', T: 'JZIHGFEDCBA', F: 'XWUTRQPNMLK', G: 'XWUTRQPNMLK', M: 'XWUTRQPNJLK' }[s[0]][r] === s[8]; }],
  ['MyKad', new RegExp(`\\b\\d{2}${month}${day}-\\d{2}-\\d{4}\\b`, 'g')],
  ['NIK', new RegExp(`\\b(?:1[1-9]|21|3[1-6]|5[1-3]|6[1-5]|7[1-6]|8[12]|9[1-6])\\d{4}(?:[04][1-9]|[1256]\\d|[37][01])${month}\\d{6}\\b`, 'g'), null, /\bnik\b|ktp|kependudukan/i],
  ['ID number', /\b[1-8]([ -])\d{4}\1\d{5}\1\d{2}\1\d\b/g, s => thai(at(plain(s)))],
  ['ID number', /\b[1-8]\d{12}\b/g, s => thai(at(s)), /บัตรประชาชน|เลขประจำตัว|ประชาชน|citizen id|thai id/i],
  ['Emirates ID', /\b784[- ]?\d{4}[- ]?\d{7}[- ]?\d\b/g, s => luhn(plain(s))],
  ['T.C. kimlik no', /\b[1-9]\d{10}\b/g, s => { const d = at(s); return ((d[0] + d[2] + d[4] + d[6] + d[8]) * 7 - (d[1] + d[3] + d[5] + d[7]) + 100) % 10 === d[9] && d.slice(0, 10).reduce((a, b) => a + b) % 10 === d[10]; }],
  // Europe
  ['National Insurance number', /\b(?!BG|GB|KN|NK|NT|TN|ZZ)[A-CEGHJ-PR-TW-Z][A-CEGHJ-NPR-TW-Z] ?\d{2} ?\d{2} ?\d{2} ?[A-D]\b/g],
  ['PPS number', /\b\d{7}[A-W][A-IW]?\b/g, s => 'WABCDEFGHIJKLMNOPQRSTUV'[(sum(at(s.slice(0, 7)), [8, 7, 6, 5, 4, 3, 2]) + 9 * (s[8] ? 'WABCDEFGHI'.indexOf(s[8]) : 0)) % 23] === s[7]],
  ['DNI', /\b(?:\d{8}|[XYZ]\d{7})[- ]?[A-HJ-NP-TV-Z]\b/g, s => { const p = plain(s); return 'TRWAGMYFPDXBNJZSQVHLCKE'[+p.slice(0, -1).replace(/^[XYZ]/, c => 'XYZ'.indexOf(c)) % 23] === p.at(-1); }],
  ['codice fiscale', /\b[A-Z]{6}\d{2}[A-EHLMPRST]\d{2}[A-Z]\d{3}[A-Z]\b/g, s => { const odd = [1, 0, 5, 7, 9, 13, 15, 17, 19, 21, 2, 4, 18, 20, 11, 3, 6, 8, 12, 14, 16, 10, 22, 25, 24, 23], n = c => c <= '9' ? +c : c.charCodeAt(0) - 65; return String.fromCharCode(65 + [...s.slice(0, 15)].reduce((a, c, i) => a + (i % 2 ? n(c) : odd[n(c)]), 0) % 26) === s[15]; }],
  ['numéro de sécurité sociale', /\b[12] ?\d{2} ?(?:0[1-9]|1[0-2]|[2-9]\d) ?(?:\d{2}|2[AB]) ?\d{3} ?\d{3} ?\d{2}\b/g, s => { const p = plain(s), n = p.slice(0, 13).replace('2A', '19').replace('2B', '18'); return 97 - mod(n, 97) === +p.slice(13); }],
  ['PESEL', /\b\d{2}(?:[02468][1-9]|[13579][0-2])(?:0[1-9]|[12]\d|3[01])\d{5}\b/g, s => { const d = at(s); return (10 - sum(d, [1, 3, 7, 9, 1, 3, 7, 9, 1, 3]) % 10) % 10 === d[10]; }, /pesel/i],
  ['СНИЛС', /\b\d{3}-\d{3}-\d{3}[- ]\d{2}\b/g, s => { const d = at(plain(s)), n = sum(d, [9, 8, 7, 6, 5, 4, 3, 2, 1]) % 101 % 100; return n === d[9] * 10 + d[10]; }],
  ['ИНН', /\b\d{12}\b/g, s => { const d = at(s); return sum(d, [7, 2, 4, 10, 3, 5, 9, 4, 6, 8]) % 11 % 10 === d[10] && sum(d, [3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8]) % 11 % 10 === d[11]; }, /инн/i],
  ['паспорт', /\b\d{2} ?\d{2} ?\d{6}\b/g, null, /паспорт/i],
  ['personnummer', new RegExp(`\\b(?:19|20)?\\d{2}${month}(?:0[1-9]|[1-8]\\d|9[01])[-+]\\d{4}\\b`, 'g'), s => luhn(plain(s).replace('+', '').slice(-10))],
  ['CPR-nummer', new RegExp(`\\b${day}${month}\\d{2}-\\d{4}\\b`, 'g')],
  ['fødselsnummer', new RegExp(`\\b(?:0[1-9]|[1256]\\d|[37][01]|4[1-9])${month}\\d{2} ?\\d{5}\\b`, 'g'), s => { const d = at(plain(s)); return sum(d, [3, 7, 6, 1, 8, 9, 4, 5, 2, 1]) % 11 === 0 && sum(d, [5, 4, 3, 2, 7, 6, 5, 4, 3, 2, 1]) % 11 === 0; }],
  ['CNP', new RegExp(`\\b[1-9]\\d{2}${month}${day}\\d{6}\\b`, 'g'), s => { const d = at(s), r = sum(d, [2, 7, 9, 1, 4, 6, 3, 5, 8, 2, 7, 9]) % 11; return d[12] === (r === 10 ? 1 : r); }],
  ['AHV-Nummer', /\b756\.?\d{4}\.?\d{4}\.?\d{2}\b/g, s => { const d = at(plain(s)); return d.reduce((a, x, i) => a + x * (i % 2 ? 3 : 1), 0) % 10 === 0; }],
  ['rijksregisternummer', new RegExp(`\\b\\d{2}\\.${month}\\.${day}-\\d{3}\\.\\d{2}\\b`, 'g'), s => { const p = plain(s), c = +p.slice(9); return [p.slice(0, 9), `2${p.slice(0, 9)}`].some(x => 97 - mod(x, 97) === c); }],
  // The Americas, Africa, Oceania
  ['SSN', /\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/g],
  ['SIN', /\b[1-79]\d{2}([ -])\d{3}\1\d{3}\b/g, s => luhn(plain(s))],
  ['CPF', /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, s => { const d = at(plain(s)), c = n => { const r = d.slice(0, n).reduce((a, x, i) => a + x * (n + 1 - i), 0) * 10 % 11; return r === 10 ? 0 : r; }; return c(9) === d[9] && c(10) === d[10]; }],
  ['CURP', /\b[A-Z][AEIOUX][A-Z]{2}\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])[HMX][A-Z]{2}[B-DF-HJ-NP-TV-Z]{3}[A-Z\d]\d\b/g],
  ['CUIT', /\b(?:20|23|24|27|30|33|34)-\d{8}-\d\b/g, s => { const d = at(plain(s)), r = 11 - sum(d, [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]) % 11; return d[10] === (r === 11 ? 0 : r === 10 ? 9 : r); }],
  ['ID number', new RegExp(`\\b\\d{2}${month}${day}\\d{4}[012]\\d{2}\\b`, 'g'), s => luhn(s)],
  ['TFN', /\b\d{3} \d{3} \d{3}\b/g, s => sum(at(plain(s)), [1, 4, 3, 7, 5, 8, 6, 9, 10]) % 11 === 0],
];
