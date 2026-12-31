"""Single notes for what happens on the page: a piano string, a harp's, and a great drum, recorded one at a time (Versilian Studios Chamber Orchestra 2,
   Community Edition, CC0). SOUND_ORCHESTRA: the node_modules the recordings are in."""
import glob, re
from kit import *
ORCH = os.environ.get("SOUND_ORCHESTRA", os.path.join(os.path.dirname(os.path.abspath(__file__)), "node_modules")); V2 = ORCH + "/@minicut/music-samples-2/VSCO-2-CE/"; TINY = ORCH + "/tiny-orchestra/samples/"
LET = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}; _raw = {}; _m = {}
def made_(k, f):
    if k not in _m: _m[k] = f()
    return _m[k]
def raw(p):
    if p not in _raw:
        c = f"{CACHE}/{hashlib.sha1(('raw' + p).encode()).hexdigest()[:16]}.npy"
        if not os.path.exists(c): b = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout; np.save(c, np.frombuffer(b, np.float32).reshape(-1, 2))
        _raw[p] = np.load(c).astype(np.float64)
    return _raw[p]
def bend(x, semis, n=None):
    """As a tape would: higher is shorter."""
    if abs(semis) < .004: return x if n is None else x[:n]
    r = 2 ** (semis / 12); m = int((len(x) - 4) / r); m = m if n is None else min(m, n); return np.column_stack([_cubic(x[:, c], r, m) for c in (0, 1)])
@nb.njit(cache=True)
def _cubic(x, r, m):
    y = np.empty(m); n = len(x)
    for i in range(m):
        p = i * r; k = int(p); f = p - k; a = x[k - 1] if k > 0 else x[0]; b = x[k]; c = x[k + 1] if k + 1 < n else 0.0; d = x[k + 2] if k + 2 < n else 0.0
        y[i] = b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
    return y
def _tiny(d):
    o = []
    for f in sorted(glob.glob(TINY + d + "/*.mp3")):
        m = re.match(r"([A-G])(s?)(\d)(?:-(p|f))?\.mp3", os.path.basename(f))
        if m: o.append((f, LET[m[1]] + (1 if m[2] else 0) + 12 * (int(m[3]) + 1)))
    return o
_pn = {}
def piano(midi, secs=3.0, v=.6, soft=2600):
    if not _pn:
        for f in glob.glob(ORCH + "/@minicut/*/VSCO-2-CE/Keys/Upright Piano/*.wav"): i = int(re.search(r"_(\d+)\.wav", f)[1]); (i <= 38) and _pn.update({21 + 2 * i: f})
    k = min(_pn, key=lambda k: abs(k - midi)); x = raw(_pn[k]); a = np.abs(x).max(1); on = int(np.argmax(a > a.max() * .1)); x = x[max(0, on - 48):]; q = bend(x, midi - k - .05, sec(secs)); q = q / (np.sqrt((q[:sec(.5)] ** 2).mean()) + 1e-9) * .1; t = np.arange(len(q)) / SR; return lp(hp(q, 70), soft + 6000 * v, 1) * (np.exp(-np.maximum(0, t - secs * .6) / (secs * .14)) * db(-14 + 14 * v))[:, None]
def harp(midi, secs=1.6, v=.7):
    H = made_("harp", lambda: {m: f for f, m in _tiny("harp")}); k = min(H, key=lambda k: abs(k - midi)); x = raw(H[k]); q = bend(x, midi - k, sec(secs)); t = np.arange(len(q)) / SR; q = q / (np.abs(q).max() + 1e-9) * .35; return hp(q, 90) * (np.exp(-np.maximum(0, t - secs * .55) / (secs * .15)) * db(-12 + 12 * v))[:, None]
def drum(key, secs=.6, seed=0):
    """Four people on great drums, each tuned to the chord by the smallest move there is."""
    r = np.random.default_rng(seed); n = sec(secs); y = np.zeros((n, 2)); near = lambda p: min((q for q in range(int(p) - 8, int(p) + 9) if (q - key) % 12 in (0, 7)), key=lambda q: abs(q - p))
    for i, (k, rings) in enumerate((("ff_1", 25.70), ("mp_2", 24.98), ("fff_1", 25.78), ("mp_1", 24.89))):
        x = raw(V2 + f"VSCO 1 Percussion/drums/bass/bdrum_{k}.wav"); a = np.abs(x).max(1); x = x[max(0, int(np.argmax(a > a.max() * .10)) - 48):] / a.max(); q = bend(x, near(rings + 7) - rings + r.normal(0, .1), n); o = int(abs(r.normal(0, .005)) * SR) if i else 0; q = fit(q, n - o); y[o:] += pan(q, (0, -.7, .6, .3)[i])
    return fade(eq(hp(y / np.abs(y).max(), 45), 1500, 3, .6), .0003, secs * .5)
