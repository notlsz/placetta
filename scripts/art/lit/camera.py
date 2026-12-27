# Where the film's camera stood, worked out from the shop's own straight lines: python3 scripts/art/lit/camera.py
# A sign put on that wall has to be seen from where the wall was seen from: its sides show below it and to its left, its far end is a
# little smaller. The wall's two long edges and its seven seams, read off the still (plate2x.png, 3,200 by 1,800), give the camera's place
# for the wall; the light box's four corners give it for the box, which hangs at an angle. Prints both, and the numbers lit.ts holds
# (TO, FOOT, FRONT, BACK), and writes them to camera.json, which letters.py and lightbox.py read.
import json, os, numpy as np; from scipy.optimize import least_squares
F, MID = 1300., np.array([800., 450.]); HERE = os.path.dirname(os.path.abspath(__file__))
TOP = [(640, 313.2), (900, 313.8), (1150, 317), (1400, 320.4), (1650, 321.7), (1900, 323), (2150, 322.8), (2400, 322)]; FOOT = [(640, 620.6), (900, 616.6), (1150, 616), (1400, 615), (1650, 613.4), (1900, 611), (2150, 608.6), (2400, 607.8)]
SEAMS = [(1205, 1209), (1393, 1397), (1588, 1591), (1775, 1777), (1962, 1963.5), (2154, 2155), (2313, 2314.5)]; CORNERS = np.array([[238.5, 369], [318, 374], [315.7, 508], [240.3, 511]])      # the seams at y 325 and 605; the box's corners in the frame (1,600 by 900)
def turn(rx, ry, rz):
    cx, sx, cy, sy, cz, sz = np.cos(rx), np.sin(rx), np.cos(ry), np.sin(ry), np.cos(rz), np.sin(rz); return np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
def seen(v, P): Q = np.asarray(P, float) @ turn(*v[:3]).T + v[3:6]; return Q[:, :2] / Q[:, 2:] * F + MID
def wall(v):
    h, r = v[6], []
    for y0, pts in ((-h / 2, TOP), (h / 2, FOOT)):
        a, b = seen(v, [[-.5, y0, 0], [.5, y0, 0]]); r += [a[1] + (x / 2 - a[0]) / (b[0] - a[0]) * (b[1] - a[1]) - y / 2 for x, y in pts]
    a, b = seen(v, [[-.5, 0, 0], [.5, 0, 0]]); r += [a[0] - 305, b[0] - 1242]
    for s, (t, u) in zip(v[7:], SEAMS): p, q = seen(v, [[s, -h * .475, 0], [s, h * .475, 0]]); r += [p[0] - t / 2, q[0] - u / 2]
    return np.array(r)
def box(v): h = v[6] / 2; return np.r_[(seen(v, [[-.5, -h, 0], [.5, -h, 0], [.5, h, 0], [-.5, h, 0]]) - CORNERS).ravel(), v[0] * 4, (v[2] + .019) * 30]
w = least_squares(wall, np.r_[0, -.1, -.01, 0, -.2, F / 950, .157, np.linspace(-.2, .4, len(SEAMS))]); b = min((least_squares(box, [0, y, 0, -5, -.1, 12, 1.5]) for y in (-.9, -.6, -.3, .3, .6, .9)), key=lambda s: s.cost)
json.dump({"f": F, "wall": [round(float(x), 6) for x in w.x[:7]], "box": [round(float(x), 6) for x in b.x]}, open(HERE + "/camera.json", "w")); R = turn(*w.x[:3]); C = -R.T @ w.x[3:6]
print("wall: pitch, yaw, roll", np.degrees(w.x[:3]).round(2), "off by", round(float(np.sqrt((w.fun ** 2).mean())), 2), "dots; the camera stands before", seen(w.x, [[C[0], C[1], 0]])[0].round(1)); print("light box: turned", np.degrees(b.x[1]).round(1), "degrees, off by", round(float(np.sqrt((b.fun[:8] ** 2).mean())), 2), "dots")
