"""The street again, with nobody else's brand in it and no ghosts in the loop:
     python3 scripts/art/street/clean.py frames.npy master.mp4      (frames.npy is what `street.py <clip> frames.npy` writes)

   1. The shop on the first screen carries the visitor's own name (site/landing.js, "The sign"), so another business's
      drawings cannot stand beside it: the figure drawn on the left window, the mark on the light box, the painted figures
      on the wall next door and the CLOSED sticker on the way in come off. The door's band said EXIT; it says OPEN.
      Whoever walks past still walks in front of all of it.
   2. The film used to close its loop with a one second dissolve, two crowds showing through each other. Now it closes
      behind somebody: one walker passes in front of another, and by the time the second comes out from behind her he is
      the one from the clip's beginning. Nothing dissolves but the light on the wall."""
import cv2, numpy as np, subprocess, sys
SRC, OUT = sys.argv[1], sys.argv[2]
fr = np.load(SRC, mmap_mode="r"); N, H, W = fr.shape[:3]; F0 = 17                # frame n of the file is frame n + 17 of the clip
f32 = np.float32; G = lambda v, s: cv2.GaussianBlur(v, (0, 0), s); step = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1)
E = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); u8 = lambda v: np.clip(v, 0, 255).astype(np.uint8)
med = np.median(fr[::6], axis=0).astype(np.uint8)                                 # the street with nobody passing

# ------------------------------------------------------------------ the left window: held still by itself, then its glass wiped
WY, WX, WH, WW, REF = 350, 325, 300, 340, 130                                     # it drifts five pixels against the front of the shop
ref = cv2.cvtColor(fr[REF], cv2.COLOR_BGR2GRAY); m = np.zeros_like(ref); m[380:640, 345:520] = 255
p0 = cv2.goodFeaturesToTrack(ref, 400, .01, 5, mask=m); D = np.full((N, 2), np.nan)
for i in range(N):
    g = cv2.cvtColor(fr[i], cv2.COLOR_BGR2GRAY); o = dict(winSize=(21, 21), maxLevel=3)
    p1, s1, _ = cv2.calcOpticalFlowPyrLK(ref, g, p0, None, **o); b, s2, _ = cv2.calcOpticalFlowPyrLK(g, ref, p1, None, **o)
    ok = (s1[:, 0] == 1) & (s2[:, 0] == 1) & (np.abs(p0 - b).reshape(-1, 2).max(-1) < .6)
    if ok.sum() > 40: D[i] = np.median((p1 - p0).reshape(-1, 2)[ok], axis=0)
for c in (0, 1):                                                                  # a passer-by pulls the median: keep what agrees with its neighbours
    v = D[:, c]; near = np.array([np.nanmedian(v[max(0, i - 9):i + 10]) for i in range(N)]); bad = np.isnan(v) | (np.abs(v - near) > .6)
    v[bad] = np.interp(np.where(bad)[0], np.where(~bad)[0], v[~bad]); D[:, c] = np.convolve(np.pad(v, 6, mode="edge"), np.ones(13) / 13, "valid")
