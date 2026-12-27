import { app, api, me, set, t, toast } from './lib.js';
import { unfinished, voicesFor } from '../core/sound.js';
/**
 * Talking and listening. If speech is installed on this computer, that is used and nothing leaves it. Otherwise it is
 * whatever the device has: the browser's own speech, a page's dictation, or a Whisper server.
 * Words show up while you are still speaking, and "stop" works in the middle of a sentence.
 */
export const voice = { on: false, words: '', native: globalThis.desk ? null : globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition };
const QUICK = /^[^\p{L}\p{N}]*(stop|halt|停|停止|停下|止めて|ストップ|멈춰|para|alto|arr[êe]te|stopp|ferma|pare|dur|kes|berhenti|henti|przestań|stój|sluta|stans|oprește|opreste|tigil|ihinto|dừng(?: lại)?|قف|قفي|توقفي?|עצור|עצרי|תעצרי|די|หยุด|रुको|रुकिए|बस|থামো|থামুন)[^\p{L}\p{N}]*$/iu;
export const near = () => !!(app.caps.speech?.here && api.ear && navigator.mediaDevices);
/** Someone else's ears: an OpenAI key, or a Whisper server of your own. */
const writes = () => !!(api.listen && navigator.mediaDevices && (me().listen?.provider || me().providers?.some(p => p.kind === 'openai')));
/**
 * Can it hear you right now, with nothing to ask first? A browser's own speech may send your voice to its maker, so
 * where this computer could do it alone, that is offered once before the browser's is used.
 */
export const hears = () => near() || !!api.dictate || (!!voice.native && (!!me().browserVoice || !app.caps.speech?.can)) || writes();
export const canListen = () => hears() || !!voice.native || !!app.caps.speech?.can;
/** Opens the microphone, or says plainly why it cannot. */
async function mic() { try { return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { toast(t(e.name === 'NotFoundError' ? 'nomic0' : 'nomic'), 'bad'); return null; } }
export async function listen(onWords, onDone, { answer = false, threadId = 'main' } = {}) {
  if (voice.on) return hush(); hushVoice(); if (!hears()) return set({ setup: 'speech', after: () => listen(onWords, onDone, { answer, threadId }) });
  const live = (w, done) => { voice.words = w; if (QUICK.test(w.trim().split(/[.!?。！？]/).filter(Boolean).at(-1) ?? '')) { api.do('stop', { threadId, all: true }); hushVoice(); onWords(''); voice.words = ''; if (!app.live && !answer) hush(); return true; } onWords(w); if (done && w.trim()) { voice.words = ''; onDone(w.trim()); } };
  if (near()) return here(live, { answer, threadId });
  if (api.dictate) { let base = ''; try { await api.dictate({ partial: w => live(base + w), final: w => { base += w; live(base, true); base = ''; }, end: () => { voice.on = false; set({ listening: false }); } }); voice.on = true; set({ listening: true }); } catch { toast(t('needcomputer')); } return; }
  if (voice.native && (me().browserVoice || !app.caps.speech?.can)) {
    const r = voice.rec = new voice.native(); r.lang = me().lang; r.continuous = true; r.interimResults = true; voice.on = true; set({ listening: true });
    r.onresult = e => { let a = '', fin = true; for (let i = e.resultIndex; i < e.results.length; i++) { a += e.results[i][0].transcript; fin &&= e.results[i].isFinal; } live(a, fin); };
    r.onend = () => { if (voice.on && app.live) try { r.start(); return; } catch { /* done */ } voice.on = false; set({ listening: false }); }; r.onerror = e => { if (['no-speech', 'aborted'].includes(e.error)) return; voice.on = false; set({ listening: false, talking: null }); if (writes()) return record(live); if (e.error === 'network' && app.caps.speech?.can) return set({ setup: 'speech', after: null }); toast(t({ 'audio-capture': 'nomic0', 'not-allowed': 'nomic', 'service-not-allowed': 'nomic' }[e.error] ?? 'needcomputer'), 'bad'); }; r.start(); return;
  }
  if (api.listen) return record(live);
}
/** On this computer: the sound goes to the speech engine next door and the words come back while you talk. */
async function here(live, o) {
  const s = await mic(); if (!s) return;
  voice.on = true; voice.stream = s; voice.muted = false; set({ listening: true, talking: o.answer ? Date.now() : null }); const c = voice.ctx = new AudioContext(); await c.audioWorklet.addModule('./ear.js'); if (!voice.on) return;
  const w = new AudioWorkletNode(c, 'ear', { numberOfOutputs: 0, channelCount: 1, channelCountMode: 'explicit' }); c.createMediaStreamSource(s).connect(w); let said = '', wait, ready = false; const early = [];
  const send = () => { clearTimeout(wait); const x = said.trim(); said = ''; if (x) live(x, true); };
  api.onWords = (text, final) => {
    if (!voice.on) return;
    if (player.on && echo(text)) return; if (player.on && /[\p{L}\p{N}]{2}/u.test(text)) hushVoice();
    clearTimeout(wait); const all = [said, text].filter(Boolean).join(/[\u3040-\u30ff\u3400-\u9fff]$/.test(said) ? '' : ' '); if (live(all, false)) { said = ''; return; } if (!final) return; said = all; if (!said) return;
    // Most pauses end a thought. If this one clearly does not, give it a moment before getting to work.
    if (unfinished(said)) wait = setTimeout(send, 1500); else send();
  };
  api.onVoice = on => { if (!voice.on) return; if (on) { clearTimeout(wait); if (player.on) player.quiet(.25); } else if (said) wait = setTimeout(send, 1500); else player.quiet(1); };
  w.port.onmessage = e => { if (voice.muted) return; voice.level = e.data.peak; const b = new Uint8Array(e.data.pcm.byteLength + 2); b[0] = 2; b.set(new Uint8Array(e.data.pcm), 2); ready ? api.raw(b) : early.push(b); };
  try { await api.ear({ on: true, ...o }); ready = true; for (const b of early) api.raw(b); } catch (e) { toast(e.message, 'bad'); hush(); }
}
/** Hears itself through the speakers? Then those are not your words. */
const bare = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), echo = text => { const a = bare(text), b = bare(player.words.slice(-3).join(' ')); if (!a) return true; if (b.includes(a)) return true; const w = a.split(' '); return w.length > 3 && w.filter(x => b.includes(x)).length / w.length > .75; };

