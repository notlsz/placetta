import { Switch, act, ago, all, app, html, long, me, num, one, set, t, useApp, useEffect, useRef, useState } from './lib.js';
import { practising } from '../core/practice.js';
/** Practice goes on while you look at something else, until you stop it. */
let stop = null;
const start = () => { if (stop) return; set({ practising: { from: one('practice', 'games')?.games ?? 0, at: Date.now() } }); stop = practising({ state: one('practice', 'games'), worker: () => new Worker(new URL('../core/practice-worker.js', import.meta.url), { type: 'module' }), tell: s => { act('practice', { op: 'keep', state: s }); } }); }, rest = () => { stop?.(); stop = null; set({ practising: null }); };
addEventListener('pagehide', () => stop?.());

/** A line and nothing around it that is not needed: where it began, where it is now, and how many games lie between. */
function Line({ line, unit }) {
  const [at, setAt] = useState(null), W = 640, H = 190, pad = 10, xs = line.map(p => p[0]), ys = line.map(p => p[1]), x1 = Math.max(...xs, 1), lo = Math.min(...ys), hi = Math.max(...ys, lo + Math.max(2, lo * .04)), X = v => pad + (W - 2 * pad) * v / x1, Y = v => H - pad - (H - 2 * pad - 18) * (v - lo) / (hi - lo), d = line.map((p, i) => i ? `H${X(p[0]).toFixed(1)}V${Y(p[1]).toFixed(1)}` : `M${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(''), p = at ?? line.at(-1);
  const find = e => { const r = e.currentTarget.getBoundingClientRect(), v = (e.clientX - r.x) / r.width * W; setAt(line.reduce((a, b) => Math.abs(X(b[0]) - v) < Math.abs(X(a[0]) - v) ? b : a)); };
  return html`<figure class="curve"><svg viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${t('q.p.aria', { a: num(line[0][1]), b: num(line.at(-1)[1]), n: num(x1) })} onPointerMove=${find} onPointerLeave=${() => setAt(null)}><path class="under" d=${`${d}V${H - pad}H${X(line[0][0])}Z`} /><path class="over" d=${d} /><circle cx=${X(p[0])} cy=${Y(p[1])} r="7" /></svg><figcaption><span>${t('q.p.start')}</span><b>${num(p[1])}${unit}</b><span>${t('q.p.games', { n: num(p[0]) })}</span></figcaption></figure>`;
}
export function Practice() {
  useApp(); const s = one('practice', 'games'), on = !!app.practising, [, tick] = useState(0); useEffect(() => { if (!on) return; const x = setInterval(() => tick(n => n + 1), 1000); return () => clearInterval(x); }, [on]);
  const night = me().practice?.on !== false, games = all('practice', p => p.kind === 'game').sort((a, b) => b.at - a.at), jobs = one('practice', 'jobs'), secs = on ? (Date.now() - app.practising.at) / 1000 : 0, pace = on && secs > 8 ? (s?.games - app.practising.from) / secs * 86400 : 0;
  return html`<section class="group" style="gap:16px"><h2 style="padding:0">${t('q.p')}</h2><p class="dim">${t('q.p.what')}</p>${s?.lessons > 0 && html`<${Line} line=${s.line.at(-1)[0] < s.games ? [...s.line, [s.games, s.line.at(-1)[1]]] : s.line} unit="" /><p>${t('q.p.sum', { games: num(s.games), t: long(s.ms), n: num(s.lessons), kept: num(s.kept) })}</p>`}
    <div class="row wrap"><button class=${on ? 'alt' : 'go'} onClick=${on ? rest : start}>${t(on ? 'q.p.stop' : 'q.p.go')}</button>${on && html`<span class="dim">${pace ? t('q.p.pace', { n: num(Math.round(pace / 1000) * 1000) }) : t('q.p.on')}</span>`}</div>
    ${!app.caps.page && !app.caps.alone && html`<label class="row"><span class="grow">${t('q.p.night')}<small class="dim block">${t('q.p.nightd')}</small></span><${Switch} on=${night} label=${t('q.p.night')} set=${v => act('settings', { practice: { on: v } })} /></label>`}
    ${games.map(g => html`<div key=${g.id} class="stack" style="gap:6px"><b>${g.name}</b><${Line} line=${g.line} unit="" /><small class="dim">${t('q.p.game', { a: num(g.was), b: num(g.now), n: num(g.rounds) })}</small></div>`)}${jobs?.checked > 0 && html`<p class="dim">${t('q.p.jobs', { n: num(jobs.checked), m: num(jobs.changed ?? 0), when: ago(jobs.at) })}</p>`}</section>`;
}
