import { Icon, Switch, act, all, api, app, go, hand, html, me, set, t, toast, useApp, useEffect, useState } from './lib.js';
const save = p => act('settings', p), inApp = !!globalThis.desk;
const can = () => !app.caps.page && globalThis.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in globalThis, bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const who = () => { const u = navigator.userAgent; return `${/Edg\//.test(u) ? 'Edge' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'Browser'}, ${/iPhone|iPad/.test(u) ? 'iPhone' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Linux'}`; };
export async function startBell() { if (!can()) return; navigator.serviceWorker.addEventListener('message', e => { const at = e.data?.go; if (typeof at === 'string') at.startsWith('chat-') ? go('home', at.slice(5)) : go('home', 'main'); }); if (globalThis.Notification?.permission === 'granted') { const r = await navigator.serviceWorker.register('./sw.js').catch(() => null), s = await r?.pushManager.getSubscription().catch(() => null); set({ bell: !!s }); if (s) api.do('notify', { op: 'add', sub: s.toJSON(), name: who() }).catch(() => {}); } }
/** Asked for only after you press something that says so. Never on your first visit. */
export async function ring() {
  if (!can()) return toast(t('n.no')); if (await Notification.requestPermission() !== 'granted') return toast(t('n.denied'), 'bad');
  const r = await navigator.serviceWorker.register('./sw.js'); await navigator.serviceWorker.ready; const key = await act('notify', { op: 'key' });
  try { const s = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) }); await act('notify', { op: 'add', sub: s.toJSON(), name: who() }); set({ bell: true }); toast(t('n.on')); } catch { set({ bell: false }); toast(t('n.no')); }
}
export async function unring() { const r = await navigator.serviceWorker.getRegistration(), s = await r?.pushManager.getSubscription(); if (s) { await act('notify', { op: 'drop', endpoint: s.endpoint }); await s.unsubscribe(); } set({ bell: false }); }
/** A notice while a tab is open but you are somewhere else. */
export function chime(n) { if (!document.hidden || app.bell || globalThis.Notification?.permission !== 'granted') return; try { new Notification(n.title, { body: n.body, icon: './art/logo.png', tag: n.approval ?? 'fh' }).onclick = () => focus(); } catch { /* phones only allow the other kind */ } }

export function Bells() {
  useApp(); const s = me().notify ?? {}, up = x => save({ notify: x }), [v, setV] = useState(s.ntfy ?? ''); useEffect(() => setV(s.ntfy ?? ''), [s.ntfy]); if (app.caps.page) return null;
  const topic = s.ntfy && (/^https?:/.test(s.ntfy) ? s.ntfy : `https://ntfy.sh/${s.ntfy}`);
  return html`<section class="group"><h2 class="flush">${t('n.title')}</h2>${!inApp && html`<div class="row"><${Icon} n="bell" size=${48} /><span class="grow">${t('n.here')}<small class="dim block">${t(can() ? 'n.hered' : 'n.https')}</small></span><${Switch} on=${!!app.bell} set=${on => on ? ring() : unring()} label=${t('n.here')} /></div>`}
    <div class="row wrap"><${Icon} n="phone" size=${48} /><span class="grow">${t('n.phone')}<small class="dim block">${topic ? html`${t('n.sub')} <a href=${topic} target="_blank" rel="noopener noreferrer">${topic.replace(/^https?:\/\//, '')}</a>` : t('n.phoned')}</small></span>${s.ntfy ? html`<button class="txt" onClick=${() => up({ ntfy: '' })}>${t('remove')}</button>` : html`<button class="alt" onClick=${() => up({ ntfy: `meg-${[...crypto.getRandomValues(new Uint8Array(9))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('')}` })}>${t('n.make')}</button>`}</div>
    ${s.ntfy && html`<input id="s-ntfy" aria-label=${t('n.phone')} value=${v} onInput=${e => setV(e.target.value)} onChange=${e => up({ ntfy: e.target.value.trim() })} style="max-width:460px" />`}
    <div class="row"><${Icon} n="lock" size=${48} /><span class="grow">${t('n.details')}<small class="dim block">${t('n.detailsd')}</small></span><${Switch} on=${!!s.details} set=${details => up({ details })} label=${t('n.details')} /></div>
    ${(app.bell || s.ntfy) && html`<div class="row"><button class="alt" onClick=${async () => toast(await act('notify', { op: 'test' }) ? t('n.sent') : t('n.fail'))}>${t('n.test')}</button></div>`}</section>`;
}
/** One quiet line while something takes a while, for people who have not decided yet. */
export function BellOffer() {
  useApp(); const [, tick] = useState(0), busy = all('hands', h => h.now?.at && !h.now.needs)[0]; useEffect(() => { if (!busy) return; const x = setInterval(() => tick(n => n + 1), 3000); return () => clearInterval(x); }, [!!busy]);
  if (!busy || app.bell || inApp || me().notify?.asked || !can() || Notification.permission !== 'default' || Date.now() - busy.now.at < 20e3) return null; const done = () => save({ notify: { asked: true } });
  return html`<div class="offerline"><${Icon} n="bell" size=${26} /><span class="grow">${t('n.ask', { name: hand(busy.id)?.name })}</span><button class="alt" onClick=${() => { done(); ring(); }}>${t('n.yes')}</button><button class="txt" onClick=${done}>${t('n.not')}</button></div>`;
}
