"""python3 scripts/play-sound/films.py <plan.json> <out.wav>: a film's music and every sound in it, on one grid of sixteenths. The plan says what happens
   on the screen and when; `score` says which bars are played how."""
import json; from score import *
P = json.load(open(sys.argv[1])); OUT = sys.argv[2]; T0 = P["from"]; END = P["end"]; s = Song((END - T0) / 16, tail=2.0); at = lambda x: int(round((x - T0) * S16))
RING = {}
def ring(n, d=.62, g=1.0):
    if (n, d) not in RING:
        m = sec(d); t = np.arange(m) / SR; f = hz(n); y = np.sin(2 * np.pi * f * t + 2.6 * np.exp(-t / .05) * np.sin(2 * np.pi * f * 3.01 * t)) * np.exp(-t / .15) + .5 * np.sin(2 * np.pi * f * 2 * t + 1.2 * np.exp(-t / .03) * np.sin(2 * np.pi * f * 5.02 * t)) * np.exp(-t / .22); C = bank("cel", 0, 8, [min(96, n)], 1.2, 124)[min(96, n)]; RING[(n, d)] = (st(y) * .42 + fit(C, m) * 1.5) * np.minimum(1, t / .0012)[:, None]
    return RING[(n, d)] * g
TUNE = (72, 77, 75, 77, 80, 77, 75, 72, 77, 80, 84, 89); RUN = (65, 68, 70, 72, 75, 77, 80, 82, 84, 87, 89, 92)
def whoosh(a, z, p=.6, g=1.0): n = max(sec(.2), at(z) - at(a) + sec(.12)); u = np.arange(n) / n; e = np.sin(np.pi * np.clip(u * 1.02, 0, 1) ** 2.2) ** 1.3; y = (sweep(noise(n), 240 + 2700 * e, .9, 1) + sweep(noise(n), 700 + 7000 * e, 1.4, 1) * .6) * e[:, None]; q = np.clip(np.linspace(-p, p, n), -1, 1); s.put("fx", at(a), y * np.column_stack([np.cos((q + 1) * np.pi / 4), np.sin((q + 1) * np.pi / 4)]) * 1.3, .30 * g)
def land(x, i, k, g=1.0, up=0):
    """A light comes down: a note, and the ground."""
    n = (TUNE[i % 12] if k <= 12 else RUN[min(11, round(i * 11 / max(1, k - 1)))]) + up; p = .55 * np.sin(i * 2.4); s.put("lead", at(x), pan(ring(n), p), .34 * g / max(1, k / 9) ** .35); s.put("skins", at(x), BOOM(4, .14), .34 * g / max(1, k / 6) ** .5, p * .5); s.put("drums", at(x), hp(SNARE(), 2600)[:sec(.09)], .20 * g / max(1, k / 6) ** .5, p)
def keys(a, n, per, g=1.0):
    for i in range(n): m = sec(.03); t = np.arange(m) / SR; s.put("fx", at(a + i * per), (bp(noise(m), 1800, 9000) * np.exp(-t / .0035)[:, None] * .9 + st(np.sin(2 * np.pi * (1760 + 150 * (i % 4)) * t) * np.exp(-t / .006) * .35)), .30 * g, -.25)
def coin(x, i=0, g=1.0): t = np.arange(sec(.3)) / SR; s.put("lead", at(x), st(sum(np.sin(2 * np.pi * hz((84, 87, 92)[i % 3]) * k * t) * np.exp(-t / d) * w for k, d, w in ((1, .07, .5), (2, .05, .25), (3.01, .03, .15)))), .13 * g, .5)
def tick(x, g=1.0, n=96): t = np.arange(sec(.05)) / SR; s.put("fx", at(x), st(np.sin(2 * np.pi * hz(n) * t) * np.exp(-t / .010)) * .5 + bp(noise(sec(.05)), 2500, 11000) * np.exp(-t / .004)[:, None] * .5, .3 * g)
def halt(x, g=1.0):
    """Everything stops: what was playing runs down like a tape, and there's one low hit."""
    n = sec(.34); a = at(x); 
    for k in s.NAMES:
        y = s.b[k]; src = y[a:a + n].copy(); r = np.linspace(1, .05, len(src)) ** 1.3; pos = np.cumsum(r); y[a:a + n] = np.column_stack([np.interp(pos, np.arange(len(src)), src[:, c]) for c in (0, 1)]) * np.linspace(1, 0, len(src))[:, None]; y[a + n:] = 0
    z = supersaw(hz(29), sec(.7), 5, 14) + supersaw(hz(30), sec(.7), 5, 14) * .9; t = np.arange(len(z)) / SR; s.put("brass", a, sat(sweep(z, 900 * np.exp(-t / .3) + 120, 1.0) * 1.6, 2.2) * np.exp(-t / .22)[:, None], .7 * g); s.put("fx", a, CINE()[:sec(1.6)] * np.linspace(1, 0, sec(1.6))[:, None], 1.0 * g)
