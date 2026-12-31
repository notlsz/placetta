"""The desk: filters, rooms, a compressor, a limiter that sees ahead, and a few saws for the noise at the bottom of the brass."""
import os, sys, subprocess, hashlib, numpy as np, numba as nb
from scipy import signal as sg
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from orch import SR, render
CACHE = os.environ.get("SOUND_CACHE", "/tmp/placetta-sound"); os.makedirs(CACHE, exist_ok=True)
S16 = 4000; BEAT = 4 * S16; BAR = 16 * S16; rng = np.random.default_rng(7)
hz = lambda n: 440 * 2 ** ((n - 69) / 12); db = lambda x: 10 ** (x / 20); sec = lambda s: int(round(s * SR))
def st(x): return x if x.ndim == 2 else np.column_stack([x, x])
def pan(x, p): a = (p + 1) * np.pi / 4; x = st(x); return x * np.array([np.cos(a), np.sin(a)]) * 1.4142
def fade(x, a=.002, b=.01):
    x = x.copy(); n, m = min(len(x), sec(a)), min(len(x), sec(b)); s = (slice(None),) + (None,) * (x.ndim - 1); x[:n] *= np.linspace(0, 1, n)[s]; x[len(x) - m:] *= np.linspace(1, 0, m)[s]; return x
def fit(x, n): return x[:n] if len(x) >= n else np.concatenate([x, np.zeros((n - len(x),) + x.shape[1:])])
# ---- filters and the rest of the desk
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
def comp(x, thr=-18, ratio=3, att=.008, rel=.12, make=0, key=None):
    k = np.abs(st(key if key is not None else x)).max(1); e = _env(k.astype(np.float64), np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR))); over = np.maximum(0, 20 * np.log10(e + 1e-9) - thr); g = db(-over * (1 - 1 / ratio) + make); return x * (g[:, None] if x.ndim == 2 else g)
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
# ---- synthesizers
def saw(f, n, ph=None):
    f = np.broadcast_to(np.asarray(f, float), (n,)); d = f / SR; p = (np.cumsum(d) + (rng.random() if ph is None else ph)) % 1; y = 2 * p - 1; a = p < d; t = p[a] / d[a]; y[a] -= t + t - t * t - 1; b = p > 1 - d; t = (p[b] - 1) / d[b]; y[b] -= t * t + t + t + 1; return y
def sine(f, n, ph=0.0): return np.sin(2 * np.pi * (np.cumsum(np.broadcast_to(np.asarray(f, float), (n,))) / SR + ph))
def supersaw(f, n, k=7, cents=16, spread=.9):
    y = np.zeros((n, 2)); f = np.asarray(f, float)
    for i in range(k): u = 0 if k == 1 else (i / (k - 1)) * 2 - 1; y += pan(saw(f * 2 ** (u * cents / 1200), n), u * spread * (1 if i % 2 else -1)) * (1 if abs(u) < .01 else .72)
    return y / np.sqrt(k)
def noise(n, two=True): return rng.standard_normal((n, 2) if two else n)
# ---- recordings
def bank(tag, bk, prog, notes, secs=2.4, vel=118):
    """An instrument, every note of it that's needed, held; kept on disk, since it's the slow part."""
    notes = sorted(set(int(n) for n in notes)); key = hashlib.sha1(f"{tag}{bk}{prog}{notes}{secs}{vel}".encode()).hexdigest()[:16]; p = f"{CACHE}/{key}.npz"
    if not os.path.exists(p): o = render({str(n): (bk, prog, secs, [(0, secs - .1, n, vel)]) for n in notes}); np.savez(p, **o)
    z = np.load(p); return {int(k): z[k].astype(np.float64) for k in z.files}
