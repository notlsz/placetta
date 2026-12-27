import { act, api, app, html, Icon, lead, set, t, toast, useApp, useEffect, useState } from './lib.js';
/**
 * Notes from a meeting, with no bot joining the call. Your own computer listens, a speech model writes the words
 * down a piece at a time, and when you stop, a teammate turns them into decisions, tasks and open questions.
 */
const M = { on: false, at: 0, words: [], jobs: [] }; export const canMeet = () => !!(api.listen && app.caps.files && navigator.mediaDevices && globalThis.MediaRecorder); const stamp = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export async function start() {
  if (M.on) return; try { M.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true } }); } catch { return toast(t('nomic'), 'bad'); }
  M.ctx = new AudioContext(); const out = M.ctx.createMediaStreamDestination(); M.ctx.createMediaStreamSource(M.mic).connect(out);
  // In the desktop app the other side of the call is recorded straight from the computer, where the system allows it.
  if (globalThis.desk) try { M.sys = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true }); for (const v of M.sys.getVideoTracks()) v.stop(); if (M.sys.getAudioTracks().length) M.ctx.createMediaStreamSource(new MediaStream(M.sys.getAudioTracks())).connect(out); } catch { /* the microphone still hears the room */ }
  Object.assign(M, { on: true, at: Date.now(), words: [], jobs: [] }); set({ meeting: M.at }); turn(out.stream);
}
function turn(stream) { const r = M.rec = new MediaRecorder(stream), bits = [], from = (Date.now() - M.at) / 1000, i = M.jobs.length; r.ondataavailable = e => bits.push(e.data); M.jobs.push(new Promise(ok => { r.onstop = async () => { if (M.on) turn(stream); const b = new Blob(bits, { type: r.mimeType }); try { if (b.size > 2000) { const { text } = await api.listen(b); if (text?.trim()) M.words[i] = `[${stamp(from)}] ${text.trim()}`; } } catch { M.lost = true; } ok(); }; })); r.start(); M.cut = setTimeout(() => r.state === 'recording' && r.stop(), 45000); }
export async function stop() {
  if (!M.on) return; M.on = false; clearTimeout(M.cut); if (M.rec.state === 'recording') M.rec.stop(); set({ meeting: 'writing' }); await Promise.all(M.jobs); for (const s of [M.mic, M.sys]) s?.getTracks().forEach(x => x.stop()); M.ctx.close(); M.sys = null; set({ meeting: null }); const text = M.words.filter(Boolean).join('\n'); if (!text) return toast(t('noheard'), 'bad');
  const b = btoa(Array.from(new TextEncoder().encode(text), c => String.fromCharCode(c)).join('')), f = await act('putFile', { handId: lead().id, name: `meeting ${new Date(M.at).toISOString().slice(0, 16).replace(/[T:]/g, '-')}.txt`, data: b }); await act('send', { threadId: 'main', text: t('meetdo'), files: [f] });
}
export function Meeting() { useApp(); const [, tick] = useState(0); useEffect(() => { if (typeof app.meeting !== 'number') return; const x = setInterval(() => tick(n => n + 1), 1000); return () => clearInterval(x); }, [app.meeting]); if (!app.meeting) return null; const busy = app.meeting === 'writing'; return html`<div class="meeting" data-skip><${Icon} n="mic" size=${34} /><b class="grow">${t('meeting')}</b><span class="dim">${busy ? t('working') : stamp((Date.now() - app.meeting) / 1000)}</span><button class="go" disabled=${busy} onClick=${stop}>${t('meetstop')}</button></div>`; }
