/* The sound of /ask, for whoever turns it on: a real violin concerto, Mendelssohn's in E minor, played by the page (scripts/play-sound
   says who recorded it, who may use it, and how it is cut and mapped).

   The music leads and the picture follows. Each round has its own passage, and the map (ask-sound.json) knows where every note of
   the violin is and which are the strong ones: the first strong note is the first light, every light after it lands on a note, and
   the name comes on where the phrase ends (`score`). So nothing waits for a beat: the passage begins when the round does, at the
   place that makes it fit. Before anybody types, the orchestra murmurs its two bars, waiting for the soloist, as it does in the hall.
   The same map moves the lights when the sound is off.

   Nothing is loaded or made until `start`, which only a press or a key may call. One file holds it all, and says where the music
   begins with a click nobody hears, since every browser unpacks an mp3 a few hundredths of a second differently. */
import MAP from "./ask-sound.json";
import type { Plan, Score } from "./askShow";
type Spot = [number, number];
/** A passage: where it is in the file and how long, its violin's notes, which of them are strong, and where the first light belongs. Seconds from its start. */
type Passage = { at: Spot; lead: number; notes: number[]; strong: number[] };
const M = MAP as unknown as { mark: number; idle: Spot; rounds: Passage[]; yes: Spot; one: Record<string, Spot> };

