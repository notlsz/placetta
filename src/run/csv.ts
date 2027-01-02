/* Last year's sales, out of whatever file the till gives: Square, Toast, Clover, Shopify, Lightspeed, a sheet somebody kept by
   hand. Nobody is asked which column is which. It is read where it is dropped and goes nowhere. Pure (scripts/run-test.ts,
   which reads files shaped like each of theirs). */
import type { Sold } from "./bake";
import { signOf } from "./unit";

export type Unit = "guests" | "orders" | "sales";
export type Sheet = { unit: Unit; days: (Sold & { people?: number[] })[]; /** whether the file said what time it was */ hours: boolean; /** what it sells, most first */ items: string[]; rows: number; /** how it writes money, when that is all it counts */ cur: string };
export class Unreadable extends Error { readonly why: "empty" | "nodate" | "few"; constructor(why: "empty" | "nodate" | "few") { super(why); this.why = why; } }

/** Rows of a file, whatever it puts between them and however it quotes. */
export function rowsOf(text: string): string[][] {
  const t = text.replace(/^\uFEFF/, ""), head = t.slice(0, 20_000).split(/\r?\n/).slice(0, 12).join("\n"), sep = ["\t", ";", ",", "|"].map(s => [s, head.split(s).length] as const).sort((a, b) => b[1] - a[1])[0][0], out: string[][] = []; let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < t.length; i++) { const c = t[i]; if (quoted) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; } else if (c === '"' && !cell.trim()) { quoted = true; cell = ""; } else if (c === sep) { row.push(cell.trim()); cell = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; row.push(cell.trim()); cell = ""; if (row.some(Boolean)) out.push(row); row = []; } else cell += c; }
  row.push(cell.trim()); if (row.some(Boolean)) out.push(row); return out;
}
const MONTH = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
/** A day, and the hour when it is there. `dayFirst`: how this file writes 3/4. */
export function dayOf(s: string, dayFirst = false): { date: string; hour: number | null } | null { const x = s.trim(); return oneDay(x, dayFirst) ?? oneDay(x.replace(/^[A-Za-zÀ-ÿ]{2,12}\.?,?\s+/, ""), dayFirst); }
function oneDay(x: string, dayFirst: boolean): { date: string; hour: number | null } | null {
  let y = 0, m = 0, d = 0, rest = ""; let k: RegExpExecArray | null;
  if ((k = /^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?(.*)$/.exec(x))) [y, m, d, rest] = [+k[1], +k[2], +k[3], k[4]]; else if ((k = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})(?!\d)(.*)$/.exec(x))) { const a = +k[1], b = +k[2]; y = +k[3] < 100 ? 2000 + +k[3] : +k[3]; [d, m] = dayFirst || a > 12 ? [a, b] : [b, a]; rest = k[4]; }
  else if ((k = /^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})(.*)$/.exec(x))) { m = MONTH.indexOf(k[1].slice(0, 3).toLowerCase()) + 1; d = +k[2]; y = +k[3]; rest = k[4]; } else if ((k = /^(\d{1,2})[\s-]([A-Za-z]{3,9})\.?[\s-](\d{2}|\d{4})(.*)$/.exec(x))) { d = +k[1]; m = MONTH.indexOf(k[2].slice(0, 3).toLowerCase()) + 1; y = +k[3] < 100 ? 2000 + +k[3] : +k[3]; rest = k[4]; } else return null;
  if (y < 1990 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null; const t = new Date(Date.UTC(y, m - 1, d)); if (t.getUTCMonth() !== m - 1) return null; return { date: t.toISOString().slice(0, 10), hour: hourOf(rest) };
}
export function hourOf(s: string): number | null { const k = /(\d{1,2})[:.hH](\d{2})?(?::\d{2})?(?:\.\d+)?\s*([AaPp])?\.?[Mm]?/.exec(s) ?? /^\s*(\d{1,2})()\s*([AaPp])\.?[Mm]/.exec(s); if (!k) return null; let h = +k[1]; if (k[3]) h = h % 12 + (/p/i.test(k[3]) ? 12 : 0); return h < 24 ? h : null; }
/** $1,234.50, 1.234,50 €, (12.00), 12 */
export function numberOf(s: string): number | null { const neg = /^\s*[-(]|-\s*$/.test(s), x = s.replace(/[^\d.,]/g, ""); if (!/\d/.test(x)) return null; const c = x.lastIndexOf(","), p = x.lastIndexOf("."), plain = c > p ? (x.length - c === 4 && p < 0 && x.indexOf(",") === c && x.length > 4 ? x.replace(/,/g, "") : x.replace(/\./g, "").replace(",", ".")) : x.replace(/,/g, ""), n = Number(plain); return Number.isFinite(n) ? (neg ? -n : n) : null; }

const NAME = {
  date: /^(business ?)?(date|day)\b|\bdate\b|fecha|datum|^jour$|^data$|日期|日付|날짜|opened|closed at|created at|营业日/i, time: /\btime\b|^hora$|uhrzeit|heure|^ora$|时间|時間|時刻|시간/i, id: /(ticket|order|transaction|receipt|check|bill|payment|invoice|sale|bon|beleg|pedido|commande).{0,3}(id|no\.?|num|number|#|nr)|^(order|ticket|check|receipt|transaction|name)$|(订单|交易|单)号|注文番号/i,
  guests: /guest|cover|customer(s| count)|visitor|footfall|people|head ?count|comensales|couverts|gäste|客数|人数|客流|客數/i, orders: /^(#|no\.? of|number of|total)?\s*(orders?|transactions?|tickets?|checks?|receipts?|sales count)(\s*count)?$|订单数|单数|笔数/i, sales: /net sales|gross sales|total (sales|collected|amount)|^sales$|revenue|turnover|^total$|^amount$|umsatz|ventas|chiffre|recette|fatturato|incasso|销售|营业额|売上|매출/i,
  item: /^(item|product|menu item|article|artikel|producto|produit|dish|warengruppe|description|品名|商品|菜品|商品名)s?( name| ?(en|nombre))?$|item name|lineitem name|product (name|title)/i, qty: /qty|quantity|items sold|lineitem quantity|count$|cantidad|menge|quantité|units|数量/i,
};
/** What the file says, day by day. */
export function read(text: string): Sheet {
  const all = rowsOf(text); if (all.length < 2) throw new Unreadable("empty");
  // some tills write a title and a blank line before the names of the columns
  let at = all.findIndex((r, i) => i < 15 && r.some(c => NAME.date.test(c)) && r.length > 1 && !r.some(c => dayOf(c))); if (at < 0) at = 0; const names = all[at].map(c => c.replace(/\s+/g, " ")), body = all.slice(at + 1).filter(r => r.length >= Math.min(2, names.length)), some = body.slice(0, 400);
  const share = (i: number, ok: (c: string) => boolean) => { const v = some.map(r => r[i] ?? "").filter(Boolean); return v.length ? v.filter(ok).length / v.length : 0; }, cols = names.map((_, i) => i), isDay = cols.filter(i => share(i, c => !!dayOf(c) || !!dayOf(c, true)) > .8), D = isDay.find(i => NAME.date.test(names[i])) ?? isDay[0]; if (D === undefined) throw new Unreadable("nodate");
  // 13/4 can only be a day first; a file that never goes past 12 in either place is read the American way
  const dayFirst = body.some(r => { const k = /^(\d{1,2})[-/.](\d{1,2})[-/.]/.exec((r[D] ?? "").trim()); return !!k && +k[1] > 12; }), pick = (re: RegExp, ok: (c: string) => boolean = () => true, not: number[] = [D]) => cols.find(i => !not.includes(i) && re.test(names[i]) && share(i, ok) > .6), T = pick(NAME.time, c => hourOf(c) !== null), num = (c: string) => numberOf(c) !== null, G = pick(NAME.guests, num), O = pick(NAME.orders, num), S = pick(NAME.sales, num), I = pick(NAME.item, c => !/^[\d.,\s$€£¥]+$/.test(c) || c.length < 4), Q = pick(NAME.qty, num);
  const idc = pick(NAME.id, c => c.length > 0), many = idc === undefined ? 0 : new Set(some.map(r => r[idc])).size / Math.max(1, some.length), perDay = body.length / Math.max(1, new Set(body.map(r => dayOf(r[D] ?? "", dayFirst)?.date)).size), ID = idc !== undefined && perDay > 1.2 && many > .05 ? idc : undefined;
  const unit: Unit = G !== undefined ? "guests" : ID !== undefined || O !== undefined ? "orders" : S !== undefined ? "sales" : "orders", by = new Map<string, { n: number; ids: Map<string, number | null>; people: number[]; items: Record<string, number>; hours: Record<string, number[]> }>(), total = new Map<string, number>(); let timed = 0, rows = 0;
  for (const r of body) {
    const d = dayOf(r[D] ?? "", dayFirst); if (!d) continue; rows++; const h = T !== undefined ? hourOf(r[T] ?? "") : d.hour; if (h !== null) timed++; let e = by.get(d.date); if (!e) by.set(d.date, e = { n: 0, ids: new Map(), people: Array(24).fill(0), items: {}, hours: {} }); const v = G !== undefined ? numberOf(r[G]) : O !== undefined && ID === undefined ? numberOf(r[O]) : ID === undefined && S !== undefined ? numberOf(r[S]) : null, q = Q !== undefined ? numberOf(r[Q]) ?? 1 : 1;
    if (ID !== undefined) { if (q > 0 && !e.ids.has(r[ID])) e.ids.set(r[ID], h); } else if (v !== null) { e.n += v; if (h !== null) e.people[h] += v; } else if (S === undefined && G === undefined && O === undefined) { e.n++; if (h !== null) e.people[h]++; }
    if (I !== undefined && r[I] && q > 0 && q < 5000) { const k = r[I].slice(0, 60); e.items[k] = (e.items[k] ?? 0) + q; total.set(k, (total.get(k) ?? 0) + q); if (h !== null) (e.hours[k] ??= Array(24).fill(0))[h] += q; }
  }
  const hours = timed > rows * .8, top = [...total].sort((a, b) => b[1] - a[1]).slice(0, 24).map(x => x[0]), keep = new Set(top), days = [...by].map(([date, e]) => { if (ID !== undefined) { e.n = e.ids.size; for (const h of e.ids.values()) if (h !== null) e.people[h]++; } const only = <V,>(o: Record<string, V>) => Object.fromEntries(Object.entries(o).filter(([k]) => keep.has(k))); return { date, n: Math.round(e.n * 100) / 100, items: only(e.items), ...(hours ? { people: e.people, hours: only(e.hours) } : {}) }; }).filter(d => d.n > 0).sort((a, b) => a.date.localeCompare(b.date));
  if (days.length < 8) throw new Unreadable("few"); return { unit, days, hours, items: top, rows, cur: unit === "sales" && S !== undefined ? signOf(some.map(r => r[S] ?? "")) || signOf([names[S]]) : "" };
}
