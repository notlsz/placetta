"""The product film, planned: what happens at which sixteenth, on the screen and in the music: python3 scripts/ask-film/plan.py scripts/ask-film/plan.json."""
import json, sys
every = lambda a, n, d: [round(a + i * d, 3) for i in range(n)]; L = 336; F = L + 128; S = []
S += [[16, "i", 0, "lo", 0, .40]]                                                             # a line types itself
S += [[32, "i", 0, "lhksuo", 0, .74], [48, "VI", 1, "lhksuo", 0, .74]]                         # nine lights in London
S += [[64, "III", 2, "lio", 0, .40], [80, "VII", 3, "lhkpio", 0, .66]]                         # a wedding
S += [[96, "i", 4, "lpio", 0, .44], [112, "VI", 5, "lhkpsu", 0, .74]]                           # a rocket
S += [[128, "iv", 6, "lpi", 0, .42]]                                                          # a drone: no
S += [[160, "VI", 1, "lpio", 0, .50], [176, "VII", 7, "lhkpo", 0, .72]]                        # a coffee shop, asked in Chinese
S += [[192 + 16 * i, c, i, "hbrustw", 0, 1.0] for i, c in enumerate(("i", "VI", "III", "VII"))]   # twelve cities
S += [[256, "i", 0, "hio", 0, .40], [272, "VI", 1, "lhpio", 0, .50], [288, "iv", 2, "lhpiok", 0, .58], [304, "VII", 3, "lpio", 0, .42]]   # the forms
S += [[L + 16 * i, c, k, "hkbrustwc", 2, 1.04] for i, (c, k) in enumerate((("i", 0), ("VI", 1), ("III", 2), ("VII", 3), ("i", 4), ("VI", 5), ("VI", 5), ("VII", 7)))]   # yes, and the world
hits = {"london": [32, 35, 38, 40, 43, 46, 48, 51, 54], "vegas": [80], "rocket": [112, 115, 118], "zh": every(176, 12, 1)}
race = [(192, 8, .5), (200, 10, .45), (208, 10, .45), (216, 8, .5), (224, 7, .3), (228, 6, .3), (232, 5, .3), (236, 10, .22), (240, 7, .3), (244, 6, .3), (248, 12, .2), (252, 22, .13)]
bolts = [L + 32, L + 48, L + 64, L + 72, L + 80, L + 84, L + 88]
P = {"fps": 60, "bpm": 180, "s16": 1 / 12, "from": 16, "end": F + 44, "sky": L, "line": L + 100, "logo": F, "score": S, "stops": [144], "silence": [[333, 336]],
     "braam": [[16, 29, .6, .55], [32, 29, 1.0, .8], [L, 29, 1.2, 1.0, 2]], "cine": [[80, 1.0], [112, .8], [115, .7], [118, .9], [192, 1.1], [304, .8], [L, 1.2], *[[b, .55] for b in bolts], [L + 64, .8]], "crash": [32, 80, 118, 192, [224, .8], [L, 1.3], [L + 64, 1], [L + 96, .8]],
     "drop": [192, L], "riser": [[32, .8, .45], [80, .5, .4], [112, .6, .5], [192, 1.5, 1.1], [L - 2, 1.4, 1.2], [F, 1.0, .9]], "roll": [[192, 1.0, 1.0], [304, .5, .8], [L - 2, .75, .8], [F, .5, .7]], "swell": [[32, .7, .8], [80, .5, .8], [160, .3, .8], [192, 1.0], [256, .5, .5], [L, .9, 1.2], [F, 1.0]],
     "lands": [{"at": hits["london"]}, {"at": hits["vegas"], "g": 1.5}, {"at": hits["rocket"], "g": 1.4}, {"at": hits["zh"], "g": 1.2}, *[{"at": every(a + .2, n, d), "g": .75} for a, n, d in race]], "coins": [[37, 0], [86, 1], [118.5, 2], [183, 0], [184.5, 1]],
     "keys": [[17, 24, .38], [64, 24, .46], [96, 35, .34], [128, 23, .46], [160.6, 8, 1.2]], "whoosh": [[17, 32, .7], [64, 80, -.8], [96, 112, .7], [128, 144, -.7], [160, 176, -.3], [L + 6, L + 18, .5], [F - 20, F - 4, -.9]],
     "ticks": [*[[round(262 + i * .5, 2), .8] for i in range(12)], *[[round(288 + i * .5, 2), .8] for i in range(11)], [260, 1.4], [320, 1.6]], "snap": [*[[272 + 2 * i, .34] for i in range(8)], *[[296 + i, .26 + .03 * i] for i in range(8)], [304, 1.0]], "boom": [[320, .8], [328, .7], [157, .4], [158.5, .5]], "final": [F, 2, 1.0, 3.4], "lufs": -10.5}
json.dump(P, open(sys.argv[1], "w"), separators=(",", ":")); print("ends at", (P["end"] - P["from"]) / 12, "s")
