/* The ear behind /ask, in a thread of its own: two and a half seconds of sound in, how likely each of 527 sounds is out, some twice a
   second. CED-tiny, a small open model (Xiaomi's, Apache 2.0, 6 MB), run by onnxruntime-web on the device: nothing heard here
   leaves it, and the only thing asked for is the model, once.
   What the model is given is Kaldi's log-mel filterbank as sherpa-onnx makes it for CED: 16 kHz, 32 ms frames every 10 ms from
   half a frame before the start, mirrored at the ends, a Hann window, no pre-emphasis, 64 mel bins from 20 Hz to 8 kHz, in decibels,
   nothing further than 120 below the loudest. scripts/ask-ear-test.mts checks it against real recordings.
   Built by `npm run site:check` into site/ask-ear.js. */
import * as ort from "onnxruntime-web/wasm";
import { fftPower } from "../ear/fbank";

const N = 512, HOP = 160, BINS = 64, RATE = 16000, mel = (f: number) => 1127 * Math.log(1 + f / 700), HANN = Float64Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos((2 * Math.PI * i) / (N - 1)));
const BANKS = (() => { const lo = mel(20), d = (mel(RATE / 2) - lo) / (BINS + 1), out: { at: number; w: number[] }[] = []; for (let b = 0; b < BINS; b++) { const l = lo + b * d, c = l + d, r = c + d, w: number[] = []; let at = -1; for (let i = 0; i < N / 2; i++) { const m = mel((RATE / N) * i); if (m > l && m < r) { if (at < 0) at = i; w[i - at] = m <= c ? (m - l) / d : (r - m) / d; } } out.push({ at: Math.max(0, at), w }); } return out; })();
/** The picture of a sound the model looks at: 64 bins down, a column every hundredth of a second. */
export function features(x: Float32Array): { frames: number; feats: Float32Array } {
  const frames = Math.floor((x.length + HOP / 2) / HOP), F = new Float32Array(BINS * frames), re = new Float64Array(N), im = new Float64Array(N), P = new Float64Array(N / 2 + 1), n = x.length; let top = -Infinity;
  for (let f = 0; f < frames; f++) { const s = HOP * f + HOP / 2 - N / 2; for (let i = 0; i < N; i++) { let k = s + i; if (k < 0) k = -k - 1; if (k >= n) k = 2 * n - 1 - k; re[i] = x[Math.max(0, Math.min(n - 1, k))] * HANN[i]; im[i] = 0; } fftPower(re, im, P); for (let b = 0; b < BINS; b++) { const { at, w } = BANKS[b]; let e = 0; for (let i = 0; i < w.length; i++) e += P[at + i] * (w[i] ?? 0); const v = 10 * Math.log10(Math.max(e, 1e-10)); F[b * frames + f] = v; if (v > top) top = v; } }
  for (let i = 0; i < F.length; i++) if (F[i] < top - 120) F[i] = top - 120; return { frames, feats: F };
}
type In = { load: { model: string; wasm: string } } | { hear: Float32Array; id: number };
let session: ort.InferenceSession | null = null;
/** How likely each of the 527 is. */
export async function hear(x: Float32Array): Promise<Float32Array> { const { frames, feats } = features(x), out = await session!.run({ feats: new ort.Tensor("float32", feats, [1, BINS, frames]) }); return out.prob.data as Float32Array; }
/** The model, and what runs it. got: how much of the two has come, 0 to 1. */
export async function load(o: { model: string | ArrayBuffer; wasm: string | ArrayBuffer }, got: (k: number) => void = () => undefined): Promise<void> {
  const parts = [0, 0], big = [6.2e6, 14.3e6], get = async (u: string | ArrayBuffer, i: number) => { if (typeof u !== "string") return u; const r = await fetch(u); if (!r.ok || !r.body) throw new Error(u); const rd = r.body.getReader(), l: Uint8Array[] = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; l.push(value); n += value.length; parts[i] = Math.min(1, n / big[i]); got((parts[0] * big[0] + parts[1] * big[1]) / (big[0] + big[1])); } const b = new Uint8Array(n); let at = 0; for (const p of l) { b.set(p, at); at += p.length; } return b.buffer; };
  const [m, w] = await Promise.all([get(o.model, 0), get(o.wasm, 1)]); ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmBinary = w; ort.env.logLevel = "error"; session = await ort.InferenceSession.create(new Uint8Array(m), { executionProviders: ["wasm"], graphOptimizationLevel: "all" }); got(1);
}
if (typeof document === "undefined" && typeof self !== "undefined" && "postMessage" in self) { const me = self as unknown as { onmessage: (e: MessageEvent<In>) => void; postMessage: (x: unknown, t?: Transferable[]) => void };
  me.onmessage = (e) => { const m = e.data; if ("load" in m) { let last = 0; load(m.load, (k) => { if (k - last > .02 || k === 1) { last = k; me.postMessage({ got: k }); } }).then(() => me.postMessage({ ready: true }), (x) => me.postMessage({ failed: String(x) })); return; } const t = performance.now(); hear(m.hear).then((p) => { const q = p.slice(); me.postMessage({ id: m.id, p: q, ms: performance.now() - t }, [q.buffer]); }, (x) => me.postMessage({ id: m.id, failed: String(x) })); };
}
