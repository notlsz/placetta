"""The film at twice the detail, for a screen that can show it (a laptop's is 2,880 dots across; the clip is 1,600):
     python3 scripts/art/street/sharp.py master.mp4 master-plate.png plate2x.png master-sharp.mp4 [still.png] [masks.png]

   Nothing in this street moves but the people and the light, so the street itself needs drawing sharp only once:
   `plate2x.png` is `master-plate.png` (the street with nobody passing, 282 frames made one) rebuilt at twice its size.
   Every frame is then that one sharp street, with the light of the frame on it and the people of the frame in front of it.
   The people are the clip's own, only enlarged: nobody's face is redrawn, the seated guest's included.

   Who is a person and who is the street? The camera was held by hand: the front of the shop stands still (street.py), and
   what is behind it slides against it by up to five pixels. Each pixel slides by the same few movements of the hand, more or
   less of them by how deep it lies. That depth is read once, from all the frames; what still differs from the street after
   it is a person, or a light."""
import cv2, numpy as np, subprocess, sys
SRC, PLATE, BIG, OUT = sys.argv[1:5]; W, H, OW, OH = 1600, 900, 2560, 1440; hw, hh = W // 2, H // 2; f32 = np.float32
plate = cv2.imread(PLATE); E = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); half = lambda v: cv2.resize(v, (hw, hh), interpolation=cv2.INTER_AREA); gray = lambda v: cv2.cvtColor(v, cv2.COLOR_BGR2GRAY)
def frames():
    cap = cv2.VideoCapture(SRC)
    while True:
        ok, f = cap.read()
        if not ok: return
        yield f

# ------------------------------------------------------------------ the hand, and how deep each pixel lies
flow = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); ref = gray(half(plate)); box = (slice(192, 318), slice(174, 262)); U = []; C = []
for f in frames():
    u = flow.calc(ref, gray(half(f)), None) * 2; U.append(u.astype(np.float16)); b = u[box].reshape(-1, 2); m = np.median(b, axis=0); C.append(m if np.abs(b - m).max(axis=1).mean() < 1.2 else (np.nan, np.nan))
U = np.stack(U); C = f32(C); N = len(C)
for c in (0, 1):
    v = C[:, c]; bad = np.isnan(v); near = np.array([np.nanmedian(np.take(v, range(i - 9, i + 10), mode="wrap")) for i in range(N)]); bad |= np.abs(v - near) > .8; v[bad] = np.interp(np.where(bad)[0], np.where(~bad)[0], v[~bad]); C[:, c] = np.convolve(np.pad(v, 4, mode="wrap"), np.ones(9) / 9, "valid")
print("frames", N, "the hand moves", C.min(0).round(1), "to", C.max(0).round(1))
far = np.argsort(-(C ** 2).sum(1))[:120:2]; K = np.median(np.stack([(U[i].astype(f32) @ C[i]) / (C[i] @ C[i]) for i in far]), axis=0).astype(f32)
K = cv2.GaussianBlur(cv2.medianBlur(np.clip(K, -.6, 1.6), 5), (0, 0), 1); K = cv2.resize(K, (W, H)); del U
X, Y = np.meshgrid(np.arange(W, dtype=f32), np.arange(H, dtype=f32))
slid = lambda v, c, how=cv2.INTER_LINEAR: cv2.remap(v, X - K * float(c[0]), Y - K * float(c[1]), how, borderMode=cv2.BORDER_REPLICATE)      # the street as this frame saw it
held = lambda v, c: cv2.remap(v, X + K * float(c[0]), Y + K * float(c[1]), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)                 # the frame, its depths put back in place

