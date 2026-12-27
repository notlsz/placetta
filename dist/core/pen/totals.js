/** Tables whose last line says "Total": whether it is one. Works on any table, from a slide, a contract, a PDF or a spreadsheet without formulas. */
export const TOTAL = /(?:^|[^\p{L}])(?:(?:grand |sub-?|net |overall )?totals?|sum|sums|gesamt(?:summe|betrag|kosten|umsatz)?|summe|zwischensumme|insgesamt|total(?:e|es|en|t|is|i)?|sous-total|somme|totaal|subtotaal|suma|razem|łącznie|ogółem|summa|yhteensä|i alt|toplam|genel toplam|итого|всего|сумма|جمالي|الإجمالي|المجموع|مجموع|סה["”״]?כ|कुल|योग|মোট|รวม|รวมทั้งหมด|tổng(?: cộng)?|cộng|jumlah|total keseluruhan|kabuuan)(?:$|[^\p{L}])|合计|合計|总计|總計|小计|小計|計$|합계|총계|소계/iu;
const NOT = /average|mean|avg|durchschnitt|moyenne|promedio|media\b|gemiddeld|平均|평균|%|per |pro |margin|marge|ratio|rate|quote/i;
/** A number the way somebody typed it, with what stands around it: "1,204", "(3.5)", "€4.2m", "12 %". Null if it is none. */
export function figure(s) {
  if (typeof s === 'number') return { v: s, d: (String(s).split('.')[1] ?? '').length, unit: '' }; const t = String(s ?? '').replace(/[\u00a0\u202f\u2009]/g, ' ').trim(); if (!t || t.length > 28) return null; const m = /^([(\-–−+]?)\s*((?:[A-Z]{0,3}\s?[$€£¥₩₹₽₺฿₫])|(?:USD|EUR|GBP|CHF|JPY|CNY|SEK|NOK|DKK|PLN|INR|BRL)\b)?\s*([(\-–−+]?)\s*(\d[\d.,' ]*)\s*(bn|billion|mrd\.?|md|mn|mio\.?|million|millionen|m|k|tsd\.?|t|亿|億|万|萬|억|만|crore|cr|lakh|%|pp|pts|x|€|\$|£|¥|₩|₹|₽|zł|kr|USD|EUR|GBP|CHF|円|元)?\s*\)?\s*(?:€|\$|£)?\s*\*{0,2}$/i.exec(t); if (!m) return null;
  let n = m[4].replace(/[' ]/g, '').replace(/[.,]$/, ''); const dot = n.lastIndexOf('.'), com = n.lastIndexOf(','); let d = 0;
  if (dot >= 0 && com >= 0) { const p = Math.max(dot, com); d = n.length - p - 1; n = `${n.slice(0, p).replace(/[.,]/g, '')}.${n.slice(p + 1)}`; } else if (dot >= 0 || com >= 0) { const p = Math.max(dot, com), c = n[p], parts = n.split(c); if (parts.length > 2 || parts[1].length === 3 && parts[0].length < 4 && parts[0] !== '0') n = parts.join(''); else { d = parts[1].length; n = `${parts[0]}.${parts[1]}`; } }
  const v = +n; if (!Number.isFinite(v)) return null; const minus = /[(\-–−]/.test(m[1] + m[3]); return { v: minus ? -v : v, d, unit: `${m[2] ?? ''}${m[5] ?? ''}`.toLowerCase().replace(/\s/g, '') };
}
/**
 * @param rows a table as it stands there, every cell text or a number
 * @returns [{ r, c, says, is, from, to }] the totals that are not, with which rows they should have added up
 */
export function totals(rows, { flat = true } = {}) {
  const year = f => f.d === 0 && f.v >= 1900 && f.v <= 2100 && !f.unit, out = [], h = rows.length, w = Math.max(0, ...rows.map(r => r.length)); if (h < 2 || w < 2) return out; const G = rows.map(r => Array.from({ length: w }, (_, c) => figure(r[c])));
  const years = i => { const l = G[i]?.filter(Boolean) ?? []; return l.length > 0 && l.every(year); }, line = (label, get, n, put, head = () => false) => { // n lines, get(i) gives the figure in line i
    let from = 0; const subs = []; for (let i = 0; i < n; i++) {
      if (!TOTAL.test(label(i)) || NOT.test(label(i)) || label(i).length > 60) continue; const t = get(i); if (!t || t.unit.includes('%')) { from = i + 1; continue; }
      const part = []; for (let k = from; k < i; k++) { const f = get(k); if (f && !TOTAL.test(label(k)) && !f.unit.includes('%') && !(k < 3 && year(f)) && !head(k)) part.push([k, f]); } const all = []; for (let k = 0; k < i; k++) { const f = get(k); if (f && !TOTAL.test(label(k)) && !f.unit.includes('%') && !(k < 3 && year(f)) && !head(k)) all.push([k, f]); }
      const tries = [part, all, subs.slice(), [...subs, ...part]].filter(l => l.length > 1).map(l => ({ l, s: l.reduce((x, [, f]) => x + f.v, 0), slack: .5 * l.reduce((x, [, f]) => x + 10 ** -f.d, 0) + .5 * 10 ** -t.d + 1e-6 }));
      // taken away instead of added: revenue, then costs without a minus
      if (tries.length && !tries.some(o => Math.abs(o.s - t.v) <= o.slack || o.l.length > 1 && Math.abs(2 * o.l[0][1].v - o.s - t.v) <= o.slack)) { const b = tries.reduce((x, y) => Math.abs(y.s - t.v) < Math.abs(x.s - t.v) ? y : x), d = Math.max(t.d, ...b.l.map(([, f]) => f.d)); if (Math.abs(b.s - t.v) < Math.abs(b.s) * .2 && b.l.every(([, f]) => f.unit === b.l[0][1].unit)) put(i, { says: t.v, is: +b.s.toFixed(d), from: b.l[0][0], to: b.l.at(-1)[0] }); }
      subs.push([i, t]); from = i + 1; } };
  for (let c = 0; c < w; c++) { if (G.filter(r => r[c]).length < 3) continue; line(i => String(rows[i].slice(0, Math.max(1, Math.min(c, 3))).filter(x => typeof x === 'string' && !figure(x)).join(' ')), i => G[i][c], h, (r, x) => out.push({ r, c, ...x, down: true }), years); }
  if (flat) for (let r = 1; r < h; r++) { if (G[r].filter(Boolean).length < 3) continue; const top = [0, 1].map(k => rows[k]).find(l => l?.some(x => TOTAL.test(String(x ?? '')))); if (!top) break; line(i => String(top[i] ?? ''), i => G[r][i], w, (c, x) => { if (!out.some(o => o.r === r && o.c === c)) out.push({ r, c, ...x, down: false }); }); }
  return out;
}
/** Shares of a whole that do not come to a hundred: [{ r, c, sum }] for a row or column of percentages with a heading that says they should. */
