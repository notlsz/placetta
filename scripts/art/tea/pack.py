"""Makes the page's files of the tea house from the finished pictures (shoot.py): for each view the porcelain house whole, the evening it opens
whole, and between them one cut-out for each permit, clear wherever that permit changed nothing. A press of a stone shows or hides one of them.

python3 pack.py <folder of finished pictures> <site/img/tea> <scripts/tea-house.json>
The names carry a mark of what is in them, so a browser never shows a part of one house on another (pictures are kept for a day)."""
import glob, hashlib, json, os, sys
import cv2, numpy as np
from PIL import Image
src, out, spec = sys.argv[1:4]; os.makedirs(out, exist_ok=True); [os.remove(f) for f in glob.glob(f"{out}/[wt][0-8s]-*.webp")]; J = {}; total = 0
SMALL = dict(wide=.5, tall=2 / 3)
probe = json.load(open(f"{src}/probe.json"))


def save(name, im, scale, q):
    global total
    h, w = im.shape[:2]; m = im if scale == 1 else cv2.resize(im, (max(1, round(w * scale)), max(1, round(h * scale))), interpolation=cv2.INTER_AREA); p = Image.fromarray(cv2.cvtColor(m, cv2.COLOR_BGRA2RGBA if m.shape[2] == 4 else cv2.COLOR_BGR2RGB)); f = f"{out}/{name}.webp"
    p.save(f, quality=q, method=6, alpha_quality=72, exact=False); total += os.path.getsize(f); return os.path.getsize(f)


def smooth(d, a, b): t = np.clip((d - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


for view in ("wide", "tall"):
    v = view[0]; box = json.load(open(f"{src}/{view}.json")); load = lambda k: cv2.imread(f"{src}/{view}-{k}.png"); base = load("0"); H, W = base.shape[:2]; now = base.copy(); layers = []; u = W / 1200; mark = hashlib.sha256(b"".join(open(f, "rb").read() for f in sorted(glob.glob(f"{src}/{view}-*.png")))).hexdigest()[:6]
    save(f"{v}0-{mark}", base, 1, 78); save(f"{v}0-{mark}-s", base, SMALL[view], 80)
    def cut(new, x0, y0, was, lo, hi, grow, keep=None):
        """What changed, with a soft edge: how much of the new picture to lay over the one before it."""
        h, w = new.shape[:2]; old = was[y0:y0 + h, x0:x0 + w]; d = np.abs(cv2.GaussianBlur(new, (0, 0), .9 * u).astype(np.int16) - cv2.GaussianBlur(old, (0, 0), .9 * u).astype(np.int16)).max(axis=2).astype(np.float32)
        a = smooth(d, lo, hi); k = lambda q: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(q * u) | 1,) * 2); a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, k(9)); a = cv2.dilate(a, k(grow)); a = cv2.GaussianBlur(a, (0, 0), 1.3 * u); a = np.clip(a * 1.08 - .04, 0, 1)
        if keep is not None: a *= keep
        ys, xs = np.nonzero(a > .02); X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; a, new = a[Y0:Y1, X0:X1], new[Y0:Y1, X0:X1]; return new, a, x0 + X0, y0 + Y0
    def lay(was, new, a, x, y): h, w = new.shape[:2]; q = a[..., None]; was[y:y + h, x:x + w] = (was[y:y + h, x:x + w] * (1 - q) + new * q + .5).astype(np.uint8)
    def layer(name, new, a, x, y, q):
        im = np.dstack([new, (a * 255 + .5).astype(np.uint8)]); save(f"{name}", im, 1, q); save(f"{name}-s", im, SMALL[view], q); h, w = new.shape[:2]; return [round(100 * x / W, 3), round(100 * y / H, 3), round(100 * w / W, 3), round(100 * h / H, 3)]
    for k in range(1, 8): x0, y0, _, _ = box[str(k)]; new, a, x, y = cut(load(k), x0, y0, now, 4.5, 11, 5); layers.append(layer(f"{v}{k}-{mark}", new, a, x, y, 80)); lay(now, new, a, x, y)
    # the eight stones: one strip, each stone shown by itself through a window on it
    x0, y0, _, _ = box["stones"]; band = load("stones"); h, w = band.shape[:2]; keep = np.zeros((h, w), np.float32); at = probe[view]["stones"]; r = .0355 * W * (1 if view == "wide" else 1.42)
    for px, py in at: cv2.ellipse(keep, (int(px * W - x0), int(py * H - y0 + r * .10)), (int(r), int(r * .62)), 0, 0, 360, 1, -1)
    keep = cv2.GaussianBlur(keep, (0, 0), 2 * u); new, a, x, y = cut(band, x0, y0, base, 3.5, 9, 3, keep); strip = layer(f"{v}s-{mark}", new, a, x, y, 82); hh, ww = new.shape[:2]; win = []
    for px, py in at: cx, cy = px * W - x, py * H - y + r * .10; win.append([round(max(0, 100 * (cy - r * .70) / hh), 2), round(max(0, 100 - 100 * (cx + r * 1.02) / ww), 2), round(max(0, 100 - 100 * (cy + r * .70) / hh), 2), round(max(0, 100 * (cx - r * 1.02) / ww), 2)])
    eve = load("8"); save(f"{v}8-{mark}", eve, 1, 78); save(f"{v}8-{mark}-s", eve, SMALL[view], 80); hexed = lambda im: "#%02X%02X%02X" % tuple(int(q) for q in im[2:int(H * .05), 4:int(W * .3)].reshape(-1, 3).mean(axis=0)[::-1])
    pct = lambda p: [round(100 * p[0], 3), round(100 * p[1], 3)]; J[v] = dict(mark=mark, w=W, h=H, s=[round(W * SMALL[view]), round(H * SMALL[view])], day=hexed(base), eve=hexed(eve), layers=layers, strip=strip, win=win, at=[pct(p) for p in at], **{k: pct(probe[view][k]) for k in ("kettle", "door", "gate")}, lanterns=[pct(p) for p in probe[view]["lanterns"]])
    cv2.imwrite(f"{src}/{view}-check.png", now)
json.dump(J, open(spec, "w"), separators=(",", ":")); print(f"{len(glob.glob(out + '/*.webp'))} files, {total // 1024} KB", {k: (J[k]["day"], J[k]["eve"]) for k in J})
for f in sorted(glob.glob(f"{out}/*.webp")): print(os.path.basename(f), os.path.getsize(f) // 1024, "KB")
