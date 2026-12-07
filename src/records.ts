/* Records the owner exports from the apps they already use (Dec 4, the founder: "pulling up any document from leases to
   ... salary documents to ... vendor payment records, calender to everything in between ... make each possible").

   With no app connected, the export is the way in: a calendar saved as .ics (Google Calendar, Outlook, Apple), and
   payroll, vendor payments, invoices, sales or bank lines saved as .csv or .xlsx (QuickBooks, Gusto, ADP, Square, Toast,
   a bank). They are read here by plain code: rows are matched by their words and dates, and money is added up over every
   matching row, never estimated by a model.

     readCsv    a CSV export (comma, semicolon or tab), quoted fields and all; the header is the first full row, so a
                report's title lines above it are skipped
     readXlsx   an Excel workbook's sheet: shared strings, inline text, numbers; a date column's serial days as dates
     readIcs    a calendar's events, a repeating event (daily, weekly on its days, monthly, yearly) unrolled across the
                dates asked for, less its exceptions
     query      the rows or events that match, the date column found, totals of the money columns
     masked     an account, routing, card or Social Security number shown as its last four only: a payroll export carries
                them, and Odelia never needs more */

import { strFromU8, unzipSync } from "fflate";

export type Table = { columns: string[]; rows: string[][]; sheet?: string; sheets?: string[] };
export type CalEvent = { title: string; start: string; end?: string; allDay?: boolean; where?: string; note?: string; repeats?: boolean };

/* ------------------------------------------------------------------ CSV */

export function readCsv(text: string): Table {
  const t = text.replace(/^﻿/, "");
  const first = t.split(/\r?\n/).slice(0, 30).join("\n");
  const sep = [",", ";", "\t"].map(c => [c, (first.match(new RegExp(c === "\t" ? "\t" : c, "g")) ?? []).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
    } else if (c === '"' && !cell) q = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return headed(rows.map(r => r.map(v => v.trim())));
}

/** The header is the first row filled at least 60% as fully as the fullest of the first 30: a report's title, its
 *  company name and its date range above the table are skipped. */
function headed(all: string[][], sheet?: string): Table {
  const filled = (r: string[]) => r.filter(v => v !== "").length;
  const most = Math.max(0, ...all.slice(0, 30).map(filled));
  const h = all.findIndex(r => filled(r) >= 2 && filled(r) >= most * 0.6);
  if (h < 0) return { columns: [], rows: [], ...(sheet ? { sheet } : {}) };
  const columns = all[h].map((v, k) => v || `Column ${k + 1}`);
  const rows = all.slice(h + 1).filter(r => filled(r) > 0).map(r => columns.map((_, k) => r[k] ?? ""));
  return { columns, rows, ...(sheet ? { sheet } : {}) };
}

/* ------------------------------------------------------------------ Excel */

const unesc = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, "&");
const colIndex = (ref: string) => { let n = 0; for (const ch of /^[A-Z]+/.exec(ref)?.[0] ?? "A") n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };

