"""The product film, planned: what is on the screen at which twelfth of a second, and what plays: python3 scripts/ask-film/plan.py scripts/ask-film/plan.json.
   Two bars and a half of a city, nothing at all for an instant, and then everybody: the silence before a hit is what makes it one."""
import json, sys
M = []; a = lambda *q: M.append(list(q)); bars = lambda u, l: [(u + 16 * i, c) for i, c in enumerate(l)]   # who, when, and how: each name is in play-sound/score.py or films.py
L = 336; F = L + 128
# somebody types; a clock; nine lights in London
a("clock", 16, 128, .9); a("church", 16, "Dm", 18, "soft", 0, .55); a("hold", 16, "Dm", 16, .05, .30, "wb"); a("floor_", 16, 26, 16, .45); a("taps", 17, 24, .38, .8); a("rise", 32, 8, .35, False)
a("ost", 32, "Dm", .55); a("ost", 48, "Bb", .62); a("hold", 32, "Dm", 16, .25, .35, "lwb"); a("hold", 48, "Bb", 16, .35, .6, "vlwb"); a("floor_", 32, 26, 16, .7, [0, 6, 12]); a("floor_", 48, 34, 16, .7, [0, 6, 12]); a("hit", 32, .75); a("bells", [32, 35, 38, 40, 43, 46, 48, 51, 54], 1.0); a("pad_", 48, "big", .55); a("brass", 48, "Bb", 15.5, .05, .72)
# one, in Las Vegas
a("taps", 64, 24, .46, .8); a("ost", 64, "C", .56); a("church", 64, "C", 16, "soft", 0, .8); a("hold", 64, "C", 16, .26, .50, "lwb"); a("floor_", 64, 24+12, 16, .6, [0, 6, 12]); a("clock", 64, 16, .9); a("rise", 80, 8, .4, False)
a("hit", 80, .8); a("bells", [80], 1.5, [81]); a("hold", 80, "F", 16, .55, .35, "vlwb"); a("church", 80, "F", 16, "sing", 0, .55); a("sing", 80, "F", 14, .45); a("tune", 80, 4, .5, 0, .9, "p"); a("floor_", 80, 29, 16, .8)
# a rocket: three
a("taps", 96, 35, .34, .8); a("ost", 96, "Dm", .66, True, True); a("drums", 96, "heart", .7); a("drums", 104, "heart", .8); a("brass", 96, "Dm", 15.6, .05, .85); a("hold", 96, "Dm", 16, .3, .6, "lwb"); a("floor_", 96, 26, 16, .8, [0, 6, 12]); a("rise", 112, 12, .6)
a("ost", 112, "Bb", .8, True, True); a("hit", 112, .9); a("pad_", 115, "big", .75); a("hit", 118, 1.0); a("bells", [112, 115, 118], 1.4, [74, 81, 86], 0); a("hold", 112, "Bb", 16, .7, .8); a("sing", 112, "Bb", 16, .6); a("church", 112, "Bb", 16, "sing", 0, .6); a("floor_", 112, 34, 16, .9, [0, 3, 6, 12]); a("pad_", 124, "big", .6)
# a drone in a park: no
a("taps", 128, 23, .46, .8); a("ost", 128, "C", .85, True, True); a("drums", 128, "lean", .55, 36); a("brass", 128, "C", 15.8, .1, .9); a("hold", 128, "C", 16, .6, .85); a("rise", 144, 12, .7); a("floor_", 128, 36, 16, .9, [0, 6, 12])
a("cut", 144); a("braam", 144, 38, 9, .8, True); a("clock", 156, 4, .8, 4)
# a coffee shop, asked in Chinese: twelve
a("clock", 160, 30, .9); a("taps", 160.6, 8, 1.2, .9); a("ost", 160, "Dm", .62); a("hold", 160, "Dm", 16, .24, .50, "lwb"); a("church", 160, "Dm", 16, "soft", 0, .7); a("floor_", 160, 26, 16, .6, [0, 6, 12])
a("ost", 176, "C", .8, True, True, 7); a("bells", list(range(176, 188)), 1.25); a("hold", 176, "C", 14, .45, .9); a("brass", 176, "C", 14.4, .08, .95); a("rise", 192, 16, .9); a("drums", 176, "heart", .8, 36)
# twelve cities
for i, (u, c) in enumerate(bars(192, ["Dm", "Bb", "F", "C"])):
    a("ost", u, c, 1.0, True, True); a("hold", u, c, 16, .75, .85, "lwb", 0, .8); a("church", u, c, 16, "full", 0, .5); a("floor_", u, {"Dm":26, "Bb":34, "F":29, "C":36}[c], 16, 1.0, [0, 6, 12]); a("tune", u, [0, 2, 4, 6][i], .92, 0, 1.0, "hvc", {"slow":1}); a("sing", u, c, 16, .7); a("brass", u, c, 16, .62, .80, 0, .55, .2, False); [a("stab", u+x, c, 2.6 if x else 3.4, .97, 0, .9) for x in (0, 6, 12)]
