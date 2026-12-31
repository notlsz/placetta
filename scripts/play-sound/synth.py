"""The instruments of Placetta's game music, all made from sums: nothing sampled, nothing borrowed. 48 kHz, 150 beats a minute, so a
sixteenth is 4,800 samples, a beat 24 frames of film at 60 a second, and nothing ever drifts."""
import numpy as np
from numba import njit
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly, lfilter
SR = 48000; S16 = 4800; BEAT = 4 * S16; BAR = 4 * BEAT
rng = np.random.default_rng(20261230)
NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
def hz(s): return 440.0 * 2 ** ((NOTE[s[:-1]] + 12 * (int(s[-1]) + 1) - 69) / 12)
def up(f, st): return f * 2 ** (st / 12)

@njit(cache=True)
def _saw(f, ph):
    o = np.empty(len(f))
    for i in range(len(f)):
        d = f[i] / 48000.0; v = 2 * ph - 1
        if ph < d: x = ph / d; v -= x + x - x * x - 1
        elif ph > 1 - d: x = (ph - 1) / d; v -= x * x + x + x + 1
        o[i] = v; ph += d
        if ph >= 1: ph -= 1
    return o
def saw(f, n, ph=None): return _saw(np.full(n, float(f)) if np.isscalar(f) else np.asarray(f, float), rng.random() if ph is None else ph)
def pulse(f, n, w=.25, ph=None):
    p = rng.random() if ph is None else ph; f = np.full(n, float(f)) if np.isscalar(f) else np.asarray(f, float); return (_saw(f, p) - _saw(f, (p + w) % 1)) * .7
def sine(f, n, ph=0.0): f = np.full(n, float(f)) if np.isscalar(f) else np.asarray(f, float); return np.sin(2 * np.pi * (np.cumsum(f) / SR + ph))

@njit(cache=True)
def _svf(x, fc, q, mode):
    o = np.empty(len(x)); a = 0.0; b = 0.0; k = 1 / q
    for i in range(len(x)):
        g = np.tan(np.pi * min(fc[i], 21000.0) / 48000.0); h = 1 / (1 + g * (g + k)); v3 = x[i] - b; v1 = h * (a + g * v3); v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b
        o[i] = v2 if mode == 0 else (v1 if mode == 1 else x[i] - k * v1 - v2)
    return o
def lp(x, fc, q=.8, poles=2): fc = np.full(len(x), float(fc)) if np.isscalar(fc) else fc; y = _svf(x, fc, q, 0); return _svf(y, fc, .6, 0) if poles == 4 else y
def bp(x, fc, q=1.5): return _svf(x, np.full(len(x), float(fc)) if np.isscalar(fc) else fc, q, 1) / q * 1.0
def hp(x, fc, q=.7): return _svf(x, np.full(len(x), float(fc)) if np.isscalar(fc) else fc, q, 2)
def cut(x, lo=None, hi=None, order=2):   # a still filter, on one channel or two
    if lo: x = sosfilt(butter(order, lo, "high", fs=SR, output="sos"), x, axis=-1)
    if hi: x = sosfilt(butter(order, hi, "low", fs=SR, output="sos"), x, axis=-1)
    return x
def noise(n): return rng.standard_normal(n) * .33
def ex(n, tau): return np.exp(-np.arange(n) / (tau * SR))
def adsr(n, a=.003, d=.1, s=.6, r=.05, gate=None):
    g = n if gate is None else min(n, int(gate * SR)); t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-5)) * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / d)); 
    if g < n: e[g:] = e[g - 1] * np.exp(-(np.arange(n - g)) / (r * SR))
    k = min(64, n); e[-k:] *= np.linspace(1, 0, k); return e