export function readXlsx(bytes: Uint8Array, want?: string): Table {
  let files: Record<string, Uint8Array>;
  try { files = unzipSync(bytes); } catch { throw new Error("it isn't an Excel file that opens"); }
  const text = (p: string) => (files[p] ? strFromU8(files[p]) : "");
  const book = text("xl/workbook.xml"), rels = text("xl/_rels/workbook.xml.rels");
  if (!book) throw new Error("it isn't an Excel file that opens");
  const target = new Map([...rels.matchAll(/<Relationship\b[^>]*\bId="([^"]+)"[^>]*\bTarget="([^"]+)"/g)].map(m => [m[1], m[2].replace(/^\/?(xl\/)?/, "xl/")]));
  const sheets = [...book.matchAll(/<sheet\b[^>]*\bname="([^"]*)"[^>]*\br:id="([^"]+)"/g)].map(m => ({ name: unesc(m[1]), path: target.get(m[2]) ?? "" }));
  const pick = (want ? sheets.find(s => s.name.toLowerCase() === want.toLowerCase()) : undefined) ?? sheets[0];
  if (!pick) return { columns: [], rows: [], sheets: [] };
  const shared = [...text("xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => [...m[1].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(t => unesc(t[1])).join(""));
  const grid: string[][] = [];
  for (const r of text(pick.path).matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>/g)) {
    const rn = /\br="(\d+)"/.exec(r[1])?.[1];
    const out: string[] = [];
    for (const c of r[2].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const ref = /\br="([A-Z]+)\d+"/.exec(c[1])?.[1], type = /\bt="(\w+)"/.exec(c[1])?.[1], body = c[2] ?? "";
      const v = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1];
      const value = type === "s" ? shared[Number(v)] ?? "" : type === "inlineStr" ? [...body.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(t => unesc(t[1])).join("") : type === "b" ? (v === "1" ? "TRUE" : "FALSE") : unesc(v ?? "");
      out[ref ? colIndex(ref) : out.length] = value;
    }
    grid[rn ? Number(rn) - 1 : grid.length] = Array.from(out, v => v ?? "");
  }
  const t = headed(Array.from(grid, r => r ?? []), pick.name);
  // a date column holds Excel's serial days (45658 is 2025-01-01): shown as dates
  t.columns.forEach((c, k) => {
    if (!DATE_HEAD.test(c)) return;
    const vals = t.rows.map(r => r[k]).filter(Boolean);
    if (vals.length && vals.every(v => /^\d{5}(\.\d+)?$/.test(v) && +v > 20000 && +v < 80000)) for (const r of t.rows) if (r[k]) r[k] = new Date(Math.round((+r[k] - 25569) * 864e5)).toISOString().slice(0, 10);
  });
  return { ...t, sheets: sheets.map(s => s.name) };
}

/* ------------------------------------------------------------------ calendar */

const icsDate = (v: string): { iso: string; allDay: boolean } | null => {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(v.trim());
  if (!m) return null;
  return m[4] ? { iso: `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}${m[7] ? "Z" : ""}`, allDay: false } : { iso: `${m[1]}-${m[2]}-${m[3]}`, allDay: true };
};
const icsText = (v: string) => v.replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1").replace(/\s+/g, " ").trim();

/** The events, each repeating one unrolled from `from` to `to` (both YYYY-MM-DD; at most 400 occurrences a series). */
export function readIcs(text: string, from = "0000-01-01", to = "9999-12-31"): CalEvent[] {
  const lines = text.replace(/\r\n[ \t]/g, "").replace(/\n[ \t]/g, "").split(/\r?\n/);
  const out: CalEvent[] = [];
  let cur: Record<string, string> | null = null, ex: string[] = [];
  for (const line of lines) {
    if (line === "BEGIN:VEVENT") { cur = {}; ex = []; continue; }
    if (line === "END:VEVENT" && cur) {
      const s = icsDate(cur.DTSTART ?? ""), e0 = icsDate(cur.DTEND ?? "");
      // an all-day event's end is the day after it (the calendar's own way of writing it): shown as its last day
      const e = e0 && s?.allDay && e0.allDay && e0.iso > s.iso ? { ...e0, iso: ymd(new Date(Date.parse(e0.iso + "T00:00:00Z") - 864e5)) } : e0;
      if (s && !/^CANCELLED$/i.test(cur.STATUS ?? "")) {
        const base: CalEvent = { title: icsText(cur.SUMMARY ?? "") || "(no title)", start: s.iso, ...(e ? { end: e.iso } : {}), ...(s.allDay ? { allDay: true } : {}), ...(cur.LOCATION ? { where: icsText(cur.LOCATION) } : {}), ...(cur.DESCRIPTION ? { note: icsText(cur.DESCRIPTION).slice(0, 300) } : {}) };
        out.push(...unroll(base, cur.RRULE, ex, from, to));
      }
      cur = null; continue;
    }
    if (!cur) continue;
    const m = /^([A-Z-]+)(?:;[^:]*)?:(.*)$/.exec(line);
    if (!m) continue;
    if (m[1] === "EXDATE") ex.push(...m[2].split(",").map(v => icsDate(v)?.iso.slice(0, 10) ?? "").filter(Boolean));
    else if (!(m[1] in cur)) cur[m[1]] = m[2];
  }
  return out.filter(e => e.start.slice(0, 10) <= to && (e.end ?? e.start).slice(0, 10) >= from).sort((a, b) => a.start.localeCompare(b.start));
}

const DAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const ymd = (d: Date) => d.toISOString().slice(0, 10);

function unroll(e: CalEvent, rule: string | undefined, except: string[], from: string, to: string): CalEvent[] {
  if (!rule) return [e];
  const r = Object.fromEntries(rule.split(";").map(p => p.split("=") as [string, string]));
  const freq = r.FREQ, step = Math.max(1, Number(r.INTERVAL) || 1), count = Number(r.COUNT) || Infinity;
  const until = r.UNTIL ? icsDate(r.UNTIL)?.iso.slice(0, 10) ?? "9999-12-31" : "9999-12-31";
  if (!/^(DAILY|WEEKLY|MONTHLY|YEARLY)$/.test(freq ?? "")) return [e];
  const day0 = new Date(e.start.slice(0, 10) + "T00:00:00Z"), time = e.start.slice(10), span = e.end ? Date.parse(e.end.slice(0, 10) + "T00:00:00Z") - day0.getTime() : 0;
  const byDay = freq === "WEEKLY" && r.BYDAY ? r.BYDAY.split(",").map(d => DAYS.indexOf(d.slice(-2))).filter(d => d >= 0) : [day0.getUTCDay()];
  const out: CalEvent[] = [];
  let n = 0;
  for (let k = 0; n < count && out.length < 400 && k < 5000; k++) {
    const dates: Date[] = [];
    if (freq === "DAILY") dates.push(new Date(day0.getTime() + k * step * 864e5));
    else if (freq === "WEEKLY") { const wk = new Date(day0.getTime() + (k * step * 7 - day0.getUTCDay()) * 864e5); for (const d of [...byDay].sort()) { const x = new Date(wk.getTime() + d * 864e5); if (x >= day0) dates.push(x); } }
    else if (freq === "MONTHLY") { const x = new Date(Date.UTC(day0.getUTCFullYear(), day0.getUTCMonth() + k * step, day0.getUTCDate())); if (x.getUTCDate() === day0.getUTCDate()) dates.push(x); }
    else { const x = new Date(Date.UTC(day0.getUTCFullYear() + k * step, day0.getUTCMonth(), day0.getUTCDate())); if (x.getUTCMonth() === day0.getUTCMonth()) dates.push(x); }
    let past = false;
    for (const d of dates) {
      const day = ymd(d);
      if (day > until || day > to) { past = true; break; }
      if (n++ >= count) break;
      if (day < from || except.includes(day)) continue;
      out.push({ ...e, start: day + time, ...(e.end ? { end: ymd(new Date(d.getTime() + span)) + e.end.slice(10) } : {}), repeats: true });
    }
    if (past) break;
  }
  return out;
}

/* ------------------------------------------------------------------ matching and adding up */

const DATE_HEAD = /date|paid|due|period|day\b|when|posted|issued|start|end|time|日期|时间|付款日/i;
const MONEY_HEAD = /amount|total|paid|payment|gross|net\b|pay\b|wage|salary|cost|fee|debit|credit|balance|tax|tip|price|subtotal|betrag|montant|importe|importo|valor|金额|工资|费用|合计|实发|应发|金額|금액/i;
const NOT_MONEY = /\bno\.?$|#|number|\bid\b|phone|zip|postal|code|account|routing|ssn|qty|quantity|hours|rate\b|count|单号|编号|电话/i;
const SECRET_HEAD = /account|acct|routing|iban|swift|card|ssn|social|tax ?id|\btin\b|itin|[账賬帳][号號]|卡[号號]|身份[证證]/i;
const PHONE_HEAD = /phone|\btel\b|mobile|cell|fax|电话|手机/i;

/** A day a person or an app writes: 2026-03-05, 3/5/2026, 03/05/26, Mar 5, 2026, 5 March 2026, 2026/03/05. */
export function dayOf(v: string): string | null {
  const s = v.trim();
  let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(s);
  if (m) return iso(+m[1], +m[2], +m[3]);
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})\b/.exec(s);
  if (m) return iso(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[1], +m[2]);
  m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})\b/.exec(s);   // 05.03.2026, day first, as in Europe
  if (m) return iso(+m[3], +m[2], +m[1]);
  const t = Date.parse(s.replace(/(\d)(st|nd|rd|th)\b/, "$1") + (/\d{4}/.test(s) ? "" : " 2000"));
  if (/[a-z]{3}/i.test(s) && !Number.isNaN(t) && /\d{4}/.test(s)) { const d = new Date(t); return iso(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
  return null;
}
const iso = (y: number, mo: number, d: number) => (mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && y > 1900 && y < 2200 ? `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}` : null);

/** $1,234.56, -12, (45.00), 1.234,56 kr: the number, or null. */
export function moneyOf(v: string): number | null {
  let s = v.trim();
  // any word left once the currency is taken off ("Net 30", "Paid") means it isn't an amount
  if (!s || /\p{L}/u.test(s.replace(/\b(usd|eur|gbp|cny|rmb|hkd|jpy|cad|aud|sgd|kr|chf)\b|[$€£¥₩]|元/gi, ""))) return null;
  const neg = /^\(.*\)$/.test(s) || /^-|-$/.test(s.replace(/[^\d()-]/g, ""));
  s = s.replace(/[^\d.,]/g, "");
  if (!/\d/.test(s)) return null;
  if (/,\d{1,2}$/.test(s) && !/\.\d{1,2}$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
  else s = s.replace(/,/g, "");
  const n = Number(s);
  return Number.isFinite(n) ? (neg ? -Math.abs(n) : n) : null;
}

/** Shown to its last four: an account, routing or card number, a Social Security or tax id, and any run of nine or more
 *  digits that isn't a date or an amount. */
export function masked(v: string, column: string): string {
  const digits = v.replace(/\D/g, "");
  const longRun = /\d{9,}/.test(v.replace(/[\s-]/g, "")) && !/[.,]\d{2}$/.test(v.trim()) && !dayOf(v) && !PHONE_HEAD.test(column);
  const secret = (SECRET_HEAD.test(column) && digits.length >= 5) || /\b\d{3}-\d{2}-\d{4}\b/.test(v) || longRun;
  return secret ? `•••• ${digits.slice(-4)}` : v;
}

export type Query = { words?: string[]; from?: string; to?: string; limit?: number };

/** The rows that hold every word and fall in the dates, the date column used, and the money columns added up over all
 *  of them (rows beyond the limit are counted and added, just not listed). */
export function queryTable(t: Table, q: Query) {
  const words = (q.words ?? []).map(w => w.toLowerCase()).filter(Boolean), limit = Math.min(Math.max(1, q.limit ?? 50), 200);
  const col = (test: (c: string, k: number) => boolean) => t.columns.findIndex(test);
  const dated = (k: number) => { const v = t.rows.map(r => r[k]).filter(Boolean); return v.length > 0 && v.filter(x => dayOf(x)).length / v.length >= 0.7; };
  let dateCol = col((c, k) => DATE_HEAD.test(c) && dated(k));
  if (dateCol < 0) dateCol = col((_, k) => dated(k));
  const moneyCols = t.columns.map((_, k) => k).filter(k => {
    if (NOT_MONEY.test(t.columns[k]) || k === dateCol) return false;
    const v = t.rows.map(r => r[k]).filter(Boolean);
    const num = v.filter(x => moneyOf(x) !== null).length;
    return v.length > 0 && num / v.length >= 0.8 && (MONEY_HEAD.test(t.columns[k]) || v.some(x => /[$€£¥]|[.,]\d{2}$/.test(x)));
  });
  if ((q.from || q.to) && dateCol < 0) throw new Error("this file has no column of dates to narrow by; leave out from and to, or narrow by words");
  const hits = t.rows.filter(r => {
    if (words.length && !words.every(w => r.join(" ").toLowerCase().includes(w))) return false;
    if (dateCol >= 0 && (q.from || q.to)) { const d = dayOf(r[dateCol] ?? ""); if (!d || (q.from && d < q.from) || (q.to && d > q.to)) return false; }
    return true;
  });
  const totals = Object.fromEntries(moneyCols.map(k => [t.columns[k], Math.round(hits.reduce((s, r) => s + (moneyOf(r[k] ?? "") ?? 0), 0) * 100) / 100]));
  return {
    columns: t.columns, matched: hits.length, of: t.rows.length,
    rows: hits.slice(0, limit).map(r => Object.fromEntries(t.columns.map((c, k) => [c, masked(r[k] ?? "", c)]).filter(([, v]) => v !== ""))),
    ...(dateCol >= 0 ? { date_column: t.columns[dateCol] } : {}),
    ...(moneyCols.length ? { totals } : {}),
  };
}

export function queryEvents(all: CalEvent[], q: Query) {
  const words = (q.words ?? []).map(w => w.toLowerCase()).filter(Boolean), limit = Math.min(Math.max(1, q.limit ?? 50), 200);
  const hits = all.filter(e => !words.length || words.every(w => `${e.title} ${e.where ?? ""} ${e.note ?? ""}`.toLowerCase().includes(w)));
  return { matched: hits.length, events: hits.slice(0, limit) };
}
