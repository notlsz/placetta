"""The room's lights, packed small: three lights to a picture, each as brightness only, over two shared color maps.
   python3 pack.py <lamps.exr> <day.exr> <cars.exr> <w> <h> <out folder>"""
import os; REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")); WORK = os.environ.get("DEMO_WORK", "/tmp/film")   # the repo, and the folder the pictures are made in
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from dev import *; import json, cv2, os
from PIL import Image
la, da, ca, w, h, out = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]; os.makedirs(out, exist_ok=True)
Yv = np.array([.2126, .7152, .0722], np.float32); K = 400.0
fit = lambda c: cv2.resize(c.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA if c.shape[1] >= w else cv2.INTER_CUBIC)
def lit(path, cache): d = layers(path, cache); return {k: np.maximum(0, np.nan_to_num(fit(v))) for k, v in d.items() if k[0] != "_"}, d
A, a_ = lit(la, out + "/lamps.npz"); D, d_ = lit(da, out + "/day.npz"); C, c_ = lit(ca, out + "/cars.npz")
ORDER = ["frame1", "bench1", "frame2", "bench2", "frame3", "art", "stools", "floor", "counter", "till", "pend1", "pend2", "pend3", "board1", "board2", "board3", "shelf", "kitchen", "exit", "rota", "serve", "aprons"]
SUN = [f"sun{i}" for i in range(8)]; CAR = [f"car{i}" for i in range(12)]
# one color map for the lamps, one for daylight and headlights: a color over its own brightness, the brighter lights counting more
def color(ls, name):
    s = np.zeros_like(ls[0]); 
    for l in ls: s += l / (np.percentile(l @ Yv, 99) + 1e-6)
    y = s @ Yv; c = s / (y[..., None] + 1e-6); c = np.where(y[..., None] > 1e-5, c, 1.0); q = np.clip(np.sqrt(np.clip(c, 0, 8) / 8), 0, 1); Image.fromarray((q * 255 + .5).astype(np.uint8)).save(f"{out}/{name}.webp", quality=95, method=6); return c
warm_ = color([A[k] for k in ORDER], "c0"); day_ = color([D[k] for k in SUN] + [C[k] for k in CAR] + [D["sky"]], "c1")
meta = {"w": w, "h": h, "K": K, "lights": [], "pics": []}; err = []
def put(names, src, group):
    names = names + [None] * (-len(names) % 3)
    for i in range(0, len(names), 3):
        im = np.zeros((h * 3, w), np.uint8)
        for j, n in enumerate(names[i:i + 3]):
            if n is None: continue
            y = src[n] @ Yv; m = float(np.percentile(y, 99.97)); m = max(m, 1e-4); k = K / m * .25; e = np.log2(1 + k * np.minimum(y, m)) / np.log2(1 + k * m); im[j * h:(j + 1) * h] = (np.clip(e, 0, 1) * 255 + .5).astype(np.uint8)
            meta["lights"].append({"n": n, "l": len(meta["pics"]), "c": j, "g": group, "m": m, "k": k}); c = (warm_ if group == 0 else day_) * np.minimum(y, m)[..., None]; err.append((n, float(np.abs(c - src[n]).mean() / (src[n].mean() + 1e-9))))
        f = f"l{len(meta['pics'])}.webp"; Image.fromarray(im).convert('RGB').save(f"{out}/{f}", quality=int(os.environ.get('Q', '88')), method=6); meta["pics"].append(f)
put(ORDER, A, 0); put(["paper"], A, 1); put(["sky"] + SUN, D, 1); put(CAR + ["street"], C, 1)
z = fit(np.where(np.isfinite(a_["_z"]) & (a_["_z"] < 1e4), a_["_z"], 40).astype(np.float32)); iz = 1 / np.clip(z, .5, 40); meta["iz"] = [float(iz.min()), float(iz.max())]; q = cv2.resize(((iz - iz.min()) / (iz.max() - iz.min()) * 255).astype(np.uint8), (w // 2, h // 2), interpolation=cv2.INTER_AREA); Image.fromarray(q).save(f"{out}/z.webp", quality=90, method=6)
json.dump(meta, open(f"{out}/room.json", "w")); print(len(meta["lights"]), "lights in", len(meta["pics"]), "pictures", sum(os.path.getsize(f"{out}/{f}") for f in os.listdir(out) if f.endswith("webp")) // 1024, "KB"); print("color kept to:", " ".join(f"{n} {e:.2f}" for n, e in err))
