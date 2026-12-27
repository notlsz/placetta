import { api, app, changed, html, Icon, set, Switch, t, toast, useApp, useState } from './lib.js';
/**
 * The phone around this page, when it runs inside the Android app. The app hands a private line to the top page only:
 * a message from any other page or frame has a sender, and is ignored.
 */
let port = null, n = 0; const wait = new Map(), queue = [], ears = new Map(), send = o => port ? port.postMessage(JSON.stringify(o)) : queue.push(o);
export const pocket = { on: /MegApp\//.test(globalThis.navigator?.userAgent ?? ''), alone: globalThis.location?.hostname === 'meg.local', state: {} };
export const ask = (op, a = {}) => new Promise((ok, no) => { const id = ++n; wait.set(id, { ok, no }); send({ id, op, a }); });
export const onApp = (ev, f) => { ears.set(ev, f); return () => ears.delete(ev); };
const b64 = async x => { const b = x instanceof Blob ? new Uint8Array(await x.arrayBuffer()) : typeof x === 'string' ? new TextEncoder().encode(x) : new Uint8Array(x.buffer ?? x); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

/** The network by way of the app. It works like fetch, answers in pieces, and can be stopped. */
export function reach(url, { method = 'GET', headers = {}, body, signal, outside } = {}) {
  return new Promise((ok, no) => {
    const id = ++n, h = headers instanceof Headers ? Object.fromEntries(headers) : headers; let c; const stop = () => { ask('stop', { id }).catch(() => {}); wait.delete(id); const e = signal?.reason ?? new DOMException('stopped', 'AbortError'); no(e); try { c?.error(e); } catch { /* over */ } }; if (signal?.aborted) return no(signal.reason); signal?.addEventListener('abort', stop, { once: true });
    const over = () => { wait.delete(id); signal?.removeEventListener('abort', stop); }, stream = new ReadableStream({ start(x) { c = x; }, cancel() { ask('stop', { id }).catch(() => {}); over(); } });
    wait.set(id, { more: true, head: x => { const r = new Response([204, 304].includes(x.status) ? null : stream, { status: Math.max(200, x.status), headers: Object.entries(x.headers).filter(([k]) => /^(content-type|location|retry-after|x-|anthropic|openai)/.test(k)) }); Object.defineProperty(r, 'url', { value: x.url }); ok(r); }, part: x => { try { c.enqueue(unb64(x)); } catch { /* nobody reads it */ } }, done: () => { over(); try { c.close(); } catch { /* closed */ } }, no: e => { over(); no(new TypeError(e.message)); try { c.error(e); } catch { /* over */ } } });
    send({ id, op: 'fetch', a: { url: String(url), method, headers: h, ...(body != null ? { body: String(body) } : {}), ...(outside ? { outside: true } : {}) } });
  });
}
export function join() {
  if (!pocket.on) return; addEventListener('message', e => {
    if (e.source || e.data !== 'meg' || !e.ports?.[0]) return; port = e.ports[0];
    port.onmessage = m => { const o = JSON.parse(m.data); if (o.ev) { if (o.ev === 'state') { pocket.state = o.v; changed(); } ears.get(o.ev)?.(o.v); return; } const w = wait.get(o.re); if (!w) return; if (w.more) { if (o.error) w.no(new Error(o.error)); else if (o.head) w.head(o.head); else if (o.part) w.part(o.part); else if (o.done) w.done(); return; } wait.delete(o.re); o.error ? w.no(new Error(o.error)) : w.ok(o.v); };
    for (const q of queue.splice(0)) port.postMessage(JSON.stringify(q)); ask('state').then(s => { pocket.state = s; changed(); });
  });
}
/** Ears, voice, downloads and sharing come from the phone. */
export function lend() {
  if (!pocket.on) return; const lang = () => document.documentElement.lang; api.download = async (name, data, type) => { try { toast(await ask('save', { name, type, data: await b64(data) })); } catch { toast(t('x.nosave'), 'bad'); } };
  api.say = s => ask('say', { text: s, lang: lang() }).catch(() => {}); api.sayStop = () => ask('quiet').catch(() => {});
  api.dictate = ({ partial, final, end }) => { onApp('words', w => { w.last ? (final(w.text), app.live ? ask('listen', { lang: lang() }) : end()) : partial(w.text); }); onApp('deaf', why => { end(); if (why === 'permission') toast(t('nomic'), 'bad'); else if (why !== 'nothing') toast(t('nomic0'), 'bad'); }); return ask('listen', { lang: lang() }); }; api.dictateStop = () => ask('stoplisten').catch(() => {});
  onApp('share', s => set({ view: 'home', id: 'main', panel: null, shared: { passed: s.text ?? '', file: s.image ? { name: 'photo.jpg', type: 'image/jpeg', data: s.image } : null } })); onApp('thread', id => set({ view: 'home', id }));
}
/** In Settings: what this phone lends to the team. */
export function ThisPhone() {
  useApp(); const s = pocket.state, line = (icon, name, more, end) => html`<div class="row"><${Icon} n=${icon} size=${48} /><span class="grow">${name}<small class="dim block">${more}</small></span>${end}</div>`; if (!pocket.on) return null;
  return html`<section class="group"><h2>${s.model || t('y.ph')}</h2><div class="stack" style="gap:18px">${line('phone', t('y.a.hands'), t('y.a.handsd'), html`<${Switch} on=${!!s.hands} label=${t('y.a.hands')} set=${() => ask('hands')} />`)}${!s.hands && s.sdk >= 33 && html`<p class="dim small" style="margin:-8px 0 0 60px">${t('y.a.grey')} <button class="txt" style="color:var(--link);min-height:0;display:inline;padding:0" onClick=${() => ask('info')}>${t('y.a.greygo')}</button></p>`}${line('bell', t('y.a.heard'), t('y.a.heardd'), html`<${Switch} on=${!!s.heard} label=${t('y.a.heard')} set=${on => ask('heard', { on }).then(v => { pocket.state = v; changed(); })} />`)}<div class="row"><button class="alt" onClick=${() => ask('forget')}>${t('y.a.forget')}</button></div></div></section>`;
}
/** One quiet line above the bar, the first time: may they use the apps here? */
export function HandsOffer() { useApp(); const [gone, setGone] = useState(() => { try { return !!localStorage.getItem('fh-hands'); } catch { return false; } }), done = () => { try { localStorage.setItem('fh-hands', '1'); } catch { /* asked again next time */ } setGone(true); }; if (!pocket.on || gone || !pocket.state.model || pocket.state.hands) return null; return html`<div class="offerline"><${Icon} n="phone" size=${26} /><span class="grow">${t('y.a.hands')}?</span><button class="alt" onClick=${() => { done(); ask('hands'); }}>${t('n.yes')}</button><button class="txt" onClick=${done}>${t('n.not')}</button></div>`; }