# ------------------------------------------------------------------ the street, drawn sharp once
up = lambda v, how=cv2.INTER_LANCZOS4: cv2.resize(v, (OW, OH), interpolation=how); mix = lambda a, b, m: cv2.add(cv2.multiply(a, m, scale=1 / 255), cv2.multiply(b, cv2.bitwise_not(m), scale=1 / 255)); three = lambda m: cv2.cvtColor(m, cv2.COLOR_GRAY2BGR)
def crisp(v): return cv2.addWeighted(v, 1.35, cv2.GaussianBlur(v, (0, 0), 1.3), -.35, 0)                 # an enlarged picture, its edges put back
soft = crisp(up(plate)); sharp = cv2.addWeighted(cv2.resize(cv2.imread(BIG), (OW, OH), interpolation=cv2.INTER_AREA), .85, soft, .15, 0)
guest = np.zeros((H, W), np.uint8); cv2.fillPoly(guest, [np.array([(884, 505), (912, 478), (928, 470), (934, 444), (952, 438), (970, 446), (976, 472), (998, 494), (1007, 520), (1004, 628), (916, 632), (912, 580), (900, 540)], np.int32)], 255); guest = cv2.GaussianBlur(guest, (0, 0), 3); GU = three(up(guest, cv2.INTER_LINEAR))
sharp = mix(soft, sharp, GU)
# the word on the way in was filmed too small to rebuild: it is written again, in the same place and the same light
bx, by, bw, bh = 558, 798, 84, 46; band = sharp[by:by + bh, bx:bx + bw]; lum = gray(band); q = cv2.dilate((lum > np.median(lum) + 22).astype(np.uint8) * 255, E(5)); q[:4] = 0; q[-4:] = 0; clean = cv2.inpaint(band, q, 5, cv2.INPAINT_TELEA)
from PIL import Image, ImageDraw, ImageFont
face = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf", 200); l, t, r, b = face.getbbox("ENTRANCE"); pic = Image.new("L", (r - l, b - t)); ImageDraw.Draw(pic).text((-l, -t), "ENTRANCE", 255, font=face); word = np.array(pic); h, w = word.shape
to = cv2.getPerspectiveTransform(f32([[0, 0], [w, 0], [w, h], [0, h]]), f32([[572.5 - bx, 814 - by], [624 - bx, 811.5 - by], [624 - bx, 828 - by], [572.5 - bx, 832.5 - by]]) * 8); word = cv2.resize(cv2.warpPerspective(word, to, (bw * 8, bh * 8), flags=cv2.INTER_AREA), (bw, bh), interpolation=cv2.INTER_AREA)
ink = np.sort(band.reshape(-1, 3).astype(f32), axis=0)[-40:].mean(axis=0); m = cv2.GaussianBlur(word.astype(f32) / 255, (0, 0), .55)[..., None] * .94; sharp[by:by + bh, bx:bx + bw] = np.clip(clean * (1 - m) + ink * m, 0, 255).astype(np.uint8)
wide = cv2.GaussianBlur(plate, (0, 0), 4)
if len(sys.argv) > 5: cv2.imwrite(sys.argv[5], sharp)

LUT = (np.clip((np.arange(256) - 10) / 16, 0, 1) * 255).astype(np.uint8); acc = np.zeros((H, W), f32); looks = []
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OW}x{OH}", "-r", "25", "-i", "-", "-c:v", "libx264", "-qp", "8", "-preset", "veryfast", "-pix_fmt", "yuv420p", OUT], stdin=subprocess.PIPE)
for i, f in enumerate(frames()):
    a = cv2.LUT(cv2.absdiff(cv2.GaussianBlur(f, (0, 0), 1.2), cv2.GaussianBlur(slid(plate, C[i]), (0, 0), 1.2)).max(axis=2), LUT)
    body = cv2.morphologyEx((a > 110).astype(np.uint8) * 255, cv2.MORPH_OPEN, E(7)); n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(body, E(9))); yes = np.zeros(n, np.uint8)
    for j in range(1, n):                                                          # a person is more than a sliver; the ones across the road are small
        x, y, w, h, size = st[j]; thick = size / max(w, h); yes[j] = 255 if (size > 2600 and thick > 24) or (x + w < 262 and 400 < y < 640 and size > 480 and thick > 13) or (x < 90 and y < 470) else 0
    body = cv2.morphologyEx(cv2.bitwise_and(body, yes[lab]), cv2.MORPH_CLOSE, E(17)); line, _ = cv2.findContours(body, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); full = np.zeros_like(body); cv2.drawContours(full, line, -1, 255, -1)
    gap = cv2.subtract(full, body); n, lab, st, _ = cv2.connectedComponentsWithStats(gap); body = cv2.max(body, np.array([0] + [255 if st[j, 4] < 1500 else 0 for j in range(1, n)], np.uint8)[lab])      # a hole in a coat is the coat; between two legs is the street
    a = cv2.min(cv2.max(a, body), cv2.dilate(body, E(11))); a = cv2.GaussianBlur(cv2.dilate(a, E(3)), (0, 0), 1.2); acc += a / 255.
    if i % 40 == 0: looks.append(cv2.resize(a, (640, 360), interpolation=cv2.INTER_AREA))
    # the light of this frame on the sharp street, where nobody stands
    h = held(f, C[i]); hq = cv2.GaussianBlur(h, (0, 0), 4); add = up(cv2.subtract(hq, wide), cv2.INTER_LINEAR); sub = up(cv2.subtract(wide, hq), cv2.INTER_LINEAR); o = cv2.subtract(cv2.add(sharp, add), sub)
    o = mix(crisp(up(h)), o, GU); o = mix(crisp(up(f)), o, three(up(a, cv2.INTER_LINEAR))); p.stdin.write(cv2.cvtColor(o, cv2.COLOR_BGR2RGB).tobytes())
p.stdin.close(); p.wait(); print("written", OUT)
if len(sys.argv) > 6: looks += [np.zeros_like(looks[0])] * (-len(looks) % 4); cv2.imwrite(sys.argv[6], np.vstack([np.hstack(looks[r:r + 4]) for r in range(0, len(looks), 4)] + [cv2.resize(np.hstack([np.clip(acc / N * 383, 0, 255).astype(np.uint8), np.clip(K * 160 + 80, 0, 255).astype(np.uint8)]), (2560, 720))]))
