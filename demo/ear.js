/* A yes or a no, heard on this device: no network, no recording kept. The word is found by its loudness, cut into fourteen slices of
   twenty-four bands, and weighed by four small nets (ear-net.json, 54,000 numbers in all), trained on people saying yes, no and
   other words (Google's Speech Commands, CC BY 4.0) and on spoken yeah, yep, nope and nah, plain and in made-up rooms. */
const Ear = (() => {
  const SR = 16000, N = 512, HOP = 160, WIN = 400, B = 24, S = 14;
  const hann = Float32Array.from({ length: WIN }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (WIN - 1)));
  const mel = f => 2595 * Math.log10(1 + f / 700), hz = m => 700 * (10 ** (m / 2595) - 1), lo = mel(110), hi = mel(7600), edge = Array.from({ length: B + 2 }, (_, i) => (hz(lo + ((hi - lo) * i) / (B + 1)) * N) / SR);
  const cosT = new Float32Array(N / 2), sinT = new Float32Array(N / 2); for (let i = 0; i < N / 2; i++) { cosT[i] = Math.cos((2 * Math.PI * i) / N); sinT[i] = Math.sin((2 * Math.PI * i) / N); }
  const rev = new Uint16Array(N); for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < 9; b++) r |= ((i >> b) & 1) << (8 - b); rev[i] = r; }
  function bands(x, at) { // log power in the bands of one 25 ms frame
    const re = new Float32Array(N), im = new Float32Array(N); for (let i = 0; i < WIN; i++) re[rev[i]] = (x[at + i] || 0) * hann[i];
    for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, st = N / s; for (let i = 0; i < N; i += s) for (let j = 0; j < h; j++) { const c = cosT[j * st], d = sinT[j * st], a = i + j, b = a + h, tr = re[b] * c + im[b] * d, ti = im[b] * c - re[b] * d; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; } }
    const out = new Float32Array(B); for (let b = 0; b < B; b++) { let e = 1e-9, w = 1e-9; const l = edge[b], m = edge[b + 1], r = edge[b + 2]; for (let k = Math.max(1, Math.floor(l)); k <= Math.min(N / 2 - 1, Math.ceil(r)); k++) { const g = k < m ? (k - l) / (m - l) : (r - k) / (r - m); if (g > 0) { e += g * (re[k] * re[k] + im[k] * im[k]); w += g; } } out[b] = Math.log(e / w); } return out;
  }
  /** Where the word is: from the first loud frame to the last, with what is quieter than a sixth of its peak left out. */
  function word(x) {
    const n = Math.max(1, Math.floor((x.length - WIN) / HOP) + 1), e = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < WIN; j++) { const v = x[i * HOP + j] || 0, u = x[i * HOP + j - 1] || 0, d = v - 0.6 * u; s += d * d; } e[i] = Math.sqrt(s / WIN); }
    const sm = e.map((_, i) => (e[Math.max(0, i - 1)] + e[i] + e[Math.min(n - 1, i + 1)]) / 3), peak = Math.max(...sm), floor = [...sm].sort((a, b) => a - b)[Math.floor(n * 0.15)], th = Math.max(peak * 0.1, Math.min(floor * 2.5, peak * 0.4)); let p = sm.indexOf(peak), a = p, b = p, gap = 0;
    for (let i = p; i >= 0; i--) { if (sm[i] >= th) { a = i; gap = 0; } else if (++gap > 12) break; } gap = 0; for (let i = p; i < n; i++) { if (sm[i] >= th) { b = i; gap = 0; } else if (++gap > 12) break; }
    return [Math.max(0, a - 1), Math.min(n - 1, b + 1), peak, floor];
  }
  function feat(x) {
    const [a, b] = word(x), len = b - a + 1, f = new Float32Array(S * B + 1); let mean = 0; const fr = []; for (let i = a; i <= b; i++) fr.push(bands(x, i * HOP));
    for (let s = 0; s < S; s++) { const p = (s * len) / S, q = ((s + 1) * len) / S; for (let k = 0; k < B; k++) { let v = 0, w = 0; for (let i = Math.floor(p); i < Math.max(Math.floor(p) + 1, Math.ceil(q)); i++) { const o = Math.min(q, i + 1) - Math.max(p, i), g = Math.max(o, 1e-3); v += (fr[Math.min(i, len - 1)][k]) * g; w += g; } f[s * B + k] = v / w; mean += v / w; } }
    mean /= S * B; for (let i = 0; i < S * B; i++) f[i] = Math.max(-6, Math.min(6, (f[i] - mean) / 2)); f[S * B] = Math.min(2, len / 60); return f;
  }
  /** [yes, no, neither], adding up to one. */
  function weigh(f, net) { const h = new Float32Array(net.b0.length); for (let j = 0; j < h.length; j++) { let s = net.b0[j]; for (let i = 0; i < f.length; i++) s += f[i] * net.w0[i * h.length + j]; h[j] = Math.max(0, s); } const o = net.b1.map((b, k) => { let s = b; for (let j = 0; j < h.length; j++) s += h[j] * net.w1[j * net.b1.length + k]; return s; }), m = Math.max(...o), e = o.map(v => Math.exp(v - m)), t = e.reduce((a, b) => a + b, 0); return e.map(v => v / t); }
  return { SR, feat, word, weigh };
})();
export default Ear;
