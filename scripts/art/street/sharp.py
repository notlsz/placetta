"""The film at twice the detail, for a screen that can show it (a laptop's is 2,880 dots across; the clip is 1,600):
     python3 scripts/art/street/sharp.py master.mp4 master-plate.png plate2x.png master-sharp.mp4 [still.png] [masks.png]

   Nothing in this street moves but the people and the light, so the street itself needs drawing sharp only once:
   `plate2x.png` is `master-plate.png` (the street with nobody passing, 282 frames made one) at twice its size, out of all its frames (stack.py).
   Every frame is then that one sharp street, with the light of the frame on it and the people of the frame in front of it.
   The people are the clip's own, only enlarged: nobody's face is redrawn, the seated guest's included.

   Who is a person and who is the street? The camera was held by hand: the front of the shop stands still (street.py), and
   what is behind it slides against it by up to five pixels. Each pixel slides by the same few movements of the hand, more or
   less of them by how deep it lies. That depth is read once, from all the frames; what still differs from the street after
   it is a person, or a light."""
import cv2, numpy as np, subprocess, sys
from grade import cube
SRC, PLATE, BIG, OUT = sys.argv[1:5]; CUBE = OUT + '.cube'; cube(CUBE); W, H, OW, OH = 1600, 900, 2560, 1440; hw, hh = W // 2, H // 2; f32 = np.float32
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
soft = crisp(up(plate)); sharp = cv2.resize(cv2.imread(BIG), (OW, OH), interpolation=cv2.INTER_AREA)
guest = np.zeros((H, W), np.uint8); cv2.fillPoly(guest, [np.array([(884, 505), (912, 478), (928, 470), (934, 444), (952, 438), (970, 446), (976, 472), (998, 494), (1007, 520), (1004, 628), (916, 632), (912, 580), (900, 540)], np.int32)], 255); guest = cv2.GaussianBlur(guest, (0, 0), 3); GU = three(up(guest, cv2.INTER_LINEAR))
sharp = mix(soft, sharp, GU)
# the word on the way in was filmed too small to read: it is written again, in the same place and the same light
bx, by, bw, bh = 558, 798, 84, 46; band = sharp[by:by + bh, bx:bx + bw]; lum = gray(band); q = cv2.dilate((lum > np.median(lum) + 22).astype(np.uint8) * 255, E(5)); q[:4] = 0; q[-4:] = 0; clean = cv2.inpaint(band, q, 5, cv2.INPAINT_TELEA)
from PIL import Image, ImageDraw, ImageFont
face = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf", 200); l, t, r, b = face.getbbox("ENTRANCE"); pic = Image.new("L", (r - l, b - t)); ImageDraw.Draw(pic).text((-l, -t), "ENTRANCE", 255, font=face); word = np.array(pic); h, w = word.shape
to = cv2.getPerspectiveTransform(f32([[0, 0], [w, 0], [w, h], [0, h]]), f32([[572.5 - bx, 814 - by], [624 - bx, 811.5 - by], [624 - bx, 828 - by], [572.5 - bx, 832.5 - by]]) * 8); word = cv2.resize(cv2.warpPerspective(word, to, (bw * 8, bh * 8), flags=cv2.INTER_AREA), (bw, bh), interpolation=cv2.INTER_AREA)
ink = np.sort(band.reshape(-1, 3).astype(f32), axis=0)[-40:].mean(axis=0); m = cv2.GaussianBlur(word.astype(f32) / 255, (0, 0), .55)[..., None] * .94; sharp[by:by + bh, bx:bx + bw] = np.clip(clean * (1 - m) + ink * m, 0, 255).astype(np.uint8)
# the light box by the door had burnt out in the clip to a white shape with a ragged edge. In its place, where it hung and at its angle, a real
# one: a metal frame with a lit sheet in it (scripts/art/lit/lightbox.py). What was round the old one is grown over first
import os
lin = lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4).astype(f32); enc = lambda v: np.where(v <= .0031308, v * 12.92, 1.055 * np.clip(v, 0, 1) ** (1 / 2.4) - .055)
old = np.zeros((OH, OW), np.uint8); cv2.fillPoly(old, [np.array([(238.5, 367), (319, 372.5), (317.5, 510), (239, 513)], f32).__mul__(1.6).astype(np.int32)], 255); old = cv2.dilate(old, E(19)); around = (slice(500, 900), slice(290, 620)); sharp[around] = cv2.inpaint(sharp[around], old[around], 6, cv2.INPAINT_TELEA)
lamp = cv2.imread(os.path.join(os.path.dirname(os.path.abspath(__file__)), "lightbox-on.png"), cv2.IMREAD_UNCHANGED).astype(f32) / 255; ly, lx = 563, 345; lh, lw = lamp.shape[:2]; spot = (slice(ly, ly + lh), slice(lx, lx + lw)); la = lamp[:, :, 3:]
room = (slice(ly - 200, ly + lh + 200), slice(lx - 200, lx + lw + 200)); shine = np.zeros((lh + 400, lw + 400, 3), f32); shine[200:200 + lh, 200:200 + lw] = np.clip(lin(lamp[:, :, :3]) * 1.25 - .5, 0, 3) * la; glow = sum(cv2.GaussianBlur(shine, (0, 0), g) * k for g, k in ((3, .05), (12, .035), (45, .03)))
sharp[spot] = np.clip(lamp[:, :, :3] * 255 * la + sharp[spot] * (1 - la), 0, 255).astype(np.uint8); sharp[room] = np.clip(enc(lin(sharp[room].astype(f32) / 255) + glow) * 255 + .5, 0, 255).astype(np.uint8)
own = np.zeros((OH, OW), np.uint8); own[spot] = (la[:, :, 0] * 255).astype(np.uint8); own = cv2.GaussianBlur(cv2.max(cv2.dilate(own, E(25)), old), (0, 0), 5); others = three(cv2.bitwise_not(own))      # its light is its own: none of the clip's falls on it
wide = cv2.GaussianBlur(plate, (0, 0), 4)
if len(sys.argv) > 5: cv2.imwrite(sys.argv[5], sharp)

