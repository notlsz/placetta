"""The way out, every frame of it: each frame is seen again from the two renders nearest to it, by their own depth.
   python3 way.py frames <out dir> <w> <h> <fps> <seconds> [blur samples]   |   python3 way.py still <out dir> <w> <h>"""
import os; REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")); WORK = os.environ.get("DEMO_WORK", "/tmp/film")   # the repo, and the folder the pictures are made in
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from dev import *; import json, glob, cv2, numba as nb, time
B = np.array([.50, .72, 1.25], np.float32); Yv = np.array([.2126, .7152, .0722], np.float32); AMB = .085; SRC = os.environ.get("WAY", WORK + "/out/way/v*.exr")
grade = lambda a: (a * .25 + (a @ Yv)[..., None] * .75) * B
EYE = np.array([(2.35, 1.5, -.85), (1.95, 1.5, .9), (0, 1.5, 3.9), (0, 1.42, 9.2)]); LOOK = np.array([(-1.35, 1.28, -6.1), (-1.2, 1.35, -5.6), (0, 1.6, -3.0), (0, 1.52, -2.0)])
def bez(p, s): u = 1 - s; return u ** 3 * p[0] + 3 * u * u * s * p[1] + 3 * u * s * s * p[2] + s ** 3 * p[3]
def cam(s, w, h):
    e, l, fov = bez(EYE, s), bez(LOOK, s), 50 - 8 * s; dx, dz = l[0] - e[0], l[2] - e[2]; n = math.hypot(dx, dz); f = np.array([dx / n, 0, dz / n]); r = np.array([-f[2], 0, f[0]]); t = math.tan(math.radians(fov) / 2)
    return np.array([*e, *f, *r, (l[1] - e[1]) / n, t, t * w / h], np.float64)
import math
@nb.njit(parallel=True, fastmath=True, cache=True)
def to_world(z, c):   # each pixel's point in the shop
    h, w = z.shape; o = np.empty((h, w, 3), np.float32)
    for y in nb.prange(h):
        ny = 1 - 2 * (y + .5) / h
        for x in range(w):
            Z = z[y, x]; X = Z * (2 * (x + .5) / w - 1) * c[11]; Y = Z * (ny * c[10] + c[9]); o[y, x, 0] = c[0] + X * c[6] + Z * c[3]; o[y, x, 1] = c[1] + Y; o[y, x, 2] = c[2] + X * c[8] + Z * c[5]
    return o
@nb.njit(parallel=True, fastmath=True, cache=True)
def project(P, c, h, w):
    H, W = P.shape[:2]; o = np.empty((H, W, 3), np.float32)
    for y in nb.prange(H):
        for x in range(W):
            dx, dy, dz = P[y, x, 0] - c[0], P[y, x, 1] - c[1], P[y, x, 2] - c[2]; Z = dx * c[3] + dz * c[5]
            if Z < .03: o[y, x, 2] = -1; continue
            o[y, x, 0] = ((dx * c[6] + dz * c[8]) / Z / c[11] + 1) * .5 * w - .5; o[y, x, 1] = (1 - (dy / Z - c[9]) / c[10]) * .5 * h - .5; o[y, x, 2] = Z
    return o
@nb.njit(fastmath=True, cache=True)
def tri(D, ax, ay, az, bx, by, bz, cx, cy, cz):
    h, w = D.shape; x0, x1 = max(0, int(np.ceil(min(ax, bx, cx) - 1e-3))), min(w - 1, int(np.floor(max(ax, bx, cx) + 1e-3))); y0, y1 = max(0, int(np.ceil(min(ay, by, cy) - 1e-3))), min(h - 1, int(np.floor(max(ay, by, cy) + 1e-3)))
    if x1 < x0 or y1 < y0 or x1 - x0 > 400 or y1 - y0 > 400: return
    d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
    if abs(d) < 1e-9: return
    ia, ib, ic = 1 / az, 1 / bz, 1 / cz
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            v = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / d; t = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / d
            if v < -1e-3 or t < -1e-3 or v + t > 1.001: continue
            Z = 1 / (ia + v * (ib - ia) + t * (ic - ia))
            if Z < D[y, x]: D[y, x] = Z
