import { app, html, load, render, speakIn, useApp } from '../web/lib.js';
import { regionFor } from '../core/regions.js';
import { Today } from '../web/today.js';
import { base } from './root.js';
/** Today's game on a page of its own, for whoever was challenged. */
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, lang = navigator.language, region = regionFor(tz, lang); load({ settings: [{ id: 'me', lang, region, tz }] }); app.caps = { site: base() }; await speakIn(lang);
function Page() { useApp(); return html`<main class="play"><${Today} /></main><div class="toasts">${app.toasts.map(x => html`<div key=${x.id} class="toast">${x.text}</div>`)}</div>`; }
render(html`<${Page} />`, document.getElementById('site')); document.documentElement.dataset.ready = '1';
