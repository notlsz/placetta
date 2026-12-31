"""The story film, planned: which second of each scene is on the screen at which twelfth of a second, and what plays: python3 demo/film/plan.py demo/film/plan.json."""
import json, sys
M = []; a = lambda *q: M.append(list(q)); bars = lambda u, l: [(u + 16 * i, c) for i, c in enumerate(l)]   # who, when, and how: each name is in play-sound/score.py or films.py
L = 192; W = 336; F = 400; R = {"Dm": 26, "Bb": 34, "F": 29, "C": 36, "Gm": 31}; K = {"Dm": 38, "Bb": 34, "F": 41, "C": 36, "Gm": 43}
SC = [["dark", [[1.15, 0], [1.75, 8], [3.75, 20], [5.75, 32], [6.9, 44], [8.25, 48], [9.95, 64]]], ["ask", [[.35, 64], [.767, 67], [1.4, 71], [1.633, 73], [2.267, 78], [2.5, 79], [2.934, 82], [4.1, 88]]], ["find", [[.45, 88], [.55, 89], [1.39, 101], [2.1, 112]]],
      ["fill", [[.05, 112], [.3, 113], [1.0, 121], [1.91, 128], [2.5, 130], [3.62, 139], [5.0, 160]]], ["yes", [[.1, 160], [.95, 164.5], [2.85, 179.4], [2.93, 180], [3.75, 192]]],
      ["light", [[1.129, 192], [2.088, 196], [2.989, 200], [3.837, 204], [4.633, 208], [5.382, 212], [6.085, 216], [6.747, 220], [7.368, 224], [7.953, 228], [8.513, 232], [9.073, 236], [10.423, 240], [12.55, 256]]],
      ["open", [[.35, 256], [4.4, 278], [6.35, 285], [6.87, 288], [8.75, 304]]], ["many", [[.1, 304], [.95, 308], [3.6, 316], [6.74, 328], [7.25, 330], [8.3, 336]]], ["world", [[.15, 336], [2.9, 352], [7.6, 372]]], ["end", [[.1, 372], [.95, 375], [2.45, 394], [3.75, 400]]]]
