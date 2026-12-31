"""The music: F minor, 180 beats a minute, so a sixteenth is four thousand samples and five frames of a film. Every sound that plays is laid down here,
   a bar at a time; loops.py makes the page's four layers of it and films.py the two films' tracks."""
from kit import *
# ---- what the harmony is: the chord's root for the strings, for the bass, and its notes where a choir sings them
CH = {"i": (53, 29, (60, 65, 68, 72)), "VI": (49, 37, (61, 65, 68, 73)), "III": (56, 32, (60, 63, 68, 72)), "VII": (51, 39, (58, 63, 67, 70)), "iv": (58, 34, (58, 61, 65, 70)), "I": (53, 29, (60, 65, 69, 72))}
SCALE = [0, 2, 3, 5, 7, 8, 10]   # from F
LOOP = ["i", "VI", "III", "VII", "i", "VI", "iv", "VII"]
def step(root, k):
    """k steps up the scale from here."""
    d = (root - 53) % 12; o = (root - 53) // 12; i = SCALE.index(d) + k; return 53 + 12 * (o + i // 7) + SCALE[i % 7]
# the tune, in eighths: when, how long, which note
HOOK = [[(0, 3, 72), (3, 3, 77), (6, 1, 75), (7, 1, 77)], [(0, 3, 80), (3, 3, 77), (6, 1, 75), (7, 1, 73)], [(0, 3, 75), (3, 3, 72), (6, 1, 70), (7, 1, 72)], [(0, 4, 70), (4, 2, 67), (6, 2, 70)],
        [(0, 3, 72), (3, 3, 77), (6, 1, 79), (7, 1, 80)], [(0, 3, 80), (3, 3, 77), (6, 1, 80), (7, 1, 82)], [(0, 3, 85), (3, 3, 82), (6, 1, 80), (7, 1, 77)], [(0, 3, 79), (3, 3, 82), (6, 2, 84)]]
# ---- the drums, each made once
def _kick():
    n = sec(.24); t = np.arange(n) / SR; y = sine(47 + 150 * np.exp(-t / .016), n) * np.exp(-t / .085) * np.minimum(1, t / .0008); c = fit(hp(rec("drum_heavy_kick").mean(1), 900), n) * .8 + fit(bp(rec("bd_tek", 2).mean(1), 1200, 7000), n) * .8; return st(fade(sat(y * 1.0 + c * .45, 2.3), .0004, .05))
def _snare():
    n = sec(.34); t = np.arange(n) / SR; y = sine(196 + 70 * np.exp(-t / .012), n) * np.exp(-t / .062) * .85 + sine(331, n) * np.exp(-t / .035) * .3; z = bp(noise(n), 1700, 13500) * np.exp(-t / .070)[:, None] * .34 + hp(noise(n), 5200) * np.exp(-t / .022)[:, None] * .34
    r = fit(rec("drum_snare_hard", .5), n) * .80 + fit(hp(rec("sn_dolf", 1), 300), n) * .62 + fit(hp(rec("sn_dub", -1), 900), n) * .62; return fade(sat(st(y) + z + r, 1.7), .0003, .08)
def _boom(semi=0, d=.9):   # a big skin drum, four people on it
    n = sec(d + .5); y = np.zeros((n, 2)); T = bank("taiko", 0, 116, [36, 41, 43, 48], 1.8, 124); B = bank("concert", 8, 116, [36], 1.8, 124)
    for i, (k, s, p) in enumerate(((41, 0, -.6), (43, 0, .55), (36, 0, .1), (48, 0, -.2))): x = T[k]; r = 2 ** ((semi + (i - 1.5) * .35) / 12); m = int(len(x) / r); at = np.arange(m) * r; w = np.column_stack([np.interp(at, np.arange(len(x)), x[:, c]) for c in (0, 1)]); o = sec(.0035 * i); w = fit(w, n - o); y[o:] += pan(w, p) * .9
    y += fit(B[36], n) * 1.1 + fit(rec("drum_tom_lo_hard", -5 + semi), n) * .33 + fit(hp(rec("drum_tom_mid_hard", -4 + semi), 180), n) * .20; t = np.arange(n) / SR; y += bp(noise(n), 300, 2600) * np.exp(-t / .016)[:, None] * .22; return fade(sat(y * 1.6, 1.5) * np.exp(-np.maximum(0, t - d * .5) / .22)[:, None], .0004, .1)