@nb.njit(fastmath=True, cache=True)
def splat(P, ZS, c, D):   # the surfaces this render saw, drawn again as cloth between its pixels, torn where one thing ends and another begins
    h, w = D.shape; q = project(P, c, h, w); H, W = ZS.shape
    for y in range(H - 1):
        for x in range(W - 1):
            a, b, e, f = ZS[y, x], ZS[y, x + 1], ZS[y + 1, x], ZS[y + 1, x + 1]; lo, hi = min(a, b, e, f), max(a, b, e, f)
            if q[y, x, 2] < 0 or q[y, x + 1, 2] < 0 or q[y + 1, x, 2] < 0 or q[y + 1, x + 1, 2] < 0: continue
            if hi - lo < .05 * lo + .02:
                A, B_, E_, F = q[y, x], q[y, x + 1], q[y + 1, x], q[y + 1, x + 1]
                tri(D, A[0], A[1], A[2], B_[0], B_[1], B_[2], E_[0], E_[1], E_[2]); tri(D, B_[0], B_[1], B_[2], F[0], F[1], F[2], E_[0], E_[1], E_[2])
            else:   # an edge: each pixel by itself, half its own size around it
                for (j, i) in ((y, x), (y, x + 1), (y + 1, x), (y + 1, x + 1)):
                    r = q[j, i]; k = .55 * w / W * ZS[j, i] / r[2]; x0, x1, y0, y1 = int(np.ceil(r[0] - k)), int(np.floor(r[0] + k)), int(np.ceil(r[1] - k)), int(np.floor(r[1] + k))
                    for yy in range(max(0, y0), min(h - 1, y1) + 1):
                        for xx in range(max(0, x0), min(w - 1, x1) + 1):
                            if r[2] < D[yy, xx]: D[yy, xx] = r[2]
@nb.njit(parallel=True, fastmath=True, cache=True)
def gather(D, c, CA, ZA, ca, EA, CB, ZB, cb, EB, al, out, seen):
    h, w = D.shape
    for y in nb.prange(h):
        ny = 1 - 2 * (y + .5) / h
        for x in range(w):
            Z = D[y, x]; X = Z * (2 * (x + .5) / w - 1) * c[11]; Y = Z * (ny * c[10] + c[9]); px = c[0] + X * c[6] + Z * c[3]; py = c[1] + Y; pz = c[2] + X * c[8] + Z * c[5]
            s0 = s1 = s2 = sw = 0.0; b0 = b1 = b2 = 0.0; be = 1e9; best = 0.0
            for k in range(2):
                C, ZZ, m, wt, EE = (CA, ZA, ca, 1 - al, EA) if k == 0 else (CB, ZB, cb, al, EB)
                dx, dy, dz = px - m[0], py - m[1], pz - m[2]; q = dx * m[3] + dz * m[5]
                if q < .02: continue
                H, W = ZZ.shape; u = ((dx * m[6] + dz * m[8]) / q / m[11] + 1) * .5 * W - .5; v = (1 - (dy / q - m[9]) / m[10]) * .5 * H - .5
                if u < -.5 or v < -.5 or u > W - .5 or v > H - .5: continue
                u = min(max(u, 0.0), W - 1.001); v = min(max(v, 0.0), H - 1.001); i, j = int(u), int(v); fu, fv = u - i, v - j
                e0 = abs(ZZ[j, i] - q); e1 = abs(ZZ[j, i + 1] - q); e2 = abs(ZZ[j + 1, i] - q); e3 = abs(ZZ[j + 1, i + 1] - q); tol = .02 * q + .03
                w0 = (1 - fu) * (1 - fv) * (EE[j, i] if e0 < tol else 1e-6); w1 = fu * (1 - fv) * (EE[j, i + 1] if e1 < tol else 1e-6); w2 = (1 - fu) * fv * (EE[j + 1, i] if e2 < tol else 1e-6); w3 = fu * fv * (EE[j + 1, i + 1] if e3 < tol else 1e-6); ws = w0 + w1 + w2 + w3
                if ws < 1e-12: continue
                r = (w0 * C[j, i, 0] + w1 * C[j, i + 1, 0] + w2 * C[j + 1, i, 0] + w3 * C[j + 1, i + 1, 0]) / ws; g = (w0 * C[j, i, 1] + w1 * C[j, i + 1, 1] + w2 * C[j + 1, i, 1] + w3 * C[j + 1, i + 1, 1]) / ws; bl = (w0 * C[j, i, 2] + w1 * C[j, i + 1, 2] + w2 * C[j + 1, i, 2] + w3 * C[j + 1, i + 1, 2]) / ws
                e = min(e0, e1, e2, e3)
                if e < be: be = e; b0, b1, b2 = r, g, bl
                best = max(best, ws)
                if ws > 2e-4: ww = (wt + 1e-3) * ws; s0 += ww * r; s1 += ww * g; s2 += ww * bl; sw += ww
            if sw > 0: out[y, x, 0] = s0 / sw; out[y, x, 1] = s1 / sw; out[y, x, 2] = s2 / sw; seen[y, x] = 1 if best > .2 else 0
            elif be < 1e8: out[y, x, 0] = b0; out[y, x, 1] = b1; out[y, x, 2] = b2; seen[y, x] = 0
