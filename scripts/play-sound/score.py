"""The music: D minor, on a clock. Low strings that never stop, war drums that fall where they lean (three, three and two), a church organ, brass that swells out of
   nothing, and one long tune. `U` is a twelfth of a second, five frames of a film: everything that happens on the screen happens on one. loops.py makes the page's
   four layers of it and films.py the two films' tracks."""
from players import *
from kit import _env
U = 4000; BAR = 16 * U; BEAT = 4 * U; sec_ = lambda u: u * U / SR
# ---- the harmony: the floor, what the held strings hold, the low strings' root and its two neighbours, the high strings' four notes
CH = {"Dm": (38, (57, 62, 65, 69), (50, 3, 2), (69, 74, 77, 76)), "Bb": (34, (58, 62, 65, 69), (46, 4, 2), (70, 74, 77, 72)), "F": (41, (57, 60, 65, 69), (53, 4, 2), (69, 72, 77, 74)), "C": (36, (55, 60, 64, 67), (48, 4, 2), (67, 72, 76, 74)),
      "Gm": (43, (58, 62, 67, 70), (43, 3, 2), (70, 74, 79, 72)), "F/A": (45, (57, 60, 65, 69), (45, 3, 2), (69, 72, 77, 74)), "A": (45, (57, 62, 64, 69), (45, 5, 7), (69, 74, 76, 74)), "D": (38, (57, 62, 66, 69), (50, 4, 2), (69, 74, 78, 76))}
LOOP = ["Dm", "Dm", "Bb", "Bb", "F", "F", "C", "C"]
# the tune: where in the bar, how long, which note
TUNE = [[(0, 12, 77), (12, 4, 74)], [(0, 12, 76), (12, 4, 74)], [(0, 8, 77), (8, 8, 81)], [(0, 12, 84), (12, 4, 81)], [(0, 12, 82), (12, 4, 81)], [(0, 8, 79), (8, 8, 76)], [(0, 8, 81), (8, 8, 77)], [(0, 8, 76), (8, 8, 79)]]
TUNE_IN = ["Bb", "C", "Dm", "F/A", "Bb", "C", "Dm", "C"]
SLOW = [[(0, 12, 69), (12, 4, 74)], [(0, 8, 74), (8, 8, 76)], [(0, 16, 77)], [(0, 8, 77), (8, 8, 74)], [(0, 12, 72), (12, 4, 77)], [(0, 8, 77), (8, 8, 79)], [(0, 16, 76)], [(0, 8, 76), (8, 8, 72)]]   # the same people, thinking: over LOOP
BUS = ("lead", "short", "long", "brass", "organ", "choir", "keys", "drums", "sub", "clock", "fx")
class Song:
    """A stretch of time, and the desk's channels over it. `wrap`: it goes round, so what rings past the end is heard at the beginning."""
    def __init__(s, units, wrap=False, tail=6.0): s.n = int(units * U); s.wrap = wrap; s.b = {k: np.zeros((s.n + sec(tail), 2)) for k in BUS}; s.hits = []
    def put(s, bus, u, x, g=1.0, p=0.0, early=0.0):
        at = int(round(u * U - early * SR)); x = st(x); x = pan(x, p) if p else x
        if at < 0:
            if s.wrap: m = min(-at, len(x)); y = s.b[bus]; y[s.n + at:s.n + at + m] += x[:m] * g
            x = x[-at:]; at = 0
        y = s.b[bus]; m = min(len(x), len(y) - at)
        if m > 0: y[at:at + m] += x[:m] * g
    def out(s, k):
        y = s.b[k]
        if s.wrap: y = y.copy(); t = y[s.n:]; y[:len(t)] += t; y = y[:s.n]
        return y
    def through(s, k, f): y = s.out(k); return f(np.vstack([y, y]))[s.n:] if s.wrap else f(y)
