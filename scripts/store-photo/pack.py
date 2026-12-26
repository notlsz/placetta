"""Finished photographs into the files the page loads: AVIF, two sizes, and what marks.py found, with the color of each
frame's paper read off the photograph itself.

   python3 pack.py <folder of finished pngs: view.png, view-bare.png> <marks.py's folder> <src/road/photos> [view ...]"""
import json, os, sys
import cv2, numpy as np
from PIL import Image
src, marks, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True); total = 0
def save(i, path, q):
    i.save(path, quality=q, speed=int(os.environ.get('SPEED', 2)), subsampling="4:2:0"); return os.path.getsize(path)
for name in sys.argv[4:] or ("whole", "front", "till", "staff", "kitchen", "wall", "open"):
    for bare in ("", "-bare"):
        f = f"{src}/{name}{bare}.png"
        if not os.path.exists(f): continue
        i = Image.open(f); i = i if name == "open" else i.convert("RGB"); a = save(i if i.size == (2050, 1350) else i.resize((2050, 1350), Image.LANCZOS), f"{out}/{name}{bare}.avif", 56 if not bare else 52); b = save(i.resize((1230, 810), Image.LANCZOS), f"{out}/{name}{bare}-m.avif", 56 if not bare else 52); total += a + b; print(f"{name}{bare}: {a // 1000} KB, {b // 1000} KB")
    m = json.load(open(f"{marks}/{name}.json"))
    if "frames" in m and os.path.exists(f"{src}/{name}.png"):
        p = cv2.cvtColor(cv2.imread(f"{src}/{name}.png"), cv2.COLOR_BGR2RGB); p = cv2.resize(p, (1640, 1080), interpolation=cv2.INTER_AREA); tones = []
        for q in m["frames"]:
            z = np.array([[x * 1640, y * 1080] for x, y in q], np.float32); c = z.mean(0); k = np.zeros(p.shape[:2], np.uint8); cv2.fillPoly(k, [((z - c) * .9 + c).astype(np.int32)], 1); px = p[k > 0]; tones.append("#%02x%02x%02x" % tuple(int(v) for v in np.percentile(px, 78, axis=0)) if len(px) > 40 else "")
        m["paper"] = tones
    json.dump(m, open(f"{out}/{name}.json", "w"), separators=(",", ":")); total += os.path.getsize(f"{out}/{name}.json")
print(f"{total / 1e6:.2f} MB in all")
