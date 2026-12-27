import { DAY, of } from './dates.js';
import { weekend } from './regions.js';
/**
 * A few days of leave, turned into long breaks. In every country people work this out each winter: which days to take around the
 * public holidays so that four become ten. It is exact, takes about a millisecond, and needs no model.
 */
const HAVE = new Set('US CA MX BR AR CO GB IE FR DE AT CH IT ES NL BE PL RO RU SE NO DK TR IL SA AE ZA IN BD TH VN ID MY SG PH AU JP KR CN TW HK'.split(' ')), got = new Map();
export const hasLeave = region => HAVE.has(region);
export async function loadLeave(region) { if (!hasLeave(region)) return null; if (!got.has(region)) got.set(region, (await import(`./leave/${region.toLowerCase()}.js`)).default); return got.get(region); }
const iso = t => new Date(t).toISOString().slice(0, 10), at = (s, y) => { const p = s.split('-').map(Number); return p.length === 3 ? of(...p) : of(y, ...p); };
/** The state or canton to begin with: the one the clock says, or the one most people live in. */
export const partOf = (book, tz) => book.near?.[tz] ?? book.first ?? '';
/** The public holidays there: { t, name, on }. `part` is a state or a canton. A day that is off to begin with is one that only some employers give. */
export function holidays(book, { part = '', lang = 'en', flip = [] } = {}) {
  const [, add = [], drop = []] = book.subs?.[part] ?? [], two = String(lang).split('-')[0], gone = new Set(drop), say = n => n[two] ?? n.en ?? Object.values(n)[0], seen = new Map();
  for (const [d, n, on] of [...book.days, ...add]) if (!gone.has(d) || add.some(a => a[0] === d)) { const t = at(d, book.y); seen.set(t, { t, name: two in n || !(n.en) ? n[two] ?? Object.values(n)[0] : Object.values(n)[0] === n[two] ? n[two] : say(n), on: (on !== 0) !== flip.includes(iso(t)) }); }
  return [...seen.values()].sort((a, b) => a.t - b.t);
}
/** Two weeks in one go, where that is the custom: a public holiday in them comes first, then the weeks most people there go away in. */
const WARM = { IT: [8, 9], ES: [8, 2], FR: [8, 2], default: [7, 19] };
/**
 * The best use of `n` days. Only breaks with a public holiday in them count, so it never tells you to take an ordinary week in
 * February. What is left over stays yours. `long` keeps two weeks for the summer first.
 * @returns { breaks: [{ from, to, days, take, names }], take, off, left }
 */
export function best(book, { region, n, part = '', lang, flip, long = false, from = -Infinity }) {
  const y = book.y, off = new Set(weekend(region)), work = new Set((book.work ?? []).map(s => at(s, y))), list = holidays(book, { part, lang, flip }), free = new Map(list.filter(h => h.on).map(h => [h.t, h.name])), a = of(y - 1, 12, 26), z = of(y + 1, 1, 4), rest = t => free.has(t) || off.has(new Date(t).getUTCDay()) && !work.has(t), mine = t => t >= of(y, 1, 1) && t < of(y + 1, 1, 1) && t >= from;
  const taken = new Set(); let left = Math.max(0, Math.min(60, Math.floor(n)));
  if (long && left >= 15) {
    const mid = of(y, ...(WARM[region] ?? WARM.default)); let win = null;
    for (let t = of(y, 6, 14); t < of(y, 9, 6); t += DAY) { if (rest(t) || t < from || !rest(t - DAY)) continue; const pick = []; for (let e = t; e < t + 12 * DAY; e += DAY) if (!rest(e)) pick.push(e); let b = t, f = t + 11 * DAY; while (rest(b - DAY)) b -= DAY; while (rest(f + DAY)) f += DAY; if (pick.length < 8) continue; const worth = ((f - b) / DAY + 1 - pick.length) * 10 - Math.abs(t - mid) / DAY / 7; if (!win || worth > win.worth) win = { worth, pick }; }
    if (win) { for (const t of win.pick) taken.add(t); left -= win.pick.length; }
  }
  /* blocks of days off, with the working days between them */ const blocks = []; for (let t = a; t <= z; t += DAY) if (rest(t) || taken.has(t)) { const b = blocks.at(-1); if (b && b.to === t - DAY) b.to = t; else blocks.push({ from: t, to: t }); }
  const holy = b => { for (let t = b.from; t <= b.to; t += DAY) if (free.has(t)) return true; return false; }, N = left, K = blocks.length, cost = blocks.slice(0, -1).map((b, i) => { const l = []; for (let t = b.to + DAY; t < blocks[i + 1].from; t += DAY) l.push(t); return l; }), H = blocks.map(holy), M = blocks.map(b => taken.size > 0 && [...taken].some(t => t >= b.from && t <= b.to));
  const score = Array.from({ length: K + 1 }, () => new Float64Array(N + 1)), how = Array.from({ length: K + 1 }, () => new Int16Array(N + 1).fill(-1));
  for (let i = K - 1; i >= 0; i--) for (let c = 0; c <= N; c++) {
    score[i][c] = score[i + 1][c]; let pay = 0, any = H[i], sum = M[i];
    for (let j = i + 1; j < K; j++) { const g = cost[j - 1]; if (!g.every(mine)) break; pay += g.length; if (pay > c) break; any ||= H[j]; sum ||= M[j]; if (!any || sum) continue; const days = (blocks[j].to - blocks[i].from) / DAY + 1; if (days < 4 || days > 23) continue; const v = days - pay * 1.05 + score[j + 1][c - pay]; if (v > score[i][c] + 1e-9) { score[i][c] = v; how[i][c] = j; } }
  }
  const out = []; for (let i = 0, c = N; i < K;) { const j = how[i][c]; if (j < 0) { i++; continue; } const l = cost.slice(i, j).flat(); for (const t of l) taken.add(t); out.push([blocks[i].from, blocks[j].to]); c -= l.length; i = j + 1; }
  if (M.some(Boolean)) { const b = blocks[M.indexOf(true)]; out.push([b.from, b.to]); out.sort((p, q) => p[0] - q[0]); }
  const breaks = out.map(([b, e]) => { const take = [], names = []; for (let t = b; t <= e; t += DAY) { if (taken.has(t)) take.push(t); if (free.has(t) && !names.includes(free.get(t))) names.push(free.get(t)); } return { from: b, to: e, days: (e - b) / DAY + 1, take, names }; });
  const all = breaks.flatMap(b => b.take); return { breaks, take: all, off: breaks.reduce((s, b) => s + b.days, 0), left: Math.floor(n) - all.length };
}
/** The breaks as a calendar file, for any calendar there is. */
export function calendar(breaks, { title = 'Leave', stamp = Date.now(), site = '' } = {}) {
  const d = t => iso(t).replaceAll('-', ''), clean = s => String(s).replace(/([\\,;])/g, '\\$1').replace(/\n/g, '\\n');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Meg//Leave//EN', 'CALSCALE:GREGORIAN', ...breaks.flatMap(b => ['BEGIN:VEVENT', `UID:leave-${d(b.from)}-${d(b.to)}@meg`, `DTSTAMP:${new Date(stamp).toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${d(b.from)}`, `DTEND;VALUE=DATE:${d(b.to + DAY)}`, `SUMMARY:${clean(title)}`, ...(b.names.length ? [`DESCRIPTION:${clean(b.names.join(', '))}`] : []), 'TRANSP:TRANSPARENT', ...(site ? [`URL:${site}`] : []), 'END:VEVENT']), 'END:VCALENDAR', ''].join('\r\n');
}
