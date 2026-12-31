"""python3 scripts/play-sound/loops.py site/media/ask/play.mp3 src/site/ask-sound.json: the music of /ask and of the demo at /demo, four layers of
   one track that go round together (8 bars), and what each thing on the screen sounds like, in the same key."""
import json; from score import *
MP3, MAP = sys.argv[1:3]; BARS = 8; all_ = list(enumerate(LOOP)); beats = [(k * BAR + i * S16, v) for k in range(BARS) for i, v in ((0, .95), (4, .55), (10, .9), (12, .55))]
def layer(play, lufs, g=None, only=None, deep=1.0, hits=()):
    s = Song(BARS, True); s.hits += list(hits); [play(s, k * BAR, k, c) for k, c in all_]; y = sum(desk(s, only, g, deep).values()); y = hp(np.vstack([y, y]), 28)[s.n:]; y = y * db(lufs - loud(np.vstack([y, y]))); return np.where(np.abs(y) > .7, np.sign(y) * (.7 + .28 * np.tanh((np.abs(y) - .7) / .28)), y)
def one_(s, a, k, c):      # while you look: the strings running, low, and something breathing under them
    strokes(s, a, c, g=.85, which="low", seed=k, soft=.92); (k % 2 == 0) and hold(s, a, c, 1, g=.9); (k % 2) and hold(s, a, c, 1, g=.9); subs(s, a, c, g=.62); s.put("skins", a, BOOM(0, .55), .5); s.put("skins", a + 10 * S16, BOOM(0, .55), .3)
    for i in range(0, 16, 2): s.put("drums", a + i * S16, HAT(i % 3), .22 * (1 if i % 4 == 2 else .55), .2)
def two_(s, a, k, c):      # the big drums, the violins, a bass that runs
    strokes(s, a, c, which="high", seed=k + 50); skins(s, a, k); pulse(s, a, c)
    for i in range(16): s.put("drums", a + i * S16, HAT(i % 3), .30 * (.62, .22, .42, .28)[i % 4], .28 if i % 2 else -.18)
def three_(s, a, k, c):    # the break, the bass with teeth, the brass
    two_step(s, a, k); subs(s, a, c); reese(s, a, c, k=k); stabs(s, a, c); (k % 4 == 0) and crash(s, a, .8)
def four_(s, a, k, c):     # the tune, and everybody
    tune(s, a, k); wall(s, a, c); sing(s, a, c); (k % 4 == 0) and crash(s, a, .9); (k == 7) and roll(s, a + BAR, .5, .8)
    for i in range(0, 16, 4): s.put("drums", a + i * S16, RIDE(), .26, -.25)
L = [layer(one_, -21.0, {"low": 1.0, "choir": .75, "sub": .55, "skins": .8, "drums": .8}), layer(two_, -18.5, {"high": .62, "skins": .75, "synth": .9, "drums": .8}, hits=beats, deep=.6),
     layer(three_, -11.8, {"kick": .92, "drums": 1.05, "sub": .42, "reese": .60, "brass": .62, "fx": .8}), layer(four_, -14.6, {"brass": .80, "high": .50, "choir": .30, "lead": 1.35, "synth": 1.0, "fx": .8, "drums": .7}, hits=beats)]