@nb.njit(cache=True)
def isglass(X, Y, Z):   # the panes of the front, and the one in the door that stands open: where the set has them
    if -.103 < Z < -.077 and .454 < Y < 2.876 and -2.926 < X < 2.926: return abs(X + .565) > .004 and abs(X - .635) > .004 and abs(Y - 2.32) > .004   # not the frame's own inner faces: those are wood
    u = X + .555; v = Z + .11; a = u * .2092 - v * .9779; d = u * .9779 + v * .2092
    return -.012 < d < .012 and .004 < a < 1.026 and .214 < Y < 2.226
@nb.njit(parallel=True, cache=True)
def despeckle(z, P):   # a pixel that caught a pane takes the depth of what's behind it; a thread of a lamp stays a thread
    h, w = z.shape; o = z.copy(); G = np.empty((h, w), np.uint8)
    for y in nb.prange(h):
        for x in range(w): G[y, x] = 1 if isglass(P[y, x, 0], P[y, x, 1], P[y, x, 2]) else 0
    for y in nb.prange(h):
        t = np.empty(1200, np.float32)
        for x in range(w):
            c = z[y, x]
            if G[y, x]:
                for R in (2, 4, 8, 16):
                    n = 0
                    for j in range(max(0, y - R), min(h, y + R + 1)):
                        for i in range(max(0, x - R), min(w, x + R + 1)):
                            if not G[j, i] and z[j, i] > c * 1.01: t[n] = z[j, i]; n += 1
                    if n >= 5: o[y, x] = np.median(t[:n]); break
                continue
            near = 0; n = 0
            for j in range(max(0, y - 2), min(h, y + 3)):
                for i in range(max(0, x - 2), min(w, x + 3)):
                    q = z[j, i]
                    if abs(q - c) < .03 * c + .02: near += 1
                    elif not G[j, i]: t[n] = q; n += 1
            if n and near < 4: o[y, x] = np.median(t[:n])
    return o
@nb.njit(parallel=True, cache=True)
def edges(z):   # beside a nearer thing a pixel's color is part of that thing: it's only used when no other view knows better
    h, w = z.shape; o = np.ones((h, w), np.float32)
    for y in nb.prange(h):
        for x in range(w):
            m = z[y, x]
            for j in range(max(0, y - 2), min(h, y + 3)):
                for i in range(max(0, x - 2), min(w, x + 3)):
                    if z[j, i] < m: m = z[j, i]
            if z[y, x] > 1.04 * m + .03: o[y, x] = .002
    return o
