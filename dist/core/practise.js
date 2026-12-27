import { Net, PX, SIZE, rgb } from './net.js';

/** Practises in the background. If this browser will not start a helper, it practises here instead. */
export function practise({ clip, make, from, how }, onStep) {
  return new Promise((ok, no) => {
    let w, up = false; const here = async () => { try { const net = from ? await Net.load(from) : await Net.make(make), score = await net.learn(clip, { ...how, onStep }); ok({ net: net.save(), score }); } catch (e) { no(e); } };
    try { w = new Worker(new URL('./net-worker.js', import.meta.url), { type: 'module' }); } catch { return void here(); }
    w.onmessage = ({ data: m }) => { up = true; if (m.step) return onStep?.(m.step); w.terminate(); m.error ? no(new Error(m.error)) : ok({ net: m.done, score: m.score }); };
    w.onerror = e => { e.preventDefault?.(); w.terminate(); up ? no(new Error(e.message || 'It stopped practising.')) : here(); };
    w.postMessage({ clip, make, from, how });
  });
}
/** Several rounds as one. */
export function together(clips) { if (clips.length === 1) return clips[0]; const n = clips.reduce((a, c) => a + c.n, 0), o = { n, frames: new Uint8Array(n * PX), at: new Float64Array(n), keys: new Uint16Array(n), turn: new Uint8Array(n), mx: new Float32Array(n), my: new Float32Array(n), down: new Uint8Array(n) }; let i = 0; for (const c of clips) { for (const k of ['at', 'keys', 'turn', 'mx', 'my', 'down']) o[k].set(c[k], i); o.frames.set(c.frames, i * PX); i += c.n; } return o; }
/** The small picture, taken from a big one the same way when learning and when playing. */
export class Small { constructor() { this.c = new OffscreenCanvas(SIZE, SIZE); this.x = this.c.getContext('2d', { willReadFrequently: true }); this.x.imageSmoothingEnabled = true; this.x.imageSmoothingQuality = 'medium'; } /** `part` picks a piece of the source, in shares of its width and height. */ of(src, part) { const w = src.videoWidth || src.width, h = src.videoHeight || src.height; part ? this.x.drawImage(src, part.x * w, part.y * h, part.w * w, part.h * h, 0, 0, SIZE, SIZE) : this.x.drawImage(src, 0, 0, SIZE, SIZE); return rgb(this.x.getImageData(0, 0, SIZE, SIZE).data); } }
