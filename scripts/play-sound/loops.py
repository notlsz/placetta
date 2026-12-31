"""python3 scripts/play-sound/loops.py site/media/ask/play.mp3 src/site/ask-sound.json   (needs numpy, scipy, numba and ffmpeg)

The music and the sounds of /ask in one file, from the same instruments as the film's (synth.py). Nothing sampled, nothing borrowed.
Four layers of the same eight bars, each cut from the middle of three turns so its echoes come round with it; then every sound a
thing on the screen makes. A click at the very start says where the file begins, whatever the browser's decoder adds before it."""
import sys, json, subprocess, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from synth import *
MP3, MAP = sys.argv[1:3]; T = 3; BARS = 8; N = BARS * BAR * T + SR; PROG = ["Am", "F", "C", "G", "Am", "F", "C", "G"]
CH = {"Am": ("A1", ["A3", "C4", "E4", "A4"]), "F": ("F1", ["A3", "C4", "F4", "A4"]), "C": ("C2", ["G3", "C4", "E4", "G4"]), "G": ("G1", ["G3", "B3", "D4", "G4"])}
HOOK = {"Am": [(0, "E5", 3), (3, "D5", 3), (6, "C5", 2), (8, "A4", 3), (11, "C5", 3), (14, "D5", 2)], "F": [(0, "C5", 3), (3, "A4", 3), (6, "C5", 2), (8, "D5", 3), (11, "E5", 5)], "C": [(0, "G5", 3), (3, "E5", 3), (6, "D5", 2), (8, "C5", 3), (11, "D5", 3), (14, "E5", 2)], "G": [(0, "D5", 3), (3, "B4", 3), (6, "D5", 2), (8, "G5", 3), (11, "E5", 3), (14, "D5", 2)]}
F = lambda c: [hz(x) for x in CH[c][1]]; K, CL = kick(), clap(); HC = [hat(.014 + .003 * i) for i in range(5)]; HO = [hat(.085, True) for _ in range(3)]; RD = [ride() for _ in range(9)]; CR = crash()
duck = np.ones(N)
for b in range(BARS * T * 4): i = b * BEAT; m = min(int(.30 * SR), N - i); t = np.arange(m) / SR; duck[i:i + m] = 1 - np.where(t < .012, t / .012, np.maximum(0, 1 - (t - .012) / .215) ** 1.5)
d = lambda x, a: x * (1 - a * (1 - duck))
def layer(parts):   # parts: name -> (events, loudness, how much the kick pushes it, low cut, room, echo)
    o = np.zeros((2, N)); wet = np.zeros((2, N)); far = np.zeros((2, N))
    for ev, lu, amt, lc, rm, ec in parts:
        x = np.zeros((2, N))
        for s, y, g, pan in ev:
            i = int(round(s * S16)); y = st(y, pan) if y.ndim == 1 else y; n = min(y.shape[1], N - i)
            if n > 0: x[:, i:i + n] += y[:, :n] * g
        x *= 10 ** ((lu - loud(x)) / 20); x = cut(d(x, amt), lc) if lc else d(x, amt); o += x; wet += x * rm; far += x * ec
    r = d(room(cut(wet, 320)), .6) + d(cut(echo(far), 420, 6500), .5); a, z = BARS * BAR, 2 * BARS * BAR; P = int(.12 * SR); y = (o + r)[:, a - P:z + int(.35 * SR)].copy()
    E, c = P + BARS * BAR, int(.024 * SR); k = np.linspace(0, np.pi / 2, c); y[:, E - c:E] = y[:, E - c:E] * np.cos(k) + y[:, P - c:P] * np.sin(k); return y   # what comes before the first beat is what the last one leaves