print("the window drifts", D.min(0).round(1), "to", D.max(0).round(1))
still = lambda i: cv2.warpAffine(fr[i], f32([[1, 0, -D[i, 0]], [0, 1, -D[i, 1]]]), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)[WY:WY + WH, WX:WX + WW]
W0 = np.median(np.stack([still(i) for i in range(0, N, 4)]), axis=0).astype(np.uint8); g = cv2.cvtColor(W0, cv2.COLOR_BGR2GRAY)
STROKES = [   # the drawing, stroke by stroke, in pixels of the window at four times its size
 [(415,370),(430,335),(470,318),(510,308),(545,310),(570,325),(592,345)],[(410,385),(440,365),(500,350),(560,345),(600,350),(635,370),(648,390),(650,402),(620,412),(615,422),(628,430)],
 [(395,455),(420,415),(460,390),(520,378),(580,382),(620,392),(645,398)],[(415,370),(410,395),(395,430),(395,460),(405,465)],[(530,320),(560,335),(590,345)],[(425,350),(445,330),(480,322)],
 [(508,427),(518,417),(528,427),(518,437),(508,427)],[(585,456),(610,440),(634,456),(610,472),(585,456),(634,456)],[(576,478),(592,488),(608,478),(630,480)],
 [(628,415),(640,430),(655,460),(652,490),(635,515),(618,535),(615,565)],[(440,395),(415,440),(400,490),(385,550),(370,610),(360,680),(352,760),(350,850),(350,940),(365,990),(395,1030)],
 [(615,565),(580,560),(550,580),(535,610),(530,680),(525,760),(510,820),(485,880),(468,940),(470,990),(490,1025),(515,1040)],[(615,535),(620,580),(630,640),(642,720),(645,820),(635,900),(610,970),(570,1015),(520,1040)],
 [(385,550),(420,540),(450,550),(475,580),(485,620)],[(385,580),(420,575),(450,590),(470,615),(480,680),(490,740),(495,775),(480,790),(455,765),(435,720),(422,680),(415,645)],
 [(630,600),(680,640),(725,685),(735,715),(728,745),(700,735),(650,700)],[(700,745),(700,800),(692,880),(695,1000),(695,1085),(712,1085),(718,1000),(715,900),(720,830),(750,795),(745,785),(725,790),(722,745)],
 [(280,447),(248,470),(240,505),(250,545),(280,565),(305,550),(315,510),(305,470),(280,447)],[(268,490),(285,485),(297,505),(290,530),(272,525),(264,500)],[(290,448),(400,460)],[(300,560),(375,572)],[(310,565),(300,640)],
 [(355,660),(300,645),(270,660),(262,700),(258,780),(262,820),(285,835),(350,835)],[(265,740),(300,745),(306,780),(303,830)],[(280,680),(278,710)],
 [(340,945),(270,980),(200,1005),(110,1015),(98,1028),(130,1045),(250,1055),(330,1045),(390,1022)]]
big = np.zeros((WH * 4, WW * 4), np.uint8)
for s in STROKES: cv2.polylines(big, [np.array(s, np.int32)], False, 255, 26, cv2.LINE_AA)
near = cv2.resize(big, (WW, WH), interpolation=cv2.INTER_AREA) > 40; dark = cv2.morphologyEx(g, cv2.MORPH_CLOSE, E(11)) - g
low = np.zeros_like(g); low[178:284, 86:190] = 1                                  # the counter's plain front: whatever is dark there is the drawing
m = ((dark > 16) & (near | (low > 0))).astype(np.uint8) * 255; big[:] = 0
for c, a in (((610, 456), (30, 22)), ((518, 427), (15, 15)), ((210, 312), (36, 52))): cv2.ellipse(big, c, a, 0, 0, 360, 255, -1)      # its nose, its eye, and the CLOSED sticker
m = (cv2.max(m, cv2.resize(big, (WW, WH), interpolation=cv2.INTER_AREA)) > 90).astype(np.uint8) * 255; m = cv2.dilate(cv2.dilate(m, E(3)), E(3))
f = W0.astype(f32); src = f.copy(); mb = m.copy()
for x in range(74, 89):                                                           # the door's dark frame: whatever crosses it is taken out along the frame
    col = m[:, x] > 0; ok, bad = np.where(~col)[0], np.where(col)[0]
    for c in range(3): f[bad, x, c] = np.interp(bad, ok, cv2.GaussianBlur(src[:, x:x + 1, c], (1, 5), 1.2)[:, 0][ok])
