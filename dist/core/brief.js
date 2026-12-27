import { dayKey } from './util.js';

/**
 * The morning brief rests on facts that are gathered here, not on what a model happens to notice.
 * The model decides what matters and how to say it. It cannot leave out a bill that is due, and it cannot make up work.
 */
const DAY = 864e5;
/** Words that could be about anything. Made-up lines are mostly built from them. */
const EMPTY = new Set('about action after again ahead also and any are ask before big book booking but calendar call can check complete confirm could daily date dates day deal did draft due email emails evening events every find finish first follow for from get given going good handle has have help her him his identify important inbox into item items its keep later let list look mail make manage may meeting meetings message messages might morning need needed needs new next not note notes now off one ongoing open organize our out over pay pending personal plan planned planning plans prep prepare prioritize priorities project quick quickly read ready remember reminder reply request respond review schedule scheduled see send sensitive set shopping some soon still such sure take task tasks team that the their them then there these they thing things this time today together tomorrow tonight two under update updates upcoming urgent use was week weekend well what when where which who will with work worth would yes yet you your monday tuesday wednesday thursday friday saturday sunday january february march april june july august september october november december jan feb mar apr jun jul aug sep oct nov dec'.split(' '));
const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]+/g;
/** The words in a line that say what it is about. Scripts without spaces are read two characters at a time. */
export const bits = s => { const t = String(s ?? '').toLowerCase().normalize('NFKC'), pairs = (t.match(CJK) ?? []).flatMap(r => r.length < 2 ? [] : [...r].slice(0, -1).map((_, i) => [...r].slice(i, i + 2).join(''))); return [...(t.replace(CJK, ' ').match(/[\p{L}\p{N}]{3,}/gu) ?? []).filter(w => !EMPTY.has(w)), ...pairs]; };
const same = (a, b) => { const x = new Set(bits(a)), y = new Set(bits(b)); return x.size > 0 && y.size > 0 && [...x].filter(w => y.has(w)).length / Math.min(x.size, y.size) >= .5; };

/** The words in a longer text that a line rests on: the paragraph it matches best, or the sentences around the match if that is long. */
function quoteFor(line, text) {
  const want = new Set(bits(line)), hits = s => bits(s).filter((w, i, a) => want.has(w) && a.indexOf(w) === i).length, best = l => l.map(s => s.trim()).filter(s => s.length > 5).map(s => [hits(s), s]).sort((a, b) => b[0] - a[0] || b[1].length - a[1].length)[0] ?? [0, ''];
  const [hit, p] = best(String(text).split('\n')); if (p.length <= 220) return { hit, quote: p }; const parts = p.split(/(?<=[.!?。！？])\s*/), at = parts.indexOf(best(parts)[1]); let q = parts[Math.max(0, at)] ?? p; for (let k = at + 1; k < parts.length && q.length + parts[k].length < 200; k++) q += ` ${parts[k]}`; return { hit, quote: q.length > 220 ? `${q.slice(0, 218)}…` : q };
}
/** Where a line in the brief came from: the task, the note, the calendar entry or the message it rests on, with its words. */
export function whence(line, sources) { let best = null, top = 0; for (const s of sources) { const { hit, quote } = quoteFor(line, s.text); if (hit > top) { top = hit; best = { k: s.k, ...(s.id ? { id: s.id } : {}), ...(s.name ? { name: s.name } : {}), quote }; } } return best; }
/** Waved away once: not again for two weeks. Twice or more: not again. Something due or waiting for a yes always stays. */
export function unwanted(title, away, now) { const like = away.filter(a => same(a.title, title)); return like.length > 1 || like.some(a => now - a.at < 14 * DAY); }

/** Does something they once told us talk about today, by its weekday or its date? */
function aboutToday(text, names) { const s = text.toLowerCase(); return names.some(n => { const i = s.indexOf(n); return i >= 0 && !/\d/.test(s[i + n.length] ?? ''); }); }