# ---- who plays what. `u`: when, `g`: how hard
LEAN = (1.0, .34, .40, .92, .36, .42, .86, .46)
def ost(s, u, ch, g=.7, low=True, high=False, part=8, up=0):
    """The low strings: eight strokes to a bar, leaning on one, four and seven."""
    r, third, second = CH[ch][2]; P = (0, 0, 0, third, 0, 0, second, 0); H = CH[ch][3]; Q = (0, 1, 0, 2, 0, 1, 3, 1); rr = np.random.default_rng(int(u * 7) + 3)
    for i in range(part):
        v = LEAN[i] * (.55 + .45 * g); at = u + 2 * i + rr.normal(0, .010); k = db(-15 + 15 * g)
        if low: s.put("short", at, stroke(r + P[i] + up, v), 1.0 * k, -.05); (i in (0, 3, 6)) and s.put("short", at, stroke(r + P[i] - 12 + up if r + P[i] - 12 + up >= 31 else r + P[i] + up, v), .95 * k, .12)
        if high: s.put("short", at + .02, stroke(H[Q[i]] + up, v * .92), .62 * k, -.45); s.put("short", at + .05, stroke(H[Q[i]] - 12 + up, v * .8), .52 * k, .45)
def hold(s, u, ch, units, d0=.35, d1=None, who_="vlwb", up=0, g=1.0, rel=.5):
    """The strings, held, and growing."""
    d1 = d0 if d1 is None else d1; T = sec_(units); dyn = [(0, d0), (T, d1)]; b, pad = CH[ch][0], CH[ch][1]
    if "v" in who_: I = who("violins"); [s.put("long", u, I.play(m + 12 + up, T, dyn, rel, shift=j), .60 * g, p, I.speaks(m)) for j, (m, p) in enumerate(((pad[2], -.5), (pad[3], .2)))]
    if "l" in who_: I = who("violas"); [s.put("long", u, I.play(m + up, T, dyn, rel), .75 * g, p, I.speaks(m)) for m, p in ((pad[1], .35), (pad[2], .1))]
    if "w" in who_: I = who("celli"); [s.put("long", u, I.play(m + up, T, dyn, rel), 1.0 * g, p, I.speaks(m)) for m, p in ((pad[0], .3), (b + 12, 0))]
    if "b" in who_: I = who("basses"); m = b + up; m += 12 if m < 33 else 0; s.put("long", u, I.play(m, T, dyn, rel), 1.1 * g, .15, I.speaks(m))
def brass(s, u, ch, units, d0=.1, d1=.9, up=0, g=1.0, rel=.16, top=True):
    """The brass, out of nothing."""
    T = sec_(units); dyn = [(0, d0), (T * .92, d1), (T, d1 * .96)]; b, pad = CH[ch][0], CH[ch][1]; H, B, W = who("horns"), who("bones"), who("tuba"); b2 = b + 12 if b < 40 else b
    for m, p, w in ((b2, -.25, 1), (b2 + 7, .25, .85), (pad[0], 0, .7)): s.put("brass", u, B.play(m + up, T, dyn, rel), .95 * w * g, p, B.speaks(m))
    if top: [s.put("brass", u, H.play(m + up, T, dyn, rel, shift=j % 2), .80 * g, p, H.speaks(m)) for j, (m, p) in enumerate(((pad[1], -.4), (pad[2], .4), (pad[0], -.1)))]
    s.put("brass", u, W.play((b if b >= 33 else b + 12) + up, T, dyn, rel), .95 * g, .05, W.speaks(b))
def stab(s, u, ch, units=2.6, v=.95, up=0, g=1.0):
    """The low brass, short and together: past the breath, straight into the note."""
    T = sec_(units); b, pad = CH[ch][0], CH[ch][1]; B, H, W = who("bones"), who("horns"), who("tuba"); dyn = [(0, v), (.05, v), (T, v * .70)]; b2 = b + 12 if b < 40 else b
    for I, m, w, p in ((B, b2, 1, -.3), (B, b2 + 7, .9, .3), (B, b2 + 12, .9, 0), (H, pad[1], .8, .4), (H, pad[2], .7, -.4), (W, b if b >= 33 else b + 12, 1.1, 0)): s.put("brass", u, I.play(m + up, T, dyn, .16, late=I.speaks(m) + .03, att=.014), w * g, p)
