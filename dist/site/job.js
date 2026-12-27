import { app, html, load, render, speakIn, t, useApp } from '../web/lib.js';
import { regionFor } from '../core/regions.js';
import { pageOf } from '../core/share.js';
import { script, unpack } from '../core/job.js';
import { ready } from '../core/jobs.js';
import { Job } from '../web/job.js';
import { writer } from '../web/writer.js';
import { SITES } from './places.js';
import { ROOT, base, passed } from './root.js';
/** The desk somebody has sent, on a page of its own. The buttons speak the language of whoever opens it, the desk the one it was written in. */
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, region = regionFor(tz, navigator.language), cc = pageOf(region, navigator.language), { lang } = SITES[cc]; load({ settings: [{ id: 'me', lang, region, tz }] }); app.caps = { site: base() }; await speakIn(lang);
const link = base() ? passed(cc) : undefined, works = 'app' in document.documentElement.dataset, cloud = works ? ROOT.replace(/\/$/, '') : undefined;
/** Which one it is stands in the address: a prepared one, one from the shelf of the cloud, or all of it behind the #. */
const sent = async () => { const p = location.pathname, own = /\/([a-z]{2}(?:-[a-z]{2,3})?)\/job\/(\d)\//.exec(p), kept = /\/j\/(\w{8,12})$/.exec(p); if (own) return (await ready(own[1]))[own[2]] ?? null; if (kept) { const r = await fetch(`${cloud ?? ''}/api/day/${kept[1]}`).catch(() => null), s = r?.ok ? script(await r.text()) : null; return s && !s.no ? { ...s, id: kept[1] } : null; } return unpack(location.hash); };
const [given, ask, jobs] = await Promise.all([sent(), writer({ lang, region, cloud }), ready(cc)]);
/** What somebody would really hand over goes to Meg herself, on the shelf of this window. */
const real = ({ text }) => { try { sessionStorage.setItem('meg-first', JSON.stringify({ text, region, lang })); } catch { /* then she starts with an empty line */ } location.assign(`${ROOT}${works || 'own' in document.documentElement.dataset ? 'app' : 'get'}/`); };
function Page() { useApp(); return html`<main class="day"><${Job} cc=${cc} region=${region} given=${given} ask=${ask} jobs=${jobs} link=${link} onReal=${real} /><p class="small">${t('jb.small')}</p></main><div class="toasts">${app.toasts.map(x => html`<div key=${x.id} class="toast">${x.text}</div>`)}</div>`; }
render(html`<${Page} />`, document.getElementById('site')); document.documentElement.dataset.ready = '1';