/** Which notes the lights land on: one each while there are enough of them soon enough, and then several to a note, never later than `most` seconds after the first. */
export function onNotes(p: Pick<Passage, "lead" | "notes">, k: number, most = 4.2): number[] {
  const n = p.notes.filter((t) => t >= p.lead - .01 && t <= p.lead + most); if (!n.length) return Array.from({ length: k }, (_, i) => p.lead + i * .12); if (k <= n.length) return n.slice(0, k); return Array.from({ length: k }, (_, i) => { const q = i * (n.length - 1) / (k - 1), a = Math.floor(q), f = q - a; return n[a] + (f && a + 1 < n.length ? (n[a + 1] - n[a]) * f : 0); });
}
/** Nothing leaves louder than it can be played: the last fifth bends over instead of being cut off flat, which is heard as a crackle. */
function ceiling(c: AudioContext, from: AudioNode): void { const way = c.createGain(), top = c.createWaveShaper(), m = 1.6, curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = (i / 512 - 1) * m, a = Math.abs(x); curve[i] = a < .78 ? x : Math.sign(x) * (.78 + .2 * Math.tanh((a - .78) / .2)); } top.curve = curve; way.gain.value = 1 / m; from.connect(way).connect(top).connect(c.destination); }
type Voice = { s: AudioBufferSourceNode; g: GainNode };
export class Sound {
  on = false; private c: AudioContext | null = null; private b: AudioBuffer | null = null; private out: GainNode | null = null; private bed: GainNode | null = null; private ear: AnalyserNode | null = null; private raw = new Uint8Array(0); private lag = 0; private now_: Voice | null = null; private due: { s: AudioBufferSourceNode; t: number }[] = []; private getting: Promise<void> | null = null; private file: string; private turn = 0; private peak = .5; private low = new Float32Array(16);
  constructor(file: string) { this.file = file; }
  /** From a press or a key, never before one. */
  async start(): Promise<void> {
    if (!this.c) { const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (!C) return; const c = (this.c = new C({ latencyHint: "interactive" })), k = c.createDynamicsCompressor(); k.threshold.value = -6; k.ratio.value = 4; k.attack.value = .004; k.release.value = .16; this.out = c.createGain(); this.bed = c.createGain(); this.ear = c.createAnalyser(); this.ear.fftSize = 2048; this.ear.smoothingTimeConstant = .55; this.raw = new Uint8Array(this.ear.frequencyBinCount); this.bed.connect(this.out); this.bed.connect(this.ear); this.out.connect(k); ceiling(c, k); document.addEventListener("visibilitychange", () => { if (document.hidden) void c.suspend(); else if (this.on) void c.resume(); }); }
    this.on = true; const c = this.c; void c.resume(); this.out!.gain.cancelScheduledValues(c.currentTime); this.out!.gain.setTargetAtTime(.86, c.currentTime, .03);
    await (this.getting ??= (async () => { const given = await (window as unknown as { __ask?: Record<string, ArrayBuffer | Promise<ArrayBuffer> | undefined> }).__ask?.[this.file], raw: ArrayBuffer = given ?? (await fetch(this.file).then((r): Promise<ArrayBuffer> => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(this.file))))); this.b = await c.decodeAudioData(raw.slice(0)); const d = this.b.getChannelData(0), n = Math.min(d.length, this.b.sampleRate * .4); let i = 0; while (i < n && Math.abs(d[i]) < .25) i++; this.lag = i < n ? i / this.b.sampleRate - M.mark : 0; })().catch((e) => { this.getting = null; throw e; }));
    if (this.on && !this.now_) this.idle();
  }
  stop(): void { this.on = false; const c = this.c; if (!c) return; this.out!.gain.setTargetAtTime(0, c.currentTime, .06); setTimeout(() => { if (!this.on) { this.fade(c.currentTime, .01); void c.suspend(); } }, 400); }
  private get ready(): boolean { return this.on && !!this.b && !!this.c && this.c.state === "running"; }
  /** One stretch of the file, from so far into it, starting then; what was playing gives way. */
  private voice(at: Spot, t: number, from = 0, fadeIn = .03, fadeOut = .14, loop = false): Voice { const c = this.c!, s = c.createBufferSource(), g = c.createGain(); this.fade(t, fadeOut); s.buffer = this.b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + fadeIn); s.connect(g); g.connect(this.bed!); if (loop) { s.loop = true; s.loopStart = this.lag + at[0]; s.loopEnd = s.loopStart + at[1]; s.start(t, s.loopStart + from); } else { s.start(t, this.lag + at[0] + from, at[1] - from); g.gain.setValueAtTime(1, Math.max(t + fadeIn, t + at[1] - from - .5)); g.gain.linearRampToValueAtTime(0, t + at[1] - from); } return (this.now_ = { s, g }); }
  private fade(t: number, secs: number) { const v = this.now_; if (!v) return; this.now_ = null; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, secs / 3); try { v.s.stop(t + secs * 2.4); } catch { /* it had stopped */ } }
  /** The orchestra, waiting. */
  idle(at = 0): void { if (!this.ready || !M.idle) return; this.voice(M.idle, this.c!.currentTime + .03 + at, 0, .5, .5, true); }

  /** How the next round goes: when its first light is due, and which notes the others land on. */
  score(): Score | null { const p = M.rounds?.[this.turn % (M.rounds.length || 1)]; if (!p) return null; return { lead: p.lead, hits: (k) => onNotes(p, k), name: (last) => p.strong.find((t) => t > last + .22) ?? last + .6 }; }
  /** The round has begun: its passage, set so that its first strong note is the first light. */
  round(p: Plan, o: { no: boolean; free: boolean; k: number }): void {
    const m = M.rounds?.[this.turn % (M.rounds.length || 1)]; if (!m) return; this.turn++; if (!this.ready) return; const c = this.c!, first = p.t + p.hits[0] - performance.now() / 1000, start = first - m.lead, t = c.currentTime + Math.max(.02, start), v = this.voice(m.at, t, Math.max(0, -start + .02), .05, .22); this.pass(Math.max(.2, p.seen - (performance.now() / 1000 - p.t)));
    if (o.no) { const x = c.currentTime + first + .30; v.s.playbackRate.setValueAtTime(1, x); v.s.playbackRate.linearRampToValueAtTime(.05, x + .5); v.g.gain.cancelScheduledValues(x); v.g.gain.setValueAtTime(1, x); v.g.gain.linearRampToValueAtTime(0, x + .52); this.play("no", first + .32, .95); this.now_ = null; } else for (const [i, h] of p.hits.entries()) this.play("land", h - (performance.now() / 1000 - p.t) - .02, o.k > 8 ? .34 : .5, .5 * Math.sin(i * 2.4));
  }
  /** Yes: the whole orchestra. */
  yes(): void { if (!this.ready || !M.yes) return; this.voice(M.yes, this.c!.currentTime + .01, 0, .01, .10); }
  /** A key, or a finger on the sky: one note, plucked. */
  key(i: number): void { this.play(`key${i % 8}`, 0, .55, -.25); }
  pluck(): void { this.play(`key${(this.tap = (this.tap + 3) % 8)}`, 0, .8); this.play("land", .02, .5); } private tap = 0;
  /** Something flies past and is here in so many seconds. */
  pass(secs: number, gain = .42): void { const n = M.one.fly?.[1]; if (n) this.play("fly", Math.max(0, secs - n), gain, 0, Math.max(1, Math.min(2.6, n / Math.max(.2, secs)))); }
  play(id: string, at = 0, gain = 1, pan = 0, rate = 1): void {
    if (!this.ready) return; const w = M.one[id], c = this.c!; if (!w) return; const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + Math.max(0, at); s.buffer = this.b; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(this.out!); } else g.connect(this.out!); s.start(t, this.lag + w[0], w[1]); if (at > .02) { this.due = this.due.filter((d) => d.t > c.currentTime); this.due.push({ s, t }); }
  }
  /** What was going to be heard, and now isn't: the line changed. */
  hush(): void { if (!this.c) return; for (const d of this.due) if (d.t > this.c.currentTime + .01) try { d.s.stop(); } catch { /* not started */ } this.due = []; }
  /** How loud it is now, low to high, in sixteen parts, 0 to 1: the city's towers follow it. */
  bands(): Float32Array | null { if (!this.ready || !this.ear) return null; this.ear.getByteFrequencyData(this.raw); const hz = this.c!.sampleRate / this.ear.fftSize; let top = 0; for (let i = 0; i < 16; i++) { const a = Math.max(1, Math.floor(130 * 2 ** (i * .345) / hz)), b = Math.max(a + 1, Math.floor(130 * 2 ** ((i + 1) * .345) / hz)); let m = 0; for (let k = a; k < b && k < this.raw.length; k++) m = Math.max(m, this.raw[k]); this.low[i] = m / 255; top = Math.max(top, m / 255); } this.peak = Math.max(top, this.peak * .996, .25); for (let i = 0; i < 16; i++) this.low[i] = Math.min(1, (this.low[i] / this.peak) ** 2.2 * .96); return this.low; }
}
