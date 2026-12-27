import { html, me, num, t, useState } from './lib.js';
import { LESSONS, OFFICE } from '../core/learned.js';
/** Two lines: how fast she learns office moves after many games, and how fast without. */
export function Brain() {
  const [at, setAt] = useState(null), W = 640, H = 250, L = 8, R = 8, T = 26, B = 34, hi = .35, X = v => L + (W - L - R) * v / LESSONS.at(-1), Y = v => H - B - (H - T - B) * v / hi, path = l => l.map((v, i) => `${i ? 'L' : 'M'}${X(LESSONS[i]).toFixed(1)} ${Y(v).toFixed(1)}`).join(''), i = at ?? 4, pct = v => new Intl.NumberFormat(me().lang, { style: 'percent' }).format(v);
  const find = e => { const r = e.currentTarget.getBoundingClientRect(), v = (e.clientX - r.x) / r.width * W; setAt(LESSONS.reduce((a, s, k) => Math.abs(X(s) - v) < Math.abs(X(LESSONS[a]) - v) ? k : a, 0)); }, key = (cls, name, l) => html`<div class=${`key ${cls}`}><i></i><span>${name}</span><b>${pct(l[i])}</b></div>`;
  return html`<section class="group brain" style="gap:14px"><h2 style="padding:0">${t('lr.t')}</h2><p class="dim">${t('lr.p')}</p>
    <figure><div class="keys">${key('a', t('lr.a'), OFFICE.games)}${key('b', t('lr.b'), OFFICE.none)}<span class="dim">${t('lr.x', { n: num(LESSONS[i]) })}</span></div>
      <svg viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${t('lr.sum', { n: num(LESSONS[4]), a: pct(OFFICE.games[4]), b: pct(OFFICE.none[4]) })} onPointerMove=${find} onPointerLeave=${() => setAt(null)} dir="ltr">${[.1, .2, .3].map(v => html`<g key=${v}><path class="grid" d=${`M${L} ${Y(v)}H${W - R}`} /><text x=${L} y=${Y(v) - 6}>${pct(v)}</text></g>`)}<path class="grid zero" d=${`M${L} ${Y(0)}H${W - R}`} />${LESSONS.filter(s => s >= 400 || !s).map(s => html`<text key=${s} x=${X(s)} y=${H - 10} text-anchor=${s ? s === LESSONS.at(-1) ? 'end' : 'middle' : 'start'}>${num(s)}</text>`)}
        <path class="cross" d=${`M${X(LESSONS[i])} ${T - 10}V${Y(0)}`} /><path class="b" d=${path(OFFICE.none)} /><path class="a" d=${path(OFFICE.games)} /><circle class="b" cx=${X(LESSONS[i])} cy=${Y(OFFICE.none[i])} r="6" /><circle class="a" cx=${X(LESSONS[i])} cy=${Y(OFFICE.games[i])} r="6" /></svg></figure>
    <p>${t('lr.sum', { n: num(LESSONS[4]), a: pct(OFFICE.games[4]), b: pct(OFFICE.none[4]) })} ${t('lr.back')}</p></section>`;
}
