"""The players. An orchestra recorded one note at a time (Versilian Studios Chamber Orchestra 2, Community Edition, CC0), a choir, great drums and toms
   (MuseScore General), and two that are made here from nothing: a pipe organ and a clock. Every one of them gives back sound that begins to be heard at its
   first sample, so a note is written down where it's meant to land. SOUND_ORCHESTRA: the node_modules the recordings are in."""
import glob, re
from kit import *
ORCH = os.environ.get("SOUND_ORCHESTRA", os.path.join(os.path.dirname(os.path.abspath(__file__)), "node_modules")); V2 = ORCH + "/@minicut/music-samples-2/VSCO-2-CE/"; V1 = ORCH + "/@minicut/music-samples-1/VSCO-2-CE/"; TINY = ORCH + "/tiny-orchestra/samples/"
LET = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}; _raw = {}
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
def exact(x, midi):
    """How far from its name a recording really is, in semitones."""
    m = x.mean(1); a = int(np.argmax(np.abs(m) > np.abs(m).max() * .3)) + sec(.12); y = m[a:a + sec(1.2)]; y = y - y.mean()
    if len(y) < sec(.25): return 0.0
    n = 1 << 19; X = np.abs(np.fft.rfft(y * np.hanning(len(y)), n)); f0 = hz(midi); best = (0, 0.0)
    for c in np.arange(-.6, .601, .01):
        f = f0 * 2 ** (c / 12); s = sum(X[int(round(h * f * n / SR))] ** .5 / h ** .3 for h in range(1, 9) if h * f < 9000)
        if s > best[0]: best = (s, c)
    return float(best[1])
class Held:
    """People who hold a note: each pitch in as many loudnesses as were recorded, the louder one coming in as it grows."""
    def __init__(s, files, tag, cut=60, lead=.75):
        s.at = {}; s.lead = lead; p = f"{CACHE}/held-{tag}.json"; import json; meta = json.load(open(p)) if os.path.exists(p) else {}
        for f, m, lay in files:
            if f not in meta: x = raw(f); a = np.abs(x).max(1); on = int(np.argmax(a > a.max() * .03)); w = sg.sosfilt(sg.butter(2, 25, "lp", fs=SR, output="sos"), np.abs(x[on:on + sec(3)]).mean(1)); hold_ = np.median(w[sec(.6):sec(2.6)]) if len(w) > sec(1.2) else w.max(); meta[f] = [on, float(np.argmax(w > hold_ * lead)) / SR, float(np.sqrt((x[on + sec(.4):on + sec(2.6)] ** 2).mean()) + 1e-9), exact(x, m)]
            s.at.setdefault(m, {})[lay] = f
        json.dump(meta, open(p, "w")); s.meta = meta; s.cut = cut; s.keys = sorted(s.at)
    def play(s, midi, secs, dyn=.7, rel=.30, late=0.0, shift=0, att=None):
        """dyn: how loud, 0 to 1, or [(second, how loud), ...]. shift: use the recording this many keys away, for a second player who isn't the first."""
        ks = sorted(s.keys, key=lambda k: abs(k - midi)); k = ks[min(shift, len(ks) - 1)]; L = sorted(s.at[k]); n = sec(secs + rel); t = np.arange(n) / SR; d = np.interp(t, [q[0] for q in dyn], [q[1] for q in dyn]) if isinstance(dyn, (list, tuple)) else np.full(n, float(dyn)); y = np.zeros((n, 2)); pos = np.linspace(.28, .92, len(L)) if len(L) > 1 else [.6]; g = db(-30 + 30 * d) * np.minimum(1, d / .06)
        for i, l in enumerate(L):
            w = np.ones(n) if len(L) == 1 else np.interp(d, pos, np.eye(len(L))[i]); 
            if w.max() < .01: continue
            f = s.at[k][l]; on, up_, lev, off = s.meta[f]; x = raw(f)[max(0, on + int(late * SR)):]; q = bend(x, midi - k - off, n + sec(.02)); 
            while len(q) < n: c = sec(.35); z = q[sec(.7):-sec(.1)]; e = np.linspace(0, 1, c)[:, None]; h = q[:-sec(.1)].copy(); h[-c:] = h[-c:] * np.sqrt(1 - e) + z[:c] * np.sqrt(e); q = np.vstack([h, z[c:]])
            y += q[:n] / lev * (np.sqrt(w))[:, None]
        e = np.where(t > secs, np.maximum(0, 1 - (t - secs) / rel) ** 1.8, 1.0); e = e * (np.minimum(1, t / att) if att else np.minimum(1, t / .004)); return hp(y * (g * e)[:, None], s.cut) * .1
    def speaks(s, midi):
        """How long before it's heard as a note: a slow bow is asked to begin that much sooner."""
        k = min(s.keys, key=lambda k: abs(k - midi)); L = sorted(s.at[k]); return min(.22, s.meta[s.at[k][L[-1]]][1])
