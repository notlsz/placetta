"""The same street with permit forms taped over the shop's windows: python3 scripts/art/street/papers.py      (Pillow with AVIF, opencv)
   The first screen opens on it, and then the forms come off one by one (site/yes.js, "the shop's windows") and the shop is open. They are
   the agencies' own blank forms, their seals left off (scripts/art/yes/make.py), lit the only way paper on a window at night is: from
   behind. What is close to the glass throws a shape on it (the guest at the window), what is further in only a glow.
   Where each sheet hangs is written once, in site/yes.js: WINDOWS, in the film's own frame of 1,600 by 900. This reads it there."""
import cv2, numpy as np, re, os, json, hashlib
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../..")); K = 2560 / 1600; f32 = np.float32
LIST = re.search(r"WINDOWS = \[([\s\S]*?)\n  \];", open(ROOT + "/site/yes.js").read()).group(1); SHEETS = [[float(x) if i < 5 else x.strip(' "') for i, x in enumerate(s.split(","))] for s in re.findall(r"\[([^\[\]]+)\]", LIST)]
lit = (np.asarray(Image.open(ROOT + "/site/media/street-l.webp").convert("RGB"), f32) / 255) ** 2.2; H, W = lit.shape[:2]; Y, X = np.mgrid[0:H, 0:W].astype(f32)
def area(*polys, soft=1.0):
    m = np.zeros((H, W), np.uint8)
    for p in polys: cv2.fillPoly(m, [np.round(np.array(p, f32) * K * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return cv2.GaussianBlur(m.astype(f32) / 255, (0, 0), soft)[..., None]
glass = area([(340, 365), (648, 365), (648, 639), (340, 639)], [(689, 366), (1011, 366), (1014, 633), (689, 633)], [(1048, 360), (1191, 360), (1191, 664), (1048, 662)])
blur = lambda v, s: cv2.GaussianBlur(v, (0, 0), s); keep = lambda v: v if v.ndim == 3 else v[..., None]
inside = lambda s: blur(lit * glass, s) / np.maximum(keep(blur(glass, s)), 1e-3)          # the room's light, and none of the wall between the windows
behind = inside(5.5) * .54 + inside(52) * .46; behind = behind * (np.maximum(keep(blur(behind.max(axis=2), 30)), .05) / .62) ** -.28; r = np.random.default_rng(7)
cloud = blur(r.normal(0, 1, (H, W)).astype(f32), 5); cloud = 1 + cloud / cloud.std() * .022   # paper held to a light is never even
# the street in front of papered windows has less light on it, and none of it falls in shapes
shade = np.exp(-(((X / K - 690) / 420) ** 2 + ((Y / K - 716) / 66) ** 2))[..., None] * (1 - glass) * np.clip((Y / K - 640) / 24, 0, 1)[..., None]
out = lit * (1 - .55 * shade)
for cx, cy, w, h, turn, form in SHEETS:
    im = next(f for f in (f"{ROOT}/site/img/yes/f-{form}-l.avif", f"{ROOT}/site/img/paper/{form}.webp") if os.path.exists(f)); im = Image.open(im).convert("L"); im = np.asarray(im.crop((0, 0, im.width, min(im.height, im.width * 4 // 3))), f32) / 255; n = 3; tw, th = round(w * K * n), round(h * K * n)
    ink = cv2.resize(im, (tw, th), interpolation=cv2.INTER_AREA); ink = np.clip((ink - .08) / .88, 0, 1); ink = np.clip(ink, 0, 1) ** 1.7             # print as dark as it looks from across a street
    y, x = np.mgrid[0:th, 0:tw].astype(f32); tape = np.zeros_like(ink); tl, tt = 17 * K * n, 7 * K * n
    for sx, sy in ((0, 0), (1, 0), (0, 1), (1, 1)):                                          # a short piece across each corner
        u, v = (x if sx == 0 else tw - x), (y if sy == 0 else th - y); a, b = (u + v) * .7071, (u - v) * .7071; tape = np.maximum(tape, ((abs(a - tt * .62) < tt * .5) & (abs(b) < tl * .5)).astype(f32))
    M = cv2.getRotationMatrix2D((tw / 2, th / 2), -turn, 1 / n); M[0, 2] += cx * K - tw / 2; M[1, 2] += cy * K - th / 2
    lay = lambda a: cv2.warpAffine(cv2.GaussianBlur(a, (0, 0), n * .45), M, (W, H), flags=cv2.INTER_LINEAR)
    a = keep(lay(np.pad(np.ones((th - 6, tw - 6), f32), 3))); L = keep(lay(ink)) / np.maximum(a, 1e-3); tp = keep(lay(tape)); L = np.clip(L, 0, 1)
    through = (.13 + .66 * L) * (1 - .26 * tp) * cloud[..., None]; sheet = behind * through * f32([1.0, .985, .93]) + L * f32([.026, .030, .032])
    near = keep(blur(a, 5)); out = out * (1 - .10 * near * (1 - a) * glass); out = out * (1 - a) + sheet * a
out = np.clip(out, 0, 1) ** (1 / 2.2) * 255; out = Image.fromarray(np.clip(out, 0, 255).round().astype(np.uint8))
if __name__ == "__main__":
    M = ROOT + "/site/media/"; half = out.resize((1600, 900), Image.LANCZOS)
    half.save(M + "street-up.avif", quality=49, speed=0); out.save(M + "street-up-l.avif", quality=47, speed=0); half.save(M + "street-up.webp", quality=66, method=6)   # what a phone waits for first; the page lays its own grain over it
    # a phone shows only the middle of the frame, the part its film is cut to (site/landing.css, .sg-v video) and a hair more on the left: the rest isn't sent to it
    phone = out.resize((1112, 800), Image.LANCZOS, box=(200 * K, 0, 1312 * K, 800 * K)); phone.save(M + "street-up-m.avif", quality=47, speed=0); phone.save(M + "street-up-m.webp", quality=64, method=6)
    FILES = ("street-up.avif", "street-up-l.avif", "street-up.webp", "street-up-m.avif", "street-up-m.webp"); sha = lambda b: hashlib.sha1(b).hexdigest()[:12]
    for f in FILES: print(f, os.path.getsize(M + f) // 1024, "KB")
    # which list these were drawn from: a sheet moved in one and not in the other would jump as it lets go (npm run test:yes)
    json.dump({"windows": sha(LIST.encode()), **{f: sha(open(M + f, "rb").read()) for f in FILES}}, open(ROOT + "/scripts/art/street/papers.json", "w"), indent=1)