@nb.njit(parallel=True, fastmath=True, cache=True)
def unname(C, P, c):   # the render's own letters left a shadow on the board: the board is put back from its two ends, for whatever name goes on it
    h, w = C.shape[:2]; o = C.copy()
    for y in nb.prange(h):
        for x in range(w):
            X, Y, Z = P[y, x, 0], P[y, x, 1], P[y, x, 2]
            if Z < .02 or Z > .34 or X < -1.5 or X > 1.5 or Y < 3.0 or Y > 3.80: continue
            s0 = s1 = s2 = sw = 0.0
            for k in range(2):
                for m in range(5):
                    xs = (-1.55 - .06 * m) if k == 0 else (1.55 + .06 * m); wt = (1.5 - X) / 3 if k == 0 else (X + 1.5) / 3
                    dx, dy, dz = xs - c[0], Y - c[1], Z - c[2]; q = dx * c[3] + dz * c[5]
                    if q < .05: continue
                    u = ((dx * c[6] + dz * c[8]) / q / c[11] + 1) * .5 * w - .5; v = (1 - (dy / q - c[9]) / c[10]) * .5 * h - .5; i, j = int(round(u)), int(round(v))
                    if i < 0 or j < 0 or i >= w or j >= h: continue
                    if abs(P[j, i, 2] - Z) > .08: continue
                    s0 += wt * C[j, i, 0]; s1 += wt * C[j, i, 1]; s2 += wt * C[j, i, 2]; sw += wt
            if sw > 1e-4: o[y, x, 0] = s0 / sw; o[y, x, 1] = s1 / sw; o[y, x, 2] = s2 / sw
    return o
_c = {}
def load(path):
    if path in _c: return _c[path]
    if len(_c) > 3: _c.pop(next(iter(_c)))
    d = layers(path, path[:-4] + ".npz"); z = np.nan_to_num(d["_z"].astype(np.float32), nan=60, posinf=60); z = np.where((z > 60) | (z <= 0), 60, z).astype(np.float32); PZ = None; c = (np.nan_to_num(d["lamps"]).astype(np.float32) + AMB * grade(np.nan_to_num(d["amb"]).astype(np.float32))); s = json.load(open((path[:-4] + ".json") if os.path.exists(path[:-4] + ".json") else path + ".json"))["s"]; m = cam(s, z.shape[1], z.shape[0]); z = despeckle(z, to_world(z, m)); P = to_world(z, m); v = (s, unname(np.maximum(c, 0), P, m), z, m, P, edges(z)); _c[path] = v; return v
def views(): return sorted(((json.load(open((p[:-4] + ".json") if os.path.exists(p[:-4] + ".json") else p + ".json"))["s"], p) for p in glob.glob(SRC) if ".part." not in p))
def see(s, w, h, ss=2):
    V = views(); a = max((v for v in V if v[0] <= s + 1e-9), default=V[0]); b = min((v for v in V if v[0] >= s - 1e-9), default=V[-1]); A, C = load(a[1]), load(b[1]); al = 0 if b[0] - a[0] < 1e-9 else (s - a[0]) / (b[0] - a[0]); W, H = w * ss, h * ss; c = cam(s, W, H); D = np.full((H, W), 1e9, np.float32)
    splat(A[4], A[2], c, D)
    if b[1] != a[1]: splat(C[4], C[2], c, D)
    if ss > 1 or True:   # cracks between splats take the farther of what's beside them
        hole = D > 1e8
        for _ in range(6):
            if not hole.any(): break
            N = np.where(hole, 0, D); m = cv2.dilate(N, np.ones((3, 3), np.uint8)); D = np.where(hole & (m > 0), m, D); hole = D > 1e8
        D = np.where(D > 1e8, 60, D).astype(np.float32)
    out = np.zeros((H, W, 3), np.float32); seen = np.zeros((H, W), np.uint8); gather(D, c, A[1], A[2], A[3], A[5], C[1], C[2], C[3], C[5], al, out, seen)
    ok = seen.astype(np.float32); full = float(seen.mean())   # what no view saw cleanly is drawn in from beside it
    for r in (5, 11, 23, 47):
        if ok.min() > 0: break
        W_ = cv2.blur(ok, (r, r)); B_ = cv2.blur(out * ok[..., None], (r, r)); m = (ok == 0) & (W_ > .12); out[m] = B_[m] / W_[m][:, None]; ok[m] = 1
    return cv2.resize(out, (w, h), interpolation=cv2.INTER_AREA), full
