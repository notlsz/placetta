import { balance } from './balance.js';
import { DAY, reconcile } from './finance.js';
import { places } from './money.js';
import { planOf } from './plus.js';
import { rng } from './util.js';
/**
 * A month to try it on. The lines are made up, with what goes wrong everywhere: a bill paid twice, two digits swapped, one payment for
 * three receipts, a fee nobody booked, a bill nobody paid. The matching is not made up. It is the code that does yours.
 */
const BASE = [1150, 48, 186, 39, 312, 220, 410, 96, 129, 24, 46, 31, 12.5], STEP = { IDR: 1e5, COP: 1e4, ARS: 1e4, VND: 1e3, KRW: 10 }, FEE = 12, CARD = 13;
/** The money of a place, and what costs a hundred euros elsewhere costs there. */
export const coin = region => { if (region === 'AR') return ['ARS', 1600]; const p = planOf(region); return [p.currency, p.month / 1699]; };
/** Two digits next to each other, the wrong way round. */
const swap = n => { const s = String(n); for (let i = 1; i < s.length - 1; i++) if (s[i] !== s[i + 1] && s[i + 1] !== '0') return +(s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2)); return s[0] !== s[1] && s[1] !== '0' ? +(s[1] + s[0] + s.slice(2)) : n; };
/** `names` are twelve things a small firm pays for, then the bank fee and the company card. Gives { cur, bank, books, found }. */
export function month(seed, names, region = 'GB', now = Date.now()) {
  const [cur, k] = coin(region), step = STEP[cur] ?? 1, d = new Date(now), first = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1);
  for (let go = 0; go < 200; go++) {
    const r = rng(seed * 211 + go * 7 + 1), one = l => l[r() * l.length | 0], cost = i => Math.max(step, Math.round(BASE[i] * 100 * k * (.8 + r() * .5) / step) * step), bank = [], books = [], put = (l, i, day, amount) => l.push({ day: first + day * DAY, text: names[i], amount: -amount }), on = () => 1 + (r() * 22 | 0);
    const wrong = one([2, 4, 5, 6]), late = one([2, 5, 6].filter(i => i !== wrong)), twice = one([1, 3, 7, 8]);
    for (let i = 0; i < 9; i++) if (i !== wrong && i !== late) { const a = cost(i), t = i ? on() : 0, late_ = i ? r() * 3 | 0 : 0; put(books, i, t, a); put(bank, i, t + late_, a); if (i === twice) put(bank, i, Math.min(27, t + late_ + 2 + (r() * 3 | 0)), a); }
    const a = cost(wrong), t = on(), b = swap(a); if (b === a) continue; put(books, wrong, t, a); put(bank, wrong, t + 1, b); put(books, late, 24 + (r() * 3 | 0), cost(late)); put(bank, FEE, 27, cost(FEE));
    const at = 8 + (r() * 14 | 0), three = [9, 10, 11].map(i => [i, cost(i)]); three.forEach(([i, x], j) => put(books, i, at + j, x)); put(bank, CARD, at + 3, three.reduce((s, x) => s + x[1], 0));
    for (const l of [bank, books]) { l.sort((x, y) => x.day - y.day); l.forEach((x, i) => { x.i = i; }); }
    const f = reconcile(bank, books); if (f.pairs.length === 7 && f.groups.length === 1 && f.groups[0].many.length === 3 && f.odd.length === 1 && f.odd[0].why === 'swapped digits' && f.onlyBank.length === 2 && f.onlyBooks.length === 1 && f.again.length === 1 && f.explained === f.gap) return { cur, bank, books, found: f };
  }
  throw new Error('no month came out');
}
/**
 * A whole firm to try it with, as the two files somebody would drop in: what it pays for, again and again, card sales that come in days
 * later and less the fee, and what goes wrong. Gives { bank, books } as text.
 */
