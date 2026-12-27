import { answerInvite, readInvite } from '../core/friends.js';
import { app, html, load, me, num, render, speakIn, t, toast, useApp, useEffect, useState } from '../web/lib.js';
import { regionFor, REGIONS } from '../core/regions.js';
import { ROOT } from './root.js';
import { whatOf } from './when.js';
/**
 * What somebody sees who got a link from a friend: a question and a few evenings. They tap what suits them and send it. No
 * account, no app, no cookie banner, because there is nothing to agree to. The answer is sealed for their friend's Meg.
 */
const KEY = 'meg.guest', mine = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } }, keep = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* a private window */ } };
function Guest({ code }) {
  useApp(); const o = readInvite(code), old = mine(), [on, setOn] = useState([]), [name, setName] = useState(old.name ?? ''), [state, setState] = useState(''); useEffect(() => { document.title = o ? t('i.asks', { name: o.n, what: whatOf(o) }) : 'Meg'; }, []);
  if (!o) return html`<main class="guest"><h1>${t('i.bad')}</h1></main>`; const say = o => s => new Intl.DateTimeFormat(me().lang, o).format(s), day = say({ weekday: innerWidth < 480 ? 'short' : 'long', day: 'numeric', month: 'long' }), hour = say({ timeStyle: 'short' }), flip = i => setOn(l => l.includes(i) ? l.filter(x => x !== i) : [...l, i]);
  const send = async e => { e.preventDefault(); setState('on'); const who = old.who ?? crypto.randomUUID().replaceAll('-', ''); keep({ name: name.trim(), who }); try { await answerInvite(o, { name: name.trim(), can: on, who }); setState('sent'); } catch { setState(''); toast(t('i.failed')); } };
  if (state === 'sent') return html`<main class="guest"><img src="${ROOT}art/sun-thumb.webp" alt="" width="150" height="150" /><h1>${t('i.thanks', { name: o.n })}</h1><p class="dim">${t('i.getd')}</p><div class="row wrap"><a class="go big" href="../">${t('i.get')}</a><button class="alt big" onClick=${() => setState('')}>${t('i.change')}</button></div></main>`;
  return html`<main class="guest"><img src="${ROOT}art/sun-raise.webp" alt="" width="120" height="120" /><h1>${t('i.asks', { name: o.n, what: whatOf(o) })}</h1><p class="dim">${t('i.pick')}</p><form class="guest" style="padding:0;margin:0;gap:18px" onSubmit=${send}><div class="slotlist">${o.slots.map((s, i) => html`<button type="button" key=${s} class=${on.includes(i) ? 'on' : ''} aria-pressed=${on.includes(i)} onClick=${() => flip(i)}><span>${day(s)}</span><small>${hour(s)}</small><img src="${ROOT}art/sun-thumb.webp" alt="" /></button>`)}</div><input value=${name} maxlength="40" autocomplete="given-name" placeholder=${t('i.you')} aria-label=${t('i.you')} onInput=${e => setName(e.target.value)} /><button class="go big" disabled=${!name.trim() || state === 'on'}>${t(on.length ? 'i.send' : 'i.none')}</button></form></main><div class="toasts">${app.toasts.map(x => html`<div key=${x.id} class="toast">${x.text}</div>`)}</div>`;
}
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, region = regionFor(tz, navigator.language); load({ settings: [{ id: 'me', lang: navigator.language, region, tz }] });
await speakIn(navigator.language).catch(() => speakIn(REGIONS[region].lang)); load({ settings: [{ id: 'me', lang: document.documentElement.lang || navigator.language, region, tz }] }); render(html`<${Guest} code=${location.hash} />`, document.getElementById('site')); document.documentElement.dataset.ready = '1';