def _files(pat, lay=lambda m: int(m), up=12):
    o = []
    for f in sorted(glob.glob(pat)):
        m = re.search(r"_([A-G])(#?)(\d)_v(\d)", os.path.basename(f))
        if m: o.append((f, LET[m[1]] + (1 if m[2] else 0) + 12 * (int(m[3]) + 1) + up, lay(m[4])))
    return o
def _tiny(d, only=None):
    o = []
    for f in sorted(glob.glob(TINY + d + "/*.mp3")):
        m = re.match(r"([A-G])(s?)(\d)(?:-(p|f))?\.mp3", os.path.basename(f))
        if m: o.append((f, LET[m[1]] + (1 if m[2] else 0) + 12 * (int(m[3]) + 1), 1 if m[4] == "p" else 2))
    return o
_p = {}
def who(k):
    if k not in _p: _p[k] = {"violins": lambda: Held(_files(V2 + "Strings/Violin Section/susVib/*.wav"), "vln", 170), "celli": lambda: Held(_files(V2 + "Strings/Cello Section/susvib/*_1.wav"), "vc", 55), "violas": lambda: Held(_tiny("violas"), "vla", 110), "basses": lambda: Held(_tiny("basses"), "cb", 36),
        "horns": lambda: Held(_files(V1 + "Brass/F Horn/sus/*.wav"), "hn", 60), "bones": lambda: Held(_files(V1 + "Brass/Tenor Trombone/sus/*.wav"), "tbn", 45), "tuba": lambda: Held(_files(V1 + "Brass/Tuba/sus/*.wav"), "tuba", 28), "trumpets": lambda: Held(_tiny("trumpet"), "tpt", 160)}[k]()
    return _p[k]
# ---- the short strokes: thirteen pitches, soft and hard, twice each, so no two that follow each other are the same
_sp = {}
def _spics():
    if not _sp:
        for f in glob.glob(V2 + "Strings/Cello Section/spic/*.wav"):
            m = re.search(r"spic_([A-G])(\d)_v(\d)_RR(\d)", f); k = LET[m[1]] + 12 * (int(m[2]) + 2); x = raw(f); a = np.abs(x).max(1); on = int(np.argmax(a > a.max() * .30)); x = x[max(0, on - 96):]; x = x / np.sqrt((x[:sec(.16)] ** 2).mean()) * .1; _sp[(k, int(m[3]), int(m[4]))] = (x, exact(raw(f), k))
    return _sp
