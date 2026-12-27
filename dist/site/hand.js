import { app, html, load, render, speakIn, t, useApp } from '../web/lib.js';
import { regionFor } from '../core/regions.js';
import { Together, readLink } from '../core/hands.js';
import PAPERS from '../core/papers.js';
import { RingHost, ring, soon } from '../web/ring.js';
import { SITES, regionOf } from './places.js';
import { teeth as section } from './page.js';
import { doors, teeth } from './site.js';
import { ROOT } from './root.js';
/** The page a friend lands on: a letter that is too big for one, and a button to give a hand. Without a letter in the link it is simply the place to bring your own. */
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, folder = location.pathname.split('/').filter(Boolean).at(-2), cc = SITES[folder] ? folder : (await import('./site.js')).here(), s = SITES[cc], lang = s.lang; load({ settings: [{ id: 'me', lang, region: regionOf(cc, tz, navigator.language) ?? regionFor(tz, lang), tz }] }); await speakIn(lang);
const own = 'app' in document.documentElement.dataset ? ROOT.replace(/\/$/, '') : '', found = readLink(location.hash, own), over = first => { try { sessionStorage.setItem('meg-first', JSON.stringify(first)); } catch { /* then she starts with an empty line */ } location.assign('app' in document.documentElement.dataset ? `${ROOT}app/` : `${ROOT}get/`); };
document.getElementById('site').innerHTML = `<main>${section(PAPERS[cc], t, s.color)}</main><div id="over"></div>`; document.getElementById('site').className = 'handpage';
function Page() { useApp(); return html`<${RingHost} ...${doors(cc, s.color, o => over({ ...o, region: s.region, lang }))} /><div class="toasts">${app.toasts.map(x => html`<div key=${x.id} class="toast">${x.text}</div>`)}</div>`; }
render(html`<${Page} />`, document.getElementById('over')); teeth(cc); soon();
if (found?.back) { const { kept } = await import('../web/fight.js'), g = kept(); if (g && !g.turns.some(x => x.id === found.back.id)) g.turns.push(found.back); if (g) ring({ friend: g, own: true }); } else if (found) ring({ friend: new Together(found) }); else { const { kept } = await import('../web/fight.js'), g = kept(); if (g) ring({ friend: g, own: true }); }
document.documentElement.dataset.ready = '1';