def tune(s, u, k, v=.85, up=0, g=1.0, who_="hv", slow=0):
    """The tune: horns, the violins over them in octaves, trumpets when it's time, a choir under."""
    for a, l, m in (SLOW if slow else TUNE)[k % 8]:
        T = sec_(l) * 1.02; dyn = [(0, v * .86), (T * .5, v), (T, v * .92)]; H, V, C, Tr = who("horns"), who("violins"), who("celli"), who("trumpets")
        if "h" in who_: [s.put("lead", u + a + o, H.play(m - 12 + up, T, dyn, .20, shift=j), .95 * g, p, H.speaks(m - 12)) for j, (p, o) in enumerate(((-.35, 0), (.3, .04)))]
        if "v" in who_: s.put("lead", u + a, V.play(m + up, T, dyn, .30), 1.0 * g, -.35, V.speaks(m)); s.put("lead", u + a + .05, V.play(m + (12 if m + 12 + up <= 88 else -12) + up, T, dyn, .30), .62 * g, .3, V.speaks(m))
        if "c" in who_: s.put("lead", u + a, C.play(m - 12 + up, T, dyn, .30), 1.0 * g, .25, C.speaks(m - 12))
        if "t" in who_: s.put("lead", u + a, Tr.play(m + up, T, dyn, .16), .55 * g, .15, .02)
        if "o" in who_: s.put("organ", u + a, organ(m + up, T, "sing", .18), 1.0 * g)
        if "p" in who_: s.put("keys", u + a, piano(m + up, max(2.4, T + 1.2), v), 1.0 * g)
def church(s, u, ch, units, stop="full", up=0, g=1.0, ped=True, rel=.22):
    T = sec_(units); b, pad = CH[ch][0], CH[ch][1]
    for m in (pad if stop != "soft" else pad[1:]): s.put("organ", u, organ(m + up, T, stop, rel), .8 * g)
    if ped: s.put("organ", u, organ(b + up, T, "pedal", rel), 1.35 * g)
def run(s, u, ch, units=16, g=1.0, up=0, step=2):
    """The organ's right hand, going round."""
    H = CH[ch][3]; P = (2, 1, 0, 1)
    for i in range(int(units / step)): s.put("organ", u + i * step, organ(H[P[i % 4]] + up, sec_(step) * .92, "sing", .10), .50 * g * (1 if i % 4 == 0 else .82))
_ah = {}
def sing(s, u, ch, units, d=.8, up=0, g=1.0, rel=.6):
    """A choir on one vowel."""
    O = made_("aahs", lambda: bank("aahs", 0, 52, range(41, 90), 6.5, 122)); n = sec(sec_(units) + rel); t = np.arange(n) / SR; T = sec_(units); e = np.minimum(1, t / .16) * np.where(t > T, np.maximum(0, 1 - (t - T) / rel) ** 1.6, 1) * db(-16 + 16 * d)
    for m, p in zip((CH[ch][1][0] - 12, *CH[ch][1], CH[ch][1][1] + 12), (0, -.6, .5, -.3, .7, .1)): s.put("choir", u, fit(O[m + up][sec(.10):], n) * e[:, None], 1.0 * g, p, .05)
def drums(s, u, how="lean", g=1.0, key=38):
    """Six people and a kettledrummer. lean: three, three and two. all: everything there is, on every sixteenth. heart: one, and its echo. fill: into the next."""
    def big(x, v): s.put("drums", u + x, war("big", int(u + x), key), v * g); s.put("drums", u + x, kettle(key if key > 33 else key + 12, .55 + .4 * v, 2.2), .80 * v * g, .12); s.put("drums", u + x + .02, tom(0, key), .25 * v * g, -.35); s.put("drums", u + x + .04, tom(1, key), .20 * v * g, .4); s.hits.append(((u + x) * U, .8 * v * min(1, g)))
    def mid(x, v): s.put("drums", u + x, war("mid", int(u + x), key), v * g, .3 * (-1) ** int(x))
    def small(x, v): s.put("drums", u + x, tom(int(u + x), key), v * g, -.5 if x % 4 < 2 else .5)
    if how == "heart": big(0, .62); mid(3, .30)
    if how == "far": big(0, .55)
    if how in ("lean", "all"): big(0, 1.0); big(6, .82); big(12, .90)
    if how == "lean": [small(x, .27 + .13 * (x in (4, 10))) for x in (2, 4, 8, 10, 14)]
    if how == "all": mid(3, .42); mid(9, .48); mid(14, .60); mid(15, .46); [small(x, .27 + .13 * (x in (4, 10))) for x in (1, 2, 4, 5, 7, 8, 10, 11, 13)]
    if how == "fill": [mid(x, .42 + .05 * j) for j, x in enumerate((8, 9.3333, 10.6667, 12, 13, 14, 15))]