_made = {}
def made(k, f):
    if k not in _made: _made[k] = f()
    return _made[k]
KICK = lambda: made("kick", _kick); SNARE = lambda: made("snare", _snare)
BOOM = lambda s=0, d=.9: made(f"boom{s}{d}", lambda: _boom(s, d))
GHOST = lambda i=0: made(f"ghost{i}", lambda: fade(hp(rec("drum_snare_soft", 1 + i * .7), 260)[:sec(.12)], .0004, .05) * 1.7)
HAT = lambda i=0: made(f"hat{i}", lambda: fade(hp(rec("drum_cymbal_closed", (i - 1) * .8), 5200)[:sec(.075)], .0003, .03))
OPEN = lambda: made("open", lambda: fade(hp(rec("drum_cymbal_open", 1.5), 5200)[:sec(.26)], .0004, .16))
RIDE = lambda: made("ride", lambda: fade(hp(rec("drum_cymbal_soft", 3), 4200)[:sec(.34)], .0004, .24))
def _crash():
    n = sec(2.6); t = np.arange(n) / SR; K = bank("crash", 128, 48, [57, 59], 2.6, 122); return fade(hp(fit(K[57], n) * 2.0 + fit(np.flip(K[59], 1), n) * 1.6 + fit(rec("drum_splash_hard", -2), n) * .5 + hp(noise(n), 6500) * np.exp(-t / .5)[:, None] * .035, 700), .001, .8)
CRASH = lambda: made("crash", _crash)
def _cine():
    n = sec(3.2); t = np.arange(n) / SR; x = fit(rec("misc_cineboom")[sec(1.45):], n) * .7 + st(sine(30 + 62 * np.exp(-t / .22), n) * np.exp(-t / .75)) * .85 + BOOM(-4, 1.4)[:n].copy() if False else fit(rec("misc_cineboom")[sec(1.45):], n) * .7 + st(sine(30 + 62 * np.exp(-t / .22), n) * np.exp(-t / .75)) * .85 + fit(BOOM(-4, 1.4), n) * .9; return fade(sat(x, 1.5), .0006, .9)
CINE = lambda: made("cine", _cine)

class Song:
    """A stretch of time, and the desk's channels over it. `wrap`: it goes round, so what rings past the end is heard at the beginning."""
    NAMES = ("kick", "drums", "skins", "sub", "reese", "low", "high", "brass", "choir", "lead", "synth", "fx")
    def __init__(s, bars, wrap=False, tail=4.0): s.n = int(bars * BAR); s.wrap = wrap; s.b = {k: np.zeros((s.n + sec(tail), 2)) for k in s.NAMES}; s.hits = []
    def put(s, bus, at, x, g=1.0, p=0.0):
        at = int(round(at)); x = st(x); 
        if p: x = pan(x, p)
        if at < 0: x = x[-at:]; at = 0
        y = s.b[bus]; m = min(len(x), len(y) - at)
        if m > 0: y[at:at + m] += x[:m] * g
    def out(s, k):
        y = s.b[k]
        if s.wrap: y = y.copy(); t = y[s.n:]; y[:len(t)] += t; y = y[:s.n]
        return y
    def through(s, k, f):
        """A channel through its effects. What goes round is run twice, and heard the second time."""
        y = s.out(k); return f(np.vstack([y, y]))[s.n:] if s.wrap else f(y)
