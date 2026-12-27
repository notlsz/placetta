import { clip } from './util.js';

/**
 * Every yes teaches her. Before anything goes out you see it, and what you do then is the best lesson there is: you send it as
 * it stands, you change it first, or you say no.
 *
 * From the changes she works out habits: how you begin, how you sign off, a sentence you always take out, a word you always
 * replace, marks you never use, how short you like it. Each habit has to prove itself on everything you have sent so far: it
 * counts for a message when it brings her words closer to yours, and against it when it takes them further away. It stays only
 * while it is right at least twice and four times as often as it is wrong. So a habit you give up is gone after a few messages.
 *
 * What a program can do itself, it does, before you ever see the draft, at no cost. One word for another it changes only when
 * that was right four times and never wrong, because the same correction twice may just be the same fact twice. Everything is
 * also told to the model in a line or two, for every kind of work, so that a letter learns from a chat message. All of it
 * stays on your computer.
 */
const flat = s => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim(), low = s => flat(s).toLowerCase();
const rows = t => String(t ?? '').replace(/\r/g, '').trim().split('\n');
/** Words, and signs one by one where a script has no spaces between words. */
const WORDS = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]|[\p{L}\p{M}\p{N}'’]+|[^\s\p{L}\p{M}\p{N}]/gu;
const cut = t => flat(t).match(WORDS) ?? [];
const END = /[,，、!！:：.。]$/u, FACE = /(?:\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*)/gu;

/** How far two texts are apart, in words: 0 is the same. */
export function apart(a, b) {
  const x = cut(a), y = cut(b); if (!x.length || !y.length) return Math.max(x.length, y.length); let row = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) { const now = [i]; for (let j = 1; j <= y.length; j++) now[j] = x[i - 1] === y[j - 1] ? row[j - 1] : 1 + Math.min(row[j - 1], row[j], now[j - 1]); row = now; } return row[y.length];
}
/** The first line, if it only says hello: short, and either closed by a comma or standing on its own. */
export function hello(text) { const l = rows(text), first = flat(l[0]); return l.length > 1 && first.length <= 60 && cut(first).length <= 9 && (/[,，、!！:：]$/u.test(first) || !l[1].trim()) && !/[?？]$/u.test(first) && !(/[.。…]$/u.test(first) && cut(first).length > 4) ? first : ''; }
/** The last lines, if they only sign off: after an empty line or a comma, short, and with your name or a comma in them. */
export function bye(text, name = '') {
  const l = rows(text); let i = l.length; while (i > 0 && l[i - 1].trim() && l.length - i < 3) i--; if (i <= 0 || l[i - 1]?.trim()) return ''; const t = l.slice(i).map(flat), all = t.join('\n'), mine = low(name).split(' ')[0];
  return all.length <= 70 && t.every(x => cut(x).length <= 7) && (mine && low(t.at(-1)).includes(mine) || t.length > 1 && /[,，]$/u.test(t[0]) || t.length === 1 && cut(t[0]).length <= 4 && !END.test(t[0].replace(/[,，]$/u, ''))) ? all : '';
}
const body = (text, name) => { const l = rows(text), h = hello(text), b = bye(text, name); return l.slice(h ? 1 : 0, b ? l.length - b.split('\n').length : undefined).join('\n').trim(); };
const join = (h, m, b) => [h, m, b].filter(Boolean).join('\n\n');
/** "Dear Ms Rossi," and "Ciao Rossi," are the same line with another way to say it: the name is the part both have. */
function shapes(a, b) { const x = cut(a), y = cut(b); let best = [0, 0, 0]; for (let i = 0; i < x.length; i++) for (let j = 0; j < y.length; j++) { let n = 0; while (x[i + n] && x[i + n] === y[j + n] && /[\p{L}\p{N}]/u.test(x[i + n])) n++; if (n > best[0]) best = [n, i, j]; } if (!best[0]) return null; const name = x.slice(best[1], best[1] + best[0]), at = (s, i) => { const re = new RegExp(name.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*'), 'u'); return i >= 0 ? s.replace(re, '~') : s; }; return [at(a, 0), at(b, 0)]; }
/** The name in a greeting that is said in a way she has seen before. */
const named = (line, ways) => { for (const w of ways) { const [p, q] = w.split('~'); if (q != null && line.startsWith(p) && line.endsWith(q) && line.length > p.length + q.length) return line.slice(p.length, line.length - q.length).trim(); } return null; };
const pieces = t => rows(t).flatMap(l => l.split(/(?<=[.!?…])\s+|(?<=[。！？])/u)).map(flat).filter(Boolean);
/** What was put in place of what: runs of up to three words, in words of the text, not names and not numbers. */
function swaps(a, b) {
  const x = cut(a), y = cut(b), n = x.length, m = y.length, D = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = x[i] === y[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
  const out = []; let i = 0, j = 0; while (i < n || j < m) { if (i < n && j < m && x[i] === y[j]) { i++; j++; continue; } const p = [], q = []; while (i < n || j < m) { if (i < n && j < m && x[i] === y[j]) break; if (j >= m || i < n && D[i + 1][j] >= D[i][j + 1]) p.push(x[i++]); else q.push(y[j++]); } if (p.length && q.length && p.length <= 3 && q.length <= 3 && [...p, ...q].every(w => /^[\p{Ll}\p{Lo}'’]+$/u.test(w))) out.push([p.join(' '), q.join(' ')]); } return out;
}
const word = w => new RegExp(`(?<![\\p{L}\\p{N}])${w.split(' ').map(v => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+')}(?![\\p{L}\\p{N}])`, 'giu');
const big = (from, to) => /^\p{Lu}/u.test(from) ? to[0].toUpperCase() + to.slice(1) : to;

const DO = {
  hello: (t, r, name) => { const h = hello(t), who = h && named(h, [r.b, ...r.ways]); return !h || who == null && r.b.includes('~') ? t : join(r.b.replace('~', who ?? ''), body(t, name), bye(t, name)); },
  bye: (t, r, name) => join(hello(t), body(t, name), r.b),
  drop: (t, r, name) => { const m = body(t, name); if (!pieces(m).some(p => low(p) === r.a)) return t; const kept = m.split('\n').map(l => l.split(/(?<=[.!?…])(\s+)|(?<=[。！？])/u).filter(Boolean)).map(ps => ps.filter((p, i) => low(p) !== r.a && !(!p.trim() && low(ps[i - 1]) === r.a)).join('').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim(); return kept ? join(hello(t), kept, bye(t, name)) : t; },
  swap: (t, r) => t.replace(word(r.a), m => big(m, r.b)),
  mark: (t, r) => r.a === '!' ? t.replace(/!+(?=\?)/g, '').replace(/[!]+/g, '.').replace(/！+/g, '。') : r.a === '—' ? t.replace(/\s*—\s*/g, ', ') : t.replace(FACE, '').replace(/[ \t]+([.,!?])/g, '$1').replace(/[ \t]{2,}/g, ' ').replace(/[ \t]+$/gm, ''),
};
const HAS = { '!': /[!！]/, '—': /—/, face: /\p{Extended_Pictographic}/u };
const most = l => { const n = new Map(); for (const x of l) n.set(x, (n.get(x) ?? 0) + 1); return [...n].sort((a, b) => b[1] - a[1]); };

/**
 * The habits in what you have sent.
 * @param pairs [{ was, now, where, to }] her words and yours, oldest first. `where` is mail or chat: people greet differently there
 * @param not habits you told her to forget
 */
export function habits(pairs, { name = '', not = [] } = {}) {
  const seen = pairs.filter(p => p.was && p.now).slice(-60), out = [], changed = seen.filter(p => flat(p.was) !== flat(p.now));
  if (changed.length < 2) return out;
  for (const where of ['mail', 'chat']) {
    const mine = seen.filter(p => (p.where ?? 'mail') === where), ways = new Set(), ends = []; for (const p of mine) { const a = hello(p.was), b = hello(p.now), s = a && b && shapes(a, b); if (s) { ways.add(s[0]); ways.add(s[1]); ends.push(s[1]); } else if (a && !b && body(p.was, name).slice(0, 12) === body(p.now, name).slice(0, 12)) ends.push(''); }
    for (const [b, n] of most(ends).slice(0, 2)) if (n > 1) out.push({ kind: 'hello', where, b, ways: [...ways].filter(w => w.includes('~')).slice(0, 12) });
    for (const [b, n] of most(mine.map(p => bye(p.now, name) || (bye(p.was, name) ? '' : null)).filter(b => b != null)).slice(0, 2)) if (n > 1) out.push({ kind: 'bye', where, b });
  }
  const gone = [], put = []; for (const p of changed) { const now = pieces(body(p.now, name)), l = now.map(low); const was = pieces(body(p.was, name)).map(low), out = [...new Set(was)].filter(s => cut(s).length > 2 && !l.includes(s) && !now.some(q => apart(s, low(q)) < cut(s).length * .5)), came = l.filter(s => !was.includes(s) && !was.some(q => !out.includes(q) && apart(s, q) < cut(q).length * .5)).length; if (came < out.length) gone.push(...out); for (const s of new Set(swaps(body(p.was, name), body(p.now, name)).map(q => q.join('\u0001')))) put.push(s); }
  for (const [a, n] of most(gone)) if (n > 1) out.push({ kind: 'drop', a, as: changed.flatMap(p => pieces(p.was)).find(s => low(s) === a) }); for (const [s, n] of most(put)) if (n > 1) { const [a, b] = s.split('\u0001'); out.push({ kind: 'swap', a, b }); }
  for (const a of ['!', '—', 'face']) if (changed.filter(p => HAS[a].test(p.was) && !HAS[a].test(p.now)).length > 1) out.push({ kind: 'mark', a });
  const kept = out.map(r => ({ ...r, id: [r.kind, r.where, r.a, r.b].filter(x => x != null).join(':').toLowerCase(), ...proof(r, seen, name) })).filter(r => r.right > 1 && r.right >= 4 * r.wrong && !not.includes(r.id));
  const one = new Set(), best = kept.sort((a, b) => b.right - b.wrong - (a.right - a.wrong)).filter(r => { const k = ['hello', 'bye'].includes(r.kind) ? `${r.kind}${r.where}` : r.id; return !one.has(k) && one.add(k); }).slice(0, 16);
  // How long: only from what is left after the habits above, so that a sentence always taken out does not count twice.
  const len = changed.slice(-8).map(p => cut(p.now).length / Math.max(1, cut(tidy(p.was, best, { where: p.where, name }).text).length)).sort((a, b) => a - b), mid = len[len.length >> 1]; if (len.length > 2 && (mid <= .8 || mid >= 1.3) && !not.includes(`long:${mid < 1 ? 'less' : 'more'}`)) best.push({ kind: 'long', id: `long:${mid < 1 ? 'less' : 'more'}`, share: Math.round(mid * 20) / 20, right: len.length, wrong: 0 });
  return best;
}
/** Does it bring her words closer to what you really sent? Counted over everything you have sent. */
function proof(r, seen, name) { let right = 0, wrong = 0; for (const p of seen) { if (r.where && (p.where ?? 'mail') !== r.where) continue; const next = DO[r.kind](p.was, r, name); if (flat(next) === flat(p.was)) { if (r.kind === 'bye' && bye(p.was, name) && bye(p.now, name) === r.b) right++; continue; } const was = apart(p.was, p.now), now = apart(next, p.now); if (now < was) right++; else if (now > was) wrong++; } return { right, wrong }; }

/**
 * Her draft, the way you would have changed it anyway.
 * @param o.last what you sent to the same person before, newest last: how you greeted them and signed off comes first
 */
export function tidy(text, rules, { where = 'mail', name = '', last = [] } = {}) {
  let t = String(text ?? '').replace(/\r/g, '').trim(); const used = [], from = t, go = r => { const n = DO[r.kind]?.(t, r, name); if (n && flat(n) !== flat(t)) { t = n; used.push(r.id); } };
  for (const r of rules) if (['drop', 'mark'].includes(r.kind) || r.kind === 'swap' && r.right > 3 && !r.wrong) go(r);
  const again = last.filter(p => (p.where ?? 'mail') === where).at(-1), h = again && hello(again.now), b = again && bye(again.now, name), any = again && flat(again.now) !== flat(again.was);
  if (any && hello(t) && h && h !== hello(t)) { t = join(h, body(t, name), bye(t, name)); used.push('hello:them'); } else rules.filter(r => r.kind === 'hello' && r.where === where).forEach(go);
  if (any && b && bye(t, name) && b !== bye(t, name)) { t = join(hello(t), body(t, name), b); used.push('bye:them'); } else rules.filter(r => r.kind === 'bye' && r.where === where).forEach(go);
  return used.length ? { text: t, used } : { text: from, used };
}
/** The same habits in words, for the model. It decides where they fit, in a letter just as in a mail. */
export function say(rules, noes = []) {
  const l = rules.map(r => ({ hello: () => r.b ? `Begin ${r.where === 'chat' ? 'chat messages' : 'mails'} like this: "${r.b.replace('~', '(name)')}"` : `No greeting in ${r.where === 'chat' ? 'chat messages' : 'mails'}`, bye: () => r.b ? `Sign off ${r.where === 'chat' ? 'chat messages' : 'mails'} like this: "${r.b.replace(/\n/g, ' / ')}"` : `No sign-off in ${r.where === 'chat' ? 'chat messages' : 'mails'}`, drop: () => `Never write: "${clip(r.as ?? r.a, 120)}"`, swap: () => `Write "${r.b}", not "${r.a}"`, mark: () => `No ${{ '!': 'exclamation marks', '—': 'long dashes', face: 'emoji' }[r.a]}`, long: () => r.share < 1 ? `Write shorter: they cut your last ones to ${Math.round(r.share * 100)}%` : `Say a little more: they made your last ones ${Math.round(r.share * 100 - 100)}% longer` })[r.kind]?.()).filter(Boolean);
  return [...l, ...noes.slice(-4).map(n => `They said no to "${clip(n.what, 60)}" because: ${clip(n.note, 140)}`)];
}

const DAY = 864e5;
/** How often it was right the first time, week by week: yes to exactly what she had prepared, out of everything you answered. */
export function firsts(list, now, weeks = 8) {
  const w = Array.from({ length: weeks }, (_, i) => ({ from: now - (weeks - i) * 7 * DAY, to: now - (weeks - 1 - i) * 7 * DAY, n: 0, yes: 0 })); for (const v of list) { const k = w.find(x => v.at > x.from && v.at <= x.to); if (k) { k.n++; if (v.v === 'yes') k.yes++; } }
  const last = [...list].sort((a, b) => a.at - b.at).slice(-20); return { weeks: w, last: { n: last.length, yes: last.filter(v => v.v === 'yes').length }, all: { n: list.length, yes: list.filter(v => v.v === 'yes').length } };
}