def arp(lift_): return [(b * 16 + i, pluck(F(c)[[0, 2, 1, 3, 2, 1, 3, 2, 0, 3, 1, 2, 3, 1, 2, 3][i]] * 2 * (2 if i % 8 == 7 and lift_ else 1), .07, 2300 if not lift_ else 3300), 1 if i % 4 == 0 else .72, .55 if i % 2 else -.55) for b, c in enumerate(PROG * T) for i in range(16)]
ROLL = [(s, 2 if s in (6, 14) else 1) for s in range(16) if s % 4]; ALL = list(enumerate(PROG * T))
A = layer([(arp(False), -22.5, .5, 260, .34, .36), ([(b * 16, pad(F(c), 1.5, 1500, .05, .25), 1, 0) for b, c in ALL], -24.5, .8, 150, .3, 0), ([(b * 16 + s, HC[(b * 7 + s * 3) % 5], .62 if s % 2 else .42, .25 if s % 2 else -.2) for b, _ in ALL for s in range(0, 16)], -33, 0, None, .05, 0), ([(b * 16 + s, bass(hz(CH[c][0]) * 1, .11, .5), 1, 0) for b, c in ALL for s in (0, 6, 10)], -23, 0, 33, 0, 0)])
Bl = layer([([(b * 16 + s, K, 1, 0) for b, _ in ALL for s in (0, 4, 8, 12)], -15.0, 0, None, 0, 0), ([(b * 16 + s, CL, 1, 0) for b, _ in ALL for s in (4, 12)] + [(b * 16 + 12 + i, snare(.4 + .15 * i, 210 + 16 * i), 1, 0) for b, _ in ALL if b % 8 == 7 for i in range(4)], -19.2, 0, None, .16, 0), ([(b * 16 + s, HO[(b + s) % 3], .85, .12) for b, _ in ALL for s in (2, 6, 10, 14)], -26.5, 0, None, .05, 0), ([(b * 16 + s, bass(hz(CH[c][0]) * o, .085, 1.1), 1, 0) for b, c in ALL for s, o in ROLL], -17.6, .92, 33, 0, 0)])
C_ = layer([([(b * 16 + s, stab(F(c), .105, 4800), .85 if s in (0, 6, 11) else .62, 0) for b, c in ALL for s in (0, 3, 6, 8, 11, 14)], -20.6, .8, 170, .30, 0), ([(b * 16 + s, RD[(b * 5 + s // 2) % 9], .5, .3) for b, _ in ALL for s in range(0, 16, 2)] + [(b * 16, CR, .8, 0) for b, _ in ALL if b % 4 == 0], -27.5, 0, None, .05, 0)])
def tune():
    o, prev = [], None
    for b, c in ALL:
        for s, n, k in HOOK[c]: f = hz(n) * (2 if b % 8 > 3 else 1); o.append((b * 16 + s, lead(f, k * .1 * .86, prev, 7600, .5), 1, 0)); prev = f
    return o
D = layer([(tune(), -19.4, .36, 260, .26, .30), ([(b * 16, choir(F(c), 1.5, .03, .25), 1, 0) for b, c in ALL], -25.5, .8, 150, .3, 0)])
P = .12; seq = []; pos = 0.0; out = []
def add(x, gap=.12):
    global pos
    x = st(x) if x.ndim == 1 else x; a = pos; out.append(np.concatenate([x, np.zeros((2, int(round(gap * SR))))], axis=1)); pos += out[-1].shape[1] / SR; return a
MARK = .10; add(np.concatenate([np.zeros(int(MARK * SR)), np.array([.9, -.9, .6]), np.zeros(int(.15 * SR) - 3)]), .1); loops = [[round(add(x, .2) + P, 6), round(BARS * BAR / SR, 6)] for x in (A, Bl, C_, D)]
print("layers", [round(loud(x[:, int(P * SR):int(P * SR) + BARS * BAR]), 1) for x in (A, Bl, C_, D)], "together", round(loud(sum(x[:, int(P * SR):int(P * SR) + BARS * BAR] for x in (A, Bl, C_, D))), 1), "peak", round(float(np.abs(sum(x[:, int(P * SR):int(P * SR) + BARS * BAR] for x in (A, Bl, C_, D))).max()), 2))
seam = lambda x: float(np.abs(x[:, int(P * SR) + BARS * BAR - 1] - x[:, int(P * SR) - 1]).max()); print("the join, last sample against the one before the first:", [round(seam(x), 4) for x in (A, Bl, C_, D)])
one = {}
def sound(name, x, g=1.0): x = (st(x) if x.ndim == 1 else x) * g; pk = np.abs(x).max(); x = x / max(1, pk / .92); a = add(x, .06); one[name] = [round(a, 5), round(x.shape[1] / SR, 5)]
wet = lambda x, k=.3, sec=1.2: (lambda y: np.concatenate([y, np.zeros((2, int(sec * SR)))], 1) + room(np.concatenate([y, np.zeros((2, int(sec * SR)))], 1)) * k)(st(x) if x.ndim == 1 else x)
for i, n in enumerate(["A4", "C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6", "G6", "A6", "C7"]): x = bell(hz(n), .72) * .50; x[:len(x) // 2] += (bell(hz(n) * 2, .36, .5) * .2)[:len(x) // 2]; sound(f"n{i}", x)
pre = int(.10 * SR); k = np.arange(pre) / pre; m = int(.34 * SR); x = np.zeros(pre + m); x[:pre] += bp(noise(pre) * 1.6, 5200 * .22 ** k, 2.2) * k ** 2 * .5; x[pre:pre + int(.1 * SR)] += cut(noise(int(.1 * SR)), 1100, 9000) * ex(int(.1 * SR), .010) * .85; y = boom(.34, 120, 48, .075); x[pre:pre + len(y)] += y * .62; x[-200:] *= np.linspace(1, 0, 200); sound("land", x)
y = boom(1.5, 150, 33, .42); x = wet(np.concatenate([y * .95 + np.concatenate([cut(noise(9600), 700, 9000) * ex(9600, .02) * .8, np.zeros(len(y) - 9600)])]), .10, .2); sound("big", x)
for i, f in enumerate([1870, 2060, 1760, 2210]): n = int(.032 * SR); sound(f"key{i}", cut(noise(n), 1800, 9000) * ex(n, .0035) * .9 + sine(f * (1 + .5 * ex(n, .002)), n) * ex(n, .006) * .35)
for i, n in enumerate(["E6", "G6", "A6"]): sound(f"coin{i}", bell(hz(n), .30, .25) * .45)
n = int(.95 * SR); k = np.arange(n) / n; e = np.sin(np.pi * np.clip(k * 1.03, 0, 1) ** 1.8) ** 1.4; q = np.stack([bp(noise(n) * 2, 260 + 2600 * e, .9) + bp(noise(n) * 1.4, 700 + 6400 * e, 1.6) * .5 for _ in (0, 1)]) * e; sound("fly", q * np.stack([np.cos(k * np.pi / 2), np.sin(k * np.pi / 2)]) * .9)
n = int(.62 * SR); t = np.arange(n) / SR; z = (saw(82.4, n) + saw(87.3, n) + pulse(41.2, n, .5) * .9) * np.where(t < .16, 1, np.where(t < .215, 0, np.exp(-np.maximum(0, t - .40) / .05))); z = drive(lp(z, 1050, .9, 4) * .7, 2) * .5; y = boom(.62, 95, 38, .2)[:n]; sound("no", z + y * .55)
sound("press", cut(noise(1600), 500, 6000) * ex(1600, .004) * 1.6)
y = np.zeros((2, int(2.6 * SR))); a = boom(2.4, 150, 32, .6); y[:, :len(a)] += a * .7; y[:, :CR.shape[1]] += CR[:, :y.shape[1]] * .30; w = stab([hz(x) for x in ("A2", "E3", "A3", "C#4", "E4", "A4", "C#5")], .34, 7000); y[:, :w.shape[1]] += w * .55; sound("yes", wet(y, .35, 1.0))
y = np.zeros((2, int(1.9 * SR))); a = boom(1.5, 140, 36, .4); y[:, :len(a)] += a * .7; w = stab([hz(x) for x in ("A2", "E3", "A3", "C4", "E4")], .26, 5200); y[:, :w.shape[1]] += w * .5; y[:, :int(1.8 * SR)] += CR[:, :int(1.8 * SR)] * .22; sound("start", wet(y, .3, .6))
y = np.zeros(int(1.2 * SR))
for i, n in enumerate(("A5", "C#6", "E6")): b_ = bell(hz(n), .9, .5) * .4; j = int(i * .1 * SR); y[j:j + len(b_)] += b_[:len(y) - j]
sound("free", wet(y, .25, .3))
x = np.concatenate(out, axis=1); W = MP3 + ".wav"; save(W, x * .92 / max(.92, np.abs(x).max())); g = float(.92 / max(.92, np.abs(x).max())); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", W, "-c:a", "libmp3lame", "-b:a", "128k", "-ar", "48000", MP3], check=True); os.remove(W)
json.dump({"mark": MARK, "beat": .4, "bar": 1.6, "loops": loops, "one": one}, open(MAP, "w"), separators=(",", ":")); print(round(pos, 1), "s,", round(os.path.getsize(MP3) / 1e6, 2), "MB, gain", round(g, 2), "peak", round(float(np.abs(x).max()), 2))