# ---- who plays what, a bar at a time. `a` is where the bar begins, in samples; `up` moves everything by so many semitones
STR = lambda: (bank("strings", 0, 48, range(41, 90)), bank("violins", 20, 48, range(60, 92)), bank("basses", 50, 48, range(28, 52)), bank("cello", 0, 42, range(36, 62)))
def strokes(s, a, ch, up=0, g=1.0, which="both", part=16, seed=0, soft=1.0):
    """Every string player, a stroke to a sixteenth, leaning on 1, 4, 7, 11 and 14."""
    A, V, B, C = made("str", STR); r = CH[ch][0]; lean = {0: 1, 3: .88, 6: .94, 10: .88, 13: .84}; P = [0, 0, 4, 0, 2, 0, 0, 4, 0, 0, 7, 4, 0, 4, 2, 1]; Q = [0, 7, 4, 0, 7, 4, 0, 7, 4, 2, 7, 4, 2, 4, 5, 7]; low = r - 12 if r > 54 else r
    for i in range(part):
        v = lean.get(i, .42) * soft; at = a + i * S16; k = seed * 100 + i + int(a // S16) * 7
        if which != "high": n = step(low, P[i]) + up; s.put("low", at, bow(A, n, .052, .004, .030, .030, .10, k), 9.0 * v * g, -.12); s.put("low", at, bow(C, n - 12 if n - 12 >= 36 else n, .055, .004, .034, .030, .10, k + 1), 3.4 * v * g, .25); (i % 2 == 0) and s.put("low", at, bow(B, max(28, min(51, low - 12 + up)), .09, .006, .055, .04, .14, k + 2), 4.0 * v * g, .1)
        if which != "low": n = step(r if r > 52 else r + 12, Q[i]) + 12 + up; s.put("high", at, bow(V, min(91, n), .048, .004, .028, .028, .10, k + 3), 5.6 * v * g, -.45); s.put("high", at + 60, bow(A, min(89, n), .048, .004, .028, .028, .10, k + 4), 6.4 * v * g, .45)
def hold(s, a, ch, bars=1, up=0, g=1.0, high=False):
    """The strings and the choir, held."""
    S = made("slow", lambda: bank("slow", 0, 49, range(46, 90), 6.5, 96)); O = made("ooh", lambda: bank("ooh", 0, 53, range(50, 80), 6.5, 90)); n = int(bars * BAR); e = adsr(n + sec(.5), .12, 9, 1, .5, n)
    for i, k in enumerate(CH[ch][2]): m = k + up + (12 if high else 0); s.put("choir", a - sec(.05), fit(S[min(89, m)], len(e)) * e[:, None], 1.5 * g, (-.5, .3, -.2, .6)[i]); s.put("choir", a - sec(.05), fit(O[min(79, k + up)], len(e)) * e[:, None], .42 * g, (.5, -.4, .3, -.6)[i])
def two_step(s, a, k=0, g=1.0, hats=1.0, rest=False):
    """The break: kick, snare, and everything a drummer does between them."""
    K = [(0, 1), (10, .96)] if k % 4 != 3 else [(0, 1), (6, .8), (10, .96)]; Sn = [(4, 1), (12, 1)] if k % 8 != 7 else [(4, 1), (10, .7), (12, 1), (14, .72), (15, .84)]
    for i, v in K: s.put("kick", a + i * S16, KICK(), 1.0 * v * g); s.hits.append((a + i * S16, .95 * v))
    for i, v in Sn: s.put("drums", a + i * S16, SNARE(), .86 * v * g); s.hits.append((a + i * S16, .55 * v))
    for i, v in ((7, .30), (9, .36), (15, .26), (2, .16)) if k % 2 == 0 else ((7, .30), (9, .30), (11, .34), (14, .22), (15, .30)): s.put("drums", a + i * S16 + 90, GHOST(i % 3), v * g, .1)
    for i in range(16): v = (.62, .22, .40, .26)[i % 4] * (1.15 if i in (2, 6, 14) else 1); s.put("drums", a + i * S16 + (110 if i % 2 else 0), HAT(i % 3), .50 * v * hats * g, .28 if i % 2 else -.18)
    for i in (2, 6, 10, 14): s.put("drums", a + i * S16, OPEN(), .15 * hats * g, .22)
def skins(s, a, k=0, g=1.0, busy=1.0):
    """The big drums."""
    P = [(0, 1.0, 0), (3, .62, 3), (6, .74, 0), (10, .66, 3), (12, .80, 0), (14, .52, 5)] if k % 4 != 3 else [(0, 1.0, 0), (3, .62, 3), (6, .74, 0), (8, .7, 0), (10, .62, 3), (11, .66, 3), (12, .84, 0), (13, .60, 5), (14, .72, 3), (15, .82, 0)]
    for i, v, u in P: s.put("skins", a + i * S16, BOOM(u, .55), .62 * v * g, (-.25, .25, 0)[i % 3])
    if busy: 
        for i in range(16):
            if i not in (0, 6, 12): s.put("skins", a + i * S16, BOOM(9 + (i % 3), .16), .11 * busy * (.6 + .4 * (i % 4 == 2)) * g, .6 if i % 2 else -.6)
def subs(s, a, ch, up=0, g=1.0, P=((0, 6), (6, 4), (10, 6))):
    f = hz(CH[ch][1] + up)
    for i, l in P: n = l * S16; t = np.arange(n) / SR; s.put("sub", a + i * S16, fade(sat(sine(f * (1 + .5 * np.exp(-t / .010)), n), 1.5), .003, .02), .62 * g)
def reese(s, a, ch, up=0, g=1.0, k=0, P=((0, 3), (3, 3), (6, 2), (8, 2), (10, 4), (14, 2))):
    """Three saws that don't quite agree, through a mouth."""
    f = hz(CH[ch][1] + up); n = BAR + S16; y = (saw(f * 2 ** (-13 / 1200), n) + saw(f * 2 ** (13 / 1200), n) + saw(f, n) + .6 * saw(f * 2 * 2 ** (7 / 1200), n) + .6 * saw(f * 2 * 2 ** (-9 / 1200), n)) / 3; z = (saw(f * 2 ** (11 / 1200), n) + saw(f * 2 ** (-16 / 1200), n) + saw(f * 1.0005, n) + .6 * saw(f * 2 * 2 ** (-5 / 1200), n) + .6 * saw(f * 2 * 2 ** (12 / 1200), n)) / 3
    t = np.arange(n); c = np.full(n, 300.0); e = np.zeros(n); top = [2600, 1100, 1900, 900, 3200, 1500]
    for j, (i, l) in enumerate(P): m = np.arange(l * S16) / SR; q = i * S16; w = slice(q, q + l * S16); c[w] = 260 + top[(j + k * 2) % 6] * np.exp(-m / .085) + 500 * np.sin(np.pi * np.minimum(1, m / (l * S16 / SR))) ** 2; e[w] = np.minimum(1, m / .004) * np.where(m > l * S16 / SR - .018, np.maximum(0, (l * S16 / SR - m) / .018), 1) * (.42 + .58 * np.exp(-m / .075))
    q = np.column_stack([y, z]); q = sat(sweep(q, c, 1.5) * e[:, None] * 1.6, 2.6); q = sat(q + .55 * sweep(q, 700 + 900 * np.sin(t / SR * 2 * np.pi * 1.5) ** 2, 3.5, 1), 1.4); s.put("reese", a, hp(q[:BAR], 95), .36 * g)
def pulse(s, a, ch, up=0, g=1.0, top=1100):
    """A bass that runs in eighths."""
    f = hz(CH[ch][1] + 12 + up)
    for i in range(8): n = int(1.7 * S16); t = np.arange(n) / SR; y = sweep((saw(f, n) + saw(f * 1.006, n)) / 2, 180 + top * (1.25 if i in (0, 3, 6) else .8) * np.exp(-t / .07), 1.2); s.put("synth", a + i * 2 * S16, fade(sat(y * 1.4, 1.6), .002, .03), (.30 if i in (0, 3, 6) else .21) * g)
def stabs(s, a, ch, up=0, g=1.0, P=((0, 2.2), (3, 2.2), (6, 1.6), (8, 1.4), (11, 2.2), (14, 1.6))):
    """The low brass, all of it, short."""
    T = made("tbn", lambda: bank("tbn", 0, 57, range(36, 72), 2.4, 124)); H = made("horn", lambda: bank("horn", 0, 60, range(38, 80), 2.4, 124)); U = made("tuba", lambda: bank("tuba", 0, 58, range(24, 48), 2.4, 122)); r = CH[ch][0] - 12 + up; r += 12 if r < 39 else 0
    for j, (i, l) in enumerate(P): d = l * S16 / SR; v = (1, .8, .86, .7, .9, .8)[j % 6]; at = a + i * S16; k = j + int(a); s.put("brass", at, bow(T, r, d * .8, .008, .060, .05, .26, k), 1.9 * v * g, -.3); s.put("brass", at, bow(T, r + 7, d * .8, .009, .060, .05, .26, k + 1), 1.35 * v * g, .3); s.put("brass", at, bow(H, r + 12, d * .8, .012, .070, .06, .28, k + 2), 1.4 * v * g, .1); s.put("brass", at, bow(U, r - 12, d * .8, .008, .075, .05, .30, k + 3), 1.7 * v * g)
def tune(s, a, k, up=0, g=1.0, who="hvtcs", oct=0):
    """The tune: horns under, violins over, trumpets on top of them, a choir, and a synthesizer the width of the street."""
    H = made("horn", lambda: bank("horn", 0, 60, range(38, 80), 2.4, 124)); T = made("tpt", lambda: bank("tpt", 0, 56, range(58, 92), 2.4, 122)); V = made("str", STR)[1]; O = made("aah", lambda: bank("aah", 0, 52, range(48, 90), 2.4, 122))
    for i, l, n in HOOK[k % 8]:
        at = a + i * 2 * S16; d = l * 2 * S16 / SR; m = n + up + oct; e = lambda x, att, off=.0, tail=.10: (lambda y: y * (np.minimum(1, np.arange(len(y)) / SR / att) * np.where(np.arange(len(y)) / SR > d, np.exp(-(np.arange(len(y)) / SR - d) / (tail / 3)), 1))[:, None])(x[sec(off):sec(off) + sec(d + tail)])
        if "h" in who: s.put("brass", at, e(H[m - 12], .018, .10), 1.05 * g, -.25); s.put("brass", at + 200, e(H[max(38, m - 24)], .02, .10), .55 * g, .25)
        if "t" in who: s.put("brass", at, e(T[min(91, m)], .008, .02), .62 * g, .22); s.put("brass", at + 260, e(T[max(58, m - 12)], .008, .03), .52 * g, -.3)
        if "v" in who: s.put("high", at, e(V[min(91, m)], .02, .16), 1.9 * g, -.4); s.put("high", at + 300, e(V[max(60, m - 12)], .02, .2), 1.6 * g, .4)
        if "c" in who: s.put("choir", at, e(O[min(89, m)], .03, .12, .16), 1.7 * g, .3); s.put("choir", at, e(O[m - 12], .03, .14, .16), 2.0 * g, -.3)
        if "s" in who: q = sec(d + .06); y = supersaw(hz(m), q, 7, 14) + .7 * supersaw(hz(m - 12), q, 5, 11); s.put("lead", at, y * adsr(q, .004, .25, .72, .06)[:, None], .16 * g)
def wall(s, a, ch, up=0, g=1.0, P=((0, 3), (3, 3), (6, 4), (10, 3), (13, 3))):
    """The chord, as wide as it goes."""
    for i, l in P: n = l * S16; e = adsr(n, .004, .12, .55, .03); y = sum(supersaw(hz(k + up), n, 5, 15) for k in (*CH[ch][2], CH[ch][2][0] - 12)) / 5; c = 900 + 7000 * np.exp(-np.arange(n) / SR / .10); s.put("synth", a + i * S16, sweep(hp(y, 210), c, .7) * e[:, None], .55 * g)
def sing(s, a, ch, bars=1, up=0, g=1.0):
    """The choir, the whole chord, out loud."""
    O = made("aahs", lambda: bank("aahs", 0, 52, range(41, 90), 6.5, 122)); n = int(bars * BAR); e = adsr(n + sec(.35), .035, 9, 1, .35, n)
    for i, k in enumerate((CH[ch][2][0] - 12, *CH[ch][2])): s.put("choir", a - sec(.02), fit(O[k + up][sec(.05):], len(e)) * e[:, None], 1.75 * g, (0, -.6, .5, -.3, .7)[i])
def crash(s, a, g=1.0): s.put("fx", a, CRASH(), .55 * g)
def cine(s, a, g=1.0): s.put("fx", a, CINE(), .9 * g)
def braam(s, a, n=29, secs=1.6, g=1.0, up=0):
    """The sound that opens a film."""
    m = sec(secs + 1.0); t = np.arange(m) / SR; e = np.minimum(1, t / .025) * np.where(t > secs, np.exp(-(t - secs) / .22), 1) * (.55 + .45 * np.exp(-t / .5)); f = lambda k: hz(k + up) * (1 - .02 * np.exp(-t / .05)); y = sum(supersaw(f(k), m, 5, 12, .8) * w for k, w in ((n, 1), (n + 12, 1), (n + 19, .7), (n + 24, .6), (n + 36, .25))) / 2.4
    y = sat(sweep(y, 180 + 3600 * np.exp(-t / .42) + 300, 1.1) * 2.2, 2.4) * e[:, None]; s.put("brass", a, hp(y, 38), .50 * g); T = made("tbn", lambda: bank("tbn", 0, 57, range(36, 72), 2.4, 124)); U = made("tuba", lambda: bank("tuba", 0, 58, range(24, 48), 2.4, 122))
    for k, w, p in ((n + 12, 1.5, -.3), (n + 19, 1.1, .3), (n + 24, .8, 0)): s.put("brass", a, fit(T[max(36, k + up)][sec(.03):], m) * e[:, None], w * g, p)
    s.put("brass", a, fit(U[max(24, n + up)][sec(.03):], m) * e[:, None], 1.6 * g); cine(s, a, .8 * g); s.put("skins", a, BOOM(-3, 1.4), .9 * g)
def riser(s, z, bars=1.0, g=1.0, up=0):
    """Up to here, and gone."""
    n = int(bars * BAR); t = np.arange(n) / n; y = sweep(noise(n), 350 * (26 ** t), .9, 1) * (t ** 2.2)[:, None] * 1.0; w = hp(supersaw(hz(41 + up) * 2 ** (t * 1.0 + (t > .5) * 1.0 * 0), n, 7, 22), 250) * (t ** 1.7)[:, None] * .30; w = sweep(w, 500 * (18 ** t), .8); s.put("fx", z - n, fade(y * .5 + w, .02, .004), .62 * g)
def roll(s, z, bars=1.0, g=1.0):
    """The snare, twice as fast, then twice again."""
    n = int(bars * 16); i = 0.0
    while i < n: u = i / n; v = .16 + .62 * u ** 1.5; s.put("drums", z - (n - i) * S16, SNARE()[:sec(.13)] * np.linspace(1, 0, sec(.13))[:, None], v * g * .7, .12 * (1 if int(i * 2) % 2 else -1)); i += 2 if u < .34 else 1 if u < .74 else .5
def swell(s, z, secs=1.1, g=1.0):
    x = CRASH()[:sec(secs)][::-1].copy(); s.put("fx", z - len(x), fade(x, .05, .003), .5 * g)
def fall(s, a, secs=1.3, g=1.0):
    n = sec(secs); t = np.arange(n) / n; s.put("fx", a, sweep(noise(n), 9000 * (.03 ** t), .8, 1) * ((1 - t) ** 1.6)[:, None], .28 * g)
def drop(s, a, secs=1.2, g=1.0, f0=88, f1=27): n = sec(secs); t = np.arange(n) / SR; s.put("sub", a, fade(sine(f1 + (f0 - f1) * np.exp(-t / (secs * .28)), n) * np.exp(-t / (secs * .55)), .002, .1), .9 * g)
# ---- the desk
HALL = lambda: made("hall", lambda: hall(2.4, .022, 5200, 3)); ROOM = lambda: made("room", lambda: hall(.55, .006, 8000, 5, 6, .5)); CHURCH = lambda: made("church", lambda: hall(3.6, .035, 4200, 9))
def duck(s, deep=.7, tau=.10):
    """Everything makes way for the drum."""
    n = s.n if s.wrap else len(s.b["kick"]); g = np.ones(n + sec(.6)); t = np.arange(sec(.45)) / SR
    for a, v in s.hits:
        a = int(a); d = 1 - deep * v * np.minimum(1, t / .0015) * np.exp(-(t / tau) ** 1.6); m = min(len(d), len(g) - a); g[a:a + m] = np.minimum(g[a:a + m], d[:m])
    if s.wrap: g[:sec(.6)] = np.minimum(g[:sec(.6)], g[n:n + sec(.6)])
    return g[:n, None]
def desk(s, only=None, g=None, deep=1.0):
    """The channels, each through its own effects, and added up."""
    g = {**{k: 1.0 for k in s.NAMES}, **(g or {})}; D, L = duck(s, .78 * deep, .085), duck(s, .38 * deep, .10); o = {}
    FX = {"kick": lambda x: x, "drums": lambda x: comp(verb(eq(x, 7000, 2, .7, "high"), ROOM(), .16, 300), -16, 3.2, .010, .09, 3.0), "skins": lambda x: comp(verb(eq(eq(x, 60, 2, .8), 3200, 6, .8), HALL(), .16, 140), -14, 2.4, .020, .10, 2.0),
          "sub": lambda x: lp(x, 170), "reese": lambda x: verb(wide(eq(x, 2400, 2.5, .8), .55), ROOM(), .07, 400), "low": lambda x: comp(verb(eq(eq(hp(x, 75), 280, -2.5, .8), 2900, 6, .7), HALL(), .15, 260), -16, 2.0, .015, .08, 2.0), "high": lambda x: comp(verb(eq(hp(x, 230), 4200, 5, .6), HALL(), .20, 420), -17, 2.0, .015, .09, 2.0),
          "brass": lambda x: comp(verb(sat(eq(hp(x, 42), 2100, 4.5, .7) * 1.5, 1.15), HALL(), .20, 200), -16, 2.2, .020, .12, 1.5), "choir": lambda x: verb(eq(eq(hp(x, 150), 350, -2.5, .8), 3000, 4.5, .7), CHURCH(), .42, 250), "lead": lambda x: verb(eq(hp(x, 260), 5000, 2, .7, "high"), HALL(), .22, 400), "synth": lambda x: wide(verb(x, ROOM(), .10, 400), 1.15), "fx": lambda x: verb(x, HALL(), .20, 200)}
    for k in only or s.NAMES:
        if not np.any(s.b[k]): continue
        y = s.through(k, FX[k]) * g[k]; o[k] = y * D[:len(y)] if k in ("sub", "reese", "synth", "lead") else y * L[:len(y)] if k in ("low", "high", "brass", "choir") else y
    return o
def master(x, lufs=-10.0, top=-1.0, glue=1.5):
    """Louder, held together, and never over."""
    x = hp(x, 26); x = eq(x, 48, 1.2, .9); x = eq(x, 10500, 1.8, .7, "high"); lo, hi = lp(x, 130, 2), None; hi = x - lo; lo = lo.mean(1, keepdims=True) * np.ones((1, 2)); x = lo + hi; x = comp(x, -12, glue, .030, .14)
    for _ in range(5): x = x * db(np.clip(lufs - loud(x), -14, 14)); x = sat(x * .82, .85) / .82 * .93; x = limit(x, top)
    return x
def loud(x):
    """As loud as a person finds it (ITU-R BS.1770)."""
    a = sg.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0); a = sg.lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], a, axis=0); n, h = sec(.4), sec(.1); e = np.array([(a[i:i + n] ** 2).mean(0).sum() for i in range(0, max(1, len(a) - n), h)]); l = -.691 + 10 * np.log10(e + 1e-12); k = e[l > -70]; 
    if not len(k): return -70.0
    r = -.691 + 10 * np.log10(k.mean()) - 10; k = e[l > max(-70, r)]; return -.691 + 10 * np.log10(k.mean())
