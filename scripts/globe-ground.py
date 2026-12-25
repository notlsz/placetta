#!/usr/bin/env python3
"""The ground under the lit globe (site/globe-gl.js): site/img/globe/ground.webp, one gray picture that holds four.

   Top two thirds, 2048 x 1024: the mountains, as light and shade (SR_50M, shaded relief).
   Bottom left, 1024 x 512:     how deep the sea is (GRAY_50M_SR_OB, the ocean's floor), lighter close to a coast. Land carries
                                the depth of the nearest shore, so nothing dark bleeds over a coast.
   Bottom middle, 512 x 256:    what grows there, from desert (0) to forest (1) (NE2_50M_LC_SR, land cover).
   Bottom right, 512 x 256:     ice.
   One gray picture and not four files: one request, one decode, and gray is what this kind of picture packs best.

   The three rasters are Natural Earth's (public domain, naturalearthdata.com/about/terms-of-use), 1:50m, 10800 x 5400. They are
   290 MB, so they aren't kept here. To make the picture again (after a change to the borders it isn't needed):
     git clone --filter=blob:none --no-checkout --depth 1 https://github.com/nvkelso/natural-earth-raster ner && cd ner
     for f in SR_50M/SR_50M GRAY_50M_SR_OB/GRAY_50M_SR_OB NE2_50M_LC_SR/NE2_50M_LC_SR; do git show HEAD:50m_rasters/$f.tif > ../$(basename $f).tif; done
     python3 -I scripts/globe-ground.py <the folder with the three .tif files>
   Needs numpy, opencv-python-headless and pillow. The land is drawn from site/data/world-fine.json, the borders the globe is cut from."""
import json, os, sys
import cv2, numpy as np
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else "."
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 10800, 5400
read = lambda n: cv2.imread(os.path.join(SRC, n + ".tif"), cv2.IMREAD_UNCHANGED)
round_ = lambda a, k: np.pad(a, ((0, 0), (k, k)), mode="wrap")   # the picture's left edge meets its right
small = lambda a, w: cv2.resize(a, (w, w // 2), interpolation=cv2.INTER_AREA)


def land():
    w = json.load(open(os.path.join(ROOT, "site/data/world-fine.json"))); q = w["q"]; arcs = []
    for a in w["arcs"]:
        x = y = 0; p = []
        for i in range(0, len(a), 2):
            x += a[i]; y += a[i + 1]; p.append((x / q, y / q))
        arcs.append(p)
    out = np.zeros((H, W), np.uint8)
    for polys in w["shapes"].values():
        for poly in polys:
            rings = []
            for ring in poly:
                pts = [p for i in ring for p in (arcs[~i][::-1] if i < 0 else arcs[i])[:-1]]; add = 0; last = None; o = []
                for x, y in pts:
                    if last is not None:
                        add += -360 if x - last > 180 else 360 if x - last < -180 else 0
                    last = x; o.append((x + add, y))
                step = o[0][0] - o[-1][0]
                if abs(step) > 180:   # once round the world: the pole is inside it
                    to = o[0][0] - (360 if step > 0 else -360); pole = -90 if o[0][1] < 0 else 90; o += [(to, o[0][1]), (to, pole), (o[0][0], pole)]
                rings.append(o)
            for by in (-360, 0, 360):
                c = [np.round(np.array([((x + by + 180) * 30, (90 - y) * 30) for x, y in r]) * 8).astype(np.int32) for r in rings]
                if any(r[:, 0].max() >= 0 and r[:, 0].min() < W * 8 for r in c):
                    cv2.fillPoly(out, c, 255, cv2.LINE_8, 3)
    return out


def spread(value, here, steps):
    """What is known, carried outward over what isn't: each empty dot takes the mean of what is near it."""
    out = np.where(here > .5, value / np.maximum(here, 1e-3), 0); known = here > .5; k0 = value.shape[1] // 8
    for k in steps:
        a, b = (cv2.GaussianBlur(round_(x, k0), (0, 0), k)[:, k0:-k0] for x in (value, here)); new = (b > .02) & ~known
        out[new] = (a / np.maximum(b, 1e-3))[new]; known |= new
    return out


L = land(); sea = (L == 0)
# the mountains: around the flat gray, the low hills lifted a little, the great ranges left as they are
r = read("SR_50M").astype(np.float32) - 206; r[sea] = 0
r = small(np.where(r < 0, -(np.clip(-r / 154, 0, 1) ** .82) * 154, (np.clip(r / 49, 0, 1) ** .82) * 49), 2048)
hills = np.clip(150 + r * np.where(r < 0, .95, 2.0), 0, 255)
# the sea's floor
wet = small(sea.astype(np.float32), 2048); floor = spread(small(read("GRAY_50M_SR_OB").astype(np.float32) * sea, 2048), wet, (3, 7, 15, 31, 63, 127, 255))
shore = cv2.GaussianBlur(round_(1 - wet, 256), (0, 0), 7)[:, 256:-256]
deep = np.clip(np.clip((floor - 76) / 36, 0, 1) * .86 + np.clip(shore * 1.5, 0, 1) * .34, 0, 1)
# what grows, and the ice
ne = read("NE2_50M_LC_SR").astype(np.float32); dry = small((~sea).astype(np.float32), 1024)
B, G, R = (spread(small(ne[..., i] * ~sea, 1024), dry, (2, 5, 11, 23, 47, 95)) for i in range(3))
grows = np.clip((G - R) / 52 + .18, 0, 1); ice = np.clip((B - R) / 22 - .1, 0, 1) * np.clip((np.minimum(np.minimum(R, G), B) - 175) / 40, 0, 1)
soft = lambda a, k: small(cv2.GaussianBlur(a.astype(np.float32), (0, 0), k), 512) * 255
A = np.zeros((1536, 2048), np.float32); A[:1024] = hills; A[1024:, :1024] = small(deep, 1024) * 255; A[1024:1280, 1024:1536] = soft(grows, 1.5); A[1024:1280, 1536:] = soft(ice, 1.2)
to = os.path.join(ROOT, "site/img/globe/ground.webp"); Image.fromarray(np.clip(np.round(A), 0, 255).astype(np.uint8)).convert("RGB").save(to, quality=55, method=6)
print(to, os.path.getsize(to) // 1024, "KB")
