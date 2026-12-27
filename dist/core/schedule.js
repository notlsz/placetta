// Cron with real time zones, quiet hours and daylight saving. No dependencies.

const RANGE = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 7]];
const NAMES = [{}, {}, {}, Object.fromEntries('jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').map((m, i) => [m, i + 1])), Object.fromEntries('sun mon tue wed thu fri sat'.split(' ').map((m, i) => [m, i]))];

export function parseCron(expr) {
  const f = String(expr).trim().toLowerCase().split(/\s+/);
  if (f.length !== 5) throw new Error(`"${expr}" is not a schedule. Use five parts, like "0 8 * * 1-5".`);
  const sets = f.map((part, i) => {
    const [lo, hi] = RANGE[i], set = new Set();
    for (const bit of part.split(',')) {
      const m = bit.match(/^(\*|[a-z0-9]+)(?:-([a-z0-9]+))?(?:\/(\d+))?$/);
      const num = v => { const n = NAMES[i][v] ?? Number(v); if (!Number.isInteger(n) || n < lo || n > hi) throw new Error(`"${v}" does not fit in "${expr}".`); return n; };
      if (!m) throw new Error(`"${bit}" does not fit in "${expr}".`);
      const step = Number(m[3] ?? 1); if (!step) throw new Error(`"${bit}" never moves forward.`);
      const from = m[1] === '*' ? lo : num(m[1]), to = m[1] === '*' ? hi : m[2] ? num(m[2]) : m[3] ? hi : from;
      for (let n = from; n <= to; n += step) set.add(i === 4 ? n % 7 : n);
    }
    return set;
  });
  return { min: [...sets[0]].sort((a, b) => a - b), hour: [...sets[1]].sort((a, b) => a - b), dom: sets[2], mon: sets[3], dow: sets[4], anyDom: f[2] === '*', anyDow: f[4] === '*' };
}

/** One moment, not a rhythm: "in 20 minutes", "tomorrow at 9", "friday 15:30", "2026-12-24 09:00". Null when it is something else. */
export function onceAt(text, now, tz) {
  const s = String(text ?? '').trim().toLowerCase(); if (!s || /\b(every|each|daily|weekly|monthly|weekdays?|weekends?|[a-z]+days)\b/.test(s) && !/\b(today|tuesday|wednesday|thursday|friday|saturday|sunday|monday)\b/.test(s) || /\bevery\b/.test(s)) return null;
  const rel = /^(?:in\s+)?(\d+(?:\.\d+)?|an?|half an)\s*(minute|min|hour|hr|day|week)s?(?:\s+(?:from now|later))?$/.exec(s); if (rel) return now + (rel[1] === 'half an' ? .5 : /^an?$/.test(rel[1]) ? 1 : +rel[1]) * { m: 6e4, h: 36e5, d: 864e5, w: 6048e5 }[rel[2][0]];
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[t ]+(?:at\s+)?(\d{1,2}):(\d{2})(?::\d{2})?(?:\.\d+)?\s*(am|pm|z|[+-]\d{2}:?\d{2})?)?$/.exec(s); if (iso) { if (iso[6] && !/m$/.test(iso[6])) { const t = Date.parse(text.trim()); return Number.isFinite(t) ? t : null; } let h = +(iso[4] ?? 9); if (iso[6] === 'pm' && h < 12) h += 12; if (iso[6] === 'am' && h === 12) h = 0; return fromWall(+iso[1], +iso[2], +iso[3], h, +(iso[5] ?? 0), tz); }
  const t = /\b(\d{1,2})[:.](\d{2})\s*(am|pm)?\b/.exec(s) ?? /\b(\d{1,2})()\s*(am|pm)\b/.exec(s) ?? /\bat (\d{1,2})()()\b/.exec(s), word = /\bnoon\b/.test(s) ? 12 : /\bmidnight\b/.test(s) ? 0 : /\b(tonight|evening)\b/.test(s) ? 19 : /\bafternoon\b/.test(s) ? 14 : /\bmorning\b/.test(s) ? 9 : null, day = /\btomorrow\b/.test(s) ? 1 : /\b(today|tonight|this (morning|afternoon|evening))\b/.test(s) ? 0 : null, dow = 'sun mon tue wed thu fri sat'.split(' ').findIndex(d => new RegExp(`\\b${d}[a-z]*day\\b|\\b${d}\\b`).test(s));
  if (!t && word == null && day == null && dow < 0 || !t && word == null && dow < 0 && day === 0) return null; let h = t ? +t[1] : word ?? 9; const m = t ? +(t[2] || 0) : 0; if (h > 23 || m > 59) return null; if (t?.[3] === 'pm' && h < 12) h += 12; if (t?.[3] === 'am' && h === 12) h = 0; if (t && !t[3] && /\b(tonight|evening|afternoon)\b/.test(s) && h < 12) h += 12; const w = wall(now, tz); let add = day ?? (dow >= 0 ? (dow - w.dow + 7) % 7 : 0); if (day == null && fromWall(w.y, w.mo, w.d + add, h, m, tz) <= now) add += dow >= 0 ? 7 : 1; const at = fromWall(w.y, w.mo, w.d + add, h, m, tz); return at > now ? at : null;
}
/**
 * People and small models write times in words. "weekdays at 8:30", "every monday 9am", "every 2 hours", "daily 07:15",
 * "monthly on the 5th at noon": all become cron. Throws, like parseCron, when it cannot be sure. `work` is the working week:
 * Sunday to Thursday, 0-4, in Riyadh, Tel Aviv and Dhaka.
 */
