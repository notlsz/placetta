"""python3 demo/film/track.py demo/film/track.json <out.wav>: the film's music and every sound in it, on one grid of sixteenths."""
import sys, json, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "scripts", "play-sound")); from synth import *
P = json.load(open(sys.argv[1])); OUT = sys.argv[2]; OFF = P.get("from", 0); END = P["end"] - OFF; N = END * S16 + SR; B = {k: np.zeros((2, N)) for k in ("kick", "drums", "hats", "bass", "arp", "stab", "lead", "pad", "fx", "hit", "tick")}
def put(bus, s, x, g=1.0, pan=0.0):   # s: sixteenths from the start, fractions allowed
    i = int(round((s - OFF) * S16)); x = st(x, pan) if x.ndim == 1 else x
    if i < 0: x = x[:, -i:]; i = 0
    n = min(x.shape[1], N - i)
    if n > 0: B[bus][:, i:i + n] += x[:, :n] * g
CH = {"Am": ("A1", ["A3", "C4", "E4", "A4"]), "F": ("F1", ["A3", "C4", "F4", "A4"]), "C": ("C2", ["G3", "C4", "E4", "G4"]), "G": ("G1", ["G3", "B3", "D4", "G4"]), "E": ("E1", ["G#3", "B3", "E4", "G#4"]), "A": ("A1", ["A3", "C#4", "E4", "A4"])}
HOOK = {"Am": [(0, "E5", 3), (3, "D5", 3), (6, "C5", 2), (8, "A4", 3), (11, "C5", 3), (14, "D5", 2)], "F": [(0, "C5", 3), (3, "A4", 3), (6, "C5", 2), (8, "D5", 3), (11, "E5", 5)], "C": [(0, "G5", 3), (3, "E5", 3), (6, "D5", 2), (8, "C5", 3), (11, "D5", 3), (14, "E5", 2)], "G": [(0, "D5", 3), (3, "B4", 3), (6, "D5", 2), (8, "G5", 3), (11, "E5", 3), (14, "D5", 2)], "F^": [(0, "A5", 3), (3, "C6", 3), (6, "A5", 2), (8, "F5", 3), (11, "A5", 3), (14, "C6", 2)], "G^": [(0, "B5", 3), (3, "D6", 3), (6, "B5", 2), (8, "G5", 3), (11, "B5", 3), (14, "D6", 2)]}
bars0 = {0: "Am", 1: "Am", 2: "Am", 3: "F", 4: "C", 5: "G", 6: "Am", 7: "F", 8: "C", 9: "G", 10: "Am", 11: "F", 12: "F", 13: "G", 14: "Am", 15: "E", 16: "Am", 17: "F", 18: "C", 19: "G", 20: "E", 21: "Am", 22: "F", 23: "C", 24: "G", 25: "F", 26: "G"}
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

# ---- what happens in the picture, each with its own sound, in the same key
SCALE = ["E5", "D5", "C5", "A4", "C5", "D5", "C5", "A4", "C5", "D5", "E5", "G5"]; RUN = ["A4", "C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6", "G6", "A6", "C7"]
def land(s, f, g=1.0, pan=0.0, big=False):   # a light comes down: the air, the crack, the ground, the note
    n = int(.12 * SR); k = np.arange(n) / n; put("hit", s - 1.2, bp(noise(n) * 1.6, 5200 * (.22) ** k, 2.2) * k ** 2, .55 * g, pan); m = int(.10 * SR); put("hit", s, cut(noise(m), 1100, 9000) * ex(m, .010) * 1.6, .55 * g, pan); put("fx", s, boom(.5 if not big else 1.8, 120 if not big else 150, 48 if not big else 33, .075 if not big else .46), .42 * g if not big else .85); put("hit", s, bell(f, .9), .42 * g, pan); put("hit", s, bell(f * 2, .5, .5), .16 * g, -pan)
def key(s, i, g=1.0): n = int(.030 * SR); f = [1870, 2060, 1760, 2210, 1950][i % 5]; put("tick", s, (cut(noise(n), 1800, 9000) * ex(n, .0035) * 1.3 + sine(f * (1 + .5 * ex(n, .002)), n) * ex(n, .006) * .5), g * (.7 + .3 * ((i * 7) % 4) / 3), -.35)
def coin(s, i, g=1.0): f = hz(("A5", "C6", "E6", "G6", "A6")[i % 5]); put("hit", s, bell(f, .30, .25), .15 * g, .75)
def pass_by(a, z, d):   # the ground going past
    n = int((z - a) * S16); k = np.arange(n) / n; e = np.sin(np.pi * np.clip(k * 1.04, 0, 1) ** 1.7) ** 1.5; fc = 260 + 2600 * e; x = bp(noise(n) * 2.0, fc, .9) + bp(noise(n) * 1.4, fc * 2.6, 1.6) * .5; p = np.clip((k * 2 - 1) * np.sign(d), -1, 1) * abs(d); B["fx"][:, X(a):X(a) + n] += np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)]) * e * .40