def beat(a, ch, k, what, up=0, g=1.0, part=16):
    """One bar, and which of them are playing it. Letters: l low strings, h high strings, p the pulse, k the big drums, b the break, r the bass with teeth, u its floor, s the brass, t the tune, w the wall, c the choir, o the strings held, m a heart, i hats."""
    if "l" in what: strokes(s, a, ch, up, g, "low", part, k)
    if "h" in what: strokes(s, a, ch, up, g, "high", part, k + 9)
    if "p" in what: pulse(s, a, ch, up, g)
    if "k" in what: skins(s, a, k, g)
    if "b" in what: two_step(s, a, k, g)
    if "r" in what: reese(s, a, ch, up, g, k)
    if "u" in what: subs(s, a, ch, up, g)
    if "s" in what: stabs(s, a, ch, up, g)
    if "t" in what: tune(s, a, k, up, g)
    if "w" in what: wall(s, a, ch, up, g)
    if "c" in what: sing(s, a, ch, 1, up, g)
    if "o" in what: hold(s, a, ch, 1, up, g)
    if "m" in what: s.put("skins", a, BOOM(-2, .5), .7 * g); s.put("skins", a + 3 * S16, BOOM(-2, .4), .34 * g)
    if "i" in what: [s.put("drums", a + i * S16, HAT(i % 3), .30 * g * (.62, .22, .42, .28)[i % 4], .28 if i % 2 else -.18) for i in range(16)]
def final(a, up=0, g=1.0, secs=3.4):
    """The last chord, and it's a bright one."""
    n = sec(secs + .6); h = np.arange(n) / SR; e = np.minimum(1, h / .010) * (.42 + .58 * np.exp(-h / .8)) * np.where(h > secs - 1.4, np.maximum(0, (secs + .6 - h) / 2.0) ** 1.6, 1); A = bank("aahs", 0, 52, range(41, 90), 6.5, 122); H = bank("horn7", 0, 60, range(38, 80), 6.5, 124); T = bank("tpt7", 0, 56, range(58, 92), 6.5, 120); S = bank("str7", 0, 48, range(41, 90), 6.5, 122); B = bank("tbn7", 0, 57, range(36, 72), 6.5, 124)
    for i, m in enumerate((41, 48, 53, 57, 60, 65, 69, 72, 77, 81, 84)):
        m += up; p = (-.6, .5, -.3, .3, 0, .6, -.5, .2, -.2, .4, -.4)[i]; w = e[:, None]
        if 41 <= m < 90: s.put("choir", a, fit(A[m][sec(.08):], n) * w, 2.0 * g, p); s.put("high", a, fit(S[m][sec(.10):], n) * w, 2.6 * g, -p)
        if 38 <= m < 80: s.put("brass", a, fit(H[m][sec(.09):], n) * w, .95 * g, p)
        if m >= 65: s.put("brass", a, fit(T[m][sec(.012):], n) * w, .40 * g, -p)
        if m < 60: s.put("brass", a, fit(B[m][sec(.045):], n) * w, 1.1 * g, -p)
        s.put("synth", a, supersaw(hz(m), n, 5, 13) * (np.exp(-h / .9))[:, None], .16 * g)
    s.put("sub", a, st(sine(hz(29 + up), n)) * (np.minimum(1, h / .004) * np.exp(-h / 1.3))[:, None], .62 * g); cine(s, a, g); crash(s, a, 1.5 * g); s.put("kick", a, KICK()); s.put("skins", a, BOOM(-3, 1.4), 1.1 * g); s.hits.append((a, .9))
