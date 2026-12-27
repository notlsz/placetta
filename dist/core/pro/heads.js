import { table } from '../finance.js';
/** Finds out which column is which, by its heading and by what stands under it, in the languages people keep their lists in. */
export const rowsIn = x => Array.isArray(x) ? x.map(r => Array.isArray(r) ? r.map(c => c ?? '') : Object.values(r)) : table(String(x ?? ''));
/**
 * @param want { name: [what the heading looks like, what a value looks like (or null)] }
 * @returns { head, body, at: { name: column }, first } the row with the headings, everything under it, and where each thing stands
 */
export function heads(rows, want) {
  const keys = Object.keys(want); let best = null; for (let i = 0; i < Math.min(12, rows.length); i++) { const at = {}, used = new Set(); for (const k of keys) { const [re] = want[k]; let hit = -1, len = 1e9; rows[i].forEach((c, j) => { const s = String(c ?? '').trim(); if (used.has(j) || !s || s.length > 60) return; if (re.test(s) && s.length < len) { hit = j; len = s.length; } }); if (hit >= 0) { at[k] = hit; used.add(hit); } } const n = Object.keys(at).length; if (!best || n > best.n) best = { n, i, at }; }
  if (!best?.n) return null; const body = rows.slice(best.i + 1).filter(r => r.some(c => c !== '' && c != null)); for (const k of Object.keys(best.at)) { const fits = want[k][1]; if (!fits) continue; const l = body.slice(0, 200).map(r => r[best.at[k]]).filter(c => c !== '' && c != null); if (l.length > 2 && l.filter(c => fits(c)).length < l.length * .5) delete best.at[k]; }
  return { head: rows[best.i], body, at: best.at, first: best.i + 1 };
}
export const near = (l, x) => { let a = 0, b = l.length; while (a < b) { const m = a + b >> 1; l[m] < x ? a = m + 1 : b = m; } return a; }, median = l => { if (!l.length) return null; const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }, mean = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : null;
/** An amount as a number, whichever way it was typed. */
export function amount(v) { if (typeof v === 'number') return v; const s = String(v ?? '').replace(/[\s\u00a0\u202f']/g, ''); if (!/\d/.test(s)) return null; const neg = /^\(.*\)$|^[-–−]|[-–−]$|H$|Cr$/i.test(s); let n = s.replace(/[^\d.,]/g, ''); const p = Math.max(n.lastIndexOf('.'), n.lastIndexOf(',')); if (p >= 0) { const c = n[p], many = n.split(c).length > 2, both = n.includes('.') && n.includes(','); n = many || !both && n.length - p === 4 && n.length < 9 && p < 4 ? n.replace(/[.,]/g, '') : `${n.slice(0, p).replace(/[.,]/g, '')}.${n.slice(p + 1)}`; } const x = +n; return Number.isFinite(x) ? neg ? -x : x : null; }
const D = [[/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/, (y, m, d) => [y, m, d]], [/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})/, (d, m, y) => [y, m, d]], [/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/, null]];
/** Days since 1970 and the hour, if there is one. `us` when the month comes first. */
export function moment(v, us = false) { const s = String(v ?? '').trim(); if (!s) return null; for (const [re, f] of D) { const m = re.exec(s); if (!m) continue; let [y, mo, d] = (f ? f(m[1], m[2], m[3]) : us ? [m[3], m[1], m[2]] : [m[3], m[2], m[1]]).map(Number); if (mo > 12 && d <= 12) [mo, d] = [d, mo]; if (y < 100) y += 2000; const t = Date.UTC(y, mo - 1, d) / 864e5, h = /[ T](\d{1,2}):(\d{2})\s*([ap]m)?/i.exec(s); return Number.isFinite(t) && mo > 0 && mo < 13 && d > 0 && d < 32 ? { day: t, hour: h ? (+h[1] % (h[3] ? 12 : 24)) + (/pm/i.test(h[3] ?? '') ? 12 : 0) + h[2] / 60 : null } : null; } return null; }
export const iso = day => new Date(day * 864e5).toISOString().slice(0, 10);