# a dark shop, a clock, and what is wrong with it
a("clock", 0, 160, .9); a("pad_", 0, "big", .5); a("church", 0, "Dm", 30, "soft", 0, .5); a("hold", 0, "Dm", 31, .05, .30, "wb"); a("floor_", 0, 26, 32, .5); [a("drums", u, "far", g, 38) for u, g in ((8, .55), (20, .62), (32, .8))]
for i, (u, c) in enumerate(bars(16, ["Dm", "Bb", "Gm"])): a("ost", u, c, [.42, .52, .62][i])
a("hold", 32, "Bb", 16, .22, .38, "lwb"); a("hold", 48, "Gm", 14, .34, .62, "vlwb"); a("church", 32, "Bb", 16, "soft", 0, .5); a("church", 48, "Gm", 15, "soft", 0, .6); a("floor_", 32, 34, 16, .6, [0, 6, 12]); a("floor_", 48, 31, 15, .7, [0, 6, 12]); a("rise", 64, 10, .45)
# one line is typed; thirteen are found
a("hit", 64, .7, False); a("taps", 67, 11, .37, .8); a("taps", 73, 11, .46, .8); a("taps", 79, 8, .38, .8)
a("ost", 64, "Dm", .62); a("ost", 80, "Bb", .72, True, True); a("hold", 64, "Dm", 16, .2, .35, "lwb"); a("hold", 80, "Bb", 16, .35, .5, "vlwb"); a("church", 64, "Dm", 16, "soft", 0, .6); a("floor_", 64, 26, 16, .7, [0, 6, 12]); a("floor_", 80, 34, 16, .8, [0, 6, 12]); a("pad_", 80, "big", .5)
a("bells", list(range(89, 102)), 1.0); a("brass", 80, "Bb", 15.6, .05, .55); a("ost", 96, "F", .76, True, True); a("hold", 96, "F", 16, .5, .72, "vlwb"); a("drums", 96, "heart", .8, 41); a("drums", 104, "heart", .9, 41); a("brass", 96, "F", 15.8, .05, .85); a("floor_", 96, 29, 16, .9, [0, 6, 12]); a("rise", 112, 10, .7); a("sing", 96, "F", 16, .45)
# the forms
for i, (u, c) in enumerate(bars(112, ["Dm", "Bb", "C"])): a("ost", u, c, [.66, .8, 1.0][i], True, True); a("hold", u, c, 16, [.35, .5, .7][i], [.5, .7, .95][i], "lwb" if i==0 else "vlwb"); a("drums", u, ["heart", "lean", "lean"][i], [.8, .55, .8][i], K[c]); a("floor_", u, R[c], 16, .8+.1*i, [0, 6, 12]); a("church", u, c, 16, "soft" if i<2 else "sing", 0, .6)
a("hit", 112, .7, False); [a("tune", 112+16*i, k, .55, 0, 1.0, "p", {"slow":1}) for i, k in enumerate((0, 2, 6))]; a("taps", 113.3, 10, .7, .6); a("brass", 128, "Bb", 15.6, .05, .7); a("brass", 144, "C", 15.8, .15, .98); a("rise", 160, 14, .9); a("bells", [139, 140, 141], .9, [74, 77, 81], 0); [a("pad_", 121+i, "small", .22) for i in range(7)]
a("climb", 112, 48, .8)
# nothing, until you say yes
a("cut", 160); a("clock", 160, 20, 1.0); a("pad_", 160, "big", .6); a("hold", 160, "Gm", 16, .20, .34, "lwb"); a("church", 160, "Gm", 16, "soft", 0, .75); a("floor_", 160, 31, 16, .6); a("tune", 160, 2, .38, 0, .8, "p"); a("hold", 176, "C", 13.4, .15, .95, "vlwb"); a("floor_", 176, 36, 13.4, .7)
a("pad_", 180, "big", .7); a("ost", 180, "C", .9, True, True, 4); a("brass", 180, "C", 9.4, .05, .95); a("rise", 189.5, 9, 1.0); a("drums", 176, "fill", 0.0)
# a light on every beat
for i, (u, c) in enumerate(bars(L, ["Dm", "Bb", "F", "C"])):
    a("ost", u, c, 1.0, True, True); a("hold", u, c, 16, .75, .85, "lwb", 0, .8); a("church", u, c, 16, "full", 0, .5+.04*i); a("floor_", u, R[c], 16, 1.0, [0, 6, 12]); a("tune", u, [0, 2, 4, 6][i], .92, 0, 1.0, "hvc", {"slow":1}); a("sing", u, c, 16, .7+.05*i); a("brass", u, c, 16, .62, .82, 0, .55, .2, False); [a("stab", u+x, c, 2.6 if x else 3.4, .97, 0, .9) for x in (0, 6, 12)]; a("drums", u, "lean" if i==0 else "all", [.72, .76, .82, .95][i], K[c])
