import { clip, terms } from './util.js';
import { wayOut } from './close.js';

/**
 * By heart: a job that went well is kept as bare steps. Asked for again, with other names or numbers in it, it runs at
 * full speed with no model at all.
 *
 * It is careful about what it keeps. Words you said become blanks to fill in. Anything the model worked out from a page,
 * a date it calculated or a choice it made by reading is never repeated blindly: such a job is simply not learned.
 * While it runs, every step looks first, and the moment something is not where it was, the teammate takes over from there.
 */
const plain = s => String(s ?? '').normalize('NFKC').replace(/\s+/g, ' ').trim();
const flat = s => plain(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const HARMLESS = new Set(['look', 'recall', 'task', 'remember', 'find_tool', 'show']);
/** A day or a time that nobody said out loud was worked out for that day only. */
const TIMELY = /\b\d{1,4}[-/.]\d{1,2}(?:[-/.]\d{1,4})?\b|\b\d{1,2}:\d{2}\b|\b(?:mon|tues|wednes|thurs|fri|satur|sun)day\b|\b(?:today|tomorrow|tonight)\b/i;
const START = new Set(['goto', 'open']);

/**
 * Same thing on the screen as last time: the same kind and the same words. If there are several, the one in the same row or
 * under the same heading, and only then the same one in line. If there are more of them than last time and nothing tells
 * them apart, she takes none: a press on the wrong one is worse than no press.
 */
export const same = (items, s) => {
  const want = flat(s.name), hits = items.filter(i => i.role === s.role && flat(i.name) === want); if (!hits.length) return null;
  if (s.row?.length) { const n = hits.filter(i => s.row.every(v => has(i.in ?? '', v))); return n.length === 1 ? n[0] : null; }
  if (hits.length === 1 && !(s.of > 1)) return hits[0]; if (s.near) { const n = hits.filter(i => flat(i.in) === flat(s.near)); if (n.length === 1) return n[0]; }
  return s.of && hits.length !== s.of ? null : hits[s.nth ?? 0] ?? null;
};
/** The words that only this row has, among the rows with the same button. */
const onlyHere = (it, twins) => { const rest = twins.filter(t => t !== it && flat(t.in) !== flat(it.in)).map(t => new Set(flat(t.in).split(' '))); return rest.length ? [...new Set(flat(it.in).split(' '))].filter(w => w && !rest.some(r => r.has(w))).slice(0, 24) : []; };
/** What the act tool writes down about a step that worked. */
export function note(step, it, snap) {
  const { ref, x, y, to, ...s } = step; if (it) { const twins = snap.items.filter(i => i.role === it.role && flat(i.name) === flat(it.name)); return { ...s, name: it.name, role: it.role, nth: Math.max(0, twins.indexOf(it)), of: twins.length, ...(it.in ? { near: it.in } : {}), ...(twins.length > 1 ? { own: onlyHere(it, twins) } : {}) }; }
  return x != null || to != null && step.do === 'drag' ? { do: 'point' } : s;
}
/** Two signs can say a lot where words are not written in letters like these. */
const OTHER = /[^\p{Script=Latin}\p{N}\p{P}\p{S}\p{Z}\p{Script=Common}]/u;
export const lines = snap => [...new Set([...String(snap?.text ?? '').split('\n'), ...(snap?.items ?? []).filter(i => !i.edit).map(i => i.name)].map(plain).filter(x => x.length > (OTHER.test(x) ? 1 : 3) && x.length < 90))];

const holes = (text, vals) => { let out = plain(text); vals.forEach((v, i) => { out = out.replace(new RegExp(edge(v), 'giu'), () => `\u0001${i}\u0002`); }); return out; };
const WORD = '[\\p{Script=Latin}\\p{Script=Cyrillic}\\p{Script=Greek}\\p{Script=Arabic}\\p{N}]', wordy = c => new RegExp(WORD, 'u').test(c ?? '');
/** Whole words where a script has spaces, anything where it does not. */
const edge = v => `${wordy([...v][0]) ? `(?<!${WORD})` : ''}${esc(v)}${wordy([...v].at(-1)) ? `(?!${WORD})` : ''}`;
export const fill = (t, vals) => typeof t === 'string' ? t.replace(/\u0001(\d+)\u0002/g, (_, i) => vals[i] ?? '') : t;
const has = (text, v) => new RegExp(edge(v), 'iu').test(text);

/**
 * Turns one finished job into something that can be repeated, or says no.
 * @param job.said what the person asked, job.trail the steps that worked (`read` marks text it had seen on a page before
 *   typing it), job.heard everything read from outside, job.was and job.now the screen before and after the last step,
 *   job.final the answer that was given
 */
export function learn({ said, trail, tools, heard = '', was, now, final }) {
  const text = plain(said), no = why => ({ why }); if (!text || text.length > 400) return no('long');
  if (tools.some(t => t !== 'act' && !HARMLESS.has(t))) return no('tools');
  let steps = trail.filter(s => !['scroll', 'wait', 'hover', 'look', 'find', 'zoom'].includes(s.do)); if (!steps.length) return no('empty'); if (steps.some(s => ['point', 'drag', 'tab', 'back', 'forward', 'reload'].includes(s.do))) return no('moves');
  // A wrong turn before the last page was opened is not worth repeating, as long as it changed nothing.
  const from = steps.findLastIndex(s => START.has(s.do)); if (from > 0 && steps.slice(0, from).every(s => START.has(s.do) || s.do === 'click' && s.risk === 'read')) steps = steps.slice(from);
  if (steps.length > 40) return no('long');
  const typed = steps.flatMap(s => [s.text, ...(s.do === 'goto' ? inAddress(s.url) : [])].filter(Boolean)).map(plain), vals = [];
  for (const v of [...typed, ...steps.filter(s => s.do === 'click').map(s => plain(s.name)).filter(n => /\d|^\p{Lu}/u.test(n))].sort((a, b) => b.length - a.length)) if (v.length < 200 && has(text, v) && !vals.some(o => o.toLowerCase() === v.toLowerCase()) && !(text.length - v.length < 4)) vals.push(v);
  // The same button in every row: which row it was has to follow from what they said. If she chose it by reading, it is not repeated blindly.
  for (const s of steps) if (s.do === 'click' && s.own?.length) { const w = text.split(' '); let hit = ''; for (let n = Math.min(5, w.length); n && !hit; n--) for (let i = 0; i + n <= w.length && !hit; i++) { const p = w.slice(i, i + n).join(' ').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''), f = flat(p).split(' '); if (p.length > 1 && f.some(x => s.own.includes(x)) && has(s.near, p)) hit = p; } if (!hit) return no('choice'); if (!vals.some(o => o.toLowerCase() === hit.toLowerCase())) vals.push(hit); }
  // A clicked name only becomes a blank if it was really a name in what they said, not the first word of the sentence or the button itself.
  const blanks = vals.filter(v => typed.some(t => t.toLowerCase() === v.toLowerCase()) || /\d/.test(v) || text.indexOf(v) > 0).slice(0, 9);
  for (const s of steps) {
    if (s.do === 'type' || s.do === 'select') { const v = plain(s.text), left = holes(v, blanks); if (left.includes('\u0001') && left.replace(/\u0001\d+\u0002/g, '').trim().length < 3) continue; if (v && !has(text, v)) { if (TIMELY.test(v)) return no('dates'); if (s.read) return no('read'); } }
    if (s.do === 'click' && !blanks.some(v => has(s.name, v))) { const words = flat(s.name).split(' '), sayWords = new Set(flat(text).split(' ')); if ((words.length > 5 || /\d/.test(s.name)) && !words.some(w => w.length > 3 && sayWords.has(w))) return no('choice'); }
    if (s.do === 'open' && !s.text) return no('empty');
  }
  if (!START.has(steps[0].do)) steps = [{ do: 'here', url: place(was?.first ?? now?.url), app: steps[0].app ?? now?.app, ...(steps[0].on ? { on: steps[0].on } : {}) }, ...steps];
  const before = new Set(lines(was).map(flat)), news = lines(now).filter(l => !before.has(flat(l))), proof = news.filter(l => !/\d/.test(holes(l, blanks).replace(/\u0001\d+\u0002/g, ''))).slice(0, 6).map(l => holes(l, blanks));
  // An answer that repeats anything it had to read there is read again next time, with one short question to a model. Only a plain "done" is said again as it was.
  const answer = plain(final), changed = steps.some(s => s.do === 'type' || s.do === 'select' || s.do === 'press' || s.do === 'click' && s.risk !== 'read'), mine = new Set(terms([text, ...steps.map(s => `${s.name ?? ''} ${s.text ?? ''}`), ...news.filter(l => proof.includes(holes(l, blanks)))].join(' '))), page = new Set(terms(heard));
  const quote = changed && proof.length && answer && answer.length < 260 && !TIMELY.test(holes(answer, blanks)) && terms(holes(answer, blanks).replace(/\u0001\d+\u0002/g, ' ')).every(w => mine.has(w) || !page.has(w));
  return { ask: holes(text, blanks), n: blanks.length, eg: blanks, steps: steps.map(s => ({ do: s.do, ...(s.role ? { role: s.role, nth: s.nth || undefined, ...(s.of ? { of: s.of } : {}), ...(s.near && (s.of > 1 || s.risk !== 'read') ? { near: holes(s.near, blanks) } : {}) } : {}), ...Object.fromEntries(['name', 'text', 'url'].filter(k => s[k] != null).map(k => [k, k === 'url' ? holesIn(s.url, blanks) : holes(s[k], blanks)])), ...(s.keys ? { keys: s.keys } : {}), ...(s.submit ? { submit: true } : {}), ...(s.clear ? { clear: true } : {}), ...(s.app ? { app: s.app } : {}), ...(s.on ? { on: s.on } : {}) })), proof, say: quote ? holes(answer, blanks) : null };
}
/** The words somebody might have said that ended up in an address: what was searched for, or the name of a page. */
const inAddress = u => { try { const x = new URL(u); return [...x.searchParams.values(), ...x.pathname.split('/').map(p => decodeURIComponent(p).replace(/[_+]/g, ' ')).filter(p => /\s|\d|\p{Lu}/u.test(p))].filter(v => v.trim().length > 1); } catch { return []; } };
/** Words in an address may be written with + or %20. */
const holesIn = (url, vals) => { let u = String(url); vals.forEach((v, i) => { for (const f of [encodeURIComponent(v), encodeURIComponent(v).replace(/%20/g, '+'), encodeURIComponent(v).replace(/%20/g, '_'), v]) if (f.length > 1) u = u.split(f).join(`\u0001${i}\u0003`); }); return u; };
export const address = (t, vals) => String(t).replace(/\u0001(\d+)\u0003/g, (_, i) => encodeURIComponent(vals[i] ?? '')).replace(/\u0001(\d+)\u0002/g, (_, i) => vals[i] ?? '');
export const place = u => { try { const x = new URL(u); return x.host + x.pathname.replace(/\/$/, ''); } catch { return ''; } };

