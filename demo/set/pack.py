"""The room's lights, packed small: three to a picture, each as brightness only, over two shared color maps.
   python3 pack.py <lamps.exr> <day.exr> <cars.exr> <light w> <light h> <mix w> <mix h> <out folder> [quality]
   The page keeps the lights at 1280 by 720 and adds them up at 1920 by 1080, once, when one changes. What that lacks, detail.py puts back."""
import os, sys, json, cv2; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from dev import *
from PIL import Image
w, h, mw, mh, out = *map(int, sys.argv[4:8]), sys.argv[8]; Q = int(sys.argv[9]) if len(sys.argv) > 9 else 90; os.makedirs(out, exist_ok=True); keep = os.environ.get("DEMO_WORK", "/tmp/film") + "/layers"; os.makedirs(keep, exist_ok=True)
Yv = np.array([.2126, .7152, .0722], np.float32)
rs = lambda c, a, b: cv2.resize(c.astype(np.float32), (a, b), interpolation=cv2.INTER_AREA if c.shape[1] >= a else cv2.INTER_CUBIC)
A, D, C = (layers(p, f"{keep}/{n}.npz") for p, n in zip(sys.argv[1:4], ("lamps", "day", "cars"))); get = lambda z, k, a=w, b=h: np.maximum(0, np.nan_to_num(rs(z[k], a, b)))
ORDER = ["frame1", "bench1", "frame2", "bench2", "frame3", "art", "stools", "floor", "counter", "till", "pend1", "pend2", "pend3", "board1", "board2", "board3", "shelf", "kitchen", "exit", "rota", "serve", "aprons"]
SUN = [f"sun{i}" for i in range(8)]; CAR = [f"car{i}" for i in range(12)]
def color(ls, name):   # one color map for the lamps, one for daylight and headlights: a color over its own brightness, the brighter lights counting more
    s = 0
    for z, k in ls: l = get(z, k, mw, mh); s = s + l / (np.percentile(l @ Yv, 99) + 1e-6)
    y = s @ Yv; c = s / (y[..., None] + 1e-6); c = np.where(y[..., None] > 1e-5, c, 1.0); q = np.clip(np.sqrt(np.clip(c, 0, 8) / 8), 0, 1); Image.fromarray((q * 255 + .5).astype(np.uint8)).save(f"{out}/{name}.webp", quality=95, method=6)
color([(A, k) for k in ORDER], "c0"); color([(D, k) for k in SUN] + [(C, k) for k in CAR] + [(D, "sky")], "c1")
meta = {"w": w, "h": h, "mw": mw, "mh": mh, "K": 400.0, "lights": [], "pics": []}
def put(names, z, group):
    names = names + [None] * (-len(names) % 3)
    for i in range(0, len(names), 3):
        im = np.zeros((h * 3, w), np.uint8)
        for j, n in enumerate(names[i:i + 3]):
            if n is None: continue
            y = get(z, n) @ Yv; m = max(float(np.percentile(y, 99.97)), 1e-4); k = 400.0 / m * .25; e = np.log2(1 + k * np.minimum(y, m)) / np.log2(1 + k * m); im[j * h:(j + 1) * h] = (np.clip(e, 0, 1) * 255 + .5).astype(np.uint8); meta["lights"].append({"n": n, "l": len(meta["pics"]), "c": j, "g": group, "m": m, "k": k})
        f = f"l{len(meta['pics'])}.webp"; Image.fromarray(im).convert("RGB").save(f"{out}/{f}", quality=Q, method=6); meta["pics"].append(f)
put(ORDER, A, 0); put(["paper"], A, 1); put(["sky"] + SUN, D, 1); put(CAR + ["street"], C, 1)
z = rs(np.where(np.isfinite(A["_z"]) & (A["_z"] < 1e4), A["_z"], 40).astype(np.float32), 1280, 720); iz = 1 / np.clip(z, .5, 40); meta["iz"] = [float(iz.min()), float(iz.max())]; Image.fromarray(((iz - iz.min()) / (iz.max() - iz.min()) * 255).astype(np.uint8)).convert("RGB").save(f"{out}/z.webp", quality=92, method=6)
json.dump(meta, open(f"{out}/room.json", "w")); print(len(meta["lights"]), "lights in", len(meta["pics"]), "pictures,", sum(os.path.getsize(f"{out}/{f}") for f in os.listdir(out) if f.endswith("webp")) // 1024, "KB")