def drive(x, k): y = resample_poly(x, 2, 1, axis=-1); return resample_poly(np.tanh(y * k) / np.tanh(k), 1, 2, axis=-1)[..., :x.shape[-1]]
def st(x, pan=0.0): a = (pan + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)]) * 1.0
def wide(freqs, n, voices=7, cents=14, spread=.9, kind="saw"):   # a chord of detuned saws, spread left to right
    o = np.zeros((2, n))
    for f in freqs:
        for v in range(voices):
            k = 0 if voices == 1 else 2 * v / (voices - 1) - 1; o += st(saw(f * 2 ** (k * cents / 1200), n) if kind == "saw" else pulse(f * 2 ** (k * cents / 1200), n), k * spread * (1 if v % 2 else -1)) * (1.0 - .35 * abs(k))
    return o / np.sqrt(voices * len(freqs))
def both(x, f): return np.stack([f(x[0]), f(x[1])])

# ---- drums
def kick(end=55.0, long=False):
    n = int(SR * (.42 if long else .24)); t = np.arange(n) / SR; f = end + 150 * np.exp(-t / .021) + 1500 * np.exp(-t / .0022); b = sine(f, n); hold = .10 if long else .052; e = np.where(t < hold, 1, np.exp(-(t - hold) / (.085 if long else .042))); x = drive(b * e, 2.4) + cut(noise(n), 2800) * ex(n, .0022) * .55; x[-96:] *= np.linspace(1, 0, 96); return x
def clap(tail=.075):
    n = int(SR * .42); o = []
    for c in range(2):
        z = cut(noise(n), 750, 9000); e = ex(n, tail) * .55
        for d in (0, .0105, .0215): i = int((d + rng.random() * .0012) * SR); e[i:] += ex(n - i, .0038)
        o.append(z * e)
    m = cut(noise(n), 900, 7000) * (ex(n, .05)); body = sine(196 + 60 * ex(n, .012), n) * ex(n, .040) * .22; x = np.stack(o) * 1.5 + m * 1.1 + body; return drive(x, 1.5)
def snare(v=1.0, tone=210):
    n = int(SR * .20); return st(drive(sine(tone + 90 * ex(n, .010), n) * ex(n, .040) * .8 + cut(noise(n), 1500, 11000) * ex(n, .055) * 1.2, 1.6)) * v
_met = [205.3, 304.4, 369.6, 522.7, 800.0, 1184.0]
def metal(n, k=5.0): return sum(np.sign(np.sin(2 * np.pi * (f * k * np.arange(n) / SR + rng.random()))) for f in _met) / 6
def hat(tau=.018, op=False):
    n = int(SR * (.30 if op else .09)); x = cut(noise(n) * 1.3 + metal(n) * .5, 7600, None, 4) * ex(n, tau); x[-64:] *= np.linspace(1, 0, 64); return x
def crash(sec=2.6, tau=.62):
    n = int(SR * sec); return np.stack([cut(noise(n) * 1.1 + metal(n, 6.1 + c * .3) * .35, 3200, 15000) * (ex(n, tau) * .8 + ex(n, .05) * .5) for c in (0, 1)])
def ride(v=1.0):
    n = int(SR * .34); return cut(metal(n, 8.1 + rng.random() * 1.9) * .30 + noise(n) * .85, 6400, 14500) * ex(n, .065) * v
def boom(sec=1.7, f0=120, f1=34, tau=.42):
    n = int(SR * sec); return drive(sine(f1 + (f0 - f1) * ex(n, .085), n) * ex(n, tau), 1.9)
def lift(sec, f0=380, f1=9500, q=1.6, pw=2.2):   # noise that climbs
    n = int(SR * sec); k = np.arange(n) / n; fc = f0 * (f1 / f0) ** (k ** 1.15); return np.stack([bp(noise(n) * 1.8, fc, q) for _ in (0, 1)]) * (k ** pw)
def fall(sec, f0=7000, f1=240):
    n = int(SR * sec); k = np.arange(n) / n; return np.stack([bp(noise(n) * 1.8, f0 * (f1 / f0) ** (k ** .6), 1.0) for _ in (0, 1)]) * (1 - k) ** 1.8

