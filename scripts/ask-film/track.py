"""track.py <plan.json> <out.wav>: the film's music and every sound in it, on one grid of sixteenths."""
import sys, json, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "play-sound")); from synth import *
P = json.load(open(sys.argv[1])); OUT = sys.argv[2]; OFF = P.get("from", 0); END = P["end"] - OFF; N = END * S16 + SR; B = {k: np.zeros((2, N)) for k in ("kick", "drums", "hats", "bass", "arp", "stab", "lead", "pad", "fx", "hit", "tick")}
def put(bus, s, x, g=1.0, pan=0.0):   # s: sixteenths from the start, fractions allowed
    i = int(round((s - OFF) * S16)); x = st(x, pan) if x.ndim == 1 else x
    if i < 0: x = x[:, -i:]; i = 0
    n = min(x.shape[1], N - i)
    if n > 0: B[bus][:, i:i + n] += x[:, :n] * g
CH = {"Am": ("A1", ["A3", "C4", "E4", "A4"]), "F": ("F1", ["A3", "C4", "F4", "A4"]), "C": ("C2", ["G3", "C4", "E4", "G4"]), "G": ("G1", ["G3", "B3", "D4", "G4"]), "E": ("E1", ["G#3", "B3", "E4", "G#4"]), "A": ("A1", ["A3", "C#4", "E4", "A4"])}
HOOK = {"Am": [(0, "E5", 3), (3, "D5", 3), (6, "C5", 2), (8, "A4", 3), (11, "C5", 3), (14, "D5", 2)], "F": [(0, "C5", 3), (3, "A4", 3), (6, "C5", 2), (8, "D5", 3), (11, "E5", 5)], "C": [(0, "G5", 3), (3, "E5", 3), (6, "D5", 2), (8, "C5", 3), (11, "D5", 3), (14, "E5", 2)], "G": [(0, "D5", 3), (3, "B4", 3), (6, "D5", 2), (8, "G5", 3), (11, "E5", 3), (14, "D5", 2)], "F^": [(0, "A5", 3), (3, "C6", 3), (6, "A5", 2), (8, "F5", 3), (11, "A5", 3), (14, "C6", 2)], "G^": [(0, "B5", 3), (3, "D6", 3), (6, "B5", 2), (8, "G5", 3), (11, "B5", 3), (14, "D6", 2)]}
bars = {0: "Am", 1: "Am", 2: "Am", 3: "F", 4: "C", 5: "G", 6: "Am", 7: "F", 8: "C", 9: "G", 10: "Am", 11: "F", 12: "F", 13: "G", 14: "Am", 15: "E", 16: "Am", 17: "F", 18: "C", 19: "G", 20: "E", 21: "Am", 22: "F", 23: "C", 24: "G", 25: "F", 26: "G"}
K, KL, CL = kick(), kick(long=True), clap(); HC = [hat(.014 + .003 * i) for i in range(5)]; HO = [hat(.085, True) for _ in range(3)]; CR = crash(); RD = [ride() for _ in range(9)]
kicks = []
def k_(s, g=1.0): put("kick", s, K, g); kicks.append(s)
X = lambda s: int((s - OFF) * S16)
F = lambda c: [hz(x) for x in CH[c][1]]; root = lambda c: hz(CH[c][0])
def bassline(b, c, pat, g=1.0, bite=1.0, sec=.085):
    for i, (s, o) in enumerate(pat): put("bass", b * 16 + s, bass(root(c) * o, sec, bite * (1.15 if i % 3 == 2 else 1)), g)
ROLL = [(s, 2 if s in (6, 14) else 1) for s in range(16) if s % 4]
def arp(b, c, g=1.0, open_=3000, oct_=1, step=1):
    fr = F(c); seq = [0, 2, 1, 3, 2, 1, 3, 2, 0, 3, 1, 2, 3, 1, 2, 3]
    for i in range(0, 16, step): put("arp", b * 16 + i, pluck(fr[seq[i]] * oct_ * (2 if i % 8 == 7 else 1), .07, open_ * (1.25 if i % 4 == 0 else 1)), g * (1 if i % 4 == 0 else .72), .55 if i % 2 else -.55)
