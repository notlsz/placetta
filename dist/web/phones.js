import { Icon, act, app, html, t, useApp, useEffect, useState } from './lib.js';
import { qr } from './qr.js';
/** A code to point a camera at. Always black on white, because that is what cameras expect. */
export function Code({ text, size = 228 }) { const g = qr(text), n = g.length + 8, d = g.map((r, y) => r.map((on, x) => on ? `M${x + 4} ${y + 4}h1v1h-1z` : '').join('')).join(''); return html`<svg class="code" viewBox=${`0 0 ${n} ${n}`} width=${size} height=${size} shape-rendering="crispEdges" role="img" aria-label=${text}><rect width=${n} height=${n} fill="#fff" /><path d=${d} fill="#000" /></svg>`; }
/** Phones that may talk to the team, and a way to add one. */
export function PhoneCard() {
  useApp(); const [c, setC] = useState(null), [busy, setB] = useState(false), list = app.caps.mobile?.list ?? []; useEffect(() => { setC(null); }, [list.length]); useEffect(() => () => { act('phone', { op: 'unpair' }).catch(() => {}); }, []);
  const add = async () => { setB(true); try { setC(await act('phone', { op: 'pair' })); } catch { /* shown */ } setB(false); };
  return html`<section class="group"><h2>${t('y.ph')}</h2>${list.length > 0 && html`<div class="list">${list.map(p => html`<div class="item" key=${p.id}><${Icon} n="phone" size=${40} /><div><b>${p.name}</b><small>${t(p.hands ? 'y.ph.hands' : p.on ? 'y.ph.nohands' : 'y.ph.away')}</small></div><button class="txt" onClick=${() => act('phone', { op: 'drop', id: p.id })}>${t('remove')}</button></div>`)}</div>`}
    ${c ? html`<div class="card codecard"><${Code} text=${c.link} /><div class="stack"><p>${t('y.ph.scan')}</p><button class="alt" style="justify-self:start" onClick=${() => { setC(null); act('phone', { op: 'unpair' }); }}>${t('cancel')}</button></div></div>` : html`<div class="row"><${Icon} n="phone" size=${48} /><span class="grow">${list.length ? '' : t('y.phd')}</span><button class=${list.length ? 'alt' : 'go'} disabled=${busy} onClick=${add}>${t('y.ph.add')}</button></div>`}</section>`;
}