/** "Dinner with Sam at 7pm" happens at a time. "No meetings before 10am" does not. */
const LIMIT = /\b(before|after|until|till|by|between|earlier|later|never|always|vor|nach|bis|nie|avant|après|jusqu|jamais|prima|dopo|mai|antes|después|nunca|depois)\b|以前|以後|以降|之前|之后|之後|まで|前に|전에|후에|이전|이후/i;
function clockIn(s) {
  if (LIMIT.test(s)) return null; const a = /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i.exec(s), b = /\b(\d{1,2})[:h](\d{2})\b/.exec(s), c = /(下午|晚上|午後|夜|오후|저녁)?\s*(\d{1,2})[時时点點시](?:\s*(\d{1,2})|(半|반))?/.exec(s); let h, m;
  if (a) { h = +a[1] % 12 + (/pm/i.test(a[3]) ? 12 : 0); m = +(a[2] ?? 0); } else if (b) { h = +b[1]; m = +b[2]; } else if (c) { h = +c[2] + (c[1] && +c[2] < 12 ? 12 : 0); m = c[4] ? 30 : +(c[3] ?? 0); } else return null; return h < 24 && m < 60 ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` : null;
}
export async function gather(e) {
  const t = e.now(), { tz, lang } = e.me, S = e.store, today = dayKey(t, tz), late = dayKey(t + 2 * DAY, tz), fmt = (l, o) => new Intl.DateTimeFormat(l, { timeZone: tz, ...o }).format(t), must = [], add = m => { if (!must.some(x => same(x.title, m.title))) must.push(m); };
  const tasks = S.list('tasks', x => x.state !== 'done'), names = [...new Set([lang, 'en'].flatMap(l => [fmt(l, { weekday: 'long' }), fmt(l, { month: 'long', day: 'numeric' }), fmt(l, { month: 'short', day: 'numeric' })]).concat(today).map(n => n.toLowerCase()))];
  for (const x of tasks.filter(x => x.due && x.due <= late && x.state !== 'ready').sort((a, b) => a.due < b.due ? -1 : 1)) add({ title: x.title, due: x.due, task: x.id });
  for (const a of S.list('approvals', a => a.state === 'waiting')) must.push({ title: a.title, ref: a.id });
  for (const x of tasks.filter(x => x.state === 'needs')) add({ title: x.title, why: x.need || undefined, task: x.id });
  const at = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }), later = S.list('routines', r => r.on && r.when?.kind === 'once' && r.when.at >= t && dayKey(r.when.at, tz) === today).sort((a, b) => a.when.at - b.when.at).map(r => ({ time: at.format(r.when.at), title: r.title }));
  const told = S.list('memory', m => m.state === 'kept' && aboutToday(m.text, names)).slice(0, 8).map(m => m.text), happens = told.map(s => ({ time: clockIn(s), title: s.replace(/[.。]$/, '') })).filter(x => x.time), done = S.list('tasks', x => ['ready', 'done'].includes(x.state) && t - x.at < DAY).map(x => x.title);
  let calendar = ''; try { calendar = await e.env.links?.today?.() ?? ''; } catch { /* the brief goes on without it */ }
  const when = d => d < today ? `overdue since ${d}` : d === today ? 'today' : d === dayKey(t + DAY, tz) ? 'tomorrow' : d;
  const taste = S.get('settings', 'taste') ?? {}, away = taste.away ?? [], acted = taste.acted ?? [];
  const sources = [...must.map(m => ({ k: m.ref ? 'yes' : 'task', id: m.ref ?? m.task, text: `${m.title}. ${m.why ?? ''}` })), ...later.map(x => ({ k: 'routine', text: x.title })), ...S.list('memory', m => m.state === 'kept').map(m => ({ k: 'memory', id: m.id, text: m.text })), ...tasks.filter(x => !must.some(m => m.task === x.id)).map(x => ({ k: 'task', id: x.id, text: `${x.title}. ${x.detail ?? ''}` })), ...(calendar ? [{ k: 'calendar', text: calendar }] : [])];
  return { now: t, away, sources, today, soon: dayKey(t + DAY, tz), must, later: [...later, ...happens].sort((a, b) => a.time < b.time ? -1 : 1), done, calendar, date: fmt('en-GB', { dateStyle: 'full' }), known: [...must.map(m => `${m.title} ${m.why ?? ''}`), ...later.map(x => x.title), ...done, ...tasks.map(x => `${x.title} ${x.detail ?? ''}`), ...S.list('memory', m => m.state === 'kept').map(m => m.text), e.me.instructions ?? ''].join('\n'),
    lines: [must.some(m => m.ref) && `Waiting for their yes: ${must.filter(m => m.ref).map(m => m.title).join(' | ')}`, must.some(m => m.due) && `Due: ${must.filter(m => m.due).map(m => `${m.title} (${when(m.due)})`).join(' | ')}`, must.some(m => !m.ref && !m.due) && `Stuck until they answer: ${must.filter(m => !m.ref && !m.due).map(m => `${m.title}${m.why ? `, needs: ${m.why}` : ''}`).join(' | ')}`, later.length && `Reminders today: ${later.map(x => `${x.time} ${x.title}`).join(' | ')}`, told.length && `They once said this, and it may be about today: ${told.join(' | ')}`, done.length && `Finished since yesterday: ${done.join(' | ')}`, away.length && `They waved these away before, so leave out anything like them: ${[...new Set(away.map(a => a.title))].slice(-12).join(' | ')}`, acted.length && `They took these up right away, so things like them matter: ${[...new Set(acted.map(a => a.title))].slice(-12).join(' | ')}`].filter(Boolean) };
}
/** What the team is asked to write. */
export const askFor = (f, sources = []) => `Write today's brief with the brief tool, once. Today is ${f.date}.
${sources.length ? `First look in ${sources.join(' and ')} for what is new.\n` : ''}
${f.lines.length ? `Known for certain:\n${f.lines.join('\n')}` : 'There is nothing waiting, nothing due and nothing finished.'}

Under needs, put only what they must decide or do themselves, most urgent first, five at most, each with one next step you can do for them. Under today, put what happens today, with its time, and one useful line to be ready for it. Use only what is written here and what you found just now. Never add something to fill the list. If nothing needs them, leave needs empty and say so in the headline.`;

/**
 * Takes out what nobody ever mentioned, and puts back what must not be missed.
 *
 * With only our own facts to go on, a line that shares no word with them was made up. Once mail or a calendar has been
 * read that is no longer certain: a letter in Italian can become a line in English. Then only lines that say nothing go.
 */
export function ground(i, f, heard = '', read_ = []) {
  const tidy = s => typeof s === 'string' ? s.replace(/[\s,;(]*\bid:?\s+[a-z][a-z0-9]{8,}\)?/gi, '').trim() || undefined : s, known = new Set(bits([f.known, f.calendar, heard, ...f.must.map(m => m.title)].join('\n'))), read = !!(f.calendar || heard), real = (s, more = '') => read ? bits(s).length > 0 : bits(`${s} ${more}`).some(w => known.has(w)), list = (l, n) => (Array.isArray(l) ? l : []).map(x => typeof x === 'string' ? { title: x } : x).filter(x => x?.title).slice(0, n);
  const needs = list(i.needs, 12).filter(n => real(n.title, n.why)).filter(n => f.must.some(m => same(m.title, n.title)) || !unwanted(n.title, f.away ?? [], f.now ?? 0)).map(n => { const m = f.must.find(m => same(m.title, n.title)); return { ...n, title: tidy(n.title), why: m?.due && String(n.why ?? '').includes(m.due) ? undefined : tidy(n.why), ...(m ? { due: m.due, task: m.task, ref: m.ref } : {}) }; });
  for (const m of f.must) if (!needs.some(n => same(m.title, `${n.title} ${n.why ?? ''}`))) needs.push(m);
  const rank = n => n.due && n.due <= f.today ? 0 : n.due === f.soon || n.ref ? 1 : 2, ordered = needs.map((n, at) => [rank(n), at, n]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
  const today = list(i.today, 12).filter(x => bits(x.title).length > 0 && real(x.title, x.prep)); for (const x of f.later) if (!today.some(y => same(x.title, y.title)) && !needs.some(n => same(x.title, `${n.title} ${n.why ?? ''}`))) today.push(x);
  const sources = [...(f.sources ?? []), ...read_.map(r => ({ k: 'app', name: r.source, text: r.text }))], from = x => { const w = whence(`${x.title} ${x.why ?? x.prep ?? ''}`, sources); return w || read_.length ? { ...x, from: w ?? { k: 'app', name: [...new Set(read_.map(r => r.source))].join(', ') } } : x; };
  const done = list(i.done, 12).map(x => x.title).filter(x => real(x)); return { headline: String(i.headline ?? '').trim(), needs: ordered.slice(0, Math.max(5, f.must.length)).map(from), today: today.map(from).sort((a, b) => a.time && b.time ? String(a.time).padStart(5, '0') < String(b.time).padStart(5, '0') ? -1 : 1 : 0), done: done.length ? done : f.done.slice(0, 6) };
}