def hook(b, key, oct_=1, g=1.0, bright=7200, chip=.45, upto=16):
    prev = None
    for s, n, d in HOOK[key]:
        if s < upto: f = hz(n) * oct_; put("lead", b * 16 + s, lead(f, d * .1 * .86, prev, bright, chip), g); prev = f
def drums(b, four=True, open_=True, claps=True, sixteen=1.0, g=1.0, skip=()):
    for s in range(0, 16, 4):
        if four and s not in skip: k_(b * 16 + s, g)
    if claps:
        for s in (4, 12): put("drums", b * 16 + s, CL, g)
    for s in range(16):
        if open_ and s % 4 == 2: put("hats", b * 16 + s, HO[(b + s) % 3], .85 * g, .12)
        elif sixteen: put("hats", b * 16 + s, HC[(b * 7 + s * 3) % 5], (.62 if s % 2 else .42) * sixteen * g, -.22 if s % 4 == 1 else .25)
def fill(s, n=4, a=.5, z=1.0, tone=210):
    for i in range(n): put("drums", s + i, snare(a + (z - a) * i / max(1, n - 1), tone + i * 16))

# ---- 1: one bar, all of it going up
arp(1, "Am", .95, 900, 2); put("pad", 16, pad([hz("A2"), hz("E3"), hz("A3")], 1.4, 1100, .25, .10), .8); put("fx", 16, lift(1.55, 280, 11000, 1.4, 2.2), .72); put("fx", 24, crash(2.0, .5)[:, ::-1][:, -int(.8 * SR):], .50); put("fx", 16, boom(1.1, 110, 40, .22), .5)
for s in (16, 20, 24, 26): put("kick", s, K, .8 + .02 * (s - 16)); kicks.append(s)
for n_, s in enumerate((24, 25, 26, 27, 28, 28.5, 29, 29.5, 30, 30.25, 30.5, 30.75, 31, 31.25)): put("drums", s, snare(.34 + .045 * n_, 190 + 11 * n_))
# ---- 2-8: the first drop
for b in range(2, 9):
    c = bars[b]; last = b in (5,); drums(b, skip=(12,) if b == 5 else ()); bassline(b, c, ROLL if not last else [x for x in ROLL if x[0] < 13]); hook(b, c, 1, .95); arp(b, c, .5, 2600, 2)
    for s, d in ((0, 3), (3, 3), (6, 2), (8, 3), (11, 3), (14, 2)): put("stab", b * 16 + s, stab(F(c), .105 if d == 3 else .08, 4200), .80 if s in (0, 6, 11) else .60)
    if b in (2, 6): put("hats", b * 16, CR, .75)
    if b == 5: fill(b * 16 + 12, 4, .5, 1)
    if b == 7: fill(b * 16 + 14, 2, .6, .9)
