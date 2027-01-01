/* Listening, for /ask: the microphone, sixteen bars of how loud it is for the city's skyline, and what is heard, given to the ear in
   its own thread (ask-ear.ts) two and a half seconds at a time. The microphone opens only from a press, and closes with the next. */
import { NOISES, noisesIn } from "../ask/heard";

const RATE = 16000, LONG = 2.5;
/** From whatever the device records at to what the model was taught with, with nothing above what it can hold. */
export function to16k(x: Float32Array, rate: number): Float32Array {
  if (rate === RATE) return x; const q = rate / RATE, n = Math.floor(x.length / q), T = Math.ceil(7 * q), out = new Float32Array(n), c = Math.min(1, 1 / q) * .94;
  for (let i = 0; i < n; i++) { const at = i * q, a = Math.floor(at); let s = 0, w = 0; for (let k = -T + 1; k <= T; k++) { const j = a + k; if (j < 0 || j >= x.length) continue; const d = (j - at) * c, h = .5 + .5 * Math.cos((Math.PI * (j - at)) / T), g = (Math.abs(d) < 1e-6 ? 1 : Math.sin(Math.PI * d) / (Math.PI * d)) * h; s += x[j] * g; w += g; } out[i] = w ? s / w : 0; } return out;
}
export class Ear {
  /** Something was heard: which of NOISES, and how sure. */
  onheard: (id: string, p: number) => void = () => undefined; /** How much of the model has come, 0 to 1. */ ongot: (k: number) => void = () => undefined;
  private c: AudioContext | null = null; private s: MediaStream | null = null; private a: AnalyserNode | null = null; private f: AnalyserNode | null = null; private w: Worker | null = null; private ring = new Float32Array(0); private at = 0; private full = 0; private t = 0; private clock = 0; private busy = false; private ready = false; private n = 0; private seen = new Map<string, number>(); private raw = new Uint8Array(0); private low = new Float32Array(16); private peak = .3; private src: { worker: string; model: string; wasm: string };
  constructor(src: { worker: string; model: string; wasm: string }) { this.src = src; }
  static get can(): boolean { return typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof Worker !== "undefined" && typeof WebAssembly !== "undefined"; }
  /** The model, ahead of the press if there is reason to think there will be one. */
  fetch(): void { if (this.w) return; const w = (this.w = new Worker(this.src.worker)); w.onmessage = (e: MessageEvent<{ got?: number; ready?: true; failed?: string; id?: number; p?: Float32Array }>) => { const m = e.data; if (m.got !== undefined) this.ongot(m.got); if (m.ready) { this.ready = true; this.ongot(1); } if (m.failed && !this.ready) { w.terminate(); this.w = null; this.ongot(-1); } if (m.id !== undefined) { this.busy = false; if (m.p && this.c) this.hold(m.p); } }; w.onerror = () => { this.w = null; this.ongot(-1); }; w.postMessage({ load: { model: this.src.model, wasm: this.src.wasm } }); }
  /** From a press. Throws where the person or the browser says no. */
  async open(): Promise<void> {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext, c = new C(); this.fetch();
    try { this.s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { void c.close(); throw e; }
    this.c = c; void c.resume(); const m = c.createMediaStreamSource(this.s), a = (this.a = c.createAnalyser()), f = (this.f = c.createAnalyser()); a.fftSize = 32768; f.fftSize = 2048; f.smoothingTimeConstant = .5; this.raw = new Uint8Array(f.frequencyBinCount); m.connect(a); m.connect(f); this.ring = new Float32Array(Math.ceil(c.sampleRate * LONG)); this.at = this.full = 0; this.t = c.currentTime; this.seen.clear(); this.clock = window.setInterval(() => this.take(), 160);
  }
  close(): void { clearInterval(this.clock); for (const t of this.s?.getTracks() ?? []) t.stop(); void this.c?.close(); this.c = null; this.s = null; this.a = this.f = null; }
  get listening(): boolean { return !!this.c; }
  /** What has come since last time goes round in the last two and a half seconds; and if the ear is free, it hears them. */
  private take(): void {
    const c = this.c, a = this.a; if (!c || !a) return; const now = c.currentTime, k = Math.min(a.fftSize, Math.round((now - this.t) * c.sampleRate)); if (k < 128) return; this.t = now; const b = new Float32Array(a.fftSize); a.getFloatTimeDomainData(b); const R = this.ring, x = b.subarray(b.length - k); for (const v of x) { R[this.at] = v; this.at = (this.at + 1) % R.length; } this.full = Math.min(R.length, this.full + k);
    if (!this.ready || this.busy || this.full < R.length * .6) return; const l = new Float32Array(this.full); for (let i = 0; i < this.full; i++) l[i] = R[(this.at - this.full + i + R.length) % R.length]; let e = 0; for (const v of l) e += v * v; e = Math.sqrt(e / l.length); if (e < 6e-5) return; const y = to16k(l, c.sampleRate), g = Math.min(12, .09 / Math.max(e, 1e-5)); if (g > 1) for (let i = 0; i < y.length; i++) y[i] = Math.max(-1, Math.min(1, y[i] * g)); this.busy = true; this.w!.postMessage({ hear: y, id: ++this.n }, [y.buffer]);
  }
  /** Once for what is over in a moment, twice running for what goes on. */
  private hold(p: Float32Array): void { const now = noisesIn(p), here = new Set(now.map((x) => x.id)); for (const k of [...this.seen.keys()]) if (!here.has(k)) this.seen.delete(k); for (const x of now) { const n = (this.seen.get(x.id) ?? 0) + 1; this.seen.set(x.id, n); if (n === (NOISES.find((q) => q.id === x.id)!.quick ? 1 : 2)) this.onheard(x.id, x.p); } }
  /** How loud it is now, low to high, 0 to 1. */
  bands(): Float32Array { const f = this.f, c = this.c; if (!f || !c) return this.low.fill(0); f.getByteFrequencyData(this.raw); const hz = c.sampleRate / f.fftSize; let top = 0; for (let i = 0; i < 16; i++) { const a = Math.max(1, Math.floor(110 * 2 ** (i * .36) / hz)), b = Math.max(a + 1, Math.floor(110 * 2 ** ((i + 1) * .36) / hz)); let m = 0; for (let k = a; k < b && k < this.raw.length; k++) m = Math.max(m, this.raw[k]); this.low[i] = m / 255; top = Math.max(top, m / 255); } this.peak = Math.max(top, this.peak * .994, .34); for (let i = 0; i < 16; i++) this.low[i] = Math.min(1, (this.low[i] / this.peak) ** 1.9); return this.low; }
}
