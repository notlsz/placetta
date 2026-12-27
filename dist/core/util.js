// Small helpers shared by every part of Meg. No dependencies.
export const uid = (p = '') => p + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 7);

/** Thrown whenever a person (or a budget) stops work. Never shown as an error. */
export class Stopped extends Error { constructor(why = 'stopped') { super(why); this.name = 'Stopped'; } }

export const sleep = (ms, signal) => new Promise((ok, no) => {
  if (signal?.aborted) return no(new Stopped());
  const t = setTimeout(ok, ms);
  signal?.addEventListener('abort', () => { clearTimeout(t); no(new Stopped()); }, { once: true });
});

export const clip = (s, n = 6000) => {
  s = String(s ?? '');
  return s.length > n ? `${s.slice(0, n)}\n[cut here, ${s.length - n} more characters]` : s;
};

const ZEROS = [0x660, 0x6F0, 0x966, 0x9E6, 0xE50, 0xFF10];
/** Arabic, Persian, Hindi, Bengali, Thai and wide digits as 0 to 9. Nothing moves, so a place in the one text is the same place in the other. */
export const digits = s => String(s ?? '').replace(/[\u0660-\u0669\u06F0-\u06F9\u0966-\u096F\u09E6-\u09EF\u0E50-\u0E59\uFF10-\uFF19]/g, c => { const n = c.charCodeAt(0); return String(n - ZEROS.find(z => n >= z && n < z + 10)); });

export class Bus {
  #on = new Map();
  on(ev, fn) { (this.#on.get(ev) ?? this.#on.set(ev, new Set()).get(ev)).add(fn); return () => this.#on.get(ev)?.delete(fn); }
  emit(ev, data) { for (const fn of [...(this.#on.get(ev) ?? [])]) { try { fn(data); } catch (e) { console.error(`[${ev}]`, e); } } }
}

/** Search terms. Splits spaces for alphabetic scripts and makes pairs for Chinese, Japanese and Korean. */
export const terms = s => {
  const out = [];
  for (const w of String(s ?? '').toLowerCase().normalize('NFKC').match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+|[\p{L}\p{N}]+/gu) ?? []) {
    if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(w)) {
      if (w.length === 1) out.push(w);
      for (let i = 0; i < w.length - 1; i++) out.push(w.slice(i, i + 2));
    } else if (w.length > 1) out.push(w.replace(/(ing|ed|es|s)$/, '') || w);
  }
  return out;
};

/** BM25 ranking over short texts. Used for memory, skills and finding the right connected tool. */
export function rank(query, items, text = x => x.text) {
  const q = [...new Set(terms(query))];
  if (!q.length || !items.length) return [];
  const docs = items.map(it => { const t = terms(text(it)); const f = new Map(); for (const w of t) f.set(w, (f.get(w) ?? 0) + 1); return { it, f, n: t.length }; });
  const avg = docs.reduce((a, d) => a + d.n, 0) / docs.length || 1;
  const idf = Object.fromEntries(q.map(w => { const n = docs.filter(d => d.f.has(w)).length; return [w, Math.log(1 + (docs.length - n + .5) / (n + .5))]; }));
  return docs.map(d => ({ item: d.it, score: q.reduce((a, w) => { const f = d.f.get(w) ?? 0; return a + idf[w] * (f * 2.2) / (f + 1.2 * (.25 + .75 * d.n / avg)); }, 0) }))
    .filter(x => x.score > 0).sort((a, b) => b.score - a.score);
}

export const dayKey = (t = Date.now(), tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(t);

/** Reads a.b.0.c out of an object. */
export const dig = (o, path) => String(path).split('.').reduce((a, k) => a == null ? undefined : a[k], o);

export const parseLoose = s => {
  if (s && typeof s === 'object') return s;
  s = String(s ?? '').trim();
  if (!s) return {};
  try { return JSON.parse(s); } catch { /* fall through */ }
  const m = s.match(/[{[][\s\S]*[}\]]/);
  if (m) try { return JSON.parse(m[0]); } catch { /* fall through */ }
  return null;
};

export const norm = s => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
/** Better when it starts with what you typed, then when a word does, then when it is in there somewhere. */
export function fits(text, q) { const s = norm(text), i = s.indexOf(q); if (i >= 0) return i === 0 ? 4 : /[\s"'(@/-]/.test(s[i - 1]) ? 3 : 1.5; const ws = q.split(/\s+/).filter(Boolean); return ws.length > 1 && ws.every(w => s.includes(w)) ? 1 : 0; }
/** The same dice for everybody who starts from the same number. */
export const rng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