a("bells", list(range(L, 240, 4)), .8, [62, 65, 69, 72, 74, 77, 81, 84, 86, 89, 93, 96], .55); a("hit", L, 1.0); a("braam", L, 38, 12, .9); a("hit", 240, 1.0); a("braam", 240, 36, 9, .6); a("bells", [240, 240.4, 240.8, 241.2, 241.6, 242], .8, [72, 76, 79, 84, 88, 91], 0)
# out of the door
a("cut", 256, ["keys"]); a("pad_", 256, "big", .6); a("ost", 256, "Dm", .56); a("hold", 256, "Dm", 16, .32, .45, "lwb"); a("church", 256, "Dm", 16, "soft", 0, .6); a("tune", 256, 0, .5, 0, 1.0, "p", {"slow":1}); a("floor_", 256, 26, 16, .6, [0, 6, 12])
a("ost", 272, "Bb", .58); a("hold", 272, "Bb", 16, .35, .7, "vlwb"); a("church", 272, "Bb", 16, "soft", 0, .7); a("tune", 272, 2, .55, 0, 1.0, "p", {"slow":1}); a("floor_", 272, 34, 16, .7, [0, 6, 12]); a("rise", 288, 8, .7, False); a("drums", 272, "heart", .7, 34); a("brass", 272, "Bb", 15.6, .03, .6); [a("neon", u, d, .5) for u, d in ((285, .08), (285.5, .05), (286.3, .10))]
a("hit", 288, 1.0); a("ost", 288, "F", .85, True, True); a("hold", 288, "F", 16, .7, .7, "vlwb"); a("tune", 288, 4, .8, 0, .9, "hv", {"slow":1}); a("sing", 288, "F", 16, .6); a("church", 288, "F", 16, "sing", 0, .6); a("drums", 288, "lean", .6, 41); a("floor_", 288, 29, 16, .9, [0, 6, 12]); a("bells", [288], 1.2, [81], 0)
# one shop from very far up; then every other
a("ost", 304, "C", .62, True, True); a("hold", 304, "C", 16, .35, .6, "vlwb"); a("church", 304, "C", 16, "soft", 0, .7); a("drums", 304, "heart", .8, 36); a("drums", 312, "heart", .9, 36); a("floor_", 304, 36, 16, .8, [0, 6, 12]); a("brass", 304, "C", 15.8, .04, .6); a("bells", [316, 319, 322, 324, 326, 328, 329, 330, 331], .8, [67, 72, 76, 79, 84, 79, 84, 88, 91], 0)
a("ost", 320, "A", .95, True, True, 6); a("hold", 320, "A", 12.6, .6, .97, "vlwb"); a("brass", 320, "A", 12.6, .25, .98); a("drums", 320, "lean", .7, 45); a("sing", 320, "A", 12.6, .7); a("church", 320, "A", 12.6, "sing", 0, .7); a("floor_", 320, 33, 12.6, 1.0, [0, 6, 12]); a("rise", 333, 20, 1.0)
a("climb", 304, 29, .8)
# the world
for k, (u, c) in enumerate(bars(W, ["Bb", "C", "Dm", "C"])):
    a("ost", u, c, 1.0, True, True, 8 if k<3 else 7); a("hold", u, c, 16 if k<3 else 14, .75, .88, "lwb", 0, .85); a("tune", u, k+4, .97, 0, 1.05, "hvct"); a("church", u, c, 16 if k<3 else 14, "full", 0, .68); a("sing", u, c, 16 if k<3 else 14, .85); a("floor_", u, R[c], 16 if k<3 else 14, 1.0, [0, 6, 12]); a("drums", u, "all", .95, K[c]); a("brass", u, c, 16 if k<3 else 14, .7, .88, 0, .62, .2, False); [a("stab", u+x, c, 2.6, .97, 0, .85) for x in ((0, 6, 12) if k<3 else (0, 6))]
a("hit", W, 1.1); a("braam", W, 34, 14, .9); a("hit", W+32, 1.0); a("pad_", W+16, "big", .9); a("pad_", W+48, "big", .9); a("drums", F-18, "fill", .9); a("rise", F-2, 14, .8); a("bells", list(range(340, 352)), .45, [70, 74, 77, 82, 86, 89, 82, 86, 89, 94, 89, 86], 0)
a("cut", F-2); a("last", F, 28)
json.dump({"fps": 60, "bpm": 180, "s16": 1 / 12, "from": 0, "end": F + 44, "scenes": SC, "logo": F, "music": M, "silence": [[189.5, 192], [333, 336]], "lufs": -12.3}, open(sys.argv[1], "w"), separators=(",", ":")); print("ends at", (F + 44) / 12, "s")
