"""The same street with the shop's lights off: python3 scripts/art/street/dark.py <plate.png> <out.webp>
   The first screen opens on it, and then the shop is switched on (site/landing.css, "the sign"). It is the film's own empty
   street (clean.py writes it beside the film) with the shop's light taken out, so nothing moves when the lights come up."""
import cv2, numpy as np, sys
from PIL import Image
from grade import grade
f32 = np.float32; im = np.ascontiguousarray(grade(cv2.imread(sys.argv[1])[..., ::-1].astype(np.float32) / 255)[..., ::-1]); H, W = im.shape[:2]; lin = im ** 2.2; Y, X = np.mgrid[0:H, 0:W].astype(f32)
def area(*polys, soft=.8):
    m = np.zeros((H * 2, W * 2), np.uint8)
    for p in polys: cv2.fillPoly(m, [np.array(p, np.int32) * 2], 255, cv2.LINE_AA)
    return cv2.GaussianBlur(cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(f32) / 255, (0, 0), soft)[..., None]
lum = lambda v: (v @ f32([.0722, .7152, .2126]))[..., None]; blur = lambda v, s: cv2.GaussianBlur(v, (0, 0), s); keep = lambda v: v if v.ndim == 3 else v[..., None]
cool = f32([1.12, 1.0, .74])                                                      # what the street alone gives, in BGR
glass = area([(340, 365), (648, 365), (648, 639), (340, 639)], [(689, 366), (1011, 366), (1014, 633), (689, 633)], [(1048, 360), (1191, 360), (1191, 664), (1048, 662)])
box = area([(238, 367), (319, 373), (318, 513), (239, 511)]); lamps = area([(228, 344), (276, 344), (276, 366), (228, 366)], [(1146, 326), (1204, 326), (1204, 350), (1146, 350)], soft=5)
# the wall, the canopy and the street around: the same picture with less light on it, and none of it warm
warm = np.clip((lin[..., 2:3] - lin[..., 0:1]) / (lin.max(axis=2, keepdims=True) + 1e-4), 0, 1)
rest = lin * .62 * (1 - warm * .55) + lum(lin) * .05 * cool; rest = rest * (1 - warm * f32([0, .12, .34]))
floor = np.clip((Y - 640) / 60, 0, 1)[..., None]; pool = lum(lin) * .42; pool = pool / (1 + pool / .012); rest = rest * (1 - floor) + pool * f32([1.02, 1.0, .86]) * floor      # the pools of light by the door go with the lamps
jamb = area([(1190, 346), (1226, 346), (1222, 676), (1046, 684), (1046, 660), (1192, 664)], soft=2); rest = rest * (1 - jamb) + lum(lin) * .30 * cool * jamb
# behind the glass: shapes you can just make out, and the street's own dim reflection on it. Nobody sits in a shop that is
# shut: where the guest is, the room goes on from beside him
room = lum(lin)[..., 0].copy(); guest = area([(896, 446), (930, 436), (980, 436), (1012, 470), (1012, 634), (896, 634)], soft=4)[..., 0]; room = room * (1 - guest) + cv2.blur(np.roll(room, 118, axis=1), (9, 9)) * .8 * guest
inside = keep(blur(room, 1.6)) * .030 * cool + (.0085 * (1 - (Y - 360) / 330 * .75)).clip(.002)[..., None] * f32([1.35, 1.12, .72])
inside += (np.exp(-((X - Y * .35 - 420) / 46) ** 2) * .0035 + np.exp(-((X - Y * .35 - 690) / 30) ** 2) * .0028)[..., None] * f32([1.3, 1.1, .8])
out = rest * (1 - lamps * .8); out = out * (1 - glass) + inside * glass
# the light box, unlit: the same one sharp.py hangs there (scripts/art/lit/lightbox.py), over what was round the old one
import os
out = np.clip(out, 0, 1) ** (1 / 2.2) * 255; old = cv2.dilate((box[..., 0] > .02).astype(np.uint8) * 255, np.ones((13, 13), np.uint8)); out = cv2.inpaint(np.clip(out, 0, 255).astype(np.uint8), old, 5, cv2.INPAINT_TELEA).astype(f32)
lamp = cv2.resize(cv2.imread(os.path.join(os.path.dirname(os.path.abspath(__file__)), "lightbox-off.png"), cv2.IMREAD_UNCHANGED), (120, 176), interpolation=cv2.INTER_AREA).astype(f32); la = lamp[..., 3:] / 255; out[352:528, 216:336] = lamp[..., :3] * la + out[352:528, 216:336] * (1 - la)
out = out + blur(np.random.default_rng(3).normal(0, 1, (H, W)).astype(f32), .7)[..., None] * 1.1
Image.fromarray(cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)).save(sys.argv[2], quality=62, method=6)