/** Plays speech piece by piece as it arrives, with no gaps between them. */
export const makePlayer = (gap = .12, tell) => ({ on: false, words: [], next: 0, live: new Set(),
  add(rate, pcm) { const c = this.ctx ??= new AudioContext(); c.resume?.(); this.gain ??= (() => { const g = c.createGain(); g.connect(c.destination); return g; })(); const b = c.createBuffer(1, pcm.length, rate), d = b.getChannelData(0); for (let i = 0; i < pcm.length; i++) d[i] = pcm[i] / 32768; const n = c.createBufferSource(); n.buffer = b; n.connect(this.gain); this.next = Math.max(c.currentTime + .03, this.next); n.start(this.next); this.lines = [...(this.lines ?? []).filter(l => l.to > c.currentTime), { at: this.next, to: this.next + b.duration, text: this.words.at(-1) ?? '' }]; this.next += b.duration + gap; this.live.add(n); this.quiet(1); if (!this.on) { this.on = true; tell?.(true); } n.onended = () => { this.live.delete(n); if (!this.live.size && this.on) { this.on = false; this.words = []; tell?.(false); } }; },
  /** The sentence being heard right now. */
  now() { const t = this.ctx?.currentTime ?? 0; return this.on ? (this.lines ?? []).findLast(l => l.at <= t)?.text ?? '' : ''; },
  quiet(v) { this.gain?.gain.setTargetAtTime(v, this.ctx.currentTime, .04); }, stop() { for (const n of this.live) { n.onended = null; try { n.stop(); } catch { /* already over */ } } this.live.clear(); this.next = 0; this.words = []; if (this.on) { this.on = false; tell?.(false); } } });
export const player = makePlayer(.12, speaking => set({ speaking }));
api.onSound = b => { const d = new DataView(b.buffer, b.byteOffset); player.add(d.getUint32(4, true), new Int16Array(b.buffer.slice(b.byteOffset + 8))); }; api.onSaying = text => player.words.push(text); api.onAloud = text => say(text, true);
export const mute = on => { voice.muted = on; set({ muted: on }); };

/** Records until you pause, then has it written down. */
async function record(live) {
  const s = await mic(); if (!s) return; const a = new AudioContext(), n = a.createAnalyser(); a.createMediaStreamSource(s).connect(n); const buf = new Uint8Array(n.fftSize); voice.on = true; voice.stream = s; set({ listening: true });
  while (voice.on) { const m = new MediaRecorder(s), parts = []; m.ondataavailable = e => parts.push(e.data); m.start(); let spoke = 0, quiet = 0; const t0 = Date.now(); while (voice.on && Date.now() - t0 < 30e3) { await new Promise(r => setTimeout(r, 60)); n.getByteTimeDomainData(buf); const v = Math.sqrt(buf.reduce((x, b) => x + (b - 128) ** 2, 0) / buf.length); if (v > 5) { spoke++; quiet = 0; } else if (spoke > 3 && ++quiet > 12) break; } await new Promise(r => { m.onstop = r; m.stop(); }); if (spoke > 3) { const { text } = await api.listen(new Blob(parts, { type: m.mimeType })).catch(() => ({})); if (text) live(text, true); } if (!app.live) break; }
  s.getTracks().forEach(x => x.stop()); a.close(); voice.on = false; set({ listening: false });
}
export function hush() { const was = voice.on; voice.on = false; voice.rec?.stop(); voice.stream?.getTracks().forEach(x => x.stop()); voice.ctx?.close().catch(() => {}); if (voice.ctx && was) { hushVoice(); api.ear?.({ on: false }).catch(() => {}); } voice.ctx = null; voice.rec = null; voice.muted = false; api.dictateStop?.(); set({ listening: false, talking: null, muted: false }); }
export const hushVoice = () => { if (player.on) { player.stop(); api.mouth?.({}); } api.sayStop?.(); globalThis.speechSynthesis?.cancel(); };
/** Reads an answer aloud, without the Markdown. */
export function say(text, ask = false, voice) { if (!ask && !me().voice || !text) return; if (app.caps.speech?.here && app.caps.speech.speaks !== false && api.mouth) return api.mouth({ text: text.slice(0, 1600), voice }); const s = text.replace(/```[\s\S]*?```/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/https?:\S+/g, '').replace(/[*_#`>|]/g, '').trim().slice(0, 900); if (!s) return; if (api.say) return api.say(s); if (!globalThis.speechSynthesis) return; hushVoice(); const u = new SpeechSynthesisUtterance(s); u.lang = me().lang; const v = voicesFor(speechSynthesis.getVoices(), me().lang); if (!v.length && /^zh-HK/.test(me().lang) && speechSynthesis.getVoices().length) { toast(t('novoice')); return; } u.voice = v[0] ?? null; u.rate = 1.08; u.onstart = () => { player.words.push(s); player.on = true; set({ speaking: true }); }; u.onend = u.onerror = () => { player.on = false; set({ speaking: false }); }; speechSynthesis.speak(u); }
