"""The light pictures, cleaned of the simulator's grain and written small (pip install oidn tbb numpy pillow opencv-python-headless).
   python3 clean.py <folder with export.ts's store.json> <light.py's out> <where they go>

How bright a corner is changes fast, its color slowly. A photograph's format keeps both in the same coarse way and leaves
stains on a white wall. So the brightness goes in four gray pictures, and the color is written down exactly, at a few
points of every patch (kit.ts tints() lays them out the same way); the browser puts the two together once, as it loads."""
import ctypes, glob, json, math, os, sys, cv2, numpy as np
from PIL import Image
for f in glob.glob(os.environ.get("TBB", "/usr/local/lib") + "/libtbb.so.12"): ctypes.CDLL(f, mode=ctypes.RTLD_GLOBAL)
import oidn
lib = ctypes.CDLL(glob.glob(os.path.dirname(oidn.__file__) + "/lib.linux.x64/libOpenImageDenoise.so*")[0]); lib.oidnSetFilter1b.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_bool]; lib.oidnSetFilter1b.restype = None
folder, src, out = sys.argv[1:4]; spec = json.load(open(f"{folder}/store.json")); w, h = spec["size"]; rng = np.random.default_rng(7); LUM = np.array([.3, .59, .11], np.float32); CELL, WIDE = 24, 256
# every patch a color of its own, so nothing is smoothed across from one to the next
who = np.zeros((h, w, 3), np.float32)
for x, y, a, b in spec["patches"]: who[max(0, y - 2):y + b + 2, max(0, x - 2):x + a + 2] = rng.uniform(.15, .95, 3)
def smooth(img):
    d = oidn.NewDevice(); oidn.CommitDevice(d); f = oidn.NewFilter(d, "RT"); o = np.zeros_like(img); oidn.SetSharedFilterImage(f, "color", img, oidn.FORMAT_FLOAT3, w, h); oidn.SetSharedFilterImage(f, "albedo", who, oidn.FORMAT_FLOAT3, w, h); oidn.SetSharedFilterImage(f, "output", o, oidn.FORMAT_FLOAT3, w, h)
    lib.oidnSetFilter1b(ctypes.c_void_p(f), b"hdr", True); oidn.CommitFilter(f); oidn.ExecuteFilter(f); return np.maximum(o, 0)
def colors(e):  # red and blue against the brightness, at the patch's own points
    t = []; big = 1e-3
    for x, y, a, b in spec["patches"]:
        s = e[y:y + b, x:x + a]; nx, ny = max(1, math.ceil(a / CELL)), max(1, math.ceil(b / CELL)); k = (max(1, min(a, 2 * (a // nx // 2) + 1)), max(1, min(b, 2 * (b // ny // 2) + 1))); m = cv2.blur(s, k, borderType=cv2.BORDER_REPLICATE).reshape(s.shape) if max(k) > 1 else s
        all_ = s.mean((0, 1)); all_ = all_ / max(big, float(all_ @ LUM))
        for j in range(ny + 1):
            for i in range(nx + 1):
                c = m[min(b - 1, int(b * j / ny)), min(a - 1, int(a * i / nx))]; l = float(c @ LUM); keep = min(1, l / .02); c = c / max(big, l) * keep + all_ * (1 - keep); t.append((c[0], c[2]))   # where there is hardly any light, the patch's own color
    return np.array(t, np.float32)
most, tint = [], []
for g, q in (("full-lamps", 92), ("full-sky", 92), ("bare-lamps", 90), ("bare-sky", 90)):
    a = smooth(np.ascontiguousarray(np.load(f"{src}-{g}.npy").astype(np.float32))); lit = a.max(2); m = float(np.percentile(lit[lit > 1e-4], 99.8)); most.append(round(m, 4)); e = np.clip(a / m, 0, 1) ** .5
    tint.append(colors(e)); y = (e @ LUM) * 255 + (rng.random((h, w)) - .5) * .8; Image.fromarray(np.clip(np.round(y), 0, 255).astype(np.uint8)).save(f"{out}/{g}.webp", quality=q, method=6)
n = len(tint[0]); t = np.concatenate(tint); rows = math.ceil(len(t) / WIDE); grid = np.zeros((rows * WIDE, 3), np.uint8); grid[:len(t), :2] = np.clip(np.round(t * 127.5), 0, 255); Image.fromarray(grid.reshape(rows, WIDE, 3)).save(f"{out}/tint.webp", lossless=True, quality=100, method=6)
json.dump({"of": spec["of"], "size": spec["size"], "most": most, "points": n}, open(f"{out}/light.json", "w")); print(most, n, "points", {f: os.path.getsize(f"{out}/{f}") for f in sorted(os.listdir(out)) if f.endswith(".webp")})
