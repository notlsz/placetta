import { Icon, act, all, go, html, me, num, t, useApp, useState } from './lib.js';
import { firsts, habits } from '../core/taste.js';
import { WORTH, count } from '../core/level.js';
import { Practice } from './practice.js';
/** What she can do by now, counted, and how she gets better while nobody is looking. */
const HELPS = { link: () => go('settings', 'links'), heart: () => go('home', 'main'), fact: () => go('home', 'main'), friend: () => go('friends'), skill: () => go('home', 'main'), routine: () => go('routines'), game: () => go('play'), job: () => go('home', 'main') }, SIGN = { fact: 'book', job: 'tasks', heart: 'bolt', game: 'pad', skill: 'wand', routine: 'routine', link: 'plug', friend: 'friends' };
const day = at => new Intl.DateTimeFormat(me().lang, { day: 'numeric', month: 'short', timeZone: me().tz }).format(at), said = b => b.replace('~', '…').split('\n').join(', ').replace(/,, /g, ', ');
/** One habit in words. */
const habit = r => ({ hello: () => t(r.b ? 'ta.hello' : 'ta.hello0', { b: said(r.b) }), bye: () => t(r.b ? 'ta.bye' : 'ta.bye0', { b: said(r.b) }), drop: () => t('ta.drop', { a: r.as ?? r.a }), swap: () => t('ta.swap', { a: r.a, b: r.b }), mark: () => t({ '!': 'ta.mark', '—': 'ta.dash', face: 'ta.face' }[r.a]), long: () => t(r.share < 1 ? 'ta.less' : 'ta.more') })[r.kind]();
/** How often she got it right the first time, week by week, and what your changes taught her. */
function Firsts() {
  const [at, setAt] = useState(null), l = all('verdicts'), f = firsts(l, Date.now()), own = habits(l.filter(v => v.now != null).sort((a, b) => a.at - b.at), { name: me().name, not: me().unlearned ?? [] }), from = f.weeks.findIndex(w => w.n), show = f.weeks.slice(Math.min(from < 0 ? 0 : from, 4)), w = at == null ? null : show[at];
  if (!l.length) return html`<section class="group"><h2 style="padding:0">${t('ta.h')}</h2><p class="dim">${t('ta.none')}</p></section>`;
  const tell = x => t('ta.week', { yes: num(x.yes), n: num(x.n), d: day(x.from + 1) });
  return html`<section class="group" style="gap:16px"><h2 style="padding:0">${t('ta.h')}</h2><p>${t('ta.last', { yes: num(f.last.yes), n: num(f.last.n) })}</p>
    ${from >= 0 && show.length > 1 && html`<figure class="weeks" onPointerLeave=${() => setAt(null)}><div>${show.map((x, i) => html`<button key=${x.from} class=${at === i ? 'on' : ''} aria-label=${tell(x)} onPointerEnter=${() => setAt(i)} onFocus=${() => setAt(i)} onBlur=${() => setAt(null)} onClick=${() => setAt(i)}><i class=${x.n ? '' : 'none'} style=${{ height: x.n ? `${Math.max(3, x.yes / x.n * 100)}%` : null }}></i></button>`)}</div><figcaption>${w ? html`<span>${tell(w)}</span>` : html`<span>${day(show[0].from + 1)}</span><span>${day(show.at(-1).to)}</span>`}</figcaption></figure>`}
    ${own.length > 0 && html`<h3 style="margin:6px 0 0">${t('ta.learned')}</h3><div class="stack" style="gap:2px">${own.map(r => html`<div key=${r.id} class="row learned"><span class="grow">${habit(r)}</span><button class="txt" onClick=${() => act('unlearn', { id: r.id })}>${t('ta.back')}</button></div>`)}</div>`}</section>`;
}
export function Progress() {
  useApp(); const c = count(all);
  return html`<div class="page"><h1>${t('progress')}</h1><section class="stack" style="gap:14px"><b class="big">${t('q.lv', { n: num(c.level) })}</b><div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(c.part * 100)}><i style=${{ width: `${Math.max(3, c.part * 100)}%` }}></i></div><span class="dim">${t('q.left', { n: num(c.left), to: num(c.level + 1) })}</span></section>
    <section class="calm row"><span class="grow"><b class="block">${t('q.next')}</b>${t(`q.x.${c.next}`)}</span><button class="go" onClick=${HELPS[c.next]}>${t('open')}</button></section>
    <section class="group"><h2 style="padding:0">${t('q.counts')}</h2><div class="tally">${Object.keys(WORTH).map(k => html`<div key=${k}><${Icon} n=${SIGN[k]} size=${36} /><span class="grow">${t(`q.k.${k}`)}</span><b>${num(c.n[k])}</b></div>`)}</div></section><${Firsts} /><${Practice} /></div>`;
}

