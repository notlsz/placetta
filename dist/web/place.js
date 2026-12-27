import { ART, Field, LOOKS, act, app, html, langs, me, placeName, places, set, speakIn, t, tongue, useApp, useEffect, useState, wear, worn } from './lib.js';
import { Pick } from './pick.js';
import { LIVES, offers, placeOf, wordsOf } from '../core/place.js';
import { REGIONS, langFor, speaks } from '../core/regions.js';
/** The words of the place somebody lives in, once they are here. Null where there are none, or where they read another language. */
export function usePlace() { const r = me().region, l = me().lang, k = `${r} ${l}`, [p, setP] = useState({ k: null, place: null }); useEffect(() => { let on = true; wordsOf(r, l).then(place => on && setP({ k, place }), () => on && setP({ k, place: null })); return () => { on = false; }; }, [k]); return { place: p.k === k ? p.place : null, waiting: p.k !== k && !!placeOf(r) }; }
export const offered = (place, n) => offers(place, { now: Date.now(), tz: me().tz, life: me().life || 'work', lang: me().lang, n });
/**
 * Moving to another country changes the language, unless they speak yours there too, the hours of rest and the first thing in the morning.
 * Whatever you set yourself comes after.
 */
export const moveTo = (r, to) => { const R = REGIONS[r], mine = langFor(r, me().lang), lang = to ?? (speaks(r).includes(mine) ? mine : R.lang); speakIn(lang); return act('settings', { region: r, lang, quiet: R.quiet, off: R.off, level: R.level ?? 'most', brief: { at: R.brief } }); };
/** Another language, the way it is written where you live: French in Canada is fr-CA. */
export const speak = l => { const lang = speaks(me().region).find(x => tongue(x) === l) ?? l; speakIn(lang); return act('settings', { lang }); };
/** One quiet line under the first questions: for whom all of this is meant, and the way to change it. */
export function For() { const s = me(); return html`<button type="button" class="for" onClick=${() => set({ where: true })}>${t('w.for', { place: placeName(s.region), life: t(`w.${s.life || 'work'}`) })}</button>`; }
/** The colour of the app, as a row of paint, and light or dark below it. A hand holds up a thumb on the one that is on. */
export function Look() {
  const l = me().look ?? {}, tint = l.tint || 'paper', mode = l.mode || '', put = part => { wear({ ...worn, ...part }); return act('settings', { look: part }); };
  return html`<div class="field"><span>${t('lk.t')}</span><div class="looks" role="group" aria-label=${t('lk.t')}>${Object.entries(LOOKS).map(([k, c]) => html`<button type="button" key=${k} class=${`${k} ${k === tint ? 'on' : ''}`} style=${`--c:${c}`} aria-pressed=${k === tint} aria-label=${t(`lk.${k}`)} title=${t(`lk.${k}`)} onClick=${() => put({ tint: k === 'paper' ? '' : k })}>${k === tint && html`<img src=${`${ART}${{ sun: 'sky', paper: 'sun' }[k] ?? 'sun'}-thumb.webp`} alt="" />`}</button>`)}</div><div class="chips">${['', 'light', 'dark'].map(k => html`<button type="button" key=${k} class=${k === mode ? 'on' : ''} aria-pressed=${k === mode} onClick=${() => put({ mode: k })}>${t(`lk.${k || 'auto'}`)}</button>`)}</div></div>`;
}
export function Where() {
  useApp(); const s = me(), close = () => set({ where: null }); if (!app.where) return null;
  return html`<div class="veil" onClick=${e => e.target === e.currentTarget && close()}><form class="sheetup" onSubmit=${e => { e.preventDefault(); close(); }}><h2>${t('w.t')}</h2><p class="dim">${t('w.d')}</p>
    <div class="two"><${Field} label=${t('region')}><${Pick} id="w-region" value=${s.region} on=${r => moveTo(r)} options=${places()} /><//><${Field} label=${t('lang')}><${Pick} id="w-lang" value=${tongue(s.lang)} on=${speak} options=${langs()} /><//></div>
    <div class="field"><span>${t('w.life')}</span><div class="chips">${LIVES.map(k => html`<button type="button" key=${k} class=${(s.life || 'work') === k ? 'on' : ''} aria-pressed=${(s.life || 'work') === k} onClick=${() => act('settings', { life: k })}>${t(`w.${k}`)}</button>`)}</div></div>
    <${Look} /><div class="row"><button class="go">${t('done')}</button></div></form></div>`;
}