LET = P["score"]   # [bar's sixteenth, chord, bar of the tune, who plays, semitones up, how loud, sixteenths of it]
stops = P.get("stops", [])
def play(upto=None, frm=-1e9):
    for q in LET:
        x, ch, k, what, up, g, part = (q + [0, 1.0, 16][len(q) - 4:])[:7] if len(q) < 7 else q
        if frm <= x < (upto if upto is not None else 1e9): beat(at(x), ch, k, what, up, g, part)
cuts = sorted(stops); prev = -1e9
for c in cuts: play(c, prev); halt(c); prev = c   # what is stopped is only what came before
play(None, prev)
for a, z, *o in P.get("whoosh", []): whoosh(a, z, *o)
for a, n, per, *o in P.get("keys", []): keys(a, n, per, *o)
for h in P.get("lands", []): g, up = h.get("g", 1.0), h.get("up", 0); [land(x, i, len(h["at"]), g, up) for i, x in enumerate(h["at"])]
for x in P.get("cine", []): x, g = x if isinstance(x, list) else (x, 1.0); cine(s, at(x), g); s.put("kick", at(x), KICK()); s.hits.append((at(x), .8))
for x in P.get("crash", []): x, g = x if isinstance(x, list) else (x, 1.0); crash(s, at(x), g)
for x, n, d, g, *u in P.get("braam", []): braam(s, at(x), n, d, g, *u)
for x, b, *g in P.get("riser", []): riser(s, at(x), b, *(g or [1.0]))
for x, b, *g in P.get("roll", []): roll(s, at(x), b, *(g or [1.0]))
for x, d, *g in P.get("swell", []): swell(s, at(x), d, *(g or [1.0]))
for x in P.get("drop", []): drop(s, at(x)); fall(s, at(x))
for x, i in P.get("coins", []): coin(x, i)
for x, *g in P.get("ticks", []): tick(x, *(g or [1.0]))
for x, *g in P.get("snap", []): s.put("drums", at(x), SNARE(), .7 * (g or [1.0])[0]); s.put("skins", at(x), BOOM(2, .16), .5 * (g or [1.0])[0])
for x in P.get("boom", []): x, g = x if isinstance(x, list) else (x, 1.0); s.put("skins", at(x), BOOM(-3, 1.0), .9 * g)
if "final" in P: final(at(P["final"][0]), *P["final"][1:])
for a, z in P.get("silence", []):   # nothing at all, so the next thing is heard
    for k in s.NAMES: y = s.b[k]; i, j, f = at(a), at(z), sec(.02); y[i:i + f] *= np.linspace(1, 0, f)[:, None]; y[i + f:j] = 0
MIX = {"kick": .80, "drums": 1.0, "skins": .74, "sub": .42, "reese": .58, "low": .80, "high": .58, "brass": .62, "choir": .34, "lead": 1.30, "synth": 1.0, "fx": .52, **P.get("mix", {})}
o = desk(s, None, MIX, 1.0); m = sum(o.values()); n = at(END); m = m[:n]; m[-sec(.5):] *= np.linspace(1, 0, sec(.5))[:, None] ** 1.5
for a, z in P.get("silence", []): i, j = at(a), at(z); f = sec(.05); m[i:i + f] *= np.linspace(1, .12, f)[:, None]; m[i + f:j] *= .12; m[j - 60:j] *= np.linspace(1, 0, 60)[:, None]
x = master(m, P.get("lufs", -10.0)); import wave
with wave.open(OUT, "wb") as f: f.setnchannels(2); f.setsampwidth(3); f.setframerate(SR); q = (np.clip(x, -1, 1) * 8388607).astype("<i4"); f.writeframes(q.reshape(-1, 1).view(np.uint8).reshape(-1, 4)[:, :3].tobytes())
if os.environ.get("HEAR"):
    from tl import look
    for k, v in o.items(): look(v[:n], k)
    look(x, "master"); np.save(os.environ["HEAR"], x)
print(OUT, round(len(x) / SR, 3), "s", round(loud(x), 1), "LUFS, peak", round(20 * np.log10(np.abs(x).max()), 1), "dB")
