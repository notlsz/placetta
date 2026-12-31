"""python3 scripts/play-sound/loops.py site/media/ask/play.mp3 src/site/ask-sound.json: the music of /ask and of the demo at /demo, four layers of
   one piece that go round together (8 bars), and what each thing on the screen sounds like, played by the same people in the same key."""
import json; from score import *
from films import cut
MP3, MAP = sys.argv[1:3]; BARS = 8; N = BARS * 16; all_ = [(16 * k, k, c) for k, c in enumerate(LOOP)]; R = {"Dm": 26, "Bb": 34, "F": 29, "C": 36}; K = {"Dm": 38, "Bb": 34, "F": 41, "C": 36}
beats = [((u + x) * U, v) for u, k, c in all_ for x, v in ((0, .8), (6, .62), (12, .7))]
def layer(play, lufs, g=None, hits=(), deep=.42):
    s = Song(N, True); s.hits += list(hits); [play(s, u, k, c) for u, k, c in all_]; y = sum(desk(s, None, g, deep).values()); y = hp(np.vstack([y, y]), 26)[s.n:]; y = eq(np.vstack([y, y]), 4500, 3.0, .7, "high")[s.n:]; y = y * db(lufs - loud(np.vstack([y, y]))); return np.where(np.abs(y) > .7, np.sign(y) * (.7 + .28 * np.tanh((np.abs(y) - .7) / .28)), y)
def one_(s, u, k, c):      # while you look: a clock, the low strings, and a church with nobody in it
    clock(s, u, 16, 1.0); ost(s, u, c, .55); church(s, u, c, 16, "soft", 0, .62); floor_(s, u, R[c], 16, .55); (k % 2 == 0) and hold(s, u, c, 32, .16, .30, "wb")
def two_(s, u, k, c):      # the high strings, and somebody at a drum
    ost(s, u, c, .85, False, True); (k % 2 == 0) and hold(s, u, c, 32, .34, .58, "vlwb"); drums(s, u, "heart", .7, K[c]); [s.put("drums", u + x, war("small", int(u + x), K[c]), .20, .45 if x % 4 else -.45) for x in (2, 4, 8, 10, 12, 14)]
def three_(s, u, k, c):    # all the drums, and the brass
    drums(s, u, "all" if k % 2 else "lean", .95, K[c]); brass(s, u, c, 16, .60, .84, 0, .60, .2, False); [stab(s, u + x, c, 2.6 if x else 3.4, .97, 0, .9) for x in (0, 6, 12)]; floor_(s, u, R[c], 16, 1.0, (0, 6, 12)); (k % 4 == 0) and s.put("fx", u, crash(1, k), .8); (k == 7) and rise(s, u + 16, 14, .5, False)
def four_(s, u, k, c):     # the tune, and everybody
    tune(s, u, k, .92, 0, 1.0, "hvc", 1); church(s, u, c, 16, "full", 0, .62); sing(s, u, c, 16, .85); ost(s, u, c, .9, False, True)
L = [layer(one_, -20.5), layer(two_, -18.5), layer(three_, -12.8, {"brass": 1.20, "drums": .90}), layer(four_, -13.8, None, beats)]
m = lambda k: sum(L[:k]); print("layers", [round(loud(np.vstack([x, x])), 1) for x in L], "and together", [round(loud(np.vstack([m(k), m(k)])), 1) for k in (1, 2, 3, 4)], "peak", round(float(np.abs(m(4)).max()), 2))
P = .12; pos = 0.0; out = []; one = {}
def add(x, gap=.12): global pos; a = pos; out.append(np.vstack([st(x), np.zeros((sec(gap), 2))])); pos += len(out[-1]) / SR; return a
MARK = .10; add(np.concatenate([np.zeros(sec(MARK)), np.array([.9, -.9, .6]), np.zeros(sec(.15) - 3)]), .1)
loops = [[round(add(np.vstack([x[-sec(P):], x, x[:sec(.35)]]), .2) + P, 6), round(N * U / SR, 6)] for x in L]   # what comes before the first beat is what the last one leaves
def sound(name, x, lufs, a=.0004, z=.05): x = fade(st(x), a, z); x = x * db(lufs - loud(np.vstack([x, np.zeros((max(0, sec(.5) - len(x)), 2))]))); pk = np.abs(x).max(); x = x if pk < .92 else limit(x, 20 * np.log10(.92)); k = add(x, .06); one[name] = [round(k, 5), round(len(x) / SR, 5)]; return x
def alone(secs, *play, g=None):
    """A few people, for a moment, in the same rooms."""
    s = Song(secs * 12, tail=1.0); [p(s) for p in play]; return sum(desk(s, None, g, .3).values())[:sec(secs)]