mb[:, 74:89] = 0; k = (mb == 0).astype(f32); soft = lambda s: G(f * k[..., None], s) / np.maximum(G(k, s), 1e-4)[..., None]
s = np.where(G(k, 3.2)[..., None] > .12, soft(3.2), soft(9)); plain = np.zeros_like(m); plain[182:262, 86:200] = 1
edge = cv2.inpaint(u8(f), mb, 3, cv2.INPAINT_NS).astype(f32); wc = f.copy(); sel = mb > 0; wc[sel] = edge[sel]; p = sel & (plain > 0); wc[p] = s[p]
y0, y1, xa, xb, off = 262, 284, 92, 198, 104                                      # the mat at the window's foot runs on, from its own texture beside it
t = wc[y0:y1, xa + off:xb + off].copy(); row = wc[y0:y1, 200:214].mean(axis=1, keepdims=True); u = np.linspace(0, 1, xb - xa)[None, :, None]
new = row * f32([.97, .95, .96]) * (1 - u) + row * u + (t - cv2.blur(t, (41, 1))) * .9; a = np.ones((y1 - y0, xb - xa), f32); a[:, :8] *= np.linspace(0, 1, 8); a[:, -6:] *= np.linspace(1, 0, 6); a[:3] *= np.linspace(0, 1, 3)[:, None]
wc[y0:y1, xa:xb] = wc[y0:y1, xa:xb] * (1 - a[..., None]) + new * a[..., None]; wc[sel] += (G(np.random.default_rng(4).normal(0, 1, m.shape).astype(f32), .8) * 1.6)[sel][:, None]
mat = np.zeros_like(m); mat[y0:y1, xa:xb] = 255; WA = G(cv2.max(m, mat), 1.0).astype(f32) / 255; WC = np.clip(wc, 0, 255)

# ------------------------------------------------------------------ the wall next door: three painted figures off, its glass, seams and light stay
MY, MX, MH, MW = 205, 1292, 167, 308; M0 = med[MY:MY + MH, MX:MX + MW]
FIGURES = [[(1322,345),(1318,300),(1332,268),(1342,236),(1368,228),(1392,238),(1398,256),(1408,248),(1420,262),(1408,286),(1392,296),(1398,312),(1406,326),(1392,346),(1360,342),(1330,350)],
 [(1396,292),(1408,268),(1428,248),(1456,244),(1480,256),(1486,282),(1502,288),(1502,308),(1488,328),(1470,330),(1448,336),(1436,336),(1430,352),(1412,346),(1404,322)],
 [(1492,320),(1500,300),(1512,298),(1498,276),(1506,266),(1524,284),(1530,256),(1546,242),(1562,248),(1574,238),(1590,244),(1600,252),(1600,326),(1582,331),(1558,327),(1530,318),(1510,326)]]
