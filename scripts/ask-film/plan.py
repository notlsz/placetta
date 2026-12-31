"""The product film, planned: what is on the screen at which twelfth of a second, and which bars of the track are heard: python3 scripts/ask-film/plan.py scripts/ask-film/plan.json.
   A bar of the track is 32 twelfths and 18 of its sixteenths; film.mjs lands things on those. track.py says what lay, ring and blow are, and why bar 26 matters."""
import json, sys
L = 336; F = L + 128
M = [["lay", 16, 0, 16, 6], ["lay", 32, 16, 96],                                                         # somebody types; nine lights in London; one in Las Vegas; a rocket
     ["lay", 128, 19, 16, 0, .012, .05], ["ring", 144, 19.5, -3], ["blow", 144, "LAST", 1.25, -4, .5],     # a drone in a park: "No.", and everything stops
     ["lay", 160, 15, 30.2, 1.5, .012, .10], ["lay", 192, 26, 64, .5],                                   # a coffee shop, asked in Chinese; twelve cities, on the track's own great entrance
     ["lay", 256, 23, 64, .5], ["lay", 320, 25, 13, 1, .012, .12], ["blow", 320, "FIRST", .6, 4, .3], ["blow", 328, "FIRST", .42, 4, .12],   # the papers; two stamps, and nobody breathes
     ["lay", L, 66, 64], ["lay", L + 64, 78, 64, 0, .012, .05], ["ring", F, 80, -4], ["blow", F, "LAST", 3.66, 2, 1.2]]   # yes, and the world; the name, on the last blow
json.dump({"fps": 60, "s16": 1 / 12, "from": 16, "end": F + 44, "sky": L, "line": L + 100, "logo": F, "music": M, "lufs": -12.0}, open(sys.argv[1], "w"), separators=(",", ":")); print("ends at", (F + 44 - 16) / 12, "s")