K = 400.0
def enc(c, m, k): return (np.clip(np.log2(1 + k * np.minimum(c, m)) / np.log2(1 + k * m), 0, 1) * 255 + .5).astype(np.uint8)
sm5 = lambda x: (lambda t: t * t * t * (t * (6 * t - 15) + 10))(min(1, max(0, x)))
if __name__ == "__main__":
    how, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True); w, h = int(sys.argv[3]), int(sys.argv[4]); MX = 24.0; KK = 333.0
    if how == "frames":
        fps, sec, nb_ = int(sys.argv[5]), float(sys.argv[6]), int(sys.argv[7]) if len(sys.argv) > 7 else 1; n = int(round(fps * sec)) + 1; t0 = time.time()
        from PIL import Image
        for i in range(n):
            f = f"{out}/f{i:03d}.png"
            if os.path.exists(f): continue
            acc = 0
            for j in range(nb_): c, ok = see(sm5((i + (j / nb_ - .25 if nb_ > 1 else 0) * .5) / (n - 1)), w, h); acc = acc + c / nb_
            Image.fromarray(enc(acc, MX, KK)).save(f, compress_level=1)
            if i % 20 == 0: print(i, n, f"{ok:.4f}", f"{time.time() - t0:.0f}s", flush=True)
        json.dump({"n": n, "fps": fps, "q0": [KK, math.log2(1 + KK * MX)]}, open(out + "/frames.json", "w"))
    if how == "still":
        from PIL import Image
        p = [v for v in views() if abs(v[0] - 1) < 1e-6][0][1]; d = layers(p, p[:-4] + ".npz"); fit = lambda c: cv2.resize(np.maximum(np.nan_to_num(c.astype(np.float32)), 0), (w, h), interpolation=cv2.INTER_AREA); meta = {}; c1 = cam(1.0, w, h)
        def at(q):   # a point of the shop, in this picture
            dx, dy, dz = q[0] - c1[0], q[1] - c1[1], q[2] - c1[2]; Z = dx * c1[3] + dz * c1[5]; return (((dx * c1[6] + dz * c1[8]) / Z / c1[11] + 1) * .5 * w, (1 - (dy / Z - c1[9]) / c1[10]) * .5 * h)
        def area(x0, x1, y0, y1, z, soft): m = np.zeros((h, w), np.float32); a, b = at((x0, y1, z)), at((x1, y0, z)); m[max(0, int(a[1])):int(b[1]), max(0, int(a[0])):int(b[0])] = 1; return cv2.GaussianBlur(m, (0, 0), soft)[..., None] if soft else m[..., None]
        sign = fit(d["sign"]); board = area(-2.98, 2.98, 3.03, 3.80, .17, 1.2); wide = cv2.GaussianBlur(sign * board, (0, 0), sigmaX=w * .055, sigmaY=h * .016); sign = sign * (1 - board) + board * wide * .55   # the light of any name on the board, not of one
        neon = area(-2.28, -1.28, 1.76, 2.20, -.20, 5); sign = sign * (1 - neon * .62)
        z1 = np.where(np.isfinite(d["_z"]) & (d["_z"] > 0) & (d["_z"] < 60), d["_z"], 60).astype(np.float32); c2 = cam(1.0, z1.shape[1], z1.shape[0]); z1 = despeckle(z1, to_world(z1, c2)); P1 = to_world(z1, c2); clear = lambda c: unname(np.maximum(np.nan_to_num(c.astype(np.float32)), 0), P1, c2)
        for n, c in (("amb", grade(fit(clear(d["amb"])))), ("lamps", fit(clear(d["lamps"]))), ("sign", sign)):
            m = float(np.percentile(c.max(-1), 99.98)); k = 4000 / m; e = enc(c, m, k); Image.fromarray(np.concatenate([e[..., 0], e[..., 1], e[..., 2]], 0)).convert("RGB").save(f"{out}/{n}.webp", quality=91, method=6); meta[n] = [k, math.log2(1 + k * m)]
        json.dump(meta, open(out + "/still.json", "w")); print(meta)