def clock(s, u, units=16, g=1.0, step=4):
    for i in range(int(np.ceil(units / step - 1e-6))): j = int(round((u + i * step) / step)); s.put("clock", u + i * step, tick(j % 2 == 1), .42 * g * (1 if j % 2 == 0 else .8), -.12 if j % 2 else .12)
def floor_(s, u, midi, units, g=1.0, beat=None):
    """What's felt before it's heard."""
    n = sec(sec_(units)); t = np.arange(n) / SR; f = hz(midi); f = f * 2 if f < 34 else f; y = np.sin(2 * np.pi * f * t) + .30 * np.sin(4 * np.pi * f * t) + .10 * np.sin(6 * np.pi * f * t); e = np.minimum(1, t / .05) * np.minimum(1, (n - np.arange(n)) / SR / .08)
    if beat: q = (t * SR / U) % 16; e = e * (.35 + .65 * np.maximum.reduce([np.exp(-np.where(q >= b, q - b, 99) * .42) for b in beat]))
    s.put("sub", u, st(sat(y * .8, 1.2)) * e[:, None], .30 * g)
def braam(s, u, midi=38, units=20, g=1.0, bad=False):
    """The sound that opens a film: every low horn there is, too loud for its own good."""
    T = sec_(units); n = sec(T + 1.4); t = np.arange(n) / SR; B, W, H = who("bones"), who("tuba"), who("horns"); dyn = [(0, 1), (T * .4, 1), (T, .7)]; y = np.zeros((n, 2))
    for I, m, w, p in ((B, midi, 1, -.3), (B, midi + 7, .8, .3), (B, midi + 12, .8, 0), (W, midi, 1, .1), (H, midi + 12, .8, -.4), (H, midi + 19, .5, .4)) if not bad else ((B, midi, 1, -.3), (B, midi + 1, 1, .3), (W, midi, 1, 0), (H, midi + 13, .5, .2)): y += fit(pan(I.play(m, T, dyn, .5, late=.03), p) * w, n)
    low = who("tuba").play(max(34, midi - 5), T, dyn, .5, late=.03); y += fit(bend(low, midi - 12 - max(34, midi - 5), n), n) * 1.2
    z = sum(supersaw(hz(k) * (1 - .012 * np.exp(-t / .06)), n, 5, 11, .8) * w for k, w in ((midi - 12, 1), (midi, 1), (midi + 7, .5), (midi + 12, .5))) / 3; mouth = 160 + 2300 * np.minimum(1, t / .06) * np.exp(-t / (T * .55)); z = sweep(z, mouth, 1.0) * (np.minimum(1, t / .012) * np.where(t > T, np.exp(-(t - T) / .25), 1))[:, None]
    y = sat((y * 2.6 + z * .42) * 1.25, 2.2); y = eq(hp(y, 34), 420, -2, .8); s.put("brass", u, fade(y, .004, .3), .62 * g); d = sine(hz(midi - 12) * (1 + 1.2 * np.exp(-t / .05)), n) * np.exp(-t / (T * .5)); s.put("sub", u, fade(d, .002, .2), .60 * g)
