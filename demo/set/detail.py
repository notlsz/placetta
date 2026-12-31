"""`fine`: one picture, 3840 by 2160, that makes the small ones sharp whatever mix of lights is on.
   python3 detail.py room <4K render> <room folder>      after pack.py
   python3 detail.py way  <4K render> <way folder>       after way.py
   Every lamp on, rendered once in 4K, over the same lamps added up from the small pictures the way the page adds them: how much brighter each point is, in
   doublings, 5 of them across the 256 steps. The page multiplies by it. Kept only where the shop itself has an edge or a grain (its color, its shape, how
   far it is): a lamp's reflection in a pane of glass is sharp only while that lamp is on, and would hang there when it's off."""
import os, sys, json, cv2; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from dev import *
from PIL import Image
WHAT, SRC, OUT = sys.argv[1:4]; Yv = np.array([.2126, .7152, .0722], np.float32); SPAN = 5.0; d = read(SRC); up = lambda s, a, b: cv2.resize(s.astype(np.float32), (a, b), interpolation=cv2.INTER_LINEAR); pic = lambda f: np.asarray(Image.open(f"{OUT}/{f}").convert("RGB")).astype(np.float32) / 255
Y4 = np.maximum(clean(d["Combined"], d["Denoising Albedo"], d["Denoising Normal"]) @ Yv, 0); H, W = Y4.shape
def edges():
    K = np.ones((5, 5), np.uint8); rng = lambda x: cv2.dilate(x, K) - cv2.erode(x, K); mid = lambda x: cv2.medianBlur(x.astype(np.float32), 3)
    a = rng(mid(np.log2(np.maximum(d["Denoising Albedo"][..., :3].mean(-1), 0) + .03))); n = sum(rng(mid(d["Denoising Normal"][..., i])) for i in range(3)); z = d["Depth"].squeeze().astype(np.float32); z = rng(np.log2(np.maximum(np.where(np.isfinite(z) & (z < 1e4), z, 40), .3)))
    w = np.clip(a * 3.2 + n * 1.6 + z * 14 - .06, 0, 1).astype(np.float32); return cv2.GaussianBlur(cv2.dilate(w, np.ones((3, 3), np.uint8)), (0, 0), 1.2)
E = edges()
if WHAT == "room":
    m = json.load(open(f"{OUT}/room.json")); c0, c1 = (pic(f) ** 2 * 8 for f in ("c0.webp", "c1.webp")); mh, mw = c0.shape[:2]; h = m["h"]; add = [0, 0]
    for l in m["lights"][:23]: s = up(pic(m["pics"][l["l"]])[l["c"] * h:(l["c"] + 1) * h, :, 1], mw, mh); add[l["g"]] = add[l["g"]] + (np.exp2(s * np.log2(1 + l["k"] * l["m"])) - 1) / l["k"]   # the lamps, and the paper on the glass, which the lamps light
    small = up((add[0][..., None] * c0 + add[1][..., None] * c1) @ Yv, W, H); eps = np.percentile(Y4, 50) * .02; q = 90
    for x, y, a, b in ((970, 830, 49, 41), (764, 831, 34, 27), (639, 887, 22, 21)): M = np.zeros((H, W), np.float32); cv2.ellipse(M, (x, y), (a, b), 0, 0, 360, 1, -1); E = E * (1 - cv2.GaussianBlur(M, (0, 0), 6))   # three lamps seen in the frames on the wall
else:
    from scipy.optimize import nnls
    m = json.load(open(f"{OUT}/way.json")); parts = []
    for f, e in zip(("amb", "lamps", "sign"), (m["q0"][:2], m["q0"][2:], m["q1"][:2])): im = pic(f + ".webp")[..., 1]; h = im.shape[0] // 3; c = np.stack([im[i * h:(i + 1) * h] for i in range(3)], -1); parts.append(((np.exp2(up(c, W, H) * e[1]) - 1) / e[0]) @ Yv)
    X = np.stack([p[4::8, 4::8].ravel() for p in parts], 1); b = Y4[4::8, 4::8].ravel(); w = 1 / (b + np.median(b)); k, _ = nnls(X * w[:, None], b * w); print("each light, as much of it as the render has:", k.round(3)); small = sum(p * v for p, v in zip(parts, k)); eps = np.percentile(Y4, 50) * .05 + 1e-5; q = 90
L = np.log2((Y4 + eps) / (small + eps)) * E; Image.fromarray((np.clip(.5 + L / SPAN, 0, 1) * 255 + .5).astype(np.uint8)).convert("RGB").save(f"{OUT}/fine.webp", quality=q, method=6)
m["fine"] = SPAN; f = f"{OUT}/{'room' if WHAT == 'room' else 'way'}.json"; json.dump(m, open(f, "w")); print("fine", os.path.getsize(f"{OUT}/fine.webp") // 1024, "KB; past its ends", round(float((np.abs(L) > SPAN / 2).mean()) * 100, 3), "%; middle", round(float(np.median(L)), 3))