/** Is this one of the jobs it knows? Gives the job and what goes in the blanks. The one with the fewest blanks wins. */
export function recognise(text, list) {
  const t = plain(text).replace(/[.!。！\s]+$/u, ''); let best = null;
  for (const h of list) {
    const parts = h.ask.replace(/[.!。！\s]+$/u, '').split(/\u0001(\d+)\u0002/), seen = new Map(); let re = '^', k = 0;
    parts.forEach((p, i) => { if (i % 2 === 0) re += esc(p).replace(/ /g, '\\s+'); else if (seen.has(p)) re += `\\${seen.get(p)}`; else { seen.set(p, ++k); re += '(.{1,200}?)'; } });
    let m; try { m = new RegExp(`${re}$`, 'iu').exec(t); } catch { continue; } if (!m) continue;
    const vals = []; for (const [slot, g] of seen) vals[slot] = m[g].trim().replace(/^["“'「](.*)["”'」]$/u, '$1'); if (vals.some(v => !v || /[.!?。！？]\s+\S|\n/.test(v))) continue;
    // A blank that swallowed half a sentence is a different request.
    if (vals.some((v, i) => v.split(/\s+/).length > Math.max(6, (h.eg?.[i] ?? '').split(/\s+/).length * 3))) continue;
    if (!best || h.n < best.heart.n) best = { heart: h, vals };
  }
  return best;
}

/** Does the screen show what it showed the first time? */
export const proven = (h, vals, snap) => { if (!h.proof?.length) return null; const on = new Set(lines(snap).map(flat)), all = [...on].join('\n'); return h.proof.some(p => { const l = flat(fill(p, vals)); return on.has(l) || l.length > 12 && all.includes(l); }); };

/**
 * Goes through the steps. `c` is the same set of hands every teammate uses, so stop, pause and approvals all work the same.
 * Returns { done } or { at, why } when something was different.
 */
export async function replay(h, vals, c, { risk, target }) {
  // How long she waits for something to turn up. Practice sets this for each job: a quick site needs no patience, a slow one a lot.
  const most = h.wait ?? 2600, wait = async test => { const t0 = performance.now(); for (let i = 0, r; ; i++) { if (r = test()) return r; if (performance.now() - t0 > most) return null; const ms = Math.min(400, 60 + i * 45); await (c.change ? c.change(ms) : c.nap(ms)); snap = await c.look(); } };
  /** Something jumped in front of what she wants to press. She closes it without saying yes to anything. */
  const clear = async (s, it) => {
    for (let i = 0; i < 4; i++) {
      const veil = await c.over?.(it.ref); if (!veil) return { it }; const out = wayOut(veil.items); if (!out) { if (i > 2) return { why: `something is in front of "${s.name}": ${clip(veil.text, 80)}` }; await c.nap(220); }
      else { const r = await c.step({ do: 'click', ref: out.ref, name: out.name }); if (r.ok) did.push(`closed a pop-up with "${out.name}"`); } snap = await c.look(); it = await wait(() => same(snap.items, s)); if (!it) return { why: `"${s.name}" is not there` };
    } return { why: `something keeps coming in front of "${s.name}"` };
  };
  const did = [], fast = new Set(), go = async on => { const no = await c.on?.(on ?? 'browser'); if (no) throw new Error(no); const s = await c.screen(); s.hurry = true; s.quiet = h.quiet; fast.add(s); };
  let snap, at = 0;
  try {
    await go(h.steps[0]?.on); snap = c.seen ?? await (c.start ? c.start(h.steps[0]?.do) : c.look());
    for (const [n, raw] of h.steps.entries()) {
      if (n && raw.on !== h.steps[n - 1].on) { await go(raw.on); snap = await c.look(); }
      const s = { ...raw, name: fill(raw.name, vals), text: fill(raw.text, vals), url: raw.url && address(raw.url, vals), near: fill(raw.near, vals), row: [...String(raw.near ?? '').matchAll(/\u0001(\d+)\u0002/g)].map(m => vals[m[1]]).filter(Boolean) }; at++;
      if (s.do === 'here') { snap = await c.look(); if (s.app ? snap.app !== s.app : place(snap.url) !== s.url) return { at: at - 1, did, why: 'it starts from another page', start: true }; continue; }
      const reach = async () => {
        let it = await wait(() => same(snap.items, s)); if (!it) return `"${s.name}" is not there`; const way = await clear(s, it); if (way.why) return way.why;
        it = await wait(() => { const i = same(snap.items, s); return i && !/disabled/.test(i.state ?? '') ? i : null; }); if (!it) return `"${s.name}" is switched off`; s.ref = it.ref; return null;
      }; if (s.role) { const no = await reach(); if (no) return { at: at - 1, did, why: no }; }
      const step = { do: s.do, ...(s.ref != null ? { ref: s.ref, name: s.name, strict: true } : {}), ...(s.text != null ? { text: s.text } : {}), ...(s.url ? { url: s.url } : {}), ...(s.keys ? { keys: s.keys } : {}), ...(s.submit ? { submit: true } : {}), ...(s.clear ? { clear: true } : {}) };
      const rest = h.steps.slice(at - 1).map(r => ({ do: r.do, ...(r.name ? { name: fill(r.name, vals) } : {}), ...(r.text != null ? { text: fill(r.text, vals) } : {}), ...(r.url ? { url: address(r.url, vals) } : {}), ...(r.keys ? { keys: r.keys } : {}), ...(r.submit ? { submit: true } : {}) }));
      const risky = await risk(step, snap), may = risky.risk === 'enter' ? await c.enter(risky.title, { on: raw.on, steps: rest }) : await c.allow({ ...risky, target: target(snap), rest: { ...(raw.on ? { on: raw.on } : {}), steps: rest } }); if (!may.ok) return { at: at - 1, did, asked: true, why: may.text }; if (risky.risk === 'enter') step.text = risky.title;
      c.before?.(snap); let r = await c.step(step);
      // A pop-up can come in the very moment between the look and the press. Then nothing was pressed, and she clears the way and tries again.
      for (let i = 0; r.covered && i < 3; i++) { snap = await c.look(); const no = await reach(); if (no) return { at: at - 1, did, why: no }; step.ref = s.ref; r = await c.step(step); } if (!r.ok) return { at: at - 1, did, why: r.note }; c.wrote?.({ ...s, ref: undefined, row: undefined, risk: risky.risk, app: snap.app });
      did.push(`${s.do}${s.name ? ` "${s.name}"` : s.url ? ` ${s.url}` : s.keys ? ` ${s.keys}` : s.do === 'open' ? ` ${s.text}` : ''}`); snap = await c.look();
      // What was typed has to be there. A page that was still loading can swallow it.
      if (s.do === 'type' && !s.submit) { const now = same(snap.items, s); if (now?.edit && !now.secret && !plain(now.value) && plain(s.text)) { await c.nap(160); const r2 = await c.step({ ...step, ref: now.ref, clear: true }); if (!r2.ok) return { at: at - 1, did, why: r2.note }; snap = await c.look(); if (!plain(same(snap.items, s)?.value)) return { at: at - 1, did, why: `"${s.name}" does not take what is typed` }; } }
    }
    let ok = proven(h, vals, snap); if (ok === false) await wait(() => (ok = proven(h, vals, snap)) !== false);
    return ok === false ? { at, did, snap, why: 'the screen does not show what it showed last time' } : { done: true, proven: ok, did, snap };
  } finally { for (const s of fast) { s.hurry = false; s.quiet = 0; } }
}
export const gist = (snap, n = 3000) => clip([snap.title, snap.text].filter(Boolean).join('\n'), n);
