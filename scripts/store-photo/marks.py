"""The marks that go with each photograph: which part of the store every pixel shows, the drawing of each part with its
hidden lines left out, where each license's name hangs, and where words go on things. Same cameras as photo.py.

   python3 marks.py <folder with export.ts's files> <out folder>"""
import ctypes, json, math, os, subprocess, sys, numpy as np, cv2
here = os.path.dirname(os.path.abspath(__file__)); folder, out = sys.argv[1:3]; W, H = 1640, 1080; VIEWS = json.load(open(f"{here}/views.json")); spec = json.load(open(f"{folder}/store.json")); P = spec["parts"]; NAME = {v: k for k, v in P.items()}
so = "/tmp/marks.so"; subprocess.run(["gcc", "-O3", "-march=native", "-shared", "-fPIC", f"{here}/marks.c", "-o", so, "-lm"], check=True); lib = ctypes.CDLL(so); lib.cast.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_long, ctypes.c_int, ctypes.c_int, ctypes.c_float, ctypes.c_float, ctypes.c_float, ctypes.c_void_p, ctypes.c_void_p]
load = lambda n, t: np.fromfile(f"{folder}/{n}.bin", dtype=t); tri = load("pos", np.float32)[: spec["solid"] * 9].reshape(-1, 3); part = load("part", np.uint8)[: spec["solid"]]; mat = load("mat", np.uint8).reshape(-1, 6)[: spec["solid"]]
extra, xp = load("props-pos", np.float32).reshape(-1, 3), load("props-part", np.uint8)
GONE = [P[k] for k in ("patio", "bar", "scale", "music", "bins", "board")] + list(range(P["binder"], P["binder"] + 8))   # in no picture: their licenses hang on the wall

class Camera:
    def __init__(s, v): s.eye = np.array(v["eye"], float); d = np.array(v["look"], float) - s.eye; flat = math.hypot(d[0], d[2]); s.f = np.array([d[0] / flat, 0, d[2] / flat]); s.r = np.array([-s.f[2], 0, s.f[0]]); s.F = 1 / (2 * math.tan(math.radians(v["fov"]) / 2)); s.sy = d[1] / flat * s.F
    def local(s, p): q = np.asarray(p, float) - s.eye; return np.stack([q @ s.r, q[..., 1], q @ s.f], -1)
    def to(s, p): q = s.local(p); z = np.maximum(q[..., 2], 1e-6); return np.stack([W / 2 + s.F * H * q[..., 0] / z, H / 2 - H * (s.F * q[..., 1] / z - s.sy), q[..., 2]], -1)

def cast(cam, tris, parts, k=1):
    w, h = W * k, H * k; depth, who = np.zeros(w * h, np.float32), np.zeros(w * h, np.uint8); p = cam.local(tris).astype(np.float32).copy(order="C"); q = parts.astype(np.uint8).copy(order="C"); lib.cast(p.ctypes.data, q.ctypes.data, len(q), w, h, cam.F, cam.sy, .03, depth.ctypes.data, who.ctypes.data); return depth.reshape(h, w), who.reshape(h, w)

