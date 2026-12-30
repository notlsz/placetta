"""python3 pack.py <folder of .npz> <out> [names…]: one file a shop. A header (what the page needs to know), then the points and their triangles,
packed small, then the two light pictures as WebP."""
import sys, os, json, struct, zlib, io, glob
import numpy as np, cv2
from PIL import Image

RANGE = dict(day=3.2, night=5.0)


def soft(a):
    """The simulator's grain taken off, the edges kept: each point leans on the neighbors that have about the same light. What no face uses is filled from what is beside it."""
    a = np.nan_to_num(a.astype(np.float32), nan=0, posinf=0).clip(0, 60); full = (a.sum(2) > 1e-5).astype(np.uint8); g = np.log1p(a * 6)
    f = g.copy(); k = np.ones((3, 3), np.float32); m = full.astype(np.float32)
    for _ in range(6):
        w = cv2.filter2D(m, -1, k); q = cv2.filter2D(f * m[..., None], -1, k) / np.maximum(w, 1e-6)[..., None]; e = (m == 0) & (w > 0); f[e] = q[e]; m[e] = 1
    f = cv2.bilateralFilter(f, 5, .16, 2.2); f = cv2.bilateralFilter(f, 5, .10, 1.6); return np.expm1(f) / 6


def webp(a, top, q):
    x = (np.clip(a / top, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8); b = io.BytesIO(); Image.fromarray(x).save(b, "WEBP", quality=q, method=6); return b.getvalue()


def pack(src, out, q=80):
    z = np.load(src); V, uv, li, ls, pm, cols, glow = (z[k] for k in ("V", "uv", "li", "ls", "pm", "cols", "glow")); marks = json.loads(str(z["marks"])); T = len(ls); L = (ls[:, None] + np.arange(3)).reshape(-1); vi = li[L]; mat = np.repeat(pm, 3)
    q16 = np.round(np.clip(uv[L], 0, 1) * 65535).astype(np.uint32); key = np.stack([vi.astype(np.int64), q16[:, 0].astype(np.int64), q16[:, 1].astype(np.int64), mat.astype(np.int64)], 1); u, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
    # corners in the order the triangles first ask for them: the numbers beside each other are alike, and pack smaller
    order = np.full(len(u), -1, np.int64); seen = 0; flat = inv; firsts = np.unique(flat, return_index=True)[1]; perm = np.argsort(firsts); order[perm] = np.arange(len(u)); idx = order[flat].astype(np.uint32); u = u[perm]
    P = V[u[:, 0]]; lo, hi = P.min(0), P.max(0); pos = np.round((P - lo) / (hi - lo) * 65535).astype(np.uint16); tex = u[:, 1:3].astype(np.uint16); c = cols[u[:, 3]]; srgb = np.where(c[:, :3] <= .0031308, c[:, :3] * 12.92, 1.055 * c[:, :3] ** (1 / 2.4) - .055)
    g = glow[u[:, 3]]; e = np.clip(g[:, 3] / 8 * 255, 0, 255); G = np.where(g[:, :3] <= .0031308, g[:, :3] * 12.92, 1.055 * g[:, :3] ** (1 / 2.4) - .055); kind = c[:, 3].astype(np.uint8); shine = (kind == 1) | (kind == 2)
    col = np.column_stack([np.round(np.clip(srgb, 0, 1) * 255), kind]).astype(np.uint8); glo = np.column_stack([np.round(np.clip(G, 0, 1) * 255) * shine[:, None], e * shine]).astype(np.uint8)
    wide = len(u) > 65535; idx = idx.astype(np.uint32 if wide else np.uint16)
    planes = lambda a: b"".join(np.diff(a[:, i].astype(np.int32), prepend=0).astype(np.uint16).view(np.uint8).reshape(-1, 2).T.tobytes() if a.dtype == np.uint16 else a[:, i].tobytes() for i in range(a.shape[1]))   # each number as its step from the one before, high and low halves apart
    d = np.diff(idx.astype(np.int64), prepend=0); zz = ((d << 1) ^ (d >> 63)).astype(np.uint32); iz = zz.view(np.uint8).reshape(-1, 4).T[: (4 if wide else 3)].tobytes()
    mesh = planes(pos) + planes(tex) + planes(col) + planes(glo) + iz; o = zlib.compressobj(9, zlib.DEFLATED, -15); mz = o.compress(mesh) + o.flush()
    day, night = webp(soft(z["day"]), RANGE["day"], q), webp(soft(z["night"]), RANGE["night"], q)
    head = dict(v=len(u), i=len(idx), w=int(wide), lo=[round(float(x), 4) for x in lo], hi=[round(float(x), 4) for x in hi], mesh=len(mz), day=len(day), night=len(night), rd=RANGE["day"], rn=RANGE["night"], marks={})
    for k, v in marks.items(): n = k.rstrip("0123456789"); head["marks"].setdefault(n, []).append(v)
    head["bulbs"] = [[round(float(x), 2) for x in b[:6]] + [round(float(b[6]))] for b in z["bulbs"]]
    h = json.dumps(head, separators=(",", ":")).encode(); h += b" " * (-len(h) % 4); os.makedirs(os.path.dirname(out) or ".", exist_ok=True); open(out, "wb").write(b"SHOP" + struct.pack("<I", len(h)) + h + mz + day + night)
    print(os.path.basename(out), "corners", len(u), "triangles", T, "mesh", len(mz) // 1024, "KB, day", len(day) // 1024, ", night", len(night) // 1024, "= ", (len(mz) + len(day) + len(night)) // 1024, "KB")


if __name__ == "__main__":
    for f in ([f"{sys.argv[1]}/{n}.npz" for n in sys.argv[3:]] or sorted(glob.glob(sys.argv[1] + "/*.npz"))): pack(f, f"{sys.argv[2]}/{os.path.basename(f)[:-4]}.shop")
