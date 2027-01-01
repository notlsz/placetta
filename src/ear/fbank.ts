/* Kaldi's log-mel filterbank, as sherpa-onnx computes it for SenseVoice and Fun-ASR (kaldi-native-fbank with the
   models' options: 16 kHz, 25 ms frames every 10 ms with no frame past the clip's end, the samples at 16-bit scale,
   the frame's mean taken out, pre-emphasis 0.97, a Hamming window, a 512-point FFT, 80 mel bins from 20 Hz to
   8 kHz, the log of each bin's power). Pure: the browser's worker and the tests run the same code.
   checked against kaldi-native-fbank by scripts/ear-check.ts. */

export const RATE = 16000;
const FRAME = 400, SHIFT = 160, NFFT = 512, BINS = 80, LOW = 20, HIGH = RATE / 2, PREEMPH = 0.97;
const EPS = 1.1920928955078125e-7; // FLT_EPSILON, Kaldi's floor before the log

const mel = (f: number) => 1127 * Math.log(1 + f / 700);

/** Each mel bin's weights over the FFT bins it covers, as Kaldi's MelBanks builds them. */
const BANKS: { first: number; w: Float32Array }[] = (() => {
  const width = RATE / NFFT, lo = mel(LOW), hi = mel(HIGH), delta = (hi - lo) / (BINS + 1);
  const out: { first: number; w: Float32Array }[] = [];
  for (let b = 0; b < BINS; b++) {
    const left = lo + b * delta, center = lo + (b + 1) * delta, right = lo + (b + 2) * delta;
    const ws: number[] = []; let first = -1;
    for (let i = 0; i < NFFT / 2; i++) {
      const m = mel(width * i);
      if (m > left && m < right) {
        if (first < 0) first = i;
        ws[i - first] = m <= center ? (m - left) / (center - left) : (right - m) / (right - center);
      }
    }
    out.push({ first: Math.max(0, first), w: Float32Array.from(ws, (x) => x ?? 0) });
  }
  return out;
})();

const HAMMING = Float64Array.from({ length: FRAME }, (_, i) => 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (FRAME - 1)));

// a radix-2 FFT of 512 points: bit reversal and twiddles made once
const REV = Uint16Array.from({ length: NFFT }, (_, i) => { let r = 0; for (let b = 0, x = i; b < 9; b++, x >>= 1) r = (r << 1) | (x & 1); return r; });
const COS = Float64Array.from({ length: NFFT / 2 }, (_, i) => Math.cos((-2 * Math.PI * i) / NFFT));
const SIN = Float64Array.from({ length: NFFT / 2 }, (_, i) => Math.sin((-2 * Math.PI * i) / NFFT));
export function fftPower(re: Float64Array, im: Float64Array, power: Float64Array) {
  for (let i = 0; i < NFFT; i++) { const j = REV[i]; if (j > i) { const t = re[i]; re[i] = re[j]; re[j] = t; const u = im[i]; im[i] = im[j]; im[j] = u; } }
  for (let size = 2; size <= NFFT; size <<= 1) {
    const half = size >> 1, step = NFFT / size;
    for (let start = 0; start < NFFT; start += size) {
      for (let k = 0; k < half; k++) {
        const c = COS[k * step], s = SIN[k * step], a = start + k, b = a + half;
        const tr = re[b] * c - im[b] * s, ti = re[b] * s + im[b] * c;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
  }
  for (let k = 0; k <= NFFT / 2; k++) power[k] = re[k] * re[k] + im[k] * im[k];
}

/** How many frames a clip of n samples makes (no frame past its end). */
export const frameCount = (n: number) => (n < FRAME ? 0 : 1 + Math.floor((n - FRAME) / SHIFT));

/** 80 log-mel energies a frame, frame after frame. samples: 16 kHz mono, -1 to 1. */
export function fbank(samples: Float32Array): { frames: number; feats: Float32Array } {
  const frames = frameCount(samples.length), feats = new Float32Array(frames * BINS);
  const re = new Float64Array(NFFT), im = new Float64Array(NFFT), power = new Float64Array(NFFT / 2 + 1), w = new Float64Array(FRAME);
  for (let f = 0; f < frames; f++) {
    const at = f * SHIFT;
    let mean = 0;
    for (let i = 0; i < FRAME; i++) { w[i] = samples[at + i] * 32768; mean += w[i]; }
    mean /= FRAME;
    for (let i = 0; i < FRAME; i++) w[i] -= mean;
    for (let i = FRAME - 1; i > 0; i--) w[i] -= PREEMPH * w[i - 1];
    w[0] -= PREEMPH * w[0];
    re.fill(0); im.fill(0);
    for (let i = 0; i < FRAME; i++) re[i] = w[i] * HAMMING[i];
    fftPower(re, im, power);
    for (let b = 0; b < BINS; b++) {
      const { first, w: bw } = BANKS[b];
      let e = 0;
      for (let i = 0; i < bw.length; i++) e += bw[i] * power[first + i];
      feats[f * BINS + b] = Math.log(Math.max(e, EPS));
    }
  }
  return { frames, feats };
}

/** Low frame rate, as sherpa-onnx feeds these models: each output frame is `size` input frames side by side, every
 *  `shift`th frame (7 and 6: 560 numbers every 60 ms). */
export function lfr(feats: Float32Array, frames: number, size: number, shift: number, dim = BINS): { frames: number; feats: Float32Array } {
  const out = frames < size ? 0 : Math.floor((frames - size) / shift) + 1, wide = dim * size;
  const o = new Float32Array(out * wide);
  for (let i = 0; i < out; i++) o.set(feats.subarray(i * shift * dim, i * shift * dim + wide), i * wide);
  return { frames: out, feats: o };
}

/** The model's own normalization, when it carries one: (x + neg_mean) * inv_stddev, number by number. */
export function cmvn(feats: Float32Array, negMean: Float32Array, invStd: Float32Array): Float32Array {
  const d = negMean.length;
  for (let i = 0; i < feats.length; i++) { const k = i % d; feats[i] = (feats[i] + negMean[k]) * invStd[k]; }
  return feats;
}
