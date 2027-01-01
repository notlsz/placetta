/* The sound of /ask, for whoever turns it on: four stretches of one track, "Vanguard" by Scott Buckley (CC BY 4.0), each louder than the last, and what each
   thing on the screen sounds like, in the same key (scripts/play-sound). It plays the way a game's does: calm while you look, and up a step for every round.
   The four go round together and one of them is heard, so any beat is a place to change.
   What lands, lands on the beat, because the page asks here when the next one is (`snap`) and flies there in that long.

   Nothing is loaded or made until `start`, which only a press or a key may call. One file holds it all, and says where the
   music begins with a click nobody hears, since every browser unpacks an mp3 a few hundredths of a second differently. */
import MAP from "./ask-sound.json";
type Spot = [number, number];
const M = MAP as unknown as { mark: number; beat: number; bar: number; loops: Spot[]; one: Record<string, Spot> };
/** How long a beat is, in seconds. Every third one is a strong one, and nine are a bar. */
export const BEAT = M.beat, STRONG = M.beat * 3;
/** Which note the i-th light plays: the tune, or for more than twelve a run to the top. */
const TUNE = [3, 5, 4, 5, 6, 5, 4, 3, 5, 6, 8, 10];

/** Nothing leaves louder than it can be played: the last fifth bends over instead of being cut off flat, which is heard as a crackle on the drums. */
function ceiling(c: AudioContext, from: AudioNode): void { const way = c.createGain(), top = c.createWaveShaper(), m = 1.6, curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = (i / 512 - 1) * m, a = Math.abs(x); curve[i] = a < .78 ? x : Math.sign(x) * (.78 + .2 * Math.tanh((a - .78) / .2)); } top.curve = curve; way.gain.value = 1 / m; from.connect(way).connect(top).connect(c.destination); }
export class Sound {
  on = false; private c: AudioContext | null = null; private b: AudioBuffer | null = null; private out: GainNode | null = null; private bed: GainNode | null = null; private lag = 0; private t0 = 0; private loops: { s: AudioBufferSourceNode; g: GainNode }[] = []; private due: { s: AudioBufferSourceNode; t: number }[] = []; private lv = 0; private halted = 0; private getting: Promise<void> | null = null; private file: string;
  constructor(file: string) { this.file = file; }
  /** From a press or a key, never before one. */
  async start(): Promise<void> {
    if (!this.c) { const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (!C) return; const c = (this.c = new C({ latencyHint: "interactive" })), k = c.createDynamicsCompressor(); k.threshold.value = -7; k.ratio.value = 5; k.attack.value = .003; k.release.value = .13; this.out = c.createGain(); this.bed = c.createGain(); this.bed.connect(this.out); this.out.connect(k); ceiling(c, k); document.addEventListener("visibilitychange", () => { if (document.hidden) void c.suspend(); else if (this.on) void c.resume(); }); }
    this.on = true; const c = this.c; void c.resume(); this.out!.gain.cancelScheduledValues(c.currentTime); this.out!.gain.setTargetAtTime(.76, c.currentTime, .03);
    await (this.getting ??= (async () => { const given = await (window as unknown as { __ask?: Record<string, ArrayBuffer | Promise<ArrayBuffer> | undefined> }).__ask?.[this.file], raw: ArrayBuffer = given ?? (await fetch(this.file).then((r): Promise<ArrayBuffer> => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(this.file))))); this.b = await c.decodeAudioData(raw.slice(0)); const d = this.b.getChannelData(0), n = Math.min(d.length, this.b.sampleRate * .4); let i = 0; while (i < n && Math.abs(d[i]) < .25) i++; this.lag = i < n ? i / this.b.sampleRate - M.mark : 0; })().catch((e) => { this.getting = null; throw e; }));
    if (!this.on) return; this.loop(c.currentTime + .05);
  }
  stop(): void { this.on = false; const c = this.c; if (!c) return; this.out!.gain.setTargetAtTime(0, c.currentTime, .06); setTimeout(() => { if (!this.on) { this.unloop(c.currentTime); void c.suspend(); } }, 400); }
  private unloop(t: number) { for (const l of this.loops) try { l.s.stop(t); } catch { /* it had stopped */ } this.loops = []; }
  private loop(t: number) { const c = this.c!; this.unloop(t); this.t0 = t; this.bed!.gain.cancelScheduledValues(t); this.bed!.gain.setValueAtTime(.8, t); this.loops = M.loops.map(([a, n], i) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.b; s.loop = true; s.loopStart = this.lag + a; s.loopEnd = s.loopStart + n; g.gain.value = i === this.lv ? 1 : 0; s.connect(g); g.connect(this.bed!); s.start(t, s.loopStart); return { s, g }; }); }
  private get ready(): boolean { return this.on && !!this.b && !!this.c && this.c.state === "running"; }
  /** Which of the four is heard: up at the next strong beat, down slowly. */
  level(n: number): void { const k = Math.max(0, Math.min(M.loops.length - 1, n)); if (k === this.lv) return; const up = k > this.lv; this.lv = k; if (!this.ready) return; const c = this.c!, t = c.currentTime + (up ? this.snap(.02, STRONG) : 0); this.loops.forEach((l, i) => { l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(i === k ? 1 : 0, t, up ? .012 : .4); }); }
  /** The first beat at least this many seconds from now; without sound, just that long. */
  snap(s: number, step = M.beat): number { if (!this.ready) return s; const p = this.c!.currentTime - this.t0; return Math.max(.01, Math.ceil((p + s) / step - .04) * step - p); }
  /** Something flies past and is here in so many seconds. */
  pass(secs: number, gain = .5): void { const n = M.one.fly[1]; this.play("fly", Math.max(0, secs - n), gain, 0, Math.max(1, Math.min(2.6, n / Math.max(.2, secs)))); }
  play(id: string, at = 0, gain = 1, pan = 0, rate = 1): void {
    if (!this.ready) return; const w = M.one[id], c = this.c!; if (!w) return; const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + Math.max(0, at); s.buffer = this.b; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(this.out!); } else g.connect(this.out!); s.start(t, this.lag + w[0], w[1]); if (at > .02) { this.due = this.due.filter((d) => d.t > c.currentTime); this.due.push({ s, t }); }
  }
  /** The music stops under somebody's hand and starts over from its first bar, this many seconds from now and this loud. */
  drop(at: number, n: number): void { if (!this.ready) return; const c = this.c!, t = c.currentTime; this.halted++; this.lv = Math.max(0, Math.min(M.loops.length - 1, n)); for (const l of this.loops) { l.s.playbackRate.setValueAtTime(1, t); l.s.playbackRate.linearRampToValueAtTime(.02, t + Math.min(.32, at * .6)); } this.bed!.gain.cancelScheduledValues(t); this.bed!.gain.setValueAtTime(.8, t); this.bed!.gain.linearRampToValueAtTime(0, t + Math.min(.34, at * .65)); this.loop(t + at); }
  /** What was going to be heard, and now isn't: the line changed. */
  hush(): void { if (!this.c) return; for (const d of this.due) if (d.t > this.c.currentTime + .01) try { d.s.stop(); } catch { /* not started */ } this.due = []; }
  /** The lights that are coming down, each a note of the tune. */
  land(hits: number[], no: boolean, pan: (i: number) => number): void {
    const n = hits.length; if (no) { this.play("no", hits[0] ?? 0, .9); this.halt(hits[0] ?? 0); return; }
    hits.forEach((t, i) => { const p = pan(i); if (n === 1) this.play("big", t, .95); else this.play("land", t - .1, n > 8 ? .55 : .8, p); this.play(`n${n > 12 ? Math.min(11, Math.round((i * 11) / Math.max(1, n - 1))) : TUNE[i % 12]}`, t, n > 8 ? .55 : .7, p * .6); });
  }
  /** Everything stops, and it starts again two strong beats later. */
  private halt(at: number): void { if (!this.ready) return; const c = this.c!, t = c.currentTime + at, id = ++this.halted; for (const l of this.loops) { l.s.playbackRate.setValueAtTime(1, t); l.s.playbackRate.linearRampToValueAtTime(.02, t + .42); } this.bed!.gain.setValueAtTime(.8, t + .2); this.bed!.gain.linearRampToValueAtTime(0, t + .43); setTimeout(() => { if (this.on && this.halted === id) this.loop(c.currentTime + .03); }, (at + M.bar * 2) * 1000); }
}