def drawing(cam, lines, depth):
    """A part's lines as a pen would leave them: only what can be seen, joined end to end, in whole pixels."""
    a = np.array(lines, float).reshape(-1, 2, 3); q = cam.local(a.reshape(-1, 3)).reshape(-1, 2, 3); keep = (q[..., 2] > .25).all(1); a = a[keep]; s = cam.to(a.reshape(-1, 3)).reshape(-1, 2, 3); pieces = []
    for (x0, y0, z0), (x1, y1, z1) in s:
        long = math.hypot(x1 - x0, y1 - y0)
        if long < 1.2 or max(x0, x1) < -20 or min(x0, x1) > W + 20 or max(y0, y1) < -20 or min(y0, y1) > H + 20: continue
        n = max(2, int(long / 2.5)); t = (np.arange(n) + .5) / n; iz = 1 / z0 + (1 / z1 - 1 / z0) * t; x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t; ix, iy = np.round(x - .5).astype(int), np.round(y - .5).astype(int); inside = (ix >= 0) & (iy >= 0) & (ix < W) & (iy < H); seen = np.zeros(n, bool)
        for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)): jx, jy = np.clip(ix + dx, 0, W - 1), np.clip(iy + dy, 0, H - 1); seen |= iz * 1.012 + .0015 >= depth[jy, jx]
        seen &= inside; k = 0
        while k < n:
            if not seen[k]: k += 1; continue
            j = k
            while j + 1 < n and seen[j + 1]: j += 1
            if (j - k + 1) / n * long > 3: u, v = k / n, (j + 1) / n; pieces.append([(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u), (x0 + (x1 - x0) * v, y0 + (y1 - y0) * v)])
            k = j + 1
    ends = {}; key = lambda p: (round(p[0] / 1.5), round(p[1] / 1.5)); used = [False] * len(pieces)
    for i, (p, q_) in enumerate(pieces): ends.setdefault(key(p), []).append((i, 0)); ends.setdefault(key(q_), []).append((i, 1))
    paths = []
    for i in range(len(pieces)):
        if used[i]: continue
        used[i] = True; run = list(pieces[i])
        for back in (False, True):
            while True:
                tip = run[0] if back else run[-1]; prev = run[1] if back else run[-2]; best = None
                for j, e in ends.get(key(tip), []):
                    if used[j]: continue
                    far = pieces[j][1 - e]; u, v = (tip[0] - prev[0], tip[1] - prev[1]), (far[0] - tip[0], far[1] - tip[1]); c = (u[0] * v[0] + u[1] * v[1]) / (math.hypot(*u) * math.hypot(*v) + 1e-9)
                    if c > .2 and (best is None or c > best[0]): best = (c, j, far)
                if not best: break
                used[best[1]] = True; run.insert(0, best[2]) if back else run.append(best[2])
        paths.append(run)
    d = []
    for run in paths:
        pts = np.array(run); fine = cv2.approxPolyDP(pts.astype(np.float32).reshape(-1, 1, 2), .7, False).reshape(-1, 2); z = np.round(fine).astype(int); z = z[np.r_[True, (np.diff(z, axis=0) != 0).any(1)]]
        if len(z) < 2: continue
        t = f"M{z[0][0]} {z[0][1]}l"; prev = z[0]; bits = []
        for p in z[1:]: bits.append(f"{p[0] - prev[0]} {p[1] - prev[1]}"); prev = p
        d.append(t + " ".join(bits))
    return "".join(d).replace(" -", "-")

def outline(mask, k):
    """A part's edge as a pen would follow it, holes and all, in whole pixels of a picture twice the size."""
    found, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); d = []
    for c in found:
        if cv2.contourArea(c) < 14 * k * k / 9 and len(c) < 26 * k: continue
        z = np.round((cv2.approxPolyDP(c.astype(np.float32), .55 * k, True).reshape(-1, 2) + .5) * 2 / k).astype(int); z = z[np.r_[True, (np.diff(z, axis=0) != 0).any(1)]]
        if len(z) < 3: continue
        step = np.diff(z, axis=0); d.append(f"M{z[0][0]} {z[0][1]}l" + " ".join(f"{x} {y}" for x, y in step) + "z")
    return "".join(d).replace(" -", "-")