z = np.zeros((H, W), np.uint8)
for q in FIGURES: cv2.fillPoly(z, [np.array(q, np.int32)], 255)
z = cv2.dilate(z, E(7))[MY:MY + MH, MX:MX + MW]
def membrane(img, hole):                                                          # the smoothest surface through what is round it, solved coarse to fine
    lv = [(img, hole)]
    while min(lv[-1][0].shape[:2]) > 20:
        a, q = lv[-1]; k = (q == 0).astype(f32); sz = (a.shape[1] // 2, a.shape[0] // 2); wk = cv2.resize(k, sz, interpolation=cv2.INTER_AREA)
        lv.append((cv2.resize(a * k[..., None], sz, interpolation=cv2.INTER_AREA) / np.maximum(wk, 1e-3)[..., None], (wk < .25).astype(np.uint8)))
    x = None
    for a, q in reversed(lv):
        q = q > 0; x = a.copy() if x is None else np.where(q[..., None], cv2.resize(x, (a.shape[1], a.shape[0])), a)
        for _ in range(500 if q.any() else 0): b = cv2.blur(x, (3, 3)); x[q] = b[q]
    return x
r = M0.astype(f32); seams = [1377 - MX, 1519 - MX]; z2 = z.copy()
for c in seams: z2[:, max(0, c - 6):c + 7] = 255
surf = membrane(r, z2)
for c, (lo, hi) in zip(seams, ((140, 157), (46, 138))):                           # a seam's own light and dark, read where the wall is clear
    a, b = c - 6, c + 7; rows = np.where((z[:, a:b].max(axis=1) == 0) & (np.arange(MH) > lo) & (np.arange(MH) < hi))[0]
    line = 1 + (np.median((r[rows][:, a:b] + 3) / (surf[rows][:, a:b] + 3), axis=0) - 1) * (np.hanning(b - a + 2)[1:-1] ** .35)[:, None]
    surf[:, a:b] = np.where((z2[:, a:b] > 0)[..., None], surf[:, a:b] * line[None], surf[:, a:b])
MA = G(z.astype(f32) / 255, 1.6)[..., None]; MC = np.clip(surf + (G(np.random.default_rng(7).normal(0, 1, (MH, MW)).astype(f32), 1.1) * 2.2)[..., None], 0, 255)

# ------------------------------------------------------------------ the light box, and the word on the door
def around(img, hole, s): k = (hole == 0).astype(f32); return G(img.astype(f32) * k[..., None], s) / np.maximum(G(k, s), 1e-3)[..., None]
LY, LX = 372, 243; L0 = med[LY:506, LX:314]; q = np.zeros(L0.shape[:2], np.uint8); q[400 - LY:452 - LY, 270 - LX:311 - LX] = 255; q[438 - LY:444 - LY, 254 - LX:264 - LX] = 255
LC, LA = around(L0, q, 9), G(q, 2).astype(f32)[..., None] / 255
BY0, BY1, BX0, BX1 = 497, 529, 1052, 1188; B0 = med[BY0:BY1, BX0:BX1]; q = np.zeros(B0.shape[:2], np.uint8); q[504 - BY0:522 - BY0, 1096 - BX0:1152 - BX0] = 255
S = 8; pad = np.zeros((B0.shape[0] * S, B0.shape[1] * S), np.uint8)
def ln(*v): cv2.polylines(pad, [np.array([(int((x - BX0) * S), int((y - BY0) * S)) for x, y in v], np.int32)], False, 255, 20, cv2.LINE_AA)
t, b, w, gap = 505.6, 519.8, 8.6, 6.4; x = 1120 - (4 * w + 3 * gap) / 2
ln((x + 2.4, t), (x + w - 2.4, t), (x + w, t + 2.6), (x + w, b - 2.6), (x + w - 2.4, b), (x + 2.4, b), (x, b - 2.6), (x, t + 2.6), (x + 2.4, t)); x += w + gap
ln((x, b), (x, t), (x + w - 2.4, t), (x + w, t + 2.2), (x + w, t + 5.4), (x + w - 2.4, t + 7.6), (x, t + 7.6)); x += w + gap
ln((x + w - .4, t), (x, t), (x, b), (x + w - .4, b)); ln((x, (t + b) / 2 - .2), (x + w - 1.8, (t + b) / 2 - .2)); x += w + gap
ln((x, b), (x, t), (x + w, b), (x + w, t))
word = G(cv2.resize(pad, (B0.shape[1], B0.shape[0]), interpolation=cv2.INTER_AREA).astype(f32) / 255, .62)[..., None]
ink = np.sort(B0[506 - BY0:520 - BY0, 1100 - BX0:1148 - BX0].reshape(-1, 3).astype(f32), axis=0)[-30:].mean(axis=0)      # the old word's own colour
BO, BA = around(B0, q, 6) * (1 - word) + ink * word, G(cv2.dilate(q, np.ones((3, 9), np.uint8)), 1.4).astype(f32)[..., None] / 255

def put(o, y0, x0, new, alpha, base, s, lo, hi):
    h, w = new.shape[:2]; r = o[y0:y0 + h, x0:x0 + w].astype(f32); d = G(r, s) - G(base.astype(f32), s)
    a = alpha * (1 - step(np.abs(d).max(axis=2), lo, hi)[..., None]); o[y0:y0 + h, x0:x0 + w] = u8(r * (1 - a) + (new + d * .85) * a)      # where somebody stands in front of it, it stays as filmed
def clean(i):
    o = np.array(fr[i]); M = f32([[1, 0, D[i, 0]], [0, 1, D[i, 1]]]); sh = lambda v, b=cv2.BORDER_REPLICATE: cv2.warpAffine(v, M, (WW, WH), flags=cv2.INTER_LINEAR, borderMode=b)
    put(o, WY, WX, sh(WC), sh(WA, cv2.BORDER_CONSTANT)[..., None], sh(W0), 5, 18, 42); put(o, MY, MX, MC, MA, M0, 8, 14, 30); put(o, LY, LX, LC, LA, L0, 7, 26, 60)
    # whoever stands before the door is as dark as its band: seen by the lit glass over and under it, column by column
    see = lambda a, b: step(np.abs(G(o[a:b, BX0:BX1].astype(f32), 2) - G(med[a:b, BX0:BX1].astype(f32), 2)).max(axis=2).mean(axis=0), 20, 48)
    v = np.linspace(0, 1, BY1 - BY0)[:, None]; a = BA * (1 - G((see(484, 494)[None] * (1 - v) + see(533, 543)[None] * v).astype(f32), 1.5)[..., None])
    o[BY0:BY1, BX0:BX1] = u8(o[BY0:BY1, BX0:BX1] * (1 - a) + BO * a); return o

# ------------------------------------------------------------------ the loop closes behind a walker
K, J0, J1 = 282, 70, 95                                                           # clip frames 70 to 95 play over 352 to 377
# her outline on the side of the one she passes, by hand: (height, x) for the six frames they touch
LEFT = {87: [(380,1270),(560,1270),(600,1240),(640,1215),(690,1198),(730,1200),(770,1198),(800,1192),(860,1195),(900,1230)],
        88: [(380,1245),(545,1245),(580,1232),(620,1212),(640,1196),(690,1168),(720,1160),(750,1150),(830,1150),(870,1168),(900,1200)],
        89: [(380,1215),(540,1215),(570,1222),(600,1195),(630,1166),(690,1132),(730,1132),(760,1126),(850,1130),(880,1150),(900,1170)],
        90: [(380,1190),(550,1190),(580,1196),(600,1180),(620,1152),(650,1125),(690,1106),(730,1094),(820,1088),(848,1096),(862,1130),(900,1150)],
        91: [(380,1165),(470,1160),(550,1158),(575,1145),(600,1122),(640,1094),(680,1074),(710,1062),(830,1060),(850,1072),(862,1110),(900,1130)],
        92: [(380,1140),(470,1132),(555,1136),(575,1115),(600,1092),(640,1064),(680,1042),(710,1036),(835,1036),(850,1046),(862,1090),(900,1110)]}
MID = ([70, 73, 77, 81, 85, 87, 89, 90, 91, 92, 93, 94, 95], [1700, 1590, 1540, 1480, 1390, 1345, 1290, 1270, 1235, 1205, 1180, 1155, 1130])      # and her middle
cm = clean(REF); plate = np.median(np.stack([clean(i) for i in range(0, N, 12)]), axis=0).astype(np.uint8); X = np.arange(W)[None, :].repeat(H, 0).astype(f32); Y = np.arange(H)
def people(o):
    d = np.abs(G(o.astype(f32), 1.2) - G(plate.astype(f32), 1.2)).max(axis=2); a = step(d, 9, 24); hard = cv2.morphologyEx((a > .5).astype(np.uint8), cv2.MORPH_CLOSE, E(15)); hard = cv2.erode(hard, E(3))
    return np.clip(np.maximum(a, G(hard.astype(f32), 1.0)), 0, 1)
def frame(c):                                                                     # c counts on from clip frame 96; past 351 the clip's beginning comes in
    if c < J0 + K: return clean(c - F0)
    n = c - K; head, tail = clean(n - F0), clean(c - F0); a = people(head); mid = np.interp(n, *MID)
    left = np.interp(Y, *zip(*LEFT[n]))[:, None] if n in LEFT else 1195. if n < 87 else 0.
    her = a * step(X, left - 2, left + 2) * (X > 700); enter = a * (X < 330) * (n >= 80)      # she who passes in front, and the one who comes in on the left
    dl = 850 + (c - 362) * 15; light = step(n, 80, 95) * step(-X, -(dl - 20), -(dl - 90)); right = step(X, mid - 15, mid + 15)
    w = np.maximum(np.maximum(her, enter), np.maximum(light, right))[..., None]; return u8(head * w + tail * (1 - w))
if __name__ == "__main__":
    n = J1 + K - 96 + 1; first = 223 - 96                                          # it begins on its emptiest frame, which is also the page's first picture
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "25", "-i", "-", "-c:v", "libx264", "-qp", "6", "-preset", "veryfast", "-pix_fmt", "yuv420p", OUT], stdin=subprocess.PIPE)
    for i in range(n): p.stdin.write(cv2.cvtColor(frame(96 + (first + i) % n), cv2.COLOR_BGR2RGB).tobytes())
    p.stdin.close(); p.wait(); cv2.imwrite(OUT.rsplit(".", 1)[0] + "-plate.png", plate); print("frames", n, n / 25, "s")