m = lambda k: sum(L[:k]); print("layers", [round(loud(np.vstack([x, x])), 1) for x in L], "and together", [round(loud(np.vstack([m(k), m(k)])), 1) for k in (1, 2, 3, 4)], "peak", round(float(np.abs(m(4)).max()), 2))
P = .12; pos = 0.0; out = []; one = {}
def add(x, gap=.12): global pos; a = pos; out.append(np.vstack([st(x), np.zeros((sec(gap), 2))])); pos += len(out[-1]) / SR; return a
MARK = .10; add(np.concatenate([np.zeros(sec(MARK)), np.array([.9, -.9, .6]), np.zeros(sec(.15) - 3)]), .1)
loops = [[round(add(np.vstack([x[-sec(P):], x, x[:sec(.35)]]), .2) + P, 6), round(BARS * BAR / SR, 6)] for x in L]   # what comes before the first beat is what the last one leaves
def sound(name, x, g=1.0): x = fade(st(x) * g, .0004, .012); pk = np.abs(x).max(); x = x / max(1, pk / .92); a = add(x, .06); one[name] = [round(a, 5), round(len(x) / SR, 5)]
def ring(n, d=.72, g=1.0):   # a light: glass, a string under it, and its own echo an octave up
    m = sec(d); t = np.arange(m) / SR; f = hz(n); y = np.sin(2 * np.pi * f * t + 2.6 * np.exp(-t / .05) * np.sin(2 * np.pi * f * 3.01 * t)) * np.exp(-t / .16) + .5 * np.sin(2 * np.pi * f * 2 * t + 1.2 * np.exp(-t / .03) * np.sin(2 * np.pi * f * 5.02 * t)) * np.exp(-t / .24); C = bank("cel", 0, 8, [min(96, n)], 1.2, 124)[min(96, n)]; y = st(y) * .42 + fit(C, m) * 1.5; e = np.zeros_like(y); k = sec(.0833 * 1.5); e[k:] += y[:-k][:, ::-1] * .22; return verb(eq(y + e, 5200, 5, .7, "high"), ROOM(), .14, 500) * np.minimum(1, t / .0012)[:, None] * g
for i, n in enumerate((65, 68, 70, 72, 75, 77, 80, 82, 84, 87, 89, 92)): sound(f"n{i}", ring(n), .78)
pre = sec(.10); y = np.zeros((sec(.44), 2)); u = np.arange(pre) / pre; y[:pre] += sweep(noise(pre), 900 + 6200 * u, 1.4, 1) * (u ** 2.4)[:, None] * .34; q = fit(BOOM(4, .14), len(y) - pre); y[pre:] += q * .62 + fit(hp(SNARE(), 2200) * .28, len(y) - pre); sound("land", y)
y = fit(CINE()[:sec(1.7)], sec(1.7)) * .74; s = Song(1.4); stabs(s, 0, "i", P=((0, 3),)); y += fit(desk(s, ("brass",))["brass"], len(y)) * .8 + fit(CRASH(), len(y)) * .30; sound("big", y)
for i, f in enumerate((1870, 2060, 1760, 2210)): n = sec(.032); t = np.arange(n) / SR; sound(f"key{i}", bp(noise(n), 1800, 9000) * np.exp(-t / .0035)[:, None] * .9 + st(np.sin(2 * np.pi * f * t) * np.exp(-t / .006) * .35))
for i, n in enumerate((84, 87, 92)): t = np.arange(sec(.30)) / SR; sound(f"coin{i}", st(sum(np.sin(2 * np.pi * hz(n) * k * t) * np.exp(-t / d) * w for k, d, w in ((1, .07, .5), (2, .05, .25), (3.01, .03, .15))) * np.minimum(1, t / .001)))
n = sec(.95); u = np.arange(n) / n; e = np.sin(np.pi * np.clip(u * 1.03, 0, 1) ** 1.8) ** 1.4; y = (sweep(noise(n), 260 + 2600 * e, .9, 1) + sweep(noise(n), 700 + 6800 * e, 1.4, 1) * .6) * e[:, None]; sound("fly", y * np.column_stack([np.cos(u * np.pi / 2), np.sin(u * np.pi / 2)]) * .62)
n = sec(.62); t = np.arange(n) / SR; z = supersaw(hz(41), n, 5, 14) + supersaw(hz(42), n, 5, 14) * .9 + st(sine(hz(29), n)) * .8; z = sat(sweep(z, 1250, .9) * 1.4, 2.2) * np.where(t < .16, 1, np.where(t < .215, 0, np.exp(-np.maximum(0, t - .40) / .05)))[:, None] * .5; sound("no", z + fit(BOOM(-3, .5), n) * .62)
n = sec(.03333); t = np.arange(n) / SR; sound("press", bp(noise(n), 500, 6000) * np.exp(-t / .004)[:, None] * 1.4)
def chord(secs, notes, k=1.0, open_=True):
    s = Song(secs * SR / BAR, tail=1.0); n = sec(secs); e = adsr(n, .012, 1.4, .30, .5); A = bank("aahs", 0, 52, range(41, 90), 6.5, 122); H = bank("horn", 0, 60, range(38, 80), 2.4, 124); T = bank("tpt", 0, 56, range(58, 92), 2.4, 122); S = bank("strings", 0, 48, range(41, 90)); h = np.arange(n) / SR
    for i, m in enumerate(notes):
        p = (-.6, .5, -.3, .3, 0, .6, -.5)[i % 7]
        if m >= 41: s.put("choir", 0, fit(A[m][sec(.08):], n) * e[:, None], .8 * k, p); s.put("high", 0, fit(S[m][sec(.12):], n) * (np.minimum(1, h / .012) * np.exp(-h / .9))[:, None], 1.2 * k, -p)
        if 38 <= m < 80: s.put("brass", 0, fit(H[m][sec(.09):], n) * (np.minimum(1, h / .012) * np.exp(-h / .55))[:, None], .75 * k, p)
        if m >= 65: s.put("brass", 0, fit(T[m][sec(.012):], n) * (np.minimum(1, h / .006) * np.exp(-h / .38))[:, None], .42 * k, -p)
    s.put("synth", 0, sum(supersaw(hz(m), n, 5, 15) for m in notes) / len(notes) * np.exp(-h / .5)[:, None], .8 * k)
    if open_: s.put("fx", 0, CRASH(), .6); s.put("fx", 0, CINE(), .8); s.put("kick", 0, KICK(), .8)
    y = sum(desk(s).values()); return limit(y / np.abs(y).max() * 1.5, -1.0) * .98