for x in (192, 200, 208, 216, 224, 228, 232, 236, 240, 244, 248, 252): a("pad_", x, "big", 1.0 if x%16==0 else .8)
a("drums", 192, "lean", .70, 38); a("drums", 208, "all", .72, 34); a("drums", 224, "all", .78, 41); a("drums", 240, "all", .86, 36); a("hit", 192, 1.0); a("hit", 224, .8); a("hit", 240, .8); a("braam", 192, 38, 12, .9)
# the papers
for i, (u, c) in enumerate(bars(256, ["Dm", "Bb", "F", "C", "C"])): n=16 if i<4 else 13; a("ost", u, c, [.52, .62, .70, .82, .95][i], True, i>=1, 8 if i<4 else 6); a("hold", u, c, n, [.30, .40, .46, .55, .68][i], [.40, .46, .55, .68, .97][i], "lwb" if i<1 else "vlwb"); a("floor_", u, {"Dm":26, "Bb":34, "F":29, "C":36}[c], n, .6+.08*i, [0, 6, 12]); a("church", u, c, n, "soft", 0, .5+.05*i)
a("hit", 256, .6, False); [a("tune", 256+16*i, k, .55, 0, 1.0, "p", {"slow":1}) for i, k in enumerate((0, 2, 4))]; a("clock", 256, 76, .7); a("drums", 272, "far", .7, 34); a("drums", 288, "heart", .8, 41); a("drums", 304, "lean", .6, 36); a("brass", 304, "C", 16, .05, .5); a("brass", 320, "C", 12.6, .3, .97); a("rise", 333, 20, .9); [a("pad_", 272+2*i, "small", .20) for i in range(8)]; [a("pad_", 296+i, "small", .16+.02*i) for i in range(8)]
[a("taps", x, 12, .5, .5) for x in (262, 288)]
a("climb", 256, 77, .8)
# yes
for k, (u, c) in enumerate(bars(L, ["Bb", "C", "Dm", "F/A", "Bb", "C", "Dm", "C"])):
    big=k>=4; a("ost", u, c, 1.0, True, True); a("hold", u, c, 16, .72, .85, "lwb", 0, .8); a("tune", u, k, .95, 0, 1.0, "hvc"+("t" if big else "")); a("church", u, c, 16, "full", 0, .55+.15*big); a("sing", u, c, 16, .85 if big else .7); a("floor_", u, {"Dm":26, "Bb":34, "F/A":33, "C":36}[c], 16, 1.0, [0, 6, 12]); a("drums", u, "all" if big or k%2 else "lean", .95, {"Dm":38, "Bb":34, "F/A":45, "C":36}[c]); a("brass", u, c, 16, .66, .86, 0, .62, .2, False); [a("stab", u+x, c, 2.6, .97, 0, .85) for x in (0, 6, 12)]
[a("hit", x, 1.0 if x==L else .85) for x in (L, L+32, L+64, L+96)]; a("braam", L, 34, 14, .8); [a("pad_", x, "big", .9) for x in (L+32, L+48, L+64, L+72, L+80, L+84, L+88)]; a("drums", F-16, "fill", .9); a("rise", F-2, 14, .8)
a("cut", F-2); a("last", F, 28)
json.dump({"fps": 60, "bpm": 180, "s16": 1 / 12, "from": 16, "end": F + 44, "sky": L, "line": L + 100, "logo": F, "music": M, "silence": [[190.2, 192], [333, 336]], "lufs": -12.3}, open(sys.argv[1], "w"), separators=(",", ":")); print("ends at", (F + 44 - 16) / 12, "s")
