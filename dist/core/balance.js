import { entries, matched, table } from './finance.js';
/**
 * A month that is being closed. The matching itself is in finance.js. In here every line that did not fit gets a name a person can do
 * something with, and every number keeps the file and the line it came from.
 */
const sum = l => l.reduce((a, x) => a + x.amount, 0);
/** What banks call their own charges. */
const FEE = /\b(?:fees?|charges?|commission|interest|maintenance|provision|frais|commissions?|agios|cotisation|commissione|commissioni|canone|spese|interessi|comisiones|intereses|mantenimiento|tarifas?|taxas? (?:de|banc)|juros|anuidade|rente|prowizja|odsetki|comision|dobanzi|renter|komisyon|masraf|faiz|biaya|bunga|caj|faedah|singil)\b|intérêts|comisi[oó]n|opłata|oplata|dobânzi|ränta|gebühr|gebuehr|entgelt|kontoführung|kontofuehrung|zinsen|bankkosten|avgift|gebyr|ücret|masraf|(?:^|\s)(?:phí|lãi)(?=\s|$)|комисси|обслуживани|эквайринг|процент(?:ы|ов) (?:по|за)|手数料|利息|수수료|이자|手续费|手續費|收費|收费|年费|رسوم|رسم|عمولة|עמל|ריבית|शुल्क|ब्याज|চার্জ|ফি(?=\s|$)|সুদ|ค่าธรรมเนียม|ดอกเบี้ย/iu;
export const feeish = x => x.amount < 0 && FEE.test(x.text);
/** { links: [[bank, books]], notes: [{ kind, bank, books, sum }], whole } from what the matching found. `sum` is what the note explains of the gap. */
export function findings(r) {
  const links = [], notes = [], note = (kind, bank, books, more = {}) => notes.push({ kind, bank, books, sum: sum(bank) - sum(books), ...more }), again = new Map((r.again ?? []).map(([a, b]) => [b, a]));
  for (const p of r.pairs) links.push([p.bank, p.books]); for (const g of r.groups) { for (const x of g.many) links.push(g.side === 'bank' ? [g.one, x] : [x, g.one]); if (g.fee) note('payout', [g.one], g.many, { fee: g.fee }); }
  for (const o of r.odd) { links.push([o.bank, o.books]); note({ 'swapped digits': 'swap', 'wrong sign': 'sign' }[o.why] ?? 'amount', [o.bank], [o.books]); } for (const [a, b, booked] of r.back ?? []) note('back', [a, b], [], { sum: booked ? b.amount : 0, booked });
  for (const x of r.onlyBank) again.has(x) ? note('twice', [again.get(x), x], [], { sum: x.amount }) : note(feeish(x) ? 'fee' : x.amount < 0 ? 'unbooked' : 'came', [x], []); const double = new Map((r.twice ?? []).map(([a, b]) => [b, a])); for (const x of r.onlyBooks) double.has(x) ? note('double', [], [double.get(x), x], { sum: -x.amount }) : note(x.amount < 0 ? 'unpaid' : 'owed', [], [x]);
  return { links, notes, gap: r.gap, whole: notes.reduce((a, n) => a + n.sum, 0) === r.gap };
}
/** What is to be done about each: she can put it right in the books, somebody has to look into it, or it simply has not happened yet. */
export const TODO = { payout: 'fix', fee: 'fix', swap: 'fix', sign: 'fix', amount: 'fix', double: 'fix', twice: 'you', unbooked: 'you', came: 'you', back: 'you', unpaid: 'open', owed: 'open' };
/** Both files read, matched and explained. `known` are the names from the months before: { "rentokil initial": ["pest control"] }. */
export function balance(bank, books, { region = 'US', flip, known = {} } = {}) {
  const K = new Map(Object.entries(known).map(([k, v]) => [k, new Set(v)])), A = entries(bank, { region }), first = entries(books, { region }), { r, turned: flipped } = matched(A, first, { known: K, flip });
  const f = findings(r), part = k => f.notes.filter(n => TODO[n.kind] === k).reduce((a, n) => a + n.sum, 0);
  // from what the books say to what the bank says, step by step. It comes out even or it is not shown as closed
  const way = { books: r.books, fix: part('fix'), you: part('you'), open: part('open'), bank: r.bank }; return { A, B: first, r, flipped, ...f, way, even: way.books + way.fix + way.you + way.open === way.bank, fits: r.pairs.length + r.groups.length, bad: { bank: A.bad ?? [], books: first.bad ?? [] }, proof: { bank: A.proof, books: first.proof }, names: Object.fromEntries([...r.names].map(([k, v]) => [k, [...v].slice(-6)]).slice(-600)) };
}
/** Where a line stands in its file: the page, if there are pages, and the line with everything on it. */
export function whence(text, no) { const all = table(text); let page = null; for (let i = Math.min(no, all.length) - 1; i >= 0; i--) { const m = /^\[Page (\d+)\]$/.exec(all[i].filter(Boolean).join(' ')); if (m) { page = +m[1]; break; } } return { no, page, cells: (all[no - 1] ?? []).filter(Boolean) }; }
/** Everything as rows for a sheet, with live differences and the way from the books to the bank below. `T` names things, `where` says the file and the line. */
export function rowsOf(b, { T, cur, places, where }) {
  const n = v => (v / 10 ** places).toFixed(places), iso = d => new Date(d).toISOString().slice(0, 10), rows = [T('cols').split('|')], put = (name, x, y, src) => rows.push([name, iso((x ?? y).day), (x ?? y).text, x ? n(x.amount) : '', y ? n(y.amount) : '', `=D${rows.length + 1}-E${rows.length + 1}`, src]), at = (x, side) => x ? where(side, x.i) : '', both = (x, y) => [at(x, 'bank'), at(y, 'books')].filter(Boolean).join(', '), seen = new Set();
  for (const k of ['fix', 'you', 'open']) for (const m of b.notes.filter(n => TODO[n.kind] === k)) { const l = Math.max(m.bank.length, m.books.length); for (let i = 0; i < l; i++) { let x = m.bank[i], y = m.books[i]; if (m.kind === 'twice' && i === 0 || m.kind === 'double' && i === 0) continue; put(T(m.kind), x, y, both(x, y)); if (x) seen.add(`a${x.i}`); if (y) seen.add(`b${y.i}`); } }
  for (const [x, y] of b.links) { const p = seen.has(`a${x.i}`), q = seen.has(`b${y.i}`); if (p && q) continue; put(T('fits'), p ? null : x, q ? null : y, both(p ? null : x, q ? null : y)); seen.add(`a${x.i}`); seen.add(`b${y.i}`); }
  const last = rows.length; rows.push([T('total'), '', '', `=SUM(D2:D${last})`, `=SUM(E2:E${last})`, `=D${last + 1}-E${last + 1}`, '']); return rows;
}
