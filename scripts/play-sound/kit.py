"""The desk: filters, a room, a limiter that sees ahead, how loud a thing is to a person, and a file at the end."""
import os, sys, subprocess, hashlib, numpy as np, numba as nb
from scipy import signal as sg
SR = 48000; CACHE = os.environ.get("SOUND_CACHE", "/tmp/placetta-sound"); os.makedirs(CACHE, exist_ok=True)
hz = lambda n: 440 * 2 ** ((n - 69) / 12); db = lambda x: 10 ** (x / 20); sec = lambda s: int(round(s * SR))
def st(x): return x if x.ndim == 2 else np.column_stack([x, x])
def pan(x, p): a = (p + 1) * np.pi / 4; x = st(x); return x * np.array([np.cos(a), np.sin(a)]) * 1.4142
def fade(x, a=.002, b=.01):
    x = x.copy(); n, m = min(len(x), sec(a)), min(len(x), sec(b)); s = (slice(None),) + (None,) * (x.ndim - 1); x[:n] *= np.linspace(0, 1, n)[s]; x[len(x) - m:] *= np.linspace(1, 0, m)[s]; return x
def fit(x, n): return x[:n] if len(x) >= n else np.concatenate([x, np.zeros((n - len(x),) + x.shape[1:])])
def hp(x, f, o=2): return sg.sosfilt(sg.butter(o, f, "hp", fs=SR, output="sos"), x, axis=0)
def lp(x, f, o=2): return sg.sosfilt(sg.butter(o, min(f, SR * .49), "lp", fs=SR, output="sos"), x, axis=0)
def bp(x, a, b, o=2): return sg.sosfilt(sg.butter(o, [a, b], "bp", fs=SR, output="sos"), x, axis=0)
def eq(x, f, g, q=.8, kind="bell"):
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; c, s = np.cos(w), np.sin(w); al = s / (2 * q)
    if kind == "bell": b, a = [1 + al * A, -2 * c, 1 - al * A], [1 + al / A, -2 * c, 1 - al / A]
    else:
        k = 2 * np.sqrt(A) * al; e = 1 if kind == "low" else -1; b = [A * ((A + 1) - e * (A - 1) * c + k), 2 * e * A * ((A - 1) - e * (A + 1) * c), A * ((A + 1) - e * (A - 1) * c - k)]; a = [(A + 1) + e * (A - 1) * c + k, -2 * e * ((A - 1) + e * (A + 1) * c), (A + 1) + e * (A - 1) * c - k]
    return sg.lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)
def sat(x, d): return np.tanh(x * d) / np.tanh(d)
@nb.njit(cache=True)
def _svf(x, f, q, mode):   # a filter whose corner moves with every sample
    n = len(x); y = np.empty(n); a = b = 0.0
    for i in range(n):
        g = np.tan(np.pi * min(f[i], 21000.0) / 48000.0); k = 1 / q; h = 1 / (1 + g * (g + k)); v = (x[i] - (g + k) * a - b) * h; u = g * v + a; a = g * v + u; l = g * u + b; b = g * u + l; y[i] = l if mode == 0 else u if mode == 1 else v
    return y
def sweep(x, f, q=.8, mode=0):
    f = np.broadcast_to(np.asarray(f, float), (len(x),)).copy(); return np.column_stack([_svf(x[:, i].astype(np.float64).copy(), f, q, mode) for i in range(x.shape[1])]) if x.ndim == 2 else _svf(x.astype(np.float64), f, q, mode)
@nb.njit(cache=True)
def _env(x, att, rel):
    e = 0.0; y = np.empty(len(x))
    for i in range(len(x)): v = x[i]; e = (att if v > e else rel) * (e - v) + v; y[i] = e
    return y
def limit(x, top=-1.0, rel=.09):
    """Never over the top, and never heard doing it: it sees two thousandths of a second ahead."""
    c = db(top); up = sg.resample_poly(x, 4, 1, axis=0); pk = np.abs(up).max(1); pk = pk[:len(pk) // 4 * 4].reshape(-1, 4).max(1); pk = fit(pk, len(x)); g = np.minimum(1, c / np.maximum(pk, 1e-9)); n = sec(.002); from scipy.ndimage import minimum_filter1d, uniform_filter1d
    m = minimum_filter1d(g, 2 * n + 1); r = 1 - _env((1 - m).astype(np.float64), 0.0, np.exp(-1 / (rel * SR))); r = uniform_filter1d(np.minimum(r, m), n); return x * r[:, None]
def hall(t60=2.2, pre=.018, dark=5200, seed=3, early=9, size=1.0):
    """A room: the first walls, then all of them, the high notes dying first."""
    r = np.random.default_rng(seed); n = sec(t60 * 1.15 + pre); y = np.zeros((n, 2)); t = np.arange(n) / SR
    for c in (0, 1):
        w = r.standard_normal(n); lo = lp(w, 400) * np.exp(-6.9 * t / (t60 * 1.15)); mi = bp(w, 400, 2600) * np.exp(-6.9 * t / t60); hi = bp(w, 2600, min(dark * 2, 16000)) * np.exp(-6.9 * t / (t60 * .5)); y[:, c] = lo * .8 + mi + hi * .7
        y[:, c] *= np.minimum(1, t / (.022 * size)) ** .7
        for k in range(early): y[sec((.004 + .009 * k + r.random() * .008) * size), c] += (.9 ** k) * 9 * (1 if r.random() > .5 else -1)
    y = np.vstack([np.zeros((sec(pre), 2)), y])[:n]; return y / np.sqrt((y ** 2).sum(0)).mean()
def verb(x, ir, wet, cut=180): x = st(x); w = np.column_stack([sg.oaconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)]); return x + hp(w, cut) * wet
def loud(x):
    """How loud it is to a person, all of it (the broadcasters' rule)."""
    y = sg.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0); y = sg.lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y, axis=0); n = sec(.4); h = sec(.1); p = np.array([(y[i:i + n] ** 2).mean(0).sum() for i in range(0, max(1, len(y) - n), h)]); l = -.691 + 10 * np.log10(p + 1e-12); a = l > -70
    if not a.any(): return -70.0
    b = l > -.691 + 10 * np.log10(p[a].mean()) - 10; return float(-.691 + 10 * np.log10(p[a & b].mean()))
def octaves(x): X = np.abs(np.fft.rfft(x.mean(1) * np.hanning(len(x)))) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); b = np.array([X[(f >= c / 1.414) & (f < c * 1.414)].sum() for c in (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000)]); return " ".join(f"{v:4.0f}" for v in 10 * np.log10(b / max(b.max(), 1e-20) + 1e-12))
def look(x, name): c = np.corrcoef(x[:, 0], x[:, 1])[0, 1]; print(f"{name:7s} {loud(x):6.1f} LUFS  peak {20 * np.log10(np.abs(x).max() + 1e-9):5.1f}  octaves {octaves(x)}  sides {c:.2f}", flush=True)
def write(p, x, bits=24):
    import wave
    with wave.open(p, "wb") as f:
        f.setnchannels(2); f.setsampwidth(bits // 8); f.setframerate(SR)
        if bits == 24: q = (np.clip(x, -1, 1) * 8388607).astype("<i4"); f.writeframes(q.reshape(-1, 1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes())
        else: f.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