# ---- voices
def bass(f, sec=.092, bite=1.0):
    n = int(SR * (sec + .05)); t = np.arange(n) / SR; x = saw(f, n, .0) * .8 + pulse(2 * f, n, .42, .0) * .45; x = lp(x, 150 + 1900 * bite * np.exp(-t / .034), 1.25, 4); e = adsr(n, .0015, .06, .55, .016, sec); return drive((x * 1.15 + sine(f, n) * .85) * e, 1.8)
def pluck(f, sec=.16, open_=3600, q=1.3):
    n = int(SR * (sec + .22)); t = np.arange(n) / SR; x = (saw(f * 1.004, n) + saw(f * .9965, n) + pulse(f * 2, n, .5) * .30) / 2; return lp(x, 240 + open_ * np.exp(-t / .052), q, 4) * adsr(n, .001, .09, .18, .07, sec)
def stab(fr, sec=.20, bright=5200):
    n = int(SR * (sec + .16)); t = np.arange(n) / SR; x = wide(fr, n, 7, 15); return both(x, lambda c: lp(c, 500 + bright * np.exp(-t / .13), .85)) * adsr(n, .002, .14, .62, .045, sec)
def lead(f, sec, prev=None, bright=7200, chip=.45):
    n = int(SR * (sec + .14)); t = np.arange(n) / SR; g = f if prev is None else f * (prev / f) ** np.exp(-t / .011); vib = 2 ** (.12 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .13) / .16, 0, 1) / 12); w = g * vib; w = np.full(n, w) if np.isscalar(w) else w
    a = saw(w * 1.0045, n) + saw(w * .9955, n); b = pulse(w, n, .25) * chip * 1.6 + pulse(2 * w, n, .25) * chip * .55; e = adsr(n, .003, .16, .72, .035, sec); x = np.stack([a + saw(w * 1.009, n) * .6, a + saw(w * .991, n) * .6]) * .5 + b; return both(x, lambda c: lp(c, bright, .7)) * e
def pad(fr, sec, bright=1700, a=.25, r=.4):
    n = int(SR * (sec + r)); t = np.arange(n) / SR; e = np.minimum(1, t / a) * np.where(t < sec, 1, np.maximum(0, 1 - (t - sec) / r)); return both(wide(fr, n, 7, 17, 1.0), lambda c: lp(c, bright, .7)) * e
def choir(fr, sec, a=.12, r=.5):   # an "ah": a saw through a throat
    n = int(SR * (sec + r)); t = np.arange(n) / SR; vib = 1 + .0035 * np.sin(2 * np.pi * 5.1 * t); o = np.zeros((2, n))
    for f in fr:
        for k in (-1, 0, 1): o += st(saw(f * vib * 2 ** (k * 9 / 1200), n), k * .7)
    e = np.minimum(1, t / a) * np.where(t < sec, 1, np.maximum(0, 1 - (t - sec) / r)); return both(o, lambda c: bp(c, 760, 5) * 1.0 + bp(c, 1180, 6) * .7 + bp(c, 2850, 7) * .32 + lp(c, 420, .7) * .16) * e / np.sqrt(3 * len(fr))
def bell(f, sec=.75, bright=1.0):   # struck glass: a light landing
    n = int(SR * sec); t = np.arange(n) / SR; i = 2.6 * bright * np.exp(-t / .055) + .35; x = np.sin(2 * np.pi * f * t + i * np.sin(2 * np.pi * f * 3.5 * t)) * np.exp(-t / .19) + .35 * np.sin(2 * np.pi * 2.756 * f * t) * np.exp(-t / .07) + .22 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / .26); x *= np.minimum(1, t / .0008); x[-256:] *= np.linspace(1, 0, 256); return x