sound("yes", fade(chord(3.6, (41, 48, 53, 60, 65, 72, 77, 84))[:sec(3.6)], .0005, .9))
s = Song(2.0); braam(s, 0, 29, .9); stabs(s, 0, "i", P=((0, 4),)); crash(s, 0, .8); y = sum(desk(s).values())[:sec(2.5)]; sound("start", fade(limit(y / np.abs(y).max() * 1.4, -1), .0005, .7))
y = np.zeros((sec(1.5), 2)); [y.__setitem__(slice(sec(.0833 * i), None), y[sec(.0833 * i):] + fit(ring(n, 1.2, .55), sec(1.5) - sec(.0833 * i))) for i, n in enumerate((80, 84, 87, 92))]; sound("free", fade(verb(y, HALL(), .22, 400), .0005, .4))
x = np.vstack(out); g = min(1.0, .94 / np.abs(x).max()); W = MP3 + ".wav"; import wave
with wave.open(W, "wb") as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x * g, -1, 1) * 32767).astype("<i2").tobytes())
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", W, "-c:a", "libmp3lame", "-b:a", os.environ.get("KBPS", "160") + "k", "-ar", "48000", MP3], check=True); os.path.exists(MP3 + ".keep") or os.remove(W)
json.dump({"mark": MARK, "beat": round(BEAT / SR, 6), "bar": round(BAR / SR, 6), "loops": loops, "one": one}, open(MAP, "w"), separators=(",", ":")); print(round(pos, 1), "s,", round(os.path.getsize(MP3) / 1e6, 2), "MB, gain", round(g, 2))
if os.environ.get("HEAR"): 
    y = np.vstack([m(1), m(2), m(3), m(4)]) * g; from tl import look; [look(np.vstack([q, q]), f"layer {i}") for i, q in enumerate(L)]; look(np.vstack([m(4), m(4)]), "all four"); np.save(os.environ["HEAR"], y)
