"""The hero's film, made again from its own footage: held still, read the right way round, and without a seam.
   The clip was mirrored (every sign in it read backwards), drifted 22 px as the hand moved, and began and ended in black,
   so the page's first picture blinked black when the film took over and again every 16 seconds."""
import cv2, numpy as np, subprocess, sys
SRC = sys.argv[1]; OUT = sys.argv[2]; W, H = 1600, 900
def frames():
    c = cv2.VideoCapture(SRC)
    while True:
        ok, f = c.read()
        if not ok: return
        yield f
# 1. where the camera was, frame by frame, against the middle of the clip
REF = 200; grays = []; 
for i, f in enumerate(frames()): grays.append(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY))
ref = grays[REF]; mask = np.zeros((H, W), np.uint8); mask[40:372, 40:1560] = 255      # the front above anybody's head
p0 = cv2.goodFeaturesToTrack(ref, 1200, .006, 7, mask=mask); T = []
for i, g in enumerate(grays):
    gain = max(1.0, float(ref.mean()) / max(1.0, float(g.mean()))); q = cv2.convertScaleAbs(g, alpha=min(4, gain))
    p1, st, _ = cv2.calcOpticalFlowPyrLK(ref, q, p0, None, winSize=(41, 41), maxLevel=4); b, st2, _ = cv2.calcOpticalFlowPyrLK(q, ref, p1, None, winSize=(41, 41), maxLevel=4)
    ok = (st[:, 0] == 1) & (st2[:, 0] == 1) & (np.abs(p0 - b).reshape(-1, 2).max(-1) < 1); M = cv2.estimateAffinePartial2D(p1[ok], p0[ok], method=cv2.RANSAC, ransacReprojThreshold=1.0, maxIters=6000, confidence=.999)[0] if ok.sum() > 30 else None
    if M is None and 17 <= i < 384: print('no fix at', i, ok.sum())
    T.append(M if M is not None else T[-1] if T else np.float64([[1, 0, 0], [0, 1, 0]]))
T = np.array(T); A, B = 17, 384
k = 4; S = T.copy()      # the last tenth of a pixel of jitter goes
for r in range(2):
    for c in range(3): S[A:B, r, c] = np.convolve(np.pad(T[A:B, r, c], k, mode="edge"), np.ones(2 * k + 1) / (2 * k + 1), mode="valid")
resid = np.abs(T[A:B] - S[A:B])[:, :, 2].max(); print("shift", T[A][:, 2].round(1), T[B - 1][:, 2].round(1), "scale", np.hypot(T[A:B, 0, 0], T[A:B, 1, 0]).min().round(4), np.hypot(T[A:B, 0, 0], T[A:B, 1, 0]).max().round(4), "jitter", resid.round(2))
warp = lambda f, i: cv2.warpAffine(f, S[i], (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
# what every frame has: the crop
cov = np.full((H, W), 255, np.uint8)
for i in range(A, B): cov = cv2.min(cov, cv2.warpAffine(np.full((H, W), 255, np.uint8), S[i], (W, H)))
ys, xs = np.where(cov[H // 2, :] > 250)[0], None; x0, x1 = np.where(cov[H // 2] > 250)[0][[0, -1]]; y0, y1 = np.where(cov[:, W // 2] > 250)[0][[0, -1]]; x0 += 2; y0 += 2; x1 -= 2; y1 -= 2
cw, ch = x1 - x0, y1 - y0; s = min(cw / 16, ch / 9); cw, ch = int(s * 16) // 2 * 2, int(s * 9) // 2 * 2; cx, cy = (x0 + x1) // 2, (y0 + y1) // 2; x0, y0 = cx - cw // 2, cy - ch // 2; print("crop", x0, y0, cw, ch)
# 2. the street with nobody in it, and the sign's letters
sample = np.stack([warp(f, i) for i, f in enumerate(frames()) if A <= i < B and i % 9 == 0]); med = np.median(sample, axis=0).astype(np.uint8); del sample
# the shop's own name on its window is another business's: the glass over it, filled down each column from the clear
# glass above and below, so the seams of the wall behind it run on
X0, X1, Y0, Y1 = 616, 874, 374, 411; clean = med.copy(); up = med[371:374, X0:X1].mean(axis=0); low = med[Y1 + 1:Y1 + 5, X0:X1].mean(axis=0)
for y in range(Y0, Y1 + 1): t = (y - Y0 + 1) / (Y1 - Y0 + 2); clean[y, X0:X1] = up * (1 - t) + low * t
m = np.zeros((H, W), np.uint8); m[Y0:Y1 + 1, X0:X1] = 255; m = cv2.GaussianBlur(m, (0, 0), 1.0); m[:Y0 - 1] = 0
def make(f, i):
    w = warp(f, i); r = (slice(320, 460), slice(560, 930)); d = np.zeros((H, W), np.uint8); d[r] = cv2.absdiff(cv2.GaussianBlur(w[r], (0, 0), 7), cv2.GaussianBlur(med[r], (0, 0), 7)).max(axis=2)      # a letter moved half a pixel is nothing, a head in front of the glass is a lot
    a = cv2.multiply(m[r], cv2.inRange(d[r], 0, 40), scale=1 / 255.); a = cv2.GaussianBlur(a, (0, 0), 1.2)[..., None].astype(np.float32) / 255
    w[r] = np.clip(w[r] * (1 - a) + (clean[r].astype(np.float32) + cv2.GaussianBlur(w[r].astype(np.float32) - med[r], (0, 0), 7) * .8) * a, 0, 255).astype(np.uint8)
    w = w[y0:y0 + ch, x0:x0 + cw]; return cv2.flip(cv2.resize(w, (W, H), interpolation=cv2.INTER_CUBIC), 1)
if OUT.endswith(".npy"):      # every frame as it is, for clean.py, which takes the other brands off and closes the loop itself
    o = np.lib.format.open_memmap(OUT, mode="w+", dtype=np.uint8, shape=(B - A, H, W, 3))
    for i, f in enumerate(frames()):
        if A <= i < B: o[i - A] = make(f, i)
    o.flush(); print("frames", B - A); sys.exit(0)
# 3. where the loop closes: two moments with the street as empty as it gets
F, E_ = int(sys.argv[3]) if len(sys.argv) > 3 else A, int(sys.argv[4]) if len(sys.argv) > 4 else B - 1; X = 30
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "25", "-i", "-", "-c:v", "libx264", "-qp", "8", "-preset", "veryfast", "-pix_fmt", "yuv420p", OUT], stdin=subprocess.PIPE)
head = []; n = 0
for i, f in enumerate(frames()):
    if i < F or i > E_: continue
    v = make(f, i)
    if i < F + X: head.append(v); continue            # the first second is kept for the end, where it fades in over the last
    if i > E_ - X: t = (i - (E_ - X)) / X; t = t * t * (3 - 2 * t); v = cv2.addWeighted(v, 1 - t, head[min(X - 1, i - (E_ - X) - 1)], t, 0)
    p.stdin.write(v.tobytes()); n += 1
p.stdin.close(); p.wait(); print("frames", n, n / 25, "s")
