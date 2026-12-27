import { PROVIDERS } from './models.js';
/**
 * The price comes first. Every job shows the most it can cost before it starts, and she asks before it costs more than that. The number
 * comes from the jobs already done here that were most like it. Until there are some, it comes from what such jobs took when we measured.
 *
 * Tokens are kept, not dollars. So the day a price changes, or you pick another model, every number is right again.
 */

/** Anthropic's list, in dollars for a million tokens: read, written, read again from the cache, put into the cache. Taken from platform.claude.com on 25 December 2026. */
const P = (inn, out, cached, write = inn * 1.25, long) => ({ in: inn, out, cached, write, ...(long ? { long } : {}) });
export const CLAUDE = {
  'claude-haiku-5-5': P(.1, .5, .01, .125, { over: 1e5, ...P(.5, 2.5, .05, .625) }), 'claude-haiku-4-5': P(1, 5, .1),
  'claude-sonnet-5-6': P(2, 10, .1), 'claude-sonnet-5-5': P(2, 10, .1), 'claude-sonnet-5': P(2, 10, .2), 'claude-sonnet-4-6': P(3, 15, .3), 'claude-sonnet-4-5': P(3, 15, .3),
  'claude-opus-5-6': P(4, 20, .2), 'claude-opus-5-5': P(4, 20, .2), 'claude-opus-5': P(5, 25, .5), 'claude-opus-4-8': P(5, 25, .5), 'claude-opus-4-7': P(5, 25, .5), 'claude-opus-4-6': P(5, 25, .5), 'claude-opus-4-5': P(5, 25, .5),
  'claude-fable-5-2': P(8, 40, .2), 'claude-fable-5-1': P(10, 50, .25), 'claude-fable-5': P(10, 50, 1),
};
/** The price of a model at whoever sells it. Nothing if nobody has told us: then we show tokens and never guess. */
export const priceOf = (p, model) => p?.prices?.[model] ?? (p?.kind === 'anthropic' ? CLAUDE[String(model).replace(/-\d{8}$/, '')] ?? null : null);
/** What one answer cost. A long question can have a price of its own. */
export function costOf(p, u) {
  if (!p) return null; const inn = u.in ?? 0, cached = u.cached ?? 0, wrote = Math.min(inn, u.wrote ?? 0), q = p.long && inn + cached > p.long.over ? p.long : p; return ((inn - wrote) * q.in + wrote * (q.write ?? q.in * 1.25) + cached * (q.cached ?? q.in * .1) + (u.out ?? 0) * q.out) / 1e6;
}
/** "claude-haiku-5-5" the way people say it: Claude Haiku 5.5. */
export const called = id => { const m = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?$/.exec(String(id).split('/').pop()); return m ? `Claude ${m[1][0].toUpperCase()}${m[1].slice(1)} ${m[2]}${m[3] ? `.${m[3]}` : ''}` : String(id).split('/').pop(); };
/** How dear a model is in the kind of work done here: much is read twice, little is written. */
const dear = p => p.in * .3 + (p.cached ?? p.in * .1) * .6 + p.out * .1, priced = p => (p?.models ?? []).map(m => [m, priceOf(p, m)]).filter(x => x[1]).sort((a, b) => dear(a[1]) - dear(b[1]));
/** The cheapest model a key opens, if we know the prices. */
export const cheapest = p => priced(p)[0]?.[0] ?? p?.models?.[0] ?? '';
/** The next one up that is newer than nothing at all: at Claude, from Haiku to Sonnet to Opus. */
export function above(p, model) { const own = priceOf(p, model); if (!own) return null; const main = PROVIDERS[p.kind]?.suggest ?? [], l = priced(p).filter(([m, x]) => dear(x) > dear(own) * 1.2 && (!main.length || main.includes(m.replace(/-\d{8}$/, '')))); return l[0]?.[0] ?? null; }

/**
 * What a job takes before we have seen any: fresh, put into the cache, read from it, written.
 * Measured on the jobs in dev/real.mjs: two or three calls of about 9,200 tokens each, and from the second call on nearly all of it comes from the cache.
 * This leaves room for one call more, because every model counts its tokens a little differently.
 */
export const FIRST = { calls: 3, use: { in: 4000, wrote: 14000, cached: 26000, out: 700 } };
const words = s => { const l = String(s ?? '').toLowerCase().normalize('NFKC'), w = new Set(l.match(/[\p{L}\p{N}]{3,}/gu) ?? []); for (const x of l.match(/[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Hangul}\p{sc=Thai}]{2,}/gu) ?? []) for (let i = 0; i < x.length - 1; i++) w.add(x.slice(i, i + 2)); return w; };
const same = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / Math.max(1, Math.min(a.size, b.size) * .5 + Math.max(a.size, b.size) * .5); }, at = (l, q) => { const s = [...l].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil(q * s.length) - 1)] ?? 0; };
/** The jobs from before that were most like this one. If too few are alike, the last twenty of any kind. */
export function alike(bills, text, files = 0) { const w = words(text), l = bills.filter(b => b.use).map(b => ({ b, s: same(w, words(b.text)) + (!!b.files === !!files ? .08 : -.08) })), near = l.filter(x => x.s > .3).sort((a, b) => b.s - a.s).slice(0, 10).map(x => x.b); return near.length >= 3 ? near : bills.length >= 5 ? [...bills].sort((a, b) => b.at - a.at).slice(0, 20) : []; }
/** Up to the next number people can keep in their head: 1, 2, 3, 5, and never below a cent. */
export function round(x) { if (!(x > .01)) return .01; const e = 10 ** Math.floor(Math.log10(x) + 1e-9); for (const k of [1, 2, 3, 5, 10]) if (x <= k * e * 1.0001) return Number((k * e).toPrecision(2)); return 10 * e; }
/**
 * The most a job may cost, and what it will most likely cost.
 * @param o.price of the model, in dollars @param o.bills the jobs from before
 */
export function quote({ price, bills = [], text = '', files = 0, fees = 0 }) {
  const l = alike(bills, text, files), costs = l.length ? l.map(b => costOf(price, b.use) + (b.fees ?? 0)) : [costOf(price, FIRST.use) + fees], more = files && !l.length ? 1.5 : 1, likely = at(costs, .5) * more; return { most: round(Math.max(at(costs, .85) * 1.6, likely * 2) * more), likely, from: l.length };
}
