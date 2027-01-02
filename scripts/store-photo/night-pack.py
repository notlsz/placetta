"""The night's photographs (night.sh) as the app takes them: each bare one brought to its finished one's light, and both sizes saved beside the
day's (src/road/photos/<view>-night[-bare][-m].avif).

   node scripts/store-photo/two.mjs --open      (the day's pairs, apart: they are what it measures against)
   python3 scripts/store-photo/night-pack.py <the folder night.sh worked in>/out-night
   node scripts/store-photo/two.mjs             (every pair in one file again, the night's too)

Two pictures of one room are taken with a camera that sets itself, so the same wall comes out a little lighter in one of them. Where the day's
pair are the same, the night's have to be too: what it takes is measured there, one number a channel."""
import os, sys, numpy as np
from PIL import Image
src, P = sys.argv[1], "src/road/photos"; total = 0
def save(i, path, q):
    global total; i.save(path, quality=q, speed=2, subsampling="4:2:0"); total += os.path.getsize(path); return os.path.getsize(path)
rgb = lambda f: np.asarray(Image.open(f).convert("RGB").resize((2050, 1350), Image.LANCZOS)).astype(np.float32)
for v in ("whole", "front", "till", "staff", "kitchen", "wall", "open"):
    fin = Image.open(f"{src}/{v}.png"); fin = fin if v == "open" else fin.convert("RGB"); out = [("", fin, 56)]
    if v != "open":
        a, b = rgb(f"{P}/{v}.avif"), rgb(f"{P}/{v}-bare.avif"); same = (np.abs(a - b).max(2) < 7) & (a.min(2) > 24) & (a.max(2) < 236); n, m = np.asarray(fin).astype(np.float32), rgb(f"{src}/{v}-bare.png"); ok = same & (m.min(2) > 6) & (n.max(2) < 240)
        g = np.array([np.median(n[..., c][ok] / m[..., c][ok]) for c in range(3)]) if ok.sum() > 4000 else np.ones(3); g = np.clip(g, .6, 3.2); print(v, "same:", int(ok.sum()), "gain:", np.round(g, 3).tolist()); q = m * g
        if v == "front":   # from the street: the wall takes what it was measured to take, and the empty room behind the glass is a lamp left on, not a stage
            lum = m.max(2, keepdims=True); k = np.clip((lum - 46) / 60, 0, 1); k = k * k * (3 - 2 * k); q = q * (1 - k) + m * .58 * k
        out.append(("-bare", Image.fromarray(np.clip(q, 0, 255).astype(np.uint8)), 52))
    for name, im, q in out: big = im if im.size == (2050, 1350) else im.resize((2050, 1350), Image.LANCZOS); print(" ", v + name, save(big, f"{P}/{v}-night{name}.avif", q), save(big.resize((1230, 810), Image.LANCZOS), f"{P}/{v}-night{name}-m.avif", q))
print(total, "bytes")
