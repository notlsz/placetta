"""python3 scripts/play-sound/films.py <plan.json> <out.wav>: a film's music. The plan's `music` says which bars of the track are heard when: lay, ring and blow, in track.py."""
import json, sys; import track; from track import *
P = json.load(open(sys.argv[1])); T0, END = P["from"], P["end"]; o = np.zeros(((END - T0) * U, 2))
for name, u, *a in P["music"]: kw = a.pop() if a and isinstance(a[-1], dict) else {}; getattr(track, name)(o, u - T0, *[getattr(track, x) if isinstance(x, str) else x for x in a], **kw)
o[-sec(.5):] *= np.linspace(1, 0, sec(.5))[:, None] ** 1.5; x = limit(o * db(P["lufs"] - loud(o)), -1.2); write(sys.argv[2], x)
if os.environ.get("HEAR"): np.save(os.environ["HEAR"], x); look(x, "film")
print(sys.argv[2], round(len(x) / SR, 3), "s", round(loud(x), 1), "LUFS, peak", round(20 * np.log10(np.abs(x).max()), 1), "dB")
