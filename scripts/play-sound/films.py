"""python3 scripts/play-sound/films.py <plan.json> <out.wav>: a film's music, and every sound in it, on the picture's own grid. The plan says what happens on the
   screen and when; `music` in it is what plays then: [who, when, how...], each a name in score.py or below."""
import json; import score; from score import *
T0 = 0
def bells(s, u, at, g=1.0, notes=(62, 65, 69, 72, 74, 77, 81, 84, 86, 89), drum=.30, first=0):
    """Lights coming down: a note each, and the ground under it."""
    for i, x in enumerate(at):
        n = notes[(first + i) % len(notes)] if len(at) <= len(notes) else notes[min(len(notes) - 1, round(i * (len(notes) - 1) / (len(at) - 1)))]; k = 1 / max(1, len(at) / 9) ** .4; s.put("keys", x - T0, bell(n, 2.8, .72), 1.0 * g * k, .5 * np.sin(i * 2.4)); drum and s.put("drums", x - T0, war("mid", i), drum * g * k, .35 * np.sin(i * 2.4))
def taps(s, u, n, per, g=1.0):
    """Somebody types."""
    for i in range(n): r = np.random.default_rng(i); m = sec(.05); t = np.arange(m) / SR; s.put("clock", u + i * per, bp(r.standard_normal((m, 2)), 1500 + 300 * (i % 3), 6500) * np.exp(-t / .0045)[:, None] + st(np.sin(2 * np.pi * (330 + 40 * (i % 4)) * t) * np.exp(-t / .010)) * .5, .30 * g * (.8 + .2 * (i % 2)), -.2)
def neon(s, u, secs=.09, g=.5):
    """A sign that isn't sure yet."""
    n = sec(secs); t = np.arange(n) / SR; y = np.sign(np.sin(2 * np.pi * 120 * t)) * (.6 + .4 * np.sin(2 * np.pi * 60 * t)); y = bp(y + np.random.default_rng(int(u * 9)).standard_normal(n) * .3, 900, 5200, 1); s.put("clock", u, fade(y / np.abs(y).max(), .001, .01), g, -.1)
def pad_(s, u, what="small", g=.4, key=38): s.put("drums", u, war(what, int(u * 3), key), g)
def cut(s, u, keep=()):
    """Everything stops. What was playing before is gone; only the room answers."""
    a = int(round(u * U)); f = sec(.035)
    for k in BUS:
        if k not in keep: y = s.b[k]; y[a:a + f] *= np.linspace(1, 0, f)[:, None]; y[a + f:] = 0
def last(s, u, units=26, up=0, g=1.0):
    """The last chord, and it's a bright one: the whole orchestra, the organ with everything out, and then only the church."""
    T = sec_(units); n = int(units)
    for m, p in ((62, -.5), (69, .5), (74, -.4), (78, .3), (81, .1), (86, -.2)): I = who("violins"); s.put("long", u, I.play(m + up, T, [(0, .95), (T, .7)], 1.6, shift=m % 2, late=.05), .62 * g, p, .05)
    for I, m, w in ((who("violas"), 66, 1), (who("violas"), 69, 1), (who("celli"), 50, 1.1), (who("celli"), 57, 1), (who("basses"), 38, 1.2)): s.put("long", u, I.play(m + up, T, [(0, .95), (T, .7)], 1.6, late=.04), .9 * w * g, 0, .05)
    for I, m, w, p in ((who("bones"), 50, 1, -.3), (who("bones"), 57, .9, .3), (who("horns"), 62, 1, -.4), (who("horns"), 66, .9, .4), (who("horns"), 69, .8, 0), (who("tuba"), 38, 1, 0), (who("trumpets"), 74, .5, .2), (who("trumpets"), 81, .4, -.2)): s.put("brass", u, I.play(m + up, T * .8, [(0, .97), (T * .3, .9), (T * .8, .5)], .9, late=.03), .85 * w * g, p, .035)
    for m in (50, 57, 62, 66, 69, 74, 78, 81): s.put("organ", u, organ(m + up, T, "full", .5), .72 * g)
    s.put("organ", u, organ(38 + up, T, "pedal", .5), 1.5 * g); O = made_("aahs", lambda: bank("aahs", 0, 52, range(41, 90), 6.5, 122)); q = sec(T + 1.6); t = np.arange(q) / SR; e = np.minimum(1, t / .08) * np.where(t > T, np.maximum(0, 1 - (t - T) / 1.6) ** 1.6, 1)
    for m, p in ((50, 0), (57, -.4), (62, .4), (66, -.6), (69, .6), (74, 0), (78, .2)): s.put("choir", u, fit(O[m + up][sec(.1):], q) * e[:, None], 1.0 * g, p)
    braam(s, u, 38 + up, units * .7, .85 * g); hit(s, u, 1.1 * g); s.put("fx", u, crash(1, 1), .9 * g)
if __name__ == "__main__":
    P = json.load(open(sys.argv[1])); OUT = sys.argv[2]; T0 = P["from"]; END = P["end"]; s = Song(END - T0); here = globals()
    ROOT = {"Dm": 38, "Bb": 34, "F": 41, "C": 36, "Gm": 43, "F/A": 45, "A": 45, "D": 38}; chords = sorted((q[1], ROOT[q[2]]) for q in P["music"] if q[0] in ("ost", "hold", "church") and q[2] in ROOT)
    for q in P["music"]:
        name, u, *a = q; kw = a.pop() if a and isinstance(a[-1], dict) else {}
        if name in ("hit", "pad_"): kw["key"] = next((k for x, k in reversed(chords) if x <= u + .01), 38)   # every drum in the chord it falls in
        if name == "bells": bells(s, 0, u, *a, **kw); continue
        f = here.get(name) or getattr(score, name); f(s, u - T0, *a, **kw)
    n = int((END - T0) * U); o = desk(s, None, P.get("mix"))
    for a, z in P.get("silence", []):   # nothing at all, so that what comes next is heard
        for k in o: i, j = int((a - T0) * U), int((z - T0) * U); f = sec(.05); y = o[k]; y[i:i + f] *= np.linspace(1, .05, f)[:, None]; y[i + f:j] *= .05 * np.linspace(1, 0, j - i - f)[:, None]
    m = sum(o.values())[:n]; m[-sec(.6):] *= np.linspace(1, 0, sec(.6))[:, None] ** 1.5; x = master(m, P.get("lufs", -12.0)); write(OUT, x)
    if os.environ.get("HEAR"):
        for k, v in o.items(): look(v[:n], k)
        look(x, "master"); h = sec(1 / 3); r = [20 * np.log10(np.sqrt((x[i:i + 4 * h] ** 2).mean()) + 1e-9) for i in range(0, len(x) - 4 * h, 4 * h)]; print("every bar:", " ".join(f"{int(T0 + 16 * i)}:{v:.0f}" for i, v in enumerate(r))); np.save(os.environ["HEAR"], x)
    print(OUT, round(len(x) / SR, 3), "s", round(loud(x), 1), "LUFS, peak", round(20 * np.log10(np.abs(x).max()), 1), "dB")