export function cronOf(text, work = '1-5') {
  const s = String(text ?? '').trim().toLowerCase().replace(/[()"']/g, ''); try { parseCron(s); return s; } catch { /* words, then */ }
  const six = s.split(/\s+/); if (six.length === 6 && /^[\d*/,-]+$/.test(six[0]) && /^[\d*/,?-]+$/.test(six[1])) { const c = six.slice(1).join(' ').replace(/\?/g, '*'); try { parseCron(c); return c; } catch { /* not that either */ } }
  const every = /every (\d+)?\s*(minute|hour|min|hr)s?/.exec(s); if (every) { const n = Number(every[1] ?? 1); return /^m/.test(every[2]) ? `*/${n} * * * *` : `0 ${n === 1 ? '*' : `*/${n}`} * * *`; }
  const day = Object.entries(NAMES[4]).filter(([d]) => new RegExp(`\\b${d}(s|sday|day|nesday|rsday|urday|sdays|days|nesdays|rsdays|urdays)?\\b`).test(s)).map(([, n]) => n), bare = s.replace(/\b(on the )?\d{1,2}(st|nd|rd|th)\b/, ' '), t = /\b(\d{1,2})[:.](\d{2})\s*(am|pm)?\b/.exec(bare) ?? /\b(\d{1,2})()\s*(am|pm)\b/.exec(bare) ?? /\bat (\d{1,2})()()\b/.exec(bare), word = /noon/.test(s) ? [12, 0] : /midnight/.test(s) ? [0, 0] : null;
  if (!t && !word) throw new Error(`"${text}" is not a schedule. Use five parts, like "0 8 * * 1-5", or words, like "weekdays at 8:30".`); let h = word ? word[0] : +t[1]; const m = word ? 0 : +(t[2] || 0); if (t?.[3] === 'pm' && h < 12) h += 12; if (t?.[3] === 'am' && h === 12) h = 0;
  const dom = /\b(\d{1,2})(st|nd|rd|th)\b/.exec(s)?.[1], dow = /\b(week ?days?|working days?|business days?|mon(day)?\s*(-|to|through)\s*fri(day)?)\b/.test(s) ? (/\bmon/.test(s) ? '1-5' : work) : /week-?ends?/.test(s) ? (work === '0-4' ? '5,6' : '0,6') : day.length ? [...new Set(day)].sort().join(',') : '*', c = `${m} ${h} ${dom ?? '*'} * ${dom ? '*' : dow}`; parseCron(c); return c;
}

const fmt = new Map();
/** The wall clock in a time zone, as plain numbers. */
export function wall(t, tz) {
  let f = fmt.get(tz); if (!f) fmt.set(tz, f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
  const p = Object.fromEntries(f.formatToParts(t).map(x => [x.type, Number(x.value)]));
  return { y: p.year, mo: p.month, d: p.day, h: p.hour, mi: p.minute, s: p.second, dow: new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay() };
}
/** Turns a wall clock time back into a real moment. Times skipped by daylight saving slide forward. */
export function fromWall(y, mo, d, h, mi, tz) {
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const off = t => { const w = wall(t, tz); return Date.UTC(w.y, w.mo - 1, w.d, w.h, w.mi, w.s) - Math.floor(t / 1000) * 1000; };
  const a = guess - off(guess), b = guess - off(a);
  const w = wall(b, tz);
  return w.h === h && w.mi === mi ? b : Math.max(a, b);
}

/** The next time a schedule fires after `after`. */
export function nextRun(expr, tz = 'UTC', after = Date.now()) {
  const c = parseCron(expr), w = wall(after, tz);
  for (let i = 0; i < 1500; i++) {
    const day = new Date(Date.UTC(w.y, w.mo - 1, w.d + i));
    const y = day.getUTCFullYear(), mo = day.getUTCMonth() + 1, d = day.getUTCDate(), dow = day.getUTCDay();
    if (!c.mon.has(mo)) continue;
    const dom = c.dom.has(d), dw = c.dow.has(dow);
    if (!(c.anyDom && c.anyDow ? true : c.anyDom ? dw : c.anyDow ? dom : dom || dw)) continue;
    for (const h of c.hour) { if (i === 0 && h < w.h) continue; for (const m of c.min) { const t = fromWall(y, mo, d, h, m, tz); if (t > after) return t; } }
  }
  return null;
}

const mins = s => { const [h, m] = String(s).split(':').map(Number); return h * 60 + (m || 0); };
/** True when the person has asked not to be disturbed. Handles nights that cross midnight. */
export function isQuiet(t, tz, spans = [], offDays = []) {
  const w = wall(t, tz), now = w.h * 60 + w.mi;
  if (offDays.includes(w.dow)) return true;
  return spans.some(([a, b]) => { const x = mins(a), y = mins(b); return x <= y ? now >= x && now < y : now >= x || now < y; });
}
export function quietEnds(t, tz, spans, offDays) { for (let i = 0; i < 7 * 96; i++) { t += 15 * 60e3; if (!isQuiet(t, tz, spans, offDays)) return Math.floor(t / 60e3) * 60e3; } return t; }

/** Says a schedule in words, in the reader's language, using the platform's own date names. */
export function sayWhen(when, lang = 'en', words = {}) {
  if (when.kind === 'once') return new Intl.DateTimeFormat(lang, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: words.tz }).format(when.at);
  if (when.kind !== 'cron') return words[when.kind] ?? when.kind;
  let c; try { c = parseCron(when.cron); } catch { return when.cron; }
  const clock = (h, m) => new Intl.DateTimeFormat(lang, { timeStyle: 'short', timeZone: 'UTC' }).format(Date.UTC(2027, 0, 1, h, m));
  const list = a => { try { return new Intl.ListFormat(lang, { type: 'conjunction' }).format(a); } catch { return a.join(', '); } };
  const dayName = (d, weekday = 'long') => new Intl.DateTimeFormat(lang, { weekday, timeZone: 'UTC' }).format(Date.UTC(2027, 0, 3 + d));
  const time = c.hour.length > 4 ? (words.hours ?? 'every {n} hours').replace('{n}', Math.max(1, Math.round(24 / c.hour.length))) : list(c.hour.flatMap(h => c.min.slice(0, 4).map(m => clock(h, m))));
  const dow = [...c.dow].sort(), wk = words.work === '0-4' ? '0,1,2,3,4' : '1,2,3,4,5', from = dow.find(d => !c.dow.has((d + 6) % 7)), row = dow.length > 2 && dow.length < 7 && dow.every((_, i) => c.dow.has((from + i) % 7)), to = { ja: '～', zh: '至', ko: '~' }[lang.slice(0, 2)] ?? '–';
  const days = !c.anyDom ? (words.monthly ?? 'day {n} each month').replace('{n}', list([...c.dom].map(String))) : c.anyDow || c.dow.size === 7 ? (words.daily ?? 'Every day') : dow.join() === wk ? (words.weekdays ?? 'Weekdays') : row ? `${dayName(from, 'short')}${to}${dayName((from + dow.length - 1) % 7, 'short')}`.replace(/\./g, '') : list(dow.map(d => dayName(d)));
  return `${days}${words.sep ?? ', '}${time}`;
}