export function sample(seed, names, region = 'GB', now = Date.now()) {
  const [cur, k] = coin(region), step = STEP[cur] ?? 1, p = places(cur), d = new Date(now), first = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1), csv = l => ['Date,Text,Amount', ...l.sort((x, y) => x.day - y.day).map(x => `${new Date(first + x.day * DAY).toISOString().slice(0, 10)},"${x.text.replace(/"/g, '""')}",${(x.amount / 10 ** p).toFixed(p)}`)].join('\n');
  for (let go = 0; go < 60; go++) {
    const r = rng(seed * 397 + go * 11 + 5), at = (a, b) => a + (r() * (b - a + 1) | 0), cost = (i, f = 1) => Math.max(step, Math.round(BASE[i] * 100 * k * f * (.7 + r() * .7) / step) * step), bank = [], books = [], put = (l, day, text, amount) => l.push({ day: Math.max(0, Math.min(29, day)), text, amount }), up = s => s.toUpperCase(), no = () => at(1000, 9999);
    for (const i of [0, 1, 2, 3, 4]) { const a = cost(i), t = at(0, 20); put(books, t, names[i], -a); put(bank, t + at(0, 3), up(names[i]), -a); } for (let n = 0; n < 34; n++) { const i = 5 + n % 7, a = cost(i), t = at(0, 25); put(books, t, `${names[i]} ${no()}`, -a); put(bank, t + at(0, 3), up(names[i]), -a); }
    let sale = 1040, t = 2; for (let n = 0; n < 5; n++, t += 5) { let all = 0, fee = 0; for (let j = at(4, 8); j > 0; j--) { const a = Math.max(step * 10, Math.round(at(900, 14000) * k / step) * step); put(books, t + j % 2, `Stripe #${++sale}`, a); all += a; fee += Math.round(a * .015) + (p ? 20 : 0); } put(bank, t + 3, 'STRIPE PAYOUT', all - fee); }
    const a = cost(8, 1.7), b = cost(6, .9), s = swap(b), u = cost(9, 1.3), w = cost(7, 1.9), o = cost(5, 2.3); if (s === b) continue; put(books, 6, `${names[8]} 2210`, -a); put(bank, 7, `${up(names[8])} 2210`, -a); put(bank, 11, `${up(names[8])} 2210`, -a); put(books, 13, `${names[6]} 7741`, -b); put(bank, 14, `${up(names[6])} 7741`, -s); put(bank, 17, `${up(names[9])} 0417`, -u); put(books, 27, `${names[7]} 3305`, -w); put(books, 9, `${names[5]} 5180`, -o); put(books, 9, `${names[5]} 5180`, -o); put(bank, 10, `${up(names[5])} 5180`, -o); put(bank, 29, up(names[FEE]), -cost(FEE));
    const file = { bank: csv(bank), books: csv(books) }, f = balance(file.bank, file.books, { region }), have = new Map(); for (const x of f.notes) have.set(x.kind, (have.get(x.kind) ?? 0) + 1); if (f.even && ['twice', 'swap', 'unbooked', 'unpaid', 'double'].every(x => have.get(x) === 1) && have.get('payout') === 5 && f.notes.length <= 11) return file;
  }
  throw new Error('no firm came out');
}
/** What she found, in the order of the bank: { kind, bank: [i], books: [i], amount }. What needs no word comes as a pair. */
export function steps(f) {
  const l = [...f.pairs.map(p => ({ kind: 'pair', bank: [p.bank], books: [p.books] })), ...f.groups.map(g => ({ kind: 'three', ...(g.side === 'bank' ? { bank: [g.one], books: g.many } : { bank: g.many, books: [g.one] }) })), ...f.odd.map(o => ({ kind: 'swap', bank: [o.bank], books: [o.books] })), ...f.onlyBank.map(x => ({ kind: f.again.some(([, b]) => b === x) ? 'twice' : 'fee', bank: [x], books: [] })), ...f.onlyBooks.map(x => ({ kind: 'late', bank: [], books: [x] }))];
  return l.map(s => ({ kind: s.kind, at: Math.min(...[...s.bank, ...s.books].map(x => x.day)), bank: s.bank.map(x => x.i), books: s.books.map(x => x.i), names: (s.kind === 'three' ? s.bank.length === 1 ? s.books : s.bank : s.bank.length ? s.bank : s.books).map(x => x.text), sums: [s.bank, s.books].map(x => Math.abs(x.reduce((n, y) => n + y.amount, 0))) })).sort((a, b) => (a.kind !== 'pair') - (b.kind !== 'pair') || a.at - b.at);
}