_n = [0]; _cut = {}
def stroke(midi, v=.6, secs=.30, ring=.16):
    """One short stroke of the whole section: softer players, or harder ones, never the same bow twice."""
    S = _spics(); _n[0] += 1; ks = sorted({k[0] for k in S}, key=lambda k: abs(k - midi) + (.9 if (_n[0] // 2) % 3 == 2 and abs(k - midi) < 1 else 0)); k = ks[0]; hard = v > .5; key = (midi, k, hard, _n[0] % 2)
    if key not in _cut: x, off = S[(k, 2 if hard else 1, 1 + _n[0] % 2)]; _cut[key] = bend(x, midi - k - off, sec(.9))
    x = _cut[key]; n = min(len(x), sec(secs + ring)); t = np.arange(n) / SR; e = np.where(t > secs, np.exp(-(t - secs) / (ring / 3)), 1); return x[:n] * e[:, None] * db(-17 + 17 * v)
# ---- a grand old upright, one note and all its air
_pn = {}
def piano(midi, secs=3.0, v=.6, soft=2600):
    if not _pn:
        for f in glob.glob(ORCH + "/@minicut/*/VSCO-2-CE/Keys/Upright Piano/*.wav"): i = int(re.search(r"_(\d+)\.wav", f)[1]); (i <= 38) and _pn.update({21 + 2 * i: f})
    k = min(_pn, key=lambda k: abs(k - midi)); x = raw(_pn[k]); a = np.abs(x).max(1); on = int(np.argmax(a > a.max() * .1)); x = x[max(0, on - 48):]; q = bend(x, midi - k - .05, sec(secs)); q = q / (np.sqrt((q[:sec(.5)] ** 2).mean()) + 1e-9) * .1; t = np.arange(len(q)) / SR; return lp(hp(q, 70), soft + 6000 * v, 1) * (np.exp(-np.maximum(0, t - secs * .6) / (secs * .14)) * db(-14 + 14 * v))[:, None]
def harp(midi, secs=1.6, v=.7):
    H = made_("harp", lambda: {m: f for f, m, _ in _tiny("harp")}); k = min(H, key=lambda k: abs(k - midi)); x = raw(H[k]); q = bend(x, midi - k, sec(secs)); t = np.arange(len(q)) / SR; q = q / (np.abs(q).max() + 1e-9) * .35; return hp(q, 90) * (np.exp(-np.maximum(0, t - secs * .55) / (secs * .15)) * db(-12 + 12 * v))[:, None]
_m = {}
def made_(k, f):
    if k not in _m: _m[k] = f()
    return _m[k]
# ---- a pipe organ: every stop a rank of pipes, every pipe a little out with its neighbour, its breath before its note
PRIN = np.array([1, .62, .40, .22, .15, .09, .06, .04, .028, .02]); FLUTE = np.array([1, .10, .16, .03, .03]); REED = np.array([1, .95, .9, .78, .66, .55, .46, .38, .31, .25, .2, .16, .13, .10, .08, .06]); BOURD = np.array([1, .05, .20, .02, .05])
STOPS = {"soft": ((1, FLUTE, .9), (.5, BOURD, .8), (2, FLUTE, .35)), "pedal": ((.5, PRIN, .9), (1, PRIN, .6), (.25, BOURD, .5), (2, PRIN, .2)), "sing": ((1, PRIN, 1), (2, PRIN, .45), (1, FLUTE, .6), (4, FLUTE, .16)), "full": ((.5, PRIN, .7), (1, PRIN, 1), (2, PRIN, .7), (3, PRIN, .32), (4, PRIN, .42), (6, FLUTE, .16), (8, FLUTE, .15), (1, REED, .34), (.5, REED, .22))}
def organ(midi, secs, stop="sing", rel=.20, v=1.0):
    key = f"{midi}{secs:.3f}{stop}{rel}"
    if key in _m: return _m[key] * v
    r = np.random.default_rng(int(midi) * 131 + len(stop)); n = sec(secs + rel); t = np.arange(n) / SR; y = np.zeros((n, 2)); f0 = hz(midi); air = lp(r.standard_normal(n), 6, 1); air = air / air.std()
    for j, (ratio, shape, w) in enumerate(STOPS[stop]):
        f = f0 * ratio * 2 ** (r.normal(0, 2.2) / 1200); q = np.zeros(n); slow = .018 + 2.6 / max(f, 30)
        for h, a in enumerate(shape, 1):
            if h * f > 11000: break
            q += a * (1 - np.exp(-t / (slow * (.55 if h == 2 else 1.0 / (1 + .12 * h))))) * np.sin(2 * np.pi * (h * f * t + r.random()) + .012 * h * air)
        q += bp(r.standard_normal(n), min(2 * f, 6000), min(6 * f + 200, 12000), 1) * np.exp(-t / .035) * .10 + (bp(r.standard_normal(n), 900, 5000, 1) * .006); side = .62 * (1 if (int(midi) + j) % 2 else -1); y += pan(q * w / np.sqrt((shape ** 2).sum()), side)
    e = np.where(t > secs, np.exp(-(t - secs) / (rel / 4)), 1.0) * (1 + .010 * air); _m[key] = y * e[:, None] * .055; return _m[key] * v
# ---- a clock on the wall
def tick(tock=False, v=1.0):
    def make():
        r = np.random.default_rng(5 + tock); n = sec(.16); t = np.arange(n) / SR; k = .82 if tock else 1.0; y = np.zeros(n)
        for at, g in ((0, .42), (.0175, 1.0)):
            m = n - sec(at); u = np.arange(m) / SR; q = sum(a * np.sin(2 * np.pi * f * k * u + p) * np.exp(-u / d) for f, a, d, p in ((1180, .5, .011, 0), (2350, 1, .0085, 1), (3620, .8, .006, 2), (5150, .5, .0042, 0), (7400, .28, .003, 1))) + .55 * np.sin(2 * np.pi * 410 * k * u) * np.exp(-u / .016) + hp(r.standard_normal(m), 3000) * np.exp(-u / .0016) * .7; y[sec(at):] += q * g
        return st(y / np.abs(y).max())
    return made_(f"tick{tock}", make) * v
# ---- war drums: recorded skins and nothing else. Six people in a line on great drums, and a kettledrummer who knows what chord it is
def _hit(f):
    x = raw(f); a = np.abs(x).max(1); on = int(np.argmax(a > a.max() * .10)); return x[max(0, on - 48):] / a.max()
def _near(p, key, five=True):
    """The nearest root of the chord, or its fifth: a drum rings at some pitch, and in the wrong one it is mud."""
    return min((n for n in range(int(p) - 8, int(p) + 9) if (n - key) % 12 in ((0, 7) if five else (0,))), key=lambda n: abs(n - p))
RINGS = {"ff_1": 25.70, "mp_2": 24.98, "fff_1": 25.78, "mp_1": 24.89, "fff_2": 26.39}; WOOD = {36: 28.23, 41: 30.70, 43: 31.72, 48: 34.20}; TOMS = {52: 48.42, 55: 49.89, 48: 46.44}
def _skin(semi, seed, long=1.0, wood=.5, key=38):
    r = np.random.default_rng(seed); D = V2 + "VSCO 1 Percussion/drums/bass/bdrum_"; n = sec(2.6 * long); y = np.zeros((n, 2)); T = bank("taiko", 0, 116, [36, 41, 43, 48], 1.8, 124)
    for i, (k, lean) in enumerate((("ff_1", 0), ("mp_2", 1), ("fff_1", 0), ("mp_1", 2), ("fff_2", 0), ("ff_1", 1))):
        q = bend(_hit(D + k + ".wav"), _near(RINGS[k] + semi + lean, key) - RINGS[k] + r.normal(0, .10), n); o = int(abs(r.normal(0, .006)) * SR) if i else 0; q = fit(q, n - o); y[o:] += pan(q, (0, -.7, .6, .75, -.4, .2)[i]) * (1, .8, .8, .7, .7, .6)[i]
    for i, k in enumerate((43, 41, 48)):
        q = bend(T[k], _near(WOOD[k] + semi, key) - WOOD[k] + r.normal(0, .06), n); q = q / (np.abs(q).max() + 1e-9); o = int(abs(r.normal(0, .005)) * SR); q = fit(q, n - o); y[o:] += pan(q, (-.5, .5, 0)[i]) * wood
    y = eq(eq(hp(y, 32, 2), 75, 3, .8), 2400, 3, .7); y = y / np.abs(y).max(); t = np.arange(n) / SR; return fade(sat(y * 1.15, 1.1) * np.exp(-np.maximum(0, t - .7 * long) / (.45 * long))[:, None], .0003, .2)
def war(kind="big", i=0, key=38):
    """big: everybody, low. mid: higher and shorter. small: one hand. Tuned to the chord."""
    k = key % 12
    if kind == "big": return made_(f"big{i % 2}-{k}", lambda: _skin(0, 11 + i % 2, 1.25, .5, key))
    if kind == "mid": return made_(f"mid{i % 3}-{k}", lambda: _skin(7 + i % 3, 21 + i % 3, .60, .7, key) * .8)
    return made_(f"small{i % 4}-{k}", lambda: _skin(11 + i % 3, 31 + i % 4, .34, .9, key) * .5)
def tom(i=0, key=38):
    M = bank("tom", 0, 117, [41, 43, 45, 48, 52, 55, 60], 1.4, 120); m = (52, 55, 48)[i % 3]; return made_(f"tom{i % 3}-{key % 12}", lambda: (lambda x: bend(x / (np.abs(x).max() + 1e-9), _near(TOMS[m], key) - TOMS[m]))(M[m]))
def kettle(midi, v=.9, secs=2.4, i=0):
    """A kettledrum, tuned."""
    K = made_("kettles", lambda: [({47: 46.86, 49: 49.52, 52: 52.43, 41: 41.47, 55: 54.53}[m], f) for f, m, _ in _tiny("timpani")]); ks = sorted(K, key=lambda q: abs(q[0] - midi)); m, f = ks[0]; key = f"kt{midi}{secs}"; x = made_(key, lambda: bend(_hit(f), midi - m, sec(secs))); t = np.arange(len(x)) / SR; return lp(x, 900 + 9000 * v, 1) * (np.exp(-np.maximum(0, t - secs * .6) / (secs * .13)) * db(-18 + 18 * v))[:, None]
def crash(v=1.0, i=0): x = made_(f"crash{i % 2}", lambda: (lambda q: hp(q / np.abs(q).max(), 500))(raw(TINY + f"cymbal/crash{1 + i % 2}.mp3"))); return x * v * .5
def cymbal_roll(secs): x = made_("cymroll", lambda: raw(TINY + "cymbal/swell1.mp3")); a = np.abs(x).max(1); k = int(np.argmax(sg.sosfilt(sg.butter(1, 3, "lp", fs=SR, output="sos"), a))); q = x[max(0, k - sec(secs)):k]; return fade(hp(q / (np.abs(q).max() + 1e-9), 300), .1, .01)
def drum_roll(secs, midi=38):
    T = made_("troll", lambda: {m: f for f, m, _ in _tiny("timpaniRoll")}); k = min(T, key=lambda k: abs(k - midi)); x = raw(T[k]); q = bend(x, midi - k); 
    while len(q) < sec(secs): c = sec(.2); z = q[sec(.5):]; e = np.linspace(0, 1, c)[:, None]; h = q.copy(); h[-c:] = h[-c:] * np.sqrt(1 - e) + z[:c] * np.sqrt(e); q = np.vstack([h, z[c:]])
    return q[:sec(secs)] / np.abs(q).max()
def field(secs):
    x = made_("sroll", lambda: raw(TINY + "snareRoll/roll1.mp3")); q = x[sec(.2):]
    while len(q) < sec(secs): c = sec(.15); z = x[sec(.4):]; e = np.linspace(0, 1, c)[:, None]; h = q.copy(); h[-c:] = h[-c:] * np.sqrt(1 - e) + z[:c] * np.sqrt(e); q = np.vstack([h, z[c:]])
    return hp(q[:sec(secs)] / np.abs(q).max(), 150)
