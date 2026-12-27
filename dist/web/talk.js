import { Hand, Icon, act, all, app, clock, hand, html, lead, me, num, one, set, t, useApp, useEffect, useState } from './lib.js';
import { hears, hush, listen, mute, player, say, voice } from './voice.js';

const gb = n => new Intl.NumberFormat(me().lang, { style: 'unit', unit: n > 9e8 ? 'gigabyte' : 'megabyte', maximumFractionDigits: 1 }).format(n > 9e8 ? n / 1024 ** 3 : Math.round(n / 1024 ** 2));
export const long = ms => { const s = Math.round(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60); return h ? `${h}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${m}:${String(s % 60).padStart(2, '0')}`; };
const whose = id => { const th = one('threads', id); return th?.kind === 'hand' || th?.kind === 'group' ? hand(th.members[0]) ?? lead() : hand(id) ?? lead(); };

/** Talk with a teammate like you would on the phone. You can cut in at any time. */
export async function startTalk(threadId = 'main') {
  if (app.talking) return hush(); if (!hears()) return set({ setup: 'speech', after: () => startTalk(threadId) });
  await listen(w => set({ heard: w }), text => { set({ heard: '' }); act('send', { threadId, text, spoken: true }).catch(() => {}); }, { answer: true, threadId }); if (app.listening) set({ talkTo: threadId, talking: app.talking ?? Date.now(), heard: '' });
}
/** It takes the place of the text box in the chat you are talking in, and floats when you look at something else. */
export function TalkBar({ inline }) {
  useApp(); const [, tick] = useState(0), here = app.view === 'home' && (app.id ?? 'main') === app.talkTo, on = !!app.talking && !app.live && (inline ? here : !here); useEffect(() => { if (!on) return; const x = setInterval(() => tick(n => n + 1), 300); return () => clearInterval(x); }, [on]); if (!on) return null; const h = whose(app.talkTo), busy = !!h?.now;
  return html`<div class=${`talk ${inline ? 'inline' : ''}`} role="region" aria-label=${t('voicechat')} data-skip><div class="row"><${Hand} h=${h} as=${app.speaking ? 'raise' : busy ? 'point' : 'rest'} still=${!busy && !app.speaking} size=${72} /><div class="grow"><b>${h.name}</b><p class="dim talkline">${app.muted ? t('muted') : app.heard || player.now() || (busy ? t('working') : t('listening'))}</p></div><small class="dim">${long(Date.now() - app.talking)}</small></div><div class="row"><button class="alt grow" aria-pressed=${!!app.muted} onClick=${() => mute(!app.muted)}>${t(app.muted ? 'unmute' : 'mute')}</button>${busy && html`<button class="alt grow" onClick=${() => act('stop', { threadId: app.talkTo })}>${t('stop')}</button>`}<button class="go grow" onClick=${hush}>${t('hangup')}</button></div></div>`;
}
/** What is left in the chat afterwards: how long you talked, and every word if you want it. */
export function TalkCard({ m, k }) {
  const [open, setOpen] = useState(false), lines = all('messages', x => x.threadId === m.threadId && x.at >= k.from && x.at <= m.at && x.text && x.id !== m.id).sort((a, b) => a.at - b.at);
  return html`<section class="card local"><div class="row"><${Icon} n="phone" size=${40} /><div class="grow"><b>${t('voicechat')}</b><small class="dim">${long(k.ms)}</small></div>${lines.length > 0 && html`<button class="alt" aria-expanded=${open} onClick=${() => setOpen(!open)}>${t('transcript')}</button>`}</div>${open && html`<${Lines} list=${lines.map(x => ({ who: x.from === 'you' ? me().name || t('you') : hand(x.from)?.name ?? '', at: x.at, text: x.text }))} />`}</section>`;
}
export const Lines = ({ list }) => html`<div class="script">${list.map(l => html`<div><small class="dim">${typeof l.at === 'number' && l.at > 1e11 ? clock(l.at) : l.at ?? ''}</small><p><b>${l.who}</b> ${l.text}</p></div>`)}</div>`;

/** One button to give this computer ears and a voice. */
export function SpeechSetup({ onDone }) {
  useApp(); const s = app.caps.speech, [v, setV] = useState(null); if (!s?.can) return null; const b = s.busy, on = b && !b.error, vs = me().voiceId ?? 0;
  const hear = id => { act('settings', { voiceId: id }); setV(id); say(t('voicetry'), true); };
  return html`<div class="local"><div class="row"><${Icon} n="mic" size=${44} /><div class="grow"><b>${t('speech')}</b><small class="dim">${t('speech1')}</small></div>${on ? html`<button type="button" class="alt" onClick=${() => act('speech', { op: 'cancel' })}>${t('cancel')}</button>` : s.here ? html`<button type="button" class="txt" onClick=${() => act('speech', { op: 'remove' })}>${t('remove')}</button>` : html`<button type="button" class="go" onClick=${() => act('speech', { op: 'install' }).then(() => {}).catch(() => {})}>${t('home.get', { size: gb(s.size) })}</button>`}</div>${on && html`<div class="row"><span class="bits grow" role="progressbar" aria-valuenow=${Math.round(b.got / b.total * 100)} aria-valuemin="0" aria-valuemax="100"><i style=${{ width: `${b.got / b.total * 100}%` }}></i></span><small class="dim fixed">${num(Math.min(100, Math.round(b.got / b.total * 100)))}%</small></div>`}${b?.error && html`<p class="bad">${b.error}</p>`}
    ${s.here && s.voices > 1 && html`<div class="chips" role="radiogroup" aria-label=${t('speech')}>${Array.from({ length: s.voices }, (_, i) => html`<button type="button" role="radio" aria-checked=${vs === i} class=${vs === i ? 'on' : ''} onClick=${() => hear(i)}>${num(i + 1)}</button>`)}</div>`}${s.here && html`<label class="row"><span class="grow">${t('voicespeed')}</span><input id="s-vspeed" type="range" min="0.8" max="1.5" step="0.05" value=${me().voiceSpeed ?? 1.05} onChange=${e => { act('settings', { voiceSpeed: +e.target.value }); say(t('voicetry'), true); }} /></label>`}${onDone && html`<button type="button" class="alt" onClick=${onDone}>${t('close')}</button>`}</div>`;
}
/** Opens when someone asks for something this computer does not have yet. */
export function Setup() { useApp(); return app.setup === 'speech' ? html`<div class="veil" onClick=${e => e.target === e.currentTarget && set({ setup: null, after: null })}><div class="sheetup"><h2>${t('talk')}</h2><${Ways} /></div></div>` : null; }
/** Where your voice should go: nowhere, or to the maker of your browser. It asks once. */
export function Ways() {
  useApp(); const next = app.after, here = app.caps.speech?.here, close = () => set({ setup: null, after: null }), start = async () => { close(); await next?.(); };
  return html`<${SpeechSetup} />${!here && next && voice.native && html`<div class="row"><small class="dim grow">${t('voice.b1')}</small><button type="button" class="alt" onClick=${async () => { await act('settings', { browserVoice: true }); start(); }}>${t('voice.b')}</button></div>`}<div class="row">${here && next && html`<button type="button" class="go" onClick=${start}>${t('talk')}</button>`}<button type="button" class="alt" onClick=${close}>${t('close')}</button></div>`;
}