for i, n in enumerate((62, 65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89)): sound(f"n{i}", verb(bell(n, 1.25, .75), CHURCH(), .34, 300)[:sec(1.25)] * np.exp(-np.maximum(0, np.arange(sec(1.25)) / SR - .55) / .22)[:, None], -14.5, z=.25)
pre = sec(.10); y = np.zeros((sec(.60), 2)); u = np.arange(pre) / pre; y[:pre] += sweep(noise(pre), 500 + 3000 * u, 1.0, 1) * (u ** 2.6)[:, None] * .10; y[pre:] += verb(fit(war("mid", 0), len(y) - pre), CAVE(), .25, 90); sound("land", y, -17.0, z=.2)
sound("big", alone(2.4, lambda s: hit(s, 0, 1.0), lambda s: braam(s, 0, 38, 12, .8)), -11.0, z=.8)
for i in range(4): n = sec(.05); t = np.arange(n) / SR; r = np.random.default_rng(i); sound(f"key{i}", bp(r.standard_normal((n, 2)), 1300 + 250 * i, 6000) * np.exp(-t / .0045)[:, None] + st(np.sin(2 * np.pi * (300 + 45 * i) * t) * np.exp(-t / .010)) * .6, -27.0, z=.02)
for i, n in enumerate((81, 86, 89)): sound(f"coin{i}", verb(harp(n, .8, .9), CHURCH(), .3, 400)[:sec(.8)], -21.0, z=.3)
n = sec(.95); u = np.arange(n) / n; e = np.sin(np.pi * np.clip(u * 1.03, 0, 1) ** 1.8) ** 1.4; y = (sweep(noise(n), 200 + 1700 * e, .9, 1) + sweep(noise(n), 500 + 4200 * e, 1.2, 1) * .4) * e[:, None]; sound("fly", y * np.column_stack([np.cos(u * np.pi / 2), np.sin(u * np.pi / 2)]), -21.0)
sound("no", alone(1.3, lambda s: braam(s, 0, 38, 5, .9, True), lambda s: s.put("drums", 0, war("big", 0), .9)), -12.5, z=.5)
n = sec(.03333); t = np.arange(n) / SR; sound("press", bp(np.random.default_rng(3).standard_normal((n, 2)), 300, 4200) * np.exp(-t / .005)[:, None], -30.0, z=.01)
def everybody(s, secs=2.4, up=0):
    T = secs * 12; braam(s, 0, 38, T * .7, .8); hit(s, 0, 1.1); [s.put("organ", 0, organ(m, secs, "full", .8), .8) for m in (50, 57, 62, 69, 74, 81)]; s.put("organ", 0, organ(38, secs, "pedal", .8), 1.3)
    for I, m, p in ((who("violins"), 74, -.4), (who("violins"), 81, .4), (who("violins"), 86, 0), (who("violas"), 69, .3), (who("celli"), 57, 0), (who("celli"), 50, .2), (who("basses"), 38, 0)): s.put("long", 0, I.play(m, secs, [(0, .95), (secs, .55)], .9, late=.06), .8, p)
    O = made_("aahs", lambda: bank("aahs", 0, 52, range(41, 90), 6.5, 122)); q = sec(secs + 1); t = np.arange(q) / SR; e = np.minimum(1, t / .05) * np.where(t > secs, np.maximum(0, 1 - (t - secs)) ** 1.6, 1); [s.put("choir", 0, fit(O[m][sec(.12):], q) * e[:, None], 1.0, p) for m, p in ((50, 0), (57, -.5), (62, .5), (69, -.3), (74, .3))]
sound("yes", alone(3.8, everybody), -9.5, z=1.2)
sound("start", alone(2.8, lambda s: braam(s, 0, 38, 16, 1.0), lambda s: hit(s, 0, 1.0)), -10.5, z=1.0)
y = np.zeros((sec(1.8), 2)); [y.__setitem__(slice(sec(.0833 * 2 * i), None), y[sec(.0833 * 2 * i):] + fit(bell(n, 1.6, .7), sec(1.8) - sec(.0833 * 2 * i))) for i, n in enumerate((69, 74, 81, 86))]; sound("free", verb(y, CHURCH(), .4, 300), -15.0, z=.7)
x = np.vstack(out); g = min(1.0, .94 / np.abs(x).max()); W = MP3 + ".wav"; write(W, np.clip(x * g, -1, 1), 16)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", W, "-c:a", "libmp3lame", "-b:a", os.environ.get("KBPS", "160") + "k", "-ar", "48000", MP3], check=True); os.path.exists(MP3 + ".keep") or os.remove(W)
json.dump({"mark": MARK, "beat": round(BEAT / SR, 6), "bar": round(BAR / SR, 6), "loops": loops, "one": one}, open(MAP, "w"), separators=(",", ":")); print(round(pos, 1), "s,", round(os.path.getsize(MP3) / 1e6, 2), "MB, gain", round(g, 2))
if os.environ.get("HEAR"):
    [look(np.vstack([q, q]), f"layer {i + 1}") for i, q in enumerate(L)]; [look(np.vstack([m(k), m(k)]), f"1 to {k}") for k in (2, 3, 4)]; np.save(os.environ["HEAR"], np.vstack([m(1), m(2), m(3), m(4)]) * g)