BY, BX = slice(350, 530), slice(222, 338); GONE = np.full((180, 116), 255, np.uint8); GONE[8:-8, 8:-8] = 0; GONE = cv2.GaussianBlur(GONE, (0, 0), 2.5)      # round the old light box, and how much of the clip counts there
LUT = (np.clip((np.arange(256) - 10) / 16, 0, 1) * 255).astype(np.uint8); acc = np.zeros((H, W), f32); looks = []
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OW}x{OH}", "-r", "25", "-i", "-", "-vf", "lut3d=" + CUBE, "-c:v", "libx264", "-qp", "8", "-preset", "veryfast", "-pix_fmt", "yuv420p", OUT], stdin=subprocess.PIPE)
for i, f in enumerate(frames()):
    a = cv2.LUT(cv2.absdiff(cv2.GaussianBlur(f, (0, 0), 1.2), cv2.GaussianBlur(slid(plate, C[i]), (0, 0), 1.2)).max(axis=2), LUT)
    body = cv2.morphologyEx((a > 110).astype(np.uint8) * 255, cv2.MORPH_OPEN, E(7)); n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(body, E(9))); yes = np.zeros(n, np.uint8)
    for j in range(1, n):                                                          # a person is more than a sliver; the ones across the road are small
        x, y, w, h, size = st[j]; thick = size / max(w, h); yes[j] = 255 if (size > 2600 and thick > 24) or (x + w < 262 and 400 < y < 640 and size > 480 and thick > 13) or (x < 90 and y < 470) else 0
    body = cv2.morphologyEx(cv2.bitwise_and(body, yes[lab]), cv2.MORPH_CLOSE, E(17)); line, _ = cv2.findContours(body, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); full = np.zeros_like(body); cv2.drawContours(full, line, -1, 255, -1)
    gap = cv2.subtract(full, body); n, lab, st, _ = cv2.connectedComponentsWithStats(gap); body = cv2.max(body, np.array([0] + [255 if st[j, 4] < 1500 else 0 for j in range(1, n)], np.uint8)[lab])      # a hole in a coat is the coat; between two legs is the street
    a = cv2.min(cv2.max(a, body), cv2.dilate(body, E(11))); a = cv2.GaussianBlur(cv2.dilate(a, E(3)), (0, 0), 1.2); acc += a / 255.
    # in front of the old light box a person is whatever is darker than its white; what else moved there was its own edge, and goes with it
    g = gray(f)[BY, BX].astype(f32); was = gray(slid(plate, C[i]))[BY, BX]; white = cv2.dilate((was > 185).astype(np.uint8), E(5)) > 0; deep = cv2.erode((was > 185).astype(np.uint8), E(9)) > 0; seen = f
    thick = lambda m, n: cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, E(n)) > 0      # a person is broad, an edge is a line
    if thick((g < 110) & deep, 7).sum() < 60: a[BY, BX] = cv2.min(a[BY, BX], GONE)
    else:
        there = cv2.dilate(thick((g < 125) & (a[BY, BX] > 60), 9).astype(np.uint8), E(7)) > 0
        al = np.maximum(np.clip((196 - g) / 156, 0, 1), cv2.erode(body, E(11))[BY, BX] / 255.); al = np.where(white, al * (cv2.dilate(there.astype(np.uint8), E(9)) > 0), a[BY, BX] / 255. * there); al = cv2.GaussianBlur(al.astype(f32), (0, 0), .7); at = a[BY, BX].astype(f32); keep = GONE.astype(f32) / 255
        a[BY, BX] = (at * keep + al * 255 * (1 - keep)).astype(np.uint8); seen = f.copy(); w = white[..., None] & (al[..., None] > .02); seen[BY, BX] = np.where(w, np.clip((f[BY, BX] - (1 - al[..., None]) * f32([196, 218, 228])) / np.maximum(al[..., None], .02), 0, 255), f[BY, BX]).astype(np.uint8)
    if i % 40 == 0: looks.append(cv2.resize(a, (640, 360), interpolation=cv2.INTER_AREA))
    # the light of this frame on the sharp street, where nobody stands
    h = held(f, C[i]); hq = cv2.GaussianBlur(h, (0, 0), 4); add = up(cv2.subtract(hq, wide), cv2.INTER_LINEAR); sub = up(cv2.subtract(wide, hq), cv2.INTER_LINEAR); add = cv2.multiply(add, others, scale=1 / 255); sub = cv2.multiply(sub, others, scale=1 / 255); o = cv2.subtract(cv2.add(sharp, add), sub)
    o = mix(crisp(up(h)), o, GU); o = mix(crisp(up(seen)), o, three(up(a, cv2.INTER_LINEAR))); p.stdin.write(cv2.cvtColor(o, cv2.COLOR_BGR2RGB).tobytes())
p.stdin.close(); p.wait(); print("written", OUT)
if len(sys.argv) > 6: looks += [np.zeros_like(looks[0])] * (-len(looks) % 4); cv2.imwrite(sys.argv[6], np.vstack([np.hstack(looks[r:r + 4]) for r in range(0, len(looks), 4)] + [cv2.resize(np.hstack([np.clip(acc / N * 383, 0, 255).astype(np.uint8), np.clip(K * 160 + 80, 0, 255).astype(np.uint8)]), (2560, 720))]))
