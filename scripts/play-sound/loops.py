"""python3 scripts/play-sound/loops.py site/media/ask/play.mp3 src/site/ask-sound.json: the music of /ask and of the demo at /demo, and what each thing on the
   screen sounds like. Four stretches of the track, four bars each, on the same chords, one louder than the last: the page plays one of them at a time."""
import json, sys; from track import *; from players import *
MP3, MAP = sys.argv[1:3]; N = 4 * BAR; P = .12; pos = 0.0; out = []; one = {}; key = 35   # B
def add(x, gap=.12): global pos; a = pos; out.append(np.vstack([st(x), np.zeros((sec(gap), 2))])); pos += len(out[-1]) / SR; return a
def loop(bar, lufs, xf=.010):
    """Round and round: the last hundredth of a second already is what comes before the first beat."""
    a, k = at(bar), sec(xf); x = X[a:a + N].copy(); w = np.linspace(0, np.pi / 2, k)[:, None]; x[-k:] = x[-k:] * np.cos(w) + X[a - k:a] * np.sin(w); x = x * db(lufs - loud(np.vstack([x, x]))); return x
L = [loop(8, -20.0), loop(16, -16.5), loop(26, -13.0), loop(66, -11.5)]
MARK = .10; add(np.concatenate([np.zeros(sec(MARK)), np.array([.9, -.9, .6]), np.zeros(sec(.15) - 3)]), .1)
loops = [[round(add(np.vstack([x[-sec(P):], x, x[:sec(.35)]]), .2) + P, 6), round(N / SR, 6)] for x in L]
def sound(name, x, lufs, a=.0004, z=.05): x = fade(st(x), a, z); x = x * db(lufs - loud(np.vstack([x, np.zeros((max(0, sec(.5) - len(x)), 2))]))); x = x if np.abs(x).max() < .92 else limit(x, -.8); one[name] = [round(add(x, .06), 5), round(len(x) / SR, 5)]
CHURCH = hall(4.4, .030, 3600, 9, 8, 1.5); room = lambda x, wet, cut, secs: fit(np.vstack([x, np.zeros((sec(1), 2))]) + hp(np.column_stack([sg.oaconvolve(np.vstack([x, np.zeros((sec(1), 2))])[:, c], CHURCH[:, c])[:len(x) + sec(1)] for c in (0, 1)]), cut) * wet, sec(secs))
def bell(m, secs, v=.7): return fit(piano(m, secs, v, 3400), sec(secs)) + fit(harp(m + 12 if m + 12 <= 100 else m, secs * .8, v), sec(secs)) * .5
def hit(when, secs, z): o = np.zeros((sec(secs), 2)); blow(o, 0, when, secs, 0, z); return o
for i, n in enumerate((59, 62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86)): sound(f"n{i}", room(bell(n, 1.0), .34, 300, 1.2) * np.exp(-np.maximum(0, np.arange(sec(1.2)) / SR - .5) / .2)[:, None], -17.5, z=.25)
pre = sec(.10); u = np.arange(pre) / pre; r = np.random.default_rng(1); y = np.zeros((sec(.60), 2)); y[:pre] += sweep(r.standard_normal((pre, 2)), 500 + 3000 * u, 1.0, 1) * (u ** 2.6)[:, None] * .08; y[pre:] += room(drum(key, .45), .2, 120, .5); sound("land", y, -18.0, z=.2)
sound("big", hit(LAST, 2.0, 1.0), -13.0, z=.6)
for i in range(4): n = sec(.05); t = np.arange(n) / SR; r = np.random.default_rng(i); sound(f"key{i}", bp(r.standard_normal((n, 2)), 1300 + 250 * i, 6000) * np.exp(-t / .0045)[:, None] + st(np.sin(2 * np.pi * (300 + 45 * i) * t) * np.exp(-t / .010)) * .6, -28.0, z=.02)
for i, n in enumerate((78, 83, 86)): sound(f"coin{i}", room(harp(n, .7, .9), .3, 400, .8), -22.0, z=.3)
n = sec(.95); u = np.arange(n) / n; e = np.sin(np.pi * np.clip(u * 1.03, 0, 1) ** 1.8) ** 1.4; r = np.random.default_rng(2); y = (sweep(r.standard_normal((n, 2)), 200 + 1700 * e, .9, 1) + sweep(r.standard_normal((n, 2)), 500 + 4200 * e, 1.2, 1) * .4) * e[:, None]; sound("fly", y * np.column_stack([np.cos(u * np.pi / 2), np.sin(u * np.pi / 2)]), -22.0)
sound("no", hit(LAST, 1.3, .7), -13.0, z=.4)
n = sec(.03333); t = np.arange(n) / SR; sound("press", bp(np.random.default_rng(3).standard_normal((n, 2)), 300, 4200) * np.exp(-t / .005)[:, None], -30.0, z=.01)
sound("yes", hit(LAST, 3.7, 2.0), -11.5, z=1.0); sound("start", hit(LAST, 2.6, 1.6), -12.5, z=.8)
y = np.zeros((sec(1.8), 2))
for i, n in enumerate((66, 71, 78, 83)): a = sec(8 / 27 * i); q = bell(n, 1.4); m = min(len(q), len(y) - a); y[a:a + m] += q[:m]
sound("free", room(y, .4, 300, 2.0), -17.0, z=.6)
x = np.vstack(out); g = min(1.0, .96 / np.abs(x).max()); W = MP3 + ".wav"; write(W, np.clip(x * g, -1, 1), 16)
tag = ["-metadata", "title=Vanguard (excerpts, for placetta.com)", "-metadata", "artist=Scott Buckley", "-metadata", "comment='Vanguard' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au. Shortened, a little faster, and cut into loops."]
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", W, "-c:a", "libmp3lame", "-b:a", os.environ.get("KBPS", "160") + "k", "-ar", "48000", *tag, MP3], check=True); os.remove(W)
json.dump({"mark": MARK, "beat": round(8 / 27, 6), "bar": round(8 / 9, 6), "loops": loops, "one": one}, open(MAP, "w"), separators=(",", ":")); print(round(pos, 1), "s,", round(os.path.getsize(MP3) / 1e6, 2), "MB, gain", round(g, 2))
if os.environ.get("HEAR"): [look(np.vstack([q, q]), f"loop {i + 1}") for i, q in enumerate(L)]