quad = lambda cam, q: [[round(float(x) / W, 5), round(float(y) / H, 5)] for x, y, _ in cam.to(np.array(q, float))]
RW = spec["room"]["w"] / 2; frame = lambda i: [[-RW + .03, y, z] for y, z in ((1.83 + (.29 if i < 5 else -.29) + .24, -1.42 - (i % 5) * .76 + .18), (1.83 + (.29 if i < 5 else -.29) + .24, -1.42 - (i % 5) * .76 - .18), (1.83 + (.29 if i < 5 else -.29) - .24, -1.42 - (i % 5) * .76 - .18), (1.83 + (.29 if i < 5 else -.29) - .24, -1.42 - (i % 5) * .76 + .18))]
c1, s1 = math.cos(.1), math.sin(.1); board = lambda x, y: [-.42 + 1.18 + x, 2.2 + .3225 + y * c1 - .0182 * s1, -7.8 + .16 + y * s1 + .0182 * c1]
SIGN = [[-3, 3.7, .104], [3, 3.7, .104], [3, 3.0, .104], [-3, 3.0, .104]]; MENU = [board(-.55, .31), board(.55, .31), board(.55, -.31), board(-.55, -.31)]
if __name__ == "__main__":
    os.makedirs(out, exist_ok=True); keep = ~np.isin(part, GONE); T, Q = tri.reshape(-1, 9)[keep], part[keep]; T, Q = np.concatenate([T.reshape(-1, 3), extra]), np.concatenate([Q, xp])
    for name, v in VIEWS.items():
        if name in ("light", "bare", "glass", "buns"): continue
        cam = Camera(v); depth, _ = cast(cam, T, Q); _, big = cast(cam, T, Q, 3); big[big == P["door"]] = 0; parts = {}
        for q in sorted(set(np.unique(big)) - {0}):
            m = big == q; n = int(m.sum()) // 9
            if n < 60: continue
            ys, xs = np.nonzero(m[::3, ::3]); lo, hi = lambda a: float(np.percentile(a, 1.5)), lambda a: float(np.percentile(a, 98.5)); path = outline(cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)), 3)
            if path: parts[int(q)] = {"box": [round(lo(xs) / W, 4), round(lo(ys) / H, 4), round(hi(xs) / W, 4), round(hi(ys) / H, 4), n], "out": path}
            if int(q) not in GONE and str(q) in spec["lines"] and int(q) in parts: parts[int(q)]["pen"] = drawing(cam, spec["lines"][str(q)], depth)
        # what stands nearest to every bare bit of wall and floor: its shadow and its light go with it
        small = cv2.resize(big, (W // 5, H // 5), interpolation=cv2.INTER_NEAREST); kept = np.isin(small, list(parts)); _, near = cv2.distanceTransformWithLabels((~kept).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); who = np.zeros(near.max() + 1, np.uint8); who[near[kept]] = small[kept]; own = who[near][2::4, 2::4][:54, :82]; LETTER = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_"
        about = {"of": spec["of"], "cam": [*v["eye"], *v["look"], v["fov"]], "parts": parts, "grid": ["".join(LETTER[v] for v in row) for row in own], "horizon": round(float(.5 + cam.sy), 4)}
        if name == "front": about["sign"] = quad(cam, SIGN)
        if name in ("whole", "till", "front"):
            about["menu"] = quad(cam, MENU)
            # a lamp hangs before the screen: how much of it can be seen, so a word on it goes behind the lamp
            a, b, c = cam.local(np.array(MENU[:3], float)); n = np.cross(b - a, c - a); yy, xx = np.mgrid[0:H, 0:W]; ray = np.stack([(xx + .5 - W / 2) / (cam.F * H), (H / 2 - yy - .5) / (cam.F * H) + cam.sy / cam.F, np.ones((H, W))], -1); z = (n @ a) / np.where(abs(ray @ n) < 1e-9, 1e-9, ray @ n)
            on = np.zeros((H, W), np.uint8); cv2.fillPoly(on, [np.round(cam.to(np.array(MENU, float))[:, :2]).astype(np.int32)], 1); clear = on.astype(bool) & (depth * z < 1.02); about["clear"] = outline(cv2.resize(clear.astype(np.uint8), (W * 3, H * 3), interpolation=cv2.INTER_NEAREST), 6) if clear.any() else ""
        if name in ("whole", "wall", "open"): about["frames"] = [quad(cam, frame(i)) for i in range(10)]
        json.dump(about, open(f"{out}/{name}.json", "w"), separators=(",", ":")); print(name, os.path.getsize(f"{out}/{name}.json") // 1000, "KB:", sum(len(p["out"]) for p in parts.values()) // 1000, "outlines,", sum(len(p.get("pen", "")) for p in parts.values()) // 1000, "pen", {NAME.get(k, k): p["box"][4] for k, p in parts.items()}, flush=True)