# ---- the room and the desk
def _ir(sec=2.3, pre=.016, dark=.5):
    n = int(SR * (sec + pre)); o = []
    for c in range(2):
        z = rng.standard_normal(n); parts = [(None, 260, 1.05), (260, 1800, 1.0), (1800, 6000, .72), (6000, None, .40 * dark + .1)]; y = sum(cut(z, a, b) * np.exp(-6.9 * np.arange(n) / (SR * sec * k)) for a, b, k in parts); d = int(pre * SR); y = np.concatenate([np.zeros(d), y])[:n]
        for g, ms in ((.9, 11), (.7, 17.3), (.55, 23.9), (.45, 31.7)): y[int((ms + c * 1.7) / 1000 * SR)] += g * 5
        o.append(y)
    o = np.stack(o); return o / np.sqrt((o ** 2).sum(axis=1, keepdims=True))
IR = _ir(); IRs = _ir(.55, .004, .8)
def room(x, ir=None): ir = IR if ir is None else ir; return np.stack([fftconvolve(x[c], ir[c])[:x.shape[1]] for c in (0, 1)])
def echo(x, step=3 * S16, fb=.42, taps=6):   # dotted eighths, left then right, each one darker
    o = np.zeros_like(x); m = (x[0] + x[1]) * .6
    for k in range(1, taps + 1):
        m = cut(m, 260, 5200); d = k * step
        if d >= x.shape[1]: break
        o[k % 2, d:] += m[:-d] * fb ** (k - 1)
    return o
def loud(x):   # BS.1770, gated
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=-1); y = lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y, axis=-1); b, h = int(.4 * SR), int(.1 * SR); c = np.concatenate([[0], np.cumsum((y ** 2).sum(axis=0))]); i = np.arange(0, x.shape[-1] - b, h); p = (c[i + b] - c[i]) / b; p = p[p > 10 ** ((-70 + .691) / 10)]
    if not len(p): return -99.0
    p2 = p[p > p.mean() * .1]; return -.691 + 10 * np.log10(p2.mean())
@njit(cache=True)
def _env(p, rel, look):
    n = len(p); o = np.empty(n); g = 1.0
    for i in range(n): t = p[i]; g = t if t < g else g + (1 - g) * rel if g + (1 - g) * rel < t else t; o[i] = g
    return o
def limit(x, ceil=-1.0, rel=.075, look=.004):
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    c = 10 ** (ceil / 20); os_ = np.abs(resample_poly(x, 4, 1, axis=-1)).max(axis=0); pk = os_[: x.shape[1] * 4].reshape(-1, 4).max(axis=1); want = np.minimum(1, c / np.maximum(pk, 1e-9)); L = int(look * SR); w = minimum_filter1d(want, 2 * L + 1); w = _env(w, 1 - np.exp(-1 / (rel * SR)), L); w = uniform_filter1d(w, L); return x * w, w
def glue(x, thr=-14.0, ratio=2.0, att=.02, rel=.14):
    m = np.sqrt(np.maximum(lfilter([1 - np.exp(-1 / (.01 * SR))], [1, -np.exp(-1 / (.01 * SR))], (x ** 2).mean(axis=0)), 1e-12)); db = 20 * np.log10(m); over = np.maximum(0, db - thr) * (1 - 1 / ratio); return x * 10 ** (-_smooth(over, np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR))) / 20)
@njit(cache=True)
def _smooth(x, a, r):
    o = np.empty(len(x)); g = 0.0
    for i in range(len(x)): k = a if x[i] > g else r; g = k * g + (1 - k) * x[i]; o[i] = g
    return o
def bands(x):   # level by octave, in dB, for looking at what can't be heard here
    m = x.mean(axis=0) if x.ndim > 1 else x; f = np.fft.rfft(m); fr = np.fft.rfftfreq(len(m), 1 / SR); p = np.abs(f) ** 2; return {c: round(10 * np.log10(p[(fr >= c / 2 ** .5) & (fr < c * 2 ** .5)].sum() / len(m) ** 2 * 2 + 1e-15), 1) for c in (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000)}
def save(path, x):
    import wave; y = (np.clip(x, -1, 1).T * 32767 + (rng.random((x.shape[1], 2)) - rng.random((x.shape[1], 2)))).round().clip(-32768, 32767).astype("<i2"); w = wave.open(path, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes()); w.close()