def hit(s, u, g=1.0, cym=True, key=38): s.put("drums", u, war("big", 0, key), 1.05 * g); s.put("drums", u + .03, war("big", 1, key), .85 * g, .1); s.put("drums", u, war("mid", 0, key), .4 * g); s.hits.append((u * U, min(1, g))); cym and s.put("fx", u, crash(1, int(u)), .9 * g)
def rise(s, z, units, g=1.0, cluster=True, roll=True, cym=True, up=0):
    """Up to z, and gone: the strings sliding up together, a roll, a cymbal from far away."""
    T = sec_(units); n = sec(T); t = np.arange(n) / n; u = z - units
    if cluster: V, Vl = who("violins"), who("violas"); [s.put("long", u, bendup(I.play(m + up, T * 1.5, [(0, .15), (T * 1.4, .95)], .05), n, 5 + j), .42 * g * w, p) for j, (I, m, w, p) in enumerate(((V, 62, 1, -.6), (V, 69, 1, .5), (V, 74, .8, -.2), (Vl, 57, 1, .3), (Vl, 62, 1, -.4)))]
    if roll: s.put("drums", u, drum_roll(T, 38) * (t ** 2.1)[:, None], .55 * g); s.put("drums", u, field(T) * (t ** 3)[:, None], .16 * g)
    if cym: s.put("fx", u, cymbal_roll(T), .55 * g)
def climb(s, u, units, g=1.0, span=12):
    """Strings that go up and never arrive: five octaves of them, the lowest coming in as the highest goes out."""
    T = sec_(units); n = sec(T); t = np.arange(n) / n
    for k in range(5):
        m = 38 + 12 * k; I = who("celli" if m < 56 else "violas" if m < 68 else "violins"); x = I.play(m, T * 1.6, .62, .05, shift=k % 2); at = np.cumsum(2 ** (span * t / 12)); at = at[at < len(x) - 3]; j = at.astype(int); f = (at - j)[:, None]; y = fit(x[j] * (1 - f) + x[j + 1] * f, n)
        w = np.sin(np.pi * np.clip((k + t * span / 12 + .15) / 5.3, 0, 1)) ** 2; s.put("long", u, fade(y * (w * np.minimum(1, t / .10) * (.35 + .65 * t))[:, None], .02, .03), .55 * g, (-.6, .5, -.3, .6, 0)[k])
def bendup(x, n, semis):
    """A slide up the string."""
    t = np.arange(n) / n; r = 2 ** (semis * t ** 1.8 / 12); at = np.cumsum(r); at = at[at < len(x) - 3]; k = at.astype(int); f = (at - k)[:, None]; return fit(x[k] * (1 - f) + x[k + 1] * f, n)
def bell(m, secs=2.6, v=.7):
    """One light: a piano string, a harp's an octave up, and the air of a church."""
    n = sec(secs); return fit(piano(m, secs, v, 3400), n) + fit(harp(m + 12 if m + 12 <= 100 else m, secs * .8, v), n) * .38
# ---- the rooms and the desk
CHURCH = lambda: made_("church", lambda: hall(4.4, .030, 3600, 9, 8, 1.5)); STAGE = lambda: made_("stage", lambda: hall(2.3, .020, 5600, 3, 10, 1.1)); CAVE = lambda: made_("cave", lambda: hall(3.0, .012, 2600, 21, 7, 1.3))
def duck(s, deep=.42, tau=.16):
    """The orchestra steps back when the big drum speaks."""
    n = s.n if s.wrap else len(s.b["short"]); g = np.ones(n + sec(.8)); t = np.arange(sec(.6)) / SR
    for a, v in s.hits:
        a = int(a)
        if a < 0 or a >= len(g): continue
        d = 1 - deep * min(1, v) * np.minimum(1, t / .003) * np.exp(-(t / tau) ** 1.4); m = min(len(d), len(g) - a); g[a:a + m] = np.minimum(g[a:a + m], d[:m])
    if s.wrap: g[:sec(.8)] = np.minimum(g[:sec(.8)], g[n:n + sec(.8)])
    return g[:n, None]
def snap_(x, k=.8, most=7.0):
    """The front of every stroke, sharper."""
    m = np.abs(x).max(1).astype(np.float64); f = _env(m, np.exp(-1 / (.0008 * SR)), np.exp(-1 / (.05 * SR))); w = _env(m, np.exp(-1 / (.030 * SR)), np.exp(-1 / (.20 * SR))); return x * np.clip(((f + 1e-5) / (w + 1e-5)) ** k, 1, db(most))[:, None]
