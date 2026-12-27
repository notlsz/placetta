import { app, html, load, render, speakIn, t, useApp } from '../web/lib.js';
import { regionFor } from '../core/regions.js';
import { pageOf } from '../core/share.js';
import { unpack } from '../core/shift.js';
import { Shift } from '../web/shift.js';
import { SITES } from './places.js';
import { ROOT, base } from './root.js';
/** The desk a friend has sat at, on a page of its own. It speaks the language of whoever opens it, whatever language it came from. */
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, region = regionFor(tz, navigator.language), cc = pageOf(region, navigator.language), { lang } = SITES[cc]; load({ settings: [{ id: 'me', lang, region, tz }] }); app.caps = { site: base() }; await speakIn(lang);
const link = base() ? code => `${base()}/${cc}/shift/${code ? `#${code}` : ''}` : undefined;
function Page() { useApp(); return html`<main class="day"><${Shift} cc=${cc} region=${region} friend=${unpack(location.hash)} link=${link} onMine=${() => location.assign(`${ROOT}${cc}/`)} /><p class="small">${t('cl.small')}</p></main><div class="toasts">${app.toasts.map(x => html`<div key=${x.id} class="toast">${x.text}</div>`)}</div>`; }
render(html`<${Page} />`, document.getElementById('site')); document.documentElement.dataset.ready = '1';
