import { html, load, render, speakIn, t, useState } from '../web/lib.js';
import { langFor, regionFor } from '../core/regions.js';
import { FREE_JOBS } from '../core/plus.js';
import { ROOT } from './root.js';
/** Back from the till, or here with a hand that a friend gave away. One press and it is yours: the code goes along by itself. */
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, region = regionFor(tz, navigator.language), lang = langFor(region, navigator.language), gift = /#hand-([A-Z0-9]{8})/.exec(location.hash)?.[1], thanks = location.search.includes('thanks'), works = 'app' in document.documentElement.dataset; load({ settings: [{ id: 'me', lang, region, tz }] }); await speakIn(lang);
const go = () => { try { if (gift) sessionStorage.setItem('meg-gift', gift); } catch { /* then without */ } location.assign(`${ROOT}app/`); };
function Page() {
  const [seen, setSeen] = useState(false); return html`<main class="guest"><img src=${`${ROOT}art/sun-${thanks ? 'thumb' : 'raise'}.webp`} alt="" width="150" height="150" /><h1>${t(thanks ? 'b.thanks' : gift ? 'b.hand' : 'b.over')}</h1><p class="dim">${thanks ? t('b.back1') : gift ? works ? t('b.start', { n: FREE_JOBS * 2 }) : t('b.handd', { n: FREE_JOBS * 2 }) : t('b.overd', { n: FREE_JOBS })}</p>
    ${!thanks && html`<div class="row wrap">${works && html`<button class="go big" onClick=${go}>${t('start')}</button>`}<a class=${`${works ? 'alt' : 'go'} big`} href=${`${ROOT}get/`}>${t('b.getapp')}</a>${gift && !works && html`<button class="alt big" onClick=${() => { navigator.clipboard?.writeText(gift); setSeen(true); }}>${seen ? t('copied') : gift}</button>`}</div>`}</main>`;
}
render(html`<${Page} />`, document.getElementById('site')); document.documentElement.dataset.ready = '1';