CH["F^"] = CH["F"]; CH["G^"] = CH["G"]; bars = dict(enumerate(["Am", "Am", "F", "G", "E", "Am", "F", "C", "E", "Am", "F", "G", "C", "G", "F", "C", "Am", "E", "Am", "F^", "G^"]))
HOOK["E"] = [(0, "E5", 3), (3, "G#5", 3), (6, "B5", 2), (8, "G#5", 3), (11, "E5", 5)]
ROLL = [(s, 2 if s in (6, 14) else 1) for s in range(16) if s % 4]; FUNK = [(0, 1), (3, 1), (6, 2), (7, 1), (10, 1), (11, 2), (14, 1)]
def chip(s, c, n=16, oct_=2, g=1.0):
    fr = [x * oct_ for x in F(c)] + [F(c)[0] * oct_ * 2]
    for i in range(n): m = int(.055 * SR); put("lead", s + i * .5, st(pulse(fr[i % 5] * (2 if i // 5 % 2 else 1), m, .25, 0.0) * adsr(m, .001, .03, .5, .01, .042), .5 if i % 2 else -.5), .42 * g)
# ---- 0-2: the dark room. A pulse behind the wall, a clock, and the notes opening a little with every line
for b in range(0, 3):
    c = bars[b]; put("pad", b * 16, pad([x / 2 for x in F(c)[:3]] + [root(c) * 2], 1.55, 520 + 420 * b, .12, .25), .9)
    for s in range(0, 16, 4): put("kick", b * 16 + s, cut(K, None, 240 + 260 * b) * 1.0, .62 + .10 * b); kicks.append(b * 16 + s)
    for i in range(16): put("arp", b * 16 + i, pluck(F(c)[[0, 2, 1, 3, 2, 1, 3, 2, 0, 3, 1, 2, 3, 1, 2, 3][i]], .07, 260 + 46 * (b * 16 + i), 1.6), (1 if i % 4 == 0 else .66) * (.42 + .012 * (b * 16 + i)), .55 if i % 2 else -.55)
    for s in range(2, 16, 4): put("hats", b * 16 + s, HC[(b + s) % 5], .30 + .12 * b, .2)
    if b: bassline(b, c, [(s, 1) for s in (2, 3, 6, 7, 10, 11, 14, 15)], .34 + .16 * (b - 1), .35 + .2 * b)
# ---- 3: the line is typed; 4: thirteen lights are found, one a sixteenth, and it all goes up
b = 3; c = "G"; arp(b, c, .9, 2600, 1); bassline(b, c, ROLL, .8, .9); drums(b, claps=False, open_=False, g=.9); put("pad", 48, pad(F(c), 1.5, 1500, .05, .2), .9); put("fx", 48, boom(.9, 120, 42, .2), .6)
b = 4; c = "E"; arp(b, c, 1.0, 4200, 2); put("pad", 64, pad(F(c), 1.4, 2400, .05, .1), 1.0); put("fx", 64, lift(1.55, 300, 11500, 1.4, 2.1), .50); put("fx", 72, crash(2.0, .5)[:, ::-1][:, -int(.8 * SR):], .5); bassline(b, c, [(s, 1) for s in range(13)], .85, 1.2)
for s in (64, 68, 72, 74): k_(s, .92)
for n_, s in enumerate([64, 66, 68, 70, 72, 73, 74, 75, 76, 76.5, 77, 77.5, 78, 78.25, 78.5, 78.75, 79, 79.25]): put("drums", s, snare(.20 + .028 * n_, 190 + 10 * n_))
# ---- 5-7.5: the forms fill themselves
for b in (5, 6, 7):
    c = bars[b]; e = 8 if b == 7 else 16
    for s in (0, 4, 8, 12):
        if s < e: k_(b * 16 + s)
    for s in (4, 12):
        if s < e: put("drums", b * 16 + s, CL, 1)
    for s in range(0, e): put("hats", b * 16 + s, HO[(b + s) % 3] if s % 4 == 2 else HC[(b * 7 + s * 3) % 5], .8 if s % 4 == 2 else .42, .12 if s % 4 == 2 else -.2)
    bassline(b, c, [x for x in (FUNK if b < 7 else ROLL) if x[0] < e], 1.0, 1.35, .095); arp(b, c, .55, 3200, 2); hook(b, c, 1, .78, 6400, .8, e)
    for s in (0, 3, 6, 8, 11, 14):
        if s < e: put("stab", b * 16 + s, stab(F(c), .10, 4600), .8 if s in (0, 6, 11) else .6)
put("hats", 80, CR, .8); fill(116, 4, .5, 1, 220); chip(104, "F", 16, 2, .8)
# ---- 7.5-8.5: nothing is filed until you say yes
put("pad", 120, pad([hz(x) for x in ("E3", "G#3", "B3", "E4")], 1.7, 1500, .2, .1), 1.0); put("fx", 120, boom(1.1, 110, 38, .3), .55); put("pad", 120, choir([hz(x) for x in ("E4", "G#4", "B4")], 1.6, .5, .1), 1.2)
for i, s in enumerate(range(120, 136, 4)): put("kick", s, cut(K, None, 500), .8); kicks.append(s)
for i in range(16): put("arp", 120 + i, pluck(hz(["E4", "B4", "G#4", "E5"][i % 4]), .07, 900 + 130 * i), .55, .5 if i % 2 else -.5)
# yes: one chord, and then up
put("fx", 136, boom(1.2, 130, 38, .3), .72); put("fx", 136, lift(.80, 500, 12500, 1.3, 1.7), .95); put("fx", 136, crash(2.0, .5)[:, ::-1][:, -int(.8 * SR):], .62)
for i, s in enumerate([140, 140.5, 141, 141.5, 142, 142.25, 142.5, 142.75, 143, 143.17, 143.33, 143.5]): put("fx", s, snare(.40 + .05 * i, 200 + 18 * i), .60)
# ---- 9-12: a light on every beat
for b in range(9, 13):
    c = bars[b]; drums(b); bassline(b, c, ROLL, 1.0, 1.2 + .1 * (b - 9)); hook(b, c, 1, .95); arp(b, c, .55, 2800 + 300 * (b - 9), 2)
    for s in (0, 3, 6, 8, 11, 14): put("stab", b * 16 + s, stab(F(c), .105, 4600 + 500 * (b - 9)), .82 if s in (0, 6, 11) else .62)
    if b > 10:
        for s in range(0, 16, 2): put("hats", b * 16 + s, RD[(b * 5 + s // 2) % 9], .42, .3)
put("hats", 144, CR, .9); fill(188, 4, .55, 1, 230); chip(168, "F", 14, 2, .8); chip(184, "G", 14, 2, .9)
b = 12; put("hats", 192, CR, 1.0); hook(b, "C", 2, .62, 8200, .5); put("pad", 192, choir(F("C") + [2 * F("C")[1]], 1.5, .02, .25), 2.0); put("pad", 192, pad(F("C"), 1.5, 3200, .01, .2), .9)
# ---- 13-15: out of the door, and the sign comes on
for b in (13, 14, 15):
    c = bars[b]; drums(b, claps=b != 14 or True, g=.95); bassline(b, c, ROLL if b != 14 else [x for x in ROLL if x[0] < 12], .95, 1.0 if b == 13 else 1.3); arp(b, c, .8, 2400 + 900 * (b - 13), 2); hook(b, c, 1 if b < 15 else 2, .8 if b < 15 else .7, 6800, .6)
    for s in (2, 6, 10, 14): put("stab", b * 16 + s, stab(F(c), .08, 5200), .66)
put("fx", 224, lift(1.6, 300, 10500, 1.4, 2.2), .62); fill(236, 4, .5, 1, 220); put("hats", 240, CR, 1.0); put("pad", 240, choir(F("C") + [2 * F("C")[1]], 1.45, .02, .2), 2.0); put("pad", 240, pad(F("C"), 1.45, 3000, .01, .2), .9); hook(15, "C", 1, .6, 6200, .2)
for s in (0, 3, 6, 8, 11, 14): put("stab", 240 + s, stab([x * o for x in F("C") for o in (1, 2)], .11, 6000), .85 if s in (0, 6, 11) else .62)
# ---- 16: one shop, from very far up; 17: then every other
put("fx", 256, fall(1.15, 8000, 200), .95); put("fx", 256, boom(1.6, 120, 33, .5), .8); put("pad", 256, pad([hz(x) for x in ("A2", "E3", "A3")], 1.25, 700, .1, .2), .9); put("kick", 256, K, .9); kicks.append(256)
for i in range(12): put("arp", 256 + i, pluck(hz(["A4", "E5", "C5", "A5"][i % 4]), .07, 700 + 60 * i), .40, .5 if i % 2 else -.5)
for s in range(268, 288, 4): k_(s, .70 + .006 * (s - 268))
for s in (282, 284, 285, 286): put("kick", s, K, .8); kicks.append(s)
for i in range(20): put("arp", 268 + i, pluck(F("E" if i > 3 else "Am")[[0, 2, 1, 3][i % 4]] * 2, .07, 1200 + 190 * i), .55 + .02 * i, .5 if i % 2 else -.5); put("hats", 268 + i, HC[i % 5], .4 + .01 * i, .25 if i % 2 else -.25)
for i, s in enumerate(list(range(270, 280, 2)) + list(range(280, 284)) + [284 + x / 2 for x in range(6)] + [287 + x / 4 for x in range(3)]): put("drums", s, snare(.20 + .032 * i, 185 + 9 * i))
bassline(17, "E", [(s, 1) for s in range(0, 14) if s % 4], .85, 1.1); put("pad", 268, pad(F("E"), 1.9, 2200, .5, .05), .9); put("fx", 268, lift(1.98, 280, 11500, 1.4, 2.0), .60); put("fx", 280, crash(2.0, .5)[:, ::-1][:, -int(.8 * SR):], .55)
# ---- 18-20: the world
for b in range(18, 21):
    c = bars[b]; drums(b, skip=() if b < 20 else (12,)); bassline(b, c, ROLL if b < 20 else [x for x in ROLL if x[0] < 12], 1.0, 1.5); hook(b, c, 1 if b > 18 else 2, .84, 8600, .5); hook(b, c, .5 if b > 18 else 1, .62, 6200, .15); arp(b, c, .8, 4200, 2)
    put("pad", b * 16, choir([x for x in F(c)] + [2 * F(c)[1]], 1.5, .03, .25), 2.0); put("pad", b * 16, pad([x for x in F(c)], 1.5, 3200, .02, .2), .8)
    for s in range(0, 16, 2): put("hats", b * 16 + s, RD[(b * 5 + s // 2) % 9], .55, .3)
    for s in (0, 3, 6, 8, 11, 14): put("stab", b * 16 + s, stab([x * o for x in F(c) for o in (1, 2)], .11, 6400), .92 if s in (0, 6, 11) else .68)
    put("hats", b * 16, CR, .9 if b == 18 else .6)
put("fx", 288, boom(2.4, 150, 32, .60), .95); fill(332, 4, .55, 1, 240); put("fx", 304, lift(3.2, 300, 9000, 1.4, 2.4), .42); chip(320, "G", 24, 2, .9)
# ---- the end
put("stab", 336, stab([hz(x) for x in ("A2", "E3", "A3", "C#4", "E4", "A4", "C#5")], .34, 7000), 1.25); put("pad", 336, choir([hz(x) for x in ("A3", "C#4", "E4", "A4")], .9, .01, 2.6), 1.7); put("pad", 336, pad([hz(x) for x in ("A2", "E3", "A3", "C#4", "E4")], .7, 2600, .005, 2.9), .85); put("kick", 336, KL, 1.1); put("fx", 336, boom(2.6, 130, 34, .55), .7); put("hats", 336, crash(3.6, .85), .8); put("lead", 336, lead(hz("E6"), .55, None, 7000, .4), .50)
for i, x in enumerate(("A5", "C#6", "E6", "A6")): put("hit", 344 + i, bell(hz(x), 1.6, .6), .30 - .02 * i, (-.4, .3, -.15, .2)[i])

pass_by(0, 9, .9)   # a car goes past outside
for i, s in enumerate(P["hits"]["lines"]): put("fx", s, boom(.9, 105 + 8 * i, 38, .16), .62); put("hit", s, bell(hz(["A4", "C5", "E5", "A5"][i]), 1.1, .5), .26, .25 * (-1) ** i)
for g_, (s, n) in enumerate(((50, 11), (54, 11), (58, 8))):
    for i in range(n): key(s + i * 3 / n, i + g_ * 3)
for i, s in enumerate(P["hits"]["found"]): land(s, hz((RUN + ["E7"])[i]), .50, .8 * np.sin(i * 2.1))
for i in range(12): key(81.6 + i * .5, i, .9)
for i in range(8): w = int(.075 * SR); put("tick", 88 + i * .86 - .3, cut(noise(w), 900, 7500) * np.hanning(w) ** .7, 1.0, -.6 + .17 * i); put("hit", 96 + i, bell(hz(RUN[i + 1]), .5, .5), .20, -.6 + .17 * i); key(96 + i, i, .8)
land(104, hz("E6"), .6)
w = int(.35 * SR); put("tick", 120, cut(noise(w), 700, 6500) * np.hanning(w) ** .6, .9, .3)
put("tick", 136, cut(noise(1400), 500, 6000) * ex(1400, .004) * 2.4, 1.2); put("stab", 136, stab([hz(x) for x in ("E3", "G#3", "B3", "E4", "G#4")], .16, 6000), 1.0); put("hit", 136, bell(hz("E6"), 1.2, .7), .34)
for i, s in enumerate(P["lamps"]): land(s, hz(["A4", "C5", "E5", "A5", "A5", "C6", "F5", "A5", "B5", "D6", "G6", "B6"][i]), 1.05, .45 * np.sin(i * 2.4), big=i == 0); put("tick", s - .35, cut(noise(int(.06 * SR)), 900, 7000) * np.hanning(int(.06 * SR)) ** .7, .8, .4)
land(192, hz("C7"), 1.1, 0, True); put("fx", 192, boom(1.8, 150, 33, .5), .7)
for i in range(14): put("hit", 192.5 + i * .5, bell(hz(RUN[(i * 5) % 12]), .5, .4), .12, .85 * np.sin(i * 1.9))
pass_by(214, 236, -.8)
for i, s in enumerate(P["sign"]): n = int(.05 * SR); put("tick", s, cut(noise(n), 1500, 9000) * ex(n, .006) * 1.6 + sine(118 * 8, n) * ex(n, .012) * .4, 1.0, .15 * (-1) ** i)
land(240, hz("G6"), 1.1, 0, True)
for i in range(26): u = (i / 25) ** .8; put("hit", 268 + 13 * u, bell(hz(RUN[(i * 7) % 12]) * (1 if i % 3 else .5), .5, .4), .15, .85 * np.sin(i * 1.9))
land(282, hz("E6"), .8); land(288, hz("E6"), 1.0, 0, True)
for i in range(42): put("hit", 289 + i * 1.08 + .3 * np.sin(i * 5), bell(hz(RUN[(i * 5) % 12]) * (1 if i % 3 else .5), .5, .35), .085, .85 * np.sin(i * 1.9))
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
# the yes: a hand on the record, then nothing but the air going up
a = X(P["stop"]); z = X(P["back"]); m = int(.30 * SR); r = 1 - (np.arange(m) / m) ** 1.25; pos = a + np.cumsum(r); i0 = pos.astype(int); f0 = pos - i0; still = music[:, i0] * (1 - f0) + music[:, i0 + 1] * f0; g = np.concatenate([np.linspace(1, .7, m // 2), np.linspace(.7, 0, m - m // 2)]); hold = np.zeros((2, z - a)); hold[:, :m] = still * g; music[:, a:z] = hold
B["fx"] *= 10 ** (-2.0 / 20); hits = B["hit"] + room(cut(B["hit"], 500)) * .22 + echo(B["hit"]) * .12
mix = music * hitduck + B["fx"] + hits * 1.0 + B["tick"] * .33 + room(cut(B["fx"], 250)) * .10
mix = cut(mix, 28); mid = cut(mix, 380, 900); mix = mix - .16 * mid; low = cut(mix, None, 130, 4); mix = mix - low + low.mean(axis=0, keepdims=True)   # the lows in the middle, for every speaker
mix = glue(mix * 10 ** (-3 / 20), -13, 1.8); mix = np.tanh(mix * 1.12) / 1.0; L0 = loud(mix); mix, red = limit(mix * 10 ** ((P.get("lufs", -11.0) - L0) / 20) * 1.0, -1.8)
i = int((END - 14) * S16); e = END * S16; mix[:, i:e] *= np.cos(np.linspace(0, np.pi / 2, e - i)) ** 1.2; mix = mix[:, :e]
save(OUT, mix); print("loudness", round(loud(mix), 1), "peak", round(20 * np.log10(np.abs(mix).max()), 2), "most held back", round(20 * np.log10(red.min()), 1), "mean", round(20 * np.log10(red.mean()), 2)); print("solo", SOLO)
for nm, (q, w) in dict(dark=(0, 48), type=(48, 64), find=(64, 80), forms=(80, 120), breath=(120, 136), yes=(136, 144), lights=(144, 192), all=(192, 208), door=(208, 240), sign=(240, 256), dot=(256, 268), cities=(268, 288), world=(288, 336), end=(336, 375)).items(): x = mix[:, max(0, X(q)):X(w)]; print(f"{nm:7}", "LUFS", round(loud(x), 1), {k: float(v) for k, v in bands(x).items()})
