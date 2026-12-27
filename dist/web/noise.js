/** The sounds of the fight, made on the spot from plain waves, so there is nothing to load. They go to the ear and, while a film is being made, into the film. */
const STEP = [0, 2, 4, 7, 9]; const note = n => 392 * 2 ** ((STEP[n % 5] + 12 * Math.floor(n / 5)) / 12);
export class Noise {
  constructor() { const A = globalThis.AudioContext ?? globalThis.webkitAudioContext; if (!A) return; const c = this.c = new A(); this.out = c.createGain(); this.out.gain.value = .75; const press = c.createDynamicsCompressor(); press.threshold.value = -14; press.ratio.value = 5; this.end = press; this.out.connect(press); press.connect(this.ear = c.createGain()); this.ear.connect(c.destination); const n = c.sampleRate, b = this.hiss = c.createBuffer(1, n, n), d = b.getChannelData(0); let r = 22222; for (let i = 0; i < n; i++) { r = (r * 16807) % 2147483647; d[i] = r / 1073741823.5 - 1; } }
  /** Only a tap may switch sound on, so this is called from one. */
  wake() { if (this.c?.state === 'suspended') this.c.resume().catch(() => {}); }
  mute(on) { if (this.ear) this.ear.gain.value = on ? 0 : 1; }
  /** The same sound as a track for a film. */
  track() { if (!this.c?.createMediaStreamDestination) return null; const d = this.c.createMediaStreamDestination(); this.end.connect(d); return { track: d.stream.getAudioTracks()[0], drop: () => { try { this.end.disconnect(d); } catch { /* gone already */ } } }; }
  tone(type, from, to, secs, vol, at = 0, more) { const c = this.c, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + secs); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + secs); o.connect(g); (more ? g.connect(more) : g).connect(this.out); o.start(t); o.stop(t + secs + .02); }
  rush(kind, from, to, secs, vol, at = 0, q = 1) { const c = this.c, t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.hiss; s.loop = true; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + secs); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + secs); s.connect(f).connect(g).connect(this.out); s.start(t, (from * 7 % 90) / 100); s.stop(t + secs + .02); }
  play(k, n = 0) {
    if (!this.c || this.c.state !== 'running') return;
    if (k === 'stamp') { this.tone('sine', 170, 52, .1, .9); this.rush('lowpass', 2400, 500, .05, .55); this.tone('triangle', note(n), note(n), .11, .16, .01); }
    if (k === 'big') { this.tone('sine', 150, 40, .2, 1); this.rush('lowpass', 3000, 400, .1, .8); this.tone('triangle', note(n), note(n) * 1.5, .22, .22, .01); }
    if (k === 'pop') { this.tone('sine', 190, 60, .09, .8); this.rush('bandpass', 900, 4200, .16, .7, 0, .8); this.tone('triangle', note(n + 2), note(n + 2), .16, .2, .02); }
    if (k === 'miss') this.rush('bandpass', 700, 300, .07, .16, 0, 2);
    if (k === 'spit') { this.tone('sawtooth', 240, 90, .13, .2); this.rush('bandpass', 1500, 500, .1, .2); }
    if (k === 'bite') { this.tone('square', 130, 60, .08, .5); this.tone('square', 150, 50, .1, .5, .12); this.rush('highpass', 1800, 900, .1, .5, .12); }
    if (k === 'wake') { this.tone('sine', 210, 640, .16, .35); this.tone('sine', 520, 330, .14, .25, .15); }
    if (k === 'roar') { for (const [f, v] of [[96, .42], [143, .3], [61, .5]]) this.tone('sawtooth', f, f * .55, .8, v); this.rush('lowpass', 1400, 240, .8, .7); for (let i = 0; i < 9; i++) this.rush('bandpass', 420, 260, .05, .5, .04 + i * .07, 1.2); }
    if (k === 'grab') for (let i = 0; i < 4; i++) { this.tone('sine', 230, 90, .07, .7, i * .06); this.rush('lowpass', 1800, 500, .05, .5, i * .06); }
    if (k === 'blow') { this.tone('sine', 120, 28, .7, 1, .13); this.rush('lowpass', 2600, 160, .5, 1, .13); this.rush('highpass', 5200, 2600, .9, .32, .15); }
    if (k === 'crumple') for (let i = 0; i < 12; i++) this.rush('bandpass', 1600 + i * 313 % 2600, 900, .03, .55, i * .024 + (i * 7 % 5) * .004, 1.4);
    if (k === 'bell') [329.63, 261.63, 293.66, 196].forEach((f, i) => { this.tone('sine', f, f, 1.5, .3, i * .42); this.tone('sine', f * 2.76, f * 2.74, .7, .07, i * .42); this.tone('triangle', f * 2, f * 2, .9, .08, i * .42); });
    if (k === 'back') this.rush('bandpass', 380, 2600, .8, .3, 0, 1.2);
    if (k === 'tada') [0, 4, 7, 12, 16].forEach((s, i) => { this.tone('triangle', 523 * 2 ** (s / 12), 523 * 2 ** (s / 12), .5, .24, i * .07); this.tone('square', 261.6 * 2 ** (s / 12), 261.6 * 2 ** (s / 12), .3, .05, i * .07); });
  }
  /** A small beat under it all: it starts when the letter opens its mouth. */
  beat(on) { clearInterval(this.loop); this.loop = null; if (!on || !this.c) return; const bpm = 132, s = 60 / bpm / 2, bass = [55, 0, 55, 65.4, 0, 55, 73.4, 65.4, 49, 0, 49, 58.3, 0, 49, 65.4, 73.4]; let i = 0, t = this.c.currentTime + .06; const go = () => { while (t < this.c.currentTime + .22) { const at = t - this.c.currentTime; if (i % 2 === 0) this.tone('sine', 140, 42, .13, i % 4 === 0 ? .55 : .3, at); else this.rush('highpass', 7000, 6000, .035, .16, at); if (i % 8 === 4) this.rush('bandpass', 1900, 1200, .1, .3, at, .8); const b = bass[i % 16]; if (b) this.tone('sawtooth', b * 2, b * 2, s * .8, .11, at); t += s; i++; } }; go(); this.loop = setInterval(go, 80); }
  close() { this.beat(false); this.c?.close().catch(() => {}); this.c = null; }
}