b = 9; drums(9); bassline(9, "G", ROLL); hook(9, "G"); arp(9, "G", .5, 2600, 2)   # it goes on, so there's something for the stop to stop
def chip(s, c, n=16, oct_=2, g=1.0):   # broken chords faster than a hand could
    fr = [x * oct_ for x in F(c)] + [F(c)[0] * oct_ * 2]
    for i in range(n): m = int(.055 * SR); put("lead", s + i * .5, st(pulse(fr[i % 5] * (2 if i // 5 % 2 else 1), m, .25, 0.0) * adsr(m, .001, .03, .5, .01, .042), .5 if i % 2 else -.5), .42 * g)
chip(56, "F", 14); chip(88, "G", 14, 2, .9); chip(120, "F", 14)
# ---- 10-11: back, harder
for b in (10, 11):
    c = bars[b]; drums(b); bassline(b, c, ROLL, 1.0, 1.35); hook(b, c, 1, 1.0); arp(b, c, .62, 3400, 2)
    for s in range(0, 16, 2): put("hats", b * 16 + s, RD[(b * 5 + s // 2) % 9], .40, .3)
    for s in (0, 3, 6, 8, 11, 14): put("stab", b * 16 + s, stab(F(c), .10, 5200), .82 if s in (0, 6, 11) else .62)
put("hats", 160, CR, .8); fill(172, 4, .5, 1, 220); chip(188, "F", 8, 4, .8)
# ---- 12-15: the race: everything climbs, and the drum doubles
for b in range(12, 16):
    c = bars[b]; g = .75 + .08 * (b - 12); arp(b, c, .75, 1500 + 1300 * (b - 12), 2 if b > 13 else 1)
    for s in range(0, 16, 4 if b < 14 else 2):
        if b * 16 + s < 252: k_(b * 16 + s, .92)
    bassline(b, c, [(s, 1) for s in range(16) if s % 4 and b * 16 + s < 252], .9, .8 + .3 * (b - 12))
    for s in ((4, 12) if b < 13 else (2, 6, 10, 14) if b < 14 else range(0, 16, 2) if b < 15 else [x / 2 if x >= 16 else x for x in range(0, 8)] + [8 + x / 2 for x in range(8)]):
        if b * 16 + s < 252: put("drums", b * 16 + s, snare(.45 + .5 * ((b - 12) * 16 + s) / 64, 190 + 1.6 * ((b - 12) * 16 + s)), g)
    for s in (0, 8): put("stab", b * 16 + s, stab(F(c) + [2 * x for x in F(c)[:2]], .5 if b < 15 else .42, 2200 + 1300 * (b - 12)), .85)
    if b < 15:
        for s in range(16): put("hats", b * 16 + s, HC[s % 5], .5, .25 if s % 2 else -.25)
put("fx", 192, lift(6.0, 300, 11000, 1.5, 1.9), .80); n = int(6 * SR); k = np.arange(n) / n; put("fx", 192, both(np.stack([saw(220 * 2 ** (k * 1.0 + c * .006), n) + saw(220 * 2 ** (k * 1.0 - .005), n) for c in (0, 1)]), lambda c: lp(c, 600 + 5000 * k ** 2, .8)) * (k ** 1.6) * (.72 + .28 * np.sign(np.sin(2 * np.pi * (5 * k * 6)))), .34)
# ---- 16-19: the forms: lighter on its feet
FUNK = [(0, 1), (3, 1), (6, 2), (7, 1), (10, 1), (11, 2), (14, 1)]
for b in range(16, 20):
    c = bars[b]
    for s in (0, 7, 10): k_(b * 16 + s, .96)
    for s in (4, 12): put("drums", b * 16 + s, CL, .95)
    for s in range(0, 16, 2): put("hats", b * 16 + s, HC[s % 5], .75 if s % 4 else .5, .2)
    for s in (3, 9, 15): put("hats", b * 16 + s, HC[s % 5], .38, -.3)
    bassline(b, c, FUNK, 1.0, 1.5, .10); arp(b, c, .95, 3800, 2)
    for s in (2, 6, 10, 14): put("stab", b * 16 + s, stab(F(c), .07, 5600), .62)
    hook(b, c, 2 if b > 17 else 1, .50, 5200, .9)
chip(312, "G", 16, 2, .8)
put("hats", 256, CR, .7); put("fx", 256, boom(1.4, 130, 36, .32), .55); fill(316, 4, .4, .95, 230)
# ---- 20: the breath before the yes
put("pad", 320, pad([hz(x) for x in ("E3", "G#3", "B3", "E4")], 1.5, 1400, .25, .08), 1.0); put("fx", 320, lift(1.55, 420, 12000, 1.3, 2.0), .85); put("fx", 328, crash(2.0, .5)[:, ::-1][:, -int(.8 * SR):], .55)
for i in range(12): put("drums", 322 + i, snare(.18 + .055 * i, 190 + 12 * i), .85)
# ---- 21-26: every light there is
for b in range(21, 27):
    c = bars[b]; key = {25: "F^", 26: "G^"}.get(b, c); drums(b, skip=() if b < 26 else (12,)); bassline(b, c, ROLL if b < 26 else [x for x in ROLL if x[0] < 12], 1.0, 1.5); hook(b, key, 1 if b > 24 else 2, .84, 8600, .5); hook(b, key, .5 if b > 24 else 1, .62, 6200, .15); arp(b, c, .8, 4200, 2)
    put("pad", b * 16, choir([x for x in F(c)] + [2 * F(c)[1]], 1.5, .03, .25), 2.0); put("pad", b * 16, pad([x for x in F(c)], 1.5, 3200, .02, .2), .8)
    for s in range(0, 16, 2): put("hats", b * 16 + s, RD[(b * 5 + s // 2) % 9], .55, .3)
    for s in (0, 3, 6, 8, 11, 14): put("stab", b * 16 + s, stab([x * o for x in F(c) for o in (1, 2)], .11, 6400), .92 if s in (0, 6, 11) else .68)
    if b % 2: put("hats", b * 16, CR, .9)
put("fx", 336, boom(2.4, 150, 32, .60), .95); fill(428, 4, .55, 1, 240); put("fx", 400, lift(3.2, 300, 9000, 1.4, 2.4), .42); chip(396, "C", 8, 2, .8); chip(416, "G", 24, 2, .9)
for s in P.get("bolts", []): put("fx", s, boom(1.0, 140, 42, .16), .62); put("hats", s, CR, .5)
# ---- the end: the cadence every player knows, and then it leaves you with it
put("stab", 432, stab([hz(x) for x in ("A2", "E3", "A3", "C#4", "E4", "A4", "C#5")], .34, 7000), 1.25); put("pad", 432, choir([hz(x) for x in ("A3", "C#4", "E4", "A4")], .9, .01, 2.6), 1.7); put("pad", 432, pad([hz(x) for x in ("A2", "E3", "A3", "C#4", "E4")], .7, 2600, .005, 2.9), .85); put("kick", 432, KL, 1.1); put("fx", 432, boom(2.6, 130, 34, .55), .7); put("hats", 432, crash(3.6, .85), .8); put("lead", 432, lead(hz("E6"), .55, None, 7000, .4), .50)
for i, x in enumerate(("A5", "C#6", "E6", "A6")): put("hit", 440 + i, bell(hz(x), 1.6, .6), .30 - .02 * i, (-.4, .3, -.15, .2)[i])

# ---- what happens in the picture, each with its own sound, in the same key
SCALE = ["E5", "D5", "C5", "A4", "C5", "D5", "C5", "A4", "C5", "D5", "E5", "G5"]; RUN = ["A4", "C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6", "G6", "A6", "C7"]
def land(s, f, g=1.0, pan=0.0, big=False):   # a light comes down: the air, the crack, the ground, the note
    n = int(.12 * SR); k = np.arange(n) / n; put("hit", s - 1.2, bp(noise(n) * 1.6, 5200 * (.22) ** k, 2.2) * k ** 2, .55 * g, pan); m = int(.10 * SR); put("hit", s, cut(noise(m), 1100, 9000) * ex(m, .010) * 1.6, .55 * g, pan); put("fx", s, boom(.5 if not big else 1.8, 120 if not big else 150, 48 if not big else 33, .075 if not big else .46), .42 * g if not big else .85); put("hit", s, bell(f, .9), .42 * g, pan); put("hit", s, bell(f * 2, .5, .5), .16 * g, -pan)
def key(s, i, g=1.0): n = int(.030 * SR); f = [1870, 2060, 1760, 2210, 1950][i % 5]; put("tick", s, (cut(noise(n), 1800, 9000) * ex(n, .0035) * 1.3 + sine(f * (1 + .5 * ex(n, .002)), n) * ex(n, .006) * .5), g * (.7 + .3 * ((i * 7) % 4) / 3), -.35)
def coin(s, i, g=1.0): f = hz(("A5", "C6", "E6", "G6", "A6")[i % 5]); put("hit", s, bell(f, .30, .25), .15 * g, .75)
def pass_by(a, z, d):   # the ground going past
    n = int((z - a) * S16); k = np.arange(n) / n; e = np.sin(np.pi * np.clip(k * 1.04, 0, 1) ** 1.7) ** 1.5; fc = 260 + 2600 * e; x = bp(noise(n) * 2.0, fc, .9) + bp(noise(n) * 1.4, fc * 2.6, 1.6) * .5; p = np.clip((k * 2 - 1) * np.sign(d), -1, 1) * abs(d); B["fx"][:, X(a):X(a) + n] += np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)]) * e * .40
for name, hs in P["hits"].items():
    for i, s in enumerate(hs):
        if name == "drone": continue
        land(s, hz(RUN[i % 12] if name == "zh" else ["C5", "A4", "C5"][i] if name == "rocket" else SCALE[i % 12] if name != "vegas" else "G5"), 1.0 if name != "zh" else .74, .35 * np.sin(i * 2.4), big=(i == 0 and name in ("vegas",)) or (name == "london" and i == 0))
for s, c, per in P["types"].values():
    for i in range(c): key(s + i * per, i)
for a, z, d in P["flights"]: pass_by(a, z, d)
for s, c in P["collect"]:
    for i in range(min(c, 12)): coin(s + i * (4 / max(4, min(c, 12))), i)
for j, s in enumerate(P["cutsA"] + P["cutsB"]):   # a cut: the ground, and a note one step up every time
    A = j < 4; land(s, hz(["A4", "C5", "D5", "G5", "A5", "C6", "D6", "E6", "E6", "G#6", "B6", "E7"][j]), 1.05, .4 if j % 2 else -.4); put("fx", s, boom(.42, 150, 52, .06), .5); w = int(.16 * SR); put("fx", s - .6, bp(noise(w) * 1.7, 900 + 5200 * np.hanning(w), 1.1) * np.hanning(w), .5, -.5 if j % 2 else .5)
    if A:
        for i in range(1, 6): put("hit", s + i, bell(hz((RUN if j < 3 else ["G4", "B4", "D5", "G5", "B5", "D6"] * 2)[(j + i) % 12]), .4, .5), .14, .5 * np.sin(i * 2))
# no.
n = int(.62 * SR); t = np.arange(n) / SR; z = (saw(82.4, n) + saw(87.3, n) + pulse(41.2, n, .5) * .9) * np.where(t < .16, 1, np.where(t < .215, 0, np.exp(-np.maximum(0, t - .40) / .05))); put("fx", 144, drive(lp(z, 1050, .9, 4) * .7, 2.0), .52); put("fx", 144, boom(1.0, 95, 38, .20), .8)
# forms: pages, a pen, a stamp
for s in P.get("pages", [272, 276, 280, 284, 288, 292, 296, 300]): w = int(.075 * SR); put("tick", s - .3, cut(noise(w), 900, 7500) * np.hanning(w) ** .7, 1.0, .35)
for s in P.get("pen", []): key(s, int(s * 7), .9)
for s in P.get("stamp", [304]): land(s, hz("A5"), .8)
# the yes
put("tick", 320, cut(noise(1400), 500, 6000) * ex(1400, .004) * 2.4, 1.2); put("fx", 320, boom(.5, 140, 60, .06), .5); land(336, hz("E6"), 1.0, 0, True)
for i in range(64): put("hit", 338 + i * 1.12 + .3 * np.sin(i * 5), bell(hz(RUN[(i * 5) % 12]) * (1 if i % 3 else .5), .5, .35), .085, .85 * np.sin(i * 1.9))

# ---- the desk
duck = np.ones(N)
for s in kicks:
    i = X(s); m = min(int(.30 * SR), N - i); t = np.arange(m) / SR; duck[i:i + m] = np.minimum(duck[i:i + m], 1 - np.where(t < .012, t / .012, np.maximum(0, 1 - (t - .012) / .215) ** 1.5))
def d(x, amt): return x * (1 - amt * (1 - duck))
hitduck = np.ones(N)
for hs in P["hits"].values():
    for s in hs: i = X(s); m = min(int(.16 * SR), N - i); hitduck[i:i + m] = np.minimum(hitduck[i:i + m], 1 - .28 * np.exp(-np.arange(m) / (.06 * SR)))
want = {"kick": -13.0, "drums": -17.2, "hats": -24.0, "bass": -15.6, "arp": -23.5, "stab": -19.6, "lead": -17.0, "pad": -22.5}
SOLO = {}
for k, v in want.items(): l = loud(B[k]); B[k] *= 10 ** ((v - l) / 20); SOLO[k] = round(l, 1)
B["bass"] = cut(d(B["bass"], .92), 33); B["stab"] = cut(d(B["stab"], .80), 170); B["arp"] = cut(d(B["arp"], .55), 260); B["pad"] = cut(d(B["pad"], .86), 150); B["lead"] = cut(d(B["lead"], .36), 260)
rev = room(cut(B["stab"] * .30 + B["lead"] * .26 + B["arp"] * .30 + B["pad"] * .32 + B["drums"] * .16 + B["hats"] * .06, 320)); rev = d(rev, .62); ech = d(cut(echo(B["lead"] * .30 + B["arp"] * .34), 420, 6500), .55); snap = room(B["drums"] * .30, IRs)
music = sum(B[k] for k in want) + rev + ech + snap
# the stop: a hand on the record
a = X(P["stop"]); z = X(P["back"]); m = int(.44 * SR); r = 1 - (np.arange(m) / m) ** 1.25; pos = a + np.cumsum(r); i0 = pos.astype(int); f0 = pos - i0; still = music[:, i0] * (1 - f0) + music[:, i0 + 1] * f0; g = np.concatenate([np.linspace(1, .7, m // 2), np.linspace(.7, 0, m - m // 2)]); hold = np.zeros((2, z - a)); hold[:, :m] = still * g; music[:, a:z] = hold; w = int(.8 * SR); put("fx", 152, crash(2.0, .5)[:, ::-1][:, -w:], .5)
for q in (P["forms"] - 4, ):   # and the half second before a landing is empty
    i = X(q); e = X(P["forms"]); f = int(.05 * SR); music[:, i:i + f] *= np.linspace(1, .0, f); music[:, i + f:e] *= 0.0
B["fx"] *= 10 ** (-2.0 / 20); hits = B["hit"] + room(cut(B["hit"], 500)) * .22 + echo(B["hit"]) * .12
mix = music * hitduck + B["fx"] + hits * 1.0 + B["tick"] * .33 + room(cut(B["fx"], 250)) * .10
mix = cut(mix, 28); mid = cut(mix, 380, 900); mix = mix - .16 * mid; low = cut(mix, None, 130, 4); mix = mix - low + low.mean(axis=0, keepdims=True)   # the lows in the middle, for every speaker
mix = glue(mix * 10 ** (-3 / 20), -13, 1.8); mix = np.tanh(mix * 1.12) / 1.0; L0 = loud(mix); mix, red = limit(mix * 10 ** ((P.get("lufs", -11.0) - L0) / 20) * 1.0, -1.8)
i = int((END - 14) * S16); e = END * S16; mix[:, i:e] *= np.cos(np.linspace(0, np.pi / 2, e - i)) ** 1.2; mix = mix[:, :e]
save(OUT, mix); print("loudness", round(loud(mix), 1), "peak", round(20 * np.log10(np.abs(mix).max()), 2), "most held back", round(20 * np.log10(red.min()), 1), "mean", round(20 * np.log10(red.mean()), 2)); print("solo", SOLO)
for nm, (q, w) in dict(intro=(16, 32), drop=(32, 144), stop=(144, 160), race=(192, 252), forms=(256, 320), sky=(336, 432), end=(432, 470)).items(): x = mix[:, max(0, X(q)):X(w)]; print(f"{nm:6}", "LUFS", round(loud(x), 1), {k: float(v) for k, v in bands(x).items()})
