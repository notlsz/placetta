"""The story film, planned: which second of each scene is on the screen at which twelfth of a second, and which bars of the track are heard: python3 demo/film/plan.py demo/film/plan.json.
   A bar of the track is 32 twelfths and 18 of its sixteenths; the twelve lights come on on those, faster and faster. scripts/play-sound/track.py says what lay, ring and blow are."""
import json, sys
L = 192; W = 336; F = 400
SC = [["dark", [[1.15, 0], [1.75, 8], [3.75, 20], [5.75, 32], [6.9, 44], [8.25, 48], [9.95, 64]]], ["ask", [[.35, 64], [.767, 67], [1.4, 71], [1.633, 73], [2.267, 78], [2.5, 79], [2.934, 82], [4.1, 88]]], ["find", [[.45, 88], [.55, 89], [1.39, 101], [2.1, 112]]],
      ["fill", [[.05, 112], [.3, 113], [1.0, 121], [1.91, 128], [2.5, 130], [3.62, 139], [5.0, 160]]], ["yes", [[.1, 160], [.95, 164.5], [2.85, 179.4], [2.93, 180], [3.75, 192]]],
      ["light", [[1.129, 192], [2.088, 197.333], [2.989, 202.667], [3.837, 208], [4.633, 213.333], [5.382, 218.667], [6.085, 224], [6.747, 227.556], [7.368, 231.111], [7.953, 234.667], [8.513, 236.444], [9.073, 238.222], [10.423, 240], [12.55, 256]]],
      ["open", [[.35, 256], [4.4, 278], [6.35, 285], [6.87, 288], [8.75, 304]]], ["many", [[.1, 304], [.95, 308], [3.6, 316], [6.74, 328], [7.25, 330], [8.3, 336]]], ["world", [[.15, 336], [2.9, 352], [7.6, 372]]], ["end", [[.1, 372], [.95, 375], [2.45, 394], [3.75, 400]]]]
M = [["lay", 0, 0, 64, 6], ["lay", 64, 16, 64], ["lay", 128, 24, 61.5, .5, .012, .06],                    # a dark shop; a line is typed; the forms fill; and nothing, until you say yes: the track's own silent bar
     ["lay", L, 26, 64, .5], ["lay", 256, 43, 32, .5], ["lay", 288, 50, 32], ["lay", 320, 61.5, 13.2, 0, .012, .06],   # its great entrance, a light on every beat; out of the door; the sign; one shop from very far up
     ["lay", W, 78, 64, 0, .012, .05], ["ring", F, 80, -4], ["blow", F, "LAST", 3.66, 2, 1.2]]              # the world; the name, on the last blow
json.dump({"fps": 60, "s16": 1 / 12, "from": 0, "end": F + 44, "scenes": SC, "logo": F, "music": M, "lufs": -12.0}, open(sys.argv[1], "w"), separators=(",", ":")); print("ends at", (F + 44) / 12, "s")