FX = {"lead": lambda x: verb(eq(eq(hp(x, 90), 350, -1.5, .8), 2600, 2.5, .8), STAGE(), .40, 220), "short": lambda x: verb(eq(eq(hp(x, 55), 300, -2, .9), 3200, 3, .7), STAGE(), .30, 200), "long": lambda x: verb(eq(eq(hp(x, 45), 380, -2.5, .8), 7000, 2.5, .7, "high"), STAGE(), .42, 220), "brass": lambda x: verb(eq(eq(hp(x, 38), 300, -2, .8), 2100, 2.5, .8), STAGE(), .34, 200), "organ": lambda x: verb(hp(x, 28), CHURCH(), .62, 160),
      "choir": lambda x: verb(eq(hp(x, 150), 900, -2, .8), CHURCH(), .75, 260), "keys": lambda x: verb(hp(x, 80), CHURCH(), .60, 240), "drums": lambda x: verb(eq(eq(snap_(hp(x, 34), .2), 85, -3, .7), 1700, 4, .55), CAVE(), .30, 120), "sub": lambda x: lp(x, 170), "clock": lambda x: verb(x, STAGE(), .16, 500), "fx": lambda x: verb(x, STAGE(), .28, 400)}
MIX = {"lead": 1.15, "short": 1.95, "long": 1.15, "brass": .92, "organ": .95, "choir": .82, "keys": .52, "drums": .80, "sub": .72, "clock": .34, "fx": .42}
def desk(s, only=None, g=None, deep=.62):
    """Low notes make room for the low drum; everything else hardly moves, or the drum would be heard as a hole."""
    g = {**MIX, **(g or {})}; d = duck(s, deep, .15); e = duck(s, deep * .34, .07); o = {}
    for k in only or BUS:
        if not np.abs(s.b[k]).max(): continue
        y = s.through(k, FX[k]) * g[k]
        if k in ("lead", "short", "long", "brass", "organ", "choir"): low = lp(y, 210, 2) if not s.wrap else lp(np.vstack([y, y]), 210, 2)[s.n:]; y = low * d + (y - low) * e
        o[k] = y
    return o
def loud(x):
    """How loud it is to a person, all of it (the broadcasters' rule)."""
    y = sg.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0); y = sg.lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y, axis=0); n = sec(.4); h = sec(.1); p = np.array([(y[i:i + n] ** 2).mean(0).sum() for i in range(0, max(1, len(y) - n), h)]); l = -.691 + 10 * np.log10(p + 1e-12); a = l > -70
    if not a.any(): return -70.0
    b = l > -.691 + 10 * np.log10(p[a].mean()) - 10; return float(-.691 + 10 * np.log10(p[a & b].mean()))
def master(x, lufs=-12.0, top=-1.2):
    """One hand on all of it: held together a little, warmed a little, never over the top."""
    x = hp(x, 26); x = x * db(-17 - loud(x)); x = comp(x, -13, 1.6, .030, .25, 0); x = sat(x * .9, .55) / .9; x = eq(eq(eq(x, 220, -1.5, .7), 4500, 3.0, .7, "high"), 9000, 2.0, .7, "high")
    for _ in range(3): y = limit(x * db(lufs - loud(x)), top); x = x * db(lufs - loud(x)) * db(lufs - loud(y))
    return limit(x, top)
def octaves(x): X = np.abs(np.fft.rfft(x.mean(1) * np.hanning(len(x)))) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); b = np.array([X[(f >= c / 1.414) & (f < c * 1.414)].sum() for c in (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000)]); return " ".join(f"{v:4.0f}" for v in 10 * np.log10(b / max(b.max(), 1e-20) + 1e-12))
def look(x, name): c = np.corrcoef(x[:, 0], x[:, 1])[0, 1]; print(f"{name:7s} {loud(x):6.1f} LUFS  peak {20 * np.log10(np.abs(x).max() + 1e-9):5.1f}  octaves {octaves(x)}  sides {c:.2f}", flush=True)
def write(p, x, bits=24):
    import wave
    with wave.open(p, "wb") as f:
        f.setnchannels(2); f.setsampwidth(bits // 8); f.setframerate(SR)
        if bits == 24: q = (np.clip(x, -1, 1) * 8388607).astype("<i4"); f.writeframes(q.reshape(-1, 1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes())
        else: f.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
